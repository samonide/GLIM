import { useCallback, useEffect, useRef, useState } from 'react';
import { MicroAudio } from './audio/microAudio';
import { MicReactive } from './audio/micReactive';
import { ChatPreview } from './components/ChatPreview';
import { GlimCanvas } from './components/GlimCanvas';
import { StudioChrome, type PaneKey } from './components/StudioChrome';
import { CHARMS, EYE_STYLES, type CharmKey, type EyeStyleKey } from './engine/charms';
import { MOODS, PLEASANT_MOODS, type MoodKey } from './engine/moods';
import { CURATED_COLORS } from './engine/palettes';
import type { GlimPreset, MiniRig, ThemeMode } from './engine/renderer';
import { SHAPE_KEYS, SHAPES, type ShapeKey } from './engine/shapes';
import { createInitialPhysics, impulseSquash } from './engine/spring';
import {
  buildReactGlimSnippet,
  buildVanillaGlimSvgSnippet,
  copyText,
  downloadPNG2x,
  downloadSVG,
  parsePresetFromSearch,
  serializeCleanSvg,
  serializePresetToSearch,
  type CodeLang,
  type PngBgMode,
} from './export/exporters';

interface GlimDebugAPI {
  setShape: (id: ShapeKey, silent?: boolean) => void;
  setColor: (hex: string, name?: string, silent?: boolean) => void;
  setMood: (id: MoodKey, silent?: boolean) => void;
  setCharm: (id: CharmKey, silent?: boolean) => void;
  setEyes: (id: EyeStyleKey, silent?: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  openPane: (pane: PaneKey) => void;
  randomizeAll: () => void;
  serializeCleanSvg: (includeBackdrop?: boolean) => string;
  getState: () => GlimPreset & {
    shapeCount: number;
    colorCount: number;
    moodCount: number;
    charmCount: number;
    eyeCount: number;
  };
  getExportCode: () => string;
}

declare global {
  interface Window {
    __GLIM__?: GlimDebugAPI;
  }
}

export function App() {
  const [preset, setPreset] = useState<GlimPreset>(() =>
    parsePresetFromSearch(typeof window !== 'undefined' ? window.location.search : ''),
  );
  const [activePane, setActivePane] = useState<PaneKey>('mood');
  const [panelOpen, setPanelOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 767 : true,
  );
  const [micActive, setMicActive] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [pngBg, setPngBg] = useState<PngBgMode>('transparent');
  const [codeLang, setCodeLang] = useState<CodeLang>('react');
  const [exportCode, setExportCode] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [srMessage, setSrMessage] = useState('');

  const audioRef = useRef<MicroAudio | null>(null);
  if (!audioRef.current) audioRef.current = new MicroAudio();
  const micRef = useRef<MicReactive | null>(null);
  if (!micRef.current) micRef.current = new MicReactive(audioRef.current);

  const physicsRef = useRef(createInitialPhysics(performance.now()));
  const heroSvgRef = useRef<SVGSVGElement | null>(null);
  const miniRigsRef = useRef<MiniRig[]>([]);
  const reducedMotionRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const liveRef = useRef({ preset, activePane, panelOpen, pngBg, codeLang });
  liveRef.current = { preset, activePane, panelOpen, pngBg, codeLang };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', preset.theme);
    document.documentElement.style.setProperty('--active-body-color', preset.color);
    try {
      const qs = serializePresetToSearch(preset);
      window.history.replaceState(null, '', `${window.location.pathname}${qs}`);
    } catch {
      // ignore sandboxed history errors
    }
  }, [preset]);

  useEffect(() => {
    if (activePane !== 'export') return;
    setExportCode(
      codeLang === 'react'
        ? buildReactGlimSnippet(preset)
        : buildVanillaGlimSvgSnippet(preset),
    );
  }, [activePane, codeLang, preset]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setToastVisible(true);
    setSrMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2000);
  }, []);

  const registerMini = useCallback((mini: MiniRig) => {
    miniRigsRef.current.push(mini);
    return () => {
      miniRigsRef.current = miniRigsRef.current.filter((m) => m !== mini);
    };
  }, []);

  const setMood = useCallback((mood: MoodKey, silent = false) => {
    setPreset((prev) => ({ ...prev, mood }));
    impulseSquash(physicsRef.current, 1.16, 0.84, -18, reducedMotionRef.current);
    if (!silent) audioRef.current?.playSwap();
  }, []);

  const setShape = useCallback((shape: ShapeKey, silent = false) => {
    setPreset((prev) => ({ ...prev, shape }));
    impulseSquash(physicsRef.current, 1.22, 0.78, -22, reducedMotionRef.current);
    if (!silent) audioRef.current?.playSwap();
  }, []);

  const setColor = useCallback((hex: string, name = 'Custom', silent = false) => {
    setPreset((prev) => ({ ...prev, color: hex.toUpperCase(), colorName: name }));
    impulseSquash(physicsRef.current, 1.12, 0.88, -12, reducedMotionRef.current);
    if (!silent) audioRef.current?.playSwap();
  }, []);

  const setCharm = useCallback((charm: CharmKey, silent = false) => {
    setPreset((prev) => ({ ...prev, charm }));
    impulseSquash(physicsRef.current, 1.14, 0.86, -16, reducedMotionRef.current);
    if (!silent) audioRef.current?.playSwap();
  }, []);

  const setEyes = useCallback((eyes: EyeStyleKey, silent = false) => {
    setPreset((prev) => ({ ...prev, eyes }));
    if (!silent) audioRef.current?.playSwap();
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPreset((prev) => ({ ...prev, theme: theme === 'dark' ? 'dark' : 'light' }));
  }, []);

  const openPane = useCallback((pane: PaneKey) => {
    setPanelOpen((wasOpen) => {
      if (wasOpen && liveRef.current.activePane === pane) return false;
      setActivePane(pane);
      return true;
    });
  }, []);

  const randomizeAll = useCallback(() => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const col = pick(CURATED_COLORS);
    const nextShape = pick(SHAPE_KEYS);
    setPreset((prev) => ({
      ...prev,
      shape: nextShape,
      color: col.hex,
      colorName: col.name,
      charm: pick(CHARMS).id,
      eyes: pick(EYE_STYLES).id,
      mood: pick(PLEASANT_MOODS),
    }));
    impulseSquash(physicsRef.current, 1.26, 0.74, -32, reducedMotionRef.current);
    audioRef.current?.playRandom();
    showToast(`Randomized: ${SHAPES[nextShape].name} · ${col.name}`);
  }, [showToast]);

  const pokeOrComfort = useCallback(() => {
    if (liveRef.current.preset.mood === 'error') {
      physicsRef.current.heartPop = 1.0;
      setMood('happy', true);
      audioRef.current?.playComfort();
      showToast('Glim feels much better!');
      return;
    }
    impulseSquash(physicsRef.current, 1.24, 0.76, -30, reducedMotionRef.current);
    physicsRef.current.blink = 1.0;
    audioRef.current?.playPoke();
  }, [setMood, showToast]);

  const handleToggleSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.soundOn = !audio.soundOn;
    setSoundOn(audio.soundOn);
    if (audio.soundOn) {
      audio.ensureCtx();
      audio.playPoke();
      showToast('Micro-sounds enabled');
    } else {
      showToast('Micro-sounds muted');
    }
  }, [showToast]);

  const handleToggleMic = useCallback(async () => {
    const mic = micRef.current;
    if (!mic) return;
    const res = await mic.toggle();
    setMicActive(res.active);
    if (res.active) {
      setMood('speaking');
      showToast('Mic live — talk to animate Glim!');
    } else if (res.fallback) {
      setMood('speaking');
      showToast('Mic unavailable — simulated speaking active');
    } else {
      showToast('Mic turned off');
    }
  }, [setMood, showToast]);

  const handleShare = useCallback(() => {
    const qs = serializePresetToSearch(liveRef.current.preset);
    const url = `${window.location.origin}${window.location.pathname}${qs}`;
    copyText(url).then(() => showToast('Shareable preset link copied'));
  }, [showToast]);

  const handleDownloadSvg = useCallback(() => {
    if (!heroSvgRef.current) return;
    downloadSVG(heroSvgRef.current, liveRef.current.preset);
    showToast('Downloaded plushie SVG');
  }, [showToast]);

  const handleDownloadPng = useCallback(() => {
    if (!heroSvgRef.current) return;
    downloadPNG2x(heroSvgRef.current, liveRef.current.preset, liveRef.current.pngBg, (ok) => {
      showToast(ok ? 'Downloaded 1024×1024 PNG' : 'PNG export failed');
    });
  }, [showToast]);

  const handleCopyCode = useCallback(() => {
    const cur = liveRef.current;
    const code =
      cur.codeLang === 'react'
        ? buildReactGlimSnippet(cur.preset)
        : buildVanillaGlimSvgSnippet(cur.preset);
    setExportCode(code);
    copyText(code).then(() =>
      showToast(`${cur.codeLang === 'react' ? 'Glim.tsx' : 'SVG'} copied`),
    );
  }, [showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.activeElement?.tagName === 'INPUT') {
        return;
      }
      if (e.key === 'r' || e.key === 'R') randomizeAll();
      else if (e.key === 'd' || e.key === 'D') {
        setTheme(liveRef.current.preset.theme === 'light' ? 'dark' : 'light');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [randomizeAll, setTheme]);

  useEffect(() => {
    window.__GLIM__ = {
      setShape,
      setColor,
      setMood,
      setCharm,
      setEyes,
      setTheme,
      openPane,
      randomizeAll,
      serializeCleanSvg: (includeBackdrop = false) =>
        heroSvgRef.current
          ? serializeCleanSvg(heroSvgRef.current, liveRef.current.preset.theme, includeBackdrop)
          : '',
      getState: () => ({
        ...liveRef.current.preset,
        shapeCount: SHAPE_KEYS.length,
        colorCount: CURATED_COLORS.length,
        moodCount: MOODS.length,
        charmCount: CHARMS.length,
        eyeCount: EYE_STYLES.length,
      }),
      getExportCode: () => document.getElementById('export-code')?.textContent ?? '',
    };
    return () => {
      delete window.__GLIM__;
    };
  }, [openPane, randomizeAll, setCharm, setColor, setEyes, setMood, setShape, setTheme]);

  useEffect(() => {
    const mic = micRef.current;
    return () => {
      mic?.stop();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  return (
    <StudioChrome
      preset={preset}
      activePane={activePane}
      panelOpen={panelOpen}
      micActive={micActive}
      soundOn={soundOn}
      pngBg={pngBg}
      codeLang={codeLang}
      exportCode={exportCode}
      toastMessage={toastMessage}
      toastVisible={toastVisible}
      srMessage={srMessage}
      onRegisterMini={registerMini}
      onSelectMood={setMood}
      onSelectShape={setShape}
      onSelectColor={setColor}
      onSelectCharm={setCharm}
      onSelectEyes={setEyes}
      onSelectTheme={setTheme}
      onOpenPane={openPane}
      onRandomize={randomizeAll}
      onToggleMic={handleToggleMic}
      onToggleSound={handleToggleSound}
      onShare={handleShare}
      onSelectPngBg={setPngBg}
      onSelectCodeLang={setCodeLang}
      onDownloadPng={handleDownloadPng}
      onDownloadSvg={handleDownloadSvg}
      onCopyCode={handleCopyCode}
    >
      <GlimCanvas
        preset={preset}
        physicsRef={physicsRef}
        heroSvgRef={heroSvgRef}
        miniRigsRef={miniRigsRef}
        micRef={micRef as React.MutableRefObject<MicReactive>}
        reducedMotionRef={reducedMotionRef}
        onPokeOrComfort={pokeOrComfort}
        onDragEnd={() => audioRef.current?.playSwap()}
      />
      <ChatPreview preset={preset} onRegisterMini={registerMini} />
    </StudioChrome>
  );
}
