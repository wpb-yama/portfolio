import answersJson from "@/data/touchline/answers.json";
import { S } from "../../shared";
import type { Fact, Moment } from "../../shared";

export type Mode = {
  players: string[]; retrieved: number[]; dated: number; answer: string;
  checks: Record<string, boolean>;
};
export type Answers = {
  model: string;
  evals: Record<string, { pass: number; of: number }>;
  questions: { id: string; question: string; on: Mode; off: Mode }[];
  records: Record<string, { text: string; kind: string }>;
};

export const A = answersJson as unknown as Answers;
export const factById = new Map<number, Fact>(S.facts.map((f) => [f.id, f]));

/** Moments are also stored as records, 2000 + the moment id. */
export const MOMENT_RECORD_BASE = 2000;
export const momentForRecord = (id: number): Moment | undefined => S.moments.find((m) => m.id + MOMENT_RECORD_BASE === id);

export const pct = (v: number) => `${Math.round(v * 100)}%`;
export const threat = (v: number) => v.toFixed(3);

/** Zones come as "the box" or "final-third right half-space": add "the" only when it's missing. */
export const theZone = (z: string) => (z.startsWith("the ") ? z : `the ${z}`);

/** "Quarter-finals" becomes "quarter-final". */
export const stageName = S.match.stage.toLowerCase().replace(/s$/, "");
