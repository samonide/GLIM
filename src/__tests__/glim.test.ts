import { describe, expect, it } from 'vitest';
import { charmMarkup, CHARMS, EYE_STYLES } from '../engine/charms';
import { computeSkin, contrastRatio, PAGE_BG } from '../engine/color';
import { layoutFace, resolveExpression } from '../engine/face';
import { MOODS } from '../engine/moods';
import { blendOutlines, flattenPath, outlineToPath, sampleOutline, type Point } from '../engine/outline';
import { CURATED_COLORS } from '../engine/palettes';
import { portraitMarkup } from '../engine/portrait';
import { SHAPE_KEYS, SHAPES } from '../engine/shapes';
import { createInitialPhysics, impulseSquash, stepGlimPhysics } from '../engine/spring';
import {
  buildReactSnippet,
  buildSvgSnippet,
  parsePresetFromSearch,
  serializePresetToSearch,
} from '../export/exporters';

const THEMES = ['light', 'dark'] as const;

function isInside([x, y]: Point, outline: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i];
    const [xj, yj] = outline[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

describe('registries', () => {
  it('keeps every shape, color, mood, charm and eye style, with unique ids', () => {
    expect(SHAPE_KEYS).toHaveLength(8);
    for (const [list, count] of [[CURATED_COLORS, 16], [MOODS, 16], [CHARMS, 8], [EYE_STYLES, 4]] as const) {
      expect(new Set(list.map((item) => item.id)).size).toBe(count);
      expect(list).toHaveLength(count);
    }
  });
});

describe('outlines', () => {
  it('blends any shape into any other without stray points', () => {
    for (const a of SHAPE_KEYS) {
      for (const b of SHAPE_KEYS) {
        const from = sampleOutline(SHAPES[a].path);
        const to = sampleOutline(SHAPES[b].path);
        const mid = blendOutlines(from, to, 0.5);
        expect(mid).toHaveLength(to.length);
        expect(mid.every(([x, y]) => Math.abs(x) < 120 && Math.abs(y) < 120)).toBe(true);
        expect(outlineToPath(blendOutlines(from, to, 1))).toBe(outlineToPath(to));
      }
    }
  });

  it('rejects path commands it cannot flatten', () => {
    expect(() => flattenPath('M 0,0 A 1 1 0 0 1 2,2 Z')).toThrow(/Unsupported/);
  });
});

describe('faces', () => {
  it('keeps both eyes on the body for every shape and mood', () => {
    for (const shape of SHAPE_KEYS) {
      const outline = flattenPath(SHAPES[shape].path);
      for (const mood of MOODS) {
        const { pose, glyph } = resolveExpression(mood.id, 'bead');
        for (const eye of layoutFace(pose, glyph, SHAPES[shape]).eyes) {
          expect(isInside([eye.x, eye.y], outline), `${shape} ${mood.id}`).toBe(true);
        }
      }
    }
  });

  it('lets a mood override the eye style, and applies the style otherwise', () => {
    expect(resolveExpression('sleepy', 'starry').glyph).toBe('down');
    expect(resolveExpression('idle', 'starry').glyph).toBe('spark');
    const round = resolveExpression('idle', 'anime').pose;
    expect(round.eyeW).toBe(round.eyeH);
  });
});

describe('colors', () => {
  it('keeps every curated body visible against the page in both themes', () => {
    for (const theme of THEMES) {
      for (const c of CURATED_COLORS) {
        const skin = computeSkin(c.hex, theme);
        expect(contrastRatio(skin.body, PAGE_BG[theme]), `${c.id} on ${theme}`).toBeGreaterThan(1.12);
        expect(contrastRatio(skin.eye, skin.body), `${c.id} eyes`).toBeGreaterThan(2);
      }
    }
  });

  it('swaps bodies that would vanish into the page', () => {
    expect(computeSkin('#FFFFFF', 'light').body).not.toBe('#FFFFFF');
    expect(computeSkin('#17161A', 'dark').body).not.toBe('#17161A');
    expect(computeSkin('#17161A', 'light').body).toBe('#17161A');
  });
});

describe('URL preset serialize/parse round-trip', () => {
  it('round-trips curated, custom, and legacy eye presets cleanly', () => {
    const original = {
      shape: 'bunny' as const,
      color: '#4FCFB0',
      colorName: 'Mint',
      mood: 'excited' as const,
      charm: 'crown' as const,
      eyes: 'starry' as const,
      theme: 'dark' as const,
    };
    const parsed = parsePresetFromSearch(serializePresetToSearch(original));
    expect(parsed).toEqual(original);

    const legacy = parsePresetFromSearch('?eyes=classic&color=123456');
    expect(legacy.eyes).toBe('bead');
    expect(legacy.color).toBe('#123456');
    expect(legacy.colorName).toBe('Custom');

    const legacyAnime = parsePresetFromSearch('?eyes=focused');
    expect(legacyAnime.eyes).toBe('anime');

    const hexCurated = parsePresetFromSearch('?color=B9A2FA');
    expect(hexCurated.color).toBe('#B9A2FA');
    expect(hexCurated.colorName).toBe('Lavender');

    const hexCuratedLower = parsePresetFromSearch('?color=%23b9a2fa');
    expect(hexCuratedLower.color).toBe('#B9A2FA');
    expect(hexCuratedLower.colorName).toBe('Lavender');
  });

  it('falls back safely on invalid query parameters', () => {
    const parsed = parsePresetFromSearch('?shape=bogus&color=nope&mood=angry&charm=hat&eyes=laser&theme=neon');
    expect(parsed.shape).toBe('soot');
    expect(parsed.color).toBe('#17161A');
    expect(parsed.mood).toBe('idle');
    expect(parsed.charm).toBe('sprout');
    expect(parsed.eyes).toBe('bead');
    expect(parsed.theme).toBe('light');
  });
});

describe('spring physics stability', () => {
  it('keeps scale, hop, and tilt finite under squish impulse across all 16 moods', () => {
    const phys = createInitialPhysics(0);
    impulseSquash(phys, 1.24, 0.76, -30, false);
    for (const mood of MOODS) {
      stepGlimPhysics(phys, 'bunny', mood.id, 1000, 0.016, false, 0, false);
      expect(Number.isFinite(phys.sx)).toBe(true);
      expect(Number.isFinite(phys.sy)).toBe(true);
      expect(Number.isFinite(phys.hopY)).toBe(true);
      expect(Number.isFinite(phys.tilt)).toBe(true);
    }
  });
});

describe('exports', () => {
  const look = { shape: 'bunny', color: '#FF94B8', mood: 'happy', charm: 'crown', eyes: 'bead', theme: 'light' } as const;

  it('draws every charm on every shape with finite numbers', () => {
    for (const shape of SHAPE_KEYS) {
      for (const { id } of CHARMS) {
        expect(portraitMarkup({ ...look, shape, charm: id })).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
    const face = layoutFace(MOODS[0].pose, 'open', SHAPES.cat);
    expect(charmMarkup('none', SHAPES.cat, face)).toBe('');
  });

  it('writes a standalone SVG containing the whole glim', () => {
    const svg = buildSvgSnippet(look);
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain(SHAPES.bunny.path);
    expect(svg).toContain('#FFC22E');
    expect(svg).not.toContain('<rect');
    expect(buildSvgSnippet(look, 'page')).toContain(PAGE_BG.light);
  });

  it('writes a React component with JSX attributes and no other dependencies', () => {
    for (const { id } of CHARMS) {
      const code = buildReactSnippet({ ...look, charm: id });
      expect(code).toContain('export function Glim(');
      expect(code).not.toMatch(/stroke-[a-z]+=/);
      expect(code.match(/from "/g)).toHaveLength(1);
    }
  });
});
