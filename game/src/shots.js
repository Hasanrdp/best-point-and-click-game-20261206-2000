// The screenshot scenes behind ?shot=start|play|lantern|end. Each one sets the
// real world to a moment of a real play-through — the same flags, inventory
// and dialogue a player would have at that point — then lets the ambient
// animation (stars, smoke, fireflies) run a few seconds, so the frame is what
// the game really looks like and the same seed always gives the same frame.

import { ITEMS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Advance the world's ambient animation without moving Mira anywhere. */
function settle(world, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i += 1) world.step(1 / 60);
}

/**
 * Set `world` to the named scene (start, play, lantern or end; any other name
 * is start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();

  if (name === 'play') {
    // Mira has talked to Oyen and walked to the sea-chest, brass key in hand.
    world.setDialogue('Mira', 'Locked tight. It needs a brass key — the one I carry, perhaps.');
    state.flags.talkedCat = true;
    state.mira.x = 478;
    state.mira.facing = 1;
    state.selected = ITEMS.key.id;
    state.focused = 'chest';
    settle(world, 6);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'lantern') {
    // The chest is open, the wick is in the lamp, and the fireflies are chosen.
    world.setDialogue('Mira', 'The wick is in place. Now it needs a light — something small and warm.');
    state.flags.talkedCat = true;
    state.flags.chestOpen = true;
    state.flags.wickIn = true;
    state.mira.x = 985;
    state.mira.facing = 1;
    state.selected = ITEMS.fireflies.id;
    state.focused = 'lantern';
    settle(world, 6);
    return { screen: SCREEN_PLAY };
  }

  if (name === 'end') {
    // The lamp is lit, dawn breaks, and the boats are coming in.
    world.setDialogue('Mira', 'The light is home! The beam is out, and the boats are turning for the harbour.');
    state.flags.talkedCat = true;
    state.flags.chestOpen = true;
    state.flags.wickIn = true;
    state.flags.lanternLit = true;
    state.flags.won = true;
    state.winAt = 96;
    state.inventory = [ITEMS.key, ITEMS.jar];
    state.mira.x = 985;
    state.mira.facing = 1;
    state.beamAngle = -0.3;
    settle(world, 90);
    return { screen: SCREEN_OVER };
  }

  // The opening: dusk, the dark lamp, Oyen's first line, Mira by the door.
  settle(world, 8);
  return { screen: SCREEN_TITLE };
}
