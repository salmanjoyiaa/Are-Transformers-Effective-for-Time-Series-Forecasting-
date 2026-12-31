/* === COPY that depends on results. Checked against results/ by tests/test_numbers.py and tests/test_claims.py === */
const COPY = {
  clean: "DLinear beats the simple guesses at every distance",
  cleanCap: "About 30% less error than copying yesterday. But for <i>temperature alone</i>, copying is just as good.",
  holes: "Scattered gaps barely matter. Day-long outages do",
  answer: "In the desert, a small model works well if it sees enough past",
  limits: "Limits: one place, reanalysis data, simulated failures. No desert result for a Transformer is shown here.",
};
/* === TEXT: one headline and one caption for each slide. <b> is blue, <i> is white === */
const R0 = D.report, TEXT = {
  paper: { h:'The paper asks: do we really need a giant model?', cap:'The same past goes into <i>FEDformer</i>, a big Transformer, and into <b>DLinear</b>, a very simple model.' },
  window: { h:'Forecasting uses the past to predict the future', cap:'A <b>forecaster</b> is a computer model that predicts the next values. White is real, <b>blue</b> is its forecast.' },
  twins: { h:'Same name, two very different machines', cap:'In the AI Transformer, every input looks at every other input. This is called <b>attention</b>.' },
  popular: { h:'Why Transformers became popular', cap:'Built for translation in 2017, today the <b>T in ChatGPT</b>. Then researchers tried it on time series.' },
  attention: { h:'Attention: each hour chooses which other hours to listen to', cap:'Four days of temperature. Every hour asks in turn: <b>thicker line, more attention</b>.' },
  problem: { h:'Two problems: the model is huge, and sensors fail', cap:'Is a Transformer worth {{params.ratio}} times more weights? And what happens when a desert sensor goes silent?' },
  claim: { h:'The paper’s result: the simple model usually wins', cap:'Errors printed in the paper. Further left is better, and <b>DLinear</b> is the simple model.' },
  dlinear: { h:'How the simple model works: split, forecast, add', cap:'<i>Split</i> 14 days into two parts, <i>forecast</i> each part, <i>add</i> them. That is the whole model.' },
  weights: { h:'Open the box: the model learned that a day has 24 hours', cap:'The real weights of my trained DLinear. Bright means “this past hour matters”. Nobody told it about days.' },
  contribution: { h:'The paper never went to the desert. I built the bridge', cap:'My contribution has four pillars. All my own results in this talk come from <i>my laptop</i>.' },
  repro: { h:'I repeated the paper, and its result is real', cap:'In 3 runs, today’s script gave up to {{abs:etth1.diff.336}}% more error. The <b>original recipe</b> is within {{abs:etth1.original.diff.720}}%.' },
  data: { h:'My data: four years of Cholistan weather, and a fair exam', cap:`Five measurements near Derawar Fort, ${(R0.rows * 5).toLocaleString('en-US')} readings. Source: Open-Meteo reanalysis.` },
  year: { h:'One desert year, and a fair exam', cap:'Brighter is hotter. The data is split in time order, so the test uses only weather the model has <b>never seen</b>.' },
  training: { h:'Training is practice: guess, compare, correct, repeat', cap:'All on my laptop, no graphics card. Each training took <b>five minutes or less</b>.' },
  clean: { h:COPY.clean, cap:COPY.cleanCap },
  holes: { h:COPY.holes, cap:'The <b>same share</b> of readings is lost in both tests, 30%. Only the pattern is different.' },
  answer: { h:COPY.answer, cap:COPY.limits },
  live: { h:'The model, live in Cholistan', cap:'It reads 14 days, then writes the next 4. <i>White</i>: real. <b>Blue</b>: forecast.' },
  inside: { h:'Inside a Transformer: five steps from past to forecast', cap:'Each hour becomes numbers, gets a position, shares information, and helps to build the <b>forecast</b>.' },
  fed: { h:'FEDformer, a Transformer that listens to waves', cap:'With 40 waves the sum becomes the weather. FEDformer applies attention to <b>waves</b>, not hours.' },
  order: { h:'The paper’s doubt: attention can lose the order of time', cap:'The authors <b>shuffled the input</b>. A model that really uses the order must now get worse.' },
};
/* === SCENES: one per slide. build() draws the complete slide, go() brings it in, every() keeps it alive === */
const lineRange = range(temp);
const deg = v => `${Math.round(v)} °C`;

/* a key term: thin rule, name, short meaning */
function term(p, x, y, w, name, meaning, col = C.ink) { const g = group(p); el('line', { x1:x, x2:x + w, y1:y, y2:y, stroke:col === C.ink ? C.g30 : col, 'stroke-width':2.5 }, g); text(g, x, y + 50, name, { 'font-size':36, class:'svg-text svg-num', fill:col }); text(g, x, y + 94, meaning, { 'font-size':27, fill:C.b30 }); return g; }

/* --- 1 and last: Cholistan before sunrise, and after sunset --- */
function desertCanvas(sec) { const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.className = 'scene'; sec.insertBefore(cv, sec.firstChild); return cv.getContext('2d'); }
function scrim(g, a = .78, h = 520) { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(12,12,14,${a})`); q.addColorStop(1, 'rgba(12,12,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 1920, 520); }
function skyScene(id, h0, h1, x0) { return {
  build(svg, sec) { this.g = desertCanvas(sec); this.s = { h:h0, x:x0 }; this.sec = sec; let c = 0; gsap.ticker.add(t => { if (current === id && ++c % 2 === 0) this.draw(t); }); },
  draw(t = 0) { Desert.draw(this.g, { hour:this.s.h, temp:27, wind:11, cloud:.3, t, camels:this.s.x }); scrim(this.g, .55); const q = this.g.createLinearGradient(0, 760, 0, 1080); q.addColorStop(0, 'rgba(12,12,14,0)'); q.addColorStop(1, 'rgba(12,12,14,.8)'); this.g.fillStyle = q; this.g.fillRect(0, 760, 1920, 320); },
  go(dur) {
    const h = this.sec.querySelector('h1'), rest = this.sec.querySelectorAll('.authors, .keep, .me');
    if (dur) { gsap.fromTo(this.s, { h:h0, x:x0 }, { h:h1, x:x0 + 520, duration:16, ease:'power1.out', overwrite:true }); rise(h, 1); gsap.fromTo(rest, { opacity:0, y:26 }, { opacity:1, y:0, duration:.8, delay:.4, stagger:.12, overwrite:true }); } else { gsap.killTweensOf(this.s); this.s.h = h1; this.s.x = x0 + 520; this.draw(); gsap.set(rest, { opacity:1, y:0 }); }
    const e = document.getElementById('eff'), w = e.parentElement, x = w.offsetLeft + h.offsetLeft, y = w.offsetTop + h.offsetTop + w.offsetHeight - 10;
    if (id === 'title') Line.to({ pts:i => [x + i / (N - 1) * (w.offsetWidth - 6), y], w:6, color:C.tint, show:1, from:dur ? 0 : undefined }, dur * 1.2, .7); else Line.to({ pts:i => [i / (N - 1) * 1920, 560], o:0 }, dur * .8); } }; }
Scenes.title = skyScene('title', 3.6, 5.15, 260);
Scenes.thanks = skyScene('thanks', 17.9, 19.35, 300);

/* --- 2: the paper in one picture: one past, two models, one exam --- */
Scenes.paper = {
  build(svg) {
    const P = D.parameters, g = group(svg); this.pts = tempBox(120, 470, 460, 610, 240, 335);
    const road = (d, c) => el('path', { d, fill:'none', stroke:c, 'stroke-width':4, opacity:.55 }, svg);
    this.in = group(svg); text(this.in, 120, 415, 'Past values', { 'font-size':40, class:'svg-text svg-num' }); text(this.in, 120, 672, 'the last days,\nhour by hour', { fill:C.grey });
    this.roads = [road('M490 535C570 535 560 385 650 385', C.b30), road('M490 535C570 535 560 680 650 680', C.tint), road('M1250 385C1340 385 1330 535 1420 535', C.b30), road('M1250 680C1340 680 1330 535 1420 535', C.tint)];
    /* a box with its network: many full layers, or two single layers */
    const net = (y, h, name, num, cols, rows, c, fill) => { const q = group(svg); el('rect', { x:650, y, width:600, height:h, rx:10, fill, stroke:c, 'stroke-width':3 }, q); text(q, 680, y + 50, name, { 'font-size':40, class:'svg-text svg-num', fill:c }); text(q, 1220, y + 48, num, { 'text-anchor':'end', fill:c, 'font-weight':600 }); return [q, y + 80, h - 105]; };
    const [a, ya, ha] = net(265, 245, 'FEDformer', (P.FEDformer / 1e6).toFixed(1) + ' million weights', 0, 0, C.ink, 'rgba(19,32,74,.55)'), [b, yb, hb] = net(570, 220, 'DLinear', P.DLinear.toLocaleString('en-US') + ' weights', 0, 0, C.tint, 'rgba(11,42,111,.55)'); this.a = a; this.b = b;
    this.layers = [...Array(7).keys()].map(k => { const l = group(a), x0 = 690 + k * 74, Y = i => ya + i * ha / 6; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) el('line', { x1:x0, y1:Y(i), x2:x0 + 74, y2:Y(j), stroke:C.b30, 'stroke-width':1.3 }, l); return l; });
    for (let k = 0; k < 8; k++) for (let i = 0; i < 7; i++) el('circle', { cx:690 + k * 74, cy:ya + i * ha / 6, r:5, fill:C.ink }, a);
    this.fans = [730, 1010].map((x0, q) => { const l = group(b), Y = i => yb + i * hb / 4; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) el('line', { x1:x0, y1:Y(i), x2:x0 + 160, y2:Y(j), stroke:C.tint, 'stroke-width':2 }, l); for (const x of [x0, x0 + 160]) for (let i = 0; i < 5; i++) el('circle', { cx:x, cy:Y(i), r:7, fill:C.tint }, b); return l; });
    text(b, 950, yb + hb / 2 + 16, '+', { 'text-anchor':'middle', 'font-size':54, class:'svg-text svg-num', fill:C.tint });
    const e = this.exam = group(svg); el('rect', { x:1420, y:400, width:380, height:270, rx:10, fill:C.blue }, e); text(e, 1452, 466, 'The same exam', { 'font-size':42, class:'svg-text svg-num' }); text(e, 1452, 524, 'nine public datasets\nup to 30 days ahead', { fill:C.b30, 'font-size':30 }); text(e, 1452, 634, 'The lower error wins', { fill:C.tint, 'font-size':30, 'font-weight':600 });
    this.beads = [0, 1, 2, 3].flatMap(r => [0, 1, 2].map(i => [el('circle', { r:8, fill:r % 2 ? C.tint : C.ink }, svg), r, i / 3]));
    this.t = [['Published', 'Zeng, Chen, Zhang and Xu,\nAAAI conference, 2023'], ['Why they asked', 'Transformers were popular.\nAre they really needed?'], ['How they tested', 'same data, same distances,\nsame measure of error'], ['What they found', 'the simple model wins\nin most of the tests']].map(([n, m], i) => term(svg, 120 + i * 430, 880, 390, n, m, i === 3 ? C.tint : C.ink));
    every('paper', t => this.move(t)); this.move(1.3);
  },
  /* values travel through both models. The deep one works layer by layer, the simple one needs a single step */
  move(t) { this.beads.forEach(([n, r, o]) => { const f = (t * .45 + o) % 1, p = this.roads[r], q = p.getPointAtLength(f * p.getTotalLength()); n.setAttribute('cx', q.x); n.setAttribute('cy', q.y); n.setAttribute('opacity', Math.sin(Math.PI * f)); });
    this.layers.forEach((l, k) => l.setAttribute('opacity', .16 + .6 * Math.exp(-(((t * 3.2) % 9 - 1 - k) ** 2)))); const u = .5 + .5 * Math.cos(t * 2.8); this.fans.forEach(l => l.setAttribute('opacity', .3 + .6 * u)); },
  go(dur) { Line.to({ pts:i => this.pts(Math.max(240, Math.min(335, i))), w:4, from:dur ? 0 : undefined }, dur * 1.2); fade(this.in, dur, .1); this.roads.forEach((r, i) => fade(r, dur, .3 + .15 * i, .55)); come(this.a, dur, .3); come(this.b, dur, .45); come(this.exam, dur, .7); this.t.forEach((g, i) => come(g, dur, .5 + .1 * i)); }
};

/* --- 3: sliding window, real forecasts from the 96-hour DLinear --- */
Scenes.window = {
  build(svg) {
    this.pts = tempBox(120, 1800, 290, 590); const [lo, hi] = lineRange, sx = scale(0, N - 1, 120, 1800), sy = scale(lo, hi, 590, 290); this.sx = sx;
    const w = sx(96) - sx(0); this.w = w;
    this.win = group(svg);
    el('rect', { x:120, y:262, width:w, height:356, fill:C.b12 }, this.win);
    el('rect', { x:120 + w, y:262, width:w, height:356, fill:'none', stroke:C.tint, 'stroke-width':3, 'stroke-dasharray':'12 9' }, this.win);
    text(this.win, 120 + w / 2, 662, 'Known past', { 'text-anchor':'middle', 'font-size':36 }); text(this.win, 120 + w / 2, 700, '4 days', { 'text-anchor':'middle', fill:C.grey });
    text(this.win, 120 + 1.5 * w, 662, 'Forecast', { 'text-anchor':'middle', 'font-size':36, fill:C.tint, 'font-weight':600 }); text(this.win, 120 + 1.5 * w, 700, 'next 4 days', { 'text-anchor':'middle', fill:C.grey });
    /* three real forecasts. Each has its line, the shaded gap and one stick per fifth hour */
    this.w3 = D.slide3.map(s => { const g = group(svg), real = i => sy(temp[Math.min(N - 1, s.at + 96 + i)]), X = i => sx(Math.min(N - 1, s.at + 96 + i)), top = s.forecast.map((v, i) => [X(i), sy(v)]), low = s.forecast.map((_, i) => [X(i), real(i)]).reverse();
      const sticks = group(g); s.forecast.forEach((v, i) => i % 4 || el('line', { x1:X(i), x2:X(i), y1:sy(v), y2:real(i), stroke:C.ink, 'stroke-width':2, opacity:.7 }, sticks)); const gap = el('path', { d:path(top.concat(low)) + 'Z', fill:C.tint, opacity:.42 }, g), line = stroke(g, top, { stroke:C.tint, 'stroke-width':6 });
      return { g:wipe(g, svg, sx(s.at + 95), 280, w + 20, 600), gap:[gap, sticks] }; });
    this.gl = text(svg, 0, 250, 'gap = error', { fill:C.tint, 'font-size':32, 'font-weight':600, 'text-anchor':'middle' });
    text(svg, 1800, 750, 'Cholistan, 18 days, real DLinear forecasts', { fill:C.grey, 'text-anchor':'end' });
    this.rule = text(svg, 120, 1024, 'Score = the average of (forecast − real)², over every hour and every window', { 'font-size':34, class:'svg-text svg-num', fill:C.b30 });
    this.terms = [term(svg, 120, 780, 370, 'Time series', 'values in time order,\nhere one every hour'), term(svg, 540, 780, 370, 'Look-back window', 'how much past the\nmodel is allowed to see'), term(svg, 960, 780, 370, 'Horizon', 'how far ahead it\nmust predict', C.tint), term(svg, 1380, 780, 420, 'Mean squared error', 'Each miss is squared,\nso big misses cost more', C.tint)];
    this.sq = [[1380, 2], [1550, 4]].map(([x, k]) => { const g = group(svg), q = el('rect', { x, y:1040 - k * 20, width:k * 20, height:k * 20, fill:C.tint, opacity:.85 }, g); text(g, x + k * 20 + 12, 1036, k === 2 ? '2° → 4' : '4° → 16', { 'font-size':26 }); return [g, q, k]; });
    every('window', t => this.move(t), 3.5);
  },
  /* every 5 seconds the window slides on: forecast, compare, move */
  move(t) { const T5 = 5, u = t + 1, k = Math.floor(u / T5) % 3, p = u % T5, ez = v => v < .5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2, c = v => Math.max(0, Math.min(1, v)), was = u < T5 ? 0 : (k + 2) % 3, at = D.slide3[was].at + (D.slide3[k].at - D.slide3[was].at) * ez(c(p)), x = this.sx(at) - 120;
    this.win.setAttribute('transform', `translate(${x} 0)`); this.gl.setAttribute('transform', `translate(${this.sx(at + 144)} 0)`); this.gl.setAttribute('opacity', c((p - 2) * 2)); this.w3.forEach((n, i) => { n.g._r.setAttribute('width', i === k ? n.g._w * ez(c((p - .9) / 1.2)) : 0); n.gap.forEach((g, j) => g.setAttribute('opacity', (j ? .8 : .42) * c((p - 2) * 2))); });
    if (t > 1.6 && p < 1.3) { for (let i = 0; i < N; i++) Line.a[i] = this.seen(i, at); Line.draw(); } },
  seen:(i, at) => i >= at && i <= at + 96 ? 1 : i > at + 96 && i <= at + 192 ? .85 : .16,
  go(dur) { Line.to({ pts:this.pts, w:4, from:dur ? 0 : undefined, a:i => this.seen(i, 0) }, dur * 1.5); fade(this.win, dur, .2); this.terms.forEach((g, i) => come(g, dur, .4 + .1 * i)); come(this.rule, dur, .9); this.sq.forEach(([g], i) => come(g, dur, 1 + .15 * i)); this.move(dur ? 0 : 3.5); }
};

/* --- 3: two machines with one name --- */
Scenes.twins = {
  build(svg) {
    const L = this.L = group(svg), R = this.R = group(svg), cx = 525; text(L, cx, 296, 'Electrical transformer', { 'font-size':44, class:'svg-text svg-num', 'text-anchor':'middle' }); text(R, 1395, 296, 'AI Transformer', { 'font-size':44, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.tint });
    el('rect', { x:cx - 130, y:362, width:260, height:240, rx:10, fill:'none', stroke:C.g30, 'stroke-width':44 }, L); this.flux = el('rect', { x:cx - 130, y:362, width:260, height:240, rx:10, fill:'none', stroke:C.tint, 'stroke-width':5, 'stroke-dasharray':'16 18', 'stroke-linecap':'round' }, L);
    const coil = (x, n, h, c, w) => { for (let i = 0; i < n; i++) { const y = 482 - h / 2 + i * h / (n - 1); el('path', { d:`M${x - 36} ${y + 5}C${x - 36} ${y - 9} ${x + 36} ${y - 9} ${x + 36} ${y + 5}`, fill:'none', stroke:c, 'stroke-width':w, 'stroke-linecap':'round' }, L); } }; coil(cx - 130, 13, 170, C.ink, 6); coil(cx + 130, 4, 78, C.b30, 9);
    this.in = el('path', { fill:'none', stroke:C.ink, 'stroke-width':5 }, L); this.out = el('path', { fill:'none', stroke:C.b30, 'stroke-width':5 }, L);
    text(L, 120, 640, '11,000 volts in', { fill:C.ink }); text(L, 930, 640, '400 volts out', { 'text-anchor':'end', fill:C.b30 }); text(L, cx, 490, 'magnetic\nfield', { 'text-anchor':'middle', fill:C.tint, 'font-size':26 });
    const Y = i => 366 + i * 46; this.v = [.45, .8, 1, .7, .35, .55]; this.links = []; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) this.links.push([el('path', { d:`M1200 ${Y(a)}C1320 ${Y(a)} 1450 ${Y(b)} 1580 ${Y(b)}`, fill:'none', stroke:C.tint, 'stroke-width':1 + 6 * Math.max(0, 1 - Math.abs(this.v[a] - this.v[b]) * 2.6) }, R), a, b]);
    this.bars = [0, 1, 2, 3, 4, 5].map(i => { el('rect', { x:1190 - 150 * this.v[i], y:Y(i) - 13, width:150 * this.v[i], height:26, fill:C.ink }, R); return el('rect', { x:1590, y:Y(i) - 13, width:60, height:26, fill:C.tint }, R); });
    text(R, 1190, 640, 'data in', { 'text-anchor':'end' }); text(R, 1590, 640, 'new meaning out', { fill:C.tint }); this.mid = text(R, 1390, 640, 'attention', { 'text-anchor':'middle', fill:C.b30, halo:1 });
    this.beads = this.v.map(() => el('circle', { r:6, fill:C.ink }, R));
    this.rows = [['changes', 'the voltage', 'information'], ['works by', 'a magnetic field', 'attention'], ['can it learn?', 'no, the coils are fixed', 'yes, from examples'], ['you meet it', 'on a street pole', 'inside ChatGPT'], ['born', 'in the 1880s', 'in 2017']].map(([k, a, b], i) => { const g = group(svg), y = 742 + i * 66; el('line', { x1:120, x2:1800, y1:y - 42, y2:y - 42, stroke:C.g30, 'stroke-width':1.5 }, g); text(g, 960, y, k, { 'text-anchor':'middle', fill:C.grey }); text(g, 780, y, a, { 'text-anchor':'end', 'font-size':34 }); const r = group(svg); text(r, 1140, y, b, { 'font-size':34, fill:C.tint }); return [g, r]; });
    every('twins', t => this.move(t)); this.move(1.3);
  },
  move(t) {
    const wave = (x0, x1, amp, ph) => path(Array.from({ length:60 }, (_, i) => [x0 + (x1 - x0) * i / 59, 482 + amp * Math.sin(i / 59 * 4 * Math.PI - ph)])), w = t * 3.2; this.in.setAttribute('d', wave(120, 355, 92, w)); this.out.setAttribute('d', wave(695, 930, 22, w)); // same rhythm, smaller height
    this.flux.setAttribute('stroke-dashoffset', 46 * Math.sin(w)); this.flux.setAttribute('opacity', .25 + .75 * Math.abs(Math.cos(w)));
    const q = Math.floor(t / .9) % 6, f = Math.min(1, t / .9 % 1 * 1.25), u = 1 - f; this.beads.forEach((n, a) => { const y0 = 366 + a * 46, y1 = 366 + q * 46; n.setAttribute('cx', u * u * u * 1200 + 3 * u * u * f * 1320 + 3 * u * f * f * 1450 + f * f * f * 1580); n.setAttribute('cy', (u * u * u + 3 * u * u * f) * y0 + (3 * u * f * f + f * f * f) * y1); n.setAttribute('opacity', Math.sin(Math.PI * f)); }); this.links.forEach(([n, a, b]) => n.setAttribute('opacity', b === q ? .95 : .13)); this.bars.forEach((n, i) => { const sum = this.v.reduce((s, v) => { const k = Math.max(.05, 1 - Math.abs(v - this.v[i]) * 2.6); return [s[0] + k * v, s[1] + k]; }, [0, 0]); n.setAttribute('width', 150 * sum[0] / sum[1]); n.setAttribute('opacity', i === q ? 1 : .55); });
  },
  go(dur) { come(this.L, dur, .2); come(this.R, dur, .35); this.rows.forEach(([a, b], i) => { come(a, dur, .5 + .1 * i); come(b, dur, .6 + .1 * i); }); Line.to({ pts:i => [120 + i / (N - 1) * 235, 482 + 92 * Math.sin(i / (N - 1) * 4 * Math.PI)], w:5, o:0 }, dur * .8); }
};

/* --- 5: inside a Transformer --- */
Scenes.inside = {
  build(svg) {
    const X = [230, 570, 910, 1300, 1690], Y = 470, g = this.g = X.map(() => group(svg)), mini = (p, x, a, col) => { const [lo, hi] = lineRange; stroke(p, a.map((v, i) => [x - 105 + i / (a.length - 1) * 210, Y + 90 - (v - lo) / (hi - lo) * 180]), { stroke:col, 'stroke-width':5 }); };
    mini(g[0], X[0], D.past.slice(-96), C.ink); mini(g[4], X[4], D.dlinear, C.tint);
    this.cells = []; for (let c = 0; c < 7; c++) for (let r = 0; r < 8; r++) this.cells.push(el('rect', { x:X[1] - 112 + c * 33, y:Y - 128 + r * 33, width:26, height:26, fill:C.b60, opacity:.25 + .75 * Math.abs(Math.sin(c * 2.3 + r * 1.7)) }, g[1]));
    for (let c = 0; c < 7; c++) for (let r = 0; r < 8; r++) el('rect', { x:X[2] - 112 + c * 33, y:Y - 128 + r * 33, width:26, height:26, fill:C.tint, opacity:.12 + .88 * (.5 + .5 * Math.sin(c / Math.pow(2.2, r / 2) * 1.6 + (r % 2) * 1.57)) }, g[2]); // sine and cosine waves of different speed: the 2017 position code
    text(svg, (X[1] + X[2]) / 2, Y + 14, '+', { 'text-anchor':'middle', 'font-size':64, class:'svg-text svg-num', fill:C.grey });
    el('rect', { x:X[3] - 170, y:Y - 185, width:340, height:370, rx:12, fill:C.b12, stroke:C.b60, 'stroke-width':3 }, g[3]); [['Multi-head attention', Y - 92], ['Feed-forward', Y + 72]].forEach(([t, y]) => { el('rect', { x:X[3] - 146, y:y - 52, width:292, height:104, rx:8, fill:C.blue, stroke:C.tint, 'stroke-width':2.5 }, g[3]); text(g[3], X[3], y + 10, t, { 'text-anchor':'middle', 'font-size':28, 'font-weight':600 }); }); text(g[3], X[3] + 158, Y - 206, 'repeats × N', { 'text-anchor':'end', fill:C.tint });
    [[340, 446], [1028, 1122], [1478, 1574]].forEach(([a, b]) => { el('line', { x1:a, x2:b - 8, y1:Y, y2:Y, stroke:C.b30, 'stroke-width':3 }, svg); el('path', { d:`M${b - 20} ${Y - 11}L${b} ${Y}L${b - 20} ${Y + 11}`, fill:'none', stroke:C.b30, 'stroke-width':3 }, svg); });
    const T5 = [['Past values', 'the look-back\nwindow, for\nexample 96 hours'], ['Embedding', 'each hour becomes\na list of numbers'], ['Position', 'a wave pattern\nthat says “I am\nhour 1, 2, 3…”'], ['Encoder block', 'hours exchange information,\nthen each hour is processed\nalone by a small network'], ['Forecast', 'all future hours\ncome out in one go']];
    this.t = T5.map(([n, m], i) => term(svg, X[i] - (i === 3 ? 170 : 110), 720, i === 3 ? 360 : 250, n, m, i === 4 ? C.tint : C.ink)); this.note = text(svg, 120, 1010, 'The 2017 original has 6 encoder layers and 8 attention heads. A head is one independent view. Patterns and curves are illustrations.', { fill:C.grey });
    this.dots = Array.from({ length:7 }, () => el('circle', { r:8, fill:C.paper }, svg)); every('inside', t => this.move(t)); this.Y = Y; this.move(1);
  },
  move(t) { const end = 1690; this.dots.forEach((d, i) => { const f = (t * .22 + i / 7) % 1, x = 340 + (end - 340) * f; d.setAttribute('cx', x); d.setAttribute('cy', this.Y + (i - 3) * 14 * Math.sin(Math.PI * f)); d.setAttribute('opacity', .85 * Math.sin(Math.PI * f)); }); },
  go(dur) { this.g.forEach((g, i) => come(g, dur, .2 + .18 * i)); this.t.forEach((g, i) => come(g, dur, .35 + .18 * i)); fade(this.note, dur, 1.2); Line.to({ pts:i => [120 + i / (N - 1) * 1680, 470], o:0 }, dur * .8); }
};

/* --- 5: attention, shown on real temperatures. Link strength = how close two temperatures are (softmax), a picture of the idea --- */
Scenes.attention = {
  build(svg) {
    const [lo, hi] = lineRange, x = scale(240, 335, 130, 1090), y = scale(lo, hi, 770, 610), id = [...Array(12).keys()].map(i => 243 + i * 8); this.pts = i => [x(Math.max(240, Math.min(335, i))), y(temp[Math.max(240, Math.min(335, i))])];
    const arc = (g, a, b, at) => { const [x1, y1] = this.pts(a), [x2, y2] = this.pts(b), h = Math.min(y1, y2) - 60 - Math.abs(x1 - x2) * .36; return el('path', { d:`M${x1} ${y1}C${x1} ${h} ${x2} ${h} ${x2} ${y2}`, fill:'none', stroke:C.tint, ...at }, g); };
    const near = (q, k) => Math.exp(-Math.abs(temp[q] - temp[k]) / 2);
    this.all = group(svg); id.forEach((a, i) => id.forEach((b, j) => { if (j > i && j < 11) arc(this.all, a, b, { 'stroke-width':1 + 5 * near(a, b), opacity:.12 + .4 * near(a, b) }); }));
    id.forEach((k, i) => { const [a, b] = this.pts(k); el('circle', { cx:a, cy:b, r:11, fill:C.ink, stroke:C.bg, 'stroke-width':4 }, svg); });
    const mx = 1300, my = 300, z = 38; this.map = id.map((q, r) => { const sum = id.reduce((s, k) => s + (k === q ? .35 : near(q, k)), 0), g = group(svg); id.forEach((k, c) => el('rect', { x:mx + c * z, y:my + r * z, width:z - 3, height:z - 3, fill:C.tint, opacity:.08 + Math.min(.92, 4.2 * (k === q ? .35 : near(q, k)) / sum) }, g)); return g; }); el('rect', { x:mx - 5, y:my - 5, width:12 * z + 7, height:12 * z + 7, fill:'none', stroke:C.g30, 'stroke-width':2 }, svg);
    this.pct = id.map(k => { const [px, py] = this.pts(k); return text(svg, px, py + 52, '', { 'text-anchor':'middle', 'font-size':25, fill:C.tint, halo:1 }); });
    /* the question moves on: every hour asks in turn, and its row lights up in the map */
    this.sweep = group(svg); const rays = id.map(() => el('path', { fill:'none', stroke:C.tint, 'stroke-linecap':'round' }, this.sweep)), ask = el('circle', { r:20, fill:'none', stroke:C.ink, 'stroke-width':4 }, this.sweep), rowBox = el('rect', { x:mx - 5, width:12 * z + 7, height:z + 5, fill:'none', stroke:C.ink, 'stroke-width':3 }, this.sweep); let was = -1;
    const turn = t => { const q = (Math.floor(t / 1.6) * 5 + 11) % 12; if (q === was) return; was = q; const all = id.reduce((a, k, i) => a + (i === q ? 0 : near(id[q], k)), 0), [x1, y1] = this.pts(id[q]); rays.forEach((p, i) => { const [x2, y2] = this.pts(id[i]), h = Math.min(y1, y2) - 60 - Math.abs(x1 - x2) * .36, w = near(id[q], id[i]) / all; p.setAttribute('d', `M${x1} ${y1}C${x1} ${h} ${x2} ${h} ${x2} ${y2}`); p.setAttribute('stroke-width', 1 + 26 * w); p.setAttribute('opacity', i === q ? 0 : Math.min(.95, .1 + 3 * w)); this.pct[i].firstChild.textContent = i === q ? 'asks' : Math.round(100 * w) + '%'; this.pct[i].style.fill = i === q ? C.ink : C.tint; }); ask.setAttribute('cx', x1); ask.setAttribute('cy', y1); rowBox.setAttribute('y', my + q * z - 4); }; every('attention', turn); turn(1.3);
    this.eq = text(svg, 120, 1036, 'In short: attention = softmax( Query × Key ) × Value.  Softmax turns the scores into shares that add up to 100%.', { fill:C.b30, 'font-size':30, class:'svg-text svg-num' });
    text(svg, mx + 6 * z, my - 24, 'Attention map: hours looked at', { 'text-anchor':'middle', fill:C.grey }); const v = text(svg, 0, 0, 'hour that is asking', { 'text-anchor':'middle', fill:C.grey }); v.setAttribute('transform', `translate(${mx - 28} ${my + 6 * z}) rotate(-90)`);
    this.t = [['Query', 'what this hour is\nlooking for'], ['Key', 'what every other hour\noffers'], ['Score', 'how well query and key\nmatch, as a share of 100%'], ['Value', 'what is passed on,\nweighted by the score']].map(([n, m], i) => term(svg, 120 + i * 430, 850, 390, n, m, i === 2 ? C.tint : C.ink));
  },
  go(dur) { Line.to({ pts:this.pts, w:4 }, dur * 1.1); fade(this.all, dur, .5, .3); fade(this.sweep, dur, .8); fade(this.pct, dur, .9); this.map.forEach((g, r) => fade(g, dur, .3 + .07 * r)); this.t.forEach((g, i) => come(g, dur, .4 + .1 * i)); come(this.eq, dur, .9); }
};

/* --- 7: FEDformer. Turning circles (a Fourier sum of real Cholistan temperature) draw the curve --- */
Scenes.fed = {
  build(svg, sec) {
    this.g = desertCanvas(sec); const n = this.n = 384, x = temp.slice(0, n), m = this.m = x.reduce((a, b) => a + b) / n; this.x = x; this.w = [];
    for (let k = 1; k <= n / 2; k++) { let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (x[i] - m) * Math.cos(2 * Math.PI * k * i / n); b += (x[i] - m) * Math.sin(2 * Math.PI * k * i / n); } this.w.push({ k, r:2 / n * Math.hypot(a, b), p:Math.atan2(a, b) }); } this.w.sort((a, b) => b.r - a.r);
    const day = this.w.findIndex(w => w.k === n / 24); this.w.unshift(...this.w.splice(day, 1)); this.s = { t:0, q:40 };
    this.t = [['Fourier transform', 'any curve is a sum\nof simple waves'], ['Mode', 'one of these waves,\nwith its own speed'], ['Frequency attention', 'attention between waves;\nit keeps 64 at most'], ['Trend split', 'the slow change is\ntaken out first']].map(([a, b], i) => term(svg, 120 + i * 430, 850, 390, a, b, i === 2 ? C.tint : C.ink));
    this.c = text(svg, 1800, 296, '', { 'text-anchor':'end', 'font-size':44, class:'svg-text svg-num', fill:C.tint }); text(svg, 640, 800, '16 days of Cholistan temperature. Grey: real. Blue: sum of the waves', { fill:C.grey }); every('fed', t => { const k = Math.floor(t / 6) % 3, q = still ? 40 : [1, 6, 40][k]; this.s.q = q; this.s.t = still ? .82 : Math.min(1, t % 6 / 5); const say = q === 1 ? '1 wave' : q + ' waves'; if (this.c.firstChild.textContent !== say) this.c.firstChild.textContent = say; this.draw(); });
  },
  sum(i, q) { let v = 0; for (let j = 0; j < q; j++) { const w = this.w[j]; v += w.r * Math.sin(2 * Math.PI * w.k * i / this.n + w.p); } return v; },
  draw() {
    const { g, n, m, x, s, w } = this, u = 13, cy = 540, X = i => 640 + i / (n - 1) * 1160; g.clearRect(0, 0, 1920, 1080); g.lineJoin = 'round';
    g.strokeStyle = 'rgba(247,247,243,.32)'; g.lineWidth = 3; g.beginPath(); x.forEach((v, i) => g.lineTo(X(i), cy - (v - m) * u)); g.stroke();
    const now = Math.min(n - 1, s.t * (n - 1)); g.strokeStyle = C.tint; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= now; i++) g.lineTo(X(i), cy - this.sum(i, s.q) * u); g.stroke();
    let a = 330, b = cy; for (let j = 0; j < Math.min(s.q, 12); j++) { const c = w[j], th = 2 * Math.PI * c.k * now / n + c.p, r = c.r * u * 1; g.strokeStyle = j ? 'rgba(147,174,242,.35)' : 'rgba(147,174,242,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(a, b, r, 0, 7); g.stroke(); const a2 = a + r * Math.cos(th), b2 = b - r * Math.sin(th); g.strokeStyle = C.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(a, b); g.lineTo(a2, b2); g.stroke(); a = a2; b = b2; }
    const y = cy - this.sum(now, s.q) * u; g.setLineDash([5, 9]); g.strokeStyle = 'rgba(147,174,242,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, b); g.lineTo(X(now), y); g.stroke(); g.setLineDash([]); g.fillStyle = C.ink; [[a, b], [X(now), y]].forEach(([p, q]) => { g.beginPath(); g.arc(p, q, 8, 0, 7); g.fill(); });
  },
  go(dur) { fade(this.g.canvas, dur, .2); this.t.forEach((g, i) => come(g, dur, .4 + .1 * i)); Line.to({ pts:i => [640 + i / (N - 1) * 1160, 540], o:0 }, dur * .8); }
};

/* --- 8: does order matter? Numbers: Table 5 of the paper, "Average Drop", Shuf. column --- */
const SHUFFLE = [['Exchange rates', [['Linear', 27.26], ['FEDformer', -.09], ['Autoformer', .09], ['Informer', -.12]]], ['ETTh1', [['Linear', 81.06], ['FEDformer', 73.28], ['Autoformer', 56.91], ['Informer', 1.98]]]];
Scenes.order = {
  build(svg) {
    const K = 12, w = 1680 / K, [lo, hi] = lineRange, y = scale(lo, hi, 520, 300), mixd = [7, 2, 10, 5, 0, 8, 11, 3, 6, 1, 9, 4]; this.pos = mixd.map(p => 120 + p * w);
    this.tiles = [...Array(K).keys()].map(k => { const g = group(svg); el('rect', { x:4, y:276, width:w - 8, height:268, rx:6, fill:C.b12, stroke:C.b60, 'stroke-width':1.5 }, g); stroke(g, Array.from({ length:9 }, (_, i) => [8 + i / 8 * (w - 16), y(temp[240 + k * 8 + i])]), { stroke:C.ink, 'stroke-width':4.5 }); text(g, w / 2, 584, k + 1, { 'text-anchor':'middle', fill:C.grey }); this['x' + k] = 120 + k * w; g.setAttribute('transform', `translate(${120 + k * w} 0)`); return g; });
    this.b = group(svg); text(this.b, 120, 672, 'How much the error rises after shuffling (Table 5 of the paper)', { fill:C.grey }); this.bars = [];
    SHUFFLE.forEach(([n, rows], q) => { const x0 = 120 + q * 860; text(this.b, x0, 740, n, { 'font-size':38, class:'svg-text svg-num' }); rows.forEach(([m, v], i) => { const yy = 800 + i * 62, c = i ? C.b30 : C.tint; text(this.b, x0, yy, m, { fill:i ? C.ink : C.tint, 'font-size':30 }); const r = el('rect', { x:x0 + 190, y:yy - 25, width:Math.max(3, v * 5.2), height:32, fill:c }, this.b), t = text(this.b, x0 + 206 + Math.max(0, v) * 5.2, yy, (Math.abs(v) < .5 ? '0' : '+' + Math.round(v)) + '%', { fill:c, 'font-size':30, 'font-weight':600 }); this.bars.push(r); }); });
    every('order', t => { const p = t % 7, ez = v => v * v * (3 - 2 * v), c = v => Math.max(0, Math.min(1, v)); this.tiles.forEach((g, k) => { const u = ez(c((p - 1.2 - .05 * k) / 1.3)) - ez(c((p - 5 - .05 * k) / 1.1)), x = this['x' + k] + (this.pos[k] - this['x' + k]) * u; g.setAttribute('transform', `translate(${x} ${(k % 2 ? -40 : 40) * Math.sin(Math.PI * u)})`); }); }, 4);
  },
  go(dur) { this.tiles.forEach((g, k) => fade(g, dur, .1 + .04 * k)); fade(this.b, dur, .4); if (dur) gsap.fromTo(this.bars, { scaleX:0, transformOrigin:'0 50%' }, { scaleX:1, duration:.9, delay:.6, stagger:.05, ease:'power3.out' }); Line.to({ pts:i => [120 + i / (N - 1) * 1680, 410], o:0 }, dur * .8); }
};

/* --- 6: short history --- */
Scenes.popular = {
  build(svg) {
    const Y = 520, X = { 2017:230, 2018:520, 2020:790, 2021:1060, 2022:1310, 2023:1540 }; this.X = X;
    const item = (yr, up, big, small, c = C.ink, size = 42) => { const g = group(svg), x = X[yr], n = big.split('\n').length, y = up ? Y - 104 - (n - 1) * size * 1.25 : Y + 122; el('circle', { cx:x, cy:Y, r:size > 50 ? 20 : 13, fill:c }, g); el('line', { x1:x, x2:x, y1:up ? Y - 18 : Y + 18, y2:up ? Y - 48 : Y + 80, stroke:c, 'stroke-width':2.5 }, g); text(g, x - 6, y, big, { 'font-size':size, class:'svg-text svg-num', fill:c }); text(g, x - 6, up ? Y - 64 : y + 44 + (n - 1) * size * 1.25, small, { fill:C.b30, 'font-size':27 }); text(g, x + (up ? 0 : 0), up ? Y + 54 : Y - 32, yr, { 'text-anchor':'middle', fill:C.grey }); return g; };
    this.g = [[item(2017, true, 'Attention Is\nAll You Need', 'translating languages')], [item(2018, false, 'BERT, GPT', 'reading and writing'), item(2020, true, 'Vision Transformer', 'images')], [item(2021, false, 'Informer\nAutoformer', 'time series'), item(2022, true, 'FEDformer', 'time series as waves')], [item(2023, false, 'Are they\neffective?', 'the paper in this talk', C.tint, 64)]];
    /* a small moving picture for each step of the story */
    const G = this.g, dots = group(G[0][0]), hop = [0, 1, 2, 3, 4, 5].map(i => el('circle', { cx:240 + i * 36, cy:306, r:7, fill:C.ink }, dots)), arcs = [[0, 3], [1, 5], [2, 4], [0, 5], [3, 5], [1, 2]].map(([a, b]) => el('path', { d:`M${240 + a * 36} 298C${240 + a * 36} ${290 - (b - a) * 14} ${240 + b * 36} ${290 - (b - a) * 14} ${240 + b * 36} 298`, fill:'none', stroke:C.tint, 'stroke-width':3.5 }, dots));
    const type = [180, 230, 120].map((w, i) => [el('rect', { x:514, y:716 + i * 26, width:w, height:12, rx:6, fill:C.b30 }, G[1][0]), w]);
    const patch = [...Array(16).keys()].map(i => el('rect', { x:786 + i % 4 * 25, y:268 + (i >> 2) * 25, width:21, height:21, rx:3, fill:C.tint }, G[1][1]));
    const wv = el('path', { fill:'none', stroke:C.ink, 'stroke-width':3.5 }, G[2][0]), wt = el('path', { fill:'none', stroke:C.tint, 'stroke-width':3 }, G[2][0]), fs = [[1, 26], [2, 13], [4, 8]].map(([k, a], i) => [el('path', { fill:'none', stroke:[C.ink, C.tint, C.b60][i], 'stroke-width':3 }, G[2][1]), k, a]);
    const ring = el('circle', { cx:1540, cy:520, r:20, fill:'none', stroke:C.tint, 'stroke-width':3 }, G[3][0]), curve = (x, w, f) => path(Array.from({ length:50 }, (_, i) => [x + w * i / 49, f(i / 49)]));
    this.live = t => { const k = Math.floor(t * 1.1) % 6; arcs.forEach((a, i) => a.setAttribute('opacity', i === k ? 1 : .2)); hop.forEach((h, i) => h.setAttribute('r', [[0, 3], [1, 5], [2, 4], [0, 5], [3, 5], [1, 2]][k].includes(i) ? 10 : 6)); type.forEach(([n, w], i) => n.setAttribute('width', Math.max(12, w * Math.min(1, Math.max(0, (t * .45 % 1.35) * 3 - i))))); patch.forEach((n, i) => n.setAttribute('opacity', .18 + .82 * Math.max(0, Math.cos((i % 4 + (i >> 2)) * .8 - t * 2)) ** 2));
      wv.setAttribute('d', curve(1054, 230, u => 790 - 18 * u - 17 * Math.sin(u * 25 - t * 2.5))); wt.setAttribute('d', curve(1054, 230, u => 790 - 18 * u)); fs.forEach(([n, q, a]) => n.setAttribute('d', curve(1304, 200, u => 318 - a * Math.sin(u * 6.28 * q - t * 1.6 * q ** .5)))); const p = t * .8 % 1; ring.setAttribute('r', 20 + 34 * p); ring.setAttribute('opacity', 1 - p); }; every('popular', this.live); this.live(1.3);
    this.t = [['Reads everything at once', 'not word by word, so it trains\nfast on graphics cards'], ['Links things far apart', 'the first word can talk directly\nto the last word'], ['Grows with data', 'more layers and more text\ngave better language models']].map(([a, b], i) => term(svg, 120 + i * 580, 850, 520, a, b, C.tint));
  },
  go(dur) { this.g.flat().forEach((g, i) => come(g, dur, .25 + .13 * i)); this.t.forEach((g, i) => come(g, dur, .6 + .12 * i)); Line.to({ pts:i => [120 + i / (N - 1) * 1680, 520], w:4, color:C.b30, from:dur ? 0 : undefined }, dur * 1.4); }
};

/* --- 7: the two problems. The squares are to scale: area = number of weights --- */
Scenes.problem = {
  build(svg) {
    const P = D.parameters, big = 500, small = big * Math.sqrt(P.DLinear / P.FEDformer), y1 = 800; this.a = group(svg); this.b = group(svg);
    el('rect', { x:120, y:y1 - big, width:big, height:big, fill:'#081D4E' }, this.a); const fit = Math.round(P.FEDformer / P.DLinear), row = Math.ceil(Math.sqrt(fit)), cell = big / row; // one tile = one whole DLinear
    this.tiles = [...Array(fit).keys()].map(i => { const x = 120 + (i % row) * cell, y = y1 - cell - Math.floor(i / row) * cell, n = el('rect', { x:x + 1, y:y + 1, width:cell - 2, height:cell - 2, fill:C.blue }, this.a); n._from = [680 - x, y1 - small - y]; return n; }); this.fit = text(this.a, 120, 838, `${fit} DLinear models fit inside one FEDformer`, { fill:C.b30, 'font-size':26 }); text(this.a, 156, 380, 'FEDformer', { 'font-size':36 }); this.big = P.FEDformer; this.count = text(this.a, 156, 455, (P.FEDformer / 1e6).toFixed(1) + ' million', { 'font-size':72, class:'svg-text svg-num' }); text(this.a, 156, 505, 'weights', { fill:C.b30 });
    el('rect', { x:680, y:y1 - small, width:small, height:small, fill:C.tint }, this.a); text(this.a, 680, y1 - small - 104, 'DLinear', { 'font-size':36, fill:C.tint }); text(this.a, 680, y1 - small - 46, P.DLinear.toLocaleString('en-US'), { 'font-size':52, class:'svg-text svg-num', fill:C.tint }); text(this.a, 680 + small + 18, y1 - 8, 'weights', { fill:C.b30 });
    this.pts = tempBox(1100, 1800, 610, 790); 
    const st = group(this.b, { transform:'translate(1450 560) scale(1.05)' }), l = (a, b, c, d, w = 7) => el('line', { x1:a, y1:b, x2:c, y2:d, stroke:C.b30, 'stroke-width':w, 'stroke-linecap':'round' }, st); l(0, 0, 0, -230); l(0, -60, -52, 0, 5); l(0, -60, 52, 0, 5); l(-70, -170, 0, -170, 5); l(0, -200, 78, -200, 5);
    for (let k = 0; k < 5; k++) el('rect', { x:-104, y:-196 + k * 13, width:52, height:8, rx:4, fill:C.ink }, st); el('rect', { x:64, y:-222, width:62, height:40, rx:4, fill:C.b60 }, st); // sun shield and solar panel
    this.cups = group(st); [0, 120, 240].forEach(a => { const q = a * Math.PI / 180, x = 46 * Math.cos(q), y = 13 * Math.sin(q); el('line', { x1:0, y1:0, x2:x, y2:y, stroke:C.b30, 'stroke-width':5 }, this.cups); el('circle', { cx:x, cy:y, r:12, fill:C.ink }, this.cups); }); gsap.set(this.cups, { x:0, y:-236 });
    this.lamp = el('circle', { cx:0, cy:-120, r:10, fill:C.tint }, st);
    this.sand = group(this.b); const gr = [...Array(34).keys()].map(i => el('line', { stroke:C.b30, 'stroke-width':1.5 + i % 3, 'stroke-linecap':'round' }, this.sand)); const blow = t => gr.forEach((n, i) => { const f = (t * (.35 + .25 * Math.abs(Math.sin(i * 7.3))) + i * .618) % 1, x = 1090 + 700 * f, y = 330 + (i * 97 % 250) + 8 * Math.sin(t * 2 + i); n.setAttribute('x1', x); n.setAttribute('x2', x + 26 + i % 5 * 9); n.setAttribute('y1', y); n.setAttribute('y2', y - 3); n.setAttribute('opacity', .55 * Math.sin(Math.PI * f)); }); every('problem', blow); blow(1.3);
    /* the station works, then it stops: the cups stand still and the lamp goes out */
    every('problem', t => { const p = t % 6, on = p < 3.4; gsap.set(this.cups, { scaleX:on ? Math.cos(p * 9) : Math.cos(3.4 * 9), rotation:on ? 0 : 8 }); this.lamp.setAttribute('opacity', on ? .55 + .45 * Math.cos(p * 7) : .1); }, 4);
    this.t = [['Big models cost more', 'more memory, more energy,\nand a graphics card to train'], ['Weight', 'one number that the model\nlearns from data'], ['Why sensors fail', 'heat, dust, dead batteries,\nlost network connection'], ['Missing data', 'the model still needs a full\nwindow, so gaps are filled']].map(([a, b], i) => term(svg, 120 + i * 430, 882, 390, a, b, i % 3 ? C.ink : C.tint));
  },
  go(dur) {
    this.tiles.forEach((n, i) => enter(n, { x:n._from[0], y:n._from[1], opacity:0 }, { x:0, y:0, opacity:1 }, dur * .6, .15 + .0045 * i, 'power2.out')); const c = { v:0 }; if (dur) gsap.to(c, { v:this.big, duration:1.5, delay:.2, ease:'none', onUpdate:() => this.count.firstChild.textContent = (c.v / 1e6).toFixed(1) + ' million' });
    fade(this.a, dur, 0); fade(this.b, dur, .2); this.t.forEach((g, i) => come(g, dur, .4 + .1 * i)); const gap = i => (i > 90 && i < 150) || (i > 262 && i < 300) || i > 385;
    Line.to({ pts:this.pts, w:4, a:i => gap(i) ? 0 : 1 }, dur * 1.6);
  }
};

/* --- 8: what the paper reports --- */
Scenes.claim = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.36, .52, 420, 1300), y = i => 360 + i * 130, v = (m, h) => D.paper_etth1.find(r => r.model === m && r.pred_len === h).mse; this.g = []; this.dots = []; this.less = [];
    H.forEach((h, i) => { const g = group(svg), a = v('DLinear', h), b = v('FEDformer', h); this.g.push(g); text(g, 120, y(i) + 2, `${h / 24} days ahead`, { 'font-size':34 }); text(g, 120, y(i) + 40, `DLinear ${a.toFixed(3)}, FEDformer ${b.toFixed(3)}`, { 'font-size':24, fill:C.grey }); el('line', { x1:420, x2:1300, y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':2 }, g);
      const l = el('line', { x1:x(a), x2:x(b), y1:y(i), y2:y(i), stroke:C.b30, 'stroke-width':4 }, g); el('circle', { cx:x(b), cy:y(i), r:16, fill:C.bg, stroke:C.ink, 'stroke-width':4 }, g); const q = el('circle', { cx:x(a), cy:y(i), r:i ? 16 : 9, fill:C.tint }, g); this.dots.push([q, x(b), x(a), l]); this.less.push(text(svg, x(b) + 34, y(i) + 10, '−' + (100 * (b - a) / b).toFixed(1) + '%', { fill:C.tint, 'font-weight':600, 'font-size':26, halo:1 })); });
    const bead = this.dots.map(([, a, b], i) => el('circle', { r:5, cy:y(i), fill:C.ink }, svg)); every('claim', t => bead.forEach((n, i) => { const [, from, to] = this.dots[i], f = (t * .5 + i * .12) % 1; n.setAttribute('cx', from + (to - from) * f); n.setAttribute('opacity', t > 2 && i ? Math.sin(Math.PI * f) : 0); })); // the step from the big model to the small one
    this.dn = text(svg, x(v('DLinear', 720)) - 28, y(3) + 11, 'DLinear', { fill:C.tint, 'font-weight':600, 'text-anchor':'end', halo:1 }); text(svg, x(v('FEDformer', 720)) - 40, y(3) + 62, 'FEDformer', {});
    [.36, .40, .44, .48, .52].forEach(q => text(svg, x(q), 912, q.toFixed(2), { fill:C.grey, 'text-anchor':'middle' })); text(svg, 420, 968, 'Forecast error (MSE) printed in the paper, ETTh1 data.\nBlue percent: how much lower DLinear is', { fill:C.grey });
this.j = group(svg); text(this.j, 1400, 330, 'Nine public datasets', { 'font-size':42, class:'svg-text svg-num' }); [['Electricity transformers', '4 sets, one is ETTh1'], ['Electricity use', '321 customers'], ['Road traffic', '862 sensors'], ['Weather', '21 measurements'], ['Exchange rates', '8 countries'], ['Flu-like illness', 'weekly cases']].forEach(([a, b], i) => { const y = 412 + i * 92; el('line', { x1:1400, x2:1800, y1:y - 44, y2:y - 44, stroke:C.g30, 'stroke-width':1.5 }, this.j); text(this.j, 1400, y - 4, a, { 'font-size':30, fill:i ? C.ink : C.tint, 'font-weight':i ? 400 : 600 }); text(this.j, 1400, y + 30, b, { 'font-size':25, fill:C.grey }); });
  },
  go(dur) { this.g.forEach((g, i) => fade(g, dur, .1 + .08 * i)); this.dots.forEach(([q, from, to, l], i) => { enter(q, { attr:{ cx:from }, opacity:0 }, { attr:{ cx:to }, opacity:1 }, dur, .5 + .1 * i, 'power3.inOut'); enter(l, { attr:{ x1:from } }, { attr:{ x1:to } }, dur, .5 + .1 * i, 'power3.inOut'); }); fade(this.dn, dur, 1.3); this.less.forEach((n, i) => fade(n, dur, 1.2 + .1 * i)); come(this.j, dur, .3); Line.to({ pts:i => [420 + i / (N - 1) * 880, 860], w:3 }, dur * 1.1); }
};

/* --- 9: how DLinear works, with the trained model's own parts --- */
Scenes.dlinear = {
  build(svg) {
    const u = 11.5, n = 336, past = D.past, fut = D.future, x = scale(0, n - 1, 120, 760), xf = scale(0, 95, 1300, 1660), mid = (lineRange[0] + lineRange[1]) / 2;
    const yT = v => 470 - (v - mid) * u, yR = v => 850 - v * u, yM = v => 660 - (v - mid) * u; Object.assign(this, { x, yM });
    this.trend = stroke(svg, D.trend.map((v, i) => [x(i), yT(v)]), { stroke:C.tint, 'stroke-width':6 });
    this.rem = stroke(svg, D.remainder.map((v, i) => [x(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    this.tl = group(svg); text(this.tl, 120, 316, 'Trend: the slow change', { fill:C.tint, 'font-size':34, 'font-weight':600 }); text(this.tl, 120, 1016, 'Remainder: the daily swing', { fill:C.b60, 'font-size':34, 'font-weight':600 });
    this.fans = [[470, C.tint], [850, C.b60]].map(([y, c]) => { const g = group(svg); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) el('line', { x1:880, y1:y - 80 + i * 20, x2:1150, y2:y - 60 + j * 30, stroke:c, 'stroke-width':1.6, opacity:.45 }, g); for (let i = 0; i < 9; i++) el('circle', { cx:880, cy:y - 80 + i * 20, r:7, fill:c }, g); for (let j = 0; j < 5; j++) el('circle', { cx:1150, cy:y - 60 + j * 30, r:7, fill:c }, g); text(g, 1015, y + 128, 'one linear layer', { 'text-anchor':'middle' }); text(g, 1015, y + 166, 'future = W × past', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 }); return g; });
    this.ft = stroke(svg, D.trend_forecast.map((v, i) => [xf(i), yT(v)]), { stroke:C.tint, 'stroke-width':6 });
    this.fr = stroke(svg, D.remainder_forecast.map((v, i) => [xf(i), yR(v)]), { stroke:C.b60, 'stroke-width':3.5 });
    [this.ft, this.fr].forEach(n => wipe(n, svg, 1290, 200, 400, 800));
    this.sum = group(svg); this.real = stroke(this.sum, fut.map((v, i) => [xf(i), yM(v)]), { 'stroke-width':3 }); stroke(this.sum, D.dlinear.map((v, i) => [xf(i), yM(v)]), { stroke:C.tint, 'stroke-width':6 });
    text(this.sum, 1690, yM(D.dlinear[95]) - 6, 'Forecast', { fill:C.tint, 'font-weight':600 }); text(this.sum, 1690, yM(D.dlinear[95]) + 44, 'Real');
    this.plus = text(svg, 1222, 688, '+', { 'font-size':90, class:'svg-text svg-num', 'text-anchor':'middle', fill:C.tint });
    this.avg = group(svg); this.box = el('rect', { y:480, width:640 * 25 / 335, height:330, rx:4, fill:C.tint, opacity:.2 }, this.avg); this.tip = el('circle', { r:12, fill:C.ink }, this.avg);
    this.flow = this.fans.map((_, q) => [...Array(12).keys()].map(i => el('circle', { r:5, fill:C.ink }, this.fans[q]))); 
    every('dlinear', t => { { const i = Math.floor(t * 60 % 335); this.box.setAttribute('x', Math.max(120, x(i) - 24)); this.tip.setAttribute('cx', x(i)); this.tip.setAttribute('cy', yT(D.trend[i])); } this.flow.forEach((a, q) => a.forEach((n, i) => { const f = (t * .55 + i / 12) % 1, s = Math.floor(t * .55 + i / 12), c = [470, 850][q], y0 = c - 80 + (i * 5 + s * 3) % 9 * 20, y1 = c - 60 + (i * 3 + s) % 5 * 30; n.setAttribute('cx', 880 + 270 * f); n.setAttribute('cy', y0 + (y1 - y0) * f); n.setAttribute('opacity', Math.sin(Math.PI * f)); }));
      const p = t % 6, m = Math.max(0, Math.min(1, (p - 2.4) / 1.1)), e = m * m * (3 - 2 * m), back = Math.max(0, Math.min(1, (p - 5.2) / .8)); [[this.ft, 190], [this.fr, -190]].forEach(([n, d]) => { n.setAttribute('transform', `translate(0 ${p < 5 ? d * e : 0})`); n.style.opacity = p < 5 ? 1 - e * .95 : back; }); }); // the two parts move together and become the forecast
    this.side = [term(svg, 1300, 290, 500, 'Moving average', 'each trend point is the mean of\nthe 25 hours around it', C.tint), term(svg, 1300, 952, 500, D.parameters.DLinear.toLocaleString('en-US') + ' weights in total', '2 layers × (336 + 1) × 96 hours')];
  },
  go(dur) { const x = this.x, yM = this.yM; Line.to({ pts:i => i < 336 ? [x(i), yM(temp[i])] : [x(335), yM(temp[335])], w:4, a:i => i > 335 ? 0 : .16 }, dur * .9);
    for (const [n, dy] of [[this.trend, 190], [this.rem, -190]]) enter(n, { y:dy, opacity:0 }, { y:0, opacity:1 }, dur, .2, 'power3.inOut'); fade(this.tl, dur, .5); fade(this.avg, dur, 1.2); this.fans.forEach((g, i) => fade(g, dur, .7 + .1 * i)); [this.ft, this.fr].forEach(n => open(n, dur * .8, 1)); fade(this.plus, dur, 1.2); fade(this.sum, dur, 1.4); this.side.forEach((g, i) => come(g, dur, .5 + .15 * i)); }
};

/* --- the learned weights of DLinear, straight from the trained model --- */
Scenes.weights = {
  build(svg, sec) {
    const m = Live.load(window.LIVE), L = 336, H = 96, g = this.g = desertCanvas(sec), c = document.createElement('canvas'); c.width = L; c.height = H; const q = c.getContext('2d'), im = q.createImageData(L, H), A = [12, 12, 14], B = [147, 174, 242], W = [247, 247, 243];
    for (let h = 0; h < H; h++) for (let i = 0; i < L; i++) { const v = Math.max(0, m.rw[h * L + i]) / .075, k = Math.min(1, v), o = ((H - 1 - h) * L + i) * 4, a = k < .6 ? A : B, b = k < .6 ? B : W, u = k < .6 ? k / .6 : (k - .6) / .4; for (let z = 0; z < 3; z++) im.data[o + z] = a[z] + (b[z] - a[z]) * u; im.data[o + 3] = 255; }
    q.putImageData(im, 0, 0); this.c = c; this.s = { k:0 }; svg.style.zIndex = 1;
    const lag = this.lag = Array.from({ length:168 }, (_, j) => { let s = 0, n = 0; for (let h = 0; h < H; h++) { const i = L + h - (j + 1); if (i >= 0 && i < L) { s += m.rw[h * L + i]; n++; } } return s / n; });
    text(svg, 120, 288, 'Hours of the past, from 14 days ago to now', { fill:C.grey }); text(svg, 1800, 288, 'now', { fill:C.grey, 'text-anchor':'end' }); const v = text(svg, 0, 0, 'forecast hour', { 'text-anchor':'middle', fill:C.grey }); v.setAttribute('transform', 'translate(98 405) rotate(-90)');
    this.read = [['One row', 'one hour of the forecast,\nfrom hour 1 to hour 96'], ['One column', 'one hour of the past, from\n14 days ago to now'], ['A bright diagonal', 'the same time of day,\none more day back']].map(([a, b], i) => term(svg, 120 + i * 580, 856, 520, a, b, i === 2 ? C.tint : C.ink));
    const b = this.b = group(svg), x = j => 1800 - j * 10, y = v => 780 - v / .1 * 160; this.bars = lag.map((v, i) => { const j = i + 1, hot = j % 24 === 0 && j <= 96; return el('rect', { x:x(j), y:y(Math.min(.1, Math.max(0, v))), width:7, height:Math.max(.5, 780 - y(Math.min(.1, Math.max(0, v)))), fill:hot ? C.tint : C.g30 }, b); }); el('line', { x1:120, x2:1800, y1:781, y2:781, stroke:C.b30, 'stroke-width':2 }, b);
    this.peak = [24, 48, 72, 96].map(j => text(b, x(j) + 4, y(lag[j - 1]) - 14, j + ' h', { 'text-anchor':'middle', fill:C.tint, 'font-weight':600, 'font-size':30, halo:1 })); [1, 2, 3, 4, 5, 6, 7].forEach(d => text(b, x(d * 24) + 4, 816, d + (d === 1 ? ' day before' : ' days'), { 'text-anchor':d === 7 ? 'start' : 'middle', fill:C.grey, 'font-size':25 })); text(b, 120, 556, 'Average weight, by distance to the forecast hour', { fill:C.grey });
    this.diag = [1, 2, 3, 4, 5, 6, 7].map(d => { const X = i => 120 + 5 * i, h1 = Math.min(95, 24 * d - 1), n = stroke(svg, [[X(336 - 24 * d), 500], [X(336 - 24 * d + h1), 500 - 190 * h1 / 95]], { stroke:'#F2C48A', 'stroke-width':3.5 }); return n; });
    every('weights', t => { const d = Math.floor(t / 1.3) % 4; this.diag.forEach((n, i) => n.setAttribute('stroke-opacity', i === d ? 1 : .16)); this.peak.forEach((n, i) => n.style.fill = i === d ? '#F2C48A' : C.tint); [24, 48, 72, 96].forEach((j, i) => this.bars[j - 1].setAttribute('fill', i === d ? '#F2C48A' : C.tint)); }); // one day back, two days back…
    this.n = text(svg, 120, 1036, 'Remainder layer of my DLinear: 96 forecast hours × 336 past hours = 32,256 weights. Bars above 0.1 are cut at the top', { fill:C.grey, 'font-size':26 });
  },
  draw() { const g = this.g, k = this.s.k; g.clearRect(0, 0, 1920, 1080); g.imageSmoothingEnabled = false; const w = 336 * k; if (w > 0) g.drawImage(this.c, 336 - w, 0, w, 96, 1800 - 1680 * k, 310, 1680 * k, 190); if (k < 1) { g.fillStyle = C.ink; g.fillRect(1800 - 1680 * k - 3, 302, 4, 206); } },
  go(dur) { gsap.killTweensOf(this.s); if (!dur) { this.s.k = 1; this.draw(); } else gsap.fromTo(this.s, { k:0 }, { k:1, duration:1.4, ease:'power1.inOut', onUpdate:() => this.draw() }); this.diag.forEach((n, i) => fade(n, dur, 1.2 + .06 * i)); fade(this.b, dur, .3); if (dur) gsap.fromTo(this.bars, { scaleY:0, transformOrigin:'50% 100%' }, { scaleY:1, duration:.6, delay:.4, stagger:.005, ease:'power2.out', overwrite:true }); this.read.forEach((g, i) => come(g, dur, .4 + .12 * i)); fade(this.n, dur, 1); Line.to({ pts:i => [120 + i / (N - 1) * 1680, 405], o:0 }, dur * .8); }
};

/* --- 10: my contribution, a bridge that needs four pillars --- */
Scenes.contribution = {
  build(svg, sec) {
    this.g = desertCanvas(sec); this.g.canvas.style.zIndex = 25;
    el('path', { d:'M0 520L150 520L110 1080L0 1080Z', fill:C.bg }, svg); el('path', { d:'M1920 520L1800 520L1840 1080L1920 1080Z', fill:C.bg }, svg);
    text(svg, 40, 330, 'the paper', { fill:C.b30, 'font-size':34 }); text(svg, 1880, 330, 'Cholistan', { fill:C.b30, 'font-size':34, 'text-anchor':'end' });
    this.p = [['Repeat it', 'the paper’s result,\nchecked with 3 runs'], ['Move it', 'four years of\ndesert weather'], ['Break it', 'up to 30% of the\ninput goes missing'], ['Look back', 'how much past does\nthe model need?']].map(([a, b], i) => { const g = group(svg), x = 190 + i * 396; el('rect', { x, y:560, width:352, height:560, fill:C.bg }, g); el('rect', { x:x - 14, y:528, width:380, height:32, fill:C.bg }, g); text(g, x + 34, 680, a, { 'font-size':62, class:'svg-text svg-num' }); text(g, x + 34, 750, b, { fill:C.b30, 'font-size':30 }); const f = [['4 × 3', 'forecast lengths ×\ntraining runs'], [D.report.rows.toLocaleString('en-US'), 'hours, five\nmeasurements'], ['2 × 3', 'failure types ×\nmissing rates'], ['4 or 14', 'days of input,\nsame test']][i]; el('line', { x1:x + 34, x2:x + 318, y1:836, y2:836, stroke:C.b60, 'stroke-width':2 }, g); text(g, x + 34, 910, f[0], { 'font-size':58, class:'svg-text svg-num', fill:C.tint }); text(g, x + 34, 956, f[1], { fill:C.grey, 'font-size':27 }); return g; });
    every('contribution', t => this.walk(still ? 1500 : (300 + t * 150) % 2500 - 60, t));
  },
  walk(x, t) { const [lo, hi] = lineRange, g = this.g; g.clearRect(0, 0, 1920, 1080); for (let c = 0; c < 4; c++) { const q = x - c * 150; if (q < -90 || q > 1990) continue; const i = Math.max(0, Math.min(N - 1, Math.round(q / 1920 * (N - 1)))), a = i => 505 - (temp[Math.max(0, Math.min(N - 1, i))] - lo) / (hi - lo) * 110; let y = 0; for (let k = -12; k <= 12; k++) y = Math.min(y || 9e9, a(i + k)); Desert.camel(g, q, y + 4, .9, t * 5 + c * 1.7, C.paper); } },
  go(dur) { fade(this.g.canvas, dur, .5); this.p.forEach((g, i) => enter(g, { y:600 }, { y:0 }, dur * .8, .15 + .14 * i, 'power3.out')); const [lo, hi] = lineRange; Line.to({ pts:i => [i / (N - 1) * 1920, 505 - (temp[i] - lo) / (hi - lo) * 110], w:5, from:dur ? 0 : undefined }, dur * 1.3, 0, 'power2.inOut'); }
};

/* --- 11: paper and my results as paired dots --- */
Scenes.repro = {
  build(svg) {
    const H = [96, 192, 336, 720], x = scale(.35, .55, 400, 1230), y = i => 370 + i * 140; this.x = x; this.a = group(svg); this.b = group(svg); this.c = group(svg);
    const find = (r, h) => D.etth1_recipes.find(q => q.recipe === r && q.pred_len === h), pc = v => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%';
    H.forEach((h, i) => { const main = D.etth1_main[i], o = find('original', h), p = main.paper_mse;
      text(this.a, 120, y(i) + 2, `${h / 24} days ahead`, { 'font-size':34 }); text(this.a, 120, y(i) + 40, `paper ${p.toFixed(3)}, mine ${o.mse_mean.toFixed(3)}`, { 'font-size':24, fill:C.grey }); el('line', { x1:x(.35), x2:x(.55), y1:y(i), y2:y(i), stroke:C.g30, 'stroke-width':1.5 }, this.a);
      el('circle', { cx:x(p), cy:y(i), r:19, fill:C.bg, stroke:C.ink, 'stroke-width':4 }, this.a);
      const g = group(this.b); el('line', { x1:x(p) + 20, x2:x(main.my_mse_mean), y1:y(i), y2:y(i), stroke:C.b60, 'stroke-width':5 }, g); el('circle', { cx:x(main.my_mse_mean), cy:y(i), r:13, fill:C.b60 }, g);
      text(g, x(main.my_mse_mean) + 30, y(i) + 10, pc(main.mse_diff_pct), { fill:C.grey, halo:1 });
      const k = group(this.c); el('circle', { cx:x(o.mse_mean), cy:y(i), r:12, fill:C.tint }, k); text(k, x(p) - 34, y(i) + 10, pc(o.diff_pct), { halo:1, fill:C.tint, 'font-weight':600, 'text-anchor':'end' }); });
    const p0 = D.etth1_main[0].paper_mse; text(this.a, x(p0), y(0) - 40, 'Paper', { 'text-anchor':'middle' });
    text(this.b, x(.55), y(3) + 62, 'dark blue: their script today', { fill:C.b60, halo:1, 'text-anchor':'end' }); text(this.c, x(p0) + 70, y(0) - 40, 'light blue: original recipe', { fill:C.tint, 'font-weight':600 });
    this.ax = group(svg); [.35, .40, .45, .50, .55].forEach(v => text(this.ax, x(v), 952, v.toFixed(2), { 'text-anchor':'middle', fill:C.grey })); text(this.ax, 400, 1010, 'Test error on ETTh1 (MSE), mean of 3 runs', { fill:C.grey });
    this.v = group(svg); const vy = (cy, u) => cy + 150 * (1 - u * u); this.balls = [['Large steps', 'today’s script: 0.005', 400, C.b30], ['Small steps', 'original: 0.0001', 730, C.tint]].map(([t, d, cy, c], q) => { stroke(this.v, Array.from({ length:41 }, (_, i) => { const u = (i - 20) / 20; return [1580 + u * 200, vy(cy, u) - 0]; }), { stroke:C.g30, 'stroke-width':6 }); text(this.v, 1380, cy - 62, t, { 'font-size':38, class:'svg-text svg-num', fill:c }); text(this.v, 1380, cy - 24, d, { fill:C.grey, 'font-size':26 }); return [el('circle', { r:17, fill:c }, this.v), cy]; }); text(this.v, 1380, 990, 'Learning rate: how far the model\nmoves at each correction', { fill:C.b30, 'font-size':27 });
    this.roll = t => { const k = Math.floor(t * 2.2), f = Math.min(1, (t * 2.2 % 1) * 1.6), big = k => [.86, -.62, .74, -.9, .55, -.7, .92, -.5][k % 8], small = k => .92 * Math.pow(.78, k % 14); [[big, 0], [small, 1]].forEach(([h, q]) => { const u = h(k) + (h(k + 1) - h(k)) * (q && k % 14 === 13 ? 0 : f), [n, cy] = this.balls[q]; n.setAttribute('cx', 1580 + u * 200); n.setAttribute('cy', vy(cy, u) - 20 - (q ? 0 : 40 * Math.sin(Math.PI * f))); }); }; every('repro', this.roll); this.roll(4.2);
  },
  go(dur) { Line.to({ pts:i => [400 + i / (N - 1) * 830, 905], w:3, color:C.ink }, dur * 1.1); fade(this.a, dur, .1); fade(this.ax, dur, .5); enter(this.b, { x:-60, opacity:0 }, { x:0, opacity:1 }, dur * .8, .5, 'power3.out'); fade(this.c, dur, 1); come(this.v, dur, .4); }
};

/* --- 12: where the data comes from, one year, and the split --- */
Scenes.year = {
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
    const [dl, dh] = range(D.daily), sy = scale(dl, dh, 950, 805), m = D.daily.length; this.cur = el('line', { y1:270, y2:690, stroke:'#F2C48A', 'stroke-width':3 }, svg); this.tag = text(svg, 0, 258, '', { 'font-size':28, fill:'#F2C48A', 'text-anchor':'middle', 'font-weight':600 }); svg.style.zIndex = 1;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; every('year', t => { const d = Math.floor((t * 14 + 120) % 365), v = D.heatmap_2023[d].filter(q => q !== null), X = 210 + (d + .5) / 365 * 1500, q = new Date(2023, 0, d + 1); this.cur.setAttribute('x1', X); this.cur.setAttribute('x2', X); this.tag.setAttribute('transform', `translate(${Math.max(370, Math.min(1560, X))} 0)`); this.tag.firstChild.textContent = `${q.getDate()} ${months[q.getMonth()]}: ${Math.round(Math.min(...v))} to ${Math.round(Math.max(...v))} °C`; }, 4); // one day after the other
    this.day = i => { const k = i / (N - 1) * (m - 1), a = Math.floor(k), b = Math.min(m - 1, a + 1); return [210 + i / (N - 1) * 1500, sy(D.daily[a] + (D.daily[b] - D.daily[a]) * (k - a))]; };
  },
  go(dur) { enter(this.box, { clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0 0% 0 0)' }, dur * 1.5, .1, 'power1.inOut'); fade([this.cur, this.tag], dur, 1.5); fade(this.sp, dur, .4); Line.to({ pts:this.day, w:3 }, dur * 1.4); }
};

Scenes.data = {
  build(svg, sec) {
    this.first = group(svg); const M = D.map, px = lon => 70 + (lon - 60.8) * 40, py = lat => 1000 - (lat - 23.6) * 46.3, g = this.first;
    M.pakistan.forEach(r => el('path', { d:path(r.map(p => [px(p[0]), py(p[1])])) + 'Z', fill:C.blue }, g)); M.rivers.forEach(r => stroke(g, r.map(p => [px(p[0]), py(p[1])]), { stroke:C.b60, 'stroke-width':2.5 }));
    const s = [px(71.33), py(28.77)], i = [px(73.05), py(33.68)]; el('circle', { cx:i[0], cy:i[1], r:6, fill:C.b30 }, g); text(g, i[0] - 16, i[1] + 9, 'Islamabad', { fill:C.b30, 'text-anchor':'end', 'font-size':26 });
    this.ring = el('circle', { cx:s[0], cy:s[1], r:14, fill:'none', stroke:C.paper, 'stroke-width':4 }, g); el('circle', { cx:s[0], cy:s[1], r:11, fill:C.paper }, g); text(g, s[0] - 22, s[1] - 18, 'Cholistan', { 'font-size':42, 'text-anchor':'end', class:'svg-text svg-num' });
    text(g, s[0] - 22, s[1] + 22, '28.77° N, 71.33° E', { fill:C.b30, 'font-size':25, 'text-anchor':'end' });
    const V = [['temperature_2m', 'Temperature', '°C'], ['relative_humidity_2m', 'Humidity', '%'], ['wind_speed_10m', 'Wind speed', 'km/h'], ['surface_pressure', 'Air pressure', 'hPa'], ['shortwave_radiation', 'Sunlight', 'W/m²']];
    this.box = i => 252 + i * 114; this.read = []; const cur = el('line', { y1:246, y2:796, stroke:C.b30, 'stroke-width':1.5, opacity:.6 }, g), scan = t => { const i = Math.floor(t * 22 % 432); this.read.forEach(f => f(i)); const X = 1130 + 660 * i / 431; cur.setAttribute('x1', X); cur.setAttribute('x2', X); }; every('data', scan); this.sig = V.map(([k, n, u], q) => { const v = D.signals[k], [lo, hi] = range(v), y = scale(lo, hi, this.box(q) + 80, this.box(q)), sx = scale(0, v.length - 1, 1130, 1790), h = group(g); text(h, 860, this.box(q) + 36, n, { 'font-size':32 }); const val = text(h, 860, this.box(q) + 72, u, { fill:C.tint, 'font-size':28, 'font-weight':600 }), dot = el('circle', { r:8, fill:C.ink }, h); this.read.push((i, on) => { val.firstChild.textContent = (k === 'temperature_2m' ? v[i].toFixed(1) : Math.round(v[i]).toLocaleString('en-US')) + ' ' + u; dot.setAttribute('cx', sx(i)); dot.setAttribute('cy', y(v[i])); }); return q ? wipe(stroke(h, v.map((t, j) => [sx(j), y(t)]), { stroke:C.b30, 'stroke-width':2.5 }), svg, 1120, this.box(q) - 8, 690, 100) : null; });
    scan(9);
    /* the same four years, cut in time order */
    const sp = this.sp = group(svg), s2 = D.split, X = scale(0, 1, 860, 1790), [dl, dh] = range(D.daily), sy = scale(dl, dh, 982, 890), m = D.daily.length; text(sp, 860, 856, 'Four years of temperature, cut in time order', { fill:C.b30 });
    [[0, s2[0], 'Learn: first 70%', C.b12], [s2[0], s2[1], '10%', C.g30], [s2[1], 1, 'Exam: 20%', C.blue]].forEach(([a, b, t, c], i) => { el('rect', { x:X(a) + 2, y:878, width:X(b) - X(a) - 4, height:116, fill:c }, sp); text(sp, (X(a) + X(b)) / 2, 1034, i === 1 ? 'Tune: 10%' : t, { 'text-anchor':'middle', 'font-size':26, 'font-weight':600, fill:i === 2 ? C.tint : C.ink }); });
    stroke(sp, D.daily.map((v, i) => [X(i / (m - 1)), sy(v)]), { stroke:C.ink, 'stroke-width':2 }); const bead = el('circle', { r:9, fill:C.ink, stroke:C.tint, 'stroke-width':4 }, sp); every('data', t => { const i = Math.floor(t * 110 % m); bead.setAttribute('cx', X(i / (m - 1))); bead.setAttribute('cy', sy(D.daily[i])); }, 11);
  },
  go(dur) { fade(this.first, dur, .1); come(this.sp, dur, .5); this.sig.forEach((n, i) => n && open(n, dur * 1.1, .3 + .12 * i)); if (dur) gsap.fromTo(this.ring, { attr:{ r:14 }, opacity:1 }, { attr:{ r:70 }, opacity:0, duration:1.8, repeat:-1, overwrite:true }); else { gsap.killTweensOf(this.ring); gsap.set(this.ring, { attr:{ r:40 }, opacity:.5 }); } Line.to({ pts:tempBox(1130, 1790, this.box(0), this.box(0) + 80), w:3, color:C.tint }, dur * 1.3); }
};

/* --- 13: training, from the real logs --- */
Scenes.training = {
  build(svg) {
    const g = group(svg), cx = 400, cy = 520, r = 165; this.loop = g; el('circle', { cx, cy, r, fill:'none', stroke:C.g30, 'stroke-width':10 }, g);
    this.arc = el('circle', { cx, cy, r, fill:'none', stroke:C.tint, 'stroke-width':10, 'stroke-dasharray':`${r * 1.1} ${r * 6}`, 'stroke-linecap':'round' }, g);
    [['Guess', -90, 'middle', 0, -34], ['Compare', 30, 'start', 34, 24], ['Correct', 150, 'end', -34, 24]].forEach(([t, a, an, dx, dy]) => { const k = a * Math.PI / 180, x = cx + r * Math.cos(k), y = cy + r * Math.sin(k); el('circle', { cx:x, cy:y, r:20, fill:C.ink }, g); text(g, x + dx, y + dy, t, { 'font-size':44, class:'svg-text svg-num', 'text-anchor':an }); });
    text(g, cx, cy - 62, 'one full round\n= one epoch', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 }); this.ep = text(g, cx, cy + 40, 'epoch 1', { 'text-anchor':'middle', 'font-size':46, class:'svg-text svg-num', fill:C.tint }); this.er = text(g, cx, cy + 84, '', { 'text-anchor':'middle', 'font-size':26, fill:C.b30 }); const run = D.curves.find(c => c.model === 'DLinear' && c.seq_len === 336).val_loss; this.tick = k => { this.ep.firstChild.textContent = 'epoch ' + (k + 1); this.er.firstChild.textContent = 'error ' + run[k].toFixed(3); }; this.epochs = run.length;
    const x = scale(1, 10, 960, 1580), y = scale(.19, .235, 860, 360), ax = this.ax = group(svg); text(ax, 900, 300, 'Error on validation data, 96 hours ahead', { fill:C.grey }); el('line', { x1:930, x2:1610, y1:860, y2:860, stroke:C.ink, 'stroke-width':2.5 }, ax);
    [.19, .20, .21, .22, .23].forEach(v => text(ax, 910, y(v) + 9, v.toFixed(2), { fill:C.grey, 'text-anchor':'end', 'font-size':26 })); [1, 4, 7, 10].forEach(v => text(ax, x(v), 902, v, { fill:C.grey, 'text-anchor':'middle', 'font-size':26 })); text(ax, 1270, 950, 'epoch', { fill:C.grey, 'text-anchor':'middle', 'font-size':26 });
    this.c = [['DLinear', 336, '14 days of input'], ['DLinear-L96', 96, '4 days of input']].map(([m, L, sub]) => { const runs = D.curves.filter(c => c.model === 'DLinear' && c.seq_len === L), lines = group(svg), dots = group(svg); runs.forEach(c => { stroke(lines, c.val_loss.map((v, i) => [x(i + 1), y(v)]), { ...look(m), 'stroke-width':3.5 }); el('circle', { cx:x(c.saved_epoch), cy:y(Math.min(...c.val_loss)), r:11, fill:C.bg, stroke:look(m).stroke, 'stroke-width':4 }, dots); });
      const last = runs[0].val_loss.at(-1); text(dots, 1622, y(last) - 4, 'DLinear', { fill:look(m).stroke, 'font-weight':600, 'font-size':32 }); text(dots, 1622, y(last) + 34, sub, { fill:C.grey }); return [wipe(lines, svg, 940, 300, 670, 620), dots]; });
    this.note = text(svg, 930, 1010, 'Three trainings each. Circle = the version I keep', { fill:C.grey });
    const head = el('circle', { r:13, fill:C.ink, stroke:C.tint, 'stroke-width':5 }, svg); this.head = head; every('training', t => { const u = Math.min(this.epochs - 1, t / 1.6 % (this.epochs + 2)), k = Math.floor(u), f = Math.min(1, (u - k) * 1.8), a = run[k], b = run[Math.min(this.epochs - 1, k + 1)]; this.arc.setAttribute('transform', `rotate(${t / 1.6 * 360 - 90} 400 520)`); this.tick(k); head.setAttribute('cx', x(1 + k + (k < this.epochs - 1 ? f : 0))); head.setAttribute('cy', y(a + (b - a) * f)); }, 14); // the circle and the curve show the same epoch
    this.t = [['Loss', 'the error it tries to\nmake small (MSE)'], ['Early stopping', 'stop after 3 rounds\nwithout progress']].map(([a, b], i) => term(svg, 120 + i * 370, 850, 330, a, b));
  },
  go(dur) { fade(this.loop, dur, .1); fade(this.ax, dur, .3); this.t.forEach((g, i) => come(g, dur, .4 + .12 * i)); this.c.forEach(([l, d], i) => { open(l, dur * 1.2, .5 + .15 * i); fade(d, dur, 1.4); }); fade(this.note, dur, .8); fade(this.head, dur, 1.6); Line.to({ pts:i => { const a = i / (N - 1) * 2 * Math.PI - Math.PI / 2; return [400 + 165 * Math.cos(a), 520 + 165 * Math.sin(a)]; }, w:3, color:C.b30, o:.5 }, dur * 1.1); }
};

/* --- 14: forecasts, then errors --- */
Scenes.clean = {
  build(svg) {
    const x = scale(0, 191, 120, 940), xs = scale(0, 95, x(96), x(191)), all = temp.slice(240).concat(D.dlinear), [lo, hi] = range(all), y = scale(lo, hi, 800, 400); this.y = y; this.x = x;
    el('rect', { x:x(96), y:360, width:x(191) - x(96), height:480, fill:C.b12, opacity:.6 }, svg);
    text(svg, 120, 900, 'Known past', { fill:C.grey }); text(svg, x(96), 900, 'Next 4 days', { fill:C.grey }); text(svg, 120, 335, 'Temperature in °C, a typical case', { fill:C.grey });
    [Math.ceil(lo / 5) * 5, Math.floor(hi / 5) * 5].forEach(v => text(svg, 106, y(v) + 9, v, { fill:C.grey, 'text-anchor':'end', 'font-size':26 }));
    this.f = wipe(stroke(svg, D.dlinear.map((v, i) => [xs(i), y(v)]), look('DLinear')), svg, x(95), 300, 460, 600);
    const key = group(svg); this.key = key; [['Real weather', { stroke:C.ink, 'stroke-width':3 }], ['DLinear forecast', look('DLinear')]].forEach(([t, l], i) => { const kx = 120 + [0, 270][i]; el('line', { x1:kx, x2:kx + 52, y1:968, y2:968, ...l }, key); text(key, kx + 66, 978, t); });
    const H = [96, 192, 336, 720], g = group(svg); this.err = g; const cx = scale(0, 3, 1110, 1490), M = ['DLinear', 'DLinear-L96', 'Seasonal-naive', 'Repeat-last'].filter(m => S(m, 96)), top = 1.25, cy = scale(0, top, 710, 380);
    text(g, 1090, 335, 'Test error (MSE), all five variables', { fill:C.grey }); el('line', { x1:1080, x2:1530, y1:710, y2:710, stroke:C.ink, 'stroke-width':2.5 }, g); [0, .5, 1].forEach(v => text(g, 1072, cy(v) + 9, v, { fill:C.grey, 'text-anchor':'end', 'font-size':26 }));
    H.forEach((h, i) => text(g, cx(i), 750, h, { 'text-anchor':'middle', fill:C.grey, 'font-size':26 })); text(g, 1556, 750, 'hours ahead', { fill:C.grey, 'font-size':26 });
    this.lines = M.map(m => { const v = H.map(h => S(m, h).mse_mean); return { m, y:cy(v[3]), n:wipe(stroke(g, v.map((q, i) => [cx(i), cy(q)]), look(m)), svg, 1080, 300, 430, 600) }; });
    const lead = this.lead = group(svg), row = (yy, name, f, at) => { el('line', { x1:1080, x2:1800, y1:yy - 42, y2:yy - 42, stroke:C.g30, 'stroke-width':1.5 }, lead); text(lead, 1556, yy, name, { 'font-size':27, ...at }); H.forEach((h, i) => text(lead, cx(i), yy, f(h), { 'text-anchor':'middle', 'font-size':29, ...at })); }, E = (m, h) => S(m, h).mse_mean;
    row(826, 'Same as yesterday', h => E('Seasonal-naive', h).toFixed(3), { fill:C.b30 }); row(884, 'DLinear, 14 days', h => E('DLinear', h).toFixed(3), { fill:C.tint, 'font-weight':600 }); el('line', { x1:1080, x2:1800, y1:912, y2:912, stroke:C.tint, 'stroke-width':2.5 }, lead);
    H.forEach((h, i) => text(lead, cx(i), 972, Math.round(100 * (1 - E('DLinear', h) / E('Seasonal-naive', h))) + '%', { 'text-anchor':'middle', 'font-size':38, class:'svg-text svg-num', fill:C.tint })); text(lead, 1556, 966, 'less error', { fill:C.tint, 'font-size':32, 'font-weight':600 });
    this.names = spread(this.lines, 38).map(d => { const t = text(g, 1516, d.ly + 9, NAME[d.m], { fill:look(d.m).stroke, 'font-weight':d.m === 'DLinear' ? 600 : 400 }); return t; });
    /* walk through the four days: what the model said, what really happened */
    const cur = group(svg), rod = el('line', { y1:360, y2:840, stroke:C.b30, 'stroke-width':1.5 }, cur), a = el('circle', { r:9, fill:C.tint }, cur), b = el('circle', { r:9, fill:C.ink }, cur); this.cur = cur; this.say = text(svg, 940, 335, '', { 'text-anchor':'end', fill:C.b30 });
    every('clean', t => { const i = Math.floor((t * 9) % 96), X = xs(i), f = D.dlinear[i], q = D.future[i]; rod.setAttribute('x1', X); rod.setAttribute('x2', X); a.setAttribute('cx', X); a.setAttribute('cy', y(f)); b.setAttribute('cx', X); b.setAttribute('cy', y(q)); this.say.firstChild.textContent = `Hour ${i + 1}: said ${Math.round(f)}°, was ${Math.round(q)}°`; }, 4);
  },
  go(dur) { const x = this.x, y = this.y; Line.to({ pts:i => i < 240 ? [120, y(temp[240])] : [x(i - 240), y(temp[i])], a:i => i < 240 ? 0 : 1, w:3 }, dur * 1.1); open(this.f, dur, .6); fade(this.key, dur, .4); fade([this.cur, this.say], dur, 1.5); fade(this.err, dur, .3); this.lines.forEach((d, i) => open(d.n, dur * .9, .6 + .1 * i)); fade(this.names, dur, 1.2); come(this.lead, dur, 1); }
};

/* --- 15: break the sensors --- */
Scenes.holes = {
  build(svg) {
    const n = 336, g = group(svg), M = ['DLinear', 'DLinear-L96', 'Seasonal-naive']; this.g = g; this.rows = [];
    [['Lost one hour at a time', 'random', new Set(D.lost_at[30]), 335, 490], ['Lost 24 hours at a time', 'outage', new Set(D.outage_at), 615, 770]].forEach(([name, kind, L, y0, y1], q) => {
      const pt = tempBox(120, 1060, y0, y1, 0, 335), head = group(svg), known = group(svg), lines = group(svg), runs = []; let i = 0;
      text(head, 120, y0 - 26, name, { 'font-size':34, class:'svg-text svg-num', fill:q ? C.tint : C.ink }); text(head, 866, y0 - 26, 'DLinear’s error', { fill:C.b30, 'text-anchor':'end' });
      while (i < n) { let j = i; while (j < n && L.has(j) === L.has(i)) j++; runs.push([i, j, L.has(i)]); i = j; }
      runs.forEach(([a, b, gone]) => { if (!gone) { const p = []; for (let k = a; k < b; k++) p.push(pt(k)); if (p.length === 1) p.push([p[0][0] + .1, p[0][1]]); stroke(known, p, { 'stroke-width':4 }); return; } const left = a ? pt(a - 1) : [120, pt(Math.min(b, n - 1))[1]], right = b < n ? pt(b) : [1060, pt(a - 1)[1]]; stroke(lines, [left, right], { stroke:C.tint, 'stroke-width':q ? 5 : 4, 'stroke-dasharray':q ? '4 12' : undefined }); });
      const dot = el('circle', { r:11 }, svg), fill = Live.fill(temp.slice(0, n), [...Array(n).keys()].map(k => L.has(k))), [lo, hi] = lineRange, sy = scale(lo, hi, y1, y0), up = text(head, 1060, y0 - 20, '', { 'text-anchor':'end', 'font-size':56, class:'svg-text svg-num', fill:q ? '#F2C48A' : C.tint }), goal = S('DLinear', 96, .3, kind).rise_pct_mean;
      this.rows.push({ head, known:wipe(known, svg, 110, y0 - 20, 960, 220), lines, dot, up, goal, scan:t => { const k = Math.floor(t * 34 % n), gone = L.has(k); dot.setAttribute('cx', pt(k)[0]); dot.setAttribute('cy', sy(fill[k])); dot.setAttribute('fill', gone ? C.bg : C.ink); dot.setAttribute('stroke', gone ? '#F2C48A' : C.ink); dot.setAttribute('stroke-width', 4); } }); });
    every('holes', t => this.rows.forEach(r => r.scan(t)), 4.4);
    const top = 50, x = scale(0, 30, 1240, 1470), y = scale(0, top, 840, 400);
    text(g, 1140, 309, 'Rise in error, 4 days ahead', { fill:C.grey }); el('line', { x1:1220, x2:1490, y1:840, y2:840, stroke:C.ink, 'stroke-width':2.5 }, g);
    for (let v = 0; v <= top; v += 10) text(g, 1202, y(v) + 9, v + '%', { 'text-anchor':'end', fill:C.grey, 'font-size':26 }); [0, 10, 20, 30].forEach(v => text(g, x(v), 882, v + '%', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 })); text(g, 1355, 926, 'readings missing', { 'text-anchor':'middle', fill:C.grey, 'font-size':26 });
    const pts = (m, p) => [0, .1, .2, .3].map(r => [x(r * 100), y(S(m, 96, r, p).rise_pct_mean)]);
    this.lines = M.flatMap(m => ['random', 'outage'].map(p => wipe(stroke(g, pts(m, p), look(m)), svg, 1230, 300, 255, 640)));
    this.names = spread(M.map(m => ({ m, y:pts(m, 'outage')[3][1] })), 40).map(d => text(g, 1492, d.ly + 9, `${NAME[d.m]} +${S(d.m, 96, .3, 'outage').rise_pct_mean.toFixed(1)}%`, { fill:look(d.m).stroke, 'font-weight':d.m === 'DLinear' ? 600 : 400 })); this.names.push(text(g, 1492, 800, 'scattered gaps:\nalmost no rise', { fill:C.ink, 'font-size':26 }));
    this.t = [term(svg, 120, 860, 440, 'Scattered gap', 'the hours next to it are\nknown, so a line fits well'), term(svg, 620, 860, 440, 'Outage', 'a whole day and night is\ngone; a line cannot invent it', C.tint), term(svg, 1140, 960, 660, 'Filling a gap', 'I join the last and the next known value', C.ink)];
  },
  go(dur) {
    Line.to({ pts:tempBox(120, 1060, 335, 490, 0, N - 1), o:0 }, dur * .6);
    this.rows.forEach((r, q) => { fade(r.head, dur, .15 + .15 * q); open(r.known, dur * 1.1, .2 + .15 * q); fade(r.lines, dur, 1); fade(r.dot, dur, 1.4); const s = { v:dur ? 0 : r.goal }, say = () => r.up.firstChild.textContent = '+' + s.v.toFixed(1) + '%'; say(); if (dur) gsap.to(s, { v:r.goal, duration:1.1, delay:.7, ease:'power1.out', onUpdate:say }); });
    fade(this.g, dur, .2); this.lines.forEach((n, i) => open(n, dur, .7 + .05 * i)); fade(this.names, dur, 1.4); this.t.forEach((g, i) => come(g, dur, .4 + .12 * i));
  }
};

/* --- 16: the answer --- */
Scenes.answer = {
  build(svg) {
    const g = group(svg), H = [96, 192, 336, 720], lo = .25, hi = .85, bx = [520, 960, 1400], y = scale(lo, hi, 640, 370); this.g = g;
    const L96 = { fill:'none', stroke:C.paper, 'stroke-width':3, 'stroke-dasharray':'2 9', 'stroke-linecap':'round' };
    const rows = [['Clean', 0, 'random'], ['30% random gaps', .3, 'random'], ['30% in day-long outages', .3, 'outage']]; this.short = [];
    this.cols = rows.map(([t, r, p], c) => { const q = group(g), x = scale(0, 3, bx[c], bx[c] + 330), pts = m => H.map((h, i) => [x(i), y(S(m, h, r, p).mse_mean)]); text(q, bx[c], 325, t, { fill:C.paper, 'font-size':30 });
      el('line', { x1:bx[c], x2:bx[c] + 330, y1:660, y2:660, stroke:C.b30, 'stroke-width':2 }, q); H.forEach((h, i) => text(q, x(i), 694, h, { 'text-anchor':'middle', fill:C.b30, 'font-size':24 }));
      stroke(q, pts('Seasonal-naive'), { stroke:C.b30, 'stroke-width':3 }); stroke(q, pts('DLinear-L96'), L96); stroke(q, pts('DLinear'), look('DLinear')); this.short.push([el('circle', { r:9, fill:C.paper }, q), pts('DLinear')]); return q; });
    every('answer', t => this.short.forEach(([n, a]) => { const u = t * .7 % 4, k = Math.min(2, Math.floor(u)), f = Math.min(1, u - k), e = f * f * (3 - 2 * f); n.setAttribute('cx', a[k][0] + (a[k + 1][0] - a[k][0]) * e); n.setAttribute('cy', a[k][1] + (a[k + 1][1] - a[k][1]) * e); })); // from 4 days ahead to 30 days ahead
    [.4, .6, .8].forEach(v => text(g, 490, y(v) + 9, v.toFixed(1), { fill:C.b30, 'text-anchor':'end', 'font-size':26 }));
    text(g, 120, 400, 'Test error (MSE)', { fill:C.b30 }); text(g, 120, 694, 'hours ahead', { fill:C.b30, 'font-size':24 });
    const key = (p, m, l, ky) => { el('line', { x1:120, x2:176, y1:ky, y2:ky, ...l }, p); text(p, 190, ky + 10, m, { fill:C.paper, 'font-size':28 }); };
    key(g, 'DLinear, 14 days', look('DLinear'), 460); key(g, 'DLinear, 4 days', L96, 512); key(g, 'Same as yesterday', { stroke:C.b30, 'stroke-width':3 }, 564);
    this.rule = text(svg, 120, 1006, 'My rule: start simple, show the model more past, and repair long outages first.', { 'font-size':42, class:'svg-text svg-num' });
    this.t = [['The simple model works', 'about 30% less error than copying\nyesterday, at every distance'], ['More past helps', '14 days of input beat 4 days\nin all three tests'], ['Long outages hurt', '+{{abs:rise.outage.DLinear.96.30}}% error, but only +{{abs:rise.random.DLinear.96.30}}%\nfor scattered gaps']].map(([a, b], i) => term(svg, 120 + i * 580, 790, 520, a, b, C.paper));
  },
  go(dur) { fade(this.g, dur, .1); this.cols.forEach((q, i) => come(q, dur, .2 + .15 * i)); this.t.forEach((n, i) => come(n, dur, .5 + .12 * i)); come(this.rule, dur, 1); Line.to({ pts:i => [i / (N - 1) * 1920, 1100 + (i % 2)], color:C.paper, o:0 }, dur); }
};

/* --- live: DLinear runs in this page (live.js) and its forecast meets the real weather over Cholistan (desert.js).
   Temperature, wind and cloud in the picture all come from the same hours of the test data --- */
function glass(sec, x, y, w, h) { const d = document.createElement('div'); d.className = 'glass'; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; sec.append(d); return d; }
Scenes.live = {
  build(svg, sec) {
    this.sec = sec; const m = this.m = Live.load(window.LIVE), at = 1919, L = 336, H = 96, real = this.real = m.temperature.slice(at, at + L + H), none = new Array(L).fill(false), mean = f => f.reduce((s, v, i) => s + Math.abs(v - real[L + i]), 0) / H;
    const run = Live.run(m, at, none); this.f0 = run.forecast; const ms = [...Array(9)].map(() => { const t = performance.now(); Live.run(m, at, none); return performance.now() - t; }).sort((a, b) => a - b)[4]; // measured on the computer that shows the slide
    this.sum = { model:mean(this.f0), all:S('DLinear', 96).temp_mae_c_mean, ms:Math.max(.1, ms) };
    this.wind = D.signals.wind_speed_10m; const sun = D.signals.shortwave_radiation, clear = [...Array(24).keys()].map(h => Math.max(...sun.filter((_, i) => i % 24 === h))); // the brightest day of the 18 stands for a clear sky
    this.cloud = sun.map((v, i) => { const h = i % 24, k = clear[h] > 150 ? 1 - v / clear[h] : null; return k; }); let last = .1; this.cloud = this.cloud.map(v => last = v === null ? last * .93 : v); this.cloud = this.cloud.map((_, i, a) => (a[Math.max(0, i - 1)] + a[i] + a[Math.min(a.length - 1, i + 1)]) / 3);
    /* the past hours that push each forecast hour the most: weight times value, in the daily layer */
    this.push = Array.from({ length:H }, (_, h) => run.rest.map((v, i) => [Math.abs(m.rw[h * L + i] * v), i]).sort((p, q) => q[0] - p[0]).slice(0, 14));
    let e = 1; for (let i = 1; i < H; i++) if (real[L + i] - real[L + i - 1] < real[L + e] - real[L + e - 1]) e = i; this.event = { at:e, drop:real[L + e - 1] - real[L + e], wind:Math.max(...this.wind.slice(L + e - 1, L + e + 2)) }; // the sharpest fall
    Object.assign(this, { L, H });
    this.g = desertCanvas(sec); glass(sec, 120, 256, 430, 420); glass(sec, 120, 712, 1680, 328); glass(sec, 1180, 236, 620, 208);
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.className = 'scene'; sec.append(cv); this.q = cv.getContext('2d');
    this.s = { h:-24, f:0, P:L, read:0 }; let c = 0; gsap.ticker.add(t => { if (current === 'live' && ++c % 2 === 0) this.draw(t); });
  },
  value(a, h) { const i = Math.max(0, Math.min(a.length - 1.001, h)), k = Math.floor(i); return a[k] + (a[k + 1] - a[k]) * (i - k); },
  draw(t = 0) {
    const { s, real, f0:F, L, H } = this, now = this.value(real, L + s.h), wind = this.value(this.wind, L + s.h), clamp = v => Math.max(0, Math.min(1, v));
    Desert.draw(this.g, { hour:(s.h + 48) % 24, temp:now, wind, cloud:Math.max(0, this.value(this.cloud, L + s.h)), t:t + s.h * .3, camels:850 + (s.h + 24) * 7 }); scrim(this.g, .74, 330);
    const g = this.q; g.clearRect(0, 0, 1920, 1080);
    const font = (px, serif) => { g.font = serif ? `400 ${px}px "Hedvig Letters Serif"` : `500 ${px}px "Instrument Sans Variable"`; }, put = (x, y, str, col, align = 'left') => { g.textAlign = align; g.fillStyle = col; g.fillText(str, x, y); };
    /* clock and wind, top right */
    const hr = Math.floor((s.h + 48) % 24), day = Math.floor(s.h / 24) + 1, when = s.h < 0 ? 'Yesterday' : 'Day ' + Math.min(4, day), h12 = (hr % 12 || 12) + (hr < 12 ? ' am' : ' pm');
    font(52, 1); put(1800, 122, `${when}, ${h12}`, C.paper, 'right'); font(28); put(1800, 170, `Wind ${Math.round(wind)} km/h`, wind > 20 ? '#F2C48A' : C.b30, 'right');
    /* thermometer: the tube is the real temperature, the blue pointer is the forecast */
    const ty = v => 604 - (v - 20) / 25 * 280, on = s.h > 0 && s.f === 1, fnow = this.value(F, Math.max(0, s.h)); g.fillStyle = 'rgba(247,247,243,.14)'; g.beginPath(); g.roundRect(179, 296, 24, 330, 12); g.fill();
    const q = g.createLinearGradient(0, 610, 0, 320); ['#6483CF', '#B6BFD4', '#F2C48A', '#E8894A'].forEach((c, i) => q.addColorStop([0, .32, .62, 1][i], c)); g.fillStyle = q; g.beginPath(); g.roundRect(183, ty(now), 16, 632 - ty(now), 8); g.fill(); g.beginPath(); g.arc(191, 630, 23, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(184, 622, 6, 0, 7); g.fill();
    font(24); for (let v = 20; v <= 45; v += 5) { const big = v % 10 === 0; g.fillStyle = big ? C.b30 : C.grey; g.fillRect(208, ty(v) - 1, big ? 14 : 8, 2); if (big) put(166, ty(v) + 8, v, C.b30, 'right'); }
    if (on) { g.fillStyle = 'rgba(147,174,242,.5)'; g.fillRect(208, Math.min(ty(now), ty(fnow)), 14, Math.abs(ty(now) - ty(fnow))); g.fillStyle = C.tint; g.beginPath(); g.moveTo(206, ty(fnow)); g.lineTo(234, ty(fnow) - 13); g.lineTo(234, ty(fnow) + 13); g.fill(); }
    font(26); put(272, 312, 'Real temperature', C.b30); font(92, 1); put(268, 400, Math.round(now) + ' °C', C.paper);
    const n = Math.max(1, Math.min(H, Math.floor(s.h) + 1)); let e = 0; for (let i = 0; i < n; i++) e += Math.abs(F[i] - real[L + i]);
    if (on) { font(26); put(272, 460, 'Forecast', C.tint); font(62, 1); put(270, 522, Math.round(fnow) + ' °C', C.tint); font(26); put(272, 582, 'Miss at this hour', C.b30); font(46, 1); put(270, 638, Math.abs(fnow - now).toFixed(1) + ' °C', C.paper); }
    else { font(26); put(272, 470, s.f > 0 ? 'Forecast hour' : 'Past hours read', C.tint); font(62, 1); put(270, 532, s.f > 0 ? `${Math.round(s.f * H)} of ${H}` : String(Math.round(s.read * L)), C.tint); }
    /* chart: first all 14 days that the model reads, then it zooms in on the 4 days of the forecast */
    const P = s.P, x = h => 190 + (h + P) / (P + H) * 1560, y = v => 968 - (v - 18) / 30 * 226; g.save(); g.beginPath(); g.rect(130, 700, 1660, 350); g.clip(); font(24); [20, 30, 40].forEach(v => { g.fillStyle = 'rgba(247,247,243,.13)'; g.fillRect(190, y(v), 1560, 1.5); });
    const zone = g.createLinearGradient(x(0), 0, x(H), 0); zone.addColorStop(0, 'rgba(32,72,170,.62)'); zone.addColorStop(1, 'rgba(32,72,170,.26)'); g.fillStyle = zone; g.fillRect(x(0), 724, x(H) - x(0), 262); g.fillStyle = C.b30; g.fillRect(x(0) - 1, 724, 2, 262);
    const wide = clamp((P - 170) / 120), near = clamp((110 - P) / 50); for (let d = 1; d <= 4; d++) put(x(d * 24 - 12), 1024, 'day ' + d, C.b30, 'center');
    g.globalAlpha = wide; [14, 10, 7, 3].forEach(d => put(x(-d * 24) + (d === 14 ? 0 : 0), 1024, d + ' days ago', C.grey, d === 14 ? 'left' : 'center')); g.globalAlpha = near; put(x(-36), 1024, '2 days ago', C.grey, 'center'); put(x(-12), 1024, 'yesterday', C.grey, 'center'); g.globalAlpha = 1;
    const line = (pts, col, w, glow) => { if (pts.length < 2) return; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); if (glow) { g.strokeStyle = glow; g.lineWidth = w + 12; g.stroke(); } g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
    const known = []; for (let i = -L; i <= 0; i++) if (x(i) > 188) known.push([x(i), y(real[L + i])]); line(known, s.f > 0 || s.read >= 1 ? C.paper : 'rgba(247,247,243,.35)', 3.5);
    if (s.read < 1) { const c = -L + s.read * L, a = known.filter(p => p[0] <= x(c)); line(a, C.paper, 4); const w = 24 * 1560 / (P + H), k = g.createLinearGradient(x(c) - 2.5 * w, 0, x(c), 0); k.addColorStop(0, 'rgba(147,174,242,0)'); k.addColorStop(1, 'rgba(147,174,242,.38)'); g.fillStyle = k; g.fillRect(Math.max(190, x(c) - 2.5 * w), 724, Math.min(2.5 * w, x(c) - 190), 262); g.fillStyle = C.tint; g.fillRect(x(c) - 1.5, 724, 3, 262); }
    const pen = s.f * (H - 1), pk = Math.floor(pen), fp = F.slice(0, pk + 1).map((v, i) => [x(i), y(v)]); if (s.f > 0 && s.f < 1) fp.push([x(pen), y(this.value(F, pen))]);
    if (s.f > 0 && s.f < 1) { const X = x(pen), Y = y(this.value(F, pen)), big = this.push[pk][0][0]; this.push[pk].forEach(([v, i]) => { const a = x(i - L), b = y(real[i]), k = v / big; g.strokeStyle = `rgba(147,174,242,${.16 + .74 * k})`; g.lineWidth = 1 + 4 * k; g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(a + (X - a) * .15, 700, a + (X - a) * .75, 706, X, Y); g.stroke(); g.fillStyle = C.tint; g.beginPath(); g.arc(a, b, 3 + 4 * k, 0, 7); g.fill(); }); }
    const up = Math.max(0, s.h), rp = []; for (let i = 0; i <= Math.min(H - 1, Math.floor(up)); i++) rp.push([x(i), y(real[L + i])]); if (up > 0 && up < H - 1) rp.push([x(up), y(now)]);
    if (rp.length > 1 && s.f === 1) { g.fillStyle = 'rgba(147,174,242,.34)'; g.beginPath(); rp.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); for (let i = rp.length - 1; i >= 0; i--) g.lineTo(rp[i][0], y(this.value(F, i === rp.length - 1 ? up : i))); g.fill(); }
    if (s.f > 0) line(fp, C.tint, 6, 'rgba(147,174,242,.16)'); if (s.h > 0 && s.f === 1) line(rp, C.paper, 4);
    const head = (a, b, col) => { const r = still ? .4 : t * .9 % 1; g.strokeStyle = col; g.globalAlpha = 1 - r; g.lineWidth = 2.5; g.beginPath(); g.arc(a, b, 9 + 20 * r, 0, 7); g.stroke(); g.globalAlpha = 1; g.fillStyle = col; g.beginPath(); g.arc(a, b, 9, 0, 7); g.fill(); };
    if (s.f > 0 && s.f < 1) head(x(pen), y(this.value(F, pen)), C.tint); else if (s.read >= 1 && s.h >= 0) head(x(Math.min(H - 1, s.h)), y(now), C.paper);
    /* the moment that no forecast could know: a sudden gust */
    const E = this.event, ea = s.f === 1 ? clamp((s.h - E.at) / 1.2) : 0; if (ea > 0) { const ex = x(E.at), ey = y(real[L + E.at]); g.globalAlpha = ea; g.strokeStyle = '#F2C48A'; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(ex, ey - 18); g.lineTo(ex, 790); g.stroke(); font(26); put(ex - 8, 748, `Wind gust, ${Math.round(E.wind)} km/h`, '#F2C48A'); put(ex - 8, 780, `${Math.round(E.drop)} °C colder in one hour`, C.paper); g.globalAlpha = 1; }
    g.restore(); font(24); [20, 30, 40].forEach(v => put(176, y(v) + 8, v + '°', C.b30, 'right'));
    /* result of this example */
    { const top = Math.max(this.sum.model, this.sum.all), bar = (yy, name, v, col) => { font(26); put(1212, yy, name, C.b30); if (v === null) { put(1768, yy, 'not yet', C.grey, 'right'); return; } g.fillStyle = col; g.fillRect(1478, yy - 21, 176 * Math.min(1.05, v / top), 26); put(1768, yy, v.toFixed(1) + ' °C', col, 'right'); }; font(30, 1); put(1212, 288, 'Average miss of DLinear', C.paper); bar(338, 'These 4 days', on ? e / n : null, C.tint); bar(382, 'Whole test period', this.sum.all, C.b30); font(24); put(1212, 424, `All 96 hours computed here in ${this.sum.ms.toFixed(1)} ms`, C.b30); }
  },
  hold:20, moments:4, // 20 seconds; four moments of it are used for pictures and the PDF
  go(dur) {
    const s = this.s; gsap.killTweensOf(s); if (this.tl) this.tl.kill(); Line.to({ pts:i => [120 + i / (N - 1) * 1680, 900], o:0 }, dur * .5); this.sec.querySelectorAll('.glass').forEach((d, i) => come(d, dur, .1 + .1 * i));
    if (!dur) { Object.assign(s, [{ h:-6, f:0, P:336, read:.75 }, { h:0, f:.55, P:336, read:1 }, { h:22, f:1, P:48, read:1 }, { h:95, f:1, P:48, read:1 }][query.has('step') ? +query.get('step') : 3]); this.draw(1.3); return; }
    Object.assign(s, { h:-24, f:0, P:336, read:0 }); const a = this.event.at - 2; // time slows down for the gust
    this.tl = gsap.timeline().to(s, { h:0, duration:3.4, ease:'none' }, 0).to(s, { read:1, duration:3.1, ease:'power1.inOut' }, 0).to(s, { f:1, duration:3.6, ease:'sine.inOut' }, 3.4).to(s, { P:48, duration:1.3, ease:'power3.inOut' }, 7.2)
      .to(s, { h:a, duration:2.7, ease:'none' }, 7.2).to(s, { h:a + 7, duration:2.3, ease:'none' }, 9.9).to(s, { h:95, duration:6.8, ease:'none' }, 12.2);
  },
  leave() { if (this.tl) this.tl.kill(); }
};

/* === BACKUP TABLES === */
function table(id, head, rows, foot) { const t = document.createElement('table'); t.className = 't'; t.innerHTML = '<thead><tr>' + head.map(h => `<th>${h}</th>`).join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => `<td${c && c.best ? ' class="best"' : ''}>${c && c.v !== undefined ? c.v : c}</td>`).join('') + '</tr>').join('') + '</tbody>'; const s = document.getElementById(id); s.append(t); const f = document.createElement('div'); f.className = 'foot'; f.textContent = foot; s.append(f); }
const H4 = [96, 192, 336, 720], ALL = ['DLinear', 'DLinear-L96', 'Seasonal-naive', 'Repeat-last'], FULL = { 'DLinear':'DLinear (14 days of input)', 'DLinear-L96':'DLinear (4 days of input)', 'Seasonal-naive':'Same as yesterday', 'Repeat-last':'Last value' };
function backups() {
  const pm = (m, s, k) => s ? `${m.toFixed(k)} ± ${s.toFixed(k)}` : m.toFixed(k), col = (key, k) => ALL.map(m => [FULL[m], ...H4.map(h => { const r = S(m, h), best = Math.min(...ALL.map(q => S(q, h)[key + '_mean'])); return { v:pm(r[key + '_mean'], r[key + '_seed_sd'], k), best:r[key + '_mean'] === best }; })]);
  const hh = H4.map(h => h + ' h');
  table('b1', ['MSE, all variables', ...hh], [...col('mse', 3), [{ v:'<b>Temperature error (MAE, °C)</b>' }, '', '', '', ''], ...col('temp_mae_c', 2)], 'Mean ± spread over 3 training runs. Blue is the lowest error in its column.');
  const dif = o => H4.map(h => { const d = D.differences.find(q => q.other === o && q.pred_len === h); return d ? `${d.dlinear_minus_other_mse.toFixed(3)}<br><small>${d.ci_low.toFixed(3)} to ${d.ci_high.toFixed(3)}</small>` : ''; });
  table('b2', ['Difference in MSE', ...hh], [['14 days − 4 days of input', ...dif('DLinear-L96')], ['DLinear − same as yesterday', ...dif('Seasonal-naive')], ['DLinear − last value', ...dif('Repeat-last')]], 'A negative number means the first model has less error. Small numbers: 95% range from resampling whole weeks. If the range includes 0, there is no clear winner.');
  const V = [['temperature_2m', 'Temperature'], ['relative_humidity_2m', 'Humidity'], ['wind_speed_10m', 'Wind speed'], ['surface_pressure', 'Air pressure'], ['shortwave_radiation', 'Sunlight']], mm = ALL.filter(m => m !== 'Repeat-last');
  table('b3', ['MSE, 96 hours ahead', ...mm.map(m => FULL[m])], V.map(([k, n]) => { const v = mm.map(m => D.per_variable.find(r => r.model === m && r.pred_len === 96)['mse_' + k]); return [n, ...v.map(q => ({ v:q.toFixed(3), best:q === Math.min(...v) }))]; }), 'Each variable is scaled to the same size first, so the rows can be compared. Blue is the lowest error in its row.');
  table('b4', ['Rise in MSE', ...hh], ['random', 'outage'].flatMap(p => [.1, .3].flatMap(r => ALL.filter(m => m !== 'Repeat-last').map(m => [`${FULL[m]}, ${r * 100}% ${p === 'random' ? 'random' : 'outages'}`, ...H4.map(h => { const v = S(m, h, r, p).rise_pct_mean; return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'; })]))), '');
  document.querySelector('#b4 table').style.cssText = 'font-size:25px;top:190px'; document.querySelectorAll('#b4 td,#b4 th').forEach(c => c.style.padding = '6px 16px 6px 0');
  const runs = D.curves.filter(c => c.model === 'DLinear').length / 2;
  table('b5', ['Setting', 'Paper’s test (ETTh1)', 'Cholistan'], [['Input length', '14 days', '14 days, and 4 days'], ['Forecast lengths', '4, 8, 14 and 30 days', '4, 8, 14 and 30 days'], ['Weights, 4-day forecast', D.parameters.DLinear.toLocaleString('en-US'), D.parameters.DLinear.toLocaleString('en-US')], ['Learning rate', 'original 0.0001, today 0.005', '0.0001, halved each epoch'], ['Epochs', 'up to 10, early stop after 3', 'up to 10, early stop after 3'], ['Trainings per case', String(runs), String(runs)], ['Trained on', 'my laptop’s processor', 'my laptop’s processor']], 'Cholistan uses the authors’ own settings for their Weather dataset. I tuned nothing.');
  ['b1', 'b2', 'b3', 'b4', 'b5'].forEach(id => Scenes[id] = { build() {}, go(dur) { const s = document.getElementById(id); [...s.querySelectorAll('tr')].forEach((r, i) => fade(r, dur, .15 + .05 * i)); fade(s.querySelector('.foot'), dur, .8); Line.to({ pts:i => [i / (N - 1) * 1920, 1100], o:0 }, dur * .6); } });
}

/* === START === */
backups();
document.querySelectorAll('.slides > section').forEach((s, i) => { if (['title', 'contribution', 'live', 'thanks'].includes(s.id)) return; const p = document.createElement('div'); p.className = 'pageno'; p.textContent = i + 1; s.append(p); });
buildAll();
Line.init(document.querySelector('.slides')); Ground.init(document.querySelector('.slides')); Rail.init(document.querySelector('.slides')); if (still) document.body.classList.add('still');
Reveal.initialize({ width:1920, height:1080, margin:0, minScale:.1, maxScale:4, center:false, controls:false, progress:false, slideNumber:false, hash:true, keyboard:{ 39:next, 40:next, 34:next, 32:next, 13:next, 78:next, 38:() => Reveal.prev(), 33:() => Reveal.prev() }, transition:still ? 'none' : 'fade', backgroundTransition:still ? 'none' : 'fade', transitionSpeed:'default', plugins:[RevealNotes] }).then(() => { Promise.all([document.fonts.ready, Desert.ready]).then(() => { sync(true); document.body.dataset.ready = 1; }); });
Reveal.on('slidechanged', () => sync()); document.querySelector('.reveal').addEventListener('click', e => { if (!e.target.closest('a')) next(); });
/* R plays the current slide again */
Reveal.addKeyBinding({ keyCode:82, key:'R', description:'Play this slide again' }, replay);
/* T shows a talk timer, Shift+T restarts it. S opens the speaker view with notes. */
let t0 = null; const box = document.getElementById('timer');
Reveal.addKeyBinding({ keyCode:84, key:'T', description:'Show or hide the timer' }, () => { if (t0 === null) t0 = Date.now(); box.style.display = box.style.display === 'block' ? 'none' : 'block'; });
document.addEventListener('keydown', e => { if (e.shiftKey && e.key === 'T') t0 = Date.now(); });
setInterval(() => { if (t0) { const s = Math.floor((Date.now() - t0) / 1000); box.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, 500);
