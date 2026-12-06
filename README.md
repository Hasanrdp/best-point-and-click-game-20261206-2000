# Mira and the Last Lantern

![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Hasanrdp/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Hasanrdp/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Dusk on a tiny island, and the lighthouse lamp is dark on the night the
fishing boats come home. Mira, the young keeper in the yellow coat, has a
brass key, a jar of fireflies — and a cat who knows where the spare wick is.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No network, no build step.

- **Click** — walk Mira there; click a hotspot and she walks to it and uses it
- **Hover** — the cursor names what answers back; gold rings mark what is usable
- **Tab / Enter** — walk the focus between hotspots, use the focused one
- **1 / 2 / 3** — pick an object from the pack; click a hotspot to use it there
- **P** — pause, **M** — sound on/off, **R** — play again

## The puzzle

1. Talk to **Oyen the cat** — he remembers what you have done, and his advice
   changes as you do it.
2. Open the **old sea-chest** with the brass key and take the spare wick.
3. Look through the **brass telescope** and see the three boats waiting
   beyond the reef.
4. Put the wick in the **dark lantern**, then give it a light from the jar of
   fireflies — and watch dawn break over the harbour.

## What is in the game

- One painted scene, drawn entirely in canvas: dusk sky, low moon, three
  boats at anchor, a stone cottage with a warm window, a striped lighthouse.
- A character who walks where you click, with a walk cycle and a fluttering
  red scarf.
- Four usable hotspots (lantern, sea-chest, telescope, cat) plus the cottage
  door and the waiting boats, each with its own lines.
- An NPC who remembers: Oyen's dialogue changes after the chest, after the
  wick, and after the light.
- A dialogue line always on screen, and an inventory strip with the objects
  Mira carries.
- Synthesised sound only (Web Audio, no files): clicks, chimes, a mew, and a
  warm chord when the lamp lights.
- Deterministic screenshots: `?shot=start|play|lantern|end&seed=7` stages
  four real moments of a play-through (see `shots.json`).

## Structure

- `game/index.html` — the page, a full-screen canvas and a live status line
- `game/src/main.js` — boot, the fixed-step loop, screens, click handling
- `game/src/world.js` — the rules: hotspots, inventory, dialogue, the puzzle
- `game/src/render.js` — the painted scene, every frame, no image files
- `game/src/config.js` — tuning, palette, hotspot and scenery layout
- `game/src/input.js` — pointer and keyboard, stage-coordinate mapping
- `game/src/audio.js` — synthesised sounds through Web Audio
- `game/src/random.js` — seeded random for stars, glints and fireflies
- `game/src/shots.js` — the four staged screenshot scenes
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library
