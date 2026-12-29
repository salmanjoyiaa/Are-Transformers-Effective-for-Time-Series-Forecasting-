"""The score files are complete and agree with the authors' own test loop."""
import json

import pandas as pd
import pytest

from desert.data import HORIZONS, ROOT, SEEDS

SCORES = ROOT / "results" / "cholistan" / "scores"
RUNS = [(m, h, s, p) for m in ("Repeat-last", "Seasonal-naive", "DLinear", "DLinear-L96", "FEDformer") for h in HORIZONS
        for s in ((None,) if m in ("Repeat-last", "Seasonal-naive") else SEEDS) for p in ("random", "outage")]


# The Colab session ended before these two runs finished (docs/DECISIONS.md, D32). The paper and slides say so.
UNFINISHED = {("FEDformer", 336, 2023), ("FEDformer", 720, 2023)}


@pytest.mark.parametrize("m,h,s,p", RUNS)
def test_score_file(m, h, s, p):
    name = f"{m}_T{h}" + (f"_s{s}" if s else "") + ("" if p == "random" else "_outage")
    if (m, h, s) in UNFINISHED and not (SCORES / f"{name}.json").exists():
        pytest.xfail("training run not finished")
    rows = json.loads((SCORES / f"{name}.json").read_text())
    assert len(rows) == 10 and {r["test_windows"] for r in rows} == {7012 - h + 1}
    if s:
        assert abs(rows[0]["mse"] - rows[0]["official_mse"]) < 1e-3


def test_clean_scores_do_not_depend_on_the_pattern():
    d = pd.read_csv(ROOT / "results" / "cholistan" / "all_scores.csv")
    c = d[d.rate == 0].pivot_table(index=["model", "pred_len", "model_seed"], columns="pattern", values="mse")
    assert (c["random"] - c["outage"]).abs().max() < 1e-6
