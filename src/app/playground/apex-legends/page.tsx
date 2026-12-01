import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Apex Tracker | Will Booth",
  description:
    "A dark-themed stats and esports tracker for Apex Legends — player lookup, ALGS tournament standings, match-level breakdowns, and player career histories.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Apex Tracker",
  heroTitle: "Apex Tracker: player stats and ALGS history in one place",
  accent: "#CC1A1A",
  category: ["Tools", "Esports", "Experiment"],
  season: "April 2026",
  heroCover: "/images/labs/apex-legends.png",
  launch: {
    href: "/lab/apex-legends/app",
    label: "Open Apex Tracker",
    note: "Opens in a new tab",
    alt: "Apex Legends key art",
  },
  heroDescription:
    "A dark-themed tracker for Apex Legends: live ranked stats for any player, plus ALGS standings, match breakdowns and career histories.",
  articleSections: [
    {
      id: "why",
      eyebrow: "Why",
      heading: "One place for players and teams across seasons.",
      blocks: [
        { type: "p", text: "I watch a lot of ALGS. The official site covers each event well, but it doesn't add up a player's stats across the calendar. This does." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "Live stats from an API, history from a scraper.",
      blocks: [
        { type: "points", items: [
          { label: "Live", title: "Player stats from an API", text: "Ranked stats come live from the mozambiquehe.re API, the same source most community trackers use." },
          { label: "History", title: "ALGS data from a scraper", text: "apexlegendsstatus.com builds its overview pages in the browser, so a scraper reads each match-day page at build time: standings, score matrices, player stats and replay details." },
          { label: "Careers", title: "Profiles built from every event", text: "One JSON file covers 36 events from Y3 to Y6. Career profiles are added up across all of them, with team rosters cross-referenced to attach placements." },
        ] },
      ],
    },
    {
      id: "features",
      eyebrow: "Features",
      heading: "What you can look up.",
      blocks: [
        { type: "points", columns: true, cols: 2, items: [
          { title: "Player stats", text: "Any player on PC, PlayStation or Xbox: rank, K/D, kills, damage, wins and top legends." },
          { title: "ALGS events", text: "Standings from Y3 to Y6 across NA, EMEA, APAC North and South, and SA, with match-day scores, replays and lobby layouts." },
          { title: "Player profiles", text: "Career kills, damage, knocks and assists, with every event and placement." },
          { title: "Data pipeline", text: "A Node.js scraper, with replay timestamps used for accurate dates. 36 events across four years in one file." },
        ] },
      ],
    },
  ],
};

export default function ApexTrackerPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
