import type { MoodKey } from './moods';
import { lerp } from './shader';
import type { ShapeKey } from './shapes';

export interface GlimPhysics {
  gazeX: number;
  gazeY: number;
  targetGazeX: number;
  targetGazeY: number;
  sx: number;
  sxVel: number;
  sy: number;
  syVel: number;
  hopY: number;
  hopVel: number;
  tilt: number;
  tiltVel: number;
  dragX: number;
  dragY: number;
  dragXVel: number;
  dragYVel: number;
  isDragging: boolean;
  dragMoved: boolean;
  dragStartX: number;
  dragStartY: number;
  accLag: number;
  accLagVel: number;
  earLag: number;
  earLagVel: number;
  blink: number;
  nextBlink: number;
  doubleBlinkQueued: boolean;
  heartPop: number;
}

export function createInitialPhysics(nowMs: number): GlimPhysics {
  return {
    gazeX: 0,
    gazeY: 0,
    targetGazeX: 0,
    targetGazeY: 0,
    sx: 1,
    sxVel: 0,
    sy: 1,
    syVel: 0,
    hopY: 0,
    hopVel: 0,
    tilt: 0,
    tiltVel: 0,
    dragX: 0,
    dragY: 0,
    dragXVel: 0,
    dragYVel: 0,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    accLag: 0,
    accLagVel: 0,
    earLag: 0,
    earLagVel: 0,
    blink: 0,
    nextBlink: nowMs + 2800,
    doubleBlinkQueued: false,
    heartPop: 0,
  };
}

export function impulseSquash(
  phys: GlimPhysics,
  sx = 1.22,
  sy = 0.78,
  hop = -24,
  reducedMotion = false,
): void {
  if (reducedMotion) return;
  phys.sx = sx;
  phys.sy = sy;
  phys.sxVel = -0.65;
  phys.syVel = 0.95;
  phys.hopVel = hop;
  phys.accLagVel += (Math.random() > 0.5 ? 1 : -1) * 8;
  phys.earLagVel += 11;
}

export function stepGlimPhysics(
  phys: GlimPhysics,
  shape: ShapeKey,
  mood: MoodKey,
  nowMs: number,
  dt: number,
  micOn: boolean,
  micLvl: number,
  reducedMotion: boolean,
): void {
  const t = nowMs * 0.001;
  const anim = reducedMotion ? 0 : 1;

  phys.gazeX = lerp(phys.gazeX, phys.targetGazeX, 1 - Math.exp(-dt * 9.5));
  phys.gazeY = lerp(phys.gazeY, phys.targetGazeY, 1 - Math.exp(-dt * 9.5));

  if (nowMs > phys.nextBlink && !reducedMotion) {
    phys.blink = 1.0;
    if (!phys.doubleBlinkQueued && Math.random() < 0.22) {
      phys.doubleBlinkQueued = true;
      phys.nextBlink = nowMs + 220;
    } else {
      phys.doubleBlinkQueued = false;
      phys.nextBlink = nowMs + 2700 + Math.random() * 2900;
    }
  }
  phys.blink = Math.max(0, phys.blink - dt * 8.4);
  phys.heartPop = Math.max(0, phys.heartPop - dt * 1.1);

  let tSX = 1;
  let tSY = 1;
  let tHop = 0;
  let tTilt = 0;

  if (mood === 'idle') {
    const b = Math.sin(t * 2.0) * anim;
    tSX = 1 + b * 0.022;
    tSY = 1 - b * 0.024;
    tHop = shape === 'ghost' ? Math.sin(t * 2.2) * -8 * anim - 5 : b * -2.0;
    tTilt = phys.gazeX * 3.2;
  } else if (mood === 'happy') {
    const cyc = (t * 1.55) % 2.0;
    let hop = 0;
    if (cyc < 0.48) hop = Math.sin((cyc / 0.48) * Math.PI);
    else if (cyc >= 0.56 && cyc < 0.96)
      hop = Math.sin(((cyc - 0.56) / 0.4) * Math.PI) * 0.72;
    tHop = -hop * 24 * anim;
    tSX = 1 - hop * 0.08 * anim;
    tSY = 1 + hop * 0.1 * anim;
    tTilt = Math.sin(t * 5.8) * 6 * anim;
  } else if (mood === 'excited') {
    const bounce = Math.abs(Math.sin(t * 8.2)) * anim;
    tHop = -bounce * 22;
    tSX = 1.05 - bounce * 0.11;
    tSY = 0.95 + bounce * 0.13;
    tTilt = Math.sin(t * 8.2) * 8 * anim;
  } else if (mood === 'laughing') {
    const gig = Math.sin(t * 17) * anim;
    tSX = 1.05 + gig * 0.035;
    tSY = 0.95 - gig * 0.035;
    tHop = -Math.abs(gig) * 9;
    tTilt = -5 + Math.sin(t * 9) * 4.5 * anim;
  } else if (mood === 'curious') {
    tTilt = 11;
    tSX = 0.97;
    tSY = 1.04;
    tHop = -3;
  } else if (mood === 'thinking') {
    tTilt = -8 + Math.sin(t * 1.6) * 2.2 * anim;
    tSX = 0.98;
    tSY = 1.02;
    tHop = Math.sin(t * 2.0) * -3.5 * anim;
  } else if (mood === 'speaking') {
    const voice = micOn ? micLvl : Math.abs(Math.sin(t * 9.6)) * anim;
    tSX = 1.04 - voice * 0.08;
    tSY = 0.96 + voice * 0.09;
    tHop = -voice * 10;
    tTilt = Math.sin(t * 4.0) * 3.5 * anim;
  } else if (mood === 'listening') {
    tSX = 1.03;
    tSY = 1.02;
    tTilt = phys.gazeX * 6 + 3.5;
    tHop = Math.sin(t * 3.0) * -2.5 * anim;
  } else if (mood === 'surprised') {
    tSX = 0.92;
    tSY = 1.1;
    tHop = -14 * anim;
  } else if (mood === 'shy') {
    tSX = 1.05;
    tSY = 0.95;
    tTilt = -6;
    tHop = 3;
  } else if (mood === 'proud') {
    tSX = 0.98;
    tSY = 1.05;
    tHop = -6;
    tTilt = 3.5;
  } else if (mood === 'suspicious') {
    tSX = 1.04;
    tSY = 0.96;
    tTilt = -3.5;
  } else if (mood === 'confused') {
    tTilt = Math.sin(t * 2.5) * 10 * anim;
    tSX = 0.98;
    tSY = 1.02;
  } else if (mood === 'sad') {
    tSX = 1.06;
    tSY = 0.93;
    tHop = 6;
    tTilt = -4;
  } else if (mood === 'error') {
    tSX = 1.11;
    tSY = 0.87;
    tHop = 6;
    tTilt = Math.sin(t * 30) * 3.2 * anim;
  } else if (mood === 'sleepy') {
    const sb = Math.sin(t * 1.15) * anim;
    tSX = 1.06 + sb * 0.03;
    tSY = 0.92 - sb * 0.03;
    tHop = 8;
    tTilt = 3.5 + sb * 2;
  }

  const k = 155;
  const d = 12.2;
  phys.sxVel += ((tSX - phys.sx) * k - phys.sxVel * d) * dt;
  phys.sx += phys.sxVel * dt;
  phys.syVel += ((tSY - phys.sy) * k - phys.syVel * d) * dt;
  phys.sy += phys.syVel * dt;
  phys.hopVel += ((tHop - phys.hopY) * 140 - phys.hopVel * 11.5) * dt;
  phys.hopY += phys.hopVel * dt;
  phys.tiltVel += ((tTilt - phys.tilt) * 110 - phys.tiltVel * 10.5) * dt;
  phys.tilt += phys.tiltVel * dt;

  if (!phys.isDragging) {
    phys.dragXVel += ((0 - phys.dragX) * 180 - phys.dragXVel * 11.5) * dt;
    phys.dragX += phys.dragXVel * dt;
    phys.dragYVel += ((0 - phys.dragY) * 180 - phys.dragYVel * 11.5) * dt;
    phys.dragY += phys.dragYVel * dt;
  }

  const tLag = -phys.tilt * 0.42 + Math.sin(t * 2.4) * 3.5 * anim - phys.dragX * 0.25;
  phys.accLagVel += ((tLag - phys.accLag) * 85 - phys.accLagVel * 7.2) * dt;
  phys.accLag += phys.accLagVel * dt;

  const tEarLag = -phys.hopVel * 0.09 + Math.sin(t * 2.5) * 2.8 * anim;
  phys.earLagVel += ((tEarLag - phys.earLag) * 88 - phys.earLagVel * 6.5) * dt;
  phys.earLag += phys.earLagVel * dt;
}
