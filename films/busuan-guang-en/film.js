// Light That Doesn't Compute (the English cut of 不算的光, AI-05) on one portrait sheet (1080×1920): cameras, drawing states, subtitles and sound events, all from story.js (96 BPM grid).
import { W, H, setCam, clear, proj, nibs, TXT } from './draw.js';
import { SW, SH, border, header, answer, stamp, stampBox, STP, notes, sources, titleBlock, subtitle } from './sheet.js';
import { drawFig1, drawFig2, drawFig4, drawFig5, drawFiberUp, F2, FB } from './optics.js';
import { BEAT, T, DUR, END, VO, HIT, SEC, SOURCES, STAMP } from './story.js';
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
  [0, trk([[0, [820, 1560, 1.75]], [2.5, [820, 1585, 1.65]], [5.5, [860, 1610, 1.08]], [12, [862, 1616, 1.06]]])],             // 1 the beam in the dark, then FIG. 1
  [12.25, trk([[12.25, [840, 1250, .8]], [18, [842, 1256, .81]]])],                                                          // 2 the question, FIG. 1 under it
  [18, trk([[18, [860, 2700, .86]], [25, [864, 2706, .88]], [26.5, [960, 2960, 1.25]], [30.5, [962, 2966, 1.27]]])],          // 3 FIG. 2 drawn; push to the focus
  [30.5, trk([[30.5, [860, 2730, .86]], [36, [862, 2734, .87]]])],                                                           // 4 one trip
  [36, trk([[36, [840, 2560, .9]], [39, [842, 2570, .9]], [41, [860, 2900, .86]], [54, [862, 2905, .88]], [64, [905, 3080, 1.3]]])],   // 5 FIG. 3; 6 the one real thing (slow push-in)
  [64, trk([[64, [650, 3990, 1.05]], [76, [655, 3995, 1.08]]])],                                                             // 7 the photonic processor
  [76, trk([[76, [1640, 3830, 1.55]], [80, [1660, 3835, 1.5]], [81.5, [1875, 3960, .9]], [97, [1877, 3966, .91]], [99, [1875, 4040, .9]], [110, [1877, 4044, .92]]])],   // 8 silence on the bar; 9 the turn; the conversions
  [110, trk([[110, [850, 4830, 1.6]], [113, [855, 4835, 1.62]], [114.5, [690, 4630, 1.0]], [130, [692, 4632, 1.01]], [131.5, [700, 4800, 1.35]], [142, [705, 4805, 1.38]]])],   // 10 silence; 11 FIG. 5, the move
  [142, trk([[142, [700, 4560, .9]], [143, [720, 4300, .85]], [149, [760, 1520, .8]], [150.5, [870, 1250, .78]], [END, [872, 1242, .795]]])],   // 12 up the fibre to the answer
  [END, trk([[END, [2250, 4880, .88]], [168.5, [2250, 4884, .9]]])],                                                          // 13 end card: the title block
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }
Object.assign(STP, { x: 1300, y: 360 });   // the seal: beside the question, once the answer has arrived under it   // the seal: beside the answer's first line, where the fibre delivers it

// ——— narration cues (from tools/story.mjs) and line durations ———
let CUES = [], DURS = {};
export function setCues(c) { CUES = c; }
export function setDurs(d) { DURS = d; }

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
export function buildEV() {
  EV.length = 0; const tb = T, d = id => DURS[id] || 2;
  // hook: in the dark a source switches on and a beam runs down through the grey glass into the detector; the room lights come up
  ev(tb(HIT.fire), 'lamp', { v: 1 }); ev(tb(HIT.fire) + .02, 'beam', { d: T(HIT.det) - T(HIT.fire), v: .8 });
  ev(tb(HIT.filter), 'glass', { v: .6 }); ev(tb(HIT.det), 'detect', { v: .8 });
  ev(tb(HIT.fig1), 'letter', { d: .7, v: .12, pan: -.4 });
  [HIT.labIn, HIT.labW, HIT.labOut].forEach((b, k) => ev(tb(b), 'letter', { d: .6, v: .08, pan: [-.4, .4, .3][k] }));
  ev(tb(HIT.formula), 'letter', { d: .9, v: .1 }); ev(tb(HIT.lights), 'lightsup', { d: T(1.6) });   // ends before the question
  // the question, lettered with the voice
  ev(tb(HIT.header), 'letter', { d: d('L3'), v: .32, pan: -.2 }); ev(tb(HIT.header) + d('L3') + .1, 'pen', { d: .5, v: .5 });
  // FIG. 2 in drafting order: sources, beams, filters, lens, detector; the beams bend to the focus; one trip of light
  ev(tb(HIT.fig2 - .5), 'lamp', { v: .35, pan: -.3 });   // the first source clicks on before the cut (J-cut)
  for (let i = 0; i < 4; i++) ev(tb(HIT.fig2) + i * T(.3), 'compass', { d: .15, v: .3, pan: -.4 + i * .25 });
  ev(tb(HIT.rays), 'beam', { d: T(1.2), v: .45 });
  for (let i = 0; i < 4; i++) ev(tb(HIT.filters) + i * T(.25), 'glass', { v: .35, pan: -.4 + i * .25 });
  ev(tb(HIT.lens), 'pen', { d: T(1), v: .5 }); ev(tb(HIT.det2), 'pen', { d: .3, v: .4 });
  ev(tb(HIT.labIn2), 'letter', { d: .7, v: .1, pan: -.5 }); ev(tb(HIT.labW2), 'letter', { d: .7, v: .1, pan: -.5 });
  ev(tb(HIT.converge), 'converge', { d: T(2), v: .25 });   // soft: it runs under "亮度自己相加"
  ev(tb(HIT.sumLab), 'letter', { d: .8, v: .1, pan: .4 });
  ev(tb(HIT.run), 'beam', { d: T(1.5), v: .6 }); ev(tb(HIT.run + 1.4), 'detect', { v: .8 }); ev(tb(HIT.formula2), 'letter', { d: 1.2, v: .1 });
  // FIG. 2 struck through, FIG. 3 lettered; colours in every beam; the detector rubbed out; the prism; four answers
  ev(tb(HIT.strike), 'strike', { v: .6, pan: -.3 }); ev(tb(HIT.rename), 'letter', { d: .9, v: .3, pan: -.3 });
  for (let j = 0; j < 4; j++) ev(tb(HIT.waves) + j * T(.5), 'shimmer', { d: T(1.5), v: .25, f: [1, 1.26, 1.5, 1.89][j], pan: -.3 + j * .2 });
  ev(tb(HIT.lamLab), 'letter', { d: .8, v: .1, pan: .5 });
  ev(tb(HIT.erase), 'erase', { d: T(.9), v: .5 }); ev(tb(HIT.prism), 'pen', { d: T(.9), v: .5 }); ev(tb(HIT.prism + .9), 'glass', { v: .5 });
  for (let j = 0; j < 4; j++) ev(tb(HIT.outs) + j * T(.3), 'pen', { d: .25, v: .3, pan: -.45 + j * .3 });
  for (let j = 0; j < 4; j++) ev(tb(HIT.dets) + j * T(.3), 'compass', { d: .12, v: .3, pan: -.45 + j * .3 });
  ev(tb(HIT.prismLab), 'letter', { d: .7, v: .1, pan: .4 }); ev(tb(HIT.answers), 'letter', { d: 1, v: .12 });
  // the one real thing: every source at once; four colours travel together, the prism fans them out, four detectors light on the downbeat
  ev(tb(HIT.fire2), 'lamp', { v: .8 }); ev(tb(HIT.travel), 'shine', { d: T(HIT.kick) - T(HIT.travel) + .4, v: 1 });
  ev(tb(HIT.fan), 'fan', { d: T(2), v: .7 });
  for (let j = 0; j < 4; j++) ev(tb(HIT.kick) + j * .02, 'detect', { v: .55, pan: -.45 + j * .3 });
  ev(tb(HIT.kick), 'puff', { v: .7 }); ev(tb(HIT.settle), 'puff', { v: .3 });
  // FIG. 4: the package, six chips; labels
  ev(tb(HIT.pkg), 'pen', { d: T(1.2), v: .5, pan: -.3 }); ev(tb(HIT.chiplets), 'stitchrun', { d: T(2.2), v: .35, pan: -.3 });
  ev(tb(HIT.lmLab), 'letter', { d: .9, v: .12, pan: -.3 });
  // silence: the bar drawn with the pen alone; the turn: the compute part rubbed away, the wait hatched, the dimension; the conversions
  ev(tb(HIT.bar), 'pen', { d: T(1.3), v: .5, pan: .1 }); ev(tb(HIT.bar + 1.6), 'pen', { d: T(.8), v: .4, pan: .2 });
  ev(tb(HIT.barLab), 'letter', { d: .7, v: .08, pan: .3 });
  ev(tb(HIT.shrink), 'erase', { d: T(2), v: .45, pan: -.2 }); ev(tb(HIT.infLab), 'letter', { d: .8, v: .08, pan: -.2 });
  ev(tb(HIT.twoX), 'pen', { d: T(1), v: .4 }); ev(tb(HIT.twoX + .6), 'letter', { d: .7, v: .14 });
  ev(tb(HIT.wait), 'hatch', { d: T(1.5), v: .14 }); for (let k = 0; k < 6; k++) ev(tb(HIT.wait) + k * T(.75), 'tick', { v: .35, pan: .3 });   // the machine waiting
  for (let k = 0; k < 5; k++) ev(tb(HIT.conv) + k * T(.45), 'pen', { d: .25, v: .35, pan: -.5 + k * .25 });
  HIT.flash.forEach((b, k) => ev(tb(b), 'zapdown', { d: .5, v: .5, pan: k ? .25 : -.25 })); ev(tb(HIT.convLab + .6), 'letter', { d: .9, v: .1 });
  // silence: the switch chip drawn (its pen runs over the cut: L-cut); FIG. 5
  ev(tb(HIT.chip), 'pen', { d: T(1.6), v: .5, pan: .1 }); ev(tb(HIT.chip + 1.7), 'hatch', { d: T(.9), v: .2 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.modules) + k * T(.25), 'clack', { v: .3, pan: -.6 });
  ev(tb(HIT.traces), 'pen', { d: T(1.5), v: .4, pan: -.3 });
  ev(tb(HIT.fibers), 'pen', { d: T(1.2), v: .35, pan: -.6 }); ev(tb(HIT.pulses), 'pulses', { d: T(HIT.cpo + 2) - T(HIT.pulses), v: .5, rate: 3 });
  ev(tb(HIT.copper), 'buzz', { d: T(4.5), v: .45 }); ev(tb(HIT.copperLab), 'letter', { d: .8, v: .08, pan: -.4 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.cpo) + k * T(.3), 'slide', { d: T(.6), v: .3, pan: -.5 + k * .1 });
  for (let k = 0; k < 6; k++) ev(tb(HIT.cpo + .6) + k * T(.3), 'clack', { v: .4, pan: -.2 });
  ev(tb(HIT.cpo + 2), 'pulses', { d: T(HIT.crane) - T(HIT.cpo + 2), v: .55, rate: 7 });
  ev(tb(HIT.short), 'pen', { d: .3, v: .4 }); ev(tb(HIT.short + .5), 'letter', { d: .7, v: .1 }); ev(tb(HIT.nv), 'letter', { d: .9, v: .1 });
  // the fibre carries the answer up the sheet; the answer lettered with the voice; the seal
  ev(tb(HIT.crane), 'rise', { d: T(HIT.answer) - T(HIT.crane), v: .8 });
  ev(tb(HIT.answer), 'letter', { d: d('L21'), v: .08, pan: -.3 });
  ev(tb(HIT.stamp) - .2, 'stampair'); ev(tb(HIT.stamp), 'stamp');
  // end card
  ev(tb(END + .3), 'letter', { d: 1.2, v: .8 }); ev(tb(END + .6), 'letter', { d: 2.4, v: .5 }); ev(DUR - .9, 'cap');
  // room tone (not in the silences; it comes up with the lights)
  ev(T(HIT.lights), 'room', { d: T(SEC.sil1[0]) - T(HIT.lights) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0]) - T(SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
  EV.sort((a, b) => a.t - b.t);
}

// ——— the film ———
export function renderFilm(t, opt = {}) {
  const c = opt.cam || (opt.poster ? { x: 905, y: 3150, z: 1.25 } : camAt(t));   // the poster: the colours sorted by the prism, room for the title card above
  const ts = T(HIT.stamp), bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  header(t, T(HIT.header - .25), (DURS.L3 || 1.6) * .75);      // lettered a little ahead of the voice, so it can be read before the cut
  answer(t, T(HIT.answer), (DURS.L21 || 2.9) * .7);
  notes(VO.map(v => [lineText(v.id), clamp((t - T(v.b) - .2) / 1.4)]), 1);
  sources(SOURCES.map(s => sb(t, s.b, s.b + 2)), 1);
  titleBlock({ u: 1, title: sb(t, END + .3, END + 2.3), refs: sb(t, END + .1, END + 1.3) });
  // FIG. 1: the beam in the dark
  const dark = 1 - eio(sb(t, HIT.lights, HIT.lights + 2.5));
  drawFig1({ title: sb(t, HIT.fig1, HIT.fig1 + .8), src: Math.max(.0001, sb(t, -.5, .3)), fire: sb(t, HIT.fire, HIT.det), axis: sb(t, HIT.fig1, HIT.fig1 + 1),
    labIn: sb(t, HIT.labIn, HIT.labIn + .8), labW: sb(t, HIT.labW, HIT.labW + .8), labOut: sb(t, HIT.labOut, HIT.labOut + .8), formula: sb(t, HIT.formula, HIT.formula + 1.2),
    glow: dark, lit: t >= T(HIT.det) ? 1 - .6 * eio(sb(t, HIT.det, HIT.det + 3)) : 0 });
  // FIG. 2 → FIG. 3, and the one real thing
  const real = t >= T(HIT.fire2) ? eio(sb(t, HIT.fire2, HIT.travel + 1)) * (1 - eio(sb(t, HIT.settle, HIT.settle + 2))) : 0;
  const ph = t >= T(HIT.waves) ? (t - T(HIT.waves)) * (t >= T(HIT.fire2) && t < T(HIT.settle + 2) ? 3.2 : .6) : 0;
  drawFig2({ t, title: sb(t, HIT.fig2, HIT.fig2 + .8), strike: sb(t, HIT.strike, HIT.strike + .5), rename: sb(t, HIT.rename, HIT.rename + 1.2),
    src: sb(t, HIT.fig2, HIT.fig2 + 1), rays: sb(t, HIT.rays, HIT.rays + 1.2), filters: sb(t, HIT.filters, HIT.filters + 1), lens: sb(t, HIT.lens, HIT.lens + 1), det: sb(t, HIT.det2, HIT.det2 + .5),
    labIn: sb(t, HIT.labIn2, HIT.labIn2 + 1), labW: sb(t, HIT.labW2, HIT.labW2 + 1), conv: sb(t, HIT.converge, HIT.converge + 2), sumLab: sb(t, HIT.sumLab, HIT.sumLab + 1.2),
    eq: sb(t, HIT.formula2, HIT.formula2 + 1.2), run: t >= T(HIT.run) && t < T(HIT.run + 2) ? sb(t, HIT.run, HIT.run + 1.5) : -1,
    waves: sb(t, HIT.waves, HIT.waves + 2), ph, lamLab: sb(t, HIT.lamLab, HIT.lamLab + 1), erase: sb(t, HIT.erase, HIT.erase + .9), prism: sb(t, HIT.prism, HIT.prism + .9),
    outs: sb(t, HIT.outs, HIT.outs + 1.2), dets: sb(t, HIT.dets, HIT.dets + 1.2), prismLab: sb(t, HIT.prismLab, HIT.prismLab + 1), answers: sb(t, HIT.answers, HIT.answers + 1.2),
    real: opt.poster ? 1 : real, fan: t >= T(HIT.fire2) ? sb(t, HIT.fan, HIT.fan + 2) : 1, kick: opt.poster ? 1 : t >= T(HIT.kick) ? eo(sb(t, HIT.kick, HIT.kick + .3)) : 0, settle: opt.poster ? 0 : sb(t, HIT.settle, HIT.settle + 2) });
  // FIG. 4
  drawFig4({ title: sb(t, HIT.fig4, HIT.fig4 + .8), pkg: sb(t, HIT.pkg, HIT.pkg + 1.2), chiplets: sb(t, HIT.chiplets, HIT.chiplets + 2.2), lm: sb(t, HIT.lmLab, HIT.lmLab + 1.2),
    bar: sb(t, HIT.bar, HIT.bar + 2.4), barLab: sb(t, HIT.barLab, HIT.barLab + 1), shrink: sb(t, HIT.shrink, HIT.shrink + 2), infLab: sb(t, HIT.infLab, HIT.infLab + 1), two: sb(t, HIT.twoX, HIT.twoX + 1.4),
    wait: sb(t, HIT.wait, HIT.wait + 1.5), conv: sb(t, HIT.conv, HIT.conv + 2.2), convLab: sb(t, HIT.convLab, HIT.convLab + 1.2),
    flash: HIT.flash.reduce((a, b) => Math.max(a, t >= T(b) ? 1 - sb(t, b, b + 1.5) : 0), 0) });
  // FIG. 5
  drawFig5({ title: sb(t, HIT.fig5, HIT.fig5 + .8), board: sb(t, HIT.fig5, HIT.fig5 + .6), chip: sb(t, HIT.chip, HIT.chip + 1.6), lab: sb(t, HIT.modules, HIT.modules + 1),
    mods: sb(t, HIT.modules, HIT.modules + 1.6), traces: sb(t, HIT.traces, HIT.traces + 1.5), fibers: sb(t, HIT.fibers, HIT.fibers + 1.2), fibLab: sb(t, HIT.fibers + .8, HIT.fibers + 1.8),
    pulses: t >= T(HIT.pulses) ? (t - T(HIT.pulses)) * (t >= T(HIT.cpo + 2) ? 1.6 : .7) : -1, copper: t >= T(HIT.copper) ? sb(t, HIT.copper, HIT.copper + 1) : 0, copperLab: sb(t, HIT.copperLab, HIT.copperLab + 1.2),
    cpo: sb(t, HIT.cpo, HIT.cpo + 2.2), cpoLab: sb(t, HIT.cpo + 2.2, HIT.cpo + 3.4), short: sb(t, HIT.short, HIT.short + 1.4), nv: sb(t, HIT.nv, HIT.nv + 1.2) });
  // the fibre up to the answer
  drawFiberUp({ u: sb(t, HIT.crane - .5, HIT.crane + 6.5), pulse: t >= T(HIT.crane) && t < T(HIT.answer + 1) ? sb(t, HIT.crane, HIT.answer) : -1 });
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
  // the film opens in the dark (where AI-04 ended): the lines glow faintly until the first multiplication lands, then the lights come up
  return { cam: c, sheet: [SW, SH], seed: 23, wetBlur: 1, dim: opt.poster ? 0 : .85 * dark, fade: clamp((t - (DUR - .5)) / .5) };
}
// the NOTE number matches the line's place in the GENERAL NOTES column (two fixed notes first)
const noteNo = id => 3 + VO.findIndex(v => v.id === id);
let LINES = {};
export function setLines(l) { LINES = Object.fromEntries(l.map(x => [x.id, x.text])); }
const lineText = id => LINES[id] || '';
