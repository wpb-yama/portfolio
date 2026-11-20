"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import NextUp from "@/components/NextUp";
import { labItems } from "@/data/labs";
import ArticleTOC, { type TOCItem } from "@/components/ArticleTOC";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Paper-themed wrapper for every /lab page. The index gets the homepage
// sidebar; detail pages get a table-of-contents rail built from their <h2>s.
export default function LabShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isIndex = pathname === "/lab";
  const [items, setItems] = useState<TOCItem[]>([]);

  useEffect(() => {
    if (isIndex) return;
    const heads = Array.from(document.querySelectorAll<HTMLElement>(".lab-shell h2"));
    const used = new Set<string>();
    setItems(
      heads.map((h, i) => {
        let id = h.id || slugify(h.textContent ?? "") || `section-${i}`;
        while (used.has(id)) id += "-2";
        used.add(id);
        h.id = id;
        // Prefer the small section label above the heading ("The Question") over the heading itself
        const prev = h.previousElementSibling;
        const label = prev?.matches("p.label-mono, p[style*=\"Roobert\"]") ? prev.textContent?.trim() : "";
        return { id, text: label || (h.textContent ?? ""), level: 2 as const };
      })
    );
  }, [pathname, isIndex]);

  const idx = labItems.findIndex((x) => pathname === `/lab/${x.slug}`);
  const next = idx >= 0 ? labItems[(idx + 1) % labItems.length] : null;

  return (
    <div style={{ display: "contents", ["--accent" as string]: labItems[idx]?.accent ?? "#1B7A3E" }}>
      {isIndex ? <Sidebar /> : <ArticleTOC key={pathname} items={items} backHref="/lab" backLabel="Lab" />}
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <div
        className="lab-shell theme-paper min-h-screen -mt-20 pt-6 md:pl-[303px]">
        {children}
        {next && (
          <div className="max-w-[1100px] mx-auto px-6 pb-20">
            <NextUp href={`/lab/${next.slug}`} title={next.title} description={next.description} cta="View lab" />
          </div>
        )}
      </div>
    </div>
  );
}
