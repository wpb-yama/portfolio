import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Netflix Casino | Will Booth",
  description:
    "A proof-of-concept casino lobby redesign built to look and feel like Netflix: game trailers in the hero and curated rows of games.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Netflix Casino",
  heroTitle: "Netflix Casino: a casino lobby that feels like Netflix",
  accent: "#207E73",
  category: ["Entertainment", "Concept"],
  season: "March 2026",
  heroCover: "/images/labs/heroes/netflix-casino-zeus.jpg",
  heroPosition: "center",
  headerLink: { href: "/lab/netflix-casino/lobby.html", label: "Open Casino" },
  launch: {
    href: "/lab/netflix-casino/lobby.html",
    label: "Open the lobby",
    note: "Concept · opens in a new tab",
    alt: "Zeus's glowing eyes, from the Gates of Olympus trailer that opens the lobby",  },
  heroDescription:
    "A proof-of-concept lobby redesign that borrows Netflix's playbook: game trailers in the hero and curated rows of games.",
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
          { title: "A trailer-led hero", text: "Game trailers play in turn, so the lobby opens like a streaming service rather than a grid." },
          { title: "Horizontal rows", text: "Square thumbnails with the game and provider underneath create rhythm without overwhelming." },
          { title: "One design system", text: "Colours, type and components all come from one set of design tokens, so every screen reads as one product." },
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
        { type: "caption", text: "Scroll and interact freely." },
      ],
    },
  ],
};

export default function NetflixCasinoPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
