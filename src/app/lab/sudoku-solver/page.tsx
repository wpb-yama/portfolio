import type { Metadata } from "next";
import CaseStudyLayout from "@/components/CaseStudyLayout";

export const metadata: Metadata = {
  title: "Sudoku Solver | Will Booth",
  description:
    "A looped transformer trained to solve Sudoku puzzles by running the same weights repeatedly, using iteration as a form of reasoning.",
};

const fig = (name: string) => `/lab/sudoku-solver/${name}.png`;

// Rendered by the shared case-study layout; LabShell supplies the contents rail.
const lab = {
  title: "Sudoku Solver",
  heroTitle: "Sudoku Solver: can a looped transformer reason by repeating itself?",
  accent: "#2563EB",
  category: ["AI", "Research"],
  heroCover: fig("confidence_evolution"),
  heroFit: "contain",
  heroBg: "#ffffff",
  heroAlt: "Sudoku grid predictions across 16 iterations",
  heroDescription:
    "A small transformer that runs the same weights over and over, trained from scratch to see whether iteration can work as reasoning on Sudoku.",
  articleSections: [
    {
      id: "the-idea",
      eyebrow: "The idea",
      heading: "Iteration as reasoning.",
      blocks: [
        { type: "p", text: "Most transformers are deep stacks: many layers, each with its own weights, run once. A looped transformer runs a small block of layers again and again. The same weights, with each pass a chance to refine the answer." },
        { type: "p", text: "Sudoku isn't a one-pass problem. It means passing information around, resolving contradictions and filling in what's certain before what isn't. A loop lets a model think in steps without the parameter cost of a deep network, in the same family of ideas as recurrent networks and chain-of-thought prompting." },
      ],
    },
    {
      id: "training",
      eyebrow: "Training",
      heading: "Hardest puzzles first.",
      blocks: [
        { type: "p", text: "For the first half of training the model only sees the hardest 50% of puzzles (the fewest given cells), then all of them: learn to generalise under constraint before easier pattern-matching is allowed. Loss is averaged across all 8 loop iterations, so every pass has to make progress, not just the last." },
        { type: "img", src: fig("training_curves"), maxWidth: 640, alt: "Training loss and validation accuracy over 20 epochs, with the curriculum switch marked" },
        { type: "caption", text: "The curriculum switch at epoch 11: loss drops sharply when easier puzzles arrive." },
      ],
    },
    {
      id: "results",
      eyebrow: "Results",
      heading: "Most cells right, few puzzles solved.",
      blocks: [
        { type: "points", columns: true, cols: 2, items: [
          { stat: "81.5%", title: "Cell accuracy", text: "Individual cells correct" },
          { stat: "2.8%", title: "Puzzle accuracy", text: "All 81 cells correct" },
        ] },
        { type: "p", text: "The gap tells the story. 81.5% of cells sounds reasonable, but one wrong cell fails the whole puzzle. The model makes locally informed guesses without enforcing the global constraints: it has learned what goes where, not that everything must fit together." },
      ],
    },
    {
      id: "test-time",
      eyebrow: "Test-time compute",
      heading: "More loops don't help.",
      blocks: [
        { type: "p", text: "A looped transformer can run more iterations at inference without retraining, so in theory more loops should mean more refinement." },
        { type: "img", src: fig("iteration_scaling"), maxWidth: 640, alt: "Puzzle accuracy against iterations at inference, peaking at 8 and falling after" },
        { type: "caption", text: "Accuracy peaks at the trained iteration count and falls beyond it: no free compute." },
        { type: "p", text: "Accuracy peaks at exactly 8, the training count, and degrades after that. Extra loops aren't reasoning steps; once the model has committed to an answer, they're just noise." },
      ],
    },
    {
      id: "confidence",
      eyebrow: "Confidence",
      heading: "It never changes its mind.",
      blocks: [
        { type: "img", src: fig("confidence_evolution"), alt: "Grid predictions across 16 iterations, with cells barely changing after the first few passes" },
        { type: "caption", text: "Green is correct, red wrong, grey given. The grid barely changes after iteration 2." },
        { type: "p", text: "Predictions lock in early and stay, even when they're wrong: the same cells are red across all 16 iterations. Nothing lets the model notice that its own output breaks Sudoku's rules." },
      ],
    },
    {
      id: "attention",
      eyebrow: "Attention",
      heading: "It learned the shape of the puzzle.",
      blocks: [
        { type: "img", src: fig("attention_maps"), alt: "Attention maps across 2 layers and 4 heads for one cell, showing row and column patterns" },
        { type: "caption", text: "Attention from cell (2,2) across all 8 heads at the final iteration." },
        { type: "p", text: "Layer 1, head 1 attends to cells in the same row and column, exactly the structure a solver needs. The model learned the constraint geometry from data alone, with no rules hardcoded. The bottleneck isn't where it looks; it's using what it sees to satisfy every constraint at once." },
      ],
    },
    {
      id: "plateau",
      eyebrow: "Why it plateaus",
      heading: "Right cells, wrong grid.",
      blocks: [
        { type: "p", text: "The model solves cells in isolation. Nothing enforces a valid grid, and predictions settle too early for iterations to build on each other. At 277,000 parameters trained on a CPU, this is a proof of concept; published results on this architecture use larger models, more data and GPUs." },
        { type: "h3", text: "What would fix it" },
        { type: "points", items: [
          { title: "Constraint-guided decoding", text: "Apply Sudoku's rules as a step after each forward pass." },
          { title: "Reward refinement", text: "A larger model, trained to improve its answer step by step rather than settle early." },
        ] },
      ],
    },
  ],
};

export default function SudokuSolverPage() {
  return <CaseStudyLayout project={lab} embedded />;
}
