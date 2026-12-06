// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens: title,
// play, paused and the ending. A click on a hotspot sends Mira walking to it
// and the action runs when she arrives; a click on bare ground just walks.
//
// ?seed=N fixes the stars and the sea. ?shot=start|play|lantern|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_DENIED, EVENT_PICKUP, EVENT_TALK, EVENT_USE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput, slotRects } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let muted = false;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each line.
  function announce(message) {
    status.textContent = message;
  }

  function playEvents(events) {
    if (events & EVENT_WIN) {
      audio.light();
      screen = SCREEN_OVER;
      const seconds = Math.max(1, Math.round(world.state.winAt));
      if (best === 0 || seconds < best) {
        best = seconds;
        saveBest(best);
      }
      announce(`The light is home. Mira lit the lamp in ${seconds} seconds.`);
    } else if (events & EVENT_PICKUP) {
      audio.chime();
      announce(world.state.dialogue.text);
    } else if (events & EVENT_TALK) {
      audio.mew();
      announce(world.state.dialogue.text);
    } else if (events & EVENT_DENIED) {
      audio.thunk();
      announce(world.state.dialogue.text);
    } else if (events & EVENT_USE) {
      audio.click();
      announce(world.state.dialogue.text);
    }
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp before the boats come in.');
  }

  function handleClick(stage) {
    const state = world.state;
    const slot = slotRects(state.inventory).find(
      (r) => stage.x >= r.x && stage.x <= r.x + r.w && stage.y >= r.y && stage.y <= r.y + r.h,
    );
    if (slot) {
      world.selectItem(slot.id);
      audio.click();
      return;
    }
    const spot = world.hotspotAt(stage.x, stage.y);
    if (spot) {
      const events = world.useHotspot(spot.id);
      playEvents(events);
      return;
    }
    if (stage.y < 640) {
      world.walkToGround(stage.x);
      audio.click();
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const click = input.takeClick();
    if (actions & ACTION_MUTE) {
      muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && (screen === SCREEN_OVER || screen === SCREEN_PLAY)) {
      startGame();
      return;
    }
    if (screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM || click) {
        audio.unlock();
        startGame();
      }
      return;
    }
    if (screen === SCREEN_OVER) {
      if (actions & ACTION_CONFIRM || click) {
        audio.unlock();
        startGame();
      }
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (screen === SCREEN_PAUSED) return;
    if (click) {
      audio.unlock();
      handleClick(click);
      return;
    }
    if (actions & ACTION_CONFIRM && world.state.focused) {
      const events = world.useHotspot(world.state.focused);
      playEvents(events);
    }
  }

  function step() {
    const events = world.step(STEP);
    playEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    // The world steps on every screen but paused, so the title's stars
    // twinkle and the ending's beam keeps sweeping while Mira stands still.
    if (screen !== SCREEN_PAUSED) {
      while (accumulator >= STEP && screen !== SCREEN_PAUSED) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, muted);
  }

  // Leaving the tab pauses a running game rather than letting the night pass unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Mira and the Last Lantern. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
