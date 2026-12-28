"""Why do some ETTh1 results differ from the paper? Diagnostic runs only.

Runs the authors' run_longExp.py under three recipes, then writes
results/etth1/diagnosis_runs.csv and diagnosis_summary.csv.
These numbers never replace the main results in runs.csv.

  current    batch 32, lr 0.005, default random init (the authors' script today)
  uniform    same, but all weights start at 1/L
  original   batch 8, lr 0.0001, weights start at 1/L (authors' code before 15 Aug 2022)
"""
import os

os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("MKL_NUM_THREADS", "2")

import contextlib
import json
import re
import runpy
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
CODE = ROOT / "third_party" / "LTSF-Linear"
RES = ROOT / "results" / "etth1"
L = 336
HORIZONS = (96, 192, 336, 720)
RECIPES = {"current": (32, 0.005, False, range(2021, 2029)),
           "uniform": (32, 0.005, True, range(2021, 2024)),
           "original": (8, 0.0001, True, range(2021, 2024))}


def run(job):
    recipe, horizon, seed = job
    batch, lr, uniform, _ = RECIPES[recipe]
    folder = ROOT / "runs" / "etth1_diagnosis" / f"{recipe}_T{horizon}_s{seed}"
    folder.mkdir(parents=True, exist_ok=True)
    if not (folder / "done").exists():
        import torch
        torch.set_num_threads(2)
        sys.path.insert(0, str(CODE))
        from models import DLinear
        original_init = DLinear.Model.__init__

        def init(self, configs):
            original_init(self, configs)
            if uniform:
                for layer in (self.Linear_Seasonal, self.Linear_Trend):
                    layer.weight = torch.nn.Parameter(torch.ones_like(layer.weight) / configs.seq_len)

        sys.argv = ["run_longExp.py"] + (
            f"--is_training 1 --data_path ETTh1.csv --model_id ETTh1_{L}_{horizon} --model DLinear --data ETTh1 "
            f"--features M --seq_len {L} --pred_len {horizon} --enc_in 7 --des Exp --itr 1 --batch_size {batch} "
            f"--learning_rate {lr} --num_workers 0 --seed {seed}").split() + ["--root_path", str(ROOT / "data" / "raw")]
        os.chdir(folder)
        DLinear.Model.__init__ = init
        try:
            with open("log.txt", "w", encoding="utf-8") as f, contextlib.redirect_stdout(f):
                runpy.run_path(str(CODE / "run_longExp.py"), run_name="__main__")
        finally:
            DLinear.Model.__init__ = original_init
            os.chdir(ROOT)
        (folder / "done").touch()
    m = json.loads((folder / "metrics.json").read_text())
    ep = re.findall(r"Vali Loss: ([\d.]+) Test Loss: ([\d.]+)", (folder / "log.txt").read_text(encoding="utf-8"))
    val, test = np.array(ep, float).T
    return {"recipe": recipe, "pred_len": horizon, "seed": seed, "mse": m["mse"], "mae": m["mae"],
            "epochs_run": len(val), "saved_epoch": int(val.argmin()) + 1,
            "last_epoch_test_loss": test[-1]}


def main():
    jobs = [(r, h, s) for r in RECIPES for h in HORIZONS for s in RECIPES[r][3]]
    with ProcessPoolExecutor(5) as pool:
        d = pd.DataFrame(pool.map(run, jobs))
    d.to_csv(RES / "diagnosis_runs.csv", index=False, lineterminator="\n")
    main_runs = pd.read_csv(RES / "runs.csv")
    j = d[d.recipe == "current"].merge(main_runs, on=["pred_len", "seed"])
    print(f"max |MSE difference| from main runs, same seeds (n={len(j)}): {(j.mse_x - j.mse_y).abs().max():.2e}")
    paper = pd.read_csv(ROOT / "results" / "paper_table2_etth1.csv").query("model == 'DLinear'").set_index("pred_len")["mse"]
    s = d.groupby(["recipe", "pred_len"]).agg(
        n=("mse", "size"), mse_mean=("mse", "mean"), mse_std=("mse", "std"), mse_min=("mse", "min"),
        mse_max=("mse", "max"), saved_epoch_median=("saved_epoch", "median"),
        last_epoch_mean=("last_epoch_test_loss", "mean")).reset_index()
    s.insert(2, "paper_mse", s.pred_len.map(paper))
    s["diff_pct"] = 100 * (s.mse_mean / s.paper_mse - 1)
    s["last_epoch_diff_pct"] = 100 * (s.last_epoch_mean / s.paper_mse - 1)
    s.to_csv(RES / "diagnosis_summary.csv", index=False, float_format="%.6f", lineterminator="\n")
    print(s.round(4).to_string(index=False))


if __name__ == "__main__":
    main()
