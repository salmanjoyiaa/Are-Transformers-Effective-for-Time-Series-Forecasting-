"""Phase 3: train DLinear (L=336, and the L=96 control) on Cholistan with the authors' code.

Recipe: the authors' own script for their Weather dataset (batch 16, learning rate 0.0001).
It was fixed before any Cholistan result was seen. Nothing was tuned. Finished runs are skipped.
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from desert.data import HORIZONS, SEEDS  # noqa: E402

RUNS = ROOT / "runs" / "cholistan"


def run(job):
    seq_len, horizon, seed = job
    folder = RUNS / f"DLinear_L{seq_len}_T{horizon}_s{seed}"
    if (folder / "metrics.json").exists():
        return
    folder.mkdir(parents=True, exist_ok=True)
    args = (f"--is_training 1 --data_path cholistan.csv --model_id cholistan --model DLinear --data custom "
            f"--features M --target temperature_2m --seq_len {seq_len} --pred_len {horizon} --enc_in 5 --des Exp "
            f"--itr 1 --batch_size 16 --learning_rate 0.0001 --num_workers 0 --seed {seed}").split()
    env = dict(os.environ, OMP_NUM_THREADS="2", MKL_NUM_THREADS="2", PYTHONUTF8="1")
    with open(folder / "log.txt", "w", encoding="utf-8") as log:
        subprocess.run([sys.executable, "-u", str(ROOT / "third_party" / "LTSF-Linear" / "run_longExp.py"),
                        "--root_path", str(ROOT / "data"), *args], cwd=folder, env=env, stdout=log,
                       stderr=subprocess.STDOUT, check=True)
    print(folder.name, json.loads((folder / "metrics.json").read_text()), flush=True)


if __name__ == "__main__":
    jobs = [(q, h, s) for h in HORIZONS for q in (336, 96) for s in SEEDS]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(run, jobs))
