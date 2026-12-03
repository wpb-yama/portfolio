"use client";

import { useState } from "react";
import { S } from "../kit";
import { stageName, threat } from "./data";

type Team = string;
const TEAMS: Team[] = [...new Set(S.squad.map((r) => r.team))];
const momentById = new Map(S.moments.map((m) => [m.id, m]));

// One scale per measure, shared by both teams, so switching sides keeps the comparison honest.
const scaleOf = (pick: (v: { created: number; left: number }) => number) => {
  const all = S.squad.flatMap((r) => (r.norm ? [pick(r.tonight), pick(r.norm)] : [pick(r.tonight)]));
  const lo = Math.min(0, ...all), hi = Math.max(...all);
  return (v: number) => `${((v - lo) / (hi - lo || 1)) * 100}%`;
};
const X = { created: scaleOf((v) => v.created), left: scaleOf((v) => v.left) };

function Plot({ tonight, norm, x, label }: { tonight: number; norm: number | null; x: (v: number) => string; label: string }) {
  const a = norm === null ? tonight : Math.min(tonight, norm);
  const b = norm === null ? tonight : Math.max(tonight, norm);
  return (
    <div>
      <span className="tba-sq-lab">{label}</span>
      <div className="tba-plot">
        <div className="tba-track" role="img" aria-label={`${label}: ${threat(tonight)} in the ${stageName}${norm === null ? ", no norm" : `, against a norm of ${threat(norm)}`}`}>
          <span className="tba-span" style={{ left: x(a), width: `calc(${x(b)} - ${x(a)})` }} />
          {norm !== null && <span className="tba-mk n" style={{ left: x(norm) }} />}
          <span className="tba-mk t" style={{ left: x(tonight) }} />
        </div>
        <span className="tba-plot-v" aria-hidden="true">{threat(tonight)} <span>vs {norm === null ? "none" : threat(norm)}</span></span>
      </div>
    </div>
  );
}

export default function SquadView({ onOpenMoment }: { onOpenMoment: (id: number) => void }) {
  const [team, setTeam] = useState<Team>(TEAMS[0]);
  const rows = S.squad.filter((r) => r.team === team);
  return (
    <div className="tba-page">
      <div className="tba-head">
        <div style={{ display: "grid", gap: 8 }}>
          <h1 className="tba-d">Each player against his own norm</h1>
          <p className="tba-lead">Threat per 90 minutes in the {stageName}, next to his figure from the matches before it.</p>
        </div>
        <div className="tba-seg" role="group" aria-label="Team">
          {TEAMS.map((t) => (
            <button key={t} type="button" aria-pressed={team === t} onClick={() => setTeam(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div className="tba-legend">
        <span><i className="tba-mk t" aria-hidden="true" />{stageName[0].toUpperCase() + stageName.slice(1)}</span>
        <span><i className="tba-mk n" aria-hidden="true" />His norm before it</span>
      </div>

      <div className="tba-sq" role="table" aria-label={`${team} players, ${stageName} against norm`}>
        <div className="tba-sq-row tba-sq-hd" role="row">
          <span role="columnheader">Player and minutes</span>
          <span role="columnheader">Threat created per 90</span>
          <span role="columnheader">Threat left on the table per 90</span>
          <span role="columnheader">On the tape</span>
        </div>
        {rows.map((r) => (
          <div key={r.player} className="tba-sq-row" role="row">
            <div role="cell">
              <p className="tba-sq-name">{r.player}</p>
              <p className="tba-quiet">{r.minutes} minutes{r.norm ? `, norm from ${r.norm.minutes}` : ""}</p>
            </div>
            <div role="cell"><Plot label="Threat created per 90" tonight={r.tonight.created} norm={r.norm?.created ?? null} x={X.created} /></div>
            <div role="cell"><Plot label="Threat left on the table per 90" tonight={r.tonight.left} norm={r.norm?.left ?? null} x={X.left} /></div>
            <div role="cell" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {r.moments.map((id) => {
                const mo = momentById.get(id);
                if (!mo) return null;
                return (
                  <button key={id} type="button" className="tba-link" onClick={() => onOpenMoment(id)}
                    aria-label={`Open ${r.player}'s moment at ${mo.clock} in Tape`}>
                    Moment at {mo.clock}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
