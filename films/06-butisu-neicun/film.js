// 不提速的内存 (AI-06) on one portrait sheet (1080×1920): cameras, drawing states, subtitles and sound events, all from story.js (90 BPM grid).
import { W, H, setCam, clear, proj, nibs, TXT } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawFig1, drawFig2, drawFig3, drawFig4 } from './hbm.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP, FLOORS } from './story.js';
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
  [0, trk([[0, [480, 1560, 2.0]], [11.5, [500, 1640, 1.7]], [14.5, [765, 1720, .84]], [18, [767, 1722, .85]]])],            // 1 one fast wire; pull out: the wide slow road beside it
  [18, trk([[18, [830, 1230, .8]], [24, [832, 1236, .81]]])],                                                                // 2 the question
  [24, trk([[24, [640, 1590, 1.02]], [30, [646, 1590, 1.02]], [32.5, [752, 1640, .86]], [38, [752, 1642, .86]], [40.5, [752, 1690, .86]], [52, [752, 1694, .87]]])],   // 3 FIG. 1 read left, then right; the count
  [52, trk([[52, [872, 2800, .98]], [58, [872, 2806, 1.0]], [66, [872, 2830, .98]], [68.5, [890, 2850, 1.04]], [70.5, [890, 2852, 1.05]]])],   // 4 FIG. 2
  [70.5, trk([[70.5, [880, 4390, .9]], [77, [880, 4386, .91]], [79, [880, 4640, 1.2]], [88.5, [880, 4644, 1.22]], [97.5, [880, 4360, .9]], [105, [880, 4470, 1.06]]])],   // 5 the plot; push to the die; crane up with the floors; slow push
  [105, trk([[105, [880, 4380, .9]], [114, [880, 4384, .9]], [117, [880, 4660, 1.5]], [119.5, [880, 4384, .9]], [123.25, [880, 4386, .9]]])],   // 6 the energy; silence at the foot of the tower; the heat
  [123.25, trk([[123.25, [2160, 2640, .9]], [130, [2162, 2644, .91]], [132, [2150, 2800, .98]], [139.5, [2152, 2806, 1.0]]])],   // 7 the price
  [139.5, trk([[139.5, [752, 1790, .86]], [142, [752, 1790, .86]], [146.5, [752, 1794, .87]], [149, [850, 1270, .78]], [END, [852, 1266, .785]]])],   // 8 the race again; up to the answer
  [END, trk([[END, [2250, 4880, .88]], [166, [2250, 4884, .9]]])],                                                          // 9 end card
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }
Object.assign(STP, { x: 1150, y: 1050, s: 1.15 });

// ——— narration cues (from tools/story.mjs) and line durations ———
let CUES = [], DURS = {};
export function setCues(c) { CUES = c; }
export function setDurs(d) { DURS = d; }

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // the hook: packets on one wire, eight a second; then the wide road, a murmur
  ev(0, 'pulses', { d: T(11.5), v: .7, rate: 8 });
  ev(tb(HIT.road), 'stitchrun', { d: T(4), v: .5 }); ev(tb(HIT.road + 1), 'murmur', { d: T(4.6), v: .7 });
  ev(tb(HIT.header), 'letter', { d: d('L4') * .3, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L4') * .3 + .1, 'pen', { d: .5, v: .5 });
  ev(tb(HIT.fig1), 'letter', { d: .6, v: .2, pan: -.3 });
  ['labL', 'spdL'].forEach(k => ev(tb(HIT[k]), 'letter', { d: .6, v: .1, pan: -.4 })); ['labR', 'spdR'].forEach(k => ev(tb(HIT[k]), 'letter', { d: .6, v: .1, pan: .4 }));
  ev(tb(HIT.fill), 'fillup', { d: T(HIT.full - HIT.fill), v: .55 }); ev(tb(HIT.full), 'thunk', {}); ev(tb(HIT.sum), 'letter', { d: .7, v: .1 }); ev(tb(HIT.full + .3), 'letter', { d: .4, v: .25, pan: .3 });
  // FIG. 2
  ev(tb(HIT.board), 'pen', { d: .9, v: .5 }); for (let k = 0; k < 14; k++) ev(tb(HIT.traces) + k * T(.13), 'pen', { d: .12, v: .17, pan: -.2 });
  ev(tb(HIT.strike), 'strike', { v: .7 }); ev(tb(HIT.strike + .6), 'strike', { v: .7 }); ev(tb(HIT.erase), 'erase', { d: T(1), v: .5 });
  ev(tb(HIT.sheet), 'slide', { d: T(1.6), v: .7 }); ev(tb(HIT.sheet + 1.6), 'clack', { v: .6 }); ev(tb(HIT.sheetLab), 'letter', { d: .6, v: .1, pan: -.3 });
  ev(tb(HIT.move), 'slide', { d: T(1.2), v: .25, pan: -.3 }); ev(tb(HIT.move + 1.2), 'clack', { v: .8 }); ev(tb(HIT.fine), 'stitchrun', { d: T(1.4), v: .20 }); ev(tb(HIT.fineLab), 'letter', { d: .6, v: .07 }); ev(tb(HIT.fine + 1), 'murmur', { d: T(2.4), v: .5 });
  // FIG. 3
  ev(tb(HIT.base), 'pen', { d: .9, v: .5 }); ev(tb(HIT.base + 1.2), 'drop', { v: .5 }); ev(tb(HIT.up), 'pen', { d: .8, v: .4 }); ev(tb(HIT.die), 'pen', { d: .5, v: .4 });
  ev(tb(HIT.thin), 'grind', { d: T(2.6), v: .5 }); ev(tb(HIT.thinLab), 'letter', { d: .6, v: .12 });
  for (let k = 0; k < 25; k++) ev(tb(HIT.holes) + k * T(2) / 25, 'punch', { v: .35 + .1 * (k % 5 === 0), pan: -.4 + (k % 5) * .2 }); ev(tb(HIT.copper), 'flow', { d: T(1.8), v: .5 });
  FLOORS.forEach((b, k) => ev(tb(b), 'floor', { v: .55 + .03 * k, k }));
  ev(tb(HIT.close - .6), 'whoosh', { v: .5 }); ev(tb(HIT.close), 'floor', { v: 1, k: 0 });
  ev(tb(HIT.pour), 'pour', { d: T(HIT.kick - HIT.pour) + .3, v: 1 }); ev(tb(HIT.kick), 'puff', { v: .9 }); ev(tb(HIT.kick), 'murmur', { d: T(4), v: .8 });
  ev(tb(HIT.floorsLab), 'letter', { d: .6, v: .1 }); ev(tb(HIT.pj), 'letter', { d: 1, v: .12 });
  ev(tb(HIT.dimmer) + .1, 'powerdown', { d: 1.2, v: .8 }); ev(tb(HIT.heat), 'heat', { d: T(5.6), v: .6 }); ev(tb(HIT.heatLab), 'letter', { d: .8, v: .1 });
  // FIG. 4
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.w1), 'compass', { d: .6, v: .5, pan: -.4 }); for (let k = 0; k < 3; k++) ev(tb(HIT.w3) + k * T(.7), 'compass', { d: .5, v: .5, pan: -.4 + k * .3 }); ev(tb(HIT.capLab), 'letter', { d: .6, v: .1, pan: .4 });
  ev(tb(HIT.stick), 'pen', { d: .6, v: .4 }); for (let k = 0; k < 4; k++) ev(tb(HIT.gone) + k * T(.6), 'click', { v: .9, pan: .4 - .1 * k }); ev(tb(HIT.price), 'pen', { d: T(2.2), v: .6, pan: .2 });
  // silence, then the race again
  ev(tb(HIT.empty + .3), 'erase', { d: T(1.4), v: .4 }); ev(tb(HIT.rerun), 'pulses', { d: T(HIT.answer - HIT.rerun), v: .5, rate: 8 }); ev(tb(HIT.rerun), 'murmur', { d: T(9), v: .9 });
  ev(tb(HIT.rerun), 'fillup', { d: T(HIT.full2 - HIT.rerun), v: .8 }); ev(tb(HIT.full2), 'thunk', {});
  ev(tb(HIT.answer), 'letter', { d: d('L21') * .8, v: .08, pan: -.3 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.cam || (opt.poster ? { x: 880, y: 4290, z: 1.0 } : camAt(t));
  const ts = T(HIT.stamp); let bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  for (const b of [...FLOORS.slice(-1), HIT.close]) { const q = t - T(b); if (q > 0 && q < .25) bump += Math.sin(q * 70) * 5 * (1 - q / .25); }
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header - .25), (DURS.L4 || 2.5) * .3);
  answer(t, T(HIT.answer), (DURS.L21 || 2.2) * .75);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .1, END + 1.3) });
  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), rer = t >= T(HIT.empty);
  // FIG. 1; the second race starts from empty bins
  drawFig1({ title: u('fig1', .8), road: eio(u('road', 4)), ph: t, run: rer ? sb(t, HIT.rerun - .1, HIT.rerun + .3) : 1,
    nL: u('labL'), nR: u('labR'), sL: u('spdL'), sR: u('spdR'), one: u('labR', 1.6), sums: rer ? 1 : u('sum', 1.2), times: rer ? 1 : sb(t, HIT.full + .3, HIT.full + 1),
    fill: rer ? (t < T(HIT.empty + 1.7) ? 1 - eio(sb(t, HIT.empty + .3, HIT.empty + 1.7)) : Math.max(.0001, u('rerun', HIT.full2 - HIT.rerun))) : u('fill', HIT.full - HIT.fill), kick: 1 - sb(t, rer ? HIT.full2 : HIT.full, (rer ? HIT.full2 : HIT.full) + 2) });
  drawFig2({ title: u('fig2', .7), board: u('board'), parts: u('board', .9), traces: u('traces', 2.2), strike: u('strike', 1.2), erase: u('erase'), sheet: u('sheet', 1.6), siLab: u('sheetLab'), move: u('move', 1.2), fine: u('fine', 1.4), fineLab: u('fineLab', .6), ph: t });
  const post = opt.poster;
  drawFig3({ t, title: post ? 0 : u('fig3', .7), base: u('base', 1.2), up: u('up', 1.2), die: u('die', .9), thin: u('thin', 2.6), thinLab: u('thinLab'), holes: u('holes', 2), copper: u('copper', 1.8), holesLab: t < T(91) ? u('holes', 1) : 0,
    land: FLOORS.map((b, k) => sb(t, b - (k ? .9 : 1.2), b)), close: sb(t, HIT.close - .5, HIT.close), pour: u('pour', HIT.kick - HIT.pour), kick: post ? 1 : u('kick', .25), settle: post ? 0 : u('settle', 1.5),
    floorsLab: u('floorsLab'), pj: u('pj', 1.5), heat: sb(t, HIT.heat, HIT.heat + 2.5), heatLab: u('heatLab', .8) });
  drawFig4({ title: u('fig4', .6), w1: u('w1'), cap: u('capLab'), w3: u('w3', 2.1), stick: u('stick'), gone: u('gone', 2.4), price: u('price', 2.2) });
  // the seal
  if (t >= ts) { stamp(1, 1 + .1 * (1 - eo((t - ts) / .12))); const b = stampBox(); if (b.x0 >= 0 && b.x1 <= W && b.y0 >= 0 && b.y1 <= H) TXT.push({ id: 'stamp', text: STAMP, ...b }); }
  nibs(1);
  // 注 boxes
  if (!opt.nosub) CUES.forEach((q, i) => {
    const v = VO.find(x => x.id === q.id); if (!v || !v.box) return;
    const nx = CUES[i + 1], nv = nx && VO.find(x => x.id === nx.id), same = nv && nv.box && nv.box[0] === v.box[0] && nv.box[1] === v.box[1];
    if (t < q.t0 - .05 || t > q.t1 + .2 || (same && t >= nx.t0 - .05)) return;
    const a = clamp((t - q.t0 + .05) / .2) * (same ? 1 : 1 - clamp((t - q.t1) / .2));
    subtitle(noteNo(q.id), q.text, clamp((t - q.t0) / .35), a, v.box[0], v.box[1], v.w || 700);
  });
  return { cam: c, sheet: [SW, SH], seed: 31, wetBlur: 1, dim: .3 * sb(t, HIT.dimmer, HIT.dimmer + 1.5) * (1 - sb(t, HIT.heat, HIT.heat + 1.5)), fade: clamp((t - (DUR - .5)) / .5) };
}
// the 注 number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
