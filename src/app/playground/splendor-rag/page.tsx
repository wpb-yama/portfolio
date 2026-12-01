import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";
import IframeWrapper from "./IframeWrapper";

export const metadata: Metadata = {
  title: "RAG Splendor | Will Booth",
  description:
    "A RAG chatbot built to answer Splendor board game rules questions, trained on the base game and all three expansion rulebooks using Pinecone, Gemini 2 embeddings, and Claude Haiku.",
};

// Rendered by the shared case-study layout; LabShell supplies the contents rail and Next up.
const lab = {
  title: "RAG Splendor",
  heroTitle: "RAG Splendor: a rules chatbot for the board game",
  accent: "#4338CA",
  category: ["AI", "Tools"],
  season: "March 2026",
  heroCover: "/images/labs/splendor-rag.png",
  heroAlt: "Splendor box art",
  heroDescription:
    "A chatbot that answers Splendor rules questions from the rulebooks, and cites which edition each answer came from.",
  articleSections: [
    {
      id: "problem",
      eyebrow: "Problem",
      heading: "Rules questions killed the pace.",
      blocks: [
        { type: "p", text: "Learning a new board game with friends meant answering the same questions over and over. Splendor has a base game plus three expansions (Silk Road, Sun Never Sets and Cities of Splendor), each with its own rules and edge cases." },
        { type: "p", text: "Every dispute meant stopping to check a rulebook, and it killed the pace of every session. So I built a chatbot anyone at the table could ask." },
      ],
    },
    {
      id: "approach",
      eyebrow: "Approach",
      heading: "Find the right rule, then answer from it.",
      blocks: [
        { type: "points", items: [
          { label: "Ingest", title: "Rulebooks into vectors", text: "The rulebook PDFs are split into chunks, embedded with Google Gemini 2 and stored in Pinecone." },
          { label: "Retrieve", title: "The 10 closest passages", text: "Each question is embedded with the same model and matched against the store." },
          { label: "Answer", title: "Grounded and cited", text: "Claude Haiku answers from those passages only, and says which rulebook edition it used." },
        ] },
        { type: "img", src: "/lab/splendor-rag/rag-diagram.png", alt: "Ingestion: PDFs to chunks to embeddings to Pinecone. Query: question to embedding to semantic search to LLM to answer" },
        { type: "caption", text: "Ingestion is a one-time setup. Each query embeds the question and retrieves the 10 closest chunks." },
      ],
    },
    {
      id: "try-it",
      eyebrow: "Try it",
      heading: "Ask it a rules question.",
      blocks: [
        { type: "node", node: <IframeWrapper /> },
        { type: "caption", text: "Ask any rules question. Sources are cited by edition." },
      ],
    },
  ],
};

export default function SplendorRagPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
