'use client';

import { useEffect, useRef, useState } from 'react';

const mono = "var(--font-mono), 'Source Code Pro', ui-monospace, monospace";

// Orthogonal connector from the bottom of `a` to the top of `b`. When one box spans the other's
// centre, the line drops straight down instead of elbowing to the wider box's centre.
function edgePath(a, b) {
  const acx = a.x + a.w / 2;
  const bcx = b.x + b.w / 2;
  const sx = acx >= b.x && acx <= b.x + b.w ? acx : bcx >= a.x && bcx <= a.x + a.w ? bcx : acx;
  const tx = sx >= b.x && sx <= b.x + b.w ? sx : bcx;
  const sy = a.y + a.h;
  const ty = b.y;
  const my = (sy + ty) / 2;
  // Label sits beside the final vertical run, so it never lands on an elbow's horizontal line.
  return sx === tx
    ? { d: `M${sx} ${sy} V${ty - 2}`, lx: tx, ly: my }
    : { d: `M${sx} ${sy} V${my} H${tx} V${ty - 2}`, lx: tx, ly: (my + ty) / 2 };
}

// Scroll-walked systems diagram: steps scroll on the left while the sheet stays pinned on the right,
// lighting up the parts each step talks about. On phones the sheet sits on top, fully lit.
export default function SystemMap({ b }) {
  const { nodes, edges, steps, view = [440, 470] } = b;
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const [active, setActive] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const stepRefs = useRef([]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const set = () => setNarrow(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  useEffect(() => {
    if (narrow) return;
    const obs = stepRefs.current.map((el, i) => {
      if (!el) return null;
      const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActive(i); }, { rootMargin: '-45% 0px -50% 0px' });
      o.observe(el);
      return o;
    });
    return () => obs.forEach((o) => o && o.disconnect());
  }, [narrow, steps.length]);

  // Hovering (or tapping) a box overrides the scroll step: that box lights up and shows its detail.
  const [hover, setHover] = useState(null);
  const hovered = hover && byId[hover];
  const lit = hover ? new Set([hover]) : narrow ? null : new Set(steps[active]?.focus ?? []);
  const on = (id) => !lit || lit.has(id);

  return (
    <div className="cs-map" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1.15fr)', gap: 48, margin: '8px 0 0' }}>
      <style>{`
        .cs-map-node rect, .cs-map-node text, .cs-map-edge path, .cs-map-edge text { transition: opacity .35s ease, stroke .35s ease, fill .35s ease; }
        .cs-map-step { transition: opacity .35s ease; }
        @media (max-width: 767px) {
          .cs-map { grid-template-columns: minmax(0, 1fr) !important; gap: 8px !important; }
          .cs-map-sheet { position: static !important; order: -1; }
          .cs-map-step { min-height: 0 !important; padding: 18px 0 !important; opacity: 1 !important; }
          .cs-map-dashes { display: none !important; }
        }
      `}</style>

      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {steps.map((s, i) => (
          <li key={i} ref={(el) => { stepRefs.current[i] = el; }} className="cs-map-step"
            style={{ listStyle: 'none', minHeight: '52vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 0', opacity: narrow || i === active ? 1 : 0.32 }}>
            <p style={{ fontFamily: mono, fontSize: 12, letterSpacing: '0.12em', color: 'var(--ink-mute)', margin: '0 0 12px' }}>
              <span style={{ color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</span> / {String(steps.length).padStart(2, '0')}
            </p>
            <p style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.01em', lineHeight: 1.2, color: 'var(--ink)', margin: '0 0 10px' }}>{s.title}</p>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--ink-soft)', margin: 0 }}>{s.text}</p>
          </li>
        ))}
      </ol>

      <div className="cs-map-sheet" style={{ position: 'sticky', top: 110, alignSelf: 'start' }}>
        <div className="cs-map-dashes" aria-hidden style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', margin: '0 0 10px' }}>
          {steps.map((_, i) => <span key={i} style={{ width: 18, height: 2, borderRadius: 2, background: i <= active ? 'var(--accent)' : 'var(--line)', transition: 'background .3s' }} />)}
        </div>
        <div style={{ border: '1px solid var(--line)', borderRadius: 20, padding: '18px 16px 12px', background: 'var(--surface)', backgroundImage: 'linear-gradient(color-mix(in srgb, var(--line) 50%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--line) 50%, transparent) 1px, transparent 1px)', backgroundSize: '22px 22px', backgroundPosition: '-1px -1px' }}>
          <p style={{ fontFamily: mono, fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-mute)', textAlign: 'center', margin: '0 0 2px' }}>{b.title ?? 'Systems map'}</p>
          {b.subtitle && <p style={{ fontSize: 12, color: 'var(--ink-mute)', textAlign: 'center', margin: '0 0 8px' }}>{b.subtitle}</p>}
          <div style={{ position: 'relative' }} onMouseLeave={() => setHover(null)}>
          {hovered?.detail && (
            <div role="tooltip" style={{ position: 'absolute', zIndex: 2, pointerEvents: 'none', width: 210, left: `${((hovered.x + hovered.w / 2) / view[0]) * 100}%`, top: `${((hovered.y + hovered.h) / view[1]) * 100}%`, transform: 'translate(-50%, 8px)', background: 'var(--ink)', color: 'var(--paper)', borderRadius: 10, padding: '10px 12px', boxShadow: '0 10px 24px rgba(0,0,0,0.18)' }}>
              <p style={{ fontFamily: mono, fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.6, margin: '0 0 4px' }}>{hovered.title}</p>
              <p style={{ fontSize: 13, lineHeight: 1.45, margin: 0 }}>{hovered.detail}</p>
            </div>
          )}
          <svg viewBox={`0 0 ${view[0]} ${view[1]}`} role="img" aria-label={b.alt} style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}>
            <defs>
              <marker id="cs-map-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--ink-mute)" /></marker>
              <marker id="cs-map-arr-on" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--accent)" /></marker>
            </defs>
            {edges.map(([from, to, text]) => {
              const { d, lx, ly } = edgePath(byId[from], byId[to]);
              const hot = lit && on(from) && on(to);
              const dim = lit && !hot;
              return (
                <g key={`${from}-${to}`} className="cs-map-edge">
                  <path d={d} fill="none" stroke={hot ? 'var(--accent)' : 'var(--ink-mute)'} strokeWidth={hot ? 1.6 : 1.1} markerEnd={`url(#${hot ? 'cs-map-arr-on' : 'cs-map-arr'})`} opacity={dim ? 0.3 : 1} />
                  {text && <text x={lx + 6} y={ly + 3} fontFamily={mono} fontSize="8.5" letterSpacing="1" fill={hot ? 'var(--accent)' : 'var(--ink-mute)'} opacity={dim ? 0.3 : 1}>{text.toUpperCase()}</text>}
                </g>
              );
            })}
            {nodes.map((n) => {
              const hot = lit && on(n.id);
              const dim = lit && !hot;
              return (
                <g key={n.id} className="cs-map-node" opacity={dim ? 0.3 : 1} style={{ cursor: n.detail ? 'help' : undefined }}
                  onMouseEnter={() => setHover(n.id)} onClick={() => setHover((h) => (h === n.id ? null : n.id))}>
                  <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="10"
                    fill={hot ? 'color-mix(in srgb, var(--accent) 9%, var(--paper))' : 'var(--paper)'}
                    stroke={hot ? 'var(--accent)' : 'var(--ink-mute)'} strokeWidth={hot ? 1.6 : 1} strokeDasharray={n.dashed ? '4 3' : undefined} />
                  <text x={n.x + 14} y={n.y + 24} fontSize="14" fontWeight="600" fill="var(--ink)">{n.title}</text>
                  {n.sub && <text x={n.x + 14} y={n.y + 40} fontFamily={mono} fontSize="8.5" letterSpacing="1" fill="var(--ink-mute)">{n.sub.toUpperCase()}</text>}
                  {(n.items ?? []).map((it, i) => (
                    <g key={it}>
                      <rect x={n.x + 14} y={n.y + 52 + i * 15} width="6" height="6" rx="1.5" fill="none" stroke={hot ? 'var(--accent)' : 'var(--ink-mute)'} />
                      <text x={n.x + 26} y={n.y + 58 + i * 15} fontSize="10.5" fill="var(--ink-soft)">{it}</text>
                    </g>
                  ))}
                </g>
              );
            })}
          </svg>
          </div>
          {b.footer && <p style={{ fontFamily: mono, fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-mute)', textAlign: 'center', margin: '10px 0 0' }}>{b.footer}</p>}
        </div>
      </div>
    </div>
  );
}
