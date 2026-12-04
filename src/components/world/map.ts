// The layout of Booth-chō: ground tiles plus every object in the world.
// Buildings and stalls are generated from the site's own data, so a new
// project or Playground lab automatically gets a place in town.

import projects from "@/data/projects";
import { listedLabs as labItems } from "@/data/labs";
import { makeCanvas, rect, rng, shade } from "./pixels";
import * as S from "./sprites";

export const TILE = 16;
export const COLS = 72;
export const ROWS = 46;
export const MAP_W = COLS * TILE;
export const MAP_H = ROWS * TILE;

export type Rect = { x: number; y: number; w: number; h: number };

export type Action =
  | {
      kind: "link";
      title: string;
      kicker?: string;
      body: string;
      href: string;
      cta: string;
      image?: string;
      accent?: string;
    }
  | { kind: "dialog"; title: string; body: string | (() => string) };

export type WorldObject = {
  id: string;
  sprite: HTMLCanvasElement;
  x: number; // top-left of sprite
  y: number;
  base: number; // y used for depth sorting (where it meets the ground)
  solid?: Rect;
  interact?: Rect;
  label?: string;
  action?: Action;
};

export type World = {
  ground: HTMLCanvasElement;
  water: Uint8Array; // 1 = water tile (not walkable)
  objects: WorldObject[];
  spawn: { x: number; y: number };
};

type Project = { slug: string; title: string; description: string; season?: string; accent?: string; cardImage?: string };
type Lab = { slug: string; title: string; description: string; tag?: string; accent?: string; image?: string };

const GRASS = 0, STONE = 1, DIRT = 2, WATER = 3;

/* Pond geometry, shared by tiles and tree placement. */
const POND = { cx: 880, cy: 520, rx: 112, ry: 70 };
const inPond = (x: number, y: number) => ((x - POND.cx) / POND.rx) ** 2 + ((y - POND.cy) / POND.ry) ** 2 <= 1;

export function buildWorld(): World {
  /* ── Tiles ── */
  const tiles = new Uint8Array(COLS * ROWS);
  const fill = (tx: number, ty: number, tw: number, th: number, t: number) => {
    for (let y = ty; y < ty + th; y++) for (let x = tx; x < tx + tw; x++) tiles[y * COLS + x] = t;
  };
  fill(3, 21, 21, 20, DIRT); // festival ground (Playground)
  fill(2, 15, 68, 3, STONE); // main street
  fill(35, 18, 2, 8, STONE); // path south to the plaza
  fill(30, 25, 12, 8, STONE); // plaza
  fill(24, 28, 6, 2, STONE); // path west to the festival
  fill(42, 28, 7, 2, STONE); // path east to the pond
  for (let ty = 0; ty < ROWS; ty++)
    for (let tx = 0; tx < COLS; tx++) if (inPond(tx * TILE + 8, ty * TILE + 8)) tiles[ty * COLS + tx] = WATER;

  const water = new Uint8Array(COLS * ROWS);
  tiles.forEach((t, i) => (water[i] = t === WATER ? 1 : 0));

  const ground = paintGround(tiles);

  /* ── Objects ── */
  const objects: WorldObject[] = [];
  const add = (o: Omit<WorldObject, "base"> & { base?: number }) => {
    const obj = { ...o, base: o.base ?? o.y + o.sprite.height } as WorldObject;
    objects.push(obj);
    return obj;
  };
  /** Place a sprite by its bottom-centre point. */
  const place = (id: string, sprite: HTMLCanvasElement, cx: number, base: number, extra: Partial<WorldObject> = {}) =>
    add({ id, sprite, x: Math.round(cx - sprite.width / 2), y: base - sprite.height, base, ...extra });
  const footprint = (cx: number, base: number, w: number, h: number): Rect => ({ x: cx - w / 2, y: base - h, w, h });
  const door = (cx: number, base: number, w = 32): Rect => ({ x: cx - w / 2, y: base - 2, w, h: 24 });

  const STREET = 15 * TILE; // north edge of the main street

  // Main street: one machiya per project
  (projects as unknown as Project[]).forEach((p, i) => {
    const cx = 96 + i * 84;
    place(`project-${p.slug}`, S.machiya(p.accent ?? "#c8312e", i * 31 + 7), cx, STREET, {
      solid: footprint(cx, STREET, 60, 30),
      interact: door(cx, STREET),
      label: p.title,
      action: {
        kind: "link",
        title: p.title,
        kicker: ["Case study", p.season].filter(Boolean).join(" · "),
        body: p.description,
        href: `/projects/${p.slug}`,
        cta: "Open case study",
        image: p.cardImage,
        accent: p.accent,
      },
    });
    // stone lantern in the gap after each shop
    place(`toro-${i}`, S.toro(), cx + 42, STREET + 4, { solid: footprint(cx + 42, STREET + 4, 10, 4) });
  });

  const libX = 96 + (projects as unknown as Project[]).length * 84 + 34;
  place("library", S.library(), libX, STREET, {
    solid: footprint(libX, STREET, 108, 34),
    interact: door(libX, STREET, 40),
    label: "Writing",
    action: {
      kind: "link",
      title: "The library",
      kicker: "Writing",
      body: "Everything I've written about product, AI and building things lives on these shelves.",
      href: "/writing",
      cta: "Browse the writing",
      accent: "#3b6ea5",
    },
  });

  const houseX = libX + 112;
  place("house", S.house(), houseX, STREET, {
    solid: footprint(houseX, STREET, 76, 30),
    interact: door(houseX + 14, STREET, 26),
    label: "Will's house",
    action: {
      kind: "link",
      title: "Will's house",
      kicker: "About",
      body: "This is where I live. Come in to read about me: where I've worked, how I work and what I'm into outside of it.",
      href: "/about",
      cta: "Come in",
      accent: "#a2513a",
    },
  });

  // Torii gate between the street and the plaza
  const gateBase = 22 * TILE;
  place("torii", S.torii(), 576, gateBase, { base: gateBase });
  objects.push(
    { id: "torii-l", sprite: blank(), x: 0, y: 0, base: 0, solid: { x: 544, y: gateBase - 6, w: 11, h: 6 } },
    { id: "torii-r", sprite: blank(), x: 0, y: 0, base: 0, solid: { x: 598, y: gateBase - 6, w: 11, h: 6 } },
  );

  // Plaza: welcome sign and a vending machine
  place("sign", S.signboard(), 528, 432, {
    solid: footprint(528, 432, 20, 4),
    interact: { x: 510, y: 428, w: 36, h: 22 },
    label: "Welcome",
    action: {
      kind: "dialog",
      title: "Welcome to Booth-cho",
      body:
        "The shops on the main street up north are my projects. Walk up to a door and press Enter to look inside. The festival stalls to the west are Playground experiments. My house and the library are at the east end of the street.",
    },
  });
  const drinks = ["hot canned coffee", "a melon soda", "a bottle of green tea", "a can of corn soup (bold choice)", "a Calpis"];
  let drink = 0;
  place("vending", S.vending(), 654, 440, {
    solid: footprint(654, 440, 18, 6),
    interact: { x: 640, y: 436, w: 28, h: 20 },
    label: "Vending machine",
    action: {
      kind: "dialog",
      title: "Vending machine",
      body: () => `*clunk* You buy ${drinks[drink++ % drinks.length]}. ¥130 well spent.`,
    },
  });
  place("sakura-plaza-l", S.sakura(11), 456, 404, { solid: footprint(456, 404, 8, 5) });
  place("sakura-plaza-r", S.sakura(12), 700, 404, { solid: footprint(700, 404, 8, 5) });

  // Festival ground: one stall per Playground lab
  (labItems as unknown as Lab[]).forEach((lab, i) => {
    const row = i < 6 ? 0 : 1;
    const col = row ? i - 6 : i;
    const cx = 84 + col * 52 + (row ? 26 : 0);
    const base = row ? 576 : 432;
    place(`lab-${lab.slug}`, S.stall(lab.accent ?? "#c8312e"), cx, base, {
      solid: footprint(cx, base, 38, 16),
      interact: door(cx, base, 30),
      label: lab.title,
      action: {
        kind: "link",
        title: lab.title,
        kicker: ["Playground", lab.tag].filter(Boolean).join(" · "),
        body: lab.description,
        href: `/playground/${lab.slug}`,
        cta: "Try it",
        image: lab.image,
        accent: lab.accent,
      },
    });
  });

  // Pond surroundings
  ([[752, 452], [1010, 458], [770, 640], [992, 650], [1064, 548]] as const).forEach(([x, b], i) =>
    place(`sakura-pond-${i}`, S.sakura(40 + i), x, b, { solid: footprint(x, b, 8, 5) }),
  );
  place("bench", S.bench(), 880, 624, { solid: footprint(880, 624, 28, 5) });
  ([[812, 456], [952, 588], [800, 576]] as const).forEach(([x, b], i) => place(`rock-${i}`, S.rock(i + 3), x, b));

  // Pines fill the edges and the space behind the street
  const r = rng(2024);
  const clear: Rect[] = [
    { x: 0, y: 150, w: MAP_W, h: 160 }, // street and buildings
    { x: 32, y: 320, w: 384, h: 352 }, // festival
    { x: 470, y: 300, w: 230, h: 250 }, // gate and plaza
    { x: 380, y: 440, w: 420, h: 50 }, // side paths
    { x: POND.cx - POND.rx - 40, y: POND.cy - POND.ry - 30, w: POND.rx * 2 + 80, h: POND.ry * 2 + 90 },
  ];
  const hits = (x: number, y: number) => clear.some((c) => x > c.x - 12 && x < c.x + c.w + 12 && y > c.y && y < c.y + c.h + 50);
  const pines: [number, number][] = [];
  for (let n = 0; n < 900 && pines.length < 90; n++) {
    const x = 12 + r() * (MAP_W - 24);
    const y = 40 + r() * (MAP_H - 30);
    if (hits(x, y)) continue;
    if (pines.some(([px, py]) => Math.abs(px - x) < 26 && Math.abs(py - y) < 18)) continue;
    pines.push([x, y]);
  }
  pines.forEach(([x, y], i) => place(`pine-${i}`, i % 7 === 0 ? S.sakura(100 + i) : S.pine(i), Math.round(x), Math.round(y), {
    solid: footprint(Math.round(x), Math.round(y), 8, 5),
  }));

  return { ground, water, objects, spawn: { x: 576, y: 488 } };
}

function blank() {
  return makeCanvas(1, 1).c;
}

/* ── Ground painting ── */

function paintGround(tiles: Uint8Array) {
  const { c, ctx } = makeCanvas(MAP_W, MAP_H);
  const r = rng(77);
  const at = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS ? GRASS : tiles[ty * COLS + tx];

  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const t = at(tx, ty);
      const x = tx * TILE, y = ty * TILE;
      if (t === GRASS) {
        rect(ctx, "#86b56d", x, y, TILE, TILE);
        for (let i = 0; i < 10; i++) rect(ctx, r() < 0.5 ? "#77a65f" : "#95c47b", x + Math.floor(r() * 16), y + Math.floor(r() * 16));
        if (r() < 0.25) {
          const gx = x + Math.floor(r() * 13), gy = y + Math.floor(r() * 13);
          rect(ctx, "#6a9a55", gx, gy, 1, 2);
          rect(ctx, "#6a9a55", gx + 2, gy - 1, 1, 3);
        }
        if (r() < 0.06) {
          const col = ["#fbe3ea", "#f3b3c7", "#fff4c2"][Math.floor(r() * 3)];
          const fx = x + 2 + Math.floor(r() * 11), fy = y + 2 + Math.floor(r() * 11);
          rect(ctx, col, fx, fy);
          rect(ctx, col, fx + 2, fy + 1);
        }
      } else if (t === DIRT) {
        rect(ctx, "#d2b285", x, y, TILE, TILE);
        for (let i = 0; i < 8; i++) rect(ctx, r() < 0.6 ? "#c09f72" : "#ddc29a", x + Math.floor(r() * 16), y + Math.floor(r() * 16));
      } else if (t === STONE) {
        rect(ctx, "#cfc8b8", x, y, TILE, TILE);
        // two rows of offset flagstones per tile
        for (let row = 0; row < 2; row++) {
          const off = (ty * 2 + row) % 2 ? 4 : 0;
          rect(ctx, "#aaa392", x, y + row * 8 + 7, TILE, 1);
          for (let sx = off; sx < TILE; sx += 8) rect(ctx, "#aaa392", x + sx, y + row * 8, 1, 7);
          rect(ctx, "#ddd7c9", x + off + 1, y + row * 8, 3, 1);
        }
      } else {
        rect(ctx, "#5c9fc7", x, y, TILE, TILE);
        for (let i = 0; i < 2; i++) rect(ctx, "#8cc6e3", x + Math.floor(r() * 12), y + Math.floor(r() * 15), 3, 1);
        if (r() < 0.06) {
          // lily pad
          rect(ctx, "#4f8a4e", x + 5, y + 6, 5, 3);
          rect(ctx, "#6fae63", x + 6, y + 6, 2, 1);
        }
      }
    }
  }

  // Soft edges: shore around water, grass lip around paved areas
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const t = at(tx, ty);
      const x = tx * TILE, y = ty * TILE;
      if (t === WATER) {
        if (at(tx, ty - 1) !== WATER) { rect(ctx, "#3f7da3", x, y, TILE, 2); rect(ctx, "#e6dcc0", x, y - 1, TILE, 1); }
        if (at(tx, ty + 1) !== WATER) rect(ctx, "#e6dcc0", x, y + TILE - 1, TILE, 1);
        if (at(tx - 1, ty) !== WATER) rect(ctx, "#e6dcc0", x, y, 1, TILE);
        if (at(tx + 1, ty) !== WATER) rect(ctx, "#e6dcc0", x + TILE - 1, y, 1, TILE);
      } else if (t === STONE || t === DIRT) {
        const lip = t === STONE ? shade("#aaa392", 0.9) : "#b8966a";
        if (at(tx, ty + 1) === GRASS) rect(ctx, lip, x, y + TILE - 1, TILE, 1);
        if (at(tx, ty - 1) === GRASS) rect(ctx, "#6a9a55", x, y, TILE, 1);
      }
    }
  }
  return c;
}
