"use client";

import { useEffect } from "react";
import { MarkerLine, Magnet, r2, Note, PitchPrint, S, notePlace, opponentOf, teamFill, teamRing, viewFor, type Moment } from "../kit";
import { NOTE_SIZE, placeNotes } from "./boardNotes";
import { factById, pct, theZone, threat } from "./data";

// The kit's drawing sequence drops every magnet one by one, which is right for
// a first look but slow when stepping through moments. On a switch the new
// frame appears at once and only the two marker strokes redraw, about a second.
// The kit's MarkerLine and Note hardcode the tb-draw / tb-fadein classes, so the
// faster timings are scoped under .tba-redraw with their own keyframe names and
// can't override (or be overridden by) the kit's global rules.
const REDRAW_CSS = `
  .tba-redraw .tb-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: tba-draw 700ms cubic-bezier(.6,.05,.3,1) forwards; }
  .tba-redraw .tb-fadein { opacity: 0; animation: tba-fade 300ms ease-out forwards; }
  @keyframes tba-draw { to { stroke-dashoffset: 0; } }
  @keyframes tba-fade { to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .tba-redraw .tb-draw { stroke-dashoffset: 0; } .tba-redraw .tb-fadein { opacity: 1; } }
`;

// Width over height of the framed board. Wide enough that the board, headline,
// sentence and buttons fit a 730px-tall laptop screen without scrolling.
const ASPECT = 1.75;

/**
 * The Tape board. Framed exactly like the kit's MomentBoard (viewFor, scaled
 * magnets and strokes), with the notes kept clear of each other. `animate`
 * redraws the two marker strokes when the coach switches moments.
 */
function TapeBoard({ m, animate }: { m: Moment; animate: boolean }) {
  const v = viewFor(m, ASPECT);
  const s = v.s;
  const opp = opponentOf(m.team);
  const playedText = `${pct(m.played.p)} played`, onText = `${pct(m.best.p)} on`;
  const notes = placeNotes(m, v, playedText, onText, notePlace);
  return (
    <svg className={animate ? "tba-redraw" : undefined} viewBox={`${r2(v.x)} ${r2(v.y)} ${r2(v.w)} ${r2(v.h)}`} role="img" style={{ display: "block", width: "100%", height: "auto" }}
      aria-label={`${m.passer} at ${m.clock}: the ball played (${pct(m.played.p)} to arrive) and the ball that was on (${pct(m.best.p)})`}>
      {animate && <style>{REDRAW_CSS}</style>}
      <PitchPrint />
      {m.frame.opponents.map((o, i) => <Magnet key={`o${i}`} at={o} team={opp} size={1.5 * s} />)}
      {m.frame.teammates.map((t, i) => <Magnet key={`t${i}`} at={t.at} team={m.team} size={1.5 * s} />)}
      <Magnet at={m.start} team={m.team} size={1.7 * s} ring />
      <MarkerLine from={m.start} to={m.played.at} color="var(--tb-ink)" dashed draw={animate} delay={0} width={0.8 * s} scale={s} />
      <MarkerLine from={m.start} to={m.best.at} color="var(--tb-red)" draw={animate} delay={250} width={1 * s} scale={s} />
      <circle cx={m.best.at[0]} cy={m.best.at[1]} r={2.9 * s} fill="none" stroke="var(--tb-red)" strokeWidth={0.5 * s}
        className={animate ? "tb-fadein" : undefined} style={animate ? { animationDelay: "850ms" } : undefined} />
      <Note at={notes.played.at} anchor={notes.played.anchor} size={NOTE_SIZE * Math.max(s, 0.62)} delay={animate ? 300 : undefined}>{playedText}</Note>
      <Note at={notes.on.at} anchor={notes.on.anchor} size={NOTE_SIZE * Math.max(s, 0.62)} color="var(--tb-red)" delay={animate ? 900 : undefined}>{onText}</Note>
    </svg>
  );
}

function describe(m: Moment) {
  const kind = (m.height ?? "pass").toLowerCase();
  const how = m.complete ? `a completed ${kind}` : `an unsuccessful ${kind}`;
  const to = m.recipient ? ` to ${m.recipient}` : "";
  return `${m.passer} played ${how} into ${theZone(m.played.zone)}${to}, with a ${pct(m.played.p)} chance of arriving. `
    + `A teammate in ${theZone(m.best.zone)} was on: ${pct(m.best.p)} to arrive, and ${threat(m.best.gain)} threat added against ${threat(m.played.gain)}.`;
}

const PERIOD: Record<number, string> = { 1: "first half", 2: "second half", 3: "first half of extra time", 4: "second half of extra time" };

function Swatch({ red }: { red?: boolean }) {
  return (
    <svg width="26" height="6" aria-hidden="true">
      <line x1="1" y1="3" x2="25" y2="3" stroke={red ? "var(--tb-red)" : "var(--tb-ink)"} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={red ? undefined : "4 3"} />
    </svg>
  );
}

export default function TapeView({ momentId, redraw, onPick }: { momentId: number; redraw: boolean; onPick: (id: number) => void }) {
  const idx = Math.max(0, S.moments.findIndex((x) => x.id === momentId));
  const m = S.moments[idx];
  const prev = S.moments[idx - 1];
  const next = S.moments[idx + 1];
  const surname = m.passer.split(" ").at(-1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const to = e.key === "ArrowLeft" ? prev : next;
      if (!to) return;
      e.preventDefault();
      onPick(to.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, onPick]);

  return (
    <div className="tba-tape">
      <section className="tba-list" aria-label="Moments">
        <div className="tba-list-head">
          <h2 className="tba-d" style={{ fontSize: 27 }}>Moments</h2>
          <p className="tba-quiet">
            Of {S.funnel.passes} passes, {S.funnel.with_frame} had player positions and {S.funnel.better_option} had a better ball on. These {S.moments.length} are the ones to show the players.
          </p>
        </div>
        <div className="tba-rows" role="group" aria-label="Choose a moment">
          {S.moments.map((x) => (
            <button key={x.id} type="button" className="tba-row" aria-pressed={x.id === m.id} onClick={() => onPick(x.id)}
              aria-label={`${x.clock}, ${x.passer} of ${x.team}, better ball into ${theZone(x.best.zone)}`}>
              <span className="tba-row-clock">{x.clock}</span>
              <span className="tba-row-who">
                <i className="tba-dot" style={{ background: teamFill(x.team), borderColor: teamRing(x.team) }} aria-hidden="true" />
                <span>{x.passer}</span>
              </span>
              <span className="tba-row-where">Better ball into {theZone(x.best.zone)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="tba-stage" aria-label="The moment on the board">
        <h1 className="tba-title tba-d">
          <span className="c">{m.clock}</span>
          <span className="p">{m.passer}</span>
        </h1>
        <div className="tba-frame tba-board">
          <TapeBoard key={m.id} m={m} animate={redraw} />
        </div>
        <div className="tba-under">
          <p aria-live="polite">{describe(m)}</p>
          <div className="tba-steps">
            <button type="button" className="tba-btn" disabled={!prev} onClick={() => prev && onPick(prev.id)}>Previous moment</button>
            <button type="button" className="tba-btn tba-btn-go" disabled={!next} onClick={() => next && onPick(next.id)}>Next moment</button>
          </div>
        </div>
        <p className="tba-quiet tba-hint">Use the left and right arrow keys to step through the moments.</p>
      </section>

      <aside className="tba-side" aria-label="The decision">
        <div style={{ display: "grid", gap: 6 }}>
          <h2 className="tba-d" style={{ fontSize: 27 }}>The decision</h2>
          <p className="tba-quiet">{m.team}, {PERIOD[m.period] ?? "extra time"}.</p>
        </div>
        <table className="tba-dec">
          <thead>
            <tr>
              <td />
              <th scope="col"><span className="tba-key"><Swatch />Played</span></th>
              <th scope="col"><span className="tba-key"><Swatch red />On</span></th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Chance it arrives</td><td>{pct(m.played.p)}</td><td>{pct(m.best.p)}</td></tr>
            <tr><td>Threat added</td><td>{threat(m.played.gain)}</td><td>{threat(m.best.gain)}</td></tr>
            <tr><td>Expected value</td><td>{threat(m.played.ev)}</td><td>{threat(m.best.ev)}</td></tr>
          </tbody>
        </table>
        <p className="tba-quiet">Expected value is the chance it arrives times the threat it adds.</p>
        {m.norm_fact_ids.length > 0 && (
          <div className="tba-norms">
            <h3 className="tba-d" style={{ fontSize: 21 }}>{surname} before this match</h3>
            {m.norm_fact_ids.map((id) => {
              const f = factById.get(id);
              if (!f) return null;
              return (
                <p key={id} className="tba-norm">{f.text}</p>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
}
