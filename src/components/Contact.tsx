import { Mail } from "lucide-react";

export default function Contact() {
  return (
    <section style={{ padding: "1rem 0 2rem" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 1.5rem" }}>
        <div
          style={{
            borderRadius: 28,
            border: "1px solid var(--line)",
            background: "var(--surface)",
            padding: "48px 24px 36px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          {/* Avatar */}
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              overflow: "hidden",
              border: "4px solid var(--paper)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.10)",
              marginBottom: 28,
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/about_carousel/will2.jpg"
              alt="Will Booth"
              style={{
                width: "120%",
                height: "120%",
                objectFit: "cover",
                objectPosition: "20% 65%",
                display: "block",
                marginTop: "-10%",
              }}
            />
          </div>

          {/* Heading */}
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(20px, 3.5vw, 26px)",
              fontWeight: 400,
              color: "var(--ink)",
              letterSpacing: "-0.01em",
              lineHeight: 1.3,
              margin: "0 0 28px",
            }}
          >
            Feel free to say hello!
          </h2>

          {/* Social icons */}
          <div className="flex items-center justify-center gap-6" style={{ marginBottom: 28 }}>
            <a href="mailto:wpb665@gmail.com" aria-label="Email" className="hover:opacity-60 transition-opacity">
              <Mail size={20} strokeWidth={1.6} color="var(--ink)" />
            </a>
            <a
              href="https://www.linkedin.com/in/wboothuk"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="hover:opacity-60 transition-opacity"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/linkedin.svg" alt="" width={20} height={20} />
            </a>
          </div>

          {/* Footer line */}
          <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: 0 }}>
            Based in England &nbsp;|&nbsp; wpb665@gmail.com
          </p>
        </div>
      </div>
    </section>
  );
}
