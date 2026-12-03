import type { Metadata } from "next";
import session from "@/data/touchline/session.json";
import TouchlineApp from "./TouchlineApp";

export const metadata: Metadata = {
  title: `Touchline session: ${session.match.label}`,
  description: "Review England against France at the 2022 World Cup quarter-final: the passes to show the players, each player against his own norm, and answers with figures you can check.",
};

export default function Page() {
  return <TouchlineApp />;
}
