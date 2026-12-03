// One pass over every match file, keeping only what the later stages need.
// Events and freeze frames are large, so each match is read, reduced to compact
// records and dropped before the next one loads.
import { eventsFor, framesFor, lineupsFor } from "./data.mjs";
import { FINAL_THIRD, isOpenPlayPass, minuteOf, name, passComplete } from "./pitch.mjs";

const DEFENSIVE = new Set(["Pressure", "Ball Recovery", "Interception", "Foul Committed"]);

const display = (p) => p.player_nickname || p.player_name;
const clock = (s) => {
  const [m, sec] = s.split(":").map(Number);
  return m + sec / 60;
};

/** Minutes each player was on the pitch, from the lineup's position spells. */
function minutesPlayed(lineups, events) {
  const endOf = {};
  for (const e of events) endOf[e.period] = Math.max(endOf[e.period] ?? 0, minuteOf(e));
  const lastPeriod = Math.max(...events.filter((e) => e.period <= 4).map((e) => e.period));
  const matchEnd = endOf[lastPeriod];
  const out = new Map();
  for (const side of lineups) {
    for (const p of side.lineup) {
      let mins = 0;
      for (const s of p.positions) {
        if (s.from_period > 4) continue;
        const to = s.to ? clock(s.to) : matchEnd;
        mins += Math.max(0, to - clock(s.from));
      }
      if (mins > 0) out.set(p.player_id, { minutes: mins, name: display(p), team: side.team_name, shirt: p.jersey_number });
    }
  }
  return out;
}

export async function extractMatch(m, counter) {
  const [events, frames, lineups] = await Promise.all([
    eventsFor(m.match_id),
    framesFor(m.match_id),
    lineupsFor(m.match_id),
  ]);
  const frameOf = new Map((frames ?? []).map((f) => [f.event_uuid, f]));
  const names = new Map();
  for (const side of lineups) for (const p of side.lineup) names.set(p.player_id, display(p));
  const home = m.home_team.home_team_name;
  const away = m.away_team.away_team_name;
  const team = (t) => ({ team: t, passes: 0, completed: 0, defensive: [], xg: 0, shots: 0, entries: 0 });
  const teams = { [home]: team(home), [away]: team(away) };

  const passes = [];
  const carries = [];
  const pressures = new Map();

  for (const e of events) {
    counter.add(e);
    if (e.period > 4) continue;
    const t = name(e);
    const side = teams[e.team?.name];
    if (!side) continue;

    if (t === "Pass" && !["Throw-in", "Goal Kick", "Kick Off", "Corner", "Free Kick"].includes(e.pass.type?.name)) {
      side.passes++;
      if (passComplete(e)) side.completed++;
    }
    if (t === "Shot") {
      side.shots++;
      side.xg += e.shot.statsbomb_xg ?? 0;
    }
    if (DEFENSIVE.has(t) || (t === "Duel" && e.duel?.type?.name === "Tackle")) {
      if (e.location) side.defensive.push(e.location[0]);
    }
    if (t === "Pressure" && e.player) pressures.set(e.player.id, (pressures.get(e.player.id) ?? 0) + 1);

    if (t === "Carry" && e.player) {
      carries.push({ team: e.team.name, player: e.player.id, start: e.location, end: e.carry.end_location });
      if (e.location[0] < FINAL_THIRD && e.carry.end_location[0] >= FINAL_THIRD) side.entries++;
    }

    if (isOpenPlayPass(e)) {
      if (passComplete(e) && e.location[0] < FINAL_THIRD && e.pass.end_location[0] >= FINAL_THIRD) side.entries++;
      const f = frameOf.get(e.id);
      const opponents = [];
      const teammates = [];
      let actorSeen = false;
      for (const p of f?.freeze_frame ?? []) {
        if (p.actor) actorSeen = true;
        else if (p.teammate) teammates.push({ at: p.location, keeper: p.keeper });
        else opponents.push(p.location);
      }
      passes.push({
        id: e.id,
        match: m.match_id,
        team: e.team.name,
        player: e.player.id,
        recipient: e.pass.recipient?.id ?? null,
        minute: e.minute,
        second: e.second,
        period: e.period,
        start: e.location,
        end: e.pass.end_location,
        complete: passComplete(e),
        height: e.pass.height?.name,
        frame: f && actorSeen ? { opponents, teammates, visible: f.visible_area } : null,
      });
    }
  }

  const totalPasses = teams[home].passes + teams[away].passes;
  const sideStats = (me, them) => ({
    team: me.team,
    opponent: them.team,
    possession: (100 * me.passes) / totalPasses,
    pass_completion: (100 * me.completed) / me.passes,
    press_height: me.defensive.reduce((a, b) => a + b, 0) / me.defensive.length,
    xg: me.xg,
    xg_against: them.xg,
    shots: me.shots,
    final_third_entries: me.entries,
  });

  return {
    match: {
      id: m.match_id,
      date: m.match_date,
      tournament: m.tournament.key,
      tournament_name: m.tournament.name,
      stage: m.competition_stage.name,
      home,
      away,
      home_score: m.home_score,
      away_score: m.away_score,
    },
    teamStats: [sideStats(teams[home], teams[away]), sideStats(teams[away], teams[home])],
    minutes: minutesPlayed(lineups, events),
    names,
    passes,
    carries,
    pressures,
  };
}
