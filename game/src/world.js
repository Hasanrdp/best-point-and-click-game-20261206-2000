// The game's rules and state, with no drawing and no browser in it: Mira, the
// hotspots she can use, the two objects she carries, the dialogue Oyen and the
// island speak, and the small chain of puzzles that lights the lamp. step()
// advances one fixed step and returns what happened as bit flags, so the caller
// can play a sound or announce it without the world knowing about screens.
//
// The story: dusk on a tiny island, and the lighthouse lamp is dark on the
// night the fishing boats come home. Mira carries a brass key and a jar of
// fireflies. Oyen the cat knows where the spare wick is; the wick is in the
// locked sea-chest; the lamp needs the wick, then a light. Oyen remembers
// what Mira has done, and says so.

import { BEAM, GROUND_Y, HOTSPOTS, ITEMS, WALK } from './config.js';

export const EVENT_USE = 1;
export const EVENT_PICKUP = 2;
export const EVENT_WIN = 4;
export const EVENT_TALK = 8;
export const EVENT_DENIED = 16;

function cloneItems() {
  return [ITEMS.key, ITEMS.fireflies];
}

/**
 * One line of dialogue: who says it, and what they say. The bar at the bottom
 * of the screen always shows the latest line, so every screenshot carries one.
 */
export function line(speaker, text) {
  return { speaker, text };
}

export function createWorld(random) {
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: random() * 1280,
      y: random() * 330,
      r: 0.6 + random() * 1.3,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 1.1,
    });
  }
  const glints = [];
  for (let i = 0; i < 46; i += 1) {
    glints.push({
      x: 60 + random() * 1160,
      y: 402 + random() * 130,
      len: 14 + random() * 46,
      phase: random() * Math.PI * 2,
      speed: 0.5 + random() * 1.4,
    });
  }
  const flies = [];
  for (let i = 0; i < 14; i += 1) {
    flies.push({
      x: random() * 1280,
      y: 300 + random() * 300,
      phase: random() * Math.PI * 2,
      speed: 0.3 + random() * 0.7,
    });
  }

  const state = {
    mira: { x: 267, y: GROUND_Y, targetX: null, facing: 1, walking: false, bobPhase: 0 },
    inventory: cloneItems(),
    selected: null,
    dialogue: line('Oyen', 'Mrrp. The lamp is dark, Mira — and the boats are waiting.'),
    flags: {
      talkedCat: false,
      chestOpen: false,
      wickIn: false,
      lanternLit: false,
      lookedScope: false,
      won: false,
    },
    elapsed: 0,
    winAt: 0,
    beamAngle: -0.5,
    hovered: null,
    focused: null,
    pending: null,
    cursorLabel: '',
    cursorPos: { x: 0, y: 0 },
    stars,
    glints,
    flies,
    smoke: 0,
  };

  function reset() {
    state.mira.x = 267;
    state.mira.targetX = null;
    state.mira.facing = 1;
    state.mira.walking = false;
    state.mira.bobPhase = 0;
    state.inventory = cloneItems();
    state.selected = null;
    state.dialogue = line('Oyen', 'Mrrp. The lamp is dark, Mira — and the boats are waiting.');
    state.flags.talkedCat = false;
    state.flags.chestOpen = false;
    state.flags.wickIn = false;
    state.flags.lanternLit = false;
    state.flags.lookedScope = false;
    state.flags.won = false;
    state.elapsed = 0;
    state.winAt = 0;
    state.beamAngle = -0.5;
    state.hovered = null;
    state.focused = null;
    state.pending = null;
    state.cursorLabel = '';
  }

  function setDialogue(speaker, text) {
    state.dialogue = line(speaker, text);
  }

  function hasItem(id) {
    return state.inventory.some((item) => item.id === id);
  }

  function giveItem(item) {
    if (!hasItem(item.id)) state.inventory.push(item);
  }

  function takeItem(id) {
    state.inventory = state.inventory.filter((item) => item.id !== id);
    if (state.selected === id) state.selected = null;
  }

  /** The hotspot whose rectangle holds (x, y), or null. */
  function hotspotAt(x, y) {
    for (const spot of HOTSPOTS) {
      const r = spot.rect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
    }
    return null;
  }

  /**
   * Mira walks to the hotspot's standing place, then the action runs. Returns
   * the event flags of the walk starting (none) — the action's own flags come
   * back from arrive(), called when she gets there.
   */
  function walkTo(x) {
    state.mira.targetX = Math.max(40, Math.min(1240, x));
  }

  /** What happens when Mira reaches the place she was sent to. */
  function arrive(spot) {
    if (spot === null) return 0;
    return useHotspotNow(spot.id);
  }

  function talkToCat() {
    state.flags.talkedCat = true;
    if (state.flags.lanternLit) {
      setDialogue('Oyen', 'Purrr. The light is home, Mira. The boats will see us now.');
      return EVENT_TALK;
    }
    if (state.flags.wickIn) {
      setDialogue('Oyen', 'The wick is in! Now give the lamp a light — your fireflies, maybe?');
      return EVENT_TALK;
    }
    if (state.flags.chestOpen) {
      setDialogue('Oyen', 'You found the wick! Up the tower, quick — the lamp is waiting.');
      return EVENT_TALK;
    }
    setDialogue(
      'Oyen',
      'Mrrp. The spare wick is in the old sea-chest, by the cottage. It is locked — and you have the key, do you not?',
    );
    return EVENT_TALK;
  }

  function lookThroughScope() {
    state.flags.lookedScope = true;
    if (state.flags.lanternLit) {
      setDialogue('Mira', 'Through the glass: three boats, turning for home. They saw the light.');
      return EVENT_USE;
    }
    setDialogue(
      'Mira',
      'Three boats wait beyond the reef, their own lamps lit. They cannot find the harbour without ours.',
    );
    return EVENT_USE;
  }

  function openChest() {
    if (state.flags.chestOpen) {
      setDialogue('Mira', 'The chest stands open. The wick is already in my pocket — or in the lamp.');
      return EVENT_USE;
    }
    if (state.selected === ITEMS.key.id) {
      state.flags.chestOpen = true;
      giveItem(ITEMS.wick);
      state.selected = ITEMS.wick.id;
      setDialogue('Mira', 'The key turns! Inside: a spare wick, wrapped in oilcloth. Just what the lamp needs.');
      return EVENT_PICKUP;
    }
    setDialogue('Mira', 'Locked tight. It needs a brass key — the one I carry, perhaps.');
    return EVENT_DENIED;
  }

  function useLantern() {
    if (state.flags.lanternLit) {
      setDialogue('Mira', 'The lamp burns steady, and its beam walks the water. The boats are coming in.');
      return EVENT_USE;
    }
    if (state.selected === ITEMS.wick.id) {
      state.flags.wickIn = true;
      takeItem(ITEMS.wick.id);
      setDialogue('Mira', 'The wick is in place. Now it needs a light — something small and warm.');
      return EVENT_USE;
    }
    if (state.selected === ITEMS.fireflies.id) {
      if (!state.flags.wickIn) {
        setDialogue('Mira', 'The fireflies glow, but the lamp has no wick to catch. The chest, first.');
        return EVENT_DENIED;
      }
      state.flags.lanternLit = true;
      state.flags.won = true;
      state.winAt = state.elapsed;
      takeItem(ITEMS.fireflies.id);
      giveItem(ITEMS.jar);
      setDialogue('Mira', 'The light is home! The beam is out, and the boats are turning for the harbour.');
      return EVENT_WIN;
    }
    if (state.flags.wickIn) {
      setDialogue('Mira', 'The wick waits. It needs a light — the fireflies in my jar would do.');
      return EVENT_USE;
    }
    setDialogue('Mira', 'The lamp is dark and cold. It needs a wick, and then a light.');
    return EVENT_USE;
  }

  function openDoor() {
    if (state.flags.lanternLit) {
      setDialogue('Mira', 'Home can wait a little longer. Tonight the whole island is awake.');
      return EVENT_USE;
    }
    setDialogue('Mira', 'Home can wait. The boats cannot.');
    return EVENT_USE;
  }

  function watchBoats() {
    if (state.flags.lanternLit) {
      setDialogue('Mira', 'There — the first boat rounds the point, following our beam home.');
      return EVENT_USE;
    }
    setDialogue('Mira', 'The boats ride at anchor beyond the reef, waiting for a light that is not there.');
    return EVENT_USE;
  }

  /** Use a hotspot at once (Mira is already standing there). */
  function useHotspotNow(id) {
    switch (id) {
      case 'cat':
        return talkToCat();
      case 'chest':
        return openChest();
      case 'lantern':
        return useLantern();
      case 'telescope':
        return lookThroughScope();
      case 'door':
        return openDoor();
      case 'boats':
        return watchBoats();
      default:
        return 0;
    }
  }

  /**
   * The pointer (or keyboard) asks to use a hotspot. Mira walks there first;
   * the action runs when she arrives. If she is already there, it runs now.
   */
  function useHotspot(id) {
    const spot = HOTSPOTS.find((s) => s.id === id);
    if (!spot) return 0;
    const distance = Math.abs(state.mira.x - spot.stand.x);
    if (distance < 6) return useHotspotNow(id);
    walkTo(spot.stand.x);
    state.pending = spot;
    return 0;
  }

  /** The pointer asks Mira to walk to a bare patch of ground. */
  function walkToGround(x) {
    state.pending = null;
    walkTo(x);
  }

  /** Pick an inventory item up, or put it back down. */
  function selectItem(id) {
    if (id === null) {
      state.selected = null;
      return;
    }
    if (!hasItem(id)) return;
    state.selected = state.selected === id ? null : id;
  }

  /** One fixed step: walk Mira, sweep the beam, drift the fireflies. */
  function step(dt) {
    let events = 0;
    state.elapsed += dt;
    state.smoke += dt;

    const mira = state.mira;
    if (mira.targetX !== null) {
      const distance = mira.targetX - mira.x;
      const stride = WALK.speed * dt;
      if (Math.abs(distance) <= stride) {
        mira.x = mira.targetX;
        mira.targetX = null;
        mira.walking = false;
        if (state.pending) {
          const spot = state.pending;
          state.pending = null;
          events |= arrive(spot);
        }
      } else {
        mira.x += Math.sign(distance) * stride;
        mira.facing = distance > 0 ? 1 : -1;
        mira.walking = true;
        mira.bobPhase += dt / WALK.stride;
      }
    } else {
      mira.walking = false;
    }

    if (state.flags.lanternLit) {
      state.beamAngle += BEAM.sweep * dt;
      if (state.beamAngle > 0.9) state.beamAngle = -0.9;
    }
    return events;
  }

  reset();
  return {
    state,
    reset,
    step,
    hotspotAt,
    useHotspot,
    useHotspotNow,
    walkToGround,
    selectItem,
    hasItem,
    setDialogue,
  };
}
