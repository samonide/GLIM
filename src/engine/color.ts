export type ThemeMode = 'light' | 'dark';

export const PAGE_BG: Readonly<Record<ThemeMode, string>> = { light: '#FBFBFC', dark: '#161619' };

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as [number, number, number];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Perceived brightness from 0 to 1, cheaper and more forgiving than luminance for flat fills. */
function brightness(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255;
}

export interface Skin {
  readonly body: string;
  readonly eye: string;
  readonly cheek: string;
  readonly cheekOpacity: number;
}

/** Flat bodies have no outline, so one that would melt into the page swaps to a neutral that reads. */
function visibleBody(hex: string, theme: ThemeMode): string {
  if (theme === 'dark') return contrastRatio(hex, PAGE_BG.dark) < 1.5 ? '#F4F4F6' : hex;
  return contrastRatio(hex, PAGE_BG.light) < 1.12 ? '#DCDCE3' : hex;
}

export function computeSkin(hex: string, theme: ThemeMode): Skin {
  const body = visibleBody(hex, theme);
  const b = brightness(body);
  if (b > 0.62) return { body, eye: '#17161A', cheek: '#FF6B81', cheekOpacity: 0.55 };
  if (b < 0.3) return { body, eye: '#FFFFFF', cheek: '#FF6B81', cheekOpacity: 0.8 };
  return { body, eye: '#FFFFFF', cheek: '#FFFFFF', cheekOpacity: 0.38 };
}
