import { describe, expect, it } from 'vitest';
import { CHARMS, EYE_STYLES } from '../engine/charms';
import { BROW_MOODS, BROW_PATHS, getMouthLinePath, MOODS } from '../engine/moods';
import { CURATED_COLORS } from '../engine/palettes';
import { computePlushShader, relativeLuminance } from '../engine/shader';
import { SHAPE_KEYS, SHAPES } from '../engine/shapes';
import { createInitialPhysics, impulseSquash, stepGlimPhysics } from '../engine/spring';
import {
  buildReactGlimSnippet,
  buildVanillaGlimSvgSnippet,
  parsePresetFromSearch,
  serializePresetToSearch,
} from '../export/exporters';

describe('GLIM V3 registries integrity', () => {
  it('defines exact V3 counts for shapes, colors, moods, charms, and eye styles', () => {
    expect(SHAPE_KEYS).toHaveLength(8);
    expect(CURATED_COLORS).toHaveLength(16);
    expect(MOODS).toHaveLength(16);
    expect(CHARMS).toHaveLength(8);
    expect(EYE_STYLES).toHaveLength(4);
    expect(EYE_STYLES.map((e) => e.id)).toEqual(['bead', 'starry', 'arcs', 'anime']);
  });

  it('has unique ids and valid SVG geometry for all 8 plushie silhouettes', () => {
    expect(new Set(CURATED_COLORS.map((c) => c.id)).size).toBe(16);
    expect(new Set(MOODS.map((m) => m.id)).size).toBe(16);
    expect(new Set(CHARMS.map((c) => c.id)).size).toBe(8);
    expect(new Set(EYE_STYLES.map((e) => e.id)).size).toBe(4);

    for (const key of SHAPE_KEYS) {
      const spec = SHAPES[key];
      expect(spec.path.startsWith('M ')).toBe(true);
      expect(spec.mini.startsWith('M ')).toBe(true);
      expect(spec.cushionArc.startsWith('M ')).toBe(true);
      expect(Number.isFinite(spec.crownY)).toBe(true);
      expect(Number.isFinite(spec.haloY)).toBe(true);
      expect(Number.isFinite(spec.faceXScale)).toBe(true);
    }
  });

  it('enforces brow-free innocent moods and provides paths for brow moods', () => {
    expect(BROW_MOODS.has('idle')).toBe(false);
    expect(BROW_MOODS.has('happy')).toBe(false);
    expect(BROW_MOODS.has('error')).toBe(false);
    expect(BROW_MOODS.has('sleepy')).toBe(false);
    for (const mood of BROW_MOODS) {
      const pair = BROW_PATHS[mood];
      expect(pair).toBeDefined();
      expect(pair![0].startsWith('M ')).toBe(true);
      expect(pair![1].startsWith('M ')).toBe(true);
    }
    for (const mood of MOODS) {
      expect(getMouthLinePath(mood.id, 'sweet').startsWith('M ')).toBe(true);
      expect(getMouthLinePath(mood.id, 'cat').startsWith('M ')).toBe(true);
    }
  });
});

describe('V3 matte plush shader & auto-contrast', () => {
  it('derives valid matte plush ramps and outlines for all 16 curated fleece colors', () => {
    for (const c of CURATED_COLORS) {
      const sh = computePlushShader(c.hex);
      expect(sh.top).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.mid).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.bot).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.outline).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.bellyPatch).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.innerEar).toMatch(/^#[0-9a-f]{6}$/i);
      expect(sh.ink).toMatch(/^#[0-9a-f]{6}$/i);

      const lum = relativeLuminance(c.hex);
      if (lum <= 0.095) {
        expect(sh.isDarkBody).toBe(true);
        expect(sh.useCreamEyeHalo).toBe(true);
      }
      if (lum >= 0.72) {
        expect(sh.isVeryLight).toBe(true);
      }
    }
  });

  it('handles Sumi Ink dark mode outline lift and Pocket Bot screen contrast', () => {
    const lightMatSumi = computePlushShader('#2B2930', false, false);
    const darkMatSumi = computePlushShader('#2B2930', false, true);
    expect(lightMatSumi.useCreamEyeHalo).toBe(true);
    expect(lightMatSumi.outline).toBe('#19161E');
    expect(darkMatSumi.outline).not.toBe('#19161E');

    const bmoOnCream = computePlushShader('#F5EFE4', true, false);
    expect(bmoOnCream.darkFace).toBe(true);
    expect(bmoOnCream.useCreamEyeHalo).toBe(false);
    expect(bmoOnCream.eyeBead).toBe('#F8F6EE');
  });
});

describe('URL preset serialize/parse round-trip', () => {
  it('round-trips curated, custom, and legacy eye presets cleanly', () => {
    const original = {
      shape: 'bunny' as const,
      color: '#7FD4BC',
      colorName: 'Mint Soda',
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

    const hexCurated = parsePresetFromSearch('?color=C4B2F7');
    expect(hexCurated.color).toBe('#C4B2F7');
    expect(hexCurated.colorName).toBe('Lavender');

    const hexCuratedLower = parsePresetFromSearch('?color=%23c4b2f7');
    expect(hexCuratedLower.color).toBe('#C4B2F7');
    expect(hexCuratedLower.colorName).toBe('Lavender');
  });

  it('falls back safely on invalid query parameters', () => {
    const parsed = parsePresetFromSearch('?shape=bogus&color=nope&mood=angry&charm=hat&eyes=laser&theme=neon');
    expect(parsed.shape).toBe('soot');
    expect(parsed.color).toBe('#2B2930');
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

describe('V3 standalone export snippets', () => {
  it('emits zero-dependency V3 plushie React and Vanilla SVG snippets with matte gradient and no phantom imports', () => {
    const reactCode = buildReactGlimSnippet({
      shape: 'cat',
      color: '#F17865',
      mood: 'happy',
      theme: 'light',
    });
    expect(reactCode).toContain('export function Glim(');
    expect(reactCode).toContain('<linearGradient');
    expect(reactCode).toContain('strokeWidth="2.8"');
    expect(reactCode).not.toContain('@glim/');
    expect(reactCode).not.toContain('@origo/');

    const darkSootReact = buildReactGlimSnippet({
      shape: 'soot',
      color: '#2B2930',
      mood: 'idle',
      theme: 'dark',
    });
    expect(darkSootReact).toContain('#FFFDF7');

    const vanillaCode = buildVanillaGlimSvgSnippet({
      shape: 'bunny',
      color: '#F7A8C2',
      mood: 'proud',
      theme: 'light',
    });
    expect(vanillaCode).toContain('<svg ');
    expect(vanillaCode).toContain('<linearGradient id="glim-p"');
    expect(vanillaCode).not.toContain('import ');
    expect(vanillaCode).not.toContain('@glim/');
  });
});
