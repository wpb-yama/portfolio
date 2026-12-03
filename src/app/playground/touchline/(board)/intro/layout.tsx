import { Inter_Tight } from "next/font/google";

// The product page's one typeface (see DESIGN-v2.md). The board layout above
// still supplies the full-viewport scroll container and the board tokens.
const inter = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--tbi-font", display: "swap" });

export default function IntroLayout({ children }: { children: React.ReactNode }) {
  return <div className={inter.variable} style={{ minHeight: "100%" }}>{children}</div>;
}
