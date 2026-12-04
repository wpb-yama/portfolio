"use client";

import { useState } from "react";

// A difference per row with its 95% range, around a zero line (log loss by default; `scale`/`dp` for e.g. points).
// Filled dot: the range excludes zero. Hollow dot: it includes zero. `left`/`right` say which way is better.
type Row = { label: string; est: number; lo: number; hi: number; n?: string };

const mono = "var(--font-mono), ui-monospace, monospace";

export default function IntervalChart({ title, rows: raw, left, right, scale = 1, dp = 3 }: {
  title: string; rows: Row[]; left: string; right: string; scale?: number; dp?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const fmt = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(dp)}`;
  const rows = raw.map((r) => ({ ...r, est: r.est * scale, lo: r.lo * scale, hi: r.hi * scale }));
  // Symmetric domain around zero, padded to a tidy step.
  const span = Math.max(...rows.flatMap((r) => [Math.abs(r.lo), Math.abs(r.hi)]));
  const raw10 = Math.pow(10, Math.floor(Math.log10(span / 3)));
  const step = [1, 2, 5, 10].map((k) => k * raw10).find((st) => span / st <= 3.2)!;
  const max = Math.ceil((span * 1.08) / step) * step;
  const ticks: number[] = [];
  for (let t = -max; t <= max + 1e-9; t += step) ticks.push(Math.round(t / step) * step);
  const x = (v: number) => `${((v + max) / (2 * max)) * 100}%`;
  const ROW = 36;

  return (
    <figure style={{ margin: "8px 0 32px", border: "1px solid var(--line)", borderRadius: 20, padding: "20px 24px 16px", background: "var(--paper)" }}>
      <figcaption style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 16px", margin: "0 0 14px" }}>
        <span style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>{title}</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 14, fontSize: 12, color: "var(--ink-mute)" }}>
          <span><Dot filled /> range excludes zero</span>
          <span><Dot /> includes zero</span>
        </span>
      </figcaption>

      <div className="ic-grid" style={{ display: "grid", gridTemplateColumns: "minmax(96px, 150px) minmax(0, 1fr)", columnGap: 16 }}>
        <style>{`@media (max-width: 560px) { .ic-grid { grid-template-columns: 84px minmax(0,1fr) !important; column-gap: 10px !important; } .ic-lab { font-size: 12px !important; } .ic-minor { display: none; } }`}</style>
        {/* labels */}
        <div>
          {rows.map((r, i) => (
            <div key={r.label} className="ic-lab" style={{ height: ROW, display: "flex", alignItems: "center", fontSize: 13, color: hover === i ? "var(--ink)" : "var(--ink-soft)" }}>{r.label}</div>
          ))}
        </div>
        {/* plot */}
        <div style={{ position: "relative", height: rows.length * ROW }}>
          {ticks.map((t) => (
            <span key={t} style={{ position: "absolute", top: 0, bottom: 0, left: x(t), width: 1, background: t === 0 ? "var(--ink-mute)" : "var(--line)", opacity: t === 0 ? 0.8 : 0.6 }} />
          ))}
          {rows.map((r, i) => {
            const excl = r.hi < 0 || r.lo > 0;
            return (
              <div key={r.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)}
                style={{ position: "absolute", left: 0, right: 0, top: i * ROW, height: ROW, cursor: "default", background: hover === i ? "color-mix(in srgb, var(--accent) 6%, transparent)" : undefined, borderRadius: 6 }}>
                <span style={{ position: "absolute", top: ROW / 2 - 1, height: 2, borderRadius: 2, left: x(r.lo), width: `calc(${x(r.hi)} - ${x(r.lo)})`, background: "var(--accent)" }} />
                <span style={{
                  position: "absolute", top: ROW / 2 - 5, left: `calc(${x(r.est)} - 5px)`, width: 10, height: 10, borderRadius: 999,
                  background: excl ? "var(--accent)" : "var(--paper)", border: "2px solid var(--accent)", boxSizing: "border-box",
                  boxShadow: "0 0 0 2px var(--paper)",
                }} />
                {hover === i && (
                  <span role="tooltip" style={{
                    position: "absolute", zIndex: 2, bottom: ROW - 2, left: x(r.est), transform: "translateX(-50%)", whiteSpace: "nowrap",
                    background: "var(--ink)", color: "var(--paper)", borderRadius: 8, padding: "6px 10px", fontSize: 12, pointerEvents: "none",
                  }}>
                    <span style={{ fontFamily: mono }}>{fmt(r.est)}</span> <span style={{ opacity: 0.7 }}>({fmt(r.lo)} to {fmt(r.hi)})</span>
                    {r.n && <span style={{ opacity: 0.7 }}> · {r.n}</span>}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        {/* axis */}
        <div />
        <div style={{ borderTop: "1px solid var(--line)" }}>
          <div style={{ position: "relative", height: 18 }}>
            {ticks.map((t, i) => (
              // On phones only the ends and zero keep a label.
              <span key={t} className={t === 0 || i === 0 || i === ticks.length - 1 ? undefined : "ic-minor"}
                style={{ position: "absolute", top: 4, left: x(t), transform: i === 0 ? "none" : i === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)", fontFamily: mono, fontSize: 10.5, color: "var(--ink-mute)", whiteSpace: "nowrap" }}>
                {t === 0 ? "0" : fmt(t)}
              </span>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 4, fontSize: 11.5, color: "var(--ink-mute)" }}>
            <span>← {left}</span><span style={{ textAlign: "right" }}>{right} →</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

function Dot({ filled = false }: { filled?: boolean }) {
  return (
    <span aria-hidden style={{
      display: "inline-block", width: 9, height: 9, borderRadius: 999, verticalAlign: "-1px", marginRight: 4,
      background: filled ? "var(--accent)" : "transparent", border: "2px solid var(--accent)", boxSizing: "border-box",
    }} />
  );
}
