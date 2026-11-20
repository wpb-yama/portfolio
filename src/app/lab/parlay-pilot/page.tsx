import type { Metadata } from "next";
import LabTechStack from "@/components/LabTechStack";

export const metadata: Metadata = {
  title: "Parlay Pilot | Will Booth",
  description:
    "Can I build my own version of a classic Three.js game with Claude, reskinned for sportsbook, and still have it feel good to play?",
};

const techStack = [
  { label: "Renderer", value: "Three.js (r187)" },
  { label: "Build", value: "Vite, single self-contained HTML file" },
  { label: "Game Logic", value: "Plain JavaScript, no framework" },
  { label: "Interface", value: "HTML + CSS overlay" },
];



const sectionTitle: React.CSSProperties = {
  fontSize: 22, fontWeight: 400, fontFamily: "var(--font-serif)",
  color: "#1C1C1C", marginBottom: 20, marginTop: 0, lineHeight: 1.2,
};

const bodyText: React.CSSProperties = {
  fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 16,
};

const twist = [
  "Boosts top up your bankroll",
  "Yellow and red cards: a small hit or a big one",
  "Bankroll as an energy bar",
  "Matchdays represent levels, and each one switches the scenery to a new sport: football, basketball, Grand Prix, ice hockey, tennis",
];

const worked = [
  { title: "Planning first", body: "It laid out an 11-step plan before writing any code." },
  { title: "The game logic", body: "Collecting boosts, taking card hits, matchday changes, game over and replay all behaved correctly when tested." },
  { title: "Modern Three.js", body: "The plane, the rolling ground and the lighting are all built for the current release of Three.js." },
];

const needed = [
  { title: "The colours", body: "The first pass looked washed out, and the ice level was almost pure white with no visible stripes. The ground colours had to be darkened." },
  { title: "The cards", body: "They spun edge-on and looked like thin slivers. Making them bigger and swaying instead of tumbling fixed it." },
  { title: "The tennis ball", body: "The seams stuck out like the rings of Saturn. They now sit on the surface." },
];

function Items({ items, good }: { items: { title: string; body: string }[]; good: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, marginTop: 1, display: "flex", alignItems: "center", justifyContent: "center", background: good ? "#EDFAF4" : "#FFF0F0", border: `1px solid ${good ? "#A7F3D0" : "#FECACA"}` }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: good ? "#1a7a4a" : "#b03030" }}>{i + 1}</span>
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600, color: "#1C1C1C", margin: "0 0 2px 0", lineHeight: 1.4 }}>{item.title}</p>
            <p style={{ fontSize: 13, color: "#888", lineHeight: 1.6, margin: 0 }}>{item.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const playBtn: React.CSSProperties = {
  fontSize: 13, fontWeight: 500, padding: "8px 20px", borderRadius: 10,
  background: "#1C1C1C", color: "white", textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0,
};

export default function ParlayPilotPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 12, gap: 16 }}>
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                {["Games", "Sportsbook", "Experiment"].map((t) => (
                  <span key={t} className="proj-tag">{t}</span>
                ))}
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 400, color: "var(--ink)", margin: 0 }}>
                Parlay Pilot
              </h1>
              <p style={{ fontSize: 15, color: "#888", margin: "8px 0 0" }}>A sportsbook-themed Three.js flyer</p>
            </div>
            <a href="/lab/parlay-pilot/app/" target="_blank" rel="noopener noreferrer" style={playBtn}>Play game ↗</a>
          </div>
        </div>

        {/* The Question */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>The Question</p>
          <h2 style={sectionTitle}>Can Claude help me reskin a classic for sportsbook?</h2>
          <p style={bodyText}>
            Can I build my own version of a classic Three.js game with Claude, reskinned for sportsbook, and still have it feel good to play?
          </p>
          <p style={{ ...bodyText, marginBottom: 0 }}>
            I wanted to see if I could build an Aviator-style game where a low-poly plane dodges obstacles over a rolling sea. I liked how simple the idea was, so I had Claude read the article and the repo to see how it works, then we planned our own build from scratch.
          </p>
        </section>

        {/* The Twist */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>The Twist</p>
          <h2 style={sectionTitle}>Keep the gameplay, change what everything means</h2>
          <p style={bodyText}>
            Claude suggested five directions, from a simple reskin to a crash-style cash-out game. I picked the simplest: keep the core gameplay and change what everything means. The result is called Parlay Pilot.
          </p>
          <ul style={{ ...bodyText, paddingLeft: 20, margin: "0 0 16px" }}>
            {twist.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <p style={{ ...bodyText, marginBottom: 0 }}>
            The boost itself was my second idea. It started as a gold chip, then I asked for a football on the football level, a tennis ball on the tennis level, and so on. Now it&apos;s a ball, a racing tyre or a puck, depending on the sport.
          </p>
        </section>

        {/* Building it */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>Building It</p>
          <h2 style={sectionTitle}>Claude wrote the whole game</h2>
          <p style={{ ...bodyText, marginBottom: 32 }}>
            The plane, the rolling ground, the clouds, the pickups, the cards and the interface. It&apos;s all our own code, built on the current version of Three.js, and Claude tested it by running it in a headless browser and taking screenshots.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 40, alignItems: "start" }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#1a7a4a", marginBottom: 10, marginTop: 0 }}>What worked</p>
              <Items items={worked} good />
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#b03030", marginBottom: 10, marginTop: 0 }}>What needed a human eye</p>
              <Items items={needed} good={false} />
            </div>
          </div>
          <p style={{ ...bodyText, marginTop: 24, marginBottom: 0 }}>
            Every one of those problems only showed up in a screenshot. The code was fine; the picture wasn&apos;t.
          </p>
        </section>

        {/* Verdict */}
        <section style={{ marginBottom: 64 }}>
          <p className="label-mono" style={{ margin: "0 0 16px" }}>Verdict</p>
          <h2 style={sectionTitle}>Looking right took longer than running</h2>
          <p style={bodyText}>
            A single reskin worked well. The game plays, the sport themes switch cleanly, and the sportsbook framing makes sense at a glance. Getting it to run took less effort than getting it to look right, and that second part is still where a person earns their keep.
          </p>
          <p style={{ ...bodyText, marginBottom: 24 }}>
            It has only been tested in a headless desktop browser so far, so phones are the next thing to check. It&apos;s a free-to-play prototype.
          </p>
          <a href="/lab/parlay-pilot/app/" target="_blank" rel="noopener noreferrer" style={{ ...playBtn, display: "inline-block", padding: "10px 24px" }}>
            Play game ↗
          </a>
        </section>

        {/* Tech stack */}
        <LabTechStack items={techStack} />

      </div>
    </div>
  );
}
