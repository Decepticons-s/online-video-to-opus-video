// Not Just One Chip (AI-10, English cut) on one portrait sheet (1080×1920). One camera move from the first beat to the end card: it follows one question along the road.
import { W, H, setCam, clear, proj, nibs, TXT } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawRoad, drawPhone, drawHall, drawCompute, drawWays, drawPrint, drawWater, drawPower, drawCost, drawNames } from './journey.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP, WORD0, WORDN, WORDS, RUN, LEN } from './story.js';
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
  [0, trk([[0, [840, 1800, 1.45]], [7, [840, 1800, 1.38]], [8.6, [840, 1790, 1.2]], [15.5, [840, 1780, 1.16]], [17, [830, 1230, .8]], [22.6, [830, 1234, .805]],      // the phone; the question
    [25, [860, 2240, 1.0]], [28, [860, 2320, 1.0]], [30.6, [880, 2880, .92]], [37.2, [880, 2890, .92]],                                              // down the fiber, into the hall
    [39.4, [2280, 2380, .88]], [72, [2280, 2390, .89]], [74.4, [880, 4080, .9]], [86.4, [880, 4084, .9]], [88.5, [2280, 3440, .9]], [96, [2280, 3444, .9]],    // reading and writing; three other ways; printing
    [98.4, [880, 4980, .95]], [115, [880, 4990, .95]], [118.4, [1500, 2800, .345]], [134, [1500, 2800, .352]],                                          // water, power; then the whole sheet
    [136, [2270, 4210, .92]], [167, [2270, 4214, .925]], [170.5, [840, 1800, 1.3]], [172, [840, 1700, 1.1]], [174, [830, 1300, .8]], [END, [830, 1304, .805]]])],   // what one question costs; home
  [END, trk([[END, [2250, 4880, .88]], [194, [2250, 4884, .9]]])],                                                           // end card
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
  for (let k = 0; k < 6; k++) ev(tb(HIT.type + .1 + k * .28), 'tick', { v: .8, pan: -.1 + .04 * k }); ev(tb(HIT.send), 'pop', { v: .6 }); ev(tb(HIT.dots), 'dot', { v: .5 }); ev(tb(HIT.dots + .5), 'dot', { v: .4 }); ev(tb(HIT.dots + 1), 'dot', { v: .4 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .4, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .4 + .1, 'pen', { d: .5, v: .5 });
  for (const s of ['s1', 's2', 's3', 's4', 's5', 's6', 's7']) { ev(tb(HIT[s]), 'pen', { d: T(1.8), v: .3 }); if (s !== 's1') ev(tb(HIT[s] + .5), 'whoosh', { v: .35 }); }
  ev(tb(HIT.fiber), 'beam', { d: T(6), v: .5 }); ev(tb(HIT.fig2), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.hall), 'pen', { d: .9, v: .25 }); for (let k = 0; k < 6; k++) ev(tb(HIT.wake + k * .5), 'click', { v: .5, pan: -.5 + .2 * k });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2 }); ev(tb(HIT.gpu), 'pen', { d: .8, v: .25 }); ev(tb(HIT.gulp), 'slide', { d: .5, v: .5 }); ev(tb(HIT.gulp + 1.6), 'thunk', { v: .4 }); ev(tb(HIT.read), 'letter', { d: .4, v: .08 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.mem + k * .35), 'floor', { v: .4, k }); ev(tb(HIT.wires), 'flow', { d: T(8), v: .4 }); ev(tb(HIT.wlab), 'letter', { d: .5, v: .08 });
  WORDS.forEach((w, k) => { ev(tb(WORD0 + k * WORDN), 'ball', { v: .35, k: 3 + k, pan: -.5 }); ev(tb(WORD0 + k * WORDN + 1.4), 'clack', { v: .55, pan: -.4 + .2 * k }); }); ev(tb(HIT.one), 'letter', { d: .5, v: .08 }); ev(tb(HIT.haul), 'slide', { d: .8, v: .4 }); ev(tb(HIT.slow), 'letter', { d: .5, v: .08 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.way1), 'hatch', { d: T(2), v: .35, pan: -.4 }); ev(tb(HIT.way2), 'compass', { d: T(1.6), v: .4 }); ev(tb(HIT.way3), 'pen', { d: T(1.6), v: .35, pan: .4 }); [0, 1, 2].forEach(k => ev(tb(HIT['way' + (k + 1)] + 1.2), 'letter', { d: .4, v: .08 }));
  ev(tb(HIT.fig5), 'letter', { d: .4, v: .2 }); for (let k = 0; k < 5; k++) { ev(tb(HIT.mirrors + k * .35), 'click', { v: .5, pan: -.4 + .2 * k }); ev(tb(HIT.print + k * .5), 'ping', { v: .6 * Math.pow(.86, k), k: k * 2, pan: -.4 + .2 * k }); } ev(tb(HIT.print + 2.8), 'clack', { v: .4 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.chipw), 'pen', { d: .6, v: .25 }); ev(tb(HIT.pipe), 'water', { d: T(7), v: .7 }); ev(tb(HIT.away), 'letter', { d: .3, v: .08 });
  ev(tb(HIT.fig7), 'letter', { d: .4, v: .2, pan: -.3 }); ev(tb(HIT.jag), 'pentrace', { d: T(2.4), v: .6 }); ev(tb(HIT.box), 'switch', { v: .5 }); ev(tb(HIT.flat), 'pentrace', { d: T(2.4), v: .3 });
  ev(tb(116), 'rise', { d: T(2.5), v: .5 }); ev(tb(RUN), 'burst', { v: .5 }); for (let k = 0; k < 7; k++) ev(tb(RUN + .5 + k * LEN / 7), 'ping', { v: .8, k: k + 2, pan: -.5 + .16 * k }); ev(tb(RUN), 'lightsup', { d: T(LEN), v: .5 });
  ev(tb(HIT.fig8), 'letter', { d: .4, v: .2 }); ev(tb(HIT.big), 'letter', { d: .8, v: .4 }); ev(tb(HIT.tv), 'pen', { d: .7, v: .25 }); for (let k = 0; k < 5; k++) ev(tb(HIT.drops + k * .5), 'waterdrop', { v: .5, pan: .2 + .1 * k }); ev(tb(HIT.many), 'letter', { d: .6, v: .2 }); ev(tb(HIT.count), 'murmur', { d: T(6), v: .35 });
  ev(tb(167.2), 'whoosh', { v: .4 }); ev(tb(HIT.answer), 'letter', { d: d('L17') * .9, v: .08, pan: -.3 }); ev(tb(HIT.reply), 'pop', { v: .7 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.cam || (opt.poster ? { x: 1500, y: 3080, z: .345 } : camAt(t));
  const ts = T(HIT.stamp); let bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header - .25), (DURS.L3 || 2) * .3);
  answer(t, T(HIT.answer), (DURS.L17 || 2) * .9);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .1, END + 1.3) });
  const post = opt.poster, b = t / BEAT, u = (k, d = 1) => post && T(HIT[k]) < T(134) ? 1 : sb(t, HIT[k], HIT[k] + d);
  const real = post ? 1 : sb(t, RUN - .6, RUN + .3) * (1 - sb(t, HIT.settle, HIT.settle + 1.4)), run = post ? 1 : clamp((b - RUN) / LEN);
  drawRoad({ t, segs: ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].map(k => post ? 1 : u(k, 2.2)), fiber: u('fiber', 1.5), real, run });
  drawPhone({ t, b, type: u('type', 1.8), send: u('send', .8), dots: b >= HIT.dots ? 1 : 0, reply: u('reply', .5) });
  drawHall({ t, b, title: u('fig2', .7), hall: u('hall', 1.6), wake: u('wake', 3) });
  drawCompute({ t, b, title: u('fig3', .7), gpu: u('gpu', 1.4), gulp: u('gulp', 1.6), read: u('read', .8), mem: u('mem', 2.4), wires: u('wires', 2), wlab: u('wlab'), one: u('one'), haul: u('haul', 1.5), slow: u('slow', .6) });
  drawWays({ t, title: u('fig4', .7), way1: u('way1', 2.4), way2: u('way2', 2.4), way3: u('way3', 2) });
  drawPrint({ t, b, title: u('fig5', .7), mirrors: u('mirrors', 2), print: u('print', 2.6) });
  drawWater({ t, title: u('fig6', .7), chip: u('chipw', 1), pipe: u('pipe', 1.6), away: u('away', .8) });
  drawPower({ t, title: u('fig7', .7), jag: u('jag', 2), box: u('box', .8), flat: u('flat', 1.8) });
  drawCost({ t, b, title: u('fig8', .7), big: u('big', 1.4), tv: u('tv', 1.2), drops: u('drops', 2.6), many: u('many', 1.2), count: u('count', 2) });
  drawNames({ b, u: post ? 0 : sb(t, HIT.names, HIT.names + LEN), out: sb(t, 132.6, 133.6) });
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
  return { cam: c, sheet: [SW, SH], seed: 43, wetBlur: 1, dim: real * .42, fade: clamp((t - (DUR - .5)) / .5) };
}
// the 注 number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
