"use client";

import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";
import { S } from "../kit";
import { A, stageName } from "./data";
import { APP_CSS } from "./styles";
import TapeView from "./TapeView";
import SquadView from "./SquadView";
import AskView from "./AskView";
import HistoryView from "./HistoryView";

const VIEWS = [
  { key: "tape", label: "Tape" },
  { key: "squad", label: "Squad" },
  { key: "ask", label: "Ask" },
  { key: "history", label: "History" },
] as const;
type View = (typeof VIEWS)[number]["key"];

// The current view lives in the URL hash so each one can be linked to.
const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash;
const serverHash = () => "";

export default function TouchlineApp() {
  const hash = useSyncExternalStore(subscribe, readHash, serverHash);
  const view: View = VIEWS.find((v) => `#${v.key}` === hash)?.key ?? "tape";
  const [momentId, setMomentId] = useState(S.moments[0].id);
  const [redraw, setRedraw] = useState(false);

  const go = useCallback((v: View) => {
    if (window.location.hash !== `#${v}`) window.location.hash = v;
    document.querySelector(".tb")?.scrollTo({ top: 0 });
  }, []);
  const pickMoment = useCallback((id: number) => {
    setMomentId(id);
    setRedraw(true);
  }, []);
  const openMoment = useCallback((id: number) => {
    pickMoment(id);
    go("tape");
  }, [pickMoment, go]);

  return (
    <div className="tba">
      <style>{APP_CSS}</style>
      <header className="tba-top">
        <span className="tba-word">Touchline</span>
        <p className="tba-match">
          <b>{S.match.label}</b>
          <span>{S.match.tournament_name} {stageName}, reviewed {dayLong(S.session_date)}</span>
        </p>
        <nav className="tba-views" aria-label="Views">
          {VIEWS.map((v) => (
            <button key={v.key} type="button" className="tba-view" aria-pressed={view === v.key} onClick={() => go(v.key)}>{v.label}</button>
          ))}
        </nav>
        <Link className="tba-intro" href="/playground/touchline/intro">About Touchline</Link>
      </header>

      <main style={{ minWidth: 0 }}>
        {view === "tape" && <TapeView momentId={momentId} redraw={redraw} onPick={pickMoment} />}
        {view === "squad" && <SquadView onOpenMoment={openMoment} />}
        {view === "ask" && <AskView onOpenMoment={openMoment} />}
        {view === "history" && <HistoryView />}
      </main>

      <footer className="tba-foot">
        <p className="tba-quiet">
          Data: StatsBomb open data. The answers in Ask were written by {A.model} ahead of time and frozen, so nothing here calls a model.
        </p>
      </footer>
    </div>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function dayLong(d: string) {
  return `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
}
