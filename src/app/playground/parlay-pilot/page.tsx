import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Parlay Pilot | Will Booth",
  description:
    "Can I build my own version of a classic Three.js game with Claude, reskinned for sportsbook, and still have it feel good to play?",
};

const img = (name: string) => `/images/labs/parlay-pilot/${name}.jpg`;

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Parlay Pilot",
  heroTitle: "Parlay Pilot: a classic flyer, reskinned for sportsbook",
  accent: "#1f6fb2",
  category: ["Games", "Sportsbook", "Experiment"],
  season: "November 2026",
  heroCover: img("hero"),
  launch: {
    href: "/lab/parlay-pilot/app/",
    label: "Play Parlay Pilot",
    note: "Free · opens in a new tab · mouse or arrow keys",
    alt: "Parlay Pilot: a red plane collecting a trail of footballs over a green hill",
  },
  heroDescription:
    "A low-poly Three.js flying game built from scratch with Claude, then reskinned for sportsbook: collect boosts, dodge the cards and survive a season of five sports.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "Can Claude help me reskin a classic for sportsbook?",
      blocks: [
        { type: "p", text: "I wanted an Aviator-style game: a low-poly plane dodging obstacles over a rolling world. The idea is simple, which made it a good test. Plan a build from scratch with Claude, reskin it for sportsbook, and see whether it still feels good to play." },
      ],
    },
    {
      id: "the-twist",
      eyebrow: "The twist",
      heading: "Keep the gameplay, change what everything means.",
      blocks: [
        { type: "p", text: "Claude suggested five directions, from a simple reskin to a crash-style cash-out game. I picked the simplest: keep the core gameplay and change what everything means." },
        { type: "points", items: [
          { label: "Boosts", title: "Pickups top up your bankroll", text: "Fly through a trail to bank them." },
          { label: "Cards", title: "Yellow is a small hit, red a big one", text: "The obstacles you dodge." },
          { label: "Bankroll", title: "Your bankroll is the energy bar", text: "Run it down and the season is over." },
          { label: "Matchdays", title: "Every level is a new sport", text: "Football, basketball, Grand Prix, ice hockey and tennis, each with its own scenery." },
        ] },
        { type: "p", text: "The boost changes with the sport too. It started as a gold chip; now it is a football, a basketball, a racing tyre, a puck or a tennis ball." },
        { type: "points", columns: true, cols: 2, items: [
          { img: img("basketball"), alt: "Basketball level: a trail of basketballs against a purple sunset", title: "Matchday 2 · Basketball", text: "Boost: basketball" },
          { img: img("grand-prix"), alt: "Grand Prix level: a trail of racing tyres over a grey track", title: "Matchday 3 · Grand Prix", text: "Boost: racing tyre" },
          { img: img("ice-hockey"), alt: "Ice hockey level: a trail of pucks over a striped ice rink", title: "Matchday 4 · Ice hockey", text: "Boost: puck" },
          { img: img("tennis"), alt: "Tennis level: a trail of tennis balls over a clay court", title: "Matchday 5 · Tennis", text: "Boost: tennis ball" },
        ] },
      ],
    },
    {
      id: "building-it",
      eyebrow: "Building it",
      heading: "Claude wrote the whole game.",
      blocks: [
        { type: "p", text: "The plane, the rolling ground, the clouds, the pickups, the cards and the interface: all our own code, on the current version of Three.js. Claude tested it by running it in a headless browser and taking screenshots." },
        { type: "h3", text: "What worked" },
        { type: "points", items: [
          { title: "Planning first", text: "It laid out an 11-step plan before writing any code." },
          { title: "The game logic", text: "Collecting boosts, taking card hits, changing matchday, game over and replay all behaved correctly when tested." },
          { title: "Modern Three.js", text: "The plane, the rolling ground and the lighting are all built for the current release." },
        ] },
        { type: "h3", text: "What needed a human eye" },
        { type: "points", columns: true, cols: 3, items: [
          { img: fixImg("colours"), ratio: "1 / 1", alt: "The ice hockey rink with clearly visible stripes", title: "The colours", text: "The first pass was washed out, and the ice level was almost pure white. The ground colours had to be darkened." },
          { img: fixImg("cards"), ratio: "1 / 1", alt: "A red card swaying above the plane", title: "The cards", text: "They spun edge-on and looked like thin slivers. Bigger cards that sway instead of tumble fixed it." },
          { img: fixImg("tennis"), ratio: "1 / 1", alt: "A trail of tennis balls with seams on the surface", title: "The tennis ball", text: "The seams stuck out like the rings of Saturn. They now sit on the surface." },
        ] },
        { type: "statement", text: "Every one of those problems only showed up in a screenshot. The code was fine; the picture wasn't." },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "Looking right took longer than running.",
      blocks: [
        { type: "p", text: "A single reskin worked well. The game plays, the sport themes switch cleanly, and the sportsbook framing makes sense at a glance." },
        { type: "p", text: "Getting it to run took less effort than getting it to look right, and that second part is still where a person earns their keep." },
      ],
    },
  ],
};

function fixImg(name: string) {
  return img(`fix-${name}`);
}

export default function ParlayPilotPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
