'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import projects from '@/data/projects';
import NextUp from '@/components/NextUp';
import SectionRail from '@/components/SectionRail';

const mono = "var(--font-mono), 'Source Code Pro', ui-monospace, monospace";
const serif = 'var(--font-serif)';
const body = { fontSize: 17, lineHeight: 1.65, color: 'var(--ink-soft)', margin: '0 0 16px' };
const label = { fontFamily: mono, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-mute)' };
const card = { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 24 };

// Fades + lifts its children in when scrolled into view; delay staggers siblings.
function Reveal({ children, delay = 0, style }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); o.disconnect(); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ ...style, opacity: shown ? 1 : 0, transform: shown ? 'none' : 'translateY(28px)', transition: `opacity .7s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .7s cubic-bezier(.16,1,.3,1) ${delay}ms` }}>
      {children}
    </div>
  );
}

// Counts every number in a string (e.g. "20–30%") up from 0 when scrolled into view.
function CountUp({ value, duration = 1400 }) {
  const ref = useRef(null);
  const [p, setP] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf;
    setP(0);
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min((now - t0) / duration, 1);
        setP(1 - Math.pow(1 - t, 3));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    o.observe(el);
    return () => { o.disconnect(); cancelAnimationFrame(raf); };
  }, [duration]);
  const parts = String(value).split(/(\d+(?:\.\d+)?)/);
  return (
    <span ref={ref}>
      {parts.map((s, i) => {
        if (i % 2 === 0) return s;
        const dec = (s.split('.')[1] || '').length;
        return (parseFloat(s) * p).toFixed(dec);
      })}
    </span>
  );
}

const WIDE = new Set(['ul', 'columns', 'flow', 'widgets', 'table', 'placeholder', 'pair', 'img']);

function Block({ b, numbered = true }) {
  if (b.type === 'p') return <p style={body}>{b.text.split('**').map((t, i) => (i % 2 ? <span key={i} style={{ color: 'var(--ink)', fontWeight: 500 }}>{t}</span> : t))}</p>;
  // Framing statement, e.g. a how-might-we.
  if (b.type === 'statement') return <p style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 26, lineHeight: 1.3, color: 'var(--ink)', margin: '32px 0', paddingLeft: 20, borderLeft: '2px solid var(--accent)' }}>{b.text}</p>;
  // Two assets side by side with short captions (e.g. before / after).
  if (b.type === 'pair') return (
    <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, margin: '24px 0' }}>
      {b.items.map((it, i) => (
        <div key={i}>
          <div style={{ border: '1px dashed var(--ink-mute)', borderRadius: 20, minHeight: b.height ?? 260, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, ...label }}>Asset needed · {it.asset}</div>
          {it.caption && <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-mute)', margin: '10px 0 0' }}>{it.caption}</p>}
        </div>
      ))}
    </div>
  );
  if (b.type === 'h3') return <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em', color: 'var(--ink)', margin: '28px 0 12px', lineHeight: 1.25 }}>{b.text}</h3>;
  // Prose rows: hairline-divided, no boxes. Title left, text right.
  if (b.type === 'ul') return (
    <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 20px' }}>
      {b.items.map((it, i) => (
        <Reveal key={i} delay={(i % 4) * 80}>
          <li className="cs-stack" style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 48, padding: '16px 0', listStyle: 'none' }}>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em', lineHeight: 1.25, color: 'var(--ink)', margin: 0 }}>{it.title}</p>
            <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--ink-soft)', margin: 0 }}>{it.text}</p>
          </li>
        </Reveal>
      ))}
    </ul>
  );
  // Grouped run-in points: a mono group label, then short paragraphs with a medium-weight lead-in. No boxes or rules.
  if (b.type === 'columns') return (
    <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 64, margin: '24px 0 20px' }}>
      {b.groups.map((g, gi) => (
        <Reveal key={gi} delay={gi * 120}>
          <p style={{ ...label, color: 'var(--accent)', margin: '0 0 20px' }}>{g.heading}</p>
          {g.points.map((pt, i) => (
            <p key={i} style={{ ...body, fontSize: 17, margin: '0 0 18px' }}>
              <span style={{ color: 'var(--ink)', fontWeight: 500 }}>{pt.title}. </span>{pt.text}
            </p>
          ))}
        </Reveal>
      ))}
    </div>
  );
  // Process diagram: steps joined by arrows; the highlighted step is the accent.
  if (b.type === 'flow') return (
    <Reveal>
      <div style={{ margin: '24px 0 0' }}>
        {b.title && <p style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em', color: 'var(--ink)', margin: '0 0 20px' }}>{b.title}</p>}
        <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, flexWrap: 'wrap', rowGap: 12 }}>
          {b.steps.map((st, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', flex: '1 1 150px', minWidth: 0 }}>
              <div style={{ flex: 1, alignSelf: 'stretch', textAlign: 'center', padding: '18px 14px', borderRadius: 16, border: `${st.highlight ? 2 : 1}px solid ${st.highlight ? 'var(--accent)' : 'var(--line)'}`, background: st.highlight ? 'color-mix(in srgb, var(--accent) 8%, var(--surface))' : 'var(--surface)' }}>
                <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink)', margin: '0 0 6px', lineHeight: 1.25 }}>{st.title}</p>
                <p style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink-soft)', margin: 0 }}>{st.text}</p>
              </div>
              {i < b.steps.length - 1 && <span aria-hidden style={{ color: 'var(--ink-mute)', fontSize: 16, padding: '0 6px', flexShrink: 0 }}>→</span>}
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
  if (b.type === 'placeholder') return (
    <div style={{ margin: '24px 0', border: '1px dashed var(--ink-mute)', borderRadius: 20, minHeight: b.height ?? 260, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, ...label }}>
      Asset needed · {b.text}
    </div>
  );
  if (b.type === 'widgets') return (
    <div style={{ marginTop: 24 }}>
      {b.items.map((w, i) => (
        <Reveal key={i}>
          <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 32, padding: '20px 0', alignItems: 'start' }}>
            <div style={{ border: '1px dashed var(--ink-mute)', borderRadius: 14, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', ...label }}>Screenshot</div>
            <div>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em', lineHeight: 1.25, color: 'var(--ink)', margin: '0 0 6px' }}>{w.name}</p>
              <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--ink-soft)', margin: '0 0 6px' }}>{w.what}</p>
              <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--accent)', margin: 0 }}>{w.why}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
  if (b.type === 'img') return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={b.src} alt="" style={{ width: '100%', borderRadius: 20, border: '1px solid var(--line)', display: 'block', margin: '8px 0 0' }} />
  );
  if (b.type === 'caption') return <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-mute)', margin: '10px 0 16px' }}>{b.text}</p>;
  return null;
}

function Table({ b }) {
  return (
    <div style={{ ...card, padding: '8px 24px', overflowX: 'auto', marginTop: 24 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, lineHeight: 1.6, color: 'var(--ink-soft)' }}>
        <thead>
          <tr>{b.columns.map((c) => <th key={c} style={{ ...label, textAlign: 'left', padding: '14px 16px 10px 0', fontWeight: 400, borderBottom: '1px solid var(--line)' }}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {b.rows.map((r, ri) => (
            <tr key={ri}>
              {r.map((cell, ci) => (
                <td key={ci} style={{ padding: '14px 16px 14px 0', verticalAlign: 'top', borderBottom: ri < b.rows.length - 1 ? '1px solid var(--line)' : 0, color: ci === 0 ? 'var(--ink)' : undefined, fontWeight: ci === 0 ? 500 : 400 }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CaseStudyLayout({ project }) {
  const sections = project.articleSections ?? [];
  const rail = sections.map((s) => ({ id: s.id, text: s.tocLabel ?? s.eyebrow ?? s.heading }));
  const meta = project.metaItems ?? [];
  const next = project.nextProject && projects.find((p) => p.slug === project.nextProject.slug);
  const subline = [(project.category ?? []).join(' · '), project.season, project.duration].filter(Boolean);

  return (
    <div className="paper-shell theme-paper min-h-screen -mt-20 pt-28 pb-20" style={{ overflowX: 'hidden', '--accent': project.accent ?? '#1B7A3E' }}>
      <SectionRail items={rail} next={next} />

      <style>{`@media (max-width: 640px) { .cs-stats { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; } .cs-stack { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; } }`}</style>
      {/* Hero */}
      <header style={{ maxWidth: 888, margin: '0 auto', padding: '40px 24px 0', textAlign: 'center' }}>
        <h1 style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 41, lineHeight: 1.1, color: 'var(--ink)', margin: '0 0 24px' }}>
          {project.heroTitle ?? project.title}
        </h1>
        <p style={{ ...label, margin: 0, display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          {subline.map((s, i) => <span key={i}>{i > 0 && <span style={{ marginRight: 14 }}>·</span>}{s}</span>)}
        </p>
      </header>

      <div style={{ maxWidth: 888, margin: '0 auto', padding: '0 24px' }}>
        {project.cardImage && (
          <Reveal style={{ marginTop: 40, borderRadius: 28, overflow: 'hidden', height: 420, background: 'var(--surface)' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.cardImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </Reveal>
        )}

        {/* Bento: summary + meta, then stats */}
        <div style={{ display: 'grid', gridTemplateColumns: meta.length ? '1.1fr 1fr' : '1fr', gap: 12, marginTop: 24 }}>
          <Reveal style={{ ...card, padding: 28 }}>
            <p style={{ ...label, margin: '0 0 12px' }}>Summary</p>
            <p style={{ fontSize: 18, lineHeight: 1.55, color: 'var(--ink)', margin: 0 }}>{project.heroDescription ?? project.description}</p>
          </Reveal>
          {meta.length > 0 && <Reveal delay={120} style={{ ...card, padding: 28, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 28px', alignContent: 'start' }}>
            {meta.map(([k, v]) => (
              <div key={k}>
                <p style={{ ...label, margin: '0 0 6px' }}>{k}</p>
                <p style={{ fontSize: 16, lineHeight: 1.45, color: 'var(--ink)', margin: 0 }}>{v}</p>
              </div>
            ))}
          </Reveal>}
        </div>
        {project.impactStats?.length > 0 && (
          <div className="cs-stats" style={{ display: 'grid', gridTemplateColumns: `repeat(${project.impactStats.length}, 1fr)`, gap: 12, marginTop: 12 }}>
            {project.impactStats.map((s, i) => (
              <Reveal key={i} delay={i * 120} style={{ ...card, padding: '22px 22px 24px' }}>
                <p style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 32, lineHeight: 1, color: 'var(--accent)', margin: '0 0 12px' }}><CountUp value={s.value} /></p>
                <p style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink)', fontWeight: 500, margin: 0 }}>{s.label}</p>
              </Reveal>
            ))}
          </div>
        )}

        {/* Sections: eyebrow + statement heading, then one reading column; visuals break out wide */}
        <div style={{ maxWidth: 840, margin: '0 auto' }}>
        {sections.map((sec, i) => (
          <section key={sec.id} id={sec.id} style={{ scrollMarginTop: 100, marginTop: 96 }}>
            <Reveal><p style={{ ...label, margin: '0 0 16px' }}>{String(i + 1).padStart(2, '0')} · {sec.eyebrow ?? sec.heading}</p></Reveal>
            <Reveal delay={100}><h2 style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 34, lineHeight: 1.15, color: 'var(--ink)', margin: '0 0 32px' }}>{sec.heading}</h2></Reveal>
            <div>
              {sec.blocks.map((b, bi) => (
                WIDE.has(b.type)
                  ? (b.type === 'table' ? <Reveal key={bi}><Table b={b} /></Reveal> : <Reveal key={bi}><Block b={b} /></Reveal>)
                  : <Reveal key={bi}><div><Block b={b} /></div></Reveal>
              ))}
            </div>
          </section>
        ))}
        </div>

        {next && (
          <Reveal style={{ marginTop: 96 }}>
            <NextUp href={`/projects/${next.slug}`} title={next.title} description={next.description} cta="View project" />
          </Reveal>
        )}
      </div>
    </div>
  );
}
