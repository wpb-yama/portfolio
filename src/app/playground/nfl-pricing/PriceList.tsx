"use client";

import { useState } from "react";
import demo from "@/data/nfl-pricing/demo.json";

type Rung = { line: number; is_main: boolean; home?: number; over?: number };
type Prop = {
  player: string; team: string; market: string; line: number; p: number; p_model: number;
  source: string; actual: number | null; listable: boolean;
};
type Game = {
  game_id: string; home: string; away: string; kickoff_utc: string; home_score: number; away_score: number;
  market_spread: number; market_total: number; moneyline: { home: number; away: number; tie: number };
  spread: Rung[]; total: Rung[]; props: Prop[];
};

const DATA = demo as unknown as { week: number; games: Game[] };
const mono = "var(--font-mono), ui-monospace, monospace";
const MARKET: Record<string, string> = {
  pass_yds: "Passing yards", rush_yds: "Rushing yards", rec_yds: "Receiving yards",
  receptions: "Receptions", anytime_td: "Anytime TD",
};
const ORDER = ["pass_yds", "rush_yds", "rec_yds", "receptions", "anytime_td"];
const SOURCE: Record<string, string> = { "ml+sim+claude": "ML + sim + Claude", "ml+sim": "ML + sim", ml: "ML" };
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const odds = (v: number) => (1 / v).toFixed(2);
const signed = (v: number) => (v > 0 ? `+${v}` : `${v}`);

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "14px 16px", background: "var(--paper, transparent)" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: 0 }}>{title}</h4>
        {note && <span style={{ fontSize: 12, color: "var(--ink-mute)", marginLeft: "auto" }}>{note}</span>}
      </div>
      {children}
    </section>
  );
}

function Result({ won, show }: { won: boolean | null; show: boolean }) {
  if (!show || won === null) return <span />;
  return (
    <span style={{ fontFamily: mono, fontSize: 11, color: won ? "var(--accent)" : "var(--ink-mute)", textAlign: "right" }}>
      {won ? "won" : "lost"}
    </span>
  );
}

function Ladder({ rungs, label, prob, won, show }: {
  rungs: Rung[]; label: (r: Rung) => string; prob: (r: Rung) => number; won: (r: Rung) => boolean | null; show: boolean;
}) {
  return (
    <div style={{ display: "grid", gap: 4 }}>
      {rungs.map((r) => (
        <div key={r.line} style={{
          display: "grid", gridTemplateColumns: "minmax(0,1fr) 120px 56px 40px", alignItems: "center", gap: 8,
          fontSize: 13, padding: "3px 6px", borderRadius: 6,
          background: r.is_main ? "color-mix(in srgb, var(--accent) 10%, transparent)" : undefined,
        }}>
          <span style={{ color: "var(--ink)" }}>{label(r)}{r.is_main && <span style={{ color: "var(--ink-mute)", fontSize: 11 }}> · main</span>}</span>
          <span style={{ height: 6, borderRadius: 4, background: "var(--line)", overflow: "hidden" }}>
            <span style={{ display: "block", height: "100%", width: `${prob(r) * 100}%`, background: "var(--accent)" }} />
          </span>
          <span style={{ fontFamily: mono, color: "var(--ink-soft)", textAlign: "right" }}>{pct(prob(r))}</span>
          <Result won={won(r)} show={show} />
        </div>
      ))}
    </div>
  );
}

export default function PriceList() {
  const [gi, setGi] = useState(0);
  const [show, setShow] = useState(false);
  const g = DATA.games[gi];
  const margin = g.home_score - g.away_score;
  const totalPts = g.home_score + g.away_score;
  // half-point lines only: whole numbers also carry a push, which the ladder would hide
  const spread = g.spread.filter((r) => !Number.isInteger(r.line));
  const total = g.total.filter((r) => !Number.isInteger(r.line));
  const props = [...g.props].sort((a, b) => ORDER.indexOf(a.market) - ORDER.indexOf(b.market));

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} role="tablist" aria-label={`Week ${DATA.week} games`}>
        {DATA.games.map((x, i) => (
          <button key={x.game_id} type="button" role="tab" aria-selected={i === gi} onClick={() => setGi(i)}
            style={{
              fontFamily: mono, fontSize: 12, padding: "5px 9px", borderRadius: 999, cursor: "pointer",
              border: `1px solid ${i === gi ? "var(--accent)" : "var(--line)"}`,
              background: i === gi ? "var(--accent)" : "transparent", color: i === gi ? "#fff" : "var(--ink-soft)",
            }}>
            {x.away} @ {x.home}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontSize: 15, color: "var(--ink)", fontWeight: 500 }}>
          {g.away} @ {g.home}
          <span style={{ color: "var(--ink-mute)", fontWeight: 400 }}>
            {" "}· market line {g.home} {signed(-g.market_spread)}, total {g.market_total}
          </span>
        </span>
        <label style={{ marginLeft: "auto", fontSize: 13, color: "var(--ink-soft)", display: "flex", gap: 6, alignItems: "center", cursor: "pointer" }}>
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
          Show what happened{show && <span style={{ fontFamily: mono, color: "var(--ink)" }}> {g.away} {g.away_score}, {g.home} {g.home_score}</span>}
        </label>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12 }}>
        <Panel title="Moneyline" note="probability · fair odds">
          {(["home", "away", "tie"] as const).map((k) => {
            const won = k === "home" ? margin > 0 : k === "away" ? margin < 0 : margin === 0;
            return (
              <div key={k} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 56px 48px 40px", gap: 8, fontSize: 13, padding: "3px 0" }}>
                <span style={{ color: "var(--ink)" }}>{k === "tie" ? "Tie" : g[k]}</span>
                <span style={{ fontFamily: mono, color: "var(--ink-soft)", textAlign: "right" }}>{pct(g.moneyline[k])}</span>
                <span style={{ fontFamily: mono, color: "var(--ink-mute)", textAlign: "right" }}>{odds(g.moneyline[k])}</span>
                <Result won={won} show={show} />
              </div>
            );
          })}
        </Panel>
        <Panel title="Spread" note={`P(${g.home} covers)`}>
          <Ladder rungs={spread} show={show} label={(r) => `${g.home} ${signed(r.line)}`} prob={(r) => r.home!}
            won={(r) => margin + r.line > 0} />
        </Panel>
        <Panel title="Total points" note="P(over)">
          <Ladder rungs={total} show={show} label={(r) => `Over ${r.line}`} prob={(r) => r.over!}
            won={(r) => totalPts > r.line} />
        </Panel>
      </div>

      <Panel title="Player props" note="main line · final price vs ML model alone">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ color: "var(--ink-mute)", fontSize: 12, textAlign: "left" }}>
                <th style={{ fontWeight: 400, padding: "4px 6px" }}>Player</th>
                <th style={{ fontWeight: 400, padding: "4px 6px" }}>Market</th>
                <th style={{ fontWeight: 400, padding: "4px 6px", textAlign: "right" }}>Line</th>
                <th style={{ fontWeight: 400, padding: "4px 6px", textAlign: "right" }}>P(over)</th>
                <th style={{ fontWeight: 400, padding: "4px 6px", textAlign: "right" }}>ML alone</th>
                <th style={{ fontWeight: 400, padding: "4px 6px" }}>Source</th>
                {show && <th style={{ fontWeight: 400, padding: "4px 6px", textAlign: "right" }}>Actual</th>}
              </tr>
            </thead>
            <tbody>
              {props.map((p) => {
                const td = p.market === "anytime_td";
                const won = p.actual === null ? null : td ? p.actual >= 1 : p.actual > p.line;
                return (
                  <tr key={`${p.market}-${p.player}`} style={{ borderTop: "1px solid var(--line)", opacity: p.listable ? 1 : 0.55 }}>
                    <td style={{ padding: "5px 6px", color: "var(--ink)" }}>{p.player} <span style={{ color: "var(--ink-mute)", fontSize: 11 }}>{p.team}</span></td>
                    <td style={{ padding: "5px 6px", color: "var(--ink-soft)" }}>{MARKET[p.market]}</td>
                    <td style={{ padding: "5px 6px", fontFamily: mono, textAlign: "right", color: "var(--ink-soft)" }}>{td ? "—" : p.line}</td>
                    <td style={{ padding: "5px 6px", fontFamily: mono, textAlign: "right", color: "var(--ink)" }}>{pct(p.p)}</td>
                    <td style={{ padding: "5px 6px", fontFamily: mono, textAlign: "right", color: "var(--ink-mute)" }}>{pct(p.p_model)}</td>
                    <td style={{ padding: "5px 6px", color: "var(--ink-mute)", fontSize: 12 }}>{SOURCE[p.source] ?? p.source}</td>
                    {show && (
                      <td style={{ padding: "5px 6px", fontFamily: mono, textAlign: "right", color: won ? "var(--accent)" : "var(--ink-mute)" }}>
                        {p.actual === null ? "—" : td ? (p.actual >= 1 ? "scored" : "no") : p.actual}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
