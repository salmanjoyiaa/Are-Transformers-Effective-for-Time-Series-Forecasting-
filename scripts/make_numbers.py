"""Collect every number used in the paper, slides, script and Q&A in results/numbers.json.

Keys look like mse.DLinear.96 or rise.random.FEDformer.720.30. Values are ready-to-print strings.
"""
import json
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "results"
H = (96, 192, 336, 720)


def signed(v, k=1):
    s = f"{abs(v):.{k}f}"
    return ("" if float(s) == 0 else "+" if v > 0 else "-") + s


def collect():
    n = {}
    for r in pd.read_csv(RES / "etth1" / "comparison.csv").to_dict("records"):
        h = r["pred_len"]
        n[f"etth1.paper.{h}"], n[f"etth1.papermae.{h}"] = f"{r['paper_mse']:.3f}", f"{r['paper_mae']:.3f}"
        n[f"etth1.mse.{h}"], n[f"etth1.sd.{h}"] = f"{r['my_mse_mean']:.3f}", f"{r['my_mse_std']:.3f}"
        n[f"etth1.mae.{h}"], n[f"etth1.diff.{h}"] = f"{r['my_mae_mean']:.3f}", signed(r["mse_diff_pct"])
    for r in pd.read_csv(RES / "etth1" / "diagnosis_summary.csv").to_dict("records"):
        k = f"etth1.{r['recipe']}"
        n[f"{k}.mse.{r['pred_len']}"], n[f"{k}.sd.{r['pred_len']}"] = f"{r['mse_mean']:.3f}", f"{r['mse_std']:.3f}"
        n[f"{k}.diff.{r['pred_len']}"], n[f"{k}.lastdiff.{r['pred_len']}"] = signed(r["diff_pct"]), signed(r["last_epoch_diff_pct"])
    for r in pd.read_csv(RES / "paper_table2_etth1.csv").to_dict("records"):
        n[f"paper.{r['model']}.{r['pred_len']}"] = f"{r['mse']:.3f}"
    s = pd.read_csv(RES / "cholistan" / "summary.csv")
    for r in s.to_dict("records"):
        m, h, p = r["model"], r["pred_len"], round(100 * r["rate"])
        if p == 0 and r["pattern"] == "random":
            n[f"seeds.{m}.{h}"] = str(int(r["n_model_seeds"]))
            for name, col, k in (("mse", "mse", 3), ("mae", "mae", 3), ("temp", "temp_mae_c", 2)):
                n[f"{name}.{m}.{h}"] = f"{r[col + '_mean']:.{k}f}"
                if pd.notna(r[col + "_seed_sd"]):
                    n[f"{name}sd.{m}.{h}"] = f"{r[col + '_seed_sd']:.{k}f}"
        elif p:
            n[f"rise.{r['pattern']}.{m}.{h}.{p}"] = signed(r["rise_pct_mean"])
            n[f"risemse.{r['pattern']}.{m}.{h}.{p}"] = f"{r['mse_mean']:.3f}"
            n[f"risetemp.{r['pattern']}.{m}.{h}.{p}"] = f"{r['temp_mae_c_mean']:.2f}"
            n[f"risemasksd.{r['pattern']}.{m}.{h}.{p}"] = f"{r['rise_pct_mask_sd']:.1f}"
            if pd.notna(r["rise_pct_seed_sd"]):
                n[f"riseseedsd.{r['pattern']}.{m}.{h}.{p}"] = f"{r['rise_pct_seed_sd']:.1f}"
    clean = s[(s.rate == 0) & (s.pattern == "random")].set_index(["model", "pred_len"]).mse_mean
    for a in clean.index.levels[0]:
        for b in clean.index.levels[0]:
            for h in H:
                if a != b:
                    n[f"gap.{a}.{b}.{h}"] = signed(100 * (clean[a, h] / clean[b, h] - 1))  # a compared with b, in %
    for r in pd.read_csv(RES / "cholistan" / "differences.csv").to_dict("records"):
        other = r["other"].replace("FEDformer (vs DLinear-L96)", "L96-FEDformer")
        k = f"diff.{other}.{r['pred_len']}"
        n[k], n[k + ".lo"], n[k + ".hi"] = (signed(r[c], 3) for c in ("dlinear_minus_other_mse", "ci_low", "ci_high"))
    a = pd.read_csv(RES / "cholistan" / "all_scores.csv")
    a = a[(a.rate == 0) & (a.pattern == "random")].groupby(["model", "pred_len"]).mean(numeric_only=True)
    for (m, h), r in a.iterrows():
        for c in [c for c in a.columns if c.startswith("mse_")]:
            n[f"var.{c[4:]}.{m}.{h}"] = f"{r[c]:.3f}"
        n[f"windows.{h}"] = f"{int(r.test_windows):,}"
    d = json.loads((RES / "cholistan" / "data_report.json").read_text(encoding="utf-8"))
    n["rows"], n["tmin"], n["tmax"] = f"{d['rows']:,}", f"{d['min']['temperature_2m']:.1f}", f"{d['max']['temperature_2m']:.1f}"
    n["tmin0"], n["tmax0"] = f"{d['min']['temperature_2m']:.0f}", f"{d['max']['temperature_2m']:.0f}"
    n["grid.lat"], n["grid.lon"] = f"{d['grid_latitude']:.2f}", f"{d['grid_longitude']:.2f}"
    deck = json.loads((RES / "deck_data.json").read_text())
    p = deck["parameters"]
    miss = [abs(a - b) for a, b in zip(deck["dlinear"], deck["future"])]
    n["example.miss"] = f"{sum(miss) / len(miss):.1f}"  # the test case shown in the live scene
    n["test.miss"] = f"{float(n['temp.DLinear.96']):.1f}"
    n["params.DLinear"], n["params.FEDformer"] = f"{p['DLinear']:,}", f"{p['FEDformer']:,}"
    n["params.FEDformer.m"], n["params.ratio"] = f"{p['FEDformer'] / 1e6:.1f}", f"{p['FEDformer'] / p['DLinear']:.0f}"
    f = RES / "cholistan" / "precision_check.json"
    if f.exists():
        q = json.loads(f.read_text())
        n["amp.mse"], n["fp32.mse"], n["amp.diff"] = f"{q['mixed']['mse']:.4f}", f"{q['full']['mse']:.4f}", signed(100 * (q["mixed"]["mse"] / q["full"]["mse"] - 1))
    return n


def fill(text, numbers, minus="−"):
    """Replace {{key}} by its value, and {{abs:key}} by the value without its sign. An unknown key stops the build."""
    return re.sub(r"\{\{([^}]+)\}\}", lambda m: numbers[m[1].removeprefix("abs:")].lstrip("+-" if m[1].startswith("abs:") else "").replace("-", minus), text)


if __name__ == "__main__":
    n = collect()
    (RES / "numbers.json").write_text(json.dumps(n, indent=0, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
    print(len(n), "numbers")
