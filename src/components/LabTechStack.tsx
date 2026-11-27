// Tech stack list for Lab pages, styled like the "Tools" list on /about.
export default function LabTechStack({
  items,
  intro,
}: {
  items: { label: string; value: string }[];
  intro?: string;
}) {
  return (
    <section style={{ marginBottom: 80 }}>
      <div style={{ marginBottom: 24 }}>
        <p className="label-mono" style={{ margin: "0 0 10px" }}>Tech Stack</p>
        {intro && (
          <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>{intro}</p>
        )}
      </div>
      <div
        style={{ borderTop: "1px solid var(--line)", columnGap: 48 }}
        className="grid grid-cols-1 md:grid-cols-2"
      >
        {items.map(({ label, value }) => (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "18px 0",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                flexShrink: 0,
                borderRadius: 14,
                border: "1px solid var(--line)",
                padding: 4,
                background: "var(--surface)",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 9,
                  background: "var(--paper)",
                  border: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-mono)",
                  fontSize: 14,
                  color: "var(--ink)",
                }}
              >
                {label.charAt(0)}
              </div>
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", margin: 0 }}>{label}</p>
              <p style={{ fontSize: 13, color: "var(--ink-mute)", lineHeight: 1.4, margin: "2px 0 0" }}>{value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
