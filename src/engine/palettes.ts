export interface StudioColor {
  readonly id: string;
  readonly name: string;
  readonly hex: string;
}

export const CURATED_COLORS: readonly StudioColor[] = [
  { id: 'sumi', name: 'Sumi Ink', hex: '#2B2930' },
  { id: 'cream', name: 'Cloud Cream', hex: '#F5EFE4' },
  { id: 'pebble', name: 'Warm Pebble', hex: '#C4B9AA' },
  { id: 'espresso', name: 'Espresso', hex: '#634A3C' },
  { id: 'coral', name: 'Signal Coral', hex: '#F17865' },
  { id: 'tangerine', name: 'Tangerine', hex: '#F7A45C' },
  { id: 'yolk', name: 'Butter Yolk', hex: '#F8D66D' },
  { id: 'crimson', name: 'Crimson', hex: '#D85768' },
  { id: 'matcha', name: 'Matcha', hex: '#8BB583' },
  { id: 'mint', name: 'Mint Soda', hex: '#7FD4BC' },
  { id: 'sky', name: 'Sky Cerulean', hex: '#82B9F6' },
  { id: 'cobalt', name: 'Cobalt', hex: '#4E70BA' },
  { id: 'periwinkle', name: 'Periwinkle', hex: '#9290EA' },
  { id: 'sakura', name: 'Sakura Pink', hex: '#F7A8C2' },
  { id: 'plum', name: 'Berry Plum', hex: '#A8628E' },
  { id: 'lavender', name: 'Lavender', hex: '#C4B2F7' },
];

export const DEFAULT_COLOR = CURATED_COLORS[0];

export function resolveColorParam(value: string | null): { hex: string; name: string } | null {
  if (!value) return null;
  const found = CURATED_COLORS.find(
    (c) => c.id === value || c.hex.toLowerCase() === value.toLowerCase(),
  );
  if (found) return { hex: found.hex, name: found.name };
  if (/^#?[0-9a-f]{6}$/i.test(value)) {
    const hex = value.startsWith('#') ? value.toUpperCase() : `#${value.toUpperCase()}`;
    return { hex, name: 'Custom' };
  }
  return null;
}

export function encodeColorParam(hex: string): string {
  const match = CURATED_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.id : hex.replace('#', '');
}
