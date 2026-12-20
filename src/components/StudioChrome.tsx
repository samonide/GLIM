import { useEffect, useRef, type ReactNode } from 'react';
import { CHARMS, EYE_STYLES, type CharmKey, type EyeStyleKey } from '../engine/charms';
import { MOODS, type MoodKey } from '../engine/moods';
import { CURATED_COLORS } from '../engine/palettes';
import { applyMiniVisuals, createMiniRig, type GlimPreset, type MiniRig, type ThemeMode } from '../engine/renderer';
import { computePlushShader } from '../engine/shader';
import { SHAPE_KEYS, SHAPES, type ShapeKey } from '../engine/shapes';
import type { CodeLang, PngBgMode } from '../export/exporters';

export type PaneKey = 'mood' | 'shape' | 'color' | 'style' | 'export';

interface StudioChromeProps {
  preset: GlimPreset;
  activePane: PaneKey;
  panelOpen: boolean;
  micActive: boolean;
  soundOn: boolean;
  pngBg: PngBgMode;
  codeLang: CodeLang;
  exportCode: string;
  toastMessage: string;
  toastVisible: boolean;
  srMessage: string;
  onRegisterMini: (mini: MiniRig) => () => void;
  onSelectMood: (mood: MoodKey) => void;
  onSelectShape: (shape: ShapeKey) => void;
  onSelectColor: (hex: string, name: string) => void;
  onSelectCharm: (charm: CharmKey) => void;
  onSelectEyes: (eyes: EyeStyleKey) => void;
  onSelectTheme: (theme: ThemeMode) => void;
  onOpenPane: (pane: PaneKey) => void;
  onRandomize: () => void;
  onToggleMic: () => void;
  onToggleSound: () => void;
  onShare: () => void;
  onSelectPngBg: (mode: PngBgMode) => void;
  onSelectCodeLang: (lang: CodeLang) => void;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  onCopyCode: () => void;
  children: ReactNode;
}

export function StudioChrome({
  preset,
  activePane,
  panelOpen,
  micActive,
  soundOn,
  pngBg,
  codeLang,
  exportCode,
  toastMessage,
  toastVisible,
  srMessage,
  onRegisterMini,
  onSelectMood,
  onSelectShape,
  onSelectColor,
  onSelectCharm,
  onSelectEyes,
  onSelectTheme,
  onOpenPane,
  onRandomize,
  onToggleMic,
  onToggleSound,
  onShare,
  onSelectPngBg,
  onSelectCodeLang,
  onDownloadPng,
  onDownloadSvg,
  onCopyCode,
  children,
}: StudioChromeProps) {
  const brandAvatarRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef(preset);
  presetRef.current = preset;

  useEffect(() => {
    const slot = brandAvatarRef.current;
    if (!slot) return;
    const mini = createMiniRig(24, 'brand');
    slot.appendChild(mini.svg);
    applyMiniVisuals(mini, presetRef.current);
    const unreg = onRegisterMini(mini);
    return () => {
      unreg();
      mini.svg.remove();
    };
  }, [onRegisterMini]);

  const shapeSpec = SHAPES[preset.shape];
  const sh = computePlushShader(preset.color, Boolean(shapeSpec.bmoScreen), preset.theme === 'dark');
  const charmName = CHARMS.find((c) => c.id === preset.charm)?.name ?? 'None';
  const isDark = preset.theme === 'dark';

  const closeIcon = (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );

  return (
    <main className={`studio${panelOpen ? ' panel-open' : ''}`} id="studio">
      <header className="top-bar">
        <div className="brand-pill">
          <div ref={brandAvatarRef} className="brand-mini-avatar" id="brand-avatar" />
          <span className="brand-wordmark">GLIM</span>
          <span className="brand-combo" id="brand-combo">
            {`${shapeSpec.name} · ${preset.colorName}${preset.charm !== 'none' ? ` · ${charmName}` : ''}`}
          </span>
        </div>

        <div className="top-actions">
          <button
            type="button"
            className={`top-pill-btn${micActive ? ' is-live' : ''}`}
            id="btn-mic"
            aria-pressed={micActive}
            title="Toggle live microphone reactivity"
            onClick={onToggleMic}
          >
            <span className="live-dot" aria-hidden="true" />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8" />
            </svg>
            <span className="top-pill-label" id="mic-label">
              {micActive ? 'Mic Live' : 'Mic'}
            </span>
          </button>

          <button
            type="button"
            className={`icon-btn${soundOn ? ' is-active' : ''}`}
            id="btn-sound"
            aria-label="Toggle tactile micro-sounds"
            aria-pressed={soundOn}
            title="Toggle cute micro-sounds"
            onClick={onToggleSound}
          >
            {soundOn ? (
              <svg id="ico-sound-on" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 3 9 3 15 6 15 11 19 11 5" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </svg>
            ) : (
              <svg id="ico-sound-off" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 3 9 3 15 6 15 11 19 11 5" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="top-pill-btn"
            id="btn-share"
            title="Copy shareable preset link"
            onClick={onShare}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span className="top-pill-label">Share</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            id="btn-theme"
            aria-label="Toggle dark studio"
            aria-pressed={isDark}
            title="Toggle Dark Studio (D)"
            onClick={() => onSelectTheme(isDark ? 'light' : 'dark')}
          >
            {isDark ? (
              <svg id="ico-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg id="ico-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <nav className="floating-rail" aria-label="Customize GLIM">
        <button
          type="button"
          className={`rail-btn${panelOpen && activePane === 'mood' ? ' is-active' : ''}`}
          data-pane="mood"
          data-tooltip="Moods (16)"
          aria-label="Moods"
          aria-pressed={panelOpen && activePane === 'mood'}
          onClick={() => onOpenPane('mood')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 14.5c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2" />
            <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none" />
            <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none" />
          </svg>
        </button>

        <button
          type="button"
          className={`rail-btn${panelOpen && activePane === 'shape' ? ' is-active' : ''}`}
          data-pane="shape"
          data-tooltip="Plushies (8)"
          aria-label="Plushies"
          aria-pressed={panelOpen && activePane === 'shape'}
          onClick={() => onOpenPane('shape')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l2.6 5.2 5.8.8-4.2 4.1 1 5.8L12 16.2 6.8 18.9l1-5.8L3.6 9l5.8-.8L12 3z" />
          </svg>
        </button>

        <button
          type="button"
          className={`rail-btn${panelOpen && activePane === 'color' ? ' is-active' : ''}`}
          data-pane="color"
          data-tooltip="Colors (16 + Custom)"
          aria-label="Colors"
          aria-pressed={panelOpen && activePane === 'color'}
          onClick={() => onOpenPane('color')}
        >
          <span className="rail-swatch-dot" aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`rail-btn${panelOpen && activePane === 'style' ? ' is-active' : ''}`}
          data-pane="style"
          data-tooltip="Charms & Eyes"
          aria-label="Charms and Eyes"
          aria-pressed={panelOpen && activePane === 'style'}
          onClick={() => onOpenPane('style')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20V11" />
            <path d="M12 11C12 6.5 8 4 4 5c0 4 3 6.5 8 6z" />
            <path d="M12 12c0-4 3.5-6.5 7.5-5.5 0 3.8-2.8 6-7.5 5.5z" />
          </svg>
        </button>

        <div className="rail-divider" aria-hidden="true" />

        <button
          type="button"
          className="rail-btn"
          id="btn-randomize"
          data-tooltip="Randomize (R)"
          aria-label="Randomize mascot"
          onClick={onRandomize}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="3.5" />
            <circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="15" cy="9" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none" />
            <circle cx="15" cy="15" r="1.2" fill="currentColor" stroke="none" />
          </svg>
        </button>

        <button
          type="button"
          className={`rail-btn${panelOpen && activePane === 'export' ? ' is-active' : ''}`}
          data-pane="export"
          data-tooltip="Export PNG / SVG / Code"
          aria-label="Export"
          aria-pressed={panelOpen && activePane === 'export'}
          onClick={() => onOpenPane('export')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12M7 10l5 5 5-5M4 19h16" />
          </svg>
        </button>
      </nav>

      <aside
        className={`studio-panel${panelOpen ? ' is-open' : ''}`}
        id="studio-panel"
        tabIndex={-1}
        aria-label="Customization options"
      >
        <div className={`panel-pane${activePane === 'mood' ? ' is-active' : ''}`} id="pane-mood">
          <div className="panel-head">
            <div>
              <div className="panel-title">Mood</div>
              <div className="panel-sub">16 live plush expressions</div>
            </div>
            <button type="button" className="panel-close" aria-label="Close panel" onClick={() => onOpenPane(activePane)}>
              {closeIcon}
            </button>
          </div>
          <div className="mood-grid" id="mood-grid" role="radiogroup" aria-label="Select mood">
            {MOODS.map((m) => {
              const active = preset.mood === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`mood-btn${active ? ' is-active' : ''}`}
                  data-mood={m.id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectMood(m.id)}
                >
                  <span className="mood-dot" />
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`panel-pane${activePane === 'shape' ? ' is-active' : ''}`} id="pane-shape">
          <div className="panel-head">
            <div>
              <div className="panel-title">Plushie</div>
              <div className="panel-sub">8 huggable silhouettes</div>
            </div>
            <button type="button" className="panel-close" aria-label="Close panel" onClick={() => onOpenPane(activePane)}>
              {closeIcon}
            </button>
          </div>
          <div className="shape-grid" id="shape-grid" role="radiogroup" aria-label="Select plushie silhouette">
            {SHAPE_KEYS.map((id) => {
              const spec = SHAPES[id];
              const active = preset.shape === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`shape-btn${active ? ' is-active' : ''}`}
                  data-shape={id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectShape(id)}
                >
                  <svg viewBox="0 0 32 32">
                    <path d={spec.mini} fill="currentColor" />
                  </svg>
                  <span>{spec.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={`panel-pane${activePane === 'color' ? ' is-active' : ''}`} id="pane-color">
          <div className="panel-head">
            <div>
              <div className="panel-title">Color</div>
              <div className="panel-sub">16 plush fleece tones · matte</div>
            </div>
            <button type="button" className="panel-close" aria-label="Close panel" onClick={() => onOpenPane(activePane)}>
              {closeIcon}
            </button>
          </div>
          <div className="color-grid" id="color-grid" role="radiogroup" aria-label="Select plush color">
            {CURATED_COLORS.map((c) => {
              const active = preset.color.toLowerCase() === c.hex.toLowerCase();
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`swatch-btn${active ? ' is-active' : ''}`}
                  data-color={c.hex}
                  title={`${c.name} (${c.hex})`}
                  aria-label={c.name}
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectColor(c.hex, c.name)}
                >
                  <span className="swatch-circle" style={{ background: c.hex }} />
                </button>
              );
            })}
          </div>
          <label className="custom-color-row">
            <span className="custom-color-trigger">
              <span className="custom-color-inner" id="custom-color-preview" style={{ background: preset.color }} />
              <input
                type="color"
                className="custom-color-input"
                id="custom-color-input"
                value={preset.color}
                aria-label="Pick custom plush color"
                onChange={(e) => onSelectColor(e.target.value, 'Custom')}
              />
            </span>
            <span className="custom-color-meta">
              <span className="custom-color-name" id="active-color-name">
                {preset.colorName}
              </span>
              <span className="custom-color-hex" id="active-color-hex">
                {`${preset.color.toUpperCase()} · ${sh.isDarkBody ? 'Dark velvet plush' : 'Soft matte plush'}`}
              </span>
            </span>
          </label>
        </div>

        <div className={`panel-pane${activePane === 'style' ? ' is-active' : ''}`} id="pane-style">
          <div className="panel-head">
            <div>
              <div className="panel-title">Charms &amp; Eyes</div>
              <div className="panel-sub">8 cozy charms · 4 kawaii eye styles</div>
            </div>
            <button type="button" className="panel-close" aria-label="Close panel" onClick={() => onOpenPane(activePane)}>
              {closeIcon}
            </button>
          </div>
          <div>
            <div className="section-label">Plushie Charm</div>
            <div className="chip-grid" id="charm-grid" role="radiogroup" aria-label="Select charm">
              {CHARMS.map((c) => {
                const active = preset.charm === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`chip-btn${active ? ' is-active' : ''}`}
                    data-charm={c.id}
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectCharm(c.id)}
                  >
                    <span className="chip-dot" style={{ background: c.dot }} />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <div className="section-label">Eye Style</div>
            <div className="chip-grid" id="eyes-grid" role="radiogroup" aria-label="Select eye style">
              {EYE_STYLES.map((e) => {
                const active = preset.eyes === e.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    className={`chip-btn${active ? ' is-active' : ''}`}
                    data-eyes={e.id}
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectEyes(e.id)}
                  >
                    {e.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`panel-pane${activePane === 'export' ? ' is-active' : ''}`} id="pane-export">
          <div className="panel-head">
            <div>
              <div className="panel-title">Export</div>
              <div className="panel-sub">1024×1024 PNG · Vector SVG · Code</div>
            </div>
            <button type="button" className="panel-close" aria-label="Close panel" onClick={() => onOpenPane(activePane)}>
              {closeIcon}
            </button>
          </div>
          <div>
            <div className="section-label">PNG Background</div>
            <div className="export-bg-toggle" role="radiogroup" aria-label="PNG export background">
              <button
                type="button"
                className={`seg-btn${pngBg === 'transparent' ? ' is-active' : ''}`}
                data-png-bg="transparent"
                role="radio"
                aria-checked={pngBg === 'transparent'}
                onClick={() => onSelectPngBg('transparent')}
              >
                Transparent
              </button>
              <button
                type="button"
                className={`seg-btn${pngBg === 'studio' ? ' is-active' : ''}`}
                data-png-bg="studio"
                role="radio"
                aria-checked={pngBg === 'studio'}
                onClick={() => onSelectPngBg('studio')}
              >
                Studio Backdrop
              </button>
            </div>
          </div>
          <div className="export-btn-row">
            <button type="button" className="btn-solid" id="btn-dl-png" onClick={onDownloadPng}>
              2× PNG
            </button>
            <button type="button" className="btn-outline" id="btn-dl-svg" onClick={onDownloadSvg}>
              Download SVG
            </button>
          </div>
          <div>
            <div className="code-head">
              <div className="export-bg-toggle" style={{ width: 168 }} role="tablist">
                <button
                  type="button"
                  className={`seg-btn${codeLang === 'react' ? ' is-active' : ''}`}
                  data-code-lang="react"
                  role="tab"
                  aria-selected={codeLang === 'react'}
                  onClick={() => onSelectCodeLang('react')}
                >
                  Glim.tsx
                </button>
                <button
                  type="button"
                  className={`seg-btn${codeLang === 'vanilla' ? ' is-active' : ''}`}
                  data-code-lang="vanilla"
                  role="tab"
                  aria-selected={codeLang === 'vanilla'}
                  onClick={() => onSelectCodeLang('vanilla')}
                >
                  Vanilla
                </button>
              </div>
              <button
                type="button"
                className="btn-outline"
                id="btn-copy-code"
                style={{ height: 28, padding: '0 10px', fontSize: 11.5 }}
                onClick={onCopyCode}
              >
                Copy
              </button>
            </div>
            <pre className="code-box">
              <code id="export-code">{exportCode}</code>
            </pre>
          </div>
        </div>
      </aside>

      {children}

      <div className={`toast${toastVisible ? ' is-visible' : ''}`} id="toast" role="status" aria-live="polite">
        {toastMessage}
      </div>
      <div className="sr-only" id="sr-live" aria-live="polite">
        {srMessage}
      </div>
    </main>
  );
}
