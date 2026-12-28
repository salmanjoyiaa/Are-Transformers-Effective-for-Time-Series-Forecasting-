"""Check that desert.models.speed_up gives the same forecasts as the authors' loops."""
import contextlib
import io
import sys
from pathlib import Path

import numpy as np
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from desert.models import FED, _import_from, fedformer_config, speed_up  # noqa: E402


def compare(horizon):
    torch.manual_seed(0), np.random.seed(0)
    with contextlib.redirect_stdout(io.StringIO()):
        net = _import_from(FED, "models.FEDformer").Model(fedformer_config(horizon, 5)).cpu().eval()
    # The initial Fourier weights are tiny; scale them up so a mistake would be visible.
    for m in net.modules():
        if hasattr(m, "weights1"):
            m.weights1.data *= 1e5
    n = 48 + horizon
    a = torch.randn(2, 96, 5), torch.randn(2, 96, 4), torch.randn(2, n, 5), torch.randn(2, n, 4)
    with torch.no_grad():
        slow = net(*a)
        speed_up(net)
        fast = net(*a)
    return float((slow - fast).abs().max() / slow.abs().max())


if __name__ == "__main__":
    for h in (96, 192, 336, 720):
        d = compare(h)
        print(h, f"largest relative difference {d:.1e}", flush=True)
        assert d < 1e-4
