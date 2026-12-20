import { useEffect, useRef } from 'react';
import type { MicReactive } from '../audio/micReactive';
import {
  applyHeroVisuals,
  applyMiniVisuals,
  buildHeroRig,
  renderHeroFrame,
  renderMiniFrame,
  type GlimPreset,
  type HeroRig,
  type MiniRig,
} from '../engine/renderer';
import { impulseSquash, stepGlimPhysics, type GlimPhysics } from '../engine/spring';

interface GlimCanvasProps {
  preset: GlimPreset;
  physicsRef: React.MutableRefObject<GlimPhysics>;
  heroSvgRef: React.RefObject<SVGSVGElement | null>;
  miniRigsRef: React.MutableRefObject<MiniRig[]>;
  micRef: React.MutableRefObject<MicReactive>;
  reducedMotionRef: React.MutableRefObject<boolean>;
  onPokeOrComfort: () => void;
  onDragEnd: () => void;
}

export function GlimCanvas({
  preset,
  physicsRef,
  heroSvgRef,
  miniRigsRef,
  micRef,
  reducedMotionRef,
  onPokeOrComfort,
  onDragEnd,
}: GlimCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroRigRef = useRef<HeroRig | null>(null);
  const presetRef = useRef(preset);
  const callbacksRef = useRef({ onPokeOrComfort, onDragEnd });

  useEffect(() => {
    presetRef.current = preset;
    if (heroRigRef.current) {
      applyHeroVisuals(heroRigRef.current, preset);
    }
    for (const mini of miniRigsRef.current) {
      applyMiniVisuals(mini, preset);
    }
  }, [miniRigsRef, preset]);

  useEffect(() => {
    callbacksRef.current = { onPokeOrComfort, onDragEnd };
  }, [onPokeOrComfort, onDragEnd]);

  useEffect(() => {
    const svg = heroSvgRef.current;
    if (!svg) return;

    const rig = buildHeroRig(svg);
    heroRigRef.current = rig;
    applyHeroVisuals(rig, presetRef.current);

    let rafId = 0;
    let lastMs = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      const phys = physicsRef.current;
      const cx = (e.clientX - (r.left + r.width * 0.5)) / 340;
      const cy = (e.clientY - (r.top + r.height * 0.5)) / 280;
      phys.targetGazeX = cx < -1 ? -1 : cx > 1 ? 1 : cx;
      phys.targetGazeY = cy < -1 ? -1 : cy > 1 ? 1 : cy;
      if (phys.isDragging) {
        const dx = e.clientX - phys.dragStartX;
        const dy = e.clientY - phys.dragStartY;
        if (Math.hypot(dx, dy) > 5) phys.dragMoved = true;
        phys.dragX = Math.tanh(dx / 110) * 46;
        phys.dragY = Math.tanh(dy / 110) * 40;
        phys.dragXVel = 0;
        phys.dragYVel = 0;
      }
    };

    const tick = (nowMs: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (nowMs - lastMs) * 0.001));
      lastMs = nowMs;
      const cur = presetRef.current;
      const phys = physicsRef.current;
      const micLvl = micRef.current.sample();

      stepGlimPhysics(
        phys,
        cur.shape,
        cur.mood,
        nowMs,
        dt,
        micRef.current.micOn,
        micLvl,
        reducedMotionRef.current,
      );
      const { lookX, lookY, useCreamEyeHalo } = renderHeroFrame(
        rig,
        phys,
        cur,
        nowMs,
        micRef.current.micOn,
        micLvl,
        reducedMotionRef.current,
      );
      for (const mini of miniRigsRef.current) {
        renderMiniFrame(mini, cur, lookX, lookY, useCreamEyeHalo);
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      heroRigRef.current = null;
    };
  }, [heroSvgRef, micRef, miniRigsRef, physicsRef, reducedMotionRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const phys = physicsRef.current;
    phys.isDragging = true;
    phys.dragMoved = false;
    phys.dragStartX = e.clientX;
    phys.dragStartY = e.clientY;
    stageRef.current?.classList.add('is-dragging');
    stageRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const phys = physicsRef.current;
    if (!phys.isDragging) return;
    phys.isDragging = false;
    stageRef.current?.classList.remove('is-dragging');
    if (stageRef.current?.hasPointerCapture(e.pointerId)) {
      stageRef.current.releasePointerCapture(e.pointerId);
    }
    if (!phys.dragMoved) {
      callbacksRef.current.onPokeOrComfort();
    } else {
      impulseSquash(phys, 1.16, 0.84, -18, reducedMotionRef.current);
      callbacksRef.current.onDragEnd();
    }
  };

  const handlePointerCancel = () => {
    physicsRef.current.isDragging = false;
    stageRef.current?.classList.remove('is-dragging');
  };

  const isError = preset.mood === 'error';

  return (
    <section className="hero-area" aria-label="Interactive GLIM plushie mascot">
      <div
        ref={stageRef}
        className="glim-stage-btn"
        id="glim-stage"
        role="button"
        tabIndex={0}
        aria-label="GLIM plushie buddy. Drag gently to squish, click or press Enter to boop."
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPokeOrComfort();
          }
        }}
      >
        <svg
          ref={heroSvgRef}
          id="glim-hero-svg"
          viewBox="0 0 280 280"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="GLIM plushie AI companion"
        />
      </div>

      <div className="hero-caption">
        {!isError && (
          <span id="hero-hint">Drag gently to squish · Click to boop · Press R to randomize</span>
        )}
        <div
          className={`comfort-bar${isError ? ' is-visible' : ''}`}
          id="comfort-bar"
          role="alert"
        >
          <span>Glim feels dizzy</span>
          <button
            type="button"
            className="comfort-btn"
            id="btn-comfort"
            onClick={onPokeOrComfort}
          >
            Comfort
          </button>
        </div>
      </div>
    </section>
  );
}
