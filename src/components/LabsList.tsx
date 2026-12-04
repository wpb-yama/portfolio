import FrameLines, { FrameRule } from "@/components/FrameLines";
import Link from "next/link";
import ProjectCardTransition from "@/components/ProjectCardTransition";
import { listedLabs as labItems } from "@/data/labs";

const projects = labItems.map((l) => ({ slug: l.slug, title: l.title, image: l.image, video: (l as { video?: string }).video, date: l.date, summary: l.description, tag: l.tag }));

const INITIAL_COUNT = 3;

export default function LabsList() {

  return (
    <section style={{ padding: "1.25rem 0 16px", background: "transparent", position: "relative" }}>
      <FrameLines />
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="gp-h2">Playground</h2>
          <Link href="/playground" className="gp-all">
            View playground ({projects.length})
          </Link>
        </div>
        <FrameRule tight />

        <div className="labs-carousel grid grid-cols-1 md:grid-cols-3 gap-5">
          {projects.slice(0, INITIAL_COUNT).map((p) => (
            <Link key={p.slug} href={`/playground/${p.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
              {/* Slides up into the write-up's header card when clicked (same name as on /playground) */}
              <ProjectCardTransition slug={`lab-${p.slug}`}>
              <div className="proj-media" style={{ aspectRatio: "16 / 10", ...(p.video ? { background: "#f4f1ea" } : {}) }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.video ? (
                  <video src={p.video} poster={p.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
                ) : (
                  <img src={p.image} alt="" />
                )}
              </div>
              </ProjectCardTransition>
              <div style={{ padding: "14px 0 0", display: "flex", flexDirection: "column", flex: 1 }}>
                <h3 className="gp-h3" style={{ margin: "0 0 6px" }}>{p.title}</h3>
                <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-2 lab-sub">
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
