// For one pass: what was played, and what else was on.
//
// Every visible teammate is a possible target. Each option is worth the
// threat it would add if it arrived, times the chance it arrives:
//
//   expected value = P(complete) * (threat at target - threat at the ball)
//
// The played pass is scored the same way from the model, not from what
// happened, so a lucky ball and an unlucky one are judged on the decision.
import { dist } from "./pitch.mjs";
import { features, predict } from "./passmodel.mjs";
import { threatAt } from "./xt.mjs";

const r3 = (v) => Math.round(v * 1000) / 1000;

export function scorePass(pass, grid, model) {
  const { frame } = pass;
  if (!frame) return null;
  const from = pass.start;
  const here = threatAt(grid, from);
  const score = (to) => {
    const p = predict(model, features(from, to, frame.opponents));
    const gain = threatAt(grid, to) - here;
    return { p, gain, ev: p * gain, threat: threatAt(grid, to) };
  };
  const played = { at: pass.end, ...score(pass.end) };
  const options = frame.teammates
    .filter((t) => !t.keeper)
    .map((t) => ({ at: t.at, ...score(t.at) }))
    .sort((a, b) => b.ev - a.ev);
  const best = options[0];
  // The best option is a different ball only if it goes somewhere else.
  const different = best && dist(best.at, pass.end) > 5;
  const gap = different ? Math.max(0, best.ev - played.ev) : 0;
  return { here, played, options, best: different ? best : null, gap };
}

export const MATERIAL = {
  minTargetThreat: 0.05, // the better ball has to reach somewhere a goal is a live possibility
  minGain: 0.02, // and add real threat over where the ball already is
  minProbability: 0.55, // and be more likely to arrive than not
  minGap: 0.015, // and beat the played ball by a margin a coach would care about
};

/** Is this a moment worth stopping the tape for? */
export function isMaterial(s, gate = MATERIAL) {
  return (
    !!s?.best &&
    s.best.threat >= gate.minTargetThreat &&
    s.best.gain >= gate.minGain &&
    s.best.p >= gate.minProbability &&
    s.gap >= gate.minGap
  );
}

export function compact(s) {
  return {
    here: r3(s.here),
    played: { at: s.played.at.map((v) => Math.round(v * 10) / 10), p: r3(s.played.p), gain: r3(s.played.gain), ev: r3(s.played.ev) },
    best: s.best && { at: s.best.at.map((v) => Math.round(v * 10) / 10), p: r3(s.best.p), gain: r3(s.best.gain), ev: r3(s.best.ev), threat: r3(s.best.threat) },
    gap: r3(s.gap),
  };
}
