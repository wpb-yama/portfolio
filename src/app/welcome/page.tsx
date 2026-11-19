import type { Metadata } from "next";
import WelcomeIntro from "@/components/WelcomeIntro";

export const metadata: Metadata = {
  title: "Welcome — Will's World",
};

export default function WelcomePage() {
  return <WelcomeIntro />;
}
