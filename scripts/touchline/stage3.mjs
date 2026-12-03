// Stage 3: ask each question with memory on and off, check every answer, freeze the lot.
//
// Answers are written by Claude through the Claude Code CLI (`claude -p`), run
// from an empty temp directory with tools off so it sees the prompt and nothing
// else. The site ships the frozen result; nothing calls a model at request time.
//
//   node stage3.mjs            # ask everything not already cached
//   node stage3.mjs --fresh    # ask everything again
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CACHE } from "./lib/data.mjs";
import { check, prompt, retrieve, RULES } from "./lib/ask.mjs";

const OUT = join(import.meta.dirname, "..", "..", "src", "data", "touchline");
const session = JSON.parse(await readFile(join(OUT, "session.json"), "utf8"));
const MODEL = "sonnet";
const fresh = process.argv.includes("--fresh");
const cacheFile = join(CACHE, "answers-cache.json");
const cache = !fresh && existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};

export const QUESTIONS = [
  { id: "kane", q: "What should I show Harry Kane from last night?" },
  { id: "bellingham", q: "Was that a normal night for Bellingham, or did something change?" },
  { id: "shaw", q: "Luke Shaw looked quiet going forward. Should I be worried?" },
  { id: "rice", q: "Declan Rice: is he leaving threat on the table, and is that new?" },
  { id: "sterling", q: "Talk me through the Sterling moment at the end.", moments: [8] },
  { id: "possession", q: "Were we dominating the ball more than we usually do?", players: [] },
  { id: "pressing", q: "Did we press higher or lower than normal?", players: [] },
  { id: "defending", q: "Were we more open at the back than usual?", players: [] },
];

const tmp = await mkdtemp(join(tmpdir(), "touchline-"));

function ask(text) {
  return new Promise((resolve, reject) => {
    const child = spawn("claude", ["-p", "--model", MODEL, "--system-prompt", RULES, "--tools", ""], { cwd: tmp, shell: false });
    let out = "", err = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("close", (code) => (code === 0 ? resolve(out.trim()) : reject(new Error(err || `exit ${code}`))));
    child.stdin.end(text);
  });
}

const results = [];
const records = {};
for (const item of QUESTIONS) {
  const row = { id: item.id, question: item.q };
  for (const memory of [true, false]) {
    const got = retrieve(session, item.q, { memory, players: item.players ?? null, moments: item.moments ?? [] });
    const key = `${item.id}|${memory}`;
    const p = prompt(item.q, got.records);
    const cacheKey = `${RULES}
---
${p}`; // new rules mean new answers
    let answer = cache[key]?.prompt === cacheKey ? cache[key].answer : null;
    if (!answer) {
      process.stdout.write(`asking ${key} ... `);
      answer = await ask(p);
      cache[key] = { prompt: cacheKey, answer };
      await writeFile(cacheFile, JSON.stringify(cache, null, 1));
      console.log("done");
    }
    for (const r of got.records) records[r.id] = { text: r.text, kind: r.kind };
    const checks = check(answer, got.records, { memory });
    row[memory ? "on" : "off"] = {
      players: got.players,
      retrieved: got.records.map((r) => r.id),
      dated: got.records.filter((r) => r.kind !== "measurement").length,
      answer,
      checks: { sourced: checks.sourced, labelled: checks.labelled, real_ids: checks.real_ids, ...(memory ? {} : { no_history: checks.no_history }) },
      detail: checks.detail,
    };
  }
  results.push(row);
}

const tally = (mode, k) => {
  const rows = results.filter((r) => k in r[mode].checks);
  return { pass: rows.filter((r) => r[mode].checks[k]).length, of: rows.length };
};
const evals = Object.fromEntries(
  ["sourced", "labelled", "real_ids", "no_history"].map((k) => {
    const on = k === "no_history" ? { pass: 0, of: 0 } : tally("on", k);
    const off = tally("off", k);
    return [k, { pass: on.pass + off.pass, of: on.of + off.of }];
  }),
);

await writeFile(join(OUT, "answers.json"), JSON.stringify({ model: "Claude Sonnet", evals, questions: results, records }));
console.log(evals);
for (const r of results) for (const m of ["on", "off"]) {
  const c = r[m].checks;
  const bad = Object.entries(c).filter(([, v]) => !v).map(([k]) => k);
  if (bad.length) console.log(`FAIL ${r.id} memory ${m}: ${bad.join(", ")}`, JSON.stringify(r[m].detail));
}
