# Bet recommender pipeline

Offline pipeline behind `/playground/bet-recommender`. It writes `src/data/bet-recs/metrics.json` and `demo.json`; the site itself needs no Python.

```sh
uv venv --python 3.12 .venv
uv pip install --python .venv/Scripts/python.exe -r requirements.txt
.venv/Scripts/python.exe run.py            # simulate (cached in data/), train, evaluate, export
.venv/Scripts/python.exe run.py --fresh    # re-simulate from scratch
.venv/Scripts/python.exe run.py --export   # re-export the demo from the saved ranker
```

- `betrecs/catalogue.py`: teams, fixtures, markets, prices and results (prices are plumbing; football markets share one scoreline grid).
- `betrecs/sim.py`: 3,000 players with hidden tastes, and 90 days of bets drawn from them.
- `betrecs/engine.py`: what a sportsbook could see at time t: preference scores, SVD "players like you", popularity, features, candidate generation.
- `betrecs/evaluate.py`: snapshot datasets, LightGBM LambdaRank training, metrics (hit rate, NDCG@10, recall, candidate recall).
- `betrecs/export.py`: slip assembly (singles, accas, bet builders, favourites) for the demo players.

Splits: ranker trained on snapshots from days 14–58, validated on 60–75, tested on 77–89. The oracle row ranks by the simulator's true choice probabilities and is the ceiling.

## Simulated live period (`run_loop.py`)

There's no live data, so `betrecs/loop.py` simulates one. This is the standard research setup for recommender feedback loops (RecSim; Jiang et al. 2019; Mansoury et al. 2020).

```sh
.venv/Scripts/python.exe run_loop.py            # boosts 1.0 and 2.0 -> src/data/bet-recs/loop.json
.venv/Scripts/python.exe run_loop.py --quick    # 10 days -> data/loop_quick.json
```

How it works:
- **Launch on day 42.** Every active player sees a top-10 list each morning.
- **Players react to what they're shown.** A shown selection gets a utility boost of `beta / log2(position + 1)`, and the rest of its event gets half that. **This boost is an assumption**, so the run sweeps `beta`.
- **Players are randomised into arms:**
  - holdout (10%): popular picks only.
  - frozen (22.5%): the launch ranker, never retrained.
  - retrain (22.5%): weekly, on a 28-day window of its own logs. The challenger gate scores both models on the arm's own last 2 days.
  - fair (22.5%): as retrain, but the gate scores both models on the holdout arm's last 7 days, which no ranker influenced.
  - explore (22.5%): as fair, plus 2 random candidate slots and the shown position as a training feature (set to "not shown" at serving).
- **Same starting point:** all ranker arms share one launch model, trained on an arm-sized random sample of pre-launch history. Later, each arm retrains only on its own players.
- **Two hit rates per player per day:**
  - *Observed*: what a sportsbook sees.
  - *Organic*: the same random draws replayed without the boost, so it counts only bets the player would have made anyway.
- **Coverage** is the share of available events shown to anyone in the arm.

`metrics.json`, `demo.json` and the shipped ranker are untouched.

## Follow-up experiments (`run_experiments.py`, `run_retrieval.py`)

Each one asks a single question of the simulated live period and writes `data/exp_*.json`. None of them changes `loop.json`, `metrics.json`, `demo.json` or the shipped ranker. Everything below is a simulator result, and the harm and session set-ups are assumptions.

```sh
.venv/Scripts/python.exe run_experiments.py ips                # ~8 min
.venv/Scripts/python.exe run_experiments.py harm               # ~10 min; --gamma 0.5 for the volume variant
.venv/Scripts/python.exe run_experiments.py session            # ~25 min; --mood uniform draws the mood evenly
.venv/Scripts/python.exe run_retrieval.py                      # two-tower vs rule-based candidates
```

### IPS: scoring a model without deploying it (`ips`)

Arms: holdout 10%, random 10% (uniform random top-10 from the candidates), frozen 40%, fair 40%. Each policy's top-10 is scored three ways: the truth (bets the player would have made with no list), inverse-propensity weighting on the random group, and naive replay on the frozen group's logs. Hit rate in % (95% range):

| Policy  | Truth            | IPS, organic bets | IPS, observed bets | Naive replay     |
|---------|------------------|-------------------|--------------------|------------------|
| popular | 6.9 (6.3–7.4)    | 7.1 (6.2–7.9)     | 7.9 (7.1–8.8)      | 7.6 (7.3–7.9)    |
| rules   | 9.2 (8.5–9.8)    | 9.3 (8.4–10.3)    | 10.6 (9.7–11.6)    | 10.2 (9.8–10.5)  |
| frozen  | 12.0 (11.2–12.7) | 12.0 (11.0–13.1)  | 14.0 (12.8–15.2)   | 13.5 (13.1–13.9) |
| fair    | 11.9 (11.1–12.7) | 11.9 (11.0–13.0)  | 13.8 (12.7–15.1)   | 13.3 (12.9–13.7) |

IPS on organic bets recovers the truth, but organic bets only exist in a simulation. On the bets a sportsbook actually sees, IPS is still about 2 points high, because random lists nudge players too. Naive replay is biased the same way, with tighter (overconfident) ranges. Every estimator ranks the policies in the same order.

### Harm guardrail (`harm`)

A hidden 10% of players develop a problem 10–35 days after launch, ramping over 21 days: more active days, up to 2.5× the slips, 3× the stakes and later nights. Another 10% are lookalikes who look risky but stay stable (high rollers, night owls, weekend spikers). Arms: holdout 10%, fair 45%, guard 45%. The detector reads only the betting log: over the last 10 days it looks for at least twice the slip rate of the player's first week after launch, together with 1.8× the median stake or a 30-point jump in late-night share. The guard group shows flagged players nothing. `--gamma` adds extra slips for at-risk players who are shown a personalised list.

|                                      | gamma 0                    | gamma 0.5                     |
|--------------------------------------|----------------------------|-------------------------------|
| Flagged / truly at risk              | 56 / 38 (precision 68%)    | 72 / 46 (64%)                 |
| Share of at-risk players caught      | 28%                        | 34%                           |
| Median days from onset to flag       | 16                         | 13                            |
| False flags that were lookalikes     | 1 of 18                    | 2 of 26                       |
| At-risk slips/day, guard − fair      | −0.10 (−0.34 to +0.13)     | −0.37 (−0.71 to −0.03)        |
| Organic hit rate, other players      | 12.4% vs 12.4%             | 12.5% vs 12.1%                |

When recommendations don't change how much people bet (gamma 0), blocking them changes nothing measurable. When they do (gamma 0.5), blocking cuts at-risk players' slips by about 16% at no cost to everyone else. The detector misses two-thirds of at-risk players and is slow, and its false flags are mostly ordinary players with a busy fortnight, not the lookalikes.

### Session context (`session`)

Each day an active player is in the mood for one sport, drawn from their own sport mix (+1.0 utility on it), and opens the app on that sport 70% of the time. The session arm's ranker adds `session_sport` (1 if the selection's sport is the one opened) from its first retrain. Result: no measurable difference. The organic hit-rate change against fair is +0.03 points (−0.70 to +0.83), and both arms are at 12.5%. 72% of moods are the player's top sport, so I re-ran it with the mood drawn uniformly over the five sports (`--mood uniform`). That was null too: +0.29 points (−0.38 to +1.03), with the fair arm at 12.2% and the session arm at 12.0%. In both runs `session_sport` takes under 2.2% of the ranker's gain at every retrain (0.3–2.2% default, 0.2–0.9% uniform), so the ranker barely uses it. So overlap with players' tastes isn't the cause. The most likely one, not yet tested, is that a +1.0 mood bonus on a whole sport is too weak a signal to register. Left as a future direction, with a stronger or more specific session signal (the event or market opened, not just the sport). It is in the page's Verdict as a next step, not as a result.

### Learned retrieval (`run_retrieval.py`, static history, same splits as `run.py`)

| Candidates        | Event recall | Shortlist | Hit rate | NDCG@10 |
|-------------------|--------------|-----------|----------|---------|
| Four rules        | 67.9%        | 195       | 12.8%    | 0.204   |
| Two-tower         | 85.4%        | 195       | 13.1%    | 0.207   |
| Rules + two-tower top 100 | 79.7%        | 226       | 13.0%    | 0.207   |
| Oracle (ceiling)  | 91.3%        | 195       | –        | –       |

The two-tower shortlist covers far more of what players go on to bet on, but the final top-10 barely improves, because the ranker already finds the best picks among the rules' candidates. The union is the rules plus the two-tower's top 100, not its full 195, which is why it trails two-tower alone.
