export const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export type RGB = readonly [number, number, number];

export interface PlushShader {
  readonly body: string;
  readonly top: string;
  readonly mid: string;
  readonly bot: string;
  readonly cushionShade: string;
  readonly outline: string;
  readonly bellyPatch: string;
  readonly innerEar: string;
  readonly stripeTint: string;
  readonly isVeryLight: boolean;
  readonly isDarkBody: boolean;
  readonly isDeepRich: boolean;
  readonly darkFace: boolean;
  readonly useCreamEyeHalo: boolean;
  readonly eyeBead: string;
  readonly eyeCatchlight: string;
  readonly animeIrisGlow: string;
  readonly ink: string;
  readonly blush: string;
  readonly mouthCavity: string;
  readonly tongue: string;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

export function rgbToHex([r, g, b]: RGB): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const nr = r / 255;
  const ng = g / 255;
  const nb = b / 255;
  const max = Math.max(nr, ng, nb);
  const min = Math.min(nr, ng, nb);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === nr) h = ((ng - nb) / d + (ng < nb ? 6 : 0)) / 6;
    else if (max === ng) h = ((nb - nr) / d + 2) / 6;
    else h = ((nr - ng) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 1);
  const lig = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return rgbToHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}

export function mixHex(h1: string, h2: string, t: number): string {
  const a = hexToRgb(h1);
  const b = hexToRgb(h2);
  return rgbToHex([
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ]);
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computePlushShader(
  hex: string,
  isBmoScreen = false,
  isDarkTheme = false,
): PlushShader {
  const rgb = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(rgb);
  const lum = relativeLuminance(hex);
  const isVeryLight = lum >= 0.72;
  const isDarkBody = lum <= 0.095;
  const isDeepRich = lum <= 0.2;
  const isWarmRed = (h >= 340 || h <= 22) && s > 0.35;

  const topHex = isDarkBody
    ? hslToHex(h, Math.min(0.2, s), clamp(l + 0.035, 0, 0.32))
    : hslToHex(h - 2, clamp(s * 0.94, 0, 0.86), clamp(l + (isVeryLight ? 0.025 : 0.04), 0, 0.985));

  let shadeHue = h;
  if (h >= 34 && h <= 76) shadeHue = h - 9;
  else if (h >= 312 || h <= 16) shadeHue = h - 7;
  else shadeHue = h + 4;

  const botHex = isDarkBody
    ? hslToHex(h + 4, Math.min(0.24, s + 0.04), Math.max(0.08, l - 0.055))
    : hslToHex(
        shadeHue,
        clamp(s * 1.04, 0, 0.78),
        clamp(l - (isVeryLight ? 0.065 : 0.08), 0.14, 0.9),
      );

  const cushionShade = isDarkBody
    ? '#16141C'
    : hslToHex(shadeHue, clamp(s * 0.92, 0, 0.74), clamp(l - 0.16, 0.12, 0.8));

  let outline: string;
  if (isVeryLight) {
    outline = mixHex(hex, '#6B5D50', 0.36);
  } else if (isDarkBody) {
    outline = isDarkTheme ? hslToHex(h, Math.min(0.2, s), Math.min(0.42, l + 0.16)) : '#19161E';
  } else {
    const outL = clamp(l - 0.27, 0.16, 0.54);
    const outS = clamp(s * 0.68, 0.16, 0.54);
    outline = hslToHex(shadeHue, outS, outL);
  }

  const bellyPatch = isVeryLight
    ? '#FFFDF9'
    : isDarkBody
      ? mixHex(hex, '#F6EFE4', 0.78)
      : mixHex(hex, '#FFFBF2', 0.7);

  const innerEar = isVeryLight
    ? '#FCDCD4'
    : isWarmRed
      ? '#FFE2D8'
      : mixHex(hex, '#FFEAE4', 0.72);

  const stripeTint = isDarkBody
    ? hslToHex(h, s * 0.7, Math.min(0.32, l + 0.11))
    : hslToHex(shadeHue, clamp(s * 0.88, 0.14, 0.64), clamp(l - 0.15, 0.14, 0.78));

  const darkFace = isBmoScreen || isDarkBody;
  const useCreamEyeHalo = isDarkBody && !isBmoScreen;

  const eyeBead = isBmoScreen ? '#F8F6EE' : '#262024';
  const eyeCatchlight = '#FFFFFF';
  const animeIrisGlow = isBmoScreen
    ? '#A8EAD3'
    : isDarkBody
      ? '#7E7A9C'
      : hslToHex(h, clamp(s + 0.18, 0.38, 0.72), 0.58);

  const ink = isBmoScreen
    ? '#F4F1E8'
    : isDarkBody
      ? '#FAF4EA'
      : isDeepRich
        ? '#FFF8F0'
        : '#3A2E33';

  const blush = isBmoScreen
    ? '#FF9696'
    : isWarmRed
      ? '#FFC0B0'
      : isDarkBody
        ? '#FF9490'
        : '#FF9EAA';

  const mouthCavity = isBmoScreen ? '#FF948E' : '#C95A68';
  const tongue = isBmoScreen ? '#FFD2CE' : '#FF9EA8';

  return {
    body: hex,
    top: topHex,
    mid: hex,
    bot: botHex,
    cushionShade,
    outline,
    bellyPatch,
    innerEar,
    stripeTint,
    isVeryLight,
    isDarkBody,
    isDeepRich,
    darkFace,
    useCreamEyeHalo,
    eyeBead,
    eyeCatchlight,
    animeIrisGlow,
    ink,
    blush,
    mouthCavity,
    tongue,
  };
}
