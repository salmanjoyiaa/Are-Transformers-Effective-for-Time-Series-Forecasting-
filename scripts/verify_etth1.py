"""Recompute the Phase 1 test errors without the authors' data loader or test loop.

Loads each saved DLinear checkpoint, applies the model with plain NumPy, and
compares MSE/MAE with results/etth1/runs.csv.
"""
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
L, KERNEL, MONTH = 336, 25, 30 * 24
TOL = 1e-4


def dlinear(x, w):
    """x: [windows, L, channels]. Trend = moving average with repeated edges."""
    half = KERNEL // 2
    pad = np.concatenate([np.repeat(x[:, :1], half, 1), x, np.repeat(x[:, -1:], half, 1)], 1)
    c = np.cumsum(np.concatenate([np.zeros_like(pad[:, :1]), pad], 1), 1)
    trend = (c[:, KERNEL:] - c[:, :-KERNEL]) / KERNEL
    out = 0
    for part, name in ((x - trend, "Linear_Seasonal"), (trend, "Linear_Trend")):
        out = out + part.transpose(0, 2, 1) @ w[f"{name}.weight"].T + w[f"{name}.bias"]
    return out.transpose(0, 2, 1)


def main():
    raw = pd.read_csv(ROOT / "data" / "raw" / "ETTh1.csv").iloc[:, 1:].to_numpy(float)
    train = raw[:12 * MONTH]
    z = (raw - train.mean(0)) / train.std(0)
    first, last = 16 * MONTH, 20 * MONTH  # test targets lie in [first, last)
    ok = True
    for r in pd.read_csv(ROOT / "results" / "etth1" / "runs.csv").itertuples():
        folder = ROOT / "runs" / "etth1" / f"DLinear_L{L}_T{r.pred_len}_s{r.seed}"
        ckpt = next((folder / "checkpoints").rglob("checkpoint.pth"))
        w = {k: v.double().numpy() for k, v in torch.load(ckpt, weights_only=True).items()}
        starts = np.arange(first, last - r.pred_len + 1)
        se = ae = 0.0
        for s in np.array_split(starts, 20):
            x = np.stack([z[i - L:i] for i in s])
            y = np.stack([z[i:i + r.pred_len] for i in s])
            e = dlinear(x, w) - y
            se, ae = se + (e ** 2).sum(), ae + np.abs(e).sum()
        n = len(starts) * r.pred_len * z.shape[1]
        good = abs(se / n - r.mse) < TOL and abs(ae / n - r.mae) < TOL and len(starts) == r.test_windows
        ok &= good
        print(f"T={r.pred_len} seed={r.seed} windows={len(starts)} "
              f"MSE {se / n:.5f} vs {r.mse:.5f}  MAE {ae / n:.5f} vs {r.mae:.5f}  {'OK' if good else 'MISMATCH'}")
    raise SystemExit(0 if ok else 1)


if __name__ == "__main__":
    main()
