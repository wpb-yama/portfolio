// All world art, drawn in code as pixel art. Each function returns an offscreen
// canvas at native resolution; the engine scales it up with smoothing off.

import { disc, fromGrid, makeCanvas, rect, rng, shade } from "./pixels";

/* ───────────────────────── Player: pixel Will ───────────────────────── */
// Cap, dark hair, dark hoodie with white drawstrings (after /sticker-will.png).

const PAL: Record<string, string> = {
  K: "#1d1b26", // outline
  C: "#e4e4e8", // cap
  c: "#a9a9b2", // cap seam / shade
  b: "#8a8a95", // brim
  H: "#2b211c", // hair
  S: "#f1c7a0", // skin
  s: "#d69e7b", // skin shade
  E: "#1d1b26", // eyes
  M: "#b04a4a", // mouth
  D: "#2c2e38", // hoodie
  d: "#4a4d5b", // hoodie highlight
  W: "#ececec", // drawstrings
  P: "#3b4a6b", // jeans
  F: "#f2f2f2", // trainers
};

const FRONT = [
  ".....KKKKKK.....",
  "....KCCCCCCK....",
  "...KCCCcCCCCK...",
  "..KCCCCcCCCCCK..",
  "..KCCCCcCCCCCK..",
  "..KbbbbbbbbbbK..",
  "..KHHHHHHHHHHK..",
  "..KHSHHSSHHSHK..",
  "..KSSSSSSSSSSK..",
  "..KSEESSSSEESK..",
  "..KSSSSSSSSSSK..",
  "..KsSSSMMSSSsK..",
  "...KKSSSSSSKK...",
  "..KDDDKKKKDDDK..",
  ".KDDDDdWdWDDDDK.",
  ".KDdDDDWDWDDdDK.",
  ".KSKDDDDDDDDKSK.",
  "..KKDDDDDDDDKK..",
];
const BACK = [
  ".....KKKKKK.....",
  "....KCCCCCCK....",
  "...KCCCcCCCCK...",
  "..KCCCCcCCCCCK..",
  "..KCCCCcCCCCCK..",
  "..KCCCKKKKCCCK..",
  "..KHHHKccKHHHK..",
  "..KHHHHHHHHHHK..",
  "..KHHHHHHHHHHK..",
  "..KHHHHHHHHHHK..",
  "..KsHHHHHHHHsK..",
  "..KsSHHHHHHSsK..",
  "...KKSSSSSSKK...",
  "..KDDDDDDDDDDK..",
  ".KDDDDDDDDDDDDK.",
  ".KDdDDDDDDDDdDK.",
  ".KSKDDDDDDDDKSK.",
  "..KKDDDDDDDDKK..",
];
const LEGS_STAND = ["...KPPPKKPPPK...", "...KPPPKKPPPK...", "...KFFFKKFFFK...", "...KKKK..KKKK..."];
const LEGS_L = ["...KPPPKKPPPK...", "...KFFFKKPPPK...", "...KKKK.KFFFK...", "........KKKK...."];
const LEGS_R = ["...KPPPKKPPPK...", "...KPPPKKFFFK...", "...KFFFK.KKKK...", "...KKKK........."];

const SIDE = [
  ".....KKKKK......",
  "....KCCCCCK.....",
  "...KCCCCCCCK....",
  "...KCCCCCCCCK...",
  "...KCcCCCCCCKK..",
  "...KbbbbbbbbbbbK",
  "...KHHHHHSSSKKK.",
  "...KHHHHSSSSSK..",
  "...KHHHSSSSESK..",
  "...KHHSSSSSSSK..",
  "...KHsSSSSSSSSK.",
  "....KsSSSSSMSK..",
  ".....KKSSSSKK...",
  "....KDDDDDDK....",
  "...KDDDDDDDDK...",
  "...KDDdDDDDDK...",
  "...KDDSKDDDDK...",
  "....KDDDDDDK....",
];
const SIDE_STAND = [".....KPPPPK.....", ".....KPPPPK.....", ".....KFFFFFK....", ".....KKKKKKK...."];
const SIDE_WALK = ["....KPPKPPK.....", "...KPPK.KPPK....", "..KFFFK..KFFFK..", "..KKKKK..KKKKK.."];

export type Dir = "down" | "up" | "left" | "right";
export const PLAYER_W = 16;
export const PLAYER_H = 22;

/** frames[dir][i]: 0 = standing, 1 and 2 = walking steps. */
export function buildPlayer(): Record<Dir, HTMLCanvasElement[]> {
  const g = (top: string[], legs: string[], flip = false) => fromGrid([...top, ...legs], PAL, flip);
  return {
    down: [g(FRONT, LEGS_STAND), g(FRONT, LEGS_L), g(FRONT, LEGS_R)],
    up: [g(BACK, LEGS_STAND), g(BACK, LEGS_R), g(BACK, LEGS_L)],
    right: [g(SIDE, SIDE_STAND), g(SIDE, SIDE_WALK), g(SIDE, SIDE_STAND)],
    left: [g(SIDE, SIDE_STAND, true), g(SIDE, SIDE_WALK, true), g(SIDE, SIDE_STAND, true)],
  };
}

/* ───────────────────────────── Buildings ───────────────────────────── */

const WOOD = "#6b4630";
const WOOD_LT = "#9a6b45";
const WOOD_DK = "#3a261b";
const PLASTER = "#efe6d0";
const TIMBER = "#5b3a26";

/** A tiled roof: trapezoid with vertical tile ridges and a dark eave. */
function roof(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, inset: number, col: string) {
  const ridge = shade(col, 0.7);
  for (let i = 0; i < h; i++) {
    const t = i / Math.max(1, h - 1);
    const ix = Math.round(inset * (1 - t));
    rect(ctx, col, x + ix, y + i, w - ix * 2, 1);
  }
  for (let sx = x + 2; sx < x + w - 1; sx += 4) {
    for (let i = 1; i < h - 1; i++) {
      const ix = Math.round(inset * (1 - i / Math.max(1, h - 1)));
      if (sx >= x + ix && sx < x + w - ix) rect(ctx, ridge, sx, y + i);
    }
  }
  rect(ctx, shade(col, 1.25), x + inset, y, w - inset * 2, 1);
  rect(ctx, shade(col, 0.55), x, y + h, w, 2);
}

function lattice(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  rect(ctx, WOOD_DK, x, y, w, h);
  for (let i = x; i < x + w; i += 2) rect(ctx, WOOD_LT, i, y, 1, h);
  rect(ctx, WOOD, x, y, w, 1);
  rect(ctx, WOOD, x, y + h - 1, w, 1);
}

function chochin(ctx: CanvasRenderingContext2D, x: number, y: number, col = "#d64933") {
  rect(ctx, "#1d1b26", x + 1, y, 4, 1);
  rect(ctx, col, x, y + 1, 6, 6);
  rect(ctx, shade(col, 1.25), x + 1, y + 2, 2, 4);
  rect(ctx, shade(col, 0.7), x, y + 3, 6, 1);
  rect(ctx, "#1d1b26", x + 1, y + 7, 4, 1);
}

/** Machiya shopfront: one per project on the main street. */
export function machiya(accent: string, seed: number) {
  const W = 64, H = 72;
  const { c, ctx } = makeCanvas(W, H);
  const r = rng(seed);
  const roofCol = ["#4a5468", "#55505e", "#3f5160"][Math.floor(r() * 3)];
  roof(ctx, 0, 6, W, 16, 8, roofCol);
  rect(ctx, shade(roofCol, 0.6), 10, 3, W - 20, 3); // ridge
  // upper floor
  rect(ctx, PLASTER, 4, 24, W - 8, 13);
  rect(ctx, TIMBER, 4, 24, W - 8, 2);
  rect(ctx, TIMBER, 4, 35, W - 8, 2);
  rect(ctx, TIMBER, 4, 24, 3, 13);
  rect(ctx, TIMBER, W - 7, 24, 3, 13);
  lattice(ctx, 24, 27, 16, 7);
  // small hisashi roof over the shop
  roof(ctx, 0, 37, W, 5, 0, roofCol);
  // ground floor
  rect(ctx, WOOD, 4, 44, W - 8, 27);
  lattice(ctx, 7, 47, 15, 22);
  lattice(ctx, W - 22, 47, 15, 22);
  rect(ctx, "#2a1c14", 25, 46, 14, 25); // doorway
  // noren curtain in the project's colour
  rect(ctx, accent, 24, 44, 16, 13);
  rect(ctx, shade(accent, 0.7), 29, 48, 1, 9);
  rect(ctx, shade(accent, 0.7), 34, 48, 1, 9);
  rect(ctx, shade(accent, 1.3), 24, 44, 16, 1);
  disc(ctx, "#f6efe0", 32, 51, 2);
  // step and hanging lantern
  rect(ctx, "#8f8a80", 22, 70, 20, 2);
  chochin(ctx, 46, 41);
  return c;
}

/** Library (Writing): wide two-storey building with a book sign. */
export function library() {
  const W = 112, H = 88;
  const { c, ctx } = makeCanvas(W, H);
  const roofCol = "#6d4c3d";
  roof(ctx, 0, 8, W, 20, 12, roofCol);
  rect(ctx, shade(roofCol, 0.6), 14, 4, W - 28, 4);
  rect(ctx, PLASTER, 6, 30, W - 12, 22);
  for (const x of [6, 36, 72, W - 9]) rect(ctx, TIMBER, x, 30, 3, 22);
  rect(ctx, TIMBER, 6, 30, W - 12, 2);
  rect(ctx, TIMBER, 6, 50, W - 12, 2);
  lattice(ctx, 14, 35, 18, 11);
  lattice(ctx, W - 32, 35, 18, 11);
  // sign: a row of book spines
  rect(ctx, "#2a1c14", 42, 34, 28, 14);
  const spines = ["#c8312e", "#e0b04a", "#3b6ea5", "#5a8a5e", "#efe6d0", "#9b4f8f", "#c8312e", "#e0b04a"];
  spines.forEach((col, i) => rect(ctx, col, 44 + i * 3, 36 + (i % 3), 2, 10 - (i % 3)));
  roof(ctx, 0, 52, W, 6, 0, roofCol);
  rect(ctx, WOOD, 6, 60, W - 12, 27);
  lattice(ctx, 10, 63, 30, 22);
  lattice(ctx, W - 40, 63, 30, 22);
  rect(ctx, "#2a1c14", 44, 62, 24, 25);
  rect(ctx, "#3b6ea5", 43, 60, 26, 13);
  for (const x of [51, 59]) rect(ctx, shade("#3b6ea5", 0.7), x, 64, 1, 9);
  rect(ctx, "#8f8a80", 40, 86, 32, 2);
  chochin(ctx, 34, 56, "#e0b04a");
  chochin(ctx, 72, 56, "#e0b04a");
  return c;
}

/** Will's house (About): cosy home with a lit window and red postbox. */
export function house() {
  const W = 80, H = 72;
  const { c, ctx } = makeCanvas(W, H);
  const roofCol = "#a2513a";
  roof(ctx, 0, 6, W, 20, 14, roofCol);
  rect(ctx, shade(roofCol, 0.6), 16, 3, W - 32, 3);
  rect(ctx, PLASTER, 6, 28, W - 12, 43);
  rect(ctx, TIMBER, 6, 28, W - 12, 2);
  rect(ctx, TIMBER, 6, 28, 3, 43);
  rect(ctx, TIMBER, W - 9, 28, 3, 43);
  // lit window
  rect(ctx, TIMBER, 14, 36, 20, 16);
  rect(ctx, "#ffd88a", 16, 38, 16, 12);
  rect(ctx, "#ffeec4", 17, 39, 6, 4);
  rect(ctx, TIMBER, 23, 38, 2, 12);
  rect(ctx, TIMBER, 16, 43, 16, 1);
  // door
  rect(ctx, TIMBER, 44, 40, 20, 31);
  rect(ctx, WOOD, 46, 42, 16, 29);
  for (let y = 44; y < 70; y += 4) rect(ctx, WOOD_LT, 46, y, 16, 1);
  rect(ctx, "#e0b04a", 58, 56, 2, 2);
  // plant pot
  rect(ctx, "#8a4e33", 9, 64, 8, 7);
  disc(ctx, "#4f8a4e", 13, 61, 4);
  disc(ctx, "#6fae63", 12, 60, 2);
  rect(ctx, "#8f8a80", 42, 70, 24, 2);
  return c;
}

/** Yatai food stall for a Playground lab, canopy in the lab's colour. */
export function stall(accent: string) {
  const W = 40, H = 44;
  const { c, ctx } = makeCanvas(W, H);
  // posts
  rect(ctx, WOOD_DK, 3, 10, 2, 24);
  rect(ctx, WOOD_DK, W - 5, 10, 2, 24);
  // canopy stripes with scalloped bottom
  for (let x = 0; x < W; x++) {
    const col = Math.floor(x / 5) % 2 ? "#f6efe0" : accent;
    const h = 10 + (x % 5 === 2 ? 1 : 0);
    rect(ctx, col, x, 2, 1, h);
  }
  rect(ctx, shade(accent, 0.6), 0, 1, W, 1);
  // goods on the counter
  const r = rng(accent.length * 97 + accent.charCodeAt(2));
  for (let x = 7; x < W - 8; x += 5) {
    const col = ["#e0b04a", "#c8312e", "#f6efe0", "#5a8a5e", "#3b6ea5"][Math.floor(r() * 5)];
    rect(ctx, col, x, 24, 3, 3);
    rect(ctx, shade(col, 1.3), x, 24, 1, 1);
  }
  // counter
  rect(ctx, WOOD, 1, 27, W - 2, 16);
  rect(ctx, WOOD_LT, 1, 27, W - 2, 2);
  rect(ctx, accent, 5, 31, W - 10, 6);
  rect(ctx, shade(accent, 1.25), 5, 31, W - 10, 1);
  disc(ctx, "#f6efe0", W / 2, 34, 1);
  rect(ctx, WOOD_DK, 1, 42, W - 2, 2);
  return c;
}

/* ───────────────────────────── Scenery ───────────────────────────── */

export function torii() {
  const W = 88, H = 64;
  const { c, ctx } = makeCanvas(W, H);
  const red = "#c8312e", redDk = "#922120", blk = "#2a2224";
  for (const x of [14, 68]) {
    rect(ctx, red, x, 10, 7, 50);
    rect(ctx, redDk, x + 5, 10, 2, 50);
    rect(ctx, blk, x - 2, 57, 11, 7);
  }
  rect(ctx, red, 8, 18, W - 16, 5);
  rect(ctx, redDk, 8, 22, W - 16, 1);
  rect(ctx, red, 4, 8, W - 8, 4);
  rect(ctx, blk, 2, 3, W - 4, 5);
  rect(ctx, blk, 0, 1, 6, 3);
  rect(ctx, blk, W - 6, 1, 6, 3);
  rect(ctx, shade(blk, 1.6), 6, 3, W - 12, 1);
  rect(ctx, blk, 39, 11, 10, 8);
  rect(ctx, "#e0b04a", 41, 13, 6, 4);
  return c;
}

export function sakura(seed: number) {
  const W = 56, H = 64;
  const { c, ctx } = makeCanvas(W, H);
  const r = rng(seed);
  rect(ctx, "#5a3d30", 24, 34, 8, 30);
  rect(ctx, "#6f4c3c", 25, 34, 3, 30);
  rect(ctx, "#5a3d30", 18, 30, 8, 3);
  rect(ctx, "#5a3d30", 31, 28, 9, 3);
  const blobs: [number, number, number][] = [
    [28, 24, 17], [13, 28, 11], [43, 28, 11], [19, 13, 10], [37, 12, 10],
  ];
  blobs.forEach(([x, y, rad]) => disc(ctx, "#e48aa8", x, y + 2, rad));
  blobs.forEach(([x, y, rad]) => disc(ctx, "#f3b3c7", x - 1, y, rad - 2));
  blobs.forEach(([x, y, rad]) => disc(ctx, "#fcd9e4", x - 3, y - 3, Math.max(2, Math.floor(rad / 3))));
  // speckle a few darker petals for texture
  for (let i = 0; i < 70; i++) {
    const [bx, by, br] = blobs[Math.floor(r() * blobs.length)];
    const a = r() * Math.PI * 2, d = r() * (br - 2);
    rect(ctx, r() < 0.5 ? "#d9789a" : "#fde8ef", Math.round(bx + Math.cos(a) * d), Math.round(by + Math.sin(a) * d));
  }
  return c;
}

export function pine(seed: number) {
  const W = 40, H = 56;
  const { c, ctx } = makeCanvas(W, H);
  const r = rng(seed);
  rect(ctx, "#4d3328", 17, 36, 6, 20);
  const layers: [number, number, number][] = [[20, 36, 15], [20, 26, 12], [20, 16, 9], [20, 8, 6]];
  layers.forEach(([x, y, rad]) => disc(ctx, "#2f5539", x, y + 1, rad));
  layers.forEach(([x, y, rad]) => disc(ctx, "#3f6b4a", x - 1, y - 1, rad - 2));
  layers.forEach(([x, y, rad]) => disc(ctx, "#5a8a5e", x - 3, y - 3, Math.max(1, Math.floor(rad / 3))));
  for (let i = 0; i < 40; i++) {
    const [lx, ly, lr] = layers[Math.floor(r() * layers.length)];
    rect(ctx, "#2a4a33", Math.round(lx + (r() - 0.5) * lr * 1.6), Math.round(ly + (r() - 0.5) * lr * 1.2));
  }
  return c;
}

/** Stone tōrō lantern. */
export function toro() {
  const { c, ctx } = makeCanvas(14, 28);
  const g = "#a09d96", gd = "#7c7972";
  rect(ctx, gd, 1, 24, 12, 4);
  rect(ctx, g, 2, 24, 9, 1);
  rect(ctx, g, 5, 14, 4, 10);
  rect(ctx, gd, 8, 14, 1, 10);
  rect(ctx, g, 3, 12, 8, 2);
  rect(ctx, g, 3, 7, 8, 6);
  rect(ctx, "#ffd68a", 5, 8, 4, 4);
  rect(ctx, gd, 0, 5, 14, 2);
  rect(ctx, g, 2, 3, 10, 2);
  rect(ctx, g, 6, 0, 2, 3);
  return c;
}

export function vending() {
  const { c, ctx } = makeCanvas(18, 30);
  rect(ctx, "#9aa6b0", 0, 0, 18, 30);
  rect(ctx, "#e8eef2", 1, 1, 16, 28);
  rect(ctx, "#2f6db5", 1, 1, 16, 4);
  rect(ctx, "#cfe8ff", 2, 6, 14, 10);
  const cans = ["#c8312e", "#e0b04a", "#3b6ea5", "#5a8a5e", "#f3b3c7", "#1d1b26"];
  cans.forEach((col, i) => {
    rect(ctx, col, 3 + (i % 3) * 4, 7 + Math.floor(i / 3) * 5, 3, 4);
  });
  for (let i = 0; i < 6; i++) rect(ctx, i % 2 ? "#5ad16a" : "#ff5a4f", 3 + i * 2, 17, 1, 1);
  rect(ctx, "#1d1b26", 4, 22, 10, 3);
  rect(ctx, "#9aa6b0", 0, 29, 18, 1);
  return c;
}

export function signboard() {
  const { c, ctx } = makeCanvas(22, 24);
  rect(ctx, "#5a3d30", 3, 10, 2, 14);
  rect(ctx, "#5a3d30", 17, 10, 2, 14);
  rect(ctx, "#5a3d30", 0, 1, 22, 13);
  rect(ctx, "#c99a64", 1, 2, 20, 11);
  for (const [y, w] of [[4, 16], [7, 12], [10, 14]] as const) rect(ctx, "#7a5236", 3, y, w, 1);
  return c;
}

export function bench() {
  const { c, ctx } = makeCanvas(28, 14);
  rect(ctx, "#5a3d30", 3, 8, 2, 6);
  rect(ctx, "#5a3d30", 23, 8, 2, 6);
  rect(ctx, "#9a6b45", 0, 6, 28, 3);
  rect(ctx, "#b98552", 0, 6, 28, 1);
  rect(ctx, "#9a6b45", 1, 0, 26, 2);
  rect(ctx, "#5a3d30", 3, 2, 1, 4);
  rect(ctx, "#5a3d30", 24, 2, 1, 4);
  return c;
}

export function rock(seed: number) {
  const { c, ctx } = makeCanvas(14, 10);
  const r = rng(seed);
  disc(ctx, "#7c7972", 7, 6, 4);
  disc(ctx, "#a09d96", 6, 5, 3);
  rect(ctx, "#c4c1ba", 4 + Math.floor(r() * 2), 3, 2, 1);
  return c;
}
