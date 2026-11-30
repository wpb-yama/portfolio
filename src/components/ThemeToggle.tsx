"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { followSystemTheme, getTheme, setTheme, type Theme } from "@/lib/theme";

// Re-render when <html data-theme> changes (this button, another toggle, or the system setting)
function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const stopFollowing = followSystemTheme(() => {});
  return () => {
    mo.disconnect();
    stopFollowing();
  };
}

/** Moon/sun button. Both icons render; CSS shows the right one from <html data-theme>, so there's no hydration flash. */
export default function ThemeToggle({ className = "", size = 16 }: { className?: string; size?: number }) {
  const theme = useSyncExternalStore<Theme | null>(subscribe, getTheme, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";
  const label = theme ? `Switch to ${next} theme` : "Switch theme";

  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={label} title={label} className={`theme-toggle ${className}`}>
      <Moon size={size} className="theme-icon-moon" aria-hidden />
      <Sun size={size} className="theme-icon-sun" aria-hidden />
    </button>
  );
}
