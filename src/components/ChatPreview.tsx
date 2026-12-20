import { useEffect, useRef } from 'react';
import { MOODS } from '../engine/moods';
import { applyMiniVisuals, createMiniRig, type GlimPreset, type MiniRig } from '../engine/renderer';

interface ChatPreviewProps {
  preset: GlimPreset;
  onRegisterMini: (mini: MiniRig) => () => void;
}

export function ChatPreview({ preset, onRegisterMini }: ChatPreviewProps) {
  const slot32Ref = useRef<HTMLDivElement | null>(null);
  const slot20Ref = useRef<HTMLSpanElement | null>(null);
  const presetRef = useRef(preset);
  presetRef.current = preset;

  useEffect(() => {
    const s32 = slot32Ref.current;
    const s20 = slot20Ref.current;
    if (!s32 || !s20) return;

    const m32 = createMiniRig(32, 'chat');
    const m20 = createMiniRig(20, 'micro');
    s32.appendChild(m32.svg);
    s20.appendChild(m20.svg);
    applyMiniVisuals(m32, presetRef.current);
    applyMiniVisuals(m20, presetRef.current);

    const unreg32 = onRegisterMini(m32);
    const unreg20 = onRegisterMini(m20);

    return () => {
      unreg32();
      unreg20();
      m32.svg.remove();
      m20.svg.remove();
    };
  }, [onRegisterMini]);

  const moodSpec = MOODS.find((m) => m.id === preset.mood) ?? MOODS[0];

  return (
    <section className="live-chat-dock" aria-label="Live 32px chat avatar preview">
      <div className="chat-dock-head">
        <span>Live Chat Preview</span>
        <span className="micro-scales">
          <span>32px</span>
          <span
            ref={slot20Ref}
            id="micro-20-slot"
            style={{ width: 20, height: 20, display: 'inline-flex' }}
          />
          <span>20px</span>
        </span>
      </div>
      <div className="chat-row">
        <div ref={slot32Ref} className="chat-avatar-slot" id="chat-32-slot" />
        <div className="chat-bubble">
          <div className="chat-bubble-top">
            <span>Glim</span>
            <span className="chat-mood-chip" id="chat-mood-label">
              {preset.mood}
            </span>
          </div>
          <div className="chat-text" id="chat-mood-text">
            {moodSpec.chat}
          </div>
        </div>
      </div>
    </section>
  );
}
