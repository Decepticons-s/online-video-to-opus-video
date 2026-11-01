// The whole film on one sheet: cameras, drawing states, the systolic heart, subtitles and sound events, all from story.js (96 BPM grid).
import { W, H, g, f, ov, setCam, clear, proj, nibs, line, text, LW, FONT, rect, circ, S, cam, TXT, at, place, toSheet } from './draw.js';
import { drawGPU, drawScreen, qBalloon, drawMenu, drawLedger, drawTPU, drawFeed, heart, TP, CORES, GP, FEED_Y } from './chips.js';
import { SW, SH, border, header, stamp, stampBox, notes, revTable, titleBlock, chain, codeSheets, subtitle } from './sheet.js';
import { BEAT, T, DUR, VO, HIT, HB, SEC, STAMP } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const ei = t => Math.pow(clamp(t), 3);
const sb = (t, a, b) => clamp((t - T(a)) / (T(b) - T(a)));          // 0→1 between two beats
export { DUR };

// ——— monotone camera tracks; hard cuts between segments ———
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
  gpu: place(410, 510),       // FIG. 1 with FIG. 1a (the screen) and the question balloon, under the question
  menu: place(-200, 1440),    // the menu card, under the GPU's right half
  ledger: place(-2250, 2570), // FIG. 2a, the 2013 sum (the revision table beside it)
  tpu: place(-1410, 2640),    // FIG. 2 and the feed line
  code: place(-590, -590),    // the code sheets, piling up beside the GPU (under the screen)
};
const K = (p, x, y, z) => { const [gx, gy] = toSheet(PL[p], x, y); return [gx, gy, z]; };
const ONE = [1260, 1920, .5];                                         // the opening framing: the question and FIG. 1
const CAMS = [
  [0, trk([[0, ONE], [8, [1262, 1915, .505]]])],                                                            // 1 hook: slow push
  [8, trk([[8, K('gpu', 800, 950, .95)], [12, K('gpu', 802, 955, .955)]])],                                // 2 FIG. 1a
  [12, trk([[12, K('gpu', 1000, 1080, 2.6)], [19.5, K('gpu', 1050, 1086, 2.5)], [21.2, [1520, 1950, .6]], [27.5, [1530, 1960, .61]],   // 3–4 chefs, pull back to the menu
    [29, K('ledger', 3150, 600, .7)], [39.5, K('ledger', 3150, 605, .72)], [41, K('tpu', 2980, 1560, .85)], [45, K('tpu', 3240, 1560, .85)], [46.6, K('tpu', 3110, 1440, .85)], [49, K('tpu', 3110, 1440, .855)]])],   // 5 tilt, 6 tilt + track, 7 hold
  [49, trk([[49, K('tpu', 3130, 1225, 1.32)], [59, K('tpu', 3128, 1228, 1.36)], [60.6, K('tpu', 3110, 1250, 1.2)], [66, K('tpu', 3100, 1240, 1.33)], [67.5, K('tpu', 3100, 1290, 1.23)], [70, K('tpu', 3100, 1300, 1.2)], [72, K('tpu', 2910, 1330, .72)], [76, K('tpu', 2912, 1330, .72)],   // 8–11
    [77.5, [2310, 3088, .9]], [99, [2310, 3090, .93]], [100.5, [1500, 3700, .44]], [106.5, [1500, 3705, .44]], [108.5, K('code', 1150, 2420, .9)], [115, K('code', 1150, 2420, .91)],   // 12 revisions, 13 the share, the code
    [118, ONE], [125, [1270, 1900, .52]], [130, [SW / 2, SH / 2, 1920 / SH]], [132, [SW / 2, SH / 2, 1920 / SH]]])],   // 14–16 back to the question; the stamp; the whole sheet
  [132, trk([[132, [2210, 5200, .8]], [142.4, [2210, 5204, .82]]])],                                     // 17 end card: the title block, the desk under it
];
function camAt(t) { let c = CAMS[0][1]; for (const [b, fn] of CAMS) if (t >= T(b)) c = fn; return c(t); }

// ——— narration cues (from tools/story.mjs) ———
let CUES = [];
export function setCues(c) { CUES = c; }
const NOTE_IDS = VO.filter(v => v.id !== 'L6').map(v => v.id);

// ——— sound events ———
export const EV = [];
function ev(t, type, o = {}) { EV.push({ t: +t.toFixed(3), type, ...o }); }
(function buildEV() {
  const tb = b => T(b);
  // hook: centre lines, the outline, the header lettering, the balloon
  ev(0, 'pen', { d: .5, v: 1, pan: -.3 }); ev(.12, 'pen', { d: .45, v: .7, pan: -.2 });
  ev(tb(.5), 'pen', { d: .9, v: .8, pan: -.25 }); ev(tb(1), 'pen', { d: .8, v: .7 }); ev(tb(1.5), 'pen', { d: .9, v: .6, pan: -.35 });
  ev(tb(2), 'hatch', { d: .9, pan: -.3 }); ev(tb(3), 'letter', { d: 1.6, v: .45, pan: -.2 });
  ev(tb(.7), 'letter', { d: 2.5, v: .8, pan: -.1 });
  ev(tb(3.5), 'letter', { d: .6, v: .6 }); ev(tb(4.5), 'compass', { d: .5 }); ev(tb(4.6), 'pen', { d: .35, v: .5 });
  // FIG. 1a
  ev(tb(8), 'pen', { d: .9, v: .8, pan: -.4 }); ev(tb(8), 'letter', { d: .4, v: .6, pan: -.4 }); ev(tb(8.5), 'pen', { d: .7, v: .7, pan: -.3 }); ev(tb(9), 'pen', { d: .8, v: .6, pan: -.4 });
  ev(tb(9.5), 'hatch', { d: 1.5, v: .7, pan: -.4 });
  // the cut through the die, the chefs running to the fridge
  ev(tb(12), 'section', { d: .6 });
  for (let i = 0; i < 26; i++) { const tt = tb(13) + i * .17 + .05 * Math.sin(i * 7.1); ev(tt, 'clack', { v: .25 + .2 * ((i * 7) % 5) / 5, pan: ((i * 5) % 9) / 9 - .5 }); }
  ev(tb(19.5), 'whoosh', { v: .35 });
  // the order slip, the flip wave, the counter
  ev(tb(19.25), 'slide', { d: .6 }); ev(tb(21.5), 'letter', { d: .8, v: .3, pan: .4 });
  ev(tb(22), 'flip', { d: 1.2 }); ev(tb(24), 'tick', { v: .5, pan: .45 });   // one soft riffle for the wave; the counter rolls quietly under the voice
  // ledger: plans, mic, the copy
  ev(tb(28.5), 'pen', { d: .8, v: .8, pan: .2 }); ev(tb(29.5), 'pen', { d: .7, v: .7, pan: .1 }); ev(tb(30), 'hatch', { d: .9, v: .6, pan: .1 }); ev(tb(30.5), 'pen', { d: 1.2, v: .6, pan: .1 });
  ev(tb(29), 'letter', { d: 1.0, v: .55 }); ev(tb(32), 'pen', { d: .6, v: .6, pan: -.4 }); ev(tb(32.6), 'letter', { d: .9, v: .55, pan: -.4 });
  ev(tb(34), 'rustle', { d: 1.2, pan: .5 }); ev(tb(36.3), 'pen', { d: .6, v: .7, pan: .5 }); ev(tb(37), 'letter', { d: .3, v: .5 });   // clear of the "f" in 翻倍
  // FIG. 2 and the dimension that counts months
  ev(tb(40), 'pen', { d: .8, v: .8 }); ev(tb(40.4), 'pen', { d: 1.0, v: .8 }); ev(tb(41), 'pen', { d: .9, v: .7 }); ev(tb(41.6), 'hatch', { d: .8, v: .6, pan: -.3 }); ev(tb(42), 'pen', { d: 1.2, v: .6 });
  for (let i = 0; i < 15; i++) ev(T(41.5) + i * (T(44.5) - T(41.5)) / 14, 'tick', { v: .5 + .03 * i, pan: -.4 + .055 * i });
  ev(tb(43), 'letter', { d: .9, v: .6 }); ev(tb(43.5), 'letter', { d: .9, v: .45, pan: -.2 });
  // silence 1: only the pen ruling one line
  ev(tb(47), 'pen', { d: T(48.5) - T(47), v: .9 });
  // the array drawn on the heartbeats
  ev(tb(49), 'pen', { d: .5, v: .9 }); ev(tb(49.2), 'hatch', { d: .9, v: .8 }); ev(tb(51), 'hatch', { d: .9, v: .8 });
  for (let i = 0; i < 20; i++) ev(T(53) + i * .036, 'dot', { v: .45, pan: -.4 + i * .04 });
  ev(tb(53.3), 'letter', { d: .8, v: .55 }); ev(tb(53.5), 'pen', { d: .5, v: .4 });
  for (const b of [55, 57, 59, 61, 63, 65, 67, 69]) for (let i = 0; i < 8; i++) ev(T(b) + i * .045, 'dot', { v: .3 * (b >= 59 && b < 66 ? .6 : 1), pan: -.5 + i * .12 });
  ev(tb(59), 'puff', { v: .9 }); ev(tb(59) + .1, 'swell', { d: 1.6 });
  ev(tb(69.5), 'puff', { v: .5 });
  // only one thing: the triangle bounces off
  ev(tb(71.5), 'pen', { d: .5, v: .5, pan: -.5 }); ev(tb(73), 'thunk'); ev(tb(74.4), 'drop', { v: .7, pan: -.5 });
  // revisions
  for (const b of [HIT.revA, HIT.revB, HIT.revC]) { ev(tb(b + 1), 'pen', { d: .45, v: .8, pan: .5 }); ev(tb(b + 1) + .3, 'letter', { d: 1.3, v: .7, pan: .5 }); ev(tb(b + 1) + 1.0, 'letter', { d: .6, v: .55, pan: .6 }); }   // a beat after each line starts
  // the share chain and the code sheets
  ev(tb(100), 'pen', { d: 1.6, v: .9, pan: -.1 }); ev(tb(102), 'letter', { d: .8, v: .7, pan: -.2 }); ev(tb(103), 'letter', { d: .6, v: .6, pan: .4 }); ev(tb(103.5), 'letter', { d: 1.6, v: .5, pan: -.3 });
  for (const b of HIT.sheets) ev(tb(b), 'rustle', { d: .55, pan: -.3 });
  ev(tb(109), 'letter', { d: 1.2, v: .55, pan: -.1 });
  ev(tb(112.5) + .2, 'rustle', { d: 1.6, v: .5, pan: -.2 });              // runs over the cut into the silence (L-cut)
  // the answer
  ev(tb(122) - .2, 'stampair'); ev(tb(122), 'stamp');
  ev(tb(125), 'whoosh', { v: .25 });
  // end card
  ev(tb(132.3), 'letter', { d: 1.0, v: .8 }); ev(tb(132.5), 'letter', { d: 2.2, v: .5 }); ev(DUR - .9, 'cap');
  // room tone (not in the silences)
  ev(0, 'room', { d: T(SEC.sil1[0]) }); ev(T(SEC.sil1[1]), 'room', { d: T(SEC.sil2[0]) - T(SEC.sil1[1]) }); ev(T(SEC.sil2[1]), 'room', { d: DUR - T(SEC.sil2[1]) });
  for (const v of VO) ev(T(v.b), 'vo', { id: v.id });
})();

// ——— the film ———
const DATA_W = [55, 57, 59, 61, 63, 65, 67, 69];   // a data wave on each heartbeat
export function renderFilm(t, opt = {}) {
  const pc = K('tpu', 3100, 1200, .9), c = opt.cam || (opt.poster ? { x: pc[0], y: pc[1], z: pc[2] } : camAt(t));   // the poster frames the living array, the title card above it
  // a small bump when the stamp lands
  const ts = T(HIT.stamp), bump = t > ts && t < ts + .32 ? Math.sin((t - ts) * 70) * 6 * (1 - (t - ts) / .32) : 0;
  setCam({ x: c.x, y: c.y + bump / c.z, z: c.z, r: 0 });
  clear(); proj.k = 0;
  border(1);
  // header: lettered with the question
  header(sb(t, .7, 4.8), sb(t, 4.6, 5.4));
  // notes column, revisions, title block (printed sheet furniture + what gets written in)
  const noteList = NOTE_IDS.map(id => { const cu = CUES.find(q => q.id === id); return [cu ? cu.text.replace('\n', '') : '', cu ? clamp((t - cu.t0 - .2) / 1.2) : 0]; }).filter(n => n[0]);
  notes(noteList, 1);
  revTable([sb(t, HIT.revA + 1, HIT.revA + 3.5), sb(t, HIT.revB + 1, HIT.revB + 3.5), sb(t, HIT.revC + 1, HIT.revC + 3.5)], 1);
  titleBlock({ u: 1, title: sb(t, 132.3, 134), refs: sb(t, 132.4, 134) });
  // FIG. 1
  const chefY = t < T(12) ? -1e9 : lerp(990, 1650, eio(sb(t, 12, 13)));
  at(PL.gpu, () => drawGPU({ cl: sb(t, 0, .8), pk: sb(t, .5, 2), hbm: sb(t, 1.5, 3), die: sb(t, 1, 2.5), sm: sb(t, 2, 4), core: sb(t, 3, 6.5), lab: sb(t, 2.6, 3.6), memLab: sb(t, 4, 5),
    chefY, t, flip: t < T(22) ? -1e9 : lerp(820, 1700, sb(t, 22, 24)), trips: t < T(13) ? 0 : 1 }));
  at(PL.gpu, () => { drawScreen({ u: sb(t, 8, 10), arrow: sb(t, 8.5, 9.5), lab: sb(t, 8, 8.6), px: sb(t, 9.5, 12) }); qBalloon(sb(t, 4.5, 5.3)); });
  at(PL.menu, () => drawMenu({ a: sb(t, 19.25, 20.25), ut: sb(t, 21.5, 22.3), count: t < T(23) ? 0 : t >= T(24) ? 1 : sb(t, 23, 24) * .999 }));
  // FIG. 2a
  at(PL.ledger, () => drawLedger({ p1: sb(t, 28.5, 32), mic: sb(t, 32, 33.5), ghost: sb(t, 34, 36.3), solid: sb(t, 36.3, 37.3), twice: sb(t, 37, 38), lab: sb(t, 29, 30) }));
  // FIG. 2 and its array
  const lift = t < T(59) ? 0 : t < T(69) ? eio(sb(t, 59, 60.6)) : 1 - eio(sb(t, 69, 71));
  const pulse = heart(t, HB, BEAT);
  const waves = DATA_W.filter(b => t >= T(b) && t < T(b) + 1.6).map(b => -2 + (t - T(b)) * 24);
  const cnt = t < T(41.5) ? 0 : 1 + 14 * sb(t, 41.5, 44.5);
  at(PL.tpu, () => drawTPU({ cl: sb(t, 40, 40.8), pk: sb(t, 40.3, 41.8), die: sb(t, 40.8, 42), parts: sb(t, 41.5, 44), partLab: sb(t, 43.5, 45), lab: sb(t, 42.5, 43.5), arrFrame: sb(t, 43, 44.5),
    months: { u: sb(t, 41, 42), n: cnt >= 15 ? 15 : cnt }, rule: sb(t, 47, 48.5),
    grid: t < T(49) ? null : { o: sb(t, 49, 49.6), h: sb(t, 49.2, 50.5), v: sb(t, 51, 52.3), sym: sb(t, 53, 54.2), lab: sb(t, 53.3, 54.3) },
    wload: sb(t, 53.5, 54.5), waves, data: waves, rip: HB.filter(b => b >= 59 && b < 69).map(b => (t - T(b)) / 1.5), psum: sb(t, 66, 67) * (1 - sb(t, 70, 71)), acc: sb(t, 66, 70), lift, pulse: lift > 0 ? pulse : pulse * .6, t }));
  // the feed and the bounce
  at(PL.tpu, () => drawFeed(feedAt(t)));
  // the share chain and the code sheets
  chain({ u: sb(t, 100, 102.5), l86: t >= T(102) ? 1 : 0, l14: t >= T(103) ? 1 : 0, src: sb(t, 103.5, 105) });
  at(PL.code, () => codeSheets({ k: HIT.sheets.map(b => sb(t, b, b + 1)), lab: sb(t, 109, 110) }));
  // the stamp
  if (t >= ts) { stamp(1, 1 + .08 * (1 - eo((t - ts) / .12))); const b = stampBox(); if (b.x0 >= 0 && b.x1 <= W && b.y0 >= 0 && b.y1 <= H) TXT.push({ id: 'stamp', text: STAMP.join(' '), ...b }); }
  nibs(1);
  // NOTE boxes
  if (!opt.nosub) CUES.forEach((q, i) => {
    const v = VO.find(x => x.id === q.id); if (!v || !v.box) return;
    const nx = CUES[i + 1], nv = nx && VO.find(x => x.id === nx.id), same = nv && nv.box && nv.box[0] === v.box[0] && nv.box[1] === v.box[1];
    if (t < q.t0 - .05 || t > q.t1 + .2 || (same && t >= nx.t0 - .05)) return;
    const a = clamp((t - q.t0 + .05) / .2) * (same ? 1 : 1 - clamp((t - q.t1) / .2));
    subtitle(i + 3, q.text, clamp((t - q.t0) / .35), a, v.box[0], v.box[1], v.w || 700);   // numbered like the 说明 column (two fixed notes first)
  });
  return { cam: c, sheet: [SW, SH], seed: 11, wetBlur: 1, fade: clamp((t - (DUR - .5)) / .5) };
}
// dishes on the feed line: two ×+ go in, the triangle hits the package edge and falls off along a dashed arc
function feedAt(t) {
  const a = sb(t, 71.5, 72.5) * (1 - sb(t, 76, 77)); if (a <= 0) return { a: 0 };
  const v = 300, x0 = TP.pk[0] - 6, items = [];
  for (const [b, kind] of [[72, 'mac'], [72.5, 'mac'], [73, 'tri']]) {
    const th = T(b), x = x0 - (th - t) * v;
    if (kind === 'mac') { items.push({ kind, x: Math.max(2180, x), gone: x > x0 - 10 || x < 2180 }); continue; }
    const y0 = FEED_Y - 26;
    if (t < th) { items.push({ kind, x: Math.max(2160, x - 15), y: y0, gone: x < 2160 }); continue; }
    const k = clamp((t - th) / (T(74.4) - th)), bx = x0 - 15 - 200 * k, by = y0 + 520 * k * k - 160 * k;
    const trail = []; for (let i = 0; i <= 20; i++) { const kk = k * i / 20; trail.push([x0 - 15 - 200 * kk, y0 + 520 * kk * kk - 160 * kk]); }
    items.push({ kind, x: bx, y: by, rot: -k * 4.2, trail, gone: k >= 1 && t > T(75.5) });
  }
  return { a, items };
}
