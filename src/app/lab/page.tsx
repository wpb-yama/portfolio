"use client";

import Link from "next/link";

import { labItems } from "@/data/labs";

type LabItem = (typeof labItems)[number];

function LabCard({ item }: { item: LabItem }) {
  return (
    <Link href={`/lab/${item.slug}`} className="proj-card is-link" style={{ textDecoration: "none", height: "100%" }}>
      <div className="proj-media" style={{ aspectRatio: "16 / 10" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" />
        <span className="proj-cta">View lab</span>
      </div>
      <div style={{ padding: "14px 6px 6px", display: "flex", flexDirection: "column", flex: 1 }}>
        <span className="proj-tag" style={{ alignSelf: "flex-start", marginBottom: 10, fontSize: 10 }}>{item.tag}</span>
        <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 20, fontWeight: 400, color: "var(--ink)", lineHeight: 1.25, margin: "0 0 6px" }}>
          {item.title}
        </h2>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.5, margin: 0 }} className="line-clamp-3">
          {item.description}
        </p>
      </div>
    </Link>
  );
}

export default function LabPage() {
  return (
    <main>
      <div className="max-w-[1100px] mx-auto px-6 py-12">
        <p className="label-mono" style={{ marginBottom: 12 }}>Lab</p>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 2.75rem)", lineHeight: 1.15, margin: "0 0 12px" }}>
          Experiments &amp; Concepts
        </h1>
        <p style={{ fontSize: 16, color: "var(--ink-soft)", margin: "0 0 40px" }}>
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
