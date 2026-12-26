// The figures of AI-08, drawn on the portrait sheet (3000 × 5600): FIG. 1 (a pen recorder tracing the load, unnumbered: the hook and the ending),
// FIG. 2 (a field of chips in step), FIG. 3 (a city whose lights cancel out), FIG. 4 (made = used at every moment; the swing), FIG. 5 (sixty sites
// drop off), FIG. 6 (smoothing: fake math, then capacitors and batteries). Everything that shakes follows story.js load(b).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow } from './draw.js';
import { vis } from './sheet.js';
import { LABELS as L, load } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => u > 0 && text(s, x, y, { size: 40, u, nib: u < 1, read: u >= 1 ? s : false, ...o });
const title = (s, x, y, u) => text(s, x, y, { size: 40, u, nib: false, read: u >= 1 ? s : false });
const wave = (x, y, h, t, k, v, u = 1) => { const p = []; for (let q = 0; q <= 24; q++) { const s = q / 24; p.push([x + Math.sin(s * 8 - t * 3 + k) * 10 * (.4 + s), y - s * h]); } line(p, { w: LW.det, v, u, nib: false }); };

const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const plate = (s, x, y, u, sz = 44, o = {}) => { if (u <= 0) return; const w = textW(s, sz) / 2 + 14; knock(rect(x - w, y - sz * .92, x + w, y + sz * .34)); lab(s, x, y, u, { size: sz, align: 'center', nib: false, ...o }); };
// a scrolling trace: newest value at x1, f(beat) in 0–1 → y1…y0
const trace = (f, b, x0, x1, y0, y1, perBeat, o = {}) => { const p = [], n = Math.round((x1 - x0) / 5); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push([x, lerp(y1, y0, f(b - (x1 - x) / perBeat))]); } line(p, { w: LW.out, nib: false, ...o }); return p; };

// ——— FIG. 1: the recorder ———
// o: {t, b, label, calm}
export function drawFig1(o) {
  if (!vis(100, 1300, 1600, 2350)) return;
  const x0 = 230, x1 = 1120, y0 = 1500, y1 = 2060, xp = 1040;
  const f = b => { const k = clamp((b - o.calm) / 3); return lerp(load(b), .52 + .008 * Math.sin(b * 9), k * k * (3 - 2 * k)); };
  const paper = rect(x0, 1430, x1, 2130); knock(paper); line(paper, { w: LW.out, closed: true, nib: false });
  // the grid on the paper moves with it
  const per = 52, off = (o.b * per) % per; for (let x = xp - off; x > x0; x -= per) line([[x, 1430], [x, 2130]], { w: LW.hair, nib: false, v: .4 }); for (let x = xp - off + per; x < x1; x += per) line([[x, 1430], [x, 2130]], { w: LW.hair, nib: false, v: .4 });
  for (let k = 0; k <= 6; k++) line([[x0, y0 + k * (y1 - y0) / 6], [x1, y0 + k * (y1 - y0) / 6]], { w: LW.hair, nib: false, v: .4 });
  // the rolls at both ends
  [[x0 - 46, x0], [x1, x1 + 46]].forEach(([a, c]) => { const q = rect(a, 1400, c, 2160); knock(q); hatch(q, { sp: 11, v: .55 }); line(q, { w: LW.out, closed: true, nib: false }); });
  trace(f, o.b, x0 + 4, xp, y0, y1, per, { w: LW.out * 1.7 });
  // the pen arm
  const y = lerp(y1, y0, f(o.b)), px = 1390, py = 1780; const base = circ(px, py, 62, 40); knock(base); line(base, { w: LW.out, closed: true, nib: false }); hatch(base, { sp: 11, v: .5 });
  line([[px, py], [xp + 26, y]], { w: LW.out * 2, nib: false }); fillV([[xp, y], [xp + 34, y - 13], [xp + 34, y + 13]], 1); fillV(circ(px, py, 14, 24), 1);
  lab(L.load, x0 + 4, 1376, o.label, { size: 48 }); lab(L.chips, x0 + 4, 2228, o.label, { size: 44 });
}

// ——— FIG. 2: the field of chips ———
const NX = 20, NY = 14, CX = 380, CY = 2560, DX = 53, DY = 46;
// o: {t, b, title, chips, compute, compare, curve, swing, real}
export function drawFig2(o) {
  if (!vis(250, 2430, 1550, 3640)) return;
  title(L.fig2, 340, 2480, o.title ?? 0);
  const on = clamp((load(o.b) - .16) / .84), uc = o.chips ?? 0, re = o.real ?? 0;
  if (uc > 0) {
    if (re > 0) lighten(() => { const p = new Path2D(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const s = S(CX + i * DX - 4, CY + j * DY - 4); p.rect(s[0], s[1], 38 * cam.z, 32 * cam.z); } for (const [bl, a] of [[46, .55], [12, .5]]) { g.fillStyle = `rgba(255,255,255,${a * re * on})`; g.filter = `blur(${bl * cam.z}px)`; g.fill(p); } g.filter = 'none'; });
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, a = stag(uc, k, NX * NY, .1); if (a <= 0) continue; const x = CX + i * DX, y = CY + j * DY, q = rect(x, y, x + 30, y + 24);
      fillV(q, a * (.08 + (.62 + .3 * re) * on)); line(q, { w: LW.thin, closed: true, nib: false, v: .5 + .5 * on });
      // comparing answers: neighbours linked, marks running between them
      const c = (1 - on) * a * (o.compare > 0 ? 1 : 0); if (c > .05) { if (i < NX - 1) line([[x + 30, y + 12], [x + DX, y + 12]], { w: LW.det, nib: false, v: c }); if (j < NY - 1) line([[x + 15, y + 24], [x + 15, y + DY]], { w: LW.det, nib: false, v: c }); } }
  }
  const hot = on > .5; if ((o.compute ?? 0) > 0) { lab(L.compute, 700, 3270, o.compute, { size: 46, align: 'center', v: hot ? 1 : .35 }); if (hot) line([[610, 3290], [790, 3290]], { w: LW.out, nib: false }); } if ((o.compare ?? 0) > 0) { lab(L.compare, 1080, 3270, o.compare, { size: 46, align: 'center', v: hot ? .35 : 1 }); if (!hot) line([[985, 3290], [1175, 3290]], { w: LW.out, nib: false }); }
  const ut = o.curve ?? 0; if (ut > 0) { line([[380, 3540], [1420, 3540]], { w: LW.thin, u: ut, nib: false }); if (ut >= 1) trace(load, o.b, 384, 1300, 3350, 3530, 60, { w: LW.out * 1.4 }); }
  const us = o.swing ?? 0; if (us > 0) { line([[1350, 3352], [1350, 3506]], { w: LW.det, u: us, nib: false }); [[3352, 1], [3506, -1]].forEach(([y, s]) => line([[1336, y + 20 * s], [1350, y], [1364, y + 20 * s]], { w: LW.det, nib: false, u: us })); lab(L.swing, 1420, 3600, us, { size: 46, align: 'right' }); }
}

// ——— FIG. 3: a city ———
const HOUSES = [[380, 3], [520, 5], [660, 4], [800, 6], [940, 3], [1080, 5], [1220, 4]];
export function drawFig3(o) {
  if (!vis(250, 3650, 1550, 4720)) return;
  title(L.fig3, 340, 3700, o.title ?? 0);
  const uc = o.city ?? 0; if (uc > 0) { line([[340, 4360], [1430, 4360]], { w: LW.out, u: uc, nib: false }); let n = 0;
    HOUSES.forEach(([x, fl], h) => { const a = stag(uc, h, HOUSES.length, .4); if (a <= 0) return; const top = 4360 - fl * 84 - 40, q = rect(x, top, x + 118, 4360); knock(q); line(q, { w: LW.out, closed: true, u: a, nib: false }); line([[x - 8, top], [x + 59, top - 40], [x + 126, top]], { w: LW.det, u: a, nib: false });
      for (let f = 0; f < fl; f++) for (let c = 0; c < 2; c++) { const k = n++, p = 3 + 5 * rnd(k), ph = rnd(k + 90) * 9, s = Math.sin((o.b + ph * 3) / p * 3.1), lit = clamp(s * 6 + .5) * a, w = rect(x + 18 + c * 48, 4360 - (f + 1) * 84 + 14, x + 52 + c * 48, 4360 - (f + 1) * 84 + 60); fillV(w, .06 + .75 * lit); line(w, { w: LW.thin, closed: true, nib: false, v: .4 + .6 * lit }); } });
    if (uc >= 1) { line([[380, 4610], [1420, 4610]], { w: LW.thin, nib: false }); trace(b => .5 + .05 * Math.sin(b * 1.7) + .03 * Math.sin(b * 4.3 + 1), o.b, 384, 1300, 4430, 4600, 60, { w: LW.out * 1.4 }); } }
  lab(L.city, 380, 4676, o.flat ?? 0, { size: 42 });
}

// ——— FIG. 4: made = used; the swing ———
// o: {t, b, title, gen, eq, push, pend, pend0}
export function drawFig4(o) {
  if (!vis(1620, 1900, 2900, 3110)) return;
  title(L.fig4, 1720, 1960, o.title ?? 0);
  const ug = o.gen ?? 0, sh = o.push ?? 0, lv = lerp(.55, load(o.b), sh), x = 1990, y = 2300, r = 200;
  if (ug > 0) {
    // the rotor: blades turning; it leans into the load
    const c = circ(x, y, r, 72); knock(c); line(c, { w: LW.out * 1.3, closed: true, u: ug, nib: false }); line(circ(x, y, r - 26, 72), { w: LW.hair, closed: true, nib: false, u: ug });
    const a0 = o.t * 2.2; for (let k = 0; k < 12; k++) { const a = a0 + k * TAU / 12; line([[x + Math.cos(a) * 46, y + Math.sin(a) * 46], [x + Math.cos(a + .28) * (r - 30), y + Math.sin(a + .28) * (r - 30)]], { w: LW.out, nib: false, u: ug, v: .5 + .5 * lv }); }
    const h = circ(x, y, 44, 30); knock(h); hatch(h, { sp: 10, v: .7 }); line(h, { w: LW.out, closed: true, nib: false });
    // the wire to the load, and the load as a level
    for (const k of [0, 1, 2]) line([[x + r + 4, 2270 + k * 30], [2520, 2270 + k * 30]], { w: LW.det, u: ug, nib: false, dash: [34, 24], dashOff: -o.t * (60 + 260 * lv), cap: 'butt', v: .3 + .7 * lv });
    const q = rect(2520, 2100, 2720, 2500); knock(q); if (ug >= 1) { const yl = lerp(2490, 2110, lv); hatch(rect(2522, yl, 2718, 2498), { sp: 12, v: .8 }); line([[2520, yl], [2720, yl]], { w: LW.out * 1.4, nib: false }); } line(q, { w: LW.out, closed: true, u: ug, nib: false });
    // the push the rotor has to give
    if (sh > 0) for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * .5, len = .25 + .75 * lv, p = []; for (let k = 0; k <= 16; k++) { const an = -2.5 + len * 1.9 * k / 16; p.push([x + Math.cos(an) * (r + 44 + (s > 0 ? 22 : 0)), y + Math.sin(an) * (r + 44 + (s > 0 ? 22 : 0))]); } line(p, { w: LW.out * (.6 + lv), nib: false, u: sh }); }
  }
  lab(L.gen, x, 2580, ug >= 1 ? 1 : 0, { size: 48, align: 'center' }); lab(L.use, 2620, 2580, ug >= 1 ? 1 : 0, { size: 48, align: 'center' });
  if ((o.eq ?? 0) > 0) { plate('=', 2350, 2200, o.eq, 80); lab(L.eq, 2300, 2580 + 66, o.eq, { size: 36, align: 'center' }); }
  // the swing: pushed on every fourth beat, two beats each way, growing
  const up = o.pend ?? 0; if (up > 0) { const n = Math.max(0, o.b - o.pend0), A = Math.min(1.05, .16 + n * .1), a = A * Math.cos((o.b - 102) * Math.PI / 2), X = 2250, Y = 2730, R = 280, s = [X + Math.sin(a) * R, Y + Math.cos(a) * R];
    line([[X - 210, Y], [X + 210, Y]], { w: LW.out * 1.4, u: up, nib: false }); for (const k of [-34, 34]) line([[X + k, Y], [s[0] + Math.cos(a) * k, s[1] - Math.sin(a) * k]], { w: LW.det, u: up, nib: false }); line([[s[0] - Math.cos(a) * 62, s[1] + Math.sin(a) * 62], [s[0] + Math.cos(a) * 62, s[1] - Math.sin(a) * 62]], { w: LW.out * 2.6, u: up, nib: false });
    const p = []; for (let k = 0; k <= 30; k++) { const q = -A + 2 * A * k / 30; p.push([X + Math.sin(q) * (R + 34), Y + Math.cos(q) * (R + 34)]); } line(p, { w: LW.thin, nib: false, dash: [14, 12], u: up, v: .8 });
    lab(L.pend, X, 3112, up, { size: 42, align: 'center' }); }
}

// ——— FIG. 5: sixty sites, July 2024 ———
// o: {t, b, title, sites, cut, minus, cause}
export function drawFig5(o) {
  if (!vis(1620, 3130, 2900, 3850)) return;
  title(L.fig5, 1720, 3230, o.title ?? 0);
  const us = o.sites ?? 0; if (us > 0) for (let i = 0; i < 60; i++) { const a = stag(us, i, 60, .15); if (a <= 0) continue; const x = 1730 + (i % 12) * 92, y = 3290 + Math.floor(i / 12) * 62, off = clamp((o.b - o.cut - rnd(i) * .7) / .15), q = rect(x, y, x + 66, y + 42); knock(q); fillV(q, a * (.55 * (1 - off) + .04)); line(q, { w: LW.det, closed: true, nib: false, v: 1 - .6 * off }); for (let k = 0; k < 3; k++) line([[x + 10, y + 12 + k * 9], [x + 56, y + 12 + k * 9]], { w: LW.hair, nib: false, v: 1 - .7 * off }); }
  // the load on the grid: a cliff
  if (us >= 1) { line([[1730, 3790], [2810, 3790]], { w: LW.thin, nib: false }); const f = b => .8 - .55 * clamp((b - o.cut - .1) / .7) + .012 * Math.sin(b * 6); trace(f, o.b, 1734, 2810, 3620, 3785, 54, { w: LW.out * 1.5 }); }
  lab(L.minus, 1730, 3872, o.minus ?? 0, { size: 60 }); lab(L.cause, 2810, 3866, o.cause ?? 0, { size: 30, align: 'right' });
}

// ——— FIG. 6: smoothing ———
// o: {t, b, title, raw, burn, burnLab, psu, cap, capOn, peak, batt}
export function drawFig6(o) {
  if (!vis(1620, 3880, 2900, 4520)) return;
  title(L.fig6, 1720, 3950, o.title ?? 0);
  const ur = o.raw ?? 0, bn = o.burn ?? 0, on = o.capOn ?? 0, x0 = 1734, x1 = 2810, y0 = 3990, y1 = 4170;
  if (ur > 0) { line([[x0, 4180], [x1, 4180]], { w: LW.thin, u: ur, nib: false });
    // fake math fills the dips
    if (bn > 0) { const per = 60; for (let i = 0; i < 180; i++) { const x = x1 - i * 6, b = o.b - (x1 - x) / per, l = load(b); if (l < .8 && b > 141.5) line([[x, lerp(y1, y0, l)], [x, y0 + 2]], { w: LW.det, nib: false, v: .75 * bn }); } line([[x0, y0], [x1, y0]], { w: LW.out * 1.4, nib: false, v: bn, u: bn }); }
    if (ur >= 1) trace(load, o.b, x0, x1, y0, y1, 60, { w: on > 0 ? LW.det : LW.out * 1.4, v: 1 - .5 * on });
    if (on > 0) { trace(b => { const m = .68 + .015 * Math.sin(b * 1.57), s = clamp((b - 158) / 2.5); return lerp(load(b), m, s * s * (3 - 2 * s)); }, o.b, x0, x1, y0, y1, 60, { w: LW.out * 2 }); }
    const pk = o.peak ?? 0; if (pk > 0) { line([[x1 + 24, y0], [x1 + 24, lerp(y0, lerp(y1, y0, .68), pk)]], { w: LW.out, nib: false }); const y = lerp(y1, y0, .68); line([[x1 + 12, y - 16], [x1 + 24, y], [x1 + 36, y - 16]], { w: LW.out, nib: false, u: pk }); }
  }
  plate(L.burn, 2270, 4092, bn * (o.burnLab ?? 0) >= 1 ? 1 : bn > 0 ? (o.burnLab ?? 0) * bn : 0, 46); lab(L.peak, x1 + 30, 3950, o.peak ?? 0, { size: 44, align: 'right' });
  // grid → batteries → supply (half of it capacitor) → chips
  const up = o.psu ?? 0; if (up > 0) { const lo = load(o.b), yb = 4230, ye = 4410, ym = 4320;
    const wire = (a, c, s) => { for (const k of [-14, 0, 14]) line([[a, ym + k], [c, ym + k]], { w: LW.det, u: up, nib: false, dash: [26, 20], dashOff: -o.t * 170 * 1 - k, cap: 'butt', v: s }); };
    wire(1850, 2250, on > 0 ? .7 : .3 + .7 * lo); wire(2590, 2680, .25 + .75 * lo);
    line([[1760, ye], [1800, yb], [1840, ye]], { w: LW.out, u: up, nib: false }); line([[1764, yb + 50], [1836, yb + 50]], { w: LW.out, u: up, nib: false }); line([[1776, yb + 96], [1826, yb + 130]], { w: LW.det, u: up, nib: false }); line([[1826, yb + 96], [1776, yb + 130]], { w: LW.det, u: up, nib: false });
    const q = rect(2250, yb, 2590, ye); knock(q); line(q, { w: LW.out * 1.2, closed: true, u: up, nib: false }); line([[2420, yb], [2420, ye]], { w: LW.det, u: up, nib: false }); if (up >= 1) hatch(rect(2250, yb, 2420, ye), { sp: 16, v: .3 });
    // the store fills in the dips and empties at the peaks: the integral of (mean − load) over one pulse
    const uc = o.cap ?? 0; if (uc > 0) { const p = ((o.b % 4) + 4) % 4, lev = on > 0 ? lerp(.45, p < 2.75 ? lerp(.95, .12, p / 2.75) : lerp(.12, .95, (p - 2.75) / 1.25), on) : .45 * uc; const yl = lerp(ye - 6, yb + 8, lev); fillV(rect(2424, yl, 2586, ye - 4), .5); line([[2422, yl], [2588, yl]], { w: LW.out, nib: false }); }
    const c = rect(2680, yb + 24, 2810, ye - 24); knock(c); fillV(c, .06 + .6 * lo * up); line(c, { w: LW.out, closed: true, u: up, nib: false });
    [[L.grid, 1800], [L.psu, 2335], [L.chip, 2745]].forEach(([s, x]) => lab(s, x, 4462, up >= 1 ? 1 : 0, { size: 38, align: 'center' })); lab(L.cap, 2505, 4462, uc, { size: 38, align: 'center' });
    const ub = o.batt ?? 0; if (ub > 0) { for (let k = 0; k < 4; k++) { const a = stag(ub, k, 4, .4), x = 1910 + k * 72; if (a <= 0) continue; const w = rect(x, yb + 20, x + 54, ye - 10); knock(w); line(w, { w: LW.out, closed: true, u: a, nib: false }); fillV(rect(x + 16, yb + 8, x + 38, yb + 20), a); if (a >= 1) for (let j = 0; j < 4; j++) fillV(rect(x + 8, ye - 46 - j * 32, x + 46, ye - 22 - j * 32), .6); } lab(L.batt, 2046, 4462, clamp(ub * 1.5 - .5), { size: 38, align: 'center' }); } }
}
