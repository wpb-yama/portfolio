import type { Metadata } from "next";
import { LabHeader, LabEyebrow, labSectionTitle } from "@/components/LabPage";
import IntroParagraph from "./IntroParagraph";
import ApproachParagraph from "./ApproachParagraph";
import LabLaunchCard from "@/components/LabLaunchCard";

export const metadata: Metadata = {
  title: "Netflix Casino | Will Booth",
  description:
    "A proof-of-concept casino lobby redesign built to look and feel like Netflix: content discovery, personalisation, parallax hero, and a playable Mines game.",
};

export default function NetflixCasinoPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <LabHeader tags={["Entertainment","Concept"]} title="Netflix Casino" subtitle="A casino lobby redesigned to feel like Netflix" />



        <LabLaunchCard href="/lab/netflix-casino/lobby.html" image="/images/labs/netflix-casino.png" alt="Netflix Casino lobby concept" label="Open the lobby" note="Concept · opens in a new tab" tint="rgba(0,0,0,0.4)" accent="#E50914" secondary={{ href: "/lab/netflix-casino/mines.html", label: "Or play the Mines game ↗" }} />

        {/* Intro */}
        <div className="mb-16">
          <LabEyebrow tight>Overview</LabEyebrow>
          <IntroParagraph />
        </div>

        {/* Problem */}
        <div className="mb-16">
          <LabEyebrow>Problem</LabEyebrow>
          <h2 style={labSectionTitle}>Every lobby looks the same</h2>
          <p className="text-[15px] text-[#555] leading-[1.8]">
            Traditional online casino lobbies are visually identical: flat
            grids of game thumbnails with no hierarchy or editorial curation.
            They offer little reason to browse, no sense of personalisation, and
            friction at every step between the player and the game they want to
            play.
          </p>
        </div>

        {/* Approach */}
        <div className="mb-16">
          <LabEyebrow tight>Approach</LabEyebrow>
          <ApproachParagraph />
        </div>

        {/* Prototype embed */}
        <div className="mb-16">
          <LabEyebrow>Prototype</LabEyebrow>
          <h2 style={labSectionTitle}>Try the lobby here</h2>
          <div className="rounded-2xl overflow-hidden border border-[#EBEBEB] shadow-sm">
            <iframe
              src="/lab/netflix-casino/lobby.html"
              title="Netflix Casino Lobby"
              className="w-full"
              style={{ height: "620px", border: "none" }}
              loading="lazy"
            />
          </div>
          <p className="text-[11px] text-[#AAA] mt-2 text-center">
            Scroll and interact freely · Click &ldquo;Play Now&rdquo; on Mines to open the game
          </p>
        </div>

      </div>
    </div>
  );
}
