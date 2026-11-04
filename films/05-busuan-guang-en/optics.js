// The figures of AI-05, drawn straight onto the portrait sheet (3000 × 5600): FIG. 1 (one multiplication: a light source, a grey glass,
// a detector), FIG. 2 → FIG. 3 (one multiply-add: four beams through four filters into one lens and one detector; then four colours
// in every beam and a prism that sorts the answers), FIG. 4 (a photonic processor, the time it waits for data, the conversions),
// FIG. 5 (today: a switch whose optics move from the front panel to the chip's side) and the fibre that carries the answer to the header.
// Light is drawn as a band whose width is its brightness; colours are drawn as wavelengths (sine lines of different periods).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow, NIBS } from './draw.js';
import { vis } from './sheet.js';
import { LABELS } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => s.split('\n').forEach((l, i) => text(l, x, y + i * (o.size ?? 34) * 1.2, { size: 34, u, nib: u < 1, read: u >= 1 ? l : false, ...o }));   // English cut: '\n' breaks a label

// ——— light: a path of nodes {p, w (band width), v (brightness)}; drawn on by length (u), with a glowing head while it travels ———
// returns the head point (or null); o: {edge (edge-line brightness), fill (band brightness), glow (halo strength), halo (Path2D to collect into)}
function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i].p[0] - P[i - 1].p[0], P[i].p[1] - P[i - 1].p[1]); return L; }
function beam(P, u = 1, o = {}) {
  if (u <= 0 || P.length < 2) return null;
  const L = plen(P) * u; let acc = 0, head = null;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]); if (l <= 0) continue;
    const k = clamp((L - acc) / l); if (k <= 0) break;
    const tx = (b.p[0] - a.p[0]) / l, ty = (b.p[1] - a.p[1]) / l, nx = -ty, ny = tx;
    const q = [lerp(a.p[0], b.p[0], k), lerp(a.p[1], b.p[1], k)], wq = lerp(a.w, b.w, k), vq = lerp(a.v ?? 1, b.v ?? 1, k);
    const poly = [[a.p[0] + nx * a.w / 2, a.p[1] + ny * a.w / 2], [q[0] + nx * wq / 2, q[1] + ny * wq / 2], [q[0] - nx * wq / 2, q[1] - ny * wq / 2], [a.p[0] - nx * a.w / 2, a.p[1] - ny * a.w / 2]];
    const fv = (o.fill ?? .22) * ((a.v ?? 1) + vq) / 2;
    if (fv > 0) lighten(() => fillV(poly, fv));
    if (o.polys) o.polys.push(poly);
    if (o.halo) { const s = poly.map(p => S(p[0], p[1])); o.halo.moveTo(s[0][0], s[0][1]); s.slice(1).forEach(p => o.halo.lineTo(p[0], p[1])); o.halo.closePath(); }
    if ((o.edge ?? .8) > 0) { line([poly[0], poly[1]], { w: LW.hair, nib: false, v: o.edge ?? .8 }); line([poly[3], poly[2]], { w: LW.hair, nib: false, v: o.edge ?? .8 }); }
    if (k < 1) { head = q; break; }
    acc += l;
  }
  if (head && o.nib !== false) NIBS.push([head[0], head[1], 0, 1, 22]);
  return head;
}
// wavelengths inside a band: n sine lines with their own periods, phase-shifted by `ph` (travelling light), along the same path
export const LAM = [22, 31, 43, 60];           // periods of λ1..λ4 (sheet units)
function waves(P, u, lams, o = {}) {
  if (u <= 0) return;
  const L = plen(P) * u; let acc = 0;
  lams.forEach((lam, j) => {
    const pts = []; acc = 0;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]); if (l <= 0) continue;
      const tx = (b.p[0] - a.p[0]) / l, ty = (b.p[1] - a.p[1]) / l, nx = -ty, ny = tx, n = Math.ceil(l / 4);
      for (let s = 0; s <= n; s++) {
        const d = acc + l * s / n; if (d > L) break;
        const w = lerp(a.w, b.w, s / n) * .42 * (o.amp ?? 1), off = (o.offs ? o.offs[j] : 0) * lerp(a.w, b.w, s / n) * .5;
        const y = Math.sin(TAU * (d / lam - (o.ph || 0)) + j * 1.3) * w;
        pts.push([a.p[0] + tx * l * s / n + nx * (y + off), a.p[1] + ty * l * s / n + ny * (y + off)]);
      }
      acc += l; if (acc > L) break;
    }
    line(pts, { w: o.w ?? LW.hair, nib: false, v: o.v ?? .9 });
  });
}
// a glow over everything collected in a Path2D (one blur pass per frame)
function glowPath(p, r, a) { if (a <= 0) return; lighten(() => { g.filter = `blur(${r * cam.z}px)`; g.fillStyle = `rgba(255,255,255,${a})`; g.fill(p); g.filter = 'none'; }); }
// a photodetector: a small box with the photodiode's two arrows coming in
function detector(x, y, wd, u, o = {}) {
  if (u <= 0) return;
  const h = o.h ?? 40;
  knock(rect(x - wd / 2, y, x + wd / 2, y + h)); line(rect(x - wd / 2, y, x + wd / 2, y + h), { w: LW.det, closed: true, u, nib: false, v: o.v });
  if (u >= 1) { hatch(rect(x - wd / 2, y + h * .55, x + wd / 2, y + h), { sp: 9, v: .6 * (o.v ?? 1) }); line([[x - wd / 2, y + h * .55], [x + wd / 2, y + h * .55]], { w: LW.hair, nib: false, v: o.v }); }
  if ((o.lit ?? 0) > 0) lighten(() => { g.filter = `blur(${14 * cam.z}px)`; fillV(rect(x - wd / 2 - 10, y - 10, x + wd / 2 + 10, y + h + 10), .55 * o.lit); g.filter = 'none'; });
}
function source(x, y, u, o = {}) {   // a light source: a box with an emitter window
  if (u <= 0) return;
  const w = o.w ?? 90, h = o.h ?? 70;
  knock(rect(x - w / 2, y - h, x + w / 2, y)); line(rect(x - w / 2, y - h, x + w / 2, y), { w: LW.out, closed: true, u, nib: false });
  if (u >= 1) { line(rect(x - w * .28, y - 14, x + w * .28, y), { w: LW.thin, closed: true, nib: false }); hatch(rect(x - w / 2, y - h, x + w / 2, y - h * .55), { sp: 10, v: .5 }); }
  if ((o.on ?? 0) > 0) lighten(() => { g.filter = `blur(${10 * cam.z}px)`; fillV(rect(x - w * .3, y - 16, x + w * .3, y + 4), .7 * o.on); g.filter = 'none'; });
}
function filterGlass(x, y, wd, h, trans, u) {   // a grey glass: denser hatching = darker
  if (u <= 0) return;
  knock(rect(x - wd / 2, y, x + wd / 2, y + h)); line(rect(x - wd / 2, y, x + wd / 2, y + h), { w: LW.det, closed: true, u, nib: false });
  if (u >= 1) hatch(rect(x - wd / 2, y, x + wd / 2, y + h), { sp: 5 + 14 * trans, v: .75 });
}

// ——— FIG. 1: one multiplication ———
export const F1 = { x: 820, src: 1330, fy: 1585, fh: 36, dy: 1880, W: 56, inp: .8, tr: .5 };
// o: {title, src, fire (0–1 the beam drawn), labIn, labW, labOut, formula, glow (0–1 halo while the sheet is dark), lit}
export function drawFig1(o) {
  if (!vis(200, 1150, 1500, 2100)) return;
  const { x, src, fy, fh, dy, W, inp, tr } = F1;
  text(LABELS.fig1, 430, 1205, { size: 40, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig1' : false });
  line([[x, 1180], [x, 2000]], { w: LW.hair, dash: 'center', u: o.axis ?? 0, nib: false, v: .55 });
  source(x, src, o.src ?? 0, { on: o.fire > 0 ? 1 : 0 });
  filterGlass(x, fy, 200, fh, tr, o.src ?? 0);
  detector(x, dy, 110, o.src ?? 0, { h: 46, lit: o.lit ?? 0 });
  const halo = new Path2D();
  beam([{ p: [x, src + 2], w: W * inp, v: 1 }, { p: [x, fy], w: W * inp, v: 1 }, { p: [x, fy + fh], w: W * inp * tr, v: .55 }, { p: [x, dy - 2], w: W * inp * tr, v: .55 }], o.fire ?? 0, { halo, fill: .3 });
  glowPath(halo, 14, .35 * (o.glow ?? 0) + .12);
  lab(LABELS.src, x + 70, src - 22, o.title ?? 0, { size: 30, nib: false });
  lab(LABELS.inp, x - 60, 1470, o.labIn ?? 0, { align: 'right' });
  lab(LABELS.w, x + 130, fy + 30, o.labW ?? 0);
  lab(LABELS.out, x + 90, dy + 36, o.labOut ?? 0);
  if ((o.formula ?? 0) > 0) text(LABELS.mul, x, 2020, { size: 76, align: 'center', font: FONT.latin, u: o.formula, read: o.formula >= 1 ? 'mul' : false });
}

// ——— FIG. 2 / FIG. 3: four beams, four filters, one lens; later four colours in each beam and a prism ———
export const F2 = { xs: [560, 780, 1000, 1220], sy: 2330, fy: 2530, fh: 30, ly: 2800, lx0: 440, lx1: 1340, cx: 890, fx: 890, fyF: 3130, W: 58,
  X: [.9, .3, .6, .5], Wt: [.5, .8, .2, .6], py: 3135, dets: [650, 810, 970, 1130], dy4: 3420 };
const lensPts = () => { const { lx0, lx1, ly } = F2, p = [], n = 40, h = 46, r = (lx1 - lx0) / 2, c = (lx0 + lx1) / 2;
  for (let k = 0; k <= n; k++) { const a = Math.PI + Math.PI * k / n; p.push([c + Math.cos(a) * r, ly + Math.sin(a) * h]); }
  for (let k = 1; k < n; k++) { const a = Math.PI * k / n; p.push([c + Math.cos(a) * r, ly + Math.sin(a) * h]); }
  return p; };
// the beam paths: source → filter → lens → focus (FIG. 2), or → prism and out to its own detector (the output beams)
const pathIn = i => { const { xs, sy, fy, fh, ly, fx, fyF, W, X, Wt } = F2, x = xs[i];
  return [{ p: [x, sy + 2], w: W * X[i], v: 1 }, { p: [x, fy], w: W * X[i], v: 1 }, { p: [x, fy + fh], w: W * X[i] * Wt[i], v: .6 }, { p: [x, ly], w: W * X[i] * Wt[i], v: .6 }, { p: [fx, fyF], w: 4, v: .9 }]; };
const pathOut = j => { const { fx, py, dets, dy4 } = F2; return [{ p: [fx, py + 40], w: 10, v: .9 }, { p: [dets[j], dy4 - 4], w: 22, v: .9 }]; };
// o: {title, strike, rename, src, rays (0–1), filters, lens, det, labIn, labW, conv (lens → focus 0–1), sumLab, eq, run (−1, or 0–1 a pulse through),
//     waves (0–1), lamLab, erase, prism, outs, dets, prismLab, answers, real (0–1 the one real thing), ph (wave phase), fan, kick, t}
export function drawFig2(o) {
  if (!vis(150, 2150, 1800, 3600)) return;
  const { xs, sy, fy, fh, ly, lx0, lx1, cx, fx, fyF, W, X, Wt, py, dets, dy4 } = F2, t = o.t || 0, real = o.real ?? 0;
  // the title, rewritten: FIG. 2 struck through, FIG. 3 lettered under it
  const ut = o.title ?? 0;
  text(LABELS.fig2, 300, 2190, { size: 40, u: ut, nib: false, v: 1 - .45 * (o.strike ?? 0), read: ut >= 1 && (o.strike ?? 0) <= 0 ? 'fig2' : false });
  if ((o.strike ?? 0) > 0) line([[290, 2177], [290 + textW(LABELS.fig2, 40) + 20, 2177]], { w: LW.det, u: o.strike, nib: o.strike < 1 });
  if ((o.rename ?? 0) > 0) text(LABELS.fig3, 340 + textW(LABELS.fig2, 40), 2190, { size: 40, u: o.rename, read: o.rename >= 1 ? 'fig3' : false });
  line([[cx, 2240], [cx, 3290]], { w: LW.hair, dash: 'center', u: o.lens ?? 0, nib: false, v: .5 });
  xs.forEach((x, i) => { source(x, sy, stag(o.src ?? 0, i, 4, .6), { w: 84, h: 64, on: (o.rays ?? 0) > 0 ? 1 : 0 }); filterGlass(x, fy, 130, fh, Wt[i], stag(o.filters ?? 0, i, 4, .6)); });
  // the lens
  if ((o.lens ?? 0) > 0) { const lp = lensPts(); knock(lp); line(lp, { w: LW.out, closed: true, u: o.lens, nib: false }); }
  // the detector at the focus (rubbed out when the prism comes)
  const ud = (o.det ?? 0) * (1 - (o.erase ?? 0));
  detector(fx, fyF + 4, 90, ud, { h: 42, v: 1 - (o.erase ?? 0) * .6, lit: (o.run ?? -1) >= .9 && (o.erase ?? 0) <= 0 ? clamp((1.25 - o.run) * 4) : 0 });
  // the beams: straight to the lens, then bent to the focus (conv); the prism's four output beams (one colour each)
  const halo = new Path2D(), rays = o.rays ?? 0, conv = o.conv ?? 0, lift = 12 * real;
  const hy = -lift * 1.2, hx = -lift * .8;   // the real light lifts off the paper (up and to the left; its shadow falls right and down)
  for (let i = 0; i < 4; i++) {
    const P = pathIn(i), r = stag(rays, i, 4, .7), full = P.slice(0, 4);
    const uIn = r < 1 ? r * plen(full) / plen(P) : (plen(full) + conv * (plen(P) - plen(full))) / plen(P);
    const PP = P.map(n => ({ ...n, p: [n.p[0] + hx, n.p[1] + hy] }));
    const polys = [];
    beam(PP, uIn, { halo: real > 0 ? halo : null, polys, fill: .2 + .25 * real, edge: .8 * (1 - real * .5), nib: rays < 1 || conv < 1 });
    if (real > 0) polys.forEach(q => { fxShadow(q.map(([a, b]) => [a - hx + 18 * real, b - hy + 24 * real]), .4 * real, 6); lighten(() => fillV(q.map(([a, b]) => [a - hx, b - hy]), .05 * real)); });   // shadow; the pale imprint where it was drawn
    if ((o.waves ?? 0) > 0) waves(PP, Math.min(uIn, o.waves * 1.02), LAM, { ph: o.ph || 0, v: .85, w: LW.hair * (1 + real), offs: [-.5, -.17, .17, .5] });
  }
  // a pulse of light running through once (FIG. 2: one trip does the multiply and the add)
  if ((o.run ?? -1) >= 0 && o.run < 1) lighten(() => { const p = new Path2D();
    for (let i = 0; i < 4; i++) { const P = pathIn(i), L = plen(P), d = o.run * L; let acc = 0;
      for (let k = 1; k < P.length; k++) { const a = P[k - 1].p, b = P[k].p, l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (acc + l >= d) { const q = S(lerp(a[0], b[0], (d - acc) / l), lerp(a[1], b[1], (d - acc) / l)); p.moveTo(q[0] + 20 * cam.z, q[1]); p.arc(q[0], q[1], 20 * cam.z, 0, TAU); break; } acc += l; } }
    g.filter = `blur(${10 * cam.z}px)`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(p); g.filter = 'none'; });
  // the prism at the focus, four output beams (the colours sorted), four detectors with their answers
  const up = o.prism ?? 0;
  if (up > 0) { const tri = [[fx, py - 18], [fx + 74, py + 92], [fx - 74, py + 92]]; knock(tri); line(tri, { w: LW.out, closed: true, u: up, nib: false }); if (up >= 1) hatch(tri, { sp: 16, v: .35 }); }
  for (let j = 0; j < 4; j++) {
    const uo = stag(o.outs ?? 0, j, 4, .6), P = pathOut(j).map(n => ({ ...n, p: [n.p[0] + hx, n.p[1] + hy] }));
    if (uo > 0) {
      const fan = real > 0 ? (o.fan ?? 1) : 1;
      if (fan > 0) { beam(P, uo * fan, { halo: real > 0 ? halo : null, fill: .25 + .3 * real, edge: .7, nib: uo < 1 }); waves(P, uo * fan, [LAM[j]], { ph: o.ph || 0, v: .9, w: LW.hair * (1 + real), amp: .9 }); }
    }
    detector(dets[j], dy4, 70, stag(o.dets ?? 0, j, 4, .6), { h: 36, lit: (o.kick ?? 0) * (1 - (o.settle ?? 0)) });
    if ((o.answers ?? 0) > 0) text('y' + (j + 1), dets[j], dy4 + 84, { size: 32, align: 'center', font: FONT.latin, u: stag(o.answers, j, 4, .6), nib: false });
  }
  glowPath(halo, 8 + 14 * real, .18 + .5 * real);
  // labels
  lab(LABELS.in2, 250, sy - 44, o.labIn ?? 0, { size: 32 });
  lab(LABELS.w2, 250, fy + 4, o.labW ?? 0, { size: 32 });
  lab(LABELS.lens, lx1 + 30, ly + 14, o.lens >= 1 ? (o.labW ?? 0) : 0, { size: 30 });
  lab(LABELS.det2, fx + 70, fyF + 36, (o.sumLab ?? 0) * (1 - (o.erase ?? 0)), { size: 30, v: 1 - (o.erase ?? 0) });
  lab(LABELS.sum, fx + 70, fyF - 30, (o.sumLab ?? 0) * (1 - (o.erase ?? 0)), { size: 34, v: 1 - (o.erase ?? 0) });
  if ((o.eq ?? 0) > 0 && (o.erase ?? 0) < 1) text(LABELS.eq, cx, fyF + 140, { size: 44, align: 'center', font: FONT.latin, u: o.eq, v: 1 - (o.erase ?? 0), read: o.eq >= 1 && (o.erase ?? 0) <= 0 ? 'eq' : false });
  lab(LABELS.lam1, 250, 2640, o.lamLab ?? 0, { size: 28 }); lab(LABELS.lam2, 250, 2718, clamp((o.lamLab ?? 0) * 2 - 1), { size: 26 });
  lab(LABELS.prism, fx + 100, py + 60, o.prismLab ?? 0, { size: 30 });
  lab(LABELS.ans, cx, dy4 + 146, o.answers ?? 0, { align: 'center', size: 34 });
  // the input brightness and filter values, small, beside each beam
  if ((o.labIn ?? 0) > 0) xs.forEach((x, i) => text('x' + (i + 1) + ' ' + X[i], x, sy - 82, { size: 24, align: 'center', font: FONT.latin, u: stag(o.labIn, i, 4, .6), nib: false, v: .85 }));
  if ((o.labW ?? 0) > 0) xs.forEach((x, i) => text('w' + (i + 1) + ' ' + Wt[i], x + 24, fy + fh + 40, { size: 24, font: FONT.latin, u: stag(o.labW, i, 4, .6), nib: false, v: .85 }));
}
// ——— FIG. 4: a photonic processor (schematic); the time one job waits for data; the conversions at both ends ———
export const F4 = { px0: 300, py0: 3720, px1: 1000, py1: 4250, bx0: 1300, bx1: 2450, by: 3800, bh: 70, split: .4, cy: 4100 };
// o: {title, pkg, chiplets, lm, bar, barLab, shrink (0–1 the compute part shrinks to nothing), infLab, two, wait, conv, convLab, flash (0–1 the conversions flare)}
export function drawFig4(o) {
  if (!vis(150, 3580, 2900, 4450)) return;
  const { px0, py0, px1, py1, bx0, bx1, by, bh, split, cy } = F4;
  text(LABELS.fig4, 300, 3665, { size: 40, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig4' : false });
  // the package: a substrate and six chips; each chip a photonic core (waveguides with interferometer bulges) over its control die
  const up = o.pkg ?? 0;
  if (up > 0) {
    line(rect(px0, py0, px1, py1), { w: LW.out * 1.1, closed: true, u: up, nib: false });
    line(rect(px0 + 14, py0 + 14, px1 - 14, py1 - 14), { w: LW.hair, closed: true, u: up, nib: false, v: .6 });
  }
  for (let k = 0; k < 6; k++) {
    const uu = stag(o.chiplets ?? 0, k, 6, .4); if (uu <= 0) continue;
    const c = k % 3, r = Math.floor(k / 3), x = px0 + 40 + c * 215, y = py0 + 40 + r * 245;
    knock(rect(x, y, x + 190, y + 215)); line(rect(x, y, x + 190, y + 215), { w: LW.det, closed: true, u: uu, nib: false });
    if (uu >= 1) {
      hatch(rect(x, y + 150, x + 190, y + 215), { sp: 10, v: .5 }); line([[x, y + 150], [x + 190, y + 150]], { w: LW.hair, nib: false });
      for (let q = 0; q < 4; q++) { const yy = y + 26 + q * 30, pts = [];
        for (let s = 0; s <= 40; s++) { const xx = x + 14 + s * 4.05, bump = (s > 12 && s < 20) || (s > 26 && s < 34) ? Math.sin(Math.PI * ((s > 20 ? s - 26 : s - 12) / 8)) * 9 * (q % 2 ? 1 : -1) : 0; pts.push([xx, yy + bump]); }
        line(pts, { w: LW.hair, nib: false, v: .8 }); }
    }
  }
  lab(LABELS.pkg, px0, py1 + 62, o.lm ?? 0, { size: 32 });
  lab(LABELS.lm, px0, py1 + 112, o.lm ?? 0, { size: 32 });
  // one job's time: compute | wait for data (hatched). The compute part shrinks to nothing; the bar only loses 40 %.
  const ub = o.bar ?? 0, sh = eio(o.shrink ?? 0), xs = bx0 + (bx1 - bx0) * split * (1 - sh);
  if (ub > 0) {
    lab(LABELS.bar, bx0, by - 30, o.barLab ?? 0, { size: 32 });
    const xr = lerp(bx1, bx1 - (bx1 - bx0) * split, sh);   // the bar's right end comes in as the compute part vanishes
    const xw0 = lerp(bx0 + (bx1 - bx0) * split, bx0, sh);
    if (sh < 1) line(rect(bx0, by, xw0, by + bh), { w: LW.det, closed: true, u: clamp(ub * 2), nib: false, dash: sh > 0 ? 'hidden' : undefined });
    line(rect(xw0, by, xr, by + bh), { w: LW.det, closed: true, u: clamp(ub * 2 - .4), nib: false });
    if ((o.wait ?? 0) > 0) hatch(rect(xw0, by, xr, by + bh), { sp: 12, u: o.wait, v: .75 });
    if (sh < .9 && ub >= 1) text(LABELS.calc, (bx0 + xw0) / 2, by + bh / 2 + 14, { size: 36, align: 'center', nib: false, v: 1 - sh, read: sh <= 0 ? 'calc' : false });
    lab(LABELS.wait, (xw0 + xr) / 2, by + bh + 52, o.barLab ?? 0, { size: 32, align: 'center' });
    if (sh > 0) line([[bx1, by - 8], [bx1, by + bh + 8]], { w: LW.hair, dash: 'hidden', nib: false, v: .6 });
    lab(LABELS.inf, bx0, by + bh + 108, o.infLab ?? 0, { size: 32 });
    // a dimension: the old length and the new one, "not even twice as fast"
    const ut = o.two ?? 0;
    if (ut > 0) { const yd = by + bh + 170; line([[bx0, yd], [lerp(bx0, xr, eo(ut)), yd]], { w: LW.hair, nib: false }); line([[bx0, yd - 14], [bx0, yd + 14]], { w: LW.hair, nib: false });
      if (ut >= 1) { line([[xr, yd - 14], [xr, yd + 14]], { w: LW.hair, nib: false }); arrow([bx0, yd], [1, 0], 0, 16, 4.5); arrow([xr, yd], [-1, 0], 0, 16, 4.5); }
      lab(LABELS.two, (bx0 + xr) / 2, yd - 18, clamp(ut * 2 - 1), { size: 40, align: 'center' }); }
  }
  // the conversions: digital → [electric → light] → [light computes] → [light → electric] → digital
  const uc = o.conv ?? 0;
  if (uc > 0) {
    const labs = [LABELS.d2a, LABELS.e2o, LABELS.core, LABELS.o2e, LABELS.d2b], bw = 180, gap = (bx1 - bx0 - 5 * bw) / 4;
    labs.forEach((s, k) => {
      const uu = stag(uc, k, 5, .5); if (uu <= 0) return; const x = bx0 + k * (bw + gap), box = k > 0 && k < 4;
      if (box) { knock(rect(x, cy, x + bw, cy + 90)); line(rect(x, cy, x + bw, cy + 90), { w: k === 2 ? LW.out : LW.det, closed: true, u: uu, nib: false }); }
      if (uu >= 1) text(s, x + bw / 2, cy + 58, { size: 32, align: 'center', nib: false, read: 'conv' + k });
      if (k > 0 && uu > 0) { line([[x - gap + 6, cy + 45], [x - 8, cy + 45]], { w: LW.thin, u: uu, nib: false }); if (uu >= 1) arrow([x - 8, cy + 45], [-1, 0], 0, 14, 4.5); }
      if ((k === 1 || k === 3) && (o.flash ?? 0) > 0) lighten(() => { g.filter = `blur(${12 * cam.z}px)`; fillV(rect(x - 6, cy - 6, x + bw + 6, cy + 96), .35 * o.flash); g.filter = 'none'; });
    });
    if ((o.convLab ?? 0) > 0) { const x1 = bx0 + (bw + gap) + bw / 2, x3 = bx0 + 3 * (bw + gap) + bw / 2;
      line([[x1, cy + 96], [x1, cy + 140], [x3, cy + 140], [x3, cy + 96]], { w: LW.hair, u: clamp(o.convLab * 2), nib: false });
      lab(LABELS.conv, (x1 + x3) / 2, cy + 196, clamp(o.convLab * 2 - 1), { size: 34, align: 'center' }); }
  }
}

// ——— FIG. 5: the switch. Pluggable modules on the front panel, joined to the chip by long copper traces; then the optics move to the chip ———
export const F5 = { bx0: 330, by0: 4540, bx1: 1180, by1: 5100, cx0: 700, cy0: 4690, cx1: 1000, cy1: 4970, my: k => 4580 + k * 84, ey: k => 4702 + k * 44, fx: 150 };
const tracePts = k => { const { cx0, my } = F5, y = F5.cy0 + 32 + k * 44, ym = my(k) + 28; return [[cx0, y], [580, y], [490, ym], [380, ym]]; };
const fiberPts = (k, cpo) => { const { my, ey, fx } = F5, y = lerp(my(k) + 28, ey(k) + 20, cpo), x0 = lerp(260, 640, cpo); return [[x0, y], [fx + 40 + k * 8, y], [fx + 40 + k * 8, 4520 - k * 8]]; };
// o: {title, board, chip, mods, traces, fibers, pulses (s, −1), copper (0–1 the traces glow: the long way), cpo (0–1 the engines slide in), short, nv, lab}
export function drawFig5(o) {
  if (!vis(80, 4400, 1400, 5300)) return;
  const { bx0, by0, bx1, by1, cx0, cy0, cx1, cy1, my, ey } = F5, cpo = eio(o.cpo ?? 0);
  text(LABELS.fig5, 300, 4490, { size: 40, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig5' : false });
  if ((o.board ?? 0) > 0) line(rect(bx0, by0, bx1, by1), { w: LW.out, closed: true, u: o.board, nib: false });
  // the switch chip: package, die, a grid of serdes pads along its edge
  const uc = o.chip ?? 0;
  if (uc > 0) {
    knock(rect(cx0, cy0, cx1, cy1)); line(rect(cx0, cy0, cx1, cy1), { w: LW.out, closed: true, u: uc, nib: uc < 1 });
    if (uc >= 1) { line(rect(cx0 + 50, cy0 + 50, cx1 - 50, cy1 - 50), { w: LW.det, closed: true, nib: false }); hatch(rect(cx0 + 50, cy0 + 50, cx1 - 50, cy1 - 50), { sp: 14, v: .45 }); }
    lab(LABELS.sw, (cx0 + cx1) / 2, cy1 + 50, o.lab ?? 0, { size: 32, align: 'center' });
  }
  // copper traces (shrinking to stubs once the engines sit by the chip)
  for (let k = 0; k < 6; k++) {
    const ut = stag(o.traces ?? 0, k, 6, .5); if (ut <= 0) continue;
    const P = tracePts(k), stub = [[cx0, P[0][1]], [cx0 - 8, P[0][1]]];
    if (cpo < .98) line(P, { w: LW.det, u: ut, nib: false, v: 1 - .75 * cpo, dash: cpo > .2 ? 'hidden' : undefined });
    if (cpo > 0) line(stub, { w: LW.det, nib: false, u: cpo });
  }
  if ((o.copper ?? 0) > 0 && cpo < 1) lighten(() => { const p = new Path2D(); for (let k = 0; k < 6; k++) { const P = tracePts(k).map(q => S(q[0], q[1])); p.moveTo(P[0][0], P[0][1]); P.slice(1).forEach(q => p.lineTo(q[0], q[1])); }
    g.filter = `blur(${7 * cam.z}px)`; g.strokeStyle = `rgba(255,255,255,${.5 * o.copper * (1 - cpo)})`; g.lineWidth = 9 * cam.z; g.stroke(p); g.filter = 'none'; });
  // the optics: modules on the front panel → engines beside the chip
  for (let k = 0; k < 6; k++) {
    const um = stag(o.mods ?? 0, k, 6, .5); if (um <= 0) continue;
    const x0 = lerp(260, 640, cpo), x1 = lerp(380, 692, cpo), y0 = lerp(my(k), ey(k), cpo), y1 = lerp(my(k) + 56, ey(k) + 40, cpo);
    if (cpo > 0) line(rect(260, my(k), 380, my(k) + 56), { w: LW.hair, closed: true, dash: 'phantom', nib: false, v: .5 * cpo });
    knock(rect(x0, y0, x1, y1)); line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u: um, nib: false });
    if (um >= 1) hatch(rect(x0, y0, x0 + (x1 - x0) * .4, y1), { sp: 8, v: .55 });
  }
  if (cpo <= 0) lab(LABELS.mod, 250, my(0) - 24, o.lab ?? 0, { size: 30 });
  // fibres from the optics to the sheet's left margin, then up (the answer's fibre continues to the header)
  const halo = new Path2D(), pts = [];
  for (let k = 0; k < 6; k++) {
    const uf = stag(o.fibers ?? 0, k, 6, .5); if (uf <= 0) continue;
    const P = fiberPts(k, cpo); line(P, { w: LW.thin, u: uf, nib: false });
    if ((o.pulses ?? -1) >= 0 && uf >= 1) {   // light pulses running in along the fibre (and, before the move, on along the copper as slower ticks)
      const L = Math.abs(P[1][0] - P[0][0]) + Math.abs(P[2][1] - P[1][1]);
      for (let q = 0; q < 3; q++) { let d = L - ((o.pulses * 520 + q * L / 3 + k * 97) % L);
        const p = d <= Math.abs(P[2][1] - P[1][1]) ? [P[2][0], P[2][1] + d * Math.sign(P[1][1] - P[2][1])] : [P[1][0] + (d - Math.abs(P[2][1] - P[1][1])), P[1][1]]; pts.push(p); }
    }
  }
  if (pts.length) lighten(() => { pts.forEach(p => { const s = S(p[0], p[1]); halo.moveTo(s[0] + 10 * cam.z, s[1]); halo.arc(s[0], s[1], 10 * cam.z, 0, TAU); });
    g.filter = `blur(${5 * cam.z}px)`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(halo); g.filter = 'none'; pts.forEach(p => fillV(circ(p[0], p[1], 3.5, 10), .5)); });
  lab(LABELS.fiber, F5.fx + 6, my(5) + 120, o.fibLab ?? 0, { size: 30 });
  lab(LABELS.copper, bx0 + 10, by1 + 62, (o.copperLab ?? 0) * (1 - cpo), { size: 32 });
  lab(LABELS.cpo, bx0 + 10, by1 + 62, o.cpoLab ?? 0, { size: 34 });
  if ((o.short ?? 0) > 0) { const y = cy0 - 26; line([[640, y], [cx0, y]], { w: LW.hair, u: clamp(o.short * 2), nib: false }); line([[640, y - 12], [640, y + 12]], { w: LW.hair, nib: false }); line([[cx0, y - 12], [cx0, y + 12]], { w: LW.hair, nib: false }); lab(LABELS.short, 640, y - 24, clamp(o.short * 2 - 1), { size: 30 }); }
  lab(LABELS.nv, bx0 + 10, by1 + 116, o.nv ?? 0, { size: 34 });
}

// ——— the fibre that carries the answer: from FIG. 5's first engine up the left margin to the header's answer ———
export const FB = { x: 150, y0: 4520, y1: 860, x1: 196 };
export function drawFiberUp(o) {
  const u = o.u ?? 0; if (u <= 0) return;
  const { x, y0, y1, x1 } = FB, P = [[x + 40, y0], [x, y0 - 40], [x, y1 + 40], [x1, y1]];
  line(P, { w: LW.det, u, nib: u < 1 });
  // pulses climbing with the camera
  if ((o.pulse ?? -1) >= 0) lighten(() => { const p = new Path2D(), dots = [];
    for (let q = 0; q < 5; q++) { const y = lerp(y0 - 40, y1 + 40, clamp(o.pulse - q * .045)); if (o.pulse - q * .045 < 0 || o.pulse - q * .045 > 1) continue; const s = S(x, y); p.moveTo(s[0] + 16 * cam.z, s[1]); p.arc(s[0], s[1], 16 * cam.z, 0, TAU); dots.push([x, y]); }
    g.filter = `blur(${8 * cam.z}px)`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(p); g.filter = 'none'; dots.forEach(d => fillV(circ(d[0], d[1], 4.5, 12), .6)); });
}
