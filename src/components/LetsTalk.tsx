import FrameLines, { FrameRule } from "@/components/FrameLines";
import Arrow from "@/components/Arrow";
import EmailButton from "@/components/EmailButton";
import { PERSON } from "@/lib/site";

// Closing contact section (homepage and About). Laid out like every other section: heading row with a
// link on the right, a guide line, then flat content. The avatar uses the hero's framed-tile style
// and the button is the hero's "Send Email", so the page starts and ends the same way.
export default function LetsTalk() {
  return (
    <section style={{ padding: "1.25rem 0 28px", position: "relative" }}>
      <FrameLines bottom />
      <style>{CSS}</style>
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="gp-h2">Let&apos;s work together</h2>
          <a href={PERSON.linkedin} target="_blank" rel="noopener noreferrer" className="gp-all">
            LinkedIn <Arrow dir="up-right" />
          </a>
        </div>
        <FrameRule tight />

        <div className="lt-row">
          <div className="lt-av">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/about_carousel/will2.jpg" alt="Will Booth" />
            </div>
          </div>
          <div className="lt-text">
            <p className="lt-lead">Open to conversations about product, AI and iGaming.</p>
            <p className="lt-sub">Based in {PERSON.city}, UK</p>
          </div>
          <EmailButton label="Let's talk" />
        </div>
      </div>
    </section>
  );
}

const CSS = `
.lt-row { display: flex; align-items: center; gap: 16px; }
.lt-av { width: 56px; flex: none; box-sizing: border-box; padding: 3px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
/* same crop of the photo as the hero avatar */
.lt-av > div { position: relative; aspect-ratio: 1; border-radius: 5px; overflow: hidden; background: #e6e4df; }
.lt-av img { position: absolute; width: 250%; max-width: none; height: auto; left: -72%; top: -179%; display: block; }
.lt-text { flex: 1; min-width: 0; }
.lt-lead { margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink); }
.lt-sub { margin: 2px 0 0; font-size: 13px; color: var(--ink-mute); }
@media (max-width: 639px) {
  /* the button drops to its own line, under the text */
  .lt-row { flex-wrap: wrap; row-gap: 12px; }
  .lt-text { flex-basis: calc(100% - 72px); }
  .lt-row .ph-cta { margin-left: 72px; }
}
`;
