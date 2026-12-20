import type { CharmKey, EyeStyleKey } from './charms';
import { BROW_MOODS, BROW_PATHS, getMouthLinePath, type MoodKey } from './moods';
import { clamp, computePlushShader } from './shader';
import { SHAPES, type ShapeKey } from './shapes';
import type { GlimPhysics } from './spring';

export const SVG_NS = 'http://www.w3.org/2000/svg';

export type ThemeMode = 'light' | 'dark';

export interface GlimPreset {
  shape: ShapeKey;
  color: string;
  colorName: string;
  mood: MoodKey;
  charm: CharmKey;
  eyes: EyeStyleKey;
  theme: ThemeMode;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    n.setAttribute(k, String(v));
  }
  return n;
}

interface PlushEyeRig {
  g: SVGGElement;
  creamHalo: SVGEllipseElement;
  gazeG: SVGGElement;
  beadG: SVGGElement;
  beadOval: SVGEllipseElement;
  beadShine1: SVGEllipseElement;
  beadShine2: SVGCircleElement;
  starryG: SVGGElement;
  starBase: SVGEllipseElement;
  starShape: SVGPathElement;
  animeG: SVGGElement;
  animeBase: SVGEllipseElement;
  animeIris: SVGEllipseElement;
  oEye: SVGCircleElement;
  lidTop: SVGRectElement;
  happyArc: SVGPathElement;
  laughArc: SVGPathElement;
  errorX: SVGPathElement;
  sleepyArc: SVGPathElement;
  cx: number;
  cy: number;
}

export interface HeroRig {
  bgStop0: SVGStopElement;
  bgStop1: SVGStopElement;
  bgStop2: SVGStopElement;
  blushStop0: SVGStopElement;
  blushStop1: SVGStopElement;
  blushStop2: SVGStopElement;
  shStop0: SVGStopElement;
  shStop1: SVGStopElement;
  shStop2: SVGStopElement;
  bodyClipPath: SVGPathElement;
  mouthClipPath: SVGPathElement;
  shadowOuter: SVGEllipseElement;
  shadowInner: SVGEllipseElement;
  rootG: SVGGElement;
  sootMotesG: SVGGElement;
  bunnyEarsG: SVGGElement;
  bunnyEarL: SVGGElement;
  bunnyEarLPath: SVGPathElement;
  bunnyEarLIn: SVGPathElement;
  bunnyEarR: SVGGElement;
  bunnyEarRPath: SVGPathElement;
  bunnyEarRIn: SVGPathElement;
  bunnyEarRFold: SVGPathElement;
  bodyPath: SVGPathElement;
  bodyOutline: SVGPathElement;
  bellyOval: SVGEllipseElement;
  kittyStripesG: SVGGElement;
  kittyWhiskersG: SVGGElement;
  cushionArcPath: SVGPathElement;
  cloudPuffsG: SVGGElement;
  cloudCrease1: SVGPathElement;
  cloudCrease2: SVGPathElement;
  innerEarsG: SVGGElement;
  ghostArmsG: SVGGElement;
  ghostArmL: SVGPathElement;
  ghostArmR: SVGPathElement;
  bmoG: SVGGElement;
  bmoScreenRect: SVGRectElement;
  faceG: SVGGElement;
  blushL: SVGEllipseElement;
  blushR: SVGEllipseElement;
  eyeL: PlushEyeRig;
  eyeR: PlushEyeRig;
  browL: SVGPathElement;
  browR: SVGPathElement;
  mouthLine: SVGPathElement;
  mouthOpen: SVGEllipseElement;
  mouthHappyG: SVGGElement;
  mouthHappyBg: SVGPathElement;
  mouthTongue: SVGEllipseElement;
  tearG: SVGGElement;
  charmMap: Record<Exclude<CharmKey, 'none'>, SVGGElement>;
  fxThinking: SVGGElement;
  fxSleepy: SVGGElement;
  fxListen: SVGGElement;
  fxExcited: SVGGElement;
  fxConfused: SVGTextElement;
  fxError: SVGGElement;
  fxHeart: SVGPathElement;
}

export interface MiniRig {
  svg: SVGSVGElement;
  s0: SVGStopElement;
  s1: SVGStopElement;
  body: SVGPathElement;
  bmoScr: SVGRectElement;
  blL: SVGEllipseElement;
  blR: SVGEllipseElement;
  hL: SVGCircleElement;
  hR: SVGCircleElement;
  eL: SVGEllipseElement;
  eR: SVGEllipseElement;
  shL: SVGCircleElement;
  shR: SVGCircleElement;
  happyArc: SVGPathElement;
  errArc: SVGPathElement;
  sleepArc: SVGPathElement;
  mouth: SVGPathElement;
  charms: Record<Exclude<CharmKey, 'none'>, SVGElement>;
}

export function buildHeroRig(heroSvg: SVGSVGElement): HeroRig {
  while (heroSvg.firstChild) heroSvg.removeChild(heroSvg.firstChild);

  const defs = svgEl('defs');

  const bodyGrad = svgEl('linearGradient', { id: 'glim-plush-grad', x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
  const bgStop0 = svgEl('stop', { offset: '0%' });
  const bgStop1 = svgEl('stop', { offset: '62%' });
  const bgStop2 = svgEl('stop', { offset: '100%' });
  bodyGrad.append(bgStop0, bgStop1, bgStop2);

  const blushGrad = svgEl('radialGradient', { id: 'glim-blush-grad', cx: '50%', cy: '50%', r: '50%' });
  const blushStop0 = svgEl('stop', { offset: '0%', 'stop-opacity': '0.78' });
  const blushStop1 = svgEl('stop', { offset: '62%', 'stop-opacity': '0.38' });
  const blushStop2 = svgEl('stop', { offset: '100%', 'stop-opacity': '0' });
  blushGrad.append(blushStop0, blushStop1, blushStop2);

  const shadowGrad = svgEl('radialGradient', { id: 'glim-shadow-grad', cx: '50%', cy: '50%', r: '50%' });
  const shStop0 = svgEl('stop', { offset: '0%', 'stop-color': '#38302A', 'stop-opacity': '0.18' });
  const shStop1 = svgEl('stop', { offset: '60%', 'stop-color': '#38302A', 'stop-opacity': '0.07' });
  const shStop2 = svgEl('stop', { offset: '100%', 'stop-color': '#38302A', 'stop-opacity': '0' });
  shadowGrad.append(shStop0, shStop1, shStop2);

  const bodyClip = svgEl('clipPath', { id: 'glim-body-clip' });
  const bodyClipPath = svgEl('path');
  bodyClip.appendChild(bodyClipPath);

  const mouthClip = svgEl('clipPath', { id: 'glim-mouth-clip' });
  const mouthClipPath = svgEl('path', { d: 'M 130 156 Q 140 172 150 156 Z' });
  mouthClip.appendChild(mouthClipPath);

  const softBlur = svgEl('filter', { id: 'glim-soft-blur', x: '-30%', y: '-30%', width: '160%', height: '160%' });
  softBlur.appendChild(svgEl('feGaussianBlur', { stdDeviation: '5.5' }));

  const tinyBlur = svgEl('filter', { id: 'glim-tiny-blur', x: '-25%', y: '-25%', width: '150%', height: '150%' });
  tinyBlur.appendChild(svgEl('feGaussianBlur', { stdDeviation: '3.2' }));

  defs.append(bodyGrad, blushGrad, shadowGrad, bodyClip, mouthClip, softBlur, tinyBlur);
  heroSvg.appendChild(defs);

  const shadowOuter = svgEl('ellipse', { cx: 140, cy: 235, rx: 86, ry: 13, fill: 'url(#glim-shadow-grad)', filter: 'url(#glim-soft-blur)' });
  const shadowInner = svgEl('ellipse', { cx: 140, cy: 234, rx: 56, ry: 6, fill: 'url(#glim-shadow-grad)' });
  heroSvg.append(shadowOuter, shadowInner);

  const rootG = svgEl('g');

  // 1. Soot Puff stray motes
  const sootMotesG = svgEl('g', { style: 'display:none' });
  for (const [mx, my, mr] of [[42, 108, 4.4], [238, 114, 3.8], [36, 178, 3.2], [244, 182, 4.0]] as const) {
    sootMotesG.appendChild(svgEl('circle', { cx: mx, cy: my, r: mr, 'stroke-width': 1.8 }));
  }
  rootG.appendChild(sootMotesG);

  // 2. Bunny ears (left upright, right floppy bent)
  const bunnyEarsG = svgEl('g', { style: 'display:none' });
  const bunnyEarL = svgEl('g');
  const bunnyEarLPath = svgEl('path', {
    d: 'M 94,114 C 74,72 78,24 102,20 C 122,17 132,52 126,106 Z',
    fill: 'url(#glim-plush-grad)',
    'stroke-width': 2.8,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
  const bunnyEarLIn = svgEl('path', { d: 'M 98,100 C 86,68 88,36 102,33 C 114,31 120,58 117,96 Z' });
  bunnyEarL.append(bunnyEarLPath, bunnyEarLIn);

  const bunnyEarR = svgEl('g');
  const bunnyEarRPath = svgEl('path', {
    d: 'M 156,106 C 156,56 172,22 195,28 C 218,34 234,64 222,82 C 213,95 196,86 190,72 C 186,85 184,99 184,114 Z',
    fill: 'url(#glim-plush-grad)',
    'stroke-width': 2.8,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
  const bunnyEarRIn = svgEl('path', { d: 'M 164,98 C 164,65 176,38 190,42 C 198,44 198,60 188,68 C 182,76 178,88 178,102 Z' });
  const bunnyEarRFold = svgEl('path', { d: 'M 190,72 Q 196,62 206,63', fill: 'none', 'stroke-width': 2.3, 'stroke-linecap': 'round', opacity: 0.65 });
  bunnyEarR.append(bunnyEarRPath, bunnyEarRIn, bunnyEarRFold);
  bunnyEarsG.append(bunnyEarL, bunnyEarR);
  rootG.appendChild(bunnyEarsG);

  // 3. Soft matte plush body + clipped interior patches
  const bodyPath = svgEl('path', {
    fill: 'url(#glim-plush-grad)',
    'stroke-width': 2.8,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
  rootG.appendChild(bodyPath);

  const clippedPlush = svgEl('g', { 'clip-path': 'url(#glim-body-clip)' });
  const bellyOval = svgEl('ellipse', { cx: 140, cy: 216, rx: 54, ry: 28, style: 'display:none', opacity: 0.88 });

  const kittyStripesG = svgEl('g', { style: 'display:none' });
  kittyStripesG.appendChild(svgEl('path', { d: 'M 140,80 L 140,101', fill: 'none', 'stroke-width': 6.6, 'stroke-linecap': 'round', opacity: 0.62 }));
  kittyStripesG.appendChild(svgEl('path', { d: 'M 123,82 Q 125,92 128,99', fill: 'none', 'stroke-width': 5.4, 'stroke-linecap': 'round', opacity: 0.54 }));
  kittyStripesG.appendChild(svgEl('path', { d: 'M 157,82 Q 155,92 152,99', fill: 'none', 'stroke-width': 5.4, 'stroke-linecap': 'round', opacity: 0.54 }));

  const cushionArcPath = svgEl('path', { fill: 'none', 'stroke-width': 18, 'stroke-linecap': 'round', opacity: 0.14, filter: 'url(#glim-tiny-blur)' });

  const cloudPuffsG = svgEl('g', { style: 'display:none' });
  const cloudCrease1 = svgEl('path', { d: 'M 58,136 Q 69,137 76,144', fill: 'none', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.3 });
  const cloudCrease2 = svgEl('path', { d: 'M 192,122 Q 186,129 183,137', fill: 'none', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.3 });
  cloudPuffsG.append(cloudCrease1, cloudCrease2);

  clippedPlush.append(bellyOval, kittyStripesG, cushionArcPath, cloudPuffsG);
  rootG.appendChild(clippedPlush);

  const bodyOutline = svgEl('path', {
    fill: 'none',
    'stroke-width': 2.8,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });
  rootG.appendChild(bodyOutline);

  const innerEarsG = svgEl('g');
  const kittyWhiskersG = svgEl('g', { style: 'display:none' });
  for (const d of ['M 42,160 L 58,163', 'M 44,173 L 59,172', 'M 238,160 L 222,163', 'M 236,173 L 221,172']) {
    kittyWhiskersG.appendChild(svgEl('path', { d, fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.65 }));
  }
  rootG.append(innerEarsG, kittyWhiskersG);

  const ghostArmsG = svgEl('g', { style: 'display:none' });
  const ghostArmL = svgEl('path', {
    d: 'M 64,162 C 45,165 44,185 63,189 C 72,191 79,185 77,176',
    fill: 'url(#glim-plush-grad)',
    'stroke-width': 2.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  const ghostArmR = svgEl('path', {
    d: 'M 216,162 C 235,165 236,185 217,189 C 208,191 201,185 203,176',
    fill: 'url(#glim-plush-grad)',
    'stroke-width': 2.8,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  ghostArmsG.append(ghostArmL, ghostArmR);
  rootG.appendChild(ghostArmsG);

  // Pocket Bot matte felt screen + pastel buttons
  const bmoG = svgEl('g', { style: 'display:none' });
  const bmoScreenRect = svgEl('rect', { x: 68, y: 82, width: 144, height: 102, rx: 24, fill: '#2D323A', 'stroke-width': 2.6 });
  bmoG.appendChild(bmoScreenRect);
  bmoG.appendChild(svgEl('rect', { x: 77, y: 201, width: 24, height: 8, rx: 4, fill: '#F7D87B', stroke: '#AD8B34', 'stroke-width': 1.8 }));
  bmoG.appendChild(svgEl('rect', { x: 85, y: 193, width: 8, height: 24, rx: 4, fill: '#F7D87B', stroke: '#AD8B34', 'stroke-width': 1.8 }));
  bmoG.appendChild(svgEl('rect', { x: 86, y: 201.8, width: 6, height: 6.4, fill: '#F7D87B' }));
  for (const sx of [128, 136, 144]) {
    bmoG.appendChild(svgEl('circle', { cx: sx, cy: 206, r: 2.0, fill: 'rgba(42,36,38,0.34)' }));
  }
  bmoG.appendChild(svgEl('circle', { cx: 178, cy: 206, r: 7.4, fill: '#F5928C', stroke: '#AC4E49', 'stroke-width': 1.8 }));
  bmoG.appendChild(svgEl('circle', { cx: 198, cy: 198, r: 5.8, fill: '#8CE0C4', stroke: '#428A72', 'stroke-width': 1.8 }));
  rootG.appendChild(bmoG);

  // Kawaii wide-set low plushie face
  const faceG = svgEl('g');
  const blushL = svgEl('ellipse', { cx: 84, cy: 166, rx: 17.5, ry: 9.8, fill: 'url(#glim-blush-grad)', opacity: 0.78 });
  const blushR = svgEl('ellipse', { cx: 196, cy: 166, rx: 17.5, ry: 9.8, fill: 'url(#glim-blush-grad)', opacity: 0.78 });
  faceG.append(blushL, blushR);

  const createPlushEye = (cx: number, cy: number, isLeft: boolean): PlushEyeRig => {
    const g = svgEl('g');
    const creamHalo = svgEl('ellipse', { cx, cy, rx: 13.4, ry: 14.2, fill: '#FFFDF7', opacity: 0 });
    const gazeG = svgEl('g');

    const beadG = svgEl('g');
    const beadOval = svgEl('ellipse', { cx, cy, rx: 9.6, ry: 10.8, fill: '#262024' });
    const beadShine1 = svgEl('ellipse', {
      cx: cx - 3.1,
      cy: cy - 3.5,
      rx: 3.4,
      ry: 2.9,
      transform: `rotate(-20 ${cx - 3.1} ${cy - 3.5})`,
      fill: '#FFFFFF',
    });
    const beadShine2 = svgEl('circle', { cx: cx + 2.8, cy: cy + 3.6, r: 1.25, fill: '#FFFFFF', opacity: 0.78 });
    beadG.append(beadOval, beadShine1, beadShine2);

    const starryG = svgEl('g', { opacity: 0 });
    const starBase = svgEl('ellipse', { cx, cy, rx: 10.8, ry: 11.8, fill: '#262024' });
    const starShape = svgEl('path', {
      d: `M ${cx} ${cy - 7.4} Q ${cx + 1.5} ${cy - 1.5} ${cx + 7.4} ${cy} Q ${cx + 1.5} ${cy + 1.5} ${cx} ${cy + 7.4} Q ${cx - 1.5} ${cy + 1.5} ${cx - 7.4} ${cy} Q ${cx - 1.5} ${cy - 1.5} ${cx} ${cy - 7.4} Z`,
      fill: '#FFFDF2',
    });
    const starDot1 = svgEl('circle', { cx: cx + 5.2, cy: cy - 5.2, r: 1.5, fill: '#FFE788' });
    const starDot2 = svgEl('circle', { cx: cx - 4.8, cy: cy + 4.8, r: 1.2, fill: '#FFFFFF', opacity: 0.9 });
    starryG.append(starBase, starShape, starDot1, starDot2);

    const animeG = svgEl('g', { opacity: 0 });
    const animeBase = svgEl('ellipse', { cx, cy, rx: 11.2, ry: 13.8, fill: '#262024' });
    const animeIris = svgEl('ellipse', { cx, cy: cy + 4.2, rx: 7.4, ry: 5.8, opacity: 0.85 });
    const animePupil = svgEl('ellipse', { cx, cy: cy - 0.5, rx: 5.4, ry: 6.8, fill: '#1D171B' });
    const animeHi1 = svgEl('ellipse', {
      cx: cx - 3.4,
      cy: cy - 5.2,
      rx: 4.1,
      ry: 4.8,
      transform: `rotate(-14 ${cx - 3.4} ${cy - 5.2})`,
      fill: '#FFFFFF',
    });
    const animeHi2 = svgEl('circle', { cx: cx + 3.6, cy: cy + 5.6, r: 1.8, fill: '#FFFFFF', opacity: 0.92 });
    animeG.append(animeBase, animeIris, animePupil, animeHi1, animeHi2);

    const oEye = svgEl('circle', { cx, cy, r: 7.2, fill: 'none', 'stroke-width': 3.2, opacity: 0 });
    gazeG.append(beadG, starryG, animeG, oEye);

    const lidTop = svgEl('rect', { x: cx - 18, y: cy - 19, width: 36, height: 0, rx: 4 });
    const happyArc = svgEl('path', {
      d: `M ${cx - 10.5} ${cy + 3.5} Q ${cx} ${cy - 8.5} ${cx + 10.5} ${cy + 3.5}`,
      fill: 'none',
      'stroke-width': 4.0,
      'stroke-linecap': 'round',
      opacity: 0,
    });
    const laughArc = svgEl('path', {
      d: isLeft
        ? `M ${cx - 8.5} ${cy - 6} L ${cx + 6.5} ${cy + 0.5} L ${cx - 8.5} ${cy + 6.5}`
        : `M ${cx + 8.5} ${cy - 6} L ${cx - 6.5} ${cy + 0.5} L ${cx + 8.5} ${cy + 6.5}`,
      fill: 'none',
      'stroke-width': 3.9,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      opacity: 0,
    });
    const errorX = svgEl('path', {
      d: `M ${cx - 7.5} ${cy - 7.5} L ${cx + 7.5} ${cy + 7.5} M ${cx + 7.5} ${cy - 7.5} L ${cx - 7.5} ${cy + 7.5}`,
      fill: 'none',
      'stroke-width': 3.8,
      'stroke-linecap': 'round',
      opacity: 0,
    });
    const sleepyArc = svgEl('path', {
      d: `M ${cx - 10} ${cy + 1} Q ${cx} ${cy + 8.5} ${cx + 10} ${cy + 1}`,
      fill: 'none',
      'stroke-width': 3.6,
      'stroke-linecap': 'round',
      opacity: 0,
    });

    g.append(creamHalo, gazeG, lidTop, happyArc, laughArc, errorX, sleepyArc);
    return {
      g, creamHalo, gazeG,
      beadG, beadOval, beadShine1, beadShine2,
      starryG, starBase, starShape,
      animeG, animeBase, animeIris, animePupil,
      oEye, lidTop, happyArc, laughArc, errorX, sleepyArc, cx, cy,
    };
  };

  const eyeL = createPlushEye(103, 152, true);
  const eyeR = createPlushEye(177, 152, false);
  faceG.append(eyeL.g, eyeR.g);

  const browL = svgEl('path', { fill: 'none', 'stroke-width': 3.1, 'stroke-linecap': 'round', opacity: 0 });
  const browR = svgEl('path', { fill: 'none', 'stroke-width': 3.1, 'stroke-linecap': 'round', opacity: 0 });
  faceG.append(browL, browR);

  const mouthLine = svgEl('path', { fill: 'none', 'stroke-width': 3.0, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const mouthOpen = svgEl('ellipse', { cx: 140, cy: 159, rx: 5.5, ry: 4.5, 'stroke-width': 2.2, opacity: 0 });
  const mouthHappyG = svgEl('g', { opacity: 0 });
  const mouthHappyBg = svgEl('path', { d: 'M 130 156 Q 140 171 150 156 Z', fill: '#C95A68', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
  const tongueG = svgEl('g', { 'clip-path': 'url(#glim-mouth-clip)' });
  const mouthTongue = svgEl('ellipse', { cx: 140, cy: 168, rx: 7.5, ry: 4.8, fill: '#FF9EA8' });
  tongueG.appendChild(mouthTongue);
  mouthHappyG.append(mouthHappyBg, tongueG);
  faceG.append(mouthLine, mouthOpen, mouthHappyG);

  const tearG = svgEl('g', { opacity: 0 });
  tearG.appendChild(svgEl('path', { d: 'M 94,167 Q 99,176 94,180 Q 89,176 94,167 Z', fill: '#8CD4FA', stroke: '#4E98C4', 'stroke-width': 1.2 }));
  tearG.appendChild(svgEl('circle', { cx: 92.8, cy: 174.5, r: 1.2, fill: '#FFFFFF' }));
  faceG.appendChild(tearG);

  rootG.appendChild(faceG);

  // 8 cozy felt/plush charms
  const charmsG = svgEl('g');

  const cSprout = svgEl('g');
  cSprout.appendChild(svgEl('path', { d: 'M 140 82 C 141 68 139 58 138 50', fill: 'none', stroke: '#4A824E', 'stroke-width': 4.2, 'stroke-linecap': 'round' }));
  cSprout.appendChild(svgEl('path', { d: 'M 138 56 C 114 54 106 32 124 27 C 138 24 143 42 138 56 Z', fill: '#82CE84', stroke: '#3F7644', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  cSprout.appendChild(svgEl('path', { d: 'M 135 52 Q 127 43 122 37', fill: 'none', stroke: '#4B8650', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.55 }));
  cSprout.appendChild(svgEl('path', { d: 'M 139 58 C 163 54 172 34 154 29 C 141 26 137 44 139 58 Z', fill: '#6FC073', stroke: '#3F7644', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
  cSprout.appendChild(svgEl('path', { d: 'M 141 53 Q 150 44 155 39', fill: 'none', stroke: '#417A46', 'stroke-width': 1.8, 'stroke-linecap': 'round', opacity: 0.5 }));

  const cPhones = svgEl('g', { style: 'display:none' });
  cPhones.appendChild(svgEl('path', { d: 'M 54 146 C 52 54 228 54 226 146', fill: 'none', stroke: '#8A7B6D', 'stroke-width': 12.5, 'stroke-linecap': 'round' }));
  cPhones.appendChild(svgEl('path', { d: 'M 54 146 C 52 54 228 54 226 146', fill: 'none', stroke: '#F7F0E4', 'stroke-width': 7.5, 'stroke-linecap': 'round' }));
  cPhones.appendChild(svgEl('rect', { x: 48, y: 122, width: 12, height: 48, rx: 6, fill: '#F7F0E4', stroke: '#8A7B6D', 'stroke-width': 2.4 }));
  cPhones.appendChild(svgEl('rect', { x: 32, y: 120, width: 22, height: 52, rx: 11, fill: '#F49182', stroke: '#A44D41', 'stroke-width': 2.6 }));
  cPhones.appendChild(svgEl('rect', { x: 38, y: 132, width: 7, height: 24, rx: 3.5, fill: '#FAC0B6', opacity: 0.72 }));
  cPhones.appendChild(svgEl('rect', { x: 220, y: 122, width: 12, height: 48, rx: 6, fill: '#F7F0E4', stroke: '#8A7B6D', 'stroke-width': 2.4 }));
  cPhones.appendChild(svgEl('rect', { x: 226, y: 120, width: 22, height: 52, rx: 11, fill: '#F49182', stroke: '#A44D41', 'stroke-width': 2.6 }));
  cPhones.appendChild(svgEl('rect', { x: 235, y: 132, width: 7, height: 24, rx: 3.5, fill: '#FAC0B6', opacity: 0.72 }));

  const cGlasses = svgEl('g', { style: 'display:none' });
  cGlasses.appendChild(svgEl('circle', { cx: 103, cy: 152, r: 22.5, fill: 'rgba(255,252,244,0.16)', stroke: '#8A6342', 'stroke-width': 3.2 }));
  cGlasses.appendChild(svgEl('circle', { cx: 177, cy: 152, r: 22.5, fill: 'rgba(255,252,244,0.16)', stroke: '#8A6342', 'stroke-width': 3.2 }));
  cGlasses.appendChild(svgEl('path', { d: 'M 125.5 151 Q 140 144 154.5 151', fill: 'none', stroke: '#8A6342', 'stroke-width': 3.0, 'stroke-linecap': 'round' }));
  cGlasses.appendChild(svgEl('path', { d: 'M 75 150 L 80.5 151 M 199.5 151 L 205 150', stroke: '#8A6342', 'stroke-width': 2.8, 'stroke-linecap': 'round' }));
  cGlasses.appendChild(svgEl('path', { d: 'M 89 142 L 97 135 M 163 142 L 171 135', stroke: 'rgba(255,255,255,0.68)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));

  const cHalo = svgEl('g', { style: 'display:none' });
  cHalo.appendChild(svgEl('ellipse', { cx: 140, cy: 48, rx: 38, ry: 9.5, fill: 'none', stroke: '#FBE38A', 'stroke-width': 11, opacity: 0.42, filter: 'url(#glim-tiny-blur)' }));
  cHalo.appendChild(svgEl('ellipse', { cx: 140, cy: 48, rx: 37, ry: 9.2, fill: 'none', stroke: '#C69730', 'stroke-width': 8.2 }));
  cHalo.appendChild(svgEl('ellipse', { cx: 140, cy: 48, rx: 37, ry: 9.2, fill: 'none', stroke: '#F9DB74', 'stroke-width': 4.4 }));

  const cAntenna = svgEl('g', { style: 'display:none' });
  cAntenna.appendChild(svgEl('path', { d: 'M 140 82 C 138 66 144 55 152 46', fill: 'none', stroke: '#6A5E58', 'stroke-width': 3.8, 'stroke-linecap': 'round' }));
  cAntenna.appendChild(svgEl('circle', { cx: 155, cy: 41, r: 11.5, fill: '#F8A658', stroke: '#AD6628', 'stroke-width': 2.6 }));
  cAntenna.appendChild(svgEl('circle', { cx: 151.5, cy: 37.5, r: 3.0, fill: '#FFE7BD', opacity: 0.72 }));

  const cCrown = svgEl('g', { style: 'display:none' });
  cCrown.appendChild(svgEl('path', {
    d: 'M 116 82 C 114 70 112 58 117 55 C 122 52 126 63 130 65 C 134 55 137 46 140 46 C 143 46 146 55 150 65 C 154 63 158 52 163 55 C 168 58 166 70 164 82 Q 140 88 116 82 Z',
    fill: '#F7D262',
    stroke: '#AD8326',
    'stroke-width': 2.6,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  }));
  cCrown.appendChild(svgEl('circle', { cx: 140, cy: 71, r: 4.2, fill: '#F2828C', stroke: '#AD4854', 'stroke-width': 1.5 }));
  cCrown.appendChild(svgEl('circle', { cx: 126, cy: 73, r: 2.3, fill: '#FFF4D4' }));
  cCrown.appendChild(svgEl('circle', { cx: 154, cy: 73, r: 2.3, fill: '#FFF4D4' }));

  const cBow = svgEl('g', { style: 'display:none' });
  cBow.appendChild(svgEl('path', {
    d: 'M -5 -2 C -28 -22 -38 8 -14 14 C -8 15 -4 8 -5 -2 Z',
    fill: '#F698B4',
    stroke: '#AC526F',
    'stroke-width': 2.5,
    'stroke-linejoin': 'round',
  }));
  cBow.appendChild(svgEl('path', {
    d: 'M 5 -2 C 28 -22 38 8 14 14 C 8 15 4 8 5 -2 Z',
    fill: '#F698B4',
    stroke: '#AC526F',
    'stroke-width': 2.5,
    'stroke-linejoin': 'round',
  }));
  cBow.appendChild(svgEl('path', { d: 'M -10 2 L -18 4 M 10 2 L 18 4', stroke: '#AC526F', 'stroke-width': 2.0, 'stroke-linecap': 'round', opacity: 0.65 }));
  cBow.appendChild(svgEl('ellipse', { cx: 0, cy: 2, rx: 8.2, ry: 7.4, fill: '#F9AFC6', stroke: '#AC526F', 'stroke-width': 2.5 }));

  const charmMap: Record<Exclude<CharmKey, 'none'>, SVGGElement> = {
    sprout: cSprout,
    headphones: cPhones,
    glasses: cGlasses,
    halo: cHalo,
    antenna: cAntenna,
    crown: cCrown,
    bow: cBow,
  };
  charmsG.append(cSprout, cPhones, cGlasses, cHalo, cAntenna, cCrown, cBow);
  rootG.appendChild(charmsG);
  heroSvg.appendChild(rootG);

  // Ambient storybook mood particles
  const fxThinking = svgEl('g', { opacity: 0 });
  for (const [bx, by, br] of [[218, 92, 5], [233, 74, 7.2], [250, 52, 10.5]] as const) {
    fxThinking.appendChild(svgEl('circle', { cx: bx, cy: by, r: br, fill: 'var(--surface-elevated)', stroke: 'var(--ink-subtle)', 'stroke-width': 2.0 }));
  }

  const fxSleepy = svgEl('g', { opacity: 0 });
  ['z', 'Z', 'z'].forEach((ch, idx) => {
    const tx = svgEl('text', {
      x: 208 + idx * 15,
      y: 94 - idx * 18,
      fill: 'var(--ink-muted)',
      'font-family': 'DM Sans, sans-serif',
      'font-weight': 700,
      'font-size': 13 + idx * 4,
    });
    tx.textContent = ch;
    fxSleepy.appendChild(tx);
  });

  const fxListen = svgEl('g', { opacity: 0 });
  fxListen.appendChild(svgEl('path', { d: 'M 238 136 A 20 20 0 0 1 238 166', fill: 'none', stroke: 'var(--ink-muted)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
  fxListen.appendChild(svgEl('path', { d: 'M 250 128 A 32 32 0 0 1 250 174', fill: 'none', stroke: 'var(--ink-subtle)', 'stroke-width': 2.0, 'stroke-linecap': 'round' }));

  const fxExcited = svgEl('g', { opacity: 0 });
  for (const [sx, sy, sr] of [[46, 80, 9.5], [234, 78, 10.5], [224, 112, 5.5]] as const) {
    fxExcited.appendChild(svgEl('path', {
      d: `M ${sx} ${sy - sr} Q ${sx + sr * 0.22} ${sy - sr * 0.22} ${sx + sr} ${sy} Q ${sx + sr * 0.22} ${sy + sr * 0.22} ${sx} ${sy + sr} Q ${sx - sr * 0.22} ${sy + sr * 0.22} ${sx - sr} ${sy} Q ${sx - sr * 0.22} ${sy - sr * 0.22} ${sx} ${sy - sr} Z`,
      fill: '#F7CE5B',
      stroke: '#C69930',
      'stroke-width': 1.0,
    }));
  }

  const fxConfused = svgEl('text', {
    x: 222,
    y: 84,
    fill: 'var(--ink-muted)',
    'font-family': 'DM Sans, sans-serif',
    'font-weight': 700,
    'font-size': 25,
    opacity: 0,
  });
  fxConfused.textContent = '?';

  const fxError = svgEl('g', { opacity: 0 });
  fxError.appendChild(svgEl('path', { d: 'M 226 102 Q 233 115 226 121 Q 219 115 226 102 Z', fill: '#8CD4FA', stroke: '#4E98C4', 'stroke-width': 1.4 }));
  fxError.appendChild(svgEl('circle', { cx: 224.5, cy: 113.5, r: 1.5, fill: '#FFFFFF' }));

  const fxHeart = svgEl('path', {
    d: 'M 140 52 C 140 44 128 40 128 49 C 128 56 140 64 140 64 C 140 64 152 56 152 49 C 152 40 140 44 140 52 Z',
    fill: '#F27B86',
    stroke: '#B34856',
    'stroke-width': 1.4,
    opacity: 0,
  });

  heroSvg.append(fxThinking, fxSleepy, fxListen, fxExcited, fxConfused, fxError, fxHeart);

  return {
    bgStop0, bgStop1, bgStop2, blushStop0, blushStop1, blushStop2,
    shStop0, shStop1, shStop2, bodyClipPath, mouthClipPath,
    shadowOuter, shadowInner, rootG, sootMotesG,
    bunnyEarsG, bunnyEarL, bunnyEarLPath, bunnyEarLIn,
    bunnyEarR, bunnyEarRPath, bunnyEarRIn, bunnyEarRFold,
    bodyPath, bodyOutline, bellyOval, kittyStripesG, kittyWhiskersG,
    cushionArcPath, cloudPuffsG, cloudCrease1, cloudCrease2,
    innerEarsG, ghostArmsG, ghostArmL, ghostArmR, bmoG, bmoScreenRect,
    faceG, blushL, blushR, eyeL, eyeR, browL, browR,
    mouthLine, mouthOpen, mouthHappyG, mouthHappyBg, mouthTongue, tearG,
    charmMap, fxThinking, fxSleepy, fxListen, fxExcited, fxConfused, fxError, fxHeart,
  };
}

export function createMiniRig(sizePx: number, uid: string): MiniRig {
  const svg = svgEl('svg', { viewBox: '0 0 32 32', width: sizePx, height: sizePx });
  const defs = svgEl('defs');
  const g = svgEl('linearGradient', { id: `m-grad-${uid}`, x1: '0%', y1: '0%', x2: '0%', y2: '100%' });
  const s0 = svgEl('stop', { offset: '0%' });
  const s1 = svgEl('stop', { offset: '100%' });
  g.append(s0, s1);
  defs.appendChild(g);
  svg.appendChild(defs);

  const body = svgEl('path', { fill: `url(#m-grad-${uid})`, 'stroke-width': 1.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const bmoScr = svgEl('rect', { x: 7, y: 9, width: 18, height: 13.5, rx: 3.2, fill: '#2D323A', style: 'display:none' });

  const hL = svgEl('circle', { cx: 11, cy: 18.6, r: 2.9, fill: '#FFFDF7', opacity: 0 });
  const hR = svgEl('circle', { cx: 21, cy: 18.6, r: 2.9, fill: '#FFFDF7', opacity: 0 });
  const eL = svgEl('ellipse', { cx: 11, cy: 18.6, rx: 1.85, ry: 2.1, fill: '#262024' });
  const eR = svgEl('ellipse', { cx: 21, cy: 18.6, rx: 1.85, ry: 2.1, fill: '#262024' });
  const shL = svgEl('circle', { cx: 10.4, cy: 17.8, r: 0.72, fill: '#FFFFFF' });
  const shR = svgEl('circle', { cx: 20.4, cy: 17.8, r: 0.72, fill: '#FFFFFF' });
  const blL = svgEl('ellipse', { cx: 8.0, cy: 20.8, rx: 2.2, ry: 1.2, opacity: 0.65 });
  const blR = svgEl('ellipse', { cx: 24.0, cy: 20.8, rx: 2.2, ry: 1.2, opacity: 0.65 });

  const happyArc = svgEl('path', { d: 'M 9.0 19.2 Q 11 16.4 13.0 19.2 M 19.0 19.2 Q 21 16.4 23.0 19.2', fill: 'none', 'stroke-width': 1.7, 'stroke-linecap': 'round', opacity: 0 });
  const errArc = svgEl('path', { d: 'M 9.4 17 L 12.6 20.2 M 12.6 17 L 9.4 20.2 M 19.4 17 L 22.6 20.2 M 22.6 17 L 19.4 20.2', fill: 'none', 'stroke-width': 1.5, 'stroke-linecap': 'round', opacity: 0 });
  const sleepArc = svgEl('path', { d: 'M 9.0 18.6 Q 11 20.6 13.0 18.6 M 19.0 18.6 Q 21 20.6 23.0 18.6', fill: 'none', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0 });
  const mouth = svgEl('path', { d: 'M 14.5 19.6 Q 16 21.1 17.5 19.6', fill: 'none', 'stroke-width': 1.25, 'stroke-linecap': 'round' });

  const mSprout = svgEl('path', { d: 'M 16 8 L 16 4.2 M 16 5 C 13 3.2 12 1.8 14.5 2.2 C 15.8 2.4 16 4 16 5 Z M 16 5.2 C 19 3.4 20 2 17.5 2.3 C 16.2 2.5 16 4.1 16 5.2 Z', fill: '#7BC67E', stroke: '#3F7644', 'stroke-width': 0.75, 'stroke-linecap': 'round' });
  const mPhones = svgEl('g', { style: 'display:none' });
  mPhones.appendChild(svgEl('path', { d: 'M 4 18 C 4 5 28 5 28 18', fill: 'none', stroke: '#F0E6D8', 'stroke-width': 2.2 }));
  mPhones.appendChild(svgEl('rect', { x: 1.5, y: 15, width: 3.8, height: 7.2, rx: 1.8, fill: '#F49182', stroke: '#A44D41', 'stroke-width': 0.6 }));
  mPhones.appendChild(svgEl('rect', { x: 26.7, y: 15, width: 3.8, height: 7.2, rx: 1.8, fill: '#F49182', stroke: '#A44D41', 'stroke-width': 0.6 }));
  const mGlasses = svgEl('g', { style: 'display:none' });
  mGlasses.appendChild(svgEl('circle', { cx: 11, cy: 18.6, r: 3.6, fill: 'none', stroke: '#8A6342', 'stroke-width': 1.15 }));
  mGlasses.appendChild(svgEl('circle', { cx: 21, cy: 18.6, r: 3.6, fill: 'none', stroke: '#8A6342', 'stroke-width': 1.15 }));
  mGlasses.appendChild(svgEl('line', { x1: 14.6, y1: 18.4, x2: 17.4, y2: 18.4, stroke: '#8A6342', 'stroke-width': 1.1 }));
  const mHalo = svgEl('ellipse', { cx: 16, cy: 3.6, rx: 6, ry: 1.6, fill: 'none', stroke: '#F7D469', 'stroke-width': 1.6, style: 'display:none' });
  const mAntenna = svgEl('g', { style: 'display:none' });
  mAntenna.appendChild(svgEl('line', { x1: 16, y1: 8, x2: 17.8, y2: 3.8, stroke: '#6A5E58', 'stroke-width': 1.2 }));
  mAntenna.appendChild(svgEl('circle', { cx: 18.2, cy: 3.2, r: 2.1, fill: '#F8A658', stroke: '#AD6628', 'stroke-width': 0.6 }));
  const mCrown = svgEl('path', { d: 'M 11.5 8.5 L 11 4 L 13.8 6 L 16 2.8 L 18.2 6 L 21 4 L 20.5 8.5 Z', fill: '#F7D262', stroke: '#AD8326', 'stroke-width': 0.75, 'stroke-linejoin': 'round', style: 'display:none' });
  const mBow = svgEl('path', { d: 'M 9.5 9 C 6.2 7 6.2 11.5 9.5 10.5 C 12.4 11.5 13 7 9.5 9 Z', fill: '#F698B4', stroke: '#AC526F', 'stroke-width': 0.75, style: 'display:none' });

  svg.append(body, bmoScr, blL, blR, hL, hR, eL, eR, shL, shR, happyArc, errArc, sleepArc, mouth, mSprout, mPhones, mGlasses, mHalo, mAntenna, mCrown, mBow);
  return {
    svg, s0, s1, body, bmoScr, blL, blR, hL, hR, eL, eR, shL, shR, happyArc, errArc, sleepArc, mouth,
    charms: { sprout: mSprout, headphones: mPhones, glasses: mGlasses, halo: mHalo, antenna: mAntenna, crown: mCrown, bow: mBow },
  };
}

export function applyHeroVisuals(
  ui: HeroRig,
  preset: Pick<GlimPreset, 'shape' | 'color' | 'charm' | 'theme'>,
): void {
  const shapeSpec = SHAPES[preset.shape];
  const sh = computePlushShader(preset.color, Boolean(shapeSpec.bmoScreen), preset.theme === 'dark');

  ui.bgStop0.setAttribute('stop-color', sh.top);
  ui.bgStop1.setAttribute('stop-color', sh.mid);
  ui.bgStop2.setAttribute('stop-color', sh.bot);

  ui.blushStop0.setAttribute('stop-color', sh.blush);
  ui.blushStop1.setAttribute('stop-color', sh.blush);
  ui.blushStop2.setAttribute('stop-color', sh.blush);

  ui.bodyPath.setAttribute('d', shapeSpec.path);
  ui.bodyPath.setAttribute('stroke', sh.outline);
  ui.bodyOutline.setAttribute('d', shapeSpec.path);
  ui.bodyOutline.setAttribute('stroke', sh.outline);
  ui.bodyClipPath.setAttribute('d', shapeSpec.path);

  ui.cushionArcPath.setAttribute('d', shapeSpec.cushionArc);
  ui.cushionArcPath.setAttribute('stroke', sh.cushionShade);
  ui.cushionArcPath.setAttribute('opacity', sh.isDarkBody ? '0.24' : '0.15');

  if (shapeSpec.belly) {
    ui.bellyOval.style.display = '';
    ui.bellyOval.setAttribute('cx', String(shapeSpec.belly.cx));
    ui.bellyOval.setAttribute('cy', String(shapeSpec.belly.cy));
    ui.bellyOval.setAttribute('rx', String(shapeSpec.belly.rx));
    ui.bellyOval.setAttribute('ry', String(shapeSpec.belly.ry));
    ui.bellyOval.setAttribute('fill', sh.bellyPatch);
    ui.bellyOval.setAttribute('opacity', sh.isVeryLight ? '0.72' : '0.86');
  } else {
    ui.bellyOval.style.display = 'none';
  }

  ui.sootMotesG.style.display = shapeSpec.sootMotes ? '' : 'none';
  if (shapeSpec.sootMotes) {
    ui.sootMotesG.querySelectorAll('circle').forEach((c) => {
      c.setAttribute('fill', sh.mid);
      c.setAttribute('stroke', sh.outline);
    });
  }

  ui.kittyStripesG.style.display = shapeSpec.kittyDetails ? '' : 'none';
  ui.kittyWhiskersG.style.display = shapeSpec.kittyDetails ? '' : 'none';
  if (shapeSpec.kittyDetails) {
    ui.kittyStripesG.querySelectorAll('path').forEach((p) => p.setAttribute('stroke', sh.stripeTint));
    ui.kittyWhiskersG.querySelectorAll('path').forEach((p) => p.setAttribute('stroke', sh.outline));
  }

  while (ui.innerEarsG.firstChild) ui.innerEarsG.removeChild(ui.innerEarsG.firstChild);
  if (shapeSpec.innerEars) {
    for (const d of shapeSpec.innerEars) {
      ui.innerEarsG.appendChild(svgEl('path', { d, fill: sh.innerEar }));
    }
  }

  ui.ghostArmsG.style.display = shapeSpec.ghostArms ? '' : 'none';
  if (shapeSpec.ghostArms) {
    ui.ghostArmL.setAttribute('stroke', sh.outline);
    ui.ghostArmR.setAttribute('stroke', sh.outline);
  }

  ui.cloudPuffsG.style.display = shapeSpec.cloudPuffs ? '' : 'none';
  if (shapeSpec.cloudPuffs) {
    ui.cloudCrease1.setAttribute('stroke', sh.outline);
    ui.cloudCrease2.setAttribute('stroke', sh.outline);
  }

  ui.bunnyEarsG.style.display = shapeSpec.bunnyEars ? '' : 'none';
  if (shapeSpec.bunnyEars) {
    ui.bunnyEarLPath.setAttribute('stroke', sh.outline);
    ui.bunnyEarRPath.setAttribute('stroke', sh.outline);
    ui.bunnyEarLIn.setAttribute('fill', sh.innerEar);
    ui.bunnyEarRIn.setAttribute('fill', sh.innerEar);
    ui.bunnyEarRFold.setAttribute('stroke', sh.outline);
  }

  ui.bmoG.style.display = shapeSpec.bmoScreen ? '' : 'none';
  if (shapeSpec.bmoScreen) {
    ui.bmoScreenRect.setAttribute('stroke', sh.outline);
  }

  const fx = shapeSpec.faceXScale || 1.0;
  ui.faceG.setAttribute('transform', `translate(140, ${152 + shapeSpec.faceY}) scale(${fx}, 1) translate(-140, -152)`);

  ui.browL.setAttribute('stroke', sh.ink);
  ui.browR.setAttribute('stroke', sh.ink);
  ui.mouthLine.setAttribute('stroke', sh.ink);
  ui.mouthOpen.setAttribute('fill', sh.mouthCavity);
  ui.mouthOpen.setAttribute('stroke', sh.ink);
  ui.mouthHappyBg.setAttribute('fill', sh.mouthCavity);
  ui.mouthHappyBg.setAttribute('stroke', sh.ink);
  ui.mouthTongue.setAttribute('fill', sh.tongue);

  const lidFill = shapeSpec.bmoScreen ? '#2D323A' : sh.mid;
  for (const e of [ui.eyeL, ui.eyeR]) {
    e.beadOval.setAttribute('fill', sh.eyeBead);
    e.beadShine1.setAttribute('fill', sh.eyeCatchlight);
    e.beadShine2.setAttribute('fill', sh.eyeCatchlight);
    e.starBase.setAttribute('fill', shapeSpec.bmoScreen ? '#1E232B' : '#262024');
    e.starShape.setAttribute('fill', shapeSpec.bmoScreen ? '#F8F6EE' : '#FFFDF2');
    e.animeBase.setAttribute('fill', shapeSpec.bmoScreen ? '#1F252D' : '#262024');
    e.animeIris.setAttribute('fill', sh.animeIrisGlow);
    e.oEye.setAttribute('stroke', sh.ink);
    e.lidTop.setAttribute('fill', lidFill);
    e.happyArc.setAttribute('stroke', sh.ink);
    e.laughArc.setAttribute('stroke', sh.ink);
    e.errorX.setAttribute('stroke', sh.ink);
    e.sleepyArc.setAttribute('stroke', sh.ink);
  }

  for (const [k, node] of Object.entries(ui.charmMap)) {
    node.style.display = k === preset.charm ? '' : 'none';
  }
}

export function applyMiniVisuals(
  m: MiniRig,
  preset: Pick<GlimPreset, 'shape' | 'color' | 'charm' | 'theme'>,
): void {
  const shapeSpec = SHAPES[preset.shape];
  const sh = computePlushShader(preset.color, Boolean(shapeSpec.bmoScreen), preset.theme === 'dark');
  const miniEy = shapeSpec.bmoScreen ? 15.8 : 18.6;
  m.s0.setAttribute('stop-color', sh.top);
  m.s1.setAttribute('stop-color', sh.bot);
  m.body.setAttribute('d', shapeSpec.mini);
  m.body.setAttribute('stroke', sh.outline);
  m.bmoScr.style.display = shapeSpec.bmoScreen ? '' : 'none';
  m.blL.setAttribute('fill', sh.blush);
  m.blR.setAttribute('fill', sh.blush);
  m.blL.setAttribute('cy', String(miniEy + 2.2));
  m.blR.setAttribute('cy', String(miniEy + 2.2));
  m.eL.setAttribute('fill', sh.eyeBead);
  m.eR.setAttribute('fill', sh.eyeBead);
  m.hL.setAttribute('cy', String(miniEy));
  m.hR.setAttribute('cy', String(miniEy));
  m.happyArc.setAttribute('stroke', sh.ink);
  m.errArc.setAttribute('stroke', sh.ink);
  m.sleepArc.setAttribute('stroke', sh.ink);
  m.mouth.setAttribute('stroke', sh.ink);
  for (const [k, node] of Object.entries(m.charms)) {
    node.style.display = k === preset.charm ? '' : 'none';
  }
}

export function renderHeroFrame(
  ui: HeroRig,
  phys: GlimPhysics,
  preset: GlimPreset,
  nowMs: number,
  micOn: boolean,
  micLvl: number,
  reducedMotion: boolean,
): { lookX: number; lookY: number; useCreamEyeHalo: boolean } {
  const t = nowMs * 0.001;
  const anim = reducedMotion ? 0 : 1;
  const m = preset.mood;

  const tx = 140 + phys.dragX;
  const ty = 226 + phys.hopY + phys.dragY;
  const dragTilt = phys.tilt + phys.dragX * 0.14;
  ui.rootG.setAttribute(
    'transform',
    `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${dragTilt.toFixed(1)}) scale(${phys.sx.toFixed(3)}, ${phys.sy.toFixed(3)}) translate(-140, -226)`,
  );

  if (preset.shape === 'soot') {
    ui.sootMotesG.setAttribute('transform', `translate(0, ${(Math.sin(t * 2.1) * 3.2 * anim).toFixed(1)})`);
  }

  if (preset.shape === 'bunny') {
    ui.bunnyEarL.setAttribute('transform', `rotate(${(-2 - phys.earLag).toFixed(1)} 110 106)`);
    ui.bunnyEarR.setAttribute('transform', `rotate(${(2 + phys.earLag * 1.15).toFixed(1)} 170 106)`);
  }

  const sScale = clamp(1 + (phys.hopY + phys.dragY) * 0.0065, 0.58, 1.18);
  const sCx = (140 + phys.dragX * 0.65).toFixed(1);
  const isDark = preset.theme === 'dark';
  const shCol = isDark ? '#000000' : '#38302A';
  ui.shStop0.setAttribute('stop-color', shCol);
  ui.shStop1.setAttribute('stop-color', shCol);
  ui.shStop2.setAttribute('stop-color', shCol);
  ui.shStop0.setAttribute('stop-opacity', (isDark ? 0.5 : 0.17 * sScale).toFixed(2));
  ui.shStop1.setAttribute('stop-opacity', (isDark ? 0.22 : 0.07 * sScale).toFixed(2));

  const baseShadowW = preset.shape === 'cloud' ? 104 : preset.shape === 'mochi' ? 92 : 82;
  ui.shadowOuter.setAttribute('cx', sCx);
  ui.shadowOuter.setAttribute('rx', (baseShadowW * phys.sx * sScale).toFixed(1));
  ui.shadowOuter.setAttribute('ry', (12.5 * sScale).toFixed(1));
  ui.shadowInner.setAttribute('cx', sCx);
  ui.shadowInner.setAttribute('rx', (baseShadowW * 0.62 * phys.sx * sScale).toFixed(1));
  ui.shadowInner.setAttribute('ry', (5.8 * sScale).toFixed(1));

  const shapeSpec = SHAPES[preset.shape];
  const dyCrown = shapeSpec.crownY - 82;
  if (preset.charm === 'sprout') {
    ui.charmMap.sprout.setAttribute('transform', `translate(0, ${dyCrown}) rotate(${phys.accLag.toFixed(1)} 140 82)`);
  } else if (preset.charm === 'halo') {
    const hf = Math.sin(t * 2.8) * 3.5 * anim;
    ui.charmMap.halo.setAttribute('transform', `translate(0, ${(shapeSpec.haloY - 48 + hf).toFixed(1)}) rotate(${(phys.accLag * 0.25).toFixed(1)} 140 48)`);
  } else if (preset.charm === 'antenna') {
    ui.charmMap.antenna.setAttribute('transform', `translate(0, ${dyCrown}) rotate(${(phys.accLag * 1.1).toFixed(1)} 140 82)`);
  } else if (preset.charm === 'crown') {
    ui.charmMap.crown.setAttribute('transform', `translate(0, ${dyCrown + 2}) rotate(${(8 + phys.accLag * 0.22).toFixed(1)} 140 82)`);
  } else if (preset.charm === 'bow') {
    const bp = shapeSpec.bowPos;
    ui.charmMap.bow.setAttribute('transform', `translate(${bp.x}, ${bp.y}) rotate(${(bp.rot + phys.accLag * 0.22).toFixed(1)})`);
  } else if (preset.charm === 'glasses') {
    const fx = shapeSpec.faceXScale || 1.0;
    ui.charmMap.glasses.setAttribute('transform', `translate(140, ${152 + shapeSpec.faceY}) scale(${fx}, 1) translate(-140, -152)`);
  } else if (preset.charm === 'headphones') {
    const pp = shapeSpec.phonePos;
    ui.charmMap.headphones.setAttribute('transform', `translate(140, ${146 + pp.y}) scale(${pp.sx}, 1) translate(-140, -146)`);
  }

  const sh = computePlushShader(preset.color, Boolean(shapeSpec.bmoScreen), preset.theme === 'dark');
  const useHappy = m === 'happy' || m === 'proud';
  const useLaugh = m === 'laughing';
  const useError = m === 'error';
  const useSleep = m === 'sleepy';
  const useSurprised = m === 'surprised';
  const blinking = phys.blink > 0.55;

  const isArcsStyle = preset.eyes === 'arcs';
  const isStarStyle = preset.eyes === 'starry' || m === 'excited';
  const isAnimeStyle = preset.eyes === 'anime';
  const isBeadStyle = !isArcsStyle && !isStarStyle && !isAnimeStyle;

  let lookX = phys.gazeX * 5.2;
  let lookY = phys.gazeY * 4.4;
  if (m === 'thinking') {
    lookX = 5.5;
    lookY = -5.5;
  } else if (m === 'shy') {
    lookX = -5.0;
    lookY = 3.8;
  } else if (m === 'suspicious') {
    lookX = 5.2;
    lookY = 0;
  } else if (m === 'sad') {
    lookX = 0;
    lookY = 4.0;
  }

  [ui.eyeL, ui.eyeR].forEach((eye, idx) => {
    const forceArc = useHappy || (isArcsStyle && !useLaugh && !useError && !useSleep && !useSurprised && m !== 'suspicious');
    const showOpenEye = !forceArc && !useLaugh && !useError && !useSleep;

    const showHalo = showOpenEye && sh.useCreamEyeHalo && !useSurprised && !blinking;
    eye.creamHalo.setAttribute('opacity', showHalo ? '1' : '0');
    if (showHalo) {
      eye.creamHalo.setAttribute('rx', isAnimeStyle ? '13.8' : isStarStyle ? '13.4' : '12.4');
      eye.creamHalo.setAttribute('ry', isAnimeStyle ? '15.8' : isStarStyle ? '14.2' : '13.2');
      eye.creamHalo.setAttribute('transform', `translate(${(lookX * 0.45).toFixed(1)}, ${(lookY * 0.45).toFixed(1)})`);
    }

    eye.gazeG.setAttribute('opacity', showOpenEye ? '1' : '0');
    const scaleY = blinking ? 0.14 : m === 'curious' && idx === 1 ? 0.86 : 1;
    const scaleX = m === 'curious' && idx === 0 ? 1.08 : m === 'curious' && idx === 1 ? 0.9 : 1;
    eye.gazeG.setAttribute(
      'transform',
      `translate(${(eye.cx + lookX).toFixed(1)}, ${(eye.cy + lookY).toFixed(1)}) scale(${scaleX.toFixed(2)}, ${scaleY.toFixed(2)}) translate(${-eye.cx}, ${-eye.cy})`,
    );

    eye.beadG.setAttribute('opacity', showOpenEye && isBeadStyle && !useSurprised ? '1' : '0');
    eye.starryG.setAttribute('opacity', showOpenEye && isStarStyle && !useSurprised ? '1' : '0');
    eye.animeG.setAttribute('opacity', showOpenEye && isAnimeStyle && !useSurprised ? '1' : '0');
    eye.oEye.setAttribute('opacity', showOpenEye && useSurprised ? '1' : '0');

    eye.happyArc.setAttribute('opacity', forceArc ? '1' : '0');
    eye.laughArc.setAttribute('opacity', useLaugh ? '1' : '0');
    eye.errorX.setAttribute('opacity', useError ? '1' : '0');
    eye.sleepyArc.setAttribute('opacity', useSleep ? '1' : '0');

    if (m === 'suspicious') {
      eye.lidTop.setAttribute('height', '17');
      eye.lidTop.setAttribute('y', String(eye.cy - 18));
    } else {
      eye.lidTop.setAttribute('height', '0');
    }
  });

  const showBrows = BROW_MOODS.has(m);
  ui.browL.setAttribute('opacity', showBrows ? '0.85' : '0');
  ui.browR.setAttribute('opacity', showBrows ? '0.85' : '0');
  if (showBrows) {
    const bp = BROW_PATHS[m];
    if (bp) {
      const browLift = preset.charm === 'glasses' ? -8 : 0;
      ui.browL.setAttribute('d', bp[0]);
      ui.browR.setAttribute('d', bp[1]);
      ui.browL.setAttribute('transform', browLift ? `translate(0, ${browLift})` : '');
      ui.browR.setAttribute('transform', browLift ? `translate(0, ${browLift})` : '');
    }
  }

  const blushOp =
    m === 'shy'
      ? 0.96
      : m === 'happy' || m === 'excited' || m === 'laughing'
        ? 0.88
        : m === 'sad' || m === 'suspicious'
          ? 0.28
          : 0.74;
  ui.blushL.setAttribute('opacity', String(blushOp));
  ui.blushR.setAttribute('opacity', String(blushOp));

  ui.tearG.setAttribute('opacity', m === 'sad' ? '0.92' : '0');
  const isJoyOpen = m === 'happy' || m === 'excited' || m === 'laughing';
  if (m === 'speaking') {
    const voice = micOn ? micLvl : Math.abs(Math.sin(t * 11.2)) * anim;
    ui.mouthLine.setAttribute('opacity', '0');
    ui.mouthHappyG.setAttribute('opacity', '0');
    ui.mouthOpen.setAttribute('opacity', '1');
    ui.mouthOpen.setAttribute('rx', (4.8 + voice * 3.0).toFixed(1));
    ui.mouthOpen.setAttribute('ry', (2.2 + voice * 6.0).toFixed(1));
  } else if (m === 'surprised') {
    ui.mouthLine.setAttribute('opacity', '0');
    ui.mouthHappyG.setAttribute('opacity', '0');
    ui.mouthOpen.setAttribute('opacity', '1');
    ui.mouthOpen.setAttribute('rx', '5.5');
    ui.mouthOpen.setAttribute('ry', '6.6');
  } else if (isJoyOpen) {
    ui.mouthLine.setAttribute('opacity', '0');
    ui.mouthOpen.setAttribute('opacity', '0');
    ui.mouthHappyG.setAttribute('opacity', '1');
    const md =
      m === 'excited' || m === 'laughing'
        ? 'M 129 155 Q 140 173 151 155 Z'
        : 'M 131 156 Q 140 170 149 156 Z';
    ui.mouthHappyBg.setAttribute('d', md);
    ui.mouthClipPath.setAttribute('d', md);
  } else {
    ui.mouthOpen.setAttribute('opacity', '0');
    ui.mouthHappyG.setAttribute('opacity', '0');
    ui.mouthLine.setAttribute('opacity', '1');
    ui.mouthLine.setAttribute('d', getMouthLinePath(m, shapeSpec.defaultSmile));
  }

  ui.fxThinking.setAttribute('opacity', m === 'thinking' ? '0.92' : '0');
  if (m === 'thinking') {
    ui.fxThinking.setAttribute('transform', `translate(0, ${(Math.sin(t * 3) * 4 * anim).toFixed(1)})`);
  }
  ui.fxSleepy.setAttribute('opacity', m === 'sleepy' ? '0.88' : '0');
  if (m === 'sleepy') {
    ui.fxSleepy.setAttribute('transform', `translate(0, ${(Math.sin(t * 1.4) * 5 * anim).toFixed(1)})`);
  }
  ui.fxListen.setAttribute('opacity', m === 'listening' ? (0.45 + 0.45 * Math.sin(t * 5) * anim).toFixed(2) : '0');
  ui.fxExcited.setAttribute('opacity', m === 'excited' || m === 'proud' ? (0.75 + 0.25 * Math.sin(t * 8) * anim).toFixed(2) : '0');
  ui.fxConfused.setAttribute('opacity', m === 'confused' ? '0.85' : '0');
  ui.fxError.setAttribute('opacity', m === 'error' ? '0.95' : '0');
  if (phys.heartPop > 0.01) {
    ui.fxHeart.setAttribute('opacity', phys.heartPop.toFixed(2));
    ui.fxHeart.setAttribute('transform', `translate(0, ${((1 - phys.heartPop) * -28).toFixed(1)})`);
  } else {
    ui.fxHeart.setAttribute('opacity', '0');
  }

  return { lookX, lookY, useCreamEyeHalo: sh.useCreamEyeHalo };
}

export function renderMiniFrame(
  mini: MiniRig,
  preset: Pick<GlimPreset, 'shape' | 'mood' | 'eyes'>,
  lookX: number,
  lookY: number,
  useCreamEyeHalo: boolean,
): void {
  const shapeSpec = SHAPES[preset.shape];
  const m = preset.mood;
  const useHappy = m === 'happy' || m === 'proud';
  const useLaugh = m === 'laughing';
  const useError = m === 'error';
  const useSleep = m === 'sleepy';
  const isArcsStyle = preset.eyes === 'arcs';

  const forceMiniArc = useHappy || (isArcsStyle && !useLaugh && !useError && !useSleep);
  const showNorm = !forceMiniArc && !useLaugh && !useError && !useSleep;

  mini.hL.setAttribute('opacity', showNorm && useCreamEyeHalo ? '1' : '0');
  mini.hR.setAttribute('opacity', showNorm && useCreamEyeHalo ? '1' : '0');
  mini.eL.setAttribute('opacity', showNorm ? '1' : '0');
  mini.eR.setAttribute('opacity', showNorm ? '1' : '0');
  mini.shL.setAttribute('opacity', showNorm ? '1' : '0');
  mini.shR.setAttribute('opacity', showNorm ? '1' : '0');
  mini.happyArc.setAttribute('opacity', forceMiniArc || useLaugh ? '1' : '0');
  mini.errArc.setAttribute('opacity', useError ? '1' : '0');
  mini.sleepArc.setAttribute('opacity', useSleep ? '1' : '0');

  const mLx = lookX * 0.16;
  const mLy = lookY * 0.16;
  const miniEy = shapeSpec.bmoScreen ? 15.8 : 18.6;
  const miniMy = shapeSpec.bmoScreen ? 17.2 : 19.8;

  const exL = 11 + mLx;
  const exR = 21 + mLx;
  const ey = miniEy + mLy;
  mini.eL.setAttribute('cx', exL.toFixed(1));
  mini.eL.setAttribute('cy', ey.toFixed(1));
  mini.eR.setAttribute('cx', exR.toFixed(1));
  mini.eR.setAttribute('cy', ey.toFixed(1));
  mini.shL.setAttribute('cx', (exL - 0.6).toFixed(1));
  mini.shL.setAttribute('cy', (ey - 0.8).toFixed(1));
  mini.shR.setAttribute('cx', (exR - 0.6).toFixed(1));
  mini.shR.setAttribute('cy', (ey - 0.8).toFixed(1));

  if (useHappy || useLaugh || m === 'excited') {
    mini.mouth.setAttribute('d', `M 14.2 ${(miniMy - 0.3).toFixed(1)} Q 16 ${(miniMy + 2.2).toFixed(1)} 17.8 ${(miniMy - 0.3).toFixed(1)}`);
  } else if (m === 'sad' || useError) {
    mini.mouth.setAttribute('d', `M 14.4 ${(miniMy + 1.4).toFixed(1)} Q 16 ${(miniMy - 0.6).toFixed(1)} 17.6 ${(miniMy + 1.4).toFixed(1)}`);
  } else {
    mini.mouth.setAttribute('d', `M 14.6 ${miniMy.toFixed(1)} Q 16 ${(miniMy + 1.4).toFixed(1)} 17.4 ${miniMy.toFixed(1)}`);
  }
}
