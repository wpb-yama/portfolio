# Touchline pipeline

Offline pipeline behind `/playground/touchline`. It writes `src/data/touchline/session.json` and `answers.json`; the site itself calls no model and runs no Python. Plain Node 20+, no dependencies.

```sh
node --max-old-space-size=8192 stage1.mjs   # download StatsBomb open data (~1.7 GB, cached in .cache/), build the threat grid, train the pass model
node --max-old-space-size=8192 stage2.mjs   # score every pass, build dated facts, pick the moments, export session.json
node stage3.mjs                             # ask each question with memory on and off via `claude -p`, run the checks, export answers.json
node stage3.mjs --fresh                     # ask everything again instead of using cached answers
node card.mjs                               # draw public/images/labs/touchline.svg
```

- `lib/data.mjs`: fetching and caching StatsBomb open data (Euro 2020, World Cup 2022, Euro 2024: the men's tournaments with 360 freeze frames).
- `lib/extract.mjs`: one pass over every match, reduced to compact pass, carry and team records.
- `lib/xt.mjs`: the 16 × 12 expected-threat grid, solved by iteration.
- `lib/passmodel.mjs`: pass completion as a logistic regression on geometry only.
- `lib/options.mjs`: played pass vs every visible teammate, and the filter for moments worth a clip.
- `lib/facts.mjs`: bands, era segmentation with hysteresis, supersession chains, `factAt` and the undated `flatLookup`.
- `lib/ask.mjs`: retrieval, the prompt rules, and the grounded / cited / supported / abstained checks.

The session is England 1-2 France, World Cup 2022 quarter-final (match 3869354). Facts for the session come only from matches before it; the full 2021–2024 history is exported separately for the timeline.

Data: StatsBomb open data, used under its licence terms, which require attribution.
