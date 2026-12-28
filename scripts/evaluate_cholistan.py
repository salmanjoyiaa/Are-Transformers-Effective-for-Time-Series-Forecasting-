"""Phases 3 and 4: score models on Cholistan, clean and with simulated sensor failure.

Each trained model (or baseline) x horizon x model seed is scored at 0% once and at
10/20/30% with three mask seeds. One JSON file per model run goes to
results/cholistan/scores/. Finished files are skipped.
Masks: 'random' is the proposal's test; 'outage' is an extra test with 24-hour failures.
Runs on this computer for DLinear and the baselines and on a Colab GPU for FEDformer.
"""
import argparse
import contextlib
import io
import json
import sys
from pathlib import Path

import numpy as np
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from desert import models  # noqa: E402
from desert.data import HORIZONS, MASK_SEEDS, MASKS, RATES, SEEDS, Series, score  # noqa: E402

RUNS = ROOT / "runs" / "cholistan"
OUT = ROOT / "results" / "cholistan" / "scores"
SEQ_LEN = {"DLinear": 336, "DLinear-L96": 96, "FEDformer": 96, "Repeat-last": 96, "Seasonal-naive": 96}


def checkpoint(model, horizon, seed):
    name = "DLinear" if model.startswith("DLinear") else model
    folder = RUNS / f"{name}_L{SEQ_LEN[model]}_T{horizon}_s{seed}"
    return next((folder / "checkpoints").rglob("checkpoint.pth")), folder


def build(model, horizon, seed, series):
    if model == "Repeat-last":
        return models.repeat_last(horizon)
    if model == "Seasonal-naive":
        return models.seasonal_naive(horizon)
    path, _ = checkpoint(model, horizon, seed)
    if model == "FEDformer":
        with contextlib.redirect_stdout(io.StringIO()):
            return models.fedformer(path, horizon, series)
    return models.dlinear(path, SEQ_LEN[model], horizon, len(series.columns))


def evaluate(model, horizon, seed, series, pattern):
    """seed is None for the baselines, which have nothing random to train."""
    name = f"{model}_T{horizon}" + ("" if seed is None else f"_s{seed}")
    name += "" if pattern == "random" else f"_{pattern}"
    if (OUT / f"{name}.json").exists():
        return
    predict = build(model, horizon, seed, series)
    rows, base = [], {"model": model, "seq_len": SEQ_LEN[model], "pred_len": horizon, "model_seed": seed, "pattern": pattern}
    clean, per_window = score(series, predict, SEQ_LEN[model], horizon, per_window=True)
    rows.append({**base, "rate": 0.0, "mask_seed": None, **clean})
    if seed is not None:  # my scoring must agree with the authors' own test loop
        official = json.loads((checkpoint(model, horizon, seed)[1] / "metrics.json").read_text())
        gap = abs(official["mse"] - clean["mse"])
        if gap > 1e-3 or official["test_windows"] != clean["test_windows"]:
            raise SystemExit(f"{name}: official {official} but mine {clean['mse']}")
        rows[0]["official_mse"] = official["mse"]
    for rate in RATES[1:]:
        for m in MASK_SEEDS:
            r = score(series, predict, SEQ_LEN[model], horizon, MASKS[pattern](series, rate, m))
            rows.append({**base, "rate": rate, "mask_seed": m, **r})
    OUT.mkdir(parents=True, exist_ok=True)
    if pattern == "random":
        np.save(OUT / f"{name}_windows.npy", per_window)
    (OUT / f"{name}.json").write_text(json.dumps(rows, indent=1) + "\n")
    print(name, " ".join(f"{r['rate']:.1f}:{r['mse']:.4f}" for r in rows), flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--models", nargs="+", default=["Repeat-last", "Seasonal-naive", "DLinear", "DLinear-L96"])
    p.add_argument("--horizons", type=int, nargs="+", default=HORIZONS)
    p.add_argument("--seeds", type=int, nargs="+", default=SEEDS)
    a = p.parse_args()
    torch.set_num_threads(3)
    data = Series("cholistan")
    for h in a.horizons:
        for m in a.models:
            for s in ([None] if m in ("Repeat-last", "Seasonal-naive") else a.seeds):
                for pattern in MASKS:
                    evaluate(m, h, s, data, pattern)
