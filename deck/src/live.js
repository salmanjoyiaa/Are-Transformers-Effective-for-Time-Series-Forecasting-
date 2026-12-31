/* === LIVE MODEL: DLinear in plain JavaScript. The same steps as the authors' PyTorch code, checked by tests/test_live_model.py === */
const Live = {
  load(d) {
    const f = s => { const b = typeof atob === 'function' ? Uint8Array.from(atob(s), c => c.charCodeAt(0)) : new Uint8Array(Buffer.from(s, 'base64')); return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); };
    return { ...d, tw:f(d.trend_w), tb:f(d.trend_b), rw:f(d.rest_w), rb:f(d.rest_b), z:d.temperature.map(v => (v - d.mean) / d.std) };
  },
  /* straight lines across gaps; the nearest known value at the edges; the training mean if nothing is known */
  fill(x, lost) {
    const n = x.length, out = x.slice(); let i = 0;
    while (i < n) { if (!lost[i]) { i++; continue; }
      let j = i; while (j < n && lost[j]) j++;
      const a = i ? x[i - 1] : null, b = j < n ? x[j] : null;
      for (let q = i; q < j; q++) out[q] = a === null ? (b === null ? 0 : b) : b === null ? a : a + (b - a) * (q - i + 1) / (j - i + 1);
      i = j; }
    return out;
  },
  /* moving average over 25 hours, with the first and last value repeated 12 times */
  trend(x) { const n = x.length; return x.map((_, i) => { let s = 0; for (let q = i - 12; q <= i + 12; q++) s += x[Math.min(n - 1, Math.max(0, q))]; return s / 25; }); },
  /* one linear layer: every future hour is a weighted sum of all past hours */
  layer(w, b, x, H) { const L = x.length, y = new Array(H); for (let h = 0; h < H; h++) { let s = b[h]; for (let i = 0; i < L; i++) s += w[h * L + i] * x[i]; y[h] = s; } return y; },
  run(m, at, lost) {
    const L = m.look_back, H = m.horizon, c = v => v * m.std + m.mean, x = this.fill(m.z.slice(at, at + L), lost), t = this.trend(x), r = x.map((v, i) => v - t[i]);
    const ft = this.layer(m.tw, m.tb, t, H), fr = this.layer(m.rw, m.rb, r, H);
    return { input:x.map(c), trend:t.map(c), rest:r.map(v => v * m.std), forecast:ft.map((v, i) => c(v + fr[i])) };
  },
  /* simulated sensor failure, fixed to the calendar so gaps move with the data */
  mask(n, rate, outage, seed) {
    let a = seed; const rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    if (!outage) return Array.from({ length:n }, () => rnd() < rate);
    const p = 1 - Math.pow(1 - rate, 1 / 24), out = new Array(n).fill(false);
    for (let i = -23; i < n; i++) if (rnd() < p) for (let q = Math.max(0, i); q < Math.min(n, i + 24); q++) out[q] = true;
    return out;
  }
};
if (typeof module !== 'undefined') module.exports = Live;
