const roles: { company: string; title: string; years: string; logo: string }[] = [
  { company: "WA Technology", title: "Senior Product Manager", years: "Present", logo: "/images/logos/wa-technology.jpg" },
  { company: "Metric Gaming", title: "Sr Quantitative Trader", years: "2018–2021", logo: "/images/logos/metric-gaming.jpg" },
  { company: "Edwin Coe LLP", title: "Senior Tax Manager", years: "2017–2018", logo: "/images/logos/edwin-coe.jpg" },
  { company: "Root2Tax", title: "Senior Tax Manager", years: "2014–2017", logo: "/images/logos/root2tax.png" },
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
              className="flex items-center gap-4"
              style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}
            >
              <div
                style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: "var(--ink-mute)" }}
              >
                {r.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.logo} alt={r.company} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                ) : (
                  r.company.slice(0, 1)
                )}
              </div>
              <div className="flex items-baseline gap-3 flex-wrap min-w-0 flex-1">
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
