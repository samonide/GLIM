import {
  CHARMS,
  EYE_STYLES,
  LEGACY_EYES_MAP,
  type CharmKey,
  type EyeStyleKey,
} from '../engine/charms';
import { PAGE_BG } from '../engine/color';
import { getMood, MOODS, type MoodKey } from '../engine/moods';
import { DEFAULT_COLOR, encodeColorParam, resolveColorParam } from '../engine/palettes';
import {
  portraitMarkup,
  portraitParts,
  VIEW,
  VIEW_BOX,
  type GlimLook,
  type GlimPreset,
} from '../engine/portrait';
import { SHAPES, type ShapeKey } from '../engine/shapes';

export type PngBackground = 'transparent' | 'page';
export type CodeLang = 'react' | 'svg';

const PNG_SIZE = 1024;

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

function describe(look: GlimLook): string {
  return `Glim, ${SHAPES[look.shape].name}, ${getMood(look.mood).name.toLowerCase()}`;
}

const breakTags = (markup: string, indent: string): string => markup.replace(/></g, `>\n${indent}<`);

const toJsx = (markup: string, indent: string): string =>
  breakTags(
    markup.replace(/\b(stroke-[a-z]+)=/g, (_, name: string) => `${name.replace(/-(\w)/g, (__, c: string) => c.toUpperCase())}=`),
    indent,
  );

export function buildSvgSnippet(look: GlimLook, background: PngBackground = 'transparent'): string {
  const backdrop =
    background === 'page'
      ? `<rect x="${VIEW.x}" y="${VIEW.y}" width="${VIEW.size}" height="${VIEW.size}" fill="${PAGE_BG[look.theme]}" />`
      : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="${VIEW_BOX}" role="img" aria-label="${describe(look)}">
  ${breakTags(backdrop + portraitMarkup(look), '  ')}
</svg>`;
}

export function buildReactSnippet(look: GlimLook): string {
  const { body, cheeks, eyes, charm } = portraitParts(look);
  // Glasses belong to the face, so they follow the cursor with it; other charms stay put.
  const onFace = look.charm === 'glasses' ? `\n        ${toJsx(charm, '        ')}` : '';
  const onBody = charm && !onFace ? `\n      ${toJsx(charm, '      ')}` : '';
  const eye = (markup: string) => `<g style={lid}>${toJsx(markup, '')}</g>`;

  return `import { useEffect, useState } from "react";

export interface GlimProps {
  size?: number;
  className?: string;
}

/** ${describe(look)}. Follows the cursor and blinks. */
export function Glim({ size = 140, className }: GlimProps) {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [shut, setShut] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) =>
      setGaze({
        x: ((e.clientX / window.innerWidth) * 2 - 1) * 9,
        y: ((e.clientY / window.innerHeight) * 2 - 1) * 6,
      });
    let reopen: number | undefined;
    const blink = window.setInterval(() => {
      setShut(true);
      reopen = window.setTimeout(() => setShut(false), 120);
    }, 3600);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.clearInterval(blink);
      window.clearTimeout(reopen);
    };
  }, []);

  const lid = {
    transform: \`scaleY(\${shut ? 0.1 : 1})\`,
    transformBox: "fill-box",
    transformOrigin: "center",
    transition: "transform 90ms",
  } as const;

  return (
    <svg width={size} height={size} viewBox="${VIEW_BOX}" className={className} role="img" aria-label="${describe(look)}">
      ${toJsx(body, '      ')}
      <g style={{ transform: \`translate(\${gaze.x}px, \${gaze.y}px)\`, transition: "transform 160ms ease-out" }}>
        ${toJsx(cheeks, '        ')}
        ${eye(eyes[0])}
        ${eye(eyes[1])}${onFace}
      </g>${onBody}
    </svg>
  );
}
`;
}

export function buildSnippet(lang: CodeLang, look: GlimLook): string {
  return lang === 'react' ? buildReactSnippet(look) : buildSvgSnippet(look);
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

const fileName = (look: GlimLook, ext: string) => `glim-${look.shape}-${look.mood}.${ext}`;

const svgBlob = (markup: string) => new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });

export function downloadSvg(look: GlimLook): void {
  triggerDownload(svgBlob(buildSvgSnippet(look)), fileName(look, 'svg'));
}

export async function downloadPng(look: GlimLook, background: PngBackground): Promise<void> {
  const url = URL.createObjectURL(svgBlob(buildSvgSnippet(look, background)));
  try {
    const img = new Image(PNG_SIZE, PNG_SIZE);
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = PNG_SIZE;
    canvas.height = PNG_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable');
    ctx.drawImage(img, 0, 0, PNG_SIZE, PNG_SIZE);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG encoding failed');
    triggerDownload(blob, fileName(look, 'png'));
  } finally {
    URL.revokeObjectURL(url);
  }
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
