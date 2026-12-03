// The question path: find the right records, hand them to the model, then
// test what comes back.
//
// Finding records is ordinary code. The question is matched to a player (or to
// the team), and we collect the facts about them that were dated before kick-off
// plus the figures from the match itself. With memory off, only the match
// figures are collected.

export const RULES = `It is 11 December 2022, the morning after England lost 2-1 to France in the World Cup quarter-final. You are on England's analysis staff, briefing the head coach.

Below the question is a list of records, each with an id in square brackets. Treat them as the only source of figures:
- Any figure you use (a count, rate, percentage, rank, percentile, date or match clock) must be copied character for character from one record and followed by its id, e.g. "0.102 per 90 [349]". Every sentence containing a digit carries at least one id.
- Don't round, convert or combine figures, and don't work out differences. Leave out anything you remember about these players or teams from outside the list.
- Your football reading (what the figures suggest, likely causes, what to drill on the training ground) is welcome. Phrase it as opinion, such as "I think" or "my read is", so the coach can tell it apart from the data.
- When the list can't answer part of the question, for instance because there's no earlier data to compare with, tell the coach that directly instead of filling the gap.

Reply in plain prose, under 130 words, with no headings, bullets or opening pleasantries.`;

const lc = (s) => s.toLocaleLowerCase("en").normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Players named in the question: full name, or surname when only one player has it. */
export function resolvePlayers(question, names) {
  const q = lc(question);
  const hits = new Set();
  for (const n of names) if (q.includes(lc(n))) hits.add(n);
  for (const n of names) {
    const last = lc(n.split(" ").slice(-1)[0]);
    const shared = names.filter((m) => lc(m.split(" ").slice(-1)[0]) === last).length;
    if (shared === 1 && new RegExp(`\\b${last}\\b`).test(q)) hits.add(n);
  }
  return [...hits];
}

export function retrieve(session, question, { memory, players = null, teams = ["England"], moments = [] }) {
  const names = [...new Set(session.measurements.filter((m) => m.subject_type === "player").map((m) => m.subject))];
  const who = players ?? resolvePlayers(question, names);
  const records = [];
  // Tonight's numbers are always available: they came off the match, not out of memory.
  for (const m of session.measurements) {
    if ((m.subject_type === "team" && (teams.includes(m.subject) || who.length === 0)) || who.includes(m.subject))
      records.push({ id: m.id, text: m.text, kind: "measurement" });
  }
  for (const id of moments) {
    const mo = session.moments.find((x) => x.id === id);
    records.push({ id: 2000 + id, text: momentText(mo), kind: "measurement" });
  }
  for (const mo of session.moments) if (who.includes(mo.passer) && !moments.includes(mo.id))
    records.push({ id: 2000 + mo.id, text: momentText(mo), kind: "measurement" });

  if (memory) {
    for (const f of session.facts) {
      const forPlayer = f.subject_type === "player" && who.includes(f.subject) && ["norm", "tournament"].includes(f.kind);
      // Team history only when the question is about the team, so a player question isn't buried in it.
      const forTeam = who.length === 0 && f.subject_type === "team" && teams.includes(f.subject);
      if (forPlayer || forTeam) records.push({ id: f.id, text: f.text, kind: f.kind });
    }
  }
  return { players: who, records };
}

export function momentText(m) {
  const played = `played ${m.complete ? "a completed" : "an unsuccessful"} ${m.height?.toLowerCase() ?? "pass"} into the ${m.played.zone}${m.recipient ? ` to ${m.recipient}` : ""}, a ball with a ${Math.round(m.played.p * 100)}% chance of arriving that added ${m.played.gain.toFixed(3)} threat`;
  const on = `a pass to a teammate in the ${m.best.zone} had a ${Math.round(m.best.p * 100)}% chance of arriving and would have added ${m.best.gain.toFixed(3)} threat`;
  return `Moment ${m.id}, ${m.clock}: ${m.passer} (${m.team}) ${played}; ${on}`;
}

export function prompt(question, records) {
  const list = records.map((r) => `[${r.id}] ${r.text}`).join("\n");
  return `Records:\n${list}\n\nThe coach asks: ${question}`;
}

// ---------------------------------------------------------------- checks

// Citations are [12] or grouped as [12, 40].
const CITE = /\[(\d+(?:\s*,\s*\d+)*)\]/g;
const HAS_CITE = /\[\d+(?:\s*,\s*\d+)*\]/;
const stripCites = (s) => s.replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, "");
/** Numbers as written, so 57.18 and 57.2 are different claims. */
const numbersIn = (s) => (stripCites(s).match(/\d+(?:[.,:]\d+)*/g) ?? []).map((n) => n.replace(/,/g, ""));
const sentences = (s) => s.split(/(?<=[.!?])\s+(?=[A-Z"'])/).filter(Boolean);

export function check(answer, records, { memory }) {
  const ids = new Set(records.map((r) => r.id));
  const sourceNumbers = new Set(records.flatMap((r) => numbersIn(r.text)));
  // Small counting words written as digits ("2 things") are not claims; everything else is.
  const ungrounded = numbersIn(answer).filter((n) => !sourceNumbers.has(n) && !(Number.isInteger(+n) && +n <= 3));
  const cited = [...answer.matchAll(CITE)].flatMap((m) => m[1].split(",").map((x) => +x.trim()));
  const uncitedSentences = sentences(answer).filter(
    (s) => numbersIn(s).some((n) => !(Number.isInteger(+n) && +n <= 3)) && !HAS_CITE.test(s),
  );
  const unsupported = cited.filter((id) => !ids.has(id));
  const result = {
    sourced: ungrounded.length === 0,
    labelled: uncitedSentences.length === 0,
    real_ids: unsupported.length === 0,
    detail: { ungrounded, uncitedSentences, unsupported, cited: [...new Set(cited)] },
  };
  if (!memory) {
    // Memory off means no earlier data was supplied, so any mention of it was made up.
    const claimsHistory = /euro 2020|euro 2024|\b2021\b|percentile|his norm|their norm|usually (is|does|sits|runs)|across the tournament/i.test(stripCites(answer));
    result.no_history = !claimsHistory;
  }
  return result;
}
