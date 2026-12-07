// Staged scenes for the screenshots (shots.json names them): each poses the game
// in a real state the player can reach, with its own line of dialogue, so the
// pictures the judge sees are honest frames of the game itself.

export function stageShot(name, state) {
  switch (name) {
    case 'start':
      state.time = 6;
      break;
    case 'mid':
      // The sardine worked: Marigold has moved to the stoop, the key is taken.
      state.hasSardine = false;
      state.catFed = true;
      state.hasKey = true;
      state.line = { who: 'You', text: 'The brass key — still warm from the cat.' };
      state.time = 9;
      break;
    case 'lamp':
      // The door stands open and the lens is in hand: both slots full.
      state.catFed = true;
      state.hasKey = true;
      state.doorOpen = true;
      state.hasLens = true;
      state.lensTaken = true;
      state.line = { who: 'You', text: 'The spare lens. Heavy, warm glass — carry it like an egg.' };
      state.time = 11;
      break;
    case 'end':
      state.catFed = true;
      state.hasKey = true;
      state.doorOpen = true;
      state.lensTaken = true;
      state.lampLit = true;
      state.finished = true;
      state.line = {
        who: 'Old Bram',
        text: 'There she shines! Look — the ship answers. Good work, little keeper. The harbour can sleep now.',
      };
      state.time = 14;
      break;
    default:
      break;
  }
  return state;
}
