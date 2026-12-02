// Scoped styles for the session app. Every class starts with `tba-`.
// Tokens come from (board)/layout.tsx. See (board)/DESIGN.md.
export const APP_CSS = `
  .tba { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
  .tba h1, .tba h2, .tba h3, .tba p { margin: 0; }
  .tba-d { font-family: var(--tb-display); font-weight: 600; line-height: 0.95; letter-spacing: -0.01em; }

  /* Top bar */
  .tba-top { position: sticky; top: 0; z-index: 2; background: var(--tb-board); border-bottom: 2px solid var(--tb-frame);
    display: flex; flex-wrap: wrap; align-items: center; gap: 6px 28px; padding: 10px 24px; }
  .tba-word { font-family: var(--tb-display); font-weight: 700; font-size: 27px; line-height: 0.95; letter-spacing: -0.01em; }
  .tba-match { display: grid; gap: 2px; min-width: 0; }
  .tba-match b { font-weight: 600; font-size: 17px; }
  .tba-match span { font-size: 15px; color: var(--tb-ink-soft); }
  .tba-views { display: flex; gap: 2px; margin-left: auto; }
  .tba-view { position: relative; font-family: var(--tb-display); font-weight: 600; font-size: 21px; line-height: 1;
    padding: 8px 12px 10px; border: 0; border-radius: 6px; background: none; color: var(--tb-ink-soft); cursor: pointer; }
  .tba-view:hover { color: var(--tb-ink); }
  .tba-view[aria-pressed="true"] { color: var(--tb-ink); }
  .tba-view[aria-pressed="true"]::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: 2px; height: 3px; border-radius: 2px; background: var(--tb-ink); }
  .tba-intro { font-size: 15px; color: var(--tb-ink-soft); text-underline-offset: 3px; }
  .tba-intro:hover { color: var(--tb-ink); }

  /* Shared controls */
  .tba-btn { font: inherit; font-size: 15px; font-weight: 500; padding: 9px 16px; border-radius: 6px; cursor: pointer;
    border: 1.5px solid var(--tb-frame); background: var(--tb-board); color: var(--tb-ink); }
  .tba-btn:hover { border-color: var(--tb-ink-soft); }
  .tba-btn-go { background: var(--tb-red); border-color: var(--tb-red); color: var(--tb-board); }
  .tba-btn-go:hover:not(:disabled) { background: var(--tb-ink); border-color: var(--tb-ink); }
  .tba-btn:disabled { opacity: 0.45; cursor: default; border-color: var(--tb-frame); }
  .tba-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 2px; border: 1.5px solid var(--tb-frame); border-radius: 6px; background: var(--tb-board); }
  .tba-seg button { font: inherit; font-size: 15px; padding: 6px 12px; border: 0; border-radius: 4px; background: none; color: var(--tb-ink-soft); cursor: pointer; }
  .tba-seg button:hover { color: var(--tb-ink); }
  .tba-seg button[aria-pressed="true"] { background: var(--tb-ink); color: var(--tb-board); }
  .tba-link { font: inherit; padding: 0; border: 0; background: none; color: var(--tb-ink); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .tba-quiet { font-size: 13px; line-height: 1.45; color: var(--tb-ink-soft); }
  .tba-frame { border: 6px solid var(--tb-frame); border-radius: 10px; background: var(--tb-board); padding: 6px; }
  .tba-fade { animation: tba-fade 260ms ease-out; }
  @keyframes tba-fade { from { opacity: 0.15; } to { opacity: 1; } }

  /* Tape */
  .tba-tape { display: grid; grid-template-columns: 248px minmax(0, 1fr) 312px; grid-template-areas: "list board side"; min-height: 0; }
  .tba-list { grid-area: list; background: var(--tb-tray); border-right: 2px solid var(--tb-frame); padding: 20px 0 20px; min-width: 0; }
  .tba-list-head { padding: 0 20px 14px; display: grid; gap: 6px; }
  .tba-rows { display: grid; }
  .tba-row { display: grid; grid-template-columns: 52px minmax(0, 1fr); align-items: baseline; gap: 2px 10px; width: 100%; text-align: left;
    font: inherit; color: var(--tb-ink); background: none; border: 0; border-left: 3px solid transparent; padding: 10px 16px 10px 17px; cursor: pointer; }
  .tba-row:hover { background: var(--tb-board); }
  .tba-row[aria-pressed="true"] { background: var(--tb-board); border-left-color: var(--tb-ink); }
  .tba-row-clock { font-family: var(--tb-display); font-weight: 600; font-size: 21px; line-height: 1; }
  .tba-row-who { font-size: 15px; font-weight: 500; display: flex; align-items: center; gap: 6px; min-width: 0; }
  .tba-row-who span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tba-row-where { grid-column: 2; font-size: 13px; color: var(--tb-ink-soft); }
  .tba-dot { flex: 0 0 auto; width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid; }
  .tba-stage { grid-area: board; padding: 22px 28px 28px; min-width: 0; display: grid; align-content: start; gap: 16px; }
  .tba-title { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; }
  .tba-title .c { font-size: 54px; font-weight: 700; }
  .tba-title .p { font-size: 34px; }
  /* The board takes the width that lets it, the headline, the sentence and the
     buttons fit one screen: about 344px of other content sits above and below it.
     The frame adds 24px. 1.75 matches ASPECT in TapeView. */
  .tba-board { width: min(100%, 920px, max(360px, calc((100vh - 344px) * 1.75 + 24px))); }
  @supports (height: 100dvh) { .tba-board { width: min(100%, 920px, max(360px, calc((100dvh - 344px) * 1.75 + 24px))); } }
  .tba-under { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 14px 24px; max-width: 920px; }
  .tba-under p { flex: 1 1 340px; font-size: 17px; line-height: 1.5; max-width: 62ch; }
  .tba-steps { display: flex; gap: 8px; }
  .tba-side { grid-area: side; background: var(--tb-tray); border-left: 2px solid var(--tb-frame); padding: 22px 22px 28px; min-width: 0; display: grid; align-content: start; gap: 20px; }
  .tba-dec { width: 100%; border-collapse: collapse; font-size: 15px; }
  .tba-dec th { font-weight: 500; text-align: right; padding: 0 0 8px 10px; vertical-align: bottom; }
  .tba-dec th:first-child { text-align: left; padding-left: 0; }
  .tba-dec td { padding: 9px 0 9px 10px; border-top: 1.5px solid var(--tb-frame); text-align: right; font-size: 17px; }
  .tba-dec td:first-child { text-align: left; padding-left: 0; font-size: 15px; color: var(--tb-ink-soft); }
  .tba-key { display: inline-flex; flex-direction: column; align-items: flex-end; gap: 4px; }
  .tba-norms { display: grid; gap: 12px; padding-top: 18px; border-top: 2px solid var(--tb-frame); }
  .tba-norm { font-size: 15px; line-height: 1.45; }

  /* Squad */
  .tba-page { padding: 24px 28px 36px; max-width: 1120px; width: 100%; margin: 0 auto; display: grid; align-content: start; gap: 18px; min-width: 0; }
  .tba-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px 24px; }
  .tba-head h1 { font-size: 34px; }
  .tba-lead { font-size: 17px; line-height: 1.5; max-width: 64ch; color: var(--tb-ink-soft); }
  .tba-sq { display: grid; border-top: 2px solid var(--tb-frame); }
  .tba-sq-row { display: grid; grid-template-columns: minmax(150px, 1.1fr) minmax(0, 1.4fr) minmax(0, 1.4fr) 132px; align-items: center; gap: 8px 28px;
    padding: 12px 0; border-bottom: 1.5px solid var(--tb-frame); }
  .tba-sq-hd { padding: 10px 0; font-size: 13px; color: var(--tb-ink-soft); }
  .tba-sq-name { font-size: 17px; font-weight: 500; }
  .tba-sq-lab { display: none; font-size: 13px; color: var(--tb-ink-soft); }
  .tba-plot { display: grid; grid-template-columns: minmax(0, 1fr) 104px; align-items: center; gap: 12px; }
  .tba-track { position: relative; height: 18px; }
  .tba-track::before { content: ""; position: absolute; left: 0; right: 0; top: 8px; height: 2px; background: var(--tb-frame); border-radius: 1px; }
  .tba-span { position: absolute; top: 7px; height: 4px; background: var(--tb-ink-soft); border-radius: 2px; }
  .tba-mk { position: absolute; top: 2px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; border: 2px solid var(--tb-ink); }
  .tba-mk.n { background: var(--tb-board); }
  .tba-mk.t { background: var(--tb-ink); }
  .tba-plot-v { font-size: 15px; text-align: right; white-space: nowrap; }
  .tba-plot-v span { color: var(--tb-ink-soft); }
  .tba-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--tb-ink-soft); }
  .tba-legend > span { display: inline-flex; align-items: center; gap: 7px; }
  .tba-legend .tba-mk { position: static; margin: 0; width: 12px; height: 12px; }

  /* Ask */
  .tba-ask { display: grid; grid-template-columns: 280px minmax(0, 1fr) 320px; grid-template-areas: "qs answer record"; }
  .tba-qs { grid-area: qs; background: var(--tb-tray); border-right: 2px solid var(--tb-frame); padding: 20px 0; min-width: 0; }
  .tba-qs-list { display: grid; }
  .tba-q { font: inherit; font-size: 15px; line-height: 1.35; text-align: left; color: var(--tb-ink-soft); background: none; border: 0;
    border-left: 3px solid transparent; padding: 10px 18px 10px 17px; cursor: pointer; }
  .tba-q:hover { background: var(--tb-board); color: var(--tb-ink); }
  .tba-q[aria-pressed="true"] { background: var(--tb-board); color: var(--tb-ink); border-left-color: var(--tb-ink); }
  .tba-answer { grid-area: answer; padding: 22px 28px 32px; min-width: 0; display: grid; align-content: start; gap: 18px; }
  .tba-answer h1 { font-size: 34px; max-width: 24ch; }
  .tba-text { display: grid; gap: 14px; max-width: 64ch; }
  .tba-text p { font-size: 17px; line-height: 1.6; }
  .tba-cite { font: inherit; font-size: 13px; line-height: 1; padding: 3px 6px 4px; margin: 0 2px; vertical-align: 1px; border-radius: 6px; cursor: pointer;
    border: 1.5px solid var(--tb-frame); background: var(--tb-board); color: var(--tb-ink); }
  .tba-cite:hover { border-color: var(--tb-ink-soft); }
  .tba-cite[aria-pressed="true"] { background: var(--tb-ink); border-color: var(--tb-ink); color: var(--tb-board); }
  .tba-checks { display: grid; gap: 6px; max-width: 64ch; padding-top: 16px; border-top: 2px solid var(--tb-frame); }
  .tba-check { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 10px; font-size: 15px; line-height: 1.4; }
  .tba-check b { font-weight: 600; }
  .tba-check .miss { color: var(--tb-ink); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; }
  .tba-record { grid-area: record; background: var(--tb-tray); border-left: 2px solid var(--tb-frame); padding: 22px 22px 28px; min-width: 0; display: grid; align-content: start; gap: 12px; }
  .tba-record h2 { font-size: 27px; }

  /* History */
  .tba-chart { position: relative; }
  .tba-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
  .tba-pt { cursor: pointer; outline: none; }
  .tba-pt .f { fill: none; stroke: none; stroke-width: 2; }
  .tba-pt:focus-visible { outline: none; }
  .tba-pt:focus-visible .f { stroke: var(--tb-ink); }
  .tba-then { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); border-top: 2px solid var(--tb-frame); }
  .tba-then > div { padding: 16px 24px 0 0; display: grid; gap: 8px; align-content: start; min-width: 0; }
  .tba-then > div + div { padding-left: 24px; border-left: 2px solid var(--tb-frame); }
  .tba-then h2 { font-size: 27px; }
  .tba-then p { font-size: 17px; line-height: 1.5; max-width: 52ch; }
  .tba-controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

  .tba-foot { padding: 14px 24px; border-top: 2px solid var(--tb-frame); }

  @media (max-width: 1099px) {
    .tba-tape { grid-template-columns: minmax(0, 1fr) 300px; grid-template-areas: "board side" "list list"; }
    .tba-ask { grid-template-columns: minmax(0, 1fr) 300px; grid-template-areas: "qs qs" "answer record"; }
    .tba-list, .tba-qs { border-right: 0; border-top: 2px solid var(--tb-frame); padding: 14px 0 16px; }
    .tba-qs { border-top: 0; border-bottom: 2px solid var(--tb-frame); }
    .tba-rows, .tba-qs-list { display: flex; overflow-x: auto; gap: 6px; padding: 0 16px 4px; scroll-snap-type: x proximity; }
    .tba-row { flex: 0 0 auto; width: auto; min-width: 180px; border-left: 0; border-bottom: 3px solid transparent; border-radius: 6px 6px 0 0; scroll-snap-align: start; }
    .tba-row[aria-pressed="true"] { border-bottom-color: var(--tb-ink); }
    .tba-q { flex: 0 0 auto; width: 240px; border-left: 0; border-bottom: 3px solid transparent; border-radius: 6px 6px 0 0; scroll-snap-align: start; }
    .tba-q[aria-pressed="true"] { border-bottom-color: var(--tb-ink); }
    .tba-list-head { padding: 0 16px 10px; }
  }
  @media (max-width: 759px) {
    .tba-top { padding: 8px 16px 0; gap: 4px 12px; }
    .tba-match { order: 3; flex: 1 1 100%; }
    .tba-match b { font-size: 15px; } .tba-match span { font-size: 13px; }
    .tba-intro { margin-left: auto; }
    .tba-views { order: 4; flex: 1 1 100%; margin: 2px -4px 0; }
    .tba-view { flex: 1 1 0; padding: 10px 4px 12px; font-size: 17px; }
    .tba-tape { grid-template-columns: minmax(0, 1fr); grid-template-areas: "board" "list" "side"; }
    .tba-stage { padding: 16px 16px 20px; gap: 12px; }
    .tba-title .c { font-size: 34px; } .tba-title .p { font-size: 27px; }
    .tba-frame { border-width: 4px; padding: 3px; }
    .tba-hint { display: none; }
    .tba-steps { flex: 1 1 100%; } .tba-steps .tba-btn { flex: 1 1 0; }
    .tba-side { border-left: 0; border-top: 2px solid var(--tb-frame); padding: 18px 16px 22px; }
    .tba-page { padding: 18px 16px 28px; }
    .tba-head h1 { font-size: 27px; }
    .tba-sq-hd { display: none; }
    .tba-sq-row { grid-template-columns: minmax(0, 1fr); gap: 8px; }
    .tba-sq-lab { display: block; }
    .tba-plot { grid-template-columns: minmax(0, 1fr) 108px; }
    .tba-ask { grid-template-columns: minmax(0, 1fr); grid-template-areas: "qs" "answer" "record"; }
    .tba-answer { padding: 16px 16px 24px; }
    .tba-answer h1 { font-size: 27px; }
    .tba-record { border-left: 0; border-top: 2px solid var(--tb-frame); padding: 18px 16px 22px; }
    .tba-then { grid-template-columns: minmax(0, 1fr); }
    .tba-then > div + div { padding-left: 0; border-left: 0; border-top: 2px solid var(--tb-frame); margin-top: 16px; }
    .tba-foot { padding: 14px 16px; }
  }
`;
