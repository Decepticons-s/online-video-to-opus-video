// The figures of AI-03: FIG. 1 (a patch of wafer cut apart and wired back together), FIG. 2 (a wafer exposed field by field, its defects
// and scrapped fields), FIG. 3 (the wafer-scale engine: 12 × 7 fields joined across the scribe lanes), detail A (one big core vs a hundred
// small ones, spare cores, a detour), FIG. 4 (the costs: four wafers, section B–B, the partner chip), and the saw.
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, dim, arrow, balloon, LW, FONT, TAU, cam, lw, proj, fxShadow, fxUnshadow, NIBS, gearPts } from './draw.js';
import { vis } from './sheet.js';
import { LABELS, T } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const inR = (p, r) => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3];
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };

// ——— the saw: a toothed blade with hub and flange, drawn as a side view ———
export function saw(x, y, R, o = {}) {
  const u = o.u ?? 1, v = o.v ?? 1; if (u <= 0 || v <= 0) return;
  const n = 36, dep = R * .11, dash = o.phantom ? 'phantom' : undefined, outer = [];
  for (let i = 0; i < n; i++) { const a = (o.rot || 0) + i * TAU / n, st = TAU / n;   // hooked teeth: a steep face, a long sloping back
    outer.push([x + Math.cos(a) * R, y + Math.sin(a) * R], [x + Math.cos(a + .12 * st) * (R - dep), y + Math.sin(a + .12 * st) * (R - dep)], [x + Math.cos(a + .55 * st) * (R - dep * .8), y + Math.sin(a + .55 * st) * (R - dep * .8)]); }
  if (!o.phantom && u >= 1) knock(outer);
  line([...outer, outer[0]], { w: o.phantom ? LW.thin : LW.det, u, v, dash, nib: o.nib });
  line(circ(x, y, R * .56, 48), { w: LW.hair, u, v: v * .8, dash, nib: false });
  line(circ(x, y, R * .3, 36), { w: LW.thin, u, v, dash, nib: false });
  line([[x - R - 24, y], [x + R + 24, y]], { w: LW.hair, u, v: v * .7, dash: 'center', nib: false });
  line([[x, y - R - 24], [x, y + R + 24]], { w: LW.hair, u, v: v * .7, dash: 'center', nib: false });
}

// ——— FIG. 1 · a patch of wafer: cut along the lanes, the chips drift apart, cables join them again ———
export const F1 = { x0: 2820, y0: 230, dw: 186, dh: 150, lane: 16, nc: 5, nr: 3 };
F1.x1 = F1.x0 + F1.nc * F1.dw + (F1.nc - 1) * F1.lane; F1.y1 = F1.y0 + F1.nr * F1.dh + (F1.nr - 1) * F1.lane;
F1.cx = (F1.x0 + F1.x1) / 2; F1.cy = (F1.y0 + F1.y1) / 2;
const f1Die = (c, r) => { const x = F1.x0 + c * (F1.dw + F1.lane), y = F1.y0 + r * (F1.dh + F1.lane); return [x, y, x + F1.dw, y + F1.dh]; };
// six cuts: four vertical lanes, then two horizontal
export const F1CUTS = [1, 2, 3, 4].map(k => ({ v: true, at: F1.x0 + k * (F1.dw + F1.lane) - F1.lane / 2 })).concat([1, 2].map(k => ({ v: false, at: F1.y0 + k * (F1.dh + F1.lane) - F1.lane / 2 })));
const BREAK = (() => {   // the freehand break line around the patch (a partial view)
  const r = rng(5), m = 34, pts = [], P = [[F1.x0 - m, F1.y0 - m], [F1.x1 + m, F1.y0 - m], [F1.x1 + m, F1.y1 + m], [F1.x0 - m, F1.y1 + m]];
  for (let s = 0; s < 4; s++) { const a = P[s], b = P[(s + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 40), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    for (let i = 0; i < n; i++) { const k = i / n, w = (r() - .5) * 14; pts.push([lerp(a[0], b[0], k) + nx * w, lerp(a[1], b[1], k) + ny * w]); } }
  return pts;
})();
// o: {t, grid, cuts: [p0..p5], drift, cables, lab, ai02}
export function drawFig1(o) {
  if (!vis(F1.x0 - 160, F1.y0 - 160, F1.x1 + 160, F1.y1 + 200)) return;
  const k = .16 * eio(o.drift ?? 0), off = (b) => { const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return [(cx - F1.cx) * k, (cy - F1.cy) * k]; };
  line([...BREAK, BREAK[0]], { w: LW.hair, u: o.grid, v: .55, nib: false });
  const n = F1.nc * F1.nr;
  for (let r = 0; r < F1.nr; r++) for (let c = 0; c < F1.nc; c++) {
    const i = r * F1.nc + c, u = stag(o.grid, i, n, .3); if (u <= 0) continue;
    const b = f1Die(c, r), [dx, dy] = off(b), q = [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy];
    knock(rect(...q)); line(rect(...q), { w: LW.det, closed: true, u, nib: false });
    if (u >= 1) {   // a little circuitry: two blocks and a row of pads
      line(rect(q[0] + 22, q[1] + 26, q[0] + 92, q[1] + 84), { w: LW.hair, closed: true, v: .6, nib: false });
      line(rect(q[0] + 106, q[1] + 26, q[2] - 22, q[1] + 84), { w: LW.hair, closed: true, v: .6, nib: false });
      for (let p = 0; p < 7; p++) line(rect(q[0] + 24 + p * 21, q[3] - 34, q[0] + 36 + p * 21, q[3] - 22), { w: LW.hair, closed: true, v: .5, nib: false });
    }
  }
  // the lanes: a cutting line until the saw passes, a kerf behind it; gone once the chips drift apart
  const fade = 1 - clamp((o.drift ?? 0) * 3);
  if (fade > 0 && o.grid >= 1) F1CUTS.forEach((c, i) => {
    const p = o.cuts[i] ?? 0, a = c.v ? F1.y0 - 24 : F1.x0 - 24, b = c.v ? F1.y1 + 24 : F1.x1 + 24, m = lerp(a - 100, b + 100, p);
    const L = (s, e, opt) => { if (e <= s) return; line(c.v ? [[c.at, s], [c.at, e]] : [[s, c.at], [e, c.at]], { ...opt, nib: false, v: (opt.v ?? 1) * fade }); };
    L(Math.max(a, m), b, { w: LW.hair, dash: 'phantom', v: .8 });
    for (const d of [-3, 3]) { const s = a, e = Math.min(b, m); if (e > s) line(c.v ? [[c.at + d, s], [c.at + d, e]] : [[s, c.at + d], [e, c.at + d]], { w: LW.hair, v: fade, nib: false }); }
  });
  // the saw: drops in, runs each lane, leaves
  const R = 96, act = (o.cuts || []).findIndex(p => p > 0 && p < 1);
  let sp = null;
  if (act >= 0) { const c = F1CUTS[act], p = o.cuts[act], a = (c.v ? F1.y0 : F1.x0) - 24 - 100, b = (c.v ? F1.y1 : F1.x1) + 24 + 100, m = lerp(a, b, p); sp = c.v ? [c.at, m] : [m, c.at]; }
  else if (o.sawIn > 0 && o.sawIn < 1) sp = [F1CUTS[0].at, lerp(F1.y0 - 520, F1.y0 - 124, eio(o.sawIn))];
  else if (o.sawIn >= 1 && (o.cuts[0] ?? 0) <= 0) sp = [F1CUTS[0].at, F1.y0 - 124];
  else if (o.sawOut > 0 && o.sawOut < 1) sp = [lerp(F1.x1 + 124, F1.x1 + 700, eio(o.sawOut)), F1CUTS[5].at];
  if (sp) saw(sp[0], sp[1], R, { rot: (o.t || 0) * 14, nib: false });
  // cables: every neighbour pair, a sagging wire with a plug at each end
  const pairs = [];
  for (let r = 0; r < F1.nr; r++) for (let c = 0; c < F1.nc; c++) { if (c + 1 < F1.nc) pairs.push([c, r, c + 1, r, 'h']); if (r + 1 < F1.nr) pairs.push([c, r, c, r + 1, 'v']); }
  pairs.forEach(([c, r, c2, r2, d], i) => {
    const u = stag(o.cables ?? 0, i, pairs.length, .22); if (u <= 0) return;
    const A = f1Die(c, r), B = f1Die(c2, r2), [ax, ay] = off(A), [bx, by] = off(B), j = (i % 3 - 1) * 26;
    const p0 = d === 'h' ? [A[2] + ax - 8, (A[1] + A[3]) / 2 + ay + j] : [(A[0] + A[2]) / 2 + ax + j, A[3] + ay - 8];
    const p1 = d === 'h' ? [B[0] + bx + 8, (B[1] + B[3]) / 2 + by + j] : [(B[0] + B[2]) / 2 + bx + j, B[1] + by + 8];
    const mid = [(p0[0] + p1[0]) / 2 + (d === 'v' ? 18 : 0), (p0[1] + p1[1]) / 2 + (d === 'h' ? 18 : 0)], pts = [];
    for (let s = 0; s <= 12; s++) { const q = s / 12; pts.push([(1 - q) * (1 - q) * p0[0] + 2 * q * (1 - q) * mid[0] + q * q * p1[0], (1 - q) * (1 - q) * p0[1] + 2 * q * (1 - q) * mid[1] + q * q * p1[1]]); }
    line(pts, { w: LW.thin, u, nib: u < 1 });
    for (const [p, e] of [[p0, u > .05], [p1, u >= 1]]) if (e) { knock(rect(p[0] - 7, p[1] - 6, p[0] + 7, p[1] + 6)); line(rect(p[0] - 7, p[1] - 6, p[0] + 7, p[1] + 6), { w: LW.hair, closed: true, nib: false }); }
  });
  if (o.lab > 0) text(LABELS.fig1, F1.x0 - 34, F1.y0 - 62, { size: 40, u: o.lab, read: 'fig1' });
  if (o.ai02 > 0) {
    const tip = [F1.x0 + 1.5 * (F1.dw + F1.lane) - 8, F1.y1 + 26];
    line([tip, [tip[0] + 60, F1.y1 + 104], [tip[0] + 90, F1.y1 + 104]], { w: LW.hair, u: clamp(o.ai02 * 3), nib: false });
    text(LABELS.ai02, tip[0] + 100, F1.y1 + 116, { size: 36, u: clamp(o.ai02 * 1.3 - .3), read: 'ai02' });
  }
}

// ——— FIG. 2 · a 300 mm wafer: exposed field by field (26 × 33 mm), its defects, the scrapped fields ———
export const W2 = { cx: 1150, cy: 1400, R: 480, fw: 83.2, fh: 105.6 };
export const FIELDS2 = (() => {
  const out = [];
  for (let j = -6; j <= 6; j++) { const row = [];
    for (let i = -7; i <= 7; i++) { const x0 = W2.cx + (i - .5) * W2.fw, y0 = W2.cy + j * W2.fh, r = [x0, y0, x0 + W2.fw, y0 + W2.fh];
      if ([[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].every(([a, b]) => Math.hypot(a - W2.cx, b - W2.cy) <= W2.R - 8)) row.push(r); }
    if (row.length) out.push(...(Math.abs(j) % 2 ? row.reverse() : row)); }
  return out;
})();
const defects = (cx, cy, R, n, seed) => { const r = rng(seed), out = []; while (out.length < n) { const a = r() * TAU, d = Math.sqrt(r()) * (R - 14); out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } return out; };
export const DEF2 = defects(W2.cx, W2.cy, W2.R, 46, 17);
const SCRAP2 = FIELDS2.filter(f => DEF2.some(p => inR(p, f)));
function waferOutline(cx, cy, R) {   // the circle with a notch at six o'clock
  const p = [], a0 = Math.PI / 2 + .035, a1 = Math.PI / 2 - .035 + TAU;
  for (let i = 0; i <= 120; i++) { const a = a0 + (a1 - a0) * i / 120; p.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); }
  p.push([cx, cy + R - 14]); p.push(p[0]); return p;
}
export const BIG = [[-3.5, -2], [-.5, -1], [1, -.5]].map(([i, j]) => { const x0 = W2.cx + i * W2.fw, y0 = W2.cy + j * W2.fh; return [x0, y0, x0 + 3 * W2.fw, y0 + 3 * W2.fh]; });
const DIMF = FIELDS2.find(f => Math.abs(f[0] - (W2.cx - 2.5 * W2.fw)) < 1 && Math.abs(f[1] - (W2.cy - 3 * W2.fh)) < 1) || FIELDS2[2];
// o: {t, draw, exposed: [age (s) per field, −1 = not yet], frame: [x, y, a] | null, dims, defects, big: {i, k, a}, scrap, lanes, lab}
export function drawWafer2(o) {
  if (!vis(W2.cx - W2.R - 520, W2.cy - W2.R - 120, W2.cx + W2.R + 560, W2.cy + W2.R + 120)) return;
  const { cx, cy, R } = W2, d = o.draw ?? 0; if (d <= 0) return;
  line([[cx - R - 50, cy], [cx + R + 50, cy]], { w: LW.hair, dash: 'center', u: stag(d, 0, 3), nib: false, v: .7 });
  line([[cx, cy - R - 50], [cx, cy + R + 50]], { w: LW.hair, dash: 'center', u: stag(d, 0, 3), nib: false, v: .7 });
  line(waferOutline(cx, cy, R), { w: LW.out, u: stag(d, 1, 3) });
  // fields: an outline and a hint of circuitry when exposed; the newest one flashes
  FIELDS2.forEach((f, i) => {
    const age = o.exposed[i]; if (age < 0) return;
    line(rect(...f), { w: LW.thin, closed: true, nib: false, v: .9 });
    const v = .45 + .5 * Math.exp(-age / .25);
    line([[f[0] + 12, f[1] + 30], [f[2] - 12, f[1] + 30]], { w: LW.hair, v, nib: false }); line([[f[0] + 12, f[1] + 52], [f[2] - 30, f[1] + 52]], { w: LW.hair, v, nib: false });
    line(rect(f[0] + 14, f[1] + 66, f[0] + 44, f[3] - 14), { w: LW.hair, closed: true, v, nib: false });
    if (age < .2) NIBS.push([(f[0] + f[2]) / 2, (f[1] + f[3]) / 2, 0, 1 - age / .2, 60]);
  });
  if (o.frame) { const [x, y, a] = o.frame, m = 9; line(rect(x - W2.fw / 2 - m, y - W2.fh / 2 - m, x + W2.fw / 2 + m, y + W2.fh / 2 + m), { w: LW.out, closed: true, v: a, nib: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line([[x + sx * (W2.fw / 2 + m + 4), y + sy * (W2.fh / 2 + m - 14)], [x + sx * (W2.fw / 2 + m + 4), y + sy * (W2.fh / 2 + m + 4)], [x + sx * (W2.fw / 2 + m - 14), y + sy * (W2.fh / 2 + m + 4)]], { w: LW.det, v: a, nib: false }); }
  // one field measured
  if (o.dims > 0) {
    const f = DIMF;
    dim([f[0], f[1]], [f[2], f[1]], -34, LABELS.fieldW, { u: o.dims, size: 30, font: FONT.latin, read: 'fieldW' });
    dim([f[2], f[1]], [f[2], f[3]], -34, LABELS.fieldH, { u: clamp(o.dims * 1.3 - .3), size: 30, font: FONT.latin, read: 'fieldH' });
    const lu = clamp(o.dims * 1.6 - .6);
    if (lu > 0) { line([[f[0] + 20, f[1] + 40], [cx - R + 60, f[1] - 70], [cx - R - 30, f[1] - 70]], { w: LW.hair, u: lu, nib: false });
      text(LABELS.field, cx - R - 42, f[1] - 60, { size: 36, align: 'right', u: lu, read: 'field' });
      text(LABELS.reticle, cx - R - 42, f[1] - 14, { size: 30, align: 'right', u: clamp(lu * 1.4 - .4), read: 'reticle' }); }
  }
  // defects: a dot with a ring
  const nd = Math.floor((o.defects ?? 0) * DEF2.length + 1e-6);
  DEF2.slice(0, nd).forEach((p, i) => { const hot = o.big && o.big.a > 0 && inR(p, BIG[o.big.i]);
    fillV(circ(p[0], p[1], hot ? 7 : 5, 16), 1); line(circ(p[0], p[1], 12, 20), { w: LW.hair, v: hot ? 1 : .7, nib: false });
    if (hot) NIBS.push([p[0], p[1], 0, .6 * o.big.a, 26]); });
  if (o.defects >= 1 && o.defLab > 0) { const p = DEF2.reduce((a, b) => (b[0] < a[0] ? b : a));
    line([p, [cx - R - 10, p[1] + 90], [cx - R - 40, p[1] + 90]], { w: LW.hair, u: o.defLab, nib: false });
    text(LABELS.defect, cx - R - 52, p[1] + 102, { size: 36, align: 'right', u: o.defLab, read: 'defect' }); }
  // the big chip slides over the wafer: wherever it stops, defects
  if (o.big && o.big.a > 0) { const A = BIG[o.big.i], B = BIG[Math.min(BIG.length - 1, o.big.i + 1)], k = eio(o.big.k), q = A.map((v, j) => lerp(v, B[j], k));
    line(rect(...q), { w: LW.det, closed: true, dash: 'hidden', v: o.big.a, nib: false });
    text(LABELS.big, q[0] + 8, q[1] - 14, { size: 32, v: o.big.a, read: o.big.a > .9 ? 'big' : false }); }
  // scrapped fields: hatched
  SCRAP2.forEach((f, i) => { const u = stag(o.scrap ?? 0, i, SCRAP2.length, .35); if (u > 0) hatch(rect(...f), { sp: 11, u, v: .8 }); });
  if (o.scrap >= 1 && o.scrapLab > 0) { const f = SCRAP2.reduce((a, b) => (b[0] - b[1] < a[0] - a[1] ? b : a)), p = [f[0] + 12, (f[1] + f[3]) / 2];
    line([p, [cx - R - 20, 1730], [cx - R - 50, 1730]], { w: LW.hair, u: o.scrapLab, nib: false });
    text(LABELS.scrap, cx - R - 62, 1744, { size: 40, align: 'right', u: o.scrapLab, read: 'scrap' }); }
  // the lanes the saw would follow
  if (o.lanes > 0) {
    const xs = [...new Set(FIELDS2.map(f => f[0]))].slice(1), ys = [...new Set(FIELDS2.map(f => f[1]))].slice(1);
    xs.forEach((x, i) => { const h = Math.sqrt(Math.max(0, (R - 8) ** 2 - (x - cx) ** 2)); line([[x, cy - h], [x, cy + h]], { w: LW.thin, dash: 'phantom', u: stag(o.lanes, i, xs.length), v: .9, nib: false }); });
    ys.forEach((y, i) => { const w = Math.sqrt(Math.max(0, (R - 8) ** 2 - (y - cy) ** 2)); line([[cx - w, y], [cx + w, y]], { w: LW.thin, dash: 'phantom', u: stag(o.lanes, i, ys.length), v: .9, nib: false }); });
    if (o.lanes >= 1) { const x = xs[xs.length - 2], y = cy + R - 40; line([[x, y], [x + 80, cy + R + 50], [x + 120, cy + R + 50]], { w: LW.hair, nib: false });
      text(LABELS.lane, x + 132, cy + R + 62, { size: 34, read: 'lane2' }); }
  }
  if (o.lab > 0) text(LABELS.fig2, 400, cy + R - 30, { size: 40, u: o.lab, read: 'fig2' });
}

// ——— FIG. 3 · the wafer-scale engine: 12 × 7 fields in a 215 mm square, joined across the lanes ———
export const W3 = { cx: 2600, cy: 1400, R: 480, side: 688, nc: 12, nr: 7 };
W3.x0 = W3.cx - W3.side / 2; W3.y0 = W3.cy - W3.side / 2; W3.x1 = W3.x0 + W3.side; W3.y1 = W3.y0 + W3.side; W3.fw = W3.side / W3.nc; W3.fh = W3.side / W3.nr;
const SQ = (() => { const h = W3.side / 2, c = Math.sqrt((W3.R - 4) ** 2 - h * h), { cx, cy } = W3;   // the square, its corners clipped by the wafer edge
  return [[cx - c, cy - h], [cx + c, cy - h], [cx + h, cy - c], [cx + h, cy + c], [cx + c, cy + h], [cx - c, cy + h], [cx - h, cy + c], [cx - h, cy - c]]; })();
export const DEF3 = defects(W3.cx, W3.cy, W3.side * .5, 40, 29).filter(p => inR(p, [W3.x0 + 6, W3.y0 + 6, W3.x1 - 6, W3.y1 - 6]));
export const LANE3 = (() => { const out = [];   // every lane segment between two fields: [x0, y0, x1, y1, vertical]
  for (let k = 1; k < W3.nc; k++) for (let r = 0; r < W3.nr; r++) out.push([W3.x0 + k * W3.fw, W3.y0 + r * W3.fh, W3.x0 + k * W3.fw, W3.y0 + (r + 1) * W3.fh, 1]);
  for (let k = 1; k < W3.nr; k++) for (let c = 0; c < W3.nc; c++) out.push([W3.x0 + c * W3.fw, W3.y0 + k * W3.fh, W3.x0 + (c + 1) * W3.fw, W3.y0 + k * W3.fh, 0]);
  return out.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])); })();
export const SAW3 = { x: W3.x0 + 4 * W3.fw, y: 792, R: 112 };   // where the saw hangs (above lane 4)
export const AFIELD = [9, 2];                                      // detail A is taken from this field
const GPU3 = (() => { const s = Math.sqrt(814) * 3.2, x = W3.x0 + 1.15 * W3.fw, y = W3.y1 - 1.7 * W3.fh; return [x, y, x + s, y + s]; })();
// o: {t, wafer, sq, fields, stitch, whole, gpu, detailA, defects, lift, wave, solid, section, lab}
export function drawWafer3(o) {
  if (!vis(W3.cx - W3.R - 560, W3.cy - W3.R - 120, W3.cx + W3.R + 120, W3.cy + W3.R + 140)) return;
  const { cx, cy, R } = W3, d = o.wafer ?? 0; if (d <= 0) return;
  line([[cx - R - 50, cy], [cx + R + 50, cy]], { w: LW.hair, dash: 'center', u: stag(d, 0, 3), nib: false, v: .7 });
  line([[cx, cy - R - 50], [cx, cy + R + 50]], { w: LW.hair, dash: 'center', u: stag(d, 0, 3), nib: false, v: .7 });
  line(waferOutline(cx, cy, R), { w: LW.out, u: stag(d, 1, 3) });
  const sq = o.sq ?? 0; if (sq <= 0) return;
  knock(SQ); line([...SQ, SQ[0]], { w: LW.det * (1 + .5 * (o.whole ?? 0)), u: sq });
  // fields: a hint of circuitry each
  const fu = o.fields ?? 0, NF = W3.nc * W3.nr;
  for (let r = 0; r < W3.nr; r++) for (let c = 0; c < W3.nc; c++) { const u = stag(fu, r * W3.nc + c, NF, .2); if (u <= 0) continue;
    const x = W3.x0 + c * W3.fw, y = W3.y0 + r * W3.fh;
    line([[x + 9, y + 24], [x + W3.fw - 9, y + 24]], { w: LW.hair, v: .5 * u, nib: false }); line(rect(x + 10, y + 40, x + W3.fw - 10, y + W3.fh - 16), { w: LW.hair, closed: true, v: .45 * u, nib: false }); }
  // the wave of the one real thing: every field it reaches lights up, except where a defect sits (it goes round)
  if (o.wave !== undefined && o.wave > -1) lighten(() => {
    for (let r = 0; r < W3.nr; r++) for (let c = 0; c < W3.nc; c++) {
      const x = W3.x0 + c * W3.fw, y = W3.y0 + r * W3.fh, s = (c + .5) / W3.nc * .55 + (r + .5) / W3.nr * .45, b = Math.exp(-(((s - o.wave) / .1) ** 2));
      if (b < .02) continue; const f = [x, y, x + W3.fw, y + W3.fh];
      const bad = DEF3.some(p => inR(p, f)); fillV(rect(f[0] + 3, f[1] + 3, f[2] - 3, f[3] - 3), (bad ? .03 : .2) * b * (o.lift ?? 1));
    }
  });
  // lanes: double hairlines (a scribe lane) until they are joined; lifted off the sheet as glowing bridges; then solid
  const lift = o.lift ?? 0, ox = -22 * lift, oy = -34 * lift;
  if (fu > 0) {
    if (lift > 0) {
      lighten(() => LANE3.forEach(L => fillV(L[4] ? rect(L[0] - 3, L[1], L[0] + 3, L[3]) : rect(L[0], L[1] - 3, L[2], L[1] + 3), .07 * lift)));   // the imprint
      LANE3.forEach(L => fxShadow(L[4] ? rect(L[0] + 40 * lift, L[1] + 60 * lift, L[0] + 46 * lift, L[3] + 60 * lift) : rect(L[0] + 40 * lift, L[1] + 60 * lift - 3, L[2] + 40 * lift, L[1] + 60 * lift + 3), .5 * clamp(lift * 1.5), 10 + 18 * lift));
    }
    LANE3.forEach((L, i) => {
      const u = stag(fu, i, LANE3.length, .25); if (u <= 0) return;
      const [a, b, c2, e, v] = L;
      if (lift > 0) { line([[a + ox, b + oy], [c2 + ox, e + oy]], { w: LW.det * (1 + lift), nib: false }); return; }
      if (o.solid) { line([[a, b], [c2, e]], { w: LW.det, nib: false }); return; }
      for (const s of [-3, 3]) line(v ? [[a + s, b], [c2 + s, e]] : [[a, b + s], [c2, e + s]], { w: LW.hair, u, nib: false, v: .85 });
    });
    if (lift > 0) lighten(() => { g.filter = `blur(${(8 + 10 * (o.glow ?? 0)) * cam.z}px)`; g.strokeStyle = `rgba(255,255,255,${(.25 + .3 * (o.glow ?? 0)) * lift})`; g.lineWidth = 9 * cam.z; g.lineCap = 'round';
      g.beginPath(); LANE3.forEach(L => { const p = S(L[0] + ox, L[1] + oy), q = S(L[2] + ox, L[3] + oy); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }); g.stroke(); g.filter = 'none'; });
  }
  // stitches across every lane: three short wires per segment
  const st = o.stitch ?? 0;
  if (st > 0 && lift <= 0 && !o.solid) LANE3.forEach((L, i) => { const u = stag(st, i, LANE3.length, .2); if (u <= 0) return;
    for (let k = 1; k <= 3; k++) { const q = k / 4, x = lerp(L[0], L[2], q), y = lerp(L[1], L[3], q); line(L[4] ? [[x - 9, y], [x + 9, y]] : [[x, y - 9], [x, y + 9]], { w: LW.thin, u: clamp(u * 3 - (k - 1)), nib: u < 1 && k === 3 }); } });
  if (st >= 1 && o.stLab > 0 && lift <= 0) { const L = LANE3.find(l => l[4] && Math.abs(l[0] - (W3.x0 + W3.fw)) < 1 && l[1] > W3.y0 + 1.5 * W3.fh), p = [L[0], (L[1] + L[3]) / 2];
    line([p, [1960, p[1] - 10], [1930, p[1] - 10]], { w: LW.hair, u: o.stLab, nib: false });
    text(LABELS.stitch, 1920, p[1], { size: 32, align: 'right', u: o.stLab, read: 'stitch' }); }
  // defects (they are still there; the fabric goes round them)
  if (o.defects > 0) DEF3.forEach(p => { fillV(circ(p[0], p[1], 4, 12), o.defects); line(circ(p[0], p[1], 9, 16), { w: LW.hair, v: .6 * o.defects, nib: false }); });
  // the whole square measured, a largest GPU drawn to the same scale
  const wh = o.whole ?? 0;
  if (wh > 0) { dim([W3.x0, W3.y1], [W3.x1, W3.y1], 44, LABELS.side, { u: wh, size: 28, font: FONT.latin, read: 'side' });
    if (wh > .5 && o.areaLab !== false) text(LABELS.area, 1720, 1040, { size: 34, u: clamp(wh * 2 - 1), read: 'area' }); }
  if (o.gpu > 0) { knock(rect(...GPU3)); line(rect(...GPU3), { w: LW.det, closed: true, u: o.gpu });
    if (o.gpu >= .5) { const k = clamp(o.gpu * 2 - 1); hatch(rect(...GPU3), { sp: 9, u: k, v: .6 });
      line([[GPU3[0], (GPU3[1] + GPU3[3]) / 2], [cx - R - 30, GPU3[1] - 30], [cx - R - 60, GPU3[1] - 30]], { w: LW.hair, u: k, nib: false });
      text(LABELS.gpu, cx - R - 72, GPU3[1] - 20, { size: 30, align: 'right', u: k, read: 'gpu' }); } }
  // detail A taken from one field
  if (o.detailA > 0) { const x = W3.x0 + (AFIELD[0] + .5) * W3.fw, y = W3.y0 + (AFIELD[1] + .5) * W3.fh;
    line(circ(x, y, 44, 40), { w: LW.thin, dash: 'phantom', u: o.detailA, nib: false });
    line([[x + 32, y - 30], [DA.cx - DA.R * .74, DA.cy - DA.R * .67]], { w: LW.hair, dash: 'phantom', u: o.detailA, nib: false });
    balloon([x + 31, y - 31], [x + 92, y - 92], 'A', { u: o.detailA, r: 22 }); }
  // section line B–B
  if (o.section > 0) { const y = cy + .5 * W3.fh, u = o.section;
    line([[cx - R - 40, y], [cx + R + 40, y]], { w: LW.det, dash: 'phantom', u, nib: u < 1 });
    if (u >= 1) for (const s of [-1, 1]) { const x = cx + s * (R + 40); line([[x, y - 6], [x, y + 6]], { w: LW.out * 1.4, nib: false }); arrow([x, y + 40], [0, -1], 0, 20, 7); line([[x, y], [x, y + 40]], { w: LW.det, nib: false });
      text('B', x + s * 22, y + 70, { size: 34, align: 'center', font: FONT.latin, read: s < 0 ? 'b1' : 'b2' }); } }
  if (o.lab > 0) text(LABELS.fig3, 1600, 985, { size: 40, u: o.lab, read: 'fig3' });
}

// ——— detail A: one GPU core next to a hundred wafer cores; then the cores, a spare column, a defect and a detour; SRAM beside each ———
export const DA = { cx: 2600, cy: 2330, R: 330 };   // vertical cut: detail A hangs under FIG. 3 (was beside it at 3450, 1330)
const CMP = { side: 210, l: [DA.cx - 150, DA.cy - 30], r: [DA.cx + 150, DA.cy - 30], hit: [.64, .36] };
const MESH = { pitch: 44, cell: 34, n: 15, dx: 700 };        // the mesh sits one panel to the right; the view pans to it
const meshCell = (r, c) => { const x = DA.cx + MESH.dx + (c - (MESH.n - 1) / 2) * MESH.pitch, y = DA.cy + (r - (MESH.n - 1) / 2) * MESH.pitch; return [x - MESH.cell / 2, y - MESH.cell / 2, x + MESH.cell / 2, y + MESH.cell / 2]; };
const BADC = [7, 6], SPAREC = 14;
// o: {t, open, cmp, drop (s since the dot fell, −1), pan, mesh, spare, bad (s since, −1), route, sram, bw, wave, lift, lab}
export function drawDetail(o) {
  const { cx, cy, R } = DA; if ((o.open ?? 0) <= 0 || !vis(cx - R - 60, cy - R - 80, cx + R + 60, cy + R + 120)) return;
  knock(circ(cx, cy, R, 96)); line(circ(cx, cy, R, 120, -Math.PI / 2, -Math.PI / 2 + TAU), { w: LW.out, u: o.open });
  if (o.open > .6) text(LABELS.fig3a, cx - R + 10, cy + R + 64, { size: 40, align: 'left', u: clamp(o.open * 2.5 - 1.5), read: 'fig3a' });
  if (o.open < 1) return;
  const [sx, sy] = S(cx, cy), Rs = R * cam.z - lw(LW.out);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.arc(sx, sy, Rs, 0, TAU); g.clip();
  const pan = -MESH.dx * eio(o.pan ?? 0), P = (x, y) => [x + pan, y];
  // panel 1: the comparison
  if ((o.pan ?? 0) < 1 && (o.cmp ?? 0) > 0) {
    const s = CMP.side, L = [P(CMP.l[0] - s / 2, 0)[0], CMP.l[1] - s / 2], Rr = [P(CMP.r[0] - s / 2, 0)[0], CMP.r[1] - s / 2], u = o.cmp;
    line(rect(L[0], L[1], L[0] + s, L[1] + s), { w: LW.det, closed: true, u });
    line(rect(Rr[0], Rr[1], Rr[0] + s, Rr[1] + s), { w: LW.det, closed: true, u });
    for (let k = 1; k < 10; k++) { const q = clamp(u * 2 - 1); if (q <= 0) break;
      line([[Rr[0] + k * s / 10, Rr[1]], [Rr[0] + k * s / 10, Rr[1] + s]], { w: LW.hair, u: q, nib: false, v: .8 });
      line([[Rr[0], Rr[1] + k * s / 10], [Rr[0] + s, Rr[1] + k * s / 10]], { w: LW.hair, u: q, nib: false, v: .8 }); }
    const lu = clamp(u * 2 - 1);
    if (lu > 0) { const [a, b] = LABELS.gpuCore.split(' ~ '), [c, d] = LABELS.wseCore.split(' ~ ');
      text(a, L[0] + s / 2, L[1] + s + 50, { size: 30, align: 'center', u: lu, read: 'gpuCore' }); text('~ ' + b, L[0] + s / 2, L[1] + s + 88, { size: 28, align: 'center', font: FONT.latin, u: lu, read: 'gpuCoreA' });
      text(c, Rr[0] + s / 2, Rr[1] + s + 50, { size: 30, align: 'center', u: lu, read: 'wseCore' }); text('~ ' + d, Rr[0] + s / 2, Rr[1] + s + 88, { size: 28, align: 'center', font: FONT.latin, u: lu, read: 'wseCoreA' }); }
    // the same defect falls on both
    if (o.drop >= 0) {
      const fall = clamp(o.drop / T(.3)), hit = fall >= 1;
      for (const B of [L, Rr]) { const px = B[0] + CMP.hit[0] * s, py = lerp(B[1] - 160, B[1] + CMP.hit[1] * s, fall * fall);
        fillV(circ(px, py, 6, 14), 1); if (hit) line(circ(px, py, 13, 18), { w: LW.hair, nib: false });
        if (o.drop < T(.3) + .2 && hit) NIBS.push([px, py, 0, 1, 30]); }
      const k = clamp((o.drop - T(.6)) / T(.8));
      if (k > 0) { hatch(rect(L[0], L[1], L[0] + s, L[1] + s), { sp: 10, u: k, v: .85 });
        const c = Math.floor(CMP.hit[0] * 10), r = Math.floor(CMP.hit[1] * 10), q = [Rr[0] + c * s / 10, Rr[1] + r * s / 10, Rr[0] + (c + 1) * s / 10, Rr[1] + (r + 1) * s / 10];
        line([[q[0], q[1]], [q[2], q[3]]], { w: LW.thin, u: clamp(k * 2), nib: false }); line([[q[2], q[1]], [q[0], q[3]]], { w: LW.thin, u: clamp(k * 2 - .5), nib: false }); }
    }
  }
  // panel 2: the cores, a spare column, a defect and the detour
  if ((o.pan ?? 0) > 0 && (o.mesh ?? 0) > 0) {
    const wv = o.wave, lift = o.lift ?? 0;
    for (let r = 0; r < MESH.n; r++) for (let c = 0; c < MESH.n; c++) {
      const b = meshCell(r, c), q = [b[0] + pan, b[1], b[2] + pan, b[3]], u = stag(o.mesh, r + c, 2 * MESH.n, .3); if (u <= 0) continue;
      const spare = c === SPAREC && !(r === BADC[0] && o.route >= 1);
      line(rect(...q), { w: LW.thin, closed: true, u, nib: false, dash: spare && o.spare > 0 ? 'hidden' : undefined, v: spare && o.spare > 0 ? .8 : .95 });
      if (o.sram > 0 && !(r === BADC[0] && c === BADC[1] && o.bad >= 0)) { const k = clamp(o.sram * 3 - (r + c) / (2 * MESH.n) * 2); if (k > 0) for (let p = 0; p < 3; p++) line([[q[2] - 13, q[1] + 8 + p * 5], [q[2] - 4, q[1] + 8 + p * 5]], { w: LW.hair, nib: false, v: .9 * k }); }
      if (wv !== undefined && wv > -1) { const s = (c / MESH.n) * .55 + (r / MESH.n) * .45, br = Math.exp(-(((s - wv) / .12) ** 2)); if (br > .02 && !(r === BADC[0] && c === BADC[1])) lighten(() => fillV(rect(q[0] + 2, q[1] + 2, q[2] - 2, q[3] - 2), .22 * br * lift)); }
    }
    if (o.spare > 0) { const b = meshCell(5, SPAREC), x = DA.cx + 140, y = DA.cy - 196, w = textW(LABELS.spare, 32) + 18;
      line([[b[0] + pan + 6, b[1] + 6], [x + 10, y + 10]], { w: LW.hair, u: o.spare, nib: false });
      knock(rect(x - w / 2, y - 34, x + w / 2, y + 12)); text(LABELS.spare, x, y, { size: 32, align: 'center', u: o.spare, read: 'spare' }); }
    if (o.bad >= 0) { const b = meshCell(...BADC), q = [b[0] + pan, b[1], b[2] + pan, b[3]], fall = clamp(o.bad / T(.3)), px = (q[0] + q[2]) / 2 + 6, py = lerp(q[1] - 150, (q[1] + q[3]) / 2 - 4, fall * fall);
      fillV(circ(px, py, 5, 12), 1);
      const k = clamp((o.bad - T(.5)) / T(.6)); if (k > 0) { line([[q[0], q[1]], [q[2], q[3]]], { w: LW.det, u: clamp(k * 2), nib: false }); line([[q[2], q[1]], [q[0], q[3]]], { w: LW.det, u: clamp(k * 2 - 1), nib: false }); } }
    if (o.route > 0) {   // along row 7, up and over the dead core, back down, on to the spare
      const yc = r => (meshCell(r, 0)[1] + meshCell(r, 0)[3]) / 2, xc = c => (meshCell(0, c)[0] + meshCell(0, c)[2]) / 2 + pan, gap = MESH.pitch / 2;
      const pts = [[xc(0) - gap, yc(7)], [xc(BADC[1] - 1) + gap, yc(7)], [xc(BADC[1] - 1) + gap, yc(6) + gap], [xc(BADC[1] + 1) - gap, yc(6) + gap], [xc(BADC[1] + 1) - gap, yc(7)], [xc(SPAREC), yc(7)]];
      line(pts, { w: LW.out, u: o.route });
      if (o.route >= 1) { arrow([xc(SPAREC) - 18, yc(7)], [-1, 0], 0, 18, 6); const m = [xc(BADC[1]), yc(6) + gap];
        knock(rect(m[0] - 40, m[1] - 70, m[0] + 40, m[1] - 30)); text(LABELS.detour, m[0], m[1] - 38, { size: 32, align: 'center', read: 'detour' }); }
    }
    if (o.sram >= 1 && o.sramLab > 0) { const b = meshCell(10, 4), p = [b[2] + pan - 8, b[1] + 13], x = DA.cx - 40, y = DA.cy + 118;
      line([p, [x, y + 10]], { w: LW.hair, u: o.sramLab, nib: false }); const w = textW(LABELS.sram, 32) + 20; knock(rect(x - w / 2, y - 34, x + w / 2, y + 12));
      text(LABELS.sram, x, y, { size: 32, align: 'center', u: o.sramLab, read: 'sram' }); }
    if (o.bw > 0) { const y = DA.cy + 214, a = [DA.cx - 250, y], b = [DA.cx + 250, y];
      knock(rect(a[0] - 10, y - 60, b[0] + 10, y + 16)); line([a, b], { w: LW.det, u: o.bw, nib: false });
      if (o.bw >= 1) { arrow(a, [1, 0], 0, 18, 6); arrow(b, [-1, 0], 0, 18, 6); }
      text(LABELS.bw, DA.cx, y - 18, { size: 36, align: 'center', u: clamp(o.bw * 1.5 - .5), read: 'bw' }); }
  }
  g.restore();
}

// ——— FIG. 4 · the costs: a 70B model over four wafers; section B–B (power in front, water behind); the partner chip ———
const mini = (x, y, R, u, opt = {}) => {   // a small wafer with its engine square
  if (u <= 0) return; knock(circ(x, y, R, 48)); line(circ(x, y, R, 60, -Math.PI / 2, -Math.PI / 2 + TAU), { w: opt.w ?? LW.det, u, nib: false });
  if (u >= 1) { const h = R * .7; line(rect(x - h, y - h, x + h, y + h), { w: LW.thin, closed: true, nib: false });
    for (let k = 1; k < 4; k++) line([[x - h + k * h / 2, y - h], [x - h + k * h / 2, y + h]], { w: LW.hair, v: .6, nib: false });
    for (let k = 1; k < 3; k++) line([[x - h, y - h + k * 2 * h / 3], [x + h, y - h + k * 2 * h / 3]], { w: LW.hair, v: .6, nib: false }); }
};
export const F4 = { by: 2020, bh: 380, bx: 320, bw: 190, wy: 2215, wx: [740, 990, 1240, 1490], wr: 100,
  sec: { x0: 1840, x1: 2780, y: 2080 }, pair: { chip: [2990, 2140, 3170, 2290], wafer: [3640, 2215], wr: 110 } };
// o: {model, four, links, lab4, sec, secLab, flow (s), kw, chip, wafer, link, dots (s or −1), read, write, scale, mw, lab}
export function drawCost(o) {
  if (!vis(250, 1900, 3900, 2660)) return;
  const { bx, by, bw, bh } = F4;
  if (o.lab > 0) text(LABELS.fig4, bx - 20, by - 40, { size: 40, u: o.lab, read: 'fig4' });
  if (o.model > 0) {
    knock(rect(bx, by, bx + bw, by + bh)); line(rect(bx, by, bx + bw, by + bh), { w: LW.out, closed: true, u: o.model });
    for (let k = 1; k < 16; k++) line([[bx + 14, by + k * bh / 16], [bx + bw - 14, by + k * bh / 16]], { w: LW.hair, v: .55, u: clamp(o.model * 2 - 1), nib: false });
    if (o.model >= 1) text(LABELS.model, bx - 20, by + bh + 52, { size: 32, read: 'model' });
  }
  // four wafers, a quarter of the model each; only activations pass between them
  F4.wx.forEach((x, i) => {
    const u = stag(o.four ?? 0, i, 4, .4); if (u <= 0) return;
    mini(x, F4.wy, F4.wr, u);
    const y0 = by + i * bh / 4, y1 = y0 + bh / 4;
    if (u >= 1) { line([[bx + bw + 6, y0 + 4], [bx + bw + 6, y1 - 4]], { w: LW.det, nib: false });
      line([[bx + bw + 10, (y0 + y1) / 2], [x - F4.wr - 12, F4.wy + (i - 1.5) * 26]], { w: LW.hair, v: .8, nib: false, dash: 'hidden' }); }
  });
  if (o.links > 0) for (let i = 0; i < 3; i++) { const a = [F4.wx[i] + F4.wr + 4, F4.wy], b = [F4.wx[i + 1] - F4.wr - 4, F4.wy]; line([a, b], { w: LW.thin, u: stag(o.links, i, 3), nib: false }); }
  if (o.links >= 1) { text(LABELS.act, (F4.wx[1] + F4.wx[2]) / 2, F4.wy - F4.wr - 30, { size: 30, align: 'center', read: 'act' });
    text(LABELS.wafers, (F4.wx[1] + F4.wx[2]) / 2, F4.wy + F4.wr + 66, { size: 36, align: 'center', read: 'wafers' }); }
  // section B–B
  const { x0, x1, y } = F4.sec, su = o.sec ?? 0;
  if (su > 0) {
    const P = [x0, y, x1, y + 56], Wf = [x0, y + 72, x1, y + 86], C = [x0, y + 102, x1, y + 200];
    line(rect(...P), { w: LW.det, closed: true, u: stag(su, 0, 3) }); line(rect(...Wf), { w: LW.det, closed: true, u: stag(su, 1, 3) }); line(rect(...C), { w: LW.det, closed: true, u: stag(su, 2, 3) });
    const hu = clamp(su * 2 - 1);
    if (hu > 0) { hatch(rect(...P), { sp: 16, u: hu, v: .6 }); fillV(rect(Wf[0] + 2, Wf[1] + 2, Wf[2] - 2, Wf[3] - 2), .85 * hu);
      const ch = []; for (let k = 0; k < 13; k++) ch.push([x0 + 40 + k * (x1 - x0 - 80) / 12, y + 151]);
      g.save(); hatch(rect(...C), { sp: 12, u: hu, v: .5, ang: -Math.PI / 4 }); g.restore();
      ch.forEach(([cxh, cyh]) => { knock(circ(cxh, cyh, 18, 24)); line(circ(cxh, cyh, 18, 28), { w: LW.thin, u: hu, nib: false }); });
      // power: arrows straight down into the wafer face; water: a dot circling in every channel
      for (let k = 0; k < 16; k++) { const xa = x0 + 30 + k * (x1 - x0 - 60) / 15; line([[xa, y - 50], [xa, y - 12]], { w: LW.thin, u: hu, nib: false }); if (hu >= 1) arrow([xa, y - 4], [0, -1], 0, 12, 4.5); }
      if (o.flow >= 0) ch.forEach(([cxh, cyh], k) => { const a = o.flow * 5 + k * .9; fillV(circ(cxh + Math.cos(a) * 10, cyh + Math.sin(a) * 10, 3.5, 10), .9); });
    }
    if (o.secLab > 0) { const lx = x0 - 30, L = (s, yy, id) => text(s, lx, yy, { size: 30, align: 'right', u: o.secLab, read: id });
      L(LABELS.power, y + 38, 'power'); L(LABELS.wafer, y + 90, 'waferL'); L(LABELS.cold, y + 162, 'cold');
      text(LABELS.secB, x0, y - 74, { size: 36, u: o.secLab, read: 'secB' }); }
    if (o.kw > 0) text(LABELS.kw, (x0 + x1) / 2, y + 262, { size: 46, align: 'center', u: o.kw, read: 'kw' });
  }
  // the partner: another chip reads the question, the wafer writes the answer; then the wafers multiply
  const pr = F4.pair, c = pr.chip;
  if (o.chip > 0) { knock(rect(...c)); line(rect(...c), { w: LW.out, closed: true, u: o.chip });
    if (o.chip >= 1) { for (let k = 0; k < 6; k++) { const xx = c[0] + 20 + k * (c[2] - c[0] - 40) / 5; line([[xx, c[1] - 14], [xx, c[1]]], { w: LW.thin, nib: false }); line([[xx, c[3]], [xx, c[3] + 14]], { w: LW.thin, nib: false }); }
      line(rect(c[0] + 40, c[1] + 40, c[2] - 40, c[3] - 40), { w: LW.hair, closed: true, nib: false, v: .7 }); } }
  if (o.wafer > 0) mini(pr.wafer[0], pr.wafer[1], pr.wr, o.wafer, { w: LW.out });
  const a = [c[2] + 16, (c[1] + c[3]) / 2], b = [pr.wafer[0] - pr.wr - 16, pr.wafer[1]];
  if (o.link > 0) { line([a, b], { w: LW.det, u: o.link, nib: o.link < 1 }); if (o.link >= 1) arrow(b, [-1, 0], 0, 20, 7); }
  if (o.dots >= 0) for (let k = 0; k < 3; k++) { const q = ((o.dots / (2 * 0.6) + k / 3) % 1); fillV(circ(lerp(a[0], b[0], q), a[1], 7, 14), 1); }
  if (o.read > 0) text(LABELS.other, (c[0] + c[2]) / 2, c[3] + 70, { size: 32, align: 'center', u: o.read, read: 'other' });
  if (o.write > 0) text(LABELS.wse, pr.wafer[0], pr.wafer[1] + pr.wr + 56, { size: 32, align: 'center', u: o.write, read: 'wseL' });
  if (o.scale > 0) { const n = 9; for (let k = 0; k < n; k++) mini(3010 + k * 82, 2500, 32, stag(o.scale, k, n, .3), { w: LW.thin });
    if (o.mw > 0) text(LABELS.mw, 3010 + n * 82 - 10, 2514, { size: 36, font: FONT.latin, u: o.mw, read: 'mw' }); }
}
