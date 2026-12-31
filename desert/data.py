"""Test windows, sensor-failure masks and gap filling."""
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
HORIZONS = (96, 192, 336, 720)
SEEDS = (2021, 2022, 2023)
MASK_SEEDS = (1, 2, 3)
RATES = (0.0, 0.1, 0.2, 0.3)
LABEL_LEN = 48


class Series:
    """One dataset, scaled with training statistics only, plus its split borders."""

    def __init__(self, name="cholistan"):
        if name == "cholistan":
            df = pd.read_csv(ROOT / "data" / "cholistan.csv")
            n = len(df)
            self.train_end = int(n * 0.7)          # same arithmetic as the official custom loader
            self.test_start = n - int(n * 0.2)
            self.end = n
        elif name == "etth1":
            df = pd.read_csv(ROOT / "data" / "raw" / "ETTh1.csv")
            month = 30 * 24
            self.train_end, self.test_start, self.end = 12 * month, 16 * month, 20 * month
        else:
            raise ValueError(name)
        self.name = name
        self.dates = pd.to_datetime(df["date"])
        self.columns = list(df.columns[1:])
        self.raw = df[self.columns].to_numpy(float)
        self.mean = self.raw[:self.train_end].mean(0)
        self.std = self.raw[:self.train_end].std(0)
        self.z = (self.raw - self.mean) / self.std
        d = self.dates.dt                           # the four 'timeF' hourly features used by FEDformer
        self.marks = np.stack([d.hour / 23 - .5, d.dayofweek / 6 - .5, (d.day - 1) / 30 - .5,
                               (d.dayofyear - 1) / 365 - .5], 1).astype(np.float32)

    def target_starts(self, horizon):
        """First target hour of every test window. Does not depend on the look-back length."""
        return np.arange(self.test_start, self.end - horizon + 1)


def failure_mask(series, rate, mask_seed):
    """True where a reading is lost: one independent draw per hour and variable.

    The mask is made once for the whole time axis, so a lost reading is lost for every
    model and for every window that contains it. With the same seed, the readings lost
    at 10% are also lost at 20% and 30%.
    """
    u = np.random.default_rng(mask_seed).random(series.z.shape)
    return u < rate


def outage_mask(series, rate, mask_seed, hours=24):
    """Extra test: the same share of lost readings, but in outages of 24 hours or more.

    Each variable fails at random moments and stays dead for `hours`. Outages can overlap.
    The start probability is set so that the expected share of lost readings equals `rate`.
    """
    p = 1 - (1 - rate) ** (1 / hours)
    n, c = series.z.shape
    begins = np.random.default_rng(1000 + mask_seed).random((n + hours - 1, c)) < p
    total = np.cumsum(np.concatenate([np.zeros((1, c)), begins]), 0)
    return total[hours:] - total[:-hours] > 0


MASKS = {"random": failure_mask, "outage": outage_mask}


def fill_window(x, lost):
    """Linear interpolation inside one window; the nearest known value at the edges.

    If a variable has no reading at all in the window (only possible with long outages),
    its training mean is used, which is 0 on scaled data.
    """
    out = x.copy()
    t = np.arange(len(x))
    for c in np.flatnonzero(lost.any(0)):
        known = ~lost[:, c]
        if not known.any():
            out[:, c] = 0
            continue
        out[~known, c] = np.interp(t[~known], t[known], x[known, c])
    return out


def inputs(series, starts, seq_len, lost=None):
    """Model inputs [windows, seq_len, variables], gap-filled if a mask is given."""
    idx = starts[:, None] + np.arange(-seq_len, 0)
    x = series.z[idx]
    if lost is not None and lost.any():
        x = np.stack([fill_window(a, b) for a, b in zip(x, lost[idx])])
    return x.astype(np.float32)


def targets(series, starts, horizon):
    """Clean future values. No mask can reach them."""
    return series.z[starts[:, None] + np.arange(horizon)].astype(np.float32)


def score(series, predict, seq_len, horizon, lost=None, batch=256, per_window=False):
    """Run predict(x, starts) on every test window and return the errors.

    MSE and MAE are on scaled data over all variables. temp_mae_c is in degrees Celsius.
    """
    starts = series.target_starts(horizon)
    c = len(series.columns)
    se, ae, per = np.zeros(c), np.zeros(c), []
    for i in range(0, len(starts), batch):
        s = starts[i:i + batch]
        e = predict(inputs(series, s, seq_len, lost), s).astype(np.float64) - targets(series, s, horizon)
        if not np.isfinite(e).all():
            raise ValueError("prediction has NaN or infinite values")
        se += (e ** 2).sum((0, 1))
        ae += np.abs(e).sum((0, 1))
        per.append((e ** 2).mean((1, 2)))
    n = len(starts) * horizon
    out = {"mse": se.sum() / n / c, "mae": ae.sum() / n / c, "test_windows": len(starts)}
    if "temperature_2m" in series.columns:
        k = series.columns.index("temperature_2m")
        out["temp_mae_c"] = ae[k] / n * series.std[k]
    out.update({f"mse_{v}": se[k] / n for k, v in enumerate(series.columns)})
    return (out, np.concatenate(per).astype(np.float32)) if per_window else out
