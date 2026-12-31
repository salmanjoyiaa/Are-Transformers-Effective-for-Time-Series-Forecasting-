"""The sentences about who wins must stay true if results change."""
import json

import pandas as pd

from desert.data import HORIZONS, ROOT

CHO = ROOT / "results" / "cholistan"
S = pd.read_csv(CHO / "summary.csv").set_index(["pattern", "model", "pred_len", "rate"])
D = pd.read_csv(CHO / "differences.csv").set_index(["other", "pred_len"])
TRAINED = ("DLinear", "DLinear-L96", "FEDformer")
OTHERS = ("DLinear-L96", "FEDformer", "Seasonal-naive", "Repeat-last")


def clear(other, h):
    return D.ci_low[other, h] * D.ci_high[other, h] > 0


def test_dlinear_has_the_lowest_mse_in_all_three_tests():
    for p, r in (("random", 0), ("random", .3), ("outage", .3)):
        for h in HORIZONS:
            assert all(S.mse_mean[p, "DLinear", h, r] < S.mse_mean[p, m, h, r] for m in OTHERS)


def test_only_336_hours_is_clear_against_fedformer():
    assert [h for h in HORIZONS if clear("FEDformer", h)] == [336]


def test_equal_input_has_no_clear_winner_and_longer_input_helps():
    assert not any(clear("FEDformer (vs DLinear-L96)", h) for h in HORIZONS)
    assert all(clear("DLinear-L96", h) and D.ci_high["DLinear-L96", h] < 0 for h in HORIZONS)


def test_fedformer_is_best_on_temperature():
    for h in HORIZONS:
        t = {m: S.temp_mae_c_mean["random", m, h, 0] for m in ("DLinear", *OTHERS)}
        assert min(t, key=t.get) == "FEDformer"
    assert S.temp_mae_c_mean["random", "Seasonal-naive", 96, 0] < S.temp_mae_c_mean["random", "DLinear", 96, 0]


def test_random_gaps_cost_less_than_one_percent_and_outages_much_more():
    for m in TRAINED:
        for h in HORIZONS:
            assert abs(S.rise_pct_mean["random", m, h, .3]) < 1 < 10 < S.rise_pct_mean["outage", m, h, .3]


def test_sentences_on_the_new_slides():
    data = json.loads((ROOT / "results" / "deck_data.json").read_text(encoding="utf-8"))
    longer = [d for d in data["differences"] if d["other"] == "DLinear-L96"]
    assert len(longer) == 4 and all(d["ci_high"] < 0 for d in longer)  # "14 days of input beat 4 days"
    t, wind = data["future"], data["signals"]["wind_speed_10m"][336:]
    fall = max(range(1, 96), key=lambda i: t[i - 1] - t[i])
    assert fall in (18, 19, 20) and 3.5 <= t[fall - 1] - t[fall] < 4.5  # "the first evening ... about 4 degrees colder in one hour"
    assert max(wind[fall - 1:fall + 2]) > 30  # "a strong wind comes"
    p = data["parameters"]
    assert round(p["FEDformer"] / p["DLinear"]) == 252


def test_laptop_only_talk():
    """Sentences of the talk that compare DLinear (14 days) with the 4-day version and the simple guesses."""
    for h in HORIZONS:
        assert .30 <= 1 - S.mse_mean["random", "DLinear", h, 0] / S.mse_mean["random", "Seasonal-naive", h, 0] < .33  # "about 30% less error"
        assert all(clear(o, h) and D.ci_high[o, h] < 0 for o in ("DLinear-L96", "Seasonal-naive", "Repeat-last"))
        for p, r in (("random", 0), ("random", .3), ("outage", .3)):
            assert S.mse_mean[p, "DLinear-L96", h, r] > S.mse_mean[p, "DLinear", h, r]  # "more error everywhere"
        a, b = (S.temp_mae_c_mean["random", m, h, 0] for m in ("DLinear", "Seasonal-naive"))
        assert abs(a / b - 1) < .05  # "for temperature alone, copying yesterday is just as good"
        assert S.rise_pct_mean["outage", "DLinear-L96", h, .3] > S.rise_pct_mean["outage", "DLinear", h, .3]
    v = pd.read_csv(CHO / "all_scores.csv").query("rate == 0 and pattern == 'random'").groupby(["pred_len", "model"]).mean(numeric_only=True)
    gain = {h: (v.loc[h, "Seasonal-naive"] - v.loc[h, "DLinear"]).filter(like="mse_").sort_values(ascending=False) for h in HORIZONS}
    assert all(list(g.index[:2]) == ["mse_wind_speed_10m", "mse_relative_humidity_2m"] for g in gain.values())  # "mostly on wind and humidity"


def test_the_papers_own_numbers():
    p = pd.read_csv(ROOT / "results" / "paper_table2_etth1.csv").pivot(index="pred_len", columns="model", values="mse")
    assert (p.DLinear < p.FEDformer).all()  # "the tiny model wins in all four rows"
    assert round(100 * (1 - p.DLinear[720] / p.FEDformer[720])) == 7  # "about 7 percent lower"


def test_each_laptop_training_took_five_minutes_or_less():
    for f in (ROOT / "runs" / "cholistan").glob("DLinear_*/log.txt"):
        assert sum(float(x.split()[-1]) for x in f.read_text(encoding="utf-8").splitlines() if "cost time" in x) <= 300
