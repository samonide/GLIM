export interface StudioColor {
  readonly id: string;
  readonly name: string;
  readonly hex: string;
}

export const CURATED_COLORS: readonly StudioColor[] = [
  { id: 'sumi', name: 'Ink', hex: '#17161A' },
  { id: 'cream', name: 'Cream', hex: '#F3E3C8' },
  { id: 'pebble', name: 'Pebble', hex: '#B9AEA2' },
  { id: 'espresso', name: 'Espresso', hex: '#5B4034' },
  { id: 'coral', name: 'Coral', hex: '#FF6F5E' },
  { id: 'tangerine', name: 'Tangerine', hex: '#FF9A3D' },
  { id: 'yolk', name: 'Butter', hex: '#FFD04A' },
  { id: 'crimson', name: 'Crimson', hex: '#D93A54' },
  { id: 'matcha', name: 'Matcha', hex: '#7DB36B' },
  { id: 'mint', name: 'Mint', hex: '#4FCFB0' },
  { id: 'sky', name: 'Sky', hex: '#5AAEFF' },
  { id: 'cobalt', name: 'Cobalt', hex: '#3563D9' },
  { id: 'periwinkle', name: 'Periwinkle', hex: '#7F7BF2' },
  { id: 'sakura', name: 'Sakura', hex: '#FF94B8' },
  { id: 'plum', name: 'Plum', hex: '#9A4A83' },
  { id: 'lavender', name: 'Lavender', hex: '#B9A2FA' },
];

export const DEFAULT_COLOR = CURATED_COLORS[0];

export function resolveColorParam(value: string | null): { hex: string; name: string } | null {
  if (!value) return null;
  const trimmed = value.trim();
  const normalizedHex = /^#?[0-9a-f]{6}$/i.test(trimmed)
    ? `#${trimmed.replace(/^#/, '').toUpperCase()}`
    : null;
  const lower = trimmed.toLowerCase();
  const found = CURATED_COLORS.find(
    (c) => c.id === lower || (normalizedHex !== null && c.hex.toUpperCase() === normalizedHex),
  );
  if (found) return { hex: found.hex, name: found.name };
  if (normalizedHex) return { hex: normalizedHex, name: 'Custom' };
  return null;
}

export function encodeColorParam(hex: string): string {
  const match = CURATED_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
  return match ? match.id : hex.replace('#', '');
}
