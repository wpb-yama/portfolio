import type { Metadata } from "next";
import Landing from "./Landing";

export const metadata: Metadata = {
  title: "Touchline | Will Booth",
  description:
    "Touchline reads every pass from last night's match, pins up the few a coach should see, and answers questions with figures you can check.",
};

export default function TouchlineIntro() {
  return <Landing />;
}
