"use client";

import Link from "next/link";

import { labItems } from "@/data/labs";
import { geist, geistMono } from "@/lib/fonts";
import { BlueprintOverlay } from "@/components/Blueprint";

type LabItem = (typeof labItems)[number];

function LabCard({ item }: { item: LabItem }) {
  const video = (item as { video?: string }).video;
  return (
    <Link href={`/playground/${item.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
      <div className="proj-media" style={{ aspectRatio: "16 / 10" }}>
        {video ? (
          <video src={video} poster={item.image} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" />
        )}
      </div>
      <div style={{ padding: "14px 6px 6px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h2 className="gp-h3" style={{ margin: "0 0 6px" }}>{item.title}</h2>
        <p style={{ fontSize: 15, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-1 lab-sub">
          {item.description}
        </p>
      </div>
    </Link>
  );
}

export default function LabPage() {
  return (
    // -mt-20 pulls the paper background up under the layout's top offset (same as /projects and /writing)
    <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>
      <div className="max-w-[1100px] mx-auto px-6 py-12 md:pt-20">
        <h1 className="gp-h2">Playground</h1>
        <p className="gp-sub">Experiments, prototypes, and side projects.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
          {labItems.map((item) => (
            <LabCard key={item.slug} item={item} />
          ))}
        </div>
      </div>
      <BlueprintOverlay drawing="Playground" />
    </main>
  );
}
