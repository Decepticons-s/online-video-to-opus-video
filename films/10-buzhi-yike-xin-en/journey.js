// The figures of AI-10, drawn on the portrait sheet (3000 × 5600): the road (one line through every station and back), the phone, FIG. 2 (the hall),
// FIG. 3 (reading and writing), FIG. 4 (three other ways), FIG. 5 (printing), FIG. 6 (water), FIG. 7 (power), FIG. 8 (what one question costs).
import { g, S, line, knock, fillV, hatch, circ, rect, text, textW, arrow, LW, FONT, TAU, cam, fxShadow } from './draw.js';
import { vis } from './sheet.js';
import { LABELS as L, NAMES, ASK, WORDS, WORD0, WORDN } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const lighten = fn => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fn(); g.restore(); };
const lab = (s, x, y, u, o = {}) => u > 0 && text(s, x, y, { size: 40, u, nib: u < 1, read: u >= 1 && cam.z > .6 ? s : false, ...o });
const title = (s, x, y, u) => text(s, x, y, { size: 40, u, nib: false, read: u >= 1 && cam.z > .6 ? s : false });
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

const SEP = ' ';
// ——— the road ———
// seven stretches, drawn as the question travels; the last one closes the loop back at the phone
const wig = () => { const p = [[840, 2130], [840, 2230]]; for (let r = 0; r < 3; r++) { const y = 2230 + r * 75, d = r % 2 ? -1 : 1; if (r === 0) p.push([1300, y]); else p.push([840 + d * 460, y]); if (r < 2) p.push([840 + d * 460, y + 75]); } p.push([1300, 2455], [880, 2455], [880, 2590]); return p; };
export const ROAD = [
  wig(),
  [[1430, 3000], [1570, 3000], [1570, 2440], [1700, 2440]],
  [[2280, 2905], [2280, 2985], [1600, 2985], [1600, 4090], [1460, 4090]],
  [[1460, 4190], [1630, 4190], [1630, 3440], [1730, 3440]],
  [[1730, 3560], [1660, 3560], [1660, 3900], [1570, 3900], [1570, 4925], [1450, 4925]],
  [[880, 5065], [880, 5165]],
  [[320, 5320], [235, 5320], [235, 1790], [610, 1790]],
];
const lens = ROAD.map(p => { let s = 0; const c = [0]; for (let i = 1; i < p.length; i++) { s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); c.push(s); } return c; });
const at = (p, c, u) => { const s = clamp(u) * c[c.length - 1]; let i = 1; while (i < c.length - 1 && s > c[i]) i++; const q = (s - c[i - 1]) / (c[i] - c[i - 1] || 1); return [lerp(p[i - 1][0], p[i][0], q), lerp(p[i - 1][1], p[i][1], q)]; };
const part = (p, c, u0, u1) => { const L0 = c[c.length - 1], out = [at(p, c, u0)]; for (let i = 1; i < p.length - 1; i++) if (c[i] > u0 * L0 && c[i] < u1 * L0) out.push(p[i]); out.push(at(p, c, u1)); return out; };
// the centres of the stations, in road order (they glow when the light passes)
const HUB = [[880, 2950, 330], [2280, 2430, 380], [880, 4060, 360], [2280, 3440, 340], [880, 4925, 280], [880, 5310, 260], [840, 1790, 260]];
export function drawRoad(o) {
  const far = clamp((.7 - cam.z) / .3), w = LW.out * (1.5 + 1.6 * far);
  ROAD.forEach((p, i) => { const u = eio(o.segs[i]); if (u <= 0) return; const q = part(p, lens[i], 0, u); line(q, { w, nib: false }); if (i === 0) line(q, { w: LW.det, nib: false, dash: [30, 26], dashOff: -o.t * 420, v: .5 });
    if (u < 1) fillV(circ(...at(p, lens[i], u), 15, 20), 1);
    else if (o.real <= 0) for (let k = 0; k < 3; k++) fillV(circ(...at(p, lens[i], (o.t * .35 + k / 3) % 1), 9, 14), 1); });
  if (o.segs[0] > .25) lab(L.fiber, 440, 2200, clamp(o.fiber), { size: 42 });
  if (o.real > 0) lighten(() => { const n = ROAD.length, f = o.run * n; g.lineCap = 'round'; g.lineJoin = 'round';
    ROAD.forEach((p, i) => { const u = clamp(f - i); if (u <= 0) return; const q = part(p, lens[i], 0, u).map(a => S(...a)); for (const [ww, bl, al] of [[70, 40, .45], [26, 10, .8]]) { g.strokeStyle = `rgba(255,255,255,${al * o.real})`; g.lineWidth = ww * cam.z; g.filter = `blur(${bl * cam.z}px)`; g.beginPath(); q.forEach((a, k) => k ? g.lineTo(...a) : g.moveTo(...a)); g.stroke(); }
      if (u < 1) { const e = q[q.length - 1]; g.fillStyle = `rgba(255,255,255,${o.real})`; g.filter = `blur(${16 * cam.z}px)`; g.beginPath(); g.arc(e[0], e[1], 52 * cam.z, 0, TAU); g.fill(); }
      const h = clamp((f - i - 1) * 2.5); if (h > 0) { const [x, y] = S(HUB[i][0], HUB[i][1]), R = HUB[i][2] * 1.5 * cam.z, gr = g.createRadialGradient(x, y, 0, x, y, R); const a = o.real * (.2 + .22 * Math.exp(-(f - i - 1) * 1.4)) * h; gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.filter = 'none'; g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } }); g.filter = 'none'; });
}
const NP = [[880, 2345], [880, 3480], [2280, 2130], [880, 4400], [2280, 3790], [1130, 4790], [1130, 5490]];
export function drawNames(o) { if (o.u <= 0 || o.out >= 1) return; NAMES.forEach((s, i) => { const u = clamp(o.u * NAMES.length - i); if (u <= 0) return; const w = textW(s, 150) / 2 + 30, [x, y] = NP[i]; g.save(); g.globalAlpha *= 1 - o.out; knock(rect(x - w, y - 135, x + w, y + 50)); text(s, x, y, { size: 150, align: 'center', u: clamp(u * 2.5), nib: false, read: u >= .5 && o.out <= 0 ? 'n' + i : false }); g.restore(); }); }

// ——— FIG. 1: the phone ———
const rr = (x0, y0, x1, y1, r) => { const p = []; for (const [cx, cy, a0] of [[x1 - r, y0 + r, -.25], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, .25], [x0 + r, y0 + r, .5]]) for (let k = 0; k <= 8; k++) { const a = TAU * (a0 + .25 * k / 8); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };
export function drawPhone(o) {
  if (!vis(560, 1350, 1120, 2200)) return;
  const x0 = 610, x1 = 1070, y0 = 1410, y1 = 2130, p = rr(x0, y0, x1, y1, 54); knock(p); line(p, { w: LW.out * 1.4, closed: true, nib: false }); line(rr(x0 + 18, y0 + 18, x1 - 18, y1 - 18, 40), { w: LW.thin, closed: true, nib: false }); line([[790, y0 + 44], [890, y0 + 44]], { w: LW.out, nib: false });
  const s = eio(o.send), f = SEP ? 37 : 46, w = textW(ASK, f) + 56, by = lerp(1960, 1530, s), bx = x1 - 44; line(rect(x0 + 44, 1990, x1 - 44, 2070), { w: LW.det, closed: true, nib: false, v: .7 }); line([[x1 - 88, 2046], [x1 - 88, 2014], [x1 - 100, 2026]], { w: LW.det, nib: false });
  if (o.send <= 0) { text(ASK, x0 + 66, 2046, { size: f, u: o.type, nib: false, read: o.type >= 1 ? 'ask' : false }); if (Math.sin(o.t * 8) > 0 || o.type < 1) { const cx = x0 + 70 + textW(ASK, f) * o.type; line([[cx, 2008], [cx, 2054]], { w: LW.det, nib: false }); } }
  else { line(rr(bx - w, by - 6, bx, by + 82, 24), { w: LW.out, closed: true, nib: false }); text(ASK, bx - w + 28, by + 54, { size: f, u: 1, nib: false, read: s >= 1 ? 'ask' : false }); }
  if (o.reply > 0) { const str = WORDS.join(SEP), ls = SEP ? [WORDS.slice(0, 3).join(SEP), WORDS.slice(3).join(SEP)] : [str.slice(0, 4), str.slice(4)], ww = Math.max(...ls.map(l => textW(l, f))) + 56, q = rr(x0 + 44, 1680, x0 + 44 + ww * eo(o.reply), 1680 + 70 + 62 * ls.length - 20, 24); knock(q); line(q, { w: LW.out * 1.4, closed: true, nib: false }); ls.forEach((l, i) => text(l, x0 + 72, 1740 + i * 62, { size: f, u: clamp(o.reply * 2 - i * .6), nib: false, read: o.reply >= 1 ? 'reply' + i : false })); }
  else if (o.dots) { line(rr(x0 + 44, 1680, x0 + 224, 1766, 24), { w: LW.out, closed: true, nib: false }); for (let k = 0; k < 3; k++) fillV(circ(x0 + 90 + k * 44, 1723 - 9 * Math.max(0, Math.sin(o.t * 5 - k * .8)), 10, 16), 1); }
}

// ——— FIG. 2: the hall ———
export function drawHall(o) {
  if (!vis(300, 2430, 1480, 3480)) return;
  const u = o.hall ?? 0; title(L.fig2, 340, 2540, o.title ?? 0); if (u <= 0) return;
  const rows = [2700, 3060]; line([[880, 2590], [880, 2650], [420, 2650]], { w: LW.out, nib: false, u }); line([[880, 2650], [1350, 2650]], { w: LW.out, nib: false, u });
  rows.forEach((y, r) => { for (let k = 0; k < 6; k++) { const a = stag(u, k + r * 6, 12, .4); if (a <= 0) continue; const x = 350 + k * 182, q = rect(x, y, x + 140, y + 300); knock(q); line(q, { w: LW.out, closed: true, u: a, nib: false }); line([[x + 70, 2650], [x + 70, y]], { w: LW.thin, nib: false, u: a, v: r ? 0 : .8 });
      for (let j = 0; j < 7; j++) { const yy = y + 20 + j * 39, on = o.wake > 0 && stag(o.wake, k + r * 6, 12, .3) >= 1; line(rect(x + 16, yy, x + 124, yy + 27), { w: LW.thin, closed: true, nib: false, u: a }); if (a >= 1) { const pick = r === 1 && k === 5; fillV(circ(x + 32, yy + 13, 5, 10), on ? .5 + .5 * Math.sin(o.t * (pick ? 9 : 2.4) + j * 1.3 + k * 2 + r) : .25); if (on && pick) hatch(rect(x + 46, yy + 4, x + 118, yy + 23), { sp: 7, v: .8 }); } } } });
  lab(L.wait, 350, 3440, clamp(o.wake * 2), { size: 46 });
}

// ——— FIG. 3: one answer: read in one gulp, written word by word ———
export function drawCompute(o) {
  if (!vis(1680, 1900, 2900, 2960)) return;
  title(L.fig3, 1720, 1960, o.title ?? 0);
  const gx0 = 2090, gx1 = 2470, gy0 = 2250, gy1 = 2590, u = o.gpu ?? 0, um = o.mem ?? 0, uw = o.wires ?? 0;
  // the question: all its tiles fall in at once
  const chars = SEP ? ASK.split(' ') : [...ASK], n = chars.length, cw = SEP ? 340 : 92; if (o.gulp < 1 && u > .5) chars.forEach((c, k) => { const y = lerp(2060, gy0 + 60, eio(o.gulp)), x = 2280 + (k - (n - 1) / 2) * cw; const q = rect(x - cw / 2 + 6, y - 54, x + cw / 2 - 6, y + 24); line(q, { w: LW.det, closed: true, nib: false }); text(c, x, y, { size: 52, align: 'center', u: 1, nib: false }); });
  if (u > 0) { const q = rect(gx0, gy0, gx1, gy1); knock(q); line(q, { w: LW.out * 1.4, closed: true, u, nib: false }); const flash = o.gulp >= 1 ? Math.exp(-(o.b - 43.1) * .5) : 0;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) { const x = gx0 + 22 + i * 34.5, y = gy0 + 22 + j * 34, busy = o.b > WORD0 ? .75 * Math.exp(-(((o.b - WORD0) % WORDN + WORDN) % WORDN - 1 > 0 ? (((o.b - WORD0) % WORDN) - 1) * 3 : 3)) : 0; line(rect(x, y, x + 25, y + 25), { w: LW.hair, closed: true, nib: false, u: stag(u, i + j, 17, .4) }); const v = Math.max(flash, busy * (rnd(i * 7 + j) > .4 ? 1 : .3)); if (v > .03) fillV(rect(x + 2, y + 2, x + 23, y + 23), v); }
    lab(L.gpu, 2280, gy1 - 28, clamp(u * 2 - 1), { size: 48, align: 'center' }); }
  lab(L.read, 2280, 2190, o.read ?? 0, { size: 48, align: 'center' });
  // four towers of memory
  const TW = [[1740, 1], [1890, 1], [2550, -1], [2700, -1]]; TW.forEach(([x, s], i) => { for (let k = 0; k < 8; k++) { const a = stag(um, k, 8, .3); if (a <= 0) continue; const y = gy1 - 20 - k * 34 - (1 - a) * 40; const q = rect(x, y - 28, x + 110, y); knock(q); line(q, { w: LW.det, closed: true, nib: false, v: a }); if (k === 0) hatch(q, { sp: 8, v: .5 }); } });
  if (uw > 0) for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const y = gy0 + 40 + k * 19, a = s < 0 ? 2004 : 2544, c = s < 0 ? gx0 - 4 : gx1 + 4; line([[a, y], [lerp(a, c, uw), y]], { w: LW.det * (1 + .8 * (o.haul ?? 0)), nib: false, v: .85, dash: [16, 12], dashOff: -o.t * 190 }); }
  lab(L.mem, 1740, gy1 + 48, clamp(um * 2 - 1), { size: 46 }); lab(L.wlab, 1740, gy1 + 106, o.wlab ?? 0, { size: 46 });
  // words: each one needs a trip to the memory and back
  let x = 1740; WORDS.forEach((w, k) => { const b0 = WORD0 + k * WORDN, q = (o.b - b0) / WORDN, ww = textW(w, 64) + 40; if (q > 0 && q < .7) for (const s of [-1, 1]) { const far = s < 0 ? 1950 : 2600, pos = q < .35 ? lerp(far, 2280, eio(q / .35)) : 2280; if (q < .4) fillV(circ(pos, 2420, 20, 20), 1); }
    if (q >= .7) { const a = clamp((q - .7) / .2), yy = 2850 - 12 * (1 - a); line(rect(x, yy - 66, x + ww, yy + 26), { w: LW.det, closed: true, nib: false, v: a }); text(w, x + 20, yy, { size: 64, u: a, nib: false, read: a >= 1 ? 'w' + k : false }); } x += ww + 12; });
  lab(L.one, 2850, 2930 - 0, o.one ?? 0, { size: 46, align: 'right' }); lab(L.slow, 2850, gy1 + 106, o.slow ?? 0, { size: 52, align: 'right' });
}

// ——— FIG. 4: three other ways ———
export function drawWays(o) {
  if (!vis(300, 3640, 1500, 4500)) return;
  title(L.fig4, 340, 3700, o.title ?? 0);
  const Y = 4030, Rr = 160, C = [520, 890, 1260];
  { const u = o.way1 ?? 0, x = C[0]; if (u > 0) { const q = rect(x - Rr, Y - Rr, x + Rr, Y + Rr); line(q, { w: LW.out * 1.3, closed: true, u: clamp(u * 2), nib: false }); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const a = stag(u, Math.hypot(i - 3.5, j - 3.5), 5.5, .3); if (a <= 0) continue; const cx = x - 133 + i * 38, cy = Y - 133 + j * 38; if ((i + j) % 2) fillV(rect(cx - 13, cy - 13, cx + 13, cy + 13), .8 * a); else line(rect(cx - 13, cy - 13, cx + 13, cy + 13), { w: LW.thin, closed: true, nib: false, v: a }); } } lab(L.way1, x, Y + 250, clamp(u * 2 - 1), { size: 48, align: 'center' }); }
  { const u = o.way2 ?? 0, x = C[1], r = Rr + 8; if (u > 0) { line(circ(x, Y, r, 72), { w: LW.out * 1.3, closed: true, u: clamp(u * 1.6), nib: false }); const h = r * .72; for (let k = 0; k <= 8; k++) { const d = -h + 2 * h * k / 8, a = stag(u, k, 9, .5); line([[x + d, Y - h], [x + d, Y + h]], { w: LW.thin, u: a, nib: false }); line([[x - h, Y + d], [x + h, Y + d]], { w: LW.thin, u: a, nib: false }); } if (u >= 1) for (let k = 0; k < 6; k++) { const i = Math.floor(rnd(Math.floor(o.t * 3) + k * 9) * 8), j = Math.floor(rnd(Math.floor(o.t * 3) + k * 17 + 3) * 8), c = 2 * h / 8; fillV(rect(x - h + i * c + 3, Y - h + j * c + 3, x - h + i * c + c - 3, Y - h + j * c + c - 3), .7); } } lab(L.way2, x, Y + 250, clamp(u * 2 - 1), { size: 48, align: 'center' }); }
  { const u = o.way3 ?? 0, x = C[2]; if (u > 0) { for (let k = 0; k < 6; k++) { const d = -140 + k * 56, a = stag(u, k, 6, .5), I = .3 + .7 * rnd(k + 4); line([[x - Rr, Y + d], [x + Rr, Y + d]], { w: LW.det, u: a, nib: false }); line([[x + d, Y - Rr], [x + d, Y + Rr + 14]], { w: LW.det, u: a, nib: false }); if (u >= 1) { line([[x + d, Y - Rr], [x + d, Y + Rr + 14]], { w: LW.out * 2.2 * I, nib: false, dash: [18, 22], dashOff: -o.t * 150 }); } for (let j = 0; j < 6; j++) if (a >= 1) fillV(circ(x + d, Y - 140 + j * 56, 4 + 8 * rnd(k * 7 + j), 12), 1); } } lab(L.way3, x, Y + 250, clamp(u * 2), { size: 48, align: 'center' }); }
}

// ——— FIG. 5: printing ———
const PM = [[1800, 3440], [1960, 3230], [2120, 3650], [2280, 3230], [2440, 3650], [2600, 3230], [2740, 3440]];
export function drawPrint(o) {
  if (!vis(1700, 3020, 2900, 3880)) return;
  title(L.fig5, 1740, 3090, o.title ?? 0); const um = o.mirrors ?? 0, up = o.print ?? 0; if (um <= 0) return;
  if (up > 0) for (let k = 0; k < 6; k++) { const q = clamp(up * 6 - k), v = Math.pow(.8, k); if (q > 0) beamLine(PM[k], [lerp(PM[k][0], PM[k + 1][0], q), lerp(PM[k][1], PM[k + 1][1], q)], o.t, v, v); }
  for (let k = 1; k < 6; k++) mirror(PM[k - 1], PM[k], PM[k + 1], 62, stag(um, k - 1, 5, .4), up * 6 > k ? 1 : 0);
  const s = rect(1750, 3390, 1800, 3490); knock(s); hatch(s, { sp: 10, v: .6 }); line(s, { w: LW.out, closed: true, nib: false }); wafer(2770, 3440, 150, clamp(um * 1.5));
  if (up >= 1) for (let k = 0; k < 9; k++) { const f = clamp((o.b - 93.6) * 1.6 - k * .5); if (f > 0) fillV(rect(2752 + (k % 3) * 16 - 4, 3400 + Math.floor(k / 3) * 32, 2752 + (k % 3) * 16 + 8, 3422 + Math.floor(k / 3) * 32), f); }
  lab(L.mir, 2280, 3160, clamp(um * 2 - 1), { size: 46, align: 'center' }); lab(L.waf, 2770, 3650, clamp(um * 2 - 1), { size: 46, align: 'center' });
}

// ——— FIG. 6: water ———
export function drawWater(o) {
  if (!vis(300, 4720, 1500, 5100)) return;
  title(L.fig6, 340, 4770, o.title ?? 0); const uc = o.chip ?? 0, up = o.pipe ?? 0;
  if (up > 0) { const p = [[600, 4870], [1160, 4870], [1160, 4980], [600, 4980]], loop = [...p, p[0]]; line(loop, { w: LW.out * 3.4, u: up, nib: false }); if (up >= 1) { let c = [0], s = 0; for (let i = 1; i < loop.length; i++) { s += Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]); c.push(s); } for (let k = 0; k < 14; k++) { const [x, y] = at(loop, c, (k / 14 + o.t * .14) % 1); fillV(circ(x, y, 13, 16), 1); } } }
  if (uc > 0) { const q = rect(350, 4840, 620, 5010); knock(q); line(q, { w: LW.out * 1.3, closed: true, u: uc, nib: false }); hatch(rect(400, 4875, 570, 4975), { sp: 11, v: .8, u: uc }); line(rect(400, 4875, 570, 4975), { w: LW.det, closed: true, nib: false, u: uc }); for (let k = 0; k < 4; k++) wave(420 + k * 44, 4835, 44, o.t, k, .8 * (1 - .6 * up), uc); }
  if (up > .4) { const a = clamp(up * 2 - .8), q = rect(1140, 4840, 1410, 5010); knock(q); line(q, { w: LW.out * 1.3, closed: true, u: a, nib: false }); for (let k = 0; k < 8; k++) line([[1170 + k * 30, 4858], [1170 + k * 30, 4992]], { w: LW.det, nib: false, u: a }); }
  lab(L.hot, 640, 5050, clamp(uc * 2 - 1), { size: 44 }); lab(L.cool, 1110, 5050, o.away ?? 0, { size: 44, align: 'right' });
}

// ——— FIG. 7: power ———
export function drawPower(o) {
  if (!vis(300, 5120, 1500, 5540)) return;
  title(L.fig7, 340, 5150, o.title ?? 0); const Y = 5320, uj = o.jag ?? 0, ub = o.box ?? 0, uf = o.flat ?? 0;
  if (uj > 0) { const p = []; for (let x = 340; x <= lerp(340, 780, uj); x += 4) { const ph = ((x - o.t * 130) / 110 % 1 + 1) % 1; p.push([x, Y + (ph < .62 ? -72 : 72) + (rnd(Math.floor(x / 4 - o.t * 32)) - .5) * 14]); } if (p.length > 1) line(p, { w: LW.out * 1.2, nib: false }); }
  if (ub > 0) { const q = rect(790, Y - 90, 970, Y + 90); knock(q); line(q, { w: LW.out * 1.4, closed: true, u: ub, nib: false }); for (let k = 0; k < 3; k++) { const x = 820 + k * 46, h = 90 * (.5 + .35 * Math.sin(o.t * 7.4)); line(rect(x, Y - 50, x + 32, Y + 60), { w: LW.det, closed: true, nib: false, u: ub }); if (ub >= 1) fillV(rect(x + 4, Y + 56 - h, x + 28, Y + 56), .8); } }
  if (uf > 0) line([[975, Y], [lerp(975, 1420, uf), Y]], { w: LW.out * 1.6, nib: false });
  lab(L.jag, 340, 5450, clamp(uj * 2 - 1), { size: 44 }); lab(L.flat, 1420, 5450, clamp(uf * 3), { size: 44, align: 'right' });
}

// ——— FIG. 8: what one question costs ———
export function drawCost(o) {
  if (!vis(1680, 3900, 2900, 4520)) return;
  title(L.fig8, 1740, 3960, o.title ?? 0);
  if (o.big > 0) text(L.big, 1740, 4110, { size: 140, u: o.big, read: o.big >= 1 ? 'big' : false });
  const ut = o.tv ?? 0, ud = o.drops ?? 0;
  if (ut > 0) { const q = rr(1750, 4170, 1920, 4285, 12); line(q, { w: LW.out, closed: true, u: ut, nib: false }); line([[1800, 4306], [1870, 4306]], { w: LW.out, nib: false, u: ut }); const cx = 1835, cy = 4227; line(circ(cx, cy, 38, 40), { w: LW.det, closed: true, nib: false, u: ut }); const a = clamp((o.b - 148.5) / 6) * TAU * .15; line([[cx, cy], [cx + Math.sin(a) * 34, cy - Math.cos(a) * 34]], { w: LW.out, nib: false, u: ut }); lab(L.tv, 1940, 4245, clamp(ut * 2 - 1), { size: SEP ? 44 : 48 }); }
  if (ud > 0) { for (let k = 0; k < 5; k++) { const a = eo(stag(ud, k, 5, .4)); if (a <= 0) continue; const x = 2340 + k * 44, y = 4250 - 60 * (1 - a), p = []; for (let i = 0; i <= 24; i++) { const an = TAU * i / 24, c = Math.cos(an), s = Math.sin(an); p.push([x + s * 14 * (c > 0 ? 1 - c * .85 : 1), y - (c > 0 ? c * 34 : c * 14)]); } fillV(p, .85 * a); } lab(L.drops, 2570, 4245, clamp(ud * 2 - 1), { size: SEP ? 40 : 48 }); }
  const uc = o.count ?? 0; lab(L.many, 1740, 4396, o.many ?? 0, { size: 68 }); if (o.many > 0) lab(L.who, 2790, 4396, clamp(o.many * 2 - 1), { size: 42, align: 'right' });
  if (uc > 0) for (let r = 0; r < 3; r++) for (let k = 0; k < 56; k++) { const x = 1740 + ((k * 20 + o.t * (90 + 40 * r)) % 1110); fillV(circ(x, 4430 + r * 20, 4.5, 8), uc * clamp((x - 1735) / 60) * clamp((2855 - x) / 60)); }
}
