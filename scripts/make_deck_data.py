"""Collect everything the slides draw into results/deck_data.json. No number is typed by hand.

Needs the trained models in runs/ for the example forecast, so it is run once after training;
the slides themselves are built from the saved JSON.
"""
import base64
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "scripts"))
from desert import models  # noqa: E402
from desert.data import HORIZONS, LABEL_LEN, RATES, Series, failure_mask, inputs, outage_mask, targets  # noqa: E402
from evaluate_cholistan import checkpoint  # noqa: E402

RES = ROOT / "results"
H, L = 96, 336


def pick_window(series):
    """The example: starts at midnight in Pakistan, and its error is the median one for DLinear."""
    e = np.mean([np.load(RES / "cholistan" / "scores" / f"DLinear_T{H}_s{s}_windows.npy") for s in (2021, 2022, 2023)], 0)
    starts = series.target_starts(H)
    midnight = np.flatnonzero(series.dates.dt.hour.to_numpy()[starts] == 19)
    order = midnight[np.argsort(e[midnight])]
    return int(starts[order[len(order) // 2]])


def live_model(s, k, net):
    """Weights and test temperatures for the model that runs inside the last slide."""
    b64 = lambda t: base64.b64encode(t.detach().numpy().astype("<f4").tobytes()).decode()  # noqa: E731
    first = s.test_start - L
    f = RES / "cholistan" / "fedformer_live.json"
    out = {"model": "DLinear, 336 h input, 96 h forecast, seed 2021", "mean": s.mean[k], "std": s.std[k], "look_back": L, "horizon": H,
           "first_hour_utc": str(s.dates[first]), "temperature": s.raw[first:, k].tolist(),
           "trend_w": b64(net.Linear_Trend.weight), "trend_b": b64(net.Linear_Trend.bias),
           "rest_w": b64(net.Linear_Seasonal.weight), "rest_b": b64(net.Linear_Seasonal.bias),
           "fedformer": json.loads(f.read_text()) if f.exists() else []}
    (RES / "live_model.json").write_text(json.dumps(out) + "\n", newline="\n")


def main():
    s = Series()
    k = s.columns.index("temperature_2m")
    deg = lambda z: z * s.std[k] + s.mean[k]  # noqa: E731
    r = lambda a, n=2: np.round(np.asarray(a, float), n).tolist()  # noqa: E731
    w = np.array([pick_window(s)])
    out = {"window": {"first_forecast_hour_utc": str(s.dates[w[0]]), "rule": pick_window.__doc__.strip()}}
    x, y = inputs(s, w, L), targets(s, w, H)
    out["past"], out["future"] = r(deg(x[0, :, k])), r(deg(y[0, :, k]))

    net = models._import_from(models.LINEAR, "models.DLinear").Model(models.argparse.Namespace(seq_len=L, pred_len=H, individual=False, enc_in=5))
    net.load_state_dict(torch.load(checkpoint("DLinear", H, 2021)[0], weights_only=True))
    with torch.no_grad():
        rem, trend = net.decompsition(torch.from_numpy(x))
        out["trend"], out["remainder"] = r(deg(trend[0, :, k])), r(rem[0, :, k] * s.std[k])
        out["trend_forecast"] = r(deg(net.Linear_Trend(trend[0, :, k])))
        out["remainder_forecast"] = r(net.Linear_Seasonal(rem[0, :, k]) * s.std[k])
        out["dlinear"] = r(deg(net(torch.from_numpy(x))[0, :, k]))
    short = models.dlinear(checkpoint("DLinear-L96", H, 2021)[0], 96, H, 5)  # slide 3: a sliding 4-day window
    out["slide3"] = [{"at": q, "forecast": r(deg(short(inputs(s, w - L + 96 + q, 96), None)[0, :, k]))} for q in (0, 120, 240)]
    f = RES / "cholistan" / "fedformer_example.json"
    out["fedformer"] = json.loads(f.read_text())["forecast"] if f.exists() else None

    u = np.random.default_rng(1).random(s.z.shape)[w[0] - L:w[0], k]
    out["lost_at"] = {str(int(100 * q)): np.flatnonzero(u < q).tolist() for q in RATES[1:]}
    assert (failure_mask(s, .3, 1)[w[0] - L:w[0], k] == (u < .3)).all()

    out["outage_at"] = np.flatnonzero(outage_mask(s, .3, 2)[w[0] - L:w[0], k]).tolist()

    t = pd.Series(s.raw[:, k], index=s.dates + pd.Timedelta(hours=5))  # Pakistan time
    y23 = t["2023-01-01":"2023-12-31"]
    grid = y23.groupby([y23.index.day_of_year, y23.index.hour]).mean().unstack()
    out["heatmap_2023"] = [[None if np.isnan(v) else round(v, 1) for v in row] for row in grid.to_numpy()]
    daily = pd.Series(s.raw[:, k], index=s.dates).resample("D").mean()
    out["daily"], out["split"] = r(daily, 1), [s.train_end / s.end, s.test_start / s.end]
    dunes = {"jan": "2022-01-08", "apr": "2022-04-05", "jul": "2022-07-04", "oct": "2022-10-10"}
    out["dunes"] = {n: r(t[d:].iloc[:432], 1) for n, d in dunes.items()}

    sm = pd.read_csv(RES / "cholistan" / "summary.csv")
    out["summary"] = json.loads(sm.to_json(orient="records"))
    out["differences"] = json.loads(pd.read_csv(RES / "cholistan" / "differences.csv").to_json(orient="records"))
    scores = pd.read_csv(RES / "cholistan" / "all_scores.csv").query("rate == 0 and pattern == 'random'")
    cols = [f"mse_{c}" for c in s.columns]
    out["per_variable"] = json.loads(scores.groupby(["model", "pred_len"])[cols].mean().reset_index().to_json(orient="records"))
    out["etth1_main"] = json.loads(pd.read_csv(RES / "etth1" / "comparison.csv").to_json(orient="records"))
    out["etth1_recipes"] = json.loads(pd.read_csv(RES / "etth1" / "diagnosis_summary.csv").to_json(orient="records"))
    out["report"] = json.loads((RES / "cholistan" / "data_report.json").read_text(encoding="utf-8"))
    import contextlib
    import io
    with contextlib.redirect_stdout(io.StringIO()):
        fed = models._import_from(models.FED, "models.FEDformer").Model(models.fedformer_config(H, 5))
    out["parameters"] = {"DLinear": sum(p.numel() for p in net.parameters()),
                         "FEDformer": sum(p.numel() for p in fed.parameters() if p.requires_grad)}
    out["paper_etth1"] = json.loads(pd.read_csv(RES / "paper_table2_etth1.csv").to_json(orient="records"))
    out["curves"] = [c for c in json.loads((RES / "cholistan" / "training_curves.json").read_text()) if c["pred_len"] == H]
    i = np.arange(w[0] - L, w[0] + H)
    out["signals"] = {c: r(s.raw[i, j], 1) for j, c in enumerate(s.columns)}  # 18 days of all five variables
    live_model(s, k, net)
    (RES / "deck_data.json").write_text(json.dumps(out) + "\n", newline="\n")
    print(out["window"], out["parameters"], (RES / "deck_data.json").stat().st_size)


if __name__ == "__main__":
    main()
