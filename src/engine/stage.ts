import { charmMarkup } from './charms';
import { clamp, computeSkin, lerp } from './color';
import { EYE_STROKE, eyeTransform, layoutFace, resolveExpression } from './face';
import type { Glyph, Pose } from './moods';
import { blendOutlines, outlineToPath, sampleOutline, type Point } from './outline';
import type { GlimPreset } from './portrait';
import { SHAPES, type Anatomy } from './shapes';
import { GROUND_Y, type GlimPhysics } from './spring';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MORPH_SECONDS = 0.42;
const HEART = 'M 0,14 C -26,-4 -16,-24 0,-12 C 16,-24 26,-4 0,14 Z';

function append<K extends keyof SVGElementTagNameMap>(
  parent: SVGElement,
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent.appendChild(node);
  return node;
}

function blendNumbers<T extends object>(from: T, to: T, t: number): T {
  const out = { ...from } as Record<string, number>;
  for (const key of Object.keys(from)) {
    out[key] = lerp((from as Record<string, number>)[key], (to as Record<string, number>)[key], t);
  }
  return out as T;
}

function anatomyOf({ faceY, reach, top, side, bowX }: Anatomy): Anatomy {
  return { faceY, reach, top, side, bowX };
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export interface StageInput {
  readonly dt: number;
  /** 0 to 1 voice level, already simulated when there is no microphone. */
  readonly voice: number;
  readonly reducedMotion: boolean;
}

/** The living glim: glides between moods and shapes instead of swapping them. */
export class GlimStage {
  private readonly root: SVGGElement;
  private readonly body: SVGPathElement;
  private readonly cheeks: SVGEllipseElement[];
  private readonly eyes: SVGPathElement[];
  private readonly charm: SVGGElement;
  private readonly heart: SVGPathElement;

  private preset: GlimPreset;
  private pose: Pose;
  private glyph: Glyph;
  private openness = 1;
  private anatomy: Anatomy;
  private outline: Point[];
  private morph: { from: Point[]; to: Point[]; fromAnatomy: Anatomy; progress: number } | null = null;
  private charmCache = '';

  constructor(svg: SVGSVGElement, preset: GlimPreset) {
    svg.replaceChildren();
    this.root = append(svg, 'g');
    this.body = append(this.root, 'path', { class: 'glim-ink' });
    this.cheeks = [0, 1].map(() => append(this.root, 'ellipse', { class: 'glim-ink' }));
    this.eyes = [0, 1].map(() =>
      append(this.root, 'path', { class: 'glim-ink', 'stroke-width': EYE_STROKE, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    );
    this.charm = append(this.root, 'g');
    this.heart = append(svg, 'path', { d: HEART, fill: '#FF5C8D', opacity: 0 });

    const { pose, glyph } = resolveExpression(preset.mood, preset.eyes);
    this.preset = preset;
    this.pose = pose;
    this.glyph = glyph;
    this.anatomy = anatomyOf(SHAPES[preset.shape]);
    this.outline = sampleOutline(SHAPES[preset.shape].path);
    this.body.setAttribute('d', SHAPES[preset.shape].path);
  }

  setPreset(next: GlimPreset): void {
    if (next.shape !== this.preset.shape) {
      this.morph = {
        from: this.outline,
        to: sampleOutline(SHAPES[next.shape].path),
        fromAnatomy: this.anatomy,
        progress: 0,
      };
    }
    this.preset = next;
  }

  render(phys: GlimPhysics, { dt, voice, reducedMotion }: StageInput): void {
    this.stepMorph(reducedMotion ? Infinity : dt);

    const target = resolveExpression(this.preset.mood, this.preset.eyes);
    this.pose = blendNumbers(this.pose, target.pose, reducedMotion ? 1 : 1 - Math.exp(-dt * 12));
    this.stepGlyph(target.glyph, reducedMotion ? Infinity : dt);

    const speaking = this.preset.mood === 'speaking' ? voice : 0;
    const blink = 1 - Math.sin(Math.PI * phys.blink) * 0.92;
    const pose: Pose = {
      ...this.pose,
      gx: clamp(this.pose.gx + phys.gazeX * 0.45, -0.78, 0.78),
      gy: clamp(this.pose.gy + phys.gazeY * 0.32, -0.62, 0.36),
      eyeH: this.pose.eyeH * (1 + speaking * 0.22),
    };
    const face = layoutFace(pose, this.glyph, this.anatomy, this.openness * blink);
    const skin = computeSkin(this.preset.color, this.preset.theme);

    this.body.style.fill = skin.body;
    face.cheeks.forEach((c, i) => {
      const node = this.cheeks[i];
      node.setAttribute('cx', c.x.toFixed(1));
      node.setAttribute('cy', c.y.toFixed(1));
      node.setAttribute('rx', c.rx.toFixed(1));
      node.setAttribute('ry', c.ry.toFixed(1));
      node.style.fill = skin.cheek;
      node.style.opacity = String(skin.cheekOpacity);
    });
    face.eyes.forEach((e, i) => {
      const node = this.eyes[i];
      // Curved eyes have no height to shrink, so they shut by flattening.
      const shut = e.stroked ? ` scale(1 ${Math.max(0.08, this.openness).toFixed(2)})` : '';
      node.setAttribute('d', e.d);
      node.setAttribute('transform', eyeTransform(e) + shut);
      node.style.fill = e.stroked ? 'none' : skin.eye;
      node.style.stroke = e.stroked ? skin.eye : 'none';
    });

    const charm = charmMarkup(this.preset.charm, this.anatomy, face);
    if (charm !== this.charmCache) {
      this.charm.innerHTML = charm;
      this.charmCache = charm;
    }
    const worn = this.preset.charm === 'glasses' || this.preset.charm === 'headphones';
    this.charm.setAttribute(
      'transform',
      worn ? '' : `rotate(${(phys.charmSway * 0.6).toFixed(1)} 0 ${this.anatomy.top.toFixed(1)})`,
    );

    this.root.setAttribute(
      'transform',
      `translate(${phys.dragX.toFixed(1)} ${(GROUND_Y + phys.hopY + phys.dragY).toFixed(1)}) ` +
        `rotate(${(phys.tilt + phys.dragX * 0.14).toFixed(1)}) ` +
        `scale(${phys.sx.toFixed(3)} ${phys.sy.toFixed(3)}) translate(0 ${-GROUND_Y})`,
    );
    this.heart.setAttribute('opacity', phys.heartPop.toFixed(2));
    this.heart.setAttribute(
      'transform',
      `translate(78 ${(this.anatomy.top - 4 - (1 - phys.heartPop) * 26).toFixed(1)})`,
    );
  }

  private stepMorph(dt: number): void {
    if (!this.morph) return;
    const { from, to, fromAnatomy } = this.morph;
    const spec = SHAPES[this.preset.shape];
    this.morph.progress = Math.min(1, this.morph.progress + dt / MORPH_SECONDS);
    const t = easeOut(this.morph.progress);
    this.outline = blendOutlines(from, to, t);
    this.anatomy = blendNumbers(fromAnatomy, anatomyOf(spec), t);
    if (this.morph.progress === 1) {
      this.morph = null;
      this.body.setAttribute('d', spec.path);
    } else {
      this.body.setAttribute('d', outlineToPath(this.outline));
    }
  }

  /** Changes eye drawings behind a blink so they never pop. */
  private stepGlyph(target: Glyph, dt: number): void {
    if (this.glyph !== target) {
      this.openness = Math.max(0, this.openness - dt * 13);
      if (this.openness === 0) this.glyph = target;
    }
    if (this.glyph === target) this.openness = Math.min(1, this.openness + dt * 9);
  }
}
