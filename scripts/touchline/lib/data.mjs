// StatsBomb open data, cached on disk. Every file is fetched once and read from
// .cache afterwards, so re-running the pipeline is offline and fast.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const CACHE = join(HERE, "..", ".cache");
const BASE = "https://raw.githubusercontent.com/statsbomb/open-data/master/data";

// Men's international tournaments with 360 freeze frames. These train the
// threat grid and the pass model, and give France and England three
// tournaments of history each.
export const TOURNAMENTS = [
  { key: "euro2020", name: "Euro 2020", competition: 55, season: 43 },
  { key: "wc2022", name: "World Cup 2022", competition: 43, season: 106 },
  { key: "euro2024", name: "Euro 2024", competition: 55, season: 282 },
];

async function cached(rel) {
  const file = join(CACHE, rel);
  if (existsSync(file)) return JSON.parse(await readFile(file, "utf8"));
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${BASE}/${rel}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${res.status} ${rel}`);
      const text = await res.text();
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
      return JSON.parse(text);
    } catch (err) {
      if (attempt >= 4) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

export const matchesFor = (t) => cached(`matches/${t.competition}/${t.season}.json`);
export const eventsFor = (id) => cached(`events/${id}.json`);
export const framesFor = (id) => cached(`three-sixty/${id}.json`);
export const lineupsFor = (id) => cached(`lineups/${id}.json`);

/** Run fn over items with a fixed number in flight. */
export async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** Every match in the three tournaments, oldest first, tagged with its tournament. */
export async function allMatches() {
  const all = [];
  for (const t of TOURNAMENTS) {
    for (const m of await matchesFor(t)) all.push({ ...m, tournament: t });
  }
  return all.sort((a, b) => (a.match_date + a.kick_off).localeCompare(b.match_date + b.kick_off));
}

/** Download everything the pipeline needs. Safe to run repeatedly. */
export async function fetchAll(log = console.log) {
  const matches = await allMatches();
  let done = 0;
  await pool(matches, 8, async (m) => {
    await Promise.all([eventsFor(m.match_id), framesFor(m.match_id), lineupsFor(m.match_id)]);
    if (++done % 20 === 0 || done === matches.length) log(`  fetched ${done}/${matches.length} matches`);
  });
  return matches;
}
