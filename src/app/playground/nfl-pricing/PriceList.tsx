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
const SOURCE: Record<string, string> = { "ml+sim+claude": "ML + sim + Claude", "ml+sim": "ML + sim", ml: "ML only" };
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");
const kickoff = (utc: string) =>
  new Date(utc.replace(" ", "T") + "Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

const panel: React.CSSProperties = { border: "1px solid var(--line)", borderRadius: 14, padding: "16px 18px", background: "var(--paper)", minWidth: 0 };
const head: React.CSSProperties = { display: "flex", alignItems: "baseline", gap: 8, margin: "0 0 12px" };
const h4: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: 0 };
const note: React.CSSProperties = { fontSize: 12, color: "var(--ink-mute)", marginLeft: "auto", whiteSpace: "nowrap" };

// ✓ / ✗ once results are shown; an empty cell keeps the columns aligned otherwise.
function Mark({ won, show }: { won: boolean | null; show: boolean }) {
  if (!show || won === null) return <span />;
  return (
    <span aria-label={won ? "won" : "lost"} style={{ fontSize: 12, textAlign: "right", color: won ? "var(--accent)" : "var(--ink-mute)" }}>
      {won ? "✓" : "✗"}
    </span>
  );
}

function Ladder({ title, sub, rungs, label, prob, won, show }: {
  title: string; sub: string; rungs: Rung[]; label: (r: Rung) => string; prob: (r: Rung) => number;
  won: (r: Rung) => boolean; show: boolean;
}) {
  return (
    <section style={panel}>
      <div style={head}><h4 style={h4}>{title}</h4><span style={note}>{sub}</span></div>
      <div style={{ display: "grid", gap: 2 }}>
        {rungs.map((r) => (
          <div key={r.line} style={{
            display: "grid", gridTemplateColumns: "76px minmax(0,1fr) 50px 14px", alignItems: "center", gap: 10,
            fontSize: 13, padding: "5px 8px", borderRadius: 8,
            background: r.is_main ? "color-mix(in srgb, var(--accent) 10%, transparent)" : undefined,
          }}>
            <span style={{ fontFamily: mono, whiteSpace: "nowrap", color: "var(--ink)", fontWeight: r.is_main ? 600 : 400 }}>{label(r)}</span>
            <span style={{ height: 6, borderRadius: 4, background: "var(--line)", overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${prob(r) * 100}%`, background: "var(--accent)", opacity: r.is_main ? 1 : 0.55 }} />
            </span>
            <span style={{ fontFamily: mono, textAlign: "right", color: r.is_main ? "var(--ink)" : "var(--ink-soft)" }}>{pct(prob(r))}</span>
            <Mark won={won(r)} show={show} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function PriceList() {
  const [gi, setGi] = useState(0);
  const [show, setShow] = useState(false);
  const g = DATA.games[gi];
  const margin = g.home_score - g.away_score;
  const totalPts = g.home_score + g.away_score;
  // Half-point lines only (whole numbers carry a push), kept to three either side of the market's line.
  const near = (rs: Rung[]) => {
    const half = rs.filter((r) => !Number.isInteger(r.line));
    const m = Math.max(0, half.findIndex((r) => r.is_main));
    return half.slice(Math.max(0, m - 3), m + 4);
  };
  const ml = g.moneyline;
  const winner = margin > 0 ? "home" : margin < 0 ? "away" : "tie";
  const groups = ORDER.map((m) => ({ market: m, props: g.props.filter((p) => p.market === m) })).filter((x) => x.props.length);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Game picker */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} role="tablist" aria-label={`Week ${DATA.week} games`}>
        {DATA.games.map((x, i) => (
          <button key={x.game_id} type="button" role="tab" aria-selected={i === gi} onClick={() => setGi(i)}
            style={{
              fontFamily: mono, fontSize: 12, padding: "5px 10px", borderRadius: 999, cursor: "pointer",
              border: `1px solid ${i === gi ? "var(--accent)" : "var(--line)"}`,
              background: i === gi ? "var(--accent)" : "transparent", color: i === gi ? "#fff" : "var(--ink-soft)",
            }}>
            {x.away} @ {x.home}
          </button>
        ))}
      </div>

      {/* Game header: matchup, the market's lines, and the result toggle */}
      <div style={{ ...panel, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 24px" }}>
        <div>
          <p style={{ fontSize: 20, fontWeight: 600, color: "var(--ink)", margin: 0, letterSpacing: "-0.01em" }}>
            {g.away} <span style={{ color: "var(--ink-mute)", fontWeight: 400 }}>at</span> {g.home}
          </p>
          <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "2px 0 0" }}>
            Week {DATA.week} · {kickoff(g.kickoff_utc)} · market line {g.home} {signed(-g.market_spread)}, total {g.market_total}
          </p>
        </div>
        <button type="button" aria-pressed={show} onClick={() => setShow((s) => !s)}
          style={{
            marginLeft: "auto", fontSize: 13, padding: "8px 14px", borderRadius: 999, cursor: "pointer",
            border: `1px solid ${show ? "var(--accent)" : "var(--line)"}`, background: show ? "color-mix(in srgb, var(--accent) 10%, transparent)" : "transparent",
            color: "var(--ink)", whiteSpace: "nowrap",
          }}>
          {show
            ? <>Final: <span style={{ fontFamily: mono }}>{g.away} {g.away_score} – {g.home_score} {g.home}</span></>
            : "Show what happened"}
        </button>
      </div>

      {/* Moneyline: one split bar, away on the left, home on the right */}
      <section style={panel}>
        <div style={head}><h4 style={h4}>Moneyline</h4><span style={note}>chance of winning</span></div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, margin: "0 0 8px" }}>
          <span style={{ color: "var(--ink)" }}>
            {g.away} <span style={{ fontFamily: mono }}>{pct(ml.away)}</span>
            {show && winner === "away" && <span style={{ color: "var(--accent)" }}> ✓</span>}
          </span>
          <span style={{ color: "var(--ink-mute)", fontSize: 12 }}>tie {pct(ml.tie)}</span>
          <span style={{ color: "var(--ink)" }}>
            {show && winner === "home" && <span style={{ color: "var(--accent)" }}>✓ </span>}
            <span style={{ fontFamily: mono }}>{pct(ml.home)}</span> {g.home}
          </span>
        </div>
        <div style={{ display: "flex", height: 10, borderRadius: 6, overflow: "hidden", background: "var(--line)" }}>
          <span style={{ width: `${ml.away * 100}%`, background: "var(--ink-mute)" }} />
          <span style={{ width: `${ml.tie * 100}%` }} />
          <span style={{ width: `${ml.home * 100}%`, background: "var(--accent)" }} />
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <Ladder title="Spread" sub={`chance ${g.home} covers`} rungs={near(g.spread)} show={show}
          label={(r) => `${g.home} ${signed(r.line)}`} prob={(r) => r.home!} won={(r) => margin + r.line > 0} />
        <Ladder title="Total points" sub="chance of the over" rungs={near(g.total)} show={show}
          label={(r) => `Over ${r.line}`} prob={(r) => r.over!} won={(r) => totalPts > r.line} />
      </div>

      {/* Player props, one card per market */}
      <div>
        <p style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: "8px 0 4px" }}>Player props</p>
        <p style={{ fontSize: 13, color: "var(--ink-mute)", margin: "0 0 12px" }}>
          Each line is set where the over is closest to even money, so the line itself is the prediction.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
          {groups.map(({ market, props }) => {
            const td = market === "anytime_td";
            return (
              <section key={market} style={panel}>
                <div style={head}><h4 style={h4}>{MARKET[market]}</h4><span style={note}>{SOURCE[props[0].source] ?? props[0].source}</span></div>
                <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 62px 62px" + (show ? " 54px" : ""), fontSize: 13 }}>
                  <span style={{ fontSize: 11, color: "var(--ink-mute)" }}>Player</span>
                  <span style={{ fontSize: 11, color: "var(--ink-mute)", textAlign: "right" }}>{td ? "" : "Line"}</span>
                  <span style={{ fontSize: 11, color: "var(--ink-mute)", textAlign: "right" }}>{td ? "Scores" : "Over"}</span>
                  {show && <span style={{ fontSize: 11, color: "var(--ink-mute)", textAlign: "right" }}>Actual</span>}
                  {props.map((p) => {
                    const won = p.actual === null ? null : td ? p.actual >= 1 : p.actual > p.line;
                    const cell: React.CSSProperties = { padding: "6px 0", borderTop: "1px solid var(--line)", opacity: p.listable ? 1 : 0.45 };
                    return (
                      <div key={p.player} style={{ display: "contents" }}>
                        <span style={{ ...cell, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {p.player} <span style={{ color: "var(--ink-mute)", fontSize: 11 }}>{p.team}</span>
                        </span>
                        <span style={{ ...cell, fontFamily: mono, textAlign: "right", color: "var(--ink)", fontWeight: 600 }}>{td ? "" : p.line}</span>
                        <span style={{ ...cell, fontFamily: mono, textAlign: "right", color: "var(--ink-soft)" }}>{pct(p.p)}</span>
                        {show && (
                          <span style={{ ...cell, fontFamily: mono, textAlign: "right", color: won ? "var(--accent)" : "var(--ink-mute)" }}>
                            {p.actual === null ? "—" : td ? (p.actual >= 1 ? "yes" : "no") : p.actual}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
