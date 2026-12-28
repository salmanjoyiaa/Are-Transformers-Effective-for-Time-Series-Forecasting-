/* === COPY that depends on results. Checked against results/ by tests/test_numbers.py === */
const COPY = {
  clean: "Draft: this headline waits for the last FEDformer runs",
  holes: "Scattered gaps barely matter. Day-long outages do",
  answer: "Draft: the answer waits for the last FEDformer runs",
  limits: "One place, reanalysis data, simulated failures. Real sensors may fail differently.",
};
/* === SCENES: one per slide. go(step) always describes the complete picture for that step === */
const lineRange = range(temp);
const deg = v => `${Math.round(v)} °C`;

/* --- dunes made of real temperature curves (slides 1 and 12) --- */
function dunes(svg) {
  const g = group(svg), smooth = (a, k) => a.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) { s += a[j]; n++; } return s / n; });
  const sun = el('circle', { cx:1500, cy:640, r:112, fill:C.paper }, g);
  const layer = (a, n, y0, y1, fill) => { const v = smooth(a, 4).slice(0, n), [lo, hi] = range(v), sx = scale(0, n - 1, -20, 1940), sy = scale(lo, hi, y1, y0); return el('path', { d:path(v.map((t, i) => [sx(i), sy(t)])) + 'L1940 1100L-20 1100Z', fill }, g); };
  const back = [layer(D.dunes.jan, 62, 600, 770, '#2B4B96'), layer(D.dunes.apr, 100, 690, 850, '#1C3A82'), layer(D.dunes.oct, 150, 770, 900, '#0D2256')];
  const pts = duneLine(), front = el('path', { d:path(Array.from({ length:N }, (_, i) => pts(i))) + 'L1960 1100L-40 1100Z', fill:C.bg }, g);
  return { g, sun, back, front };
}
const duneLine = () => tempBox(-10, 1930, 850, 985);
function duneScene(o) { return { ...o,
  build(svg) { this.d = dunes(svg); },
  go(step, dur, entering) { const d = this.d;
    if (entering && dur) { gsap.fromTo(d.sun, { attr:{ cy:900 } }, { attr:{ cy:640 }, duration:3.2, ease:'power2.out' }); d.back.forEach((n, i) => gsap.fromTo(n, { y:220 + 60 * i }, { y:0, duration:1.8, delay:.1 * i, ease:'power3.out' })); gsap.fromTo(d.front, { opacity:0 }, { opacity:1, duration:1.4, delay:o.first ? 1.2 : .7 }); }
    Line.to({ pts:duneLine(), w:5, color:C.paper, show:1, from:o.first && dur ? 0 : undefined }, dur * (o.first ? 3.4 : 1.6), 0, o.first ? 'power1.inOut' : 'power3.inOut'); } }; }
Scenes.title = duneScene({ first:true });
Scenes.thanks = duneScene({});

/* --- 2: the paper --- */
Scenes.paper = {
  build(svg) { this.t = text(svg, 126, 960, 'I repeat it, then I test it in the desert', { fill:C.tint, 'font-size':46, class:'svg-text svg-num' }); },
  go(step, dur) { fade(this.t, step >= 1, dur, .5); Line.to({ pts:step ? tempBox(1080, 1800, 850, 965) : i => [126 + i / (N - 1) * 536, 432], w:step ? 4 : 6, color:C.tint }, dur * 1.6); } }; // underlines the word Effective, then turns back into weather

/* --- 3: sliding window, real forecasts from the 96-hour DLinear --- */
Scenes.window = {
  build(svg) {
    this.pts = tempBox(120, 1800, 430, 760); const [lo, hi] = lineRange, sx = scale(0, N - 1, 120, 1800), sy = scale(lo, hi, 760, 430); this.sx = sx;
    const w = sx(96) - sx(0); this.w = w;
    this.win = group(svg);
    el('rect', { x:120, y:380, width:w, height:430, fill:C.b12 }, this.win);
    el('rect', { x:120 + w, y:380, width:w, height:430, fill:'none', stroke:C.tint, 'stroke-width':3, 'stroke-dasharray':'12 9' }, this.win);
    text(this.win, 120 + w / 2, 866, 'Known past', { 'text-anchor':'middle', 'font-size':36 }); text(this.win, 120 + w / 2, 908, '4 days', { 'text-anchor':'middle', fill:C.grey });
    text(this.win, 120 + 1.5 * w, 866, 'Forecast', { 'text-anchor':'middle', 'font-size':36, fill:C.tint, 'font-weight':600 }); text(this.win, 120 + 1.5 * w, 908, 'next 4 days', { 'text-anchor':'middle', fill:C.grey });
    this.f = D.slide3.map(s => { const n = stroke(svg, s.forecast.map((v, i) => [sx(s.at + 96 + i), sy(v)]), { stroke:C.tint, 'stroke-width':6 }); return wipe(n, svg, sx(s.at + 95), 300, w + 20, 600); });
    this.cap = text(svg, 120, 985, 'Blue: a real forecast. White: what really happened. Cholistan air temperature, 18 days', { fill:C.grey });
  },
  go(step, dur) {
    const k = Math.max(0, step - 1), at = D.slide3[k].at;
    fade(this.win, step > 0, dur); T(this.win, { x:this.sx(at) - 120 }, step ? dur * 1.3 : 0, 0, 'power3.inOut');
    this.f.forEach((n, i) => open(n, step > 0 && i === k, dur * 1.4, dur ? 1.1 : 0));
    fade(this.cap, step > 0, dur, .8);
    Line.to({ pts:this.pts, w:step ? 3 : 4, a:i => !step ? 1 : i >= at && i <= at + 96 ? 1 : i > at + 96 && i <= at + 192 ? .55 : .16 }, dur * 1.3);
  } };

/* --- 4: the other transformer --- */
function poleTransformer(p) { // two poles, a platform, a tank with cooling fins, three insulators
  const g = group(p), L = (x1, y1, x2, y2, w = 5, c = C.b30) => el('line', { x1, y1, x2, y2, stroke:c, 'stroke-width':w, 'stroke-linecap':'round' }, g), R = (x, y, w, h, f, at = {}) => el('rect', { x, y, width:w, height:h, fill:f, ...at }, g);
  R(-262, -330, 22, 930, C.g30); R(240, -330, 22, 930, C.g30); R(-310, -300, 620, 18, C.g30); R(-285, 178, 570, 22, C.g30);
  for (let i = 0; i < 5; i++) { R(-206 + i * 13, -40, 7, 190, C.b60); R(147 + i * 13, -40, 7, 190, C.b60); }
  R(-138, -70, 276, 246, C.blue, { rx:14, stroke:C.tint, 'stroke-width':4 }); R(-96, -112, 192, 30, C.blue, { rx:15, stroke:C.tint, 'stroke-width':4 });
  [-78, 0, 78].forEach((x, i) => { for (let k = 0; k < 4; k++) R(x - 13 + k * 1.5, -128 - k * 13, 26 - k * 3, 8, C.b30, { rx:4 }); el('path', { d:`M${x} -180Q${x + 20} -240 ${-200 + i * 200} -291`, fill:'none', stroke:C.b30, 'stroke-width':3 }, g); });
  const plate = group(g); el('rect', { x:-62, y:14, width:124, height:62, fill:C.paper }, plate); text(plate, 0, 57, '11 kV', { fill:C.bg, 'text-anchor':'middle', 'font-size':34, 'font-weight':700 });
  return { g, plate };
}
Scenes.joke = {
  build(svg, sec) {
    this.h = sec.querySelector('h2'); this.street = group(svg); this.win = group(svg);
    const roof = [[60, 250, 730], [300, 210, 660], [500, 280, 770], [770, 190, 700]];
    roof.forEach(([x, w, y], q) => { el('rect', { x, y, width:w, height:1080 - y, fill:'#1A1C22' }, this.street); el('rect', { x:x + 26, y:y - 44, width:64, height:44, rx:8, fill:C.g30 }, this.street); // roof water tank
      for (let r = 0; r < 3; r++) for (let c = 0; c < Math.floor(w / 72); c++) if ((r * 3 + c * 5 + q) % 4) el('rect', { x:x + 26 + c * 68, y:y + 42 + r * 84, width:34, height:46, fill:C.b30 }, this.win); });
    this.pole = group(svg); this.t = poleTransformer(this.pole); gsap.set(this.pole, { x:1400, y:480 });
    this.net = group(this.pole); const nx = [-96, -32, 32, 96], ny = [-36, 50, 136];
    ny.slice(1).forEach((y, r) => nx.forEach(a => nx.forEach(b => el('line', { x1:a, y1:ny[r], x2:b, y2:y, stroke:C.tint, 'stroke-width':1.6, opacity:.7 }, this.net)))); ny.forEach(y => nx.forEach(x => el('circle', { cx:x, cy:y, r:9, fill:C.paper }, this.net)));
    this.zap = group(this.pole); [[-150, -190, 1], [120, -210, -1], [20, -250, 1]].forEach(([x, y, s]) => el('path', { d:`M${x} ${y}l${30 * s} -46l${-14 * s} 4l${22 * s} -46l${-52 * s} 58l${16 * s} -4z`, fill:C.paper }, this.zap));
    this.cap = text(svg, 120, 490, 'When this one fails,\nthe whole street knows.', { 'font-size':44, fill:C.b30 });
    this.dark = text(svg, 960, 560, 'Load-shedding.', { 'font-size':96, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.grey });
    this.cap2 = text(svg, 120, 490, 'It changes data,\nnot voltage.', { 'font-size':44, fill:C.b30 });
  },
  go(step, dur, entering) {
    if (this.hum) this.hum.kill(); const on = step !== 1;
    if (dur && step === 0) this.hum = gsap.to(this.t.g, { x:1.6, duration:.05, repeat:-1, yoyo:true, ease:'none' }); else gsap.set(this.t.g, { x:0 });
    const wire = i => { const x = i / (N - 1) * 1960 - 20, L = 1138, R = 1662, sag = (a, b, d) => { const k = (x - a) / (b - a); return 180 + d * 4 * k * (1 - k); }; return [x, x < L ? sag(-400, L, 190) : x > R ? sag(R, 2700, 170) : 180]; };
    const quick = dur && step === 1;
    if (quick) gsap.fromTo(this.zap, { opacity:1 }, { opacity:0, duration:.09, repeat:5 }); else gsap.set(this.zap, { opacity:0 });
    const cut = quick ? .55 : 0;
    gsap.to(this.win, { opacity:step === 1 ? 0 : step === 2 ? .35 : 1, duration:quick ? .05 : dur * .5, delay:cut, overwrite:true });
    gsap.to(this.street, { opacity:step === 1 ? 0 : step === 2 ? .5 : 1, duration:quick ? .05 : dur * .5, delay:cut, overwrite:true });
    gsap.to(this.pole, { opacity:step === 1 ? 0 : 1, scale:step === 2 ? 1.12 : 1, duration:quick ? .05 : dur * .7, delay:cut, overwrite:true });
    gsap.to(this.h, { opacity:on ? 1 : 0, duration:quick ? .05 : dur * .3, delay:cut, overwrite:true });
    const say = step === 2 ? 'Ours lives inside a computer' : '“Transformer”? Not this one'; if (step !== 1) this.h.textContent = say;
    fade(this.cap, step === 0, quick ? .05 : dur, .3); fade(this.cap2, step === 2, dur, .5); fade(this.dark, step === 1, dur, 1.2);
    fade(this.t.plate, step < 2, dur * .3); fade(this.net, step === 2, dur, .6);
    Line.to({ pts:wire, w:4, color:C.b30, o:step === 1 ? 0 : 1 }, quick ? .3 : dur * 1.1, cut);
  } };

/* --- 5: attention, shown on real temperatures. Link strength = how close two temperatures are (softmax), a picture of the idea --- */
Scenes.attention = {
  build(svg) {
    const [lo, hi] = lineRange, x = scale(240, 335, 160, 1760), y = scale(lo, hi, 900, 640), id = [...Array(12).keys()].map(i => 243 + i * 8); this.pts = i => [x(Math.max(240, Math.min(335, i))), y(temp[Math.max(240, Math.min(335, i))])];
    const arc = (g, a, b, at) => { const [x1, y1] = this.pts(a), [x2, y2] = this.pts(b), h = Math.min(y1, y2) - 60 - Math.abs(x1 - x2) * .3; return el('path', { d:`M${x1} ${y1}C${x1} ${h} ${x2} ${h} ${x2} ${y2}`, fill:'none', stroke:C.tint, ...at }, g); };
    const near = (q, k) => Math.exp(-Math.abs(temp[q] - temp[k]) / 2), last = id[11], sum = id.slice(0, 11).reduce((s, k) => s + near(last, k), 0);
    this.all = group(svg); id.forEach((a, i) => id.forEach((b, j) => { if (j > i && j < 11) arc(this.all, a, b, { 'stroke-width':1 + 5 * near(a, b), opacity:.12 + .4 * near(a, b) }); }));
    this.one = id.slice(0, 11).map(k => { const w = near(last, k) / sum; const p = arc(svg, last, k, { 'stroke-width':2 + 46 * w, opacity:.35 + Math.min(.6, 3 * w), 'stroke-linecap':'round' }); p.setAttribute('pathLength', 1); return p; });
    id.forEach((k, i) => { const [a, b] = this.pts(k); el('circle', { cx:a, cy:b, r:i === 11 ? 17 : 11, fill:i === 11 ? C.tint : C.ink, stroke:C.bg, 'stroke-width':4 }, svg); });
    const [a, b] = this.pts(last); text(svg, a + 6, b + 62, 'now', { fill:C.tint, 'text-anchor':'middle', 'font-weight':600 });
    this.k0 = text(svg, 160, 990, 'Four days of temperature', { fill:C.grey }); this.k1 = text(svg, 160, 990, 'Thicker link = more attention', { fill:C.tint, 'font-size':34 }); this.k2 = text(svg, 160, 990, 'Every hour does this, in many layers', { fill:C.tint, 'font-size':34 });
  },
  go(step, dur) {
    Line.to({ pts:this.pts, w:4 }, dur * 1.3);
    this.one.forEach((p, i) => { gsap.to(p, { attr:{ 'stroke-dasharray':step >= 1 ? '1 0' : '0 1.1' }, duration:dur * .7, delay:dur && step === 1 ? .06 * (11 - i) : 0, overwrite:true }); }); fade(this.all, step >= 2, dur, .1);
    [this.k0, this.k1, this.k2].forEach((t, i) => fade(t, step === i, dur, .2));
  } };

/* --- 6: short history --- */
Scenes.popular = {
  build(svg) {
    const x = y => 220 + (y - 2017) * 205, Y = 690, dot = (g, yr, c = C.ink, r = 13) => { el('circle', { cx:x(yr), cy:Y, r, fill:c }, g); };
    const item = (yr, up, big, small, c = C.ink, size = 46) => { const g = group(svg); dot(g, yr, c, size > 50 ? 20 : 13); const n = big.split('\n').length, y = up ? Y - 70 - (n - 1) * size * 1.25 - (small ? 46 : 0) : Y + 128; el('line', { x1:x(yr), x2:x(yr), y1:up ? Y - 18 : Y + 18, y2:up ? Y - 48 : Y + 80, stroke:c, 'stroke-width':2.5 }, g);
      text(g, x(yr) - 6, y, big, { 'font-size':size, class:'svg-text svg-num', fill:c }); if (small) text(g, x(yr) - 6, up ? Y - 66 : y + 46, small, { fill:C.grey }); text(g, x(yr), up ? Y + 58 : Y - 34, yr, { 'text-anchor':'middle', fill:C.grey }); return g; };
    this.g = [[item(2017, true, 'Attention Is\nAll You Need', 'made for translating languages')], [item(2021, true, 'Informer\nAutoformer', '', C.ink), item(2022, false, 'FEDformer', 'the one I test')], [item(2023, true, 'Are they\neffective?', 'the question in this paper', C.tint, 76)]];
  },
  go(step, dur) { this.g.forEach((a, i) => a.forEach((g, j) => { fade(g, step >= i, dur, .25 + .35 * j); T(g, { y:step >= i ? 0 : 24 }, dur * .7, .25 + .35 * j); }));
    Line.to({ pts:i => [120 + i / (N - 1) * 1680, 690], w:4, color:C.b30, show:[.2, .74, 1][step] }, dur * 1.3); } };

/* --- 7: the two problems. The squares are to scale: area = number of weights --- */
Scenes.problem = {
  build(svg) {
    const P = D.parameters, big = 560, small = big * Math.sqrt(P.DLinear / P.FEDformer), y1 = 950; this.a = group(svg); this.b = group(svg);
    this.sq = el('rect', { x:120, y:y1 - big, width:big, height:big, fill:C.blue }, this.a); text(this.a, 156, 470, 'FEDformer', { 'font-size':36 }); text(this.a, 156, 545, (P.FEDformer / 1e6).toFixed(1) + ' million', { 'font-size':72, class:'svg-text svg-num' }); text(this.a, 156, 595, 'weights', { fill:C.b30 });
    el('rect', { x:720, y:y1 - small, width:small, height:small, fill:C.tint }, this.a); text(this.a, 720, y1 - small - 104, 'DLinear', { 'font-size':36, fill:C.tint }); text(this.a, 720, y1 - small - 46, P.DLinear.toLocaleString('en-US'), { 'font-size':52, class:'svg-text svg-num', fill:C.tint }); text(this.a, 720 + small + 18, y1 - 8, 'weights', { fill:C.b30 });
    this.pts = tempBox(1120, 1800, 560, 800); text(this.b, 1120, 470, 'And if the sensor fails?', { 'font-size':50, class:'svg-text svg-num' }); this.n = text(this.b, 1120, 900, 'no signal, no input', { fill:C.grey });
  },
  go(step, dur, entering) {
    if (entering && dur) gsap.fromTo(this.sq, { attr:{ width:35, height:35, y:915 } }, { attr:{ width:560, height:560, y:390 }, duration:1.4, ease:'power3.inOut' });
    fade(this.b, step >= 1, dur, .3); const gap = i => (i > 90 && i < 150) || (i > 262 && i < 300) || i > 385;
    Line.to({ pts:this.pts, w:4, o:step ? 1 : 0, a:i => step && gap(i) ? 0 : 1 }, dur * 1.2);
  } };

/* --- 8: what the paper reports --- */
Scenes.claim = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.36, .52, 420, 1300), y = i => 360 + i * 130, v = (m, h) => D.paper_etth1.find(r => r.model === m && r.pred_len === h).mse; this.g = [];
    H.forEach((h, i) => { const g = group(svg), a = v('DLinear', h), b = v('FEDformer', h); this.g.push(g); text(g, 120, y(i) + 12, `${h / 24} days ahead`, { 'font-size':34 }); el('line', { x1:420, x2:1300, y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':2 }, g);
      el('line', { x1:x(a), x2:x(b), y1:y(i), y2:y(i), stroke:C.b30, 'stroke-width':4 }, g); el('circle', { cx:x(b), cy:y(i), r:16, fill:C.bg, stroke:C.ink, 'stroke-width':4 }, g); el('circle', { cx:x(a), cy:y(i), r:i ? 16 : 9, fill:C.tint }, g); });
    text(svg, x(v('DLinear', 720)) - 28, y(3) + 11, 'DLinear', { fill:C.tint, 'font-weight':600, 'text-anchor':'end', halo:1 }); text(svg, x(v('FEDformer', 720)) - 40, y(3) + 62, 'FEDformer', {});
    [.36, .40, .44, .48, .52].forEach(q => text(svg, x(q), 912, q.toFixed(2), { fill:C.grey, 'text-anchor':'middle' })); text(svg, 420, 968, 'Error in the paper, ETTh1 data (MSE, lower is better)', { fill:C.grey });
    this.j = group(svg); const t = group(this.j, { transform:'translate(1600 560) scale(.52)' }); poleTransformer(t); text(this.j, 1600, 930, 'The data comes from', { 'text-anchor':'middle', fill:C.grey }); text(this.j, 1600, 972, 'this transformer!', { 'text-anchor':'middle', 'font-size':38, fill:C.tint, 'font-weight':600 });
  },
  go(step, dur, entering) { if (entering && dur) this.g.forEach((g, i) => gsap.fromTo(g, { opacity:0, x:-30 }, { opacity:1, x:0, duration:.6, delay:.3 + .2 * i })); fade(this.j, step >= 1, dur); T(this.j, { y:step ? 0 : 40 }, dur * .6);
    Line.to({ pts:i => [420 + i / (N - 1) * 880, 860], w:3 }, dur * 1.2); } };

/* --- 9: how DLinear works, with the trained model's own parts --- */
Scenes.dlinear = {
  build(svg) {
    const u = 11.5, n = 336, past = D.past, fut = D.future, x = scale(0, n - 1, 120, 760), xf = scale(0, 95, 1300, 1660), mid = (lineRange[0] + lineRange[1]) / 2;
    const yT = v => 470 - (v - mid) * u, yR = v => 850 - v * u, yM = v => 660 - (v - mid) * u; Object.assign(this, { x, yM });
    this.trend = stroke(svg, D.trend.map((v, i) => [x(i), yT(v)]), { stroke:C.tint, 'stroke-width':6 });
    this.rem = stroke(svg, D.remainder.map((v, i) => [x(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    this.tl = group(svg); text(this.tl, 120, 316, 'Trend: the slow change', { fill:C.tint, 'font-size':34, 'font-weight':600 }); text(this.tl, 120, 1016, 'Remainder: the daily swing', { fill:C.b60, 'font-size':34, 'font-weight':600 });
    this.fans = [[470, C.tint], [850, C.b60]].map(([y, c]) => { const g = group(svg); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) el('line', { x1:880, y1:y - 80 + i * 20, x2:1150, y2:y - 60 + j * 30, stroke:c, 'stroke-width':1.6, opacity:.45 }, g); for (let i = 0; i < 9; i++) el('circle', { cx:880, cy:y - 80 + i * 20, r:7, fill:c }, g); for (let j = 0; j < 5; j++) el('circle', { cx:1150, cy:y - 60 + j * 30, r:7, fill:c }, g); text(g, 1015, y + 128, 'one linear layer', { 'text-anchor':'middle' }); return g; });
    this.ft = stroke(svg, D.trend_forecast.map((v, i) => [xf(i), yT(v)]), { stroke:C.tint, 'stroke-width':6 });
    this.fr = stroke(svg, D.remainder_forecast.map((v, i) => [xf(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    [this.ft, this.fr].forEach(n => wipe(n, svg, 1290, 200, 400, 800));
    this.sum = group(svg); this.real = stroke(this.sum, fut.map((v, i) => [xf(i), yM(v)]), { 'stroke-width':3 }); stroke(this.sum, D.dlinear.map((v, i) => [xf(i), yM(v)]), { stroke:C.tint, 'stroke-width':6 });
    text(this.sum, 1690, yM(D.dlinear[95]) - 6, 'Forecast', { fill:C.tint, 'font-weight':600 }); text(this.sum, 1690, yM(D.dlinear[95]) + 44, 'Real');
    this.plus = text(svg, 1222, 688, '+', { 'font-size':90, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.tint });
    this.start = text(svg, 120, 460, '14 days of real temperature', { fill:C.grey });
  },
  go(step, dur, entering) {
    const x = this.x, yM = this.yM;
    Line.to({ pts:i => i < 336 ? [x(i), yM(temp[i])] : [x(335), yM(temp[335])], w:4, a:i => i > 335 ? 0 : step ? .13 : 1 }, dur * 1.2);
    fade(this.start, step === 0, dur, .6);
    for (const [n, dy] of [[this.trend, 190], [this.rem, -190]]) { T(n, { y:step ? 0 : dy }, dur * 1.3, 0, 'power3.inOut'); fade(n, step >= 1, dur && .5); }
    fade(this.tl, step >= 1, dur, .8);
    this.fans.forEach((g, i) => fade(g, step >= 2, dur, .15 * i)); [this.ft, this.fr].forEach(n => open(n, step >= 2, dur * 1.1, dur ? .5 : 0));
    T(this.ft, { y:step >= 3 ? 190 : 0, opacity:step >= 3 ? .0 : 1 }, dur * 1.1, 0, 'power3.inOut'); T(this.fr, { y:step >= 3 ? -190 : 0, opacity:step >= 3 ? .0 : 1 }, dur * 1.1, 0, 'power3.inOut');
    fade(this.plus, step >= 3, dur, 0); fade(this.sum, step >= 3, dur, .75);
  } };

/* --- 10: my contribution, a bridge that needs four pillars --- */
Scenes.contribution = {
  build(svg) {
    el('path', { d:'M0 520L150 520L110 1080L0 1080Z', fill:C.bg }, svg); el('path', { d:'M1920 520L1800 520L1840 1080L1920 1080Z', fill:C.bg }, svg);
    text(svg, 40, 330, 'the paper', { fill:C.b30, 'font-size':34 }); text(svg, 1880, 330, 'Cholistan', { fill:C.b30, 'font-size':34, 'text-anchor':'end' });
    this.p = [['Repeat it', 'the paper’s result,\nchecked with 3 runs'], ['Move it', 'four years of\ndesert weather'], ['Break it', 'up to 30% of the\ninput goes missing'], ['Be fair', 'both models also get\nthe same 96 hours']].map(([a, b], i) => { const g = group(svg), x = 190 + i * 396; el('rect', { x, y:560, width:352, height:560, fill:C.bg }, g); el('rect', { x:x - 14, y:528, width:380, height:32, fill:C.bg }, g); text(g, x + 34, 680, a, { 'font-size':62, class:'svg-text svg-num' }); text(g, x + 34, 750, b, { fill:C.b30, 'font-size':30 }); return g; });
  },
  go(step, dur) { this.p.forEach((g, i) => { T(g, { y:step > i ? 0 : 600 }, dur * .9, 0, 'power3.out'); fade(g, step > i, dur * .3); });
    const [lo, hi] = lineRange; Line.to({ pts:i => [i / (N - 1) * 1920, 505 - (temp[i] - lo) / (hi - lo) * 110], w:5, show:step ? Math.min(1, (190 + step * 396) / 1920 + (step === 4 ? .2 : 0)) : .085 }, dur * 1.1, 0, 'power2.inOut'); } };

/* --- 11: paper and my results as paired dots --- */
Scenes.repro = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.35, .55, 420, 1700), y = i => 370 + i * 140; this.x = x; this.a = group(svg); this.b = group(svg); this.c = group(svg);
    const find = (r, h) => D.etth1_recipes.find(q => q.recipe === r && q.pred_len === h), pc = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
    H.forEach((h, i) => { const main = D.etth1_main[i], o = find('original', h), p = main.paper_mse;
      text(this.a, 120, y(i) + 12, `${h / 24} days ahead`, { 'font-size':34 }); el('line', { x1:x(.35), x2:x(.55), y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':1.5 }, this.a);
      el('circle', { cx:x(p), cy:y(i), r:19, fill:C.bg, stroke:C.ink, 'stroke-width':4 }, this.a);
      const g = group(this.b); el('line', { x1:x(p) + 20, x2:x(main.my_mse_mean), y1:y(i), y2:y(i), stroke:C.b60, 'stroke-width':5 }, g); el('circle', { cx:x(main.my_mse_mean), cy:y(i), r:13, fill:C.b60 }, g);
      text(g, x(main.my_mse_mean) + 30, y(i) + 10, pc(main.mse_diff_pct), { fill:C.grey, halo:1 });
      const k = group(this.c); el('circle', { cx:x(o.mse_mean), cy:y(i), r:12, fill:C.tint }, k); text(k, x(p) - 34, y(i) + 10, pc(o.diff_pct), { halo:1, fill:C.tint, 'font-weight':600, 'text-anchor':'end' }); });
    const p0 = D.etth1_main[0].paper_mse; text(this.a, x(p0), y(0) - 40, 'Paper', { 'text-anchor':'middle' });
    text(this.b, x(D.etth1_main[2].my_mse_mean) + 160, y(2) + 10, 'the authors’ script today', { fill:C.grey, halo:1 }); text(this.c, x(p0) + 70, y(0) - 40, 'their original recipe', { fill:C.tint, 'font-weight':600 });
    this.ax = group(svg); [.35, .40, .45, .50, .55].forEach(v => text(this.ax, x(v), 952, v.toFixed(2), { 'text-anchor':'middle', fill:C.grey })); text(this.ax, 420, 1010, 'Test error on the ETTh1 benchmark (MSE, lower is better), mean of 3 runs', { fill:C.grey });
  },
  go(step, dur, entering) {
    Line.to({ pts:i => [420 + i / (N - 1) * 1280, 905], w:3, color:C.ink }, dur * 1.2); // the line lies down and becomes the axis
    if (entering) fade(this.ax, 1, dur, .7);
    fade(this.b, step >= 1 ? (step >= 2 ? .6 : 1) : 0, dur); T(this.b, { x:step ? 0 : -60 }, dur * .9); fade(this.c, step >= 2, dur);
  } };

/* --- 12: where the data comes from, one year, and the split --- */
const DataScene = {
  build(svg, sec) {
    const R = D.report, lo = R.min.temperature_2m, hi = R.max.temperature_2m;
    document.getElementById('data-h').textContent = `Cholistan swings from ${Math.round(lo)} °C winter nights to ${Math.round(hi)} °C summer days`;
    const box = document.createElement('div'); box.className = 'abs'; box.style.cssText = 'left:210px;top:270px;width:1500px;height:420px'; sec.append(box); this.box = box;
    const ch = echarts.init(box, null, { renderer:'canvas', devicePixelRatio:2, width:1500, height:420 }), cells = [], flat = D.heatmap_2023.flat().filter(v => v !== null); D.heatmap_2023.forEach((row, d) => row.forEach((v, h) => v !== null && cells.push([d, h, v])));
    ch.setOption({ animation:false, grid:{ left:0, right:0, top:0, bottom:0 }, xAxis:{ type:'category', show:false, data:D.heatmap_2023.map((_, i) => i) }, yAxis:{ type:'category', show:false, data:[...Array(24).keys()] },
      visualMap:{ show:false, min:Math.min(...flat), max:Math.max(...flat), inRange:{ color:['#101218', '#0B2A6F', '#4F6FC0', '#93AEF2', '#F7F7F3'] } }, series:[{ type:'heatmap', data:cells, silent:true, progressive:0, itemStyle:{ borderWidth:0 } }] });
    [[0, 'midnight'], [6, '6 am'], [12, 'noon'], [18, '6 pm']].forEach(([h, s]) => text(svg, 192, 690 - (h + .5) * 17.5 + 9, s, { 'text-anchor':'end', fill:C.grey, 'font-size':26 }));
    ['Jan', 'Apr', 'Jul', 'Oct'].forEach((m, i) => text(svg, 210 + [0, 90, 181, 273][i] / 365 * 1500, 732, m + (i ? '' : ' 2023'), { fill:C.grey, 'font-size':26 }));
    const df = el('linearGradient', { id:'heat', x1:0, y1:1, x2:0, y2:0 }, el('defs', {}, svg)); ['#101218', '#0B2A6F', '#4F6FC0', '#93AEF2', '#F7F7F3'].forEach((c, i) => el('stop', { offset:i / 4, 'stop-color':c }, df));
    el('rect', { x:1740, y:310, width:22, height:340, fill:'url(#heat)' }, svg); text(svg, 1740, 298, deg(Math.max(...flat)), { 'font-size':26 }); text(svg, 1740, 684, deg(Math.min(...flat)), { 'font-size':26 });
    const s = D.split, x = scale(0, 1, 210, 1710); this.sp = group(svg);
    [[0, s[0], 'Learn: 70%', C.b12], [s[0], s[1], 'Tune: 10%', C.g30], [s[1], 1, 'Test: 20%', C.blue]].forEach(([a, b, t, c]) => { el('rect', { x:x(a) + 2, y:790, width:x(b) - x(a) - 4, height:176, fill:c, opacity:.75 }, this.sp); text(this.sp, (x(a) + x(b)) / 2, 1012, t, { 'text-anchor':'middle', 'font-size':30, 'font-weight':600 }); });
    text(this.sp, 192, 866, '2020 to\n2023', { fill:C.grey, 'font-size':26, 'text-anchor':'end' });
    const [dl, dh] = range(D.daily), sy = scale(dl, dh, 950, 805), m = D.daily.length; this.day = i => { const k = i / (N - 1) * (m - 1), a = Math.floor(k), b = Math.min(m - 1, a + 1); return [210 + i / (N - 1) * 1500, sy(D.daily[a] + (D.daily[b] - D.daily[a]) * (k - a))]; };
  },
  go(step, dur, entering) {
    if (entering) gsap.fromTo(this.box, { clipPath:dur ? 'inset(0 100% 0 0)' : 'inset(0 0% 0 0)' }, { clipPath:'inset(0 0% 0 0)', duration:dur * 2.2, ease:'power1.inOut' });
    fade(this.sp, step >= 1, dur, .3);
    Line.to(step ? { pts:this.day, w:3 } : { pts:i => [210 + i / (N - 1) * 1500, 880], w:3, o:0 }, dur * 1.3);
  } };
Scenes.data = {
  build(svg, sec) {
    this.h = sec.querySelector('h2'); this.first = group(svg); const M = D.map, px = lon => 70 + (lon - 60.8) * 40, py = lat => 1000 - (lat - 23.6) * 46.3, g = this.first;
    M.pakistan.forEach(r => el('path', { d:path(r.map(p => [px(p[0]), py(p[1])])) + 'Z', fill:C.blue }, g)); M.rivers.forEach(r => stroke(g, r.map(p => [px(p[0]), py(p[1])]), { stroke:C.b60, 'stroke-width':2.5 }));
    const s = [px(71.33), py(28.77)], i = [px(73.05), py(33.68)]; el('circle', { cx:i[0], cy:i[1], r:6, fill:C.b30 }, g); text(g, i[0] - 16, i[1] + 9, 'Islamabad', { fill:C.b30, 'text-anchor':'end', 'font-size':26 });
    this.ring = el('circle', { cx:s[0], cy:s[1], r:14, fill:'none', stroke:C.paper, 'stroke-width':4 }, g); el('circle', { cx:s[0], cy:s[1], r:11, fill:C.paper }, g); text(g, s[0] - 22, s[1] - 18, 'Cholistan', { 'font-size':42, 'text-anchor':'end', class:'svg-text svg-num' });
    const V = [['temperature_2m', 'Temperature', '°C'], ['relative_humidity_2m', 'Humidity', '%'], ['wind_speed_10m', 'Wind speed', 'km/h'], ['surface_pressure', 'Air pressure', 'hPa'], ['shortwave_radiation', 'Sunlight', 'W/m²']];
    this.box = i => 270 + i * 145; this.sig = V.map(([k, n, u], q) => { const v = D.signals[k], [lo, hi] = range(v), y = scale(lo, hi, this.box(q) + 100, this.box(q)), sx = scale(0, v.length - 1, 1130, 1790), h = group(g); text(h, 860, this.box(q) + 48, n, { 'font-size':32 }); text(h, 860, this.box(q) + 86, u, { fill:C.grey, 'font-size':26 }); return q ? wipe(stroke(h, v.map((t, j) => [sx(j), y(t)]), { stroke:C.b30, 'stroke-width':2.5 }), svg, 1120, this.box(q) - 10, 690, 130) : null; });
    text(g, 860, 1030, 'Open-Meteo reanalysis: weather model plus real observations', { fill:C.grey });
    this.two = group(svg); DataScene.build(this.two, sec); this.h2 = this.h.textContent;
  },
  go(step, dur, entering) {
    this.h.textContent = step ? this.h2 : `Four years, every hour: ${D.report.rows.toLocaleString('en-US')} rows of Cholistan weather`;
    fade(this.first, !step, dur); fade(this.two, step > 0, dur, .2); DataScene.box.style.opacity = step ? 1 : 0; DataScene.go(Math.max(0, step - 1), dur, step === 1);
    if (!step) { this.sig.forEach((n, i) => n && (entering && dur ? gsap.fromTo(n._r, { attr:{ width:0 } }, { attr:{ width:690 }, duration:1.4, delay:.5 + .15 * i, overwrite:true }) : gsap.set(n._r, { attr:{ width:690 } })));
      if (entering && dur) gsap.fromTo(this.ring, { attr:{ r:14 }, opacity:1 }, { attr:{ r:70 }, opacity:0, duration:1.5, repeat:2 }); else this.ring.setAttribute('opacity', 0);
      Line.to({ pts:tempBox(1130, 1790, this.box(0), this.box(0) + 100), w:3, color:C.tint }, dur * 1.3); }
  } };

/* --- 13: training, from the real logs --- */
Scenes.training = {
  build(svg) {
    const g = group(svg), cx = 400, cy = 640, r = 175; this.loop = g; el('circle', { cx, cy, r, fill:'none', stroke:C.g30, 'stroke-width':10 }, g);
    this.arc = el('circle', { cx, cy, r, fill:'none', stroke:C.tint, 'stroke-width':10, 'stroke-dasharray':`${r * 1.1} ${r * 6}`, 'stroke-linecap':'round' }, g);
    [['Guess', -90, 'middle', 0, -34], ['Compare', 30, 'start', 34, 24], ['Correct', 150, 'end', -34, 24]].forEach(([t, a, an, dx, dy]) => { const k = a * Math.PI / 180, x = cx + r * Math.cos(k), y = cy + r * Math.sin(k); el('circle', { cx:x, cy:y, r:20, fill:C.ink }, g); text(g, x + dx, y + dy, t, { 'font-size':44, class:'svg-text svg-num', 'text-anchor':an }); });
    text(g, cx, cy + 4, 'one full round\n= one epoch', { 'text-anchor':'middle', fill:C.grey });
    const x = scale(1, 10, 960, 1580), y = scale(.19, .235, 860, 360), ax = this.ax = group(svg); text(ax, 900, 300, 'Error on validation data, 96 hours ahead', { fill:C.grey }); el('line', { x1:930, x2:1610, y1:860, y2:860, stroke:C.ink, 'stroke-width':2.5 }, ax);
    [.19, .20, .21, .22, .23].forEach(v => text(ax, 910, y(v) + 9, v.toFixed(2), { fill:C.grey, 'text-anchor':'end', 'font-size':26 })); [1, 4, 7, 10].forEach(v => text(ax, x(v), 902, v, { fill:C.grey, 'text-anchor':'middle', 'font-size':26 })); text(ax, 1270, 950, 'epoch', { fill:C.grey, 'text-anchor':'middle', 'font-size':26 });
    this.c = [['DLinear', 336], ['FEDformer', 96]].map(([m, L]) => { const runs = D.curves.filter(c => c.model === m && c.seq_len === L), lines = group(svg), dots = group(svg); runs.forEach(c => { stroke(lines, c.val_loss.map((v, i) => [x(i + 1), y(v)]), { ...look(m), 'stroke-width':3.5 }); el('circle', { cx:x(c.saved_epoch), cy:y(Math.min(...c.val_loss)), r:11, fill:C.bg, stroke:look(m).stroke, 'stroke-width':4 }, dots); });
      const last = runs[0].val_loss.at(-1), q = group(dots); text(q, 1622, y(last) - 4, m, { fill:look(m).stroke, 'font-weight':600, 'font-size':32 }); text(q, 1622, y(last) + 34, m === 'DLinear' ? 'laptop' : 'Colab T4 GPU', { fill:C.grey }); return [wipe(lines, svg, 940, 300, 670, 620), dots]; });
    this.note = text(svg, 930, 1010, '3 training runs each. Circle = the version I keep', { fill:C.grey });
  },
  go(step, dur) {
    if (this.spin) this.spin.kill(); if (dur) this.spin = gsap.fromTo(this.arc, { rotation:-90, svgOrigin:'400 640' }, { rotation:270, duration:4, repeat:-1, ease:'none' }); else gsap.set(this.arc, { rotation:-90, svgOrigin:'400 640' });
    fade(this.ax, step >= 1, dur); fade(this.note, step >= 1, dur, .6); this.c.forEach(([l, d], i) => { open(l, step > i, dur * 1.6, dur ? .3 : 0); fade(d, step > i, dur, 1.7); });
    Line.to({ pts:i => { const a = i / (N - 1) * 2 * Math.PI - Math.PI / 2; return [400 + 175 * Math.cos(a), 640 + 175 * Math.sin(a)]; }, w:3, color:C.b30, o:.5 }, dur * 1.3);
  } };

/* --- 14: forecasts, then errors --- */
Scenes.clean = {
  build(svg) {
    document.getElementById('clean-h').textContent = COPY.clean;
    const x = scale(0, 191, 120, 940), xs = scale(0, 95, x(96), x(191)), all = temp.slice(240).concat(D.dlinear, D.fedformer || []), [lo, hi] = range(all), y = scale(lo, hi, 800, 400); this.y = y; this.x = x;
    el('rect', { x:x(96), y:360, width:x(191) - x(96), height:480, fill:C.b12, opacity:.6 }, svg);
    text(svg, 120, 900, 'Known past', { fill:C.grey }); text(svg, x(96), 900, 'Next 4 days', { fill:C.grey }); text(svg, 120, 335, 'Temperature in °C, one typical test case', { fill:C.grey });
    [Math.ceil(lo / 5) * 5, Math.floor(hi / 5) * 5].forEach(v => text(svg, 106, y(v) + 9, v, { fill:C.grey, 'text-anchor':'end', 'font-size':26 }));
    this.f = []; for (const [m, a] of [['FEDformer', D.fedformer], ['DLinear', D.dlinear]]) if (a) this.f.push(wipe(stroke(svg, a.map((v, i) => [xs(i), y(v)]), look(m)), svg, x(95), 300, 460, 600));
    const key = group(svg); this.key = key; [['Real weather', { stroke:C.ink, 'stroke-width':3 }], ['DLinear', look('DLinear')], ['FEDformer', look('FEDformer')]].forEach(([t, l], i) => { const kx = 120 + [0, 270, 480][i]; el('line', { x1:kx, x2:kx + 52, y1:968, y2:968, ...l }, key); text(key, kx + 66, 978, t); });
    const H = [96, 192, 336, 720], g = group(svg); this.err = g; const cx = scale(0, 3, 1110, 1490), M = ['DLinear', 'FEDformer', 'Seasonal-naive', 'Repeat-last'].filter(m => S(m, 96)), top = 1.25, cy = scale(0, top, 840, 380);
    text(g, 1090, 335, 'Test error (MSE), all five variables', { fill:C.grey }); el('line', { x1:1090, x2:1510, y1:840, y2:840, stroke:C.ink, 'stroke-width':2.5 }, g); [0, .5, 1].forEach(v => text(g, 1072, cy(v) + 9, v, { fill:C.grey, 'text-anchor':'end', 'font-size':26 }));
    H.forEach((h, i) => text(g, cx(i), 882, h, { 'text-anchor':'middle', fill:C.grey, 'font-size':26 })); text(g, 1300, 926, 'hours ahead', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 });
    this.lines = M.map(m => { const v = H.map(h => S(m, h).mse_mean); return { m, y:cy(v[3]), n:wipe(stroke(g, v.map((q, i) => [cx(i), cy(q)]), look(m)), svg, 1080, 300, 430, 600) }; });
    this.names = spread(this.lines, 40).map(d => { const t = text(g, 1516, d.ly + 9, NAME[d.m], { fill:d.m === 'DLinear' ? C.tint : d.m === 'FEDformer' ? C.ink : C.grey, 'font-weight':d.m === 'DLinear' ? 600 : 400 }); return t; });
  },
  go(step, dur) {
    const x = this.x, y = this.y;
    Line.to({ pts:i => i < 240 ? [120, y(temp[240])] : [x(i - 240), y(temp[i])], a:i => i < 240 ? 0 : i <= 336 || step ? 1 : 0, w:3 }, dur * 1.2);
    this.f.forEach((n, i) => open(n, step >= 1, dur * 1.3, dur ? .2 + .3 * i : 0)); fade(this.key, step >= 1, dur);
    fade(this.err, step >= 2, dur); this.lines.forEach((d, i) => open(d.n, step >= 2, dur * 1.2, dur ? .3 : 0)); this.names.forEach(n => fade(n, step >= 2, dur, 1.2));
  } };

/* --- 15: break the sensors --- */
Scenes.holes = {
  build(svg) {
    document.getElementById('holes-h').textContent = COPY.holes;
    this.pts0 = tempBox(120, 1060, 470, 760, 0, 335); const n = 336;
    this.lost = [new Set(), new Set(D.lost_at[10]), new Set(D.lost_at[20]), new Set(D.lost_at[30]), new Set(D.outage_at)];
    this.fill = this.lost.map((L, k) => { const g = group(svg, { opacity:0 }); let i = 0; while (i < n) { if (!L.has(i)) { i++; continue; } let j = i; while (j < n && L.has(j)) j++; const a = i ? this.pts0(i - 1) : [120, this.pts0(Math.min(j, n - 1))[1]], b = j < n ? this.pts0(j) : [1060, this.pts0(i - 1)[1]]; stroke(g, [a, b], { stroke:C.tint, 'stroke-width':k === 4 ? 5 : 4, 'stroke-dasharray':k === 4 ? '4 12' : undefined }); i = j; } return g; });
    this.big = text(svg, 120, 380, '0%', { 'font-size':110, class:'svg-text svg-num' }); this.sub = text(svg, 400, 376, 'of readings missing', { 'font-size':36 });
    this.k1 = text(svg, 120, 850, 'Gaps are filled with straight lines (blue)', { fill:C.tint });
    this.k2 = text(svg, 120, 850, 'Same share missing, but in 24-hour outages', { fill:C.tint, 'font-weight':600 });
    const g = group(svg), M = ['DLinear', 'FEDformer', 'Seasonal-naive'].filter(m => S(m, 96)); this.g = g; const mx = Math.max(...M.map(m => S(m, 96, .3, 'outage').rise_pct_mean)), top = Math.ceil(mx / 10) * 10, x = scale(0, 30, 1240, 1560), y = scale(0, top, 840, 420);
    text(g, 1200, 335, 'Rise in error, 96 hours ahead', { fill:C.grey }); el('line', { x1:1220, x2:1580, y1:840, y2:840, stroke:C.ink, 'stroke-width':2.5 }, g);
    for (let v = 0; v <= top; v += top > 30 ? 20 : 10) text(g, 1202, y(v) + 9, v + '%', { 'text-anchor':'end', fill:C.grey, 'font-size':26 }); [0, 10, 20, 30].forEach(v => text(g, x(v), 882, v + '%', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 })); text(g, 1400, 926, 'readings missing', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 });
    const pts = (m, p) => [0, .1, .2, .3].map(r => [x(r * 100), y(S(m, 96, r, p).rise_pct_mean)]);
    this.rand = M.map(m => wipe(stroke(g, pts(m, 'random'), look(m)), svg, 1230, 300, 345, 640)); this.xw = [10, 121, 228, 345];
    this.out = M.map(m => wipe(stroke(g, pts(m, 'outage'), look(m)), svg, 1230, 300, 345, 640));
    this.l1 = text(g, 1580, 806, 'Random gaps:\nalmost no rise', { opacity:0 });
    this.names = spread(M.map(m => ({ m, y:pts(m, 'outage')[3][1] })), 40).map(d => text(g, 1580, d.ly + 9, NAME[d.m], { opacity:0, fill:d.m === 'DLinear' ? C.tint : d.m === 'FEDformer' ? C.ink : C.grey, 'font-weight':d.m === 'DLinear' ? 600 : 400 }));
  },
  go(step, dur, entering) {
    const L = this.lost[step], o = step === 4;
    Line.to({ pts:i => this.pts0(Math.min(i, 335)), a:i => i > 335 || L.has(i) ? 0 : 1, w:4 }, dur * (entering ? 1.2 : .7));
    this.fill.forEach((g, i) => fade(g, i === step && step > 0, dur, .5));
    this.big.firstChild.textContent = [0, 10, 20, 30, 30][step] + '%';
    fade(this.k1, step > 0 && !o, dur, .5); fade(this.k2, o, dur, .3);
    this.rand.forEach(n => T(n._r, { attr:{ width:this.xw[Math.min(step, 3)] } }, dur * .8, dur ? .4 : 0)); this.out.forEach(n => open(n, o, dur * 1.4, dur ? .5 : 0));
    fade(this.l1, step === 3, dur, 1); this.names.forEach(n => fade(n, o, dur, 1.7));
  } };

/* --- 16: the answer --- */
Scenes.answer = {
  build(svg) {
    document.getElementById('answer-h').textContent = COPY.answer;
    const g = group(svg), M = ['DLinear', 'FEDformer'].filter(m => S(m, 96)); this.g = g;
    const H = [96, 192, 336, 720], rows = [['Clean', 0, 'random'], ['30% random gaps', .3, 'random'], ['30% in day-long outages', .3, 'outage']], lo = .25, hi = .5, bx = [560, 1000, 1440];
    this.cols = rows.map(([t, r, p], c) => { const q = group(g), x = scale(0, 3, bx[c] - 40, bx[c] + 250), y = scale(lo, hi, 900, 570); text(q, bx[c] - 40, 520, t, { fill:C.paper, 'font-size':30 });
      el('line', { x1:bx[c] - 40, x2:bx[c] + 250, y1:920, y2:920, stroke:C.b30, 'stroke-width':2 }, q); H.forEach((h, i) => text(q, x(i), 952, h, { 'text-anchor':'middle', fill:C.b30, 'font-size':24 }));
      M.forEach(m => stroke(q, H.map((h, i) => [x(i), y(S(m, h, r, p).mse_mean)]), look(m))); return q; });
    const y = scale(lo, hi, 900, 570); [.3, .4, .5].forEach(v => text(g, 480, y(v) + 9, v.toFixed(1), { fill:C.b30, 'text-anchor':'end', 'font-size':26 }));
    text(g, 120, 590, 'Test error (MSE)', { fill:C.b30 }); [['DLinear', 660], ['FEDformer', 720]].forEach(([m, ky]) => { el('line', { x1:120, x2:180, y1:ky, y2:ky, ...look(m) }, g); text(g, 196, ky + 10, m, { fill:C.paper, 'font-size':30 }); }); text(g, 120, 952, 'hours ahead', { fill:C.b30, 'font-size':24 });
    this.lim = text(svg, 120, 1048, COPY.limits, { fill:C.b30, 'font-size':28 });
  },
  go(step, dur, entering) {
    if (entering && dur) this.cols.forEach((q, i) => gsap.fromTo(q, { opacity:0 }, { opacity:1, duration:.6, delay:.5 + .35 * i })); fade(this.lim, step >= 1, dur);
    Line.to({ pts:i => [i / (N - 1) * 1920, 1100 + (i % 2)], color:C.paper, o:0 }, dur);
  } };

/* --- 17: DLinear running inside this page (see live.js) --- */
Scenes.live = {
  build(svg, sec) {
    const m = this.m = Live.load(window.LIVE), $ = id => document.getElementById(id), x = scale(0, 431, 120, 1470), y = scale(0, 50, 640, 240); Object.assign(this, { x, y, at:1919, rate:0, outage:false, fed:null });
    this.max = m.temperature.length - 432; el('rect', { x:x(336), y:230, width:x(431) - x(336), height:420, fill:C.b12 }, svg);
    [0, 20, 40].forEach(v => { el('line', { x1:120, x2:1470, y1:y(v), y2:y(v), stroke:C.g30, 'stroke-width':1.5 }, svg); text(svg, 106, y(v) + 9, v, { fill:C.grey, 'text-anchor':'end', 'font-size':26 }); });
    this.known = stroke(svg, [[0, 0]], { 'stroke-width':3 }); this.gaps = stroke(svg, [[0, 0]], { stroke:C.tint, 'stroke-width':4, 'stroke-dasharray':'3 8' }); this.real = stroke(svg, [[0, 0]], { 'stroke-width':3 });
    this.fl = stroke(svg, [[0, 0]], { ...look('FEDformer') }); this.fc = stroke(svg, [[0, 0]], { stroke:C.tint, 'stroke-width':6 }); this.tr = stroke(svg, [[0, 0]], { stroke:C.tint, 'stroke-width':4 }); this.re = stroke(svg, [[0, 0]], { stroke:C.b60, 'stroke-width':3 });
    text(svg, 120, 690, 'Input: 14 days of temperature, °C', { fill:C.grey }); text(svg, x(336), 690, 'Next 4 days (white: real)', { fill:C.grey });
    text(svg, x(336) + 24, 775, 'Trend', { fill:C.tint }); text(svg, x(336) + 24, 855, 'Remainder', { fill:C.b60 });
    text(svg, 1530, 268, 'Average miss', { fill:C.grey }); this.err = text(svg, 1530, 362, '', { 'font-size':92, class:'svg-text svg-num', fill:C.tint }); text(svg, 1530, 412, 'DLinear, computed now', { fill:C.tint, 'font-size':26 });
    this.ferr = text(svg, 1530, 510, '', { 'font-size':60, class:'svg-text svg-num' }); this.fcap = text(svg, 1530, 556, 'FEDformer, saved, no gaps', { 'font-size':26 });
    this.when = text(svg, 1530, 640, '', { fill:C.ink }); text(svg, 120, 1040, 'Keys: P play, G gaps, O outages, F FEDformer', { fill:C.grey, 'font-size':24 });
    this.masks = {}; this.el = { play:$('lv-play'), date:$('lv-date'), rate:$('lv-rate'), out:$('lv-rate-o'), kind:$('lv-kind'), fed:$('lv-fed') }; const e = this.el; e.date.max = this.max;
    const done = b => b.blur(); // give the arrow keys back to the slides
    e.play.onclick = () => { this.play(!this.on); done(e.play); }; e.date.oninput = () => { this.play(false); this.set({ at:+e.date.value, fed:null }); }; e.date.onchange = () => done(e.date);
    e.rate.oninput = () => this.set({ rate:+e.rate.value }); e.rate.onchange = () => done(e.rate); e.kind.onclick = () => { this.set({ outage:!this.outage, rate:this.rate || 30 }); done(e.kind); };
    e.fed.onclick = () => { const F = m.fedformer; if (!F.length) return; this.play(false); this.n = ((this.n ?? -1) + 1) % F.length; this.set({ at:F[this.n].at, fed:F[this.n] }); done(e.fed); };
    document.addEventListener('keydown', k => { if (current !== 'live' || k.ctrlKey || k.metaKey || k.altKey) return; const f = { p:() => e.play.click(), g:() => this.set({ rate:(this.rate + 10) % 40 }), o:() => e.kind.click(), f:() => e.fed.click() }[k.key.toLowerCase()]; if (f) { k.preventDefault(); k.stopImmediatePropagation(); f(); } }, true);
    let c = 0; gsap.ticker.add(() => { if (this.on && ++c % 3 === 0) { this.set({ at:this.at + 1 > this.max ? 0 : this.at + 1, fed:null }); } });
  },
  play(on) { this.on = on; this.el.play.textContent = on ? 'Pause' : 'Play'; this.el.play.setAttribute('aria-pressed', on); },
  set(o) { Object.assign(this, o); this.draw(); },
  draw() {
    const { m, x, y, at, el:e } = this, key = this.rate + '|' + this.outage, all = this.masks[key] ??= Live.mask(m.temperature.length, this.rate / 100, this.outage, 7), lost = all.slice(at, at + 336), r = Live.run(m, at, lost), t = m.temperature.slice(at, at + 432);
    let k = '', g = '', pen = false; for (let i = 0; i < 336; i++) { const p = x(i).toFixed(1) + ' ' + y(r.input[i]).toFixed(1); if (lost[i]) { if (!lost[i - 1] && i) g += 'M' + x(i - 1).toFixed(1) + ' ' + y(r.input[i - 1]).toFixed(1); g += (g && i && (lost[i - 1] || i) ? 'L' : 'M') + p; pen = false; } else { if (lost[i - 1] && g) g += 'L' + p; k += (pen ? 'L' : 'M') + p; pen = true; } }
    const S2 = (n, a, i0, f) => n.setAttribute('d', path(a.map((v, i) => [x(i0 + i), f(v)])));
    this.known.setAttribute('d', k || 'M0 0'); this.gaps.setAttribute('d', g || 'M0 0'); S2(this.real, t.slice(335), 335, y); S2(this.fc, r.forecast, 336, y); S2(this.tr, r.trend, 0, scale(5, 45, 810, 720)); S2(this.re, r.rest, 0, scale(-15, 15, 890, 805));
    const miss = f => f.reduce((s, v, i) => s + Math.abs(v - t[336 + i]), 0) / 96; this.err.firstChild.textContent = miss(r.forecast).toFixed(1) + ' °C';
    if (this.fed) { S2(this.fl, this.fed.forecast, 336, y); this.ferr.firstChild.textContent = miss(this.fed.forecast).toFixed(1) + ' °C'; } [this.fl, this.ferr, this.fcap].forEach(n => n.setAttribute('opacity', this.fed ? 1 : 0));
    const d = new Date(Date.parse(m.first_hour_utc.replace(' ', 'T') + 'Z') + (at + 336 + 5) * 36e5); this.when.firstChild.textContent = 'from ' + d.toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric', timeZone:'UTC' });
    e.date.value = at; e.rate.value = this.rate; e.out.textContent = this.rate + '%'; e.kind.setAttribute('aria-pressed', this.outage);
  },
  go(step, dur, entering) {
    if (entering) { this.play(false); this.n = -1; this.set({ at:1919, rate:0, outage:false, fed:null }); }
    Line.to({ pts:i => [this.x(i), this.y(this.m.temperature[1919 + i])], w:3, o:0 }, dur * 1.2);
  },
  leave() { this.play(false); }
};

/* === BACKUP TABLES === */
function table(id, head, rows, foot) { const t = document.createElement('table'); t.className = 't'; t.innerHTML = '<thead><tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => `<td${c && c.best ? ' class="best"' : ''}>${c && c.v !== undefined ? c.v : c}</td>`).join('') + '</tr>').join('') + '</tbody>'; const s = document.getElementById(id); s.append(t); const f = document.createElement('div'); f.className = 'foot'; f.textContent = foot; s.append(f); }
const H4 = [96, 192, 336, 720], ALL = ['DLinear', 'DLinear-L96', 'FEDformer', 'Seasonal-naive', 'Repeat-last'].filter(m => S(m, 96)), FULL = { 'DLinear':'DLinear (336 h input)', 'DLinear-L96':'DLinear (96 h input)', 'FEDformer':'FEDformer (96 h input)', 'Seasonal-naive':'Same as yesterday', 'Repeat-last':'Last value' };
function backups() {
  const pm = (m, s, k) => s ? `${m.toFixed(k)} ± ${s.toFixed(k)}` : m.toFixed(k), col = (key, k) => ALL.map(m => [FULL[m], ...H4.map(h => { const r = S(m, h), best = Math.min(...ALL.map(q => S(q, h)[key + '_mean'])); return { v:pm(r[key + '_mean'], r[key + '_seed_sd'], k), best:r[key + '_mean'] === best }; })]);
  const hh = H4.map(h => h + ' h');
  table('b1', ['MSE, all variables', ...hh], [...col('mse', 3), [{ v:'<b>Temperature error (MAE, °C)</b>' }, '', '', '', ''], ...col('temp_mae_c', 2)], 'Mean ± spread over 3 training runs. Blue is the lowest error in its column.');
  const dif = o => H4.map(h => { const d = D.differences.find(q => q.other === o && q.pred_len === h); return d ? `${d.dlinear_minus_other_mse.toFixed(3)}<br><small>${d.ci_low.toFixed(3)} to ${d.ci_high.toFixed(3)}</small>` : ''; });
  table('b2', ['Difference in MSE', ...hh], [['DLinear 336 h − FEDformer', ...dif('FEDformer')], ['DLinear 96 h − FEDformer', ...dif('FEDformer (vs DLinear-L96)')], ['DLinear 336 h − its 96 h version', ...dif('DLinear-L96')]], 'A negative number means the first model has less error. Small numbers: 95% range from resampling whole weeks. If the range includes 0, there is no clear winner.');
  const V = [['temperature_2m', 'Temperature'], ['relative_humidity_2m', 'Humidity'], ['wind_speed_10m', 'Wind speed'], ['surface_pressure', 'Air pressure'], ['shortwave_radiation', 'Sunlight']], mm = ALL.filter(m => m !== 'Repeat-last');
  table('b3', ['MSE, 96 hours ahead', ...mm.map(m => FULL[m])], V.map(([k, n]) => { const v = mm.map(m => D.per_variable.find(r => r.model === m && r.pred_len === 96)['mse_' + k]); return [n, ...v.map(q => ({ v:q.toFixed(3), best:q === Math.min(...v) }))]; }), 'Each variable is scaled to the same size first, so the rows can be compared. Blue is the lowest error in its row.');
  table('b4', ['Rise in MSE', ...hh], ['random', 'outage'].flatMap(p => [.1, .3].flatMap(r => ALL.filter(m => m !== 'Repeat-last').map(m => [`${FULL[m]}, ${r * 100}% ${p === 'random' ? 'random' : 'outages'}`, ...H4.map(h => { const v = S(m, h, r, p).rise_pct_mean; return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'; })]))), '');
  document.querySelector('#b4 table').style.cssText = 'font-size:25px;top:190px'; document.querySelectorAll('#b4 td,#b4 th').forEach(c => c.style.padding = '6px 16px 6px 0');
  table('b5', ['Setting', 'DLinear', 'FEDformer'], [['Input length', '336 h (and 96 h control)', '96 h'], ['Weights, 96 h forecast', D.parameters.DLinear.toLocaleString('en-US'), D.parameters.FEDformer.toLocaleString('en-US')], ['Batch size', '16', '32'], ['Learning rate', '0.0001, halved each epoch', '0.0001, halved each epoch'], ['Epochs', 'up to 10, early stop after 3', 'up to 10, early stop after 3'], ['Training seeds', '2021, 2022, 2023', '2021, 2022, 2023'], ['Trained on', 'laptop CPU', 'Colab T4 GPU, mixed precision']], 'Both use the authors’ own settings for their Weather dataset. I tuned nothing.');
}

/* === START === */
backups();
document.querySelectorAll('.slides > section').forEach((s, i) => { if (s.id === 'title') return; const p = document.createElement('div'); p.className = 'pageno'; p.textContent = i + 1; s.append(p); });
buildAll();
Line.init(document.querySelector('.slides'));
Reveal.initialize({ width:1920, height:1080, margin:0, minScale:.1, maxScale:4, center:false, controls:false, progress:false, slideNumber:false, hash:true, transition:still ? 'none' : 'fade', backgroundTransition:still ? 'none' : 'fade', transitionSpeed:'default', plugins:[RevealNotes] }).then(() => { document.fonts.ready.then(() => { sync(true); document.body.dataset.ready = 1; }); });
Reveal.on('slidechanged', sync); Reveal.on('fragmentshown', sync); Reveal.on('fragmenthidden', sync);
/* T shows a talk timer, Shift+T restarts it. S opens the speaker view with notes. */
let t0 = null; const box = document.getElementById('timer');
Reveal.addKeyBinding({ keyCode:84, key:'T', description:'Show or hide the timer' }, () => { if (t0 === null) t0 = Date.now(); box.style.display = box.style.display === 'block' ? 'none' : 'block'; });
document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'T') t0 = Date.now(); });
setInterval(() => { if (t0) { const s = Math.floor((Date.now() - t0) / 1000); box.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
