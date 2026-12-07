// Boot and the one loop. The world advances in fixed 1/60 s steps from the state
// module; the renderer only paints. Two ways in:
//
//   (no query)        the game itself, played with the mouse.
//   ?shot=start|mid|lamp|end&seed=N
//                     stages that scene, paints it twice and sets
//                     window.__shotReady — how the screenshots are taken.
//
// Test hooks (the develop-web-game loop): window.advanceTime(ms) steps the world
// deterministically without the animation frame clock, and
// window.render_game_to_text() returns the state as JSON.

import { STEP } from './config.js';
import { createState, hotspotsOf, interact, inventoryOf, objectiveOf, stepState } from './state.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);

let lastLine = '';
function announce() {
  const line = `${state.line.who}: ${state.line.text}`;
  if (line !== lastLine) {
    lastLine = line;
    status.textContent = line;
  }
}

function renderGameToText() {
  const payload = {
    game: "The Lighthouse Keeper's Cat",
    coordinates: 'stage pixels, origin top-left, x right, y down, 1280x720',
    time: Number(state.time.toFixed(2)),
    flags: {
      hasSardine: state.hasSardine,
      catFed: state.catFed,
      hasKey: state.hasKey,
      doorOpen: state.doorOpen,
      hasLens: state.hasLens,
      lampLit: state.lampLit,
      finished: state.finished,
    },
    inventory: inventoryOf(state),
    objective: objectiveOf(state),
    dialogue: { who: state.line.who, text: state.line.text },
    hotspots: hotspotsOf(state).map((s) => ({
      id: s.id,
      label: s.label,
      cx: Math.round(s.x + s.w / 2),
      cy: Math.round(s.y + s.h / 2),
    })),
  };
  return JSON.stringify(payload);
}
window.render_game_to_text = renderGameToText;

if (shot) {
  stageShot(shot, state);
  window.advanceTime = (ms) => {
    let remaining = ms;
    while (remaining > 0) {
      const dt = Math.min(STEP, remaining / 1000);
      stepState(state, dt);
      remaining -= dt * 1000;
    }
    renderer.draw(state, null);
  };
  let painted = 0;
  const paint = () => {
    renderer.draw(state, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  announce();
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas, (id) => {
    interact(state, id);
    announce();
    renderer.draw(state, input.hover);
  });
  input.attach(state);
  window.__pickAt = (x, y) => input.pickAt(state, x, y);
  window.advanceTime = (ms) => {
    let remaining = ms;
    while (remaining > 0) {
      const dt = Math.min(STEP, remaining / 1000);
      stepState(state, dt);
      remaining -= dt * 1000;
    }
    renderer.draw(state, input.hover);
  };

  let accumulator = 0;
  let last = performance.now();
  const MAX_FRAME = 0.25;
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepState(state, STEP);
      accumulator -= STEP;
    }
    renderer.draw(state, input.hover);
  }
  announce();
  requestAnimationFrame(frame);
}
