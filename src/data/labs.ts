export const labItems = [
  {
    slug: "nfl-pricing",
    date: "December 2026",
    title: "NFL Pricing",
    tag: "AI · Sports pricing",
    description:
      "Every game and player prop priced as a probability",
    accent: "#24508c",
    image: "/images/labs/nfl-pricing.jpg",
  },
  {
    slug: "touchline",
    date: "December 2026",
    title: "Touchline",
    tag: "AI · Football",
    description:
      "Match analysis with a memory for dates",
    accent: "#d2312b",
    image: "/images/labs/touchline.svg",
    // unlisted until it has been revisited: its pages still work by direct link
    hidden: true,
  },
  {
    slug: "bet-recommender",
    date: "December 2026",
    title: "Bet Recommender",
    tag: "AI · Sportsbook",
    description:
      "Personalised bets from betting history",
    accent: "#0f7b5f",
    image: "/images/labs/bet-recommender.jpg",
  },
  {
    slug: "shinkansen",
    date: "November 2026",
    title: "Shinkansen",
    tag: "Film · Papercraft",
    description:
      "A paper bullet train from Tokyo to Hakata",
    accent: "#1d4e9e",
    image: "/images/labs/shinkansen.jpg",
    video: "/videos/shinkansen-card.mp4",
  },
  {
    slug: "lego-builder",
    date: "November 2026",
    title: "Brick Builder",
    tag: "Craft · 3D",
    description:
      "Photos turned into real Lego builds",
    accent: "#c4281c",
    image: "/images/labs/lego-builder.png",
    video: "/videos/brick-builder-duck.mp4",
  },
  {
    slug: "sprite-monsters",
    date: "November 2026",
    title: "Sprite Monsters",
    tag: "Games · Pixel Art",
    description:
      "Ten sprite monsters built from voxels",
    accent: "#d45b35",
    image: "/images/labs/sprite-monsters.png",
    video: "/videos/sprite-monsters-cogsy.mp4",
  },
  {
    slug: "parlay-pilot",
    date: "November 2026",
    title: "Parlay Pilot",
    tag: "Games · Sportsbook",
    description:
      "Sports themed Aviator style game",
    accent: "#1f6fb2",
    image: "/images/labs/parlay-pilot.png",
    video: "/videos/parlay-pilot-plane.mp4",
  },
  {
    slug: "chicken-road",
    date: "April 2026",
    title: "Chicken Road",
    tag: "Games · Casino",
    description:
      "Casino crash game",
    accent: "#f0c040",
    image: "/images/labs/chicken-road.png",
  },
  {
    slug: "apex-legends",
    date: "April 2026",
    title: "Apex Tracker",
    tag: "Tools",
    description:
      "Live ranked stats and leaderboards",
    accent: "#CC1A1A",
    image: "/images/labs/apex-legends.png",
  },
  {
    slug: "youtube-tool",
    date: "April 2026",
    title: "YouTube Tool",
    tag: "Tools",
    description:
      "YouTube video and transcript tool",
    accent: "#E11D48",
    image: "/images/labs/youtube-tool.png",
  },
  {
    slug: "morphing-icons",
    date: "March 2026",
    title: "Morphing Icons",
    tag: "AI · Craft",
    description:
      "SVG icons that morph using just three lines",
    accent: "#3B5BDB",
    image: "/images/labs/morphing-icons.png",
  },
  {
    slug: "netflix-casino",
    date: "March 2026",
    title: "Netflix Casino",
    tag: "Entertainment",
    description:
      "Casino UI, Netflix style",
    accent: "#207E73",
    image: "/images/labs/netflix-casino-zeus.jpg",
  },
  {
    slug: "splendor-rag",
    date: "March 2026",
    title: "Boardgame RAG",
    tag: "AI · Tools",
    description:
      "Splendor rules chatbot built on RAG",
    accent: "#4338CA",
    image: "/images/labs/splendor-rag.png",
  },
  {
    slug: "adaptive-reward-engine",
    date: "March 2026",
    title: "Adaptive Reward Engine",
    tag: "AI · Tools",
    description:
      "Personalised rewards in real time",
    accent: "#7C3AED",
    image: "/images/labs/adaptive-reward-engine.png",
  },
];


/** The playground entries that are listed (homepage, /playground, search, world map, "next" links). */
export const listedLabs = labItems.filter((l) => !l.hidden);
