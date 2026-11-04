// FIG. 2: the LPU as a block diagram (no real product). The fridge is struck out; the recipe pages lie beside every station (on-chip SRAM);
// a conveyor carries the data from station to station. Above it the compiler's schedule: a punched strip read by a comb, like a music box.
// The strip is the one thing in the film that leaves the drawing. FIG. 2a: a rack of 256 such chips; the conversation's memory piling up;
// the link to the GPU.
import { g, f, S, line, knock, fillV, hatch, circ, rect, text, textW, dim, arrow, balloon, LW, FONT, TAU, cam, lw, proj, xf, fxShadow, fxUnshadow, NIBS } from './draw.js';
import { LABELS, STATIONS, STEP, T, BEAT, HIT } from './story.js';
import { vis } from './sheet.js';
import { chef, K } from './kitchen.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const box = (b, o = {}) => line(rect(...b), { closed: true, ...o });

export const L = { fr: [2290, 1090, 2450, 1440], die: [2510, 1060, 3650, 1600], comb: 1040, roll: [2520, 532, 3640, 596], lane: [1500, 1548], cx: 3080 };
export const ST = [];
(() => {
  const [x0, , x1] = L.die, m = 30, gp = 16, w = (x1 - x0 - 2 * m - (STATIONS - 1) * gp) / STATIONS;
  for (let i = 0; i < STATIONS; i++) { const bx = x0 + m + i * (w + gp); ST.push({ i, x0: bx, x1: bx + w, cx: bx + w / 2, sram: [bx + 8, 1100, bx + w - 8, 1290], cook: [bx, 1306, bx + w, 1478] }); }
})();
const ROWH = 36, NROW = Math.floor((L.comb - L.roll[3]) / ROWH);     // rows visible between the roll and the comb

// the schedule: one character = one pass through the eight stations, station i fires on row i of its block
export const holeAt = (r, c) => r >= 0 && r % STATIONS === c;
// strip position (rows passed the comb) at time t: it steps one row per sixteenth with a short ease-out, like an escapement
export function stripRows(t) {
  const t0 = T(HIT.run), t1 = T(HIT.settle + 1.5); if (t < t0) return 0;
  const k = (Math.min(t, t1) - t0) / T(STEP), n = Math.floor(k), fr = k - n;
  return n + eo(fr / .45);
}
// when did station c last fire (seconds), and is a token at it now
export function fireAge(t, c) {
  const rows = stripRows(t); if (rows <= 0) return 1e9;
  const r = Math.floor(rows - .5); if (r < 0) return 1e9;
  // the last row ≤ r whose hole is in column c
  const blk = Math.floor((r - c) / STATIONS); if (r - c < 0) return 1e9;
  const rr = blk * STATIONS + c, tf = T(HIT.run) + (rr + .05) * T(STEP);
  return t - tf;
}

// o: {ghost (phantom fridge and die), strike, die, stn, sramFill [per station 0-1], flyPages, lab, srLab, lane, t, run}
export function drawLPU(o = {}) {
  const [x0, y0, x1, y1] = L.die;
  if (!vis(L.fr[0] - 200, y0 - 140, x1 + 120, y1 + 340)) return;
  const t = o.t ?? 0;
  // the phantom copy first: a fridge and a chip outline, as if the kitchen were drawn again
  const gh = o.ghost ?? 0;
  if (gh > 0) {
    line(rect(...L.fr), { w: LW.det, closed: true, dash: 'phantom', u: stag(gh, 0, 2), v: .85 });
    if ((o.die ?? 0) <= 0) line(rect(...L.die), { w: LW.det, closed: true, dash: 'phantom', u: stag(gh, 1, 2), v: .85 });
  }
  // the fridge struck out: two strokes
  const sk = o.strike ?? 0;
  if (sk > 0) {
    const [a, b, c, d] = L.fr, m = 14;
    line([[a - m, b - m], [c + m, d + m]], { w: LW.out * 1.5, u: clamp(sk * 2) });
    line([[c + m, b - m], [a - m, d + m]], { w: LW.out * 1.5, u: clamp(sk * 2 - 1) });
  }
  const di = o.die ?? 0;
  if (di > 0) { knock(rect(...L.die)); box(L.die, { w: LW.out, u: di }); }
  // centre line through the stations
  if (di > 0) line([[x0 - 80, 1392], [x1 + 80, 1392]], { w: LW.hair, dash: 'center', u: di, v: .65 });
  const st = o.stn ?? 0, fills = o.sramFill || [], run = o.run;
  ST.forEach((s, i) => {
    const u = stag(st, i, STATIONS, .35); if (u <= 0) return;
    const age = run ? fireAge(t, i) : 1e9, fire = age >= 0 && age < .45 ? 1 - age / .45 : 0;
    box(s.sram, { w: LW.det, u, nib: false });
    const fu = fills[i] ?? 0;
    if (fu > 0) {   // the pages lying beside the station
      const [a, b, c, d] = s.sram;
      for (let k = 0; k < 9; k++) { const y = d - 12 - k * 19; if (k / 9 < fu) line([[a + 10, y], [c - 10, y]], { w: LW.thin, v: .85, nib: false }); }
      if (fire > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fillV(rect(a + 2, b + 2, c - 2, d - 2), .22 * fire); g.globalCompositeOperation = 'source-over'; }
    }
    box(s.cook, { w: LW.thin, u, nib: false, v: .85 });
    chef(s.cx, s.cook[3] - 20, 5.0, { u: clamp(u * 1.5 - .5), work: fire, dish: o.mac ?? 0 });
  });
  // the conveyor: a lane through every station, data moving left to right
  const ln = o.lane ?? 0;
  if (ln > 0) {
    const [a, b] = L.lane;
    line([[x0, a], [x1, a]], { w: LW.thin, u: ln, nib: false }); line([[x0, b], [x1, b]], { w: LW.thin, u: ln, nib: false });
    for (let x = x0 + 60; x < x1 - 20; x += 120) if ((x - x0) / (x1 - x0) < ln) { line([[x - 16, (a + b) / 2 - 9], [x, (a + b) / 2], [x - 16, (a + b) / 2 + 9]], { w: LW.hair, v: .7, nib: false }); }
  }
  if (run) {   // the token: under the station that fired last, sliding to the next on the beat
    const rows = stripRows(t), r = rows - .5, blk = Math.floor(r / STATIONS), c = r - blk * STATIONS;
    if (r >= 0 && t < T(HIT.settle + 1.5)) {
      const x = c < STATIONS - 1 ? lerp(ST[Math.floor(c)].cx, ST[Math.min(STATIONS - 1, Math.floor(c) + 1)].cx, eo(c - Math.floor(c))) : lerp(ST[STATIONS - 1].cx, x1 + 60, c - (STATIONS - 1));
      const y = (L.lane[0] + L.lane[1]) / 2;
      fillV(circ(x, y, 9, 14), 1); NIBS.push([x, y, 0, .9, 26]);
    }
  }
  // pages flying from the struck fridge to the stations
  const fp = o.flyPages ?? -1;
  if (fp > 0 && fp < 1.2) ST.forEach((s, i) => {
    const q = clamp((fp - i * .07) / .45); if (q <= 0 || q >= 1) return;
    const [ax, ay] = [(L.fr[0] + L.fr[2]) / 2, (L.fr[1] + L.fr[3]) / 2], bx = s.cx, by = 1195, k = eio(q);
    const x = lerp(ax, bx, k), y = lerp(ay, by, k) - Math.sin(Math.PI * k) * (180 + 30 * i);
    const P = xf(rect(-20, -26, 20, 26), x, y, (1 - k) * (i % 2 ? .6 : -.6));
    knock(P); line(P, { w: LW.thin, closed: true, nib: false });
  });
  if (o.srLab > 0) {   // leader from the last station's pages out to the right
    const s = ST[STATIONS - 1]; line([[s.sram[2] - 16, s.sram[1] + 40], [x1 + 60, s.sram[1] - 40], [x1 + 100, s.sram[1] - 40]], { w: LW.hair, u: o.srLab, nib: false });
    text(LABELS.sram, x1 + 108, s.sram[1] - 28, { size: 38, font: FONT.tech, u: o.srLab, read: 'sram' });
  }
}
export function fig2Label(u) {
  if (u <= 0) return;
  text(LABELS.fig2, 2290, 470, { size: 44, u, read: 'fig2' });   // vertical cut: above the roll (the left side is the link's)
  line([[2290, 488], [2290 + textW(LABELS.fig2, 44), 488]], { w: LW.det, u, nib: false });
}
// the two bandwidths as lengths: 150 TB/s against 22 TB/s, from the same edge
export const BARS = { x0: 2510, y150: 1700, y22: 1790, k: 5.5 };   // vertical cut: shorter (still to scale), right of the link
export function bars(o = {}) {
  if (!vis(BARS.x0 - 40, BARS.y150 - 80, BARS.x0 + 1200, BARS.y22 + 60)) return;
  const a = o.a ?? 0, b = o.b ?? 0;
  if (a > 0) dim([BARS.x0, BARS.y150], [BARS.x0 + 150 * BARS.k, BARS.y150], 0, a >= 1 ? LABELS.bar150 : '', { u: a, size: 38, read: 'bar150' });
  if (b > 0) { dim([BARS.x0, BARS.y22], [BARS.x0 + 22 * BARS.k, BARS.y22], 0, '', { u: b });
    if (b >= 1) text(LABELS.bar22, BARS.x0 + 22 * BARS.k + 30, BARS.y22 + 12, { size: 38, read: 'bar22', u: clamp((o.bl ?? 1)) }); }
}

// ——— the schedule strip and the comb ———
// o: {roll, comb, frame (strip outline + columns), punched (0-1 over the visible holes), t, lift, glow}
export function drawStrip(o = {}) {
  const [rx0, ry0, rx1, ry1] = L.roll, yC = L.comb;
  if (!vis(rx0 - 80, ry0 - 120, rx1 + 80, yC + 80)) return;
  const t = o.t ?? 0, ro = o.roll ?? 0, lift = o.lift ?? 0;
  // the roll: a cylinder seen from the side
  if (ro > 0) {
    knock(rect(rx0, ry0, rx1, ry1));
    line([[rx0, ry0], [rx1, ry0]], { w: LW.det, u: ro, nib: false }); line([[rx0, ry1], [rx1, ry1]], { w: LW.det, u: ro, nib: false });
    for (const x of [rx0, rx1]) line(circ(x, (ry0 + ry1) / 2, (ry1 - ry0) / 2, 24, -Math.PI / 2, Math.PI / 2).map(([a, b]) => [x + (a - x) * .35, b]), { w: LW.det, u: ro, nib: false });
    for (let k = 1; k < 6; k++) line([[rx0 + 10, ry0 + k * (ry1 - ry0) / 6], [rx1 - 10, ry0 + k * (ry1 - ry0) / 6]], { w: LW.hair, v: .35, nib: false, u: ro });
  }
  // the strip: columns line up with the stations below
  const fr = o.frame ?? 0, rows = stripRows(t), off = (rows % STATIONS) * ROWH;   // the pattern repeats every character
  const sx0 = ST[0].x0 - 8, sx1 = ST[STATIONS - 1].x1 + 8;
  // lifted: offset toward the light, oblique thickness, shadow, glow (the one real thing)
  const ox = -36 * lift, oy = -54 * lift;
  const Pt = (x, y) => [x + ox, y + oy];
  if (fr > 0) {
    if (lift > 0) {
      // imprint where it lay
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fillV(rect(sx0, ry1, sx1, yC), .06 * lift); g.globalCompositeOperation = 'source-over';
      fxShadow(rect(sx0 + 70 * lift, ry1 + 110 * lift, sx1 + 70 * lift, yC + 110 * lift), .55 * clamp(lift * 1.6), 16 + 40 * lift);
      const k0 = proj.k; proj.k = .5;
      const th = 30 * lift, face = rect(...Pt(sx0, ry1), ...Pt(sx1, yC)), Nn = Math.max(2, Math.ceil(th * proj.k * cam.z / 1.5));
      g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = '#fff'; g.lineWidth = lw(LW.out) * 2; g.setLineDash([]);
      for (let i = Nn; i >= 0; i--) { pathFace(face, -th * i / Nn); g.stroke(); }
      g.fillStyle = '#000'; for (let i = Nn; i >= 0; i--) { pathFace(face, -th * i / Nn); g.fill(); }
      proj.k = k0;
      fxUnshadow(face);
    } else knock(rect(sx0, ry1, sx1, yC));
    const [a0, b0] = Pt(sx0, ry1), [a1, b1] = Pt(sx1, yC);
    line(rect(a0, b0, a1, b1), { w: LW.det * (1 + .3 * lift), closed: true, u: fr });
    if (fr >= 1) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const [c0x, c0y] = S(a0, b0), [c1x, c1y] = S(a1, b1); g.beginPath(); g.rect(c0x, c0y, c1x - c0x, c1y - c0y); g.clip();
      for (const s of ST.slice(1)) line([Pt(s.x0 - 8, ry1), Pt(s.x0 - 8, yC)], { w: LW.hair, v: .45, nib: false });
      const r0 = Math.floor(rows);
      for (let ri = r0 - 1; ri <= r0 + NROW + 1; ri++) { const y = yC - (ri - rows) * ROWH; if (y < ry1 || y > yC) continue; line([Pt(sx0, y), Pt(sx1, y)], { w: LW.hair, v: ri % STATIONS === 0 ? .75 : .3, nib: false }); }
      // holes: the compiler punches them in time order before the strip moves
      const pv = o.punched ?? 1;
      for (let ri = Math.max(0, r0); ri <= r0 + NROW + 1; ri++) {
        const y = yC - (ri + .5 - rows) * ROWH;
        if (y < ry1 - ROWH || y > yC + ROWH) continue;
        if (rows <= 0 && ri / NROW >= pv) continue;
        for (let c = 0; c < STATIONS; c++) if (holeAt(ri, c)) { const [hx, hy] = Pt(ST[c].cx, y); fillV(xf(rect(-26, -10, 26, 10), hx, hy), .95); }
      }
      g.restore();
    }
  }
  // the comb: a bar with a tooth under every column; a tooth rings when a hole passes
  const cb = o.comb ?? 0;
  if (cb > 0) {
    knock(rect(sx0 - 20, yC - 4, sx1 + 20, yC + 18)); line(rect(sx0 - 20, yC - 4, sx1 + 20, yC + 18), { w: LW.out, closed: true, u: cb });
    ST.forEach((s, c) => {
      const age = o.run ? fireAge(t, c) : 1e9, ring = age >= 0 && age < .6 ? Math.sin(age * 60) * Math.exp(-age / .12) : 0;
      const tip = [s.cx + ring * 9, yC - 26];
      line([[s.cx - 7, yC - 4], [tip[0] - 2, tip[1]], [tip[0] + 2, tip[1]], [s.cx + 7, yC - 4]], { w: LW.thin, u: stag(cb, c, STATIONS), nib: false });
      if (age >= 0 && age < .25) NIBS.push([s.cx, yC - 30, 0, 1 - age / .25, 24]);
    });
  }
  // the glow of the one real thing
  if (lift > 0 && fr >= 1) {
    const [qa, qb] = Pt(sx0, ry1), [qc, qd] = Pt(sx1, yC);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
    const [h0x, h0y] = S(qa, qb), [h1x, h1y] = S(qc, qd), gl = o.glow ?? 0;
    g.filter = `blur(${(12 + 10 * gl) * cam.z}px)`; g.strokeStyle = `rgba(255,255,255,${(.2 + .25 * gl) * lift})`; g.lineWidth = 12 * cam.z; g.strokeRect(h0x, h0y, h1x - h0x, h1y - h0y); g.filter = 'none';
    g.beginPath(); g.rect(h0x, h0y, h1x - h0x, h1y - h0y); g.clip();
    const g2 = g.createLinearGradient(h0x, h0y, h1x, h1y); g2.addColorStop(0, `rgba(255,255,255,${.18 * lift})`); g2.addColorStop(.6, `rgba(255,255,255,${.05 * lift})`); g2.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = g2; g.fillRect(0, 0, 1920, 1080);
    g.restore(); g.globalCompositeOperation = 'source-over';
  }
  // the compiler's pen, punching the visible rows one by one
  const pv = o.punched ?? 1;
  if (fr >= 1 && pv > 0 && pv < 1) { const ri = Math.min(NROW - 1, Math.floor(pv * NROW)), c = ri % STATIONS; NIBS.push([ST[c].cx, yC - (ri + .5) * ROWH, 0, 1, 26]); }
  if (o.lab > 0) { text(LABELS.sched, sx0 - 36, ry1 + 70, { size: 36, align: 'right', u: o.lab, read: 'sched' }); }
}
function pathFace(face, d) { g.beginPath(); face.forEach(([x, y], i) => { const [sx, sy] = S(x, y, d); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.closePath(); }

// the 500 MB dimension beside one station's pages: arrows along the height, the figure lettered level beside it
export function mbDim(u) {
  if (u <= 0) return; const s = ST[3], x = s.sram[2] + 22, [y0, y1] = [s.sram[1], s.sram[3]];
  line([[s.sram[2] + 4, y0], [x + 14, y0]], { w: LW.hair, nib: false, u: clamp(u * 3) }); line([[s.sram[2] + 4, y1], [x + 14, y1]], { w: LW.hair, nib: false, u: clamp(u * 3) });
  const k = clamp(u * 1.6 - .2); if (k <= 0) return;
  const m = (y0 + y1) / 2; line([[x, m], [x, lerp(m, y0, k)]], { w: LW.hair, nib: false }); line([[x, m], [x, lerp(m, y1, k)]], { w: LW.hair, nib: false });
  if (k >= 1) { arrow([x, y0], [0, 1], 0, 12, 3.5); arrow([x, y1], [0, -1], 0, 12, 3.5); }
  if (u > .6) { const w = textW(LABELS.mb, 30, FONT.latin) + 16; knock(rect(x + 8, m - 26, x + 8 + w, m + 14)); text(LABELS.mb, x + 16, m + 6, { size: 30, font: FONT.latin, u: clamp((u - .6) / .4), read: 'mb' }); }
}

// ——— FIG. 2a · a rack: 16 × 16 chips ———
export const GRID = { x0: 2510, y0: 1930, x1: 3650, y1: 2560, n: 16 };
const GW = (GRID.x1 - GRID.x0 - 15 * 6) / 16, GH = (GRID.y1 - GRID.y0 - 15 * 5) / 16;
export function cellBox(r, c) { const x = GRID.x0 + c * (GW + 6), y = GRID.y0 + r * (GH + 5); return [x, y, x + GW, y + GH]; }
export function drawGrid(o = {}) {
  const u = o.u ?? 0; if (u <= 0 || !vis(GRID.x0 - 120, GRID.y0 - 180, GRID.x1 + 40, GRID.y1 + 40)) return;
  for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) {
    const k = clamp(u * 16 - r - c / 16); if (k <= 0) continue;
    const b = cellBox(r, c); knock(rect(...b)); line(rect(...b), { w: LW.hair * 1.2, closed: true, nib: false, v: .95 });
    if (k >= 1) for (let i = 1; i < 4; i++) line([[b[0] + 6, b[1] + i * GH / 4], [b[2] - 6, b[1] + i * GH / 4]], { w: LW.hair, v: .5, nib: false });
  }
  // detail A: this chip is FIG. 2
  if (o.detail > 0) { const b = cellBox(0, 0), c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    line(circ(c[0], c[1], 44, 40), { w: LW.thin, u: o.detail, nib: false, dash: 'phantom' });
    balloon([c[0] - 30, c[1] - 32], [GRID.x0 - 60, GRID.y0 - 50], LABELS.detail, { u: o.detail, r: 26 }); }
  if (o.lab > 0) { text(LABELS.fig2a, GRID.x0, GRID.y0 - 110, { size: 46, u: o.lab, read: 'fig2a' });   // vertical cut: above the grid
    text(LABELS.rack, GRID.x0, GRID.y0 - 50, { size: 40, u: clamp(o.lab * 1.4 - .4), read: 'rack' }); }
}
// the conversation's memory: fan-folded paper, a fold for every few characters, piling up with nowhere to go
export const PILE = { x: 1960, y: 2480, w: 300, fh: 18, n: 15 };
export function pile(o = {}) {
  const n = o.n ?? 0; if (n <= 0) return;
  const s = o.s ?? 1, [px, py] = o.at || [PILE.x, PILE.y], w = PILE.w * s, fh = PILE.fh * s;
  const nn = Math.floor(n), fr = n - nn;
  for (let i = 0; i < Math.min(PILE.n, nn + 1); i++) {
    const k = i < nn ? 1 : eo(fr); if (k <= 0) continue;
    const y = py - i * fh, sk = (i % 2 ? 1 : -1) * 10 * s, P = [[px + sk, y - fh * k], [px + w + sk, y - fh * k], [px + w - sk, y], [px - sk, y]];
    knock(P); line(P, { w: LW.thin, closed: true, nib: false });
    if (k >= 1) line([[px + 30 * s, y - fh * .5], [px + w - 40 * s, y - fh * .5]], { w: LW.hair, v: .45, nib: false });
  }
  if (o.lab > 0) {
    text(LABELS.pile, px + w / 2, py + 50 * s, { size: 38 * s, align: 'center', u: o.lab, read: s > .9 ? 'pile' : false });
    if (o.grow > 0 && s > .9) {   // an arrow beside the pile: it keeps growing
      const top = py - Math.min(PILE.n, n) * fh, x = px + w + 40;
      line([[x, py], [x, top]], { w: LW.thin, nib: false, u: o.grow }); if (o.grow >= 1) arrow([x, top], [0, 1], 0, 18, 5);
      text(LABELS.pileDim, x + 22, (py + top) / 2 + 14, { size: 34, u: o.grow, read: 'pileDim' });
    }
  }
}
// GPU and LPU working together: two lanes between the dies, labels, a data point going back and forth on the beat
export function link(o = {}) {
  const u = o.u ?? 0; if (u <= 0) return;
  const [a, b] = L.lane, x0 = K.die[2], x1 = L.die[0];
  line([[x0, a], [x1, a]], { w: LW.det, u, nib: true }); line([[x1, b], [x0, b]], { w: LW.det, u, nib: false });
  if (u >= 1) { arrow([x1, a], [-1, 0], 0, 20, 6); arrow([x0, b], [1, 0], 0, 20, 6); }
  if (o.gpu > 0) { text(LABELS.gpuTag, x0 + 40, b + 80, { size: 56, u: o.gpu, read: 'gpuTag' }); }
  if (o.lpu > 0) { text(LABELS.lpuTag, x1 - 40, a - 34, { size: 56, align: 'right', u: o.lpu, read: 'lpuTag' }); }
  if (o.dot !== undefined) {   // one round trip every two beats: out on the top lane, back on the bottom
    const q = o.dot % 1, k = q < .5 ? eio(q * 2) : eio((q - .5) * 2);
    const x = q < .5 ? lerp(x0, x1, k) : lerp(x1, x0, k), y = q < .5 ? a : b;
    fillV(circ(x, y, 8, 12), 1); NIBS.push([x, y, 0, .8, 22]);
  }
}
