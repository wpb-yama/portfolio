


import SpeakingResearch from "@/components/SpeakingResearch";
import ExperienceList from "@/components/ExperienceList";
import TechStack from "@/components/TechStack";
import Testimonials from "@/components/Testimonials";
import LetsTalk from "@/components/LetsTalk";
import FanCards, { type FanCard } from "@/components/FanCards";
import { geist, geistMono } from "@/lib/fonts";
import { BlueprintOverlay } from "@/components/Blueprint";

// Photos for the fan at the top of the page, left to right. Add new ones here.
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
    <div className={`paper-shell theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>


      {/* Wide screens: every section's heading sits in a narrow left column and its content
          in the column beside it, so all sections share the same two edges. */}
      <style>{`
        @media (min-width: 900px) {
          .ab-grid { display: grid; grid-template-columns: 220px minmax(0, 1fr); column-gap: 40px; }
          .ab-grid > * { grid-column: 2; }
          .ab-grid > h2 { grid-column: 1; grid-row: 1 / span 20; align-self: start; margin-bottom: 0 !important; padding-top: 2px; }
        }
      `}</style>

      {/* ── Photo fan ───────────────────────────────────────────────────────── */}
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: "5.5rem" }}>
        <FanCards cards={aboutCards} />
      </div>

      {/* ── About ───────────────────────────────────────────────────────────── */}
      <section style={{ background: "transparent", padding: "2rem 0" }}>
        <div className="max-w-[1100px] mx-auto px-6 ab-grid">
          <h2 className="gp-h2" style={{ marginBottom: 16 }}>About me</h2>
          {/* ~65 characters a line keeps the paragraphs readable */}
          <div style={{ maxWidth: "65ch" }}>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            Based in Manchester, I have 8+ years of experience building and scaling digital products in iGaming, from early‑stage start‑ups to software used by millions.
          </p>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            Currently, I&apos;m a Senior Product Manager at WA Technology where I&apos;m working with Sportsbooks and Casinos. Before iGaming, I provided financial advice to high net worth individuals at law firms and banks.
          </p>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            I specialise in using AI to personalise user journeys, building agentic systems that keep teams efficient, and shipping API-driven products built to scale.
          </p>
          </div>
        </div>
      </section>

      <ExperienceList />

      {/* ── Stack ──────────────────────────────────────────────────────────── */}
      <TechStack />

      {/* ── What People Say ───────────────────────────────────────────────── */}
      <Testimonials />

      {/* ── Speaking, Research & Work Trips ───────────────────────────────── */}
      <SpeakingResearch />

      {/* ── Contact ────────────────────────────────────────────────────────── */}
      <LetsTalk />
      <BlueprintOverlay drawing="About" />

    </div>
    </>
  );
}
