// Lullaby Box — the brass cylinder: its angle, its slow spin, and the
// moment a phrase lines up under the comb.
// The cylinder never spins fast: drags map to small angles, velocity is
// capped, and friction bleeds it away. Alignment is forgiving on purpose
// — this is a wind-down, not a test.

import {
  ALIGN_TOLERANCE_RADIANS,
  DRAG_RADIANS_PER_PIXEL,
  FRICTION_PER_SECOND,
  KEY_RADIANS_PER_PRESS,
  MAX_SPIN_RADIANS_PER_SECOND,
  PHRASES,
  PHRASE_ANGLE_STEP,
} from './config.js';

export function createCylinder() {
  return {
    angle: 0,
    velocity: 0,
    dragging: false,
    phrasesDone: 0,
    // The angle the next phrase must reach to play under the comb.
    nextTargetAngle: PHRASE_ANGLE_STEP,
  };
}

// A drag of dx pixels turns the wheel a little, and only a little.
export function dragCylinder(cyl, dxPixels) {
  const delta = dxPixels * DRAG_RADIANS_PER_PIXEL;
  cyl.angle += delta;
  cyl.velocity = delta * 60;
  if (cyl.velocity > MAX_SPIN_RADIANS_PER_SECOND) cyl.velocity = MAX_SPIN_RADIANS_PER_SECOND;
  if (cyl.velocity < -MAX_SPIN_RADIANS_PER_SECOND) cyl.velocity = -MAX_SPIN_RADIANS_PER_SECOND;
}

export function nudgeCylinder(cyl, direction) {
  cyl.velocity += direction * KEY_RADIANS_PER_PRESS * 8;
}

// Friction each frame; the wheel coasts to a slow stop, never a snap.
export function stepCylinder(cyl, dtSeconds) {
  if (cyl.dragging) return;
  const drag = Math.exp(-FRICTION_PER_SECOND * dtSeconds);
  cyl.velocity *= drag;
  if (Math.abs(cyl.velocity) < 0.002) cyl.velocity = 0;
  cyl.angle += cyl.velocity * dtSeconds;
}

// How far the next phrase still has to turn, wrapped to (-PI, PI].
export function distanceToNextPhrase(cyl) {
  let d = cyl.nextTargetAngle - cyl.angle;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

export function nextPhraseAligned(cyl) {
  if (cyl.phrasesDone >= PHRASES.length) return false;
  return Math.abs(distanceToNextPhrase(cyl)) < ALIGN_TOLERANCE_RADIANS;
}

// Mark a phrase played: the next target is one more quarter turn on.
export function markPhraseDone(cyl) {
  cyl.phrasesDone += 1;
  cyl.nextTargetAngle += PHRASE_ANGLE_STEP;
}

export function allPhrasesDone(cyl) {
  return cyl.phrasesDone >= PHRASES.length;
}

// Where a pin sits on screen: pins live on the cylinder's face, so a
// pin's angle is its phrase target plus its beat spread around it.
export function pinScreenAngle(cyl, phraseIndex, beat) {
  const phraseAngle = (phraseIndex + 1) * PHRASE_ANGLE_STEP;
  const spread = (beat - 1.5) * 0.09;
  return phraseAngle + spread - cyl.angle;
}
