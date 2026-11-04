// Sheet furniture: border, the header (the question, popping out a token at a time), the answer line and its recorder trace, the seal,
// the 说明 notes column, the 依据 (sources) table, the title block, and the NOTE boxes (subtitles) on the overlay.
import { g, f, ov, S, line, knock, fillV, circ, rect, text, textW, dim, arrow, LW, FONT, TAU, cam, camMatrix, NIBS, TXT, W, H } from './draw.js';
import { HEADER, HEAD_TOK, ANSWER, ACT1, FINAL, TRACE, DEC0, CYCLE, STAMP, FIXED_NOTES, SRC_HEAD, SOURCES, TB_FIELDS, TITLE, REFS, LABELS, T, BEAT } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
export const SW = 4800, SH = 2700;
// is a sheet box on screen? (skip what the camera can't see)
export function vis(x0, y0, x1, y1, pad = 40) { const a = S(x0, y0), b = S(x1, y1); return Math.max(a[0], b[0]) > -pad && Math.min(a[0], b[0]) < W + pad && Math.max(a[1], b[1]) > -pad && Math.min(a[1], b[1]) < H + pad; }

export function border(u = 1) {
  if (u <= 0) return;
  line(rect(46, 46, SW - 46, SH - 46), { w: LW.hair, closed: true, u: stag(u, 0, 3), nib: false });
  line(rect(80, 80, SW - 80, SH - 80), { w: LW.out * 1.3, closed: true, u: stag(u, 1, 3), nib: false });
  const uz = stag(u, 2, 3);
  for (let i = 1; i < 10; i++) { const x = 80 + (SW - 160) * i / 10; line([[x, 46], [x, 80]], { w: LW.hair, u: uz, nib: false }); line([[x, SH - 80], [x, SH - 46]], { w: LW.hair, u: uz, nib: false }); }
  for (let i = 1; i < 6; i++) { const y = 80 + (SH - 160) * i / 6; line([[46, y], [80, y]], { w: LW.hair, u: uz, nib: false }); line([[SW - 80, y], [SW - 46, y]], { w: LW.hair, u: uz, nib: false }); }
  if (uz > .5) {
    for (let i = 0; i < 10; i++) { const x = 80 + (SW - 160) * (i + .5) / 10; text(String(10 - i), x, 72, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text(String(10 - i), x, SH - 54, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
    for (let i = 0; i < 6; i++) { const y = 80 + (SH - 160) * (i + .5) / 6 + 8; text('FEDCBA'[i], 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text('FEDCBA'[i], SW - 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
  }
}

// ——— a line of lettering that appears in bursts: each burst writes its characters in ~0.14 s, then the pen waits, glowing like a cursor ———
// pops: [[string, beat], ...]; returns the revealed width (sheet units) so the caller can place things after it
const PW = new Map();
function prefixW(key, parts, size, ls) {
  if (!PW.has(key)) { let s = ''; PW.set(key, parts.map(p => { s += p; return textW(s, size, FONT.hand, ls); })); }
  return PW.get(key);
}
function burstLine(key, parts, beats, t, o) {
  const pw = prefixW(key, parts, o.size, o.ls), full = pw[pw.length - 1];
  let w = 0, k = -1;
  beats.forEach((b, i) => { if (t >= T(b)) { const prev = i ? pw[i - 1] : 0; w = prev + (pw[i] - prev) * clamp((t - T(b)) / .14); k = i; } });
  if (k < 0) return { w: 0, k, full };
  const str = parts.join('');
  text(str, o.x, o.y, { size: o.size, ls: o.ls, u: w / full, nib: false, read: o.read });
  // the pen: bright while writing, then a slow pulse while it waits for the next burst
  const nb = beats[k + 1], writing = t - T(beats[k]) < .14;
  if (o.nib !== false && (nb !== undefined || writing)) {
    const since = t - T(beats[k]) - .14, pulse = writing ? 1 : .45 + .35 * Math.cos(since * TAU * 1.6);
    NIBS.push([o.x + w + 6, o.y - o.size * .32, 0, pulse, 22]);
  }
  return { w, k, full };
}
export const HD = { x: 200, y: 300, size: 118, ls: 4 };
export function header(t) {
  const r = burstLine('head', HEAD_TOK.map(p => p[0]), HEAD_TOK.map(p => p[1]), t, { ...HD, read: 'header' });
  if (r.k < 0) return;
  const ul = clamp((t - T(7.25)) / T(1.5));
  line([[HD.x, HD.y + 32], [HD.x + r.full, HD.y + 32]], { w: LW.out, u: ul, nib: false });
  line([[HD.x, HD.y + 44], [HD.x + r.full, HD.y + 44]], { w: LW.hair, u: ul, nib: false });
}

// ——— the answer line, written by the model: four characters in act one, the rest at the end ———
export const AL = { x: 200, y: 560, size: 88, ls: 4 };
const ANS_PARTS = [...ANSWER], ANS_BEATS = [...ACT1, ...FINAL];
export function answerW(i) { return prefixW('ans', ANS_PARTS, AL.size, AL.ls)[i]; }      // width up to and including character i
export function answer(t, readable) {
  return burstLine('ans', ANS_PARTS, ANS_BEATS, t, { ...AL, read: readable ? 'answer' : false });
}
// the recorder: a pen that moves at constant speed while the model writes; a spike for every character
export const TR = { x0: 200, y: 700, h: 46, v: 100 };            // v = sheet units per second
export function traceX(t) { let run = 0; for (const [a, b] of TRACE) run += clamp(t, T(a), T(b)) - T(a); return TR.x0 + run * TR.v; }
export function trace(t, o = {}) {
  if (t < T(TRACE[0][0]) || !vis(TR.x0 - 40, TR.y - 140, 1900, TR.y + 160)) return;
  const xe = traceX(t), pts = [[TR.x0, TR.y]];
  const spikes = [...ACT1, ...FINAL.filter((b, i, a) => a.indexOf(b) === i)];
  for (const b of spikes) { if (t < T(b)) break; const x = traceX(T(b)); pts.push([x - 6, TR.y], [x, TR.y - TR.h], [x + 6, TR.y]); }
  pts.push([xe, TR.y]);
  line(pts, { w: LW.thin, nib: false });
  const running = TRACE.some(([a, b]) => t >= T(a) && t < T(b));
  if (running) NIBS.push([xe, TR.y, 0, .8, 14]);
  // the time axis under it, ticked every second, and its name
  line([[TR.x0, TR.y + 20], [Math.max(TR.x0, xe), TR.y + 20]], { w: LW.hair, v: .6, nib: false });
  for (let x = TR.x0; x <= xe; x += TR.v) line([[x, TR.y + 14], [x, TR.y + 26]], { w: LW.hair, v: .6, nib: false });
  text(LABELS.trace, TR.x0 - 20, TR.y + 8, { size: 28, align: 'right', v: .85, nib: false, u: clamp((t - T(TRACE[0][0])) / .4) });
  // the waiting, measured: the third character's trip (live dimension), then the cooking
  const S2 = DEC0 + 2 * CYCLE, xs = traceX(T(S2));
  if (t >= T(S2)) {
    const xa = traceX(Math.min(t, T(S2 + 4)));
    if (xa - xs > 4) dim([xs, TR.y + 40], [xa, TR.y + 40], 30, t >= T(S2 + 4) ? LABELS.carry : '', { size: 46, read: o.read ? 'carry' : false });
    if (t >= T(S2 + 4)) {
      const xc = traceX(Math.min(t, T(S2 + 4.5)));
      if (xc - xa > 2) {   // too short for arrows inside: extension lines, arrows from outside pointing in
        const y = TR.y + 70; line([[xa, TR.y + 48], [xa, y + 14]], { w: LW.hair, nib: false }); line([[xc, TR.y + 48], [xc, y + 14]], { w: LW.hair, nib: false });
        line([[xa - 46, y], [xc + 46, y]], { w: LW.hair, nib: false }); arrow([xa, y], [-1, 0]); arrow([xc, y], [1, 0]);
      }
      if (t >= T(S2 + 4.5)) { const m = (xa + xc) / 2; line([[m, TR.y + 76], [m + 40, TR.y + 124], [m + 76, TR.y + 124]], { w: LW.hair, nib: false, u: clamp((t - T(S2 + 4.5)) / .3) });
        text(LABELS.calc, m + 84, TR.y + 138, { size: 46, read: o.read ? 'calc' : false, u: clamp((t - T(S2 + 4.5) - .2) / .3) }); }
    }
  }
}

// ——— the seal: the only colour in the film (fx B channel → stamp red in paper.js) ———
export const STP = { x: 1840, y: 520, rot: -.07, s: 1 };
export function stamp(a, s = 1) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, STP.x, STP.y, STP.rot); f.scale(s * STP.s, s * STP.s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineJoin = 'round';
  f.lineWidth = 13; f.strokeRect(-100, -100, 200, 200); f.lineWidth = 4; f.strokeRect(-82, -82, 164, 164);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `400 150px ${FONT.hand}`; f.textAlign = 'center'; f.textBaseline = 'middle';
  f.lineWidth = 8; f.strokeText(STAMP, 0, 6); f.fillText(STAMP, 0, 6);
  f.setTransform(1, 0, 0, 1, 0, 0);
}
export function stampBox() { const c = Math.cos(STP.rot), s = Math.sin(STP.rot); const pts = [[-100, -100], [100, -100], [100, 100], [-100, 100]].map(([x, y]) => S(STP.x + (c * x - s * y) * STP.s, STP.y + (s * x + c * y) * STP.s)); return { x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])) }; }

// ——— 说明: the notes column. Every narration line is lettered in as it is spoken ———
export const NC = { x0: 3950, x1: 4720, y0: 470 };
export function wrapCJK(str, size, maxW, font = FONT.hand) {
  const out = []; let cur = '';
  for (const ch of str) { const t = cur + ch; if (textW(t, size, font) > maxW && cur) { out.push(cur); cur = ch; } else cur = t; }
  if (cur) out.push(cur); return out;
}
export function notes(list, u = 1) {
  if (u <= 0 || !vis(NC.x0 - 50, NC.y0 - 80, NC.x1 + 50, 1700)) return;
  const { x0, y0 } = NC;
  text('说明', x0, y0, { size: 40, u, nib: false });
  line([[x0, y0 + 16], [x0 + 240, y0 + 16]], { w: LW.thin, u, nib: false });
  let y = y0 + 62, n = 1;
  for (const [s, uu] of [...FIXED_NOTES.map(s => [s, u]), ...list]) {
    if (uu <= 0) { n++; continue; }
    const ls = wrapCJK(s, 25, 690);
    text(n + '.', x0, y, { size: 25, font: FONT.latin, u: clamp(uu * 4), nib: false });
    ls.forEach((l, i) => text(l, x0 + 44, y + i * 34, { size: 25, u: clamp(uu * ls.length - i), nib: false }));
    y += ls.length * 34 + 9; n++;
  }
}

// ——— 依据: the source of each fact, written in as the fact is said ———
export const RT = { x0: 3950, x1: 4720, y0: 1748, hh: 38, rh: 31, cols: [3950, 3996, 4720] };
export function sources(us = [], u = 1) {
  if (u <= 0 || !vis(RT.x0 - 40, RT.y0 - 80, RT.x1 + 40, RT.y0 + 300)) return;
  const { x0, x1, y0, hh, rh, cols } = RT, y1 = y0 + hh + rh * SOURCES.length;
  const rd = id => cam.z >= 1.2 ? id : false;
  text(SRC_HEAD, x0, y0 - 14, { size: 28, u, nib: false });
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u, nib: false });
  line([[cols[1], y0 + hh], [cols[1], y1]], { w: LW.hair, u, nib: false });
  for (let i = 0; i <= SOURCES.length; i++) line([[x0, y0 + hh + rh * i], [x1, y0 + hh + rh * i]], { w: LW.hair, u, nib: false, v: i ? .7 : 1 });
  text('#', (cols[0] + cols[1]) / 2, y0 + 27, { size: 20, font: FONT.tech, align: 'center', u, v: .8, nib: false });
  text('事实 · 出处', cols[1] + 12, y0 + 27, { size: 21, u, v: .8, nib: false, read: rd('srcCols') });
  SOURCES.forEach((r, i) => {
    const uu = us[i] ?? 0; if (uu <= 0) return;
    const y = y0 + hh + rh * i + 23;
    text(String(r.k), (cols[0] + cols[1]) / 2, y, { size: 19, font: FONT.tech, align: 'center', u: clamp(uu * 3), nib: false });
    text(r.text + ' · ' + r.src, cols[1] + 12, y, { size: 20, u: clamp(uu * 1.2 - .2), read: rd('src' + r.k) });
  });
}
export function titleBlock(o = {}) {
  const u = o.u ?? 1; if (u <= 0 || !vis(TBK.x0 - 40, TBK.rows[0] - 40, TBK.x1 + 40, TBK.rows[3] + 40)) return;
  const { x0, x1, rows } = TBK;
  line(rect(x0, rows[0], x1, rows[3]), { w: LW.out * 1.2, closed: true, u, nib: false });
  for (let i = 1; i < rows.length - 1; i++) line([[x0, rows[i]], [x1, rows[i]]], { w: LW.det, u, nib: false });
  const c1 = x0 + 257, c2 = x0 + 514;
  line([[c1, rows[1]], [c1, rows[2]]], { w: LW.det, u, nib: false }); line([[c2, rows[1]], [c2, rows[2]]], { w: LW.det, u, nib: false });
  const rd = id => cam.z >= 1.2 ? id : false;
  const lab = (s, x, y, id) => text(s, x + 12, y + 30, { size: 22, v: .75, u, nib: false, read: rd(id) });
  lab(TB_FIELDS.title, x0, rows[0], 'tbTitle'); lab(TB_FIELDS.no, x0, rows[1], 'tbNo'); lab(TB_FIELDS.scale, c1, rows[1], 'tbScale'); lab(TB_FIELDS.sheet, c2, rows[1], 'tbSheet'); lab(TB_FIELDS.refs, x0, rows[2], 'tbRefs');
  text(TB_FIELDS.noV, x0 + 80, rows[1] + 50, { size: 30, font: FONT.latin, u, nib: false, read: rd('tbNoV') });
  text(TB_FIELDS.scaleV, c1 + 80, rows[1] + 50, { size: 30, u, nib: false, read: rd('tbScaleV') });
  text(TB_FIELDS.sheetV, c2 + 80, rows[1] + 50, { size: 30, font: FONT.latin, u, nib: false, read: rd('tbSheetV') });
  const ut = o.title ?? 0;
  if (ut > 0) text(TITLE, x0 + 46, rows[0] + 116, { size: 84, ls: 10, u: ut, read: 'title' });
  const ur = o.refs ?? 0;
  if (ur > 0) REFS.forEach((s, i) => { const uu = clamp(ur * REFS.length - i * .55); if (uu > 0) text(s, x0 + 22, rows[2] + 84 + i * 62, { size: 26, u: uu, read: 'ref' + i }); });
}
export const TBK = { x0: 3950, x1: 4720, rows: [2040, 2190, 2262, 2620] };

// ——— NOTE boxes: subtitles as drawing notes, on the overlay, placed per shot in empty sky ———
export function subtitle(n, str, u, a, x0, y0, maxW = 880) {
  if (a <= 0) return;
  const c = ov; c.setTransform(1, 0, 0, 1, 0, 0);
  const FS = 40;
  c.font = `400 ${FS}px ${FONT.hand}`;
  // wrap by characters; closing punctuation never starts a line (it stays with the previous character)
  const NOHEAD = '，。、；：？！）》”」';
  const ls = str.split('\n').flatMap(s => { const out = []; let cur = ''; for (const ch of s) { const t = cur + ch; if (c.measureText(t).width > maxW && cur && !NOHEAD.includes(ch)) { out.push(cur); cur = ch; } else cur = t; } if (cur) out.push(cur); return out; });
  const tw = Math.max(...ls.map(l => c.measureText(l).width));
  const w = 124 + tw + 40, h = 60 + ls.length * 52;
  x0 = Math.min(x0, W - 40 - w); y0 = Math.min(y0, H - 30 - h);
  c.globalAlpha = a;
  c.fillStyle = 'rgba(12,28,62,.62)'; c.fillRect(x0, y0, w, h);
  c.strokeStyle = 'rgba(232,240,250,.9)'; c.lineWidth = 1.2; c.strokeRect(x0 + .5, y0 + .5, w, h);
  c.lineWidth = .8; c.strokeRect(x0 + 5.5, y0 + 5.5, w - 10, h - 10);
  c.beginPath(); c.moveTo(x0 + 108, y0 + 16); c.lineTo(x0 + 108, y0 + h - 16); c.stroke();
  c.beginPath(); c.moveTo(x0, y0 + h); c.lineTo(x0 - 18, y0 + h + 18); c.stroke();
  c.fillStyle = 'rgba(234,241,250,1)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `400 26px ${FONT.hand}`; c.fillText('注', x0 + 55, y0 + 30);
  c.font = `700 30px ${FONT.tech}`; c.fillText(String(n), x0 + 55, y0 + 64);
  c.textAlign = 'left'; c.font = `400 ${FS}px ${FONT.hand}`;
  const total = ls.reduce((s, l) => s + l.length, 0); let acc = 0;
  ls.forEach((l, i) => { const uu = clamp((u * total - acc) / l.length); acc += l.length; if (uu <= 0) return; const lw2 = c.measureText(l).width; c.save(); c.beginPath(); c.rect(x0 + 116, y0, (lw2 + 16) * uu, h); c.clip(); c.fillText(l, x0 + 124, y0 + 56 + i * 52); c.restore(); });
  c.globalAlpha = 1; c.textBaseline = 'alphabetic';
}
