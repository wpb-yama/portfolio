import FrameLines, { FrameRule } from "@/components/FrameLines";

// Most recent first. `to: null` means current. `zoom` enlarges a logo that has wide margins in its file.
const roles: { company: string; title: string; from: number; to: number | null; logo: string; zoom?: number }[] = [
  { company: "WA Technology", title: "Senior Product Manager", from: 2021, to: null, logo: "/images/logos/wa-technology.jpg" },
  { company: "Metric Gaming", title: "Senior Quantitative Trader", from: 2018, to: 2021, logo: "/images/logos/metric-gaming.jpg" },
  { company: "Edwin Coe LLP", title: "Senior Tax Manager", from: 2017, to: 2018, logo: "/images/logos/edwin-coe.jpg", zoom: 1.2 },
  { company: "Root2Tax", title: "Senior Tax Manager", from: 2014, to: 2017, logo: "/images/logos/root2tax.png" },
];

export default function ExperienceList() {
  return (
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <h2 className="gp-h2">Experience</h2>
        <FrameRule tight />
        <div className="flex flex-col" style={{ gap: 20 }}>
          {roles.map((r) => (
            <div key={r.company} className="flex items-center gap-4">
              <div
                style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 10, overflow: "hidden", border: "1px solid var(--line)", background: "var(--surface)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.logo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transform: r.zoom ? `scale(${r.zoom})` : undefined, transformOrigin: "40% 50%" }} />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 15, fontWeight: 600, color: "var(--ink)" }}>
                  {r.company}
                </span>
                <span style={{ fontSize: 13, color: "var(--ink-mute)" }}>{r.title}</span>
              </div>
              <span style={{ fontSize: 13, color: "var(--ink-mute)", flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                {r.from} - {r.to ?? "present"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
