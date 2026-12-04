import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import SpritePreview from "./SpritePreview";

export const metadata: Metadata = {
  title: "Chicken Road | Will Booth",
  description:
    "An experiment: could Claude one-shot a casino game? The logic: yes. Everything else needed work.",
};

const prompt =
  "Build me a browser-based casino game called Chicken Road using React and PixiJS. A chicken starts at the bottom of the screen and must cross 8 lanes of moving traffic. Each lane the chicken survives increases a multiplier. The player can cash out at any point or lose everything if a car hits them. The chicken should be animated with idle, walk, and death states using a spritesheet. Cars should spawn from the top of the screen at varying speeds. Include a bet input, a cash out button, a difficulty selector (Easy / Medium / Hard), and a total win display. Style it like a polished casino game: dark background, neon accents, clear UI hierarchy.";

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Chicken Road",
  heroTitle: "Chicken Road: could Claude one-shot a casino game?",
  // Darker than the card's #f0c040 so accent text stays readable on paper
  accent: "#B7791F",
  category: ["Games", "Casino", "Experiment"],
  season: "April 2026",
  heroCover: "/images/labs/chicken-road.png",
  launch: {
    href: "/lab/chicken-road/app/index.html",
    label: "Play Chicken Road",
    note: "Free · opens in a new tab",
    alt: "Chicken Road artwork",
  },
  heroDescription:
    "Could Claude build a casino game in one shot? The logic, yes. Everything you judge by eye needed work.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "How far can AI take you building a casino game?",
      blocks: [
        { type: "p", text: "I picked Chicken Road because it has a clear ruleset, clear visual requirements, and has exploded in popularity over the last year." },
        { type: "p", text: "It's a crash-style game. You place a bet and guide a chicken across lanes of oncoming traffic. Every lane crossed raises the multiplier; cash out any time, or lose the bet if a car hits you. The risk is immediate and the decision constant, a loop borrowed straight from Frogger." },
        { type: "gallery", height: 220, gap: 14, radius: 16, images: ["/images/labs/chicken-road1.png", "/images/labs/chicken-road4.webp", "/images/labs/chicken-road3.jpg", "/images/labs/chicken-road5.webp"] },
      ],
    },
    {
      id: "first-attempt",
      eyebrow: "The first attempt",
      heading: "Chicken Road v1.0.",
      blocks: [
        { type: "prompt", text: prompt },
        { type: "h3", text: "What worked" },
        { type: "points", items: [
          { title: "Game logic", text: "Rules, board generation, multiplier progression and cash-out were all correct first time." },
          { title: "State management", text: "The game-state hook and overall loop were scaffolded cleanly in a single pass." },
        ] },
        { type: "h3", text: "What didn't" },
        { type: "points", items: [
          { title: "A poor chicken", text: "A basic SVG with no spritesheet, no animation states and poor visual quality." },
          { title: "No cars", text: "Collisions were faked with a text message saying \"hit by a car\". Nothing was drawn." },
          { title: "The wrong mechanic", text: "Instead of free movement, the chicken advanced by picking one of three squares, each with a hidden crash chance. Closer to a slot than a crossing game." },
        ] },
        { type: "video", src: "/videos/croad.mp4", height: 440, alt: "Chicken Road version 1.0" },
        { type: "caption", text: "Version 1.0." },
      ],
    },
    {
      id: "fixing-the-chicken",
      eyebrow: "Iterating",
      tocLabel: "The chicken",
      heading: "Fixing the chicken took two attempts.",
      blocks: [
        { type: "h3", text: "Attempt 1: a chain of AI tools" },
        { type: "p", text: "A character drawn in Gemini went into Grok Imagine to make short animations for each state the game needed: idle, walk and death. Spritely then sliced each video into a spritesheet." },
        {
          type: "flow",
          steps: [
            { title: "Gemini", text: "Character art" },
            { title: "Grok Imagine", text: "Animations" },
            { title: "Spritely", text: "Slices frames" },
            { title: "Spritesheet", text: "Idle, walk, death", highlight: true },
          ],
        },
        { type: "video", src: "/videos/chicken-road-grok.mp4", height: 360, alt: "The Grok Imagine chicken animation" },
        { type: "p", text: "Below is the spritesheet made from the walk video. Hover the preview to animate it." },
        {
          type: "node",
          node: (
            <div style={{ display: "flex", gap: 20, alignItems: "center", justifyContent: "center", flexWrap: "wrap" }}>
              <SpritePreview />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/labs/chicken-spritesheet.png" alt="The chicken walk spritesheet" style={{ width: 300, maxWidth: "100%", borderRadius: 12, border: "1px solid var(--line)", display: "block" }} />
            </div>
          ),
        },
        { type: "points", items: [
          { title: "Frames too small", text: "The source resolution left each frame too low quality to use at game scale." },
          { title: "No seamless loop", text: "The first and last frames didn't match, so the animation visibly snapped as it cycled." },
        ] },
        { type: "h3", text: "Attempt 2: built in Unity" },
        { type: "p", text: "The second attempt skipped image generation. Claude walked me through building the sprite in Unity, a tool I had never opened. The idle state is below." },
        { type: "video", src: "/videos/chicken-road-sprite.mp4", height: 360, alt: "The Unity-built chicken in its idle state" },
        { type: "points", items: [
          { title: "Much higher quality", text: "Sharper frames, better proportions and better overall fidelity than anything from Grok or Gemini." },
          { title: "Proper animation states", text: "Idle, walk and death each had a distinct, legible pose, which was the core requirement." },
          { title: "No Unity experience needed", text: "Claude walked through the whole setup from scratch: a practical example of how much friction AI removes from unfamiliar tools." },
        ] },
      ],
    },
    {
      id: "fixing-the-cars",
      eyebrow: "The cars",
      heading: "Static images, new problems.",
      blocks: [
        { type: "p", text: "Cars have no animation states, so I expected them to be easier. The same quality issues came back, plus a new kind of problem: how the model understands space." },
        { type: "gallery", height: 120, gap: 16, radius: 16, images: ["/images/labs/car1.png", "/images/labs/car2.png", "/images/labs/car3.png"] },
        { type: "points", items: [
          { title: "Poor image quality", text: "Flat, generic assets with inconsistent lighting, and the same resolution issues as the early chicken." },
          { title: "Style mismatch", text: "The cars and the chicken were visibly from different sources. Getting two AI tools to share an art style is harder than it looks." },
          { title: "Wrong orientation", text: "No idea which way a car in a lane should face, which took repeated corrections." },
          { title: "Cars spawning over cars", text: "New cars drove straight over stopped ones. Spawning was built without tracking what was already in the lane." },
        ] },
        { type: "p", text: "Better prompts could have prevented some of this. But you only learn how to write them after seeing how the model fails. It has no shared picture of what the game looks like, and each instruction is handled in isolation." },
      ],
    },
    {
      id: "verdict",
      eyebrow: "Verdict",
      heading: "The logic is the easy part.",
      blocks: [
        { type: "p", text: "Claude got the game working in one pass: state, multipliers and cash-out, all correct first time. The trouble started when the output had to be judged by feel: sprite orientation, animation states and a consistent art style. You only learn how to describe those after seeing the model get them wrong." },
        { type: "statement", text: "The gap between a working game and one that feels like a game is where the real work lives." },
      ],
    },
  ],
};

export default function ChickenRoadPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
