import Link from "next/link";
import { labItems } from "@/data/labs";

const projects = labItems.map((l) => ({ slug: l.slug, title: l.title, image: l.image, video: (l as { video?: string }).video, date: l.date, summary: l.description, tag: l.tag }));

const INITIAL_COUNT = 3;

export default function LabsList() {
  const visible = projects.slice(0, INITIAL_COUNT);
  const hiddenCount = projects.length - INITIAL_COUNT;

  return (
    <section style={{ padding: "0.5rem 0 3rem", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ margin: "0 0 10px" }}>Labs</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", margin: 0, lineHeight: 1.5 }}>
            Experiments, prototypes, and side projects
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((p) => (
            <Link key={p.slug} href={`/lab/${p.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
              <div className="proj-media" style={{ aspectRatio: "16 / 10", ...(p.video ? { background: "#f4f1ea" } : {}) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.video ? (
                  <video src={p.video} poster={p.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
                ) : (
                  <img src={p.image} alt="" />
                )}
                <span className="proj-cta">View lab</span>
              </div>
              <div style={{ padding: "14px 6px 6px", display: "flex", flexDirection: "column", flex: 1 }}>
                <span className="proj-tag" style={{ alignSelf: "flex-start", marginBottom: 10, fontSize: 10 }}>{p.tag}</span>
                <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, color: "var(--ink)", lineHeight: 1.25, margin: "0 0 6px" }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-1 lab-sub">
                  {p.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {hiddenCount > 0 && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
            <Link
              href="/lab"
              className="label-mono hover:bg-surface transition-colors"
              style={{ border: "1px solid var(--line)", borderRadius: 9999, padding: "10px 22px", background: "transparent", color: "var(--ink-soft)", textDecoration: "none" }}
            >
              Open Labs ({projects.length}) →
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
