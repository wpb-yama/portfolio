import type { Metadata } from "next";
import { LabHeader, LabEyebrow, labSectionTitle } from "@/components/LabPage";
import LabTechStack from "@/components/LabTechStack";
import BrickBuilder from "./BrickBuilder";

export const metadata: Metadata = {
  title: "Brick Builder | Will Booth",
  description:
    "Turning photos into Lego builds made only from single, buyable parts, then assembling them brick by brick as you scroll.",
};

const techStack = [
  { label: "3D", value: "three.js, one instanced mesh per part type" },
  { label: "Models", value: "Voxel grids packed into real bricks and plates" },
];

const body = "text-[15px] text-[#555] leading-[1.8] mb-4";

export default function LegoBuilderPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>
        <LabHeader
          tags={["AI", "Craft"]}
          title="Brick Builder"
          subtitle="Three photos turned into Lego builds you assemble by scrolling"
        />

        {/* Question */}
        <div className="mb-16">
          <LabEyebrow>The Question</LabEyebrow>
          <h2 style={labSectionTitle}>Can a photo become a build you could actually buy?</h2>
          <p className={body}>
            I came across a site that turns a picture into a Lego model and shows it assembling itself in 3D. The
            part I loved was the scrubbing: drag back and the model comes apart, drag forward and it builds again.
            I wanted to see if Claude could help me make my own version, but as a lab experiment rather than a full app.
          </p>
          <p className={body}>
            One rule kept it honest. Every piece has to be a single standard part you could order on its own: no
            custom moulds, no stickers, no half bricks. If a piece is in the model, it has a part number.
          </p>
        </div>

        {/* How it works */}
        <div className="mb-16">
          <LabEyebrow>How It Works</LabEyebrow>
          <h2 style={labSectionTitle}>From photo to parts list in five steps</h2>
          <ol className="text-[15px] text-[#555] leading-[1.8] mb-4" style={{ paddingLeft: 20 }}>
            <li className="mb-2">
              <b className="text-[#1C1C1C]">Simplify the photo.</b> A bottle, a mountain and a duckling each get
              reduced to a few clean shapes. Lego can&apos;t do fur or reflections, so the first job is deciding what
              to keep.
            </li>
            <li className="mb-2">
              <b className="text-[#1C1C1C]">Turn it into a 3D grid.</b> The shapes become a block of tiny cubes, one
              per stud, with a colour for each.
            </li>
            <li className="mb-2">
              <b className="text-[#1C1C1C]">Pack it with real parts.</b> Neighbouring cubes of the same colour are
              merged into the largest bricks and plates that fit. Anything that can&apos;t be held by the pieces
              below it gets removed or recoloured, so the model stays in one connected piece.
            </li>
            <li className="mb-2">
              <b className="text-[#1C1C1C]">Order it bottom-up.</b> Pieces are sequenced from the base upward,
              spiralling round the model, and grouped into steps of four.
            </li>
            <li className="mb-2">
              <b className="text-[#1C1C1C]">Tie it to the scroll.</b> Each piece drops in from above as your scroll
              position reaches it. Scroll up and the same drops play in reverse.
            </li>
          </ol>
          <p className={body}>
            Each build below sits in its own scroll section. Scroll through it to build, use the slider to jump, or
            drag the model to turn it. Open the parts list under each one to see exactly what you&apos;d need to buy.
          </p>
        </div>

        {/* Examples */}
        <div className="mb-8">
          <LabEyebrow>Example 1</LabEyebrow>
          <h2 style={labSectionTitle}>The cola bottle</h2>
          <p className={body}>
            The simplest shape, and a good test of the packing: a hollow shell with a curved neck, a red label band
            and a red cap. I wrapped a short word across the label as pixel lettering so the front has something to
            read. It&apos;s generic lettering rather than a real brand, which is also why it doesn&apos;t match the
            logo in the photo.
          </p>
          <BrickBuilder slug="cola" prompt="Turn this photo of a cola bottle into a Lego build with a parts list." caption="Cola bottle" />
        </div>

        <div className="mb-8">
          <LabEyebrow>Example 2</LabEyebrow>
          <h2 style={labSectionTitle}>Mount Fuji and its reflection</h2>
          <p className={body}>
            My first version was a flat relief wall, which wasn&apos;t the point. This one is a true 3D mountain: a
            stepped cone with a snow cap and pink and purple shading either side, standing behind a lake. The
            reflection is laid out in flat plates in the foreground, mirroring the mountain&apos;s outline.
          </p>
          <BrickBuilder slug="fuji" prompt="Turn this photo of Mount Fuji and its reflection into a Lego build with a parts list." caption="Mount Fuji" />
        </div>

        <div className="mb-16">
          <LabEyebrow>Example 3</LabEyebrow>
          <h2 style={labSectionTitle}>The duckling</h2>
          <p className={body}>
            The hardest of the three, because everything is curved. The body, head, beak and feet are each smooth
            shapes that get snapped to the stud grid. The eye is a single black stud, and the wing is a colour patch
            on the body rather than a separate piece.
          </p>
          <BrickBuilder slug="duck" prompt="Turn this photo of a duckling into a Lego build with a parts list." caption="Duckling" />
        </div>

        {/* Reflections */}
        <div className="mb-16">
          <LabEyebrow>Reflections</LabEyebrow>
          <h2 style={labSectionTitle}>What worked, and what didn&apos;t</h2>
          <p className={body}>
            The scrubbing was the easy part to get right once each piece&apos;s motion was tied to scroll position.
            The hard part was the models. Curved shapes leave small pieces that float free of the rest, and each one
            needed a rule to rejoin, recolour or drop it. The duckling still loses about a dozen single studs that I
            couldn&apos;t anchor.
          </p>
          <p className={body}>
            The main thing I learned is that the more complex the picture I provided, the more difficult it was. The
            photos I used were too complicated for a first iteration. It should have started with much simpler
            subjects.
          </p>
          <p className={body}>
            The other lesson was looking, not code. Claude couldn&apos;t tell that the duck&apos;s eye sat too low or
            that Fuji looked like a wall. I had to point at it and say so. After that the fixes were quick.
          </p>
          <p className={body}>
            These three are pre-made. Uploading your own photo would need the simplify step to be automatic, which is
            the part I&apos;d tackle next. The parts lists are just lists, with no shop links.
          </p>
        </div>

        <LabTechStack items={techStack} />
      </div>
    </div>
  );
}
