"""Turn the score files into summary tables, figures and one numbers.json.

The paper, slides, script and Q&A read their numbers from these files only.
"""
import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scienceplots  # noqa: F401

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from desert.data import HORIZONS, RATES, Series  # noqa: E402

RES = ROOT / "results"
CHO = RES / "cholistan"
FIG = RES / "figures"
ORDER = ["DLinear", "DLinear-L96", "FEDformer", "Seasonal-naive", "Repeat-last"]
BLUE, BLACK, GREY = "#0B2A6F", "#0C0C0E", "#8A8F9C"
STYLE = {"DLinear": dict(color=BLUE, ls="-", lw=1.8, marker="o"),
         "DLinear-L96": dict(color="#6E86BD", ls="-", lw=1.2, marker="s"),
         "FEDformer": dict(color=BLACK, ls="--", lw=1.4, marker="^"),
         "Seasonal-naive": dict(color=GREY, ls="-", lw=.9, marker="d"),
         "Repeat-last": dict(color=GREY, ls=":", lw=.9, marker="x")}


def load():
    rows = [r for f in sorted((CHO / "scores").glob("*.json")) for r in json.loads(f.read_text())]
    d = pd.DataFrame(rows)
    d["pattern"] = d.pattern.fillna("random")
    d["model_seed"] = d.model_seed.fillna(0).astype(int)
    d["mask_seed"] = d.mask_seed.fillna(0).astype(int)
    d = d.sort_values(["pattern", "model", "pred_len", "model_seed", "rate", "mask_seed"]).reset_index(drop=True)
    clean = d[(d.rate == 0) & (d.pattern == "random")].set_index(["model", "pred_len", "model_seed"])["mse"]
    d["rise_pct"] = 100 * (d.mse / clean.reindex(pd.MultiIndex.from_frame(d[["model", "pred_len", "model_seed"]])).to_numpy() - 1)
    return d


def summarise(d):
    """Mean over runs. seed_sd: spread between training seeds. mask_sd: spread between masks."""
    out = []
    for (p, m, h, r), g in d.groupby(["pattern", "model", "pred_len", "rate"]):
        row = {"pattern": p, "model": m, "pred_len": h, "rate": r, "n_model_seeds": g.model_seed.nunique(),
               "n_mask_seeds": g.mask_seed.nunique() if r else 0}
        for k in ("mse", "mae", "temp_mae_c", "rise_pct"):
            t = g.pivot(index="model_seed", columns="mask_seed", values=k)
            row[f"{k}_mean"] = t.to_numpy().mean()
            row[f"{k}_seed_sd"] = t.mean(axis=1).std(ddof=1) if len(t) > 1 else np.nan
            row[f"{k}_mask_sd"] = t.std(axis=1, ddof=1).mean() if t.shape[1] > 1 else np.nan
        out.append(row)
    return pd.DataFrame(out)


def block_bootstrap(a, b, block=168, n=2000, seed=0):
    """95% interval for mean(a)-mean(b). Neighbouring test windows overlap, so whole weeks are resampled."""
    diff = (a - b).astype(float)
    rng = np.random.default_rng(seed)
    k = int(np.ceil(len(diff) / block))
    c = np.concatenate([[0], np.cumsum(np.concatenate([diff, diff[:block]]))])  # circular blocks
    start = rng.integers(0, len(diff), (n, k))
    means = (c[start + block] - c[start]).sum(1) / (k * block)
    return diff.mean(), *np.percentile(means, [2.5, 97.5])


def windows(model, h, seeds=(2021, 2022, 2023)):
    names = [f"{model}_T{h}"] if model.startswith(("Repeat", "Seasonal")) else [f"{model}_T{h}_s{s}" for s in seeds]
    files = [CHO / "scores" / f"{n}_windows.npy" for n in names]
    files = [f for f in files if f.exists()]  # some FEDformer runs have fewer seeds; summary.csv says how many
    return np.mean([np.load(f) for f in files], 0)


def save(fig, name):
    FIG.mkdir(parents=True, exist_ok=True)
    for ext in ("pdf", "png"):
        fig.savefig(FIG / f"{name}.{ext}", dpi=220, bbox_inches="tight")
    plt.close(fig)


def label_lines(ax, x, ys, dy, dx=6):
    """Write each line's name at its right end, moved apart so the names do not overlap."""
    placed = []
    for name, y in sorted(ys.items(), key=lambda t: t[1]):
        pos = max(y, placed[-1] + dy) if placed else y
        placed.append(pos)
        ax.annotate(name, (x, y), xytext=(x + dx, pos), textcoords="data", va="center", fontsize=6.2,
                    color=STYLE[name]["color"])


def figures(d, both):
    s = both[both.pattern == "random"]
    plt.style.use(["science", "no-latex"])
    plt.rcParams.update({"font.size": 7.5, "axes.labelsize": 7.5, "legend.fontsize": 6.5, "lines.markersize": 3})
    data = Series()
    df = pd.DataFrame(data.raw, columns=data.columns, index=data.dates)
    t = df["temperature_2m"]

    fig, ax = plt.subplots(2, 1, figsize=(3.5, 3.0), height_ratios=[1.1, 1])
    day = t.resample("D")
    ax[0].fill_between(day.min().index, day.min(), day.max(), color="#B9C5E2", lw=0)
    ax[0].plot(day.mean(), color=BLUE, lw=.6)
    for b in (data.train_end, data.test_start):
        ax[0].axvline(data.dates[b], color=BLACK, lw=.8, ls="--")
    for a, b, n in ((0, data.train_end, "train"), (data.train_end, data.test_start, "val."), (data.test_start, data.end - 1, "test")):
        ax[0].text(data.dates[a] + (data.dates[b] - data.dates[a]) / 2, 51, n, ha="center", fontsize=6.5)
    ax[0].set(ylim=(0, 56), ylabel="Temperature (°C)", xlim=(data.dates[0], data.dates[data.end - 1]))
    ax[0].xaxis.set_major_locator(mdates.YearLocator())
    ax[0].xaxis.set_major_formatter(mdates.DateFormatter("%Y"))
    pk = (t.index.hour + 5) % 24
    for months, n, c, ls in (((12, 1, 2), "Dec–Feb", BLACK, "--"), ((3, 4, 5), "Mar–May", GREY, "-"),
                             ((6, 7, 8), "Jun–Aug", BLUE, "-"), ((9, 10, 11), "Sep–Nov", "#6E86BD", "-.")):
        k = t.index.month.isin(months)
        cyc = t[k].groupby(pk[k]).mean()
        ax[1].plot(cyc, color=c, ls=ls, lw=1.1)
        ax[1].text(23.4, cyc.iloc[-1] + {"Mar–May": 1, "Sep–Nov": -1.4}.get(n, 0), n, fontsize=6.2, va="center", color=c)
    ax[1].set(xlabel="Hour of day (Pakistan time, UTC+5)", ylabel="Mean temp. (°C)", xlim=(0, 29), xticks=range(0, 24, 6))
    fig.tight_layout()
    save(fig, "cholistan_overview")

    have = [m for m in ORDER if m in set(s.model)]
    c = s[s.rate == 0].pivot(index="pred_len", columns="model", values="mse_mean")
    e = s[s.rate == 0].pivot(index="pred_len", columns="model", values="mse_seed_sd")
    fig, ax = plt.subplots(figsize=(3.5, 2.3))
    for m in have:
        ax.errorbar(range(4), c[m], yerr=e[m].fillna(0), capsize=2, **STYLE[m])
    label_lines(ax, 3, c.iloc[-1][have].to_dict(), .065, .1)
    ax.set(xticks=range(4), xticklabels=HORIZONS, xlabel="Forecast horizon (hours)", ylabel="Test MSE (scaled)", xlim=(-.2, 4.35), ylim=(0, None))
    save(fig, "clean_mse")

    fig, ax = plt.subplots(2, 2, figsize=(3.5, 3.1), sharex=True, sharey=True)
    for a, h in zip(ax.flat, HORIZONS):
        for m in [m for m in have if m != "Repeat-last"]:
            g = s[(s.model == m) & (s.pred_len == h)].set_index("rate")
            a.errorbar([100 * r for r in g.index], g.rise_pct_mean, yerr=g.rise_pct_seed_sd.fillna(0), capsize=1.5, label=m, **STYLE[m])
        a.set_title(f"{h} h ahead", fontsize=7.5, pad=3)
        a.set_xticks([0, 10, 20, 30])
    fig.supxlabel("Input values missing (%)", fontsize=7.5)
    fig.supylabel("Rise in MSE over clean input (%)", fontsize=7.5)
    fig.tight_layout(pad=.5, rect=(0, 0, 1, .93))
    fig.legend(*ax[0, 0].get_legend_handles_labels(), loc="upper center", ncol=4, frameon=False, handlelength=1.8, columnspacing=.9, fontsize=6)
    save(fig, "missing_rise")

    fig, ax = plt.subplots(1, 2, figsize=(3.5, 1.9), sharey=True)
    for a, h in zip(ax, (96, 720)):
        for m in [m for m in have if m != "Repeat-last"]:
            g = both[(both.pattern == "outage") & (both.model == m) & (both.pred_len == h)].set_index("rate")
            a.errorbar([100 * r for r in g.index], g.rise_pct_mean, yerr=g.rise_pct_mask_sd.fillna(0), capsize=1.5, label=m, **STYLE[m])
        a.set_title(f"{h} h ahead", fontsize=7.5, pad=3)
        a.set(xticks=[0, 10, 20, 30], xlabel="Missing (%)")
    ax[0].set_ylabel("Rise in MSE (%)")
    ax[0].legend(frameon=False, handlelength=2.2)
    fig.tight_layout(pad=.5)
    save(fig, "outage_rise")


def main():
    d = load()
    d.to_csv(CHO / "all_scores.csv", index=False, float_format="%.6f", lineterminator="\n")
    s = summarise(d)
    s.to_csv(CHO / "summary.csv", index=False, float_format="%.6f", lineterminator="\n")
    rows = []
    for h in HORIZONS:
        for other in [m for m in ORDER[1:] if m in set(d.model)]:
            m, lo, hi = block_bootstrap(windows("DLinear", h), windows(other, h))
            rows.append({"pred_len": h, "other": other, "dlinear_minus_other_mse": m, "ci_low": lo, "ci_high": hi})
        if "FEDformer" in set(d.model):
            m, lo, hi = block_bootstrap(windows("DLinear-L96", h), windows("FEDformer", h))
            rows.append({"pred_len": h, "other": "FEDformer (vs DLinear-L96)", "dlinear_minus_other_mse": m, "ci_low": lo, "ci_high": hi})
    pd.DataFrame(rows).to_csv(CHO / "differences.csv", index=False, float_format="%.6f", lineterminator="\n")
    figures(d, s)
    pd.set_option("display.width", 200)
    c = s[(s.rate == 0) & (s.pattern == "random")]
    print(c.pivot(index="model", columns="pred_len", values="mse_mean").round(4))
    print(c.pivot(index="model", columns="pred_len", values="temp_mae_c_mean").round(3))
    print(s[s.rate > 0].pivot(index=["pattern", "model", "rate"], columns="pred_len", values="rise_pct_mean").round(2))
    print(pd.DataFrame(rows).round(4).to_string())


if __name__ == "__main__":
    main()
