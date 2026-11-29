import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "YouTube Tool | Will Booth",
  description:
    "A local browser UI for downloading YouTube videos and pulling transcripts. No signup, no paywall, no ads. Built with Flask and yt-dlp.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "YouTube Tool",
  heroTitle: "YouTube Tool: videos and transcripts, on my own machine",
  accent: "#E11D48",
  category: ["Tools", "Local", "Experiment"],
  season: "April 2026",
  heroCover: "/images/labs/heroes/youtube-tool.jpg",
  launch: {
    href: "/lab/youtube-tool/app",
    label: "Open YouTube Tool",
    note: "Opens in a new tab",
    alt: "YouTube Tool: paste a URL to get the video and its transcript",
  },
  heroDescription:
    "A local browser UI for downloading YouTube videos and pulling transcripts. No signup, no paywall, no ads.",
  articleSections: [
    {
      id: "why",
      eyebrow: "Why",
      heading: "Free, local and no account.",
      blocks: [
        { type: "p", text: "I watch a lot of YouTube, and I travel a lot, so I download videos for flights. Most download tools are buried behind ads or subscriptions, and transcript tools are slow, limited or charge per use." },
        { type: "p", text: "This does both in one place, on my own machine. Paste one or more URLs and it loads the player, the video details and the transcript." },
      ],
    },
    {
      id: "features",
      eyebrow: "Features",
      heading: "Download, search and export.",
      blocks: [
        { type: "points", columns: true, cols: 2, items: [
          { title: "Download", text: "Any public video, up to 1080p, saved straight to your device as MP4." },
          { title: "Transcript", text: "Auto captions with no API key. Timestamps on or off, and click any line to jump the player there." },
          { title: "Search", text: "Full-text search across the transcript, with matches highlighted inline." },
          { title: "Export", text: "Plain text, CSV or JSON, plus 30s and 60s chunks ready for a RAG pipeline or an LLM." },
        ] },
      ],
    },
  ],
};

export default function YouTubeToolPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
