import { lerp } from './shader';

export type ShapeKey =
  | 'soot'
  | 'cat'
  | 'ghost'
  | 'bmo'
  | 'cloud'
  | 'bunny'
  | 'mochi'
  | 'star';

export interface BellyPatch {
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
}

export interface BowPlacement {
  readonly x: number;
  readonly y: number;
  readonly rot: number;
}

export interface PhonePlacement {
  readonly sx: number;
  readonly y: number;
}

export interface ShapeSpec {
  readonly name: string;
  readonly path: string;
  readonly mini: string;
  readonly innerEars?: readonly [string, string];
  readonly belly?: BellyPatch;
  readonly sootMotes?: boolean;
  readonly kittyDetails?: boolean;
  readonly ghostArms?: boolean;
  readonly bmoScreen?: boolean;
  readonly cloudPuffs?: boolean;
  readonly bunnyEars?: boolean;
  readonly faceY: number;
  readonly faceXScale: number;
  readonly defaultSmile: 'sweet' | 'cat';
  readonly crownY: number;
  readonly haloY: number;
  readonly bowPos: BowPlacement;
  readonly phonePos: PhonePlacement;
  readonly cushionArc: string;
}

export function buildPlushSootPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  puff: number,
  lobes: number,
): string {
  let d = '';
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const am = (a0 + a1) * 0.5;
    const chub = (a: number) => 1 + 0.06 * Math.sin(a);
    const x0 = cx + Math.cos(a0) * rx * chub(a0);
    const y0 = cy + Math.sin(a0) * ry;
    const xm = cx + Math.cos(am) * (rx + puff) * chub(am);
    const ym = cy + Math.sin(am) * (ry + puff * 0.92);
    const x1 = cx + Math.cos(a1) * rx * chub(a1);
    const y1 = cy + Math.sin(a1) * ry;
    if (i === 0) d += `M ${x0.toFixed(1)},${y0.toFixed(1)} `;
    d += `Q ${xm.toFixed(1)},${ym.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} `;
  }
  return d + 'Z';
}

export function buildPlushStarPath(
  cx: number,
  cy: number,
  rOut: number,
  rIn: number,
  sx = 1.07,
  sy = 0.97,
): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? rOut : rIn;
    pts.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r * sy]);
  }
  let d = '';
  for (let i = 0; i < 10; i++) {
    const p0 = pts[(i + 9) % 10];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    const t = i % 2 === 0 ? 0.44 : 0.54;
    const m1x = lerp(p0[0], p1[0], t);
    const m1y = lerp(p0[1], p1[1], t);
    const m2x = lerp(p1[0], p2[0], 1 - t);
    const m2y = lerp(p1[1], p2[1], 1 - t);
    d +=
      (i === 0 ? 'M ' : 'L ') +
      `${m1x.toFixed(1)},${m1y.toFixed(1)} Q ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${m2x.toFixed(1)},${m2y.toFixed(1)} `;
  }
  return d + 'Z';
}

export const SHAPES: Record<ShapeKey, ShapeSpec> = {
  soot: {
    name: 'Soot Puff',
    path: buildPlushSootPath(140, 152, 79, 70, 10.5, 14),
    mini: 'M 16,6.5 C 23.5,6.5 28.5,11.2 28.5,18 C 28.5,24.8 23.5,28.5 16,28.5 C 8.5,28.5 3.5,24.8 3.5,18 C 3.5,11.2 8.5,6.5 16,6.5 Z',
    sootMotes: true,
    faceY: 6,
    faceXScale: 1.0,
    defaultSmile: 'sweet',
    crownY: 79,
    haloY: 45,
    bowPos: { x: 96, y: 92, rot: -16 },
    phonePos: { sx: 1.04, y: 12 },
    cushionArc: 'M 66,204 Q 140,236 214,204',
  },
  cat: {
    name: 'Kitty',
    path: 'M 140,82 C 156,82 168,84 176,88 C 186,69 198,58 208,62 C 218,66 218,86 212,108 C 228,128 236,158 230,188 C 224,214 198,228 140,228 C 82,228 56,214 50,188 C 44,158 52,128 68,108 C 62,86 62,66 72,62 C 82,58 94,69 104,88 C 112,84 124,82 140,82 Z',
    innerEars: [
      'M 75,98 C 71,84 71,71 77,69 C 83,67 91,76 97,90 C 90,95 82,98 75,98 Z',
      'M 205,98 C 209,84 209,71 203,69 C 197,67 189,76 183,90 C 190,95 198,98 205,98 Z',
    ],
    kittyDetails: true,
    belly: { cx: 140, cy: 216, rx: 56, ry: 31 },
    mini: 'M 6,13.5 L 5.5,6.5 Q 7,5 12,9.2 Q 16,8.2 20,9.2 Q 25,5 26.5,6.5 L 26,13.5 C 29,17.5 29,25.5 24,28.2 Q 16,30 8,28.2 C 3,25.5 3,17.5 6,13.5 Z',
    faceY: 8,
    faceXScale: 1.02,
    defaultSmile: 'cat',
    crownY: 82,
    haloY: 42,
    bowPos: { x: 92, y: 84, rot: -20 },
    phonePos: { sx: 1.06, y: 14 },
    cushionArc: 'M 64,208 Q 140,236 216,208',
  },
  ghost: {
    name: 'Ghostie',
    path: 'M 140,74 C 186,74 216,104 222,152 C 226,184 224,206 216,216 C 208,226 192,226 184,218 C 178,212 172,212 166,218 C 156,228 124,228 114,218 C 108,212 102,212 96,218 C 88,226 72,226 64,216 C 56,206 54,184 58,152 C 64,104 94,74 140,74 Z',
    ghostArms: true,
    belly: { cx: 140, cy: 204, rx: 44, ry: 22 },
    mini: 'M 16,6.5 C 23.5,6.5 27.5,11.5 27.5,18.5 L 27.5,26.5 Q 24.5,29.5 21,27 Q 18.5,25.5 16,27.5 Q 13.5,25.5 11,27 Q 7.5,29.5 4.5,26.5 L 4.5,18.5 C 4.5,11.5 8.5,6.5 16,6.5 Z',
    faceY: 2,
    faceXScale: 0.96,
    defaultSmile: 'sweet',
    crownY: 74,
    haloY: 42,
    bowPos: { x: 100, y: 86, rot: -18 },
    phonePos: { sx: 1.0, y: 8 },
    cushionArc: 'M 66,204 Q 140,228 214,204',
  },
  bmo: {
    name: 'Pocket Bot',
    path: 'M 92,66 Q 140,62 188,66 C 218,68 230,82 231,112 Q 234,148 230,186 C 228,214 214,226 186,228 Q 140,231 94,228 C 66,226 52,214 50,186 Q 46,148 49,112 C 50,82 62,68 92,66 Z',
    bmoScreen: true,
    mini: 'M 8,6.5 L 24,6.5 Q 27.5,6.5 27.5,10 L 27.5,25.5 Q 27.5,29 24,29 L 8,29 Q 4.5,29 4.5,25.5 L 4.5,10 Q 4.5,6.5 8,6.5 Z',
    faceY: -18,
    faceXScale: 0.9,
    defaultSmile: 'sweet',
    crownY: 64,
    haloY: 34,
    bowPos: { x: 82, y: 74, rot: -20 },
    phonePos: { sx: 1.08, y: -4 },
    cushionArc: 'M 72,220 Q 140,234 208,220',
  },
  cloud: {
    name: 'Cloudlet',
    path: 'M 64,220 C 36,220 22,202 24,178 C 25,156 40,140 58,136 C 54,112 72,94 98,96 C 106,97 112,100 116,104 C 126,88 156,84 176,98 C 186,105 190,114 192,122 C 214,118 238,130 246,152 C 258,176 252,208 224,218 C 198,225 94,225 64,220 Z',
    cloudPuffs: true,
    mini: 'M 7,26 C 3,26 1.5,22.5 2.5,19 C 3,15.5 6,13.5 9,13.5 C 9.5,10 13,8.5 16.5,9.5 C 18.5,8.2 22.5,9 24,12.5 C 28,12.5 30.5,16 30,20 C 29.5,24 27,26 23,26 Z',
    faceY: 14,
    faceXScale: 1.06,
    defaultSmile: 'sweet',
    crownY: 91,
    haloY: 56,
    bowPos: { x: 92, y: 102, rot: -18 },
    phonePos: { sx: 1.24, y: 20 },
    cushionArc: 'M 42,208 Q 140,230 238,208',
  },
  bunny: {
    name: 'Bunny',
    path: 'M 140,100 C 186,100 220,122 228,158 C 236,194 216,228 140,228 C 64,228 44,194 52,158 C 60,122 94,100 140,100 Z',
    bunnyEars: true,
    belly: { cx: 140, cy: 217, rx: 54, ry: 28 },
    mini: 'M 9.5,12.5 C 7.5,4.5 10.5,1.5 12.8,3.2 C 14.2,4.5 14,9.5 14,11.5 L 18,11.5 C 18,9 19,3.5 22,4.5 C 25.5,5.5 27,9.5 25,11.5 C 24,12.5 22.5,11.5 22,12.5 C 26.5,14.5 28.5,18.5 28.5,22.5 C 28.5,27 24,29.5 16,29.5 C 8,29.5 3.5,27 3.5,22.5 C 3.5,18.5 5.5,14.5 9.5,12.5 Z',
    faceY: 14,
    faceXScale: 1.02,
    defaultSmile: 'cat',
    crownY: 99,
    haloY: 16,
    bowPos: { x: 102, y: 104, rot: -18 },
    phonePos: { sx: 1.06, y: 22 },
    cushionArc: 'M 62,210 Q 140,236 218,210',
  },
  mochi: {
    name: 'Mochi',
    path: 'M 140,94 C 192,94 232,124 240,168 C 246,204 228,226 188,228 C 162,229 118,229 92,228 C 52,226 34,204 40,168 C 48,124 88,94 140,94 Z',
    belly: { cx: 140, cy: 218, rx: 62, ry: 27 },
    mini: 'M 16,10 C 24.5,10 29.5,15 30,21.5 C 30.5,26.5 25.5,29 16,29 C 6.5,29 1.5,26.5 2,21.5 C 2.5,15 7.5,10 16,10 Z',
    faceY: 14,
    faceXScale: 1.08,
    defaultSmile: 'sweet',
    crownY: 94,
    haloY: 58,
    bowPos: { x: 96, y: 106, rot: -18 },
    phonePos: { sx: 1.15, y: 20 },
    cushionArc: 'M 52,210 Q 140,236 228,210',
  },
  star: {
    name: 'Starlet',
    path: buildPlushStarPath(140, 154, 96, 69, 1.07, 0.96),
    belly: { cx: 140, cy: 199, rx: 38, ry: 19 },
    mini: 'M 16,5 L 20,12.5 L 28.5,13.5 L 22.5,19.5 L 24,27.5 L 16,23.5 L 8,27.5 L 9.5,19.5 L 3.5,13.5 L 12,12.5 Z',
    faceY: 10,
    faceXScale: 0.94,
    defaultSmile: 'sweet',
    crownY: 65,
    haloY: 36,
    bowPos: { x: 112, y: 88, rot: -20 },
    phonePos: { sx: 1.08, y: 14 },
    cushionArc: 'M 86,204 Q 140,224 194,204',
  },
};

export const SHAPE_KEYS = Object.keys(SHAPES) as ShapeKey[];
