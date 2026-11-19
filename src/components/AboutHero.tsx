"use client";
import { useEffect, useState } from "react";

import { buildLabel } from "@/lib/greeting";

export default function AboutHero() {
  const [label, setLabel] = useState<{ text: string; time: string; city: string } | null>(null);

  useEffect(() => {
    setLabel(buildLabel());
    const id = setInterval(() => setLabel(buildLabel()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="flex items-center py-0">
      <div className="flex flex-col justify-center max-w-5xl mx-auto w-full px-6 py-10 md:py-16">
        <div className="grid grid-cols-1 md:items-center gap-8">

          {/* Left: name + taglines + greeting */}
          <div className="flex flex-col" style={{ gap: 6 }}>
            <span className="text-[36px] md:text-[44px]" style={{ fontWeight: 700, letterSpacing: -1, color: "var(--ink)", lineHeight: 1 }}>
              Will Booth
            </span>
            <div style={{ fontSize: 14, fontWeight: 400, letterSpacing: 0.1, color: "var(--ink-mute)", lineHeight: 1.15 }}>
              Senior Product Manager
            </div>
            <div className="text-[24px] md:text-[32px]" style={{ fontWeight: 400, letterSpacing: -0.5, color: "var(--ink)", lineHeight: 1.15, marginTop: 24 }}>
              Leading with AI.
            </div>
            <div className="text-[24px] md:text-[32px]" style={{ fontWeight: 400, letterSpacing: -0.5, color: "var(--ink)", lineHeight: 1.15 }}>
              Building products people love.
            </div>
            {label && (
              <div style={{ marginTop: 24, fontSize: 12, color: "var(--ink-mute)", letterSpacing: 0.1 }}>
                {label.text}&nbsp;&nbsp;·&nbsp;&nbsp;{label.time}{label.city ? ` in ${label.city}` : ""}
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
