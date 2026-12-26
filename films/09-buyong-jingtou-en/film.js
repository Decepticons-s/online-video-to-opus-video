// 不用镜头的相机 (AI-09) on one portrait sheet (1080×1920): cameras, drawing states, subtitles and sound events, all from story.js (100 BPM grid).
import { W, H, setCam, clear, proj, nibs, TXT } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawFig1, drawFig2, drawFig3, drawFig4, drawFig5, drawFig6 } from './euv.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP, MIRRORS, RUN, DROP } from './story.js';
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
  [0, trk([[0, [760, 1760, 1.5]], [6.8, [770, 1760, 1.42]], [9, [830, 1770, .92]], [15, [832, 1772, .92]]])],                  // 1 the beam dies in the glass; pull out
  [15, trk([[15, [830, 1230, .8]], [22, [832, 1236, .81]]])],                                                                // 2 the question
  [22, trk([[22, [700, 2950, 1.0]], [36, [704, 2954, 1.0]], [38, [880, 2970, .92]], [54.5, [880, 2974, .92]]])],              // 3 printing with light; two wavelengths
  [54.5, trk([[54.5, [2270, 2380, .88]], [84, [2270, 2384, .88]], [86, [1900, 2440, 1.5]], [96, [2660, 2440, 1.5]], [98.5, [2270, 2384, .88]], [102, [2270, 2384, .88]]])],   // 4 mirrors; the camera follows the light
  [102, trk([[102, [2270, 3420, .9]], [127, [2270, 3432, .91]]])],       // 5 the lamp
  [127, trk([[127, [880, 4170, .92]], [138.5, [880, 4176, .93]]])],                                                          // 6 how flat
  [138.5, trk([[138.5, [2270, 4170, .88]], [155, [2270, 4176, .89]]])],                                                      // 7 finer still
  [155, trk([[155, [800, 1760, 1.35]], [157.5, [800, 1760, 1.33]], [160.5, [830, 1230, .8]], [END, [832, 1230, .805]]])],      // 8 the same glass: this time around it
  [END, trk([[END, [2250, 4880, .88]], [180, [2250, 4884, .9]]])],                                                          // 9 end card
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
  ev(tb(HIT.beam), 'beam', { d: T(HIT.away - HIT.beam), v: .8 }); ev(tb(1.6), 'fizz', { d: T(5), v: .5 }); ev(tb(HIT.glass), 'letter', { d: .4, v: .1 }); ev(tb(HIT.away), 'slide', { d: .7, v: .6 }); ev(tb(HIT.air - .6), 'beam', { d: T(5), v: .4 }); ev(tb(HIT.air), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.header), 'letter', { d: d('L3') * .4, v: .3, pan: -.2 }); ev(tb(HIT.header) + d('L3') * .4 + .1, 'pen', { d: .5, v: .5 });
  ev(tb(HIT.fig2), 'letter', { d: .5, v: .2, pan: -.3 }); ev(tb(HIT.mask), 'pen', { d: .8, v: .25 }); ev(tb(HIT.lens), 'compass', { d: .8, v: .3 }); ev(tb(HIT.print), 'beam', { d: T(8), v: .3 }); ev(tb(HIT.print + 1.5), 'clack', { v: .5 });
  ev(tb(HIT.wave1), 'wave', { d: 1.2, v: .4 }); ev(tb(HIT.wave2), 'wave', { d: 1.2, v: .4 }); ev(tb(HIT.wave1 + 1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.wave2 + 1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.block), 'fizz', { d: T(3), v: .5, pan: -.3 }); ev(tb(HIT.block + .8), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.fig3), 'letter', { d: .4, v: .2 }); ev(tb(HIT.room), 'pen', { d: .9, v: .25 }); ev(tb(HIT.pump), 'pumpdown', { d: T(4), v: .7 });
  for (let k = 0; k < MIRRORS; k++) ev(tb(HIT.mirrors + k * .3), 'click', { v: .5, pan: -.6 + .12 * k }); ev(tb(HIT.path), 'beam', { d: T(18), v: .22 }); ev(tb(HIT.loss), 'letter', { d: .5, v: .08 }); ev(tb(HIT.left), 'letter', { d: .4, v: .08, pan: .4 });
  ev(tb(HIT.real), 'whoosh', { v: .5 }); for (let k = 1; k <= MIRRORS; k++) ev(tb(RUN + k * .9), 'ping', { v: 1 * Math.pow(.86, k), k: k, pan: -.6 + 1.2 * k / MIRRORS });
  ev(tb(RUN + (MIRRORS + 1) * .9), 'thunk', { v: .3 });
  ev(tb(HIT.fig4), 'letter', { d: .4, v: .2 }); ev(tb(HIT.nozzle), 'pen', { d: .8, v: .25 }); ev(tb(HIT.rate), 'letter', { d: .5, v: .08 });
  for (let b = 108; b < 127; b += DROP) { const v = b < 116 ? .3 : .55; ev(tb(b), 'ball', { v: v * .6, k: 7, pan: -.4 }); if (b >= 116) { ev(tb(b + .6), 'snap', { v: .3 }); ev(tb(b + 1), 'burst', { v }); } }
  ev(tb(HIT.lab1), 'letter', { d: .3, v: .08 }); ev(tb(HIT.lab2), 'letter', { d: .4, v: .08 });
  ev(tb(HIT.fig5), 'letter', { d: .5, v: .2, pan: -.3 }); ev(tb(HIT.ground), 'pen', { d: 1.6, v: .3 }); ev(tb(HIT.zoom), 'compass', { d: .9, v: .3 }); ev(tb(HIT.bump), 'letter', { d: .5, v: .08 });
  ev(tb(HIT.fig6), 'letter', { d: .4, v: .2 }); ev(tb(HIT.old), 'hatch', { d: T(2), v: .3, pan: -.3 }); ev(tb(HIT.fine), 'hatch', { d: T(2.6), v: .3, pan: .3 }); ev(tb(HIT.one), 'letter', { d: .6, v: .08 });
  ev(tb(155), 'beam', { d: T(3), v: .3 }); ev(tb(HIT.over), 'click', { v: .6 }); [1, 2, 3].forEach(k => ev(tb(HIT.over + k * .7), 'ping', { v: .7 * Math.pow(.86, k), k: k * 2, pan: -.4 + .3 * k })); ev(tb(HIT.over + 3.2), 'beam', { d: T(END - HIT.over - 3.2), v: .25 });
  ev(tb(HIT.answer), 'letter', { d: d('L18') * .9, v: .08, pan: -.3 }); ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0] - SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.cam || (opt.poster ? { x: 2270, y: 2330, z: .88 } : camAt(t));
  const ts = T(HIT.stamp); let bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header - .25), (DURS.L3 || 2) * .3);
  answer(t, T(HIT.answer), (DURS.L18 || 2) * .9);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .1, END + 1.3) });
  const u = (k, d = 1) => sb(t, HIT[k], HIT[k] + d), post = opt.poster, b = t / BEAT;
  const real = u('real', 1) * (post ? 1 : 1 - sb(t, HIT.settle, HIT.settle + 1.4));
  drawFig1({ t, b, beam: u('beam', 1.2), glass: u('glass', .7), away: u('away', 1.2) * (1 - (b >= 154.9 ? 1 : 0)), air: u('air', .7), over: u('over', 2.8) });
  drawFig2({ t, title: u('fig2', .7), mask: u('mask'), lens: u('lens'), print: u('print', 2), wave1: u('wave1', 2), wave2: u('wave2', 2), block: u('block', 1.2) });
  drawFig3({ t, b: post ? 95.8 : b, title: post ? 0 : u('fig3', .7), room: u('room', 1.4), pump: u('pump', 4), mirrors: u('mirrors', 3.4), path: u('path', 4), loss: post ? 0 : u('loss'), left: u('left', .8), real });
  drawFig4({ t, b, title: u('fig4', .7), nozzle: u('nozzle', 1.4), rate: u('rate'), laser: u('laser', .8), lab1: u('lab1', .6), lab2: u('lab2', .8) });
  drawFig5({ t, title: u('fig5', .8), ground: u('ground', 2.4), zoom: u('zoom', 1.4), bump: u('bump') });
  drawFig6({ t, title: u('fig6', .7), old: u('old', 2), fine: u('fine', 2.6), one: u('one', 1) });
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
  return { cam: c, sheet: [SW, SH], seed: 43, wetBlur: 1, dim: Math.max(real * .42, .25 * sb(t, 99, 100) * (1 - sb(t, 101.9, 102))), fade: clamp((t - (DUR - .5)) / .5) };
}
// the 注 number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
