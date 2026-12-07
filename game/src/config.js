// The stage: one fixed 1280x720 canvas, a harbour at night. Every position the game
// paints or clicks lives here, so the renderer, the input and the screenshots all
// agree on the same geography.

export const VIEW_W = 1280;
export const VIEW_H = 720;
/** The world (sea, shore, tower) ends here; the inventory strip fills the rest. */
export const WORLD_H = 664;
export const STEP = 1 / 60;

/** The palette: deep harbour blues against lamp amber. */
export const INK = {
  skyTop: '#0a1029',
  skyMid: '#16264d',
  skyLow: '#2c4468',
  seaTop: '#17334f',
  seaLow: '#0b1c30',
  moon: '#f6ecd4',
  rock: '#232c3d',
  rockDark: '#171e2c',
  towerCream: '#e9dfc8',
  towerBand: '#b8452f',
  roofDark: '#2a2438',
  cottageWall: '#4a3a33',
  cottageRoof: '#6e5136',
  wood: '#5d4630',
  woodDark: '#3e2d1f',
  amber: '#ffb347',
  amberHot: '#ffd98a',
  brass: '#d9a441',
  catGinger: '#d98a4a',
  dialogueBg: 'rgba(10, 14, 28, 0.88)',
  stripBg: '#1a141f',
};

/** Where Marigold the cat sits, before and after her sardine. */
export const CAT_HOME = { x: 505, y: 446 };
export const CAT_STOOP = { x: 330, y: 496 };

/** The two inventory slots of the bottom strip. */
export const SLOTS = [
  { x: 22, y: 672, w: 40, h: 40 },
  { x: 74, y: 672, w: 40, h: 40 },
];
