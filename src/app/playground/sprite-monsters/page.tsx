import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Sprite Monsters | Will Booth",
  description:
    "A pocket dex of 10 sprite-stacked mini monsters that walk, hop and wave, built from voxels and rendered in code.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Sprite Monsters",
  heroTitle: "Sprite Monsters: a pocket dex of tiny monsters made in code",
  accent: "#d45b35",
  category: ["Games", "Pixel Art", "Experiment"],
  season: "November 2026",
  heroCover: "/images/labs/sprite-monsters.png",
  launch: {
    href: "/lab/sprite-monsters/app/",
    label: "Meet the monsters",
    note: "Free · opens in a new tab · drag to spin",
    alt: "The ten Sprite Monsters in a grid",
  },
  heroDescription:
    "Ten tiny monsters built entirely in code, with no image files, that walk, hop and wave. Pick one, drag to spin it, and watch it move.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "Can Claude make pixel art that feels alive?",
      blocks: [
        { type: "p", text: "Could Claude build a set of tiny monsters entirely in code, with no image files, that still look charming and move like little creatures?" },
        { type: "p", text: "The result is a pocket dex of ten: Steepy, Shellby, Glowby, Pricklet, Gourdo, Buzzle, Wispit, Frostle, Cogsy and Inkling." },
        { type: "video", src: "/videos/sprite-monsters-cogsy.mp4", height: 360, alt: "Cogsy the robot monster spinning in the viewer" },
        { type: "caption", text: "Cogsy, spinning in the viewer." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "A deck of pixel layers, stacked.",
      blocks: [
        { type: "p", text: "Sprite stacking is an old trick for faking 3D with flat images. Here the whole pipeline is generated in code." },
        { type: "points", items: [
          { title: "Build the model", text: "Each monster is a tiny 3D model made of voxels (3D pixels), defined in code." },
          { title: "Slice it", text: "The model is cut into horizontal pixel layers, stacked like a deck of cards." },
          { title: "Turn and tilt", text: "Spinning the layers turns the monster; shifting each layer upward sets the camera tilt." },
          { title: "Keep pixels sharp", text: "Every screen pixel maps back into the model, so pixels stay square and crisp." },
          { title: "Shade and outline", text: "Small hand-picked palettes for shading, with outlines added after rendering." },
          { title: "Animate", text: "Walk, jump and wave are rebuilt frame by frame." },
        ] },
        { type: "p", text: "The viewer also has a slices panel: cut layers away to see how each monster is built up from the bottom." },
      ],
    },
  ],
};

export default function SpriteMonstersPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
