import Link from "next/link";
import { labItems } from "@/data/labs";

const projects = labItems.map((l) => ({ slug: l.slug, title: l.title, image: l.image, video: (l as { video?: string }).video, date: l.date, summary: l.description, tag: l.tag }));

const INITIAL_COUNT = 3;

export default function LabsList() {

  return (
    <section style={{ padding: "0.5rem 0 3rem", background: "transparent" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="gp-h2">Playground</h2>
          <Link href="/lab" className="gp-all hover:bg-surface transition-colors">
            All experiments ({projects.length})
          </Link>
        </div>

        <div className="labs-carousel grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.slice(0, INITIAL_COUNT).map((p) => (
            <Link key={p.slug} href={`/lab/${p.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
              <div className="proj-media" style={{ aspectRatio: "16 / 10", ...(p.video ? { background: "#f4f1ea" } : {}) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.video ? (
                  <video src={p.video} poster={p.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
                ) : (
                  <img src={p.image} alt="" />
                )}
              </div>
              <div style={{ padding: "14px 6px 6px", display: "flex", flexDirection: "column", flex: 1 }}>
                <h3 className="gp-h3" style={{ margin: "0 0 6px" }}>{p.title}</h3>
                <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-1 lab-sub">
                  {p.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
