"""The model inside the last slide must give the same forecasts as the authors' PyTorch model."""
import json
import shutil
import subprocess

import numpy as np
import pytest

from desert.data import MASKS, ROOT, fill_window

DATA = ROOT / "results" / "live_model.json"


def pytorch_forecasts(m, cases):
    """DLinear in PyTorch, rebuilt from the same saved weights."""
    import base64

    import torch

    from desert import models
    net = models._import_from(models.LINEAR, "models.DLinear").Model(models.argparse.Namespace(seq_len=336, pred_len=96, individual=False, enc_in=1))
    read = lambda k, shape: torch.from_numpy(np.frombuffer(base64.b64decode(m[k]), "<f4").copy().reshape(shape))  # noqa: E731
    net.load_state_dict({"Linear_Trend.weight": read("trend_w", (96, 336)), "Linear_Trend.bias": read("trend_b", 96),
                         "Linear_Seasonal.weight": read("rest_w", (96, 336)), "Linear_Seasonal.bias": read("rest_b", 96)}, strict=False)
    x = np.stack([x for x, _ in cases]).astype(np.float32)
    with torch.no_grad():
        return net(torch.from_numpy(x)).numpy()[:, :, 0] * m["std"] + m["mean"]


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_javascript_equals_pytorch(series, tmp_path):
    m = json.loads(DATA.read_text())
    k, first = series.columns.index("temperature_2m"), series.test_start - 336
    assert np.allclose(m["temperature"], series.raw[first:, k])
    starts, cases, asked = np.linspace(0, len(m["temperature"]) - 432, 25).astype(int), [], []
    for at in starts:
        for kind, rate in (("random", 0), ("random", .3), ("outage", .3)):
            lost = MASKS[kind](series, rate, 1)[first + at:first + at + 336, k]
            cases.append((fill_window(series.z[first + at:first + at + 336, [k]], lost[:, None]), None))
            asked.append([int(at), lost.tolist()])
    (tmp_path / "asked.json").write_text(json.dumps(asked))
    code = ("const fs=require('fs'),L=require(process.argv[1]),m=L.load(JSON.parse(fs.readFileSync(process.argv[2])));"
            "console.log(JSON.stringify(JSON.parse(fs.readFileSync(process.argv[3])).map(([a,l])=>L.run(m,a,l).forecast)))")
    r = subprocess.run(["node", "-e", code, str(ROOT / "deck" / "src" / "live.js"), str(DATA), str(tmp_path / "asked.json")], capture_output=True, text=True, check=True)
    gap = np.abs(np.array(json.loads(r.stdout)) - pytorch_forecasts(m, cases)).max()
    assert gap < 1e-3, gap  # degrees Celsius


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_live_masks_have_the_right_rate():
    code = "const L=require(process.argv[1]);console.log(JSON.stringify([false,true].map(o=>[.1,.2,.3].map(r=>L.mask(200000,r,o,7).filter(Boolean).length/200000))))"
    r = subprocess.run(["node", "-e", code, str(ROOT / "deck" / "src" / "live.js")], capture_output=True, text=True, check=True)
    assert np.allclose(json.loads(r.stdout), [[.1, .2, .3]] * 2, atol=.01)
