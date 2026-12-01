import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import BrickBuilder from "./BrickBuilder";

export const metadata: Metadata = {
  title: "Brick Builder | Will Booth",
  description:
    "Turning photos into Lego builds made only from single, buyable parts, then assembling them brick by brick as you scroll.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "Brick Builder",
  heroTitle: "Brick Builder: photos turned into Lego you build by scrolling",
  accent: "#c4281c",
  category: ["AI", "Craft"],
  season: "November 2026",
  heroCover: "/images/labs/lego-builder.png",
  heroAlt: "A Lego cola bottle and a Lego duckling",
  heroDescription:
    "Three photos turned into Lego builds made only from single, buyable parts, then assembled brick by brick as you scroll.",
  articleSections: [
    {
      id: "the-question",
      eyebrow: "The question",
      heading: "Can a photo become a build you could actually buy?",
      blocks: [
        { type: "p", text: "I came across a site that turns a picture into a Lego model and assembles it in 3D. The part I loved was the scrubbing: drag back and the model comes apart, drag forward and it builds again. I wanted to make my own version with Claude, as a lab experiment rather than a full app." },
        { type: "statement", text: "One rule kept it honest: every piece is a single standard part you could order on its own. If it's in the model, it has a part number." },
      ],
    },
    {
      id: "how-it-works",
      eyebrow: "How it works",
      heading: "From photo to parts list in five steps.",
      blocks: [
        { type: "points", items: [
          { title: "Simplify the photo", text: "Each subject is reduced to a few clean shapes. Lego can't do fur or reflections, so the first job is deciding what to keep." },
          { title: "Turn it into a 3D grid", text: "The shapes become a block of tiny cubes, one per stud, each with a colour." },
          { title: "Pack it with real parts", text: "Neighbouring cubes of the same colour merge into the largest bricks and plates that fit. Anything the pieces below can't hold is removed or recoloured, so the model stays in one piece." },
          { title: "Order it bottom-up", text: "Pieces are sequenced from the base upward, spiralling round the model, in steps of four." },
          { title: "Tie it to the scroll", text: "Each piece drops in as your scroll reaches it. Scroll up and the drops play in reverse." },
        ] },
        { type: "p", text: "Each build below has its own scroll section. Scroll through to build it, use the slider to jump, or drag the model to turn it. Open the parts list to see exactly what you'd need to buy." },
      ],
    },
    {
      id: "cola",
      eyebrow: "Example 1",
      tocLabel: "Cola bottle",
      heading: "The cola bottle.",
      blocks: [
        { type: "p", text: "The simplest shape, and a good test of the packing: a hollow shell with a curved neck, a red label band and a red cap. The label carries a short word in pixel lettering. It's generic rather than a real brand, which is why it doesn't match the logo in the photo." },
        { type: "node", node: <BrickBuilder slug="cola" prompt="Turn this photo of a cola bottle into a Lego build with a parts list." caption="Cola bottle" /> },
      ],
    },
    {
      id: "fuji",
      eyebrow: "Example 2",
      tocLabel: "Mount Fuji",
      heading: "Mount Fuji and its reflection.",
      blocks: [
        { type: "p", text: "My first version was a flat relief wall, which missed the point. This one is a true 3D mountain: a stepped cone with a snow cap and pink and purple shading, standing behind a lake. The reflection is laid out in flat plates in front, mirroring the outline." },
        { type: "node", node: <BrickBuilder slug="fuji" prompt="Turn this photo of Mount Fuji and its reflection into a Lego build with a parts list." caption="Mount Fuji" /> },
      ],
    },
    {
      id: "duck",
      eyebrow: "Example 3",
      tocLabel: "Duckling",
      heading: "The duckling.",
      blocks: [
        { type: "p", text: "The hardest of the three, because everything is curved. The body, head, beak and feet are smooth shapes snapped to the stud grid. The eye is a single black stud, and the wing is a colour patch rather than a separate piece." },
        { type: "node", node: <BrickBuilder slug="duck" prompt="Turn this photo of a duckling into a Lego build with a parts list." caption="Duckling" /> },
      ],
    },
    {
      id: "reflections",
      eyebrow: "Reflections",
      heading: "What worked, and what didn't.",
      blocks: [
        { type: "points", items: [
          { title: "The scrubbing was the easy part", text: "Once each piece's motion was tied to the scroll position, it just worked." },
          { title: "Curves leave loose pieces", text: "Curved shapes leave small pieces floating free, and each needed a rule to rejoin, recolour or drop it. The duckling still loses about a dozen single studs I couldn't anchor." },
          { title: "Start simpler", text: "The more complex the photo, the harder the build. These were too complicated for a first iteration." },
          { title: "Looking, not code", text: "Claude couldn't tell that the duck's eye sat too low or that Fuji looked like a wall. I had to point and say so. After that the fixes were quick." },
        ] },
        { type: "p", text: "These three are pre-made. Letting people upload their own photo would need the simplify step to be automatic, which is what I'd tackle next. The parts lists are just lists, with no shop links." },
      ],
    },
  ],
};

export default function LegoBuilderPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
