import { useEffect, useRef, useState } from 'react';
import type { GlimPreset } from '../engine/portrait';
import { buildSnippet, type CodeLang } from '../export/exporters';
import { closeIcon } from './icons';

const LANGS: readonly { readonly id: CodeLang; readonly name: string }[] = [
  { id: 'react', name: 'React' },
  { id: 'svg', name: 'SVG' },
];

interface CodeDialogProps {
  readonly preset: GlimPreset;
  readonly onClose: () => void;
  readonly onCopy: (code: string) => void;
}

/** Mounted only while open. */
export function CodeDialog({ preset, onClose, onCopy }: CodeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [lang, setLang] = useState<CodeLang>('react');
  const code = buildSnippet(lang, preset);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="code-dialog"
      aria-label="Code for your glim"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="code-body">
        <header>
          <div className="segments" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>
                {l.name}
              </button>
            ))}
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            {closeIcon}
          </button>
        </header>
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
        <button type="button" className="btn btn-primary" onClick={() => onCopy(code)}>
          Copy code
        </button>
      </div>
    </dialog>
  );
}
