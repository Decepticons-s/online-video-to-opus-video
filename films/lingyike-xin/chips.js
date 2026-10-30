// The two figures and their props, in sheet units. FIG. 1: a GPU as a block diagram (no real product); FIG. 1a: its first job, pictures;
// the chefs; the order slip; FIG. 2a: the 2013 data-centre plans; FIG. 2: a TPU block diagram with its systolic array, which once comes alive.
import { g, f, S, line, knock, fillV, hatch, circ, rect, text, textW, dim, arrow, balloon, LW, FONT, TAU, cam, lw, proj, fxShadow, fxUnshadow, TXT } from './draw.js';
import { LABELS, DISHES, MAC } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const h1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// is a sheet box on screen? (skip what the camera can't see)
export function vis(x0, y0, x1, y1, pad = 40) { const a = S(x0, y0), b = S(x1, y1); return Math.max(a[0], b[0]) > -pad && Math.min(a[0], b[0]) < 1920 + pad && Math.max(a[1], b[1]) > -pad && Math.min(a[1], b[1]) < 1080 + pad; }
const box = (b, o = {}) => line(rect(...b), { closed: true, ...o });

// ——— FIG. 1 · GPU ———
export const GP = { pk: [550, 880, 1950, 1760], die: [840, 1010, 1660, 1630], cx: 1250, cy: 1320,
  hbm: [[610, 1030, 790, 1290], [610, 1350, 790, 1610], [1710, 1030, 1890, 1290], [1710, 1350, 1890, 1610]] };
export const SMS = [], CORES = [];
(() => {
  const [x0, y0, x1, y1] = GP.die, m = 24, gp = 14, bw = (x1 - x0 - 2 * m - 5 * gp) / 6, bh = (y1 - y0 - 2 * m - 3 * gp) / 4;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    const bx = x0 + m + c * (bw + gp), by = y0 + m + r * (bh + gp); SMS.push([bx, by, bx + bw, by + bh]);
    const im = 10, ig = 6, cw = (bw - 2 * im - 2 * ig) / 3, ch = (bh - 2 * im - 2 * ig) / 3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const cx0 = bx + im + j * (cw + ig), cy0 = by + im + i * (ch + ig), k = CORES.length;
      CORES.push({ b: [cx0, cy0, cx0 + cw, cy0 + ch], cx: cx0 + cw / 2, cy: cy0 + ch / 2, col: c, row: r, k,
        dish: Math.floor(h1(k) * DISHES.length), per: .55 + .9 * h1(k + 7), ph: h1(k + 3), tp: 1.3 + 1.1 * h1(k + 11), tph: h1(k + 19), hy: 1050 + 520 * h1(k + 23) });
    }
  }
})();
// o: {cl, pk, die, hbm, sm, core (draw-on 0-1), chefY (sheet y the A–A cut has passed: cores above it are chefs), t, flip (sheet x the MAC wave has passed), trips (0-1), lab}
export function drawGPU(o = {}) {
  const [px0, py0, px1, py1] = GP.pk, [dx0, dy0, dx1, dy1] = GP.die;
  if (!vis(px0 - 300, py0 - 300, px1 + 300, py1 + 300)) return;
  // centre lines first
  const cl = o.cl ?? 1;
  line([[px0 - 200, GP.cy], [px1 + 200, GP.cy]], { w: LW.hair, dash: 'center', u: cl, v: .75 });
  line([[GP.cx, py0 - 120], [GP.cx, py1 + 120]], { w: LW.hair, dash: 'center', u: clamp(cl * 1.3 - .3), v: .75 });
  // package (substrate) with corner holes
  const pk = o.pk ?? 1;
  if (pk > 0) {
    line(rect(px0, py0, px1, py1), { w: LW.out, closed: true, u: pk });
    if (pk >= 1) for (const [x, y] of [[px0 + 40, py0 + 40], [px1 - 40, py0 + 40], [px1 - 40, py1 - 40], [px0 + 40, py1 - 40]]) line(circ(x, y, 14, 20), { w: LW.thin, nib: false });
  }
  // memory stacks (hatched: a section through the stack)
  const hb = o.hbm ?? 1;
  GP.hbm.forEach((b, i) => { const u = stag(hb, i, 4); if (u <= 0) return; box(b, { w: LW.det, u }); hatch(rect(...b), { sp: 13, u: clamp(u * 1.6 - .6), v: .55 });
    if (u >= 1) for (let k = 1; k < 4; k++) line([[b[0], b[1] + (b[3] - b[1]) * k / 4], [b[2], b[1] + (b[3] - b[1]) * k / 4]], { w: LW.hair, v: .8, nib: false }); });
  // die
  const di = o.die ?? 1;
  if (di > 0) { knock(rect(dx0, dy0, dx1, dy1)); box(GP.die, { w: LW.out, u: di }); }
  // streaming multiprocessors and their cores
  const sm = o.sm ?? 1, co = o.core ?? 1, t = o.t ?? 0;
  SMS.forEach((b, i) => { const u = stag(sm, i, SMS.length, .25); if (u > 0 && vis(...b)) box(b, { w: LW.thin, u, nib: u < 1 }); });
  const chefY = o.chefY ?? -1e9, flipX = o.flip ?? -1e9;
  for (const c of CORES) {
    const u = stag(co, c.k, CORES.length, .15); if (u <= 0 || !vis(...c.b, 60)) continue;
    const chef = clamp((chefY - c.cy) / 50);
    line(rect(...c.b), { w: LW.hair, closed: true, u, v: chef > 0 ? lerp(.95, .45, chef) : .95, nib: false });
    if (chef > 0) chefAt(c, chef, t, flipX);
  }
  if (o.trips > 0) trips(o.trips, t, chefY, flipX);
  // labels
  const lab = o.lab ?? 1;
  if (lab > 0) {
    text(LABELS.fig1, GP.cx, 1850, { size: 60, font: FONT.latin, align: 'center', ls: 3, u: lab, read: 'fig1' });
    line([[GP.cx - 230, 1866], [GP.cx + 230, 1866]], { w: LW.det, u: lab, nib: false });
    text(LABELS.fig1cap, GP.cx, 1912, { size: 32, align: 'center', u: clamp(lab * 2 - 1), v: .9, read: 'fig1cap' });
  }
  const ml = o.memLab ?? lab;
  if (ml > 0) for (const b of [GP.hbm[0], GP.hbm[2]]) {
    const x = (b[0] + b[2]) / 2; knock(rect(x - 44, b[3] + 8, x + 44, b[3] + 50)); text(LABELS.mem, x, b[3] + 42, { size: 32, align: 'center', u: ml, read: 'mem' + b[0] });
  }
}
// a toque over a station; the dish it is cooking floats above
function hatPts(x, y, s) {
  const arc = (cx, cy, r, a0, a1, n = 9) => { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([x + (cx + Math.cos(a) * r) * s, y + (cy + Math.sin(a) * r) * s]); } return p; };
  return [[x - 6.5 * s, y], [x - 6.5 * s, y - 5 * s], ...arc(-4.2, -9.4, 4.4, .72 * Math.PI, 1.62 * Math.PI), ...arc(0, -12.2, 4.9, 1.18 * Math.PI, 1.82 * Math.PI), ...arc(4.2, -9.4, 4.4, 1.38 * Math.PI, 2.28 * Math.PI), [x + 6.5 * s, y - 5 * s], [x + 6.5 * s, y]];
}
function chefAt(c, a, t, flipX) {
  const [x0, y0, x1, y1] = c.b, s = (x1 - x0) / 24;
  // a small bob on its own rhythm: everyone works to a different clock
  const bob = Math.max(0, Math.sin((t / c.per + c.ph) * TAU)) * 1.2 * s;
  const hx = c.cx, hy = y1 - 2.2 * s - bob;
  const hp = hatPts(hx, hy, s);
  knock(hp); line(hp, { w: LW.hair * 1.2, closed: true, u: a, nib: false });
  line([[hx - 6.5 * s, hy - 5 * s], [hx + 6.5 * s, hy - 5 * s]], { w: LW.hair, u: a, nib: false });
  if (a < 1) return;
  // dish: changes on its own clock until the order slip arrives; after the MAC wave passes, every station cooks ×+
  const dy = y0 + 5.2 * s - bob * .6;
  if (c.cx < flipX) { macGlyph(hx, dy, 3.4 * s, clamp((flipX - c.cx) / 60)); return; }
  const k = (c.dish + Math.floor(t / c.per + c.ph)) % DISHES.length;
  dish(DISHES[k], hx, dy, 3.4 * s);
}
export function dish(kind, x, y, r, v = 1) {
  const o = { w: LW.hair * 1.15, v, nib: false };
  if (kind === 'tri') line([[x, y - r], [x + r, y + r * .8], [x - r, y + r * .8]], { ...o, closed: true });
  else if (kind === 'circ') line(circ(x, y, r * .9, 18), o);
  else if (kind === 'div') { line([[x - r, y], [x + r, y]], o); line(circ(x, y - r * .65, r * .16, 6), o); line(circ(x, y + r * .65, r * .16, 6), o); }
  else if (kind === 'sqrt') line([[x - r, y], [x - r * .55, y + r * .9], [x, y - r], [x + r, y - r]], o);
  else if (kind === 'wave') { const p = []; for (let i = 0; i <= 14; i++) p.push([x - r + 2 * r * i / 14, y - Math.sin(i / 14 * TAU) * r * .6]); line(p, o); }
  else if (kind === 'sq') line(rect(x - r * .8, y - r * .8, x + r * .8, y + r * .8), { ...o, closed: true });
  else if (kind === 'minus') line([[x - r, y], [x + r, y]], o);
  else if (kind === 'dia') line([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], { ...o, closed: true });
}
// × and + side by side (the one dish)
export function macGlyph(x, y, r, v = 1, w = LW.hair * 1.3) {
  const o = { w, v, nib: false }, a = r * .62;
  line([[x - r - a, y - a], [x - r + a, y + a]], o); line([[x - r - a, y + a], [x - r + a, y - a]], o);
  line([[x + r - a * 1.1, y], [x + r + a * 1.1, y]], o); line([[x + r, y - a * 1.1], [x + r, y + a * 1.1]], o);
}
// each chef walks to the fridge (memory) on their own; a dashed path and a dot that goes and comes back
function trips(a, t, chefY, flipX) {
  for (const c of CORES) {
    if (c.cy > chefY || c.col > 3 || c.k % 3 === Math.floor(t / 1.7) % 3) continue;
    const ph = (t / c.tp + c.tph) % 1; if (ph > .7) continue;
    const k = ph / .7, go = Math.sin(k * Math.PI);           // out and back
    const mem = [c.col < 3 ? 790 : 1710, clamp(c.cy + (c.hy - 1320) * .08, 1040, 1600)];
    const from = [c.col < 3 ? c.b[0] - 1 : c.b[2] + 1, c.cy + (c.b[3] - c.b[1]) * .1];
    const p = [lerp(from[0], mem[0], go), lerp(from[1], mem[1], go)];
    line([from, p], { w: LW.hair, dash: 'hidden', v: .5 * a, nib: false });
    fillV(circ(p[0], p[1], 3.4, 10), .95 * a);
  }
}

// ——— FIG. 1a · pictures (the GPU's first job) ———
export const SCR = [240, 520, 640, 830];
export function drawScreen(o = {}) {
  const u = o.u ?? 1; if (u <= 0 || !vis(SCR[0] - 100, SCR[1] - 100, 900, 1060)) return;
  const [x0, y0, x1, y1] = SCR, ix0 = x0 + 20, iy0 = y0 + 20, ix1 = x1 - 20, iy1 = y1 - 50;
  knock(rect(x0, y0, x1, y1));
  box(SCR, { w: LW.out, u: stag(u, 0, 4) }); box([ix0, iy0, ix1, iy1], { w: LW.thin, u: stag(u, 1, 4) });
  // a mountain and a sun as triangle meshes
  const ridge = [[ix0, iy1], [ix0 + 60, iy1 - 90], [ix0 + 110, iy1 - 50], [ix0 + 180, iy1 - 170], [ix0 + 240, iy1 - 80], [ix0 + 290, iy1 - 120], [ix1, iy1]];
  const um = stag(u, 2, 4);
  line(ridge, { w: LW.det, u: um });
  if (um > .5) for (let i = 1; i < ridge.length - 1; i++) { line([ridge[i], [ridge[i][0] + (i % 2 ? 30 : -30), iy1]], { w: LW.hair, u: clamp(um * 2 - 1), nib: false }); if (i + 1 < ridge.length - 1) line([ridge[i], [ridge[i + 1][0] + (i % 2 ? -30 : 30), iy1]], { w: LW.hair, u: clamp(um * 2 - 1), v: .7, nib: false }); }
  line(circ(ix1 - 60, iy0 + 52, 24, 24), { w: LW.thin, u: um });
  // pixels filling scanline by scanline
  const px = o.px ?? 0, nx = 9, ny = 6, cw = (ix1 - ix0) / nx, ch = (iy1 - iy0) / ny;
  for (let k = 0; k < nx * ny; k++) { if (k / (nx * ny) >= px) break; const i = k % nx, j = Math.floor(k / nx);
    const b = [ix0 + i * cw + 3, iy0 + j * ch + 3, ix0 + (i + 1) * cw - 3, iy0 + (j + 1) * ch - 3]; hatch(rect(...b), { sp: 9, v: .32 }); }
  // the stand
  line([[(x0 + x1) / 2 - 40, y1], [(x0 + x1) / 2 - 60, y1 + 40], [(x0 + x1) / 2 + 60, y1 + 40], [(x0 + x1) / 2 + 40, y1]], { w: LW.det, u: stag(u, 3, 4) });
  // arrow from the GPU
  const ua = o.arrow ?? 0;
  if (ua > 0) { const p = [[860, 1000], [790, 950], [720, 905], [660, 884]]; line(p, { w: LW.det, u: ua }); if (ua >= 1) arrow([660, 884], [.94, .34]); }
  const ul = o.lab ?? 0;
  if (ul > 0) text(LABELS.fig1a, (x0 + x1) / 2, y0 - 26, { size: 40, font: FONT.latin, align: 'center', u: ul, read: 'fig1a' });
}
export function qBalloon(u) { if (u > 0) balloon([1600, 1040], [1880, 722], '?', { u, r: 58 }); }
export const QB = { x: 1880, y: 722, r: 58 };

// ——— the order slip ———
export const MENU = [1990, 1060, 2400, 1370];
export function drawMenu(o = {}) {
  const a = o.a ?? 0; if (a <= 0) return;
  const dx = 760 * (1 - eo(a)), [x0, y0, x1, y1] = MENU.map((v, i) => i % 2 ? v : v + dx);
  if (!vis(x0, y0, x1, y1)) return;
  const top = []; for (let i = 0; i <= 16; i++) top.push([lerp(x0, x1, i / 16), y0 + (i % 2 ? -9 : 7)]);
  const shape = [...top, [x1, y1], [x0, y1]];
  fxShadow(shape.map(([x, y]) => [x + 16, y + 22]), .5 * clamp(a * 2), 12); knock(shape); fxUnshadow(shape);
  line(shape, { w: LW.det, closed: true, nib: false });
  text(LABELS.menu, (x0 + x1) / 2, y0 + 72, { size: 48, align: 'center', u: clamp(o.ut ?? 1), read: 'menu' });
  line([[x0 + 24, y0 + 96], [x1 - 24, y0 + 96]], { w: LW.thin, nib: false });
  text('1', x0 + 34, y0 + 168, { size: 40, font: FONT.latin, nib: false });
  text(LABELS.menuRow, x0 + 80, y0 + 168, { size: 46, u: clamp(o.ut ?? 1), read: 'menurow' });
  line([[x0 + 24, y0 + 196], [x1 - 24, y0 + 196]], { w: LW.hair, nib: false });
  text(LABELS.qty, x0 + 34, y0 + 240, { size: 30, v: .85, u: clamp(o.ut ?? 1), read: 'qty' });
  const n = o.count ?? 0;
  if (n > 0) {
    const done = n >= 1, val = done ? LABELS.count : String(Math.floor(Math.pow(10, 12 * n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    text(val, x0 + 34, y0 + 288, { size: 34, read: done ? 'count' : false });
  }
}

// ——— FIG. 2a · the 2013 ledger: one data-centre plan, then a second ———
export const DC1 = [2830, 420, 3290, 700], DC2 = [3390, 420, 3850, 700];
function dcPlan(b, o = {}) {
  const u = o.u ?? 1; if (u <= 0) return;
  const [x0, y0, x1, y1] = b, v = o.v ?? 1, dash = o.dash, wt = 14;
  const wall = [[x0 + 150, y1], [x0, y1], [x0, y0], [x1, y0], [x1, y1], [x0 + 230, y1]];
  const inner = [[x0 + 150, y1 - wt], [x0 + wt, y1 - wt], [x0 + wt, y0 + wt], [x1 - wt, y0 + wt], [x1 - wt, y1 - wt], [x0 + 230, y1 - wt]];
  line(wall, { w: LW.out, u: stag(u, 0, 3), v, dash });
  line(inner, { w: LW.thin, u: stag(u, 0, 3), v, dash, nib: false });
  if (!dash && u > .5) { hatch([[x0, y0], [x1, y0], [x1, y0 + wt], [x0, y0 + wt]], { sp: 8, v: .5 * v }); hatch([[x0, y0], [x0 + wt, y0], [x0 + wt, y1], [x0, y1]], { sp: 8, v: .5 * v }); hatch([[x1 - wt, y0], [x1, y0], [x1, y1], [x1 - wt, y1]], { sp: 8, v: .5 * v }); }
  // door swing
  const ud = stag(u, 1, 3); if (ud > 0) { line([[x0 + 150, y1], [x0 + 150, y1 - 80]], { w: LW.thin, u: ud, v, dash, nib: false }); line(circ(x0 + 150, y1, 80, 16, -Math.PI / 2, 0), { w: LW.hair, u: ud, v, dash: 'hidden', nib: false }); }
  // racks
  const ur = stag(u, 2, 3);
  for (let i = 0; i < 5; i++) { const ry = y0 + 52 + i * 44; const uu = clamp(ur * 5 - i); if (uu > 0) line(rect(x0 + 60, ry, x1 - 60, ry + 22), { w: LW.thin, closed: true, u: uu, v, dash, nib: uu < 1 });
    if (uu >= 1 && !dash) for (let k = 1; k < 12; k++) { const xx = lerp(x0 + 60, x1 - 60, k / 12); line([[xx, ry], [xx, ry + 22]], { w: LW.hair, v: .7 * v, nib: false }); } }
}
export function drawLedger(o = {}) {
  if (!vis(2400, 330, 3900, 860)) return;
  const u1 = o.p1 ?? 0, mic = o.mic ?? 0, g2 = o.ghost ?? 0, s2 = o.solid ?? 0, tw = o.twice ?? 0, lab = o.lab ?? 0;
  if (u1 > 0) { dcPlan(DC1, { u: u1 }); if (u1 > .8) text(LABELS.plan, DC1[0] + 30, DC1[1] + 42, { size: 26, u: clamp(u1 * 5 - 4), v: .85, read: 'plan' }); }
  if (g2 > 0 && s2 < 1) dcPlan(DC2, { u: g2, dash: 'phantom', v: .8 });
  if (s2 > 0) dcPlan(DC2, { u: s2 });
  if (tw > 0) dim([DC1[0], DC1[1]], [DC2[2], DC2[1]], -46, LABELS.twice, { u: tw, size: 46, font: FONT.latin });
  if (mic > 0) {   // a microphone: voice search
    const x = 2620, y = 540;
    line([[x - 18, y - 60], [x + 18, y - 60], [x + 18, y + 10], [x - 18, y + 10]], { w: LW.det, closed: true, u: mic });
    line(circ(x, y - 60, 18, 14, Math.PI, TAU), { w: LW.det, u: mic, nib: false }); line(circ(x, y + 10, 18, 14, 0, Math.PI), { w: LW.det, u: mic, nib: false });
    line(circ(x, y - 4, 32, 20, 0, Math.PI), { w: LW.thin, u: mic, nib: false });
    line([[x, y + 28], [x, y + 66]], { w: LW.thin, u: mic, nib: false }); line([[x - 30, y + 66], [x + 30, y + 66]], { w: LW.det, u: mic, nib: false });
    for (let i = 0; i < 3; i++) line(circ(x, y - 30, 52 + 16 * i, 10, -.5, .5), { w: LW.hair, u: clamp(mic * 3 - 1 - i * .4), v: .8, nib: false });
    const [m1, m2] = LABELS.mic.split(' ', 1).length ? [LABELS.mic.slice(0, 4), LABELS.mic.slice(5)] : [LABELS.mic, ''];
    text(m1, x, y + 124, { size: 32, align: 'center', u: clamp(mic * 2 - .6), read: 'mic1' }); text(m2, x, y + 166, { size: 30, align: 'center', u: clamp(mic * 2 - 1), read: 'mic2' });
  }
  if (lab > 0) text(LABELS.fig2a, 3340, 795, { size: 42, align: 'center', u: lab, read: 'fig2a' });
}

// ——— FIG. 2 · TPU ———
export const TP = { pk: [2500, 880, 3660, 1760], die: [2720, 990, 3540, 1650], hbm: [[2550, 1030, 2690, 1300], [2550, 1340, 2690, 1610]],
  buf: [2745, 1040, 2835, 1560], arr: [2870, 1040, 3390, 1560], wts: [2870, 1004, 3390, 1030], acc: [2870, 1576, 3390, 1634], ctl: [[3412, 1040, 3520, 1290], [3412, 1320, 3520, 1560]], cx: 3080, cy: 1320 };
export const N = 16, CELL = (TP.arr[2] - TP.arr[0]) / N;
// heart(t): the systolic beat (lub on the beat, dub an eighth later)
export function heart(t, hbs, beat) {
  let h = 0;
  for (const b of hbs) { const t0 = b * beat;
    for (const [dt, a] of [[0, 1], [beat / 2, .6]]) { const x = t - t0 - dt; if (x > 0 && x < 1) h += a * (1 - Math.exp(-x / .025)) * Math.exp(-x / .17); } }
  return h;
}
// o: {pk, die, parts (inner blocks), arrFrame (thin outline of the empty square), grid {o, h, v, sym}, waves [p...], data [p...], wload, psum, acc,
//     lift 0-1, pulse, t, lab, months {u, n}, nib}
export function drawTPU(o = {}) {
  if (!vis(TP.pk[0] - 400, TP.pk[1] - 200, TP.pk[2] + 200, TP.pk[3] + 300)) return;
  const [px0, py0, px1, py1] = TP.pk;
  const cl = o.cl ?? 1;
  line([[px0 - 160, TP.cy], [px1 + 160, TP.cy]], { w: LW.hair, dash: 'center', u: cl, v: .75 });
  line([[TP.cx + 50, py0 - 120], [TP.cx + 50, py1 + 120]], { w: LW.hair, dash: 'center', u: clamp(cl * 1.3 - .3), v: .75 });
  const pk = o.pk ?? 1;
  if (pk > 0) { line(rect(px0, py0, px1, py1), { w: LW.out, closed: true, u: pk }); if (pk >= 1) for (const [x, y] of [[px0 + 40, py0 + 40], [px1 - 40, py0 + 40], [px1 - 40, py1 - 40], [px0 + 40, py1 - 40]]) line(circ(x, y, 14, 20), { w: LW.thin, nib: false }); }
  const pa = o.parts ?? 1;
  TP.hbm.forEach((b, i) => { const u = stag(pa, i, 6); if (u <= 0) return; box(b, { w: LW.det, u }); hatch(rect(...b), { sp: 13, u: clamp(u * 1.6 - .6), v: .55 }); });
  const di = o.die ?? 1;
  if (di > 0) { knock(rect(...TP.die)); box(TP.die, { w: LW.out, u: di }); }
  // inner blocks
  const ub = stag(pa, 2, 6), uw = stag(pa, 3, 6), ua = stag(pa, 4, 6), uc = stag(pa, 5, 6);
  if (ub > 0) box(TP.buf, { w: LW.det, u: ub });
  if (uw > 0) box(TP.wts, { w: LW.thin, u: uw });
  if (ua > 0) box(TP.acc, { w: LW.det, u: ua });
  for (const b of TP.ctl) if (uc > 0) box(b, { w: LW.thin, u: uc });
  if (pa >= 1) {
    // one way in, one way out
    line([[2690, 1172], [2745, 1172]], { w: LW.det, nib: false }); arrow([2745, 1172], [-1, 0]);
    line([[2870, 1606], [2790, 1606], [2790, 1560]], { w: LW.det, nib: false }); arrow([2790, 1560], [0, 1]);
    const lu = o.partLab ?? 1;
    vtext(LABELS.buf, 2790, 1250, 34, lu, 'buf');
    text(LABELS.wts, 3130, 1025, { size: 22, align: 'center', u: lu, v: .9, read: false });
    text(LABELS.acc, 3130, 1617, { size: 34, align: 'center', u: lu, read: 'acc' });
    vtext(LABELS.ctl, 3466, 1130, 30, lu, 'ctl1'); vtext(LABELS.ctl, 3466, 1410, 30, lu, 'ctl2');
    for (const b of TP.hbm) { const x = (b[0] + b[2]) / 2; knock(rect(x - 40, b[3] + 8, x + 40, b[3] + 48)); }
    text(LABELS.mem, (TP.hbm[1][0] + TP.hbm[1][2]) / 2, TP.hbm[1][3] + 42, { size: 30, align: 'center', u: lu, read: 'tpumem' });
  }
  // the array
  drawArray(o);
  // dimension: measured in months
  const m = o.months;
  if (m && m.u > 0) dim([px0, py1], [px1, py1], 46, m.n >= 15 ? LABELS.months : `${Math.max(1, Math.floor(m.n))} 个月`, { u: m.u, size: 44, read: m.n >= 15 ? 'months' : false });
  const lab = o.lab ?? 1;
  if (lab > 0) {
    text(LABELS.fig2, TP.cx, 1850 + 40, { size: 60, font: FONT.latin, align: 'center', ls: 3, u: lab, read: 'fig2' });
    line([[TP.cx - 230, 1906], [TP.cx + 230, 1906]], { w: LW.det, u: lab, nib: false });
    text(LABELS.fig2cap, TP.cx, 1950, { size: 32, align: 'center', u: clamp(lab * 2 - 1), v: .9, read: 'fig2cap' });
  }
}
// vertical lettering, one character per line; reported to readcheck as one block
function vtext(s, x, y, size, u, id) {
  [...s].forEach((ch, i) => text(ch, x, y + i * size * 1.12, { size, align: 'center', u: clamp(u * s.length - i), nib: false }));
  if (u > 0 && size * cam.z >= 15) { const a = S(x - size / 2, y - size), b = S(x + size / 2, y + size * 1.12 * (s.length - 1) + size * .25); TXT.push({ id, text: s, x0: a[0], y0: a[1], x1: b[0], y1: b[1] }); }
}

// systolic array: 16 × 16 multiply-accumulate cells. Data from the left, weights from the top, partial sums flow down to the accumulators.
function drawArray(o) {
  const [ax0, ay0, ax1, ay1] = TP.arr, gr = o.grid || {}, lift = o.lift ?? 0, pulse = o.pulse ?? 0, t = o.t ?? 0;
  if ((o.arrFrame ?? 0) > 0 && !(gr.o > 0)) line(rect(ax0, ay0, ax1, ay1), { w: LW.thin, closed: true, u: o.arrFrame, v: .55, dash: 'hidden' });
  if (!(gr.o > 0)) { if (o.rule > 0) line([[ax0, ay0], [ax1, ay0]], { w: LW.det, u: o.rule }); return; }
  // the count is lettered on the paper: the lifted slab passes over it
  if ((gr.lab ?? 0) > 0) text(LABELS.macs, 3600, 962, { size: 40, font: FONT.latin, align: 'right', u: gr.lab, read: 'macs' });
  // imprint left on the paper when it lifts
  if (lift > 0) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fillV(rect(ax0, ay0, ax1, ay1), .07 * lift); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i <= N; i++) { line([[ax0, ay0 + i * CELL], [ax1, ay0 + i * CELL]], { w: LW.hair, v: .22 * lift, nib: false }); line([[ax0 + i * CELL, ay0], [ax0 + i * CELL, ay1]], { w: LW.hair, v: .22 * lift, nib: false }); }
  }
  // lifted: offset toward the light, oblique depth, scaled by the heartbeat
  const cx = (ax0 + ax1) / 2, cy = (ay0 + ay1) / 2, sc = 1 + .045 * pulse * lift;
  const ox = -48 * lift, oy = -78 * lift;
  const P = (x, y) => [cx + (x - cx) * sc + ox, cy + (y - cy) * sc + oy];
  const [qx0, qy0] = P(ax0, ay0), [qx1, qy1] = P(ax1, ay1);
  if (lift > 0) {
    const shx = 92 * lift, shy = 150 * lift, sq = rect(ax0 + shx, ay0 + shy, ax1 + shx, ay1 + shy);
    fxShadow(sq, .62 * clamp(lift * 1.6), 18 + 44 * lift);
    ripples(o.rip || [], cx, cy, lift);
    const k0 = proj.k; proj.k = .5;
    // slab: sweep the outline through the depth (paper fill hides what is behind), front face on top
    const th = 54 * lift, face = rect(qx0, qy0, qx1, qy1), Nn = Math.max(2, Math.ceil(th * proj.k * cam.z / 1.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#fff'; g.lineWidth = lw(LW.out) * 2; g.setLineDash([]);
    for (let i = Nn; i >= 0; i--) { const d = -th * i / Nn; pathFace(face, d); g.stroke(); }
    g.fillStyle = '#000'; for (let i = Nn; i >= 0; i--) { pathFace(face, -th * i / Nn); g.fill(); }
    proj.k = k0;
    fxUnshadow(face);
  }
  // cells: grid lines, then the multiply-accumulate symbol in each cell
  const go = gr.o ?? 1, gh = gr.h ?? 1, gv = gr.v ?? 1, gs = gr.sym ?? 1;
  const bright = .82 + .18 * clamp(pulse);
  line(rect(qx0, qy0, qx1, qy1), { w: LW.out * (1 + .25 * lift), closed: true, u: go, v: bright });
  const cs = CELL * sc;
  for (let i = 1; i < N; i++) { const u = clamp(gh * N - (i - 1) * .7); if (u > 0) line([[qx0, qy0 + i * cs], [qx1, qy0 + i * cs]], { w: LW.thin, u, v: bright * .95, nib: u < 1 }); }
  for (let j = 1; j < N; j++) { const u = clamp(gv * N - (j - 1) * .7); if (u > 0) line([[qx0 + j * cs, qy0], [qx0 + j * cs, qy1]], { w: LW.thin, u, v: bright * .95, nib: u < 1 }); }
  // waves: brightness per cell along the diagonal i + j
  const waves = o.waves || [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const sv = clamp(gs * 2 * (N - 1) - (i + j)); if (sv <= 0) continue;
    let w = 0; for (const p of waves) { const d = (i + j - p) / 1.5; w = Math.max(w, Math.exp(-d * d)); }
    const x = qx0 + (j + .5) * cs, y = qy0 + (i + .5) * cs;
    if (w > .05) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fillV(rect(x - cs * .46, y - cs * .46, x + cs * .46, y + cs * .46), (.34 + .26 * lift) * w); g.globalCompositeOperation = 'source-over'; }
    const r = cs * .3;
    line(circ(x, y, r, 14), { w: LW.hair, v: (.7 + .3 * w) * sv, nib: false });
    const a = r * .55; line([[x - a, y - a], [x + a, y + a]], { w: LW.hair, v: (.7 + .3 * w) * sv, nib: false }); line([[x - a, y + a], [x + a, y - a]], { w: LW.hair, v: (.7 + .3 * w) * sv, nib: false });
    // partial sums passed down to the next cell, not back to memory
    if (o.psum > 0 && w > .3 && i < N - 1) line([[x, y + r + 1], [x, y + cs - r - 1]], { w: LW.thin, v: w * o.psum, nib: false });
  }
  // data entering from the left, one row a step later than the row above (the skew that makes the diagonal wavefront)
  for (const p of (o.data || [])) for (let i = 0; i < N; i++) {
    const k = p - i; if (k < -1.2 || k > N) continue;
    const x = qx0 + (k + .5) * cs, y = qy0 + (i + .5) * cs;
    if (k < 0) { if (x > TP.buf[2] - 10) fillV(circ(x, y, 5, 10), .95); continue; }
    fillV(circ(x - cs * .38, y - cs * .32, 3.6, 8), .95);
  }
  // weights loaded from the top
  if (o.wload > 0) for (let j = 0; j < N; j++) { const x = qx0 + (j + .5) * cs, u = clamp(o.wload * 2 - j / N); if (u > 0) { line([[x, qy0 - 22], [x, qy0 - 22 + 18 * u]], { w: LW.hair, nib: false }); if (u >= 1) arrow([x, qy0 - 2], [0, -1], 0, 8, 3); } }
  // results collected at the bottom
  if (o.acc > 0) hatch(rect(TP.acc[0] + 4, TP.acc[1] + 4, lerp(TP.acc[0] + 4, TP.acc[2] - 4, o.acc), TP.acc[3] - 4), { sp: 9, v: .45 });
  // the glow of the one real thing
  if (lift > 0) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
    const [sx, sy] = S(cx + ox, cy + oy), R = (ax1 - ax0) * 1.05 * cam.z * sc, a = (.2 + .22 * clamp(pulse)) * lift;
    const g1 = g.createRadialGradient(sx, sy, R * .25, sx, sy, R); g1.addColorStop(0, `rgba(255,255,255,${a * .6})`); g1.addColorStop(.62, `rgba(255,255,255,${a * .35})`); g1.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = g1; g.fillRect(0, 0, 1920, 1080);
    { const [hx0, hy0] = S(qx0, qy0), [hx1, hy1] = S(qx1, qy1); g.filter = `blur(${(10 + 14 * clamp(pulse)) * cam.z}px)`; g.strokeStyle = `rgba(255,255,255,${(.22 + .3 * clamp(pulse)) * lift})`; g.lineWidth = 12 * cam.z; g.strokeRect(hx0, hy0, hx1 - hx0, hy1 - hy0); g.filter = 'none'; }
    // one soft gradient across the face, light from the top left
    const [fx0, fy0] = S(qx0, qy0), [fx1, fy1] = S(qx1, qy1);
    g.beginPath(); g.rect(fx0, fy0, fx1 - fx0, fy1 - fy0); g.clip();
    const g2 = g.createLinearGradient(fx0, fy0, fx1, fy1); g2.addColorStop(0, `rgba(255,255,255,${.2 * lift})`); g2.addColorStop(.6, `rgba(255,255,255,${.05 * lift})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = g2; g.fillRect(0, 0, 1920, 1080);
    g.restore(); g.globalCompositeOperation = 'source-over';
  }
}
// each lub sends a faint ring of light across the sheet (light only, no new hue)
function ripples(rip, cx, cy, lift) {
  for (const k of rip) { if (k <= 0 || k >= 1) continue;
    const r = 330 + 900 * k, a = .3 * (1 - k) * (1 - k) * lift;
    line(circ(cx, cy, r, 96), { w: LW.thin * (1 + 2 * (1 - k)), v: a, nib: false });
    line(circ(cx, cy, r * .97, 96), { w: LW.hair, v: a * .5, nib: false }); }
}
function pathFace(face, d) { g.beginPath(); face.forEach(([x, y], i) => { const [sx, sy] = S(x, y, d); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.closePath(); }

// the input line: dishes arrive; ×+ goes in, the triangle bounces off
export const FEED_Y = 1480;
export function drawFeed(o = {}) {
  const a = o.a ?? 0; if (a <= 0) return;
  const y = FEED_Y, xin = TP.pk[0];
  line([[2160, y], [xin - 6, y]], { w: LW.det, u: a, nib: false }); if (a >= 1) arrow([xin - 6, y], [-1, 0], 0, 22, 7);
  for (const it of (o.items || [])) {
    if (it.gone) continue;
    if (it.kind === 'mac') macGlyph(it.x, y - 34, 15, 1, LW.det);
    else { const r = 26, c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0); const P = [[0, -r], [r, r * .8], [-r, r * .8]].map(([u, v]) => [it.x + c * u - s * v, it.y + s * u + c * v]); knock(P); line(P, { w: LW.det, closed: true, nib: false }); }
    if (it.trail) line(it.trail, { w: LW.hair, dash: 'hidden', v: .6, nib: false });
  }
}
