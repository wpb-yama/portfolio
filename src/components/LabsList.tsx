import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const projects = [
  { slug: "parlay-pilot", title: "Parlay Pilot", image: "/images/labs/parlay-pilot.png", summary: "Aviator-style Three.js flyer, reskinned for sportsbook." },
  { slug: "chicken-road", title: "Chicken Road", image: "/images/labs/chicken-road.png", summary: "A browser-based arcade game built with vanilla JS and a custom sprite engine." },
  { slug: "apex-legends", title: "Apex Tracker", image: "/images/labs/apex-legends.png", summary: "Live stat tracking for Apex Legends — kill stats, rank history, and legend breakdown." },
  { slug: "youtube-tool", title: "YouTube Tool", image: "/images/labs/youtube-tool.png", summary: "Download videos and pull transcripts locally. No paywall, no ads, no account." },
];

export default function LabsList() {
  return (
    <section style={{ padding: "3rem 0", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>Labs</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
            Experiments, prototypes, and side projects
          </p>
        </div>

        <div style={{ borderTop: "1px solid var(--line)" }}>
          {projects.map((p) => (
            <Link key={p.slug} href={`/lab/${p.slug}`} className="block hover:bg-surface transition-colors">
              <div className="flex items-center gap-4" style={{ padding: "18px 0", borderBottom: "1px solid var(--line)" }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    flexShrink: 0,
                    borderRadius: 16,
                    border: "1px solid var(--line)",
                    padding: 4,
                    background: "var(--surface)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: 9 }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 400, color: "var(--ink)" }}>
                    {p.title}
                  </span>
                  <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "2px 0 0", lineHeight: 1.4 }}>{p.summary}</p>
                </div>
                <span className="flex items-center gap-1 flex-shrink-0 label-mono" style={{ fontSize: 11 }}>
                  Lab
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
