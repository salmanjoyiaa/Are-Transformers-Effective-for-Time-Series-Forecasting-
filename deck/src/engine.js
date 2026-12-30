/* === ENGINE: the travelling line, small SVG helpers and the click-step system === */
const D = window.DATA, N = 432;
/* dark theme: ink is the text colour (off-white); tint is a lighter step of the dark blue, readable on black */
const C = { paper:'#F7F7F3', ink:'#F7F7F3', bg:'#0C0C0E', blue:'#0B2A6F', tint:'#93AEF2', b60:'#6483CF', b30:'#B6BFD4', b12:'#13204A', grey:'#9A9FAB', g30:'#33363E' };
const still = new URLSearchParams(location.search).has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const temp = D.past.concat(D.future);                       // 14 days known + 4 days to forecast, in °C
const range = a => [Math.min(...a), Math.max(...a)];
const scale = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);

/* --- the line --- */
const Line = {
  cv:null, g:null, x:new Float64Array(N), y:new Float64Array(N), a:new Float64Array(N).fill(1), s:{ w:3, color:C.ink, show:1, o:1 },
  init(host) { this.cv = Object.assign(document.createElement('canvas'), { id:'line', width:3840, height:2160 }); host.append(this.cv); this.g = this.cv.getContext('2d'); },
  /* move to a new shape. t: {pts:i=>[x,y], a:i=>0..1, w, color, show, o} */
  to(t, dur = 1.2, delay = 0, ease = 'power3.inOut') {
    if (this.tw) this.tw.kill();
    if (t.o === 0) { const x = this.x.slice(), y = this.y.slice(); t = { ...t, color:this.s.color, w:this.s.w, pts:i => [x[i], y[i]] }; dur = Math.min(dur, .4); } // a hidden line fades where it is
    const x0 = this.x.slice(), y0 = this.y.slice(), a0 = this.a.slice(), p = { k:0 }, x1 = [], y1 = [], a1 = [];
    for (let i = 0; i < N; i++) { const q = t.pts(i); x1[i] = q[0]; y1[i] = q[1]; a1[i] = t.a ? t.a(i) : 1; }
    const s0 = { ...this.s }, s1 = { w:3, color:C.ink, show:1, o:1, ...t }, mix = gsap.utils.interpolate(s0.color, s1.color);
    if (t.from !== undefined) s0.show = t.from;
    const step = () => { const k = p.k;
      for (let i = 0; i < N; i++) { this.x[i] = x0[i] + (x1[i] - x0[i]) * k; this.y[i] = y0[i] + (y1[i] - y0[i]) * k; this.a[i] = a0[i] + (a1[i] - a0[i]) * k; }
      this.s = { w:s0.w + (s1.w - s0.w) * k, color:mix(k), show:s0.show + (s1.show - s0.show) * k, o:s0.o + (s1.o - s0.o) * k };
      this.draw(); };
    if (!dur) { p.k = 1; step(); return; }
    this.tw = gsap.to(p, { k:1, duration:dur, delay, ease, onUpdate:step });
  },
  draw() { const g = this.g, n = Math.max(1, Math.round(this.s.show * (N - 1)));
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 1920, 1080); if (this.s.o < .01) return;
    g.strokeStyle = this.s.color; g.lineWidth = this.s.w; g.lineJoin = g.lineCap = 'round';
    let level = -1; g.beginPath();
    const flush = () => { if (level > 0) { g.globalAlpha = level * this.s.o; g.stroke(); } g.beginPath(); };
    for (let i = 1; i <= n; i++) { const al = Math.round(Math.min(this.a[i - 1], this.a[i]) * 20) / 20;
      if (al !== level) { flush(); level = al; g.moveTo(this.x[i - 1], this.y[i - 1]); }
      g.lineTo(this.x[i], this.y[i]); }
    flush(); g.globalAlpha = 1; }
};
/* a line state that plots the temperature in a box */
const tempBox = (x0, x1, yTop, yBot, i0 = 0, i1 = N - 1) => { const [lo, hi] = range(temp), sx = scale(i0, i1, x0, x1), sy = scale(lo, hi, yBot, yTop); return i => [sx(i), sy(temp[i])]; };

/* --- SVG helpers --- */
const NS = 'http://www.w3.org/2000/svg';
function el(tag, at = {}, parent) { const e = document.createElementNS(NS, tag); for (const k in at) if (at[k] !== undefined) e.setAttribute(k, at[k]); if (parent) parent.append(e); return e; }
const group = (p, at) => el('g', at, p);
function text(p, x, y, s, at = {}) { const { 'font-size':size, halo, ...rest } = at, t = el('text', { x, y, class:'svg-text', fill:C.ink, ...rest }, p); if (size) t.style.fontSize = size + 'px'; if (halo) t.style.cssText += ';paint-order:stroke;stroke:' + C.bg + ';stroke-width:9px;stroke-linejoin:round'; String(s).split('\n').forEach((l, i) => { const q = el('tspan', { x, dy:i ? '1.25em' : 0 }, t); q.textContent = l; }); return t; }
const path = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
function stroke(p, pts, at = {}) { return el('path', { d:path(pts), fill:'none', stroke:C.ink, 'stroke-width':3, 'stroke-linejoin':'round', 'stroke-linecap':'round', ...at }, p); }
/* draw a path on or off through a clip box, so dashed lines keep their dashes */
let clips = 0;
function wipe(node, svg, x, y, w, h) { const id = 'clip' + clips++, c = el('clipPath', { id }, svg), r = el('rect', { x, y, width:0, height:h }, c); node.setAttribute('clip-path', `url(#${id})`); node._r = r; node._w = w; return node; }
const T = (n, to, dur, delay = 0, ease = 'power2.out') => gsap.to(n, { ...to, duration:dur, delay:dur ? delay : 0, ease, overwrite:'auto' });
/* the three entrances. dur 0 shows the finished picture at once */
const enter = (n, from, to, dur, delay, ease) => { gsap.killTweensOf(n); return dur ? gsap.fromTo(n, from, { ...to, duration:dur, delay, ease, overwrite:true }) : gsap.set(n, to); };
const fade = (n, dur, delay = 0, o = 1) => enter(n, { opacity:0 }, { opacity:o }, dur * .5, delay, 'power2.out');
const come = (n, dur, delay = 0) => enter(n, { opacity:0, y:26 }, { opacity:1, y:0 }, dur * .6, delay, 'power3.out');
const open = (n, dur, delay = 0) => enter(n._r, { attr:{ width:0 } }, { attr:{ width:n._w } }, dur, delay, 'power1.inOut');

/* --- scenes: each has build(svg) and go(dur) ---
   One press of Next opens the whole slide: all its text and pictures come in together within about two seconds.
   After that only the pictures keep moving (every), so the speaker can explain in any order and as long as needed.
   go(0) shows the finished slide at once. The live scene is the only one that plays a longer story (hold). */
const Scenes = {}, query = new URLSearchParams(location.search);
/* the ground under every slide: sand ripples that drift slowly and slide along when the talk moves on */
const Ground = {
  init(host) { this.cv = Object.assign(document.createElement('canvas'), { id:'ground', width:1920, height:1080 }); host.prepend(this.cv); this.g = this.cv.getContext('2d'); this.s = { x:0, o:1 }; let c = 0; gsap.ticker.add(() => { if (this.s.o > .01 && ++c % 3 === 0) this.draw(still ? 0 : clock); }); },
  n(x, y) { return Math.sin(x * 1.3 + y * 2.1) * .5 + Math.sin(x * .47 - y * 1.3 + 2) * .7 + Math.sin(x * 2.9 + y * .6) * .16; },
  draw(t) { const { g, s } = this; g.clearRect(0, 0, 1920, 1080); const q = g.createRadialGradient(1500, 1240, 60, 1500, 1240, 1250); q.addColorStop(0, `rgba(20,58,150,${.42 * s.o})`); q.addColorStop(1, 'rgba(11,42,111,0)'); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080);
    for (let i = 0; i < 26; i++) { const d = i / 25, y0 = 590 + 520 * d ** 1.35, a = 20 + 62 * d; g.strokeStyle = `rgba(100,131,207,${(.05 + .15 * d) * s.o})`; g.lineWidth = 1 + 1.2 * d; g.beginPath(); for (let x = 0; x <= 1920; x += 24) g.lineTo(x, y0 - a * this.n((x / 1920 * (3.4 - 1.7 * d)) + s.x * (.5 + .5 * d) + t * .012, i * .085)); g.stroke(); } },
  at(id, i, dur) { const own = ['title', 'live', 'thanks'].includes(id); gsap.to(this.s, { x:i * .55, o:own ? 0 : 1, duration:dur * 1.8, ease:'power2.inOut', overwrite:true, onComplete:() => this.draw(clock) }); } };
/* where we are in the story */
const STORY = [['The idea', ['window', 'twins', 'popular', 'attention']], ['The paper', ['problem', 'claim', 'dlinear', 'weights']], ['My test', ['contribution', 'repro', 'data', 'year', 'training']], ['The results', ['clean', 'holes', 'answer']], ['Live', ['live']]];
const Rail = {
  init(host) { this.e = document.createElement('div'); this.e.id = 'rail'; this.e.innerHTML = STORY.map(([n]) => `<div><i><b></b></i><span>${n}</span></div>`).join(''); host.append(this.e); },
  at(id) { const c = STORY.findIndex(s => s[1].includes(id)); this.e.style.opacity = c < 0 ? 0 : 1; if (c < 0) return; [...this.e.children].forEach((d, i) => { d.className = i === c ? 'on' : ''; d.querySelector('b').style.width = i < c ? '100%' : i > c ? '0' : 100 * (STORY[c][1].indexOf(id) + 1) / STORY[c][1].length + '%'; }); } };
let current = null, playing = false, at = -1, timer = null, began = 0;
/* our own animation clock, so that Next can speed everything up without ever going back in time */
let speed = 1, clock = 0; gsap.config({ autoSleep:0 }); gsap.ticker.remove(gsap.updateRoot); gsap.ticker.add((t, ms) => { clock += Math.min(ms, 120) / 1000 * speed; gsap.updateRoot(clock); });
const OPENING = 2.2, holdOf = id => Scenes[id].hold || OPENING; // seconds until everything stands
/* a movement that goes on while the slide is open. t = seconds since the slide opened; stillAt = the moment shown in pictures and PDFs */
const every = (id, f, stillAt = 1.3) => { let c = 0; gsap.ticker.add(() => { if (current === id && ++c % 2 === 0) f(still ? stillAt : clock - began); }); };
const rise = (h, dur) => gsap.fromTo(h.querySelectorAll('.w > span'), { yPercent:115 }, { yPercent:0, duration:.7 * dur, stagger:.02, ease:'power3.out', overwrite:true });
function heading(sec, id, dur) { const h = sec.querySelector('h2'), c = sec.querySelector('.cap'), t = TEXT[id];
  if (h && !h.querySelector('.w')) h.innerHTML = (t ? t.h : h.textContent).split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
  if (h && dur) rise(h, dur); if (c && t) { c.innerHTML = t.cap; come(c, dur, .25); } }
function show(id, dur) { heading(document.getElementById(id), id, dur); Scenes[id].go(dur); }
function done() { playing = false; speed = 1; document.body.dataset.done = current; }
function sync(first) {
  const s = Reveal.getCurrentSlide(), id = s.id, i = Reveal.getIndices().h, back = i < at; at = i;
  if (Scenes[current]?.leave) Scenes[current].leave(); if (timer) timer.kill(); speed = 1; current = id; began = clock; document.body.dataset.done = ''; Rail.at(id); Ground.at(id, i, still || first ? 0 : 1);
  if (still || back) { show(id, 0); done(); return; }
  playing = true; show(id, 1); timer = gsap.delayedCall(holdOf(id), done);
}
function next() { if (playing && speed === 1) speed = 14; else Reveal.next(); }
function replay() { at = -1; sync(); }
function buildAll() { for (const id in Scenes) { const sec = document.getElementById(id), svg = el('svg', { class:'stage', viewBox:'0 0 1920 1080', 'aria-hidden':'true' }); sec.insertBefore(svg, sec.firstChild); if (TEXT[id] && !sec.querySelector('.cap')) { const c = document.createElement('div'); c.className = 'cap'; sec.append(c); } Scenes[id].build(svg, sec); } }

/* --- line chart with names written at the line ends --- */
const LOOK = { 'DLinear':{ stroke:'tint', 'stroke-width':6 },
  'DLinear-L96':{ stroke:'b60', 'stroke-width':4 }, 'Seasonal-naive':{ stroke:'grey', 'stroke-width':2.5 }, 'Repeat-last':{ stroke:'grey', 'stroke-width':2.5, 'stroke-dasharray':'3 8' } };
const NAME = { 'DLinear':'DLinear, 14 days', 'DLinear-L96':'DLinear, 4 days', 'Seasonal-naive':'Same as yesterday', 'Repeat-last':'Last value' };
function look(m) { const o = { ...LOOK[m] }; o.stroke = C[o.stroke]; return o; }
function spread(items, gap) { items.sort((a, b) => a.y - b.y); items.forEach((d, i) => { d.ly = i ? Math.max(d.y, items[i - 1].ly + gap) : d.y; }); const over = items.reduce((s, d) => s + d.ly - d.y, 0) / items.length; items.forEach(d => d.ly -= over / 2); for (let i = 1; i < items.length; i++) items[i].ly = Math.max(items[i].ly, items[i - 1].ly + gap); return items; }
const S = (model, h, rate = 0, pattern = 'random') => D.summary.find(r => r.model === model && r.pred_len === h && Math.abs(r.rate - rate) < 1e-9 && r.pattern === pattern);
