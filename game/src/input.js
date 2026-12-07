// Pointer in, actions out: the canvas reports a hover (a hotspot id, or a slot
// index) and clicks, translated from page pixels to the game's 1280x720 stage.

import { SLOTS, VIEW_H, VIEW_W } from './config.js';
import { hotspotsOf, inventoryOf } from './state.js';

export function createInput(canvas, onClick) {
  let hover = null;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function pick(state, point) {
    const items = inventoryOf(state);
    for (let i = 0; i < SLOTS.length; i++) {
      const s = SLOTS[i];
      if (items[i] && point.x >= s.x && point.x <= s.x + s.w && point.y >= s.y && point.y <= s.y + s.h) {
        return { id: `item:${items[i]}`, slot: i };
      }
    }
    const spots = hotspotsOf(state);
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      if (point.x >= s.x && point.x <= s.x + s.w && point.y >= s.y && point.y <= s.y + s.h) {
        return { id: s.id, label: s.label };
      }
    }
    return null;
  }

  return {
    attach(state) {
      canvas.addEventListener('pointermove', (event) => {
        hover = pick(state, toStage(event));
        canvas.style.cursor = hover ? 'pointer' : 'default';
      });
      canvas.addEventListener('pointerdown', (event) => {
        const hit = pick(state, toStage(event));
        if (hit) onClick(hit.id);
      });
      canvas.addEventListener('pointerleave', () => {
        hover = null;
      });
    },
    get hover() {
      return hover;
    },
    /** Test hook: the same picking the pointer uses, by stage coordinates. */
    pickAt(state, x, y) {
      return pick(state, { x, y });
    },
  };
}
