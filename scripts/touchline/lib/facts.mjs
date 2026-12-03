// Facts with validity windows. Each one has valid_from and valid_to dates and
// links to its predecessor and successor in the same series. A lookup by date
// returns the single fact covering that day, and walking the links gives the
// history of changes.

export const OPEN = "9999-12-31";

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function quantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (pos - lo);
}

/** Share of values strictly below v, as a 0..100 percentile. */
export const percentile = (xs, v) => Math.round((100 * xs.filter((x) => x < v).length) / xs.length);

/**
 * Three bands: bottom quarter, middle half, top quarter, measured across all
 * sides in the data. A wide middle band means a team needs a real shift, not a
 * slightly better afternoon, to be called "high".
 */
export function bander(allValues, labels = ["low", "typical", "high"]) {
  const lo = quantile(allValues, 0.25);
  const hi = quantile(allValues, 0.75);
  return { lo, hi, band: (v) => (v < lo ? labels[0] : v > hi ? labels[2] : labels[1]) };
}

/**
 * Split a dated series into eras.
 *
 * Each value is first replaced by the median of the last `window` matches.
 * A change of band only counts once it lasts `minRun` matches; anything
 * shorter is treated as a blip and absorbed into the current era. If no
 * change ever lasts that long, the whole series is a single era.
 */
export function segment(series, band, { window = 3, minRun = 3 } = {}) {
  if (!series.length) return [];
  const smooth = series.map((_, i) => median(series.slice(Math.max(0, i - window + 1), i + 1).map((s) => s.value)));
  const bands = smooth.map(band);
  const eras = [];
  let start = 0;
  let current = bands[0];
  let i = 1;
  while (i < series.length) {
    if (bands[i] !== current) {
      let run = 1;
      while (i + run < series.length && bands[i + run] === bands[i]) run++;
      if (run >= minRun) {
        eras.push({ band: current, from: start, to: i });
        start = i;
        current = bands[i];
      }
      i += run;
    } else i++;
  }
  eras.push({ band: current, from: start, to: series.length });
  // The first few smoothed values rest on one or two matches, so a short
  // opening era is mostly noise. Merge it into the era that follows.
  while (eras.length > 1 && eras[0].to - eras[0].from < minRun) {
    eras[1].from = eras[0].from;
    eras.shift();
  }
  return eras.map((e) => {
    const slice = series.slice(e.from, e.to);
    return { band: e.band, matches: slice, median: median(slice.map((s) => s.value)) };
  });
}

/** Link a chain of facts in date order: each one ends where the next begins. */
export function chain(facts, endOfLast = OPEN) {
  facts.forEach((f, i) => {
    const next = facts[i + 1];
    f.valid_to = next ? next.valid_from : endOfLast;
    f.supersedes = i > 0 ? facts[i - 1].id : null;
    f.superseded_by = next ? next.id : null;
  });
  return facts;
}

/** What was true of this subject and dimension on a date. */
export const factAt = (facts, date) => facts.find((f) => f.valid_from <= date && date < f.valid_to) ?? null;

/** What a store with no dates would say: the claim with the most evidence behind it, as if it were always true. */
export const flatLookup = (facts) => [...facts].sort((a, b) => b.evidence.length - a.evidence.length)[0] ?? null;
