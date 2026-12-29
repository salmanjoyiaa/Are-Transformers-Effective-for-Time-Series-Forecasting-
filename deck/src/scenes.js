/* === COPY that depends on results. Checked against results/ by tests/test_numbers.py === */
const COPY = {
  clean: "Draft: this headline waits for the last FEDformer runs",
  holes: "Scattered gaps barely matter. Day-long outages do",
  answer: "Draft: the answer waits for the last FEDformer runs",
  limits: "One place, reanalysis data, simulated failures. Real sensors may fail differently.",
};
/* === TEXT: every headline and caption. caps[i] belongs to animation step i. <b> is blue, <i> is white === */
const R0 = D.report, TEXT = {
  title: { caps:[''], hold:[6] },
  thanks: { caps:[''], hold:[5] },
  window: { h:'Forecasting uses the past to predict the future', caps:['A time series is one value after another in time. This one is air temperature.', 'A <b>forecaster</b> is a computer model. It studies the <i>known past</i>…', '…and draws the <b>next 4 days</b>. White is what really happened.', 'The gap between the two is the <b>error</b>. A smaller gap means a better forecaster.', 'Slide forward and repeat thousands of times. The average error is the score.'] },
  joke: { heads:['“Transformer”? In Pakistan, it means this one', '', 'My Transformer lives inside a computer'], caps:['When it fails, the whole street knows.', '', 'It is an AI model. It works on data, not on voltage.'], hold:[7, 4, 5] },
  attention: { h:'A Transformer compares every hour with every other hour', caps:['Four days of temperature. Each dot is one hour.', 'This is <b>attention</b>: the newest hour decides which past hours matter. Thicker line, more attention.', 'Every hour does this, layer after layer. Powerful, but very heavy.'] },
  popular: { h:'Transformers won at language, so people tried them on time', caps:['2017: built for translation. Today it is the <b>T in ChatGPT</b>.', '2021 to 2022: researchers rebuilt it to forecast weather, traffic and electricity.', '2023: this paper asks whether those models are really better than simple ones.'] },
  problem: { h:'Two problems: the model is huge, and sensors fail', caps:['<i>Problem 1.</i> A Transformer needs about {{params.ratio}} times more weights. Are they worth it?', '<i>Problem 2.</i> In a desert, sensors stop working. Which model survives missing data?'] },
  claim: { h:'The paper’s answer: the simple model usually wins', caps:['Forecast error of FEDformer, a strong Transformer. Further left is better.', '<b>DLinear</b>, a very simple model, has less error. The gap grows for longer forecasts.', 'And the data? It was recorded on a real <b>electricity transformer</b>.'] },
  dlinear: { h:'How the simple model works: split, forecast, add', caps:['Start with 14 days of real temperature.', '<i>Split.</i> The slow <b>trend</b> goes up. The daily swing stays below.', '<i>Forecast.</i> Each part gets one linear layer: a weighted sum of past hours.', '<i>Add.</i> Together they give the <b>forecast</b>. That is the whole model.'] },
  contribution: { h:'The paper never went to the desert. I built the bridge', caps:['Four pillars take the paper’s question to Cholistan.', '<i>Repeat it.</i> Can I get the same result as the authors?', '<i>Move it.</i> Does it hold on Pakistani desert weather?', '<i>Break it.</i> What happens when sensor readings disappear?', '<i>Be fair.</i> Is it still true when both models see the same past?'], hold:[2.8, 3, 3, 3, 6.5] },
  repro: { h:'I repeated the paper, and its result is real', caps:['White circles: the errors printed in the paper.', 'The authors’ script, as it is online today, gave me up to {{abs:etth1.diff.336}}% more error.', 'Their <b>original training recipe</b> brought me within {{abs:etth1.original.diff.720}}% of the paper everywhere.'] },
  data: { h:'My data: four years of Cholistan weather, every hour', caps:['Five measurements near Derawar Fort, 2020 to 2023. Source: Open-Meteo reanalysis.', `One year. Each column is a day, and brighter is hotter: from ${Math.round(R0.min.temperature_2m)} to ${Math.round(R0.max.temperature_2m)} °C over the four years.`, 'Split in time order. The model is tested only on weather it has <b>never seen</b>.'] },
  training: { h:'Training is practice: guess, compare, correct, repeat', caps:['The model guesses, checks the real answer, and corrects its weights.', '<b>DLinear</b> learns in a few rounds, on a laptop.', '<i>FEDformer</i> needs a graphics card. Each model was trained 3 times to rule out luck.'] },
  clean: { h:COPY.clean, caps:['One example. The model knows the past and must predict the next 4 days.', 'Both models draw their forecast. White is what really happened.', 'Average error over all test weather, for 4 to 30 days ahead. Lower is better.'] },
  holes: { h:COPY.holes, caps:['Now I break the sensor. All 14 days of readings are still here.', '10% of the readings vanish, one hour at a time. Straight lines fill the gaps.', '20% are gone.', '30% are gone, and the forecast error has almost not moved.', 'Now the <b>same share</b> is lost in 24-hour outages. The error jumps.'], hold:[3.4, 4, 2.4, 4, 6] },
  answer: { h:COPY.answer, caps:['Error of both models: with clean data, with scattered gaps, and with day-long outages.', COPY.limits] },
  live: { h:'The model, live in Cholistan', caps:['DLinear reads the past <b>14 days</b> of temperature…', '…and draws the <b>next 4 days</b> in one go.', '<i>White</i> is the real weather. <b>Blue</b> is the forecast. Watch the gap.', 'Average miss here: <b>{A} °C</b>. Over the whole test period: {B} °C.'], hold:[2.8, 1.8, 11, 3] },
};
/* === SCENES: one per slide. go(step) always describes the complete picture for that step === */
const lineRange = range(temp);
const deg = v => `${Math.round(v)} °C`;

/* --- 1 and last: Cholistan before sunrise, and after sunset --- */
function desertCanvas(sec) { const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.className = 'scene'; sec.insertBefore(cv, sec.firstChild); return cv.getContext('2d'); }
function scrim(g, a = .78) { const q = g.createLinearGradient(0, 0, 0, 520); q.addColorStop(0, `rgba(12,12,14,${a})`); q.addColorStop(1, 'rgba(12,12,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 1920, 520); }
function skyScene(id, h0, h1, x0) { return {
  build(svg, sec) { this.g = desertCanvas(sec); this.s = { h:h0, x:x0 }; this.sec = sec; let c = 0; gsap.ticker.add(t => { if (current === id && ++c % 2 === 0) this.draw(t); }); },
  draw(t = 0) { Desert.draw(this.g, { hour:this.s.h, temp:27, t, camels:this.s.x }); scrim(this.g, .55); const q = this.g.createLinearGradient(0, 760, 0, 1080); q.addColorStop(0, 'rgba(12,12,14,0)'); q.addColorStop(1, 'rgba(12,12,14,.8)'); this.g.fillStyle = q; this.g.fillRect(0, 760, 1920, 320); },
  go(step, dur) {
    const h = this.sec.querySelector('h1'), rest = this.sec.querySelectorAll('.authors, .me');
    if (dur) { gsap.fromTo(this.s, { h:h0, x:x0 }, { h:h1, x:x0 + 520, duration:16, ease:'power1.out', overwrite:true }); rise(h, 1.4); gsap.fromTo(rest, { opacity:0, y:26 }, { opacity:1, y:0, duration:1, delay:1.3, stagger:.7, overwrite:true }); } else { gsap.killTweensOf(this.s); this.s.h = h1; this.s.x = x0 + 520; this.draw(); gsap.set(rest, { opacity:1, y:0 }); }
    const e = document.getElementById('eff'), w = e.parentElement, x = w.offsetLeft + h.offsetLeft, y = w.offsetTop + h.offsetTop + w.offsetHeight - 10;
    if (id === 'title') Line.to({ pts:i => [x + i / (N - 1) * (w.offsetWidth - 6), y], w:6, color:C.tint, show:1, from:dur ? 0 : undefined }, dur * 1.4, 1.5); else Line.to({ pts:i => [i / (N - 1) * 1920, 560], o:0 }, dur * .8); } }; }
Scenes.title = skyScene('title', 3.6, 5.15, 260);
Scenes.thanks = skyScene('thanks', 18.7, 20.1, 300);

/* --- 3: sliding window, real forecasts from the 96-hour DLinear --- */
Scenes.window = {
  build(svg) {
    this.pts = tempBox(120, 1800, 340, 780); const [lo, hi] = lineRange, sx = scale(0, N - 1, 120, 1800), sy = scale(lo, hi, 780, 340); this.sx = sx;
    const w = sx(96) - sx(0); this.w = w;
    this.win = group(svg);
    el('rect', { x:120, y:290, width:w, height:540, fill:C.b12 }, this.win);
    el('rect', { x:120 + w, y:290, width:w, height:540, fill:'none', stroke:C.tint, 'stroke-width':3, 'stroke-dasharray':'12 9' }, this.win);
    text(this.win, 120 + w / 2, 866, 'Known past', { 'text-anchor':'middle', 'font-size':36 }); text(this.win, 120 + w / 2, 908, '4 days', { 'text-anchor':'middle', fill:C.grey });
    text(this.win, 120 + 1.5 * w, 866, 'Forecast', { 'text-anchor':'middle', 'font-size':36, fill:C.tint, 'font-weight':600 }); text(this.win, 120 + 1.5 * w, 908, 'next 4 days', { 'text-anchor':'middle', fill:C.grey });
    this.f = D.slide3.map(s => { const n = stroke(svg, s.forecast.map((v, i) => [sx(s.at + 96 + i), sy(v)]), { stroke:C.tint, 'stroke-width':6 }); return wipe(n, svg, sx(s.at + 95), 280, w + 20, 600); });
    const w0 = D.slide3[0], top = w0.forecast.map((v, i) => [sx(97 + i), sy(v)]), low = w0.forecast.map((_, i) => [sx(97 + i), sy(temp[Math.min(N - 1, w0.at + 96 + i)])]).reverse(); // the gap between forecast and truth
    this.gap = wipe(el('path', { d:path(top.concat(low)) + 'Z', fill:C.tint, opacity:.42 }, svg), svg, sx(95), 280, w + 20, 600); this.gl = text(svg, sx(192) + 26, 350, 'error', { fill:C.tint, 'font-size':40, 'font-weight':600 });
    this.k = text(svg, 120, 990, 'Real temperature in Cholistan over 18 days, with real DLinear forecasts', { fill:C.grey });
  },
  go(step, dur, entering) {
    const W = this.win, put = (k, d) => { const at = D.slide3[k].at; T(W, { x:this.sx(at) - 120 }, d * 1.3, 0, 'power3.inOut'); this.f.forEach((n, i) => open(n, step > 1 && i === k, d * 1.4, d ? (step === 4 ? 1 : .2) : 0)); Line.to({ pts:this.pts, w:step ? 3 : 5, from:entering && d ? 0 : undefined, a:i => !step ? 1 : i >= at && i <= at + 96 ? 1 : step > 1 && i > at + 96 && i <= at + 192 ? .8 : .14 }, d * (entering ? 2.2 : 1.1)); };
    if (this.more) this.more.kill(); fade(W, step > 0, dur); put(step === 4 ? (dur ? 1 : 2) : 0, dur); if (step === 4 && dur) this.more = gsap.delayedCall(2.6, () => put(2, 1));
    open(this.gap, step === 3, dur * 1.3, 0); fade(this.gap, step === 3, dur); fade(this.gl, step === 3, dur, .8); fade(this.k, true, dur, .6);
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
    this.street = group(svg); this.win = group(svg);
    const roof = [[60, 250, 730], [300, 210, 660], [500, 280, 770], [770, 190, 700]];
    roof.forEach(([x, w, y], q) => { el('rect', { x, y, width:w, height:1080 - y, fill:'#1A1C22' }, this.street); el('rect', { x:x + 26, y:y - 44, width:64, height:44, rx:8, fill:C.g30 }, this.street); // roof water tank
      for (let r = 0; r < 3; r++) for (let c = 0; c < Math.floor(w / 72); c++) if ((r * 3 + c * 5 + q) % 4) el('rect', { x:x + 26 + c * 68, y:y + 42 + r * 84, width:34, height:46, fill:C.b30 }, this.win); });
    this.pole = group(svg); this.t = poleTransformer(this.pole); gsap.set(this.pole, { x:1400, y:480 });
    this.net = group(this.pole); const nx = [-96, -32, 32, 96], ny = [-36, 50, 136];
    ny.slice(1).forEach((y, r) => nx.forEach(a => nx.forEach(b => el('line', { x1:a, y1:ny[r], x2:b, y2:y, stroke:C.tint, 'stroke-width':1.6, opacity:.7 }, this.net)))); ny.forEach(y => nx.forEach(x => el('circle', { cx:x, cy:y, r:9, fill:C.paper }, this.net)));
    this.zap = group(this.pole); [[-150, -190, 1], [120, -210, -1], [20, -250, 1]].forEach(([x, y, s]) => el('path', { d:`M${x} ${y}l${30 * s} -46l${-14 * s} 4l${22 * s} -46l${-52 * s} 58l${16 * s} -4z`, fill:C.paper }, this.zap));
    this.dark = text(svg, 960, 560, 'Load-shedding.', { 'font-size':96, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.grey });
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
    fade(this.dark, step === 1, dur, 1.1);
    fade(this.t.plate, step < 2, dur * .3); fade(this.net, step === 2, dur, .6);
    Line.to({ pts:wire, w:4, color:C.b30, o:step === 1 ? 0 : 1 }, quick ? .3 : dur * 1.1, cut);
  } };

/* --- 5: attention, shown on real temperatures. Link strength = how close two temperatures are (softmax), a picture of the idea --- */
Scenes.attention = {
  build(svg) {
    const [lo, hi] = lineRange, x = scale(240, 335, 160, 1760), y = scale(lo, hi, 900, 640), id = [...Array(12).keys()].map(i => 243 + i * 8); this.pts = i => [x(Math.max(240, Math.min(335, i))), y(temp[Math.max(240, Math.min(335, i))])];
    const arc = (g, a, b, at) => { const [x1, y1] = this.pts(a), [x2, y2] = this.pts(b), h = Math.min(y1, y2) - 60 - Math.abs(x1 - x2) * .36; return el('path', { d:`M${x1} ${y1}C${x1} ${h} ${x2} ${h} ${x2} ${y2}`, fill:'none', stroke:C.tint, ...at }, g); };
    const near = (q, k) => Math.exp(-Math.abs(temp[q] - temp[k]) / 2), last = id[11], sum = id.slice(0, 11).reduce((s, k) => s + near(last, k), 0);
    this.all = group(svg); id.forEach((a, i) => id.forEach((b, j) => { if (j > i && j < 11) arc(this.all, a, b, { 'stroke-width':1 + 5 * near(a, b), opacity:.12 + .4 * near(a, b) }); }));
    this.one = id.slice(0, 11).map(k => { const w = near(last, k) / sum; const p = arc(svg, last, k, { 'stroke-width':2 + 46 * w, opacity:.35 + Math.min(.6, 3 * w), 'stroke-linecap':'round' }); p.setAttribute('pathLength', 1); return p; });
    id.forEach((k, i) => { const [a, b] = this.pts(k); el('circle', { cx:a, cy:b, r:i === 11 ? 17 : 11, fill:i === 11 ? C.tint : C.ink, stroke:C.bg, 'stroke-width':4 }, svg); });
    const [a, b] = this.pts(last); text(svg, a + 6, b + 62, 'now', { fill:C.tint, 'text-anchor':'middle', 'font-weight':600 });
  },
  go(step, dur) {
    Line.to({ pts:this.pts, w:4 }, dur * 1.3);
    this.one.forEach((p, i) => { gsap.to(p, { attr:{ 'stroke-dasharray':step >= 1 ? '1 0' : '0 1.1' }, duration:dur * .7, delay:dur && step === 1 ? .06 * (11 - i) : 0, overwrite:true }); }); fade(this.all, step >= 2, dur, .1);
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
    this.pts = tempBox(1120, 1800, 700, 880); text(this.b, 1120, 950, 'The signal has holes', { fill:C.grey });
    const st = group(this.b, { transform:'translate(1460 640)' }), l = (a, b, c, d, w = 7) => el('line', { x1:a, y1:b, x2:c, y2:d, stroke:C.b30, 'stroke-width':w, 'stroke-linecap':'round' }, st); l(0, 0, 0, -230); l(0, -60, -52, 0, 5); l(0, -60, 52, 0, 5); l(-70, -170, 0, -170, 5); l(0, -200, 78, -200, 5);
    for (let k = 0; k < 5; k++) el('rect', { x:-104, y:-196 + k * 13, width:52, height:8, rx:4, fill:C.ink }, st); el('rect', { x:64, y:-222, width:62, height:40, rx:4, fill:C.b60 }, st); // sun shield and solar panel
    this.cups = group(st); [0, 120, 240].forEach(a => { const q = a * Math.PI / 180, x = 46 * Math.cos(q), y = 13 * Math.sin(q); el('line', { x1:0, y1:0, x2:x, y2:y, stroke:C.b30, 'stroke-width':5 }, this.cups); el('circle', { cx:x, cy:y, r:12, fill:C.ink }, this.cups); }); gsap.set(this.cups, { x:0, y:-236 });
    this.lamp = el('circle', { cx:0, cy:-120, r:10, fill:C.tint }, st);
  },
  go(step, dur, entering) {
    if (entering && dur) gsap.fromTo(this.sq, { attr:{ width:35, height:35, y:915 } }, { attr:{ width:560, height:560, y:390 }, duration:1.4, ease:'power3.inOut' });
    if (this.wind) this.wind.kill(); if (step && dur) { this.wind = gsap.timeline().fromTo(this.cups, { scaleX:1 }, { scaleX:-1, duration:.22, repeat:7, yoyo:true, ease:'sine.inOut' }).to(this.cups, { rotation:8, duration:.8, ease:'power2.out' }).to(this.lamp, { opacity:.12, duration:.09, repeat:5, yoyo:true }, 1.7).to(this.lamp, { opacity:.12, duration:.2 }); } else { gsap.set(this.cups, { scaleX:1, rotation:step ? 8 : 0 }); gsap.set(this.lamp, { opacity:step ? .12 : 1 }); }
    fade(this.b, step >= 1, dur, .3); const gap = i => (i > 90 && i < 150) || (i > 262 && i < 300) || i > 385;
    Line.to({ pts:this.pts, w:4, o:step ? 1 : 0, a:i => step && gap(i) ? 0 : 1 }, dur * 2.6);
  } };

/* --- 8: what the paper reports --- */
Scenes.claim = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.36, .52, 420, 1300), y = i => 360 + i * 130, v = (m, h) => D.paper_etth1.find(r => r.model === m && r.pred_len === h).mse; this.g = []; this.dots = [];
    H.forEach((h, i) => { const g = group(svg), a = v('DLinear', h), b = v('FEDformer', h); this.g.push(g); text(g, 120, y(i) + 12, `${h / 24} days ahead`, { 'font-size':34 }); el('line', { x1:420, x2:1300, y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':2 }, g);
      const l = el('line', { x1:x(a), x2:x(b), y1:y(i), y2:y(i), stroke:C.b30, 'stroke-width':4 }, g); el('circle', { cx:x(b), cy:y(i), r:16, fill:C.bg, stroke:C.ink, 'stroke-width':4 }, g); const q = el('circle', { cx:x(a), cy:y(i), r:i ? 16 : 9, fill:C.tint }, g); this.dots.push([q, x(b), x(a), l]); });
    this.dn = text(svg, x(v('DLinear', 720)) - 28, y(3) + 11, 'DLinear', { fill:C.tint, 'font-weight':600, 'text-anchor':'end', halo:1 }); text(svg, x(v('FEDformer', 720)) - 40, y(3) + 62, 'FEDformer', {});
    [.36, .40, .44, .48, .52].forEach(q => text(svg, x(q), 912, q.toFixed(2), { fill:C.grey, 'text-anchor':'middle' })); text(svg, 420, 968, 'Forecast error (MSE) printed in the paper, ETTh1 data', { fill:C.grey });
    this.j = group(svg); const t = group(this.j, { transform:'translate(1600 560) scale(.52)' }); poleTransformer(t); text(this.j, 1600, 930, 'The data comes from', { 'text-anchor':'middle', fill:C.grey }); text(this.j, 1600, 972, 'this transformer!', { 'text-anchor':'middle', 'font-size':38, fill:C.tint, 'font-weight':600 });
  },
  go(step, dur, entering) { if (entering && dur) this.g.forEach((g, i) => gsap.fromTo(g, { opacity:0, x:-30 }, { opacity:1, x:0, duration:.6, delay:.3 + .2 * i })); this.dots.forEach(([q, from, to, l], i) => { T(q, { attr:{ cx:step ? to : from }, opacity:step ? 1 : 0 }, dur * 1.1, .15 * i, 'power3.inOut'); T(l, { attr:{ x1:step ? to : from } }, dur * 1.1, .15 * i, 'power3.inOut'); }); fade(this.dn, step >= 1, dur, 1.2);
    fade(this.j, step >= 2, dur); T(this.j, { y:step > 1 ? 0 : 40 }, dur * .6);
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
  build(svg, sec) {
    this.g = desertCanvas(sec); this.g.canvas.style.zIndex = 25;
    el('path', { d:'M0 520L150 520L110 1080L0 1080Z', fill:C.bg }, svg); el('path', { d:'M1920 520L1800 520L1840 1080L1920 1080Z', fill:C.bg }, svg);
    text(svg, 40, 330, 'the paper', { fill:C.b30, 'font-size':34 }); text(svg, 1880, 330, 'Cholistan', { fill:C.b30, 'font-size':34, 'text-anchor':'end' });
    this.p = [['Repeat it', 'the paper’s result,\nchecked with 3 runs'], ['Move it', 'four years of\ndesert weather'], ['Break it', 'up to 30% of the\ninput goes missing'], ['Be fair', 'both models also get\nthe same 96 hours']].map(([a, b], i) => { const g = group(svg), x = 190 + i * 396; el('rect', { x, y:560, width:352, height:560, fill:C.bg }, g); el('rect', { x:x - 14, y:528, width:380, height:32, fill:C.bg }, g); text(g, x + 34, 680, a, { 'font-size':62, class:'svg-text svg-num' }); text(g, x + 34, 750, b, { fill:C.b30, 'font-size':30 }); return g; });
  },
  walk(x, t) { const [lo, hi] = lineRange, g = this.g; g.clearRect(0, 0, 1920, 1080); for (let c = 0; c < 4; c++) { const q = x - c * 150; if (q < -90 || q > 1990) continue; const i = Math.max(0, Math.min(N - 1, Math.round(q / 1920 * (N - 1)))), a = i => 505 - (temp[Math.max(0, Math.min(N - 1, i))] - lo) / (hi - lo) * 110; let y = 0; for (let k = -12; k <= 12; k++) y = Math.min(y || 9e9, a(i + k)); Desert.camel(g, q, y + 4, .9, t * 5 + c * 1.7, C.paper); } },
  go(step, dur, entering) { if (this.w) this.w.kill(); const s = { k:0 }, end = 1500; if (step < 4) this.g.clearRect(0, 0, 1920, 1080); else if (!dur) this.walk(end, 0); else this.w = gsap.to(s, { k:1, duration:5.2, delay:.9, ease:'sine.out', onUpdate:() => this.walk(-60 + (end + 60) * s.k, s.k * 9) });
    this.p.forEach((g, i) => { T(g, { y:step > i ? 0 : 600 }, dur * .9, 0, 'power3.out'); fade(g, step > i, dur * .3); });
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
    this.first = group(svg); const M = D.map, px = lon => 70 + (lon - 60.8) * 40, py = lat => 1000 - (lat - 23.6) * 46.3, g = this.first;
    M.pakistan.forEach(r => el('path', { d:path(r.map(p => [px(p[0]), py(p[1])])) + 'Z', fill:C.blue }, g)); M.rivers.forEach(r => stroke(g, r.map(p => [px(p[0]), py(p[1])]), { stroke:C.b60, 'stroke-width':2.5 }));
    const s = [px(71.33), py(28.77)], i = [px(73.05), py(33.68)]; el('circle', { cx:i[0], cy:i[1], r:6, fill:C.b30 }, g); text(g, i[0] - 16, i[1] + 9, 'Islamabad', { fill:C.b30, 'text-anchor':'end', 'font-size':26 });
    this.ring = el('circle', { cx:s[0], cy:s[1], r:14, fill:'none', stroke:C.paper, 'stroke-width':4 }, g); el('circle', { cx:s[0], cy:s[1], r:11, fill:C.paper }, g); text(g, s[0] - 22, s[1] - 18, 'Cholistan', { 'font-size':42, 'text-anchor':'end', class:'svg-text svg-num' });
    const V = [['temperature_2m', 'Temperature', '°C'], ['relative_humidity_2m', 'Humidity', '%'], ['wind_speed_10m', 'Wind speed', 'km/h'], ['surface_pressure', 'Air pressure', 'hPa'], ['shortwave_radiation', 'Sunlight', 'W/m²']];
    this.box = i => 270 + i * 145; this.sig = V.map(([k, n, u], q) => { const v = D.signals[k], [lo, hi] = range(v), y = scale(lo, hi, this.box(q) + 100, this.box(q)), sx = scale(0, v.length - 1, 1130, 1790), h = group(g); text(h, 860, this.box(q) + 48, n, { 'font-size':32 }); text(h, 860, this.box(q) + 86, u, { fill:C.grey, 'font-size':26 }); return q ? wipe(stroke(h, v.map((t, j) => [sx(j), y(t)]), { stroke:C.b30, 'stroke-width':2.5 }), svg, 1120, this.box(q) - 10, 690, 130) : null; });
    this.two = group(svg); DataScene.build(this.two, sec);
  },
  go(step, dur, entering) {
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
    this.pts0 = tempBox(120, 1060, 470, 760, 0, 335); const n = 336;
    this.lost = [new Set(), new Set(D.lost_at[10]), new Set(D.lost_at[20]), new Set(D.lost_at[30]), new Set(D.outage_at)];
    this.fill = this.lost.map((L, k) => { const g = group(svg, { opacity:0 }); let i = 0; while (i < n) { if (!L.has(i)) { i++; continue; } let j = i; while (j < n && L.has(j)) j++; const a = i ? this.pts0(i - 1) : [120, this.pts0(Math.min(j, n - 1))[1]], b = j < n ? this.pts0(j) : [1060, this.pts0(i - 1)[1]]; stroke(g, [a, b], { stroke:C.tint, 'stroke-width':k === 4 ? 5 : 4, 'stroke-dasharray':k === 4 ? '4 12' : undefined }); i = j; } return g; });
    this.big = text(svg, 120, 380, '0%', { 'font-size':110, class:'svg-text svg-num' }); this.sub = text(svg, 400, 376, 'of readings missing', { 'font-size':36 });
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
    this.rand.forEach(n => T(n._r, { attr:{ width:this.xw[Math.min(step, 3)] } }, dur * .8, dur ? .4 : 0)); this.out.forEach(n => open(n, o, dur * 1.4, dur ? .5 : 0));
    fade(this.l1, step === 3, dur, 1); this.names.forEach(n => fade(n, o, dur, 1.7));
  } };

/* --- 16: the answer --- */
Scenes.answer = {
  build(svg) {
    const g = group(svg), M = ['DLinear', 'FEDformer'].filter(m => S(m, 96)); this.g = g;
    const H = [96, 192, 336, 720], rows = [['Clean', 0, 'random'], ['30% random gaps', .3, 'random'], ['30% in day-long outages', .3, 'outage']], lo = .25, hi = .5, bx = [560, 1000, 1440];
    this.cols = rows.map(([t, r, p], c) => { const q = group(g), x = scale(0, 3, bx[c] - 40, bx[c] + 250), y = scale(lo, hi, 900, 570); text(q, bx[c] - 40, 520, t, { fill:C.paper, 'font-size':30 });
      el('line', { x1:bx[c] - 40, x2:bx[c] + 250, y1:920, y2:920, stroke:C.b30, 'stroke-width':2 }, q); H.forEach((h, i) => text(q, x(i), 952, h, { 'text-anchor':'middle', fill:C.b30, 'font-size':24 }));
      M.forEach(m => stroke(q, H.map((h, i) => [x(i), y(S(m, h, r, p).mse_mean)]), look(m))); return q; });
    const y = scale(lo, hi, 900, 570); [.3, .4, .5].forEach(v => text(g, 480, y(v) + 9, v.toFixed(1), { fill:C.b30, 'text-anchor':'end', 'font-size':26 }));
    text(g, 120, 590, 'Test error (MSE)', { fill:C.b30 }); [['DLinear', 660], ['FEDformer', 720]].forEach(([m, ky]) => { el('line', { x1:120, x2:180, y1:ky, y2:ky, ...look(m) }, g); text(g, 196, ky + 10, m, { fill:C.paper, 'font-size':30 }); }); text(g, 120, 952, 'hours ahead', { fill:C.b30, 'font-size':24 });
  },
  go(step, dur, entering) {
    if (entering && dur) this.cols.forEach((q, i) => gsap.fromTo(q, { opacity:0 }, { opacity:1, duration:.6, delay:.5 + .35 * i }));
    Line.to({ pts:i => [i / (N - 1) * 1920, 1100 + (i % 2)], color:C.paper, o:0 }, dur);
  } };

/* --- live: DLinear runs in this page (live.js) and its forecast meets the real weather over Cholistan (desert.js) --- */
Scenes.live = {
  build(svg, sec) {
    const m = this.m = Live.load(window.LIVE), at = 1919, L = 336, H = 96, real = this.real = m.temperature.slice(at, at + L + H), miss = f => f.reduce((s, v, i) => s + Math.abs(v - real[L + i]), 0) / H;
    this.f0 = Live.run(m, at, new Array(L).fill(false)).forecast;
    Object.assign(this, { L, H }); TEXT.live.caps = TEXT.live.caps.map(c => c.replace('{A}', miss(this.f0).toFixed(1)).replace('{B}', S('DLinear', 96).temp_mae_c_mean.toFixed(1)));
    this.g = desertCanvas(sec); this.s = { h:-24, f:0 }; let c = 0; gsap.ticker.add(t => { if (current === 'live' && ++c % 2 === 0) this.draw(t); });
  },
  value(a, h) { const i = Math.max(0, Math.min(a.length - 1.001, h)), k = Math.floor(i); return a[k] + (a[k + 1] - a[k]) * (i - k); },
  draw(t = 0) {
    const { g, s, real, f0:F, L, H } = this, now = this.value(real, L + s.h);
    Desert.draw(g, { hour:(s.h + 48) % 24, temp:now, t:t + s.h * .35, camels:420 + (s.h + 24) * 9.5 }); scrim(g);
    const font = (px, f = 'Instrument Sans Variable', w = 500) => { g.font = `${w} ${px}px "${f}"`; }, put = (x, y, str, col, align = 'left') => { g.textAlign = align; g.fillStyle = col; g.fillText(str, x, y); }, card = (x, y, w, h) => { g.fillStyle = 'rgba(12,12,14,.74)'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); };
    /* thermometer: the tube is the real temperature, the blue pointer is the forecast */
    const ty = v => 610 - (v - 20) / 25 * 290, on = s.h > 0 && s.f > 0, fnow = this.value(F, Math.max(0, s.h)); card(120, 262, 430, 408);
    g.fillStyle = C.g30; g.beginPath(); g.roundRect(178, 300, 26, 330, 13); g.fill(); g.fillStyle = C.paper; g.beginPath(); g.arc(191, 630, 25, 0, 7); g.fill(); g.fillRect(182, ty(now), 18, 630 - ty(now)); font(24); [20, 30, 40].forEach(v => { g.fillStyle = C.grey; g.fillRect(208, ty(v) - 1, 12, 2); put(166, ty(v) + 8, v, C.grey, 'right'); });
    if (on) { g.fillStyle = 'rgba(147,174,242,.45)'; g.fillRect(208, Math.min(ty(now), ty(fnow)), 12, Math.abs(ty(now) - ty(fnow))); g.fillStyle = C.tint; g.beginPath(); g.moveTo(206, ty(fnow)); g.lineTo(232, ty(fnow) - 13); g.lineTo(232, ty(fnow) + 13); g.fill(); }
    font(26); put(272, 316, 'Real now', C.b30); font(88, 'Hedvig Letters Serif', 400); put(268, 400, Math.round(now) + ' °C', C.paper);
    if (on) { font(26); put(272, 462, 'Forecast', C.tint); font(60, 'Hedvig Letters Serif', 400); put(270, 522, Math.round(fnow) + ' °C', C.tint); const n = Math.max(1, Math.min(H, Math.floor(s.h) + 1)); let e = 0; for (let i = 0; i < n; i++) e += Math.abs(F[i] - real[L + i]); font(26); put(272, 584, 'Average miss so far', C.b30); font(44, 'Hedvig Letters Serif', 400); put(270, 640, (e / n).toFixed(1) + ' °C', C.paper); }
    /* chart: 3 known days, then the 4 forecast days */
    const P = 72, x = h => 190 + (h + P) / (P + H) * 1560, y = v => 990 - (v - 18) / 30 * 250; card(120, 716, 1680, 324); font(24); [20, 30, 40].forEach(v => { g.fillStyle = 'rgba(247,247,243,.13)'; g.fillRect(190, y(v), 1560, 1.5); put(176, y(v) + 8, v + '°', C.grey, 'right'); });
    g.fillStyle = 'rgba(11,42,111,.55)'; g.fillRect(x(0), 726, x(H) - x(0), 268); for (let d = 0; d < 7; d++) put(x(-P + d * 24 + 12), 1026, d < 3 ? ['3 days ago', '2 days ago', 'yesterday'][d] : 'day ' + (d - 2), d < 3 ? C.grey : C.b30, 'center');
    const line = (pts, col, w, dash = []) => { if (pts.length < 2) return; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); g.setLineDash([]); };
    const known = []; for (let i = -P; i <= Math.min(0, s.h); i++) known.push([x(i), y(real[L + i])]); if (s.h < 0) known.push([x(s.h), y(now)]); line(known, C.paper, 4);
    const upto = Math.max(0, s.h), rp = []; for (let i = 0; i <= Math.min(H - 1, Math.floor(upto)); i++) rp.push([x(i), y(real[L + i])]); if (upto > 0 && upto < H - 1) rp.push([x(upto), y(now)]);
    const nf = Math.floor(s.f * (H - 1)), fp = F.slice(0, nf + 1).map((v, i) => [x(i), y(v)]); if (rp.length > 1 && s.f === 1) { g.fillStyle = 'rgba(147,174,242,.38)'; g.beginPath(); rp.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); for (let i = rp.length - 1; i >= 0; i--) { const h = (rp[i][0] - 190) / 1560 * (P + H) - P; g.lineTo(rp[i][0], y(this.value(F, h))); } g.fill(); }
    if (s.f > 0) line(fp, C.tint, 7); if (s.h > 0) line(rp, C.paper, 4); const hx = x(Math.min(H - 1, s.h)); g.fillStyle = C.paper; g.beginPath(); g.arc(hx, y(now), 10, 0, 7); g.fill();
  },
  go(step, dur, entering) {
    const to = [{ h:0, f:0 }, { h:0, f:1 }, { h:95, f:1 }, { h:95, f:1 }][step], s = this.s, hold = TEXT.live.hold[step]; gsap.killTweensOf(s);
    if (entering) Line.to({ pts:i => [120 + i / (N - 1) * 1680, 900], o:0 }, dur * .5); if (!dur) { Object.assign(s, to); this.draw(); return; }
    if (entering) Object.assign(s, { h:-24, f:0 }); gsap.to(s, { ...to, duration:[hold, 1.5, hold, .1][step], ease:step === 1 ? 'power2.inOut' : 'none' });
  }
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
document.querySelectorAll('.slides > section').forEach((s, i) => { if (['title', 'live', 'thanks'].includes(s.id)) return; const p = document.createElement('div'); p.className = 'pageno'; p.textContent = i + 1; s.append(p); });
buildAll();
Line.init(document.querySelector('.slides'));
Reveal.initialize({ width:1920, height:1080, margin:0, minScale:.1, maxScale:4, center:false, controls:false, progress:false, slideNumber:false, hash:true, keyboard:{ 39:next, 40:next, 34:next, 32:next, 13:next, 78:next, 38:() => Reveal.prev(), 33:() => Reveal.prev() }, transition:still ? 'none' : 'fade', backgroundTransition:still ? 'none' : 'fade', transitionSpeed:'default', plugins:[RevealNotes] }).then(() => { document.fonts.ready.then(() => { sync(true); document.body.dataset.ready = 1; }); });
Reveal.on('slidechanged', () => sync()); document.querySelector('.reveal').addEventListener('click', e => { if (!e.target.closest('a')) next(); });
/* R plays the current slide again */
Reveal.addKeyBinding({ keyCode:82, key:'R', description:'Play this slide again' }, replay);
/* T shows a talk timer, Shift+T restarts it. S opens the speaker view with notes. */
let t0 = null; const box = document.getElementById('timer');
Reveal.addKeyBinding({ keyCode:84, key:'T', description:'Show or hide the timer' }, () => { if (t0 === null) t0 = Date.now(); box.style.display = box.style.display === 'block' ? 'none' : 'block'; });
document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'T') t0 = Date.now(); });
setInterval(() => { if (t0) { const s = Math.floor((Date.now() - t0) / 1000); box.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
