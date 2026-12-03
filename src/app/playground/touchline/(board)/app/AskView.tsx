"use client";

import { Fragment, useState } from "react";
import { day } from "../../shared";
import { splitCitations } from "../kit";
import { A, factById, momentForRecord } from "./data";

const CHECKS: Record<string, { label: string; text: string }> = {
  sourced: { label: "Sourced", text: "Each figure in the answer is in a record it was given, as written." },
  labelled: { label: "Labelled", text: "Each sentence with a figure carries a record id." },
  real_ids: { label: "Real ids", text: "Each id it cites is one it was actually given." },
  no_history: { label: "No invented past", text: "With memory off, it doesn't refer to earlier tournaments or norms." },
};
const KIND: Record<string, string> = { era: "Era", tournament: "Tournament figure", norm: "Norm before this match" };

const firstCitation = (text: string) => {
  for (const p of splitCitations(text)) if (Array.isArray(p)) return p[0];
  return null;
};

function Answer({ text, sel, onPick }: { text: string; sel: number | null; onPick: (id: number) => void }) {
  return (
    <div className="tba-text">
      {text.split(/\n\s*\n/).map((para, pi) => (
        <p key={pi}>
          {splitCitations(para).map((part, i) =>
            typeof part === "string" ? <Fragment key={i}>{part}</Fragment> : part.map((id) => (
              <button key={`${i}-${id}`} type="button" className="tba-cite" aria-pressed={sel === id}
                aria-label={`Show record ${id}`} onClick={() => onPick(id)}>{id}</button>
            )),
          )}
        </p>
      ))}
    </div>
  );
}

function Record({ id, onPick, onOpenMoment }: { id: number; onPick: (id: number) => void; onOpenMoment: (id: number) => void }) {
  const f = factById.get(id);
  if (f) {
    return (
      <>
        <h2 className="tba-d">Fact {id}</h2>
        <p className="tba-quiet">{KIND[f.kind] ?? "Fact"}, true from {day(f.valid_from)} to {day(f.valid_to)}</p>
        <p style={{ fontSize: 17, lineHeight: 1.5 }}>{f.text}</p>
        <p className="tba-quiet">From {f.evidence.length} {f.evidence.length === 1 ? "match" : "matches"}.</p>
        {(f.supersedes || f.superseded_by) && (
          <div style={{ display: "grid", gap: 6, paddingTop: 12, borderTop: "2px solid var(--tb-frame)" }}>
            {f.supersedes && (
              <p style={{ fontSize: 15 }}>This replaced <button type="button" className="tba-link" onClick={() => onPick(f.supersedes!)}>fact {f.supersedes}</button>.</p>
            )}
            {f.superseded_by && (
              <p style={{ fontSize: 15 }}>Replaced by <button type="button" className="tba-link" onClick={() => onPick(f.superseded_by!)}>fact {f.superseded_by}</button>.</p>
            )}
          </div>
        )}
      </>
    );
  }
  const r = A.records[id];
  const mo = momentForRecord(id);
  return (
    <>
      <h2 className="tba-d">Record {id}</h2>
      <p className="tba-quiet">{mo ? "A moment from this match" : "Measured in this match"}, with no dates</p>
      <p style={{ fontSize: 17, lineHeight: 1.5 }}>{r ? r.text : "This record isn't in the frozen set."}</p>
      {mo && (
        <p><button type="button" className="tba-btn" onClick={() => onOpenMoment(mo.id)}>Open the {mo.clock} moment in Tape</button></p>
      )}
    </>
  );
}

export default function AskView({ onOpenMoment }: { onOpenMoment: (id: number) => void }) {
  const [qi, setQi] = useState(0);
  const [memory, setMemory] = useState<"on" | "off">("on");
  const [picked, setPicked] = useState<number | null>(null);
  const q = A.questions[qi];
  const mode = q[memory];
  const sel = picked ?? firstCitation(mode.answer);

  return (
    <div className="tba-ask">
      <section className="tba-qs" aria-label="Questions">
        <div className="tba-list-head">
          <h2 className="tba-d" style={{ fontSize: 27 }}>Questions</h2>
        </div>
        <div className="tba-qs-list" role="group" aria-label="Choose a question">
          {A.questions.map((x, i) => (
            <button key={x.id} type="button" className="tba-q" aria-pressed={i === qi} onClick={() => { setQi(i); setPicked(null); }}>{x.question}</button>
          ))}
        </div>
      </section>

      <section className="tba-answer" aria-label="Answer">
        <h1 className="tba-d">{q.question}</h1>
        <div className="tba-controls">
          <div className="tba-seg" role="group" aria-label="Memory">
            <button type="button" aria-pressed={memory === "on"} onClick={() => { setMemory("on"); setPicked(null); }}>Memory on</button>
            <button type="button" aria-pressed={memory === "off"} onClick={() => { setMemory("off"); setPicked(null); }}>Memory off</button>
          </div>
          <p className="tba-quiet" aria-live="polite">
            {mode.retrieved.length} records reached the model, {mode.dated} of them dated.
          </p>
        </div>
        <div key={`${q.id}-${memory}`} className="tba-fade">
          <Answer text={mode.answer} sel={sel} onPick={setPicked} />
        </div>
        <div className="tba-checks">
          <h2 className="tba-d" style={{ fontSize: 21, marginBottom: 4 }}>Checks on this answer</h2>
          {Object.entries(mode.checks).map(([k, ok]) => (
            <p key={k} className="tba-check">
              <span className={ok ? undefined : "miss"}>{ok ? "Passed" : "Missed"}</span>
              <span><b>{CHECKS[k]?.label ?? k}.</b> {CHECKS[k]?.text}</span>
            </p>
          ))}
          <p className="tba-quiet" style={{ marginTop: 6 }}>Written by {A.model} ahead of time from exactly these records, and frozen.</p>
        </div>
      </section>

      <aside className="tba-record" aria-label="Cited record" aria-live="polite">
        {sel !== null ? <Record id={sel} onPick={setPicked} onOpenMoment={onOpenMoment} /> : (
          <p className="tba-quiet">This answer cites no records.</p>
        )}
      </aside>
    </div>
  );
}
