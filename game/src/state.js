// The whole game as data: flags, an inventory of at most two things, the line of
// dialogue currently spoken, and what each hotspot does when clicked. The renderer
// only reads this; the input only calls interact(). Nothing here knows about canvas.
//
// The chain: fish crate -> sardine -> feed Marigold the cat -> brass key ->
// lamp-room door -> spare lens -> fit the lens -> the ship answers.

import { CAT_HOME, CAT_STOOP } from './config.js';

export const ITEM_SARDINE = 'sardine';
export const ITEM_KEY = 'key';
export const ITEM_LENS = 'lens';

export const ITEM_NAMES = {
  sardine: 'Sardine',
  key: 'Brass key',
  lens: 'Spare lens',
};

const LINES = {
  opening: {
    who: 'Old Bram',
    text: "Evenin', little keeper. The great lamp's gone dark and a ship is due by midnight — but Marigold is fast asleep on the only key.",
  },
  crateTake: { who: 'You', text: 'A crate of sardines, still fresh from the boats. One ought to do.' },
  crateAgain: { who: 'You', text: 'One sardine is plenty. Marigold has simple tastes.' },
  crateEmpty: { who: 'You', text: 'Only bones and brine left in the crate now.' },
  catHungry: {
    who: 'Old Bram',
    text: "She won't budge for anything less than a sardine. Cats run this harbour, truth be told.",
  },
  catFed: {
    who: 'Old Bram',
    text: 'Ha! Down in one gulp. Mind that key she was warming on the barrel — brass, to the lamp-room door.',
  },
  catAsleep: { who: 'You', text: 'Marigold dreams of sardines, queen of the harbour.' },
  keyTake: { who: 'You', text: 'The brass key — still warm from the cat.' },
  doorLocked: { who: 'You', text: 'Locked tight. Its key must be somewhere warm and smug.' },
  doorOpen: {
    who: 'You',
    text: 'It turns! In the little store among the oil cans — the spare lens, wrapped in cloth.',
  },
  doorAgain: { who: 'You', text: 'Oil, rope, and a kettle. Everything a lighthouse needs.' },
  lensTake: { who: 'You', text: 'The spare lens. Heavy, warm glass — carry it like an egg.' },
  lampDark: { who: 'Old Bram', text: "The lamp's just an empty eye without its lens, little keeper." },
  finale: {
    who: 'Old Bram',
    text: 'There she shines! Look — the ship answers. Good work, little keeper. The harbour can sleep now.',
  },
  boat: { who: 'You', text: "Old Bram's boat, knocking soft against the dock." },
  boatRest: { who: 'You', text: 'The boat rests. So does the whole harbour.' },
  itemSardine: { who: 'You', text: 'A sardine, silver and smug.' },
  itemKey: { who: 'You', text: 'A heavy brass key, cat-warmed.' },
  itemLens: { who: 'You', text: 'The spare lens. It hums faintly with stored light.' },
};

const KEEPER_HINTS = [
  { when: (s) => s.finished, line: { who: 'Old Bram', text: "Tea's on, little keeper. We've earned it." } },
  { when: (s) => s.hasLens, line: { who: 'Old Bram', text: 'Now fit that lens into the great lamp, up top. Gently does it.' } },
  { when: (s) => s.doorOpen, line: { who: 'Old Bram', text: "The lens is in the doorway store, wrapped in cloth. Careful with it." } },
  { when: (s) => s.hasKey, line: { who: 'Old Bram', text: 'Up to the lamp-room door with that key, quick as you like.' } },
  { when: (s) => s.catFed, line: { who: 'Old Bram', text: "The key's on the barrel where she sat. Brass and beautiful." } },
  { when: (s) => s.hasSardine, line: { who: 'Old Bram', text: 'Go on — offer her the sardine. Mind your fingers.' } },
  { when: () => true, line: { who: 'Old Bram', text: 'Try the fish crate on the dock, little keeper. Marigold cannot resist a sardine.' } },
];

export function createState() {
  return {
    time: 0,
    hasSardine: false,
    catFed: false,
    hasKey: false,
    doorOpen: false,
    hasLens: false,
    /** Once the lens leaves the store it never reappears there, even after fitting. */
    lensTaken: false,
    lampLit: false,
    finished: false,
    /** Cat hop animation: seconds since the hop began, or -1 when settled. */
    catHop: -1,
    line: LINES.opening,
  };
}

/** The inventory strip's contents, in the order things were picked up (max 2). */
export function inventoryOf(state) {
  const items = [];
  if (state.hasSardine) items.push(ITEM_SARDINE);
  if (state.hasKey) items.push(ITEM_KEY);
  if (state.hasLens) items.push(ITEM_LENS);
  return items;
}

/** The one-line errand shown at the right of the inventory strip. */
export function objectiveOf(state) {
  if (state.finished) return 'The harbour sleeps safely. ✦ Complete ✦';
  if (state.hasLens) return 'Fit the lens into the great lamp.';
  if (state.doorOpen) return 'Take the spare lens from the store.';
  if (state.hasKey) return 'Unlock the lamp-room door.';
  if (state.catFed) return 'Take the brass key from the barrel.';
  if (state.hasSardine) return 'Offer the sardine to Marigold.';
  return 'Relight the great lamp before the ship passes.';
}

/** Where the cat's body centre is right now (it hops once, when fed). */
export function catPosition(state) {
  if (!state.catFed) return CAT_HOME;
  if (state.catHop >= 0 && state.catHop < 0.7) {
    const p = state.catHop / 0.7;
    return {
      x: CAT_HOME.x + (CAT_STOOP.x - CAT_HOME.x) * p,
      y: CAT_HOME.y + (CAT_STOOP.y - CAT_HOME.y) * p - Math.sin(p * Math.PI) * 46,
    };
  }
  return CAT_STOOP;
}

/**
 * The clickable places, in the order they are offered to the pointer. Each carries
 * the label the hover ribbon shows; inactive ones (a key not yet revealed) are
 * simply absent.
 */
export function hotspotsOf(state) {
  const cat = catPosition(state);
  const spots = [
    { id: 'crate', label: 'Fish crate', x: 572, y: 498, w: 118, h: 84 },
    { id: 'cat', label: 'Marigold the cat', x: cat.x - 46, y: cat.y - 44, w: 92, h: 62 },
    { id: 'keeper', label: 'Old Bram, the keeper', x: 356, y: 396, w: 76, h: 128 },
    { id: 'boat', label: "Bram's boat", x: 636, y: 452, w: 138, h: 76 },
    { id: 'door', label: 'Lamp-room door', x: 1048, y: 376, w: 62, h: 86 },
    { id: 'lamp', label: 'The great lamp', x: 1018, y: 100, w: 124, h: 104 },
  ];
  if (state.catFed && !state.hasKey) {
    spots.push({ id: 'key', label: 'Brass key', x: CAT_HOME.x - 22, y: CAT_HOME.y + 2, w: 44, h: 30 });
  }
  if (state.doorOpen && !state.hasLens) {
    spots.push({ id: 'lens', label: 'Spare lens', x: 1056, y: 396, w: 48, h: 48 });
  }
  return spots;
}

function say(state, line) {
  state.line = line;
}

/** Advance the few timed things (the cat's hop). Everything else is time-of-day art. */
export function stepState(state, dt) {
  state.time += dt;
  if (state.catHop >= 0) {
    state.catHop += dt;
    if (state.catHop >= 0.7) state.catHop = -1;
  }
}

/** One click on a hotspot (or an inventory slot, id `item:<name>`). Mutates state. */
export function interact(state, id) {
  switch (id) {
    case 'crate':
      if (state.catFed) say(state, LINES.crateEmpty);
      else if (state.hasSardine) say(state, LINES.crateAgain);
      else {
        state.hasSardine = true;
        say(state, LINES.crateTake);
      }
      break;
    case 'cat':
      if (state.catFed) say(state, LINES.catAsleep);
      else if (state.hasSardine) {
        state.hasSardine = false;
        state.catFed = true;
        state.catHop = 0;
        say(state, LINES.catFed);
      } else say(state, LINES.catHungry);
      break;
    case 'key':
      state.hasKey = true;
      say(state, LINES.keyTake);
      break;
    case 'door':
      if (state.doorOpen) say(state, LINES.doorAgain);
      else if (state.hasKey) {
        state.doorOpen = true;
        say(state, LINES.doorOpen);
      } else say(state, LINES.doorLocked);
      break;
    case 'lens':
      state.hasLens = true;
      state.lensTaken = true;
      say(state, LINES.lensTake);
      break;
    case 'lamp':
      if (state.finished) say(state, LINES.finale);
      else if (state.hasLens) {
        state.hasLens = false;
        state.lampLit = true;
        state.finished = true;
        say(state, LINES.finale);
      } else say(state, LINES.lampDark);
      break;
    case 'keeper': {
      const hint = KEEPER_HINTS.find((h) => h.when(state));
      say(state, hint.line);
      break;
    }
    case 'boat':
      say(state, state.finished ? LINES.boatRest : LINES.boat);
      break;
    case 'item:sardine':
      say(state, LINES.itemSardine);
      break;
    case 'item:key':
      say(state, LINES.itemKey);
      break;
    case 'item:lens':
      say(state, LINES.itemLens);
      break;
    default:
      break;
  }
}
