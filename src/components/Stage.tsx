import { useEffect, useRef } from 'react';
import type { MicReactive } from '../audio/micReactive';
import { clamp } from '../engine/color';
import { VIEW_BOX, type GlimPreset } from '../engine/portrait';
import { impulseSquash, stepGlimPhysics, type GlimPhysics } from '../engine/spring';
import { GlimStage } from '../engine/stage';

interface StageProps {
  readonly preset: GlimPreset;
  readonly physicsRef: React.RefObject<GlimPhysics>;
  readonly micRef: React.RefObject<MicReactive>;
  readonly reducedMotionRef: React.RefObject<boolean>;
  readonly onPoke: () => void;
  readonly onDragEnd: () => void;
}

export function Stage({ preset, physicsRef, micRef, reducedMotionRef, onPoke, onDragEnd }: StageProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<GlimStage | null>(null);
  const presetRef = useRef(preset);

  useEffect(() => {
    presetRef.current = preset;
    stageRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    if (!svgRef.current) return;
    const stage = new GlimStage(svgRef.current, presetRef.current);
    stageRef.current = stage;

    let rafId = 0;
    let lastMs = performance.now();
    const tick = (nowMs: number) => {
      const dt = clamp((nowMs - lastMs) / 1000, 0.004, 0.032);
      lastMs = nowMs;
      const mic = micRef.current;
      const level = mic.sample();
      const reducedMotion = reducedMotionRef.current;
      const { shape, mood } = presetRef.current;
      stepGlimPhysics(physicsRef.current, shape, mood, nowMs, dt, mic.micOn, level, reducedMotion);
      const simulated = reducedMotion ? 0 : Math.abs(Math.sin(nowMs * 0.0096));
      stage.render(physicsRef.current, { dt, voice: mic.micOn ? level : simulated, reducedMotion });
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const box = buttonRef.current?.getBoundingClientRect();
      if (!box) return;
      const phys = physicsRef.current;
      phys.targetGazeX = clamp((e.clientX - (box.left + box.width / 2)) / 360, -1, 1);
      phys.targetGazeY = clamp((e.clientY - (box.top + box.height / 2)) / 300, -1, 1);
      if (!phys.isDragging) return;
      const dx = e.clientX - phys.dragStartX;
      const dy = e.clientY - phys.dragStartY;
      if (Math.hypot(dx, dy) > 5) phys.dragMoved = true;
      phys.dragX = Math.tanh(dx / 110) * 46;
      phys.dragY = Math.tanh(dy / 110) * 40;
      phys.dragXVel = 0;
      phys.dragYVel = 0;
    };

    window.addEventListener('pointermove', onPointerMove);
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      stageRef.current = null;
    };
  }, [micRef, physicsRef, reducedMotionRef]);

  const release = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const phys = physicsRef.current;
    if (!phys.isDragging) return;
    phys.isDragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (cancelled) return;
    if (phys.dragMoved) {
      impulseSquash(phys, 1.16, 0.84, -18, reducedMotionRef.current);
      onDragEnd();
    } else {
      onPoke();
    }
  };

  return (
    <div
      ref={buttonRef}
      className="stage"
      role="button"
      tabIndex={0}
      aria-label={preset.mood === 'error' ? 'Glim feels dizzy. Press to comfort' : 'Your glim. Press to boop'}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        const phys = physicsRef.current;
        phys.isDragging = true;
        phys.dragMoved = false;
        phys.dragStartX = e.clientX;
        phys.dragStartY = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={(e) => release(e, false)}
      onPointerCancel={(e) => release(e, true)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onPoke();
      }}
    >
      <svg ref={svgRef} viewBox={VIEW_BOX} aria-hidden="true" />
    </div>
  );
}
