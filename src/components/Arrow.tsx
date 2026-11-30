import type { CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const icons = { right: ArrowRight, left: ArrowLeft, "up-right": ArrowUpRight };

// The site's one arrow: a stroke icon sized to the surrounding text, used in place of text arrows (→ ← ↗).
export default function Arrow({ dir = "right", size = "1.1em", className, style }: {
  dir?: keyof typeof icons;
  size?: number | string;
  className?: string;
  style?: CSSProperties;
}) {
  const Icon = icons[dir];
  return (
    <Icon aria-hidden size={size} strokeWidth={1.75} className={className}
      style={{ display: "inline-block", verticalAlign: "-0.18em", flexShrink: 0, ...style }} />
  );
}
