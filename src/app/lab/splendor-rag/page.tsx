import type { Metadata } from "next";
import LabTechStack from "@/components/LabTechStack";
import IntroParagraph from "./IntroParagraph";
import ProblemParagraph from "./ProblemParagraph";
import ApproachParagraph from "./ApproachParagraph";
import IframeWrapper from "./IframeWrapper";

export const metadata: Metadata = {
  title: "RAG Splendor | Will Booth",
  description:
    "A RAG chatbot built to answer Splendor board game rules questions, trained on the base game and all three expansion rulebooks using Pinecone, Gemini 2 embeddings, and Claude Haiku.",
};

const techStack = [
  { label: "Embeddings", value: "Gemini 2 Preview (3072-dim)" },
  { label: "Vector DB", value: "Pinecone Serverless" },
  { label: "LLM", value: "Claude 3.5 Haiku via OpenRouter" },
  { label: "Backend", value: "Next.js API route" },
  { label: "PDF parsing", value: "pypdf" },
  { label: "Rulebooks", value: "Base · Silk Road · Sun Never Sets" },
];

export default function SplendorRagPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1100px] mx-auto px-6" style={{ paddingTop: 64 }}>

        {/* Header */}
        <p className="text-[11px] tracking-widest text-[#AAA] uppercase mb-2">
          AI · Tools
        </p>
        <h1 className="text-3xl md:text-5xl text-[#1C1C1C] mb-4">
          RAG Splendor
        </h1>



        {/* Intro */}
        <div className="mb-10">
          <IntroParagraph />
        </div>

        {/* Problem */}
        <div className="mb-10">
          <h2 className="text-[1.15rem] font-bold text-[#1C1C1C] mb-3 mt-0">
            Problem
          </h2>
          <ProblemParagraph />
        </div>

        {/* Approach */}
        <div className="mb-10">
          <h2 className="text-[1.15rem] font-bold text-[#1C1C1C] mb-3 mt-0">
            Approach
          </h2>
          <ApproachParagraph />
        </div>

        {/* How it works */}
        <div className="mb-12">
          <h2 className="text-[1.15rem] font-bold text-[#1C1C1C] mb-4 mt-0">
            How it works
          </h2>
          <div className="rounded-2xl overflow-hidden border border-[#EBEBEB] bg-[#FAFAFA] p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/lab/splendor-rag/rag-diagram.png"
              alt="RAG system diagram showing the ingestion pipeline (PDFs → chunk → embed → Pinecone) and the query pipeline (question → embed → semantic search → LLM → answer)"
              className="w-full h-auto"
            />
          </div>
          <p className="text-[11px] text-[#AAA] mt-2 text-center">
            Ingestion is a one-time setup · Each query embeds the question and retrieves the 10 closest chunks
          </p>
        </div>

        {/* Live demo */}
        <div className="mb-12">
          <h2 className="text-[1.15rem] font-bold text-[#1C1C1C] mb-4 mt-0">
            Try it
          </h2>
          <IframeWrapper />
          <p className="text-[11px] text-[#AAA] mt-2 text-center">
            Ask any rules question · Sources are cited by edition
          </p>
        </div>

        {/* Tech stack */}
        <LabTechStack items={techStack} />
      </div>
    </div>
  );
}
