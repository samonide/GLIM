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
  readonly dot: string;
}

export interface EyeStyleSpec {
  readonly id: EyeStyleKey;
  readonly name: string;
}

export const CHARMS: readonly CharmSpec[] = [
  { id: 'sprout', name: 'Sprout', dot: '#7BC67E' },
  { id: 'headphones', name: 'Headphones', dot: '#F28B7A' },
  { id: 'glasses', name: 'Glasses', dot: '#9E7752' },
  { id: 'halo', name: 'Halo', dot: '#F7D469' },
  { id: 'antenna', name: 'Antenna', dot: '#F8A355' },
  { id: 'crown', name: 'Crown', dot: '#F6CE5B' },
  { id: 'bow', name: 'Bow', dot: '#F693B0' },
  { id: 'none', name: 'None', dot: '#ABA296' },
];

export const EYE_STYLES: readonly EyeStyleSpec[] = [
  { id: 'bead', name: 'Plush Bead' },
  { id: 'starry', name: 'Starry Sparkle' },
  { id: 'arcs', name: 'Happy Arcs' },
  { id: 'anime', name: 'Big Anime Gloss' },
];

export const LEGACY_EYES_MAP: Readonly<Record<string, EyeStyleKey>> = {
  classic: 'bead',
  dot: 'bead',
  focused: 'anime',
};
