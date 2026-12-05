'use client';

import { useEffect, useRef, useState, ViewTransition } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import projects from '@/data/projects';
import { labItems } from '@/data/labs';
import SectionRail from '@/components/SectionRail';
import SystemMap from '@/components/SystemMap';
import Arrow from '@/components/Arrow';
import Breadcrumbs from '@/components/Breadcrumbs';
import BeforeAfter from '@/components/BeforeAfter';
import { BlueprintOverlay } from '@/components/Blueprint';
import { rememberProject } from '@/components/ProjectCardTransition';
import { geist, geistMono } from '@/lib/fonts';

const mono = "var(--font-mono), 'Source Code Pro', ui-monospace, monospace";
const serif = 'var(--font-serif)';
const body = { fontSize: 17, lineHeight: 1.65, color: 'var(--ink-soft)', margin: '0 0 16px' };
// Small sentence-case label (no caps anywhere in the case studies).
const label = { fontSize: 13, fontWeight: 500, color: 'var(--ink-mute)' };
const card = { background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 24 };
// Sentence-case small label for figure captions and group titles (no all-caps).
const caption = { fontSize: 14, lineHeight: 1.5, fontWeight: 500, color: 'var(--ink-mute)' };

// Two ticket entries; clicking one opens a modal with the full spec.
function SpecCard({ spec }) {
  const [open, setOpen] = useState(null);
  const entry = open === null ? null : spec.entries[open];
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);
  return (
    <div>
      <style>{`
        .cs-ticket { transition: background-color .2s ease; }
        .cs-ticket:hover, .cs-ticket:focus-visible { background: var(--surface) !important; }
        .cs-ticket .cs-ticket-go { transition: transform .2s ease, color .2s ease; }
        .cs-ticket:hover .cs-ticket-go, .cs-ticket:focus-visible .cs-ticket-go { transform: translateX(4px); color: var(--accent); }
      `}</style>
      <p style={{ ...caption, margin: '0 0 12px' }}>{spec.title}</p>
      {/* Hairline-split panel, matching the problem cards */}
      <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.entries.length}, minmax(0, 1fr))`, gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 20, overflow: 'hidden' }}>
        {spec.entries.map((e, i) => {
          const [num, kind] = e.tag.split('·').map((s) => s.trim());
          return (
            <button key={i} type="button" onClick={() => setOpen(i)} aria-haspopup="dialog" className="cs-ticket"
              style={{ textAlign: 'left', cursor: 'pointer', background: 'var(--paper)', border: 0, padding: '26px 28px 22px', display: 'flex', flexDirection: 'column', font: 'inherit', color: 'inherit' }}>
              <span style={{ fontFamily: mono, fontSize: 12, color: 'var(--accent)' }}>
                {num.replace(/\d+/, (d) => d.padStart(2, '0'))}{kind && <span style={{ color: 'var(--ink-mute)' }}> · {kind}</span>}
              </span>
              <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.3, color: 'var(--ink)', margin: '14px 0 8px' }}>{e.title}</span>
              <span style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)' }}>{e.summary}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto', paddingTop: 20 }}>
                <span style={{ fontFamily: mono, fontSize: 11.5, color: 'var(--ink-mute)', marginRight: 'auto' }}>
                  {e.sections.length} sections · {e.sections.reduce((n, s) => n + (s.items?.length ?? 0), 0)} points
                </span>
                <span className="cs-ticket-go" style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)', whiteSpace: 'nowrap' }}>Read ticket <Arrow /></span>
              </span>
            </button>
          );
        })}
      </div>
      {entry && (
        <div onClick={() => setOpen(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(20,20,20,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div role="dialog" aria-modal="true" aria-label={entry.title} onClick={(ev) => ev.stopPropagation()}
            style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 24, width: 'min(720px, 100%)', maxHeight: '85vh', overflowY: 'auto', padding: '28px 32px', position: 'relative' }}>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close"
              style={{ position: 'absolute', top: 16, right: 18, background: 'none', border: 0, fontSize: 28, lineHeight: 1, cursor: 'pointer', color: 'var(--ink-mute)' }}>×</button>
            <p style={{ ...label, color: 'var(--accent)', margin: '0 0 6px' }}>{entry.tag}</p>
            <h3 className="cs-display" style={{ fontFamily: serif, fontWeight: 400, fontSize: 28, color: 'var(--ink)', margin: '0 0 18px' }}>{entry.title}</h3>
            {entry.sections.map((s, si) => (
              <div key={si} style={{ marginBottom: 18 }}>
                <p style={{ ...label, margin: '0 0 8px' }}>{s.heading}</p>
                {s.text && <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)', margin: '0 0 6px' }}>{s.text}</p>}
                {s.items && <ul style={{ margin: 0, paddingLeft: 20, listStyleType: 'disc', fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)' }}>{s.items.map((t, ti) => <li key={ti} style={{ marginBottom: 5, display: 'list-item', listStyleType: 'disc' }}>{t}</li>)}</ul>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Small stroke icons for the architecture diagram.
function Icon({ name }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden>
      {name === 'screen' && <><rect x="2.5" y="3.5" width="15" height="11" rx="2" {...p} /><path d="M7 17.5h6M10 14.5v3" {...p} /></>}
      {name === 'braces' && <><path d="M7.5 3.5C5.5 3.5 5.5 5 5.5 6.5S5 9.5 3.5 10c1.5.5 2 2 2 3.5s0 3 2 3" {...p} /><path d="M12.5 3.5c2 0 2 1.5 2 3s.5 3 2 3.5c-1.5.5-2 2-2 3.5s0 3-2 3" {...p} /></>}
      {name === 'sliders' && <><path d="M4 6h12M4 14h12" {...p} /><circle cx="8" cy="6" r="2" {...p} style={{ fill: 'var(--surface)' }} /><circle cx="13" cy="14" r="2" {...p} style={{ fill: 'var(--surface)' }} /></>}
    </svg>
  );
}

// Illustrative CMS wireframe: widget ordering, status and scheduling. Not a real screenshot.
function CmsMock({ b }) {
  const pill = (status) => {
    const tone = status === 'Live' ? { bg: 'color-mix(in srgb, #15803D 14%, var(--paper))', fg: '#15803D' }
      : status === 'Scheduled' ? { bg: 'color-mix(in srgb, var(--accent) 14%, var(--paper))', fg: 'var(--accent)' }
      : { bg: 'var(--line)', fg: 'var(--ink-mute)' };
    return <span style={{ fontSize: 12, fontWeight: 500, padding: '3px 9px', borderRadius: 999, background: tone.bg, color: tone.fg, whiteSpace: 'nowrap' }}>{status}</span>;
  };
  return (
    <div role="img" aria-label={b.alt} style={{ ...card, borderRadius: 20, overflow: 'hidden', margin: '24px 0 0', display: 'grid', gridTemplateColumns: '168px 1fr' }} className="cs-cms">
      <div className="cs-cms-side" style={{ borderRight: '1px solid var(--line)', padding: '18px 12px', background: 'color-mix(in srgb, var(--ink) 3%, var(--surface))' }}>
        <p style={{ ...caption, color: 'var(--ink)', margin: '0 8px 14px' }}>Lobby CMS</p>
        {b.nav.map((n, i) => (
          <p key={n} style={{ fontSize: 14, margin: '0 0 2px', padding: '7px 8px', borderRadius: 8, color: i === 0 ? 'var(--ink)' : 'var(--ink-mute)', background: i === 0 ? 'var(--paper)' : 'transparent', fontWeight: i === 0 ? 500 : 400 }}>{n}</p>
        ))}
      </div>
      <div style={{ padding: '18px 20px 20px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <p style={{ fontSize: 17, fontWeight: 500, color: 'var(--ink)', margin: 0, marginRight: 'auto' }}>{b.title}</p>
          <span style={{ fontSize: 13, color: 'var(--ink-soft)', border: '1px solid var(--line)', borderRadius: 8, padding: '5px 10px', background: 'var(--paper)' }}>{b.brand} ▾</span>
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--paper)', background: 'var(--ink)', borderRadius: 8, padding: '6px 12px' }}>Publish</span>
        </div>
        {b.rows.map((r, i) => (
          <div key={r.name} className="cs-cms-row" style={{ display: 'grid', gridTemplateColumns: '18px 22px minmax(0, 1fr) auto auto 34px', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 6, borderRadius: 12, background: 'var(--paper)', border: `1px solid ${i === b.drag ? 'var(--accent)' : 'var(--line)'}`, boxShadow: i === b.drag ? '0 8px 20px rgba(0,0,0,0.10)' : 'none', transform: i === b.drag ? 'translateX(6px)' : 'none' }}>
            <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden style={{ color: 'var(--ink-mute)' }}>{[2, 7, 12].map((y) => [2, 8].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.3" fill="currentColor" />))}</svg>
            <span className="cs-cms-num" style={{ fontSize: 13, color: 'var(--ink-mute)' }}>{i + 1}</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 14, fontWeight: 500, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</span>
              <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-mute)' }}>{r.type}</span>
            </span>
            <span className="cs-cms-when" style={{ fontSize: 12, color: 'var(--ink-mute)', whiteSpace: 'nowrap' }}>{r.when}</span>
            {pill(r.status)}
            <span aria-hidden className="cs-cms-toggle" style={{ width: 30, height: 18, borderRadius: 999, background: r.status === 'Draft' ? 'var(--line)' : 'var(--ink)', position: 'relative' }}>
              <span style={{ position: 'absolute', top: 2, left: r.status === 'Draft' ? 2 : 14, width: 14, height: 14, borderRadius: 999, background: 'var(--paper)' }} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Illustrative live event cards showing the score tracker and each odds state. Not a real screenshot.
function InPlayMock({ b }) {
  const states = {
      selected: { background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' },
      up: { background: 'color-mix(in srgb, #15803D 12%, var(--paper))', color: '#15803D', borderColor: '#15803D' },
      down: { background: 'color-mix(in srgb, #B91C1C 10%, var(--paper))', color: '#B91C1C', borderColor: '#B91C1C' },
      locked: { background: 'var(--line)', color: 'var(--ink-mute)', borderColor: 'var(--line)' },
      blank: { background: 'transparent', color: 'var(--ink-mute)', borderColor: 'var(--line)', borderStyle: 'dashed' },
    };
  const Odd = ({ o }) => {
    const st = states[o.state] ?? {};
    return (
      <span style={{ flex: '1 1 0', minWidth: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, padding: '8px 10px', borderRadius: 10, border: '1px solid var(--line)', background: 'var(--paper)', fontSize: 13, color: 'var(--ink)', ...st }}>
        <span style={{ opacity: 0.75 }}>{o.label}</span>
        <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
          {o.state === 'up' && '▲'}{o.state === 'down' && '▼'}
          {o.state === 'locked'
            ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="currentColor" /><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            : o.price ?? ''}
        </span>
      </span>
    );
  };
  return (
    <div role="img" aria-label={b.alt} style={{ ...card, borderRadius: 20, padding: 16, margin: '24px 0 0' }}>
      <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: `repeat(${b.events.length}, minmax(0, 1fr))`, gap: 12 }}>
        {b.events.map((e) => (
          <div key={e.league} style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 14, padding: '14px 14px 12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 12.5, color: 'var(--ink-mute)', marginRight: 'auto' }}>{e.league}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#fff', background: '#B91C1C', borderRadius: 999, padding: '2px 8px' }}>LIVE</span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent)' }}>{e.clock}</span>
            </div>
            {e.teams.map(([team, score]) => (
              <div key={team} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, color: 'var(--ink)', margin: '0 0 6px' }}>
                <span>{team}</span><span style={{ fontWeight: 600 }}>{score}</span>
              </div>
            ))}
            <p style={{ fontSize: 12, color: 'var(--ink-mute)', margin: '10px 0 6px' }}>{e.market}</p>
            <div style={{ display: 'flex', gap: 6 }}>{e.odds.map((o) => <Odd key={o.label} o={o} />)}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', margin: '14px 4px 2px' }}>
        {b.legend.map(([state, text]) => (
          <span key={state} style={{ ...caption, fontWeight: 400, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span aria-hidden style={{ width: 12, height: 12, borderRadius: 4, border: '1px solid var(--line)', ...states[state] }} />{text}
          </span>
        ))}
      </div>
    </div>
  );
}

// Bar tones shared by the issue diagrams.
const tones = {
  wait: { background: 'repeating-linear-gradient(135deg, var(--line) 0 6px, transparent 6px 12px)', border: '1px solid var(--line)', color: 'var(--ink-soft)' },
  accent: { background: 'color-mix(in srgb, var(--accent) 12%, var(--paper))', border: '1px solid var(--accent)', color: 'var(--accent)' },
  ink: { background: 'var(--ink)', border: '1px solid var(--ink)', color: 'var(--paper)' },
  plain: { background: 'var(--paper)', border: '1px solid var(--line)', color: 'var(--ink)' },
};

// Gantt-style lanes: who was doing what over time, with optional check-in markers and a milestone line.
function Timeline({ v }) {
  const pct = (x) => `${(x / v.max) * 100}%`;
  return (
    <div role="img" aria-label={v.alt}>
      {v.lanes.map((lane) => (
        <div key={lane.label} className="cs-tl-lane" style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 12, alignItems: 'center', marginBottom: 10 }}>
          <span style={{ ...caption }}>{lane.label}</span>
          <div style={{ position: 'relative', height: 34 }}>
            {lane.bars.map((bar) => (
              <span key={bar.text} className="cs-tl-bar" style={{ position: 'absolute', top: 0, bottom: 0, left: pct(bar.from), width: `calc(${pct(bar.to - bar.from)} - 4px)`, borderRadius: 8, display: 'flex', alignItems: 'center', padding: '0 10px', fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tones[bar.tone] }}>{bar.text}</span>
            ))}
            {(lane.markers ?? []).map((m) => (
              <span key={m} title={v.markerLabel} style={{ position: 'absolute', top: '100%', left: pct(m), width: 10, height: 10, background: 'var(--accent)', border: '2px solid var(--surface)', transform: 'translate(-50%, -50%) rotate(45deg)', borderRadius: 2 }} />
            ))}
          </div>
        </div>
      ))}
      <div className="cs-tl-lane" style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 12 }}>
        <span />
        <div style={{ position: 'relative', height: 20, borderTop: '1px solid var(--line)' }}>
          {v.ticks.map((t) => (
            <span key={t} style={{ position: 'absolute', top: 6, left: pct(t), transform: t === 0 ? 'none' : 'translateX(-50%)', fontSize: 12, color: 'var(--ink-mute)', whiteSpace: 'nowrap' }}>{t === 0 ? 'Start' : `${t} ${v.unit}${t === 1 ? '' : 's'}`}</span>
          ))}
        </div>
      </div>
      {v.markerLabel && (
        <p style={{ ...caption, fontWeight: 400, margin: '10px 0 0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span aria-hidden style={{ width: 8, height: 8, background: 'var(--accent)', transform: 'rotate(45deg)', borderRadius: 1 }} />{v.markerLabel}
        </p>
      )}
    </div>
  );
}

// Same chain shown twice: only the highlighted end changes between rows.
function Swap({ v }) {
  const Node = ({ text, tone, dashed }) => (
    <span style={{ flex: '1 1 0', minWidth: 0, textAlign: 'center', fontSize: 13, fontWeight: 500, lineHeight: 1.3, padding: '9px 8px', borderRadius: 10, ...tones[tone], ...(dashed && { borderStyle: 'dashed' }) }}>{text}</span>
  );
  const Arrow = () => <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" style={{ flexShrink: 0, color: 'var(--ink-mute)' }}><path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return (
    <div role="img" aria-label={v.alt}>
      {v.rows.map((r, i) => (
        <div key={r.label} className="cs-tl-lane" style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: 12, alignItems: 'center', marginBottom: i < v.rows.length - 1 ? 10 : 0 }}>
          <span style={{ ...caption }}>{r.label}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {r.chain.map((n, ni) => [ni > 0 && <Arrow key={`a${ni}`} />, <Node key={ni} {...n} />])}
          </div>
        </div>
      ))}
      {v.note && <p style={{ ...caption, fontWeight: 400, margin: '12px 0 0' }}>{v.note}</p>}
    </div>
  );
}

// Image that opens full size on click/tap; the overlay scrolls so detail is readable on phones.
// Player journeys: one lane per widget, numbered steps on a line, both lanes curving into one shared end card.
function Journey({ b }) {
  return (
    <div className="cs-jr" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 56px minmax(0, 200px)', alignItems: 'stretch', margin: '24px 0 0' }}>
      <div style={{ display: 'grid', gap: 16 }}>
        {b.lanes.map((ln, li) => (
          <div key={li} style={{ ...card, borderRadius: 20, padding: '20px 24px 22px' }}>
            <p style={{ ...caption, color: 'var(--accent)', margin: 0 }}>{ln.name}</p>
            {ln.question && <p style={{ fontSize: 17, fontWeight: 500, color: 'var(--ink)', margin: '2px 0 20px', letterSpacing: '-0.01em' }}>{ln.question}</p>}
            <ol className="cs-jr-steps" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: `repeat(${ln.steps.length}, minmax(0, 1fr))`, gap: 16, position: 'relative' }}>
              <span aria-hidden className="cs-jr-line" style={{ position: 'absolute', top: 14, left: `calc(100% / ${ln.steps.length * 2})`, right: `calc(100% / ${ln.steps.length * 2})`, borderTop: '1.5px solid var(--line)' }} />
              {ln.steps.map((st, si) => (
                <li key={si} className="cs-jr-step" style={{ listStyle: 'none', position: 'relative', textAlign: 'center' }}>
                  <span style={{ width: 28, height: 28, borderRadius: 99, margin: '0 auto 12px', display: 'grid', placeItems: 'center', background: 'var(--paper)', border: '1.5px solid var(--accent)', color: 'var(--accent)', fontFamily: mono, fontSize: 12, position: 'relative' }}>{si + 1}</span>
                  <span style={{ display: 'block' }}>
                    <span style={{ display: 'block', fontSize: 15, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.3, margin: '0 0 4px' }}>{st.title}</span>
                    <span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)' }}>{st.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      {/* Connectors: each lane's middle curves into the end card */}
      <svg className="cs-jr-link" aria-hidden viewBox="0 0 56 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
        {[25, 75].map((y) => <path key={y} d={`M0 ${y} C 34 ${y}, 22 50, 56 50`} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <div className="cs-jr-end" style={{ alignSelf: 'center', background: 'var(--accent)', color: '#fff', borderRadius: 20, padding: '24px 22px', textAlign: 'center' }}>
        <span style={{ width: 44, height: 44, borderRadius: 99, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}>
          <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg>
        </span>
        <p style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.25, margin: '0 0 6px' }}>{b.end.title}</p>
        <p style={{ fontSize: 14, lineHeight: 1.5, margin: 0, opacity: 0.85 }}>{b.end.text}</p>
      </div>
    </div>
  );
}

// The lobby, folded: one strip per section, in page order. Pointing at a strip (or focusing / tapping it)
// unfolds that section to full size; the others stay folded. Opening waits for real pointer movement plus
// a short pause, so strips shifting under a still pointer don't set off a chain of openings.
function LobbyExplorer({ b }) {
  const [open, setOpen] = useState(b.open ?? 0);
  const [w, setW] = useState(0);
  const wrap = useRef(null);
  const timer = useRef(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(timer.current); };
  }, []);
  const intend = (i) => {
    if (i === open) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(i), 140);
  };
  return (
    <div ref={wrap} className="cs-lobby" style={{ margin: '24px 0 0', background: '#000', borderRadius: 20, border: '1px solid var(--line)', overflow: 'hidden' }}
      onMouseLeave={() => clearTimeout(timer.current)}>
      {b.items.map((it, i) => {
        const on = i === open;
        const pad = w < 600 ? 12 : 20; // side padding; the lobby comp itself runs edge to edge
        const h = w ? Math.round(((w - 2 * pad) * it.h) / it.w) + pad + 6 : 0;
        return (
          <div key={it.src} onMouseMove={() => intend(i)} style={{ borderTop: i ? '1px solid #1d1f1e' : 0 }}>
            <button type="button" className="cs-lobby-head" aria-expanded={on} aria-controls={`lobby-${i}`}
              onClick={() => setOpen(on ? -1 : i)} onFocus={() => setOpen(i)}
              style={{ position: 'relative', width: '100%', height: 56, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', border: 0, background: on ? '#0b0c0c' : '#000', color: '#fff', cursor: 'pointer', textAlign: 'left', overflow: 'hidden', font: 'inherit' }}>
              {/* folded: a sliver of the section shows through behind the label */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.src} alt="" aria-hidden loading="lazy" className="cs-lobby-sliver"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', opacity: on ? 0 : 0.42, transition: 'opacity .3s ease', pointerEvents: 'none' }} />
              <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.7) 45%, rgba(0,0,0,0.15) 100%)', opacity: on ? 0 : 1, transition: 'opacity .3s ease', pointerEvents: 'none' }} />
              <span style={{ position: 'relative', fontFamily: mono, fontSize: 12, color: 'rgba(255,255,255,0.55)', width: 22, flexShrink: 0 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ position: 'relative', fontSize: 15.5, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{it.name}</span>
              <span className="cs-lobby-desc" style={{ position: 'relative', flex: 1, minWidth: 0, fontSize: 13.5, color: 'rgba(255,255,255,0.68)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{it.text}</span>
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" style={{ position: 'relative', flexShrink: 0, marginLeft: 'auto', transform: on ? 'rotate(180deg)' : 'none', transition: 'transform .3s ease', opacity: 0.7 }}>
                <path d="M3 5.5 7 9.5 11 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div id={`lobby-${i}`} role="region" aria-label={it.name} className="cs-lobby-panel"
              style={{ height: on ? h : 0, overflow: 'hidden', transition: 'height .38s cubic-bezier(.2,.7,.2,1)' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div style={{ padding: `6px ${pad}px ${pad}px`, background: '#0b0c0c' }}>
                <img src={it.src} alt={`${it.name}: ${it.text}`} loading="lazy" width={it.w} height={it.h} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8 }} />
              </div>
            </div>
            {on && <p className="cs-lobby-mdesc" style={{ display: 'none', margin: 0, padding: '10px 20px 14px', fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.72)', background: '#0b0c0c' }}>{it.text}</p>}
          </div>
        );
      })}
    </div>
  );
}

// Measurement funnel: tracked steps as bars that narrow towards the end; results slot on the right.
function Funnel({ b }) {
  const n = b.steps.length;
  return (
    <ol style={{ listStyle: 'none', padding: 0, margin: '24px 0 0', display: 'grid', gap: 8, justifyItems: 'center' }}>
      {b.steps.map((st, i) => (
        <li key={i} className="cs-fn-row" style={{ listStyle: 'none', width: `${100 - (i * 36) / Math.max(n - 1, 1)}%`, display: 'grid', gridTemplateColumns: '32px minmax(0, 1fr) auto', alignItems: 'center', gap: 14, padding: '14px 20px', borderRadius: 14,
          background: `color-mix(in srgb, var(--accent) ${16 - i * 2}%, var(--paper))`, border: '1px solid color-mix(in srgb, var(--accent) 22%, var(--paper))' }}>
          <span style={{ fontFamily: mono, fontSize: 12, color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</span>
          <span>
            <span style={{ display: 'block', fontSize: 16, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.3 }}>{st.title}</span>
            <span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.45, color: 'var(--ink-soft)' }}>{st.text}</span>
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: 'var(--ink-mute)', whiteSpace: 'nowrap', padding: '4px 10px', borderRadius: 999, border: '1px dashed var(--ink-mute)' }}>{b.pending ?? 'To follow'}</span>
        </li>
      ))}
    </ol>
  );
}

function IntroVideo({ it }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const start = () => { setPlaying(true); ref.current?.play(); };
  return (
    <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', border: '1px solid var(--line)', background: 'var(--surface)' }}>
      <video ref={ref} controls={playing} muted playsInline preload="none" poster={it.poster} aria-label={it.alt}
        style={{ width: '100%', aspectRatio: '16 / 9', display: 'block' }}>
        {it.mobileSrc && <source src={it.mobileSrc} type="video/mp4" media="(max-width: 768px)" />}
        <source src={it.src} type="video/mp4" />
      </video>
      {!playing && (
        <button type="button" onClick={start} aria-label={`Play the ${it.name} video`} className="cs-intro-play"
          style={{ position: 'absolute', inset: 0, border: 0, padding: 0, background: 'transparent', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
          <span style={{ width: 58, height: 58, borderRadius: 99, background: 'var(--accent)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 10px 26px rgba(0,0,0,0.22)', transition: 'transform .2s ease' }}>
            <svg width="18" height="18" viewBox="0 0 12 12" aria-hidden style={{ marginLeft: 3 }}><path d="M2.5 1.5v9l8-4.5z" fill="currentColor" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}

// Feature films side by side under the summary: name and the question each answers, then the video (click to play).
function IntroVideos({ v }) {
  return (
    <Reveal style={{ marginTop: 40 }}>
      <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: `repeat(${v.items.length}, minmax(0, 1fr))`, gap: 20 }}>
        {v.items.map((it) => (
          <figure key={it.src} style={{ margin: 0 }}>
            <p style={{ ...caption, color: 'var(--accent)', margin: 0 }}>{it.name}</p>
            <p style={{ fontSize: 18, fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--ink)', margin: '2px 0 12px' }}>{it.question}</p>
            <IntroVideo it={it} />
            {it.text && <figcaption style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)', margin: '12px 0 0' }}>{it.text}</figcaption>}
          </figure>
        ))}
      </div>
      {v.caption && <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-mute)', margin: '16px 0 0', textAlign: 'center' }}>{v.caption}</p>}
    </Reveal>
  );
}

function ZoomImg({ src, alt, style }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Enlarge image${alt ? `: ${alt}` : ''}`}
        style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', cursor: 'zoom-in', position: 'relative', ...style }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} style={{ width: '100%', maxHeight: 560, objectFit: 'cover', borderRadius: 20, border: '1px solid var(--line)', display: 'block' }} />
        <span aria-hidden style={{ position: 'absolute', right: 10, bottom: 10, width: 30, height: 30, borderRadius: 999, background: 'rgba(20,20,20,0.6)', color: '#fff', fontSize: 15, lineHeight: '30px', textAlign: 'center' }}>⤢</span>
      </button>
      {open && (
        <div onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={alt || 'Image'}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(20,20,20,0.85)', overflow: 'auto', display: 'flex', cursor: 'zoom-out' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="cs-zoom-img" style={{ margin: 'auto', padding: 16, maxWidth: 'none', width: 'auto', height: 'auto', display: 'block' }} />
        </div>
      )}
    </>
  );
}

// Fades + lifts its children in when scrolled into view; delay staggers siblings.
function Reveal({ children, delay = 0, style, className }) {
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
    <div ref={ref} className={className} style={{ ...style, opacity: shown ? 1 : 0, transform: shown ? 'none' : 'translateY(28px)', transition: `opacity .7s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .7s cubic-bezier(.16,1,.3,1) ${delay}ms` }}>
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

const WIDE = new Set(['problems', 'map', 'ul','columns', 'flow', 'widgets', 'table', 'placeholder', 'pair', 'img', 'caption', 'issue', 'parts', 'cms', 'inplay', 'gallery', 'video', 'igcards', 'offers', 'journey', 'funnel', 'lobby']);
// Media laid out centred in the column; a caption right after it is centred to match.
const isCentred = (b) => !!b && ((b.type === 'gallery' && !b.scroll) || b.type === 'compare' || b.type === 'video' || b.type === 'igcards' || b.type === 'offers' || (b.type === 'img' && b.maxWidth));
const isWide = (b) => WIDE.has(b.type) || (b.type === 'points' && b.columns) || (b.type === 'node' && b.wide !== false);
// Prose sits in a narrower column (~70 characters per line); figures break out to the full width.
const READ = { maxWidth: 680, margin: '0 auto' };

function Block({ b, numbered = true }) {
  if (b.type === 'p') return <p style={body}>{b.text.split('**').map((t, i) => (i % 2 ? <span key={i} style={{ color: 'var(--ink)', fontWeight: 500 }}>{t}</span> : t))}</p>;
  // Framing statement, e.g. a how-might-we.
  if (b.type === 'statement') return <p className="cs-display-quote" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 26, lineHeight: 1.3, color: 'var(--ink)', margin: '32px 0', paddingLeft: 20, borderLeft: '2px solid var(--accent)' }}>{b.text}</p>;
  // Two assets side by side with short captions (e.g. before / after).
  if (b.type === 'pair') return (
    <div className="cs-stack" style={{ display: 'grid', gridTemplateColumns: b.stack ? '1fr' : 'repeat(2, 1fr)', gap: b.stack ? 32 : 16, margin: '24px 0' }}>
      {b.items.map((it, i) => (
        <div key={i}>
          {it.src ? (
            <ZoomImg src={it.src} alt={it.asset} />
          ) : it.spec ? (
            <SpecCard spec={it.spec} />
          ) : (
            <div className="cs-ph" style={{ border: '1px dashed var(--ink-mute)', borderRadius: 20, minHeight: b.height ?? 260, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, ...label }}>Asset needed · {it.asset}</div>
          )}
          {it.caption && <p style={{ ...caption, margin: '10px 0 0' }}>{it.caption}</p>}
        </div>
      ))}
    </div>
  );
  // Titled points. Default: a numbered list in the reading column (`numbered: false` when it isn't a sequence). `columns`: side-by-side cards (wide).
  if (b.type === 'points') return b.columns ? (
    // Grids of stat cards keep two columns on phones (like the header stats); other card grids stack
    // One hairline-split panel (like the problem cards): a stat when there is one, otherwise a mono number.
    <div className={b.items.every((it) => it.stat) && !b.stack ? 'cs-stats' : 'cs-stack'} style={{ display: 'grid', gridTemplateColumns: `repeat(${b.cols ?? b.items.length}, minmax(0, 1fr))`, gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 20, overflow: 'hidden', margin: '8px 0 56px' }}>
      {b.items.map((it, i) => {
        const cols = b.cols ?? b.items.length;
        // A short last row stretches its final cell so the panel has no empty gaps.
        const span = i === b.items.length - 1 && b.items.length % cols ? cols - ((b.items.length - 1) % cols) : 1;
        return (
          <div key={i} style={{ background: 'var(--paper)', padding: it.img ? '12px 12px 26px' : '26px 28px 28px', gridColumn: span > 1 ? `span ${span}` : undefined }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {it.img && <img src={it.img} alt={it.alt ?? ''} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: it.ratio ?? '16 / 10', objectFit: 'cover', borderRadius: 12, margin: '0 0 18px' }} />}
            <div style={it.img ? { padding: '0 14px' } : undefined}>
              {it.stat
                ? <p className="cs-display" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 34, lineHeight: 1, color: 'var(--accent)', margin: '0 0 16px', whiteSpace: 'nowrap' }}>{it.stat}</p>
                : <p style={{ fontFamily: mono, fontSize: 12, letterSpacing: '0.2em', color: 'var(--accent)', margin: '0 0 14px' }}>{String(i + 1).padStart(2, '0')}</p>}
              <p style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', color: 'var(--ink)', margin: '0 0 8px', lineHeight: 1.3 }}>{it.title}</p>
              {it.text && <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)', margin: 0 }}>{it.text}</p>}
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <ol style={{ listStyle: 'none', padding: 0, margin: '8px 0 32px' }}>
      {b.items.map((it, i) => (
        <li key={i} style={{ display: 'grid', gridTemplateColumns: b.numbered === false ? 'minmax(0, 1fr)' : '36px 1fr', gap: 8, padding: '18px 0', borderTop: '1px solid var(--line)', listStyle: 'none' }}>
          {b.numbered !== false && <span aria-hidden className="cs-display" style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 24, lineHeight: 1, color: 'var(--accent)' }}>{i + 1}</span>}
          <div>
            {it.label && <p style={{ ...caption, color: 'var(--accent)', margin: '0 0 4px' }}>{it.label}</p>}
            <p style={{ fontSize: 18, fontWeight: 500, color: 'var(--ink)', margin: '0 0 6px', lineHeight: 1.3 }}>{it.title}</p>
            <p style={{ ...body, margin: 0 }}>{it.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
  // Architecture: parts joined by dashed links; a tagged part (e.g. the API contract) is outlined in the accent.
  if (b.type === 'parts') return (
    <div className="cs-parts" style={{ display: 'grid', gridTemplateColumns: b.items.map(() => 'minmax(0, 1fr)').join(' 28px '), alignItems: 'start', margin: '32px 0 56px' }}>
      {b.items.flatMap((it, i) => [
        i > 0 && (
          // Joins the cards at the title row (24px padding + half the 34px icon).
          <div key={`l${i}`} className="cs-parts-link" aria-hidden style={{ display: 'flex', alignItems: 'center', marginTop: 41 }}>
            <span style={{ flex: 1, height: 0, borderTop: '1.5px dashed var(--ink-mute)' }} />
          </div>
        ),
        <div key={i} style={{ ...card, borderRadius: 20, padding: '24px 22px 22px', position: 'relative', borderColor: it.tag ? 'var(--accent)' : 'var(--line)' }}>
          {it.tag && <span style={{ position: 'absolute', top: -11, left: 20, background: 'var(--accent)', color: '#fff', fontSize: 12, fontWeight: 500, padding: '3px 10px', borderRadius: 999 }}>{it.tag}</span>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '0 0 10px' }}>
            <span style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--paper)', border: '1px solid var(--line)', display: 'grid', placeItems: 'center', color: 'var(--accent)', flexShrink: 0 }}><Icon name={it.icon} /></span>
            <p style={{ fontSize: 18, fontWeight: 500, color: 'var(--ink)', margin: 0 }}>{it.title}</p>
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--ink-soft)', margin: it.chips ? '0 0 14px' : 0 }}>{it.lead}</p>
          {it.chips && (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {it.chips.map((c) => <li key={c} style={{ listStyle: 'none', fontSize: 13, lineHeight: 1.3, padding: '4px 10px', borderRadius: 999, background: 'var(--paper)', border: '1px solid var(--line)', color: 'var(--ink-soft)' }}>{c}</li>)}
            </ul>
          )}
          {it.note && <p style={{ fontSize: 13, lineHeight: 1.5, color: 'var(--accent)', margin: '14px 0 0' }}>{it.note}</p>}
        </div>,
      ])}
    </div>
  );
  // Numbered problem cards in a hairline grid (two per row; one on phones).
  if (b.type === 'problems') return (
    // Compact: the number sits beside the title; hairline dividers on every screen size.
    <div className="cs-problems" style={{ display: 'grid', gridTemplateColumns: `repeat(${b.items.length === 3 ? 3 : 2}, minmax(0, 1fr))`, gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 18, overflow: 'hidden', margin: '8px 0 24px' }}>
      {b.items.map((it, i) => (
        <div key={i} style={{ background: 'var(--paper)', padding: '20px 24px 22px', display: 'grid', gridTemplateColumns: '26px minmax(0, 1fr)', columnGap: 10, alignContent: 'start' }}>
          <span style={{ fontFamily: mono, fontSize: 11.5, letterSpacing: '0.08em', color: 'var(--accent)', lineHeight: '22px' }}>{String(i + 1).padStart(2, '0')}</span>
          <div>
            <p style={{ fontSize: 16.5, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.35, color: 'var(--ink)', margin: '0 0 5px' }}>{it.title}</p>
            <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-soft)', margin: 0 }}>{it.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
  if (b.type === 'map') return <SystemMap b={b} />;
  if (b.type === 'journey') return <Journey b={b} />;
  if (b.type === 'funnel') return <Funnel b={b} />;
  if (b.type === 'lobby') return <LobbyExplorer b={b} />;
  if (b.type === 'compare') return <BeforeAfter b={b} />;
  if (b.type === 'cms') return <CmsMock b={b} />;
  // Any React element (interactive demos, iframes). Wide unless `wide: false`.
  if (b.type === 'node') return <div style={{ margin: b.margin ?? '24px 0 0' }}>{b.node}</div>;
  // A quoted prompt or instruction, shown as a labelled card.
  if (b.type === 'prompt') return (
    <div style={{ ...card, borderRadius: 16, padding: '16px 20px', margin: '8px 0 24px' }}>
      <p style={{ ...caption, margin: '0 0 6px' }}>{b.label ?? 'The prompt'}</p>
      <p style={{ fontSize: 15, lineHeight: 1.65, color: 'var(--ink)', fontStyle: 'italic', margin: 0 }}>{b.text}</p>
    </div>
  );
  if (b.type === 'inplay') return <InPlayMock b={b} />;
  // A problem and how it was handled: numbered title, then label/text rows.
  // Hairline-separated, no outer card: label + title, one diagram panel, then the rows as columns.
  if (b.type === 'issue') return (
    <div className="cs-issue" style={{ borderTop: '1px solid var(--line)', padding: '28px 0 40px' }}>
      <p style={{ fontFamily: mono, fontSize: 12, color: 'var(--accent)', margin: '0 0 10px' }}>{b.kicker ?? 'Issue'} {String(b.number).padStart(2, '0')}</p>
      <p style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.3, color: 'var(--ink)', margin: '0 0 20px' }}>{b.title}</p>
      {b.visual && (
        <div className="cs-issue-visual" style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 16, padding: '22px 22px 18px', margin: '0 0 24px' }}>
          {b.visual.type === 'timeline' ? <Timeline v={b.visual} /> : <Swap v={b.visual} />}
        </div>
      )}
      <dl className="cs-issue-rows" style={{ display: 'grid', gridTemplateColumns: `repeat(${b.rows.length}, minmax(0, 1fr))`, margin: 0 }}>
        {b.rows.map((r, i) => (
          <div key={i} className="cs-issue-row" style={{ padding: i ? '0 0 0 22px' : '0 22px 0 0', borderLeft: i ? '1px solid var(--line)' : 0, paddingRight: i < b.rows.length - 1 ? 22 : 0 }}>
            <dt style={{ fontSize: 13, fontWeight: 500, color: (r.accent ?? i === b.rows.length - 1) ? 'var(--accent)' : 'var(--ink-mute)', margin: '0 0 8px' }}>{r.label}</dt>
            <dd style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'var(--ink-soft)' }}>{r.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
  if (b.type === 'h3') return <h3 style={{ fontFamily: 'var(--font-sans)', fontSize: 20, fontWeight: 400, letterSpacing: '-0.01em', color: 'var(--ink)', margin: '44px 0 12px', lineHeight: 1.25 }}>{b.text}</h3>;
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
        <div className="cs-flow" style={{ display: 'flex', alignItems: 'stretch', gap: 0, flexWrap: 'wrap', rowGap: 12 }}>
          {b.steps.map((st, i) => (
            <div key={i} className="cs-flow-step" style={{ display: 'flex', alignItems: 'center', flex: '1 1 150px', minWidth: 0 }}>
              <div className="cs-flow-box" style={{ flex: 1, alignSelf: 'stretch', textAlign: 'center', padding: '18px 14px', borderRadius: 16, border: `${st.highlight ? 2 : 1}px solid ${st.highlight ? 'var(--accent)' : 'var(--line)'}`, background: st.highlight ? 'color-mix(in srgb, var(--accent) 8%, var(--surface))' : 'var(--surface)' }}>
                {st.who && <span style={{ display: 'inline-block', fontSize: 11.5, fontWeight: 500, lineHeight: 1.2, padding: '3px 9px', borderRadius: 999, margin: '0 0 10px', background: st.highlight ? 'var(--accent)' : 'var(--paper)', color: st.highlight ? '#fff' : 'var(--ink-mute)', border: st.highlight ? '1px solid var(--accent)' : '1px solid var(--line)' }}>{st.who}</span>}
                <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink)', margin: '0 0 6px', lineHeight: 1.25 }}>{st.title}</p>
                <p style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink-soft)', margin: 0 }}>{st.text}</p>
              </div>
              {i < b.steps.length - 1 && <span aria-hidden className="cs-flow-arrow" style={{ color: 'var(--ink-mute)', padding: '0 6px', flexShrink: 0, display: 'flex' }}><svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
            </div>
          ))}
        </div>
      </div>
    </Reveal>
  );
  if (b.type === 'placeholder') return (
    <div className="cs-ph" style={{ margin: '24px 0', border: '1px dashed var(--ink-mute)', borderRadius: 20, minHeight: b.height ?? 260, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, ...label }}>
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
  if (b.type === 'img') return b.zoom === false
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={b.src} alt={b.alt ?? ''} style={{ display: 'block', width: '100%', maxWidth: b.maxWidth, margin: '8px auto 0', borderRadius: 20, border: '1px solid var(--line)' }} />
    : <ZoomImg src={b.src} alt={b.alt ?? ''} style={{ margin: '8px auto 0', maxWidth: b.maxWidth }} />;
  // Instagram-style profile cards, fanned and overlapping on desktop, stacked on mobile.
  // Brand-styled promo cards, scattered and overlapping on desktop, in a grid on mobile.
  if (b.type === 'offers') return (
    <div className="cs-offers" style={{ position: 'relative', height: 130, width: (b.items.length - 1) * 150 + 190, maxWidth: '100%', margin: '32px auto 8px' }}>
      {b.items.map((w, i) => (
        <div key={w.brand} style={{ position: 'absolute', left: i * 150, top: [10, 0, 16, 4][i % 4], width: 190, background: w.bg, borderRadius: 10, padding: '12px 14px', transform: `rotate(${[-2, 1.5, -1, 2][i % 4]}deg)`, boxShadow: '0 4px 20px rgba(0,0,0,0.22)', zIndex: i }}>
          <span style={{ ...w.brandStyle, display: 'inline-block', marginBottom: 8 }}>{w.brand}</span>
          <p style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 4px', lineHeight: 1.2 }}>{w.offer}</p>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', margin: 0 }}>{w.sub}</p>
        </div>
      ))}
    </div>
  );
  // A sourced quote, optionally linking the source.
  if (b.type === 'quote') return (
    <figure style={{ ...card, borderRadius: 20, padding: '22px 26px', margin: '28px 0' }}>
      <blockquote className="cs-display-quote" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 24, lineHeight: 1.35, color: 'var(--ink)', margin: '0 0 12px' }}>“{b.text}”</blockquote>
      <figcaption style={{ ...caption, fontWeight: 400 }}>
        {b.url ? <a href={b.url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{b.source}</a> : b.source}
      </figcaption>
    </figure>
  );
  if (b.type === 'igcards') return (
    // Fixed 143px step (the original 17% of the column) so names stay visible; the fan is centred.
    <div className="cs-ig" style={{ position: 'relative', height: 100, width: (b.cards.length - 1) * 143 + 210, maxWidth: '100%', margin: '32px auto 40px' }}>
      {b.cards.map((c, i) => (
        <div key={c.handle} style={{ position: 'absolute', left: i * 143, top: [8, 0, 12, 4, 10][i % 5], transform: `rotate(${[-3, 1.5, -1, 2.5, -2][i % 5]}deg)`, zIndex: i, width: 210, boxShadow: '0 4px 16px rgba(0,0,0,0.10)', borderRadius: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'white', border: '1px solid #EBEBEB', borderRadius: 14, padding: '12px 16px' }}>
            <div style={{ width: 46, height: 46, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', border: '1px solid #EBEBEB' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '0% 20%' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#1C1C1C', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.handle}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#3897f0" style={{ flexShrink: 0 }} aria-label="Verified"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.41 14.83L6.18 12.42l1.41-1.41 2.99 2.99 6.36-6.36 1.41 1.41-7.76 7.78z" /></svg>
              </div>
              <p style={{ fontSize: 11, color: '#888', margin: 0 }}>{c.followers} followers</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
  // Images at a fixed height in a row: wraps and centres, or scrolls sideways with `scroll`.
  if (b.type === 'gallery') return (
    <div className={b.scroll ? 'cs-scroll' : undefined} style={{ display: 'flex', gap: b.gap ?? 12, flexWrap: b.scroll ? 'nowrap' : 'wrap', justifyContent: b.scroll ? 'flex-start' : 'center', alignItems: 'center', overflowX: b.scroll ? 'auto' : 'visible', margin: '24px 0 0', padding: b.scroll ? '0 0 8px' : 0, scrollSnapType: b.scroll ? 'x mandatory' : undefined }}>
      {b.images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={b.alts?.[i] ?? ''} loading="lazy" style={{ height: b.height ?? 200, width: 'auto', maxWidth: '100%', objectFit: 'contain', borderRadius: b.radius ?? 14, flexShrink: 0, scrollSnapAlign: 'start', ...(b.framed && { border: '1px solid var(--line)', background: 'var(--surface)' }) }} />
      ))}
    </div>
  );
  // Full-width 16:9 feature film with player controls; mobileSrc swaps in a lighter file on phones.
  if (b.type === 'video' && b.full) return (
    <video key={b.src} autoPlay muted loop playsInline controls preload="metadata" poster={b.poster} aria-label={b.alt}
      style={{ width: '100%', aspectRatio: '16 / 9', margin: '24px 0 0', borderRadius: 20, border: '1px solid var(--line)', background: 'var(--surface)', display: 'block' }}>
      {b.mobileSrc && <source src={b.mobileSrc} type="video/mp4" media="(max-width: 768px)" />}
      <source src={b.src} type="video/mp4" />
    </video>
  );
  // One or more looping, muted product clips side by side.
  if (b.type === 'video') return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', margin: '24px 0 0' }}>
      {(b.srcs ?? [b.src]).map((src) => {
        const c = b.crop;
        if (!c) return (
          <video key={src} src={src} autoPlay muted loop playsInline preload="metadata" aria-label={b.alt}
            style={{ height: b.height ?? 480, maxWidth: '100%', borderRadius: 20, border: '1px solid var(--line)', background: 'var(--surface)', display: 'block' }} />
        );
        // Crop box {x, y, w, h} in source pixels of a {frameW, frameH} video; radius in source pixels.
        return (
          <div key={src} style={{ position: 'relative', overflow: 'hidden', height: b.height ?? 480, aspectRatio: `${c.w} / ${c.h}`, maxWidth: '100%', borderRadius: `${(c.radius / c.w) * 100}% / ${(c.radius / c.h) * 100}%`, flexShrink: 0 }}>
            <video src={src} autoPlay muted loop playsInline preload="metadata" aria-label={b.alt}
              style={{ position: 'absolute', width: `${(c.frameW / c.w) * 100}%`, left: `${(-c.x / c.w) * 100}%`, top: `${(-c.y / c.h) * 100}%`, maxWidth: 'none', display: 'block' }} />
          </div>
        );
      })}
    </div>
  );
  if (b.type === 'caption') return <p style={{ fontSize: 14, lineHeight: 1.65, color: 'var(--ink-mute)', margin: '10px 0 16px', textAlign: b.center ? 'center' : undefined }}>{b.text}</p>;
  return null;
}

// Opt-in per block: `numeric: true` right-aligns every column after the first, with tabular figures;
// `strong: <row index>` bolds and tints one row (e.g. the shipped result).
function Table({ b }) {
  const right = (ci) => b.numeric && ci > 0;
  return (
    <div style={{ ...card, padding: '8px 24px', overflowX: 'auto', marginTop: 24 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, lineHeight: 1.6, color: 'var(--ink-soft)', fontVariantNumeric: b.numeric ? 'tabular-nums' : undefined }}>
        <thead>
          <tr>{b.columns.map((c, ci) => <th key={c} style={{ ...label, textAlign: right(ci) ? 'right' : 'left', padding: right(ci) ? '14px 0 10px 16px' : '14px 16px 10px 0', fontWeight: 400, borderBottom: '1px solid var(--line)' }}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {b.rows.map((r, ri) => (
            <tr key={ri} style={ri === b.strong ? { background: 'color-mix(in srgb, var(--accent) 7%, transparent)' } : undefined}>
              {r.map((cell, ci) => (
                <td key={ci} style={{ padding: right(ci) ? '14px 0 14px 16px' : '14px 16px 14px 0', textAlign: right(ci) ? 'right' : undefined, whiteSpace: right(ci) ? 'nowrap' : undefined, verticalAlign: 'top', borderBottom: ri < b.rows.length - 1 ? '1px solid var(--line)' : 0, color: ci === 0 || ri === b.strong ? 'var(--ink)' : undefined, fontWeight: ci === 0 || ri === b.strong ? 500 : 400 }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CaseStudyLayout({ project, embedded = false }) {
  const sections = project.articleSections ?? [];
  const rail = sections.map((s) => ({ id: s.id, text: s.tocLabel ?? s.eyebrow ?? s.heading }));
  const meta = project.metaItems ?? [];
  // A playground write-up (embedded) takes its header card from its card on /playground
  const pathname = usePathname();
  const lab = embedded ? labItems.find((x) => pathname === `/playground/${x.slug}`) : null;
  const cardImage = project.cardImage ?? lab?.image;
  const cardVideo = project.cardImage ? undefined : lab?.video;
  const headCard = Boolean(cardImage || project.gradient);
  // Leaving this page for a project list slides the header card back into its card there
  // (a playground write-up as lab-<slug>, the name its card on /playground uses)
  const cardKey = lab ? `lab-${lab.slug}` : project.slug;
  useEffect(() => {
    if (headCard && (!embedded || lab)) rememberProject(cardKey);
  }, [headCard, embedded, lab, cardKey]);
  // Playground write-ups (embedded) have no wide hero or launch banner: the header card is enough
  // Playground write-ups have no wide hero, so a launch link moves up under the title instead.
  const headerLink = project.headerLink ?? (embedded && project.launch ? { href: project.launch.href, label: project.launch.label } : null);
  const showHero = !embedded && Boolean((project.heroCover ?? cardImage) && (project.heroCover || project.launch || !headCard));
  const next = project.nextProject && projects.find((p) => p.slug === project.nextProject.slug);
  // Lead with the strongest two results (their order in the data decides)
  const stats = (project.impactStats ?? []).slice(0, 2);

  return (
    <div className={embedded ? 'cs-root' : `cs-root paper-shell theme-paper geist-page gp-case ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-28 pb-20`} style={{ overflowX: 'clip', ...(embedded && { paddingBottom: 48 }) }}>
      {/* no "Next case" in the rail; the next-case card at the end of the page covers it */}
      {!embedded && <SectionRail items={rail} />}
      {!embedded && <BlueprintOverlay drawing="Case study" />}

      <style>{`
        /* Inside a Lab page: beat the legacy .lab-shell h1/h2 overrides and match Next up to the content width */
        .lab-shell h1.cs-title { font-family: var(--font-serif) !important; font-size: clamp(32px, 6vw, 41px) !important; font-weight: 500 !important; letter-spacing: -0.03em !important; }
        .lab-shell h1.cs-title::before { content: none !important; }
        .lab-shell h2.cs-h2 { font-family: var(--font-serif) !important; font-size: 30px !important; font-weight: 500 !important; letter-spacing: -0.03em !important; }
        .lab-shell .lab-next { max-width: 888px !important; }
        /* The homepage's type (--font-serif is the sans on .geist-page): titles, headings, stats and
           numbers upright and medium like .gp-h2; statements and quotes upright and regular. */
        .cs-root .cs-title, .cs-root .cs-h2, .cs-root .cs-display { font-style: normal !important; font-weight: 500 !important; letter-spacing: -0.03em !important; }
        .cs-root .cs-h2 { font-size: 30px !important; line-height: 1.2 !important; }
        .cs-root .cs-display-quote { font-style: normal !important; font-weight: 400 !important; letter-spacing: -0.01em !important; font-size: 21px !important; line-height: 1.45 !important; }
        @media (min-width: 768px) { .cs-zoom-img { max-width: calc(100vw - 32px) !important; } }
        /* Section headings run to the wide column's right edge (keeping the prose's left edge), so fewer wrap */
        @media (min-width: 900px) { .cs-h2 { margin-right: -80px !important; } }
        .cs-head { display: block; }
        .cs-head.has-card { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 340px); gap: 40px; align-items: center; }
        @media (max-width: 720px) { .cs-head.has-card { grid-template-columns: minmax(0, 1fr); gap: 24px; } }
        .cs-head-card { box-shadow: 0 18px 40px -22px rgba(0,0,0,.35); }
        .cs-intro-play:hover > span { transform: scale(1.08); }
        .cs-lobby-head:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
        @media (prefers-reduced-motion: reduce) { .cs-lobby-panel, .cs-lobby-sliver { transition: none !important; } }
        @media (max-width: 640px) {
          .cs-stats { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .cs-stack { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; }
          .cs-hero { aspect-ratio: 3 / 2 !important; }
          .cs-ph { min-height: 160px !important; }
          .cs-launch { padding: 12px !important; }
          .cs-launch-note { display: none; }
          .cs-meta { gap: 8px !important; letter-spacing: 0.04em !important; }
          .cs-meta-dot { margin-left: 8px !important; }
          .cs-offers { height: auto !important; width: auto !important; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .cs-offers > div { position: static !important; transform: none !important; width: auto !important; }
          .cs-ig { height: auto !important; display: flex; flex-direction: column; gap: 10px; margin: 24px 0 !important; }
          .cs-ig > div { position: static !important; transform: none !important; width: auto !important; box-shadow: 0 2px 8px rgba(0,0,0,0.08) !important; }
          .cs-dl { grid-template-columns: minmax(0, 1fr) !important; gap: 4px !important; }
          .cs-parts { grid-template-columns: minmax(0, 1fr) !important; }
          .cs-issue { padding: 24px 0 28px !important; }
          .cs-issue-visual { padding: 14px 12px 12px !important; }
          .cs-issue-rows { grid-template-columns: minmax(0, 1fr) !important; row-gap: 16px; }
          .cs-issue-row { padding: 0 !important; border-left: 0 !important; }
          .cs-tl-bar { padding: 0 6px !important; font-size: 11.5px !important; }
          .cs-tl-lane { grid-template-columns: minmax(0, 1fr) !important; gap: 6px !important; }
          .cs-parts-link { height: 28px; justify-content: center; margin-top: 0 !important; }
          .cs-parts-link > span { flex: none !important; width: 0; height: 100% !important; border-top: 0 !important; border-left: 1.5px dashed var(--ink-mute); }
          .cs-cms { grid-template-columns: minmax(0, 1fr) !important; }
          .cs-cms-side, .cs-cms-when, .cs-cms-num, .cs-cms-toggle { display: none !important; }
          .cs-cms-row { grid-template-columns: 12px minmax(0, 1fr) auto !important; }
          .cs-flow { flex-direction: column; row-gap: 0 !important; }
          .cs-flow-step { flex-direction: column; flex: none !important; align-items: stretch !important; }
          .cs-flow-box { flex: none !important; }
          .cs-flow-arrow { align-self: center; transform: rotate(90deg); padding: 4px 0 !important; }
          .cs-facts { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .cs-problems { grid-template-columns: minmax(0, 1fr) !important; }
          .cs-lobby-desc { display: none; }
          .cs-lobby-mdesc { display: block !important; }
          .cs-lobby-head { padding: 0 14px !important; }
          .cs-jr { grid-template-columns: minmax(0, 1fr) !important; row-gap: 12px; }
          .cs-jr-link { display: none !important; }
          .cs-jr-end { justify-self: stretch; }
          .cs-jr-steps { grid-template-columns: minmax(0, 1fr) !important; gap: 14px !important; }
          .cs-jr-line { display: none; }
          .cs-jr-step { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; text-align: left !important; }
          .cs-jr-step > span:first-child { margin: 0 !important; }
          .cs-fn-row { width: 100% !important; padding: 12px 14px !important; grid-template-columns: 24px minmax(0, 1fr) !important; }
          .cs-fn-row > span:last-child { grid-column: 2; justify-self: start; }
          .cs-fact { padding-left: 0 !important; border-left: 0 !important; }
          .cs-fact:nth-child(even) { padding-left: 16px !important; border-left: 1px solid var(--line) !important; }
          .cs-fact:nth-child(n+3) { border-top: 1px solid var(--line); }
        }
      `}</style>
      {/* Hero */}
      <header style={{ maxWidth: 888, margin: '0 auto', padding: '40px 24px 0' }}>
        {(!embedded || lab) && (
          <Breadcrumbs section={lab ? { href: '/playground', label: 'Playground' } : { href: '/projects', label: 'Projects' }} current={lab?.title ?? project.title} />
        )}
        {/* Title left, the project's card top-right. The card shares a view-transition name with
            the card on /projects, so clicking one slides it up here. */}
        <div className={'cs-head' + (headCard ? ' has-card' : '')}>
          <div>
            <h1 className="cs-title" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(32px, 6vw, 41px)', lineHeight: 1.1, color: 'var(--ink)', margin: 0, textWrap: 'balance' }}>
              {project.heroTitle ?? project.title}
            </h1>
            {/* headerLink: { href, label }: a button under the title that opens the thing itself in a new tab */}
            {headerLink && (
              <a href={headerLink.href} target="_blank" rel="noopener noreferrer" className="cs-head-link" aria-label={`${headerLink.label} (opens in a new tab)`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, margin: '24px 0 0', padding: '10px 18px', borderRadius: 999, background: 'var(--accent)', color: '#fff', fontSize: 15, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>
                {headerLink.label} <Arrow dir="up-right" />
              </a>
            )}
          </div>
          {headCard && (
            <ViewTransition name={`project-${cardKey}`} share="project-card" default="none">
              <div className="proj-media cs-head-card" style={{ aspectRatio: '16 / 10', background: project.gradient }}>
                {/* A lab whose /playground card is a looping video plays the same video here */}
                {cardVideo ? (
                  <video src={cardVideo} poster={cardImage} autoPlay loop muted playsInline preload="auto" className="lab-vid" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  cardImage && <img src={cardImage} alt={project.heroAlt ?? ''} />
                )}
              </div>
            </ViewTransition>
          )}
        </div>
        {/* Facts strip: label/value columns between hairlines */}
        {project.facts?.length > 0 && (
          <dl className="cs-facts" style={{ display: 'grid', gridTemplateColumns: `repeat(${project.facts.length}, minmax(0, 1fr))`, borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', margin: '36px 0 0', textAlign: 'left' }}>
            {project.facts.map(([k, v], i) => (
              <div key={k} className="cs-fact" style={{ padding: '16px 0 16px 18px', borderLeft: i ? '1px solid var(--line)' : 0, paddingLeft: i ? 18 : 0 }}>
                <dt style={{ ...label, margin: '0 0 4px' }}>{k}</dt>
                <dd style={{ margin: 0, fontSize: 15, lineHeight: 1.4, color: 'var(--ink)' }}>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      <div style={{ maxWidth: 888, margin: '0 auto', padding: '0 24px' }}>
        {/* The wide hero only when it adds something the header card doesn't: a different
            image (heroCover) or a launch button. heroCover overrides the card image on this page only. */}
        {showHero && (
          <Reveal className="cs-hero" style={{ marginTop: 40, borderRadius: 28, overflow: 'hidden', aspectRatio: '2 / 1', background: project.heroBg ?? 'var(--surface)', position: 'relative' }}>
            {/* heroFit: 'contain' keeps diagrams whole (with heroBg behind); default fills and crops */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.heroCover ?? cardImage} alt={project.launch ? project.launch.alt ?? '' : project.heroAlt ?? ''} style={{ width: '100%', height: '100%', objectFit: project.heroFit ?? 'cover', objectPosition: project.heroPosition ?? 'center', padding: project.heroFit === 'contain' ? 24 : 0, boxSizing: 'border-box', display: 'block' }} />
            {project.launch && (
              <a href={project.launch.href} target="_blank" rel="noopener noreferrer" className="cs-launch" aria-label={`${project.launch.label} (opens in a new tab)`}
                style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, padding: 20, textDecoration: 'none', background: 'linear-gradient(to top, rgba(0,0,0,0.45), rgba(0,0,0,0) 45%)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 600, padding: '12px 22px', borderRadius: 999, background: 'var(--accent)', color: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M2.5 1.5v9l8-4.5z" fill="currentColor" /></svg>{project.launch.label}
                </span>
                {project.launch.note && <span className="cs-launch-note" style={{ fontSize: 13, fontWeight: 500, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)', textAlign: 'right' }}>{project.launch.note}</span>}
              </a>
            )}
          </Reveal>
        )}
        {!embedded && project.launch?.secondary && (
          <p style={{ textAlign: 'center', margin: '12px 0 0', fontSize: 14 }}>
            <a href={project.launch.secondary.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--ink-soft)', textDecoration: 'underline' }}>{project.launch.secondary.label} <Arrow dir="up-right" /></a>
          </p>
        )}

        {/* With nothing to sit beside it (no stats, meta or note), the summary is plain text in the
            reading column, styled like a section opener, rather than a lone box */}
        {!stats.length && !meta.length && !project.statsNote ? (
          <Reveal style={{ ...READ, marginTop: 56 }}>
            <p style={{ ...label, fontSize: 14, color: 'var(--accent)', margin: '0 0 14px' }}>Summary</p>
            <p style={{ fontSize: 19, lineHeight: 1.55, color: 'var(--ink)', margin: 0 }}>{project.heroDescription ?? project.description}</p>
          </Reveal>
        ) : (
        /* Summary + meta + stats in one hairline-split panel (matches the facts strip and problem cards) */
        <Reveal style={{ marginTop: 24 }}>
          <div className="cs-stats" style={{ display: 'grid', gridTemplateColumns: `repeat(${stats.length || 1}, minmax(0, 1fr))`, gap: 1, background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 20, overflow: 'hidden' }}>
            <div style={{ gridColumn: '1 / -1', background: 'var(--paper)', padding: '26px 30px 28px' }}>
              <p style={{ ...label, color: 'var(--accent)', margin: '0 0 10px' }}>Summary</p>
              <p style={{ fontSize: 19, lineHeight: 1.55, color: 'var(--ink)', margin: 0, maxWidth: 680 }}>{project.heroDescription ?? project.description}</p>
            </div>
            {meta.length > 0 && (
              <div className="cs-stack" style={{ gridColumn: '1 / -1', background: 'var(--paper)', padding: '22px 30px', display: 'grid', gridTemplateColumns: `repeat(${Math.min(meta.length, 4)}, minmax(0, 1fr))`, gap: '18px 28px' }}>
                {meta.map(([k, v]) => (
                  <div key={k}>
                    <p style={{ ...label, margin: '0 0 4px' }}>{k}</p>
                    <p style={{ fontSize: 15, lineHeight: 1.45, color: 'var(--ink)', margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>
            )}
            {stats.map((s, i) => (
              <div key={i} style={{ background: 'var(--paper)', padding: '22px 26px 24px' }}>
                <p className="cs-display" style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 'clamp(26px, 7vw, 32px)', lineHeight: 1, whiteSpace: 'nowrap', color: 'var(--accent)', margin: '0 0 14px' }}><CountUp value={s.value} /></p>
                <p style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink-soft)', margin: 0 }}>{s.label}</p>
              </div>
            ))}
            {project.statsNote && (
              <p style={{ gridColumn: '1 / -1', background: 'var(--paper)', padding: '14px 30px', margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--ink-soft)' }}>{project.statsNote}</p>
            )}
          </div>
        </Reveal>
        )}

        {project.introVideos && <IntroVideos v={project.introVideos} />}

        {/* Sections: eyebrow + statement heading, then one reading column; visuals break out wide */}
        <div style={{ maxWidth: 840, margin: '0 auto' }}>
        {sections.map((sec) => (
          <section key={sec.id} id={sec.id} style={{ scrollMarginTop: 100, marginTop: 96 }}>
            <div style={READ}>
              <Reveal>
                <p style={{ ...label, fontSize: 14, color: 'var(--accent)', margin: '0 0 14px' }}>{sec.eyebrow ?? sec.heading}</p>
              </Reveal>
              <Reveal delay={100}><h2 className="cs-h2" data-toc={sec.tocLabel ?? sec.eyebrow ?? undefined} style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 300, fontSize: 34, lineHeight: 1.15, color: 'var(--ink)', margin: sec.sub ? '0 0 12px' : '0 0 32px', textWrap: 'pretty' }}>{sec.heading}</h2></Reveal>
              {sec.sub && <Reveal delay={150}><p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--ink-mute)', margin: '0 0 32px' }}>{sec.sub}</p></Reveal>}
            </div>
            <div>
              {sec.blocks.map((b, bi) => (
                isWide(b)
                  ? (b.type === 'table' ? <Reveal key={bi}><Table b={b} /></Reveal> : <Reveal key={bi} style={bi > 0 && b.type !== 'caption' && isWide(sec.blocks[bi - 1]) && sec.blocks[bi - 1].type !== b.type ? { marginTop: 32 } : undefined}><Block b={b.type === 'caption' && isCentred(sec.blocks[bi - 1]) ? { ...b, center: true } : b} /></Reveal>)
                  : <Reveal key={bi} style={{ ...READ, ...(bi > 0 && isWide(sec.blocks[bi - 1]) && { marginTop: 32 }) }}><Block b={b} /></Reveal>
              ))}
            </div>
          </section>
        ))}
        </div>

        {next && !embedded && (
          <Reveal style={{ marginTop: 96 }}>
            <section className="cs-next" aria-labelledby="next-project">
              <h2 id="next-project" className="gp-h3">Next project</h2>
              <Link href={`/projects/${next.slug}`} className="proj-card is-link cs-next-card" style={{ textDecoration: 'none' }}>
                <ViewTransition name={`project-${next.slug}`} share="project-card" default="none">
                  <div className="proj-media">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={next.cardImage} alt="" />
                  </div>
                </ViewTransition>
                <div className="cs-next-text">
                  <span className="gp-h3">{next.title}</span>
                  <span className="cs-next-desc">{next.heroDescription ?? next.description}</span>
                </div>
              </Link>
            </section>
          </Reveal>
        )}
      </div>
    </div>
  );
}
