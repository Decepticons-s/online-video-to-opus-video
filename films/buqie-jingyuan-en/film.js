// The whole film on one sheet (AI-03, vertical English cut): cameras, drawing states, subtitles and sound events, all from story.js (100 BPM grid).
// The figures keep their own coordinates; PL places each one on the portrait sheet (draw.js at()).
import { W, H, setCam, clear, proj, nibs, TXT, at, place, toSheet } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { saw, drawFig1, F1CUTS, drawWafer2, FIELDS2, DEF2, drawWafer3, SAW3, drawDetail, drawCost, LANE3 } from './wafer.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, EXPOSE, STAMP } from './story.js';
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
// ——— where each figure sits on the portrait sheet (local drawing coordinates → sheet) ———
export const PL = {
  fig1: place(-2636, 952),   // FIG. 1, under the question (left)
  w2: place(1050, 250),      // FIG. 2, beside it (right)
  w3: place(-1370, 1540),    // FIG. 3 with the saw over it and detail A under it
  cC: place(-1065, 274),     // FIG. 4 · the partner, beside FIG. 3
  cA: place(-100, 2300),     // FIG. 4 · four wafers
  cB: place(100, 1494),      // FIG. 4 · section B–B, beside detail A (next to FIG. 3's B–B line)
};
Object.assign(STP, { s: 1, rot: -.06 }, Object.fromEntries(['x', 'y'].map((k, i) => [k, toSheet(PL.w3, 2600, 905)[i]])));   // the seal where the saw hangs
const K = (p, x, y, z) => { const [gx, gy] = toSheet(PL[p], x, y); return [gx, gy, z]; };
const CAMS = [
  [0, trk([[0, K('fig1', 3290, 500, 1.0)], [11, K('fig1', 3330, 505, 1.04)]])],                                     // 1 the saw, the cables
  [11, trk([[11, [1020, 1300, .62]], [16.5, [1022, 1306, .63]]])],                                                // 2 the question (the sheet's top edge above it), FIG. 1 under it
  [16.5, trk([[16.5, K('w2', 1100, 1721, .7)], [29.5, K('w2', 1100, 1716, .71)], [43.5, K('w2', 1100, 1712, .72)],   // 3–4 FIG. 2
    [47, K('w3', 2296, 1350, .66)], [52, K('w3', 2296, 1352, .66)], [63, K('w3', 2296, 1356, .662)]])],                // 5 silence and glide, 6 FIG. 3
  [63, trk([[63, K('w3', 2600, 2330, 1.4)], [84.5, K('w3', 2600, 2328, 1.44)], [87.5, K('w3', 2600, 1815, .9)], [92.5, K('w3', 2600, 1812, .92)]])],   // 7 detail A, 8 pull back
  [92.5, trk([[92.5, K('w3', 2600, 2330, 1.4)], [104.5, K('w3', 2600, 2328, 1.44)]])],                             // 9 SRAM
  [104.5, trk([[104.5, K('cA', 940, 2170, .82)], [114.75, K('cA', 942, 2172, .825)], [116, K('cB', 2185, 2180, .8)], [121, K('cB', 2185, 2182, .8)],   // 10 FIG. 4
    [123.5, K('cC', 3372, 2330, 1.0)], [136, K('cC', 3375, 2332, 1.04)]])],                                         // 11 silence, 12 the partner
  [136, trk([[136, [1100, 1845, .6]], [END, [1102, 1840, .615]]])],                                                 // 13 the answer, FIG. 3 and the saw under it
  [END, trk([[END, [2210, 5000, .8]], [156, [2210, 5004, .82]]])],                                                  // 14 end card: the title block, the desk under it
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }

// ——— narration cues (from tools/story.mjs) and line durations ———
let CUES = [], DURS = {};
export function setCues(c) { CUES = c; }
export function setDurs(d) { DURS = d; }
const vb = id => VO.find(v => v.id === id).b;

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // the saw drops in, bites six lanes, leaves; the chips drift apart; cables, one per neighbour pair
  ev(tb(.25), 'sawspin', { d: T(5.1) - T(.25) });
  HIT.cut.forEach((b, i) => { ev(tb(b), 'bite', { v: .6, pan: -.3 + i * .12 }); ev(tb(b) + .02, 'grind', { d: T(.45), v: .5, pan: -.3 + i * .12 }); });
  ev(tb(HIT.drift), 'slide', { d: T(1), v: .5 });
  for (let i = 0; i < 22; i++) ev(tb(HIT.cables) + i * (T(2.75) / 22), 'pen', { d: .1, v: .5, pan: -.4 + (i % 5) * .2 });
  ev(tb(.6), 'letter', { d: .7, v: .4, pan: -.3 }); ev(tb(HIT.ai02), 'letter', { d: 1.0, v: .14, pan: .2 });
  // the question, lettered with the voice
  ev(tb(HIT.header), 'letter', { d: d('L3'), v: .35, pan: -.2 }); ev(tb(HIT.header) + d('L3') + .1, 'pen', { d: .5, v: .5 });
  // FIG. 2: centre lines, the wafer (compass), the stepper exposing every field
  ev(tb(16.5), 'pen', { d: .4, v: .6, pan: -.4 }); ev(tb(16.9), 'compass', { d: .9, v: .7, pan: -.3 });
  FIELDS2.forEach((f, i) => { const b = EXPOSE(i); ev(tb(b), 'shutter', { v: i < 4 ? .8 : b > 22.9 && b < 24.75 ? .08 : .4, pan: (f[0] - 1150) / 900 }); });   // nearly silent under "光刻机"
  ev(tb(HIT.field), 'pen', { d: .5, v: .5, pan: -.5 }); ev(tb(HIT.field + 1.2), 'letter', { d: .9, v: .4, pan: -.6 });
  DEF2.forEach((p, i) => ev(tb(HIT.defects) + i * T(1.5) / DEF2.length, 'dot', { v: .3, pan: (p[0] - 1150) / 700 }));
  ev(tb(HIT.defects + 2), 'letter', { d: .5, v: .3, pan: -.6 });
  ev(tb(HIT.bigChip), 'pen', { d: .4, v: .5 }); ev(tb(HIT.bigChip + .6), 'slide', { d: T(.4), v: .4 }); ev(tb(HIT.bigChip + 1.6), 'slide', { d: T(.4), v: .4 });
  ev(tb(HIT.scrap), 'hatch', { d: T(1.5), v: .06, pan: 0 });   // the scrap is hatched almost silently under "坏的扔掉" ev(tb(HIT.scrap + 1.6), 'letter', { d: .4, v: .35, pan: .5 });
  ev(tb(HIT.scrap + 1.1), 'pen', { d: T(1.2), v: .35 }); ev(tb(HIT.scrap + 2.7), 'letter', { d: .5, v: .3, pan: .2 });
  // silence: a new wafer, and the saw in phantom over it
  ev(tb(43.75), 'compass', { d: .8, v: .55, pan: .3 }); ev(tb(HIT.ghost), 'pen', { d: T(1.5), v: .45, pan: .3 });
  // the saw rubbed out (the first sound after the silence); the square, the fields, the stitches
  ev(tb(HIT.erase), 'erase', { d: T(.75), v: 1, pan: .2 });
  ev(tb(HIT.wseDraw), 'pen', { d: .7, v: .45 }); ev(tb(57.05), 'letter', { d: .65, v: .4, pan: -.3 });
  ev(tb(HIT.fields), 'pen', { d: T(1.6), v: .4 });
  ev(tb(HIT.stitch), 'stitchrun', { d: T(2.2), v: .6 });
  ev(tb(HIT.stitch + 2.4), 'letter', { d: .6, v: .3, pan: .5 });
  ev(tb(HIT.whole), 'pen', { d: .9, v: .6 }); ev(tb(HIT.whole + 1), 'letter', { d: .8, v: .4, pan: -.3 });
  ev(tb(HIT.gpuGhost), 'pen', { d: .3, v: .3, pan: -.4 }); ev(tb(HIT.gpuGhost + .4), 'hatch', { d: .3, v: .12, pan: -.4 }); ev(tb(HIT.gpuGhost + .45), 'letter', { d: .5, v: .12, pan: -.5 });
  ev(tb(61.5), 'dot', { v: .2 });
  // detail A: the circle, the comparison, one defect on both; the mesh, spare column, another defect, the detour
  ev(tb(HIT.detailOpen - .25), 'compass', { d: .7, v: .55 }); ev(tb(HIT.detailOpen + .4), 'letter', { d: .5, v: .35, pan: -.4 });
  ev(tb(HIT.cmp), 'pen', { d: .7, v: .5, pan: -.2 }); ev(tb(HIT.cmp + .6), 'pen', { d: T(1.2), v: .3, pan: .3 }); ev(tb(HIT.cmp + 1.6), 'letter', { d: .8, v: .3 });
  ev(tb(HIT.drop) + T(.3), 'dot', { v: .9 }); ev(tb(HIT.drop + .6), 'hatch', { d: T(.8), v: .4, pan: -.3 }); ev(tb(HIT.drop + .9), 'pen', { d: .15, v: .5, pan: .3 }); ev(tb(HIT.drop + 1.1), 'pen', { d: .15, v: .5, pan: .3 });
  ev(tb(73), 'slide', { d: T(1.25), v: .45 });
  ev(tb(74.1), 'pen', { d: T(1.5), v: .3 }); ev(tb(HIT.spares), 'pen', { d: .5, v: .3, pan: .5 }); ev(tb(HIT.spares + .6), 'letter', { d: .5, v: .3, pan: .5 });
  ev(tb(HIT.defect2) + T(.3), 'dot', { v: .8 }); ev(tb(HIT.defect2 + .5), 'pen', { d: .12, v: .5 }); ev(tb(HIT.defect2 + .8), 'pen', { d: .12, v: .5 });
  ev(tb(HIT.route), 'pen', { d: T(1.6), v: .55 }); ev(tb(HIT.route + 1.7), 'letter', { d: .4, v: .3 });
  // the one real thing: the lanes lift, a wave crosses the wafer, they settle as solid lines
  ev(tb(HIT.lift), 'puff', { v: .9 }); ev(tb(HIT.lift) + .1, 'swell', { d: T(HIT.settle) - T(HIT.lift) }); ev(tb(85.5), 'wave', { d: T(5) });
  ev(tb(HIT.settle + .4), 'puff', { v: .5 });
  // SRAM: a little stack beside every core; the bandwidth dimension
  ev(tb(HIT.sram), 'rustle', { d: T(1.4), v: .4 }); ev(tb(HIT.sram + 1.6), 'letter', { d: .7, v: .3 });
  ev(tb(HIT.bw), 'pen', { d: .6, v: .45 }); ev(tb(HIT.bw + .8), 'letter', { d: .8, v: .3 });
  // the costs: the model, four wafers, the links; section B–B, water; 23 kW
  ev(tb(HIT.model), 'pen', { d: .6, v: .55, pan: -.5 }); ev(tb(HIT.model + .6), 'hatch', { d: .5, v: .2, pan: -.5 }); ev(tb(HIT.model + 1.6), 'letter', { d: .6, v: .3, pan: -.5 });
  for (let i = 0; i < 4; i++) ev(tb(HIT.four + i * .6), 'compass', { d: .3, v: .3, pan: -.4 + i * .25 });
  ev(tb(HIT.four + 1.8), 'pen', { d: .5, v: .15 }); ev(tb(HIT.four + 2.4), 'letter', { d: .8, v: .12 });
  ev(tb(HIT.section), 'pen', { d: T(1.2), v: .5 }); ev(tb(HIT.section + 1), 'hatch', { d: T(1.3), v: .3 }); ev(tb(HIT.section + 1.2), 'letter', { d: .6, v: .12, pan: -.4 });
  ev(tb(HIT.heat), 'water', { d: T(3), v: .5 }); ev(tb(HIT.heat + .4), 'letter', { d: .7, v: .35 });
  // silence: the partner chip, the wafer, the link (runs over into the next shot: L-cut)
  ev(tb(HIT.link), 'pen', { d: .6, v: .55, pan: -.3 }); ev(tb(HIT.link + 1), 'compass', { d: .5, v: .5, pan: .3 }); ev(tb(HIT.link + 1.9), 'pen', { d: T(123.8) - T(122.9), v: .5 });
  ev(tb(HIT.prefill), 'letter', { d: .8, v: .12, pan: -.3 }); ev(tb(HIT.decode), 'letter', { d: .8, v: .3, pan: .3 });
  for (let k = 0; k < 5; k++) ev(tb(HIT.decode) + k * T(.67), 'dot', { v: .2, pan: -.3 + k * .12 });
  for (let k = 0; k < 9; k++) ev(tb(HIT.scale) + k * T(1.4) / 9, 'dot', { v: .2, pan: -.4 + k * .1 });
  ev(tb(HIT.scale + 1.4), 'letter', { d: .5, v: .12, pan: .4 });
  // the answer: the saw again, the line lettered with the voice, the seal
  ev(tb(HIT.sawBack), 'compass', { d: T(1), v: .45, pan: .4 });
  ev(tb(HIT.answer), 'letter', { d: d('L23'), v: .08, pan: -.3 });   // the line is lettered almost silently under its own voice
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
  const pc = K('w3', 2465, 1500, .72), c = opt.cam || (opt.poster ? { x: pc[0], y: pc[1], z: pc[2] } : camAt(t));   // the poster: the lanes alight, room for the title card above
  const ts = T(HIT.stamp), bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header), DURS.L3 || 2.5);
  answer(t, T(HIT.answer), DURS.L23 || 2.3);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .3, END + 1.8) });
  // FIG. 1: the saw, the cuts, the cables
  if (!opt.poster) at(PL.fig1, () => drawFig1({ t, grid: sb(t, 0, .75), sawIn: sb(t, .5, 1.4), cuts: HIT.cut.map(b => sb(t, b, b + .45)), sawOut: sb(t, 4.5, 5.2), drift: sb(t, HIT.drift, HIT.drift + 1),
    cables: sb(t, HIT.cables, HIT.cables + 2.75), lab: sb(t, .6, 1.6), ai02: sb(t, HIT.ai02, HIT.ai02 + 1.4) }));
  // FIG. 2: the wafer, the stepper, the defects, the big chip, the scrap
  const exposed = FIELDS2.map((_, i) => t >= T(EXPOSE(i)) ? t - T(EXPOSE(i)) : -1);
  const k = exposed.filter(a => a >= 0).length, n = FIELDS2.length, ctr = f => [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2];
  let frame = null;
  if (t >= T(EXPOSE(0)) - T(.75)) {
    if (k < n) { const tk = T(EXPOSE(k)), mv = k === 0 ? T(.75) : Math.min(.25, .6 * (tk - T(EXPOSE(k - 1)))), q = eo((t - (tk - mv)) / mv), a = k === 0 ? q : 1;
      const [x0, y0] = k === 0 ? [ctr(FIELDS2[0])[0], ctr(FIELDS2[0])[1] - 200] : ctr(FIELDS2[k - 1]), [x1, y1] = ctr(FIELDS2[k]); frame = [lerp(x0, x1, q), lerp(y0, y1, q), a]; }
    else { const a = 1 - clamp((t - T(EXPOSE(n - 1))) / .4); if (a > 0) frame = [...ctr(FIELDS2[n - 1]), a]; }
  }
  let big = null;
  const HB = HIT.bigChip;
  if (t >= T(HB) && t < T(HB + 3.75)) { const a = clamp((t - T(HB)) / .15) * (1 - sb(t, HB + 3.5, HB + 3.75)); big = t < T(HB + 1) ? { i: 0, k: sb(t, HB + .6, HB + 1), a } : t < T(HB + 2) ? { i: 1, k: sb(t, HB + 1.6, HB + 2), a } : { i: 2, k: 0, a }; }
  if (!opt.poster) at(PL.w2, () => drawWafer2({ t, draw: sb(t, 16.5, 17.75), exposed, frame, dims: sb(t, HIT.field, HIT.field + 2), defects: sb(t, HIT.defects, HIT.defects + 1.5), defLab: sb(t, HIT.defects + 2, HIT.defects + 2.8),
    big, scrap: sb(t, HIT.scrap, HIT.scrap + 1.5), scrapLab: sb(t, HIT.scrap + 1.6, HIT.scrap + 2.2), lanes: sb(t, HIT.scrap + 1.1, HIT.scrap + 2.3), lab: sb(t, 17, 18.2) }));
  // FIG. 3: the wafer-scale engine
  const lift = t < T(HIT.lift) ? 0 : t < T(HIT.settle) ? eio(sb(t, HIT.lift, HIT.lift + 1.5)) : 1 - eio(sb(t, HIT.settle, HIT.settle + 1.25));
  const wave = t >= T(85.5) && t < T(91) ? lerp(-.2, 1.25, sb(t, 85.5, 90.5)) : -2, solid = t >= T(HIT.settle + 1.25);
  at(PL.w3, () => drawWafer3({ t, wafer: sb(t, 43.75, 45), sq: sb(t, HIT.wseDraw, HIT.wseDraw + 1.2), fields: sb(t, HIT.fields, HIT.fields + 1.6), stitch: sb(t, HIT.stitch, HIT.stitch + 2.2), stLab: sb(t, HIT.stitch + 2.4, HIT.stitch + 3),
    whole: sb(t, HIT.whole, HIT.whole + 1.4), gpu: sb(t, HIT.gpuGhost, HIT.gpuGhost + .8), defects: sb(t, 61.5, 62.25), detailA: sb(t, HIT.detailOpen - .5, HIT.detailOpen + .5),
    lift, glow: lift * (.5 + .5 * Math.sin((t - T(HIT.lift)) * 2 * Math.PI / BEAT)), wave, solid, section: sb(t, HIT.section, HIT.section + 1.2), lab: opt.poster ? 0 : sb(t, 57.05, 58.1), areaLab: !opt.poster }));   // the poster: no labels under the title card
  // the saw over FIG. 3: in phantom during the silence, rubbed out; back for the answer, gone when the seal lands
  const ghost = sb(t, HIT.ghost, HIT.ghost + 1.5), rub = sb(t, HIT.erase, HIT.erase + .75), back = sb(t, HIT.sawBack, HIT.sawBack + 1), gone = sb(t, HIT.stamp, HIT.stamp + 1.25);
  at(PL.w3, () => {
    if (t < T(HIT.erase + .75)) saw(SAW3.x, SAW3.y, SAW3.R, { phantom: true, u: ghost, v: 1 - rub, nib: ghost < 1 });
    if (t >= T(HIT.sawBack)) saw(SAW3.x, SAW3.y, SAW3.R, { phantom: true, u: back, v: 1 - gone, nib: back < 1 });
  });
  // detail A
  at(PL.w3, () => drawDetail({ t, open: sb(t, HIT.detailOpen - .25, HIT.detailOpen + .6), cmp: sb(t, HIT.cmp, HIT.cmp + 2), drop: t >= T(HIT.drop) && t < T(74.5) ? t - T(HIT.drop) : -1,
    pan: sb(t, 73, 74.25), mesh: sb(t, 74.1, 75.6), spare: sb(t, HIT.spares, HIT.spares + 1), bad: t >= T(HIT.defect2) ? t - T(HIT.defect2) : -1, route: sb(t, HIT.route, HIT.route + 1.6),
    sram: sb(t, HIT.sram, HIT.sram + 1.4), sramLab: sb(t, HIT.sram + 1.6, HIT.sram + 2.4), bw: sb(t, HIT.bw, HIT.bw + 1.2), wave, lift }));
  // FIG. 4: the costs and the partner
  // FIG. 4 is drawn in three parts, each at its own place on the portrait sheet: the four wafers, section B–B, the partner
  at(PL.cA, () => drawCost({ lab: sb(t, 104.6, 105.4), model: sb(t, HIT.model, HIT.model + 1.4), four: sb(t, HIT.four, HIT.four + 2.4), links: sb(t, HIT.four + 1.8, HIT.four + 2.4) }));
  at(PL.cB, () => drawCost({ sec: sb(t, HIT.section + .2, HIT.section + 1.8), secLab: sb(t, HIT.section + 1.2, HIT.section + 1.8), flow: t >= T(HIT.heat) ? t - T(HIT.heat) : -1, kw: sb(t, HIT.heat + .4, HIT.heat + 1.4) }));
  at(PL.cC, () => drawCost({
    chip: sb(t, HIT.link, HIT.link + .8), wafer: sb(t, HIT.link + 1, HIT.link + 1.8), link: sb(t, HIT.link + 1.9, 123.8),
    dots: t >= T(HIT.decode) && t < T(133) ? t - T(HIT.decode) : -1, read: sb(t, HIT.prefill, HIT.prefill + 1.2), write: sb(t, HIT.decode, HIT.decode + 1.2),
    scale: sb(t, HIT.scale, HIT.scale + 1.4), mw: sb(t, HIT.scale + 1.4, HIT.scale + 2.2) }));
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
  return { cam: c, sheet: [SW, SH], seed: 13, wetBlur: 1, fade: clamp((t - (DUR - .5)) / .5) };
}
// the NOTE number matches the line's place in the 说明 column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
