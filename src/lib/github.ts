export const GITHUB_USER = "wpb-yama";

export type Day = { date: string; level: number; count: number };
export type Contributions = {
  weeks: (Day | null)[][]; // columns of 7 (Sun..Sat), oldest first
  total: number;
  activeDays: number;
  longestStreak: number;
};

// Parses GitHub's public contributions calendar (no token needed). Refreshed once a day.
export async function getContributions(user = GITHUB_USER): Promise<Contributions | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    const html = await res.text();

    const counts = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]*)</g)) {
      const n = /^(\d+) contribution/.exec(m[2].trim());
      counts.set(m[1], n ? Number(n[1]) : 0);
    }

    const weeks: (Day | null)[][] = [];
    for (const m of html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*id="(contribution-day-component-(\d+)-(\d+))"[^>]*data-level="(\d)"/g)) {
      const row = Number(m[3]);
      const col = Number(m[4]);
      weeks[col] ??= Array(7).fill(null);
      weeks[col][row] = { date: m[1], level: Number(m[5]), count: counts.get(m[2]) ?? 0 };
    }
    if (!weeks.length) return null;

    const days = weeks.flat().filter((d): d is Day => !!d).sort((a, b) => a.date.localeCompare(b.date));
    let longestStreak = 0;
    let run = 0;
    for (const d of days) {
      run = d.count > 0 ? run + 1 : 0;
      longestStreak = Math.max(longestStreak, run);
    }
    return {
      weeks: Array.from(weeks, (w) => w ?? Array(7).fill(null)),
      total: days.reduce((s, d) => s + d.count, 0),
      activeDays: days.filter((d) => d.count > 0).length,
      longestStreak,
    };
  } catch {
    return null;
  }
}
