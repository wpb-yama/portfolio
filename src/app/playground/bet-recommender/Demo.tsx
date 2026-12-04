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
  { key: "model", label: "Full engine", note: "The LightGBM ranker, scoring every candidate on about 30 signals." },
  { key: "rules", label: "Rules only", note: "Hand-tuned preference scores on the same candidates. No learning." },
  { key: "popular", label: "Control group", note: "Everyone sees the same popular picks: the baseline the engine is measured against." },
] as const;
type VariantKey = (typeof VARIANTS)[number]["key"];

const mono = "var(--font-mono), ui-monospace, monospace";
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function parts(iso: string) {
  const [d, t] = iso.split("T");
  const [y, m, day] = d.split("-").map(Number);
  return { wd: DAYS[new Date(Date.UTC(y, m - 1, day)).getUTCDay()], day, mon: MONTHS[m - 1], t };
}
const when = (iso: string) => { const p = parts(iso); return `${p.wd} ${p.t}`; };
const dateLabel = (iso: string) => { const p = parts(iso); return `${p.wd} ${p.day} ${p.mon}, ${p.t}`; };
const pct = (v: number) => `${Math.round(v * 100)}%`;
const BET_TYPE: Record<string, string> = { single: "Singles", acca: "Accas", betbuilder: "Bet builders" };
const ALL_SPORTS = ["Football", "Tennis", "Basketball", "Ice Hockey", "Horse Racing"];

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

// How a pick lines up with what the engine learned from the player's history.
function matches(p: Player, l: Leg) {
  const find = (list: Share[], name: string) => {
    const i = list.findIndex((x) => x.name === name);
    return i < 0 ? null : { rank: i + 1, share: list[i].share };
  };
  const fav = p.favourites.find((f) => l.selection.includes(f.name) || l.event.includes(f.name));
  return [
    { label: "Sport", value: l.sport, hit: find(p.preferences.sports, l.sport) },
    { label: "Competition", value: l.competition, hit: find(p.preferences.competitions, l.competition) },
    { label: "Market", value: l.market, hit: find(p.preferences.markets, l.market) ?? find(p.preferences.markets, `${l.market} (${l.sport})`) },
    ...(p.favourites.length ? [{ label: "Favourite", value: fav?.name ?? "None of theirs", hit: fav ? { rank: 0, share: fav.pct / 100 } : null }] : []),
  ];
}

function Bars({ rows }: { rows: Share[] }) {
  return (
    <div style={{ display: "grid", gap: 6 }}>
      {rows.map((r) => (
        <div key={r.name} className="br-bar">
          <span className="br-bar-label">{r.name}</span>
          <span className="br-bar-track"><span style={{ width: `${r.share * 100}%` }} /></span>
          <span className="br-bar-pct">{pct(r.share)}</span>
        </div>
      ))}
    </div>
  );
}

export default function BetRecommenderDemo() {
  const [pi, setPi] = useState(0);
  const [variant, setVariant] = useState<VariantKey>("model");
  const [sel, setSel] = useState(0);
  const [showJson, setShowJson] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const p = DATA.players[pi];
  const rec = p.recommendations[variant];
  const thin = p.bets_total < 3;
  const leg = rec.singles[Math.min(sel, rec.singles.length - 1)];
  const v = VARIANTS.find((x) => x.key === variant)!;
  const sportNav = useMemo(() => {
    if (variant === "popular") return ALL_SPORTS;
    const known = p.preferences.sports.map((s) => s.name);
    return [...known, ...ALL_SPORTS.filter((s) => !known.includes(s))];
  }, [p, variant]);
  const betTypes = Object.entries(p.ideal_slip.bet_types).map(([k, x]) => ({ name: BET_TYPE[k] ?? k, share: x })).sort((a, b) => b.share - a.share);
  const maxR = Math.max(...(leg?.reasons ?? []).map((r) => Math.abs(r.value)), 0.0001);
  const choosePlayer = (i: number) => { setPi(i); setSel(0); setShowHidden(false); };

  return (
    <div className="br-demo">
      <style>{`
        .br-demo { border: 1px solid var(--line); border-radius: 24px; background: var(--surface); padding: 20px; }
        .br-label { font-size: 12px; color: var(--ink-mute); margin: 0 0 8px; }
        .br-players { display: flex; flex-wrap: wrap; gap: 6px; }
        .br-player { font: inherit; font-size: 13px; padding: 7px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--paper); color: var(--ink-soft); cursor: pointer; }
        .br-player[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
        .br-engine { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-top: 14px; }
        .br-seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; padding: 3px; background: var(--paper); }
        .br-seg button { font: inherit; font-size: 12.5px; border: 0; background: transparent; color: var(--ink-soft); padding: 6px 12px; border-radius: 999px; cursor: pointer; white-space: nowrap; }
        .br-seg button[aria-pressed="true"] { background: var(--accent); color: #fff; }
        .br-stage { display: grid; grid-template-columns: 360px minmax(0, 1fr); gap: 24px; margin-top: 18px; align-items: start; }

        /* The phone: what the player sees */
        .br-phone { position: sticky; top: 96px; border: 8px solid var(--ink); border-radius: 36px; background: var(--paper); overflow: hidden; box-shadow: 0 18px 40px rgba(0,0,0,0.12); }
        .br-screen { height: 640px; overflow-y: auto; scrollbar-width: thin; }
        .br-appbar { position: sticky; top: 0; z-index: 1; background: var(--accent); color: #fff; padding: 14px 16px 12px; }
        .br-appbar small { display: block; font-size: 11px; opacity: 0.8; }
        .br-appbar b { display: block; font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
        .br-sports { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin-top: 10px; }
        .br-sports span { flex: 0 0 auto; font-size: 12px; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,0.16); }
        .br-sports span:first-child { background: #fff; color: var(--accent); font-weight: 600; }
        .br-sec { padding: 14px 14px 4px; }
        .br-sec h5 { font-size: 13px; font-weight: 600; color: var(--ink); margin: 0 0 8px; }
        .br-pick { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 10px; border-radius: 12px; cursor: pointer; }
        .br-pick + .br-pick { margin-top: 2px; }
        .br-pick:hover { background: var(--surface); }
        .br-pick[aria-pressed="true"] { background: color-mix(in srgb, var(--accent) 10%, transparent); box-shadow: inset 0 0 0 1px var(--accent); }
        .br-pick:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
        .br-ev { display: block; font-size: 13.5px; font-weight: 500; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .br-meta { display: block; font-size: 11.5px; color: var(--ink-mute); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
        .br-odds { font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--accent); background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 6px 8px; white-space: nowrap; }
        .br-slips { display: flex; gap: 10px; overflow-x: auto; scrollbar-width: none; padding-bottom: 10px; }
        .br-slip { flex: 0 0 220px; border: 1px solid var(--line); border-radius: 14px; padding: 12px; background: var(--paper); }
        .br-slip ul { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 6px; }
        .br-slip li { font-size: 12px; padding-left: 8px; border-left: 2px solid var(--line); min-width: 0; }
        .br-clip { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* The inspector: what the engine knows */
        .br-side { display: grid; gap: 14px; min-width: 0; }
        .br-card { background: var(--paper); border: 1px solid var(--line); border-radius: 16px; padding: 18px; min-width: 0; }
        .br-card h4 { font-size: 14px; font-weight: 600; color: var(--ink); margin: 0; }
        .br-match { display: grid; grid-template-columns: 92px minmax(0, 1fr) auto; gap: 8px; align-items: center; font-size: 13px; padding: 7px 0; border-top: 1px solid var(--line); }
        .br-match:first-child { border-top: 0; }
        .br-tag { font-size: 11.5px; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
        .br-tag.yes { background: color-mix(in srgb, var(--accent) 12%, transparent); color: var(--accent); }
        .br-tag.no { border: 1px solid var(--line); color: var(--ink-mute); }
        .br-bar { display: grid; grid-template-columns: minmax(0, 46%) minmax(0, 1fr) 44px; align-items: center; gap: 10px; font-size: 13px; }
        .br-bar-label { color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .br-bar-track { height: 6px; border-radius: 4px; background: var(--line); overflow: hidden; }
        .br-bar-track > span { display: block; height: 100%; border-radius: 4px; background: var(--accent); }
        .br-bar-pct { font-family: ${mono}; font-size: 12px; color: var(--ink-mute); text-align: right; }
        .br-stats { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.4fr) minmax(0, 0.8fr); gap: 8px; }
        .br-stat { border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; }
        .br-stat b { display: block; white-space: nowrap; font-family: ${mono}; font-size: 13px; font-weight: 600; color: var(--ink); }
        .br-stat span { font-size: 11.5px; color: var(--ink-mute); }
        .br-chips { display: flex; gap: 6px; flex-wrap: wrap; }
        .br-chip { font-size: 12.5px; padding: 4px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--ink-soft); }
        .br-btn { font: inherit; font-size: 12.5px; padding: 6px 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--surface); color: var(--ink); cursor: pointer; }
        .br-link { font: inherit; font-size: 12.5px; color: var(--accent); background: none; border: 0; padding: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
        .br-json { font-family: ${mono}; font-size: 11.5px; line-height: 1.55; color: var(--ink-soft); background: var(--paper); border: 1px solid var(--line); border-radius: 12px; padding: 14px; max-height: 420px; overflow: auto; margin: 14px 0 0; white-space: pre; }
        @media (max-width: 860px) {
          .br-stage { grid-template-columns: minmax(0, 1fr); }
          .br-phone { position: static; max-width: 380px; width: 100%; justify-self: center; }
          .br-screen { height: 560px; }
          .br-demo { padding: 12px; }
        }
      `}</style>

      {/* Controls: who, and which version of the engine */}
      <p className="br-label">Player</p>
      <div className="br-players" role="group" aria-label="Choose a player">
        {DATA.players.map((pl, i) => (
          <button key={pl.player_id} type="button" className="br-player" aria-pressed={i === pi} onClick={() => choosePlayer(i)}>{pl.persona}</button>
        ))}
      </div>
      <div className="br-engine">
        <div className="br-seg" role="group" aria-label="Which version of the engine">
          {VARIANTS.map((x) => (
            <button key={x.key} type="button" aria-pressed={variant === x.key} onClick={() => { setVariant(x.key); setSel(0); }}>{x.label}</button>
          ))}
        </div>
        <span style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>{v.note}</span>
      </div>

      <div className="br-stage">
        {/* What the player sees */}
        <div className="br-phone" aria-label={`The sportsbook home screen for ${p.persona}`}>
          <div className="br-screen">
            <div className="br-appbar">
              <small>{dateLabel(DATA.now)} · {p.country}</small>
              <b>{variant === "popular" ? "Popular now" : "For you"}</b>
              <div className="br-sports" aria-label={variant === "popular" ? "Sports, default order" : "Sports, ordered by their preference"}>
                {sportNav.map((s) => <span key={s}>{s}</span>)}
              </div>
            </div>

            <div className="br-sec">
              <h5>{variant === "popular" ? "Today's popular picks" : "Top picks for you"}</h5>
              {rec.singles.map((l, i) => (
                <button key={l.item_id} type="button" className="br-pick" aria-pressed={sel === i} onClick={() => setSel(i)}>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span className="br-ev">{l.event}</span>
                    <span className="br-meta"><span style={{ color: "var(--ink)" }}>{l.selection}</span> · {l.market}</span>
                    <span className="br-meta">{l.competition} · {when(l.start)}</span>
                  </span>
                  <span className="br-odds">{l.odds.toFixed(2)}</span>
                </button>
              ))}
            </div>

            {(rec.accas.length > 0 || rec.bet_builders.length > 0) && (
              <div className="br-sec">
                <h5>Ready-made slips</h5>
                <div className="br-slips">
                  {rec.accas.map((a, i) => (
                    <div key={`a${i}`} className="br-slip">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", flex: 1 }}>{a.legs_count}-fold acca</span>
                        <span className="br-odds">{a.combined_odds.toFixed(2)}</span>
                      </div>
                      <ul>{a.legs.map((l) => (
                        <li key={l.item_id}>
                          <span className="br-clip" style={{ color: "var(--ink)" }}>{l.event}</span>
                          <span className="br-clip" style={{ color: "var(--ink-mute)", fontSize: 11 }}>{l.market}: {l.selection}</span>
                        </li>
                      ))}</ul>
                    </div>
                  ))}
                  {rec.bet_builders.map((b, i) => (
                    <div key={`b${i}`} className="br-slip">
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ minWidth: 0, flex: 1 }}>
                          <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>Bet builder</span>
                          <span className="br-clip" style={{ fontSize: 11, color: "var(--ink-mute)" }}>{b.event}</span>
                        </span>
                        <span className="br-odds">{b.combined_odds.toFixed(2)}</span>
                      </div>
                      <ul>{b.legs.map((l) => (
                        <li key={l.item_id}>
                          <span className="br-clip" style={{ color: "var(--ink)" }}>{l.selection}</span>
                          <span className="br-clip" style={{ color: "var(--ink-mute)", fontSize: 11 }}>{l.market}</span>
                        </li>
                      ))}</ul>
                      <p style={{ fontSize: 11, color: "var(--ink-mute)", margin: "8px 0 0" }}>Priced together. Multiplied: {b.naive_odds.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!thin && p.favourites_live.length > 0 && variant !== "popular" && (
              <div className="br-sec" style={{ paddingBottom: 14 }}>
                <h5>Your favourites this week</h5>
                {p.favourites_live.slice(0, 3).map((l) => (
                  <div key={l.item_id} className="br-pick" style={{ cursor: "default" }}>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span className="br-ev">{l.event}</span>
                      <span className="br-meta">{l.competition} · {when(l.start)}</span>
                    </span>
                    <span className="br-odds">{l.odds.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* What the engine knows */}
        <div className="br-side">
          {leg && (
            <section className="br-card" aria-live="polite">
              <p className="br-label" style={{ margin: "0 0 4px" }}>Pick {sel + 1} of {rec.singles.length} · tap another on the phone</p>
              <h4 style={{ fontSize: 16 }}>{leg.event}</h4>
              <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "2px 0 14px" }}>{leg.selection} · {leg.market} at <span style={{ fontFamily: mono, color: "var(--accent)" }}>{leg.odds.toFixed(2)}</span></p>

              <p className="br-label">Against their betting history</p>
              <div>
                {matches(p, leg).map((m) => (
                  <div key={m.label} className="br-match">
                    <span style={{ color: "var(--ink-mute)" }}>{m.label}</span>
                    <span className="br-clip" style={{ color: "var(--ink)" }}>{m.value}</span>
                    {m.hit
                      ? <span className="br-tag yes">{m.hit.rank ? `#${m.hit.rank} · ${pct(m.hit.share)} of bets` : `${pct(m.hit.share)} of bets`}</span>
                      : <span className="br-tag no">{thin ? "no history" : "new to them"}</span>}
                  </div>
                ))}
              </div>

              {variant === "popular" ? (
                <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "14px 0 0" }}>
                  The control group sees this list whoever they are, ranked by popularity. Nothing in it is personal.
                </p>
              ) : leg.reasons && (
                <>
                  <p className="br-label" style={{ marginTop: 16 }}>Why it ranks {sel === 0 ? "first" : `#${sel + 1}`}</p>
                  <div style={{ display: "grid", gap: 6 }}>
                    {leg.reasons.map((r) => (
                      <div key={r.label} className="br-bar">
                        <span className="br-bar-label">{r.label}</span>
                        <span className="br-bar-track"><span style={{ width: `${(Math.max(r.value, 0) / maxR) * 100}%` }} /></span>
                        <span className="br-bar-pct">{r.value > 0 ? "+" : ""}{r.value.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          <section className="br-card">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 8px", marginBottom: 14 }}>
              <h4>What the engine learned</h4>
              <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--ink-mute)" }}>{p.bets_30d} {p.bets_30d === 1 ? "bet" : "bets"} in 30 days · {p.bets_total} in total</span>
            </div>
            {thin ? (
              <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: 0 }}>
                With {p.bets_total === 1 ? "one bet" : `${p.bets_total} bets`}, there&apos;s little to go on. The ranker leans on that bet, on what&apos;s popular in the player&apos;s country and on what&apos;s starting soon.
              </p>
            ) : (
              <div style={{ display: "grid", gap: 16 }}>
                <div><p className="br-label">Sports</p><Bars rows={p.preferences.sports} /></div>
                <div><p className="br-label">Top competitions</p><Bars rows={p.preferences.competitions.slice(0, 3)} /></div>
                <div><p className="br-label">How they bet</p><Bars rows={betTypes} /></div>
                <div className="br-stats">
                  <div className="br-stat"><b>{p.ideal_slip.acca_legs ?? "–"}</b><span>acca legs</span></div>
                  <div className="br-stat"><b>{p.ideal_slip.odds_range[0].toFixed(2)}–{p.ideal_slip.odds_range[1].toFixed(2)}</b><span>usual odds</span></div>
                  <div className="br-stat"><b>{pct(p.ideal_slip.inplay_share)}</b><span>in-play</span></div>
                </div>
                {p.favourites.length > 0 && (
                  <div>
                    <p className="br-label">Favourites</p>
                    <div className="br-chips">
                      {p.favourites.map((f) => <span key={f.name} className="br-chip">{f.name} <span style={{ color: "var(--ink-mute)" }}>{Math.round(f.pct)}%</span></span>)}
                    </div>
                  </div>
                )}
              </div>
            )}
            <div style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 14 }}>
              {showHidden ? (
                <div style={{ display: "grid", gap: 4, fontSize: 13, color: "var(--ink-soft)" }}>
                  <span style={{ color: "var(--ink)", fontWeight: 600 }}>The hidden truth (the engine never sees this)</span>
                  <span>Main style: {p.hidden_profile.archetype}</span>
                  <span>Secondary style: {p.hidden_profile.secondary}</span>
                  <span>Favourites: {p.hidden_profile.favourite_teams.join(", ") || "none"}</span>
                </div>
              ) : (
                <button type="button" className="br-btn" onClick={() => setShowHidden(true)}>Reveal who the simulator made</button>
              )}
            </div>
          </section>
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <button type="button" className="br-link" onClick={() => setShowJson(!showJson)} aria-expanded={showJson}>
          {showJson ? "Hide the example response" : "Show an example API response"}
        </button>
        {showJson && <pre className="br-json">{JSON.stringify(apiResponse(p, variant), null, 2)}</pre>}
      </div>
    </div>
  );
}
