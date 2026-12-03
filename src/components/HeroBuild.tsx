"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";
import gsap from "gsap";
import { HB_SESSION_KEY } from "@/lib/heroBuild";

/*
 * Homepage intro: two cursors assemble the ProfileHero on load, each one beat at a time.
 *
 *   Will (orange) — images
 *     1. carries the banner photo in and drops it into an empty frame (it spreads out from the drop point)
 *     2. drags the avatar (sitting faded and offset, like a loose layer) into place
 *     3. draws the lightning button with the ellipse tool (live size label); the bolt icon sketches itself in
 *     4. clicks it for real: the avatar zaps to the cartoon, then a second click zaps it back
 *
 *   Copy (blue) — text
 *     1. types the name at a small size, then scrubs a font-size handle up to full size
 *     2. clicks the verified badge on
 *     3. types the role line, then drags a selection box over the chip; letting go snaps its frame on
 *     4. right-clicks the role word → "Add rotation" → the word flips and the role rotation starts
 *     5. types the tagline out
 *
 * Targets are found by [data-hb=...] hooks in ProfileHero and measured live, so it lines up at any width.
 */

const SPEED = 1; // >1 plays faster, <1 slower
const GHOST = 0.4; // opacity of an image that hasn't been placed yet
const WILL = { name: "Will", color: "#D97757" }; // matches the site pet
const COPY = { name: "Copy", color: "#3b82f6" }; // matches the chip frame
const BADGE = "#1d9bf0";
const NAME_START_PX = 18; // the name is typed at this size before being scaled up
const MENU = ["Bold", "Italic", "Add rotation ↻"];

// Avatar's starting offset. Mirrored in the pre-paint CSS below, keep them in sync.
const avOffset = (vw: number) => ({ x: Math.min(vw * 36, 300), y: 28 });

/** Splits text into per-letter spans the intro can type out. */
export function Chars({ text }: { text: string }) {
  return (
    <>
      {[...text].map((c, k) => (
        <span key={k} className="hb-ch">{c}</span>
      ))}
    </>
  );
}

type Pt = { x: number; y: number };
type Box = Pt & { w: number; h: number };

// Plays at most once per page load (module state survives client-side navigation, not a reload).
let intro: "unclaimed" | "playing" | "done" = "unclaimed";
let introDoneTimer: ReturnType<typeof setTimeout> | undefined;

/** `onRotate` fires when the role rotation should begin (immediately if the intro is skipped). */
export function useHeroBuild(rootRef: RefObject<HTMLElement | null>, onRotate: () => void) {
  const rotate = useRef(onRotate);
  useLayoutEffect(() => {
    rotate.current = onRotate;
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const html = document.documentElement;
    clearTimeout(introDoneTimer); // a StrictMode remount mid-intro carries on rather than ending it
    // The <head> script only flags the page when the site is first opened on "/", so landing elsewhere
    // and navigating home, or coming back to home later, never plays it.
    if (intro === "unclaimed") intro = html.getAttribute("data-hb") === "1" ? "playing" : "done";
    if (!root || intro !== "playing") {
      html.removeAttribute("data-hb");
      rotate.current();
      return;
    }
    try {
      sessionStorage.setItem(HB_SESSION_KEY, "1");
    } catch {}

    const q = (s: string) => root.querySelector(s) as HTMLElement;
    const qa = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];

    const banner = q("[data-hb=banner]");
    const photo = banner.querySelector("img") as HTMLElement;
    const placeholder = q(".hb-ph");
    const av = q("[data-hb=av]");
    const btn = q("[data-hb=btn]");
    const name = q("[data-hb=name]");
    const nameChars = qa("[data-hb=name] .hb-ch");
    const badge = q("[data-hb=badge]");
    const roleChars = qa("[data-hb=role] .hb-ch");
    const chip = q("[data-hb=chip]");
    const handles = qa("[data-hb=chip] .ph-c");
    const spin = q("[data-hb=spin]");
    const fx = q(".ph-fx"); // drifting blossom canvas over the banner (optional)
    const [handA, handB] = qa(".hb-hand");
    const [ringA, ringB] = qa(".hb-ring");
    const file = q(".hb-file");
    const sizePill = q(".hb-size");
    const sizeNum = sizePill.querySelector("b") as HTMLElement;
    const caret = q(".hb-caret");
    const frame = q(".hb-frm");
    const frameLabel = frame.querySelector("b") as HTMLElement;
    const sel = q(".hb-sel");
    const bolt = btn.querySelector("path") as SVGPathElement;
    const boltLen = bolt.getTotalLength();
    const menu = q(".hb-menu");
    const menuItems = qa(".hb-menu > span");
    const play = q("[data-hb=play]");
    const film = banner.querySelector("video");
    const playFilm = () => {
      if (!film || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      film.play().catch(() => {});
    };

    // Unbuilt state (mirrors the html[data-hb] CSS so nothing jumps when the hook takes over).
    const off = avOffset(window.innerWidth / 100);
    gsap.set(photo, { clipPath: "circle(0% at 50% 50%)" });
    gsap.set(placeholder, { opacity: 1 });
    gsap.set(av, { ...off, opacity: GHOST });
    gsap.set([...nameChars, ...roleChars, ...handles], { opacity: 0 });
    gsap.set(chip, { borderColor: "transparent" });
    gsap.set(badge, { opacity: 0, scale: 0.3, transformOrigin: "50% 50%" });
    gsap.set(btn, { opacity: 0 });
    gsap.set(bolt, { strokeDasharray: boltLen, strokeDashoffset: boltLen });
    gsap.set(play, { opacity: 0, scale: 0.6 });
    // petals wait for the photo to be dropped in
    if (fx) gsap.set(fx, { opacity: 0 });
    root.dataset.live = "1";
    html.removeAttribute("data-hb");

    const all = [
      nameChars, roleChars, handles, menuItems,
      [photo, placeholder, av, btn, name, badge, chip, spin, handA, handB, ringA, ringB, file, sizePill, caret, menu, frame, sel, bolt, play],
      fx ? [fx] : [],
    ].flat();
    const reset = () => {
      gsap.set(all, { clearProps: "all" });
      menuItems.forEach((m) => m.removeAttribute("data-on"));
      delete root.dataset.live;
    };

    let tl: gsap.core.Timeline | null = null;
    let rotated = false;
    let cancelled = false;
    const startRotation = () => {
      if (rotated) return;
      rotated = true;
      rotate.current();
    };
    const onResize = () => tl?.progress(1); // layout changed under us: jump to the end

    const build = () => {
      const R = root.getBoundingClientRect();
      const rel = (el: Element): Box => {
        const r = el.getBoundingClientRect();
        return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height };
      };
      const center = (b: Box): Pt => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
      const W = root.offsetWidth;
      const H = root.offsetHeight;
      const t = gsap.timeline({ delay: 0.25 });
      t.timeScale(SPEED);

      /** One cursor's sequence of beats on the shared timeline. */
      const track = (hand: HTMLElement, ring: HTMLElement, start: Pt, at: number) => {
        gsap.set(hand, { x: start.x, y: start.y });
        const tr = {
          at,
          here: start,
          move(p: Pt, d: number, ease = "power2.inOut") {
            t.to(hand, { x: p.x, y: p.y, duration: d, ease }, tr.at);
            tr.here = p;
            tr.at += d;
          },
          click() {
            t.to(hand.firstElementChild, { scale: 0.82, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" }, tr.at);
          },
          ripple(p: Pt) {
            t.fromTo(ring, { x: p.x, y: p.y, scale: 0.4, opacity: 0.9 },
              { scale: 2, opacity: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, tr.at);
          },
          /** Type `chars` one by one with a caret; `map` converts a measured box to where it is drawn now. */
          type(chars: HTMLElement[], boxes: Box[], step: number, map: (b: Box) => Box = (b) => b, onChar?: (k: number) => void) {
            const first = map(boxes[0]);
            tr.move({ x: first.x - 2, y: first.y + first.h * 0.6 }, 0.45);
            tr.click();
            t.set(caret, { opacity: 1, x: first.x, y: first.y + first.h * 0.14, height: first.h * 0.74, backgroundColor: COPY.color }, tr.at);
            tr.at += 0.06;
            chars.forEach((c, k) => {
              const b = map(boxes[k]);
              t.set(c, { opacity: 1 }, tr.at);
              t.set(caret, { x: b.x + b.w, y: b.y + b.h * 0.14, height: b.h * 0.74 }, tr.at);
              onChar?.(k);
              tr.move({ x: b.x + b.w + 5, y: b.y + b.h * 0.6 }, step, "none");
            });
            t.set(caret, { opacity: 0 }, tr.at + 0.15);
          },
          exit(p: Pt) {
            tr.move(p, 0.6, "power2.in");
          },
        };
        return tr;
      };

      // Measure everything up front (the name is still full size here).
      const bannerB = rel(banner);
      const avB = rel(av);
      const nameB = rel(name);
      const nameBoxes = nameChars.map(rel);
      const badgeC = center(rel(badge));
      const roleBoxes = roleChars.map(rel);
      const chipB = rel(chip);
      const spinC = center(rel(spin));
      const playC = center(rel(play));

      /* ════ Will: images ════ */
      const A = track(handA, ringA, { x: W + 60, y: bannerB.y + bannerB.h * 0.8 }, 0);
      gsap.set(file, { opacity: 1 });

      // 1. drop the banner photo into the empty frame
      const dropP = { x: bannerB.x + bannerB.w * 0.62, y: bannerB.y + bannerB.h * 0.45 };
      A.move(dropP, 1.1);
      A.at += 0.15;
      A.click();
      t.to(file, { scale: 0.2, opacity: 0, duration: 0.25, ease: "power2.in" }, A.at);
      const cx = ((dropP.x - bannerB.x) / bannerB.w) * 100;
      const cy = ((dropP.y - bannerB.y) / bannerB.h) * 100;
      t.fromTo(photo, { clipPath: `circle(0% at ${cx}% ${cy}%)` },
        { clipPath: `circle(120% at ${cx}% ${cy}%)`, duration: 1.1, ease: "power2.inOut", immediateRender: false }, A.at + 0.1);
      t.to(placeholder, { opacity: 0, duration: 0.5 }, A.at + 0.6);
      if (fx) t.to(fx, { opacity: 1, duration: 1.2, ease: "power1.out" }, A.at + 0.7);
      // start fetching the film now so it is ready when play is pressed at the end
      t.call(() => { if (film) { film.preload = "auto"; film.load(); } }, [], A.at);
      A.at += 1.0;

      // 2. drag the avatar into place
      const grab = { x: avB.x + avB.w * 0.55, y: avB.y + avB.h * 0.55 };
      A.move(grab, 0.6);
      A.at += 0.12;
      A.click();
      t.set(av, { transformOrigin: `${grab.x - avB.x}px ${grab.y - avB.y}px` }, A.at);
      t.to(av, { opacity: 1, scale: 1.05, rotation: -4, filter: "drop-shadow(0px 14px 14px rgba(0,0,0,0.22))", duration: 0.18, ease: "power2.out" }, A.at);
      A.at += 0.16;
      t.to(av, { x: 0, y: 0, duration: 0.95, ease: "power2.inOut" }, A.at);
      t.to(av, { rotation: 0, duration: 0.95, ease: "power1.inOut" }, A.at);
      A.move({ x: grab.x - off.x, y: grab.y - off.y }, 0.95);
      A.click();
      t.to(av, { scale: 1, filter: "drop-shadow(0px 0px 0px rgba(0,0,0,0))", duration: 0.35, ease: "back.out(3)" }, A.at);
      A.ripple(A.here);
      A.at += 0.3;

      // 3. draw the lightning button with the ellipse tool; the bolt then sketches itself in
      // The button sits inside the avatar, which is still at its start offset while we measure here;
      // shift back by that offset so the cursor draws and clicks the bolt where it ends up.
      const btnAt = rel(btn);
      const btnB = { ...btnAt, x: btnAt.x - off.x, y: btnAt.y - off.y };
      const btnC = center(btnB);
      A.move({ x: btnB.x, y: btnB.y }, 0.45);
      A.at += 0.1;
      A.click();
      t.set(frame, { x: btnB.x, y: btnB.y, width: 0, height: 0, opacity: 1 }, A.at);
      const drawn = { w: 0, h: 0 };
      t.to(drawn, {
        w: btnB.w, h: btnB.h, duration: 0.5, ease: "power2.inOut",
        onUpdate: () => {
          frame.style.width = drawn.w + "px";
          frame.style.height = drawn.h + "px";
          frameLabel.textContent = `${Math.round(drawn.w)} × ${Math.round(drawn.h)}`;
        },
      }, A.at + 0.03);
      A.move({ x: btnB.x + btnB.w, y: btnB.y + btnB.h }, 0.53);
      A.click();
      t.set(btn, { opacity: 1 }, A.at); // the drawn circle becomes the button…
      t.to(frame, { opacity: 0, duration: 0.2 }, A.at + 0.1);
      t.to(bolt, { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" }, A.at + 0.1); // …and the bolt draws on
      A.at += 0.55;

      // 4. try it: a real click zaps the avatar to the cartoon, then a second click zaps it back
      const pressBolt = () => {
        A.click();
        t.call(() => btn.click(), [], A.at + 0.05);
        t.fromTo(btn, { scale: 1 }, { scale: 0.86, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out", immediateRender: false }, A.at);
      };
      A.move({ x: btnC.x + 2, y: btnC.y + 3 }, 0.45);
      A.at += 0.15;
      pressBolt();
      A.at += 1.3; // let the flip and burst play out, and the cartoon be seen
      pressBolt();
      A.at += 0.8;

      // 5. press play on the banner: the film starts and fades in over the still
      //    (skipped when the banner has no film)
      if (film) {
        t.to(play, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, A.at + 0.2);
        A.move({ x: playC.x + 2, y: playC.y + 3 }, 0.7);
        A.at += 0.15;
        A.click();
        t.to(play, { scale: 0.86, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" }, A.at);
        t.call(playFilm, [], A.at + 0.05);
        t.to(play, { opacity: 0, scale: 1.25, duration: 0.35, ease: "power2.out" }, A.at + 0.25);
        A.at += 0.6;
      }
      A.exit({ x: W + 60, y: A.here.y - 60 });

      /* ════ Copy: text ════ */
      const B = track(handB, ringB, { x: -60, y: nameB.y + nameB.h + 50 }, 0.9);

      // 1. type the name small, then scrub its size up
      const fontPx = parseFloat(getComputedStyle(name).fontSize) || 40;
      const small = Math.min(NAME_START_PX, fontPx);
      const s0 = small / fontPx;
      const O = { x: nameB.x, y: nameB.y + nameB.h / 2 }; // scale origin: left middle
      const scaled = (b: Box, s: number): Box => ({ x: O.x + (b.x - O.x) * s, y: O.y + (b.y - O.y) * s, w: b.w * s, h: b.h * s });
      gsap.set(name, { scale: s0, transformOrigin: "0% 50%" });
      B.type(nameChars, nameBoxes, 0.08, (b) => scaled(b, s0));

      const lastName = nameBoxes[nameBoxes.length - 1];
      const endAt = (s: number): Pt => {
        const b = scaled(lastName, s);
        return { x: b.x + b.w + 5, y: O.y + 4 };
      };
      B.at += 0.2;
      t.set(sizeNum, { textContent: String(Math.round(small)) }, B.at);
      t.fromTo(sizePill, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.15, ease: "back.out(3)", immediateRender: false }, B.at);
      B.at += 0.2;
      B.click();
      const size = { s: s0 };
      t.to(size, {
        s: 1, duration: 1.1, ease: "power2.inOut",
        onUpdate: () => {
          gsap.set(name, { scale: size.s });
          sizeNum.textContent = String(Math.round(size.s * fontPx));
        },
      }, B.at + 0.05);
      t.fromTo(handB, { x: endAt(s0).x, y: endAt(s0).y },
        { x: endAt(1).x, y: endAt(1).y, duration: 1.1, ease: "power2.inOut", immediateRender: false }, B.at + 0.05);
      B.here = endAt(1);
      B.at += 1.15;
      B.click();
      t.to(sizePill, { opacity: 0, duration: 0.2 }, B.at + 0.25);
      B.at += 0.2;

      // 2. click the verified badge on
      B.move({ x: badgeC.x - 3, y: badgeC.y - 2 }, 0.35);
      B.at += 0.08;
      B.click();
      t.to(badge, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(3)" }, B.at + 0.03);
      t.set(ringB, { borderColor: BADGE }, B.at);
      B.ripple(badgeC);
      t.set(ringB, { borderColor: COPY.color }, B.at + 0.55);
      B.at += 0.4;

      // 3. type the role line, then drag a selection box over the chip; letting go snaps its frame on
      B.type(roleChars, roleBoxes, 0.04);
      B.at += 0.25;
      const pad = 6; // start just outside the chip's top-left, end just outside its bottom-right
      const from = { x: chipB.x - pad, y: chipB.y - pad };
      const to = { x: chipB.x + chipB.w + pad, y: chipB.y + chipB.h + pad };
      B.move(from, 0.4);
      B.at += 0.08;
      B.click();
      t.set(sel, { x: from.x, y: from.y, width: 0, height: 0, opacity: 1 }, B.at);
      const dragged = { w: 0, h: 0 };
      t.to(dragged, {
        w: to.x - from.x, h: to.y - from.y, duration: 0.55, ease: "power2.inOut",
        onUpdate: () => {
          sel.style.width = dragged.w + "px";
          sel.style.height = dragged.h + "px";
        },
      }, B.at + 0.03);
      B.move(to, 0.58);
      B.click();
      t.to(chip, { borderColor: COPY.color, duration: 0.12 }, B.at);
      t.to(handles, { opacity: 1, duration: 0.12, stagger: 0.03 }, B.at + 0.02);
      t.to(sel, { opacity: 0, duration: 0.18 }, B.at + 0.05);
      B.at += 0.3;

      // 4. right-click the role word → "Add rotation"
      B.move({ x: spinC.x + 6, y: spinC.y + 4 }, 0.4);
      B.at += 0.1;
      B.click();
      const menuW = 170;
      const mx = Math.min(B.here.x + 6, W - menuW - 8);
      const menuH = 12 + MENU.length * 30;
      // open upward when there is no room below the cursor inside the hero
      const my = B.here.y + 6 + menuH > H - 8 ? B.here.y - menuH - 6 : B.here.y + 6;
      t.set(menu, { x: mx, y: my }, B.at);
      t.fromTo(menu, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.14, ease: "power2.out", immediateRender: false }, B.at + 0.04);
      B.at += 0.2;
      menuItems.forEach((m, k) => {
        B.move({ x: mx + 60 + k * 4, y: my + 6 + k * 30 + 15 }, k ? 0.16 : 0.22);
        t.set(m, { attr: { "data-on": "1" } }, B.at - 0.1);
        if (k < menuItems.length - 1) t.set(m, { attr: { "data-on": "0" } }, B.at + 0.06);
      });
      B.at += 0.12;
      B.click();
      t.to(menu, { opacity: 0, duration: 0.12 }, B.at + 0.12);
      B.at += 0.2;
      t.fromTo(spin, { rotationX: 0, transformPerspective: 400 },
        { rotationX: 360, duration: 0.8, ease: "power2.inOut", immediateRender: false }, B.at);
      t.call(startRotation, [], B.at + 0.8);
      B.at += 0.6;

      // (the intro line and Send Email button under the avatar row are static, not part of the build)
      B.at += 0.3;
      B.exit({ x: -80, y: B.here.y + 60 });

      t.eventCallback("onComplete", () => {
        reset();
        startRotation();
        playFilm(); // no-op if already playing; covers an intro skipped to the end by a resize
      });
      return t;
    };

    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      tl = build();
      window.addEventListener("resize", onResize);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      tl?.kill();
      reset();
      startRotation();
      // Leaving the page ends the intro for good (deferred so a StrictMode remount can cancel it).
      introDoneTimer = setTimeout(() => { intro = "done"; }, 0);
    };
  }, [rootRef]);
}

const Arrow = () => (
  <svg className="hb-arrow" width="22" height="22" viewBox="0 0 22 22">
    <path d="M2 2v16.5l4.4-4.2 3.2 6.9 2.8-1.3-3.1-6.7h6.3z" fill="var(--c)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

/** Overlay with the cursors and their props. Render inside the hero's (position: relative) root. */
export function HeroBuildLayer() {
  return (
    <>
      <div className="hb-layer" aria-hidden="true">
        <div className="hb-caret" />
        <div className="hb-frm hb-will"><b /></div>
        <div className="hb-sel hb-copy" />
        <div className="hb-ring hb-will" />
        <div className="hb-ring hb-copy" />
        <div className="hb-menu hb-copy">
          {MENU.map((m) => <span key={m} data-t={m} />)}
        </div>

        <div className="hb-hand hb-will">
          <div className="hb-hg"><Arrow /><span className="hb-tag" data-t={WILL.name} /></div>
          <div className="hb-file">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/hero-banner.jpg" alt="" />
            <span data-t="hero-banner.jpg" />
          </div>
        </div>

        <div className="hb-hand hb-copy">
          <div className="hb-hg"><Arrow /><span className="hb-tag" data-t={COPY.name} /></div>
          <div className="hb-size"><i data-t="Aa" /><span data-t="Size " /><b /></div>
        </div>
      </div>
      <style>{CSS}</style>
    </>
  );
}

const CSS = `
/* The intro's labels are drawn from data-t by CSS, so they show on screen but stay out of the page's
   text (what search engines, AI agents and copy-paste read). The size number is filled in by the script. */
.hb-layer [data-t]::before, .hb-ph [data-t]::before { content: attr(data-t); }
.hb-size span { white-space: pre; }
/* Pre-paint "unbuilt" state, set by the inline <head> script until the hook takes over */
html[data-hb="1"] [data-hb=banner] img { clip-path: circle(0% at 50% 50%); }
html[data-hb="1"] .hb-ph { opacity: 1; }
html[data-hb="1"] [data-hb=av] { transform: translate(min(36vw, 300px), 28px); opacity: ${GHOST}; }
html[data-hb="1"] [data-hb=name] .hb-ch, html[data-hb="1"] [data-hb=role] .hb-ch,
html[data-hb="1"] [data-hb=chip] .ph-c, html[data-hb="1"] [data-hb=badge], html[data-hb="1"] [data-hb=btn] { opacity: 0; }
html[data-hb="1"] [data-hb=chip] { border-color: transparent; }

/* colours as classes, not inline styles, so clearProps never wipes them */
.hb-will { --c: ${WILL.color}; }
.hb-copy { --c: ${COPY.color}; }
.ph-banner { position: relative; }
[data-hb=banner] img { position: relative; z-index: 1; } /* sit above the empty frame while it spreads in */
[data-hb=av] { z-index: 3; } /* keep the avatar above the banner photo while it is dragged */
.hb-ph { position: absolute; inset: 0; border-radius: inherit; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  background: #efece6; border: 1.5px dashed #c8c2b6; color: #9a9488; font: 500 12px/1 "JetBrains Mono", ui-monospace, monospace;
  opacity: 0; pointer-events: none; }
.hb-w { display: inline-block; }
/* while live: clip only sideways (cursors enter from the edges) and sit above the sections below */
[data-live="1"] { overflow-x: clip; z-index: 30; }
.hb-layer { position: absolute; inset: 0; pointer-events: none; z-index: 40; display: none; }
[data-live="1"] > .hb-layer { display: block; }
.hb-hand { position: absolute; left: 0; top: 0; will-change: transform; z-index: 2; }
.hb-hg { position: absolute; left: 0; top: 0; transform-origin: 0 0; z-index: 2; }
.hb-arrow { position: absolute; left: -1px; top: -1px; overflow: visible; filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.35)); }
.hb-tag { position: absolute; left: 14px; top: 20px; padding: 4px 7px; border-radius: 2px 9px 9px 9px; background: var(--c); color: #fff;
  font: 600 11px/1 "JetBrains Mono", ui-monospace, monospace; white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
.hb-file { position: absolute; left: 12px; top: 44px; width: 150px; padding: 5px 5px 6px; background: #fff; border-radius: 8px; opacity: 0;
  box-shadow: 0 14px 28px -8px rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.06); rotate: -5deg; transform-origin: 0 0; }
.hb-file img { display: block; width: 100%; height: 72px; object-fit: cover; border-radius: 5px; }
.hb-file span { display: block; margin-top: 5px; font: 500 10px/1 "JetBrains Mono", ui-monospace, monospace; color: #777; }
.hb-size { position: absolute; left: 14px; top: -34px; padding: 5px 8px; border-radius: 7px; background: #1C1B21; color: #cfcbd6; opacity: 0;
  font: 500 11px/1 "JetBrains Mono", ui-monospace, monospace; white-space: nowrap; box-shadow: 0 0 0 1.5px var(--c), 0 6px 16px rgba(0,0,0,.3); transform-origin: 0 100%; }
.hb-size i { font-style: normal; font-weight: 700; color: #fff; margin-right: 4px; }
.hb-size b { display: inline-block; min-width: 2ch; color: #fff; font-weight: 700; text-align: right; }
.hb-caret { position: absolute; left: 0; top: 0; width: 2px; height: 0; opacity: 0; }
.hb-frm { position: absolute; left: 0; top: 0; width: 0; height: 0; border: 1.5px solid var(--c); border-radius: 50%; opacity: 0; box-sizing: border-box; }
.hb-frm b { position: absolute; left: 50%; top: calc(100% + 7px); translate: -50% 0; padding: 3px 5px; border-radius: 3px; background: var(--c);
  color: #fff; font: 600 10px/1 "JetBrains Mono", ui-monospace, monospace; white-space: nowrap; }
.hb-frm b:empty { display: none; }
/* selection box Copy drags over the chip */
.hb-sel { position: absolute; left: 0; top: 0; width: 0; height: 0; border: 1px solid var(--c); background: rgba(59,130,246,.1); opacity: 0; box-sizing: border-box; }
.hb-ring { position: absolute; left: 0; top: 0; width: 28px; height: 28px; margin: -14px 0 0 -14px; border-radius: 50%; border: 2px solid var(--c); opacity: 0; }
.hb-menu { position: absolute; left: 0; top: 0; display: grid; width: 170px; padding: 6px; border-radius: 10px; background: #1C1B21; color: #F3EEE3;
  font: 500 12px/1 "JetBrains Mono", ui-monospace, monospace; box-shadow: 0 14px 34px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.08); opacity: 0; transform-origin: 0 0; }
.hb-menu span { display: flex; align-items: center; height: 30px; padding: 0 10px; border-radius: 6px; }
.hb-menu span[data-on="1"] { background: var(--c); color: #fff; }
@media (prefers-reduced-motion: reduce) { .hb-layer { display: none !important; } }
`;
