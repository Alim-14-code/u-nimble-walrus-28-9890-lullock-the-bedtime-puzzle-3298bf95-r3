# Lullaby Box — wind the music box to sleep

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Alim-14-code/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-r3/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Alim-14-code/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-r3/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle game for the [Lullock](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) bounty on make.fun. One slow session, no score, no timer, no fail state, no fast action.

## The game

A brass music box sits on a wooden table in a dim bedroom. Its cylinder is covered in glowing pins — four short phrases of a gentle lullaby, one phrase per quarter turn.

**How to play:** drag the cylinder (or use the ← → keys) to turn it slowly. Line a phrase's glowing pins up with the brass comb on the right and the phrase plays, soft and unhurried. Each finished phrase dims the room one step and quiets the box one step; stars outside the window fade out one by one. After the fourth phrase the lid closes, and a short breathing cue ends the session: one soft orb, breathe in for four seconds, breathe out for six, four breaths, then goodnight.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No install, no network, no build step. All art is drawn on canvas and all sound is generated with WebAudio — there are no asset files.

## Structure

- `game/index.html` — page shell and canvas
- `game/src/config.js` — the lullaby phrases, notes, timings, palette
- `game/src/audio.js` — soft generated tones, quieting one step per phrase
- `game/src/cylinder.js` — the wheel: slow spin, friction, phrase alignment
- `game/src/render.js` — the bedroom, the music box, the breathing orb
- `game/src/input.js` — drag and arrow-key input
- `game/src/main.js` — the session: playing, lid closing, breathing, goodnight
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the dossier library from the kit, unchanged

## Screenshots

The three screenshots in `screenshots/` are real renders of the game in a browser: the opening lamp (`1-start.jpg`), the room half dimmed mid-session (`2-play.jpg`), and the breathing cue (`3-end.jpg`).
