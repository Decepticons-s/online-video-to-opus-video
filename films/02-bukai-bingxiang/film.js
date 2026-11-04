// The whole film on one sheet (AI-02): cameras, drawing states, the decode cycles, the schedule strip, subtitles and sound events, all from
// story.js (96 BPM grid).
import { W, H, g, f, ov, setCam, clear, proj, nibs, line, text, LW, FONT, rect, circ, S, cam, TXT } from './draw.js';
import { SW, SH, border, header, answer, trace, stamp, stampBox, notes, sources, titleBlock, subtitle, vis } from './sheet.js';
import { drawKitchen, drawChart, cycleAt, STN } from './kitchen.js';
import { drawLPU, fig2Label, bars, drawStrip, mbDim, drawGrid, pile, link, stripRows, fireAge, ST } from './lpu.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, HEAD_TOK, ACT1, FINAL, DEC0, CYCLE, STEP, STATIONS, TRACE } from './story.js';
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
  [0, trk([[0, [900, 430, 1.25]], [7.5, [1800, 432, 1.25]]])],                                                   // 1 the question pops out; the camera reads along
  [7.5, trk([[7.5, [1745, 1060, .55]], [23.5, [1490, 915, .665]]])],                                            // 2–3 the kitchen, a slow push
  [23.5, trk([[23.5, [760, 1225, 1.4]], [29.5, [773, 1230, 1.47]]])],                                            // 4 the door
  [29.5, trk([[29.5, [905, 845, 1.1]], [34, [912, 852, 1.13]], [35.5, [900, 2230, 1.15]], [45, [915, 2222, 1.19]],   // 5 the trace, 6 tilt to the wall
    [47.75, [2925, 1335, .95]], [57.5, [2930, 1335, .97]], [60, [2925, 1420, .95]], [71, [2930, 1420, .97]],          // 7 silence and glide, 8 FIG. 2
    [72.75, [2800, 1010, .85]], [88, [2805, 1015, .87]], [94.5, [2740, 1060, .8]]])],                                  // 9 the strip, 10 pull back while it plays
  [94.5, trk([[94.5, [3040, 1225, 2.3]], [98.25, [3040, 1227, 2.4]], [102.5, [2800, 2035, .9]], [109, [2790, 2030, .93]],   // 11 one station, 12 the rack
    [112, [1945, 1330, .53]], [126, [1925, 1335, .555]], [128, [1300, 710, .78]], [END, [1305, 712, .8]]])],          // 13–14 together, 15 the answer
  [END, trk([[END, [4180, 2175, 1.2]], [146.5, [4180, 2178, 1.24]]])],                                              // 16 end card
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }

// ——— narration cues (from tools/story.mjs) ———
let CUES = [];
export function setCues(c) { CUES = c; }

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
(function buildEV() {
  const tb = T;
  // the question, a burst at a time
  HEAD_TOK.forEach(([s, b], i) => { ev(tb(b), 'pop', { n: [...s].length, v: .9, pan: -.5 + i * .11 }); });
  ev(tb(7.25), 'pen', { d: .9, v: .6, pan: .2 });
  // the kitchen drawn in order
  ev(tb(7.5), 'pen', { d: .6, v: .8, pan: -.5 }); ev(tb(7.9), 'pen', { d: .7, v: .7, pan: -.6 }); ev(tb(8.4), 'hatch', { d: .7, v: .5, pan: -.6 });
  ev(tb(8.9), 'pen', { d: .8, v: .7, pan: -.3 }); ev(tb(9.6), 'pen', { d: .4, v: .6, pan: -.5 }); ev(tb(9.9), 'letter', { d: 1.2, v: .45, pan: -.4 });
  ev(tb(10.4), 'letter', { d: .6, v: .4, pan: -.6 });
  ev(tb(HIT.mac), 'letter', { d: .7, v: .35, pan: -.3 });
  // reading the question: nineteen characters fall at once, every chef works on the same beat
  for (let i = 0; i < 19; i++) ev(tb(HIT.prefill) + .03 * i, 'dot', { v: .35, pan: -.6 + i * .06 });
  for (let i = 0; i < 15; i++) ev(tb(HIT.tutti) + .012 * i, 'clack', { v: .32, pan: -.6 + (i % 5) * .2 });
  // writing the answer: pages through the door, the chefs cook, a character pops
  ACT1.forEach((pb, i) => {
    const s0 = DEC0 + i * CYCLE, on = b => b < 32.2 && !(b > 23.4 && b < 24.2);   // quiet under "慢的是搬" (the fourth trip) and "每吐"
    for (let j = 0; j < 7; j++) if (on(s0 + j * (4 - 1.25) / 6 + .55)) ev(tb(s0 + j * (4 - 1.25) / 6 + .55), 'flick', { v: .55, pan: -.55 + j * .05 });
    if (on(s0 + 4)) for (let k = 0; k < 15; k++) ev(tb(s0 + 4) + .01 * k, 'clack', { v: .26, pan: -.3 + (k % 5) * .15 });
    if (on(pb)) ev(tb(pb), 'pop', { n: 1, v: i === 2 ? .4 : .8, pan: -.4 });
  });
  ev(tb(DEC0 + 2 * CYCLE + 4), 'pen', { d: .3, v: .4 }); ev(tb(DEC0 + 2 * CYCLE + 4.6), 'letter', { d: .3, v: .25 });
  // the wall
  ev(tb(34.5), 'pen', { d: .7, v: .7 }); ev(tb(34.9), 'pen', { d: .5, v: .6 }); ev(tb(35.25), 'pen', { d: T(38.75) - T(35.25), v: .45 });
  ev(tb(37.5), 'letter', { d: .9, v: .4, pan: .3 }); ev(tb(HIT.bandwidth), 'pen', { d: T(43) - T(40.5), v: .4 }); ev(tb(41.75), 'letter', { d: .9, v: .15, pan: .3 });
  ev(tb(HIT.wallLab + 1.2), 'letter', { d: .4, v: .25 });   // the bricks are laid in silence under "只涨了一点六倍"
  // silence: only the phantom lines
  ev(tb(HIT.ghost), 'pen', { d: .7, v: .55, pan: .2 }); ev(tb(46.3), 'pen', { d: .8, v: .5, pan: .4 });
  // the fridge struck out (first sound after the silence), FIG. 2 drawn
  ev(tb(HIT.strike), 'strike', { v: 1, pan: -.3 }); ev(tb(HIT.strike + .45), 'strike', { v: .9, pan: -.25 });
  ev(tb(49), 'pen', { d: .7, v: .7, pan: .2 }); ev(tb(49.4), 'letter', { d: .9, v: .5, pan: -.4 }); ev(tb(50), 'pen', { d: .9, v: .6, pan: .3 }); ev(tb(51), 'hatch', { d: .6, v: .45, pan: .3 });
  for (let i = 0; i < 8; i++) ev(tb(HIT.pagesFly) + i * .07 * T(2.5), 'flick', { v: .4, pan: -.4 + i * .1 });
  ev(tb(HIT.pagesFly + .9), 'rustle', { d: .9, v: .45, pan: .1 });
  ev(tb(HIT.sram), 'letter', { d: .6, v: .5, pan: -.4 });
  ev(tb(HIT.bar150), 'pen', { d: T(62.25) - T(59.5), v: .55, pan: 0 }); ev(tb(62.3), 'letter', { d: 1.0, v: .45 });
  ev(tb(HIT.bar22), 'pen', { d: .3, v: .6, pan: -.4 }); ev(tb(66.6), 'letter', { d: .9, v: .45, pan: -.3 });
  // the strip: the roll, the comb, the compiler punching, then it runs
  ev(tb(HIT.roll), 'slide', { d: .9, v: .3, pan: .1 }); ev(tb(72.8), 'pen', { d: .6, v: .25 });     // soft: "第二个办法：提前排好节拍"
  for (let c = 0; c < 8; c++) ev(tb(HIT.comb) + c * .06, 'tick', { v: .2, pan: -.5 + c * .14 });
  ev(tb(74.2), 'letter', { d: .8, v: .12, pan: -.5 });
  for (let i = 0; i < 12; i++) ev(tb(HIT.punch + i * .5), 'punch', { v: .8, pan: -.5 + (i % 8) * .14 });
  for (let r = 0; T(HIT.run) + r * T(STEP) < T(HIT.settle + 1.5); r++) ev(tb(HIT.run) + r * T(STEP), 'ratchet', { v: (.35 + .1 * (r % 4 === 0)) * (HIT.run + r * STEP < 87.4 ? .5 : 1), pan: .3 });
  ev(tb(HIT.lift), 'puff', { v: .9 }); ev(tb(HIT.lift) + .1, 'swell', { d: 2.2 }); ev(tb(HIT.settle + .5), 'puff', { v: .5 });
  // one station, then the rack
  ev(tb(95), 'pen', { d: .5, v: .6 }); ev(tb(95.6), 'letter', { d: .5, v: .5 });
  for (let r = 0; r < 16; r++) ev(tb(HIT.gridDraw) + r * (T(102.5) - T(99)) / 16, 'dot', { v: .18, pan: -.2 + r * .04 });
  ev(tb(HIT.gridDraw + 3.6), 'letter', { d: 1.0, v: .5, pan: -.3 }); ev(tb(103.5), 'pen', { d: .6, v: .5, pan: .2 });
  for (let i = 0; i < 15; i++) ev(tb(HIT.pile) + i * (T(108.75) - T(105.5)) / 15, 'fold', { v: .55, pan: -.35 });
  ev(tb(106.5), 'letter', { d: .6, v: .45, pan: -.3 });
  // silence: the link drawn (it runs over into the next shot: L-cut)
  ev(tb(HIT.link), 'pen', { d: T(112.2) - T(HIT.link), v: .6 });
  ev(tb(HIT.gpuTag), 'letter', { d: .9, v: .5, pan: -.3 }); ev(tb(HIT.slide), 'slide', { d: T(121.5) - T(119), v: .55, pan: -.4 });
  ev(tb(HIT.lpuTag), 'letter', { d: 1.0, v: .5, pan: .3 });
  for (let k = 0; k < 2; k++) ev(tb(HIT.shuttle + 2 * k), 'dot', { v: .35, pan: -.2 }), ev(tb(HIT.shuttle + 2 * k + 1), 'dot', { v: .3, pan: .2 });
  // the answer finishes, a character every half beat; the seal
  [...new Set(FINAL)].forEach((b, i) => ev(tb(b), 'pop', { n: 1, v: .35, pan: -.3 + i * .05 }));
  ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  // end card
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  // room tone (not in the silences)
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0]) - T(SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
})();

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.poster ? { x: 2580, y: 1100, z: .72 } : camAt(t);   // the poster: the strip alive, room for the title top left
  const ts = T(HIT.stamp), bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t);
  // the answer line: readable as a whole once the camera comes back for the end of it
  answer(t, t >= T(126.5));
  trace(t, { read: t < T(36) });
  // notes column, sources, title block
  const noteList = VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]);
  notes(noteList, 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .3, END + 1.8) });
  // FIG. 1 and 1b
  const dec = t >= T(DEC0) && t < T(DEC0 + 4 * CYCLE);
  drawKitchen({ t, cl: sb(t, 7.5, 8.2), fr: sb(t, 7.7, 9.2), book: sb(t, 9.6, 10.4), door: sb(t, 8.9, 9.5), doorLab: sb(t, 24, 24.7), die: sb(t, 8.1, 9), stn: sb(t, 8.6, 10.6),
    lab: sb(t, 9.9, 11), mac: sb(t, HIT.mac, HIT.mac + 1), prefill: { go: HIT.prefill, tutti: HIT.tutti }, decode: dec });
  drawChart({ axes: sb(t, 34.5, 35.4), c: sb(t, HIT.compute, 38.75), b: sb(t, HIT.bandwidth, 43), cl: sb(t, 37.5, 38.5), bl: sb(t, 41.75, 42.75),
    bricks: sb(t, HIT.bricks, HIT.bricks + 1.6), wl: sb(t, HIT.wallLab, HIT.wallLab + .8), lab: sb(t, 35.4, 36.6), read: t < T(46) });
  // FIG. 2
  const run = t >= T(HIT.run);
  drawLPU({ t, ghost: sb(t, HIT.ghost, 47.4), strike: sb(t, HIT.strike, HIT.strike + .9), die: sb(t, 48.75, 49.6), stn: sb(t, 49.5, 51.5),
    sramFill: ST.map((s, i) => { const land = HIT.pagesFly + (.45 + .07 * i) * 2.5; return sb(t, land, land + .6); }), flyPages: t < T(HIT.pagesFly) ? -1 : (t - T(HIT.pagesFly)) / T(2.5),
    srLab: sb(t, HIT.sram, HIT.sram + .8), lane: sb(t, 51, 52.5), mac: sb(t, 51.5, 52.5), run });
  fig2Label(sb(t, 49.2, 50.2));
  bars({ a: sb(t, HIT.bar150, 62.25), b: sb(t, HIT.bar22, 66.5), bl: sb(t, 66.6, 67.4) });
  const lift = t < T(HIT.lift) ? 0 : t < T(HIT.settle) ? eio(sb(t, HIT.lift, HIT.lift + 1.6)) : 1 - eio(sb(t, HIT.settle, HIT.settle + 1.4));
  drawStrip({ t, roll: sb(t, HIT.roll, HIT.roll + 1), frame: sb(t, 72.6, 73.6), comb: sb(t, HIT.comb, HIT.comb + 1), punched: t < T(HIT.punch) ? 0 : sb(t, HIT.punch, HIT.punch + 6),
    run, lift, glow: lift * (.5 + .5 * Math.sin((t - T(HIT.lift)) * TAU_BEAT)), lab: opt.poster ? 0 : sb(t, 74.2, 75.2) });
  mbDim(sb(t, 95, 96));
  drawGrid({ u: sb(t, HIT.gridDraw, 102.5), detail: sb(t, 101.5, 102.5), lab: sb(t, HIT.gridDraw + 3.6, HIT.gridDraw + 4.8) });
  // the conversation's memory piles up beside the rack, then slides into the GPU's fridge
  const sl = eio(sb(t, HIT.slide, 121.5)), pn = t < T(HIT.pile) ? 0 : 15 * sb(t, HIT.pile, 108.75);
  pile({ n: pn, s: lerp(1, .62, sl), at: [lerp(1960, 272, sl), lerp(2480, 1300, sl)], lab: sb(t, 105.75, 106.55) * (1 - sl), grow: sb(t, 107, 108) * (1 - sl) });
  link({ u: sb(t, HIT.link, 112.2), gpu: sb(t, HIT.gpuTag, HIT.gpuTag + 1.2), lpu: sb(t, HIT.lpuTag, HIT.lpuTag + 1.4), dot: t >= T(HIT.shuttle) && t < T(127) ? (t - T(HIT.shuttle)) / T(2) : undefined });
  // the seal
  if (t >= ts) { stamp(1, 1 + .1 * (1 - eo((t - ts) / .12))); const b = stampBox(); if (b.x0 >= 0 && b.x1 <= W && b.y0 >= 0 && b.y1 <= H) TXT.push({ id: 'stamp', text: '搬', ...b }); }
  nibs(1);
  // NOTE boxes
  if (!opt.nosub) CUES.forEach((q, i) => {
    const v = VO.find(x => x.id === q.id); if (!v || !v.box) return;
    const nx = CUES[i + 1], nv = nx && VO.find(x => x.id === nx.id), same = nv && nv.box && nv.box[0] === v.box[0] && nv.box[1] === v.box[1];
    if (t < q.t0 - .05 || t > q.t1 + .2 || (same && t >= nx.t0 - .05)) return;
    const a = clamp((t - q.t0 + .05) / .2) * (same ? 1 : 1 - clamp((t - q.t1) / .2));
    subtitle(noteNo(q.id), v.brk ? q.text.replace(v.brk, '\n' + v.brk) : q.text, clamp((t - q.t0) / .35), a, v.box[0], v.box[1], v.w || 880);
  });
  return { cam: c, sheet: [SW, SH], seed: 11, wetBlur: 1, fade: clamp((t - (DUR - .5)) / .5) };
}
const TAU_BEAT = 2 * Math.PI / BEAT;
// the NOTE number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
