# NFL pricing pipeline

Offline pipeline for an NFL game-line and player-prop pricing project: an ML model and Claude pricing the same games. Three stages: the **game model** (spread, total, moneyline), the **prop model** (passing, rushing and receiving yards, receptions, anytime TD), and **Claude pricing** of the same 2026 games. Free data only.

```sh
uv venv --python 3.12 .venv
uv pip install --python .venv/Scripts/python.exe -r requirements.txt
.venv/Scripts/python.exe run_game.py             # cached data/ files
.venv/Scripts/python.exe run_game.py --refresh   # re-download schedules + current-season pbp, rebuild ratings
.venv/Scripts/python.exe run_props.py             # prop model (needs run_game.py first)
.venv/Scripts/python.exe claude_pricing.py build  # Claude request files (no API calls)
.venv/Scripts/python.exe claude_pricing.py submit # send as Message Batches (needs `ant auth login` or ANTHROPIC_API_KEY)
.venv/Scripts/python.exe claude_pricing.py collect
.venv/Scripts/python.exe claude_eval.py           # score Claude vs market, ML model and blend
```

## Data (all free)
- **nflverse via `nflreadpy`:** play-by-play 2012–2026 (2012–14 only warm up the ratings), schedules with market lines (`spread_line`, `total_line`, moneylines, spread and total odds), starting QBs, rest days, roof, surface, stadium.
- **Open-Meteo:** kickoff weather per outdoor game (temperature, wind, gusts, precipitation, snow, averaged over kickoff +3h).
  - 2022 on: **Historical Forecast API** (forecasts as issued).
  - 2015–21: **ERA5 reanalysis** (actual weather; that API has no older forecasts). Training partly on actuals and serving on forecasts is a mild skew.
- **Venues** (`nflprice/venues.py`): hand-entered coordinates and time zones keyed on stadium *name*. nflverse's `stadium_id` follows the home team, so London games carry JAX00. Roof labels fixed for MCG, Stade de France and Allianz Arena, which nflverse tags as domes.

## Point-in-time rules
- **Team ratings** are frozen at the end of the previous week: a weighted ridge regression on earlier games only, `stat = mean + off_T + def_O + home`. Stats are points, EPA/play, pass EPA, rush EPA, success rate, plays and pass rate. Age half-life is 240 days and the window is 3 seasons.
- **QB ratings:** EPA per dropback from the QB's earlier games, half-life 365 days, shrunk toward −0.10 with 150 dropbacks of prior. `qb_delta` = starter rating − previous game's starter rating, which is how injuries and benchings reach the model.
- **Mild leak, labelled:** `home_qb_id`/`away_qb_id` are who actually started, not who was announced. The market line knows the starter too, so the comparison is fair, but it is not strictly pre-announcement.
- **Weather and retractable roofs:** forecast data for 2022+, and the roof status as played.

## Splits
Walk-forward by season: each season from 2018 is predicted by a model trained on 2015 to the season before. Score distributions are fitted on the 2018–24 out-of-sample predictions.
- **Validation:** 2025.
- **Test:** 2026 weeks 1–12 (all post-dates Claude's training cutoff, so the same games can score Claude later).

## Model
- **Mean:** ridge regression for margin and total on rating features + QB + rest/travel/time zone + venue/weather.
- **Margin distribution:** a discretised normal × learned weights per |margin| (0–20), so mass sits on 3, 7, 6 and 10.
- **Total distribution:** a discretised normal.
- **Prices:** moneyline, spread cover and over/under probabilities, then fair odds; `fair_odds` takes an overround.

## Evaluation
- **Ladder:** naive (home field + average total) → ratings → +EPA/QB → +rest/travel → +venue/weather → market.
- **Market** = nflverse's line. The dictionary does not say it is the closing line, so it is called the *market line*. Market probabilities are de-vigged proportionally.
- **Metrics:** MAE of margin and total; log loss for win, cover and over at the market line; 95% bootstrap CIs; paired lift of the context features.
- **Encompassing regression** `result ~ market + model`: a model coefficient whose CI excludes 0 means the model adds information the market line lacks.

Outputs go to `data/` (git-ignored): `game_results.json`, `game_preds.parquet`.

## Stage 1 results (run 2026-12-03, 2026 weeks 1–12)
Test set: 179 games. Lower is better. Brackets are 95% bootstrap CIs; see `data/run_game_log.txt` for the full table.
- **Margin MAE:** 9.65 for the full model vs 9.31 for the market. Naive is 10.82.
- **Total MAE:** 10.86 for the model vs 10.46 for the market.
- **Moneyline log loss:** 0.011 worse than the market, CI [−0.017, 0.035], so not significantly worse.
- **Encompassing regression, margin:** the model adds nothing beyond the market line.
- **Totals:**
  - Weather cut total MAE by about 0.2 points in both 2025 and 2026.
  - In 2025 the total model carried information beyond the market (encompassing coefficient 0.79 [0.16, 1.40]). In 2026 it did not reach significance (0.38 [−0.38, 0.93]).
- **Cover and over/under probabilities** at the market line are over-confident on their own. The market-anchored prices below fix this.

- **Market-anchored prices:** a logistic stack of market and model log-odds, fitted on 2018–24. It keeps only the part of the model's disagreement that held up. The model's weight is 0.05 for moneyline, 0.10 for spread and 0.19 for totals. These prices score level with the market in 2025 and 2026 (all differences within ±0.007 log loss, CIs spanning 0).

## Prop model (`nflprice/props.py`, `run_props.py`)
- **Rows:** nflverse weekly player stats, one LightGBM model per market. Walk-forward by season; training from 2015.
- **Features:**
  - the player's exponentially weighted history of earlier games only (half-life 6 games): volume, shares and efficiency;
  - game context: team expected points, plays and pass rate from the ratings, the opponent's pass and rush defence, the starting QB rating;
  - weather.
- **Distributions:**
  - yards: the empirical actual/predicted ratio within 10 bins of the prediction;
  - receptions: negative binomial;
  - anytime TD: Poisson on the TD count.
  All are fitted on 2018–24 out-of-sample predictions.
- **No free prop-line history exists**, so markets are scored against outcomes:
  - MAE of the mean;
  - log loss at a **form line**: the player's recent average rounded to .5, the line a book would hang from form alone;
  - the comparison is the form baseline.
- **Mild leak, labelled:** rows are players who recorded a stat in the game, i.e. who were active, as a book knows at kickoff. Players active but unused are missing.
- **Deviation from the original plan:** players are not allocated from simulated team totals. The team's expected volume enters as features instead. Same-game correlation pricing is still to do.

### Prop results (2026 weeks 1–12)
Paired 95% CIs; negative = model better.

| Market | Rows | MAE: form → model | Log loss: form → model |
|---|---|---|---|
| Passing yards | 346 | 62.6 → 58.2 (−4.3 [−8.1, −0.7]) | 0.666 → 0.649 (−0.017 [−0.047, 0.010]) |
| Rushing yards | 1,234 | 18.9 → 18.4 | 0.646 → 0.635 (−0.011 [−0.026, 0.005]) |
| Receiving yards | 3,584 | 16.4 → 16.2 | 0.644 → 0.635 (−0.010 [−0.017, −0.002]) |
| Receptions | 3,584 | 1.25 → 1.21 | 0.665 → 0.641 (−0.025 [−0.034, −0.015]) |
| Anytime TD | 4,005 | — | 0.438 → 0.415 (−0.023 [−0.029, −0.016]) |

**Weather** improves passing yards: MAE −1.8 [−3.3, −0.3] in 2026 and −0.8 [−2.0, 0.3] in 2025. Wind is a top-5 feature. Weather has no measurable effect on the other markets.

## Claude pricing (`claude_pricing.py`, `claude_eval.py`)
- **Model:** `claude-opus-5-5`, effort `medium`, structured JSON output, no tools. Sent as Message Batches (50% price; batches can't take server-side `fallbacks`, so refusals are recorded instead).
- **Games:** the 179 games of 2026 weeks 1–12, all after the model's June 2026 training cutoff.
- **Packet:**
  - season-to-date results and team stats before kickoff;
  - the week's official injury report (Out, Doubtful, Questionable);
  - starting QBs, venue, roof and surface, rest, travel, time zones, and the weather forecast;
  - for props, 5-game logs for the priced players.
  It holds no market lines.
- **Labelled leak:** the props list only players who were active (they come from rows where a stat was recorded). Claude is told so. Inactives are public about 90 minutes before kickoff, so this is fair against the market.
- **Two modes:** *independent* (packet only) and *adjuster* (packet plus the ML model's prices).
- **Size:** about 0.8M and 0.9M input tokens. Run `smoke` first: it prices one game per mode synchronously and measures real tokens, thinking included, for a cost estimate.
- **Scoring:** against outcomes, the market (game lines), the ML model, and a 50/50 log-odds blend of Claude and the ML model.

### Claude results: Sonnet 5.5, all 179 games of 2026 weeks 1–12
Run through Claude Code headless (`claude_cli.py`) on a subscription, not the paid API. The run hit one 5-hour usage limit and resumed. Every one of the 4,641 props came back.

**Game markets.** Log loss at the market line; the market line is the accuracy yardstick.

| Market | Market line | ML model | Claude independent | Claude adjuster |
|---|---|---|---|---|
| Moneyline | 0.609 | 0.620 | 0.627 | 0.622 |
| Spread | 0.693 | 0.713 | 0.728 | 0.714 |
| Total | 0.694 | 0.712 | 0.730 | 0.714 |

- Claude independent is significantly worse than the market on spread (+0.035 [+0.001, +0.070]) and total (+0.037 [+0.011, +0.063]).
- The adjuster is level with the ML model (all differences under 0.003).
- The market-anchored prices from `run_game.py` remain the most accurate game prices.

**Props.** Log loss at the form line. *Blend* is the 50/50 log-odds average of Claude and the ML model, with paired 95% CIs against the ML model.

| Market | ML model | Claude independent | Blend: independent + ML | Claude adjuster | Blend: adjuster + ML |
|---|---|---|---|---|---|
| Passing yards | 0.649 | 0.666 | 0.648 | 0.643 | 0.643 (−0.005 [−0.016, 0.004]) |
| Rushing yards | 0.651 | 0.638 | **0.635 (−0.016 [−0.026, −0.007])** | 0.646 | 0.647 (−0.004 [−0.007, −0.000]) |
| Receiving yards | 0.664 | 0.674 | 0.662 | 0.660 | 0.661 (−0.003 [−0.006, −0.000]) |
| Receptions | 0.668 | 0.682 | 0.671 | 0.668 | 0.668 |
| Anytime TD | 0.550 | 0.558 | 0.551 | 0.553 | 0.551 |

- On its own, Claude is worse than the ML model on receptions and anytime TD.
- Blending it with the model never hurts. It clearly helps rushing yards and helps receiving yards a little.
- **Caveat:** these source choices are made on the same 2026 games they are scored on. The 50/50 blend rule was fixed in advance, but choosing which blend to use per market is selection on the test set. Confirm on the remaining 2026 weeks before treating it as settled.

## Top-down simulation (`nflprice/sim.py`, `run_sim.py`)
This is how bookmakers broadly structure pricing, with one simulation per game:
1. Spread and total (market or model) → simulated margin and total → team points.
2. Team targets and carries, conditioned on the score (game script), the team's own recent volume, wind and roof. Team yards per target likewise.
3. TD counts drawn from the historical distribution for that many points, split rush/pass, and given to players in proportion to their simulated carries and targets.
4. Player usage from recent shares (multinomial with Dirichlet noise). Receptions ~ Binomial(targets, catch rate). Yards summed from historical per-play yards, scaled to the player.
5. QB passing yards = the team's receiving yards, so all props are mutually consistent and same-game correlations come out of the simulation.

Fitted pieces use seasons before the one being priced. The simulation is 4,000 draws per game. Scored at the same form lines as `run_props.py` (2026 weeks 1–12, CIs against the per-market ML model):

| Market | ML model | Raw sim | Calibrated sim | Calibrated sim + ML blend |
|---|---|---|---|---|
| Passing yards | 0.649 | 0.669 | 0.661 | 0.648 (−0.001 [−0.013, 0.011]) |
| Rushing yards | 0.635 | 0.676 | 0.645 | 0.630 (−0.005 [−0.013, 0.003]) |
| Receiving yards | 0.635 | 0.658 | 0.637 | **0.629 (−0.006 [−0.009, −0.002])** |
| Receptions | 0.641 | 0.676 | 0.654 | 0.639 (−0.002 [−0.006, 0.003]) |
| Anytime TD | 0.415 | 0.422 | 0.420 | 0.415 (+0.000 [−0.002, 0.003]) |

Findings:
- **The raw simulation is over-confident.** The calibration slopes fitted on 2025 are 0.35–0.53 for yards and receptions. Usage uncertainty is understated, and recent shares are noisy estimates of next week's usage.
- **Anchor choice barely matters.** Market and model anchors give props within 0.002 of each other. Player-level usage noise dominates, so a sharper game line hardly moves prop accuracy.
- **On its own the simulation is less accurate than the per-market models.** Its value is consistency and joint pricing (same-game parlays), not better single-market prices.

## Source rules for the final price list (written 2026-12-03, before looking at the confirmation data)
**Goal:** prices that are as accurate as possible, each one a probability. The market line is the accuracy yardstick, not something to beat.

1. **Simulation usage noise (`DIRICHLET_CONC`).** Chosen by raw log loss on 2024–25, market anchor, from the grid {3, 6, 12, 24, 40}.
2. **Simulation recalibration.** One logistic recalibration per market, fitted on **2024**.
3. **Props, ML vs ML + simulation.** For each market, pick the 50/50 log-odds blend of ML and calibrated simulation only if its **2025** log loss is lower than ML alone; otherwise use ML. Confirm on 2026.
4. **Claude (Sonnet 5.5).** No pre-2026 data is uncontaminated, so the 2026 games are split.
   - Choose on **weeks 1–6**, confirm on **weeks 7–12**.
   - **One production mode** for forward runs: whichever of adjuster or independent has the lower total prop log loss on weeks 1–6, blended 50/50 with the step-3 price.
   - Claude is included in a market only if that blend's weeks 1–6 log loss is lower than the step-3 price.
5. **Game lines.**
   - Where a market line exists: the market-anchored stack (fitted 2018–24; confirmed on 2025 and 2026).
   - Otherwise: the ML model.
   - Claude enters game lines only if it beats the ML model on weeks 1–6.
   - One margin distribution per game, re-centred to match the anchored main-line cover probability, gives the spread ladder and the moneyline. The total ladder is built the same way.
6. **Joint (same-game) prices.** Shipped only if the simulation's correlation adjustment beats independence on held-out pairs of same-team QB passing over and receiver receiving-yards over.
   - Pairs only. Clipped to the Fréchet bounds max(0, pA + pB − 1) ≤ P(A and B) ≤ min(pA, pB).
7. **The output.**
   - Fair probabilities, with no overround.
   - Every row has a `source` field, and a model-only probability is kept next to any market-anchored one.
   - The exporter refuses to write a file if a coherence check fails: selections must sum to 1 (pushes included), ladders must be monotone, and team totals must be consistent with the game total.

### Source decisions (`select_sources.py`, data/sources.json)
- **Usage noise:** the grid chose `DIRICHLET_CONC = 24` (lowest mean raw log loss on 2024–25).
  - Lower concentration does **not** fix the simulation's over-confidence: calibration slopes stay at about 0.4 even at 3.
  - So the problem is noisy mean estimates (recent shares and efficiency), not too little variance. The 2024 recalibration absorbs it.
- **Props:** ML + calibrated simulation was chosen on 2025 for passing yards, rushing yards, receiving yards and receptions. ML alone was chosen for anytime TD.
  - On 2026, every chosen blend is at least as good as ML.
  - Only receiving yards is significant: −0.0054 [−0.0089, −0.0018].
- **Claude:** adjuster mode chosen (0.6220 vs 0.6232 on weeks 1–6). Blended into passing yards, rushing yards, receiving yards and receptions; not into anytime TD.
  - On weeks 7–12 every included market moves in the right direction (−0.001 to −0.003) but none is significant. TD stays neutral.
- **Claude on game lines:** chosen on weeks 1–6, but it **failed confirmation** on weeks 7–12.
  - Spread +0.0074 [−0.0004, +0.0152], moneyline +0.0018, total +0.0033, all worse.
  - Claude is therefore left out of game lines. This only ever affected the model-only fallback, since market-anchored prices are used wherever a market line exists.
- **Same-game pairs:** not shipped.
  - The simulation overstates the QB–receiver correlation: its average lift is 1.23, while the real joint rate of 0.224 vs 0.212 under independence implies about 1.06.
  - A lift shrinkage fitted on 2025 chose 0, i.e. independence. The pair-by-pair structure isn't informative yet.
  - Next: model the correlation empirically by receiver role.

## The price list (`export_prices.py` → `data/prices/2026_wkNN.csv`)
One row per selection, with these columns: `season, week, game_id, kickoff_utc, home_team, away_team, player_id, player, team, market, line, selection, p, p_model_only, is_main, source, listable, fair_decimal_odds`.
- `listable = False` marks props whose nearest line can't get within 0.1 of even money. A bookmaker wouldn't list those: 37 of 3,388 player-markets, mostly receptions.

**Game lines** (`source = anchored`)
- **Moneyline:** home, away and tie.
- **Spread:** a ladder of ±7 points in half-point steps. `line` is the home handicap.
- **Total:** a ladder of ±10 points.
- **Pushes:** whole-number lines carry a push selection.
- **How it's priced:** one margin distribution per game, re-centred so its main-line cover probability matches the market-anchored stack. The moneyline and every alternate line come from that one distribution. The largest gap between that moneyline and the stack's own win probability is 0.05.
- **`p_model_only`:** the game model alone at the same lines, with no market input.

**Player props**
- **Which players:** the ones Claude priced: the top players per team and market by form. That's about 165–195 players a week.
- **Yards and receptions:** over/under at a main line (the half-point line nearest 50%) plus 4 alternates.
- **Anytime TD:** yes/no.
- **`source`:** `ml+sim+claude` for yards and receptions, `ml` for TD.
- **How the price is built:** the shape across lines is the ML model's distribution. The simulation and Claude were validated at the form line only, so each enters as its form-line adjustment, held constant in log-odds across every line.
  - At the form line the price equals the validated blend, so the source selection still stands.
  - A first version blended the whole simulated curve. That set receivers' main lines about 4 yards too low (57% overs at the 50% line), because the simulation's calibration, fitted at form lines, doesn't carry to the median.

**Checks**
- Every file passed: selections sum to 1 (pushes included), ladders are monotone, and probabilities are in [0, 1].
- A failure stops the file being written.

**Main lines scored against 2026 outcomes, weeks 1–12** (`2026_main_line_check.json`)

Moneyline and spread are scored conditional on no tie or push, so they compare like with like against settled results.

| Market | n | Mean price | Actual rate | Log loss |
|---|---|---|---|---|
| Moneyline, home wins | 178 | 0.542 | 0.511 | 0.608 |
| Spread, home covers | 172 | 0.488 | 0.442 | 0.691 |
| Total over | 179 | 0.486 | 0.531 | 0.696 |
| Passing yards over | 346 | 0.500 | 0.500 | 0.693 |
| Rushing yards over | 715 | 0.498 | 0.487 | 0.692 |
| Receiving yards over | 1,074 | 0.500 | 0.512 | 0.694 |
| Receptions over | 1,074 | 0.494 | 0.510 | 0.686 |
| Anytime TD | 1,432 | 0.294 | 0.296 | 0.550 |

- **Moneyline:** the exported moneyline comes from the one re-centred margin distribution, not straight from the stack. Its log loss is level with both:
  - exported 0.6078, stack 0.6063, devigged market 0.6094;
  - exported minus stack +0.0015 [−0.0048, +0.0072].
- **Props:** main lines land within about 1.5 points of 50%.
- **Game lines:** rates differ from price by 3–5 points over about 175 games, which is within noise (SE ≈ 0.038).
- **The main-line fix was found on 2026 and confirmed on 2025** (top-N players per team, no Claude). At the 50% line, over rates were:

| Market | ML | Whole-curve blend | Form-line shift (used) |
|---|---|---|---|
| Passing yards | 0.460 | 0.449 | 0.474 |
| Rushing yards | 0.525 | 0.568 | 0.528 |
| Receiving yards | 0.488 | 0.551 | 0.491 |
| Receptions | 0.502 | 0.548 | 0.493 |

**This is a backtest exporter.** It reads `props_preds` and `player_hist`, which exist only for games already played, and only for players who recorded a stat. Forward pricing is `forward.py`, below.

## Forward pricing (`forward.py` → `data/prices/forward/2026_wkNN_forward.csv`)
Weekly runs for unplayed games, written once before kickoff and never overwritten, so they can be scored out of sample later.

```sh
.venv/Scripts/python.exe forward.py refresh        # schedules, 2026 pbp + player stats, ratings
.venv/Scripts/python.exe forward.py build 13       # snapshot in data/forward/2026_wk13/ (no Claude calls)
.venv/Scripts/python.exe claude_cli.py run --dir data/forward/2026_wk13 --model claude-sonnet-5-5 --modes adjuster
.venv/Scripts/python.exe forward.py export 13      # the frozen price file (+ a .json of timestamps and inputs)
```
- `build` freezes every input: game rows and anchored probabilities, the player list, ML means, the simulation's form-line probabilities, and the Claude requests. `export` reads only that snapshot plus Claude's results, so both price the same players from the same numbers.
- `export --no-claude` labels the props `ml+sim`; `export --dry-run` writes into the snapshot folder and freezes nothing.
- Games that have kicked off are left out, both at build and at export.

**What differs from the backtest**
- **Players:** the week's roster (status ACT, skill positions) minus players listed Out or Doubtful. Questionable players stay in.
  - Every prop is priced assuming the player plays; props on players who don't play are void.
  - Players with no NFL history are skipped. QBs get props only as the projected starter.
  - The top players per team and market by form are priced, as in the backtest (`PER_TEAM`).
- **History features:** each player gets a placeholder row for the game with blank stats, so the unchanged feature code gives his history through his last game.
- **Starting QB:** nflverse's projected starter. The run stops if he is listed Out or Doubtful.
- **Weather:** the live Open-Meteo forecast at build time, stored in `weather.parquet` with `wx_source = live_forecast` and the fetch time.
- **Retractable roofs:** nflverse leaves them blank until the game is played. They get the venue's usual status for that month in earlier games, listed in the meta file as `roof_assumed`.
- **Market line:** nflverse's current line at build time, not a closing line.
- **Claude:** Sonnet 5.5, adjuster mode only (the production mode). The system prompt is the validated one with one sentence changed: "Price each listed prop assuming the player plays: props on players who don't play are void, so an injury tag on a listed player matters only for how limited he may be."
- **Models are unchanged:** game and prop models trained on 2015–25, distributions and the anchoring stack fitted on 2018–24, sources from `sources.json`.

**It stops rather than falling back.** These all stop the run:
- a missing line, projected QB, roster or weather;
- a stale schedule or player-stats file;
- a missing team baseline for the simulation;
- missing Claude results;
- any price whose `source` differs from `sources.json`.

`build` also refuses to overwrite a snapshot that Claude has already priced.

**Replay check** (`forward.py replay 12`): week 12 runs through the forward path with its results hidden, then is diffed against the backtest file.
- All 2,835 game-line rows are identical.
- For the 402 props priced by both, the mean, form line and model probability are identical.
- 13 props differ only through the player pool. The forward pool holds every ACT player, including some who then recorded no stat (inactive or unused). Ranking by form, they take the place of lower-ranked players the backtest listed.
- The replay's roster already marks game-day inactives as INA, which a real forward run won't know. Treating INA as ACT to mimic a pre-game roster, the Out/Doubtful filter removes 23 week-12 skill players. 36 more were inactive without being on the report (healthy scratches): forward lists can include them, and their props are void.
- Players promoted from the practice squad for game day (roster status DEV) are not in the forward pool.
- **Schedule QB fields:** in 2026, 18 of 358 team-games list a `qb_id` other than the team's pass-attempts leader. Some are in-game injuries; at least one is wrong (week 12 NE lists Drake Maye, who was Out). So the "who actually started" label above is approximate. The forward run stops if the projected QB is listed Out or Doubtful.

**Known issue (week 13 build, 2026-12-04):** the forecast shows heavy rain (11–19 mm) at CLE, TEN and PIT. The total model's linear precipitation term (−0.55 points per mm) is learned from games with almost no rain (training mean 0.4 mm, 13 games ≥ 10 mm). Those 13 games finished only 2.5 points under the line on average, so the term probably over-extrapolates. CIN–CLE's model total is 29.2 against a 42.5 line.
- The anchoring stack weights the model only 0.19, so the exported P(over) is 0.41.
- Capping weather inputs would be a model change and needs its own backtest.

## Pending (parked 2026-12-04)
1. **Rain term.** The total model's linear precipitation term over-extrapolates in heavy-rain forecasts (see the known issue above). The options are:
   - cap weather inputs and re-backtest;
   - use the market for totals when weather is outside the training range;
   - ship with a label.
2. **Forward weekly runs.** No forward file is frozen yet; the week-13 snapshot was a test. Each week, before the first kickoff:
   1. `refresh`;
   2. `build N`, after the final injury report;
   3. the Claude run;
   4. `export N`.
3. **Forward scorer:** score the frozen files against outcomes and against the line they were priced at.
4. **Playground page:** replace its "Going forward" section with forward results once weeks are scored. Rerun `export_site.py` after any pipeline change.
5. **To revisit:**
   - archiving prop lines;
   - same-game pairs: model the correlation empirically by receiver role;
   - QB mislabels in nflverse schedules;
   - practice-squad game-day elevations missing from forward player lists;
   - an Opus 5.5 comparison beyond week 1.
