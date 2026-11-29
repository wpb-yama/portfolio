import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import MorphingIconSolo from "./MorphingIconSolo";
import BracketAnnotation from "./BracketAnnotation";
import IconGrid from "./IconGrid";
import RotationGroupDemo from "./RotationGroupDemo";
import CrossGroupDemo from "./CrossGroupDemo";
import SequenceBuilder from "./SequenceBuilder";

export const metadata: Metadata = {
  title: "Morphing Icons | Will Booth",
  description:
    "Every icon is built from exactly three SVG line elements. That single constraint is what makes it possible to morph between any two icons without fading or swapping.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Morphing Icons",
  heroTitle: "Morphing Icons: twenty icons, three lines each",
  accent: "#3B5BDB",
  category: ["AI", "Craft"],
  season: "March 2026",
  heroCover: "/images/labs/morphing-icons.png",
  heroAlt: "Menu, arrow, check, plus and cross icons in a row",
  heroDescription:
    "Twenty icons built from exactly three SVG lines, so any one can morph into any other without fading or swapping.",
  articleSections: [
    {
      id: "overview",
      eyebrow: "Overview",
      heading: "Icons that transform, not swap.",
      blocks: [
        { type: "p", text: "I love the small animations that make a product feel premium without anyone noticing, like the icons on my Android phone: the menu that rotates into an X, the play button that becomes pause. They transform rather than swap." },
        { type: "p", text: "I wanted to see if Claude could help me build that, with a twist: every icon should be able to become any other, by actually changing the underlying shapes rather than using animation tricks." },
        { type: "node", node: <div style={{ display: "flex", justifyContent: "center" }}><BracketAnnotation><MorphingIconSolo /></BracketAnnotation></div> },
        { type: "p", text: "The result: 20 icons, any of which can morph into another, in about 30 minutes with Claude." },
      ],
    },
    {
      id: "the-boundaries",
      eyebrow: "The boundaries",
      heading: "Three lines per icon.",
      blocks: [
        { type: "p", text: "The first attempt was what I expected: icons that fade in and out. Technically correct, but with no sense of transformation. I wanted the lines to move, not fade." },
        { type: "quote", text: "Every icon uses exactly three SVG lines. Icons that need fewer collapse the extras to invisible points, so any icon can morph into any other.", source: "The key insight" },
        { type: "p", text: "Some icons mapped naturally: a cross is a plus rotated 45°. Others took more creativity, like the checkmark, which uses two lines and collapses the third." },
        { type: "node", node: <IconGrid /> },
      ],
    },
    {
      id: "rotation-groups",
      eyebrow: "Rotation groups",
      heading: "When rotating beats morphing.",
      blocks: [
        { type: "p", text: "Clicking through the transitions, most looked good but some felt wrong. Arrow-right to arrow-down should be a 90° turn, yet it was still morphing." },
        { type: "p", text: "So I gave Claude the idea of rotation groups: icons that share coordinates and differ only by angle rotate instead of morphing." },
        { type: "node", node: <RotationGroupDemo /> },
        { type: "points", columns: true, cols: 3, items: [
          { title: "Arrows", text: "Four directions, 90° apart." },
          { title: "Chevrons", text: "Arrows without the shaft." },
          { title: "Plus and cross", text: "The same two lines, 45° apart." },
        ] },
      ],
    },
    {
      id: "cross-group",
      eyebrow: "Cross-group morphs",
      heading: "Shapes that genuinely transform.",
      blocks: [
        { type: "p", text: "Between groups, the lines travel through coordinate space, and that's where it feels like magic: you watch one shape become another. These are my favourites." },
        { type: "node", node: <CrossGroupDemo /> },
      ],
    },
    {
      id: "testing-tool",
      eyebrow: "Testing tool",
      heading: "Point at what feels off.",
      blocks: [
        { type: "p", text: "I asked Claude for a tool to test sequences of transitions. It made feedback easy: I could point at a sequence that felt wrong and explain why." },
        { type: "node", node: <SequenceBuilder /> },
      ],
    },
    {
      id: "reflections",
      eyebrow: "Reflections",
      heading: "Looking right took a human.",
      blocks: [
        { type: "p", text: "The architecture Claude built is elegant: three lines per icon, rotation groups for matching shapes, and coordinate morphing for everything else." },
        { type: "p", text: "But Claude couldn't tell when something looked wrong. The idea that arrows should rotate rather than morph had to come from me. It optimised for working rather than feeling right, until I watched the transitions and described what felt off." },
        { type: "statement", text: "Play with it, notice what's wrong, describe it, repeat." },
      ],
    },
  ],
};

export default function MorphingIconsPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
