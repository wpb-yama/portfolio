// Light/dark theme. The resolved theme lives on <html data-theme="light|dark">.
// A saved choice ("theme" in localStorage) wins; otherwise the system setting is used.
// Dark styles are defined for .geist-page pages (homepage, about) + the navbar (see globals.css).

export const THEME_KEY = "theme";
export type Theme = "light" | "dark";

/** Runs before first paint (inlined in <head>) so there's no flash of the wrong theme. */
export const THEME_PREPAINT_SCRIPT = `(function(){try{
var t=localStorage.getItem("${THEME_KEY}");
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.setAttribute("data-theme",t);
}catch(e){}})();`;

export function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function setTheme(t: Theme) {
  const apply = () => {
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem(THEME_KEY, t);
    } catch {}
  };
  // Crossfade the whole page between themes (a 0.3s view transition; globals.css sets the timing and
  // turns it off for reduced motion). Browsers without view transitions just switch.
  const doc = document as Document & { startViewTransition?: (update: () => void) => unknown };
  if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    doc.startViewTransition(apply);
  } else {
    apply();
  }
}

/** Follow system changes until the visitor picks a theme themselves. */
export function followSystemTheme(onChange: (t: Theme) => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = (e: MediaQueryListEvent) => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {}
    if (saved === "light" || saved === "dark") return;
    const t: Theme = e.matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    onChange(t);
  };
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}
