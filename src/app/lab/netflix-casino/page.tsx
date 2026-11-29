import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Netflix Casino | Will Booth",
  description:
    "A proof-of-concept casino lobby redesign built to look and feel like Netflix: content discovery, personalisation, parallax hero, and a playable Mines game.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Netflix Casino",
  heroTitle: "Netflix Casino: a casino lobby that feels like Netflix",
  accent: "#C0392B",
  category: ["Entertainment", "Concept"],
  season: "March 2026",
  heroCover: "/images/labs/heroes/netflix-casino.jpg",
  heroPosition: "left center",
  launch: {
    href: "/lab/netflix-casino/lobby.html",
    label: "Open the lobby",
    note: "Concept · opens in a new tab",
    alt: "The Netflix Casino lobby, with Aviator as the featured game",
    secondary: { href: "/lab/netflix-casino/mines.html", label: "Or play the Mines game ↗" },
  },
  heroDescription:
    "A proof-of-concept lobby redesign that borrows Netflix's playbook: content discovery, personalisation, a parallax hero, and a playable Mines game.",
  articleSections: [
    {
      id: "problem",
      eyebrow: "Problem",
      heading: "Every lobby looks the same.",
      blocks: [
        { type: "p", text: "Online casino lobbies are near-identical: flat grids of thumbnails with no hierarchy or curation. There is little reason to browse, no sense of personalisation, and friction at every step between the player and the game they want." },
      ],
    },
    {
      id: "approach",
      eyebrow: "Approach",
      heading: "Borrow how Netflix solves discovery.",
      blocks: [
        { type: "p", text: "Netflix solves discovery at scale with a small set of proven patterns. This prototype applies the same playbook to an iGaming lobby." },
        { type: "points", items: [
          { title: "A full-bleed hero", text: "Puts the best content front and centre." },
          { title: "Horizontal rows", text: "Create rhythm without overwhelming." },
          { title: "Personalisation signals", text: "Small cues that make the lobby feel curated." },
        ] },
      ],
    },
    {
      id: "prototype",
      eyebrow: "Prototype",
      heading: "Try the lobby here.",
      blocks: [
        {
          type: "node",
          node: (
            <div style={{ borderRadius: 20, overflow: "hidden", border: "1px solid var(--line)" }}>
              <iframe src="/lab/netflix-casino/lobby.html" title="Netflix Casino lobby" loading="lazy" style={{ display: "block", width: "100%", height: 620, border: "none" }} />
            </div>
          ),
        },
        { type: "caption", text: "Scroll and interact freely. Click Play Now on Mines to open the game." },
      ],
    },
  ],
};

export default function NetflixCasinoPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
