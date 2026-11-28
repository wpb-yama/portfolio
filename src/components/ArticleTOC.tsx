"use client";

import SectionRail from "@/components/SectionRail";

export type TOCItem = { id: string; text: string; level: 2 | 3 };

// Left rail for detail pages: avatar + section ticks that expand into a panel on hover.
export default function ArticleTOC({ items }: { items: TOCItem[]; backHref?: string; backLabel?: string }) {
  if (!items.length) return null;
  return <SectionRail items={items} />;
}
