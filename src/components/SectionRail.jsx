'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Arrow from '@/components/Arrow';

// Left rail: avatar + one tick per section (scroll-spy), label on hover.
// back / next default to project case studies; articles and labs pass their own.
// next: { title, href } (or { title, slug } for a project)
/**
 * @param {{
 *   items: { id: string, text: string }[],
 *   next?: { title: string, href?: string, slug?: string } | null,
 *   back?: { href: string, label: string },
 *   nextLabel?: string,
 * }} props
 */
export default function SectionRail({ items, next = null, back = { href: '/projects', label: 'All projects' }, nextLabel = 'Next case' }) {
  const nextHref = next ? next.href ?? `/projects/${next.slug}` : null;
  const [active, setActive] = useState('');
  useEffect(() => {
    const obs = items.map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(id); }, { rootMargin: '-30% 0px -60% 0px' });
      o.observe(el);
      return o;
    });
    return () => obs.forEach((o) => o && o.disconnect());
  }, [items]);

  // Only show once the first referenced section has entered the viewport.
  const [visible, setVisible] = useState(false);
  const firstId = items[0]?.id;
  useEffect(() => {
    const check = () => {
      const el = firstId && document.getElementById(firstId);
      setVisible(!!el && el.getBoundingClientRect().top <= 120);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [firstId]);

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  }
  const foot = { display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px', fontSize: 14, color: 'var(--ink-soft)', background: 'none', border: 0, cursor: 'pointer', textAlign: 'left', width: '100%', borderRadius: 10 };

  return (
    <>
    {/* Wide screens: always-visible contents list, active section in the accent */}
    <aside
      aria-label="Contents"
      className="hidden xl:block fixed z-40"
      style={{ left: 32, top: '24vh', width: 168, transition: 'opacity .35s ease, transform .35s ease', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(-12px)', pointerEvents: visible ? 'auto' : 'none' }}
    >
      <style>{`
        .toc-back { transition: color .2s ease; }
        .toc-back:hover { color: var(--ink) !important; }
        .toc-item { transition: color .2s ease, border-color .2s ease, padding-left .2s ease; }
        .toc-item:not([aria-current]):hover, .toc-item:not([aria-current]):focus-visible { color: var(--ink) !important; border-left-color: var(--ink-mute) !important; padding-left: 18px !important; }
      `}</style>
      <Link href={back.href} className="toc-back" style={{ display: 'inline-block', fontSize: 12, color: 'var(--ink-mute)', textDecoration: 'none', margin: '0 0 22px' }}><Arrow dir="left" /> {back.label}</Link>
      <p className="toc-label" style={{ fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 10, letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--ink-mute)', margin: '0 0 14px' }}>Contents</p>
      <nav style={{ borderLeft: '1px solid var(--line)' }}>
        {items.map(({ id, text }) => {
          const on = active === id;
          return (
            <button key={id} onClick={() => scrollTo(id)} aria-current={on ? 'true' : undefined}
              className="toc-item"
              style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 0, cursor: 'pointer', padding: '6px 8px 6px 14px', marginLeft: -1, borderLeft: `2px solid ${on ? 'var(--accent)' : 'transparent'}`, fontSize: 13, lineHeight: 1.35, color: on ? 'var(--accent)' : 'var(--ink-mute)', fontWeight: on ? 600 : 400 }}>
              {text}
            </button>
          );
        })}
      </nav>
      {next && (
        <Link href={nextHref} className="hover:text-[var(--ink)] transition-colors" style={{ display: 'block', margin: '18px 0 0', fontSize: 12, color: 'var(--ink-mute)', textDecoration: 'none' }}>
          {nextLabel} <Arrow /> <span style={{ color: 'var(--ink-soft)' }}>{next.title}</span>
        </Link>
      )}
    </aside>
    <aside
      className="hidden md:block xl:hidden fixed z-40"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      style={{ left: 24, top: '24vh', width: open ? 270 : 40, padding: 12, borderRadius: 20, background: open ? 'var(--surface)' : 'transparent', border: `1px solid ${open ? 'var(--line)' : 'transparent'}`, boxShadow: open ? '0 12px 32px rgba(0,0,0,0.12)' : 'none', transition: 'all .25s ease, opacity .35s ease, transform .35s ease', opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateX(-12px)', pointerEvents: visible ? 'auto' : 'none' }}
    >
      <Link href="/" aria-label="Back to homepage" className="block hover:opacity-80 transition-opacity" style={{ width: 24, height: 24, borderRadius: '50%', overflow: 'hidden', marginBottom: open ? 14 : 22 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/about_carousel/will2.jpg" alt="Will Booth" style={{ width: '120%', height: '120%', objectFit: 'cover', objectPosition: '20% 65%', marginTop: '-10%', display: 'block' }} />
      </Link>

      {!open ? (
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 11, paddingLeft: 2 }}>
          {items.map(({ id }) => {
            const on = active === id;
            return <span key={id} style={{ display: 'block', height: 2, width: on ? 23 : 13, background: on ? 'var(--ink)' : 'var(--ink-mute)', opacity: on ? 1 : 0.6, transition: 'width .2s' }} />;
          })}
        </nav>
      ) : (
        <>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {items.map(({ id, text }) => {
              const on = active === id;
              return (
                <button key={id} onClick={() => scrollTo(id)} className="hover:bg-[var(--line)] transition-colors"
                  style={{ ...foot, color: on ? 'var(--ink)' : 'var(--ink-soft)', background: on ? 'var(--line)' : undefined, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', display: 'block', fontWeight: on ? 500 : 400 }}>
                  {text}
                </button>
              );
            })}
          </nav>
          <div style={{ borderTop: '1px solid var(--line)', margin: '10px 0 6px' }} />
          <a href="mailto:wpb665@gmail.com" className="hover:bg-[var(--line)] transition-colors" style={{ ...foot, textDecoration: 'none' }}><Ico d="M3 6h18v12H3z M3 7l9 6 9-6" />Contact me</a>
          <button onClick={share} className="hover:bg-[var(--line)] transition-colors" style={foot}><Ico d="M12 15V3 M7.5 7.5L12 3l4.5 4.5 M5 12v8h14v-8" />{copied ? 'Link copied' : 'Share'}</button>
          {next && (
            <Link href={nextHref} className="hover:bg-[var(--line)] transition-colors" style={{ ...foot, textDecoration: 'none', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              <Ico d="M5 12h14 M13 6l6 6-6 6" /><span style={{ color: 'var(--ink)' }}>{nextLabel}</span> <span style={{ color: 'var(--ink-mute)', overflow: 'hidden', textOverflow: 'ellipsis' }}>· {next.title}</span>
            </Link>
          )}
        </>
      )}
    </aside>
    </>
  );
}

function Ico({ d }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><path d={d} /></svg>;
}

