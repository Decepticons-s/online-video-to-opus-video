// The figures of AI-09, drawn on the portrait sheet (3000 × 5600): FIG. 1 (a beam and a sheet of glass, unnumbered: the hook, and the ending, where
// three mirrors carry it around), FIG. 2 (printing with light; two wavelengths to scale), FIG. 3 (eleven mirrors in a vacuum), FIG. 4 (the lamp:
// tin drops), FIG. 5 (how flat a mirror is), FIG. 6 (13 and 8 nanometers to scale).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow } from './draw.js';
import { vis } from './sheet.js';
import { LABELS as L, MIRRORS, KEEP, RUN, DROP } from './story.js';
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
// a beam from a to b: a bright core with moving dashes beside it; v0→v1 brightness along it
const beamLine = (a, b, t, v0 = 1, v1 = v0, w = 1) => { const n = 14; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, v = lerp(v0, v1, (p + q) / 2); if (v < .02) continue; line([[lerp(a[0], b[0], p), lerp(a[1], b[1], p)], [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]], { w: LW.out * 1.7 * w, nib: false, v, cap: 'butt' }); }
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len * 11, ny = (b[0] - a[0]) / len * 11; for (const s of [-1, 1]) line([[a[0] + nx * s, a[1] + ny * s], [b[0] + nx * s, b[1] + ny * s]], { w: LW.det, nib: false, v: .55 * (v0 + v1) / 2, dash: [30, 26], dashOff: -t * 420, cap: 'butt' }); };
// a mirror at p that turns light coming from a toward c
const mirror = (a, p, c, half, u, glow = 0) => { if (u <= 0) return; const n = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, A = n(a), C = n(c); let m = [A[0] + C[0], A[1] + C[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l]; const tx = -m[1], ty = m[0], h = half * u;
  const q = [[p[0] - tx * h, p[1] - ty * h], [p[0] + tx * h, p[1] + ty * h], [p[0] + tx * h - m[0] * 26, p[1] + ty * h - m[1] * 26], [p[0] - tx * h - m[0] * 26, p[1] - ty * h - m[1] * 26]]; knock(q); hatch(q, { sp: 9, v: .6 }); line(q, { w: LW.det, closed: true, nib: false }); line([q[0], q[1]], { w: LW.out * (1.6 + glow), nib: false }); };
const wafer = (x, y, r, u) => { if (u <= 0) return; const p = []; for (let k = 0; k <= 48; k++) { const a = TAU * k / 48; p.push([x + Math.cos(a) * r * .34, y + Math.sin(a) * r]); } knock(p); line(p, { w: LW.out, closed: true, u, nib: false }); for (let k = -3; k <= 3; k++) { const h = Math.sqrt(1 - (k / 4) ** 2); line([[x - r * .34 * h, y + k * r / 4], [x + r * .34 * h, y + k * r / 4]], { w: LW.hair, nib: false, v: .7 }); } for (let k = -1; k <= 1; k++) line([[x + k * r * .15, y - r * .88], [x + k * r * .15, y + r * .88]], { w: LW.hair, nib: false, v: .7 }); };

// ——— FIG. 1: the beam and the glass ———
// o: {t, b, beam, glass, away, air, over}
export function drawFig1(o) {
  if (!vis(80, 1250, 1620, 2400)) return;
  const Y = 1760, x0 = 380, gx = 800, X1 = 1330;
  const gy = -760 * eio(o.away ?? 0), over = o.over ?? 0;
  // the wafer waiting on the right
  wafer(X1 + 20, Y, 170, 1); lab(L.wafer, X1 + 20, 2010, 1, { size: 44, align: 'center' });
  const ub = o.beam ?? 0;
  const P = [[x0, Y], [590, Y], [800, 1430], [1090, 2030], [X1 - 30, Y]];
  if (over <= 0) {
    const away = o.away ?? 0;
    if (ub > 0) { const tip = lerp(x0, gx, Math.min(1, ub)); if (away < .5) { beamLine([x0, Y], [Math.min(tip, gx), Y], o.t, 1, 1); if (ub >= 1) beamLine([gx, Y], [gx + 62, Y], o.t, .9, 0); } else beamLine([x0, Y], [x0 + lerp(420, 640, clamp(away * 2 - 1)), Y], o.t, 1, 0); }
    if (ub >= 1 && away < .5) for (let k = 0; k < 7; k++) { const a = ((o.t * .8 + k / 7) % 1), an = (k - 3) * .32; line([[gx + 40 + Math.cos(an) * a * 60, Y + Math.sin(an) * a * 90], [gx + 40 + Math.cos(an) * (a * 60 + 10), Y + Math.sin(an) * (a * 90 + 12)]], { w: LW.det, nib: false, v: .8 * (1 - a) }); }
  } else {   // three mirrors carry it over the glass
    const seg = clamp((over - .35) / .65) * 4; for (let k = 0; k < 4; k++) { const q = clamp(seg - k); if (q > 0) beamLine(P[k], [lerp(P[k][0], P[k + 1][0], q), lerp(P[k][1], P[k + 1][1], q)], o.t, 1 - .1 * k, 1 - .1 * k); }
    for (let k = 1; k < 4; k++) mirror(P[k - 1], P[k], P[k + 1], 82, clamp(over * 3 - .25 * k), seg > k ? 1 : 0);
    if (seg >= 4) { const r = .5 + .1 * Math.sin(o.t * 6); fillV(circ(X1 - 6, Y, 16, 24), r + .4); }
  }
  // the sheet of glass
  if (gy > -700) { const top = (over > 0 || o.b >= 154.9) ? 1590 : 1470, q = [[gx, top + gy], [gx + 78, top - 46 + gy], [gx + 78, 2004 + gy], [gx, 2050 + gy]]; fillV(q, .08); line(q, { w: LW.out, closed: true, nib: false }); for (let k = 0; k < 3; k++) line([[gx + 18, top + 120 + k * 150 + gy], [gx + 60, top + 60 + k * 150 + gy]], { w: LW.thin, nib: false, v: .7 }); if ((o.glass ?? 0) > 0) lab(L.glass, gx + 40, 2126 + gy, o.glass, { size: 46, align: 'center' }); }
  // the source
  const s = rect(230, Y - 74, x0 - 24, Y + 74), nz = [[x0 - 24, Y - 40], [x0, Y - 24], [x0, Y + 24], [x0 - 24, Y + 40]]; knock(s); hatch(s, { sp: 14, v: .45 }); line(s, { w: LW.out, closed: true, nib: false }); knock(nz); line(nz, { w: LW.out, closed: true, nib: false });
  lab(L.euv, 230, Y - 108, 1, { size: 44 });
  if (over <= 0 && o.b < 154.9) { const a = o.air ?? 0; if (a > 0) { lab(L.air, 920, Y - 60, a, { size: 46, align: 'center' }); for (let k = 0; k < 46; k++) { const x = 440 + rnd(k) * 780, y = 1490 + rnd(k + 50) * 540; if (Math.abs(y - Y) < 90 && x > 840 && x < 1000) continue; line(circ(x + Math.sin(o.t + k) * 8, y + Math.cos(o.t * .8 + k * 2) * 8, 4, 10), { w: LW.thin, closed: true, nib: false, v: .55 * a }); } } }
}

// ——— FIG. 2: printing with light; two wavelengths to scale ———
const PAT = [[0, 0, 1, 0], [1, 0, 1, 2], [1, 2, 3, 2], [3, 0, 3, 2], [0, 3, 2, 3], [2, 3, 2, 4], [2, 4, 4, 4], [4, 1, 4, 4], [0, 1, 0, 3]];
const pattern = (x, y, s, u, w) => PAT.forEach(([a, b, c, d], i) => { const q = stag(u, i, PAT.length, .4); if (q > 0) line([[x + a * s, y + b * s], [x + c * s, y + d * s]], { w, u: q, nib: false }); });
export function drawFig2(o) {
  if (!vis(250, 2430, 1550, 3560)) return;
  title(L.fig2, 340, 2480, o.title ?? 0);
  const cx = 560, um = o.mask ?? 0, ul = o.lens ?? 0, up = o.print ?? 0, bl = o.block ?? 0;
  const cone = up * (1 - clamp(bl * 2)); if (cone > 0) for (const k of [-1, -.5, 0, .5, 1]) { line([[cx + k * 130, 2830], [cx + k * 150, 2990]], { w: LW.det, nib: false, u: cone, dash: [22, 18], dashOff: -o.t * 160 }); line([[cx + k * 150, 3060], [cx + k * 48, 3290]], { w: LW.det, nib: false, u: clamp(cone * 2 - 1), dash: [22, 18], dashOff: -o.t * 160 }); }
  if (bl > 0) for (let k = 0; k < 11; k++) { const x = cx + (k - 5) * 27, l = 150 * clamp(bl * 1.6), p = []; for (let i = 0; i <= 60; i++) { const y = 2835 + l * i / 60; p.push([x + Math.sin(y * .62 - o.t * 14) * 5, y]); } line(p, { w: LW.det, nib: false, v: .9 }); }
  if (um > 0) { const q = rect(cx - 150, 2560, cx + 150, 2820); knock(q); line(q, { w: LW.out, closed: true, u: um, nib: false }); pattern(cx - 96, 2594, 48, um, LW.out * 2); lab(L.mask, cx + 180, 2700, um, { size: 42 }); }
  if (ul > 0) { const p = []; for (let k = 0; k <= 30; k++) { const a = -1 + 2 * k / 30; p.push([cx + a * 178, 3024 - 36 * (1 - a * a)]); } for (let k = 30; k >= 0; k--) { const a = -1 + 2 * k / 30; p.push([cx + a * 178, 3024 + 36 * (1 - a * a)]); } knock(p); fillV(p, .1); line(p, { w: LW.out, closed: true, u: ul, nib: false }); lab(L.lens, cx + 205, 3040, ul, { size: 42 }); }
  if (up > .4) { const q = rect(cx - 70, 3300, cx + 70, 3420); knock(q); line(q, { w: LW.out, closed: true, nib: false }); pattern(cx - 38, 3324, 19, clamp(up * 2 - 1), LW.out); lab(L.chip, cx + 100, 3380, clamp(up * 2 - 1), { size: 42 }); }
  if (bl > 0) plate(L.block, cx, 3130, bl, 48);
  // wavelengths: 286 px and 20 px, the true ratio of 193 to 13.5
  const wv = (y, lam, amp, u, s, c) => { if (u <= 0) return; const p = [], x0 = 980, x1 = 1420; for (let i = 0; i <= 440; i += 2) p.push([x0 + i, y + Math.sin((i / lam) * TAU - o.t * 5) * amp]); line(p, { w: LW.out * 1.3, u, nib: false }); lab(s, x0, y + 130, clamp(u * 1.4 - .3), { size: 48 }); line([[x0, y - 84], [x0 + lam, y - 84]], { w: LW.det, nib: false, u }); for (const x of [x0, x0 + lam]) line([[x, y - 98], [x, y - 70]], { w: LW.det, nib: false, u }); };
  wv(2700, 286, 58, o.wave1 ?? 0, L.w1); wv(3140, 20, 42, o.wave2 ?? 0, L.w2);
}

// ——— FIG. 3: eleven mirrors ———
const MP = [[1745, 2440]]; for (let k = 1; k <= MIRRORS; k++) MP.push([1770 + k * 78, k % 2 ? 2200 : 2690]); MP.push([2790, 2440]);
export function drawFig3(o) {
  if (!vis(1600, 1900, 2950, 3000)) return;
  title(L.fig3, 1720, 1960, o.title ?? 0);
  const ur = o.room ?? 0, pu = o.pump ?? 0, um = o.mirrors ?? 0, up = o.path ?? 0, re = o.real ?? 0;
  if (ur > 0) { const q = rect(1700, 2040, 2850, 2840); line(q, { w: LW.out * 1.5, closed: true, u: ur, nib: false }); line(rect(1684, 2024, 2866, 2856), { w: LW.thin, closed: true, u: ur, nib: false }); }
  if (ur > 0 && pu < 1) for (let k = 0; k < 90; k++) { if (rnd(k + 7) < pu) continue; line(circ(1730 + rnd(k) * 1090 + Math.sin(o.t * 1.3 + k) * 12, 2070 + rnd(k + 99) * 740 + Math.cos(o.t + k * 2) * 12, 5, 10), { w: LW.thin, closed: true, nib: false, v: .7 * ur }); }
  lab(L.vac, 1720, 2910, clamp(pu * 2), { size: 42 });
  // the light passage: a pulse runs mirror by mirror from RUN on, one every .9 beat
  const run = (o.b - RUN) / .9, live = re > 0;
  if (up > 0) for (let k = 0; k <= MIRRORS; k++) { const q = clamp(up * (MIRRORS + 1) - k), v = Math.pow(KEEP, k); if (q <= 0) continue; const a = MP[k], c = MP[k + 1], e = [lerp(a[0], c[0], q), lerp(a[1], c[1], q)]; line([a, e], { w: LW.out * (.5 + 2.4 * v), nib: false, v: .3 + .7 * v }); line([a, e], { w: LW.det, nib: false, v: .5 * v, dash: [26, 24], dashOff: -o.t * 380 }); }
  if (live) lighten(() => { for (let k = 0; k <= MIRRORS; k++) { const q = clamp(run - k); if (q <= 0) continue; const f = Math.pow(.8, k), a = S(...MP[k]), c = S(...MP[k + 1]), e = [lerp(a[0], c[0], q), lerp(a[1], c[1], q)]; g.lineCap = 'round'; for (const [w, bl, al] of [[34, 26, .5], [12, 7, .8]]) { g.strokeStyle = `rgba(255,255,255,${al * f * re})`; g.lineWidth = w * f * cam.z; g.filter = `blur(${bl * cam.z}px)`; g.beginPath(); g.moveTo(...a); g.lineTo(...e); g.stroke(); }
      if (q < 1) { g.fillStyle = `rgba(255,255,255,${re})`; g.filter = `blur(${12 * cam.z}px)`; g.beginPath(); g.arc(e[0], e[1], 30 * (.35 + .65 * f) * cam.z, 0, TAU); g.fill(); } if (run >= k + 1 && k < MIRRORS) { const h = Math.exp(-(run - k - 1) * 1.1) + .25; g.fillStyle = `rgba(255,255,255,${.7 * f * re * h})`; g.filter = `blur(${20 * cam.z}px)`; g.beginPath(); g.arc(c[0], c[1], 58 * f * cam.z, 0, TAU); g.fill(); } } g.filter = 'none'; });
  for (let k = 1; k <= MIRRORS; k++) mirror(MP[k - 1], MP[k], MP[k + 1], 34, stag(um, k - 1, MIRRORS, .3), live && run > k ? 1 : 0);
  if (um > 0) { const s = rect(1712, 2400, 1746, 2480); knock(s); hatch(s, { sp: 9, v: .6 }); line(s, { w: LW.out, closed: true, nib: false }); wafer(2806, 2440, 100, um); }
  lab(L.loss, 1720, 2966, o.loss ?? 0, { size: 42 }); lab(L.left, 2838, 2600, o.left ?? 0, { size: 56, align: 'right' });
}

// ——— FIG. 4: the lamp ———
// one drop per DROP beats: flies in, pancake at +.6, plasma at +1 (all slowed down)
export function drawFig4(o) {
  if (!vis(1620, 3000, 2900, 3860)) return;
  title(L.fig4, 1720, 3060, o.title ?? 0);
  const Y = 3400, X = 2360, un = o.nozzle ?? 0, ul = o.laser ?? 0, V = 300;   // px per beat
  if (un > 0) { const s = rect(1730, Y - 60, 1850, Y + 60), n = [[1850, Y - 26], [1900, Y - 9], [1900, Y + 9], [1850, Y + 26]]; knock(s); hatch(s, { sp: 11, v: .5 }); line(s, { w: LW.out, closed: true, u: un, nib: false }); line(n, { w: LW.out, closed: true, u: un, nib: false });
    // the collector: a big curved mirror behind the flash
    const c = []; for (let k = 0; k <= 30; k++) { const a = Math.PI * (.68 + .64 * k / 30); c.push([X + 60 + Math.cos(a) * 330, Y + Math.sin(a) * 330]); } const c2 = c.map(([x, y]) => [X + 60 + (x - X - 60) * 1.09, y + (y - Y) * .09]); for (const seg of [[0, 14], [16, 30]]) { const q = [...c.slice(seg[0], seg[1] + 1), ...c2.slice(seg[0], seg[1] + 1).reverse()]; hatch(q, { sp: 10, v: .5 }); line(q, { w: LW.out, closed: true, u: un, nib: false }); }
    lab(L.tin, 1730, Y + 118, un >= 1 ? 1 : 0, { size: 44 }); }
  const first = 108; let flash = 0;
  if (o.b > first - .1 && un >= 1) for (let k = 0; k < 24; k++) { const b0 = first + k * DROP, hitB = b0 + 1; if (b0 > 128) break; const a = o.b - hitB, x = X + a * V; if (x < 1902 || a > 1.4) continue;
    const on = ul > 0 && hitB >= 116.9;
    if (!on || a < -.4) { if (x < 2860) { fillV(circ(x, Y, 11, 18), 1); } }
    else if (a < 0) { const f = clamp((a + .4) / .15), p = []; for (let i = 0; i <= 24; i++) { const an = TAU * i / 24; p.push([x + Math.cos(an) * lerp(11, 5, f), Y + Math.sin(an) * lerp(11, 38, f)]); } fillV(p, 1); }
    else { const f = Math.exp(-a * 4.2); flash = Math.max(flash, f); } 
    if (on && a > -.46 && a < -.3) line([[2840, Y], [x + 10, Y]], { w: LW.det, nib: false }); if (on && a > -.05 && a < .1) line([[2840, Y], [X + 10, Y]], { w: LW.out * 2.6, nib: false }); }
  if (flash > .02) { lighten(() => { for (const [r, bl, al] of [[190, 70, .4], [90, 26, .8], [44, 10, 1]]) { const s = S(X, Y); g.fillStyle = `rgba(255,255,255,${al * flash})`; g.filter = `blur(${bl * cam.z}px)`; g.beginPath(); g.arc(s[0], s[1], r * (.7 + .4 * (1 - flash)) * cam.z, 0, TAU); g.fill(); } g.filter = 'none'; }); for (let k = 0; k < 18; k++) { const a = TAU * k / 18 + .1, r0 = 60 + 120 * (1 - flash), r1 = r0 + 70 * flash; line([[X + Math.cos(a) * r0, Y + Math.sin(a) * r0], [X + Math.cos(a) * r1, Y + Math.sin(a) * r1]], { w: LW.det, nib: false, v: flash }); } }
  if (ul > 0) { const s = rect(2700, Y - 210, 2850, Y - 110); knock(s); hatch(s, { sp: 12, v: .45 }); line(s, { w: LW.out, closed: true, u: ul, nib: false }); lab(L.laser, 2775, Y - 236, ul, { size: 44, align: 'center' }); line([[2775, Y - 110], [2775, Y - 30]], { w: LW.det, u: ul, nib: false }); mirror([2775, Y - 200], [2790, Y], [2400, Y], 40, ul); }
  // the two hits, drawn large below
  const h1 = o.lab1 ?? 0, h2 = o.lab2 ?? 0, yy = 3740; if (h1 > 0) { fillV(circ(1800, yy, 24, 24), 1); arrow([1850, yy], [1930, yy], {}); const p = []; for (let i = 0; i <= 24; i++) { const an = TAU * i / 24; p.push([1990 + Math.cos(an) * 11, yy + Math.sin(an) * 66]); } fillV(p, h1); lab(L.hit1, 2020, yy + 16, h1, { size: 46 }); }
  if (h2 > 0) { arrow([2190, yy], [2280, yy], {}); fillV(circ(2370, yy, 34, 30), 1); for (let k = 0; k < 16; k++) { const a = TAU * k / 16 + o.t * .2; line([[2370 + Math.cos(a) * 48, yy + Math.sin(a) * 48], [2370 + Math.cos(a) * (66 + 9 * Math.sin(o.t * 9 + k * 2)), yy + Math.sin(a) * (66 + 9 * Math.sin(o.t * 9 + k * 2))]], { w: LW.det, nib: false, v: h2 }); } lab(L.hit2, 2456, yy + 16, h2, { size: 46 }); }
  lab(L.rate, 1730, Y + 172, o.rate ?? 0, { size: 38 });
}

// ——— FIG. 5: how flat ———
export function drawFig5(o) {
  if (!vis(250, 3650, 1550, 4720)) return;
  title(L.fig5, 340, 3700, o.title ?? 0);
  const ug = o.ground ?? 0, uz = eo(o.zoom ?? 0), ub = o.bump ?? 0;
  if (ug > 0) { const y = 3960, q = rect(345, y, 1420, y + 34); hatch(q, { sp: 10, v: .5, u: ug }); line([[345, y], [lerp(345, 1420, ug), y]], { w: LW.out * 1.6, nib: false }); if (ug >= 1) line([[345, y], [345, y + 34], [1420, y + 34], [1420, y]], { w: LW.det, nib: false });
    // tiny towns standing on it, for scale
    for (let k = 0; k < 9; k++) { const x = 400 + k * 118, a = stag(ug, k, 9, .3); if (a <= 0) continue; line([[x, y], [x, y - 16], [x + 9, y - 25], [x + 18, y - 16], [x + 18, y]], { w: LW.det, u: a, nib: false }); line([[x + 26, y], [x + 26, y - 30], [x + 31, y - 42], [x + 36, y - 30], [x + 36, y]], { w: LW.det, u: a, nib: false }); }
    line([[345, 3862], [1420, 3862]], { w: LW.det, nib: false, u: ug }); for (const [x, s] of [[345, 1], [1420, -1]]) line([[x + 22 * s, 3850], [x, 3862], [x + 22 * s, 3874]], { w: LW.det, nib: false, u: ug }); plate(L.de, 882, 3876, clamp(ug * 1.6 - .5), 44); }
  if (uz > 0) { const X = 882, Y = 4330, R = 260 * uz; line([[X - 14, 3966], [X - R * .8, Y - R * .6]], { w: LW.thin, nib: false, u: uz }); line([[X + 14, 3966], [X + R * .8, Y - R * .6]], { w: LW.thin, nib: false, u: uz }); const c = circ(X, Y, R, 80); knock(c); line(c, { w: LW.out * 1.3, closed: true, nib: false });
    if (uz > .9) { const yy = Y + 70, p = []; for (let k = 0; k <= 60; k++) { const x = X - 248 + 496 * k / 60; p.push([x, yy - 58 * Math.exp(-(((x - X + 70) / 46) ** 2))]); } const poly = [...p, [X + 200, Y + 166], [X, Y + 256], [X - 200, Y + 166]]; hatch(poly, { sp: 13, v: .45 }); line(p, { w: LW.out * 1.6, nib: false });
      // a one-millimeter coin edge beside the bump: as tall
      const q = rect(X + 40, yy - 58, X + 210, yy); knock(q); line(q, { w: LW.out, closed: true, nib: false }); for (let k = 0; k < 16; k++) line([[X + 50 + k * 10, yy - 58], [X + 50 + k * 10, yy]], { w: LW.hair, nib: false, v: .8 });
      if (ub > 0) { line([[X - 236, yy - 58], [X + 236, yy - 58]], { w: LW.thin, nib: false, u: ub, dash: [12, 10] }); lab(L.bump, X, Y - 80, ub, { size: 50, align: 'center' }); } } }
}

// ——— FIG. 6: 13 and 8 nanometers, to scale ———
export function drawFig6(o) {
  if (!vis(1620, 3880, 2900, 4520)) return;
  title(L.fig6, 1720, 3950, o.title ?? 0);
  const bars = (x0, w, u) => { const n = Math.floor(470 / (2 * w)); for (let k = 0; k < n; k++) { const a = stag(u, k, n, .3); if (a > 0) fillV(rect(x0 + k * 2 * w, 4010, x0 + k * 2 * w + w, 4010 + 250 * a), .85); } };
  bars(1734, 26, o.old ?? 0); bars(2320, 16, o.fine ?? 0);
  lab(L.o1, 1734, 4324, o.old ?? 0, { size: 50 }); lab(L.o2, 2320, 4324, o.fine ?? 0, { size: 50 }); lab(L.o3, 2320, 4376, clamp((o.fine ?? 0) * 2 - 1), { size: 34 });
  lab(L.one, 1734, 4456, o.one ?? 0, { size: 46 });
}
