// Pass completion: how likely is a ball from here to there to arrive, given
// where the opponents are standing? A logistic regression over geometry only,
// so the same model can score the pass that was played and every pass that
// could have been. Nothing about the passer or the ball's height goes in,
// because neither is known for a pass nobody tried.
import { dist, toSegment } from "./pitch.mjs";

export const FEATURES = [
  "length",
  "length squared",
  "forward progress",
  "opponents in the lane",
  "nearest opponent to target",
  "opponents near target",
  "target depth",
  "target near touchline",
];

/** opponents: [[x, y], ...] from the freeze frame. */
export function features(from, to, opponents) {
  const len = dist(from, to);
  let lane = 0;
  let near = 0;
  let nearest = 15;
  for (const o of opponents) {
    const { d, t } = toSegment(o, from, to);
    if (d < 2.5 && t > 0.05 && t < 0.95) lane++;
    const dt = dist(o, to);
    if (dt < 5) near++;
    if (dt < nearest) nearest = dt;
  }
  return [
    len / 30,
    (len / 30) ** 2,
    (to[0] - from[0]) / 30,
    lane,
    nearest / 15,
    near,
    to[0] / 120,
    Math.min(to[1], 80 - to[1]) < 6 ? 1 : 0,
  ];
}

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

export function predict(model, x) {
  let z = model.bias;
  for (let j = 0; j < x.length; j++) z += model.weights[j] * ((x[j] - model.mean[j]) / model.std[j]);
  return sigmoid(z);
}

/** Batch gradient descent with Adam and a little L2. X: number[][], y: 0/1[]. */
export function train(X, y, { epochs = 400, lr = 0.05, l2 = 1e-4 } = {}) {
  const n = X.length;
  const k = X[0].length;
  const mean = new Array(k).fill(0);
  const std = new Array(k).fill(0);
  for (const x of X) for (let j = 0; j < k; j++) mean[j] += x[j] / n;
  for (const x of X) for (let j = 0; j < k; j++) std[j] += (x[j] - mean[j]) ** 2 / n;
  for (let j = 0; j < k; j++) std[j] = Math.sqrt(std[j]) || 1;
  const Z = X.map((x) => x.map((v, j) => (v - mean[j]) / std[j]));

  const w = new Array(k).fill(0);
  let b = 0;
  const m = new Array(k + 1).fill(0);
  const v = new Array(k + 1).fill(0);
  for (let epoch = 1; epoch <= epochs; epoch++) {
    const g = new Array(k + 1).fill(0);
    for (let i = 0; i < n; i++) {
      let z = b;
      for (let j = 0; j < k; j++) z += w[j] * Z[i][j];
      const err = sigmoid(z) - y[i];
      for (let j = 0; j < k; j++) g[j] += (err * Z[i][j]) / n;
      g[k] += err / n;
    }
    for (let j = 0; j < k; j++) g[j] += l2 * w[j];
    for (let j = 0; j <= k; j++) {
      m[j] = 0.9 * m[j] + 0.1 * g[j];
      v[j] = 0.999 * v[j] + 0.001 * g[j] ** 2;
      const step = (lr * (m[j] / (1 - 0.9 ** epoch))) / (Math.sqrt(v[j] / (1 - 0.999 ** epoch)) + 1e-8);
      if (j < k) w[j] -= step;
      else b -= step;
    }
  }
  return { weights: w, bias: b, mean, std };
}

export function evaluate(model, X, y) {
  const p = X.map((x) => predict(model, x));
  let logloss = 0;
  let brier = 0;
  for (let i = 0; i < p.length; i++) {
    const q = Math.min(1 - 1e-9, Math.max(1e-9, p[i]));
    logloss -= y[i] * Math.log(q) + (1 - y[i]) * Math.log(1 - q);
    brier += (p[i] - y[i]) ** 2;
  }
  // AUC by ranking.
  const order = p.map((v, i) => [v, y[i]]).sort((a, b) => a[0] - b[0]);
  let pos = 0, neg = 0, rankSum = 0;
  order.forEach(([, label], i) => {
    if (label) { pos++; rankSum += i + 1; } else neg++;
  });
  const auc = (rankSum - (pos * (pos + 1)) / 2) / (pos * neg);
  const base = y.reduce((a, c) => a + c, 0) / y.length;
  return { n: y.length, auc, logloss: logloss / p.length, brier: brier / p.length, base_rate: base };
}
