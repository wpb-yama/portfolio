"""Run the Claude pricing requests through Claude Code headless (`claude -p`), on the user's subscription.

Same requests as claude_pricing.py (build them first), one game at a time, no tools, the same
system prompt and JSON schema. Each game's result is saved as it arrives, so a run that stops
(usage limit, closed laptop) resumes where it left off.

    .venv/Scripts/python.exe claude_cli.py run --model claude-sonnet-5-5 --weeks 1 2 3 4 5
    .venv/Scripts/python.exe claude_cli.py export --model claude-sonnet-5-5   # -> results_{mode}.jsonl for claude_eval.py

Results are kept per model under data/claude/cli/<model>/<mode>/.
Forward runs use their own folder (`--dir data/forward/2026_wk13`), so the backtest files are never touched:

    .venv/Scripts/python.exe claude_cli.py run --dir data/forward/2026_wk13 --model claude-sonnet-5-5 --modes adjuster
"""
from __future__ import annotations

import argparse
import json
import subprocess
import tempfile
import time
from pathlib import Path

from nflprice.data import DATA

OUT = DATA / "claude"
CLI = OUT / "cli"
MODES = ("independent", "adjuster")


def requests(mode, weeks):
    for line in open(OUT / f"requests_{mode}.jsonl", encoding="utf-8"):
        r = json.loads(line)
        week = int(r["custom_id"].split("_")[1])
        if not weeks or week in weeks:
            yield r


def run_one(req, workdir: Path, effort: str, model: str) -> dict:
    p = req["params"]
    cmd = ["claude", "-p", "--model", model, "--effort", effort, "--tools", "", "--strict-mcp-config",
           "--no-session-persistence", "--output-format", "json",
           "--system-prompt", p["system"], "--json-schema", json.dumps(p["output_config"]["format"]["schema"])]
    t0 = time.time()
    proc = subprocess.run(cmd, input=p["messages"][0]["content"], capture_output=True, text=True,
                          encoding="utf-8", cwd=workdir, timeout=900)
    out = {"seconds": round(time.time() - t0, 1), "returncode": proc.returncode}
    try:
        o = json.loads(proc.stdout)
    except json.JSONDecodeError:
        out["error"] = (proc.stderr or proc.stdout)[-500:]
        return out
    out.update({"is_error": o.get("is_error"), "api_error_status": o.get("api_error_status"),
                "usage": {k: o.get("usage", {}).get(k) for k in
                          ("input_tokens", "cache_creation_input_tokens", "cache_read_input_tokens", "output_tokens")},
                "thinking_tokens": (o.get("usage", {}).get("output_tokens_details") or {}).get("thinking_tokens"),
                "list_price_usd": o.get("total_cost_usd")})
    if o.get("is_error") or not isinstance(o.get("structured_output"), dict):
        out["error"] = str(o.get("result"))[-500:]
    else:
        out["output"] = o["structured_output"]
    return out


def run(weeks, modes, effort, model):
    work = Path(tempfile.mkdtemp(prefix="nflprice_"))  # empty cwd: no project CLAUDE.md or memory
    done = 0
    for mode in modes:
        d = CLI / model / mode
        d.mkdir(parents=True, exist_ok=True)
        for req in requests(mode, weeks):
            f = d / f"{req['custom_id']}.json"
            if f.exists():
                continue
            r = run_one(req, work, effort, model)
            if "error" in r:
                print(f"STOP {req['custom_id']}: {r['error'][:300]}", flush=True)
                if any(s in r["error"].lower() for s in ("limit", "429", "overloaded", "credit")):
                    print("Looks like a usage limit: re-run the same command later to resume.")
                    summary(modes, model)
                    return
                continue
            f.write_text(json.dumps(r))
            done += 1
            n_req = req["params"]["messages"][0]["content"].split("Statistical model")[0].count('"key": ')
            print(f"{model} {req['custom_id']}: {r['seconds']}s, out {r['usage']['output_tokens']} tok, "
                  f"props {len(r['output']['props'])}/{n_req}", flush=True)
    summary(modes, model)


def summary(modes, model):
    for mode in modes:
        rs = [json.loads(f.read_text()) for f in (CLI / model / mode).glob("*.json")]
        if not rs:
            continue
        n = len(rs)
        sec = sum(r["seconds"] for r in rs)
        inp = sum((r["usage"]["input_tokens"] or 0) + (r["usage"]["cache_creation_input_tokens"] or 0)
                  + (r["usage"]["cache_read_input_tokens"] or 0) for r in rs)
        outp = sum(r["usage"]["output_tokens"] or 0 for r in rs)
        lp = sum(r["list_price_usd"] or 0 for r in rs)
        print(f"{model} {mode}: {n} games, {sec / n:.0f}s/game, {inp / n:,.0f} in + {outp / n:,.0f} out tokens/game "
              f"(API list-price equivalent ${lp / n:.3f}/game; projected 179 games: {sec / n * 179 / 3600:.1f} h, "
              f"{(inp + outp) / n * 179 / 1e6:.1f}M tokens)")


def export(model):
    """Write one model's results where claude_eval.py reads them (it scores whichever model was exported last)."""
    for mode in MODES:
        d = CLI / model / mode
        files = sorted(d.glob("*.json")) if d.exists() else []
        with open(OUT / f"results_{mode}.jsonl", "w", encoding="utf-8") as f:
            for p in files:
                r = json.loads(p.read_text())
                f.write(json.dumps({"custom_id": p.stem, "type": "succeeded", "output": r["output"]}) + "\n")
        print(model, mode, len(files), "results exported")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "export", "summary"])
    ap.add_argument("--weeks", type=int, nargs="*", default=[])
    ap.add_argument("--modes", nargs="*", default=list(MODES))
    ap.add_argument("--effort", default="medium")
    ap.add_argument("--model", default="claude-opus-5-5")
    ap.add_argument("--dir", default=None, help="folder holding requests_<mode>.jsonl (default data/claude)")
    a = ap.parse_args()
    if a.dir:
        OUT = Path(a.dir).resolve()
        CLI = OUT / "cli"
    {"run": lambda: run(set(a.weeks), a.modes, a.effort, a.model), "export": lambda: export(a.model),
     "summary": lambda: summary(a.modes, a.model)}[a.cmd]()
