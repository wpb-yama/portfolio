import TechStack from "@/components/TechStack";
import SpeakingResearch from "@/components/SpeakingResearch";
import LetsTalk from "@/components/LetsTalk";
import FanCards, { type FanCard } from "@/components/FanCards";
import { geist, geistMono } from "@/lib/fonts";
import { BlueprintOverlay } from "@/components/Blueprint";
import FrameLines, { FrameRule } from "@/components/FrameLines";
import { pageMeta } from "@/lib/site";

// Read by crawlers and link previews only; the tab keeps the site title
export const metadata = pageMeta({
  title: "About Will Booth",
  description: "Will Booth is a Senior Product Manager at WA Technology in Manchester with 8+ years in iGaming, specialising in AI-personalised user journeys, agentic systems and API-driven products.",
  path: "/about",
});

// Photos for the fan in the Outside of Work section, left to right. Add new ones here.
const aboutCards: FanCard[] = [
  { src: "/images/about_carousel/bali.jpg", alt: "Will at sunset in Bali", caption: "Hiking in Indonesia" },
  { src: "/images/about_carousel/will_fuji1.jpg", alt: "Will in front of Mount Fuji", caption: "Seeing Mount Fuji" },
  { src: "/images/about_carousel/will2.jpg", alt: "Will Booth", caption: "Cherry blossom season in Japan", position: "20% 40%" },
  { src: "/images/about_carousel/paris.jpg", alt: "Will outside Sacré-Cœur in Paris", caption: "Visiting Paris" },
  { src: "/images/about_carousel/will_shrine.jpg", alt: "Will at a shrine in Japan", caption: "Exploring shrines in Japan" },
];

export default function AboutPage() {
  return (
    <>
    {/* -mt-20 pulls the paper background up under the layout's top offset */}
    <div className={`paper-shell theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-24`}>

      {/* ── About ───────────────────────────────────────────────────────────── */}
      <section style={{ padding: "1.75rem 0 16px", position: "relative" }}>
        <FrameLines />
        <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
          <h2 className="gp-h2">About me</h2>
          <FrameRule tight />
          {/* Same type as the homepage intro (.ph-tag in ProfileHero), full column width */}
          <style>{`
            .ab-body p { margin: 0 0 1rem; font-size: 16px; font-weight: 300; line-height: 1.6; color: #333; }
            .ab-body p:last-child { margin-bottom: 0; }
            .ab-body b { font-weight: 600; color: var(--ink, #1a1a1a); }
            :root[data-theme="dark"] .geist-page .ab-body p, :root[data-blueprint] .geist-page .ab-body p { color: var(--ink-soft); }
          `}</style>
          <div className="ab-body">
            <p>
              I have <b>8+ years</b> of experience building and scaling digital products in <b>iGaming</b>, from <b>early‑stage start‑ups</b> to <b>software used by millions</b>.
            </p>
            <p>
              Currently, I&apos;m a <b>Senior Product Manager</b> at WA Technology where I&apos;m working with <b>Sportsbooks and Casinos</b>. I specialise in using <b>AI to personalise user journeys, building agentic systems</b> that keep teams efficient, and shipping <b>API-driven products</b> built to scale.
            </p>
            <p>
              Before iGaming, I provided financial advice to high net worth individuals at law firms and banks.
            </p>
          </div>
        </div>
      </section>

      {/* ── Speaking, Research & Work Trips ───────────────────────────────── */}
      <SpeakingResearch />

      {/* ── Stack (tools I build with) ──────────────────────────────────────── */}
      <TechStack />

      {/* ── Outside of Work ─────────────────────────────────────────────────── */}
      <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
        <FrameLines />
        <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
          <h2 className="gp-h2">Outside of Work</h2>
          <FrameRule tight />
          <FanCards cards={aboutCards} size="sm" />
        </div>
      </section>

      {/* ── Contact ────────────────────────────────────────────────────────── */}
      <LetsTalk />
      <BlueprintOverlay drawing="About" />

    </div>
    </>
  );
}
