// The whole film on one sheet (AI-04, vertical English cut): cameras, drawing states, subtitles and sound events, all from story.js (90 BPM grid).
// The figures keep their own coordinates; PL places each one on the portrait sheet (draw.js at()).
import { W, H, setCam, clear, proj, nibs, TXT, at, place, toSheet } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawCircuit, drawMove, drawXbar, drawIBM, drawCost, drawToday, HOPS, XB, CELL } from './xbar.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const back = (t, s = 2.2) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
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
// ——— where each figure sits on the portrait sheet (local drawing coordinates → sheet) ———
export const PL = {
  circuit: place(-1510, 910),  // FIG. 1, under the question and the answer
  today: place(150, 1350),     // FIG. 5
  move: place(263, 1440),      // FIG. 2
  xbar: place(50, 1520),       // FIG. 3
  cost: place(-910, 1640),     // FIG. 4, beside FIG. 3
  ibm: place(-1560, 2900),     // the IBM chip, under FIG. 3 (the camera tilts down to it)
};
Object.assign(STP, Object.fromEntries(['x', 'y'].map((k, i) => [k, toSheet(PL.move, 1174, 1240)[i]])));   // the seal on FIG. 2's route
// a camera key on a figure: local point, zoom → sheet
const K = (p, x, y, z) => { const [gx, gy] = toSheet(PL[p], x, y); return [gx, gy, z]; };
const C5 = XB.c0 + 5 * XB.dc;
const CAMS = [
  [0, trk([[0, K('circuit', 3000, 700, 1.6)], [4, K('circuit', 3000, 770, 1.85)], [6.5, K('circuit', 3012, 700, .6)], [10.5, K('circuit', 3012, 704, .605)]])],   // 1 the meter, the circuit
  [10.75, trk([[10.75, [1045, 1350, .6]], [15.5, [1046, 1356, .605]]])],   // 2 the question (the sheet's top edge above it), the circuit under it
  [15.5, trk([[15.5, K('move', 1063, 1290, .64)], [22.5, K('move', 1066, 1290, .66)], [23.25, K('move', 1740, 1420, 1.85)],          // 3 FIG. 2: the route,
    [24.25, K('move', 1725, 1425, 1.75)], [28.5, K('move', 1300, 1330, .64)], [35, K('move', 1100, 1300, .65)], [39.5, K('move', 1063, 1290, .66)]])],   //   the bars, the scale, the hops
  [39.5, trk([[39.5, K('move', 560, 1250, 1.2)], [43, K('move', 560, 1250, 1.24)], [44.5, K('move', 562, 1265, 1.2)], [48, K('move', 562, 1270, 1.19)]])],   // 4 silence, 5 the turn
  [48, trk([[48, K('xbar', 840, 2150, .74)], [57, K('xbar', 845, 2155, .77)], [58.5, K('xbar', 1060, 1905, 1.85)], [62, K('xbar', 1062, 1910, 1.9)],   // 6 FIG. 3, the cell
    [63.25, K('xbar', 1040, 1900, 1.85)], [67.25, K('xbar', 1040, 2290, 1.85)]])],                                                     //   down a column
  [67.5, trk([[67.5, K('xbar', C5, 1820, 2.0)], [70.75, K('xbar', C5, 2200, 2.0)], [72, K('xbar', 840, 2150, .74)], [75, K('xbar', 842, 2152, .745)]])],   // 7 the one real thing
  [75, trk([[75, K('xbar', 842, 2152, .745)], [80, K('xbar', 846, 2160, .76)], [81, K('ibm', 2210, 1940, 1.4)], [88.25, K('ibm', 2212, 1945, 1.45)]])],   // 8 done; tilt down to the IBM chip
  [88.25, trk([[88.25, K('xbar', 1034, 2400, 1.15)], [91.5, K('xbar', 1030, 2380, 1.12)], [93, K('xbar', 900, 2100, .74)], [96.75, K('xbar', 902, 2104, .75)],   // 9 noise, drift,
    [97.25, K('xbar', 1000, 2470, 1.0)], [99.5, K('xbar', 1001, 2472, 1.0)]])],                                                       //   the ADCs
  [99.5, trk([[99.5, K('cost', 3200, 1740, .92)], [104.25, K('cost', 3205, 1742, .95)], [105.5, K('cost', 3200, 2100, .85)], [110.5, K('cost', 3205, 2105, .88)]])],   // 10 FIG. 4
  [110.5, trk([[110.5, K('today', 470, 822, 2.0)], [112.75, K('today', 480, 825, 2.05)], [113.75, K('today', 660, 860, 1.25)], [119, K('today', 662, 862, 1.26)],   // 11 silence, 12 today
    [120.25, K('today', 1632, 870, .95)], [128.5, K('today', 1636, 872, .96)]])],
  [128.5, trk([[128.5, [SW / 2, SH / 2, 1920 / SH]], [END, [SW / 2, SH / 2 - 4, 1920 / SH * 1.02]]])],                                  // 13 the answer, lights down: the whole sheet
  [END, trk([[END, [2210, 5000, .8]], [148, [2210, 5004, .82]]])],                                                                     // 14 end card: the title block, the desk under it
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }

// ——— narration cues (from tools/story.mjs) and line durations ———
let CUES = [], DURS = {};
export function setCues(c) { CUES = c; }
export function setDurs(d) { DURS = d; }

// ——— trips of the slip along the route: one a beat, then one every half beat while the model writes ———
const TRIPS = []; { let b = HIT.trips; while (b < HIT.hops[0] - .25) { const d = b < HIT.perWord ? 1 : .5; TRIPS.push([b, d]); b += d; } }
const aluX = t => { let x = HOPS[0]; HIT.hops.forEach((b, i) => { x = lerp(x, HOPS[i + 1], eio(sb(t, b, b + .5))); }); return x; };

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // hook: the switch closes, the needle swings; a faint hum while the current flows; the formula and labels
  ev(tb(HIT.close), 'switch', { v: 1, pan: -.1 }); ev(tb(HIT.swing) - .04, 'needle', { v: .9, pan: 0 }); ev(tb(HIT.close) + .05, 'hum', { d: T(13.5) - T(HIT.close), v: .5 });
  ev(tb(HIT.formula), 'letter', { d: .9, v: .05 }); [0, 1, 2].forEach(k => ev(tb(HIT.labels + k * .6), 'letter', { d: .5, v: k ? .04 : .2, pan: [-.5, .5, 0][k] }));   // nearly silent under "欧姆定律" (pen noise masks the initials)
  ev(tb(.2), 'pen', { d: .3, v: .3, pan: .3 }); ev(tb(9), 'pen', { d: .4, v: .3, pan: -.5 });
  // the question, lettered with the voice
  ev(tb(HIT.header), 'letter', { d: d('L3'), v: .32, pan: -.2 }); ev(tb(HIT.header) + d('L3') + .1, 'pen', { d: .5, v: .5 });
  // FIG. 2: the memory, the multiplier, the route; the slip shuttles (a slide out, a tick in)
  ev(tb(HIT.fig2), 'pen', { d: .8, v: .5, pan: -.6 }); ev(tb(HIT.fig2 + .6), 'pen', { d: .5, v: .3, pan: -.6 }); ev(tb(HIT.fig2 + .9), 'pen', { d: .6, v: .45, pan: .6 });
  ev(tb(HIT.route), 'pen', { d: T(1), v: .3 });
  ev(tb(HIT.fig2 - .6), 'slide', { d: T(.5), v: .2, pan: -.5 });   // the first trip's slide comes in before the cut (J-cut)
  TRIPS.forEach(([b, dd], k) => { ev(tb(b), 'slide', { d: T(dd) * .8, v: dd < 1 ? .14 : .24, pan: -.2 }); ev(tb(b + dd * .82), 'tick', { v: dd < 1 ? .3 : .45, pan: .5 }); });
  ev(tb(HIT.mulBar), 'pen', { d: .15, v: .5, pan: .5 }); ev(tb(HIT.mulBar + .5), 'letter', { d: .5, v: .15, pan: .6 });
  ev(tb(HIT.dramBar), 'pen', { d: T(4), v: .25 }); ev(tb(HIT.dramBar + 4.2), 'letter', { d: .9, v: .2 });
  ev(tb(HIT.perWord), 'letter', { d: .8, v: .15 });
  HIT.hops.forEach((b, i) => { ev(tb(b), 'slide', { d: T(.5), v: .4, pan: .4 - i * .3 }); ev(tb(b + .5), 'clack', { v: .45, pan: .4 - i * .3 }); });
  // silence: a "×" in phantom inside one cell
  ev(tb(HIT.ghostX), 'pen', { d: .35, v: .5, pan: -.4 }); ev(tb(HIT.ghostX + .7), 'pen', { d: .35, v: .5, pan: -.4 });
  // the turn: the switch again (the first sound after the silence), a "×" in every cell, the multiplier left behind
  ev(tb(HIT.turn), 'switch', { v: 1, pan: -.2 }); ev(tb(HIT.turn) + .02, 'stitchrun', { d: T(.9), v: .55 });
  ev(tb(HIT.cimLab), 'letter', { d: .9, v: .3, pan: -.2 });
  // FIG. 3 in drafting order: rows, columns, cells, inputs, meters; the conductances; the pulses; the drips; the merge
  ev(tb(HIT.rows), 'pen', { d: T(1), v: .45 }); ev(tb(HIT.cols), 'pen', { d: T(1), v: .4 });
  ev(tb(HIT.cells), 'stitchrun', { d: T(1.5), v: .45 }); ev(tb(HIT.dacs), 'pen', { d: T(.8), v: .3, pan: -.6 });
  for (let j = 0; j < 8; j++) ev(tb(HIT.meters) + j * T(.6) / 8, 'compass', { d: .14, v: .3, pan: -.5 + j * .14 });
  ev(tb(HIT.cond), 'hatch', { d: T(1.2), v: .12 }); ev(tb(HIT.gLab), 'letter', { d: .7, v: .14, pan: .6 });
  for (let i = 0; i < 8; i++) ev(tb(HIT.volts) + i * T(.6) / 8, 'tick', { v: .25, pan: -.7 });
  for (let i = 0; i < 8; i++) ev(tb(HIT.pulse) + i * T(1.5) * .45 / 8, 'zap', { d: T(1.5) * .55, v: .3, pan: -.4 });
  ev(tb(HIT.uLab), 'letter', { d: .6, v: .12, pan: -.6 });
  for (let k = 0; k < 16; k++) ev(tb(HIT.drip) + k * T(2) / 16, 'dot', { v: .35, pan: -.4 + (k % 8) * .1 });
  ev(tb(HIT.iLab), 'letter', { d: .5, v: .12, pan: .2 });
  ev(tb(HIT.merge), 'flow', { d: T(4), v: .5 }); ev(tb(HIT.sumLab), 'letter', { d: .8, v: .12, pan: .5 });
  // the one real thing: every input at once; light pours down all eight columns; every needle kicks on the downbeat
  ev(tb(HIT.fire), 'switch', { v: .7 }); for (let i = 0; i < 8; i++) ev(tb(HIT.fire) + i * .03, 'zap', { d: .5, v: .25, pan: -.6 });
  ev(tb(HIT.pour), 'pour', { d: T(HIT.kick) - T(HIT.pour) }); ev(tb(HIT.pour), 'swell', { d: T(HIT.kick) - T(HIT.pour) + .3 });
  for (let j = 0; j < 8; j++) ev(tb(HIT.kick) + j * .012, 'needle', { v: .5, pan: -.5 + j * .14 });
  ev(tb(HIT.kick), 'puff', { v: .7 }); ev(tb(HIT.settle), 'puff', { v: .35 });
  // done; the IBM chip
  ev(tb(HIT.outs), 'letter', { d: .9, v: .12, pan: .5 });
  ev(tb(HIT.ibm), 'pen', { d: .7, v: .45, pan: .3 }); ev(tb(HIT.ibm + .4), 'stitchrun', { d: T(1.6), v: .35, pan: .3 });
  ev(tb(HIT.ibmLab), 'letter', { d: .8, v: .13, pan: .3 }); ev(tb(HIT.ibmSave), 'letter', { d: .8, v: .13, pan: .3 });
  // the costs: the needles tremble, water blooms over the array, the needles drift; the ADCs; the split; 2000 chips
  ev(tb(HIT.jitter), 'buzz', { d: T(3), v: .4 });
  ev(tb(HIT.wet), 'waterdrop', { v: .8 }); ev(tb(HIT.wet) + .25, 'bloom', { d: T(2.5), v: .5 }); ev(tb(HIT.drift), 'letter', { d: .5, v: .12, pan: .6 });
  for (let j = 0; j < 8; j++) ev(tb(HIT.adcs) + j * T(1.2) / 8, 'ratchet', { v: .6, pan: -.5 + j * .14 });
  ev(tb(HIT.adcs + 1.6), 'letter', { d: .6, v: .12, pan: .5 });
  ev(tb(HIT.split), 'pen', { d: .6, v: .45 }); ev(tb(HIT.split + .7), 'hatch', { d: T(1.2), v: .12 }); ev(tb(HIT.splitLab), 'letter', { d: .7, v: .12, pan: .3 });
  ev(tb(HIT.chips), 'stitchrun', { d: T(3), v: .4 }); ev(tb(HIT.chipsLab), 'letter', { d: .6, v: .12 });
  // silence: the earbud drawn (its pen runs over the cut into today: L-cut)
  ev(tb(HIT.bud), 'compass', { d: .9, v: .5, pan: -.3 }); ev(tb(HIT.bud + 1.6), 'pen', { d: T(1.4), v: .45, pan: -.3 });
  ev(tb(HIT.budChip), 'dot', { v: .5, pan: -.3 }); ev(tb(HIT.budLab), 'letter', { d: .9, v: .3, pan: -.3 });
  ev(tb(HIT.card), 'pen', { d: .8, v: .4, pan: .4 }); ev(tb(HIT.card + 1), 'stitchrun', { d: T(1), v: .3, pan: .4 }); ev(tb(HIT.card + 2.4), 'letter', { d: .8, v: .12, pan: .4 });
  ev(tb(HIT.gpu), 'pen', { d: .6, v: .4, pan: -.2 }); ev(tb(HIT.gpu + .6), 'hatch', { d: T(.8), v: .12, pan: -.2 }); ev(tb(HIT.gpu + .5), 'letter', { d: .6, v: .12, pan: -.2 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.flow) + k * T(.55), 'dot', { v: .25, pan: -.1 + k * .08 });
  // the answer: lettered with the voice; the switch opens, the needle falls, the lights go down; the seal
  ev(tb(HIT.answer), 'letter', { d: d('L24'), v: .08, pan: -.3 });
  ev(tb(HIT.open), 'switch', { v: .9, pan: .2 }); ev(tb(HIT.open) + .06, 'needle', { v: .5, pan: .2 }); ev(tb(HIT.open) + .05, 'powerdown', { d: T(2.2) });
  ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  // end card
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  // room tone (not in the silences)
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0]) - T(SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const pc = K('xbar', 905, 1990, .78), c = opt.cam || (opt.poster ? { x: pc[0], y: pc[1], z: pc[2] } : camAt(t));   // the poster: the columns alight, room for the title card above
  const ts = T(HIT.stamp), bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header), DURS.L3 || 2.5);
  answer(t, T(HIT.answer), DURS.L24 || 2.3);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .3, END + 1.8) });
  // FIG. 1: the switch closes at the start and opens at the end; the needle swings with an overshoot and falls back
  const sw = t < T(HIT.close) ? 0 : t < T(HIT.open) ? eo((t - T(HIT.close)) / .08) : 1 - eo((t - T(HIT.open)) / .1);
  const up = back((t - T(HIT.swing)) / .55, 2.6), down = eio(sb(t, HIT.open + .1, HIT.open + 1.3));
  at(PL.circuit, () => drawCircuit({ wire: 1, meter: 1, sw, v: .4 * (t < T(HIT.swing) ? 0 : up) * (1 - down), flow: t >= T(HIT.close) && t < T(HIT.open) ? t - T(HIT.close) : -1, flowA: 1 - sb(t, 9.5, 10.5),
    formula: sb(t, HIT.formula, HIT.formula + 1.4), labels: sb(t, HIT.labels, HIT.labels + 1.5), title: sb(t, 5.5, 6.3) }));
  // FIG. 2: memory and multiplier, the slip's trips, the bars, the hops, the "×" in every cell
  const trip = TRIPS.find(([b, dd]) => t >= T(b) && t < T(b + dd * .82)), nw = TRIPS.filter(([b, dd]) => b >= HIT.perWord && t >= T(b + dd * .82)).length;
  at(PL.move, () => drawMove({ title: sb(t, 15.6, 16.4), mem: sb(t, HIT.fig2, HIT.fig2 + 1.5), alu: sb(t, HIT.fig2 + .9, HIT.fig2 + 1.6), ax: aluX(t), route: sb(t, HIT.route, HIT.route + 1),
    trip: trip ? clamp((t - T(trip[0])) / (T(trip[0] + trip[1] * .82) - T(trip[0]))) : -1, words: nw, perWord: sb(t, HIT.perWord, HIT.perWord + 1.2),
    mul: sb(t, HIT.mulBar, HIT.mulBar + .6), dram: opt.poster ? 0 : sb(t, HIT.dramBar, HIT.dramBar + 4.2), hop: HIT.hops.reduce((a, b) => a + sb(t, b + .3, b + .9), 0),
    ghost: sb(t, HIT.ghostX, HIT.ghostX + 1.4), cross: sb(t, HIT.turn, HIT.turn + .9), cim: sb(t, HIT.cimLab, HIT.cimLab + .8), aluFade: sb(t, HIT.turn, HIT.turn + 1.5) }));
  // FIG. 3: the crossbar
  const pour = sb(t, HIT.pour, HIT.kick), alive = t >= T(HIT.fire) && t < T(HIT.settle + 1.5);
  const glow = !alive ? 0 : t < T(HIT.kick) ? eio(sb(t, HIT.fire, HIT.pour + 1)) : 1 - eio(sb(t, HIT.settle, HIT.settle + 1.5));
  const kick = t < T(HIT.kick) ? 0 : back((t - T(HIT.kick)) / .45, 2.2) * (1 - eio(sb(t, HIT.open + .1, HIT.open + 1.3)));
  at(PL.xbar, () => drawXbar({ t, title: opt.poster ? 0 : sb(t, 48.1, 49), rows: sb(t, HIT.rows, HIT.rows + 1), cols: sb(t, HIT.cols, HIT.cols + 1), cells: sb(t, HIT.cells, HIT.cells + 1.5), dacs: sb(t, HIT.dacs, HIT.dacs + .8),
    meters: sb(t, HIT.meters, HIT.meters + .8), cond: sb(t, HIT.cond, HIT.cond + 1.2), gLab: sb(t, HIT.gLab, HIT.gLab + 1.2), volts: sb(t, HIT.volts, HIT.volts + .8),
    pulse: t >= T(HIT.pulse) && t < T(HIT.fire) ? sb(t, HIT.pulse, HIT.pulse + 1.5) : 0, uLab: opt.poster ? 0 : sb(t, HIT.uLab, HIT.uLab + 1), drip: t < T(HIT.fire) ? sb(t, HIT.drip, HIT.drip + 2) : 0, iLab: sb(t, HIT.iLab, HIT.iLab + 1),
    merge: t < T(HIT.fire) ? sb(t, HIT.merge, HIT.merge + 4) : 0, sumLab: sb(t, HIT.sumLab, HIT.sumLab + 1.4),
    pour: t >= T(HIT.fire) ? Math.max(pour, .0001) : 0, glow, kick, outLab: sb(t, HIT.outs, HIT.outs + 1.4),
    jitter: sb(t, HIT.jitter, HIT.jitter + 1) * (1 - sb(t, HIT.adcs, HIT.adcs + 2)), wet: sb(t, HIT.wet, HIT.wet + 2.5), drift: sb(t, HIT.drift, HIT.drift + 2.5) * (1 - sb(t, HIT.adcs, HIT.adcs + 2)),
    noiseLab: sb(t, HIT.jitter + 1.5, HIT.jitter + 2.2), driftLab: sb(t, HIT.drift, HIT.drift + .5), adc: sb(t, HIT.adcs, HIT.adcs + 1.2), adcLab: sb(t, HIT.adcs + 1.6, HIT.adcs + 2.3) }));
  at(PL.ibm, () => drawIBM({ t, u: sb(t, HIT.ibm, HIT.ibm + 1.6), lab: sb(t, HIT.ibmLab, HIT.ibmLab + 1), save: sb(t, HIT.ibmSave, HIT.ibmSave + .8), glow: sb(t, 84, 85) }));
  at(PL.cost, () => drawCost({ title: sb(t, 99.6, 100.3), split: sb(t, HIT.split, HIT.split + 1.4), splitLab: sb(t, HIT.splitLab, HIT.splitLab + 1), chips: sb(t, HIT.chips, HIT.chips + 3),
    one: sb(t, HIT.chips + .3, HIT.chips + 1.2), chipsLab: sb(t, HIT.chipsLab, HIT.chipsLab + .8) }));
  at(PL.today, () => drawToday({ t, title: sb(t, HIT.bud, HIT.bud + .8), bud: sb(t, HIT.bud, HIT.bud + 2.6), chip: sb(t, HIT.budChip, HIT.budChip + .6), budLab: sb(t, HIT.budLab, HIT.budLab + .9),
    card: sb(t, HIT.card, HIT.card + 2), cardLab: sb(t, HIT.card + 2.4, HIT.card + 3.6), gpu: sb(t, HIT.gpu, HIT.gpu + 1.2), gpuLab: sb(t, HIT.gpu + .5, HIT.gpu + 1.3),
    flow: t >= T(HIT.flow) ? t - T(HIT.flow) : -1 }));
  // the seal
  if (t >= ts) { stamp(1, 1 + .1 * (1 - eo((t - ts) / .12))); const b = stampBox(); if (b.x0 >= 0 && b.x1 <= W && b.y0 >= 0 && b.y1 <= H) TXT.push({ id: 'stamp', text: STAMP.join(' '), ...b }); }
  nibs(1);
  // NOTE boxes
  if (!opt.nosub) CUES.forEach((q, i) => {
    const v = VO.find(x => x.id === q.id); if (!v || !v.box) return;
    const nx = CUES[i + 1], nv = nx && VO.find(x => x.id === nx.id), same = nv && nv.box && nv.box[0] === v.box[0] && nv.box[1] === v.box[1];
    if (t < q.t0 - .05 || t > q.t1 + .2 || (same && t >= nx.t0 - .05)) return;
    const a = clamp((t - q.t0 + .05) / .2) * (same ? 1 : 1 - clamp((t - q.t1) / .2));
    subtitle(noteNo(q.id), q.text, clamp((t - q.t0) / .35), a, v.box[0], v.box[1], v.w || 700);
  });
  // the lights go down after the switch opens (the lines keep a faint glow); fade at the very end
  const dim = opt.poster ? 0 : .85 * eio(sb(t, HIT.open + .2, HIT.open + 2.2)) * (1 - sb(t, END, END + .5));
  return { cam: c, sheet: [SW, SH], seed: 17, wetBlur: 1, dim, fade: clamp((t - (DUR - .5)) / .5) };
}
// the NOTE number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
