// The figures of AI-06, drawn on the portrait sheet (3000 × 5600): FIG. 1 (two roads: one fast wire, 64 slow ones; one line = 32 wires, so
// counts and speeds are to scale), FIG. 2 (where the road goes: circuit board → silicon interposer), FIG. 3 (memory stacked into a tower,
// oblique view; its heat), FIG. 4 (the price: three wafers for one, ordinary memory losing out).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow, fxUnshadow, NIBS } from './draw.js';
import { vis } from './sheet.js';
import { LABELS as L } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => u > 0 && text(s, x, y, { size: 34, u, nib: u < 1, read: u >= 1 ? s : false, ...o });
const glowPoly = (polys, r, a) => { if (a <= 0) return; const p = new Path2D(); for (const q of polys) { q.forEach((c, i) => { const s = S(c[0], c[1]); i ? p.lineTo(s[0], s[1]) : p.moveTo(s[0], s[1]); }); p.closePath(); }
  lighten(() => { g.filter = `blur(${r * cam.z}px)`; g.fillStyle = `rgba(255,255,255,${a})`; g.fill(p); g.filter = 'none'; }); };
const title = (s, x, y, u) => text(s, x, y, { size: 40, u, nib: false, read: u >= 1 ? s : false });

// ——— FIG. 1 ———
export const F1 = { xl: 480, x0: 772, p: 8, n: 64, cr: 1024, half: 252, my0: 1300, my1: 1400, by0: 1960, by1: 2200, gap: 80, vf: 640 };
const seg = [18, 62];                                                   // one packet and the space to the next (sheet units)
// o: {title, road (0–1 lines appear), ph (s of travel), run (0–1 packets visible), nL, nR, sL, sR, fill (0–1 of the right bin), sums, one, chips}
export function drawFig1(o) {
  if (!vis(200, 1150, 1500, 2450)) return;
  const { xl, x0, p, n, cr, half, my0, my1, by0, by1, vf } = F1, road = o.road ?? 0;
  title(L.fig1, 340, 1195, o.title ?? 0);
  const box = (c, a, b, u, s) => { if (u <= 0) return; const r = rect(c - half, a, c + half, b); knock(r); line(r, { w: LW.out, closed: true, u, nib: false }); if (s && u >= 1) text(s, c, (a + b) / 2 + 15, { size: 46, align: 'center', font: FONT.latin, nib: false, read: s }); };
  // the wires: solid hair lines, and the packets travelling on them as dashes (same spacing, so speed alone sets the rate)
  const wire = (x, v, k, w, u) => {
    line([[x, my1], [x, by0]], { w: LW.hair, nib: false, u, v: .42 });
    if (u >= 1 && (o.run ?? 1) > 0) line([[x, my1], [x, by0]], { w, nib: false, dash: seg, dashOff: -((o.ph || 0) * v + k), cap: 'butt', v: o.run ?? 1 });
  };
  wire(xl, vf, 0, LW.out * 1.9, 1);
  const cnt = road * n;
  for (let i = 0; i < n; i++) { const u = clamp(cnt - i); if (u > 0) wire(x0 + i * p, vf / 4, (i * 37) % 80, LW.det * 1.05, u); }
  box(xl, my0, my1, 1, L.memL); box(cr, my0, my1, road > 0 ? eo(road * 3) : 0, L.memR);
  // the bins: what has arrived
  const f = o.fill ?? 0;
  [[xl, f / 16, 1], [cr, f, road > 0 ? eo(road * 3) : 0]].forEach(([c, q, u]) => {
    if (u <= 0) return; const r = rect(c - half, by0, c + half, by1); knock(r);
    if (q > 0) { const y = by1 - (by1 - by0) * clamp(q), lv = rect(c - half, y, c + half, by1); fillV(lv, .28); hatch(lv, { sp: 10, v: .75 }); line([[c - half, y], [c + half, y]], { w: LW.out, nib: false }); }
    line(r, { w: LW.out, closed: true, u, nib: false });
    if (f <= 0) text(L.chip, c, (by0 + by1) / 2 + 16, { size: 46, align: 'center', nib: false, u, v: .8 });
  });
  if (f >= 1) glowPoly([rect(cr - half, by0, cr + half, by1)], 16, .16 * (o.kick ?? 0));
  lab(L.nL, xl - 14, 1272, o.nL ?? 0, { align: 'right' }); lab(L.sL, xl + 10, 1272, o.sL ?? 0);
  lab(L.nR, cr - 14, 1272, o.nR ?? 0, { align: 'right' }); lab(L.sR, cr + 10, 1272, o.sR ?? 0);
  lab(L.one, xl + 26, 1890, o.one ?? 0, { size: 25 });
  lab(L.sumL, xl, 2272, o.sums ?? 0, { size: 58, align: 'center', font: FONT.latin }); lab(L.sumR, cr, 2272, o.sums ?? 0, { size: 58, align: 'center', font: FONT.latin });
  lab(L.times, cr, 2360, o.times ?? 0, { size: 66, align: 'center' });
}

// ——— FIG. 2 ———
// o: {title, board, parts, traces, strike, erase, sheet, move, fine, siLab, fineLab, ph}
export function drawFig2(o) {
  if (!vis(300, 2400, 1450, 3350)) return;
  title(L.fig2, 340, 2450, o.title ?? 0);
  const B = rect(345, 2480, 1400, 3290);
  if ((o.board ?? 0) > 0) { line(B, { w: LW.out, closed: true, u: o.board, nib: false }); lab(L.board, 368, 3266, o.board, { size: 32, nib: false }); }
  const er = o.erase ?? 0, ut = o.traces ?? 0;
  // board traces: as thick as a board can draw them, fourteen already spill past the chip
  if (er < 1) for (let k = 0; k < 14; k++) { const u = stag(ut, k, 14, .35), y = 2505 + k * 54, inside = y > 2690 && y < 3050; if (u > 0) line([[520, y], [1000, y]], { w: 9, u, v: (inside ? .75 : .45) * (1 - er), dash: inside ? undefined : [26, 14], nib: false }); }
  const us = o.strike ?? 0;
  if (us > 0 && er < 1) { line([[560, 2560], [960, 3200]], { w: LW.out * 1.5, u: clamp(us * 2), v: 1 - er }); line([[960, 2560], [560, 3200]], { w: LW.out * 1.5, u: clamp(us * 2 - 1), v: 1 - er }); }
  // the silicon sheet slides in under both
  const sh = o.sheet ?? 0;
  if (sh > 0) { const dy = (1 - eo(sh)) * 760, r = rect(600, 2610 + dy, 1385, 3150 + dy); fxShadow(rect(612, 2628 + dy, 1399, 3170 + dy), .5, 8); knock(r); hatch(r, { sp: 22, v: .28 }); line(r, { w: LW.det, closed: true, nib: false }); lab(L.si, 622, 3132, o.siLab ?? 0, { size: 32 }); }
  const mv = eio(o.move ?? 0), mx = lerp(360, 680, mv), up = o.parts ?? 0;
  if (mv > 0) line(rect(360, 2740, 520, 3000), { w: LW.hair, closed: true, dash: 'phantom', nib: false, v: .5 * mv });
  const uf = o.fine ?? 0;
  for (let i = 0; i < 64; i++) { const u = stag(uf, i, 64, .3), y = 2722 + i * 4.7; if (u > 0) { line([[840, y], [1000, y]], { w: LW.hair, u, nib: false, v: .5 }); if (u >= 1) line([[840, y], [1000, y]], { w: LW.thin, nib: false, dash: [12, 28], dashOff: -((o.ph || 0) * 80 + (i * 37) % 40), cap: 'butt' }); } }
  if (up > 0) {
    const m = rect(mx, 2712, mx + 160, 3028), c = rect(1000, 2690, 1345, 3050);
    if (mv > 0 && mv < 1) fxShadow(m.map(([x, y]) => [x + 16, y + 22]), .5, 6);
    knock(m); line(m, { w: LW.out, closed: true, u: up, nib: false }); knock(c); line(c, { w: LW.out, closed: true, u: up, nib: false });
    if (up >= 1) { hatch(rect(1035, 2725, 1310, 3015), { sp: 16, v: .3 }); knock(rect(1090, 2830, 1255, 2910)); }
    lab(L.mem, mx + 80, 2885, up, { size: L.mem.length > 3 ? 36 : 44, align: 'center', nib: false }); lab(L.chip, 1172, 2888, up, { size: 50, align: 'center', nib: false });
  }
  lab(L.no, 760, 3262, clamp(us * 3) * (1 - er), { size: 44, align: 'center' });
  if ((o.fineLab ?? 0) > 0) { line([[920, 3022], [920, 3190]], { w: LW.hair, u: clamp(o.fineLab * 2), nib: false }); lab(L.dense, 920, 3234, clamp(o.fineLab * 1.5 - .5), { size: 40, align: 'center' }); }
}

// ——— FIG. 3: the tower, oblique ———
export const F3 = { cx: 880, by: 4760, s: 240, n: 12 };
const iso = (x, y, z) => [F3.cx + (x - y) * .8, F3.by + (x + y) * .38 - z];
const GR = [-160, -80, 0, 80, 160];
const top = (s, z) => [iso(-s, -s, z), iso(s, -s, z), iso(s, s, z), iso(-s, s, z)];
const sil = (s, z, th) => [iso(-s, -s, z + th), iso(s, -s, z + th), iso(s, -s, z), iso(s, s, z), iso(-s, s, z), iso(-s, s, z + th)];
function slab(s, z, th, o = {}) {
  const v = o.v ?? 1, u = o.u ?? 1; if (u <= 0 || v <= 0) return;
  const q = sil(s, z, th), t = top(s, z + th); knock(q);
  if (o.warm > 0) fillV(q, .55 * o.warm);
  line(q, { w: LW.det * 1.2, closed: true, u, nib: false, v });
  if (u >= 1) {
    line([t[3], t[2], t[1]], { w: LW.det, nib: false, v }); line([t[2], iso(s, s, z)], { w: LW.det, nib: false, v });
    if (o.hatch) { hatch([t[3], t[2], iso(s, s, z), iso(-s, s, z)], { sp: 9, v: .6 * v }); hatch([t[2], t[1], iso(s, -s, z), iso(s, s, z)], { sp: 9, v: .4 * v, ang: -Math.PI / 4 }); }
    (o.holes ?? 0) > 0 && GR.forEach((y, j) => GR.forEach((x, i) => { const uh = clamp((o.holes) * 25 - (j * 5 + i)); if (uh <= 0) return; const c = iso(x, y, z + th), e = []; for (let k = 0; k <= 18; k++) { const a = k / 18 * TAU; e.push([c[0] + Math.cos(a) * 11 * uh, c[1] + Math.sin(a) * 5.4 * uh]); }
      if ((o.cu ?? 0) * 25 > j * 5 + i) fillV(e, .85 * v); line(e, { w: LW.hair, nib: false, v }); }));
  }
}
// o: {t, title, base, up, die (0–1), thin, thinLab, holes, copper, holesLab, land: [u…12], close, pour, kick, settle, floorsLab, pj, heat, heatLab}
export function drawFig3(o) {
  if (!vis(280, 3650, 1480, 5150)) return;
  title(L.fig3, 340, 3800, o.title ?? 0);
  const { cx, by, s, n } = F3, pitch = lerp(62, 38, eio(o.close ?? 0)), th = 14, z0 = 32, land = o.land || [], pour = o.pour ?? 0, real = (o.kick ?? 0) * (1 - (o.settle ?? 0)), heat = o.heat ?? 0;
  const landed = land.filter(u => u >= 1).length, H = z0 + (n - 1) * pitch + th;
  if ((o.base ?? 0) <= 0) return;
  if (real > 0) fxShadow(sil(s, 0, H).map(([x, y]) => [x + 60 * real, y + 44 * real]), .55 * real, 14);
  if (real > 0) glowPoly([top(s + 34 + 90 * eo(o.kick), 4)], 26, .34 * real);
  slab(s + 34, 0, z0 - 6, { u: o.base, hatch: true });
  // the plot above the base, still empty: phantom corners and an arrow
  const ug = (o.up ?? 0) * (1 - clamp(landed / 3));
  if (ug > 0) { [[-s, s], [s, s], [s, -s]].forEach(([x, y]) => line([iso(x, y, z0), iso(x, y, z0 + 700)], { w: LW.hair, dash: 'phantom', u: o.up, nib: false, v: .7 * ug })); line([...top(s, z0 + 700), top(s, z0 + 700)[0]], { w: LW.hair, dash: 'phantom', u: o.up, nib: false, v: .7 * ug });
    if (!((o.die ?? 0) > 0)) { const a = iso(0, 0, z0 + 120), b = iso(0, 0, z0 + 520); line([a, b], { w: LW.out, u: o.up, nib: false }); if (o.up >= 1) arrow(b, [0, 1], 0, 44, 16); lab(L.up, a[0] + 40, (a[1] + b[1]) / 2, o.up, { size: 52 }); } }
  const zOf = k => z0 + k * pitch, polys = [];
  // the first die, held over the base: ground thin, drilled, filled
  const ud = o.die ?? 0, u0 = land[0] ?? 0, tk = lerp(96, th, eio(o.thin ?? 0));
  for (let k = 0; k < n; k++) {
    let u = land[k] ?? 0, z = zOf(k), v = 1, thk = th;
    if (k === 0 && ud > 0 && u < 1) { z = lerp(150, zOf(0), eio(u)); thk = tk; } else { if (u <= 0) continue; const e = u * u; z += (1 - e) * 240; v = clamp(u * 3); }
    // copper joining this floor to the one below (seen in the gap)
    if (u >= 1 && (k > 0)) GR.forEach(y => GR.forEach(x => line([iso(x, y, zOf(k - 1) + th), iso(x, y, z)], { w: LW.thin, nib: false, v: .75 })));
    const lit = pour > 0 ? clamp((pour * (n + 2) - (n - 1 - k)) / 2) : 0;
    slab(s, z, thk, { v, u: k === 0 && u <= 0 ? ud : 1, holes: k === 0 ? (o.holes ?? 0) : 1, cu: k === 0 ? (o.copper ?? 0) : 1, warm: clamp(lit * .17 * (1 - (o.settle ?? 0)) + heat * .85 * Math.pow(1 - k / n, 1.2)) });
    if (u >= 1 && lit > 0) polys.push(sil(s, z, thk));
  }
  if (real > 0) { fxUnshadow(sil(s, 0, H)); fxUnshadow(sil(s + 34, 0, z0 - 6)); }
  if (polys.length) glowPoly(polys, 10 + 16 * real, (.07 + .07 * real) * (1 - (o.settle ?? 0)));
  // light running down the copper on the front corner and out over the base
  if (pour > 0 && (o.settle ?? 0) < 1) { const a = 1 - (o.settle ?? 0), z = lerp(H + 120, 0, clamp(pour));
    lighten(() => { g.filter = `blur(${7 * cam.z}px)`; for (const x of GR) for (const y of GR) { const c = S(...iso(x, y, pour < 1 ? z : H)); g.fillStyle = `rgba(255,255,255,${.55 * a})`; g.beginPath(); g.arc(c[0], c[1], 12 * cam.z, 0, TAU); g.fill(); } g.filter = 'none'; });
  }
  if (ud > 0 && u0 <= 0) { const zt = 150, a = iso(s, -s, zt), b = iso(s, -s, zt + tk), x = a[0] + 26;
    if ((o.thinLab ?? 0) > 0) { line([[x, a[1] + 40], [x, a[1] + 4]], { w: LW.thin, nib: false }); arrow([x, a[1] + 2], [0, 1], 0, 16, 5); line([[x, b[1] - 40], [x, b[1] - 4]], { w: LW.thin, nib: false }); arrow([x, b[1] - 2], [0, -1], 0, 16, 5); lab(L.thin, cx, 5016, o.thinLab * (1 - (o.holesLab > 0 ? 1 : 0)), { size: 40, align: 'center' }); }
    lab(L.holes, cx, 5016, o.holesLab ?? 0, { size: 38, align: 'center' }); }
  if (u0 > 0) lab(L.holes, cx, 5016, o.holesLab ?? 0, { size: 38, align: 'center' });
  lab(L.floors, 340, 3885, o.floorsLab ?? 0, { size: 44 });
  lab(L.pj, 340, 3960, o.pj ?? 0, { size: 44 }); lab(L.pj2, 340, 4012, clamp((o.pj ?? 0) * 2 - 1), { size: 28 });
  // heat: waves climbing off the roof, slowly
  if (heat > 0) { const zt = H + 6; for (let k = 0; k < 7; k++) { const x0 = cx - 240 + k * 80, y0 = by - zt - 8 + Math.abs(k - 3) * 14, pts = []; for (let q = 0; q <= 30; q++) { const yy = q / 30; pts.push([x0 + Math.sin(yy * 9 - (o.t || 0) * 3 + k) * 11, y0 - yy * 120]); } line(pts, { w: LW.det, u: clamp(heat * 1.4 - k * .05), nib: false, v: .85 * heat }); } }
  lab(L.heat, cx, 5016, o.heatLab ?? 0, { size: 40, align: 'center' });
}

// ——— FIG. 4: the price ———
function wafer(x, y, r, u, v = 1) {
  if (u <= 0) return; const c = circ(x, y, r, 64, -Math.PI / 2, -Math.PI / 2 + TAU); knock(c); line(c, { w: LW.out, u, nib: u < 1, v });
  if (u >= 1) { for (let k = -3; k <= 3; k++) { const a = k * r * .27, h = Math.sqrt(Math.max(0, r * r * .9 - a * a)); line([[x + a, y - h], [x + a, y + h]], { w: LW.hair, nib: false, v: .7 * v }); line([[x - h, y + a], [x + h, y + a]], { w: LW.hair, nib: false, v: .7 * v }); } }
}
// o: {title, w1, w3, cap, stick, gone, price}
export function drawFig4(o) {
  if (!vis(1650, 2080, 2850, 3300)) return;
  title(L.fig4, 1720, 2140, o.title ?? 0);
  const cap = (y, u) => { if (u <= 0) return; line([[2385, y], [2420, y]], { w: LW.det, u, nib: false }); if (u >= 1) arrow([2428, y], [-1, 0]); const r = rect(2442, y - 50, 2572, y + 50); line(r, { w: LW.det, closed: true, u, nib: false }); if (u >= 1) hatch(r, { sp: 12, v: .7 }); };
  lab(L.w1, 1720, 2232, o.w1 ?? 0, { size: 36, nib: false }); wafer(1830, 2365, 100, o.w1 ?? 0); cap(2365, o.cap ?? 0);
  lab(L.w3, 1720, 2532, o.w3 ?? 0, { size: 36, nib: false }); for (let k = 0; k < 3; k++) wafer(1830 + k * 215, 2665, 100, stag(o.w3 ?? 0, k, 3, .5)); cap(2665, o.w3 >= 1 ? 1 : 0);
  lab(L.cap, 2507, 2475, o.cap ?? 0, { size: 32, align: 'center' });
  const us = o.stick ?? 0;
  if (us > 0) { const r = rect(1740, 2840, 2560, 2985); knock(r); line(r, { w: LW.out, closed: true, u: us, nib: false }); lab(L.ram, 1740, 2822, us, { size: 34, nib: false });
    if (us >= 1) { for (let k = 0; k < 26; k++) line([[1760 + k * 31, 2966], [1760 + k * 31, 2984]], { w: LW.thin, nib: false, v: .8 }); for (let k = 0; k < 8; k++) { const x = 1766 + k * 98, q = rect(x, 2860, x + 76, 2948), lost = k >= 4 ? clamp((o.gone ?? 0) * 4 - (7 - k)) : 0; line(q, { w: LW.det, closed: true, nib: false, dash: lost > .5 ? 'hidden' : undefined, v: 1 - .55 * lost }); if (lost < .5) hatch(q, { sp: 9, v: .6 * (1 - lost) }); } } }
  const up = o.price ?? 0;
  if (up > 0) { const P = [[1740, 3215], [1900, 3205], [2040, 3180], [2170, 3150], [2290, 3105], [2390, 3045]]; line([[1740, 3035], [1740, 3235], [2560, 3235]], { w: LW.hair, u: clamp(up * 3), nib: false }); line(P, { w: LW.out * 1.5, u: up }); if (up >= 1) arrow([2412, 3030], [-.76, .56], 0, 34, 12); lab(L.price, 2440, 3060, clamp(up * 2.5), { size: 46, nib: false }); }
}
