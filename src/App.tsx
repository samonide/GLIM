import { useCallback, useEffect, useRef, useState } from 'react';
import { MicReactive } from './audio/micReactive';
import { MicroAudio } from './audio/microAudio';
import { Actions } from './components/Actions';
import { CodeDialog } from './components/CodeDialog';
import { micIcon, moonIcon, soundOffIcon, soundOnIcon, sunIcon } from './components/icons';
import { Pickers, type PresetChange } from './components/Pickers';
import { Stage } from './components/Stage';
import { CHARMS, EYE_STYLES } from './engine/charms';
import { PLEASANT_MOODS } from './engine/moods';
import { CURATED_COLORS } from './engine/palettes';
import type { GlimPreset } from './engine/portrait';
import { SHAPE_KEYS } from './engine/shapes';
import { createInitialPhysics, impulseSquash } from './engine/spring';
import {
  copyText,
  downloadPng,
  downloadSvg,
  parsePresetFromSearch,
  serializePresetToSearch,
  type PngBackground,
} from './export/exporters';

const TOAST_MS = 2000;

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

function isTyping(el: Element | null): boolean {
  return el instanceof HTMLInputElement && el.type !== 'radio';
}

export function App() {
  const [preset, setPreset] = useState<GlimPreset>(() => parsePresetFromSearch(window.location.search));
  const [soundOn, setSoundOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [audio] = useState(() => new MicroAudio());
  const [mic] = useState(() => new MicReactive(audio));
  const micRef = useRef(mic);
  const physicsRef = useRef(createInitialPhysics(performance.now()));
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = preset.theme;
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${serializePresetToSearch(preset)}`);
    } catch {
      // Sandboxed frames refuse history access; the studio works without it.
    }
  }, [preset]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), TOAST_MS);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => () => mic.stop(), [mic]);

  const squash = useCallback((amount: number, hop: number) => {
    impulseSquash(physicsRef.current, 1 + amount, 1 - amount, hop, reducedMotionRef.current);
  }, []);

  const change = useCallback(
    (next: PresetChange) => {
      setPreset((prev) => ({ ...prev, ...next }));
      squash(next.shape ? 0.2 : 0.13, -18);
      audio.playSwap();
    },
    [audio, squash],
  );

  const toggleTheme = useCallback(() => {
    setPreset((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const randomize = useCallback(() => {
    const color = pick(CURATED_COLORS);
    setPreset((prev) => ({
      ...prev,
      shape: pick(SHAPE_KEYS),
      color: color.hex,
      colorName: color.name,
      charm: pick(CHARMS).id,
      eyes: pick(EYE_STYLES).id,
      mood: pick(PLEASANT_MOODS),
    }));
    squash(0.26, -32);
    audio.playRandom();
  }, [audio, squash]);

  const poke = () => {
    if (preset.mood === 'error') {
      physicsRef.current.heartPop = 1;
      setPreset((prev) => ({ ...prev, mood: 'happy' }));
      squash(0.16, -18);
      audio.playComfort();
      return;
    }
    squash(0.24, -30);
    physicsRef.current.blink = 1;
    audio.playPoke();
  };

  const toggleSound = () => {
    audio.soundOn = !audio.soundOn;
    setSoundOn(audio.soundOn);
    audio.playPoke();
  };

  const toggleMic = async () => {
    const { active, fallback } = await mic.toggle();
    setMicOn(active);
    if (active || fallback) change({ mood: 'speaking' });
    if (active) setToast('Mic on. Say something!');
    else if (fallback) setToast('No mic access, so glim is pretending to talk');
  };

  const savePng = async (background: PngBackground) => {
    try {
      await downloadPng(preset, background);
      setToast('PNG saved');
    } catch {
      setToast("Couldn't save the PNG. Try SVG instead");
    }
  };

  const copy = async (text: string, message: string) => {
    await copyText(text);
    setToast(message);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || codeOpen || isTyping(document.activeElement)) return;
      if (e.key.toLowerCase() === 'r') randomize();
      else if (e.key.toLowerCase() === 'd') toggleTheme();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [codeOpen, randomize, toggleTheme]);

  const isDark = preset.theme === 'dark';

  return (
    <div className="studio">
      <header className="top">
        <h1>glim</h1>
        <div className="tools">
          <button type="button" className="icon-btn" aria-label="Sound" title="Sound" aria-pressed={soundOn} onClick={toggleSound}>
            {soundOn ? soundOnIcon : soundOffIcon}
          </button>
          <button type="button" className="icon-btn" aria-label="Microphone" title="Microphone" aria-pressed={micOn} onClick={toggleMic}>
            {micIcon}
          </button>
          <button type="button" className="icon-btn" aria-label="Dark theme" title="Theme (D)" aria-pressed={isDark} onClick={toggleTheme}>
            {isDark ? sunIcon : moonIcon}
          </button>
        </div>
      </header>

      <main>
        <div className="center">
          <Stage
            preset={preset}
            physicsRef={physicsRef}
            micRef={micRef}
            reducedMotionRef={reducedMotionRef}
            onPoke={poke}
            onDragEnd={() => audio.playSwap()}
          />
          <Actions
            onSavePng={savePng}
            onSaveSvg={() => {
              downloadSvg(preset);
              setToast('SVG saved');
            }}
            onShowCode={() => setCodeOpen(true)}
            onShare={() => copy(window.location.href, 'Link copied')}
            onRandomize={randomize}
          />
          <p className="hint">
            {preset.mood === 'error' ? 'Glim feels dizzy. Click to comfort' : 'Drag to squish, click to boop'}
          </p>
        </div>
        <Pickers preset={preset} onChange={change} />
      </main>

      {codeOpen && (
        <CodeDialog preset={preset} onClose={() => setCodeOpen(false)} onCopy={(code) => copy(code, 'Code copied')} />
      )}
      <div className={`toast${toast ? ' is-visible' : ''}`} role="status">
        {toast}
      </div>
    </div>
  );
}
