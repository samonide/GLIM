import type { EyeStyleKey } from './charms';
import { clamp } from './color';
import { getMood, type Glyph, type MoodKey, type Pose } from './moods';
import type { Anatomy } from './shapes';

export interface EyeLayout {
  readonly x: number;
  readonly y: number;
  /** Horizontal foreshortening as the eye nears the edge of the ball. */
  readonly squeeze: number;
  readonly rotate: number;
  readonly d: string;
  readonly stroked: boolean;
}

export interface CheekLayout {
  readonly x: number;
  readonly y: number;
  readonly rx: number;
  readonly ry: number;
}

export interface FaceLayout {
  readonly eyes: readonly [EyeLayout, EyeLayout];
  readonly cheeks: readonly [CheekLayout, CheekLayout];
}

export const EYE_STROKE = 9.5;
const EYE_SPREAD = 0.32;
const CHEEK_SPREAD = 0.62;
const CHEEK_DROP = 0.36;

const STYLE_GLYPH: Readonly<Record<EyeStyleKey, Glyph>> = {
  bead: 'open',
  starry: 'spark',
  arcs: 'up',
  anime: 'open',
};

/** Combines what the mood asks for with the chosen eye style. */
export function resolveExpression(mood: MoodKey, style: EyeStyleKey): { pose: Pose; glyph: Glyph } {
  const spec = getMood(mood);
  if (spec.glyph) return { pose: spec.pose, glyph: spec.glyph };
  if (style !== 'anime') return { pose: spec.pose, glyph: STYLE_GLYPH[style] };
  const size = (spec.pose.eyeW + spec.pose.eyeH) * 0.56;
  return { pose: { ...spec.pose, eyeW: size, eyeH: size }, glyph: 'open' };
}

function eyePath(glyph: Glyph, w: number, h: number): string {
  const n = (v: number) => v.toFixed(1);
  if (glyph === 'up') return 'M -13,6 Q 0,-13 13,6';
  if (glyph === 'down') return 'M -13,-4 Q 0,11 13,-4';
  if (glyph === 'cross') return 'M -9,-9 L 9,9 M 9,-9 L -9,9';
  if (glyph === 'spark') {
    const y = h * 0.56;
    const x = Math.max(w * 0.7, h * 0.46);
    return `M 0,${n(-y)} Q ${n(x * 0.2)},${n(-y * 0.2)} ${n(x)},0 Q ${n(x * 0.2)},${n(y * 0.2)} 0,${n(y)} Q ${n(-x * 0.2)},${n(y * 0.2)} ${n(-x)},0 Q ${n(-x * 0.2)},${n(-y * 0.2)} 0,${n(-y)} Z`;
  }
  const x = w / 2;
  const y = h / 2;
  const r = Math.min(x, y);
  const arc = (ex: number, ey: number) => `A ${n(r)} ${n(r)} 0 0 1 ${n(ex)},${n(ey)}`;
  return `M ${n(-x)},${n(-y + r)} ${arc(-x + r, -y)} L ${n(x - r)},${n(-y)} ${arc(x, -y + r)} L ${n(x)},${n(y - r)} ${arc(x - r, y)} L ${n(-x + r)},${n(y)} ${arc(-x, y - r)} Z`;
}

/** Projects the eyes and cheeks onto the ball. `openness` runs from 0 (shut) to 1. */
export function layoutFace(
  pose: Pose,
  glyph: Glyph,
  body: Pick<Anatomy, 'faceY' | 'reach'>,
  openness = 1,
): FaceLayout {
  const project = (dx: number, dy: number) => {
    const yaw = pose.gx * 0.95 + dx;
    const pitch = pose.gy * 0.8 + dy;
    return {
      x: Math.sin(yaw) * body.reach * Math.cos(pitch),
      y: Math.sin(pitch) * body.reach + body.faceY,
      squeeze: clamp(Math.cos(yaw), 0.3, 1),
    };
  };
  const eye = (side: -1 | 1): EyeLayout => {
    const height = pose.eyeH * (side > 0 ? pose.rightEye : 1) * openness;
    return {
      ...project(side * EYE_SPREAD, 0),
      rotate: pose.lean + pose.droop * side,
      d: eyePath(glyph, pose.eyeW, Math.max(4, height)),
      stroked: glyph === 'up' || glyph === 'down' || glyph === 'cross',
    };
  };
  const cheek = (side: -1 | 1): CheekLayout => {
    const { x, y, squeeze } = project(side * CHEEK_SPREAD, CHEEK_DROP);
    return { x, y, rx: 12 * squeeze * pose.cheek, ry: 7 * pose.cheek };
  };
  return { eyes: [eye(-1), eye(1)], cheeks: [cheek(-1), cheek(1)] };
}

export function eyeTransform(eye: EyeLayout): string {
  return `translate(${eye.x.toFixed(1)} ${eye.y.toFixed(1)}) rotate(${eye.rotate.toFixed(1)}) scale(${eye.squeeze.toFixed(3)} 1)`;
}
