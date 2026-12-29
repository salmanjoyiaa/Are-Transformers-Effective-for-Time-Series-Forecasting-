"""The sentences about who wins must stay true if results change."""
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
