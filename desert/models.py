"""Turn each model into the same function: predict(x, starts) -> forecast."""
import argparse
import importlib
import sys
from pathlib import Path

import numpy as np
import torch

from .data import LABEL_LEN, ROOT

LINEAR = ROOT / "third_party" / "LTSF-Linear"
FED = LINEAR / "FEDformer"


def repeat_last(horizon):
    """Repeat-last: tomorrow equals the last value seen."""
    return lambda x, starts: np.repeat(x[:, -1:], horizon, axis=1)


def seasonal_naive(horizon, period=24):
    """Repeat the last 24 hours again and again."""
    return lambda x, starts: x[:, x.shape[1] - period + np.arange(horizon) % period]


def _import_from(folder, name):
    """Import a module from one of the two upstream folders, which share package names."""
    for m in [m for m in sys.modules if m.split(".")[0] in ("models", "layers", "utils")]:
        del sys.modules[m]
    sys.path.insert(0, str(folder))
    try:
        return importlib.import_module(name)
    finally:
        sys.path.remove(str(folder))


def dlinear(checkpoint, seq_len, horizon, channels):
    net = _import_from(LINEAR, "models.DLinear").Model(
        argparse.Namespace(seq_len=seq_len, pred_len=horizon, individual=False, enc_in=channels))
    if checkpoint is not None:
        net.load_state_dict(torch.load(checkpoint, map_location="cpu", weights_only=True))
    net.eval()

    def predict(x, starts):
        with torch.no_grad():
            return net(torch.from_numpy(x)).numpy()
    return predict


def fedformer_config(horizon, channels, seq_len=96):
    return argparse.Namespace(
        version="Fourier", mode_select="random", modes=64, seq_len=seq_len, label_len=LABEL_LEN, pred_len=horizon,
        output_attention=False, moving_avg=[24], enc_in=channels, dec_in=channels, c_out=channels, d_model=512,
        embed="timeF", freq="h", dropout=0.05, embed_type=0, n_heads=8, d_ff=2048, e_layers=2, d_layers=1,
        activation="gelu", L=3, base="legendre", cross_activation="tanh")


def fedformer(checkpoint, horizon, series, seq_len=96):
    """FEDformer-f. The decoder gets the (gap-filled) input window and zeros, never the future."""
    module = _import_from(FED, "models.FEDformer")
    net = module.Model(fedformer_config(horizon, len(series.columns), seq_len))
    if checkpoint is not None:
        net.load_state_dict(torch.load(checkpoint, map_location="cpu", weights_only=True))
        restore_modes(net)
    speed_up(net)
    device = module.device
    net.to(device).eval()

    def predict(x, starts):
        xt = torch.from_numpy(x).to(device)
        past = torch.from_numpy(series.marks[starts[:, None] + np.arange(-seq_len, 0)]).to(device)
        future = torch.from_numpy(series.marks[starts[:, None] + np.arange(-LABEL_LEN, horizon)]).to(device)
        dec = torch.cat([xt[:, -LABEL_LEN:], torch.zeros(len(x), horizon, x.shape[2], device=device)], 1)
        with torch.no_grad():
            return net(xt, past, dec, future).cpu().numpy()
    return predict


def restore_modes(net):
    """Use the random Fourier modes that were saved with the weights."""
    for m in net.modules():
        if hasattr(m, "saved_index"):
            m.index = m.saved_index.tolist()
        if hasattr(m, "saved_index_q"):
            m.index_q, m.index_kv = m.saved_index_q.tolist(), m.saved_index_kv.tolist()


def _full_precision(f):
    """Complex Fourier maths needs 32-bit numbers, also when mixed precision is on."""
    def g(self, q, k, v, mask):
        with torch.autocast(q.device.type, enabled=False):
            return f(self, q.float(), k.float(), v, mask)
    return g


@_full_precision
def _fast_block(self, q, k, v, mask):
    B, L, H, E = q.shape
    x_ft = torch.fft.rfft(q.permute(0, 2, 3, 1), dim=-1)
    n = len(self.index)
    picked = torch.einsum("bhim,hiom->bhom", x_ft[..., self.index], self.weights1)
    out = torch.cat([picked, picked.new_zeros(B, H, E, L // 2 + 1 - n)], -1)
    return torch.fft.irfft(out, n=L), None


@_full_precision
def _fast_cross(self, q, k, v, mask):
    B, L, H, E = q.shape
    xq = torch.fft.rfft(q.permute(0, 2, 3, 1), dim=-1)[..., self.index_q]
    xk = torch.fft.rfft(k.permute(0, 2, 3, 1), dim=-1)[..., self.index_kv]
    a = torch.einsum("bhex,bhey->bhxy", xq, xk).tanh()
    a = torch.einsum("bhex,heox->bhox", torch.einsum("bhxy,bhey->bhex", a, xk), self.weights1)
    out = torch.zeros(B, H, E, L // 2 + 1, device=q.device, dtype=torch.cfloat)
    out[..., self.index_q] = a
    return torch.fft.irfft(out / self.in_channels / self.out_channels, n=L), None


def speed_up(net):
    """Replace the authors' loops over Fourier modes by one array operation (same maths, tested)."""
    for m in net.modules():
        kind = type(m).__name__
        if kind == "FourierBlock":
            m.forward = _fast_block.__get__(m)
        elif kind == "FourierCrossAttention":
            m.forward = _fast_cross.__get__(m)


class ComplexSafeScaler:
    """Loss scaling for mixed precision that also works for complex weights.

    PyTorch's GradScaler has no version for complex numbers. The rules are the same:
    scale the loss up, scale the gradients back down, skip the step and halve the scale
    if any gradient is infinite or NaN, and double the scale after 2000 good steps.
    """

    def __init__(self, *_, scale=2.0 ** 14, **__):
        self.value, self.good, self.skipped = scale, 0, 0

    def scale(self, loss):
        return loss * self.value

    def step(self, optimizer):
        grads = [p.grad for g in optimizer.param_groups for p in g["params"] if p.grad is not None]
        real = [torch.view_as_real(g) if g.is_complex() else g for g in grads]
        torch._foreach_mul_(real, 1.0 / self.value)
        self.ok = bool(torch.isfinite(torch.stack(torch._foreach_norm(real))).all())
        if self.ok:
            optimizer.step()

    def update(self):
        self.good = self.good + 1 if self.ok else 0
        self.skipped += not self.ok
        if not self.ok:
            self.value /= 2
        elif self.good % 2000 == 0:
            self.value *= 2
