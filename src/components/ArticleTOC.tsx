"use client";

import SectionRail from "@/components/SectionRail";

export type TOCItem = { id: string; text: string; level: 2 | 3 };

// Left rail for article and lab pages: contents with scroll-spy, a back link and an optional "next" link.
export default function ArticleTOC({
  items,
  backHref,
  backLabel,
  next,
  nextLabel,
}: {
  items: TOCItem[];
  backHref: string;
  backLabel: string;
  next?: { title: string; href: string } | null;
  nextLabel?: string;
}) {
  if (!items.length) return null;
  return <SectionRail items={items} back={{ href: backHref, label: backLabel }} next={next ?? null} nextLabel={nextLabel} />;
}
