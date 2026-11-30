// Lullaby Box — the player's hands: drag the cylinder with the mouse
// or touch, or nudge it with the arrow keys. Nothing here is fast:
// a drag turns the wheel a little, and the keys nudge it a little.
// Audio unlocks on the first gesture, as browsers require.

import { dragCylinder, nudgeCylinder } from './cylinder.js';
import { unlockAudio } from './audio.js';

export function attachInput(canvas, cyl, onTap) {
  let lastX = 0;
  let dragging = false;

  function pointerDown(event) {
    dragging = true;
    cyl.dragging = true;
    lastX = event.clientX;
    canvas.classList.add('dragging');
    unlockAudio();
    event.preventDefault();
  }

  function pointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    dragCylinder(cyl, dx);
    event.preventDefault();
  }

  function pointerUp(event) {
    if (!dragging) return;
    dragging = false;
    cyl.dragging = false;
    canvas.classList.remove('dragging');
    // A tap with no drag is a tap: the goodnight screen uses it to
    // start over, and anywhere else it just unlocks the audio.
    if (onTap) onTap(event);
    event.preventDefault();
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      nudgeCylinder(cyl, -1);
      unlockAudio();
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      nudgeCylinder(cyl, 1);
      unlockAudio();
      event.preventDefault();
    }
  });
}
