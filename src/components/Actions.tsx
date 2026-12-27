import { useEffect, useRef, useState } from 'react';
import type { PngBackground } from '../export/exporters';
import { chevronIcon, diceIcon, linkIcon, saveIcon } from './icons';

interface ActionsProps {
  readonly onSavePng: (background: PngBackground) => void;
  readonly onSaveSvg: () => void;
  readonly onShowCode: () => void;
  readonly onShare: () => void;
  readonly onRandomize: () => void;
}

export function Actions({ onSavePng, onSaveSvg, onShowCode, onShare, onRandomize }: ActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const splitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!splitRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const save = (background: PngBackground) => {
    setMenuOpen(false);
    onSavePng(background);
  };

  return (
    <div className="actions">
      <div className="split" ref={splitRef}>
        <button type="button" className="btn btn-primary" onClick={() => save('transparent')}>
          {saveIcon}
          Save PNG
        </button>
        <button
          type="button"
          className="btn btn-primary split-toggle"
          aria-label="PNG background"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {chevronIcon}
        </button>
        {menuOpen && (
          <div className="menu">
            <button type="button" onClick={() => save('transparent')}>
              Transparent background
            </button>
            <button type="button" onClick={() => save('page')}>
              Solid background
            </button>
          </div>
        )}
      </div>
      <button type="button" className="btn" onClick={onSaveSvg}>
        SVG
      </button>
      <button type="button" className="btn" onClick={onShowCode}>
        Code
      </button>
      <button type="button" className="btn btn-icon" aria-label="Copy share link" title="Copy share link" onClick={onShare}>
        {linkIcon}
      </button>
      <button type="button" className="btn btn-icon" aria-label="Randomize" title="Randomize (R)" onClick={onRandomize}>
        {diceIcon}
      </button>
    </div>
  );
}
