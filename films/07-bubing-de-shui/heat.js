// The figures of AI-07, drawn on the portrait sheet (3000 × 5600): FIG. 1 (a dial on a warm pipe, unnumbered on the sheet: it is the hook), FIG. 2 (one rack
// = sixty kettles), FIG. 3 (a liter of air and a liter of water, dots to scale), FIG. 4 (the cold plate in section; channels cut into the chip),
// FIG. 5 (temperature as a staircase: heat rolls from the chip to the water to the outdoors; chilled water makes a pit).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow } from './draw.js';
import { vis } from './sheet.js';
import { LABELS as L, BEAT } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => u > 0 && text(s, x, y, { size: 40, u, nib: u < 1, read: u >= 1 ? s : false, ...o });
const title = (s, x, y, u) => text(s, x, y, { size: 40, u, nib: false, read: u >= 1 ? s : false });
const wave = (x, y, h, t, k, v, u = 1) => { const p = []; for (let q = 0; q <= 24; q++) { const s = q / 24; p.push([x + Math.sin(s * 8 - t * 3 + k) * 10 * (.4 + s), y - s * h]); } line(p, { w: LW.det, v, u, nib: false }); };

// ——— FIG. 1: the dial ———
export const F1 = { x: 760, y: 1720, r: 330 };
const ang = T => (135 + T * 2.7) * Math.PI / 180;
// o: {t, T, bath, pipe, chip}
export function drawFig1(o) {
  if (!vis(150, 1200, 1560, 2500)) return;
  const { x, y, r } = F1, P = (T, q) => [x + Math.cos(ang(T)) * q, y + Math.sin(ang(T)) * q];
  // the pipe under it: water running to the chip
  const y0 = 2150, y1 = 2250;
  line([[200, y0], [1130, y0]], { w: LW.out, nib: false }); line([[200, y1], [1130, y1]], { w: LW.out, nib: false });
  for (let k = 0; k < 4; k++) line([[200, y0 + 20 + k * 20], [1130, y0 + 20 + k * 20]], { w: LW.det, nib: false, dash: [46, 34], dashOff: -(o.t * 210 + k * 37), cap: 'butt', v: .8 });
  const stem = rect(x - 34, y + r, x + 34, y0); knock(stem); line(stem, { w: LW.out, closed: true, nib: false }); hatch(stem, { sp: 12, v: .5 });
  if ((o.chip ?? 0) > 0) { const c = rect(1130, 2050, 1430, 2350); knock(c); line(c, { w: LW.out, closed: true, u: o.chip, nib: false }); if (o.chip >= 1) { hatch(rect(1150, 2070, 1410, 2330), { sp: 16, v: .3 }); knock(rect(1160, 2160, 1400, 2240)); for (let k = 0; k < 7; k++) { line([[1160 + k * 40, 2350], [1160 + k * 40, 2374]], { w: LW.det, nib: false }); line([[1160 + k * 40, 2050], [1160 + k * 40, 2026]], { w: LW.det, nib: false }); } } lab(L.aichip, 1280, 2218, o.chip, { size: 50, align: 'center', nib: false }); }
  const c = circ(x, y, r, 96); knock(c); line(c, { w: LW.out * 1.4, closed: true, nib: false }); line(circ(x, y, r - 18, 96), { w: LW.hair, closed: true, nib: false });
  for (let T = 0; T <= 100; T += 2) line([P(T, r - 34), P(T, r - (T % 10 ? 50 : 70))], { w: T % 10 ? LW.hair : LW.det, nib: false });
  for (let T = 0; T <= 100; T += 20) { const p = P(T, r - 104); text(String(T), p[0], p[1] + 14, { size: 40, align: 'center', font: FONT.latin }); }
  if ((o.bath ?? 0) > 0) { line(circ(x, y, r + 16, 12, ang(38), ang(40)), { w: LW.out * 2.4, nib: false }); line([P(39, r + 22), P(39, r + 66)], { w: LW.hair, u: o.bath, nib: false }); const p = P(39, r + 78); lab(L.bath, p[0] + 10, p[1] - 4, o.bath, { size: 50, align: 'right' }); }
  text(Math.round(o.T) + '°C', x, y + 170, { size: 92, align: 'center', font: FONT.latin, read: Math.abs(o.T - 45) < .3 ? '45°C' : false });
  const tip = P(o.T, r - 62), bk = P(o.T, -54); line([bk, tip], { w: LW.out * 2.2, nib: false }); const h = circ(x, y, 20, 32); fillV(h, 1);
  for (let k = 0; k < 5; k++) wave(270 + k * 74, 2126, 120, o.t, k * 1.3, .7);
}

// ——— FIG. 2: one rack, sixty kettles ———
function kettle(x, y, on, t, k) {
  line([[x + 6, y + 48], [x + 12, y + 6], [x + 50, y + 6], [x + 58, y + 48]], { w: LW.det, closed: true, nib: false, v: .55 + .45 * on });
  line([[x + 10, y + 22], [x - 6, y + 10]], { w: LW.det, nib: false, v: .55 + .45 * on }); line([[x + 50, y + 10], [x + 72, y + 14], [x + 70, y + 40], [x + 56, y + 40]], { w: LW.thin, nib: false, v: .55 + .45 * on });
  if (on > 0) { fillV([[x + 7, y + 47], [x + 9, y + 30], [x + 55, y + 30], [x + 57, y + 47]], .45 * on); wave(x + 30, y + 2, 20, t * 1.6, k, .8 * on); }
}
// o: {t, title, rack, rackLab, kettles, kettleLab}
export function drawFig2(o) {
  if (!vis(250, 2430, 1500, 3480)) return;
  title(L.fig2, 340, 2480, o.title ?? 0);
  const u = o.rack ?? 0, r = rect(345, 2640, 670, 3340);
  if (u > 0) { knock(r); line(r, { w: LW.out * 1.2, closed: true, u, nib: false });
    for (let k = 0; k < 18; k++) { const uk = stag(u, k, 18, .3), y = 2660 + k * 37; if (uk > 0) { const q = rect(362, y, 653, y + 28); line(q, { w: LW.thin, closed: true, u: uk, nib: false }); if (uk >= 1) { fillV(rect(364, y + 2, 651, y + 26), .12 + .1 * Math.sin(o.t * 5 + k)); for (let j = 0; j < 4; j++) line(rect(420 + j * 58, y + 6, 456 + j * 58, y + 22), { w: LW.hair, closed: true, nib: false }); } } }
    if (u >= 1) for (let k = 0; k < 5; k++) wave(385 + k * 62, 2628, 90, o.t, k, .75); }
  lab(L.rack, 340, 3416, o.rackLab ?? 0, { size: 44 });
  const uk = o.kettles ?? 0; if (uk > 0) for (let i = 0; i < 60; i++) { const a = stag(uk, i, 60, .06); if (a > 0) kettle(766 + (i % 6) * 112, 2662 + Math.floor(i / 6) * 68, a, o.t, i); }
  lab(L.kettles, 766, 3416, o.kettleLab ?? 0, { size: 44 });
}

// ——— FIG. 3: a liter of air, a liter of water; one dot = the same heat ———
// o: {t, title, wind, airLab, dots, same, times}
export function drawFig3(o) {
  if (!vis(250, 3530, 1500, 4620)) return;
  title(L.fig3, 340, 3580, o.title ?? 0);
  const A = rect(345, 3700, 855, 4360), B = rect(908, 3700, 1418, 4360), uw = o.wind ?? 0;
  line(A, { w: LW.out, closed: true, u: uw * 1.5, nib: false });
  if (uw > 0) for (let k = 0; k < 8; k++) { const y = 3745 + k * 82, p = []; for (let q = 0; q <= 30; q++) p.push([355 + q * 16.3, y + Math.sin(q * .42 + k - o.t * 2) * 10]); line(p, { w: LW.thin, nib: false, dash: [60, 40], dashOff: -o.t * 240 - k * 31, v: .6, u: uw }); }
  if ((o.airLab ?? 0) > 0) { fillV(rect(596.5, 4026, 603.5, 4033), 1); line(circ(600, 4029.5, 30, 40), { w: LW.thin, closed: true, nib: false }); }
  lab(L.air, 600, 4424, o.airLab ?? 0, { align: 'center', size: 42 });
  const ud = o.dots ?? 0;
  if (ud > 0) { line(B, { w: LW.out, closed: true, u: clamp(ud * 4), nib: false }); const n = Math.floor(3480 * clamp(ud * 1.2 - .1)); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.beginPath(); const s = 6.4 * cam.z; for (let i = 0; i < n; i++) { const [a, b] = S(910 + (i % 52) * 9.76, 4351 - Math.floor(i / 52) * 9.76); g.rect(a, b, s, s); } g.fill(); }
  lab(L.water, 1163, 4424, ud > 0 ? clamp(ud * 3) : 0, { align: 'center', size: 42 });
  lab(L.same, 345, 4490, o.same ?? 0, { size: 34 });
  const ut = o.times ?? 0; if (ut > 0) { knock(rect(1163 - 205, 3960, 1163 + 205, 4080)); line(rect(1163 - 205, 3960, 1163 + 205, 4080), { w: LW.det, closed: true, nib: false }); lab(L.times, 1163, 4044, ut, { size: 66, align: 'center' }); }
}

// ——— FIG. 4: the cold plate in section ———
// o: {t, title, chip, plate, plateLab, fins, water, tin, tout, etch, etchLab, etchLab2}
export function drawFig4(o) {
  if (!vis(1620, 1900, 2880, 2960)) return;
  const e = eio(o.etch ?? 0), dy = -170 * e, v = 1 - .62 * e;
  title(L.fig4, 1720, 1960, o.title ?? 0);
  const uw = o.water ?? 0, up = o.plate ?? 0, uf = o.fins ?? 0;
  // the chip
  const C = rect(1950, 2620, 2550, 2760);
  if ((o.chip ?? 0) > 0) { knock(C); line(C, { w: LW.out, closed: true, u: o.chip, nib: false }); if (o.chip >= 1) { hatch(rect(1950, e > 0 ? 2690 : 2620, 2550, 2760), { sp: 13, v: .5 }); knock(rect(2130, 2668, 2370, 2736)); } lab(L.chip, 2250, 2722, o.chip, { size: 50, align: 'center', nib: false }); }
  if (up > 0) {
    const inner = rect(1860, 2310 + dy, 2640, 2560 + dy);
    [[1650, 1860], [2640, 2850]].forEach(([a, b], i) => { const u = stag(up, i, 2, .6); line([[a, 2400 + dy], [b, 2400 + dy]], { w: LW.out, u, nib: false, v }); line([[a, 2470 + dy], [b, 2470 + dy]], { w: LW.out, u, nib: false, v }); });
    const base = rect(1860, 2560 + dy, 2640, 2620 + dy), lid = rect(1860, 2270 + dy, 2640, 2310 + dy);
    [base, lid].forEach(q => { knock(q); line(q, { w: LW.out, closed: true, u: up, nib: false, v }); if (up >= 1) hatch(q, { sp: 10, v: .7 * v, ang: -Math.PI / 4 }); });
    line([[1860, 2310 + dy], [1860, 2400 + dy]], { w: LW.out, u: up, nib: false, v }); line([[1860, 2470 + dy], [1860, 2560 + dy]], { w: LW.out, u: up, nib: false, v }); line([[2640, 2310 + dy], [2640, 2400 + dy]], { w: LW.out, u: up, nib: false, v }); line([[2640, 2470 + dy], [2640, 2560 + dy]], { w: LW.out, u: up, nib: false, v });
    for (let k = 0; k < 26; k++) { const u = stag(uf, k, 26, .3); if (u > 0) line([[1876 + k * 30, 2560 + dy], [1876 + k * 30, 2322 + dy]], { w: LW.det, u, nib: false, v: .5 * v }); }
    // the water: brighter as it picks up heat
    if (uw > 0) { const run = (y, a, b) => { for (let j = 0; j < 6; j++) { const x0 = lerp(a, b, j / 6), x1 = lerp(a, b, (j + 1) / 6); if ((x0 - 1650) / 1200 > uw) break; line([[x0, y], [x1, y]], { w: LW.det * 1.2, nib: false, cap: 'butt', dash: [30, 26], dashOff: -(o.t * 190 + y * 7.3 - x0 + a), v: (.45 + .55 * clamp((x0 - 1860) / 780)) * v }); } };
      for (let k = 0; k < 3; k++) { run(2417 + k * 18 + dy, 1650, 1860); run(2417 + k * 18 + dy, 2640, 2850); } for (let k = 0; k < 9; k++) run(2336 + k * 25 + dy, 1862, 2638); }
  }
  // heat climbing out of the chip
  if (uw > 0 && e <= 0) for (let k = 0; k < 9; k++) wave(1990 + k * 65, 2612, 90, o.t, k * 1.7, .9 * uw);
  lab(L.plate, 1860, 2236, (o.plateLab ?? 0) * (e > 0 ? 0 : 1), { size: 42 });
  if (e <= 0) { lab(L.tin, 1672, 2366, o.tin ?? 0, { size: 42 }); lab(L.tout, 2828, 2366, o.tout ?? 0, { size: 42, align: 'right' }); }
  // channels cut into the chip itself
  if (e > .5) { const q = clamp(e * 2 - 1); for (let k = 0; k < 40; k++) { const x = 1964 + k * 14.7; line([[x, 2622], [x, 2622 + 56 * stag(q, k, 40, .4)]], { w: LW.det, nib: false }); } for (let k = 0; k < 3; k++) line([[1850, 2632 + k * 17], [2650, 2632 + k * 17]], { w: LW.det * 1.1, nib: false, cap: 'butt', dash: [30, 24], dashOff: -(o.t * 210 + k * 31), v: q }); }
  lab(L.etch, 2250, 2836, o.etchLab ?? 0, { size: 48, align: 'center' }); lab(L.etch2, 2250, 2900, o.etchLab2 ?? 0, { size: 36, align: 'center' });
}

// ——— FIG. 5: the staircase ———
const yT = T => 4330 - 13 * T, XA = 1820, XB = 2130, XC = 2460, XD = 2800, R = 16, YC = yT(80);
const hop = (q, h) => 4 * q * (1 - q) * h;
// one ball of heat, a = beats since it set off: roll 1.25, fall .75 (lands on beat 2), hop .5, roll 1, fall .5 (lands on beat 4), hop .5, roll 1.5
function downhill(a, yw, yo) {
  if (a < 0 || a > 6) return null; const v = clamp(a * 3);
  if (a < 1.25) return [lerp(1850, XB, a / 1.25), YC - R, v];
  if (a < 2) { const q = (a - 1.25) / .75; return [XB + 60 * q, lerp(YC, yw, q * q) - R, 1]; }
  return over(a - 2, XB + 60, yw, yo);
}
function over(a, x0, yw, yo) {   // from a landing on the water at x0
  if (a < .5) return [lerp(x0, x0 + 50, a * 2), yw - R - hop(a * 2, 46), 1];
  if (a < 1.5) return [lerp(x0 + 50, XC, a - .5), yw - R, 1];
  if (a < 2) { const q = (a - 1.5) * 2; return [XC + 50 * q, lerp(yw, yo, q * q) - R, 1]; }
  if (a < 2.5) return [XC + 50 + 45 * (a - 2) * 2, yo - R - hop((a - 2) * 2, 34), 1];
  if (a < 4) { const q = (a - 2.5) / 1.5; return [lerp(XC + 95, XD + 40, q), yo - R, 1 - clamp(q * 1.6 - .6)]; }
  return null;
}
const slot = i => [XB + 24 + (i % 9) * 34 + (Math.floor(i / 9) % 2) * 15, Math.floor(i / 9) * 30];
export const BIRTHS = [];
for (let b = 72; b < 84; b += 1) BIRTHS.push(b); for (let b = 84; b <= 91; b += .5) BIRTHS.push(b);
const COLD = []; for (let b = 102.5; b < 122; b += .5) COLD.push(b);
const WARM = []; for (let b = 126; b < 146; b += .75) WARM.push(b);
// o: {t, b (beat), title, s1, s2, s3, l1, l2, l3, down (0–1 water step at 7°), up (0–1 raised again), real, settle, chill, chillLab, off, hot, bar, poster}
export function drawFig5(o) {
  if (!vis(1620, 3000, 2900, 4500)) return;
  title(L.fig5, 1720, 3070, o.title ?? 0);
  const b = o.b, low = eio(o.down ?? 0) * (1 - eio(o.up ?? 0)), Tw = lerp(50, 7, low), yw = yT(Tw), To = lerp(35, 44, eio(o.hot ?? 0)), yo = yT(To), y0 = yT(0), re = (o.real ?? 0) * (1 - (o.settle ?? 0));
  // the scale
  const ua = o.s1 ?? 0; if (ua > 0) { line([[1780, y0], [1780, yT(90)]], { w: LW.thin, u: ua, nib: false }); for (let T = 0; T <= 80; T += 20) { line([[1768, yT(T)], [1792, yT(T)]], { w: LW.thin, u: ua, nib: false }); text(T + '°', 1758, yT(T) + 10, { size: 30, align: 'right', font: FONT.latin, u: ua, nib: false }); } }
  const block = (x0, x1, y, u, hv, ang) => { if (u <= 0) return; const q = rect(x0, y, x1, y0); knock(q); if (re > 0) fillV(q, .1 * re); hatch(q, { sp: 20, v: hv, ang, u }); line(q, { w: LW.out, closed: true, u, nib: false }); };
  block(XA, XB, YC, o.s1 ?? 0, .42); block(XB, XC, yw, o.s2 ?? 0, .26, -Math.PI / 4); block(XC, XD, yo, o.s3 ?? 0, .2);
  if ((o.s2 ?? 0) >= 1) for (let k = 0; k < 3; k++) { const y = yw + 16 + k * 15; if (y < y0 - 4) line([[XB + 6, y], [XC - 6, y]], { w: LW.det, nib: false, dash: [36, 26], dashOff: -(o.t * 110 + k * 23), cap: 'butt', v: .85 - .2 * k }); }
  const plate = (s, x, y, u, sz = 50, rd = true) => { if (u <= 0) return; const w = textW(s, sz) / 2 + 14; knock(rect(x - w, y - sz * .92, x + w, y + sz * .34)); if (re > 0) fillV(rect(x - w, y - sz * .92, x + w, y + sz * .34), .1 * re); lab(s, x, y, u, { size: sz, align: 'center', nib: false, ...(rd ? {} : { read: false }) }); };
  plate(L.s1, (XA + XB) / 2, 3820, o.l1 ?? 0); plate(L.s3, (XC + XD) / 2, 4130, o.l3 ?? 0); plate(Math.round(To) + '°C', (XC + XD) / 2, 4190, o.l3 ?? 0, 40, (o.hot ?? 0) <= 0 || (o.hot ?? 0) >= 1);
  if (low < .4) { const a = 1 - low * 2.5; if (a > .5) { plate(L.s2, (XB + XC) / 2, yw + 190, o.l2 ?? 0); plate('45–55°C', (XB + XC) / 2, yw + 252, o.l2 ?? 0, 38); } }
  else if (low > .95) lab('7°C', (XB + XC) / 2, yw + 74, 1, { size: 56, align: 'center', font: FONT.latin, nib: false });
  // the balls of heat
  const B = [], put = (p, i) => p && p[2] > 0 && B.push([...p, i]);
  if (b < 99) BIRTHS.forEach((q, i) => put(downhill(b - q, yT(50), yT(35)), i));
  const tr = 124, out = tr + 2.2;                                             // raised: the pile rides up and spills over
  if (b > 101) COLD.forEach((q, i) => { const a = b - q; if (a < 0) return; const s = slot(i), land = [s[0], yw - R - s[1], 1];
    if (a < 1.25) return put([lerp(1850, XB, a / 1.25), YC - R, clamp(a * 3)], i);
    if (a < 2.2) { const k = (a - 1.25) / .95; return put([lerp(XB, s[0], Math.sqrt(k)), lerp(YC - R, land[1], k * k), 1], i); }
    const go = out + (8 - (i % 9)) * .16 + Math.floor(i / 9) * .1; if (b < go) return put(land, i);
    const z = b - go, x1 = s[0] + z * 190; if (x1 < XC) return put([x1, Math.min(yw - R, land[1] + z * 300), 1], i); put(over(1.5 + z - (XC - s[0]) / 190, 0, yw, yo), i); });
  if (b > tr) WARM.forEach((q, i) => put(downhill(b - q, yw, yo), i));
  // the chiller hauls heat up out of the pit, one ball at a time
  const uc = o.chill ?? 0;
  if (uc > 0) { const off = clamp((o.off ?? 0) - (o.hot ?? 0)), v = 1 - .6 * off, q = rect(2560, 3560, 2770, 3700); knock(q); line(q, { w: LW.out, closed: true, u: uc, nib: false, v, dash: off > .5 ? 'hidden' : undefined }); lab(L.chiller, 2665, 3646, o.chillLab ?? 0, { size: L.chiller.length > 4 ? 44 : 50, align: 'center', nib: false, v });
    line([[2600, 3700], [2600, yo]], { w: LW.det, u: uc, nib: false, v }); line([[2730, 3700], [2730, yo]], { w: LW.det, u: uc, nib: false, v }); line([[2560, 3600], [2420, 3600]], { w: LW.out, u: uc, nib: false, v }); line(circ(2420, 3612, 16, 24), { w: LW.det, closed: true, u: uc, nib: false, v });
    if (uc >= 1) { const on = off < .5 && low > .5, cy = on ? ((b - 108.75) % 2) / 2 : .2, yb = lerp(yw - 130, 3700, cy < .7 ? eio(cy / .7) : 1 - eio((cy - .7) / .3)), yk = Math.min(yb, 4050); line([[2420, 3628], [2420, yk]], { w: LW.thin, nib: false, v }); line([[2394, yk], [2398, yk + 34], [2442, yk + 34], [2446, yk]], { w: LW.det, nib: false, v }); if (on && cy < .7) B.push([2420, yk + 14, 1, 99]); if (on && cy >= .7) { const k = (cy - .7) / .3; B.push([lerp(2440, 2520, k), lerp(3714, yo - R, k * k), 1, 99]); } if (on || (o.hot ?? 0) > .5) for (let k = 0; k < 3; k++) wave(2600 + k * 65, 3548, 70, o.t, k, .8); } }
  // light: the one place where the drawing becomes real
  if (re > 0) { B.forEach(([x, y, v]) => fxShadow(circ(x + 26, y + 26, R * 1.15, 18), .6 * re * v, 6));
    lighten(() => { const p = new Path2D(); B.forEach(([x, y, v]) => { const s = S(x, y), r = R * 1.7 * cam.z * v; p.moveTo(s[0] + r, s[1]); p.arc(s[0], s[1], r, 0, TAU); }); g.fillStyle = `rgba(255,255,255,${.5 * re})`; g.filter = `blur(${26 * cam.z}px)`; g.fill(p); g.filter = `blur(${8 * cam.z}px)`; g.fill(p); g.filter = 'none';
      const q = new Path2D(); B.forEach(([x, y, v]) => { const gy = x < XB ? YC : x < XC ? yw : yo; if (gy - y < 160) { const s = S(x, gy + 2); q.moveTo(s[0] + 60 * cam.z, s[1]); q.ellipse(s[0], s[1], 60 * cam.z, 9 * cam.z, 0, 0, TAU); } }); g.fillStyle = `rgba(255,255,255,${.4 * re})`; g.filter = `blur(${9 * cam.z}px)`; g.fill(q); g.filter = 'none'; }); }
  B.forEach(([x, y, v]) => { const c = circ(x, y, R * (.5 + .5 * v), 22); fillV(c, (.55 + .45 * re) * v); line(c, { w: LW.det, closed: true, nib: false, v }); });
  // the bar
  const ub = o.bar ?? 0; if (ub > 0) { const q = rect(XA, 4368, XD, 4408); line(q, { w: LW.det, closed: true, u: clamp(ub * 2), nib: false }); const f = rect(XA, 4368, lerp(XA, XA + 980 * .32, eo(ub)), 4408); fillV(f, .35); hatch(f, { sp: 9, v: .9 }); lab(L.bar, XA, 4456, clamp(ub * 1.6 - .2), { size: 38 }); }
}
