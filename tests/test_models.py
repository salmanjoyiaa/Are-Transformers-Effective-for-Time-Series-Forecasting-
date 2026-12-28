"""No model may use a value it should not see. FEDformer is slow on a CPU, so it runs on a few windows."""
import copy

import numpy as np
import pytest
import torch

from desert import models
from desert.data import HORIZONS, MASK_SEEDS, failure_mask, inputs, score, targets

LONG = {"DLinear": 336}


def make(name, h, series, checkpoint=None):
    torch.manual_seed(0), np.random.seed(0)
    if name == "Repeat-last":
        return models.repeat_last(h)
    if name == "Seasonal-naive":
        return models.seasonal_naive(h)
    if name == "FEDformer":
        return models.fedformer(checkpoint, h, series)
    return models.dlinear(checkpoint, LONG.get(name, 96), h, len(series.columns))


NAMES = ["Repeat-last", "Seasonal-naive", "DLinear", "DLinear-L96", "FEDformer"]


@pytest.mark.parametrize("name", NAMES)
@pytest.mark.parametrize("h", HORIZONS)
def test_hidden_values_change_nothing(series, name, h):
    """Rewrite everything outside the input window and every lost reading: forecasts must stay equal."""
    seq_len, start = LONG.get(name, 96), series.target_starts(h)[[1000]]
    lost, predict = failure_mask(series, .3, 1), make(name, h, series)
    base = predict(inputs(series, start, seq_len, lost), start)
    other = copy.copy(series)
    other.z = series.z.copy()
    a, b = start[0] - seq_len, start[0]
    other.z[:a] = 77
    other.z[b:] = -55  # the future, including the FEDformer decoder period
    other.z[a:b][lost[a:b]] = 1e6
    if name == "FEDformer":  # its decoder reads the series object only for calendar features
        predict = make(name, h, other)
    assert np.array_equal(base, predict(inputs(other, start, seq_len, lost), start))
    assert not np.array_equal(targets(series, start, h), targets(other, start, h))


@pytest.mark.parametrize("name", NAMES)
def test_input_does_matter(series, name):
    """The opposite check: changing a visible value must change the forecast."""
    start = series.target_starts(96)[[1000]]
    predict, x = make(name, 96, series), inputs(series, start, LONG.get(name, 96))
    y = x.copy()
    y[:, -1] += 1
    assert not np.allclose(predict(x, start), predict(y, start))


@pytest.mark.parametrize("name", ["Repeat-last", "Seasonal-naive", "DLinear"])
def test_zero_missing_equals_clean(series, name):
    predict, L = make(name, 96, series), LONG.get(name, 96)
    assert score(series, predict, L, 96) == score(series, predict, L, 96, failure_mask(series, 0, 1))


def test_every_model_gets_the_same_damaged_values(series):
    """Record what each model receives: the last 96 hours must be damaged at the same places."""
    start = series.target_starts(96)[:64]
    for m in MASK_SEEDS:
        lost = failure_mask(series, .2, m)
        short, long = inputs(series, start, 96, lost), inputs(series, start, 336, lost)
        seen = ~lost[start[:, None] + np.arange(-96, 0)]
        assert np.array_equal(short[seen], long[:, -96:][seen])
        assert np.allclose(short[:, 1:-1], long[:, -96:][:, 1:-1], atol=5) and np.isfinite(short).all()


def test_baselines_by_hand():
    x = np.arange(96, dtype=np.float32)[None, :, None]
    assert (models.repeat_last(5)(x, None) == 95).all()
    assert models.seasonal_naive(30)(x, None).ravel().tolist() == [*range(72, 96), *range(72, 78)]


def test_scaler_for_mixed_precision_matches_plain_training():
    """Same updates with and without loss scaling, with real and complex weights; bad steps are skipped."""
    out = []
    for scaled in (False, True):
        torch.manual_seed(0)
        w, c = torch.nn.Parameter(torch.randn(4)), torch.nn.Parameter(torch.randn(4, dtype=torch.cfloat))
        opt, sc = torch.optim.SGD([w, c], .1), models.ComplexSafeScaler()
        for _ in range(5):
            opt.zero_grad()
            loss = ((c * w).abs() ** 2).sum()
            (sc.scale(loss) if scaled else loss).backward()
            if scaled:
                sc.step(opt), sc.update()
            else:
                opt.step()
        out.append((w.detach().clone(), c.detach().clone()))
    assert torch.allclose(out[0][0], out[1][0]) and torch.allclose(out[0][1], out[1][1])
    before = w.detach().clone()
    w.grad = torch.full_like(w, float("inf"))
    sc.step(opt), sc.update()
    assert torch.equal(before, w) and sc.skipped == 1 and sc.value == 2.0 ** 13
