"use client";

import { ViewTransition, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * Wraps a project card's image in a list (homepage Featured projects, /projects). The card's image and
 * the project page's header card share the view-transition name project-<slug>, in both directions:
 *  - list -> project: the card only takes the name at the moment it is clicked, so it slides up into
 *    the project page's header card.
 *  - project -> list: the project page remembers its slug (rememberProject); the matching card in the
 *    list that mounts next starts out named, so the header image slides back down into its slot.
 * Otherwise cards have no name: moving between Home and /projects, which both list the same cards,
 * doesn't pair them up and animate one list into the other.
 */

// Slug of the project page being left; read by the list that mounts next, then cleared.
let returningFrom: string | null = null;

export function rememberProject(slug: string) {
  returningFrom = slug;
}

export default function ProjectCardTransition({ slug, children }: { slug: string; children: React.ReactNode }) {
  // Named from the first render when coming back from this card's project page, so the
  // view transition already pairs it with the header card on the page being left.
  const [named, setNamed] = useState(() => returningFrom === slug);
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (returningFrom === slug) returningFrom = null;
  }, [slug]);

  useEffect(() => {
    const card = marker.current?.closest("a");
    if (!card) return;
    const onClick = (e: MouseEvent) => {
      // modified clicks open a new tab: no transition on this page
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // commit the name now, before Next starts the navigation (React's click handling runs after this)
      flushSync(() => setNamed(true));
    };
    card.addEventListener("click", onClick, { capture: true });
    return () => card.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      <ViewTransition name={named ? `project-${slug}` : undefined} share="project-card" default="none">
        {children}
      </ViewTransition>
      <span ref={marker} hidden />
    </>
  );
}
