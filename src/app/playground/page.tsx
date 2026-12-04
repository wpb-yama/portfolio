import Link from "next/link";
import ProjectCardTransition from "@/components/ProjectCardTransition";

import { listedLabs as labItems } from "@/data/labs";
import { geist, geistMono } from "@/lib/fonts";
import { BlueprintOverlay } from "@/components/Blueprint";
import FrameLines, { FrameRule } from "@/components/FrameLines";
import { pageMeta } from "@/lib/site";

// Read by crawlers and link previews only; the tab keeps the site title
export const metadata = pageMeta({
  title: "Playground — Will Booth",
  description: "Experiments, prototypes and side projects by Will Booth, mostly built with Claude: AI football analysis, bet recommendations, papercraft film, Lego builds, browser games and RAG chatbots.",
  path: "/playground",
});

type LabItem = (typeof labItems)[number];

function LabCard({ item }: { item: LabItem }) {
  const video = (item as { video?: string }).video;
  return (
    <Link href={`/playground/${item.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
      {/* Slides up into the write-up's header card when clicked, and back on return ("lab-" keeps names apart from projects) */}
      <ProjectCardTransition slug={`lab-${item.slug}`}>
      <div className="proj-media" style={{ aspectRatio: "16 / 10" }}>
        {video ? (
          <video src={video} poster={item.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" />
        )}
      </div>
      </ProjectCardTransition>
      <div style={{ padding: "14px 0 0", display: "flex", flexDirection: "column", flex: 1 }}>
        <h2 className="gp-h3" style={{ margin: "0 0 6px" }}>{item.title}</h2>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-2 lab-sub">
          {item.description}
        </p>
      </div>
    </Link>
  );
}

export default function LabPage() {
  return (
    // -mt-20 pulls the paper background up under the layout's top offset (same as /projects and /writing)
    <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-24`}>
      {/* dashed guide lines framing the section, as on the homepage */}
      <section className="gp-framed mb-20 py-7">
        <FrameLines bottom />
        <div className="max-w-[864px] mx-auto px-6">
          <h1 className="gp-h2">Playground</h1>
          <p className="gp-sub">Experiments, prototypes, and side projects.</p>
          <FrameRule tight />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {labItems.map((item) => (
              <LabCard key={item.slug} item={item} />
            ))}
          </div>
        </div>
      </section>
      <BlueprintOverlay drawing="Playground" />
    </main>
  );
}
