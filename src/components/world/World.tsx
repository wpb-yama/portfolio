"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buildWorld, type Action, type WorldObject } from "./map";
import { WorldEngine } from "./engine";
import { isMuted, setMuted, sfx } from "./sound";

const MAIN_SITE = "https://willbooth.dev";

/** On world.willbooth.dev, links go to the main site; locally they stay relative. */
function siteHref(path: string) {
  if (typeof window !== "undefined" && window.location.hostname.startsWith("world.")) return MAIN_SITE + path;
  return path;
}

type Open = { action: Action; body: string };

export default function World({ fontFamily, className }: { fontFamily: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const router = useRouter();
  const [target, setTarget] = useState<WorldObject | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [typed, setTyped] = useState(0);
  const [moved, setMoved] = useState(false);
  const [muted, setMutedState] = useState(false);
  const [touch, setTouch] = useState(false);
  const reduced = useRef(false);

  const openAction = useCallback((o: WorldObject) => {
    if (!o.action) return;
    const a = o.action;
    const body = typeof a.body === "function" ? a.body() : a.body;
    sfx.open();
    setTyped(reduced.current ? body.length : 0);
    setOpen({ action: a, body });
  }, []);

  useEffect(() => {
    // Browser-only settings, read after mount so server and client render the same HTML
    const settle = requestAnimationFrame(() => {
      setMutedState(isMuted());
      setTouch(window.matchMedia("(pointer: coarse)").matches);
    });
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current!;
    const engine = new WorldEngine(
      canvas,
      buildWorld(),
      {
        onTarget: setTarget,
        onInteract: openAction,
        onFirstMove: () => setMoved(true),
        onStep: () => sfx.step(),
      },
      { font: fontFamily, reducedMotion: reduced.current },
    );
    engineRef.current = engine;
    engine.start();
    return () => {
      cancelAnimationFrame(settle);
      engine.destroy();
    };
  }, [fontFamily, openAction]);

  // Pause the world while a dialog is open
  useEffect(() => {
    engineRef.current?.setPaused(!!open);
  }, [open]);

  // Typewriter
  useEffect(() => {
    if (!open || typed >= open.body.length) return;
    const id = window.setTimeout(() => {
      setTyped((n) => Math.min(open.body.length, n + 2));
      sfx.type();
    }, 28);
    return () => window.clearTimeout(id);
  }, [open, typed]);

  const close = useCallback(() => {
    sfx.close();
    setOpen(null);
  }, []);

  const go = useCallback(
    (href: string) => {
      const url = siteHref(href);
      if (url.startsWith("http")) window.location.href = url;
      else router.push(url);
    },
    [router],
  );

  const advance = useCallback(() => {
    if (!open) return;
    if (typed < open.body.length) return setTyped(open.body.length);
    if (open.action.kind === "link") go(open.action.href);
    else close();
  }, [open, typed, go, close]);

  // Dialog keys
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Enter" || e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, advance, close]);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    setMutedState(m);
  };

  const a = open?.action;
  const done = open ? typed >= open.body.length : false;

  return (
    <div className={`world-root ${className ?? ""}`} style={{ fontFamily }}>
      <canvas ref={canvasRef} className="world-canvas" aria-label="Booth-cho, a pixel-art town. Each shop is a project." />

      <header className="world-top">
        <div className="world-title">
          <span className="world-kanji">町</span>
          <span>
            Booth-cho<small>Will Booth&apos;s portfolio</small>
          </span>
        </div>
        <div className="world-actions">
          <button type="button" className="world-btn" onClick={toggleMute} aria-pressed={muted}>
            <span className="world-long">Sound {muted ? "off" : "on"}</span>
            <span className="world-short" aria-label={muted ? "Sound off" : "Sound on"}>{muted ? "✕" : "♪"}</span>
          </button>
          <a className="world-btn" href={siteHref("/")}>
            <span className="world-long">Regular site</span>
            <span className="world-short">Site</span> ↗
          </a>
        </div>
      </header>

      {!moved && !open && !target && (
        <div className="world-hint">
          {touch ? "Tap anywhere to walk. Tap a shop to look inside." : "Arrow keys or WASD to move · Shift to run · Enter to look inside"}
        </div>
      )}

      {target && !open && (
        <button type="button" className="world-prompt" onClick={() => engineRef.current?.interact()}>
          <kbd>{touch ? "Tap" : "Enter"}</kbd>
          {target.action?.kind === "link" ? `Look inside: ${target.label}` : target.label}
        </button>
      )}

      {open && a && (
        <div className="world-dialog" role="dialog" aria-modal="true" aria-label={a.title} onClick={advance}>
          {a.kind === "link" && a.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="world-dialog-img" src={a.image} alt="" />
          )}
          <div className="world-dialog-body">
            {a.kind === "link" && a.kicker && (
              <div className="world-kicker" style={{ color: a.accent }}>
                {a.kicker}
              </div>
            )}
            <div className="world-dialog-title">{a.title}</div>
            <p aria-live="polite">
              {open.body.slice(0, typed)}
              <span className="world-ghost">{open.body.slice(typed)}</span>
            </p>
            <div className="world-dialog-actions" onClick={(e) => e.stopPropagation()}>
              {a.kind === "link" ? (
                <>
                  <button type="button" className="world-btn world-btn-primary" onClick={() => go(a.href)} disabled={!done}>
                    {a.cta} <kbd>Enter</kbd>
                  </button>
                  <button type="button" className="world-btn" onClick={close}>
                    Close <kbd>Esc</kbd>
                  </button>
                </>
              ) : (
                <button type="button" className="world-btn world-btn-primary" onClick={close} disabled={!done}>
                  OK <kbd>Enter</kbd>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .world-root { position: fixed; inset: 0; z-index: 1000; background: #2f5539; color: #1d1b26; overflow: hidden; user-select: none; -webkit-user-select: none; }
        .world-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: none; image-rendering: pixelated; cursor: pointer; }
        .world-top { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 16px; pointer-events: none; }
        .world-title, .world-actions { pointer-events: auto; }
        .world-title { display: flex; align-items: center; gap: 10px; background: #fbf6ea; border: 3px solid #1d1b26; box-shadow: 3px 3px 0 #1d1b26; padding: 6px 12px 6px 8px; font-size: 16px; line-height: 1.1; }
        .world-title small { display: block; font-size: 11px; opacity: .65; }
        .world-kanji { background: #c8312e; color: #fbf6ea; width: 30px; height: 30px; display: grid; place-items: center; font-size: 18px; }
        .world-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
        .world-btn { font: inherit; font-size: 13px; background: #fbf6ea; color: #1d1b26; border: 3px solid #1d1b26; box-shadow: 3px 3px 0 #1d1b26; padding: 6px 10px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; }
        .world-btn:hover { background: #fff; }
        .world-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #1d1b26; }
        .world-btn:disabled { opacity: .55; cursor: default; }
        .world-btn-primary { background: #c8312e; color: #fbf6ea; }
        .world-btn-primary:hover { background: #d8413c; }
        .world-btn kbd, .world-prompt kbd { font: inherit; font-size: 10px; border: 2px solid currentColor; padding: 0 4px; opacity: .8; }
        .world-hint { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); background: rgba(29,27,38,.85); color: #fbf6ea; padding: 10px 14px; font-size: 14px; text-align: center; max-width: calc(100vw - 32px); pointer-events: none; }
        .world-prompt { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); font: inherit; font-size: 15px; background: #fbf6ea; color: #1d1b26; border: 3px solid #1d1b26; box-shadow: 4px 4px 0 #1d1b26; padding: 8px 14px; display: flex; gap: 10px; align-items: center; cursor: pointer; max-width: calc(100vw - 32px); animation: world-bob 1.2s steps(2) infinite; }
        @keyframes world-bob { 50% { transform: translate(-50%, -3px); } }
        .world-dialog { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); width: min(640px, calc(100vw - 32px)); background: #fbf6ea; border: 4px solid #1d1b26; box-shadow: 6px 6px 0 #1d1b26; display: flex; gap: 16px; padding: 16px; cursor: pointer; }
        .world-dialog-img { width: 140px; height: 105px; object-fit: cover; border: 3px solid #1d1b26; flex-shrink: 0; }
        .world-dialog-body { flex: 1; min-width: 0; }
        .world-kicker { font-size: 12px; margin-bottom: 2px; filter: saturate(1.2) brightness(.85); }
        .world-dialog-title { font-size: 20px; margin-bottom: 6px; }
        .world-dialog p { font-size: 15px; line-height: 1.5; margin: 0 0 12px; }
        .world-ghost { visibility: hidden; }
        .world-dialog-actions { display: flex; gap: 8px; flex-wrap: wrap; cursor: default; }
        .world-short { display: none; }
        @media (max-width: 560px) {
          .world-long { display: none; }
          .world-short { display: inline; }
          .world-top { padding: 12px; }
          .world-title { font-size: 14px; }
          .world-dialog { flex-direction: column; gap: 10px; }
          .world-dialog-img { width: 100%; height: 120px; }
          .world-title small { display: none; }
        }
        @media (prefers-reduced-motion: reduce) { .world-prompt { animation: none; } }
      `}</style>
    </div>
  );
}
