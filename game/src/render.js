// Lullaby Box — everything the player sees, drawn on one canvas.
// A dim bedroom: window with moon and stars, a wooden table, and the
// brass music box in the middle. The whole scene is multiplied by the
// session's brightness, so it dims smoothly, never in a jump.

import { PALETTE, PHRASES, PITCHES, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { pinScreenAngle, distanceToNextPhrase } from './cylinder.js';

const BOX_CX = 640;
const BOX_CY = 400;
const CYLINDER_RADIUS = 170;
const CYLINDER_HALF_WIDTH = 300;

function shade(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
  const b = Math.min(255, Math.round((n & 255) * factor));
  return `rgb(${r},${g},${b})`;
}

function drawWall(ctx, brightness, starsLit) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  grad.addColorStop(0, shade(PALETTE.wallTop, brightness));
  grad.addColorStop(1, shade(PALETTE.wallBottom, brightness));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Window with the moon, top left.
  ctx.fillStyle = shade('#2c3a6e', brightness);
  ctx.fillRect(90, 70, 220, 260);
  ctx.fillStyle = shade('#101736', brightness);
  ctx.fillRect(102, 82, 196, 236);
  ctx.fillStyle = shade('#f5eeda', brightness);
  ctx.beginPath();
  ctx.arc(200, 160, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade('#101736', brightness);
  ctx.beginPath();
  ctx.arc(216, 148, 38, 0, Math.PI * 2);
  ctx.fill();
  // Stars outside the window fade out one per finished phrase.
  for (let i = 0; i < starsLit; i++) {
    const sx = 420 + (i % 5) * 150 + (i * 37) % 60;
    const sy = 80 + Math.floor(i / 5) * 90 + (i * 53) % 40;
    const tw = 0.5 + 0.5 * Math.sin(i * 2.1);
    ctx.fillStyle = shade(PALETTE.star, brightness * (0.35 + 0.5 * tw));
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window frame cross.
  ctx.fillStyle = shade('#2c3a6e', brightness);
  ctx.fillRect(196, 82, 8, 236);
  ctx.fillRect(102, 194, 196, 8);
}

function drawTable(ctx, brightness) {
  const grad = ctx.createLinearGradient(0, 520, 0, VIEW_HEIGHT);
  grad.addColorStop(0, shade(PALETTE.tableEdge, brightness));
  grad.addColorStop(1, shade(PALETTE.table, brightness));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 520, VIEW_WIDTH, 200);
  ctx.fillStyle = shade('#6b4a2c', brightness);
  ctx.fillRect(0, 520, VIEW_WIDTH, 6);
}

function drawMusicBox(ctx, cyl, brightness, lidCover) {
  const b = brightness;
  // The open lid: a wooden panel standing behind the box, its brass
  // inlay catching the lamp. It stays open while the box plays.
  ctx.fillStyle = shade('#6b4423', b);
  roundRect(ctx, BOX_CX - 330, 120, 660, 350, 10);
  ctx.fill();
  ctx.fillStyle = shade('#c9a227', b);
  ctx.fillRect(BOX_CX - 300, 138, 600, 8);
  // Wooden base.
  ctx.fillStyle = shade('#5d3a1e', b);
  roundRect(ctx, BOX_CX - 330, 470, 660, 90, 14);
  ctx.fill();
  ctx.fillStyle = shade('#7a4e28', b);
  roundRect(ctx, BOX_CX - 330, 470, 660, 12, 14);
  ctx.fill();
  // Brass end caps.
  ctx.fillStyle = shade(PALETTE.brassDark, b);
  ctx.beginPath();
  ctx.arc(BOX_CX - CYLINDER_HALF_WIDTH, BOX_CY, CYLINDER_RADIUS + 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(BOX_CX + CYLINDER_HALF_WIDTH, BOX_CY, CYLINDER_RADIUS + 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.brass, b);
  ctx.beginPath();
  ctx.arc(BOX_CX - CYLINDER_HALF_WIDTH, BOX_CY, CYLINDER_RADIUS + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(BOX_CX + CYLINDER_HALF_WIDTH, BOX_CY, CYLINDER_RADIUS + 6, 0, Math.PI * 2);
  ctx.fill();
  // The cylinder body: a soft brass band with faint grooves.
  const body = ctx.createLinearGradient(BOX_CX, BOX_CY - CYLINDER_RADIUS, BOX_CX, BOX_CY + CYLINDER_RADIUS);
  body.addColorStop(0, shade(PALETTE.brassLight, b));
  body.addColorStop(0.5, shade(PALETTE.brass, b));
  body.addColorStop(1, shade(PALETTE.brassDark, b));
  ctx.fillStyle = body;
  ctx.fillRect(BOX_CX - CYLINDER_HALF_WIDTH, BOX_CY - CYLINDER_RADIUS, CYLINDER_HALF_WIDTH * 2, CYLINDER_RADIUS * 2);
  ctx.strokeStyle = shade('#8a6d1d', b * 0.8);
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const y = BOX_CY - CYLINDER_RADIUS + 20 + i * 38;
    ctx.beginPath();
    ctx.moveTo(BOX_CX - CYLINDER_HALF_WIDTH, y);
    ctx.lineTo(BOX_CX + CYLINDER_HALF_WIDTH, y);
    ctx.stroke();
  }
  drawPins(ctx, cyl, b);
  drawComb(ctx, b);
  drawGuide(ctx, cyl, b);
  drawLidCover(ctx, lidCover, b);
}

// The lid closing: a wooden cover slides down over the cylinder as the
// session ends, so the box is shut before the breathing cue.
function drawLidCover(ctx, cover, b) {
  if (cover <= 0) return;
  const h = 340;
  const y = 230 - h * (1 - cover);
  ctx.fillStyle = shade('#5d3a1e', b);
  roundRect(ctx, BOX_CX - 330, y, 660, h, 12);
  ctx.fill();
  ctx.fillStyle = shade('#7a4e28', b);
  ctx.fillRect(BOX_CX - 330, y + h - 12, 660, 12);
  ctx.fillStyle = shade('#c9a227', b);
  ctx.fillRect(BOX_CX - 300, y + 14, 600, 6);
}

function drawPins(ctx, cyl, b) {
  PHRASES.forEach((phrase, phraseIndex) => {
    const played = phraseIndex < cyl.phrasesDone;
    phrase.pins.forEach(([row, beat]) => {
      const ang = pinScreenAngle(cyl, phraseIndex, beat);
      // Pins roll across the cylinder's face: cos(ang) = 1 puts a pin
      // at the right edge, under the comb — that is where it plays.
      const facing = Math.cos(ang);
      if (facing < -0.15) return;
      const x = BOX_CX + facing * (CYLINDER_HALF_WIDTH - 14);
      const y = BOX_CY - CYLINDER_RADIUS + 24 + row * 38;
      const size = 7 + facing * 5;
      const glow = played ? 0.45 : 1;
      ctx.fillStyle = played ? shade('#c9b98a', b * 0.5) : shade(PALETTE.pinGlow, b * glow);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      if (!played) {
        ctx.fillStyle = shade('#fff6d8', b * 0.55);
        ctx.beginPath();
        ctx.arc(x, y, size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  });
}

function drawComb(ctx, b) {
  // The brass comb on the right: eight teeth, one per pitch row.
  const combX = BOX_CX + CYLINDER_HALF_WIDTH + 46;
  ctx.fillStyle = shade(PALETTE.comb, b);
  roundRect(ctx, combX, BOX_CY - CYLINDER_RADIUS - 10, 26, CYLINDER_RADIUS * 2 + 20, 8);
  ctx.fill();
  ctx.fillStyle = shade('#8a6d1d', b);
  for (let row = 0; row < PITCHES.length; row++) {
    const y = BOX_CY - CYLINDER_RADIUS + 24 + row * 38;
    ctx.beginPath();
    ctx.moveTo(combX, y - 9);
    ctx.lineTo(combX - 34, y);
    ctx.lineTo(combX, y + 9);
    ctx.closePath();
    ctx.fill();
  }
}

function drawGuide(ctx, cyl, b) {
  // A faint glowing notch showing where the next phrase must line up.
  if (cyl.phrasesDone >= PHRASES.length) return;
  const target = distanceToNextPhrase(cyl);
  const gx = BOX_CX + Math.cos(target) * (CYLINDER_HALF_WIDTH - 14);
  const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 700);
  ctx.strokeStyle = shade('#ffe9a8', b * (0.35 + 0.4 * pulse));
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(gx, BOX_CY - CYLINDER_RADIUS - 26, 10, 0, Math.PI * 2);
  ctx.stroke();
  // A small arrow under the ring, pointing down at the pin column.
  ctx.fillStyle = shade('#ffe9a8', b * (0.35 + 0.4 * pulse));
  ctx.beginPath();
  ctx.moveTo(gx - 7, BOX_CY - CYLINDER_RADIUS - 12);
  ctx.lineTo(gx + 7, BOX_CY - CYLINDER_RADIUS - 12);
  ctx.lineTo(gx, BOX_CY - CYLINDER_RADIUS - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.textDim, b);
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('turn the wheel until the glowing pins meet the comb', BOX_CX, 610);
}

function drawPhraseCounter(ctx, cyl, b) {
  ctx.fillStyle = shade(PALETTE.textDim, b);
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  const dots = PHRASES.map((_, i) => (i < cyl.phrasesDone ? '●' : '○')).join('  ');
  ctx.fillText(dots, BOX_CX, 660);
  ctx.fillStyle = shade(PALETTE.text, b);
  ctx.font = 'italic 19px Georgia, serif';
  const line =
    cyl.phrasesDone === 0
      ? 'wind the lullaby, one slow turn at a time'
      : cyl.phrasesDone < PHRASES.length
        ? 'softly now — the room is dimming'
        : 'the last note fades…';
  ctx.fillText(line, BOX_CX, 60);
}

function drawBreathing(ctx, breathPhase, breathProgress, b) {
  // The room is at its dimmest; one soft orb breathes with the player.
  ctx.fillStyle = 'rgba(5, 8, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const inhale = breathPhase === 'in';
  const eased = inhale
    ? 0.5 - 0.5 * Math.cos(Math.PI * breathProgress)
    : 0.5 + 0.5 * Math.cos(Math.PI * breathProgress);
  const radius = 70 + eased * 90;
  const glow = ctx.createRadialGradient(BOX_CX, BOX_CY - 40, 10, BOX_CX, BOX_CY - 40, radius + 90);
  glow.addColorStop(0, `rgba(168, 200, 232, ${0.5 * b + 0.25})`);
  glow.addColorStop(1, 'rgba(168, 200, 232, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(BOX_CX, BOX_CY - 40, radius + 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.orb, b + 0.2);
  ctx.beginPath();
  ctx.arc(BOX_CX, BOX_CY - 40, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(PALETTE.text, b + 0.25);
  ctx.font = 'italic 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(inhale ? 'breathe in…' : 'breathe out…', BOX_CX, 590);
}

function drawGoodnight(ctx, b) {
  ctx.fillStyle = 'rgba(5, 8, 24, 0.7)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = shade(PALETTE.text, b + 0.3);
  ctx.font = 'italic 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('goodnight', BOX_CX, 330);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = shade(PALETTE.textDim, b + 0.3);
  ctx.fillText('the box is quiet now — tap anywhere to wind it again', BOX_CX, 380);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// One frame: wall, table, box, and whichever closing state we are in.
export function renderFrame(ctx, state) {
  const { brightness, cyl, phase, breathPhase, breathProgress, lidCover } = state;
  const starsLit = Math.max(0, 10 - cyl.phrasesDone * 2);
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawWall(ctx, brightness, starsLit);
  drawTable(ctx, brightness);
  drawMusicBox(ctx, cyl, brightness, lidCover);
  drawPhraseCounter(ctx, cyl, brightness);
  if (phase === 'breathing') drawBreathing(ctx, breathPhase, breathProgress, brightness);
  if (phase === 'done') drawGoodnight(ctx, brightness);
}
