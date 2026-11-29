"use client";

import Link from "next/link";

import { labItems } from "@/data/labs";

type LabItem = (typeof labItems)[number];

function LabCard({ item }: { item: LabItem }) {
  const video = (item as { video?: string }).video;
  return (
    <Link href={`/lab/${item.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
      <div className="proj-media" style={{ aspectRatio: "16 / 10" }}>
        {video ? (
          <video src={video} poster={item.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" />
        )}
        <span className="proj-cta">View lab</span>
      </div>
      <div style={{ padding: "14px 6px 6px", display: "flex", flexDirection: "column", flex: 1 }}>
        <span className="proj-tag" style={{ alignSelf: "flex-start", marginBottom: 10, fontSize: 10 }}>{item.tag}</span>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, color: "var(--ink)", lineHeight: 1.25, margin: "0 0 6px" }}>
          {item.title}
        </h2>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-1 lab-sub">
          {item.description}
        </p>
      </div>
    </Link>
  );
}

export default function LabPage() {
  return (
    // -mt-20 pulls the paper background up under the layout's top offset (same as /projects and /articles)
    <main className="theme-paper min-h-screen -mt-20 pt-6">
      <div className="max-w-[1100px] mx-auto px-6 py-12">
          <h2 className="text-2xl font-bold text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>Experiments &amp; Concepts</h2>
          <p style={{ fontSize: 14, color: "var(--ink-mute)", lineHeight: 1.5, margin: "0 0 20px" }}>
          Prototypes, side projects and things built for the sake of building.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
          {labItems.map((item) => (
            <LabCard key={item.slug} item={item} />
          ))}
        </div>
      </div>
    </main>
  );
}
