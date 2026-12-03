"use client";

import { useState } from "react";
import { Demo, mono, Panel, Pitch, pct, S, Seg, type Moment } from "./shared";

const factText = (id: number) => S.facts.find((f) => f.id === id)?.text;
// Magnets in kit colours: England white, France blue.
const kit = (team: string) => (team === "France" ? "var(--tl-fra)" : "var(--tl-eng)");
const other = (team: string) => (team === "France" ? "England" : "France");

function Arrow({ from, to, color, dashed, id }: { from: [number, number]; to: [number, number]; color: string; dashed?: boolean; id: string }) {
  return (
    <>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={color} />
        </marker>
      </defs>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={0.7} strokeDasharray={dashed ? "1.6 1.2" : undefined} markerEnd={`url(#${id})`} strokeLinecap="round" />
    </>
  );
}

function MomentPitch({ m }: { m: Moment }) {
  const vis = m.frame.visible;
  const poly = Array.from({ length: vis.length / 2 }, (_, i) => `${vis[2 * i]},${vis[2 * i + 1]}`).join(" ");
  return (
    <Pitch heat={0.32} label={`${m.passer} at ${m.clock}: the pass played and the pass that was on`}>
      <polygon points={poly} fill="var(--paper)" opacity={0.35} stroke="var(--tl-chalk)" strokeWidth={0.2} strokeDasharray="0.8 0.8" />
      {m.frame.opponents.map((o, i) => <circle key={`o${i}`} cx={o[0]} cy={o[1]} r={1.15} fill={kit(other(m.team))} stroke="var(--ink)" strokeWidth={0.3} />)}
      {m.frame.teammates.map((t, i) => <circle key={`t${i}`} cx={t.at[0]} cy={t.at[1]} r={1.15} fill={kit(m.team)} stroke="var(--ink)" strokeWidth={0.3} />)}
      <Arrow id={`pl${m.id}`} from={m.start} to={m.played.at} color="var(--tl-played)" dashed />
      <Arrow id={`on${m.id}`} from={m.start} to={m.best.at} color="var(--accent)" />
      <circle cx={m.best.at[0]} cy={m.best.at[1]} r={2.2} fill="none" stroke="var(--accent)" strokeWidth={0.45} />
      <circle cx={m.start[0]} cy={m.start[1]} r={1.4} fill="var(--ink)" />
      <circle cx={m.start[0] + 0.9} cy={m.start[1] + 0.9} r={0.6} fill="#fff" stroke="var(--ink)" strokeWidth={0.2} />
    </Pitch>
  );
}

function Legend() {
  const item = (swatch: React.ReactNode, text: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{swatch}{text}</span>
  );
  const dot = (fill: string, stroke?: string) => <svg width="10" height="10" aria-hidden><circle cx="5" cy="5" r="4" fill={fill} stroke={stroke} /></svg>;
  const line = (color: string, dashed?: boolean) => <svg width="18" height="6" aria-hidden><line x1="1" y1="3" x2="17" y2="3" stroke={color} strokeWidth="2" strokeDasharray={dashed ? "3 2" : undefined} /></svg>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", fontSize: 12, color: "var(--ink-mute)", marginTop: 10 }}>
      {item(dot("var(--ink)"), "Passer")}
      {item(dot("var(--tl-eng)", "var(--ink)"), "England")}
      {item(dot("var(--tl-fra)", "var(--ink)"), "France")}
      {item(line("var(--ink)", true), "Ball played")}
      {item(line("var(--accent)"), "Ball that was on")}
    </div>
  );
}

export function TapeDemo() {
  const [sel, setSel] = useState(S.moments[S.moments.length - 1].id);
  const m = S.moments.find((x) => x.id === sel)!;
  const ratio = m.ratio ? `${m.ratio}× the threat` : "threat the played ball didn't add";
  return (
    <Demo>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{S.match.label}</span>
        <span style={{ fontSize: 12.5, color: "var(--ink-mute)" }}>{S.match.tournament_name} {S.match.stage.toLowerCase()}, {S.funnel.with_frame} passes checked, {S.moments.length} to show the players</span>
      </div>
      <div className="tl-grid">
        <div className="tl-col">
          <Panel title={`${m.clock} · ${m.passer}`} note={m.team}>
            <MomentPitch m={m} />
            <Legend />
            <p style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink-soft)", margin: "14px 0 0" }}>
              {m.passer} played {m.complete ? "" : "an unsuccessful ball "}{m.complete ? "into the " : "towards the "}<span style={{ color: "var(--ink)" }}>{m.played.zone}</span>
              {m.recipient && m.complete ? ` to ${m.recipient}` : ""}. A teammate in the <span style={{ color: "var(--accent)", fontWeight: 500 }}>{m.best.zone}</span> was on: {ratio}, with a {pct(m.best.p)} chance of arriving.
            </p>
          </Panel>
        </div>
        <div className="tl-col">
          <Panel title="Moments" note="largest gaps, in match order">
            <div role="group" aria-label="Choose a moment">
              {S.moments.map((x) => (
                <button key={x.id} type="button" className="tl-row" aria-pressed={x.id === sel} onClick={() => setSel(x.id)}>
                  <span style={{ fontFamily: mono, fontSize: 12.5, color: "var(--ink-mute)" }}>{x.clock}</span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 13.5, color: "var(--ink)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x.passer}</span>
                    <span style={{ display: "block", fontSize: 12, color: "var(--ink-mute)" }}>{x.team}, into the {x.best.zone}</span>
                  </span>
                  <span style={{ fontFamily: mono, fontSize: 12, color: "var(--accent)" }}>+{x.gap.toFixed(3)}</span>
                </button>
              ))}
            </div>
          </Panel>
          <Panel title="The decision">
            <div className="tl-kv">
              <span /> <span className="h" style={{ textAlign: "right" }}>Played</span><span className="h" style={{ textAlign: "right", color: "var(--accent)" }}>On</span>
              <span className="k">Chance it arrives</span><span className="v">{pct(m.played.p)}</span><span className="v">{pct(m.best.p)}</span>
              <span className="k">Threat added</span><span className="v">{m.played.gain.toFixed(3)}</span><span className="v">{m.best.gain.toFixed(3)}</span>
              <span className="k">Expected value</span><span className="v">{m.played.ev.toFixed(3)}</span><span className="v">{m.best.ev.toFixed(3)}</span>
            </div>
            {m.norm_fact_ids.length > 0 && (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "0 0 6px" }}>What the memory holds on {m.passer.split(" ").slice(-1)[0]}</p>
                {m.norm_fact_ids.map((id) => (
                  <p key={id} style={{ fontSize: 12.5, lineHeight: 1.5, color: "var(--ink-soft)", margin: "0 0 4px" }}>
                    <span style={{ fontFamily: mono, color: "var(--accent)" }}>[{id}]</span> {factText(id)}
                  </p>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </Demo>
  );
}

export function SquadDemo() {
  const [team, setTeam] = useState<"England" | "France">("England");
  const rows = S.squad.filter((r) => r.team === team && r.norm);
  const max = Math.max(...rows.flatMap((r) => [r.tonight.created, r.norm!.created, r.tonight.left, r.norm!.left]));
  const Bar = ({ tonight, norm }: { tonight: number; norm: number }) => (
    <div style={{ display: "grid", gap: 3, minWidth: 90 }}>
      <div title={`Tonight ${tonight.toFixed(3)}`} style={{ height: 6, borderRadius: 3, width: `${(tonight / max) * 100}%`, minWidth: 2, background: "var(--accent)" }} />
      <div title={`Norm ${norm.toFixed(3)}`} style={{ height: 6, borderRadius: 3, width: `${(norm / max) * 100}%`, minWidth: 2, background: "color-mix(in srgb, var(--ink) 30%, transparent)" }} />
    </div>
  );
  return (
    <Demo>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <Seg label="Team" value={team} onChange={setTeam} options={[{ key: "England", label: "England" }, { key: "France", label: "France" }]} />
        <span style={{ fontSize: 12, color: "var(--ink-mute)", display: "inline-flex", gap: 12, marginLeft: "auto" }}>
          <span><span style={{ display: "inline-block", width: 10, height: 6, borderRadius: 3, background: "var(--accent)", marginRight: 5 }} />Quarter-final</span>
          <span><span style={{ display: "inline-block", width: 10, height: 6, borderRadius: 3, background: "color-mix(in srgb, var(--ink) 30%, transparent)", marginRight: 5 }} />His norm before it</span>
        </span>
      </div>
      <div className="tl-panel" style={{ marginTop: 14, overflowX: "auto" }}>
        <table className="tl-table">
          <thead>
            <tr><th>Player</th><th style={{ textAlign: "right" }}>Mins</th><th>Threat created / 90</th><th>Threat left on the table / 90</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.player}>
                <td style={{ whiteSpace: "nowrap" }}>{r.player}{r.moments.length > 0 && <span style={{ color: "var(--accent)", fontSize: 11, marginLeft: 6 }}>● {r.moments.length === 1 ? "1 moment" : `${r.moments.length} moments`}</span>}</td>
                <td style={{ textAlign: "right", fontFamily: mono, color: "var(--ink-mute)" }}>{r.minutes}</td>
                <td><div style={{ display: "flex", gap: 8, alignItems: "center" }}><Bar tonight={r.tonight.created} norm={r.norm!.created} /><span style={{ fontFamily: mono, fontSize: 11.5, color: "var(--ink-mute)", whiteSpace: "nowrap" }}>{r.tonight.created.toFixed(3)} / {r.norm!.created.toFixed(3)}</span></div></td>
                <td><div style={{ display: "flex", gap: 8, alignItems: "center" }}><Bar tonight={r.tonight.left} norm={r.norm!.left} /><span style={{ fontFamily: mono, fontSize: 11.5, color: "var(--ink-mute)", whiteSpace: "nowrap" }}>{r.tonight.left.toFixed(3)} / {r.norm!.left.toFixed(3)}</span></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Demo>
  );
}
