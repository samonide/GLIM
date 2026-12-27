export type Point = readonly [number, number];

const CURVE_STEPS = 12;
const OUTLINE_POINTS = 240;

/** Flattens a closed contour made of absolute M/L/Q/C/Z commands. */
export function flattenPath(d: string): Point[] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const pts: Point[] = [];
  let cur: Point = [0, 0];
  let cmd = '';
  let i = 0;
  const readPoint = (): Point => [Number(tokens[i++]), Number(tokens[i++])];

  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === 'Z') break;
    if (cmd === 'M' || cmd === 'L') {
      cur = readPoint();
      pts.push(cur);
    } else if (cmd === 'Q' || cmd === 'C') {
      const p0 = cur;
      const c1 = readPoint();
      const c2 = cmd === 'C' ? readPoint() : c1;
      const p1 = readPoint();
      for (let s = 1; s <= CURVE_STEPS; s++) {
        const t = s / CURVE_STEPS;
        const u = 1 - t;
        const at = (k: 0 | 1) =>
          cmd === 'C'
            ? u * u * u * p0[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * p1[k]
            : u * u * p0[k] + 2 * u * t * c1[k] + t * t * p1[k];
        pts.push([at(0), at(1)]);
      }
      cur = p1;
    } else {
      throw new Error(`Unsupported path command "${cmd}"`);
    }
  }
  return pts;
}

/**
 * Samples an outline at even distances, starting straight below its centre.
 * Every shape then shares point order, so any two can be blended point by point.
 */
export function sampleOutline(d: string, count = OUTLINE_POINTS): Point[] {
  const raw = flattenPath(d);
  let start = 0;
  for (let i = 1; i < raw.length; i++) {
    const score = (p: Point) => p[1] - Math.abs(p[0]) * 2;
    if (score(raw[i]) > score(raw[start])) start = i;
  }
  const pts = [...raw.slice(start), ...raw.slice(0, start)];
  const cum = [0];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[pts.length];
  const out: Point[] = [];
  let seg = 0;
  for (let n = 0; n < count; n++) {
    const target = (n / count) * total;
    while (cum[seg + 1] < target) seg++;
    const a = pts[seg];
    const b = pts[(seg + 1) % pts.length];
    const t = (target - cum[seg]) / (cum[seg + 1] - cum[seg] || 1);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

export function blendOutlines(from: readonly Point[], to: readonly Point[], t: number): Point[] {
  return to.map((p, i) => [from[i][0] + (p[0] - from[i][0]) * t, from[i][1] + (p[1] - from[i][1]) * t]);
}

export function outlineToPath(pts: readonly Point[]): string {
  return `M ${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L ')} Z`;
}
