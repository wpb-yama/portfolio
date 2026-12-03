// Stage 2: score every pass, build dated facts, pick the moments, export the session.
//
// The session is the morning after England 1-2 France (World Cup 2022 quarter-final).
// Facts the coach can ask about are built only from matches before that date,
// so nothing the system says leans on games that hadn't happened yet. The full
// 2021-2024 history is exported separately for the timeline view.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { CACHE } from "./lib/data.mjs";
import { bander, chain, factAt, flatLookup, mean, OPEN, percentile, segment } from "./lib/facts.mjs";
import { dist, FINAL_THIRD } from "./lib/pitch.mjs";
import { FEATURES } from "./lib/passmodel.mjs";
import { compact, isMaterial, MATERIAL, scorePass } from "./lib/options.mjs";
import { COLS, ROWS, threatAt } from "./lib/xt.mjs";

const OUT = join(import.meta.dirname, "..", "..", "src", "data", "touchline");
const MATCH_ID = 3869354;
const SESSION_DATE = "2022-12-11";
const TEAMS = ["England", "France"];
const MOMENTS = 8;

// The gate a moment must pass to be worth stopping the tape for.
const GATE = { ...MATERIAL, minTargetThreat: 0.06, minGain: 0.03, minGap: 0.02 };

const s1 = JSON.parse(await readFile(join(CACHE, "stage1.json"), "utf8"));
const { grid } = s1.xt;
const model = s1.model;

const f1 = (v) => v.toFixed(1);
const f2 = (v) => v.toFixed(2);
const f3 = (v) => v.toFixed(3);
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const human = (d) => (d === OPEN ? "now" : `${+d.slice(8)} ${months[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`);

// ---------------------------------------------------------------- per match, per player

const matches = s1.matches.map((r) => ({
  ...r,
  minutes: new Map(r.minutes),
  names: new Map(r.names),
  pressures: new Map(r.pressures),
}));
const matchById = new Map(matches.map((r) => [r.match.id, r]));
const label = (m) => `${m.home} ${m.home_score}-${m.away_score} ${m.away}`;

const gain = (a, b) => threatAt(grid, b) - threatAt(grid, a);

/** Per player per match: the raw counts everything else is built from. */
function playerMatchStats(r) {
  const out = new Map();
  const get = (id) => {
    if (!out.has(id)) {
      const info = r.minutes.get(id);
      out.set(id, {
        player: id, name: info?.name ?? r.names.get(id), team: info?.team, minutes: info?.minutes ?? 0,
        passes: 0, completed: 0, created: 0, left: 0, entries: 0, pressures: r.pressures.get(id) ?? 0, scored: 0,
      });
    }
    return out.get(id);
  };
  for (const p of r.passes) {
    const s = get(p.player);
    s.passes++;
    if (p.complete) {
      s.completed++;
      s.created += Math.max(0, gain(p.start, p.end));
      if (p.start[0] < FINAL_THIRD && p.end[0] >= FINAL_THIRD) s.entries++;
    }
    const sc = scorePass(p, grid, model);
    if (sc) {
      s.scored++;
      if (sc.gap >= 0.01) s.left += sc.gap;
    }
  }
  for (const c of r.carries) {
    const s = get(c.player);
    s.created += Math.max(0, gain(c.start, c.end));
    if (c.start[0] < FINAL_THIRD && c.end[0] >= FINAL_THIRD) s.entries++;
  }
  for (const [id] of r.minutes) get(id);
  return out;
}

const playerStats = new Map(matches.map((r) => [r.match.id, playerMatchStats(r)]));

const PLAYER_DIMS = [
  { key: "created", label: "threat created per 90", fmt: f3, per90: true },
  { key: "left", label: "threat left on the table per 90", fmt: f3, per90: true },
  { key: "completion", label: "open-play pass completion", fmt: (v) => `${f1(v)}%` },
  { key: "entries", label: "final-third entries per 90", fmt: f2, per90: true },
  { key: "pressures", label: "pressures per 90", fmt: f2, per90: true },
];

function aggregate(rows) {
  const t = { minutes: 0, passes: 0, completed: 0, created: 0, left: 0, entries: 0, pressures: 0 };
  for (const r of rows) for (const k in t) t[k] += r[k];
  const p90 = (v) => (90 * v) / t.minutes;
  return {
    minutes: t.minutes,
    matches: rows.length,
    created: p90(t.created),
    left: p90(t.left),
    completion: t.passes ? (100 * t.completed) / t.passes : 0,
    entries: p90(t.entries),
    pressures: p90(t.pressures),
  };
}

// ---------------------------------------------------------------- facts

function buildFacts(asOf, firstId = 1) {
  const facts = [];
  let nextId = firstId;
  const add = (f) => {
    f.id = nextId++;
    facts.push(f);
    return f;
  };
  const before = matches.filter((r) => r.match.date < asOf);
  const tournaments = [...new Set(before.map((r) => r.match.tournament))];

  // Team dimensions, banded against every side's matches in the data.
  const TEAM_DIMS = [
    { key: "possession", label: "possession (share of the match's passes)", fmt: (v) => `${f1(v)}%`, bands: ["low", "even", "dominant"] },
    { key: "press_height", label: "pressing height (average yards from own goal of defensive actions)", fmt: (v) => `${f1(v)} yards`, bands: ["deep", "mid-block", "high"] },
    { key: "pass_completion", label: "pass completion", fmt: (v) => `${f1(v)}%`, bands: ["low", "typical", "high"] },
    { key: "xg", label: "expected goals created per match", fmt: f2, bands: ["low", "typical", "high"] },
    { key: "xg_against", label: "expected goals conceded per match", fmt: f2, bands: ["tight", "typical", "open"] },
  ];
  const allTeamRows = matches.flatMap((r) => r.teamStats);

  for (const team of TEAMS) {
    const rows = before
      .map((r) => ({ r, s: r.teamStats.find((t) => t.team === team) }))
      .filter((x) => x.s);
    for (const dim of TEAM_DIMS) {
      const { band, lo, hi } = bander(allTeamRows.map((t) => t[dim.key]), dim.bands);
      // Eras.
      const series = rows.map(({ r, s }) => ({ match: r.match.id, date: r.match.date, value: s[dim.key] }));
      const eras = segment(series, band).map((e) =>
        add({
          kind: "era", subject: team, subject_type: "team", dimension: dim.key, dimension_label: dim.label,
          band: e.band, value: e.median, value_text: dim.fmt(e.median), thresholds: [lo, hi],
          valid_from: e.matches[0].date, evidence: e.matches.map((m) => m.match),
        }),
      );
      chain(eras);
      // One snapshot per tournament, ranked against every side at that tournament.
      const snaps = [];
      for (const tk of tournaments) {
        const mine = rows.filter(({ r }) => r.match.tournament === tk);
        if (!mine.length) continue;
        const byTeam = new Map();
        for (const r of before.filter((r) => r.match.tournament === tk))
          for (const t of r.teamStats) byTeam.set(t.team, [...(byTeam.get(t.team) ?? []), t[dim.key]]);
        const avgs = [...byTeam.entries()].map(([t, v]) => [t, mean(v)]);
        const value = mean(mine.map(({ s }) => s[dim.key]));
        const rank = 1 + avgs.filter(([, v]) => v > value).length;
        snaps.push(
          add({
            kind: "tournament", subject: team, subject_type: "team", dimension: dim.key, dimension_label: dim.label,
            tournament: tk, tournament_name: mine[0].r.match.tournament_name, band: band(value),
            value, value_text: dim.fmt(value), rank, of: avgs.length,
            valid_from: mine[0].r.match.date, evidence: mine.map(({ r }) => r.match.id),
          }),
        );
      }
      chain(snaps);
    }
  }

  // Players: everyone who played in the quarter-final.
  const qfPlayers = [...playerStats.get(MATCH_ID).values()].filter((p) => p.minutes > 0 && TEAMS.includes(p.team));
  for (const tk of tournaments) {
    // Population for percentiles: every player with 180+ minutes at this tournament so far.
    const pop = new Map();
    for (const r of before.filter((r) => r.match.tournament === tk))
      for (const s of playerStats.get(r.match.id).values())
        if (s.minutes > 0) pop.set(s.player, [...(pop.get(s.player) ?? []), s]);
    const popAgg = [...pop.values()].map(aggregate).filter((a) => a.minutes >= 180);
    for (const qp of qfPlayers) {
      const rows = before
        .filter((r) => r.match.tournament === tk)
        .map((r) => playerStats.get(r.match.id).get(qp.player))
        .filter((s) => s && s.minutes > 0);
      const a = aggregate(rows);
      if (a.minutes < 90) continue;
      const evidence = before.filter((r) => r.match.tournament === tk && playerStats.get(r.match.id).get(qp.player)?.minutes > 0);
      for (const dim of PLAYER_DIMS) {
        add({
          kind: "tournament", subject: qp.name, subject_type: "player", team: qp.team, player_id: qp.player,
          dimension: dim.key, dimension_label: dim.label, tournament: tk,
          tournament_name: evidence[0].match.tournament_name, value: a[dim.key], value_text: dim.fmt(a[dim.key]),
          percentile: percentile(popAgg.map((x) => x[dim.key]), a[dim.key]), peers: popAgg.length,
          minutes: Math.round(a.minutes), valid_from: evidence[0].match.date, evidence: evidence.map((r) => r.match.id),
        });
      }
    }
  }
  // Chain each player's tournament facts per dimension.
  const groups = new Map();
  for (const f of facts.filter((f) => f.subject_type === "player")) {
    const k = `${f.subject}|${f.dimension}`;
    groups.set(k, [...(groups.get(k) ?? []), f]);
  }
  for (const g of groups.values()) chain(g.sort((a, b) => a.valid_from.localeCompare(b.valid_from)));

  // Each player's norm: everything before the session date, in one number.
  for (const qp of qfPlayers) {
    const rows = before.map((r) => playerStats.get(r.match.id).get(qp.player)).filter((s) => s && s.minutes > 0);
    const a = aggregate(rows);
    if (a.minutes < 90) continue;
    const evidence = before.filter((r) => playerStats.get(r.match.id).get(qp.player)?.minutes > 0);
    for (const dim of PLAYER_DIMS) {
      add({
        kind: "norm", subject: qp.name, subject_type: "player", team: qp.team, player_id: qp.player,
        dimension: dim.key, dimension_label: dim.label, value: a[dim.key], value_text: dim.fmt(a[dim.key]),
        minutes: Math.round(a.minutes), valid_from: evidence[0].match.date, valid_to: OPEN,
        supersedes: null, superseded_by: null, evidence: evidence.map((r) => r.match.id),
      });
    }
  }

  for (const f of facts) f.text = factText(f);
  return facts;
}

function factText(f) {
  const window = `${human(f.valid_from)} to ${human(f.valid_to)}`;
  const n = f.evidence.length;
  if (f.kind === "era")
    return `${f.subject}'s ${f.dimension_label} was ${f.band}, median ${f.value_text} over ${n} match${n > 1 ? "es" : ""} (${window})`;
  if (f.kind === "tournament" && f.subject_type === "team")
    return `${f.subject} at ${f.tournament_name}: ${f.dimension_label} ${f.value_text}, ${rankText(f.rank, f.of)} of ${f.of} sides (${window})`;
  if (f.kind === "tournament")
    return `${f.subject} at ${f.tournament_name}: ${f.dimension_label} ${f.value_text}, ${ordinal(f.percentile)} percentile of ${f.peers} players with 180+ minutes, from ${f.minutes} minutes (${window})`;
  const last = f.evidence.map((id) => matchById.get(id).match.date).sort().at(-1);
  return `${f.subject}'s norm before this match: ${f.dimension_label} ${f.value_text}, from ${f.minutes} minutes over ${n} match${n > 1 ? "es" : ""} played ${human(f.valid_from)} to ${human(last)}`;
}

/** "3rd highest" near the top, "2nd lowest" near the bottom, so a rank never reads backwards. */
const rankText = (rank, of) =>
  rank === 1 ? "highest" : rank === of ? "lowest" : rank <= of / 2 ? `${ordinal(rank)} highest` : `${ordinal(of - rank + 1)} lowest`;

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// Strictly before kick-off: the match under review never feeds its own norms.
const facts = buildFacts(matchById.get(MATCH_ID).match.date);
// The full record gets its own id range, so a timeline id never names a different fact than a session id.
const history = buildFacts("9999-01-01", 10001);

// ---------------------------------------------------------------- the match itself

const qf = matchById.get(MATCH_ID);
const qfStats = playerStats.get(MATCH_ID);
const scored = qf.passes.map((p) => ({ p, s: scorePass(p, grid, model) })).filter((x) => x.s);
const funnel = {
  passes: qf.passes.length,
  with_frame: scored.length,
  better_option: scored.filter((x) => x.s.gap > 0).length,
  material: scored.filter((x) => isMaterial(x.s, GATE)).length,
  median_gap: (() => {
    const g = scored.filter((x) => x.s.gap > 0).map((x) => x.s.gap).sort((a, b) => a - b);
    return g[g.length >> 1];
  })(),
};

// Measurements: numbers taken off this match alone. No dates, no norms. With memory
// off, these are all the model gets.
const measurements = [];
let mid = 1000;
const measure = (m) => measurements.push({ id: mid++, kind: "measurement", ...m });
for (const t of qf.teamStats) {
  measure({ subject: t.team, subject_type: "team", text: `${t.team} in this match: possession ${f1(t.possession)}% of passes, pass completion ${f1(t.pass_completion)}%, pressing height ${f1(t.press_height)} yards, ${t.shots} shots worth ${f2(t.xg)} xG, ${t.final_third_entries} final-third entries` });
}
for (const s of qfStats.values()) {
  if (!TEAMS.includes(s.team) || s.minutes < 1) continue;
  const p90 = (v) => (90 * v) / s.minutes;
  measure({
    subject: s.name, subject_type: "player", team: s.team, player_id: s.player,
    text: `${s.name} in this match: ${Math.round(s.minutes)} minutes, open-play pass completion ${s.passes ? f1((100 * s.completed) / s.passes) : "0.0"}% (${s.completed} of ${s.passes}), threat created ${f3(p90(s.created))} per 90, threat left on the table ${f3(p90(s.left))} per 90, final-third entries ${f2(p90(s.entries))} per 90, pressures ${f2(p90(s.pressures))} per 90`,
    minutes: s.minutes, created_p90: p90(s.created), left_p90: p90(s.left),
  });
}

const zoneName = ([x, y]) => {
  const lane = y < 18 ? "left wing" : y < 30 ? "left half-space" : y <= 50 ? "centre" : y <= 62 ? "right half-space" : "right wing"; // StatsBomb y runs from the attacking side's left touchline
  if (x >= 102 && y >= 18 && y <= 62) return "box"; // callers add "the"
  return `${x >= 80 ? "final-third " : x >= 40 ? "middle-third " : "own-third "}${lane}`;
};

const nearestName = (r, pass) => {
  // The freeze frame doesn't name players. For the ball that was played we know the recipient;
  // for the option we only know where the teammate stood.
  return pass.recipient ? r.names.get(pass.recipient) : null;
};

const moments = scored
  .filter((x) => isMaterial(x.s, GATE))
  .sort((a, b) => b.s.gap - a.s.gap)
  .slice(0, MOMENTS)
  .sort((a, b) => a.p.period - b.p.period || a.p.minute - b.p.minute || a.p.second - b.p.second)
  .map(({ p, s }, i) => {
    const c = compact(s);
    const passer = qfStats.get(p.player);
    const norm = facts.filter((f) => f.kind === "norm" && f.player_id === p.player);
    return {
      id: i + 1,
      event: p.id,
      period: p.period,
      clock: `${p.minute}:${String(p.second).padStart(2, "0")}`,
      team: p.team,
      passer: passer?.name ?? qf.names.get(p.player),
      passer_id: p.player,
      recipient: nearestName(qf, p),
      complete: p.complete,
      height: p.height,
      start: p.start.map((v) => Math.round(v * 10) / 10),
      played: { ...c.played, zone: zoneName(p.end) },
      best: { ...c.best, zone: zoneName(s.best.at) },
      gap: c.gap,
      ratio: s.played.gain > 0.001 ? Math.round((s.best.gain / s.played.gain) * 10) / 10 : null,
      frame: {
        opponents: p.frame.opponents.map((o) => o.map((v) => Math.round(v * 10) / 10)),
        teammates: p.frame.teammates.map((t) => ({ at: t.at.map((v) => Math.round(v * 10) / 10), keeper: t.keeper })),
        visible: p.frame.visible.map((v) => Math.round(v * 10) / 10),
      },
      norm_fact_ids: norm.filter((f) => ["created", "left"].includes(f.dimension)).map((f) => f.id),
    };
  });

// Squad: tonight against each player's own norm.
const squad = measurements
  .filter((m) => m.subject_type === "player" && m.minutes >= 30)
  .map((m) => {
    const norm = (dim) => facts.find((f) => f.kind === "norm" && f.player_id === m.player_id && f.dimension === dim);
    const nc = norm("created");
    const nl = norm("left");
    return {
      player: m.subject, team: m.team, minutes: Math.round(m.minutes), measurement_id: m.id,
      tonight: { created: +f3(m.created_p90), left: +f3(m.left_p90) },
      norm: nc ? { created: +f3(nc.value), left: +f3(nl.value), minutes: nc.minutes, created_id: nc.id, left_id: nl.id } : null,
      moments: moments.filter((x) => x.passer_id === m.player_id).map((x) => x.id),
    };
  })
  .sort((a, b) => a.team.localeCompare(b.team) || b.minutes - a.minutes);

// ---------------------------------------------------------------- timelines (full history)

const timelines = TEAMS.map((team) => {
  const rows = matches.filter((r) => r.teamStats.some((t) => t.team === team));
  const dims = ["possession", "press_height", "pass_completion", "xg", "xg_against"].map((dim) => {
    const eras = history.filter((f) => f.kind === "era" && f.subject === team && f.dimension === dim);
    const at = (d) => factAt(eras, d);
    const flat = flatLookup(eras);
    return {
      dimension: dim,
      label: eras[0].dimension_label,
      thresholds: eras[0].thresholds,
      series: rows.map((r) => {
        const s = r.teamStats.find((t) => t.team === team);
        return { date: r.match.date, value: +s[dim].toFixed(2), opponent: s.opponent, tournament: r.match.tournament, match: r.match.id, score: label(r.match) };
      }),
      eras: eras.map((e) => ({ id: e.id, band: e.band, from: e.valid_from, to: e.valid_to, median: +e.value.toFixed(2), matches: e.evidence.length, supersedes: e.supersedes, superseded_by: e.superseded_by })),
      session: at(SESSION_DATE)?.id ?? null,
      flat: flat ? { id: flat.id, band: flat.band, median: +flat.value.toFixed(2), matches: flat.evidence.length } : null,
    };
  });
  return { team, dims };
});

// ---------------------------------------------------------------- export

const matchIndex = Object.fromEntries(
  matches.map((r) => [r.match.id, { date: r.match.date, label: label(r.match), tournament: r.match.tournament_name, stage: r.match.stage }]),
);
const slim = (f) => {
  const { thresholds, ...rest } = f;
  return { ...rest, value: +f.value.toFixed(4), evidence: f.evidence };
};

const session = {
  session_date: SESSION_DATE,
  match: { ...qf.match, label: label(qf.match) },
  data: {
    matches: matches.length,
    tournaments: ["Euro 2020", "World Cup 2022", "Euro 2024"],
    actions: s1.xt.actions,
    passes_with_frames: s1.metrics.train.n + s1.metrics.test.n,
  },
  xt: { cols: COLS, rows: ROWS, grid: grid.map((v) => +v.toFixed(4)), iterations: s1.xt.iterations },
  pass_model: {
    features: FEATURES,
    weights: s1.model.weights.map((w) => +w.toFixed(3)),
    test: Object.fromEntries(Object.entries(s1.metrics.test).map(([k, v]) => [k, +v.toFixed(4)])),
  },
  gate: GATE,
  funnel,
  moments,
  squad,
  measurements: measurements.map(({ minutes, created_p90, left_p90, ...m }) => m),
  facts: facts.map(slim),
  matches: matchIndex,
  timelines,
};

await mkdir(OUT, { recursive: true });
await writeFile(join(OUT, "session.json"), JSON.stringify(session));
console.log(`facts ${facts.length} (as of ${SESSION_DATE}), history ${history.length}, measurements ${measurements.length}`);
console.log("funnel", funnel);
for (const m of moments) console.log(`  ${m.clock} ${m.team} ${m.passer} -> played ${m.played.zone} p=${m.played.p} | on: ${m.best.zone} p=${m.best.p} gain=${m.best.gain} gap=${m.gap} x${m.ratio}`);
for (const t of timelines) for (const d of t.dims) console.log(`  ${t.team} ${d.dimension}: ${d.eras.map((e) => `${e.band}(${e.matches}) ${e.from}`).join(" -> ")}`);
