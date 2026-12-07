// The painter: reads the state and draws one harbour night on a 1280x720 canvas.
// Layered back to front — sky, sea, the far ship, the quay with its cottage and
// lighthouse, the small living things — then the dialogue ribbon and the
// inventory strip. Everything animated is a function of state.time, and the
// star field comes from a seeded random, so a staged screenshot is the same
// picture on every machine.

import { CAT_HOME, INK, SLOTS, VIEW_H, VIEW_W, WORLD_H } from './config.js';
import { createRandom } from './random.js';
import { catPosition, hotspotsOf, inventoryOf, ITEM_NAMES, objectiveOf } from './state.js';

const LAMP = { x: 1080, y: 148 };

const stars = (() => {
  const rnd = createRandom(20261206);
  return Array.from({ length: 130 }, () => ({
    x: rnd() * VIEW_W,
    y: rnd() * 400,
    r: 0.7 + rnd() * 1.5,
    phase: rnd() * Math.PI * 2,
  }));
})();

const stoneFlecks = (() => {
  const rnd = createRandom(41);
  return Array.from({ length: 30 }, () => ({
    x: rnd() * VIEW_W,
    y: 568 + rnd() * 42,
    w: 10 + rnd() * 24,
  }));
})();

const shimmers = (() => {
  const rnd = createRandom(977);
  return Array.from({ length: 70 }, () => ({
    x: rnd() * VIEW_W,
    y: 436 + rnd() * 176,
    len: 8 + rnd() * 30,
    phase: rnd() * Math.PI * 2,
    speed: 0.6 + rnd() * 1.4,
  }));
})();

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, INK.skyTop);
  sky.addColorStop(0.62, INK.skyMid);
  sky.addColorStop(1, INK.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 470);

  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.phase));
    ctx.fillStyle = '#dfe8ff';
    ellipse(ctx, s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;

  // Two slow clouds, darker than the sky, sliding almost imperceptibly.
  ctx.fillStyle = 'rgba(8, 12, 26, 0.55)';
  for (const [baseX, y, w] of [[330, 84, 210], [880, 58, 260]]) {
    const x = baseX + Math.sin(t * 0.05 + baseX) * 14;
    ellipse(ctx, x, y, w / 2, 17);
    ellipse(ctx, x + w * 0.28, y + 5, w / 3, 13);
  }

  // The moon and its halo, top left.
  glow(ctx, 178, 108, 120, 'rgba(246,236,212,0.5)', 0.5);
  ctx.fillStyle = INK.moon;
  ellipse(ctx, 178, 108, 33, 33);
  ctx.fillStyle = 'rgba(190, 175, 140, 0.35)';
  ellipse(ctx, 166, 98, 7, 7);
  ellipse(ctx, 190, 120, 5, 5);
  ellipse(ctx, 172, 124, 4, 4);
}

function drawSea(ctx, t, finished) {
  const sea = ctx.createLinearGradient(0, 430, 0, WORLD_H);
  sea.addColorStop(0, INK.seaTop);
  sea.addColorStop(1, INK.seaLow);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 430, VIEW_W, WORLD_H - 430);

  // Moonlight: a broken silver path on the open water right of the cottage.
  for (let i = 0; i < 10; i++) {
    const y = 442 + i * 7.4;
    const w = 16 + i * 3.4;
    const x = 428 + i * 5 + Math.sin(t * 1.1 + i * 1.7) * 7 - w / 2;
    ctx.globalAlpha = 0.15 + 0.1 * Math.sin(t * 2 + i);
    ctx.fillStyle = '#cfe0f4';
    ctx.fillRect(x, y, w, 2.4);
  }
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(190, 214, 240, 0.35)';
  ctx.lineWidth = 1.4;
  for (const s of shimmers) {
    const a = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + s.len, s.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // The far ship, a silhouette on the open water right of the boat; at the end,
  // it answers. (Left of the lighthouse rock, clear of the quay's actors.)
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(764, 426);
  ctx.lineTo(864, 426);
  ctx.lineTo(850, 436);
  ctx.lineTo(778, 436);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(792, 400, 5, 28);
  ctx.fillRect(818, 408, 4, 20);
  ctx.fillStyle = 'rgba(255, 190, 90, 0.9)';
  ellipse(ctx, 794, 398, 2.4, 2.4);
  if (finished) {
    const on = Math.sin(t * 2.4) > 0.1;
    if (on) {
      glow(ctx, 820, 406, 26, 'rgba(255,179,71,0.8)', 0.8);
      ctx.fillStyle = '#ffd98a';
      ellipse(ctx, 820, 406, 3.4, 3.4);
    }
  }

  // Bram's little boat, bobbing at anchor with its own lantern.
  const bob = Math.sin(t * 0.9) * 3;
  const rock = Math.sin(t * 0.7) * 0.03;
  ctx.save();
  ctx.translate(700, 452 + bob);
  ctx.rotate(rock);
  ctx.fillStyle = '#101c2e';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(42, 16);
  ctx.lineTo(-42, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -34, 3.4, 34);
  ctx.beginPath();
  ctx.moveTo(2, -32);
  ctx.lineTo(30, -2);
  ctx.lineTo(2, -2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(210, 220, 235, 0.5)';
  ctx.fill();
  glow(ctx, -34, -8, 20, 'rgba(255,179,71,0.75)', 0.75);
  ctx.fillStyle = '#ffcf7d';
  ellipse(ctx, -34, -8, 3, 4);
  ctx.restore();
}

function drawQuay(ctx) {
  // The stone quay: a lit top the characters stand on, a dark face, then water.
  ctx.fillStyle = '#2e3a4f';
  ctx.fillRect(0, 516, VIEW_W, 44);
  ctx.fillStyle = '#39496a';
  ctx.fillRect(0, 516, VIEW_W, 5);
  ctx.fillStyle = '#1b2436';
  ctx.fillRect(0, 560, VIEW_W, 60);
  ctx.fillStyle = 'rgba(160, 190, 225, 0.07)';
  for (const f of stoneFlecks) ctx.fillRect(f.x, f.y, f.w, 3);

  // A wooden platform patch where the dock work happens.
  ctx.fillStyle = '#4c3823';
  ctx.fillRect(436, 528, 300, 14);
  ctx.fillStyle = '#5d4630';
  for (let x = 444; x < 730; x += 36) ctx.fillRect(x, 528, 3, 14);
}

function drawCottage(ctx, t) {
  // Walls, a thatch roof, one warm window, a chimney breathing smoke.
  ctx.fillStyle = INK.cottageWall;
  ctx.fillRect(78, 372, 268, 156);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(78, 372, 268, 10);

  ctx.fillStyle = INK.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(58, 378);
  ctx.lineTo(212, 292);
  ctx.lineTo(366, 378);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(96 + i * 8, 366 - i * 14);
    ctx.lineTo(330 - i * 8, 366 - i * 14);
    ctx.stroke();
  }

  // Chimney + smoke puffs.
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(288, 268, 30, 52);
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.11 + i / 5) % 1;
    ctx.globalAlpha = 0.30 * (1 - p);
    ctx.fillStyle = '#aebdd2';
    ellipse(ctx, 303 + p * 34 + Math.sin(t + i) * 3, 258 - p * 64, 7 + p * 15, 6 + p * 11);
  }
  ctx.globalAlpha = 1;

  // The warm window.
  glow(ctx, 152, 436, 62, 'rgba(255,179,71,0.55)', 0.55 + 0.06 * Math.sin(t * 6.3));
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(122, 404, 62, 66);
  ctx.fillStyle = INK.amber;
  ctx.fillRect(128, 410, 50, 54);
  ctx.fillStyle = 'rgba(120, 60, 10, 0.55)';
  ctx.fillRect(128, 434, 50, 4);
  ctx.fillRect(150, 410, 4, 54);
  ctx.fillStyle = '#59391c';
  ctx.beginPath();
  ctx.moveTo(128, 464);
  ctx.lineTo(146, 438);
  ctx.lineTo(160, 464);
  ctx.closePath();
  ctx.fill();

  // Door and stoop.
  ctx.fillStyle = '#33241a';
  ctx.fillRect(238, 420, 56, 108);
  ctx.fillStyle = INK.brass;
  ellipse(ctx, 284, 478, 3.4, 3.4);
  ctx.fillStyle = '#584a3a';
  ctx.fillRect(226, 522, 92, 8);
}

function drawLighthouse(ctx, state, t) {
  // The rock it stands on.
  ctx.fillStyle = INK.rock;
  ctx.beginPath();
  ctx.moveTo(918, 560);
  ctx.lineTo(952, 470);
  ctx.lineTo(1000, 452);
  ctx.lineTo(1170, 452);
  ctx.lineTo(1230, 486);
  ctx.lineTo(1252, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK.rockDark;
  ctx.beginPath();
  ctx.moveTo(918, 560);
  ctx.lineTo(952, 470);
  ctx.lineTo(985, 458);
  ctx.lineTo(972, 560);
  ctx.closePath();
  ctx.fill();

  // The tower: a gentle taper, cream with two red bands.
  const tower = (yTop, yBot, halfTop, halfBot) => {
    ctx.beginPath();
    ctx.moveTo(1080 - halfBot, yBot);
    ctx.lineTo(1080 - halfTop, yTop);
    ctx.lineTo(1080 + halfTop, yTop);
    ctx.lineTo(1080 + halfBot, yBot);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = INK.towerCream;
  tower(196, 462, 47, 66);
  ctx.fillStyle = INK.towerBand;
  tower(268, 330, 55, 60);
  tower(392, 438, 62, 65);

  // The door at its foot — shut, or open on a lamplit store with the lens inside.
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 1050, 380, 60, 82, 26);
  ctx.fill();
  if (state.doorOpen) {
    const flick = 0.85 + 0.15 * Math.sin(t * 5.1);
    ctx.fillStyle = `rgba(255, 179, 71, ${0.85 * flick})`;
    roundRect(ctx, 1056, 386, 48, 76, 22);
    ctx.fill();
    ctx.fillStyle = '#7a4d16';
    ctx.fillRect(1062, 440, 36, 8);
    if (!state.lensTaken) drawLens(ctx, 1080, 424, 15, t);
  } else {
    ctx.fillStyle = '#3d2c1c';
    roundRect(ctx, 1056, 386, 48, 76, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1080, 390);
    ctx.lineTo(1080, 458);
    ctx.stroke();
    ctx.fillStyle = INK.brass;
    ellipse(ctx, 1092, 426, 3.4, 3.4);
  }

  // Gallery, lamp room and dome.
  ctx.fillStyle = '#20242f';
  ctx.fillRect(1014, 182, 132, 14);
  ctx.fillRect(1026, 168, 4, 14);
  ctx.fillRect(1060, 168, 4, 14);
  ctx.fillRect(1096, 168, 4, 14);
  ctx.fillRect(1130, 168, 4, 14);

  if (state.lampLit) drawBeam(ctx, t);
  ctx.fillStyle = '#141a26';
  roundRect(ctx, 1032, 112, 96, 62, 8);
  ctx.fill();
  if (state.lampLit) {
    glow(ctx, LAMP.x, LAMP.y, 120, 'rgba(255,190,90,0.85)', 0.9);
    ctx.fillStyle = '#ffe9b0';
    roundRect(ctx, 1040, 120, 80, 46, 6);
    ctx.fill();
    ctx.fillStyle = '#fff7dd';
    ellipse(ctx, LAMP.x, LAMP.y, 17, 17);
  } else {
    ctx.fillStyle = 'rgba(150, 180, 215, 0.28)';
    roundRect(ctx, 1040, 120, 80, 46, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 235, 250, 0.20)';
    ellipse(ctx, 1064, 134, 10, 6);
  }
  ctx.fillStyle = INK.roofDark;
  ctx.beginPath();
  ctx.moveTo(1024, 114);
  ctx.lineTo(1080, 78);
  ctx.lineTo(1136, 114);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK.brass;
  ellipse(ctx, 1080, 74, 4, 4);
}

function drawBeam(ctx, t) {
  // One slow sweep, centred on the sea to the left where the ship waits: a wide
  // soft cone with a brighter core, in warm lamp colour.
  const ang = Math.PI + Math.sin(t * 0.45) * 0.38;
  const len = 1150;
  for (const dir of [ang, ang + Math.PI]) {
    for (const [spread, alpha] of [[0.17, 0.20], [0.055, 0.30]]) {
      const g = ctx.createLinearGradient(LAMP.x, LAMP.y, LAMP.x + Math.cos(dir) * len, LAMP.y + Math.sin(dir) * len);
      g.addColorStop(0, `rgba(255, 206, 110, ${alpha})`);
      g.addColorStop(1, 'rgba(255, 206, 110, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(LAMP.x, LAMP.y);
      ctx.lineTo(LAMP.x + Math.cos(dir - spread) * len, LAMP.y + Math.sin(dir - spread) * len);
      ctx.lineTo(LAMP.x + Math.cos(dir + spread) * len, LAMP.y + Math.sin(dir + spread) * len);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawLens(ctx, x, y, r, t) {
  glow(ctx, x, y, r * 2.6, 'rgba(170, 220, 255, 0.55)', 0.6 + 0.2 * Math.sin(t * 3));
  ctx.fillStyle = 'rgba(190, 228, 255, 0.9)';
  ellipse(ctx, x, y, r, r * 0.82);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, x - r * 0.3, y - r * 0.3, r * 0.32, r * 0.22);
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawSardine(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#c8d4de';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-4, -7, 8, -4);
  ctx.quadraticCurveTo(14, -1, 8, 3);
  ctx.quadraticCurveTo(-4, 7, -14, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(-20, -6);
  ctx.lineTo(-20, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22303e';
  ellipse(ctx, 7, -1, 1.8, 1.8);
  ctx.restore();
}

function drawKey(ctx, x, y, s, t) {
  glow(ctx, x, y, 20 * s, 'rgba(255, 205, 100, 0.7)', 0.55 + 0.3 * Math.sin(t * 4));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.5);
  ctx.strokeStyle = INK.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-7, 0, 6.5, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 2);
  ctx.lineTo(14, 10);
  ctx.stroke();
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(9, 7);
  ctx.lineTo(11, 13);
  ctx.moveTo(14, 10);
  ctx.lineTo(17, 15);
  ctx.stroke();
  ctx.restore();
}

function drawCrateAndBarrel(ctx, state) {
  // The barrel Marigold starts on.
  ctx.fillStyle = '#5a4028';
  roundRect(ctx, 468, 470, 74, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#6d4e30';
  ellipse(ctx, 505, 472, 37, 8);
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(470, 492);
  ctx.lineTo(540, 492);
  ctx.moveTo(470, 512);
  ctx.lineTo(540, 512);
  ctx.stroke();
  if (state.catFed && !state.hasKey) drawKey(ctx, 505, 464, 1, state.time);

  // The fish crate on the planks.
  ctx.fillStyle = '#6b4c2c';
  roundRect(ctx, 578, 492, 112, 50, 4);
  ctx.fill();
  ctx.strokeStyle = '#42301a';
  ctx.lineWidth = 3;
  for (const y of [506, 520, 534]) {
    ctx.beginPath();
    ctx.moveTo(580, y);
    ctx.lineTo(688, y);
    ctx.stroke();
  }
  if (!state.hasSardine && !state.catFed) {
    drawSardine(ctx, 612, 486, 1);
    drawSardine(ctx, 648, 489, 0.9);
    drawSardine(ctx, 630, 480, 0.8);
  } else {
    ctx.strokeStyle = 'rgba(230,230,220,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(606, 486);
    ctx.lineTo(626, 490);
    ctx.moveTo(640, 488);
    ctx.lineTo(658, 484);
    ctx.stroke();
  }

  // A post lantern at the quay's edge.
  ctx.fillStyle = '#241c14';
  ctx.fillRect(872, 452, 7, 76);
  glow(ctx, 876, 444, 34, 'rgba(255,179,71,0.6)', 0.6 + 0.08 * Math.sin(state.time * 7.7));
  ctx.fillStyle = '#191410';
  roundRect(ctx, 866, 432, 20, 24, 3);
  ctx.fill();
  ctx.fillStyle = '#ffcf7d';
  roundRect(ctx, 870, 437, 12, 14, 2);
  ctx.fill();
}

function drawKeeper(ctx, t) {
  const sway = Math.sin(t * 0.8) * 1.2;
  ctx.save();
  ctx.translate(392 + sway, 0);
  // Legs and boots.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(-13, 476, 10, 46);
  ctx.fillRect(4, 476, 10, 46);
  ctx.fillStyle = '#17130f';
  ctx.fillRect(-16, 518, 15, 8);
  ctx.fillRect(3, 518, 15, 8);
  // Coat.
  ctx.fillStyle = '#5f3128';
  ctx.beginPath();
  ctx.moveTo(-19, 424);
  ctx.lineTo(19, 424);
  ctx.lineTo(23, 484);
  ctx.lineTo(-23, 484);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#33231a';
  ctx.fillRect(-23, 470, 46, 6);
  // Head, beard, cap.
  ctx.fillStyle = '#d9a37e';
  ellipse(ctx, 0, 402, 16, 17);
  ctx.fillStyle = '#cfd4d8';
  ctx.beginPath();
  ctx.moveTo(-13, 408);
  ctx.quadraticCurveTo(0, 436, 13, 408);
  ctx.quadraticCurveTo(0, 418, -13, 408);
  ctx.fill();
  ctx.fillStyle = '#26303c';
  ctx.beginPath();
  ctx.ellipse(0, 388, 18, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-19, 386, 38, 4);
  // Arm and lantern.
  ctx.strokeStyle = '#5f3128';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(16, 436);
  ctx.lineTo(34, 458);
  ctx.stroke();
  glow(ctx, 38, 472, 36, 'rgba(255,179,71,0.65)', 0.6 + 0.1 * Math.sin(t * 6.1));
  ctx.fillStyle = '#191410';
  roundRect(ctx, 30, 458, 16, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#ffcf7d';
  roundRect(ctx, 34, 463, 8, 12, 2);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, state) {
  const pos = catPosition(state);
  const t = state.time;
  const hopping = state.catHop >= 0;
  ctx.save();
  ctx.translate(pos.x, pos.y);
  if (hopping) {
    // Upright and indignant, mid-hop.
    ctx.fillStyle = INK.catGinger;
    ellipse(ctx, 0, 2, 20, 24);
    ellipse(ctx, 0, -26, 15, 13);
    ctx.beginPath();
    ctx.moveTo(-13, -34);
    ctx.lineTo(-9, -46);
    ctx.lineTo(-3, -36);
    ctx.closePath();
    ctx.moveTo(13, -34);
    ctx.lineTo(9, -46);
    ctx.lineTo(3, -36);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK.catGinger;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(18, 16);
    ctx.quadraticCurveTo(34, 8, 30, -12);
    ctx.stroke();
  } else {
    // Curled asleep: a warm comma of cat, tail tip keeping time.
    if (state.catFed) {
      ctx.fillStyle = '#7a3038';
      roundRect(ctx, -42, 12, 84, 14, 7);
      ctx.fill();
    }
    ctx.fillStyle = INK.catGinger;
    ellipse(ctx, 0, 4, 34, 17);
    ellipse(ctx, -22, -2, 15, 12);
    ctx.beginPath();
    ctx.moveTo(-32, -10);
    ctx.lineTo(-29, -21);
    ctx.lineTo(-22, -13);
    ctx.closePath();
    ctx.moveTo(-16, -12);
    ctx.lineTo(-11, -22);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 60, 20, 0.6)';
    ctx.lineWidth = 3;
    for (const dx of [-4, 6, 15]) {
      ctx.beginPath();
      ctx.moveTo(dx, -8);
      ctx.quadraticCurveTo(dx + 3, 2, dx, 12);
      ctx.stroke();
    }
    const flick = Math.sin(t * 1.7) * 4;
    ctx.strokeStyle = INK.catGinger;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(28, 12);
    ctx.quadraticCurveTo(44, 14, 42 + flick, 2);
    ctx.stroke();
    // Closed eye.
    ctx.strokeStyle = '#5a3418';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -2);
    ctx.quadraticCurveTo(-24, 1, -20, -2);
    ctx.stroke();
    // Zzz, drifting up and away.
    ctx.fillStyle = 'rgba(210, 225, 245, 0.8)';
    ctx.font = '700 15px Georgia, serif';
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.35 + i * 0.5) % 1;
      ctx.globalAlpha = 0.75 * (1 - p);
      ctx.fillText('z', -34 + p * 10, -18 - p * 26);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawDialogue(ctx, state) {
  const { who, text } = state.line;
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, text, 760);
  const h = 34 + lines.length * 25;
  const w = 860;
  const x = (VIEW_W - w) / 2;
  ctx.fillStyle = INK.dialogueBg;
  roundRect(ctx, x, 16, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 179, 71, 0.55)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, 16, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = INK.amber;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText(who.toUpperCase(), x + 22, 40);
  ctx.fillStyle = '#f3ead8';
  ctx.font = '19px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, x + 22, 66 + i * 25));
}

function drawItemIcon(ctx, item, cx, cy, t) {
  if (item === 'sardine') drawSardine(ctx, cx, cy, 1.15);
  else if (item === 'key') drawKey(ctx, cx, cy, 1.05, t);
  else if (item === 'lens') drawLens(ctx, cx, cy, 13, t);
}

function drawStrip(ctx, state, hover) {
  ctx.fillStyle = INK.stripBg;
  ctx.fillRect(0, WORLD_H, VIEW_W, VIEW_H - WORLD_H);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(0, WORLD_H, VIEW_W, 3);

  const items = inventoryOf(state);
  SLOTS.forEach((slot, i) => {
    const item = items[i];
    ctx.fillStyle = '#241b2e';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = item ? 'rgba(255, 179, 71, 0.8)' : 'rgba(200, 200, 220, 0.25)';
    ctx.lineWidth = 1.6;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.stroke();
    if (item) drawItemIcon(ctx, item, slot.x + slot.w / 2, slot.y + slot.h / 2, state.time);
    if (hover && hover.slot === i && item) {
      ctx.fillStyle = '#f3ead8';
      ctx.font = '15px Georgia, serif';
      ctx.fillText(ITEM_NAMES[item], slot.x, slot.y - 8);
    }
  });

  ctx.fillStyle = 'rgba(243, 234, 216, 0.85)';
  ctx.font = 'italic 17px Georgia, serif';
  const objective = objectiveOf(state);
  ctx.fillText(objective, VIEW_W - ctx.measureText(objective).width - 24, 700);

  // The game's name, centred in the strip where nothing else competes with it.
  ctx.fillStyle = 'rgba(246, 236, 212, 0.55)';
  ctx.font = 'italic 600 16px Georgia, serif';
  const title = "✦ The Lighthouse Keeper's Cat ✦";
  ctx.fillText(title, (VIEW_W - ctx.measureText(title).width) / 2, 700);
}

/** A small four-point star, the game's "this can be used" sparkle. */
function sparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.fill();
}

function drawHotspotMarks(ctx, state, hover) {
  const t = state.time;
  for (const spot of hotspotsOf(state)) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const isHover = hover && hover.id === spot.id;
    // A gentle breathing sparkle at each usable place's top-right corner.
    const sx = spot.x + spot.w - 13;
    const sy = spot.y + 13;
    const a = 0.4 + 0.3 * Math.sin(t * 2.2 + spot.x * 0.05);
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : a;
    ctx.fillStyle = '#ffd98a';
    sparkle(ctx, sx, sy, isHover ? 10 : 7 + 1.6 * Math.sin(t * 2.2 + spot.x * 0.05));
    ctx.restore();
    if (isHover) {
      ctx.strokeStyle = 'rgba(255, 217, 138, 0.65)';
      ctx.lineWidth = 2;
      roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 10);
      ctx.stroke();
      ctx.font = '600 16px Georgia, serif';
      const label = spot.label;
      const tw = ctx.measureText(label).width + 20;
      const lx = Math.min(Math.max(cx - tw / 2, 8), VIEW_W - tw - 8);
      const ly = Math.max(spot.y - 34, 8);
      ctx.fillStyle = 'rgba(10, 14, 28, 0.9)';
      roundRect(ctx, lx, ly, tw, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.fillText(label, lx + 10, ly + 18);
    }
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, hover) {
      drawSky(ctx, state.time);
      drawSea(ctx, state.time, state.finished);
      drawQuay(ctx);
      drawCottage(ctx, state.time);
      drawLighthouse(ctx, state, state.time);
      drawCrateAndBarrel(ctx, state);
      drawKeeper(ctx, state.time);
      drawCat(ctx, state);
      drawHotspotMarks(ctx, state, hover);
      drawDialogue(ctx, state);
      drawStrip(ctx, state, hover);
    },
  };
}
