import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SitePet from "@/components/SitePet";
import ClickSound from "@/components/ClickSound";
import { Analytics } from "@vercel/analytics/next";
import { HB_PREPAINT_SCRIPT } from "@/lib/heroBuild";
import { THEME_PREPAINT_SCRIPT } from "@/lib/theme";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, OG_IMAGE, PERSON, abs } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Will Booth — Senior Product Manager",
  description: SITE_DESCRIPTION,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  // Defaults for pages that don't set their own share card (see pageMeta in lib/site.ts)
  openGraph: { siteName: SITE_NAME, locale: "en_GB", type: "website", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE] },
};

// Who the site is about, for search engines and AI agents (on every page; not visible)
const personLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": abs("/#person"),
      name: PERSON.name,
      jobTitle: PERSON.jobTitle,
      worksFor: { "@type": "Organization", name: PERSON.employer },
      address: { "@type": "PostalAddress", addressLocality: PERSON.city, addressCountry: PERSON.country },
      email: `mailto:${PERSON.email}`,
      image: abs(PERSON.image),
      url: SITE_URL,
      sameAs: [PERSON.linkedin, PERSON.github],
      knowsAbout: ["Product management", "iGaming", "Sportsbook", "Online casino", "AI product development", "Agentic systems", "Personalisation"],
    },
    {
      "@type": "WebSite",
      "@id": abs("/#website"),
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en-GB",
      author: { "@id": abs("/#person") },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        {/* Homepage intro: hide hero pieces before first paint (see components/HeroBuild.tsx) */}
        <script dangerouslySetInnerHTML={{ __html: HB_PREPAINT_SCRIPT }} />
        {/* Light/dark: set data-theme before paint (see lib/theme.ts) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_PREPAINT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Edu+NSW+ACT+Foundation:wght@400..700&family=Newsreader:opsz,wght@6..72,300..700&family=Source+Code+Pro:wght@400;500&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@300..700&display=swap" rel="stylesheet" />
      </head>
      <body
        className="antialiased bg-background"
      >
        <JsonLd data={personLd} />
        <Navbar />
        {/* Offset content so it isn't hidden behind the sidebar / top bar */}
        <div className="pt-20">
          {children}
        </div>
        <SitePet />
        <ClickSound />
        <Analytics />
      </body>
    </html>
  );
}
