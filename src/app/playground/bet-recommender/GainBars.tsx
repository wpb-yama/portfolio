// Share of the ranker's total gain per signal group: one horizontal bar each, labelled directly.
const mono = "var(--font-mono), ui-monospace, monospace";

export default function GainBars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(...rows.map(([, v]) => v));
  return (
    <figure style={{ margin: "8px 0 32px", border: "1px solid var(--line)", borderRadius: 20, padding: "20px 24px", background: "var(--paper)" }}>
      <figcaption style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", margin: "0 0 14px" }}>Share of the ranker&apos;s gain, by signal</figcaption>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(90px, min(170px, 38%)) minmax(0, 1fr) 36px", alignItems: "center", gap: "10px 12px" }}>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: "contents" }}>
            <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>{k}</span>
            <span style={{ height: 8, borderRadius: 4, background: "var(--line)", overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${(v / max) * 100}%`, background: "var(--accent)", borderRadius: 4 }} />
            </span>
            <span style={{ fontFamily: mono, fontSize: 12, color: "var(--ink)", textAlign: "right" }}>{Math.round(v * 100)}%</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
