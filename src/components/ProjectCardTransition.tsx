"use client";

import { ViewTransition, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

/**
 * Wraps a project card's image in a list (homepage Featured projects, /projects). The image only takes
 * its view-transition name, project-<slug>, at the moment its card is clicked, so it slides into that
 * project page's header card. Until then it has no name: moving between Home and /projects, which both
 * list the same cards, doesn't pair them up and animate one list into the other.
 */
export default function ProjectCardTransition({ slug, children }: { slug: string; children: React.ReactNode }) {
  const [named, setNamed] = useState(false);
  const marker = useRef<HTMLSpanElement>(null);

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
