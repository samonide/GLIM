import type { FaceLayout } from './face';
import type { Anatomy } from './shapes';

export type CharmKey =
  | 'sprout'
  | 'headphones'
  | 'glasses'
  | 'halo'
  | 'antenna'
  | 'crown'
  | 'bow'
  | 'none';

export type EyeStyleKey = 'bead' | 'starry' | 'arcs' | 'anime';

export interface CharmSpec {
  readonly id: CharmKey;
  readonly name: string;
}

export interface EyeStyleSpec {
  readonly id: EyeStyleKey;
  readonly name: string;
}

export const CHARMS: readonly CharmSpec[] = [
  { id: 'none', name: 'None' },
  { id: 'sprout', name: 'Sprout' },
  { id: 'bow', name: 'Bow' },
  { id: 'crown', name: 'Crown' },
  { id: 'halo', name: 'Halo' },
  { id: 'headphones', name: 'Headphones' },
  { id: 'glasses', name: 'Glasses' },
  { id: 'antenna', name: 'Antenna' },
];

export const EYE_STYLES: readonly EyeStyleSpec[] = [
  { id: 'bead', name: 'Pill' },
  { id: 'starry', name: 'Sparkle' },
  { id: 'arcs', name: 'Arc' },
  { id: 'anime', name: 'Round' },
];

/** Eye ids used by older share links. */
export const LEGACY_EYES_MAP: Readonly<Record<string, EyeStyleKey>> = {
  classic: 'bead',
  dot: 'bead',
  focused: 'anime',
};

/** Charms that sit on the head, drawn around the point where they touch it. */
const HEAD_CHARMS: Partial<Record<CharmKey, string>> = {
  sprout:
    '<path d="M 0,6 L 0,-16" fill="none" stroke="#3FA45B" stroke-width="7" stroke-linecap="round" />' +
    '<path d="M 0,-14 C -26,-10 -38,-26 -32,-42 C -12,-44 0,-34 0,-14 Z M 0,-14 C 26,-10 38,-26 32,-42 C 12,-44 0,-34 0,-14 Z" fill="#4DBD6B" />',
  bow:
    '<g transform="translate(0 8) rotate(-18)">' +
    '<path d="M 0,0 C -14,-20 -34,-22 -34,-8 L -34,10 C -34,22 -14,20 0,0 C 14,-20 34,-22 34,-8 L 34,10 C 34,22 14,20 0,0 Z" fill="#FF5C8D" />' +
    '<circle r="9" fill="#D93A6C" /></g>',
  crown:
    '<path d="M -28,6 L -32,-24 L -14,-10 L 0,-32 L 14,-10 L 32,-24 L 28,6 Z" fill="#FFC22E" stroke="#FFC22E" stroke-width="6" stroke-linejoin="round" />',
  halo: '<ellipse cy="-20" rx="34" ry="9" fill="none" stroke="#FFC22E" stroke-width="8" />',
  antenna:
    '<path d="M 0,6 L 0,-20" fill="none" stroke="#8B8790" stroke-width="6" stroke-linecap="round" />' +
    '<circle cy="-28" r="11" fill="#FF6F5E" />',
};

function headphones({ side, top, faceY }: Anatomy): string {
  // The band's crest sits a third above its control points, just clear of the head.
  const crest = faceY - (faceY - top + 10) / 0.75;
  const cup = (x: number) =>
    `<rect x="${(x - 13).toFixed(1)}" y="${(faceY - 24).toFixed(1)}" width="26" height="54" rx="13" fill="#FF6F5E" />`;
  const [s, y, c] = [side, faceY, crest].map((v) => v.toFixed(1));
  return `<path d="M -${s},${y} C -${s},${c} ${s},${c} ${s},${y}" fill="none" stroke="#8B8790" stroke-width="10" />${cup(-side)}${cup(side)}`;
}

function glasses({ eyes: [l, r] }: FaceLayout): string {
  const lens = 24;
  const rims = [l, r]
    .map(
      (e) =>
        `<ellipse cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" rx="${(lens * e.squeeze).toFixed(1)}" ry="${lens}" fill="none" stroke="#C98A4B" stroke-width="5.5" />`,
    )
    .join('');
  const x0 = l.x + lens * l.squeeze;
  const x1 = r.x - lens * r.squeeze;
  const bridge =
    x1 - x0 > 1
      ? `<path d="M ${x0.toFixed(1)},${(l.y - 3).toFixed(1)} Q ${((x0 + x1) / 2).toFixed(1)},${(l.y - 9).toFixed(1)} ${x1.toFixed(1)},${(r.y - 3).toFixed(1)}" fill="none" stroke="#C98A4B" stroke-width="5.5" />`
      : '';
  return rims + bridge;
}

export function charmMarkup(charm: CharmKey, body: Anatomy, face: FaceLayout): string {
  if (charm === 'headphones') return headphones(body);
  if (charm === 'glasses') return glasses(face);
  const art = HEAD_CHARMS[charm];
  const x = charm === 'bow' ? body.bowX : 0;
  return art ? `<g transform="translate(${x.toFixed(1)} ${body.top.toFixed(1)})">${art}</g>` : '';
}
