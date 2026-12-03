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
