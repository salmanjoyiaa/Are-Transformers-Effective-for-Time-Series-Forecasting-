/* === CHOLISTAN SCENE: sky, sun, dunes, Derawar Fort and camels, painted in code. Light follows the hour; heat follows the temperature data === */
const Desert = (() => {
  const W = 1920, HZ = 560, LW = 960, LH = 300, TOP = 380; // horizon, land map size, top of the land image
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (hash(a, b) * (1 - s) + hash(a + 1, b) * s) * (1 - t) + (hash(a, b + 1) * (1 - s) + hash(a + 1, b + 1) * s) * t; };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join()},${a})`;
  /* the four lights: direction (x = east to west), sunlight colour, light from the sky */
  const LIGHTS = { dawn:{ d:[-.88, .34, -.33], sun:[1.25, .74, .45], sky:[.30, .30, .46] }, noon:{ d:[-.12, .93, -.34], sun:[1.12, 1.0, .80], sky:[.26, .29, .34] }, dusk:{ d:[.88, .34, -.33], sun:[1.28, .66, .36], sky:[.31, .26, .42] }, night:{ d:[.45, .75, -.48], sun:[.30, .39, .62], sky:[.075, .105, .21] } };
  let land = null, stars = null;

  function height(X, Z) { const a = noise(X * .55 + 9, Z * .5 + 4), r = 1 - Math.abs(2 * noise(X * .32 + 2.7 + a * .5, Z * .42 + 8) - 1); return r * r * 1.25 + a * .35; }
  function paintLand(L) {
    const c = document.createElement('canvas'); c.width = W; c.height = 1080 - TOP; const g = c.getContext('2d'), n = Math.hypot(...L.d), d = L.d.map(v => v / n), sand = [226, 178, 122];
    const tone = (shade, k = 1) => [0, 1, 2].map(i => sand[i] * k * (L.sky[i] + shade * L.sun[i]));
    // far dunes: each crest has a lit side and a shadow side
    [[528, 46, 260, 3, .80], [545, 58, 400, 17, .90], [566, 60, 620, 41, 1]].forEach(([base, amp, wide, seed, k]) => {
      const ridge = x => base - TOP - amp * Math.pow(1 - Math.abs(2 * noise(x / wide + seed, seed) - 1), 1.6) - 8 * noise(x / 70 + seed, 2);
      for (let x = 0; x < W; x += 2) { const y = ridge(x), s = (ridge(x + 12) - ridge(x - 12)) / 24, sh = Math.max(0, (d[1] * .8 + d[0] * s * 2.6) / Math.hypot(1, s * 2)); const q = g.createLinearGradient(0, y, 0, HZ + 40 - TOP); q.addColorStop(0, css(tone(sh, k))); q.addColorStop(1, css(tone(d[1] * .55, k * .96))); g.fillStyle = q; g.fillRect(x, y, 2.6, HZ + 60 - TOP - y); } });
    fort(g, 1180, HZ + 8 - TOP, L, d);
    // near sand: a height map seen in perspective, with wind ripples
    const m = document.createElement('canvas'); m.width = LW; m.height = LH; const q = m.getContext('2d'), im = q.createImageData(LW, LH), H = land.H;
    for (let y = 0; y < LH; y++) { const v = y / LH, Z = 1 / (v * 1.15 + .055), far = Math.min(1, v * 5); for (let x = 0; x < LW; x++) { const i = y * LW + x, sx = H.sx[i], sz = H.sz[i], l = Math.hypot(sx, 1, sz), sh = Math.max(0, (-sx * d[0] + d[1] - sz * d[2]) / l), t = tone(sh * 1.02, .93 + .07 * H.g[i]), o = i * 4; im.data[o] = t[0]; im.data[o + 1] = t[1]; im.data[o + 2] = t[2]; im.data[o + 3] = 255 * Math.min(1, v * 14); } }
    q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, HZ - TOP, W, 1080 - HZ);
    // dry bushes
    for (let b = 0; b < 26; b++) { const v = .05 + .5 * hash(b, 5) ** 1.6, x = hash(b, 9) * W, y = HZ - TOP + v * (1080 - HZ), s = 6 + 34 * v; g.strokeStyle = css([0, 1, 2].map(i => [92, 88, 58][i] * (L.sky[i] * 1.1 + .5 * L.sun[i]))); g.lineWidth = 1 + 1.6 * v; for (let k = 0; k < 13; k++) { const a = -Math.PI * (.08 + .84 * k / 12), r = s * (.6 + .5 * hash(k, b)); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .8, x + Math.cos(a) * r, y + Math.sin(a) * r * .8); g.stroke(); } }
    return c;
  }
  /* Derawar Fort: a long brick wall with round bastions, ten on a side */
  function fort(g, x0, y0, L, d) {
    const brick = [186, 116, 76], w = 640, n = 10, h = 104, tone = (s, k = 1) => css([0, 1, 2].map(i => brick[i] * k * (L.sky[i] * 1.15 + s * L.sun[i]))), step = w / (n - 1);
    g.fillStyle = tone(Math.max(0, d[1] * .25 - d[2] * .55), .86); g.fillRect(x0, y0 - h * .86, w, h * .86 + 6);
    for (let i = 0; i < w / 9; i++) g.fillRect(x0 + i * 9, y0 - h * .86 - 6, 5, 7);
    for (let i = 0; i < n; i++) { const x = x0 + i * step, r = 23, q = g.createLinearGradient(x - r, 0, x + r, 0); for (let k = 0; k <= 8; k++) { const a = -1 + k / 4, nx = a, nz = -Math.sqrt(1 - a * a); q.addColorStop(k / 8, tone(Math.max(0, nx * d[0] * .95 + nz * d[2] * .9 + d[1] * .16))); }
      g.fillStyle = q; g.beginPath(); g.moveTo(x - r * 1.16, y0 + 6); g.lineTo(x - r * .92, y0 - h); g.lineTo(x + r * .92, y0 - h); g.lineTo(x + r * 1.16, y0 + 6); g.fill();
      for (let k = 0; k < 6; k++) g.fillRect(x - r * .92 + k * 7.4, y0 - h - 6, 4.6, 7);
      g.fillStyle = 'rgba(20,8,4,.22)'; [.12, .2, .5].forEach(b => g.fillRect(x - r * .98, y0 - h * (1 - b), r * 1.96, 2)); for (let k = 0; k < 5; k++) { g.beginPath(); const zx = x - 16 + k * 8, zy = y0 - h * .72; g.moveTo(zx, zy - 6); g.lineTo(zx + 3.4, zy); g.lineTo(zx, zy + 6); g.lineTo(zx - 3.4, zy); g.fill(); } }
  }
  function prepare() {
    if (land) return; const N = LW * LH, H = { sx:new Float32Array(N), sz:new Float32Array(N), g:new Float32Array(N) }; land = { H };
    for (let y = 0; y < LH; y++) { const v = y / LH, Z = 1 / (v * 1.15 + .055), rip = Math.max(0, Math.min(1, (v - .12) * 2.2)); for (let x = 0; x < LW; x++) { const X = (x / LW - .5) * Z * 2.3 + 3, i = y * LW + x, e = .03, h = height(X, Z), w = noise(X * 2.2, Z * 3.1) * 5, ph = (Z * 46 + X * 13) + w * 2.2, a = Math.cos(ph) * .20 * rip;
      H.sx[i] = (height(X + e, Z) - h) / e * .62 + a * .35; H.sz[i] = (height(X, Z + e) - h) / e * .62 + a; H.g[i] = hash(x, y); } }
    for (const k in LIGHTS) land[k] = paintLand(LIGHTS[k]);
    stars = Array.from({ length:240 }, (_, i) => [hash(i, 1) * W, hash(i, 2) * 500, .5 + 1.5 * hash(i, 3) ** 3, hash(i, 4)]);
  }
  const RISE = 5.1, SET = 19.2; // local time in June
  /* which two land pictures to blend at this hour */
  function light(h) { const K = [[0, 'night'], [4.3, 'night'], [5.9, 'dawn'], [7.2, 'dawn'], [11.5, 'noon'], [14.5, 'noon'], [17.6, 'dusk'], [18.8, 'dusk'], [20.2, 'night'], [24, 'night']]; for (let i = 1; i < K.length; i++) if (h <= K[i][0]) return [K[i - 1][1], K[i][1], (h - K[i - 1][0]) / (K[i][0] - K[i - 1][0])]; return ['night', 'night', 0]; }
  const SKY = [[0, [4, 7, 18], [14, 24, 54]], [4.2, [6, 10, 26], [30, 38, 74]], [5.3, [32, 46, 92], [224, 130, 84]], [6.8, [74, 122, 178], [244, 204, 150]], [12, [58, 118, 178], [214, 212, 190]], [16.5, [70, 120, 172], [238, 206, 152]], [18.6, [58, 64, 116], [240, 134, 70]], [19.8, [18, 24, 58], [128, 66, 80]], [21, [5, 9, 22], [18, 28, 60]], [24, [4, 7, 18], [14, 24, 54]]];
  function camel(g, x, y, s, t, col) { // walking to the right
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = g.strokeStyle = col; g.lineCap = g.lineJoin = 'round';
    const leg = (hx, ph, back) => { const a = Math.sin(t + ph) * .34, kx = hx + Math.sin(a) * 20, ky = -30 + 2 * Math.cos(a), b = a - Math.max(0, Math.cos(t + ph)) * .55; g.lineWidth = 6; g.beginPath(); g.moveTo(hx, -50); g.lineTo(kx, ky); g.stroke(); g.lineWidth = 4.2; g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + Math.sin(b) * 28, ky + Math.cos(b) * 28); g.stroke(); };
    [[-24, 0], [22, 3.4], [-17, 3.14], [28, .3]].forEach(l => leg(...l)); const n = Math.sin(t * 2) * 1.2;
    g.beginPath(); g.moveTo(-36, -58); g.bezierCurveTo(-36, -76, -22, -78, -14, -80); g.bezierCurveTo(-7, -102, 5, -104, 12, -82); g.bezierCurveTo(24, -78, 32, -74, 37, -66); // back and hump
    g.bezierCurveTo(48, -58, 54, -72, 56 + n, -96); g.lineTo(58 + n, -104); g.bezierCurveTo(62 + n, -111, 70 + n, -109, 80 + n, -101); g.lineTo(80 + n, -96); g.lineTo(66 + n, -95); // neck and head
    g.bezierCurveTo(66 + n, -76, 60, -46, 42, -44); g.bezierCurveTo(26, -40, -4, -38, -22, -44); g.bezierCurveTo(-32, -46, -36, -50, -36, -58); g.fill();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(-36, -60); g.quadraticCurveTo(-43, -50, -40, -38); g.stroke(); g.beginPath(); g.moveTo(60 + n, -106); g.lineTo(57 + n, -112); g.stroke(); g.restore();
  }
  /* draw one moment. hour: local time 0..24, temp in °C, t: seconds for small movements */
  function draw(g, { hour, temp, t = 0, camels = null, dim = 0 }) {
    prepare(); const h = (hour % 24 + 24) % 24, day = Math.sin(Math.PI * (h - RISE) / (SET - RISE)), up = h > RISE - .4 && h < SET + .4, heat = Math.max(0, Math.min(1, (temp - 26) / 18));
    let i = 1; while (SKY[i][0] < h) i++; const k = (h - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]); let top = mix(SKY[i - 1][1], SKY[i][1], k), low = mix(SKY[i - 1][2], SKY[i][2], k); if (day > 0) low = mix(low, [250, 206, 126], heat * .55 * day);
    const s = g.createLinearGradient(0, 0, 0, HZ + 20); s.addColorStop(0, css(top)); s.addColorStop(.62, css(mix(top, low, .55))); s.addColorStop(1, css(low)); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, 0, W, HZ + 40);
    const night = Math.max(0, Math.min(1, h < 12 ? (5 - h) / 1.1 : (h - 19.4) / 1.1)); if (night) { stars.forEach(([x, y, r, p]) => { g.globalAlpha = night * (.35 + .65 * Math.abs(Math.sin(t * .7 + p * 9))); g.fillStyle = '#F7F7F3'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      const m = ((h + 24 - 19) % 24) / 10.5, mx = 1050 + 650 * m, my = 420 - 110 * Math.sin(Math.PI * Math.min(1, m)); g.globalAlpha = night; const q = g.createRadialGradient(mx, my, 20, mx, my, 210); q.addColorStop(0, 'rgba(190,205,245,.30)'); q.addColorStop(1, 'rgba(190,205,245,0)'); g.fillStyle = q; g.fillRect(mx - 210, my - 210, 420, 420); g.fillStyle = '#F2F1E8'; g.beginPath(); g.arc(mx, my, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(120,130,160,.25)'; [[-10, -8, 8], [9, 6, 10], [-4, 14, 5]].forEach(c => { g.beginPath(); g.arc(mx + c[0], my + c[1], c[2], 0, 7); g.fill(); }); g.globalAlpha = 1; }
    if (up) { const f = (h - RISE) / (SET - RISE), x = 160 + 1600 * f, y = HZ + 12 - 262 * Math.max(-.1, day), warm = 1 - Math.min(1, Math.max(0, day) * 1.7), c = mix([255, 246, 214], [255, 160, 84], warm), R = 330 + 220 * heat; const q = g.createRadialGradient(x, y, 10, x, y, R); q.addColorStop(0, css(c, .95)); q.addColorStop(.14, css(c, .45)); q.addColorStop(1, css(c, 0)); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.fillStyle = css(mix(c, [255, 255, 255], .45)); g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); }
    const [a, b, m] = light(h); g.drawImage(land[a], 0, TOP); if (m > 0 && b !== a) { g.globalAlpha = m; g.drawImage(land[b], 0, TOP); g.globalAlpha = 1; }
    if (heat > .25 && day > .2) { const amp = (heat - .25) * 5; for (let y = 0; y < 60; y += 3) g.drawImage(g.canvas, 0, (HZ - 46 + y), W, 3, Math.sin(t * 7 + y * .33) * amp * (y / 60), HZ - 46 + y, W, 3); // hot air above the sand
      const q = g.createLinearGradient(0, HZ - 60, 0, HZ + 70); q.addColorStop(0, 'rgba(255,222,160,0)'); q.addColorStop(.5, `rgba(255,222,160,${.20 * heat})`); q.addColorStop(1, 'rgba(255,222,160,0)'); g.fillStyle = q; g.fillRect(0, HZ - 60, W, 130); }
    if (camels !== null) { const dark = css(mix([10, 11, 20], [66, 42, 30], Math.max(0, day))); for (let c = 0; c < 4; c++) { const x = camels - c * 128, y = 640 + 5 * Math.sin(x / 170) + c % 2 * 3; if (x > -80 && x < W + 80) { g.globalAlpha = .22 * Math.max(.2, day); g.fillStyle = '#1A0E08'; g.beginPath(); g.ellipse(x, y + 2, 52, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; camel(g, x, y, .82, t * 4.2 + c * 1.7, dark); } } }
    if (dim) { g.fillStyle = `rgba(12,12,14,${dim})`; g.fillRect(0, 0, W, 1080); }
  }
  return { draw, prepare, camel };
})();
