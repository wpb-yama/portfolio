import type { Metadata } from "next";
import { DotGothic16 } from "next/font/google";
import World from "@/components/world/World";

// Pixel font with a Japanese feel, used for the HUD and the in-world labels
const pixel = DotGothic16({ weight: "400", subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  title: "Booth-chō — Will Booth",
  description:
    "Will Booth's portfolio as a pixel-art Japanese town. Each shop on the main street is a project. Arrow keys to move.",
};

export default function WorldPage() {
  return <World fontFamily={pixel.style.fontFamily} className={pixel.className} />;
}
