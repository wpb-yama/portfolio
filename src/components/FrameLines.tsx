/**
 * Faint dashed guide lines around a homepage section (after the reference site): vertical lines 16px
 * outside the content column, plus optional full-width lines along the section's top / bottom, with
 * "+" marks where they cross. The dashes drift slowly (right / down). Styles: .gp-frame in globals.css.
 * The parent section must be position: relative.
 */
export default function FrameLines({ top = true, bottom = false }: { top?: boolean; bottom?: boolean }) {
  return (
    <span className="gp-frame" aria-hidden="true">
      {top && <i className="gf-h gf-top" />}
      {bottom && <i className="gf-h gf-bottom" />}
      <i className="gf-v gf-l" />
      <i className="gf-v gf-r" />
      {top && (
        <>
          <b className="gf-plus gf-tl" />
          <b className="gf-plus gf-tr" />
        </>
      )}
      {bottom && (
        <>
          <b className="gf-plus gf-bl" />
          <b className="gf-plus gf-br" />
        </>
      )}
    </span>
  );
}

/**
 * Full-width guide line between a section's title row and its content. It sits in the flow (so it
 * lands right under the title) but its line spans the whole section, like the FrameLines edges.
 */
export function FrameRule({ tight = false }: { tight?: boolean }) {
  return (
    <div className={tight ? "gf-rule gf-tight" : "gf-rule"} aria-hidden="true">
      <i className="gf-h" />
      <b className="gf-plus gf-rl" />
      <b className="gf-plus gf-rr" />
    </div>
  );
}
