// 不抖的电 (AI-08) on one portrait sheet (1080×1920): cameras, drawing states, subtitles and sound events, all from story.js (120 BPM grid).
import { W, H, setCam, clear, proj, nibs, TXT } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, drawFig6 } from './power.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP, load } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const sb = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));          // 0→1 between two beats
export { DUR };

// ——— monotone camera tracks; hard cuts between tracks ———
function mono(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]); const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= xs[0]) return ys[0]; if (t >= xs[n - 1]) return ys[n - 1]; let i = 0; while (t > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], u = (t - xs[i]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
// zoom is interpolated in log space so pushes and pulls feel even
const trk = keys => { const k2 = keys.map(([b, [x, y, z]]) => [T(b), [x, y, Math.log(z)]]); const fs = [0, 1, 2].map(j => mono(k2.map(k => [k[0], k[1][j]]))); return t => { const [x, y, lz] = fs.map(q => q(t)); return { x, y, z: Math.exp(lz) }; }; };
const CAMS = [
  [0, trk([[0, [900, 1790, 1.5]], [8.5, [890, 1790, 1.42]], [11.5, [830, 1760, .95]], [16.5, [830, 1762, .96]]])],                // 1 the pen; pull out: the recorder
  [16.5, trk([[16.5, [830, 1230, .8]], [22.9, [832, 1236, .81]]])],                                                             // 2 the question
  [22.9, trk([[22.9, [880, 2850, 1.0]], [30, [880, 2856, 1.0]], [38, [880, 2990, .92]], [54.5, [880, 2992, .92]], [58, [880, 2880, 1.5]], [64, [860, 2890, 1.42]], [69, [880, 2990, .9]], [72.5, [880, 2992, .9]]])],   // 3 the chips in step; into the light
  [72.5, trk([[72.5, [880, 4190, .92]], [84, [880, 4194, .93]]])],                                                             // 4 a city
  [84, trk([[84, [2250, 2330, .9]], [100, [2250, 2334, .9]], [102.5, [2250, 2430, .88]], [111.5, [2250, 2432, .88]]])],          // 5 the generator; the swing
  [111.5, trk([[111.5, [2270, 3520, .88]], [135, [2270, 3526, .89]], [138.5, [2270, 3526, .89]]])],                              // 6 sixty sites
  [138.5, trk([[138.5, [2270, 4170, .88]], [180, [2270, 4176, .89]]])],                                                        // 7 smoothing it
  [180, trk([[180, [900, 1790, 1.4]], [183.5, [900, 1790, 1.38]], [187, [830, 1230, .8]], [END, [832, 1230, .805]]])],           // 8 the pen again: this time it goes flat
  [END, trk([[END, [2250, 4880, .88]], [209, [2250, 4884, .9]]])],                                                            // 9 end card
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }
Object.assign(STP, { x: 1240, y: 1150, s: 1 });

// ——— narration cues (from tools/story.mjs) and line durations ———
let CUES = [], DURS = {};
export function setCues(c) { CUES = c; }
export function setDurs(d) { DURS = d; }

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // every pulse of the load is one low thump and a surge of hum: hook, FIG. 2, the light
  const beat = (a, z, v) => { for (let b = Math.ceil(a / 4) * 4; b < z; b += 4) { ev(tb(b), 'surge', { d: T(2.9), v }); ev(tb(b), 'floor', { v: v * .9, k: -5 }); } };
  ev(0, 'pentrace', { d: T(16.2), v: .5 }); beat(0, 16, .7); ev(tb(HIT.label), 'letter', { d: .5, v: .1, pan: -.3 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .4, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .4 + .1, 'pen', { d: .5, v: .5 });
  ev(tb(HIT.fig2), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.chips), 'hatch', { d: T(3), v: .25 }); beat(24, 54, .4); ev(tb(HIT.compute), 'letter', { d: .3, v: .08 }); ev(tb(HIT.compare), 'letter', { d: .3, v: .08 }); ev(tb(HIT.curve), 'pentrace', { d: T(14), v: .25 }); ev(tb(HIT.swing), 'letter', { d: .4, v: .08, pan: .3 });
  ev(tb(HIT.real - 1), 'whoosh', { v: .5 }); beat(56, 70, 1); ev(tb(HIT.settle), 'powerdown', { d: 1.2, v: .5 });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2, pan: -.3 }); for (let k = 0; k < 40; k++) ev(tb(HIT.city + k * .27), 'click', { v: .25 + .15 * ((k * 7) % 5) / 5, pan: -.6 + 1.2 * ((k * 37) % 17) / 17 }); ev(tb(HIT.flat), 'letter', { d: .7, v: .08 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.gen), 'pen', { d: .8, v: .25 }); ev(tb(HIT.gen), 'hum', { d: T(26), v: .4 }); ev(tb(HIT.eq), 'letter', { d: .6, v: .08 }); beat(94, 101, .4);
  ev(tb(HIT.pend), 'pen', { d: .5, v: .25 }); for (let b = 102; b < 111; b += 2) ev(tb(b), 'whoosh', { v: .12 + .035 * (b - 102), pan: ((b / 2) % 2) ? .5 : -.5 });
  ev(tb(HIT.fig5), 'letter', { d: .6, v: .2 }); ev(tb(HIT.sites), 'hum', { d: T(HIT.cut - HIT.sites), v: .5 }); for (let k = 0; k < 14; k++) ev(tb(HIT.cut + k * .06), 'switch', { v: .7 - .03 * k, pan: -.6 + .09 * k }); ev(tb(HIT.cut + .2), 'powerdown', { d: 1.6, v: .9 }); ev(tb(HIT.minus), 'letter', { d: .6, v: .1 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2 }); ev(tb(HIT.raw), 'pentrace', { d: T(40), v: .2 }); beat(140, 180, .28); ev(tb(HIT.burn), 'hatch', { d: T(2.5), v: .25 }); ev(tb(HIT.burn), 'heat', { d: T(7), v: .4 }); ev(tb(HIT.psu), 'pen', { d: .8, v: .25 }); ev(tb(HIT.cap), 'clack', { v: .5 });
  for (let b = 158.8; b < 180; b += 4) ev(tb(b), 'pour', { d: T(1.1), v: .3 }); ev(tb(HIT.peak), 'letter', { d: .5, v: .08 }); for (let k = 0; k < 4; k++) ev(tb(HIT.batt + k * .4), 'thunk', { v: .5 });
  ev(tb(180), 'pentrace', { d: T(5), v: .5 }); ev(tb(HIT.calm), 'pentrace', { d: T(END - HIT.calm), v: .25 }); ev(tb(HIT.answer), 'letter', { d: d('L20') * .9, v: .08, pan: -.3 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.cam || (opt.poster ? { x: 880, y: 2900, z: .92 } : camAt(t));
  const ts = T(HIT.stamp); let bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header - .25), (DURS.L3 || 2) * .3);
  answer(t, T(HIT.answer), (DURS.L20 || 2) * .9);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .1, END + 1.3) });
  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post = opt.poster, b = t / BEAT;
  const real = u('real', 1) * (post ? 1 : 1 - sb(t, HIT.settle, HIT.settle + 2));
  drawFig1({ t, b, label: u('label'), calm: HIT.calm });
  drawFig2({ t, b, title: post ? 0 : u('fig2', .7), chips: u('chips', 4), compute: u('compute', .6), compare: u('compare', .6), curve: u('curve', 1.2), swing: post ? 0 : u('swing'), real });
  drawFig3({ t, b, title: post ? 0 : u('fig3', .7), city: u('city', 2.5), flat: u('flat') });
  drawFig4({ t, b, title: u('fig4', .7), gen: u('gen', 1.6), eq: u('eq'), push: u('push', 1), pend: u('pend', 1), pend0: HIT.pend });
  drawFig5({ t, b, title: u('fig5', 1), sites: u('sites', 2), cut: HIT.cut, minus: u('minus'), cause: u('minus', 3.5) });
  drawFig6({ t, b, title: u('fig6', .7), raw: u('raw', 1.2), burn: u('burn', 1.5) * (1 - u('psu', .8)), burnLab: u('burnLab', .8), psu: u('psu', 1.6), cap: u('cap', .8), capOn: u('capOn', 1.5), peak: u('peak'), batt: u('batt', 1.8) });
  // the seal
  if (t >= ts) { stamp(1, 1 + .1 * (1 - eo((t - ts) / .12))); const b = stampBox(); if (b.x0 >= 0 && b.x1 <= W && b.y0 >= 0 && b.y1 <= H) TXT.push({ id: 'stamp', text: STAMP.join(' '), ...b }); }
  nibs(1);
  // 注 boxes
  if (!opt.nosub) CUES.forEach((q, i) => {
    const v = VO.find(x => x.id === q.id); if (!v || !v.box) return;
    const nx = CUES[i + 1], nv = nx && VO.find(x => x.id === nx.id), same = nv && nv.box && nv.box[0] === v.box[0] && nv.box[1] === v.box[1];
    if (t < q.t0 - .05 || t > q.t1 + .2 || (same && t >= nx.t0 - .05)) return;
    const a = clamp((t - q.t0 + .05) / .2) * (same ? 1 : 1 - clamp((t - q.t1) / .2));
    subtitle(noteNo(q.id), q.text, clamp((t - q.t0) / .35), a, v.box[0], v.box[1], v.w || 700);
  });
  return { cam: c, sheet: [SW, SH], seed: 41, wetBlur: 1, dim: Math.max(real * .5 * (1 - load(b)), .25 * sb(t, 135, 136.5) * (1 - sb(t, 138.4, 138.5))), fade: clamp((t - (DUR - .5)) / .5) };
}
// the 注 number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
