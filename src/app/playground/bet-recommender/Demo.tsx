"use client";

import { useMemo, useState } from "react";
import demo from "@/data/bet-recs/demo.json";

type Reason = { label: string; value: number };
type Leg = {
  item_id: number; event_id: number; event: string; sport: string; competition: string; start: string;
  market: string; selection: string; odds: number; score?: number; reasons?: Reason[];
};
type Acca = { legs: Leg[]; legs_count: number; combined_odds: number };
type BetBuilder = Acca & { event: string; competition: string; start: string; naive_odds: number; true_probability: number };
type Variant = { singles: Leg[]; accas: Acca[]; bet_builders: BetBuilder[] };
type Share = { name: string; share: number };
type Player = {
  player_id: string; persona: string; country: string; site: string; bets_30d: number; bets_total: number;
  hidden_profile: { archetype: string; secondary: string; favourite_teams: string[] };
  preferences: { sports: Share[]; competitions: Share[]; markets: Share[]; inplay_sports: Share[] };
  ideal_slip: { sport_mix: { name: string; slots: number }[]; bet_types: Record<string, number>; acca_legs: number | null; odds_range: [number, number]; inplay_share: number };
  favourites: { name: string; sport: string; pct: number }[];
  favourites_live: (Leg & { team: string })[];
  recommendations: Record<"model" | "rules" | "popular", Variant>;
};

const DATA = demo as unknown as { now: string; players: Player[] };
const VARIANTS = [
  { key: "model", label: "Full engine" },
  { key: "rules", label: "Rules only" },
  { key: "popular", label: "Control group" },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

const mono = "var(--font-mono), ui-monospace, monospace";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function when(iso: string) {
  const [d, t] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${DAYS[wd]} ${t}`;
}
function dateLabel(iso: string) {
  const [d, t] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  const wd = new Date(Date.UTC(y, m - 1, day)).getUTCDay();
  return `${DAYS[wd]} ${day} ${MONTHS[m - 1]}, ${t}`;
}
const pct = (v: number) => `${Math.round(v * 100)}%`;
const BET_TYPE: Record<string, string> = { single: "Single", acca: "Acca", betbuilder: "Bet builder" };

function Bars({ rows, max }: { rows: Share[]; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r.share), 0.0001);
  return (
    <div style={{ display: "grid", gap: 7 }}>
      {rows.map((r) => (
        <div key={r.name} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 44px", alignItems: "center", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</div>
            <div style={{ height: 4, borderRadius: 4, background: "var(--line)", marginTop: 4 }}>
              <div style={{ width: `${(r.share / top) * 100}%`, height: "100%", borderRadius: 4, background: "var(--accent)" }} />
            </div>
          </div>
          <span style={{ fontFamily: mono, fontSize: 12, color: "var(--ink-mute)", textAlign: "right" }}>{pct(r.share)}</span>
        </div>
      ))}
    </div>
  );
}

function Panel({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="br-panel">
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", margin: 0 }}>{title}</h4>
        {note && <span style={{ fontSize: 12, color: "var(--ink-mute)", marginLeft: "auto" }}>{note}</span>}
      </div>
      {children}
    </section>
  );
}

function OddsPill({ odds }: { odds: number }) {
  return <span className="br-odds">{odds.toFixed(2)}</span>;
}

function SingleCard({ leg, rank, open, onToggle }: { leg: Leg; rank: number; open: boolean; onToggle: () => void }) {
  const maxR = Math.max(...(leg.reasons ?? []).map((r) => Math.abs(r.value)), 0.0001);
  return (
    <div className="br-row">
      <button type="button" onClick={onToggle} aria-expanded={open} className="br-rowbtn">
        <span style={{ fontFamily: mono, fontSize: 12, color: "var(--ink-mute)", width: 18 }}>{rank}</span>
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: "block", fontSize: 12, color: "var(--ink-mute)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {leg.competition} · {when(leg.start)}
          </span>
          <span style={{ display: "block", fontSize: 14.5, color: "var(--ink)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{leg.event}</span>
          <span style={{ display: "block", fontSize: 13, color: "var(--ink-soft)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {leg.market}: <span style={{ color: "var(--ink)" }}>{leg.selection}</span>
          </span>
        </span>
        <OddsPill odds={leg.odds} />
      </button>
      {open && leg.reasons && (
        <div style={{ padding: "4px 0 12px 28px", display: "grid", gap: 6 }}>
          <span style={{ fontSize: 12, color: "var(--ink-mute)" }}>Why this pick</span>
          {leg.reasons.map((r) => (
            <div key={r.label} style={{ display: "grid", gridTemplateColumns: "130px minmax(0,1fr) 52px", alignItems: "center", gap: 8, fontSize: 12.5 }}>
              <span style={{ color: "var(--ink-soft)" }}>{r.label}</span>
              <span style={{ height: 6, borderRadius: 4, background: "var(--line)", overflow: "hidden" }}>
                <span style={{ display: "block", height: "100%", width: `${(Math.max(r.value, 0) / maxR) * 100}%`, background: "var(--accent)" }} />
              </span>
              <span style={{ fontFamily: mono, color: "var(--ink-mute)", textAlign: "right" }}>{r.value > 0 ? "+" : ""}{r.value.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SlipCard({ title, sub, legs, odds, extra }: { title: string; sub?: string; legs: Leg[]; odds: number; extra?: React.ReactNode }) {
  return (
    <div className="br-slip">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ minWidth: 0, flex: 1 }}>
          <span style={{ display: "block", fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>{title}</span>
          {sub && <span style={{ display: "block", fontSize: 12, color: "var(--ink-mute)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</span>}
        </span>
        <OddsPill odds={odds} />
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "grid", gap: 8 }}>
        {legs.map((l) => (
          <li key={l.item_id} style={{ fontSize: 12.5, minWidth: 0 }}>
            <span style={{ display: "block", color: "var(--ink)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.selection}</span>
            <span style={{ display: "block", color: "var(--ink-mute)", fontSize: 11.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.market}{title.includes("acca") ? ` · ${l.event}` : ""}</span>
          </li>
        ))}
      </ul>
      {extra}
    </div>
  );
}

function apiResponse(p: Player, v: VariantKey) {
  const r = p.recommendations[v];
  const leg = (l: Leg) => ({ sport: l.sport, competition: l.competition, event_id: l.event_id, event: l.event, market: l.market, selection_id: l.item_id, selection: l.selection, odds: l.odds, starts_at: l.start });
  return {
    example_request: `GET /picks?player=${p.player_id}&variant=${v}`,
    player: { id: p.player_id, country: p.country, site: p.site, holdout: v === "popular" },
    singles: r.singles.map((l, i) => ({ rank: i + 1, score: l.score, ...leg(l) })),
    accas: r.accas.map((a) => ({ legs: a.legs_count, price: a.combined_odds, selections: a.legs.map(leg) })),
    bet_builders: r.bet_builders.map((b) => ({ event: b.event, legs: b.legs_count, price: b.combined_odds, selections: b.legs.map(leg) })),
  };
}

export default function BetRecommenderDemo() {
  const [pi, setPi] = useState(0);
  const [variant, setVariant] = useState<VariantKey>("model");
  const [open, setOpen] = useState<number | null>(0);
  const [showJson, setShowJson] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const p = DATA.players[pi];
  const rec = p.recommendations[variant];
  const thin = p.bets_total < 3;
  const sportNav = useMemo(() => {
    const all = ["Football", "Tennis", "Basketball", "Ice Hockey", "Horse Racing"];
    if (variant === "popular") return all;
    const known = p.preferences.sports.map((s) => s.name);
    return [...known, ...all.filter((s) => !known.includes(s))];
  }, [p, variant]);

  return (
    <div className="br-demo">
      <style>{`
        .br-demo { --br-gap: 14px; border: 1px solid var(--line); border-radius: 24px; background: var(--surface); padding: 18px; }
        .br-tabs { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
        .br-tab { flex: 0 0 auto; font: inherit; font-size: 13px; padding: 7px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--paper); color: var(--ink-soft); cursor: pointer; }
        .br-tab[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
        .br-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; padding: 3px; background: var(--paper); }
        .br-seg button { font: inherit; font-size: 12.5px; border: 0; background: transparent; color: var(--ink-soft); padding: 6px 11px; border-radius: 999px; cursor: pointer; }
        .br-seg button[aria-pressed="true"] { background: var(--accent); color: #fff; }
        .br-grid { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.25fr); gap: var(--br-gap); margin-top: 14px; }
        .br-col { display: grid; gap: var(--br-gap); align-content: start; min-width: 0; }
        .br-panel { background: var(--paper); border: 1px solid var(--line); border-radius: 16px; padding: 16px; min-width: 0; }
        .br-row + .br-row { border-top: 1px solid var(--line); }
        .br-rowbtn { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 0; cursor: pointer; }
        .br-rowbtn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 8px; }
        .br-odds { font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--accent); border: 1px solid var(--line); border-radius: 8px; padding: 5px 8px; background: var(--surface); white-space: nowrap; }
        .br-slips { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
        .br-slip { border: 1px solid var(--line); border-radius: 12px; padding: 12px; min-width: 0; }
        .br-chips { display: flex; gap: 6px; flex-wrap: wrap; }
        .br-chip { font-size: 12.5px; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-soft); }
        .br-chip.is-top { border-color: var(--accent); color: var(--accent); }
        .br-kv { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; font-size: 13px; }
        .br-kv dt { color: var(--ink-mute); } .br-kv dd { margin: 0; color: var(--ink); text-align: right; }
        .br-json { font-family: ${mono}; font-size: 11.5px; line-height: 1.55; color: var(--ink-soft); background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 14px; max-height: 420px; overflow: auto; margin: 14px 0 0; white-space: pre; }
        .br-link { font: inherit; font-size: 12.5px; color: var(--accent); background: none; border: 0; padding: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        @media (max-width: 760px) { .br-grid { grid-template-columns: minmax(0, 1fr); } .br-slips { grid-template-columns: minmax(0, 1fr); } .br-demo { padding: 12px; } }
      `}</style>

      <div className="br-tabs" role="group" aria-label="Choose a player">
        {DATA.players.map((pl, i) => (
          <button key={pl.player_id} type="button" className="br-tab" aria-pressed={i === pi} onClick={() => { setPi(i); setOpen(0); setShowHidden(false); }}>
            {pl.persona}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 12 }}>
        <div className="br-seg" role="group" aria-label="Which version of the engine">
          {VARIANTS.map((v) => (
            <button key={v.key} type="button" aria-pressed={variant === v.key} onClick={() => setVariant(v.key)}>{v.label}</button>
          ))}
        </div>
        <span style={{ fontSize: 12, color: "var(--ink-mute)", marginLeft: "auto" }}>Snapshot: {dateLabel(DATA.now)}</span>
      </div>

      <div className="br-grid">
        <div className="br-col">
          <Panel title="What the engine learned" note={`${p.player_id} · ${p.country}`}>
            <dl className="br-kv" style={{ margin: "0 0 14px" }}>
              <dt>Bets in the last 30 days</dt><dd>{p.bets_30d}</dd>
              <dt>Bets in total</dt><dd>{p.bets_total}</dd>
            </dl>
            {thin && (
              <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "0 0 14px" }}>
                With {p.bets_total === 1 ? "one bet" : `${p.bets_total} bets`}, there&apos;s little to go on. The ranker leans on that bet, on what&apos;s popular in the player&apos;s country and on what&apos;s starting soon.
              </p>
            )}
            {p.preferences.sports.length > 0 && (
              <div style={{ display: "grid", gap: 16 }}>
                <div><p className="br-sub">Sports</p><Bars rows={p.preferences.sports} max={1} /></div>
                <div><p className="br-sub">Competitions</p><Bars rows={p.preferences.competitions.slice(0, 4)} /></div>
                <div><p className="br-sub">Markets</p><Bars rows={p.preferences.markets.slice(0, 4)} /></div>
              </div>
            )}
            <style>{`.br-sub { font-size: 12px; color: var(--ink-mute); margin: 0 0 8px; }`}</style>
          </Panel>
          {!thin && <Panel title="Ideal slip">
            <dl className="br-kv" style={{ margin: 0 }}>
              <dt>Bet types</dt>
              <dd>{Object.entries(p.ideal_slip.bet_types).map(([k, v]) => `${BET_TYPE[k] ?? k} ${pct(v)}`).join(" · ") || "–"}</dd>
              <dt>Usual acca size</dt><dd>{p.ideal_slip.acca_legs ? `${p.ideal_slip.acca_legs} legs` : "–"}</dd>
              <dt>Comfortable odds</dt><dd>{p.bets_total ? `${p.ideal_slip.odds_range[0].toFixed(2)} to ${p.ideal_slip.odds_range[1].toFixed(2)}` : "–"}</dd>
              <dt>In-play</dt><dd>{pct(p.ideal_slip.inplay_share)}</dd>
              <dt>Top 10 by sport</dt>
              <dd>{p.ideal_slip.sport_mix.length ? p.ideal_slip.sport_mix.map((s) => `${s.name} ${s.slots}`).join(" · ") : "Open"}</dd>
            </dl>
          </Panel>}
          {!thin && p.favourites.length > 0 && (
            <Panel title="Favourites">
              <div style={{ display: "grid", gap: 6 }}>
                {p.favourites.map((f) => (
                  <div key={f.name} style={{ display: "flex", fontSize: 13 }}>
                    <span style={{ color: "var(--ink)" }}>{f.name}</span>
                    <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: 12, color: "var(--ink-mute)" }}>in {Math.round(f.pct)}% of bets</span>
                  </div>
                ))}
              </div>
            </Panel>
          )}
          <Panel title="The hidden truth">
            <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "0 0 8px" }}>The simulator knows who this player really is. The engine never sees it.</p>
            {showHidden ? (
              <dl className="br-kv" style={{ margin: 0 }}>
                <dt>Main style</dt><dd>{p.hidden_profile.archetype}</dd>
                <dt>Secondary style</dt><dd>{p.hidden_profile.secondary}</dd>
                <dt>Favourite teams</dt><dd>{p.hidden_profile.favourite_teams.join(", ") || "None"}</dd>
              </dl>
            ) : (
              <button type="button" className="br-link" onClick={() => setShowHidden(true)}>Reveal</button>
            )}
          </Panel>
        </div>

        <div className="br-col">
          <Panel title="Sports" note={variant === "popular" ? "Default order" : "Ordered by preference"}>
            <div className="br-chips">
              {sportNav.map((s, i) => <span key={s} className={`br-chip${i === 0 && variant !== "popular" ? " is-top" : ""}`}>{s}</span>)}
            </div>
          </Panel>
          <Panel title={variant === "popular" ? "Popular now" : "Recommended for you"} note={variant === "model" ? "Tap a pick to see why" : undefined}>
            {rec.singles.map((l, i) => (
              <SingleCard key={l.item_id} leg={l} rank={i + 1} open={open === i && variant !== "popular"} onToggle={() => setOpen(open === i ? null : i)} />
            ))}
          </Panel>
          {(rec.accas.length > 0 || rec.bet_builders.length > 0) && (
            <Panel title="Ready-made slips">
              <div className="br-slips">
                {rec.accas.map((a, i) => <SlipCard key={`a${i}`} title={`${a.legs_count}-fold acca`} legs={a.legs} odds={a.combined_odds} />)}
                {rec.bet_builders.map((b, i) => (
                  <SlipCard key={`b${i}`} title="Bet builder" sub={b.event} legs={b.legs} odds={b.combined_odds}
                    extra={<p style={{ fontSize: 11.5, color: "var(--ink-mute)", margin: "10px 0 0" }}>Multiplying the legs would give {b.naive_odds.toFixed(2)}</p>} />
                ))}
              </div>
            </Panel>
          )}
          {!thin && p.favourites_live.length > 0 && variant !== "popular" && (
            <Panel title="Your teams this week">
              {p.favourites_live.map((l) => (
                <div key={l.item_id} className="br-row" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0" }}>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: "block", fontSize: 12, color: "var(--ink-mute)" }}>{l.competition} · {when(l.start)}</span>
                    <span style={{ display: "block", fontSize: 14, color: "var(--ink)", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.event}</span>
                    <span style={{ display: "block", fontSize: 13, color: "var(--ink-soft)" }}>{l.market}: <span style={{ color: "var(--ink)" }}>{l.selection}</span></span>
                  </span>
                  <OddsPill odds={l.odds} />
                </div>
              ))}
            </Panel>
          )}
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        <button type="button" className="br-link" onClick={() => setShowJson(!showJson)} aria-expanded={showJson}>
          {showJson ? "Hide the example response" : "Show an example API response"}
        </button>
        {showJson && <pre className="br-json">{JSON.stringify(apiResponse(p, variant), null, 2)}</pre>}
      </div>
    </div>
  );
}
