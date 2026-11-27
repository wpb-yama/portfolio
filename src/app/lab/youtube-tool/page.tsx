import type { Metadata } from "next";
import { LabHeader, LabEyebrow, labSectionTitle } from "@/components/LabPage";
import LabTechStack from "@/components/LabTechStack";
import LabLaunchCard from "@/components/LabLaunchCard";

export const metadata: Metadata = {
  title: "YouTube Tool | Will Booth",
  description:
    "A local browser UI for downloading YouTube videos and pulling transcripts. No signup, no paywall, no ads. Built with Flask and yt-dlp.",
};

const techStack = [
  { label: "Backend", value: "Flask (Python)" },
  { label: "Video", value: "yt-dlp" },
  { label: "Transcripts", value: "youtube-transcript-api" },
  { label: "Frontend", value: "Vanilla HTML / CSS / JS" },
  { label: "Fonts", value: "Outfit · Caveat" },
  { label: "Annotations", value: "Rough Notation" },
];

const features = [
  {
    heading: "Download",
    items: [
      "Any public YouTube video",
      "Choose quality up to 1080p",
      "MP4 output, saves directly to your device",
    ],
  },
  {
    heading: "Transcript",
    items: [
      "Auto captions — no API key needed",
      "Timestamps on/off toggle",
      "30s and 60s chunks for RAG pipelines",
      "Full-text search with inline highlights",
      "Click any line to seek the video player",
      "Export as .txt, .csv, or .json",
    ],
  },
];

export default function YouTubeToolPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <LabHeader tags={["Tools","Local","Experiment"]} title="YouTube Tool" subtitle="Download videos and pull transcripts locally" />



        <LabLaunchCard href="/lab/youtube-tool/app" image="/images/labs/youtube-tool.png" alt="YouTube Tool preview" label="Open YouTube Tool" note="Opens in a new tab" tint="rgba(0,0,0,0.35)" accent="#E11D48" />

        {/* Intro */}
        <div className="mb-16">
          <LabEyebrow tight>Overview</LabEyebrow>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-4">
            A local browser UI for downloading YouTube videos and pulling transcripts. Inspired by sites like getyoutubetext.com but without the paywall, the ads, or the rate limits. Runs entirely on your machine.
          </p>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-6">
            Paste one or more YouTube URLs and it fetches video metadata, loads an embedded player, and pulls the transcript automatically. You can search the transcript, toggle timestamps on or off, export as plain text or RAG-ready chunks, and download the video in your chosen quality.
          </p>

        </div>

        {/* Why */}
        <div className="mb-16">
          <LabEyebrow>Why</LabEyebrow>
          <h2 style={labSectionTitle}>Free, local and no account</h2>
          <p className="text-[15px] text-[#555] leading-[1.8] mb-4">
            I watch a lot of YouTube. I also travel a lot and like downloading videos for flights. Most download tools are buried behind ads or subscription gates. Transcript tools are either slow, limited, or charge per use.
          </p>
          <p className="text-[15px] text-[#555] leading-[1.8]">
            This does both in one place, locally, with no account required. It also produces 30s and 60s transcript chunks — useful for feeding content into a RAG pipeline or an LLM.
          </p>
        </div>

        {/* Features */}
        <div className="mb-16">
          <LabEyebrow>Features</LabEyebrow>
          <h2 style={labSectionTitle}>Download, search and export</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
            {features.map(({ heading, items }) => (
              <div key={heading}>
                <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#1C1C1C] mb-3">
                  {heading}
                </p>
                <ul className="flex flex-col gap-2.5">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[14px] text-[#555] leading-snug">
                      <span className="mt-[5px] w-[5px] h-[5px] rounded-full bg-[#E11D48] flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Tech stack */}
        <LabTechStack items={techStack} />
      </div>
    </div>
  );
}
