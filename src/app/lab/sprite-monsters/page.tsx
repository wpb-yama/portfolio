import type { Metadata } from "next";
import LabTechStack from "@/components/LabTechStack";
import LabLaunchCard from "@/components/LabLaunchCard";

export const metadata: Metadata = {
  title: "Sprite Monsters | Will Booth",
  description:
    "A pocket dex of 10 sprite-stacked mini monsters that walk, hop and wave, built from voxels and rendered in code.",
};

const techStack = [
  { label: "Rendering", value: "Canvas 2D, custom sprite-stacking renderer" },
  { label: "Models", value: "Hand-built voxel monsters, defined in code" },
  { label: "Build", value: "Single self-contained HTML file, no framework" },
  { label: "Interface", value: "Vanilla JS, drag to spin" },
];

const sectionTitle: React.CSSProperties = {
  fontSize: 22, fontWeight: 400, fontFamily: "var(--font-serif)",
  color: "#1C1C1C", marginBottom: 20, marginTop: 0, lineHeight: 1.2,
};

const bodyText: React.CSSProperties = {
  fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 16,
};

const steps = [
  "Each monster is a tiny 3D model made of voxels (3D pixels), built in code",
  "The model is sliced into horizontal pixel layers, stacked like a deck of cards",
  "Spinning the layers around one axis turns the monster; shifting each layer upward sets the camera tilt",
  "Every screen pixel is mapped back into the model, so pixels stay square and sharp",
  "Shading uses small hand-picked palettes, with outlines added after rendering",
  "Walk, jump and wave are rebuilt frame by frame",
];

export default function SpriteMonstersPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12, gap: 16 }}>
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {["Games", "Pixel Art", "Experiment"].map((t) => (
                  <span key={t} className="proj-tag">{t}</span>
                ))}
              </div>
              <h1 className="text-2xl font-normal text-ink tracking-tight" style={{ fontSize: 24, margin: "0 0 10px" }}>
                Sprite Monsters
              </h1>
              <p style={{ fontSize: 15, color: "#888", margin: "8px 0 0" }}>A pocket dex of sprite-stacked mini monsters</p>
            </div>
          </div>
        </div>

        <LabLaunchCard href="/lab/sprite-monsters/app/" image="/images/labs/sprite-monsters.png" alt="The ten Sprite Monsters in a grid" label="Meet the monsters" note="Free · opens in a new tab · drag to spin" />

        {/* The Question */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>The Question</p>
          <h2 style={sectionTitle}>Can Claude make pixel art that feels alive?</h2>
          <p style={bodyText}>
            Can Claude build a set of tiny monsters entirely in code, with no image files, that still look charming and move like little creatures?
          </p>
          <p style={{ ...bodyText, marginBottom: 0 }}>
            The result is a pocket dex of ten: Steepy, Shellby, Glowby, Pricklet, Gourdo, Buzzle, Wispit, Frostle, Cogsy and Inkling. Pick one to open it, drag to spin it around, and watch it walk, hop or wave.
          </p>
        </section>

        {/* How it works */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>How It Works</p>
          <h2 style={sectionTitle}>A deck of pixel layers, stacked</h2>
          <p style={bodyText}>
            Sprite stacking is an old trick for faking 3D with flat images. Here the whole pipeline is generated in code.
          </p>
          <ul style={{ ...bodyText, paddingLeft: 20, margin: "0 0 16px" }}>
            {steps.map((s) => <li key={s}>{s}</li>)}
          </ul>
          <p style={{ ...bodyText, marginBottom: 0 }}>
            There is also a slices panel in the viewer that lets you cut layers away and see how the monster is built up from the bottom.
          </p>
        </section>

        {/* Tech stack */}
        <LabTechStack items={techStack} />

      </div>
    </div>
  );
}
