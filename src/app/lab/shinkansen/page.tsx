import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Shinkansen | Will Booth",
  description:
    "A 75-second papercraft film of a bullet train from Tokyo to Hakata, with each landmark folding up out of the paper as the train passes. Made in code with Claude.",
};

const img = (name: string) => `/images/labs/shinkansen/${name}.jpg`;

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Shinkansen",
  heroTitle: "Shinkansen: Tokyo to Hakata, folded out of paper",
  accent: "#1d4e9e",
  category: ["Film", "Papercraft", "Experiment"],
  season: "November 2026",
  heroCover: img("hero"),
  launch: {
    href: "/videos/shinkansen-1080p.mp4",
    label: "Watch the film",
    note: "75 seconds · opens in a new tab · sound on",
    alt: "A paper bullet train passing the red-brick Tokyo Station, with the label 東京駅 Tokyo Station",
  },
  heroDescription:
    "A paper bullet train rides from Tokyo to Hakata. The world ahead of it is blank sketched paper; as it approaches, the ground flips over into colour and each landmark folds up beside the track. Morning in Tokyo, night in Fukuoka.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "Can Claude film a paper world?",
      blocks: [
        { type: "p", text: "I wanted a short film that follows the Shinkansen across Japan, with the major sights popping up along the route like a pop-up book. No 3D software and no animator: Claude builds it in code with an open-source papercraft toolkit and renders it straight to MP4." },
        { type: "video", full: true, src: "/videos/shinkansen-1080p.mp4", mobileSrc: "/videos/shinkansen-720p.mp4", poster: img("tokyo"), alt: "The full Shinkansen film, from Tokyo Station to Fukuoka Tower" },
        { type: "caption", text: "The full film. Unmute for the paper sounds." },
      ],
    },
    {
      id: "the-brief",
      eyebrow: "The brief",
      heading: "An example video, two photos and a list of notes.",
      blocks: [
        { type: "p", text: "Claude read the papercraft toolkit and proposed a plan. I sent back an example clip in the style I wanted, a photo of an N700 (for the pointed nose) and a photo of Tokyo Station, with these notes:" },
        { type: "points", items: [
          { title: "Colour arrives with the train", text: "The paper ahead is uncoloured. It fills in as the train approaches, so there is always something moving." },
          { title: "Fill the frame", text: "Plenty of buildings, trees, cars and people, so it never looks empty." },
          { title: "Show the whole landmark", text: "When a landmark is up, all of it should be in shot." },
          { title: "Just the words", text: "Kanji, hiragana and English along the bottom, with no box around them." },
          { title: "True to the place", text: "Tokyo should be dense city; Fuji should be fields and hills." },
          { title: "Morning to night", text: "Morning at Tokyo Station, dark by the time we reach Hakata." },
        ] },
        { type: "points", columns: true, cols: 2, items: [
          { img: img("start"), alt: "The paper train on a blank cream sheet with pencil sketches of streets", title: "Before", text: "The film opens on cream paper, sketched in pencil." },
          { img: img("nagoya-fold"), alt: "Paper tiles flipping over to reveal green ground and buildings beside the track", title: "As the train arrives", text: "Tiles flip into colour and buildings fold up." },
        ] },
      ],
    },
    {
      id: "the-route",
      eyebrow: "The route",
      heading: "Eight stops, one day.",
      blocks: [
        { type: "p", text: "Each stop gets its own ground, buildings and label. The light moves from warm morning through a pink sunset over the Inland Sea to a lit-up night city in Fukuoka." },
        { type: "points", columns: true, cols: 2, items: [
          { img: img("tokyo"), alt: "Tokyo Station with its two domes, Marunouchi towers behind", title: "東京駅 · Tokyo Station", text: "Red brick, domes and dense city all around." },
          { img: img("fuji"), alt: "Mount Fuji above green tea fields and hills", title: "富士山 · Mount Fuji", text: "Tea fields and farmhouses below the snow cap." },
          { img: img("nagoya"), alt: "Nagoya Castle with green roofs rising from stone walls", title: "名古屋城 · Nagoya Castle", text: "Green roofs, moat and park." },
          { img: img("fushimi"), alt: "A trail of red torii gates winding up a hill at Fushimi Inari", title: "伏見稲荷大社 · Fushimi Inari, Kyoto", text: "The torii path winds up through autumn trees." },
          { img: img("dotonbori"), alt: "Dotonbori's canal lined with neon shop signs and a giant octopus", title: "道頓堀 · Dotonbori, Osaka", text: "Canal, shop signs and the takoyaki octopus." },
          { img: img("himeji"), alt: "Himeji Castle, white and many-tiered, ringed by trees", title: "姫路城 · Himeji Castle", text: "The white castle in late-afternoon light." },
          { img: img("itsukushima"), alt: "The red floating torii of Itsukushima in a blue sea at dusk", title: "厳島神社 · Itsukushima, Miyajima", text: "The floating torii at sunset." },
          { img: img("fukuoka"), alt: "Fukuoka Tower lit up among tall buildings at night", title: "福岡タワー · Fukuoka Tower", text: "Night, lit windows and the tower glowing." },
        ] },
      ],
    },
    {
      id: "building-it",
      eyebrow: "Building it",
      heading: "A test frame first, then the whole line.",
      blocks: [
        { type: "p", text: "Claude started with a single still of Tokyo Station, then a 9.5-second clip, so I could approve the look before it built the rest of the route." },
        { type: "h3", text: "What I changed after the test clip" },
        { type: "points", items: [
          { title: "Colour arriving with the train", text: "In the test, colour spread out from the train after it had passed. I wanted the world ahead to fill in as the train approaches, so there is always movement in front of it." },
          { title: "A shorter route", text: "Osaka Castle became Dotonbori, and Okayama's Kōrakuen garden was cut to keep the film tight." },
          { title: "Camera moves that make sense", text: "Claude was free to change the camera angle, as long as each cut follows what just happened, so the film doesn't sit on one view." },
        ] },
        { type: "img", src: img("itsukushima-fold"), alt: "The floating torii standing in the sea while paper tiles are still flipping over on the shore" },
        { type: "caption", text: "Even the sea is paper: tiles are still flipping over on the shore while the torii stands in the water." },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "A film made of notes.",
      blocks: [
        { type: "p", text: "Claude turned a reference clip, two photos and a page of notes into a 75-second film, with every building, label and camera move written in code." },
        { type: "p", text: "What made it work was the loop: a test frame, a test clip, then specific feedback. The direction still came from me; the folding came from Claude." },
      ],
    },
  ],
};

export default function ShinkansenPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
