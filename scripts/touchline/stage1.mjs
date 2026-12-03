// Stage 1: read every match once, build the threat grid, train the pass model.
// Writes .cache/stage1.json so later stages and experiments don't re-read 1.7 GB.
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { allMatches, CACHE, fetchAll } from "./lib/data.mjs";
import { extractMatch } from "./lib/extract.mjs";
import { evaluate, features, FEATURES, train } from "./lib/passmodel.mjs";
import { ThreatCounter } from "./lib/xt.mjs";

const T0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(1).padStart(6)}s]`, ...a);

await fetchAll(log);
const matches = await allMatches();
const counter = new ThreatCounter();
const out = [];
for (const [i, m] of matches.entries()) {
  const r = await extractMatch(m, counter);
  out.push({
    ...r,
    minutes: [...r.minutes.entries()],
    names: [...r.names.entries()],
    pressures: [...r.pressures.entries()],
  });
  if ((i + 1) % 25 === 0) log(`extracted ${i + 1}/${matches.length}`);
}

const xt = counter.solve();
log(`threat grid: ${xt.actions} actions, converged in ${xt.iterations} iterations, max ${Math.max(...xt.grid).toFixed(3)}`);

// Pass model. Hold out every fifth match so the reported accuracy is on games it never saw.
const X = [], y = [], Xt = [], yt = [];
out.forEach((r, i) => {
  for (const p of r.passes) {
    if (!p.frame) continue;
    const x = features(p.start, p.end, p.frame.opponents);
    (i % 5 === 4 ? Xt : X).push(x);
    (i % 5 === 4 ? yt : y).push(p.complete ? 1 : 0);
  }
});
log(`pass model: ${X.length} training passes, ${Xt.length} held out`);
const model = train(X, y);
const metrics = { train: evaluate(model, X, y), test: evaluate(model, Xt, yt) };
log("pass model held-out:", JSON.stringify(metrics.test));
log("weights:", FEATURES.map((f, j) => `${f} ${model.weights[j].toFixed(2)}`).join(", "));

await writeFile(join(CACHE, "stage1.json"), JSON.stringify({ xt, model, metrics, matches: out }));
log("wrote stage1.json");
