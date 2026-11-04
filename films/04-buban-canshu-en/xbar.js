// The figures of AI-04: FIG. 1 (one multiplication: a battery, a switch, one memory cell and an ammeter), FIG. 2 (a number carried from
// memory to the multiplier and the energy of each, to scale), FIG. 3 (an 8 × 8 crossbar: inputs as voltages on the rows, weights as cell
// conductances, currents summing down the columns into meters; later the ADCs), the IBM test chip, FIG. 4 (the costs: the ADC share, the
// chips a 70B model would need) and FIG. 5 (today: an earbud, a digital in-memory card beside a GPU).
import { g, S, line, knock, fillV, hatch, circ, ell, rect, text, textW, arrow, balloon, LW, FONT, TAU, cam, fxShadow, fxWet, NIBS } from './draw.js';
import { vis } from './sheet.js';
import { LABELS } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => text(s, x, y, { size: 30, u, nib: u < 1, read: u >= 1 ? s : false, ...o });

// ——— a needle dial (ammeter): centre, radius, value 0–1, draw-on u ———
function dial(x, y, r, v, u = 1, o = {}) {
  if (u <= 0) return;
  knock(circ(x, y, r, 48));
  line(circ(x, y, r, 64, -Math.PI / 2, -Math.PI / 2 + TAU), { w: o.w ?? LW.out, u, nib: u < 1 });
  if (u < .5) return;
  const a0 = -Math.PI * 5 / 6, a1 = -Math.PI / 6, py = y + r * .38, rr = r * .78;
  line(circ(x, py, rr, 32, a0, a1), { w: LW.hair, u: clamp(u * 2 - 1), nib: false });
  const n = o.ticks ?? 5;
  for (let k = 0; k <= n; k++) { const a = lerp(a0, a1, k / n); line([[x + Math.cos(a) * rr, py + Math.sin(a) * rr], [x + Math.cos(a) * (rr - r * .12), py + Math.sin(a) * (rr - r * .12)]], { w: LW.hair, u: clamp(u * 2 - 1), nib: false }); }
  if (o.letter) text(o.letter, x, y + r * .62, { size: r * .32, align: 'center', font: FONT.latin, u: clamp(u * 2 - 1), nib: false });
  if (u >= 1) { const a = lerp(a0, a1, v); line([[x, py], [x + Math.cos(a) * rr * .92, py + Math.sin(a) * rr * .92]], { w: o.nw ?? LW.det, nib: false }); fillV(circ(x, py, r * .05, 16), 1); }
}

// ——— FIG. 1: one multiplication ———
export const C1 = { L: 2480, R: 3520, T: 300, B: 800, mx: 3000, my: 800, mr: 112, sx: 2950 };
// o: {wire, meter, sw (0 open → 1 closed), v (needle 0–1 of full scale 0.5 mA), flow (s since closed, −1), formula, labels, title}
export function drawCircuit(o) {
  if (!vis(2200, 120, 3800, 1000)) return;
  const { L, R, T, B, mx, my, mr, sx } = C1, u = o.wire ?? 1;
  text(LABELS.fig1, L - 300, 190, { size: 36, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig1' : false });
  // the loop, broken where the parts sit
  const segs = [[[L, 520], [L, T], [sx - 50, T]], [[sx + 50, T], [R, T], [R, 490]], [[R, 610], [R, B], [mx + mr, B]], [[mx - mr, B], [L, B], [L, 580]]];
  segs.forEach((s, i) => line(s, { w: LW.out, u: stag(u, i, 4, .4), nib: false }));
  // battery (input voltage): a long and a short plate
  const ub = clamp(u * 2 - .6);
  line([[L, 520], [L, 538]], { w: LW.out, u: ub, nib: false }); line([[L, 562], [L, 580]], { w: LW.out, u: ub, nib: false });
  line([[L - 46, 538], [L + 46, 538]], { w: LW.out, u: ub, nib: false }); line([[L - 24, 562], [L + 24, 562]], { w: LW.out * 1.6, u: ub, nib: false });
  if (ub >= 1) text('+', L + 40, 524, { size: 30, font: FONT.latin, nib: false });
  // the switch: pivot, contact, lever (open = raised 32°)
  const a = -.56 * (1 - (o.sw ?? 0));
  fillV(circ(sx - 50, T, 7, 16), u); line(circ(sx + 50, T, 7, 20), { w: LW.thin, closed: true, u: ub, nib: false });
  if (ub > 0) line([[sx - 50, T], [sx - 50 + Math.cos(a) * 100, T + Math.sin(a) * 100]], { w: LW.out, u: ub, nib: false });
  // the memory cell: a resistor whose conductance is the parameter (hatched)
  knock(rect(R - 22, 490, R + 22, 610)); line(rect(R - 22, 490, R + 22, 610), { w: LW.out, closed: true, u: ub, nib: false });
  hatch(rect(R - 22, 490, R + 22, 610), { sp: 11, u: ub, v: .7 });
  // the ammeter
  dial(mx, my, mr, o.v ?? 0, o.meter ?? u, { letter: 'mA', w: LW.out });
  // current: dots running clockwise round the loop while the switch is closed
  if ((o.flow ?? -1) >= 0 && (o.sw ?? 0) > .99 && (o.flowA ?? 1) > 0) {
    const P = [[L, B], [L, T], [R, T], [R, B], [L, B]], per = 2 * (R - L + B - T), k = 9, halo = new Path2D(), dots = [];
    for (let q = 0; q < k; q++) {
      let d = ((o.flow * 220 + q * per / k) % per), p = P[0];
      for (let s = 1; s < P.length; s++) { const l = Math.hypot(P[s][0] - P[s - 1][0], P[s][1] - P[s - 1][1]); if (d <= l) { p = [lerp(P[s - 1][0], P[s][0], d / l), lerp(P[s - 1][1], P[s][1], d / l)]; break; } d -= l; }
      if (Math.abs(p[0] - mx) < mr + 8 && Math.abs(p[1] - B) < 5) continue;
      if (Math.abs(p[1] - 550) < 70 && (Math.abs(p[0] - L) < 5 || Math.abs(p[0] - R) < 5)) continue;
      const [sx, sy] = S(p[0], p[1]); halo.moveTo(sx + 9 * cam.z, sy); halo.arc(sx, sy, 9 * cam.z, 0, TAU); dots.push(p);
    }
    lighten(() => { const A = o.flowA ?? 1; g.filter = `blur(${5 * cam.z}px)`; g.fillStyle = `rgba(255,255,255,${.5 * A})`; g.fill(halo); g.filter = 'none'; dots.forEach(p => fillV(circ(p[0], p[1], 3.2, 10), .35 * A)); });   // one blur pass for all the dots
  }
  // the formula inside the loop, the three labels outside
  if ((o.formula ?? 0) > 0) text(LABELS.ohm, mx, 610, { size: 92, align: 'center', font: FONT.latin, u: o.formula, read: o.formula >= 1 ? 'ohm' : false });
  const ul = o.labels ?? 0;
  lab(LABELS.u, L - 70, 562, stag(ul, 0, 3), { align: 'right', size: 36 });
  lab(LABELS.gv, R + 66, 562, stag(ul, 1, 3), { size: 36 });
  lab(LABELS.i, mx, B + mr + 64, stag(ul, 2, 3), { align: 'center', size: 36 });
  if (ul > 0) text(LABELS.sw, sx, T - 70, { size: 30, align: 'center', u: stag(ul, 0, 3), nib: false });
}

// ——— FIG. 2: carry a number, multiply it once ———
export const M2 = { x0: 280, y0: 1090, cols: 6, rows: 4, cw: 80, ch: 70, ry: 1230, ax: 1700, aw: 240, ah: 200 };
export const HOPS = [1700, 1420, 1170, 920];   // vertical cut: the route is shortened to fit the frame's width
// o: {mem, alu, ax (box centre x), route, trip (0–1 along the route, −1 none), words (n), mul, dram, sram, hop (labels 0–3), ghost, cross, cim, aluFade, title}
export function drawMove(o) {
  if (!vis(200, 1000, 1950, 1600)) return;
  const { x0, y0, cols, rows, cw, ch, ry, aw, ah } = M2, x1 = x0 + cols * cw, y1 = y0 + rows * ch, ax = o.ax ?? M2.ax;
  text(LABELS.fig2, x0 - 20, 1036, { size: 36, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig2' : false });
  // memory: a grid of cells, each holding a parameter
  const um = o.mem ?? 0;
  if (um > 0) {
    line(rect(x0, y0, x1, y1), { w: LW.out, closed: true, u: stag(um, 0, 3), nib: false });
    for (let c = 1; c < cols; c++) line([[x0 + c * cw, y0], [x0 + c * cw, y1]], { w: LW.hair, u: stag(um, 1, 3), nib: false });
    for (let r = 1; r < rows; r++) line([[x0, y0 + r * ch], [x1, y0 + r * ch]], { w: LW.hair, u: stag(um, 1, 3), nib: false });
    const R = rng(7);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = (R() * .9 + .05).toFixed(1), k = r * cols + c; if (stag(um, 2, 3) * rows * cols > k) text(v, x0 + c * cw + cw / 2, y0 + r * ch + ch * .62, { size: 24, align: 'center', font: FONT.latin, v: .8, nib: false }); }
    lab(LABELS.mem, (x0 + x1) / 2, y1 + 46, clamp(um * 2 - 1), { align: 'center', size: 32 });
  }
  // a "×" in every cell: compute where the parameter sits
  const uc = o.cross ?? 0, ug = o.ghost ?? 0;
  if (ug > 0 && uc <= 0) { const cx = x0 + 2.5 * cw, cy = y0 + 1.5 * ch; line([[cx - 16, cy - 30], [cx + 16, cy + 2]], { w: LW.det, dash: [6, 5], u: clamp(ug * 2) }); line([[cx + 16, cy - 30], [cx - 16, cy + 2]], { w: LW.det, dash: [6, 5], u: clamp(ug * 2 - 1) }); }
  if (uc > 0) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = r * cols + c, uu = stag(uc, k, rows * cols, .25); if (uu <= 0) continue;
    const cx = x0 + c * cw + cw - 16, cy = y0 + r * ch + 16;
    line([[cx - 9, cy - 9], [cx + 9, cy + 9]], { w: LW.det, u: clamp(uu * 2), nib: false }); line([[cx + 9, cy - 9], [cx - 9, cy + 9]], { w: LW.det, u: clamp(uu * 2 - 1), nib: false });
  }
  if ((o.cim ?? 0) > 0) lab(LABELS.cim, x0 - 20, y1 + 104, o.cim, { size: 38 });
  // the multiplier
  const ua = o.alu ?? 0, fa = 1 - .75 * (o.aluFade ?? 0);
  if (ua > 0) {
    const bx0 = ax - aw / 2, by0 = ry - ah / 2;
    knock(rect(bx0, by0, bx0 + aw, by0 + ah));
    line(rect(bx0, by0, bx0 + aw, by0 + ah), { w: LW.out, closed: true, u: stag(ua, 0, 2), nib: false, v: fa, dash: (o.aluFade ?? 0) > .5 ? 'hidden' : undefined });
    line([[ax - 46, ry - 46], [ax + 46, ry + 46]], { w: LW.out * 1.3, u: stag(ua, 1, 2), nib: false, v: fa }); line([[ax + 46, ry - 46], [ax - 46, ry + 46]], { w: LW.out * 1.3, u: stag(ua, 1, 2), nib: false, v: fa });
    if (ua >= 1) text(LABELS.alu, ax, by0 - 22, { size: 30, align: 'center', v: fa, nib: false, read: fa > .9 ? 'alu' : false });
    // words written so far (one per trip), to the right of the box
    const nw = Math.min(10, o.words ?? 0);
    for (let k = 0; k < nw; k++) line(rect(bx0 + aw + 18 + k * 26, ry - 10, bx0 + aw + 38 + k * 26, ry + 10), { w: LW.thin, closed: true, nib: false, v: fa });
  }
  // the route between them, and the slip that travels it
  const ur = o.route ?? 0, rx0 = x1 + 8, rx1 = ax - aw / 2 - 8;
  if (ur > 0 && rx1 > rx0 + 20) {
    line([[rx0, ry], [rx1, ry]], { w: LW.thin, dash: 'hidden', u: ur, nib: false, v: (o.aluFade ?? 0) > 0 ? .6 : 1 });
    if (ur >= 1) arrow([rx1, ry], [-1, 0], 0, 18, 6);
  }
  if (ax < M2.ax - 5 && ur >= 1) line([[rx0, ry], [M2.ax - aw / 2 - 8, ry]], { w: LW.hair, dash: 'phantom', nib: false, v: .5 });
  if ((o.trip ?? -1) >= 0 && rx1 > rx0 + 20) {
    const x = lerp(rx0 + 30, rx1 - 30, eo(o.trip) * .6 + o.trip * .4);
    knock(rect(x - 28, ry - 17, x + 28, ry + 17)); line(rect(x - 28, ry - 17, x + 28, ry + 17), { w: LW.thin, closed: true, nib: false });
    text('0.4', x, ry + 8, { size: 20, align: 'center', font: FONT.latin, nib: false });
  }
  if ((o.perWord ?? 0) > 0) lab(LABELS.perWord, (rx0 + M2.ax - aw / 2) / 2, ry - 150, o.perWord, { align: 'center', size: 44 });
  // hops: where the multiplier sat in AI-01/02/03 (left behind as phantom outlines)
  [LABELS.hop1, LABELS.hop2, LABELS.hop3].forEach((s, i) => {
    const uh = clamp((o.hop ?? 0) - i); if (uh <= 0) return; const hx = HOPS[i + 1];
    if (ax < hx - 5) line(rect(hx - aw / 2, ry - ah / 2, hx + aw / 2, ry + ah / 2), { w: LW.hair, closed: true, dash: 'phantom', nib: false, v: .55 });
    text(s, hx, ry + ah / 2 + 50, { size: 40, align: 'center', font: FONT.latin, u: uh, nib: false, v: .85, read: uh >= 1 ? 'hop' + i : false });
  });
  // the energy of each, to scale (640 pJ : 3.7 pJ : 5 pJ), measured from the multiplier's first position
  const X = M2.ax + aw / 2 + 30, K = (X - 800) / 640;
  const bar = (len, y, u, label, ly, align, id) => {
    if (u <= 0) return;
    const xa = X - len * K;
    fillV(rect(lerp(X, xa, eo(u)), y - 5, X, y + 5), .92);
    line([[X, y - 14], [X, y + 14]], { w: LW.hair, nib: false });
    if (u >= 1) line([[xa, y - 14], [xa, y + 14]], { w: LW.hair, nib: false });
    if (u > .7) text(label, align === 'right' ? X - 34 : (xa + X) / 2, ly, { size: align === 'right' ? 36 : 48, align: align === 'right' ? 'right' : 'center', u: clamp((u - .7) / .3), nib: false, read: u >= 1 ? id : false });
    if (u > 0 && u < 1) NIBS.push([lerp(X, xa, eo(u)), y, 0]);
  };
  bar(3.7, 1405, o.mul ?? 0, LABELS.mul, 1418, 'right', 'mul');
    bar(640, 1462, o.dram ?? 0, LABELS.dram, 1534, 'center', 'dram');
}

// ——— FIG. 3: the crossbar ———
export const XB = { r0: 1730, dr: 76, c0: 600, dc: 124, n: 8, xl: 440, xr: 1530, yt: 1690, yb: 2336, my: 2402, mr: 36, ay: 2510 };
const rowY = i => XB.r0 + i * XB.dr, colX = j => XB.c0 + j * XB.dc;
const RG = rng(11), GW = [], UI = [];
for (let i = 0; i < 8; i++) { UI.push(.3 + .7 * RG()); GW.push([]); for (let j = 0; j < 8; j++) GW[i].push(.12 + .88 * RG()); }
export const SUM = []; { let mx = 0; for (let j = 0; j < 8; j++) { let s = 0; for (let i = 0; i < 8; i++) s += GW[i][j] * UI[i]; SUM.push(s); mx = Math.max(mx, s); } for (let j = 0; j < 8; j++) SUM[j] = .25 + .7 * SUM[j] / mx; }
// cumulative current in column j just below row i (normalised to the column total)
const cum = (i, j) => { let s = 0, t = 0; for (let k = 0; k < 8; k++) { t += GW[k][j] * UI[k]; if (k <= i) s += GW[k][j] * UI[k]; } return s / t; };
export const CELL = [2, 3];     // the cell the camera visits
// o: {title, rows, cols, cells, dacs, meters, cond, gLab, volts, pulse (0–1 along the rows), uLab, drip (0–1), iLab, merge (0–1 front down the columns, col 3 first),
//     sumLab, pour (0–1 front for all columns), glow (0–1 the one real thing), kick (needle 0–1), outLab, jitter (amplitude), drift, noiseLab, adc, adcLab, t}
export function drawXbar(o) {
  if (!vis(100, 1560, 1600, 2760)) return;
  const { xl, xr, yt, yb, my, mr, ay, n } = XB, t = o.t || 0;
  text(LABELS.fig3, xl - 200, 1590, { size: 36, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig3' : false });
  // rows (word lines) and columns (bit lines)
  for (let i = 0; i < n; i++) line([[xl, rowY(i)], [xr, rowY(i)]], { w: LW.det, u: stag(o.rows ?? 0, i, n, .5), nib: false });
  for (let j = 0; j < n; j++) line([[colX(j), yt], [colX(j), yb]], { w: LW.det, u: stag(o.cols ?? 0, j, n, .5), nib: false });
  // DACs: a triangle per row, the input voltage as a small bar beside it
  for (let i = 0; i < n; i++) {
    const uu = stag(o.dacs ?? 0, i, n, .5); if (uu <= 0) continue; const y = rowY(i);
    line([[xl - 54, y - 20], [xl, y], [xl - 54, y + 20]], { w: LW.thin, closed: true, u: uu, nib: false });
    if ((o.volts ?? 0) > 0) { const h = 34 * UI[i] * eo(stag(o.volts, i, n, .5)); fillV(rect(xl - 92, y + 17 - h, xl - 76, y + 17), .85); line([[xl - 100, y + 17], [xl - 68, y + 17]], { w: LW.hair, nib: false }); }
    if (uu >= 1) text('U' + (i + 1), xl - 112, y + 9, { size: 24, align: 'right', font: FONT.latin, v: .85, nib: false });
  }
  // cells: a resistor on a short diagonal stub at every crossing; brighter fill = larger conductance
  const wetK = clamp(o.wetSoft ?? 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const uu = stag(o.cells ?? 0, i * n + j, n * n, .15); if (uu <= 0) continue;
    const x = colX(j), y = rowY(i), cx = x - 17, cy = y + 17, c = Math.SQRT1_2;
    line([[x - 34, y], [x, y + 34]], { w: LW.thin, u: uu, nib: false });
    const box = [[-15, -6], [15, -6], [15, 6], [-15, 6]].map(([a, b]) => [cx + c * a - c * b, cy + c * a + c * b]);
    knock(box); line(box, { w: LW.thin, closed: true, u: uu, nib: false });
    if ((o.cond ?? 0) > 0) fillV(box, GW[i][j] * .85 * stag(o.cond, i * n + j, n * n, .3));
    // the drip: each cell's current, a short arrow down its column
    const ud = (o.drip ?? 0) > 0 ? stag(o.drip, j * n + i, n * n, .3) : 0;
    if (ud > 0 && (o.pour ?? 0) <= 0) { const L = 10 + 22 * GW[i][j] * UI[i]; line([[x + 9, y + 38], [x + 9, y + 38 + L * ud]], { w: LW.thin, nib: false }); if (ud >= 1) arrow([x + 9, y + 38 + L + 6], [0, -1], 0, 9, 4); }
  }
  const front = j => (o.pour ?? 0) > 0 ? stag(o.pour, j, n, .7) : (o.merge ?? 0) > 0 ? (j === CELL[1] ? clamp(o.merge * 1.6) : stag(clamp((o.merge - .45) / .55), j, n, .6)) : 0;
  const glow = o.glow ?? 0;
  // meters at the column feet (during the merge a needle moves when its stream arrives), and the ADCs below them (the cost)
  const kick = o.kick ?? 0, kOf = j => (o.pour ?? 0) <= 0 && (o.merge ?? 0) > 0 ? clamp((front(j) - .97) * 33) : kick;
  for (let j = 0; j < n; j++) {
    const uu = stag(o.meters ?? 0, j, n, .5); if (uu <= 0) continue; const x = colX(j);
    line([[x, yb], [x, my - mr]], { w: LW.det, u: uu, nib: false });
    const jit = (o.jitter ?? 0) * (Math.sin(t * 23.1 + j * 1.7) * .6 + Math.sin(t * 37.7 + j * 2.9) * .4) * .06, dr = (o.drift ?? 0) * (.05 + .03 * Math.sin(j * 1.3));
    dial(x, my, mr, clamp(SUM[j] * kOf(j) + jit + dr), uu, { ticks: 4, w: LW.det, nw: LW.thin });
    const ua = stag(o.adc ?? 0, j, n, .5);
    if (ua > 0) {
      line([[x, my + mr], [x, ay - 22]], { w: LW.thin, u: ua, nib: false });
      knock(rect(x - 34, ay - 22, x + 34, ay + 22)); line(rect(x - 34, ay - 22, x + 34, ay + 22), { w: LW.thin, closed: true, u: ua, nib: false });
      if (ua >= 1) line([[x - 22, ay + 12], [x - 22, ay + 4], [x - 11, ay + 4], [x - 11, ay - 4], [x, ay - 4], [x, ay - 12], [x + 11, ay - 12], [x + 22, ay - 12]], { w: LW.hair, nib: false });
    }
  }
  // voltage pulses travelling along the rows, and the rows left energised
  if ((o.pulse ?? 0) > 0 && (o.pour ?? 0) <= 0) lighten(() => {
    const hp = new Path2D();
    for (let i = 0; i < n; i++) { const p = stag(o.pulse, i, n, .55), y = rowY(i); if (p <= 0) continue;
      const x = lerp(xl, xr + 60, p); fillV(rect(xl, y - 2.5, Math.min(x, xr), y + 2.5), .18 * UI[i]);
      if (p < 1) { const a = S(x - 46, y - 6), b = S(Math.min(x, xr), y + 6); hp.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); } }
    g.filter = `blur(${6 * cam.z}px)`; g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(hp); g.filter = 'none';
  });
  // the currents summing down the columns: the merge (one column, then all) and the pour (the one real thing)
  // one tapered stream per column (as wide as the current so far), blurred once for the halo; sharp cores per segment
  const halo = new Path2D(), heads = new Path2D(), cores = [];
  const ox = -10 * glow, oy = -14 * glow;
  for (let j = 0; j < n; j++) {
    const f = front(j); if (f <= 0) continue; const x = colX(j), yF = lerp(yt, my - mr, f);
    const seg = []; for (let i = -1; i < n; i++) { const a = i < 0 ? yt : rowY(i) + 34, b = i + 1 < n ? rowY(i + 1) + 34 : my - mr; if (a >= yF) break; seg.push([a, Math.min(b, yF), i < 0 ? 0 : cum(i, j)]); }
    if (glow > 0) {
      seg.forEach(([a, b, w]) => fxShadow(rect(x + 26 * glow, a + 40 * glow, x + 26 * glow + 4 + 14 * w * glow, b + 40 * glow), .45 * glow, 0));
      lighten(() => seg.forEach(([a, b]) => fillV(rect(x - 2, a, x + 2, b), .08 * glow)));   // the imprint left on the paper
    }
    seg.forEach(([a, b, w]) => { const Wd = (3 + 15 * w) * (1 + glow * .8); const p = [S(x + ox - Wd, a + oy), S(x + ox + Wd, b + oy)]; halo.rect(p[0][0], p[0][1], p[1][0] - p[0][0], p[1][1] - p[0][1]); cores.push([x + ox, a + oy, b + oy, Wd * .35, w]); });
    if (f < 1) { const [hx, hy] = S(x + ox, yF + oy); heads.moveTo(hx + 20 * cam.z, hy); heads.arc(hx, hy, (10 + 10 * glow) * cam.z, 0, TAU); }
  }
  if (cores.length) lighten(() => {
    const A = (o.streamA ?? 1);
    g.filter = `blur(${(5 + 10 * glow) * cam.z}px)`; g.fillStyle = `rgba(255,255,255,${(.22 + .35 * glow) * A})`; g.fill(halo); g.fillStyle = `rgba(255,255,255,${.7 * A})`; g.fill(heads); g.filter = 'none';
    cores.forEach(([x, a, b, w2, w]) => fillV(rect(x - w2, a, x + w2, b), (.3 + .45 * glow) * (.3 + .7 * w) * A));
  });
  // the meters light up when the sum arrives
  if (kick > 0 && glow > 0) lighten(() => { const p = new Path2D(); for (let j = 0; j < n; j++) { const [cx, cy] = S(colX(j), my); p.moveTo(cx + mr * 1.3 * cam.z, cy); p.arc(cx, cy, mr * 1.3 * cam.z, 0, TAU); }
    g.filter = `blur(${16 * cam.z}px)`; g.fillStyle = `rgba(255,255,255,${.3 * glow * clamp(kick * 1.5)})`; g.fill(p); g.filter = 'none'; });
  // water: the noisy, drifting analog result (cyanotype bloom over the array)
  if ((o.wet ?? 0) > 0) { fxWet(1010, 2000, 380 * eo(o.wet), .75 * clamp(o.wet * 2)); fxWet(1260, 2160, 220 * eo(clamp(o.wet * 1.4 - .3)), .6); }
  // labels and balloons
  const [ci, cj] = CELL, cx0 = colX(cj) - 17, cy0 = rowY(ci) + 17;
  if ((o.gLab ?? 0) > 0) { balloon([cx0, cy0], [xr - 430, yt - 66], 'G', { u: o.gLab, r: 24 }); lab(LABELS.g, xr - 394, yt - 54, clamp(o.gLab * 2 - 1), { size: 32 }); }
  if ((o.uLab ?? 0) > 0) lab(LABELS.uRow, xl - 200, yt - 18, o.uLab, { size: 30 });
  if ((o.iLab ?? 0) > 0) { line([[cx0 + 30, cy0 + 10], [cx0 + 92, cy0 + 50]], { w: LW.hair, u: clamp(o.iLab * 2), nib: false }); if (o.iLab > .5) knock(rect(cx0 + 92, cy0 + 34, cx0 + 92 + textW(LABELS.cellI, 26) + 12, cy0 + 70)); lab(LABELS.cellI, cx0 + 98, cy0 + 60, clamp(o.iLab * 2 - 1), { size: 26 }); }
  // the sum labels hang under column 4; once the converters are drawn the leader starts below them
  if ((o.sumLab ?? 0) > 0) { const x = colX(cj); line([[x + 4, (o.adc ?? 0) > 0 ? ay + 26 : my + mr + 6], [x + 4, ay + 66]], { w: LW.hair, u: clamp(o.sumLab * 2), nib: false }); lab(LABELS.sum, x, ay + 108, clamp(o.sumLab * 2 - 1), { size: 32, align: 'center' }); lab(LABELS.sumEq, x, ay + 154, clamp(o.sumLab * 2.2 - 1.2), { size: 32, font: FONT.latin, align: 'center' }); }
  if ((o.outLab ?? 0) > 0) lab(LABELS.out, colX(cj), ay + 214, o.outLab, { size: 32, align: 'center' });
  if ((o.noiseLab ?? 0) > 0) { line([[colX(0) - 44, my - 8], [xl - 110, my - 24]], { w: LW.hair, u: o.noiseLab, nib: false }); lab(LABELS.noise, xl - 120, my - 16, o.noiseLab, { size: 30, align: 'right' }); }
  if ((o.driftLab ?? 0) > 0) { line([[colX(0) - 44, my + 14], [xl - 110, my + 30]], { w: LW.hair, u: o.driftLab, nib: false }); lab(LABELS.drift, xl - 120, my + 40, o.driftLab, { size: 30, align: 'right' }); }
  if ((o.adcLab ?? 0) > 0) lab(LABELS.adc, xl + 40, ay + 70, o.adcLab, { size: 30 });
}

// ——— the IBM test chip: 34 crossbar tiles on one die (schematic) ———
export const IB = { x0: 1960, y0: 1600, s: 520 };
export function drawIBM(o) {
  const u = o.u ?? 0; if (u <= 0 || !vis(IB.x0 - 40, IB.y0 - 40, IB.x0 + IB.s + 260, IB.y0 + IB.s + 200)) return;
  const { x0, y0, s } = IB;
  line(rect(x0, y0, x0 + s, y0 + s), { w: LW.out, closed: true, u: stag(u, 0, 2, .6), nib: false });
  let k = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
    if ((r === 0 && c === 5) || (r === 5 && c === 0)) continue;
    const uu = stag(clamp(u * 1.3 - .3), k++, 34, .2); if (uu <= 0) continue;
    const x = x0 + 22 + c * 82, y = y0 + 22 + r * 82;
    line(rect(x, y, x + 66, y + 66), { w: LW.thin, closed: true, u: uu, nib: false });
    if (uu >= 1) { for (let q = 1; q < 4; q++) { line([[x + q * 16.5, y + 6], [x + q * 16.5, y + 60]], { w: LW.hair, nib: false, v: .6 }); line([[x + 6, y + q * 16.5], [x + 60, y + q * 16.5]], { w: LW.hair, nib: false, v: .6 }); }
      if ((o.glow ?? 0) > 0) lighten(() => fillV(rect(x + 3, y + 3, x + 63, y + 63), .12 * o.glow * (.6 + .4 * Math.sin(k * 2.1 + (o.t || 0) * 6)))); }
  }
  lab(LABELS.ibm, x0, y0 + s + 52, o.lab ?? 0, { size: 30 });
  lab(LABELS.ibm2, x0, y0 + s + 96, o.lab ?? 0, { size: 28 });
  lab(LABELS.ibm3, x0, y0 + s + 140, o.save ?? 0, { size: 28 });
}

// ——— FIG. 4: the costs ———
export const F4 = { x0: 2660, x1: 3740, by: 1700, gx: 2660, gy: 1880, px: 21, py: 15, nx: 50, ny: 40 };
export function drawCost(o) {
  if (!vis(2600, 1540, 3800, 2620)) return;
  const { x0, x1, by, gx, gy, px, py, nx, ny } = F4, xm = (x0 + x1) / 2;
  text(LABELS.fig4, x0, 1580, { size: 34, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig4' : false });
  // the energy of one computation: array | conversion (hatched, about half)
  const us = o.split ?? 0;
  if (us > 0) {
    lab(LABELS.split, x0, by - 50, clamp(us * 2), { size: 28 });
    line(rect(x0, by - 34, x1, by + 34), { w: LW.det, closed: true, u: clamp(us * 1.5), nib: false });
    if (us > .5) { line([[xm, by - 34], [xm, by + 34]], { w: LW.det, u: clamp(us * 2 - 1), nib: false }); hatch(rect(xm, by - 34, x1, by + 34), { sp: 12, u: clamp(us * 2 - 1), v: .8 }); }
    lab(LABELS.arr, (x0 + xm) / 2, by + 10, clamp(us * 2 - 1), { size: 28, align: 'center' });
  }
  lab(LABELS.conv, (xm + x1) / 2, by + 84, o.splitLab ?? 0, { size: 28, align: 'center' });
  // 2000 chips: a 50 × 40 field of squares, filled row by row
  const uc = o.chips ?? 0;
  if (uc > 0) {
    const N = Math.floor(uc * nx * ny);
    g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgb(225,225,225)'; g.lineWidth = Math.max(.6, .9 * Math.pow(cam.z, .65)); g.setLineDash([]); g.beginPath();
    for (let k = 0; k < N; k++) { const r = Math.floor(k / nx), c = k % nx, a = S(gx + c * px, gy + r * py), b = S(gx + c * px + px - 5, gy + r * py + py - 4); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    g.stroke();
    if (N < nx * ny) { const r = Math.floor(N / nx), c = N % nx; NIBS.push([gx + c * px, gy + r * py + 6, 0]); }
    if (uc > .02) { fillV(rect(gx, gy, gx + px - 5, gy + py - 4), 1); }
  }
  if ((o.one ?? 0) > 0) { line([[gx + 8, gy - 4], [gx + 40, gy - 50]], { w: LW.hair, u: clamp(o.one * 2), nib: false }); lab(LABELS.one, gx + 46, gy - 50, clamp(o.one * 2 - 1), { size: 26 }); }
  lab(LABELS.chips, gx, gy + ny * py + 56, o.chipsLab ?? 0, { size: 32 });
}

// ——— FIG. 5: today — an earbud with a compute-in-memory chip; a digital in-memory card beside a GPU ———
export function drawToday(o) {
  if (!vis(180, 600, 2300, 1000)) return;
  text(LABELS.fig5, 240, 680, { size: 34, u: o.title ?? 0, nib: false, read: (o.title ?? 0) >= 1 ? 'fig5' : false });
  // the earbud (generic: a round body, an ear tip, a short stem)
  const ub = o.bud ?? 0;
  if (ub > 0) {
    const body = ell(482, 822, 96, 72, -.28, 56), tip = [];
    for (let k = 0; k <= 32; k++) { const a = Math.PI / 2 + Math.PI * k / 32; tip.push([352 + Math.cos(a) * 30, 822 + Math.sin(a) * 46]); }
    line(body, { w: LW.out, u: stag(ub, 0, 4), nib: ub < 1 });
    line(ell(490, 818, 58, 42, -.28, 40), { w: LW.thin, u: stag(ub, 2, 4), nib: false, v: .75 });   // the face plate
    line([[392, 804], [352, 800], [352, 844], [392, 840]], { w: LW.det, u: stag(ub, 1, 4), nib: false });
    line([...tip, [352, 776]], { w: LW.det, u: stag(ub, 1, 4), nib: false });
    [40, 66].forEach((r, k) => line(circ(318, 822, r, 16, Math.PI * .8, Math.PI * 1.2), { w: LW.thin, u: stag(ub, 3, 4), nib: false, v: .7 - .2 * k }));   // sound
    // the chip inside: a tiny crossbar
    const uc = o.chip ?? 0;
    if (uc > 0) { line(rect(452, 792, 512, 852), { w: LW.thin, closed: true, u: uc, nib: false }); for (let q = 1; q < 4; q++) { line([[452 + q * 15, 796], [452 + q * 15, 848]], { w: LW.hair, u: uc, nib: false }); line([[456, 792 + q * 15], [508, 792 + q * 15]], { w: LW.hair, u: uc, nib: false }); }
      if (uc >= 1) lighten(() => { g.filter = `blur(${8 * cam.z}px)`; fillV(rect(448, 788, 516, 856), .25 + .1 * Math.sin((o.t || 0) * 5)); g.filter = 'none'; }); }
    lab(LABELS.bud, 650, 836, o.budLab ?? 0, { size: 30 });
  }
  // the GPU (reads the prompt) → the digital in-memory card (writes the answer)
  const ug = o.gpu ?? 0, ud = o.card ?? 0;
  if (ud > 0) {
    line(rect(1560, 740, 2180, 920), { w: LW.out, closed: true, u: stag(ud, 0, 2), nib: false });
    for (let k = 0; k < 4; k++) { const x = 1600 + k * 145, uu = stag(clamp(ud * 2 - 1), k, 4, .5); if (uu <= 0) continue;
      line(rect(x, 770, x + 115, 890), { w: LW.thin, closed: true, u: uu, nib: false });
      if (uu >= 1) for (let q = 1; q < 5; q++) { line([[x + q * 23, 776], [x + q * 23, 884]], { w: LW.hair, nib: false, v: .6 }); line([[x + 6, 770 + q * 24], [x + 109, 770 + q * 24]], { w: LW.hair, nib: false, v: .6 }); } }
    lab(LABELS.card, 1870, 966, o.cardLab ?? 0, { size: 28, align: 'center' });
  }
  if (ug > 0) {
    line(rect(1080, 750, 1340, 910), { w: LW.out, closed: true, u: stag(ug, 0, 2), nib: false });
    if (ug > .5) hatch(rect(1080, 750, 1340, 910), { sp: 14, u: clamp(ug * 2 - 1), v: .55 });
    lab(LABELS.gpu, 1210, 966, o.gpuLab ?? 0, { size: 28, align: 'center' });
    if (ug >= 1) { line([[1350, 830], [1545, 830]], { w: LW.thin, nib: false }); arrow([1555, 830], [-1, 0], 0, 16, 5); }
  }
  if ((o.flow ?? -1) >= 0) for (let k = 0; k < 4; k++) { const p = ((o.flow * .9 + k / 4) % 1); lighten(() => fillV(circ(1350 + p * 195, 830, 6, 12), .7)); }
}
