// Lullaby Box — every sound the box makes, generated, never a file.
// Soft sine tones with a slow attack and a long fade, so nothing ever
// starts loud. The master volume drops one step per finished phrase:
// the box winds down as the room dims.

import { NOTE_SPACING_MS, PITCHES, VOLUME_START, VOLUME_STEP } from './config.js';

let audioCtx = null;
let masterGain = null;
let phrasesDone = 0;

function ensureAudio() {
  if (audioCtx) return true;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return false;
  audioCtx = new Ctor();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = VOLUME_START;
  masterGain.connect(audioCtx.destination);
  return true;
}

// Call from the first user gesture; browsers keep audio locked until one.
export function unlockAudio() {
  if (!ensureAudio()) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

// One soft note: a sine body plus a faint triangle shimmer, fading out
// over two seconds. No click at the start, no cut at the end.
export function playNote(row, whenMs = 0) {
  if (!ensureAudio()) return;
  const pitch = PITCHES[row];
  if (!pitch) return;
  const start = audioCtx.currentTime + whenMs / 1000;
  const sine = audioCtx.createOscillator();
  sine.type = 'sine';
  sine.frequency.value = pitch.freq;
  const shimmer = audioCtx.createOscillator();
  shimmer.type = 'triangle';
  shimmer.frequency.value = pitch.freq * 2;
  const noteGain = audioCtx.createGain();
  noteGain.gain.setValueAtTime(0, start);
  noteGain.gain.linearRampToValueAtTime(0.55, start + 0.09);
  noteGain.gain.exponentialRampToValueAtTime(0.001, start + 2.1);
  const shimmerGain = audioCtx.createGain();
  shimmerGain.gain.setValueAtTime(0, start);
  shimmerGain.gain.linearRampToValueAtTime(0.08, start + 0.09);
  shimmerGain.gain.exponentialRampToValueAtTime(0.001, start + 1.4);
  sine.connect(noteGain);
  shimmer.connect(shimmerGain);
  noteGain.connect(masterGain);
  shimmerGain.connect(masterGain);
  sine.start(start);
  shimmer.start(start);
  sine.stop(start + 2.2);
  shimmer.stop(start + 1.5);
}

// A whole phrase, notes spaced out so the melody breathes: each pin
// sounds on its own beat, half a second apart.
export function playPhrase(phrase) {
  unlockAudio();
  phrase.pins.forEach(([row, beat]) => {
    playNote(row, beat * NOTE_SPACING_MS);
  });
}

// The box quiets one step each time a phrase finishes.
export function quietOneStep() {
  phrasesDone += 1;
  if (!masterGain) return;
  const target = Math.max(0.18, VOLUME_START - VOLUME_STEP * phrasesDone);
  masterGain.gain.linearRampToValueAtTime(target, audioCtx.currentTime + 1.5);
}

// A low, warm pad that sits under the breathing cue and nothing else.
export function playBreathPad() {
  if (!ensureAudio()) return;
  [130.81, 196.0, 261.63].forEach((freq) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 3);
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime + 38);
    gain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 42);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    osc.stop(audioCtx.currentTime + 42.5);
  });
}
