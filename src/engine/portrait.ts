import { charmMarkup, type CharmKey, type EyeStyleKey } from './charms';
import { computeSkin, type ThemeMode } from './color';
import { EYE_STROKE, eyeTransform, layoutFace, resolveExpression } from './face';
import type { MoodKey } from './moods';
import { SHAPES, type ShapeKey } from './shapes';

export interface GlimPreset {
  shape: ShapeKey;
  color: string;
  colorName: string;
  mood: MoodKey;
  charm: CharmKey;
  eyes: EyeStyleKey;
  theme: ThemeMode;
}

export type GlimLook = Omit<GlimPreset, 'colorName'>;

/** Square frame with room for the tallest charm. */
export const VIEW = { x: -128, y: -146, size: 256 } as const;
export const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.size} ${VIEW.size}`;

export interface PortraitParts {
  readonly body: string;
  readonly cheeks: string;
  readonly eyes: readonly [string, string];
  readonly charm: string;
}

/** A still glim as SVG markup, split so exports can animate the pieces. */
export function portraitParts(look: GlimLook): PortraitParts {
  const spec = SHAPES[look.shape];
  const skin = computeSkin(look.color, look.theme);
  const { pose, glyph } = resolveExpression(look.mood, look.eyes);
  const face = layoutFace(pose, glyph, spec);
  const [eyeL, eyeR] = face.eyes.map((eye) => {
    const paint = eye.stroked
      ? `fill="none" stroke="${skin.eye}" stroke-width="${EYE_STROKE}" stroke-linecap="round" stroke-linejoin="round"`
      : `fill="${skin.eye}"`;
    return `<path d="${eye.d}" transform="${eyeTransform(eye)}" ${paint} />`;
  });
  return {
    body: `<path d="${spec.path}" fill="${skin.body}" />`,
    cheeks: face.cheeks
      .map(
        (c) =>
          `<ellipse cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" rx="${c.rx.toFixed(1)}" ry="${c.ry.toFixed(1)}" fill="${skin.cheek}" opacity="${skin.cheekOpacity}" />`,
      )
      .join(''),
    eyes: [eyeL, eyeR],
    charm: charmMarkup(look.charm, spec, face),
  };
}

export function portraitMarkup(look: GlimLook): string {
  const p = portraitParts(look);
  return p.body + p.cheeks + p.eyes.join('') + p.charm;
}
