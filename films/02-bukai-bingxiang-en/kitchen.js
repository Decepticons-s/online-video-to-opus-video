// FIG. 1: the GPU kitchen from AI-01, seen closer: a fridge (stacked memory) holding the recipe book (the parameters), one narrow door,
// fifteen stations with chefs. For every character of the answer the pages squeeze through the door, the chefs wait, then cook in a blink.
// FIG. 1b: the memory wall, a log chart whose widening wedge is laid in brick.
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, dim, arrow, LW, FONT, TAU, cam, xf, NIBS, local } from './draw.js';
import { LABELS, HEADER, DEC0, CYCLE, ACT1, T, BEAT } from './story.js';
import { vis, headerPts, answerPt } from './sheet.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const box = (b, o = {}) => line(rect(...b), { closed: true, ...o });

export const K = { fr: [240, 960, 470, 1640], pipe: [470, 1274, 640, 1326], die: [640, 960, 1520, 1640], exit: [1080, 960], cx: 1080 };
export const STN = [];
(() => {
  const [x0, y0, x1, y1] = K.die, m = 30, gx = 20, gy = 20, w = (x1 - x0 - 2 * m - 4 * gx) / 5, h = (y1 - y0 - 2 * m - 2 * gy) / 3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const bx = x0 + m + c * (w + gx), by = y0 + m + r * (h + gy); STN.push({ b: [bx, by, bx + w, by + h], cx: bx + w / 2, r, c, k: STN.length }); }
})();

// a toque, base centre (x, y), scale s, tilted by a (radians) about its base
export function hatPts(x, y, s, a = 0) {
  const arc = (cx, cy, r, a0, a1, n = 9) => { const p = []; for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } return p; };
  const P = [[-6.5, 0], [-6.5, -5], ...arc(-4.2, -9.4, 4.4, .72 * Math.PI, 1.62 * Math.PI), ...arc(0, -12.2, 4.9, 1.18 * Math.PI, 1.82 * Math.PI), ...arc(4.2, -9.4, 4.4, 1.38 * Math.PI, 2.28 * Math.PI), [6.5, -5], [6.5, 0]];
  return xf(P, x, y, a, s);
}
export function macGlyph(x, y, r, v = 1, w = LW.hair * 1.3) {
  const o = { w, v, nib: false }, a = r * .62;
  line([[x - r - a, y - a], [x - r + a, y + a]], o); line([[x - r - a, y + a], [x - r + a, y - a]], o);
  line([[x + r - a * 1.1, y], [x + r + a * 1.1, y]], o); line([[x + r, y - a * 1.1], [x + r, y + a * 1.1]], o);
}
// a chef at a station: mood < 0 droops (waiting), work > 0 bobs up with the dish lit
export function chef(x, y, s, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const droop = clamp(o.droop ?? 0), work = clamp(o.work ?? 0);
  const lift = -work * 2.4 * s + droop * 1.6 * s, tilt = droop * .2 * (o.side ?? 1) - work * .05;
  const hp = hatPts(x, y + lift, s, tilt);
  knock(hp); line(hp, { w: LW.hair * 1.3, closed: true, u, nib: false });
  const band = xf([[-6.5, -5], [6.5, -5]], x, y + lift, tilt, s); line(band, { w: LW.hair, u, nib: false });
  if (o.dish > 0) macGlyph(x, y - 22 * s + lift * .4, 3.3 * s, (.55 + .45 * work) * o.dish, LW.hair * (1.3 + 1.2 * work));
  if (work > .02) { const [sx, sy] = [x, y - 22 * s + lift * .4]; NIBS.push([sx, sy, 0, .7 * work, 30 * s / 6]); }
}

// ——— the decode cycle (beats): pages stream through the door, the chefs cook, a character pops ———
export function cycleAt(t) {
  const b = t / BEAT;
  for (let i = 0; i < ACT1.length; i++) { const s0 = DEC0 + i * CYCLE; if (b >= s0 - .01 && b < s0 + CYCLE) return { i, s0, k: b - s0 }; }
  return null;
}
const PAGES = 7, PDUR = 1.25;                          // pages per character, beats each page takes from the book to the stations
const PATH = [[350, 1470], [420, 1330], [470, 1300], [640, 1300], [700, 1300], [760, 1262]];
function along(p, u) { let L = 0; const seg = []; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); L += l; } let d = u * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; } d -= seg[i]; } return p[p.length - 1]; }
function page(x, y, a, rot = 0) {
  const P = xf(rect(-20, -26, 20, 26), x, y, rot);
  knock(P); line(P, { w: LW.thin, closed: true, v: a, nib: false });
  for (let i = 0; i < 3; i++) line(xf([[-12, -12 + i * 11], [10 - (i === 2 ? 8 : 0), -12 + i * 11]], x, y, rot), { w: LW.hair, v: .8 * a, nib: false });
}

// o: {cl, fr, door, die, stn, lab, mac (×+ on every station), book, t, prefill {go, tutti}, decode}
export function drawKitchen(o = {}) {
  const [fx0, fy0, fx1, fy1] = K.fr, [dx0, dy0, dx1, dy1] = K.die;
  if (!vis(fx0 - 200, fy0 - 420, dx1 + 200, fy1 + 200)) return;
  const t = o.t ?? 0;
  // centre lines
  const cl = o.cl ?? 1;
  line([[fx0 - 120, 1300], [dx1 + 140, 1300]], { w: LW.hair, dash: 'center', u: cl, v: .7 });
  line([[K.cx, dy0 - 100], [K.cx, dy1 + 80]], { w: LW.hair, dash: 'center', u: clamp(cl * 1.3 - .3), v: .7 });
  // the fridge: memory dies stacked like shelves, a handle, the book on its middle shelf
  const fr = o.fr ?? 1;
  if (fr > 0) {
    knock(rect(...K.fr)); box(K.fr, { w: LW.out, u: stag(fr, 0, 4) });
    const sh = stag(fr, 1, 4);
    for (let i = 1; i < 8; i++) { const y = lerp(fy0, fy1, i / 8); line([[fx0 + 14, y], [fx1 - 14, y]], { w: LW.hair, u: clamp(sh * 8 - i + 1), v: .8, nib: false }); }
    for (const x of [fx0 + 50, fx1 - 50]) line([[x, fy0 + 10], [x, fy1 - 10]], { w: LW.hair, dash: 'hidden', u: stag(fr, 2, 4), v: .5 });   // the through-silicon vias
    const hu = stag(fr, 3, 4); if (hu > 0) line(rect(fx1 - 34, fy0 + 70, fx1 - 22, fy0 + 230), { w: LW.det, closed: true, u: hu, nib: false });
  }
  const bk = o.book ?? 0;
  if (bk > 0) {   // the recipe book: thick, page edges showing
    const B = [262, 1390, 438, 1555];
    knock(rect(...B)); box(B, { w: LW.det, u: bk, nib: false });
    if (bk >= 1) { for (let i = 1; i < 13; i++) line([[B[0] + 14, B[1] + 12 * i], [B[2] - 10, B[1] + 12 * i]], { w: LW.hair, v: .55, nib: false });
      line([[B[0] + 12, B[1]], [B[0] + 12, B[3]]], { w: LW.thin, nib: false }); }
    if (bk > .5) { knock(rect(300, 1446, 404, 1500)); text(LABELS.book, 352, 1490, { size: 44, align: 'center', u: clamp(bk * 2 - 1), read: 'book', nib: false }); }
  }
  // the door: one narrow passage
  const dr = o.door ?? 1;
  if (dr > 0) {
    const [px0, py0, px1, py1] = K.pipe;
    line([[px0, py0], [px1, py0]], { w: LW.det, u: dr }); line([[px0, py1], [px1, py1]], { w: LW.det, u: dr });
    if (o.doorLab > 0) text(LABELS.door, (px0 + px1) / 2, py0 - 22, { size: 30, align: 'center', u: o.doorLab, read: 'door' });
  }
  // the die and its stations
  const di = o.die ?? 1;
  if (di > 0) { knock(rect(...K.die)); box(K.die, { w: LW.out, u: di }); }
  const st = o.stn ?? 1, cyc = o.decode ? cycleAt(t) : null;
  const pre = o.prefill || {};
  STN.forEach((s, i) => {
    const u = stag(st, i, STN.length, .3); if (u <= 0 || !vis(...s.b, 60)) return;
    box(s.b, { w: LW.thin, u, nib: false, v: .9 });
    let droop = 0, work = 0;
    if (cyc) {
      if (cyc.k < 4) droop = clamp((cyc.k - .4 - s.c * .08 - s.r * .05) / 2.2);                 // the longer the wait, the lower the hats
      else if (cyc.k < 4.6) { const q = (cyc.k - 4) / .6; work = Math.sin(Math.PI * clamp(q)); droop = 1 - clamp(q * 3); }
    }
    if (pre.tutti !== undefined) { const q = (t / BEAT - pre.tutti) / .7; if (q > 0 && q < 1) work = Math.max(work, Math.sin(Math.PI * q)); }
    chef(s.cx, s.b[3] - 24, 5.6, { u: clamp(u * 1.5 - .5), droop, work, dish: o.mac ?? 0, side: s.c < 2 ? -1 : 1 });
  });
  // pages on their way, one at a time through the door
  if (cyc && cyc.k < 4.1) for (let j = 0; j < PAGES; j++) {
    const k0 = j * (4 - PDUR) / (PAGES - 1), q = (cyc.k - k0) / PDUR; if (q < 0 || q > 1) continue;
    const [x, y] = along(PATH, eio(q) * .7 + q * .3), a = 1 - clamp((q - .82) / .18);
    page(x, y, a, (q - .5) * .25);
  }
  // the character leaving the die for the answer line
  if (o.decode) ACT1.forEach((b, i) => {
    const q = (t / BEAT - (b - .5)) / .5; if (q <= 0 || q >= 1) return;
    const [tx, ty] = local(...answerPt(i)), k = eio(q);   // the answer line is on the sheet, the kitchen is placed: its point in kitchen coordinates
    const x = lerp(K.exit[0], tx, k), y = lerp(K.exit[1], ty, k) - Math.sin(Math.PI * k) * 120;
    fillV(circ(x, y, 7, 12), 1); NIBS.push([x, y, 0, .8, 20]);
  });
  // reading the question: every character of the header drops into the kitchen at once
  if (pre.go !== undefined) {
    const q = (t / BEAT - pre.go) / (pre.tutti - pre.go);
    if (q > 0 && q < 1.05) {
      const hp = headerPts(), n = hp.length;
      for (let i = 0; i < n; i++) {
        const [sx, sy] = local(...hp[i]), ex = lerp(dx0 + 80, dx1 - 80, i / (n - 1)), ey = dy0 + 6;
        const k = eio(clamp(q)), x = lerp(sx, ex, k), y = lerp(sy, ey, k);
        if (q < 1) { line([[sx, sy], [x, y]], { w: LW.hair, dash: 'hidden', v: .45, nib: false }); fillV(circ(x, y, 6, 10), .95); }
      }
    }
  }
  // labels
  const lab = o.lab ?? 0;
  if (lab > 0) {
    text(LABELS.fig1, K.cx - 200, 1745, { size: 50, align: 'center', u: lab, read: 'fig1' });
    line([[K.cx - 640, 1764], [K.cx + 240, 1764]], { w: LW.det, u: lab, nib: false });
    { const fw = textW(LABELS.fridge, 34) / 2 + 12, fc = (fx0 + fx1) / 2; knock(rect(fc - fw, fy1 + 12, fc + fw, fy1 + 58)); text(LABELS.fridge, fc, fy1 + 48, { size: 34, align: 'center', u: lab, read: 'fridge' }); }
  }
}

// ——— FIG. 1b · the memory wall: 20 years on a log scale. Compute ×3 every two years, DRAM bandwidth ×1.6 (Gholami et al. 2024) ———
export const CHART = { o: [330, 2400], x1: 1400, top: 1900 };
const DEC_C = 10 * Math.log10(3), DEC_B = 10 * Math.log10(1.6);          // decades risen in 20 years: 4.77 and 2.04
const RISE = CHART.o[1] - CHART.top, YC = CHART.o[1] - RISE, YB = CHART.o[1] - RISE * DEC_B / DEC_C;
export function drawChart(o = {}) {
  if (!vis(CHART.o[0] - 200, CHART.top - 120, CHART.x1 + 500, CHART.o[1] + 220)) return;
  const [ox, oy] = CHART.o, x1 = CHART.x1, ax = o.axes ?? 0;
  if (ax <= 0) return;
  // axes, ticks every two years, a tick per decade
  line([[ox, oy], [x1 + 60, oy]], { w: LW.det, u: ax }); if (ax >= 1) arrow([x1 + 60, oy], [-1, 0], 0, 18, 5);
  line([[ox, oy], [ox, CHART.top - 60]], { w: LW.det, u: ax }); if (ax >= 1) arrow([ox, CHART.top - 60], [0, 1], 0, 18, 5);
  for (let i = 1; i <= 10; i++) { const x = lerp(ox, x1, i / 10); line([[x, oy], [x, oy + 14]], { w: LW.hair, u: clamp(ax * 2 - 1), nib: false }); }
  for (let i = 1; i <= 5; i++) { const y = oy - RISE * i / DEC_C; line([[ox - 14, y], [ox, y]], { w: LW.hair, u: clamp(ax * 2 - 1), nib: false }); }
  if (ax >= 1) { text(LABELS.logy, ox + 18, CHART.top - 40, { size: 30, v: .85, read: o.read ? 'logy' : false }); dim([ox, oy + 30], [x1, oy + 30], 30, LABELS.years, { size: 36, read: o.read ? 'years' : false }); }
  // the two lines grow from the same point
  const uc = o.c ?? 0, ub = o.b ?? 0;
  const wedge = [[ox, oy], [x1, YC], [x1, YB]];
  // the wedge laid in brick, left to right
  const wb = o.bricks ?? 0;
  if (wb > 0) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath();
    wedge.forEach(([x, y], i) => { const [sx, sy] = S(x, y); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.closePath(); g.clip();
    const xr = lerp(ox, x1, wb), bh = 26, bw = 62;
    for (let r = 0, y = oy; y > YC - bh; r++, y -= bh) {
      line([[ox, y], [xr, y]], { w: LW.hair, v: .8, nib: false });
      for (let x = ox + (r % 2 ? bw / 2 : 0); x < xr; x += bw) line([[x, y], [x, y - bh]], { w: LW.hair, v: .8, nib: false });
    }
    g.restore();
  }
  if (uc > 0) line([[ox, oy], [lerp(ox, x1, uc), lerp(oy, YC, uc)]], { w: LW.out, u: 1, nib: true });
  if (uc > 0 && uc < 1) NIBS.push([lerp(ox, x1, uc), lerp(oy, YC, uc), 0]);
  if (ub > 0) line([[ox, oy], [lerp(ox, x1, ub), lerp(oy, YB, ub)]], { w: LW.out, u: 1 });
  if (ub > 0 && ub < 1) NIBS.push([lerp(ox, x1, ub), lerp(oy, YB, ub), 0]);
  if (o.cl > 0) text(LABELS.compute, x1 + 26, YC + 12, { size: 38, u: o.cl, read: 'compute' });
  if (o.bl > 0) text(LABELS.bandwidth, x1 + 26, YB + 12, { size: 38, u: o.bl, read: 'bandwidth' });
  if (o.wl > 0) {   // the name, beside the wedge between the two line labels, with a leader into the bricks
    const x = x1 + 64, y = (YC + YB) / 2 + 30, w = textW(LABELS.wall, 64) + 34;
    line([[lerp(ox, x1, .9), (lerp(oy, YC, .9) + lerp(oy, YB, .9)) / 2], [x - 10, y - 24]], { w: LW.hair, u: o.wl, nib: false });
    knock(rect(x - 6, y - 64, x + w, y + 16)); line(rect(x - 6, y - 64, x + w, y + 16), { w: LW.thin, closed: true, u: o.wl, nib: false });
    text(LABELS.wall, x + 12, y, { size: 64, u: o.wl, read: 'wall' });
  }
  if (o.lab > 0) {
    text(LABELS.fig1b, (ox + x1) / 2, oy + 128, { size: 44, align: 'center', u: o.lab, read: 'fig1b' });
    text(LABELS.src1b, (ox + x1) / 2, oy + 176, { size: 28, align: 'center', v: .85, u: clamp(o.lab * 1.5 - .5), read: 'src1b' });
  }
}
