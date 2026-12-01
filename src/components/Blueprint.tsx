"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { DraftingCompass } from "lucide-react";

/*
 * Blueprint view (homepage): redraws the page as a technical drawing.
 * State is <html data-blueprint>; the look lives in globals.css (search "Blueprint view").
 * - BlueprintToggle: the nav button
 * - BlueprintOverlay: 12-column grid, hover inspector and title block (mounted in app/page.tsx)
 */

const ATTR = "data-blueprint";

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] });
  return () => mo.disconnect();
}
const isOn = () => document.documentElement.hasAttribute(ATTR);
const useBlueprint = () => useSyncExternalStore(subscribe, isOn, () => false);
const setBlueprint = (on: boolean) => {
  document.documentElement.toggleAttribute(ATTR, on);
};

export function BlueprintToggle({ className = "", size = 16, withLabel = false }: { className?: string; size?: number; withLabel?: boolean }) {
  const on = useBlueprint();
  return (
    <button
      type="button"
      onClick={() => setBlueprint(!on)}
      aria-pressed={on}
      aria-label="Blueprint view"
      title={on ? "Exit blueprint view (Esc)" : "Blueprint view"}
      className={className}
    >
      <DraftingCompass size={size} aria-hidden />
      {withLabel && <span>{on ? "Exit blueprint view" : "Blueprint view"}</span>}
    </button>
  );
}

/** `h3 "Casino Rebuild"` — tag plus the element's accessible name or text, trimmed */
function describe(el: Element) {
  const tag = el.tagName.toLowerCase();
  const raw =
    el.getAttribute("aria-label") ||
    (el instanceof HTMLImageElement ? el.alt : "") ||
    (el.childElementCount <= 3 ? el.textContent ?? "" : "");
  const name = raw.trim().replace(/\s+/g, " ");
  return name ? `${tag} "${name.length > 28 ? name.slice(0, 27) + "…" : name}"` : tag;
}

export function BlueprintOverlay({ drawing = "Homepage" }: { drawing?: string }) {
  const on = useBlueprint();
  const boxRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const dimsRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLElement>(null);

  // Leaving the page switches it off
  useEffect(() => () => setBlueprint(false), []);

  useEffect(() => {
    if (!on) return;
    let target: Element | null = null;

    const draw = () => {
      const box = boxRef.current;
      if (!box) return;
      if (!target || !target.isConnected) {
        box.style.opacity = "0";
        return;
      }
      const r = target.getBoundingClientRect();
      box.style.opacity = "1";
      box.style.transform = `translate(${r.left}px, ${r.top}px)`;
      box.style.width = `${r.width}px`;
      box.style.height = `${r.height}px`;
      if (nameRef.current) nameRef.current.textContent = describe(target);
      if (dimsRef.current) dimsRef.current.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`;
      // keep the label on screen: above the box when it would fall off the bottom
      if (tagRef.current) tagRef.current.dataset.flip = r.bottom + 30 > window.innerHeight ? "1" : "";
    };
    const onMove = (e: PointerEvent) => {
      const el = e.target as Element | null;
      const root = document.documentElement;
      target = el && el !== root && el !== document.body && !el.closest("[data-bp-ui]") ? el : null;
      draw();
    };
    const onResize = () => {
      if (viewportRef.current) viewportRef.current.textContent = `${window.innerWidth} × ${window.innerHeight}`;
      draw();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBlueprint(false);
    };

    onResize();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [on]);

  if (!on) return null;
  return (
    <div data-bp-ui aria-hidden className="bp-ui">
      {/* Matches the real layout: 1100 max, 24 side padding; 3 cards = 4 columns each */}
      <div className="bp-cols">
        <div className="bp-cols-inner">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>
      <div ref={boxRef} className="bp-box">
        <span ref={tagRef} className="bp-tag">
          <b ref={nameRef} />
          <i ref={dimsRef} />
        </span>
      </div>
      <dl className="bp-title">
        <dt>Drawing</dt>
        <dd>{drawing}</dd>
        <dt>Grid</dt>
        <dd>12 col, 20 gutter</dd>
        <dt>Max width</dt>
        <dd>1100</dd>
        <dt>Viewport</dt>
        <dd ref={viewportRef} />
        <dt>Exit</dt>
        <dd>Esc</dd>
      </dl>
    </div>
  );
}
