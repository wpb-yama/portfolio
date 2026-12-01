import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SitePet from "@/components/SitePet";
import ClickSound from "@/components/ClickSound";
import { Analytics } from "@vercel/analytics/next";
import { HB_PREPAINT_SCRIPT } from "@/lib/heroBuild";
import { THEME_PREPAINT_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Will Booth — Senior Product Manager",
  description: "Personal portfolio of Will Booth, Senior Product Manager.",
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
