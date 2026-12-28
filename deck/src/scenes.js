/* === COPY that depends on results. Checked against results/ by tests/test_numbers.py === */
const COPY = {
  clean: "PLACEHOLDER clean headline goes here when results exist",
  holes: "Scattered gaps barely matter. Day-long outages do",
  answer: "PLACEHOLDER answer sentence, written once all results exist",
  limits: "One place, reanalysis data, simulated failures. Real sensors may fail differently.",
};
/* === SCENES: one per slide. go(step) always describes the complete picture for that step === */
const lineRange = range(temp);
const deg = v => `${Math.round(v)} °C`;

/* --- dunes made of real temperature curves (slides 1 and 12) --- */
function dunes(svg) {
  const g = group(svg), smooth = (a, k) => a.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - k); j <= Math.min(a.length - 1, i + k); j++) { s += a[j]; n++; } return s / n; });
  const sun = el('circle', { cx:1500, cy:640, r:112, fill:'#DFE4EC' }, g);
  const layer = (a, n, y0, y1, fill) => { const v = smooth(a, 4).slice(0, n), [lo, hi] = range(v), sx = scale(0, n - 1, -20, 1940), sy = scale(lo, hi, y1, y0); return el('path', { d:path(v.map((t, i) => [sx(i), sy(t)])) + 'L1940 1100L-20 1100Z', fill }, g); };
  const back = [layer(D.dunes.jan, 62, 600, 770, '#5B74AE'), layer(D.dunes.apr, 100, 690, 850, '#3C5798'), layer(D.dunes.oct, 150, 770, 900, '#234183')];
  const pts = duneLine(), front = el('path', { d:path(Array.from({ length:N }, (_, i) => pts(i))) + 'L1960 1100L-40 1100Z', fill:'#071B49' }, g);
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

/* --- 2: map and failing signal --- */
Scenes.why = {
  build(svg) {
    const M = D.map, px = lon => 110 + (lon - 60.8) * 43.5, py = lat => 1010 - (lat - 23.6) * 50.3;
    const land = group(svg); this.land = land;
    M.pakistan.forEach(r => el('path', { d:path(r.map(p => [px(p[0]), py(p[1])])) + 'Z', fill:C.b12 }, land));
    M.rivers.forEach(r => stroke(land, r.map(p => [px(p[0]), py(p[1])]), { stroke:C.b30, 'stroke-width':3 }));
    const site = [px(71.33), py(28.77)], isb = [px(73.05), py(33.68)];
    el('circle', { cx:isb[0], cy:isb[1], r:6, fill:C.grey }, land); text(land, isb[0] - 18, isb[1] + 9, 'Islamabad', { fill:C.grey, 'text-anchor':'end' });
    this.ring = el('circle', { cx:site[0], cy:site[1], r:14, fill:'none', stroke:C.blue, 'stroke-width':4 }, svg);
    el('circle', { cx:site[0], cy:site[1], r:11, fill:C.blue }, svg);
    text(svg, site[0] - 22, site[1] - 20, 'Cholistan', { 'font-size':38, 'text-anchor':'end', class:'svg-text svg-num', fill:C.blue });
    this.lead = stroke(svg, [[site[0] + 24, site[1]], [900, site[1]], [900, 640], [960, 640]], { stroke:C.blue, 'stroke-width':2.5 });
    const y = tempBox(980, 1800, 500, 780), [lo, hi] = lineRange;
    text(svg, 980, 420, 'Air temperature near Derawar Fort, 18 days');
    text(svg, 1816, 510, deg(hi), { fill:C.grey }); text(svg, 1816, 790, deg(lo), { fill:C.grey });
    this.lost = text(svg, 1520, 905, 'Signal lost', { fill:C.blue, 'font-size':54, class:'svg-text svg-num', opacity:0 });
    this.br = stroke(svg, [[1490, 830], [1490, 846], [1800, 846], [1800, 830]], { stroke:C.blue, opacity:0 });
    this.pts = y;
  },
  alive(i) { return i < 268 || (i > 281 && i < 286); },
  go(step, dur, entering) {
    if (entering && dur) { gsap.fromTo(this.land, { opacity:0 }, { opacity:1, duration:.8 }); gsap.fromTo(this.ring, { attr:{ r:14 }, opacity:1 }, { attr:{ r:70 }, opacity:0, duration:1.5, delay:.9, repeat:1 }); this.lead.setAttribute('pathLength', 1); gsap.fromTo(this.lead, { attr:{ 'stroke-dasharray':'0 1' } }, { attr:{ 'stroke-dasharray':'1 0' }, duration:.9, delay:.7 }); }
    if (!dur) this.ring.setAttribute('opacity', 0);
    const base = { pts:this.pts, w:4 }, off = { ...base, a:i => this.alive(i) ? 1 : 0 };
    if (step && dur) { // two flickers, then silence
      Line.to(off, .08); gsap.delayedCall(.22, () => current === 'why' && Line.to(base, .05)); gsap.delayedCall(.42, () => current === 'why' && Line.to(off, .1)); gsap.delayedCall(.62, () => current === 'why' && Line.to(base, .05)); gsap.delayedCall(.75, () => current === 'why' && Line.to(off, .5)); }
    else Line.to(step ? off : base, dur * 1.3);
    fade(this.lost, step >= 1, dur, .9); fade(this.br, step >= 1, dur, .9);
  } };

/* --- 3: sliding window, real forecasts from the 96-hour DLinear --- */
Scenes.window = {
  build(svg) {
    this.pts = tempBox(120, 1800, 430, 760); const [lo, hi] = lineRange, sx = scale(0, N - 1, 120, 1800), sy = scale(lo, hi, 760, 430); this.sx = sx;
    const w = sx(96) - sx(0); this.w = w;
    this.win = group(svg);
    el('rect', { x:120, y:380, width:w, height:430, fill:C.b12 }, this.win);
    el('rect', { x:120 + w, y:380, width:w, height:430, fill:'none', stroke:C.blue, 'stroke-width':3, 'stroke-dasharray':'12 9' }, this.win);
    text(this.win, 120 + w / 2, 866, 'Known past', { 'text-anchor':'middle', 'font-size':36 }); text(this.win, 120 + w / 2, 908, '4 days', { 'text-anchor':'middle', fill:C.grey });
    text(this.win, 120 + 1.5 * w, 866, 'Forecast', { 'text-anchor':'middle', 'font-size':36, fill:C.blue, 'font-weight':600 }); text(this.win, 120 + 1.5 * w, 908, 'next 4 days', { 'text-anchor':'middle', fill:C.grey });
    this.f = D.slide3.map(s => { const n = stroke(svg, s.forecast.map((v, i) => [sx(s.at + 96 + i), sy(v)]), { stroke:C.blue, 'stroke-width':6 }); return wipe(n, svg, sx(s.at + 95), 300, w + 20, 600); });
    this.cap = text(svg, 120, 985, 'Blue is a real DLinear forecast. Black is what the weather then did.', { fill:C.grey });
  },
  go(step, dur) {
    const k = Math.max(0, step - 1), at = D.slide3[k].at;
    fade(this.win, step > 0, dur); T(this.win, { x:this.sx(at) - 120 }, step ? dur * 1.3 : 0, 0, 'power3.inOut');
    this.f.forEach((n, i) => open(n, step > 0 && i === k, dur * 1.4, dur ? 1.1 : 0));
    fade(this.cap, step > 0, dur, .8);
    Line.to({ pts:this.pts, w:step ? 3 : 4, a:i => !step ? 1 : i >= at && i <= at + 96 ? 1 : i > at + 96 && i <= at + 192 ? .55 : .16 }, dur * 1.3);
  } };

/* --- 4: Transformer against one linear layer --- */
Scenes.question = {
  build(svg) {
    const P = D.parameters, big = group(svg), web = group(big), one = group(svg); this.big = big; this.one = one; this.rows = [];
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; const cols = 30, x = i => 150 + i * 34, ys = [800, 690, 580, 470, 360];
    ys.forEach((y, r) => { const g = group(big); this.rows.push(g);
      if (r) for (let i = 0; i < cols; i += 1) for (let q = 0; q < 9; q++) { const j = Math.floor(rnd() * cols); el('line', { x1:x(i), y1:ys[r - 1] - 13, x2:x(j), y2:y + 13, stroke:C.ink, 'stroke-width':.8, opacity:.34 }, g); }
      for (let i = 0; i < cols; i++) el('rect', { x:x(i) - 9, y:y - 11, width:18, height:22, fill:r % 2 ? C.ink : C.grey }, g); });
    text(big, 150, 292, 'FEDformer, a Transformer', { 'font-size':36 });
    text(big, 1136, 292, (P.FEDformer / 1e6).toFixed(1) + ' million weights', { 'font-size':50, class:'svg-text svg-num', 'text-anchor':'end' });
    const a = 14, b = 10, xa = i => 1300 + i * 37, xb = i => 1374 + i * 37; this.links = [];
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) this.links.push(el('line', { x1:xa(i), y1:790, x2:xb(j), y2:596, stroke:C.blue, 'stroke-width':1.3, opacity:.42 }, one));
    for (let i = 0; i < a; i++) el('circle', { cx:xa(i), cy:800, r:10, fill:C.blue }, one);
    for (let j = 0; j < b; j++) el('circle', { cx:xb(j), cy:585, r:10, fill:C.blue }, one);
    text(one, 1796, 470, 'DLinear', { 'font-size':36, fill:C.blue, 'text-anchor':'end' });
    text(one, 1796, 532, P.DLinear.toLocaleString('en-US') + ' weights', { 'font-size':50, class:'svg-text svg-num', fill:C.blue, 'text-anchor':'end' });
    this.in = text(svg, 120, 1040, 'Both get the same weather history', { fill:C.grey });
  },
  go(step, dur, entering) {
    this.rows.forEach((g, i) => { if (entering && dur) gsap.fromTo(g, { opacity:0 }, { opacity:1, duration:.5, delay:.5 + .3 * i }); }); fade(this.big, step >= 1 ? .45 : 1, dur); fade(this.one, step >= 1, dur, .1);
    Line.to({ pts:tempBox(120, 1800, 890, 985), w:3.5 }, dur * 1.2);
  } };

/* --- 5: how DLinear works, with the trained model's own parts --- */
Scenes.dlinear = {
  build(svg) {
    const u = 11.5, n = 336, past = D.past, fut = D.future, x = scale(0, n - 1, 120, 760), xf = scale(0, 95, 1300, 1660), mid = (lineRange[0] + lineRange[1]) / 2;
    const yT = v => 470 - (v - mid) * u, yR = v => 850 - v * u, yM = v => 660 - (v - mid) * u; Object.assign(this, { x, yM });
    this.trend = stroke(svg, D.trend.map((v, i) => [x(i), yT(v)]), { stroke:C.blue, 'stroke-width':6 });
    this.rem = stroke(svg, D.remainder.map((v, i) => [x(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    this.tl = group(svg); text(this.tl, 120, 316, 'Trend: the slow change', { fill:C.blue, 'font-size':34, 'font-weight':600 }); text(this.tl, 120, 1016, 'Remainder: the daily swing', { fill:C.b60, 'font-size':34, 'font-weight':600 });
    this.fans = [[470, C.blue], [850, C.b60]].map(([y, c]) => { const g = group(svg); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) el('line', { x1:880, y1:y - 80 + i * 20, x2:1150, y2:y - 60 + j * 30, stroke:c, 'stroke-width':1.6, opacity:.45 }, g); for (let i = 0; i < 9; i++) el('circle', { cx:880, cy:y - 80 + i * 20, r:7, fill:c }, g); for (let j = 0; j < 5; j++) el('circle', { cx:1150, cy:y - 60 + j * 30, r:7, fill:c }, g); text(g, 1015, y + 128, 'one linear layer', { 'text-anchor':'middle' }); return g; });
    this.ft = stroke(svg, D.trend_forecast.map((v, i) => [xf(i), yT(v)]), { stroke:C.blue, 'stroke-width':6 });
    this.fr = stroke(svg, D.remainder_forecast.map((v, i) => [xf(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    [this.ft, this.fr].forEach(n => wipe(n, svg, 1290, 200, 400, 800));
    this.sum = group(svg); this.real = stroke(this.sum, fut.map((v, i) => [xf(i), yM(v)]), { 'stroke-width':3 }); stroke(this.sum, D.dlinear.map((v, i) => [xf(i), yM(v)]), { stroke:C.blue, 'stroke-width':6 });
    text(this.sum, 1690, yM(D.dlinear[95]) - 6, 'Forecast', { fill:C.blue, 'font-weight':600 }); text(this.sum, 1690, yM(D.dlinear[95]) + 44, 'Real');
    this.plus = text(svg, 1222, 688, '+', { 'font-size':90, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.blue });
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

/* --- 6: paper and my results as paired dots --- */
Scenes.repro = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.35, .55, 420, 1700), y = i => 370 + i * 140; this.x = x; this.a = group(svg); this.b = group(svg); this.c = group(svg);
    const find = (r, h) => D.etth1_recipes.find(q => q.recipe === r && q.pred_len === h), pc = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
    H.forEach((h, i) => { const main = D.etth1_main[i], o = find('original', h), p = main.paper_mse;
      text(this.a, 120, y(i) + 12, `${h} hours ahead`, { 'font-size':34 }); el('line', { x1:x(.35), x2:x(.55), y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':1.5 }, this.a);
      el('circle', { cx:x(p), cy:y(i), r:19, fill:C.paper, stroke:C.ink, 'stroke-width':4 }, this.a);
      const g = group(this.b); el('line', { x1:x(p) + 20, x2:x(main.my_mse_mean), y1:y(i), y2:y(i), stroke:C.b60, 'stroke-width':5 }, g); el('circle', { cx:x(main.my_mse_mean), cy:y(i), r:13, fill:C.b60 }, g);
      text(g, x(main.my_mse_mean) + 30, y(i) + 10, pc(main.mse_diff_pct), { fill:C.grey, halo:1 });
      const k = group(this.c); el('circle', { cx:x(o.mse_mean), cy:y(i), r:12, fill:C.blue }, k); text(k, x(p) - 34, y(i) + 10, pc(o.diff_pct), { halo:1, fill:C.blue, 'font-weight':600, 'text-anchor':'end' }); });
    const p0 = D.etth1_main[0].paper_mse; text(this.a, x(p0), y(0) - 40, 'Paper', { 'text-anchor':'middle' });
    text(this.b, x(D.etth1_main[2].my_mse_mean) + 160, y(2) + 10, 'the authors’ script today', { fill:C.grey, halo:1 }); text(this.c, x(p0) + 70, y(0) - 40, 'their original recipe', { fill:C.blue, 'font-weight':600 });
    this.ax = group(svg); [.35, .40, .45, .50, .55].forEach(v => text(this.ax, x(v), 952, v.toFixed(2), { 'text-anchor':'middle', fill:C.grey })); text(this.ax, 420, 1010, 'Test error on the ETTh1 benchmark (MSE, lower is better), mean of 3 runs', { fill:C.grey });
  },
  go(step, dur, entering) {
    Line.to({ pts:i => [420 + i / (N - 1) * 1280, 905], w:3, color:C.ink }, dur * 1.2); // the line lies down and becomes the axis
    if (entering) fade(this.ax, 1, dur, .7);
    fade(this.b, step >= 1 ? (step >= 2 ? .45 : 1) : 0, dur); T(this.b, { x:step ? 0 : -60 }, dur * .9); fade(this.c, step >= 2, dur);
  } };

/* --- 7: the bridge --- */
Scenes.gap = {
  build(svg) {
    const bank = (x, w, up) => { const g = group(svg); el('path', { d:`M${x} 700L${x + w} 700L${x + w + (up ? 0 : -70)} 1100L${x + (up ? 70 : 0)} 1100Z`, fill:C.blue }, g); return g; };
    this.l = bank(0, 700, false); this.r = bank(1220, 700, true);
    text(this.l, 120, 780, 'The paper tested', { fill:C.b30 }); text(this.l, 120, 838, 'Nine benchmark datasets\nComplete inputs', { fill:C.paper, 'font-size':42 });
    text(this.r, 1320, 780, 'I add', { fill:C.b30 }); text(this.r, 1320, 838, 'Cholistan desert weather\nInputs with missing values\nA “same as yesterday” test', { fill:C.paper, 'font-size':42 });
    this.m = text(svg, 960, 905, 'Same models\nSame training code', { fill:C.paper, 'text-anchor':'middle', 'font-size':34 });
  },
  go(step, dur) {
    T(this.r, { opacity:step >= 1 ? 1 : 0, y:step >= 1 ? 0 : 420 }, dur * 1.2, 0, 'power3.out'); fade(this.m, step >= 2, dur, 1);
    const [lo, hi] = lineRange, pts = i => { const x = i / (N - 1) * 1960 - 20, s = Math.max(0, Math.min(1, (x - 640) / 640)), arch = Math.sin(Math.PI * s) * 70; return [x, 640 - arch - (temp[i] - lo) / (hi - lo) * 110 + 45]; };
    Line.to({ pts, color:C.paper, w:5, show:step >= 2 ? 1 : .365 }, dur * (step >= 2 ? 1.8 : 1.2), 0, 'power2.inOut');
  } };

/* --- 8: a year as a heatmap, then four years with the split --- */
Scenes.data = {
  build(svg, sec) {
    const R = D.report, lo = R.min.temperature_2m, hi = R.max.temperature_2m;
    document.getElementById('data-h').textContent = `Cholistan swings from ${Math.round(lo)} °C winter nights to ${Math.round(hi)} °C summer days`;
    const box = document.createElement('div'); box.className = 'abs'; box.style.cssText = 'left:210px;top:270px;width:1500px;height:420px'; sec.append(box); this.box = box;
    const ch = echarts.init(box, null, { renderer:'canvas', devicePixelRatio:2, width:1500, height:420 }), cells = [], flat = D.heatmap_2023.flat().filter(v => v !== null); D.heatmap_2023.forEach((row, d) => row.forEach((v, h) => v !== null && cells.push([d, h, v])));
    ch.setOption({ animation:false, grid:{ left:0, right:0, top:0, bottom:0 }, xAxis:{ type:'category', show:false, data:D.heatmap_2023.map((_, i) => i) }, yAxis:{ type:'category', show:false, data:[...Array(24).keys()] },
      visualMap:{ show:false, min:Math.min(...flat), max:Math.max(...flat), inRange:{ color:['#EDEFF1', '#B6BFD4', '#6D7FA9', '#0B2A6F', '#0C0C0E'] } }, series:[{ type:'heatmap', data:cells, silent:true, progressive:0, itemStyle:{ borderWidth:0 } }] });
    [[0, 'midnight'], [6, '6 am'], [12, 'noon'], [18, '6 pm']].forEach(([h, s]) => text(svg, 192, 690 - (h + .5) * 17.5 + 9, s, { 'text-anchor':'end', fill:C.grey, 'font-size':26 }));
    ['Jan', 'Apr', 'Jul', 'Oct'].forEach((m, i) => text(svg, 210 + [0, 90, 181, 273][i] / 365 * 1500, 732, m + (i ? '' : ' 2023'), { fill:C.grey, 'font-size':26 }));
    const df = el('linearGradient', { id:'heat', x1:0, y1:1, x2:0, y2:0 }, el('defs', {}, svg)); ['#EDEFF1', '#B6BFD4', '#6D7FA9', '#0B2A6F', '#0C0C0E'].forEach((c, i) => el('stop', { offset:i / 4, 'stop-color':c }, df));
    el('rect', { x:1740, y:310, width:22, height:340, fill:'url(#heat)' }, svg); text(svg, 1740, 298, deg(Math.max(...flat)), { 'font-size':26 }); text(svg, 1740, 684, deg(Math.min(...flat)), { 'font-size':26 });
    const s = D.split, x = scale(0, 1, 210, 1710); this.sp = group(svg);
    [[0, s[0], 'Learn: 70%', C.b12], [s[0], s[1], 'Tune: 10%', C.g30], [s[1], 1, 'Test: 20%', C.b30]].forEach(([a, b, t, c]) => { el('rect', { x:x(a) + 2, y:790, width:x(b) - x(a) - 4, height:176, fill:c, opacity:.75 }, this.sp); text(this.sp, (x(a) + x(b)) / 2, 1012, t, { 'text-anchor':'middle', 'font-size':30, 'font-weight':600 }); });
    text(this.sp, 192, 866, '2020 to\n2023', { fill:C.grey, 'font-size':26, 'text-anchor':'end' });
    const [dl, dh] = range(D.daily), sy = scale(dl, dh, 950, 805), m = D.daily.length; this.day = i => { const k = i / (N - 1) * (m - 1), a = Math.floor(k), b = Math.min(m - 1, a + 1); return [210 + i / (N - 1) * 1500, sy(D.daily[a] + (D.daily[b] - D.daily[a]) * (k - a))]; };
  },
  go(step, dur, entering) {
    if (entering) gsap.fromTo(this.box, { clipPath:dur ? 'inset(0 100% 0 0)' : 'inset(0 0% 0 0)' }, { clipPath:'inset(0 0% 0 0)', duration:dur * 2.2, ease:'power1.inOut' });
    fade(this.sp, step >= 1, dur, .3);
    Line.to(step ? { pts:this.day, w:3 } : { pts:i => [210 + i / (N - 1) * 1500, 880], w:3, o:0 }, dur * 1.3);
  } };

/* --- 9: forecasts, then errors --- */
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
    this.names = spread(this.lines, 40).map(d => { const t = text(g, 1516, d.ly + 9, NAME[d.m], { fill:d.m === 'DLinear' ? C.blue : d.m === 'FEDformer' ? C.ink : C.grey, 'font-weight':d.m === 'DLinear' ? 600 : 400 }); return t; });
  },
  go(step, dur) {
    const x = this.x, y = this.y;
    Line.to({ pts:i => i < 240 ? [120, y(temp[240])] : [x(i - 240), y(temp[i])], a:i => i < 240 ? 0 : i <= 336 || step ? 1 : 0, w:3 }, dur * 1.2);
    this.f.forEach((n, i) => open(n, step >= 1, dur * 1.3, dur ? .2 + .3 * i : 0)); fade(this.key, step >= 1, dur);
    fade(this.err, step >= 2, dur); this.lines.forEach((d, i) => open(d.n, step >= 2, dur * 1.2, dur ? .3 : 0)); this.names.forEach(n => fade(n, step >= 2, dur, 1.2));
  } };

/* --- 10: break the sensors --- */
Scenes.holes = {
  build(svg) {
    document.getElementById('holes-h').textContent = COPY.holes;
    this.pts0 = tempBox(120, 1060, 470, 760, 0, 335); const n = 336;
    this.lost = [new Set(), new Set(D.lost_at[10]), new Set(D.lost_at[20]), new Set(D.lost_at[30]), new Set(D.outage_at)];
    this.fill = this.lost.map((L, k) => { const g = group(svg, { opacity:0 }); let i = 0; while (i < n) { if (!L.has(i)) { i++; continue; } let j = i; while (j < n && L.has(j)) j++; const a = i ? this.pts0(i - 1) : [120, this.pts0(Math.min(j, n - 1))[1]], b = j < n ? this.pts0(j) : [1060, this.pts0(i - 1)[1]]; stroke(g, [a, b], { stroke:C.blue, 'stroke-width':k === 4 ? 5 : 4, 'stroke-dasharray':k === 4 ? '4 12' : undefined }); i = j; } return g; });
    this.big = text(svg, 120, 380, '0%', { 'font-size':110, class:'svg-text svg-num' }); this.sub = text(svg, 400, 376, 'of readings missing', { 'font-size':36 });
    this.k1 = text(svg, 120, 850, 'Gaps are filled with straight lines (blue)', { fill:C.blue });
    this.k2 = text(svg, 120, 850, 'Same share missing, but in 24-hour outages', { fill:C.blue, 'font-weight':600 });
    const g = group(svg), M = ['DLinear', 'FEDformer', 'Seasonal-naive'].filter(m => S(m, 96)); this.g = g; const mx = Math.max(...M.map(m => S(m, 96, .3, 'outage').rise_pct_mean)), top = Math.ceil(mx / 10) * 10, x = scale(0, 30, 1240, 1560), y = scale(0, top, 840, 420);
    text(g, 1200, 335, 'Rise in error, 96 hours ahead', { fill:C.grey }); el('line', { x1:1220, x2:1580, y1:840, y2:840, stroke:C.ink, 'stroke-width':2.5 }, g);
    for (let v = 0; v <= top; v += top > 30 ? 20 : 10) text(g, 1202, y(v) + 9, v + '%', { 'text-anchor':'end', fill:C.grey, 'font-size':26 }); [0, 10, 20, 30].forEach(v => text(g, x(v), 882, v + '%', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 })); text(g, 1400, 926, 'readings missing', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 });
    const pts = (m, p) => [0, .1, .2, .3].map(r => [x(r * 100), y(S(m, 96, r, p).rise_pct_mean)]);
    this.rand = M.map(m => wipe(stroke(g, pts(m, 'random'), look(m)), svg, 1230, 300, 345, 640)); this.xw = [10, 121, 228, 345];
    this.out = M.map(m => wipe(stroke(g, pts(m, 'outage'), look(m)), svg, 1230, 300, 345, 640));
    this.l1 = text(g, 1580, 806, 'Random gaps:\nalmost no rise', { opacity:0 });
    this.names = spread(M.map(m => ({ m, y:pts(m, 'outage')[3][1] })), 40).map(d => text(g, 1580, d.ly + 9, NAME[d.m], { opacity:0, fill:d.m === 'DLinear' ? C.blue : d.m === 'FEDformer' ? C.ink : C.grey, 'font-weight':d.m === 'DLinear' ? 600 : 400 }));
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

/* --- 11: the answer --- */
Scenes.answer = {
  build(svg) {
    document.getElementById('answer-h').textContent = COPY.answer;
    const g = group(svg), M = ['DLinear', 'FEDformer'].filter(m => S(m, 96)); this.g = g;
    const H = [96, 192, 336, 720], rows = [['Clean', 0, 'random'], ['30% random gaps', .3, 'random'], ['30% in day-long outages', .3, 'outage']], lo = .25, hi = .5, bx = [560, 1000, 1440];
    this.cols = rows.map(([t, r, p], c) => { const q = group(g), x = scale(0, 3, bx[c] - 40, bx[c] + 250), y = scale(lo, hi, 900, 570); text(q, bx[c] - 40, 520, t, { fill:C.paper, 'font-size':30 });
      el('line', { x1:bx[c] - 40, x2:bx[c] + 250, y1:920, y2:920, stroke:C.b30, 'stroke-width':2 }, q); H.forEach((h, i) => text(q, x(i), 952, h, { 'text-anchor':'middle', fill:C.b30, 'font-size':24 }));
      M.forEach(m => stroke(q, H.map((h, i) => [x(i), y(S(m, h, r, p).mse_mean)]), look(m, true))); return q; });
    const y = scale(lo, hi, 900, 570); [.3, .4, .5].forEach(v => text(g, 480, y(v) + 9, v.toFixed(1), { fill:C.b30, 'text-anchor':'end', 'font-size':26 }));
    text(g, 120, 590, 'Test error (MSE)', { fill:C.b30 }); [['DLinear', 660], ['FEDformer', 720]].forEach(([m, ky]) => { el('line', { x1:120, x2:180, y1:ky, y2:ky, ...look(m, true) }, g); text(g, 196, ky + 10, m, { fill:C.paper, 'font-size':30 }); }); text(g, 120, 952, 'hours ahead', { fill:C.b30, 'font-size':24 });
    this.lim = text(svg, 120, 1048, COPY.limits, { fill:C.b30, 'font-size':28 });
  },
  go(step, dur, entering) {
    if (entering && dur) this.cols.forEach((q, i) => gsap.fromTo(q, { opacity:0 }, { opacity:1, duration:.6, delay:.5 + .35 * i })); fade(this.lim, step >= 1, dur);
    Line.to({ pts:i => [i / (N - 1) * 1920, 1100 + (i % 2)], color:C.paper, o:0 }, dur);
  } };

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
