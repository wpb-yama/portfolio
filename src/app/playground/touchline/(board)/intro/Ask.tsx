"use client";

// Questions with checkable figures: pick a question, turn memory on or off,
// and open the record behind any number in the answer.
import { useState } from "react";
import answersJson from "@/data/touchline/answers.json";
import { splitCitations } from "../kit";

type Side = { answer: string; retrieved: number[]; dated: number };
type Question = { id: string; question: string; on: Side; off: Side };
const A = answersJson as unknown as { questions: Question[]; records: Record<string, { text: string; kind: string } | undefined> };

export default function AskSection() {
  const [qid, setQid] = useState(A.questions.find((q) => q.id === "possession")?.id ?? A.questions[0].id);
  const [memory, setMemory] = useState(true);
  const [open, setOpen] = useState<number | null>(null);
  const q = A.questions.find((x) => x.id === qid) ?? A.questions[0];
  const side = memory ? q.on : q.off;
  const record = open !== null ? A.records[String(open)] : undefined;

  return (
    <section id="ask" className="tbi-sec" aria-labelledby="tbi-ask-h">
      <h2 id="tbi-ask-h" className="tbi-h2">Ask it anything. Check every figure.</h2>
      <p className="tbi-ask-sub">
        Every figure in an answer carries the record it came from. Turn memory off to see what it can say from last night alone.
      </p>
      <div className="tbi-ask">
        <div className="tbi-qs" role="group" aria-label="Questions">
          {A.questions.map((x) => (
            <button key={x.id} type="button" className="tbi-qpill" aria-pressed={x.id === q.id}
              onClick={() => { setQid(x.id); setOpen(null); }}>{x.question}</button>
          ))}
        </div>
        <div className="tbi-memory">
          <button type="button" className="tbi-switch" data-on={memory} onClick={() => { setMemory((v) => !v); setOpen(null); }}>
            <span className="tbi-knob" aria-hidden="true" />
            {memory ? "Turn memory off" : "Turn memory on"}
          </button>
          <span aria-live="polite">
            {memory
              ? `Memory on: ${side.retrieved.length} records reached the model, ${side.dated} of them dated.`
              : `Memory off: ${side.retrieved.length} records reached the model, all from last night.`}
          </span>
        </div>
        <p className="tbi-asked">{q.question}</p>
        <div className="tbi-answer" key={`${q.id}-${memory}`}>
          {side.answer.split(/\n\n+/).map((para, i) => (
            <p key={i}>
              {splitCitations(para).map((part, k) => typeof part === "string" ? part : (
                <span key={k}>
                  {part.map((id) => (
                    <button key={id} type="button" className="tbi-chip" aria-pressed={open === id}
                      aria-label={`Record ${id}`} onClick={() => setOpen(open === id ? null : id)}>{id}</button>
                  ))}
                </span>
              ))}
            </p>
          ))}
        </div>
        <div className="tbi-record" aria-live="polite">
          {open === null
            ? "Tap a number in the answer to see the record behind it."
            : <><b>Record {open}.</b> {record?.text ?? "This record isn't in the sample shown here."}</>}
        </div>
      </div>
    </section>
  );
}

export const ASK_CSS = `
  .tbi-ask-sub { max-width: 60ch; margin-top: 16px; }
  .tbi-ask { margin-top: 28px; background: var(--card); border-radius: 24px; padding: 24px clamp(16px, 3vw, 40px) 28px; }
  .tbi-qs { display: flex; flex-wrap: wrap; gap: 8px; }
  .tbi-qpill { min-height: 36px; padding: 8px 14px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--ink);
    font: 400 14px/1.25 var(--tbi-font), system-ui, sans-serif; text-align: left; cursor: pointer; }
  .tbi-qpill:hover { border-color: var(--ink); }
  .tbi-qpill[aria-pressed="true"] { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .tbi-memory { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin: 24px 0 0; padding-top: 20px; border-top: 1px solid var(--line); }
  .tbi-memory span { font-size: 14px; color: var(--soft); }
  .tbi-switch { display: inline-flex; align-items: center; gap: 10px; height: 40px; padding: 0 16px 0 5px; border-radius: 999px;
    border: 1px solid var(--ink); background: transparent; color: var(--ink); font: 500 14px/1 var(--tbi-font), system-ui, sans-serif; cursor: pointer; }
  .tbi-knob { width: 44px; height: 30px; border-radius: 999px; background: var(--line); position: relative; transition: background .2s; }
  .tbi-knob::after { content: ""; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: var(--card);
    box-shadow: 0 1px 2px rgba(0,0,0,.3); transition: transform .2s; }
  .tbi-switch[data-on="true"] .tbi-knob { background: var(--green); }
  .tbi-switch[data-on="true"] .tbi-knob::after { transform: translateX(14px); background: #fff; }
  .tbi .tbi-asked { margin-top: 24px; font-size: clamp(22px, 2.4vw, 28px); font-weight: 500; letter-spacing: -0.02em; line-height: 1.15; color: var(--ink); }
  .tbi-answer { margin-top: 14px; max-width: 70ch; animation: tbi-swap 220ms ease-out; }
  .tbi .tbi-answer p { color: var(--ink); font-size: 16px; }
  .tbi .tbi-answer p + p { margin-top: 12px; }
  @keyframes tbi-swap { from { opacity: .25; } to { opacity: 1; } }
  .tbi-chip { font: 500 12px/1 var(--tbi-font), system-ui, sans-serif; font-variant-numeric: tabular-nums; padding: 4px 8px; margin: 0 2px;
    border-radius: 999px; border: 1px solid var(--green); background: transparent; color: var(--ink); cursor: pointer; vertical-align: 1px; }
  .tbi-chip:hover { background: var(--panel); }
  .tbi-chip[aria-pressed="true"] { background: var(--green); color: #fff; }
  .tbi-record { margin-top: 20px; padding: 14px 18px; border-radius: 16px; background: var(--panel); font-size: 14px; line-height: 1.5; color: var(--soft); min-height: 50px; }
  .tbi-record b { font-weight: 600; color: var(--ink); }
`;
