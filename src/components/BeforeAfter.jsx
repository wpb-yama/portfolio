'use client';

import { useEffect, useRef, useState } from 'react';

// Before/after slider: one frame, drag (or use arrow keys) to wipe between the two images.
// Both images are top-aligned at the same width; the frame's aspect ratio decides where they crop.
// On first scroll into view it sweeps back and forth once to show it can be dragged.
export default function BeforeAfter({ b }) {
  const [pos, setPos] = useState(50);
  const frame = useRef(null);
  const touched = useRef(false);
  const anim = useRef(0);

  useEffect(() => {
    const el = frame.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // 50 → 25 → 75 → 50, eased, ~2.4s, after a short pause.
      const keys = [50, 25, 75, 50];
      const seg = 800;
      const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      let start = 0;
      const tick = (now) => {
        if (touched.current) return;
        if (!start) start = now;
        const t = (now - start) / seg;
        const i = Math.floor(t);
        if (i >= keys.length - 1) { setPos(50); return; }
        setPos(keys[i] + (keys[i + 1] - keys[i]) * ease(t - i));
        anim.current = requestAnimationFrame(tick);
      };
      const wait = setTimeout(() => { anim.current = requestAnimationFrame(tick); }, 400);
      anim.current = -wait; // negative = pending timeout
    }, { threshold: 0.6 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (anim.current < 0) clearTimeout(-anim.current); else cancelAnimationFrame(anim.current);
    };
  }, []);

  const stop = () => {
    touched.current = true;
    if (anim.current < 0) clearTimeout(-anim.current); else cancelAnimationFrame(anim.current);
  };
  const moveTo = (clientX) => {
    const r = frame.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const onDown = (e) => {
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    moveTo(e.clientX);
  };
  const onMove = (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e.clientX); };
  const onKey = (e) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      stop();
      setPos((p) => (e.key === 'Home' ? 0 : e.key === 'End' ? 100 : Math.min(100, Math.max(0, p + (e.key === 'ArrowLeft' ? -step : step)))));
    }
  };

  const img = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block', pointerEvents: 'none', userSelect: 'none' };
  const chip = { position: 'absolute', top: 12, padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600, color: '#fff', background: 'rgba(20,20,20,0.65)', pointerEvents: 'none', transition: 'opacity 0.2s' };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 0 0' }}>
      <div ref={frame} onPointerDown={onDown} onPointerMove={onMove}
        style={{ position: 'relative', width: b.width ?? 340, maxWidth: '100%', aspectRatio: b.ratio ?? '9 / 16', overflow: 'hidden', borderRadius: 24, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'ew-resize', touchAction: 'pan-y', userSelect: 'none' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.after} alt={b.afterAlt ?? ''} draggable={false} style={img} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.before} alt={b.beforeAlt ?? ''} draggable={false} style={{ ...img, clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <span style={{ ...chip, left: 12, opacity: pos > 12 ? 1 : 0 }}>{b.beforeLabel ?? 'Before'}</span>
        <span style={{ ...chip, right: 12, opacity: pos < 88 ? 1 : 0 }}>{b.afterLabel ?? 'After'}</span>
        <div aria-hidden style={{ position: 'absolute', top: 0, bottom: 0, left: `${pos}%`, width: 2, marginLeft: -1, background: '#fff', boxShadow: '0 0 6px rgba(0,0,0,0.35)', pointerEvents: 'none' }} />
        <div role="slider" tabIndex={0} aria-label={b.label ?? 'Drag to compare before and after'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} aria-valuetext={`${Math.round(pos)}% before`} onKeyDown={onKey}
          style={{ position: 'absolute', top: '50%', left: `${pos}%`, width: 44, height: 44, margin: '-22px 0 0 -22px', borderRadius: 999, background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink)' }}>
          <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden><path d="M6 1 1 6l5 5M14 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  );
}
