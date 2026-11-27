import type { Metadata } from "next";
import { LabHeader, LabEyebrow, labSectionTitle } from "@/components/LabPage";
import LabTechStack from "@/components/LabTechStack";
import LabLaunchCard from "@/components/LabLaunchCard";

export const metadata: Metadata = {
  title: "Apex Tracker | Will Booth",
  description:
    "A dark-themed stats and esports tracker for Apex Legends — player lookup, ALGS tournament standings, match-level breakdowns, and player career histories.",
};

const techStack = [
  { label: "Frontend", value: "React + Vite" },
  { label: "Routing", value: "React Router v6" },
  { label: "Styling", value: "Tailwind CSS" },
  { label: "Player API", value: "mozambiquehe.re" },
  { label: "ALGS Data", value: "apexlegendsstatus.com (scraped)" },
  { label: "Fonts", value: "Space Grotesk · Rajdhani" },
];

const features = [
  {
    heading: "Player Stats",
    items: [
      "Search any player across PC, PlayStation, and Xbox",
      "Rank tier, K/D, kills, damage, and wins",
      "Top legends with usage stats",
      "Live data from mozambiquehe.re API",
    ],
  },
  {
    heading: "ALGS Events",
    items: [
      "Full tournament standings from Y3 to Y6",
      "Regional leagues: NA, EMEA, APAC N/S, SA",
      "Match-day score matrices and game replays",
      "Lobby layouts with team and legend picks",
    ],
  },
  {
    heading: "Player Profiles",
    items: [
      "Career stats aggregated across all events",
      "Total kills, damage, knocks, and assists",
      "Full event history with placements",
      "Cross-referenced team rosters",
    ],
  },
  {
    heading: "Data Pipeline",
    items: [
      "Node.js scraper fetches static HTML on build",
      "Parses standings, score matrices, player stats",
      "Replay timestamps used to derive accurate dates",
      "36 events across 4 years in a single JSON file",
    ],
  },
];

export default function ApexTrackerPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <LabHeader tags={["Tools","Esports","Experiment"]} title="Apex Tracker" subtitle="A stats and esports tracker for Apex Legends" />



        <LabLaunchCard href="/lab/apex-legends/app" image="/images/labs/apex-legends.png" alt="Apex Tracker preview" label="Open Apex Tracker" note="Opens in a new tab" tint="rgba(0,0,0,0.35)" accent="#CC1A1A" />

        {/* Intro */}
        <div className="mb-16">
          <LabEyebrow tight>Overview</LabEyebrow>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-4">
            A dark-themed stats and esports tracker for Apex Legends. Look up any player&apos;s live ranked stats, or dive into the ALGS competitive scene — tournament standings, match-by-match breakdowns, and individual player career histories across every tracked event.
          </p>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-6">
            Built because I watch a lot of ALGS and wanted a single place to track players and teams across seasons. The official ALGS site covers individual events well, but doesn&apos;t aggregate player stats across the calendar — so this does.
          </p>

        </div>

        {/* How it works */}
        <div className="mb-16">
          <LabEyebrow>How it works</LabEyebrow>
          <h2 style={labSectionTitle}>Live stats from an API, history from a scraper</h2>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-4">
            Player stats are pulled live from the mozambiquehe.re API — the same data source used by most community trackers. ALGS tournament data is a different problem: apexlegendsstatus.com renders its overview pages client-side, so a scraper runs at build time to fetch the static HTML from individual match-day pages, parsing standings, score matrices, player stats, and game replay metadata.
          </p>
          <p className="text-[15px] text-[#555] leading-[1.8]">
            That produces a single 36-event JSON file covering Y3 through Y6. Player career profiles are then derived client-side by aggregating across all events — cross-referencing team rosters to attach placement data to each player&apos;s stat line.
          </p>
        </div>

        {/* Features */}
        <div className="mb-16">
          <LabEyebrow>Features</LabEyebrow>
          <h2 style={labSectionTitle}>What you can look up</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
            {features.map(({ heading, items }) => (
              <div key={heading}>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#1C1C1C] mb-3">
                  {heading}
                </p>
                <ul className="flex flex-col gap-2.5">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[14px] text-[#555] leading-snug">
                      <span className="mt-[5px] w-[5px] h-[5px] rounded-full bg-[#CC1A1A] flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Tech stack */}
        <LabTechStack items={techStack} />
      </div>
    </div>
  );
}
