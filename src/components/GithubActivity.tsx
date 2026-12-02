import FrameLines, { FrameRule } from "@/components/FrameLines";
import Arrow from "@/components/Arrow";
import { getContributions, GITHUB_USER, type Contributions, type Day } from "@/lib/github";

// Homepage section: this calendar year's GitHub contributions, January to December, with the total
// underneath. The data is GitHub's public contributions calendar, fetched at build time and refreshed
// daily (lib/github.ts). If GitHub can't be reached, the section is left out rather than shown empty.

const MOBILE_WEEKS = 22; // phones show the weeks up to and including this one
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LEVEL_PCT = [0, 30, 50, 75, 100]; // accent strength per GitHub level (0 = empty)
const DAY_MS = 86_400_000;

const cellBg = (level: number) =>
  level ? `color-mix(in srgb, var(--accent) ${LEVEL_PCT[level]}%, var(--paper))` : "var(--line)";

type Cell = (Day & { future: boolean }) | null;

/** The year as week columns (Sun..Sat), from the week of 1 January to the week of 31 December. */
function yearGrid(data: Contributions) {
  const days = data.weeks.flat().filter((d): d is Day => !!d);
  const today = days.reduce((max, d) => (d.date > max ? d.date : max), "");
  const year = Number(today.slice(0, 4));
  const byDate = new Map(days.map((d) => [d.date, d]));

  const jan1 = Date.UTC(year, 0, 1);
  const dec31 = Date.UTC(year, 11, 31);
  const weeks: Cell[][] = [];
  let current = 0; // index of the week holding today
  for (let t = jan1 - new Date(jan1).getUTCDay() * DAY_MS; t <= dec31; ) {
    const col: Cell[] = [];
    for (let k = 0; k < 7; k++, t += DAY_MS) {
      const date = new Date(t).toISOString().slice(0, 10);
      if (t < jan1 || t > dec31) col.push(null);
      else col.push({ ...(byDate.get(date) ?? { date, level: 0, count: 0 }), future: date > today });
      if (date === today) current = weeks.length;
    }
    weeks.push(col);
  }
  const total = days.filter((d) => d.date.startsWith(`${year}-`)).reduce((n, d) => n + d.count, 0);
  return { year, weeks, current, total };
}

function Graph({ weeks, current }: { weeks: Cell[][]; current: number }) {
  const monthOf = (w: Cell[]) => {
    const d = w.find(Boolean);
    return d ? Number(d.date.slice(5, 7)) - 1 : -1;
  };
  // On phones only these columns show
  const from = Math.max(0, current - MOBILE_WEEKS + 1);
  const to = from + MOBILE_WEEKS - 1;

  return (
    <div className="gh-graph" style={{ ["--cols" as string]: weeks.length, ["--mcols" as string]: MOBILE_WEEKS }}>
      {/* Weekday labels, offset by the month row */}
      <div className="gh-days" aria-hidden="true">
        {["", "", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="gh-weeks">
        {weeks.map((w, i) => {
          const m = monthOf(w);
          // Label a column where its month starts; never the last two (no room for the text)
          const label = (i === 0 || m !== monthOf(weeks[i - 1])) && i < weeks.length - 2 ? MONTHS[m] : "";
          return (
            <div key={i} className={"gh-week" + (i < from || i > to ? " gh-off" : "")}>
              <span className="gh-month" aria-hidden="true">{label}</span>
              {w.map((d, j) =>
                !d ? (
                  <span key={j} />
                ) : d.future ? (
                  <span key={j} className="gh-day gh-future" />
                ) : (
                  <span
                    key={j}
                    className="gh-day"
                    title={`${d.count} contribution${d.count === 1 ? "" : "s"} on ${d.date}`}
                    style={{ background: cellBg(d.level) }}
                  />
                ),
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default async function GithubActivity() {
  const data = await getContributions();
  if (!data) return null;
  const { year, weeks, current, total } = yearGrid(data);

  return (
    <section style={{ padding: "1.25rem 0 16px", position: "relative" }}>
      <FrameLines />
      <style>{CSS}</style>
      <div style={{ maxWidth: 864, margin: "0 auto", padding: "0 1.5rem" }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="gp-h2">GitHub activity</h2>
          <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noopener noreferrer" className="gp-all">
            @{GITHUB_USER} <Arrow dir="up-right" />
          </a>
        </div>
        <FrameRule tight />

        <Graph weeks={weeks} current={current} />

        <div className="gh-foot">
          <p className="gh-total">
            {total.toLocaleString("en-GB")} contribution{total === 1 ? "" : "s"} in {year}
          </p>
          <div className="gh-legend" aria-hidden="true">
            Less
            {LEVEL_PCT.map((_, l) => <i key={l} style={{ background: cellBg(l) }} />)}
            More
          </div>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.gh-graph { display: flex; gap: 8px; --gap: 3px; }
.gh-days { display: grid; grid-template-rows: 14px repeat(7, 1fr); row-gap: var(--gap); font-size: 10.5px; color: var(--ink-mute); flex-shrink: 0; }
.gh-days span { display: flex; align-items: center; }
.gh-weeks { flex: 1; min-width: 0; display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); column-gap: var(--gap); }
/* minmax(0, 1fr): the month label overhangs its column instead of widening it */
.gh-week { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: 14px repeat(7, auto); row-gap: var(--gap); min-width: 0; }
.gh-week > span:not(.gh-month) { aspect-ratio: 1; border-radius: 3px; }
.gh-month { font-size: 10.5px; line-height: 12px; color: var(--ink-mute); white-space: nowrap; overflow: visible; }

/* Phones: only the most recent weeks, so the squares stay big enough to read */
@media (max-width: 639px) {
  .gh-weeks { grid-template-columns: repeat(var(--mcols), minmax(0, 1fr)); }
  .gh-week.gh-off { display: none; }
  .gh-graph { --gap: 2px; }
  .gh-day { border-radius: 2px !important; }
}

/* days still to come this year: the empty square, fainter */
.gh-future { background: var(--line); opacity: .4; }
.gh-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 14px; }
.gh-total { margin: 0; font-size: 14px; color: var(--ink-soft); font-variant-numeric: tabular-nums; }
.gh-legend { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--ink-mute); }
.gh-legend i { width: 10px; height: 10px; border-radius: 2px; }
.gh-legend i:first-of-type { margin-left: 4px; }
.gh-legend i:last-of-type { margin-right: 4px; }
`;
