"""Calculate the Cholistan results of the talk a second time, with other code, and compare them with results/.

This script does not import the project's own code (desert/). It reads only the weather file and the trained
weights, builds the windows, the lost readings, the gap filling and DLinear again with plain numpy, and
compares all errors with results/cholistan/summary.csv. It also reads the ETTh1 errors again from the run files.

python scripts/verify_results.py [clean] [random] [outage]      # the parts can run at the same time
"""
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
HORIZONS, SEEDS = (96, 192, 336, 720), (2021, 2022, 2023)
raw = pd.read_csv(ROOT / "data" / "cholistan.csv")
x = raw.drop(columns="date").to_numpy(float)
n, c = x.shape
first = n - n // 5  # the last 20% is the test
mean, sd = x[:n * 7 // 10].mean(0), x[:n * 7 // 10].std(0)
z = (x - mean) / sd
temp = list(raw.columns[1:]).index("temperature_2m")
starts = np.arange(first, n - 96 + 1)


def lost_readings(kind, seed, rate=.3):
    if kind == "random":
        return np.random.default_rng(seed).random(z.shape) < rate
    begin = np.random.default_rng(1000 + seed).random((n + 23, c)) < 1 - (1 - rate) ** (1 / 24)
    return np.array([np.convolve(b, np.ones(24), "valid") > 0 for b in begin.T]).T


def windows(length, lost=None):
    """[window, hour, variable]; a lost reading lies on the straight line between its known neighbours."""
    w = np.stack([z[s - length:s] for s in starts])
    if lost is None:
        return w
    for k, s in enumerate(starts):
        gone = lost[s - length:s]
        for v in range(c):
            ok = np.nonzero(~gone[:, v])[0]
            w[k, :, v] = np.interp(np.arange(length), ok, w[k, ok, v]) if len(ok) else 0
    return w


def dlinear(w, h, seed):
    length = w.shape[1]
    f = next((ROOT / "runs" / "cholistan" / f"DLinear_L{length}_T{h}_s{seed}").rglob("checkpoint.pth"))
    q = {k: v.numpy().astype(float) for k, v in torch.load(f, map_location="cpu", weights_only=True).items()}
    total = np.cumsum(np.pad(w, ((0, 0), (13, 12), (0, 0)), "edge"), 1)
    trend = (total[:, 25:] - total[:, :-25]) / 25
    layer = lambda name, a: np.tensordot(a, q[f"Linear_{name}.weight"], (1, 1)).transpose(0, 2, 1) + q[f"Linear_{name}.bias"][None, :, None]  # noqa: E731
    return layer("Trend", trend) + layer("Seasonal", w - trend)


def errors(pred, h):
    k = n - h + 1 - first
    real = np.stack([z[s:s + h] for s in starts[:k]])
    e = pred[:k] - real
    return (e ** 2).mean(), np.abs(e[..., temp]).mean() * sd[temp]


def main():
    parts = sys.argv[1:] or ["clean", "random", "outage"]
    table = pd.read_csv(ROOT / "results" / "cholistan" / "summary.csv").set_index(["pattern", "model", "pred_len", "rate"])
    clean, worst, rows = {}, 0, []
    for kind, seeds in (("clean", [None]), ("random", (1, 2, 3)), ("outage", (1, 2, 3))):
        if kind != "clean" and kind not in parts:
            continue
        got = {}
        for m in seeds:
            lost = None if m is None else lost_readings(kind, m)
            long, short = windows(336, lost), windows(96, lost)
            for h in HORIZONS:
                for s in SEEDS:
                    got.setdefault(("DLinear", h), []).append(errors(dlinear(long, h, s), h))
                    got.setdefault(("DLinear-L96", h), []).append(errors(dlinear(short, h, s), h))
                got.setdefault(("Seasonal-naive", h), []).append(errors(np.tile(short[:, -24:], (1, h // 24, 1)), h))
        for (model, h), e in got.items():
            mse, deg = np.mean(e, 0)
            old = table.loc[("random" if kind == "clean" else kind, model, h, 0 if kind == "clean" else .3)]
            if kind == "clean":
                clean[model, h] = mse
            rise = 100 * (mse / clean[model, h] - 1)
            gap = max(abs(mse / old.mse_mean - 1), abs(deg / old.temp_mae_c_mean - 1)) * 100
            worst = max(worst, gap)
            rows.append(f"{kind:7} {model:15} {h:4} h  MSE {mse:.4f} (saved {old.mse_mean:.4f})  rise {rise:5.1f}% (saved {old.rise_pct_mean:5.1f}%)  temperature {deg:.2f} C (saved {old.temp_mae_c_mean:.2f})")
    print("\n".join(rows))
    print("\nLess error than copying yesterday:", ", ".join(f"{h} h {100 * (1 - clean['DLinear', h] / clean['Seasonal-naive', h]):.1f}%" for h in HORIZONS))
    print(f"Largest difference between the two calculations: {worst:.4f}%")

    print("\nETTh1, original recipe, mean of the runs against the paper:")
    runs = pd.read_csv(ROOT / "results" / "etth1" / "diagnosis_runs.csv").query("recipe == 'original'").groupby("pred_len").mse.mean()
    paper = pd.read_csv(ROOT / "results" / "paper_table2_etth1.csv").query("model == 'DLinear'").set_index("pred_len").mse
    for h in HORIZONS:
        print(f"  {h:4} h  paper {paper[h]:.3f}  mine {runs[h]:.3f}  {100 * (runs[h] / paper[h] - 1):+.1f}%")
    ok = worst < .1 and (abs(runs / paper - 1) < .021).all()
    print("\nRESULT:", "all results confirmed" if ok else "SOMETHING DOES NOT MATCH")
    sys.exit(not ok)


if __name__ == "__main__":
    main()
