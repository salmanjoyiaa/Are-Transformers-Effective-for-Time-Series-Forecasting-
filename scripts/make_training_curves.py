"""Read the training logs in runs/cholistan and save the loss after every epoch.

Writes results/cholistan/training_curves.json. The runs/ folder is not in the repository; this file is.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LINE = re.compile(r"^Epoch: (\d+), Steps: \d+ \| Train Loss: ([\d.]+) Vali Loss: ([\d.]+)", re.M)

out = []
for log in sorted((ROOT / "runs" / "cholistan").glob("*/log.txt")):
    name, look_back, horizon, seed = re.match(r"(\w+)_L(\d+)_T(\d+)_s(\d+)", log.parent.name).groups()
    if not (log.parent / "metrics.json").exists():
        continue  # unfinished run
    rows = LINE.findall(log.read_text(encoding="utf-8", errors="replace"))
    val = [float(r[2]) for r in rows]
    out.append({"model": name, "seq_len": int(look_back), "pred_len": int(horizon), "model_seed": int(seed),
                "train_loss": [float(r[1]) for r in rows], "val_loss": val, "saved_epoch": val.index(min(val)) + 1})
(ROOT / "results" / "cholistan" / "training_curves.json").write_text(json.dumps(out, indent=0) + "\n", newline="\n")
print(len(out), "runs; epochs", sorted({len(r["val_loss"]) for r in out}))
