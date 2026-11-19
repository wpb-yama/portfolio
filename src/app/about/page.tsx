


import SpeakingResearch from "@/components/SpeakingResearch";
import ExperienceList from "@/components/ExperienceList";
import TechStack from "@/components/TechStack";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Sidebar from "@/components/Sidebar";


export default function AboutPage() {
  return (
    <>
    <Sidebar />
    {/* -mt-20 pulls the paper background up under the layout's top offset */}
    <div className="paper-shell theme-paper min-h-screen -mt-20 pt-6 md:pl-[303px]">


      {/* ── Experience ────────────────────────────────────────────────────── */}
      <section style={{ background: "transparent", padding: "3rem 0" }}>
        <div className="max-w-[1100px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 md:items-stretch">
          <div className="order-2 md:order-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-ink tracking-tight">About Me</h2>
          </div>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            Based in England, I have 8+ years of experience building and scaling digital products in iGaming, from early‑stage start‑ups to software used by millions.
          </p>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            Currently, I&apos;m a Senior Product Manager at WA Technology where I&apos;m working with Sportsbooks and Casinos. Prior to iGaming, earlier roles included providing financial advice to high net worth individuals at law firms and banks.
          </p>

          <p className="text-[15px] text-ink-soft leading-[1.8] mb-5">
            I specialise in using AI to personalise user journeys, building agentic systems that keep teams efficient, and shipping API-driven products built to scale.
          </p>
          </div>
          <div
            className="order-1 md:order-2 relative w-full aspect-square md:aspect-auto md:min-h-[360px]"
            style={{ borderRadius: 16, overflow: "hidden", background: "var(--surface)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/about_carousel/will2.jpg" alt="Will Booth"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "20% 40%", display: "block" }} />
          </div>
          </div>
        </div>
      </section>

      <ExperienceList />

      {/* ── Tools ─────────────────────────────────────────────────────────── */}
      <TechStack />

      {/* ── What People Say ───────────────────────────────────────────────── */}
      <Testimonials />

      {/* ── Speaking, Research & Work Trips ───────────────────────────────── */}
      <SpeakingResearch />

      {/* ── Contact ────────────────────────────────────────────────────────── */}
      <Contact />

    </div>
    </>
  );
}
