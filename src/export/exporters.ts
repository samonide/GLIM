import {
  CHARMS,
  EYE_STYLES,
  LEGACY_EYES_MAP,
  type CharmKey,
  type EyeStyleKey,
} from '../engine/charms';
import { CAT_SMILE_PATH, MOODS, SWEET_SMILE_PATH, type MoodKey } from '../engine/moods';
import { DEFAULT_COLOR, encodeColorParam, resolveColorParam } from '../engine/palettes';
import type { GlimPreset, ThemeMode } from '../engine/renderer';
import { computePlushShader } from '../engine/shader';
import { SHAPES, type ShapeKey } from '../engine/shapes';

export type PngBgMode = 'transparent' | 'studio';
export type CodeLang = 'react' | 'vanilla';

export function getDefaultPreset(): GlimPreset {
  return {
    shape: 'soot',
    color: DEFAULT_COLOR.hex,
    colorName: DEFAULT_COLOR.name,
    mood: 'idle',
    charm: 'sprout',
    eyes: 'bead',
    theme: 'light',
  };
}

export function parsePresetFromSearch(search: string): GlimPreset {
  const preset = getDefaultPreset();
  const p = new URLSearchParams(search);

  const shape = p.get('shape');
  if (shape && shape in SHAPES) {
    preset.shape = shape as ShapeKey;
  }

  const mood = p.get('mood');
  if (mood && MOODS.some((m) => m.id === mood)) {
    preset.mood = mood as MoodKey;
  }

  const charm = p.get('charm');
  if (charm && CHARMS.some((c) => c.id === charm)) {
    preset.charm = charm as CharmKey;
  }

  const eyesParam = p.get('eyes');
  if (eyesParam) {
    const mapped = LEGACY_EYES_MAP[eyesParam] ?? eyesParam;
    if (EYE_STYLES.some((e) => e.id === mapped)) {
      preset.eyes = mapped as EyeStyleKey;
    }
  }

  if (p.get('theme') === 'dark') {
    preset.theme = 'dark';
  }

  const resolvedColor = resolveColorParam(p.get('color'));
  if (resolvedColor) {
    preset.color = resolvedColor.hex;
    preset.colorName = resolvedColor.name;
  }

  return preset;
}

export function serializePresetToSearch(preset: GlimPreset): string {
  const params = new URLSearchParams();
  params.set('shape', preset.shape);
  params.set('color', encodeColorParam(preset.color));
  params.set('mood', preset.mood);
  params.set('charm', preset.charm);
  params.set('eyes', preset.eyes);
  if (preset.theme === 'dark') {
    params.set('theme', 'dark');
  }
  return `?${params.toString()}`;
}

export function buildReactGlimSnippet(
  preset: Pick<GlimPreset, 'shape' | 'color' | 'mood' | 'theme'>,
): string {
  const spec = SHAPES[preset.shape];
  const sh = computePlushShader(preset.color, Boolean(spec.bmoScreen), preset.theme === 'dark');
  const fx = spec.faceXScale || 1.0;
  const smileD = spec.defaultSmile === 'cat' ? CAT_SMILE_PATH : SWEET_SMILE_PATH;
  const haloMarkup = sh.useCreamEyeHalo
    ? `\n          <ellipse cx="103" cy="152" rx="13.2" ry="14" fill="#FFFDF7" />\n          <ellipse cx="177" cy="152" rx="13.2" ry="14" fill="#FFFDF7" />`
    : '';
  const bellyMarkup = spec.belly
    ? `\n        <ellipse cx="${spec.belly.cx}" cy="${spec.belly.cy}" rx="${spec.belly.rx}" ry="${spec.belly.ry}" fill="${sh.bellyPatch}" opacity="0.86" />`
    : '';

  return `// Standalone zero-dependency React <Glim /> plushie component (V3)
import { useEffect, useId, useState } from "react";

export interface GlimProps {
  size?: number;
  mood?: "idle" | "happy" | "thinking" | "speaking" | "error";
  className?: string;
}

export function Glim({ size = 140, mood = "${preset.mood}", className = "" }: GlimProps) {
  const uid = useId().replace(/:/g, "");
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setGaze({
        x: Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1)) * 5,
        y: Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1)) * 4
      });
    };
    window.addEventListener("pointermove", onMove);
    const id = window.setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 130);
    }, 3600);
    return () => { window.removeEventListener("pointermove", onMove); clearInterval(id); };
  }, []);

  return (
    <svg width={size} height={size} viewBox="0 0 280 280" className={className} role="img" aria-label={\`GLIM (${spec.name}, \${mood})\`}>
      <defs>
        <linearGradient id={\`p-\${uid}\`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="${sh.top}" />
          <stop offset="62%" stopColor="${sh.mid}" />
          <stop offset="100%" stopColor="${sh.bot}" />
        </linearGradient>
        <radialGradient id={\`bl-\${uid}\`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="${sh.blush}" stopOpacity="0.78" />
          <stop offset="100%" stopColor="${sh.blush}" stopOpacity="0" />
        </radialGradient>
        <clipPath id={\`c-\${uid}\`}><path d="${spec.path}" /></clipPath>
      </defs>
      <path d="${spec.path}" fill={\`url(#p-\${uid})\`} stroke="${sh.outline}" strokeWidth="2.8" strokeLinejoin="round" />
      <g clipPath={\`url(#c-\${uid})\`}>${bellyMarkup}
      </g>
      <path d="${spec.path}" fill="none" stroke="${sh.outline}" strokeWidth="2.8" strokeLinejoin="round" />
      <g transform="translate(140, ${152 + spec.faceY}) scale(${fx}, 1) translate(-140, -152)">
        <ellipse cx="84" cy="166" rx="17.5" ry="9.8" fill={\`url(#bl-\${uid})\`} opacity="0.74" />
        <ellipse cx="196" cy="166" rx="17.5" ry="9.8" fill={\`url(#bl-\${uid})\`} opacity="0.74" />${haloMarkup}
        <g transform={\`translate(\${gaze.x.toFixed(1)}, \${gaze.y.toFixed(1)})\`}>
          <ellipse cx="103" cy="152" rx="9.6" ry={blink ? 1.5 : 10.8} fill="${sh.eyeBead}" />
          <ellipse cx="177" cy="152" rx="9.6" ry={blink ? 1.5 : 10.8} fill="${sh.eyeBead}" />
          {!blink && (
            <>
              <ellipse cx="99.9" cy="148.5" rx="3.4" ry="2.9" transform="rotate(-20 99.9 148.5)" fill="#FFF" />
              <circle cx="105.8" cy="155.6" r="1.25" fill="#FFF" opacity="0.78" />
              <ellipse cx="173.9" cy="148.5" rx="3.4" ry="2.9" transform="rotate(-20 173.9 148.5)" fill="#FFF" />
              <circle cx="179.8" cy="155.6" r="1.25" fill="#FFF" opacity="0.78" />
            </>
          )}
        </g>
        <path d="${smileD}" fill="none" stroke="${sh.ink}" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}`;
}

export function buildVanillaGlimSvgSnippet(
  preset: Pick<GlimPreset, 'shape' | 'color' | 'mood' | 'theme'>,
): string {
  const spec = SHAPES[preset.shape];
  const sh = computePlushShader(preset.color, Boolean(spec.bmoScreen), preset.theme === 'dark');
  const fx = spec.faceXScale || 1.0;
  const smileD = spec.defaultSmile === 'cat' ? CAT_SMILE_PATH : SWEET_SMILE_PATH;
  const haloMarkup = sh.useCreamEyeHalo
    ? `\n    <ellipse cx="103" cy="152" rx="13.2" ry="14" fill="#FFFDF7" />\n    <ellipse cx="177" cy="152" rx="13.2" ry="14" fill="#FFFDF7" />`
    : '';
  const bellyMarkup = spec.belly
    ? `\n    <ellipse cx="${spec.belly.cx}" cy="${spec.belly.cy}" rx="${spec.belly.rx}" ry="${spec.belly.ry}" fill="${sh.bellyPatch}" opacity="0.86" />`
    : '';

  return `<!-- Standalone zero-dependency GLIM plushie SVG (${spec.name} · ${preset.mood}) -->
<svg width="280" height="280" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="GLIM (${spec.name}, ${preset.mood})">
  <defs>
    <linearGradient id="glim-p" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${sh.top}" />
      <stop offset="62%" stop-color="${sh.mid}" />
      <stop offset="100%" stop-color="${sh.bot}" />
    </linearGradient>
    <radialGradient id="glim-bl" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${sh.blush}" stop-opacity="0.78" />
      <stop offset="100%" stop-color="${sh.blush}" stop-opacity="0" />
    </radialGradient>
    <clipPath id="glim-c"><path d="${spec.path}" /></clipPath>
  </defs>
  <path d="${spec.path}" fill="url(#glim-p)" stroke="${sh.outline}" stroke-width="2.8" stroke-linejoin="round" />
  <g clip-path="url(#glim-c)">${bellyMarkup}
  </g>
  <path d="${spec.path}" fill="none" stroke="${sh.outline}" stroke-width="2.8" stroke-linejoin="round" />
  <g transform="translate(140, ${152 + spec.faceY}) scale(${fx}, 1) translate(-140, -152)">
    <ellipse cx="84" cy="166" rx="17.5" ry="9.8" fill="url(#glim-bl)" opacity="0.74" />
    <ellipse cx="196" cy="166" rx="17.5" ry="9.8" fill="url(#glim-bl)" opacity="0.74" />${haloMarkup}
    <ellipse cx="103" cy="152" rx="9.6" ry="10.8" fill="${sh.eyeBead}" />
    <ellipse cx="177" cy="152" rx="9.6" ry="10.8" fill="${sh.eyeBead}" />
    <ellipse cx="99.9" cy="148.5" rx="3.4" ry="2.9" transform="rotate(-20 99.9 148.5)" fill="#FFF" />
    <circle cx="105.8" cy="155.6" r="1.25" fill="#FFF" opacity="0.78" />
    <ellipse cx="173.9" cy="148.5" rx="3.4" ry="2.9" transform="rotate(-20 173.9 148.5)" fill="#FFF" />
    <circle cx="179.8" cy="155.6" r="1.25" fill="#FFF" opacity="0.78" />
    <path d="${smileD}" fill="none" stroke="${sh.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </g>
</svg>`;
}

export function serializeCleanSvg(
  heroSvg: SVGSVGElement,
  theme: ThemeMode,
  includeBackdrop = false,
): string {
  const clone = heroSvg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', '560');
  clone.setAttribute('height', '560');
  const inkSubtle = theme === 'dark' ? '#8C8881' : '#78736A';
  const inkMuted = theme === 'dark' ? '#ABA7A0' : '#5B574F';
  const surfElev = theme === 'dark' ? '#242429' : '#FFFFFF';
  let xml = new XMLSerializer()
    .serializeToString(clone)
    .replace(/var\(--ink-subtle\)/g, inkSubtle)
    .replace(/var\(--ink-muted\)/g, inkMuted)
    .replace(/var\(--surface-elevated\)/g, surfElev);
  if (includeBackdrop) {
    const bgHex = theme === 'dark' ? '#141416' : '#FAF8F3';
    xml = xml.replace(/(<svg[^>]*>)/, `$1<rect width="280" height="280" rx="28" fill="${bgHex}"/>`);
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
}

function triggerDownload(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSVG(
  heroSvg: SVGSVGElement,
  preset: Pick<GlimPreset, 'shape' | 'mood' | 'theme'>,
): void {
  const xml = serializeCleanSvg(heroSvg, preset.theme, false);
  triggerDownload(
    new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }),
    `glim-${preset.shape}-${preset.mood}.svg`,
  );
}

export function downloadPNG2x(
  heroSvg: SVGSVGElement,
  preset: Pick<GlimPreset, 'shape' | 'mood' | 'theme'>,
  bgMode: PngBgMode,
  onDone: (ok: boolean) => void,
): void {
  const xml = serializeCleanSvg(heroSvg, preset.theme, bgMode === 'studio');
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(url);
      onDone(false);
      return;
    }
    ctx.clearRect(0, 0, 1024, 1024);
    ctx.drawImage(img, 0, 0, 1024, 1024);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, `glim-${preset.shape}-${preset.mood}@2x.png`);
        onDone(true);
      } else {
        onDone(false);
      }
    }, 'image/png');
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    onDone(false);
  };
  img.src = url;
}

export async function copyText(str: string): Promise<void> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(str);
      return;
    }
    throw new Error('fallback');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}
