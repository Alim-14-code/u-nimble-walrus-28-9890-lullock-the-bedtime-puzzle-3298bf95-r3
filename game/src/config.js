// Lullaby Box — the one place the whole session's tuning lives.
// Four short phrases of a gentle lullaby, one per turn of the cylinder.
// Each phrase is a list of pins: [pitch row, beat offset] — the comb
// plays them in order when the phrase lines up under it.

export const PITCHES = [
  { name: 'C4', freq: 261.63 },
  { name: 'D4', freq: 293.66 },
  { name: 'E4', freq: 329.63 },
  { name: 'G4', freq: 392.0 },
  { name: 'A4', freq: 440.0 },
  { name: 'C5', freq: 523.25 },
  { name: 'D5', freq: 587.33 },
  { name: 'E5', freq: 659.25 },
];

// Rows are low (0) to high (7); beats are counted inside the phrase.
export const PHRASES = [
  { pins: [[4, 0], [5, 1], [4, 2], [2, 3]], label: 'first phrase' },
  { pins: [[5, 0], [6, 1], [5, 2], [4, 3]], label: 'second phrase' },
  { pins: [[6, 0], [7, 1], [6, 2], [5, 3]], label: 'third phrase' },
  { pins: [[5, 0], [4, 1], [2, 2], [0, 3]], label: 'last phrase' },
];

export const PHRASE_COUNT = PHRASES.length;

// The cylinder turns slowly on purpose: a drag maps to a small angle,
// and the wheel never spins fast — nothing here rushes.
export const DRAG_RADIANS_PER_PIXEL = 0.0016;
export const KEY_RADIANS_PER_PRESS = 0.05;
export const MAX_SPIN_RADIANS_PER_SECOND = 0.9;
export const FRICTION_PER_SECOND = 2.4;
export const ALIGN_TOLERANCE_RADIANS = 0.07;

// Phrase targets are spread around the cylinder so each turn is a
// slow, deliberate wind: a quarter turn apart.
export const PHRASE_ANGLE_STEP = Math.PI / 2;

// One note every 520 ms: the lullaby breathes, it never hurries.
export const NOTE_SPACING_MS = 520;

// The room dims one step per finished phrase, and the music quiets
// with it. Brightness 1.0 is the opening lamp; 0.52 is the last glow
// before the breathing cue.
export const BRIGHTNESS_START = 1.0;
export const BRIGHTNESS_STEP = 0.12;
export const VOLUME_START = 0.5;
export const VOLUME_STEP = 0.07;

// The breathing cue: four slow breaths, in for 4 s, out for 6 s.
export const BREATH_IN_MS = 4000;
export const BREATH_OUT_MS = 6000;
export const BREATH_COUNT = 4;

// Canvas size the whole scene is drawn for.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// Palette: a dim bedroom, warm brass, soft cream text.
export const PALETTE = {
  wallTop: '#1b2350',
  wallBottom: '#0b1026',
  table: '#4a3220',
  tableEdge: '#5d4028',
  brass: '#c9a227',
  brassDark: '#8a6d1d',
  brassLight: '#e8c95a',
  pinGlow: '#ffe9a8',
  comb: '#d8b45a',
  star: '#f5eeda',
  text: '#e9dcbb',
  textDim: '#b3a67e',
  orb: '#a8c8e8',
};
