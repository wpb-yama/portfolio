import { Barlow, Barlow_Condensed } from "next/font/google";
import ThemeToggle from "@/components/ThemeToggle";

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--tb-body-font", display: "swap" });
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--tb-display-font", display: "swap" });

// Tokens for the Touchline product site and app: a tactics whiteboard by day,
// the chalkboard version of it in dark mode. See DESIGN.md.
//
// The board covers the whole viewport, above the site navbar (whose mobile bar
// sits at z-index 80), so it carries its own copy of the site's theme toggle.
const TOKENS = `
  .tb {
    --tb-board: #F3F6F5; --tb-frame: #C5CDCB; --tb-print: #A9C9B3; --tb-ink: #1B1F23; --tb-ink-soft: #4A5259;
    --tb-red: #D2312B; --tb-blue: #1F4FC4; --tb-white: #FFFFFF; --tb-tray: #E6EBE9;
    --tb-display: var(--tb-display-font), "Arial Narrow", sans-serif;
    --tb-body: var(--tb-body-font), system-ui, sans-serif;
    --tb-hand: "Edu NSW ACT Foundation", cursive;
    position: fixed; inset: 0; z-index: 90; overflow-y: auto; overflow-x: hidden;
    background: var(--tb-board); color: var(--tb-ink); font-family: var(--tb-body);
    font-variant-numeric: tabular-nums; -webkit-font-smoothing: antialiased;
  }
  :root[data-theme="dark"] .tb {
    --tb-board: #212E29; --tb-frame: #3C4B45; --tb-print: #4C6A5C; --tb-ink: #E8EEEA; --tb-ink-soft: #B5C2BC;
    --tb-red: #F27C70; --tb-blue: #8DAEFF; --tb-white: #F4F4F0; --tb-tray: #2A3933;
  }
  .tb *:focus-visible { outline: 2px solid var(--tb-ink); outline-offset: 2px; }
  .tb ::selection { background: var(--tb-ink); color: var(--tb-board); }
  .tb-theme { position: fixed; right: 16px; bottom: 16px; z-index: 91; width: 40px; height: 40px; border-radius: 50%;
    display: grid; place-items: center; cursor: pointer; background: var(--tb-tray); color: var(--tb-ink); border: 1px solid var(--tb-frame); }
  .tb-theme:hover { border-color: var(--tb-ink); }
  @media (prefers-reduced-motion: reduce) { .tb *, .tb *::before, .tb *::after { animation: none !important; transition: none !important; } }
`;

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tb ${body.variable} ${display.variable}`}>
      <style>{TOKENS}</style>
      {children}
      <ThemeToggle className="tb-theme" size={17} />
    </div>
  );
}
