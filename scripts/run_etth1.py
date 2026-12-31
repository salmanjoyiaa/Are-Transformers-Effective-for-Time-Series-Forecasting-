"""Phase 1: train DLinear on ETTh1 (4 horizons x 3 seeds) with the official settings.

Each run gets its own folder in runs/etth1/. Finished runs are skipped, so the
script can be stopped and started again. Metrics go to results/etth1/runs.csv.
"""
import argparse
import csv
import json
import os
import platform
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CODE = ROOT / "third_party" / "LTSF-Linear" / "run_longExp.py"
RUNS = ROOT / "runs" / "etth1"
OUT = ROOT / "results" / "etth1"
HORIZONS = (96, 192, 336, 720)
SEEDS = (2021, 2022, 2023)
SEQ_LEN = 336


def run(job):
    horizon, seed, threads = job
    folder = RUNS / f"DLinear_L{SEQ_LEN}_T{horizon}_s{seed}"
    done = folder / "run.json"
    if done.exists():
        return json.loads(done.read_text())
    folder.mkdir(parents=True, exist_ok=True)
    # Same flags as scripts/EXP-LongForecasting/Linear/etth1.sh upstream.
    # --num_workers 0 only changes loading speed on Windows, not the data.
    args = ["--is_training", "1", "--root_path", str(ROOT / "data" / "raw"),
            "--data_path", "ETTh1.csv", "--model_id", f"ETTh1_{SEQ_LEN}_{horizon}",
            "--model", "DLinear", "--data", "ETTh1", "--features", "M",
            "--seq_len", str(SEQ_LEN), "--pred_len", str(horizon), "--enc_in", "7",
            "--des", "Exp", "--itr", "1", "--batch_size", "32", "--learning_rate", "0.005",
            "--num_workers", "0", "--seed", str(seed)]
    env = dict(os.environ, OMP_NUM_THREADS=str(threads), MKL_NUM_THREADS=str(threads),
               PYTHONUTF8="1")
    start = time.time()
    with open(folder / "log.txt", "w", encoding="utf-8") as log:
        code = subprocess.run([sys.executable, "-u", str(CODE), *args], cwd=folder,
                              env=env, stdout=log, stderr=subprocess.STDOUT).returncode
    if code:
        raise RuntimeError(f"{folder.name} failed, see {folder / 'log.txt'}")
    metrics = json.loads((folder / "metrics.json").read_text())
    epochs = (folder / "log.txt").read_text(encoding="utf-8").count("| Train Loss:")
    row = {"model": "DLinear", "dataset": "ETTh1", "seq_len": SEQ_LEN, "pred_len": horizon,
           "seed": seed, "mse": metrics["mse"], "mae": metrics["mae"],
           "test_windows": metrics["test_windows"], "epochs_run": epochs,
           "seconds": round(time.time() - start, 1)}
    done.write_text(json.dumps(row, indent=2))
    print(row, flush=True)
    return row


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--parallel", type=int, default=4)
    p.add_argument("--threads", type=int, default=2, help="CPU threads per run")
    p.add_argument("--horizons", type=int, nargs="+", default=HORIZONS)
    p.add_argument("--seeds", type=int, nargs="+", default=SEEDS)
    a = p.parse_args()
    jobs = [(h, s, a.threads) for h in a.horizons for s in a.seeds]
    with ThreadPoolExecutor(a.parallel) as pool:
        rows = list(pool.map(run, jobs))
    if set(a.horizons) != set(HORIZONS) or set(a.seeds) != set(SEEDS):
        print("partial run: results/etth1/runs.csv not written")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    with open(OUT / "runs.csv", "w", newline="") as f:
        w = csv.DictWriter(f, rows[0].keys(), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    import numpy, pandas, torch
    (OUT / "environment.json").write_text(json.dumps({
        "python": platform.python_version(), "os": platform.platform(),
        "cpu": platform.processor(), "torch": torch.__version__, "numpy": numpy.__version__,
        "pandas": pandas.__version__, "device": "cpu", "threads_per_run": a.threads}, indent=2) + "\n")
    print(f"wrote {OUT / 'runs.csv'}")


if __name__ == "__main__":
    main()
