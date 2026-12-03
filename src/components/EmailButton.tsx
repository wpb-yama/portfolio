import { PERSON } from "@/lib/site";

/**
 * "Send Email": small dark gradient button with a hairline ring; the envelope swaps for a paper
 * plane on hover. Used in the homepage hero and the Let's talk section. The <style> has an href, so
 * React hoists it into <head> once however many buttons are on the page.
 */
export default function EmailButton({ label = "Send Email", style }: { label?: string; style?: React.CSSProperties }) {
  return (
    <>
      <a href={`mailto:${PERSON.email}`} className="ph-cta" style={style}>
        <span className="ph-cta-ic" aria-hidden="true">
          <svg className="ph-cta-mail" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <svg className="ph-cta-send" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 21.7a.5.5 0 0 0 .9 0L22 2.7a.5.5 0 0 0-.7-.6L2.3 8.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z" />
            <path d="m21.9 2.1-10.9 10.9" />
          </svg>
        </span>
        {label}
      </a>
      <style href="email-button" precedence="default">{CSS}</style>
    </>
  );
}

const CSS = `
.ph-cta { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 13px 0 11px; border-radius: 7px; background: linear-gradient(to bottom, #52525b, #18181b 50%, #000); box-shadow: 0 0 0 1px #78716c, 0 1px 2px rgba(0,0,0,.18); color: #fafafa; font-size: 13px; font-weight: 300; letter-spacing: .01em; text-decoration: none; white-space: nowrap; transition: filter .2s, box-shadow .2s, transform .1s; }
.ph-cta:hover { filter: brightness(1.25); box-shadow: 0 0 0 1px #a8a29e, 0 4px 12px rgba(0,0,0,.22); }
.ph-cta:active { transform: translateY(1px); }
.ph-cta:focus-visible { outline: 2px solid #3b82f6; outline-offset: 3px; }
.ph-cta-ic { position: relative; width: 16px; height: 16px; display: inline-grid; place-items: center; }
.ph-cta-ic svg { position: absolute; transition: opacity .2s ease-out, transform .2s ease-out; }
.ph-cta-send { opacity: 0; transform: scale(.5); }
.ph-cta:hover .ph-cta-mail, .ph-cta:focus-visible .ph-cta-mail { opacity: 0; transform: scale(.5); }
.ph-cta:hover .ph-cta-send, .ph-cta:focus-visible .ph-cta-send { opacity: 1; transform: scale(1); }
/* dark mode: the same button inverted (light gradient, dark text) so it stands out on the dark page */
:root[data-theme="dark"] .ph-cta { background: linear-gradient(to bottom, #ffffff, #e4e4e7 50%, #d4d4d8); color: #18181b; box-shadow: 0 0 0 1px #a1a1aa, 0 1px 2px rgba(0,0,0,.4); }
:root[data-theme="dark"] .ph-cta:hover { filter: brightness(1.06); box-shadow: 0 0 0 1px #e4e4e7, 0 4px 14px rgba(0,0,0,.5); }
`;
