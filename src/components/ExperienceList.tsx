const roles = [
  { company: "WA Technology", title: "Senior Product Manager", years: "Present" },
  { company: "Metric Gaming", title: "Sr Quantitative Trader", years: "2018–2021" },
  { company: "Edwin Coe LLP", title: "Senior Tax Manager", years: "2017–2018" },
  { company: "Root2Tax", title: "Senior Tax Manager", years: "2014–2017" },
];

export default function ExperienceList() {
  return (
    <section style={{ background: "transparent", padding: "1rem 0 3rem" }}>
      <div className="max-w-[1100px] mx-auto px-6">
        <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 16px" }}>
          Experience
        </h2>
        <div style={{ borderTop: "1px solid var(--line)" }}>
          {roles.map((r) => (
            <div
              key={r.company}
              className="flex items-baseline justify-between gap-4 flex-wrap"
              style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}
            >
              <div className="flex items-baseline gap-3 flex-wrap min-w-0">
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>
                  {r.company}
                </span>
                <span style={{ fontSize: 13, color: "var(--ink-mute)" }}>{r.title}</span>
              </div>
              <span style={{ fontSize: 13, color: "var(--ink-mute)", flexShrink: 0 }}>{r.years}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
