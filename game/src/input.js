// Pointer and keyboard input. The canvas fills the window while the stage is
// a fixed 1280x720, so every pointer position is mapped back into stage
// coordinates before it is tested against a hotspot or an inventory slot.
// A click on a hotspot sends Mira walking there; a click on bare ground sends
// her there too. The keyboard can do everything the mouse can: Tab walks the
// focus between hotspots, Enter uses the focused one, 1-3 pick an inventory
// item, M mutes, P pauses, R restarts, Esc puts the item back.

import { BAR, FIELD, HOTSPOTS, SLOT } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_RESTART = 4;
export const ACTION_MUTE = 8;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const RESTART = new Set(['KeyR']);
const MUTE = new Set(['KeyM']);

/** The inventory slot rectangles for the world's current inventory. */
export function slotRects(inventory) {
  const rects = [];
  const stripX = FIELD.width - 24 - inventory.length * (SLOT + 10);
  for (let i = 0; i < inventory.length; i += 1) {
    rects.push({
      id: inventory[i].id,
      x: stripX + i * (SLOT + 10),
      y: BAR.y + 11,
      w: SLOT,
      h: SLOT,
    });
  }
  return rects;
}

export function createInput(canvas, world) {
  let actions = 0;
  let pointer = { x: 0, y: 0 };
  let clicked = null;

  /** Map a client position on the fullscreen canvas back to stage coordinates. */
  function toStage(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }

  function updateHover(stage) {
    pointer = stage;
    const state = world.state;
    state.cursorPos = stage;
    const spot = world.hotspotAt(stage.x, stage.y);
    state.hovered = spot ? spot.id : null;
    const slot = slotRects(state.inventory).find(
      (r) => stage.x >= r.x && stage.x <= r.x + r.w && stage.y >= r.y && stage.y <= r.y + r.h,
    );
    if (spot) {
      state.cursorLabel = spot.label;
      canvas.style.cursor = 'pointer';
    } else if (slot) {
      const item = state.inventory.find((entry) => entry.id === slot.id);
      state.cursorLabel = item ? item.name : '';
      canvas.style.cursor = 'pointer';
    } else {
      state.cursorLabel = '';
      canvas.style.cursor = 'default';
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(toStage(event.clientX, event.clientY));
  });
  canvas.addEventListener('pointerdown', (event) => {
    const stage = toStage(event.clientX, event.clientY);
    updateHover(stage);
    clicked = stage;
    actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (event.code === 'Tab') {
      // Walk the focus between the hotspots, in scene order.
      const state = world.state;
      const ids = HOTSPOTS.map((spot) => spot.id);
      const current = ids.indexOf(state.focused ?? '');
      const next = ids[(current + 1) % ids.length];
      state.focused = next;
      const spot = HOTSPOTS.find((entry) => entry.id === next);
      state.cursorLabel = spot ? spot.label : '';
      event.preventDefault();
    } else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      const index = Number(event.code.slice(-1)) - 1;
      const item = world.state.inventory[index];
      if (item) world.selectItem(item.id);
    } else {
      return;
    }
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last pointer-down, in stage coordinates, or null. */
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
    /** The pointer's current stage position. */
    pointer() {
      return pointer;
    },
  };
}
