"use client";

import { Fragment, useState } from "react";
import answersJson from "@/data/touchline/answers.json";
import { day, Demo, mono, Panel, S, Seg } from "./shared";

type Mode = {
  players: string[]; retrieved: number[]; dated: number; answer: string;
  checks: Record<string, boolean>;
};
type Answers = {
  model: string;
  evals: Record<string, { pass: number; of: number }>;
  questions: { id: string; question: string; on: Mode; off: Mode }[];
  records: Record<string, { text: string; kind: string }>;
};
const A = answersJson as unknown as Answers;
const factById = new Map(S.facts.map((f) => [f.id, f]));

const CHECK_LABEL: Record<string, string> = {
  sourced: "Sourced",
  labelled: "Labelled",
  real_ids: "Real ids",
  no_history: "No invented past",
};

function Answer({ text, sel, onPick }: { text: string; sel: number | null; onPick: (id: number) => void }) {
  // Citations come as [12] or grouped as [12, 40]; each id gets its own chip.
  const parts = text.split(/(\[\d+(?:\s*,\s*\d+)*\])/g);
  return (
    <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--ink)", margin: 0 }}>
      {parts.map((p, i) => {
        const m = p.match(/^\[([\d,\s]+)\]$/);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        return m[1].split(",").map((x) => +x.trim()).map((id) => (
          <button key={`${i}-${id}`} type="button" className="tl-chip" aria-pressed={sel === id} onClick={() => onPick(id)} aria-label={`Show record ${id}`}>{id}</button>
        ));
      })}
    </p>
  );
}

function Record({ id, onPick }: { id: number; onPick: (id: number) => void }) {
  const f = factById.get(id);
  const r = A.records[id];
  if (!f) {
    return (
      <div>
        <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "0 0 4px" }}>Record {id} · measured off this match, no dates</p>
        <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink)", margin: 0 }}>{r?.text}</p>
      </div>
    );
  }
  const link = (to: number | null, label: string) =>
    to ? <button type="button" className="tl-chip" onClick={() => onPick(to)} style={{ marginLeft: 6 }}>{label} {to}</button> : null;
  return (
    <div>
      <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "0 0 4px" }}>
        Fact {id} · {f.kind === "era" ? "era" : f.kind === "norm" ? "norm" : "tournament"} · true from {day(f.valid_from)} to {day(f.valid_to)}
      </p>
      <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink)", margin: 0 }}>{f.text}</p>
      <p style={{ fontSize: 12, color: "var(--ink-mute)", margin: "8px 0 0" }}>
        Evidence: {f.evidence.length} match{f.evidence.length > 1 ? "es" : ""}
        {link(f.supersedes, "replaced")}
        {link(f.superseded_by, "replaced by")}
      </p>
    </div>
  );
}

export function AskDemo() {
  const [qi, setQi] = useState(0);
  const [memory, setMemory] = useState<"on" | "off">("on");
  const [sel, setSel] = useState<number | null>(null);
  const q = A.questions[qi];
  const mode = q[memory];
  return (
    <Demo>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }} role="group" aria-label="Choose a question">
        {A.questions.map((x, i) => (
          <button key={x.id} type="button" className="tl-q" aria-pressed={i === qi} onClick={() => { setQi(i); setSel(null); }}>{x.question}</button>
        ))}
      </div>
      <div className="tl-grid">
        <div className="tl-col">
          <Panel
            title="Answer"
            note={<Seg label="Memory" value={memory} onChange={(v) => { setMemory(v); setSel(null); }} options={[{ key: "on", label: "Memory on" }, { key: "off", label: "Memory off" }]} />}
          >
            <Answer text={mode.answer} sel={sel} onPick={setSel} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
              {Object.entries(mode.checks).map(([k, v]) => (
                <span key={k} className={`tl-badge ${v ? "ok" : "no"}`}>{CHECK_LABEL[k]}</span>
              ))}
            </div>
          </Panel>
        </div>
        <div className="tl-col">
          <Panel title="What reached the model" note={`asked ${day(S.session_date)}`}>
            <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--ink-soft)", margin: 0 }}>
              <span style={{ fontFamily: mono, color: "var(--ink)" }}>{mode.retrieved.length}</span> records, <span style={{ fontFamily: mono, color: "var(--ink)" }}>{mode.dated}</span> of them dated.
              {memory === "off" ? " With memory off, only the quarter-final's own figures are collected, so there's nothing to compare them with." : " Facts dated before kick-off, plus the figures from the match itself."}
            </p>
          </Panel>
          <Panel title={sel ? "Record" : "Tap a citation"}>
            {sel ? <Record id={sel} onPick={setSel} /> : (
              <p style={{ fontSize: 13, color: "var(--ink-mute)", margin: 0 }}>Each number in the answer carries the id of the record it came from. Tap one to see the record, the dates it was true and what it replaced.</p>
            )}
          </Panel>
        </div>
      </div>
    </Demo>
  );
}

export const evals = A.evals;
export const answerModel = A.model;
