"""Phase 3: train FEDformer-f with the authors' run.py, on a GPU.

Settings: the authors' defaults for their Weather dataset (look-back 96, label 48, batch 32,
learning rate 0.0001, d_model 512, 64 random Fourier modes). Nothing was tuned.
--amp uses the authors' mixed-precision option (about 1.6 times faster on a T4) with a loss scaler
that can handle FEDformer's complex weights. One seed was run both ways as a check.
Finished runs are skipped, so the script can resume after Colab disconnects.
After each Cholistan run it also runs scripts/evaluate_cholistan.py, so the scores are saved.
"""
import argparse
import json
import os
import runpy
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
FED = ROOT / "third_party" / "LTSF-Linear" / "FEDformer"
DATA = {"cholistan": (f"--root_path {ROOT / 'data'} --data_path cholistan.csv --data custom --target temperature_2m", 5),
        "etth1": (f"--root_path {ROOT / 'data' / 'raw'} --data_path ETTh1.csv --data ETTh1", 7)}


def child(dataset, horizon, seed, amp):
    """Run the authors' run.py in this process, with the faster (identical) Fourier layers."""
    from desert import models
    sys.path.insert(0, str(FED))
    from layers import FourierCorrelation as fc
    fc.FourierBlock.forward = models._fast_block
    fc.FourierCrossAttention.forward = models._fast_cross
    if amp:
        import torch
        torch.cuda.amp.GradScaler = models.ComplexSafeScaler
    paths, c = DATA[dataset]
    sys.argv = ["run.py"] + (
        f"--is_training 1 {paths} --task_id {dataset} --model FEDformer --features M --seq_len 96 --label_len 48 "
        f"--pred_len {horizon} --e_layers 2 --d_layers 1 --factor 3 --enc_in {c} --dec_in {c} --c_out {c} --des Exp "
        f"--d_model 512 --itr 1 --num_workers 0 --seed {seed}").split() + (["--use_amp"] if amp else [])
    runpy.run_path(str(FED / "run.py"), run_name="__main__")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dataset", default="cholistan", choices=DATA)
    p.add_argument("--jobs", nargs="+", help="horizon:seed pairs, for example 96:2021")
    p.add_argument("--child", action="store_true")
    p.add_argument("--amp", action="store_true")
    a = p.parse_args()
    jobs = [tuple(map(int, j.split(":"))) for j in a.jobs]
    if a.child:
        return child(a.dataset, *jobs[0], a.amp)
    for horizon, seed in jobs:
        folder = ROOT / "runs" / a.dataset / f"FEDformer_L96_T{horizon}_s{seed}"
        if not (folder / "metrics.json").exists():
            folder.mkdir(parents=True, exist_ok=True)
            start = time.time()
            with open(folder / "log.txt", "w") as log:
                subprocess.run([sys.executable, "-u", __file__, "--child", "--dataset", a.dataset, "--jobs",
                                f"{horizon}:{seed}", *(["--amp"] if a.amp else [])], cwd=folder, stdout=log, stderr=subprocess.STDOUT, check=True,
                               env=dict(os.environ, PYTHONUTF8="1"))
            (folder / "seconds.txt").write_text(f"{time.time() - start:.0f}\n")
        print(folder.name, json.loads((folder / "metrics.json").read_text()), flush=True)
        if a.dataset == "cholistan":
            subprocess.run([sys.executable, str(ROOT / "scripts" / "evaluate_cholistan.py"), "--models", "FEDformer",
                            "--horizons", str(horizon), "--seeds", str(seed)], check=True)


if __name__ == "__main__":
    main()
