// Lullaby Box — the session itself: one slow wind of the music box,
// four phrases, then the lid closes and a short breathing cue ends it.
// No score, no timer, no fail state, no fast action. The room dims one
// step per phrase and the box quiets with it.
//
// Screenshot states for the maker's own shots (?shot=...):
//   start — the opening lamp, no phrase played yet
//   play  — two phrases played, the room half dimmed
//   end   — the breathing cue, orb halfway through a slow breath in

import {
  BREATH_COUNT,
  BREATH_IN_MS,
  BREATH_OUT_MS,
  BRIGHTNESS_START,
  BRIGHTNESS_STEP,
  PHRASES,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { playBreathPad, playPhrase, quietOneStep } from './audio.js';
import { allPhrasesDone, createCylinder, markPhraseDone, nextPhraseAligned, stepCylinder } from './cylinder.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const cyl = createCylinder();

const state = {
  brightness: BRIGHTNESS_START,
  cyl,
  phase: 'playing', // playing -> closing -> breathing -> done
  breathPhase: 'in',
  breathProgress: 0,
  breathIndex: 0,
  lidCover: 0,
  closingStart: 0,
  breathStart: 0,
};

function applyShotState(shot) {
  if (shot === 'play') {
    cyl.phrasesDone = 2;
    cyl.nextTargetAngle += Math.PI;
    state.brightness = BRIGHTNESS_START - BRIGHTNESS_STEP * 2;
    state.lidCover = 0;
    cyl.angle = cyl.nextTargetAngle - 0.35;
  } else if (shot === 'end') {
    cyl.phrasesDone = PHRASES.length;
    state.brightness = BRIGHTNESS_START - BRIGHTNESS_STEP * PHRASES.length;
    state.phase = 'breathing';
    state.breathPhase = 'in';
    state.breathProgress = 0.5;
    state.lidCover = 1;
  }
}

function restartSession() {
  cyl.angle = 0;
  cyl.velocity = 0;
  cyl.phrasesDone = 0;
  cyl.nextTargetAngle = Math.PI / 2;
  state.brightness = BRIGHTNESS_START;
  state.phase = 'playing';
  state.breathIndex = 0;
  state.breathProgress = 0;
  state.lidCover = 0;
}

function finishPhrase() {
  const phrase = PHRASES[cyl.phrasesDone];
  playPhrase(phrase);
  markPhraseDone(cyl);
  quietOneStep();
  state.brightness = BRIGHTNESS_START - BRIGHTNESS_STEP * cyl.phrasesDone;
  if (allPhrasesDone(cyl)) {
    state.phase = 'closing';
    state.closingStart = performance.now();
  }
}

function stepBreathing(now) {
  const elapsed = now - state.breathStart;
  const inMs = BREATH_IN_MS;
  const outMs = BREATH_OUT_MS;
  const cycle = inMs + outMs;
  const total = cycle * BREATH_COUNT;
  if (elapsed >= total) {
    state.phase = 'done';
    return;
  }
  const within = elapsed % cycle;
  if (within < inMs) {
    state.breathPhase = 'in';
    state.breathProgress = within / inMs;
  } else {
    state.breathPhase = 'out';
    state.breathProgress = (within - inMs) / outMs;
  }
  state.breathIndex = Math.floor(elapsed / cycle);
}

let lastNow = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000 || 0);
  lastNow = now;

  if (state.phase === 'playing') {
    stepCylinder(cyl, dt);
    if (nextPhraseAligned(cyl)) finishPhrase();
  } else if (state.phase === 'closing') {
    const t = Math.min(1, (now - state.closingStart) / 1600);
    state.lidCover = 0.5 - 0.5 * Math.cos(Math.PI * t);
    if (t >= 1) {
      state.phase = 'breathing';
      state.breathStart = now;
      state.breathPhase = 'in';
      state.breathProgress = 0;
      playBreathPad();
    }
  } else if (state.phase === 'breathing') {
    stepBreathing(now);
  }

  renderFrame(ctx, state);
  requestAnimationFrame(frame);
}

attachInput(canvas, cyl, () => {
  if (state.phase === 'done') restartSession();
});

const params = new URLSearchParams(window.location.search);
applyShotState(params.get('shot') || '');
requestAnimationFrame(frame);
