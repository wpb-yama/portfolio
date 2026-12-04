"""Copy the reviewed follow-up experiment results into src/data/bet-recs/experiments.json for the page.

    .venv/Scripts/python.exe export_experiments.py

Reads data/exp_ips.json, exp_harm_g0.0.json, exp_harm_g0.5.json and exp_retrieval.json (run_experiments.py /
run_retrieval.py). Drops the per-retrain logs, keeps the summaries. The session experiment stays in the README only.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
OUT = ROOT.parent.parent / "src" / "data" / "bet-recs" / "experiments.json"


def load(name):
    return json.loads((DATA / f"exp_{name}.json").read_text())


def main():
    ips = load("ips")
    out = dict(
        ips=dict(policies=ips["policies"], random_share=0.1),
        harm={g: {k: v for k, v in load(f"harm_g{g}").items() if k != "retrains"} for g in ("0.0", "0.5")},
        retrieval=load("retrieval"),
    )
    OUT.write_text(json.dumps(out, indent=1))
    print("wrote", OUT)


if __name__ == "__main__":
    main()
