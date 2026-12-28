"""Data, split and masking checks."""
import json

import numpy as np
import pandas as pd
import pytest

from desert.data import HORIZONS, LABEL_LEN, MASK_SEEDS, MASKS, RATES, ROOT, failure_mask, fill_window, inputs, outage_mask, targets


def test_rows_and_order():
    d = pd.to_datetime(pd.read_csv(ROOT / "data" / "cholistan.csv")["date"])
    assert len(d) == 35064 == (366 + 3 * 365) * 24
    assert (d.diff().dropna() == pd.Timedelta(hours=1)).all()


def test_csv_equals_the_raw_download():
    raw = json.loads((ROOT / "data" / "raw" / "cholistan_open_meteo.json").read_text())["hourly"]
    df = pd.read_csv(ROOT / "data" / "cholistan.csv")
    for c in df.columns[1:]:
        assert np.array_equal(df[c].to_numpy(float), np.array(raw[c], float)), c


@pytest.mark.parametrize("h", HORIZONS)
def test_targets_of_the_three_splits_do_not_overlap(series, h):
    # the same borders as Dataset_Custom: each split's targets start at its own border
    borders = [(336, series.train_end), (series.train_end, series.test_start), (series.test_start, series.end)]
    used = [set(range(a, b)) for a, b in borders]
    assert not (used[0] & used[1] or used[1] & used[2] or used[0] & used[2])
    t = series.target_starts(h)
    assert t[0] == series.test_start and t[-1] + h == series.end


@pytest.mark.parametrize("seq_len", [96, 336])
@pytest.mark.parametrize("h", HORIZONS)
def test_official_loader_gives_the_same_windows(series, seq_len, h):
    """The authors' loader and mine: same scaler, same inputs, same targets."""
    from desert.models import LINEAR, _import_from
    cls = _import_from(LINEAR, "data_provider.data_loader").Dataset_Custom
    ds = cls(str(ROOT / "data"), "test", (seq_len, LABEL_LEN, h), features="M", data_path="cholistan.csv", target="temperature_2m", timeenc=1)
    starts = series.target_starts(h)
    assert len(ds) == len(starts)
    for i in (0, 1234, len(ds) - 1):
        x, y, *_ = ds[i]
        assert np.allclose(x, inputs(series, starts[i:i + 1], seq_len)[0], atol=1e-5)
        assert np.allclose(y[-h:], targets(series, starts[i:i + 1], h)[0], atol=1e-5)


def test_scaler_uses_training_rows_only(series):
    train = series.raw[:series.train_end]
    assert np.allclose(series.mean, train.mean(0)) and np.allclose(series.std, train.std(0))
    assert not np.allclose(series.mean, series.raw.mean(0), rtol=1e-4)


@pytest.mark.parametrize("h", HORIZONS)
def test_same_targets_for_short_and_long_input(series, h):
    s = series.target_starts(h)[::500]
    a, b = inputs(series, s, 96), inputs(series, s, 336)
    assert np.array_equal(a, b[:, -96:])  # both inputs end at the same hour, so the targets are the same


@pytest.mark.parametrize("rate", RATES)
@pytest.mark.parametrize("seed", MASK_SEEDS)
def test_random_mask_rate_within_half_a_point(series, rate, seed):
    m = failure_mask(series, rate, seed)
    assert abs(m[series.test_start - 336:].mean() - rate) < .005


def test_outage_mask_lasts_24_hours_and_is_near_the_rate(series):
    rates = {r: np.mean([outage_mask(series, r, s).mean() for s in MASK_SEEDS]) for r in RATES}
    assert all(abs(v - r) < .02 for r, v in rates.items())
    m = outage_mask(series, .1, 1)[:, 0]
    edge = np.flatnonzero(np.diff(np.concatenate([[0], m.astype(int), [0]])))
    runs = (edge[1::2] - edge[::2])[1:-1]
    assert runs.min() >= 24


@pytest.mark.parametrize("kind", MASKS)
def test_mask_is_repeatable_nested_and_shared(series, kind):
    f = MASKS[kind]
    a, b, c = (f(series, r, 1) for r in (.1, .2, .3))
    assert np.array_equal(b, f(series, .2, 1))
    assert not (a & ~b).any() and not (b & ~c).any()
    s = series.target_starts(96)[:1]  # the last 96 hours are damaged in the same way for both input lengths
    idx96, idx336 = s[:, None] + np.arange(-96, 0), s[:, None] + np.arange(-336, 0)
    assert np.array_equal(b[idx96], b[idx336][:, -96:])


@pytest.mark.parametrize("kind", MASKS)
@pytest.mark.parametrize("rate", RATES)
def test_filling(series, kind, rate):
    s = series.target_starts(720)[::300]
    lost = MASKS[kind](series, rate, 2)
    before = targets(series, s, 720).copy()
    x, clean = inputs(series, s, 336, lost), inputs(series, s, 336)
    assert np.isfinite(x).all()
    seen = ~lost[s[:, None] + np.arange(-336, 0)]
    assert np.array_equal(x[seen], clean[seen])  # readings that survived are not touched
    assert np.array_equal(before, targets(series, s, 720))  # the answers never change
    if rate == 0:
        assert np.array_equal(x, clean)


def test_fill_examples():
    x = np.array([[1.], [9.], [3.], [9.], [9.]])
    lost = np.array([[False], [True], [False], [True], [True]])
    assert fill_window(x, lost).ravel().tolist() == [1, 2, 3, 3, 3]
    assert fill_window(x, np.ones((5, 1), bool)).ravel().tolist() == [0] * 5
