// Sheet furniture of the vertical English cut: border, the header (the question, popping out a word at a time), the answer line and its
// recorder trace, the seal,
// the GENERAL NOTES column, the SOURCES table, the title block, and the NOTE boxes (subtitles) on the overlay.
// The sheet is portrait (3000 × 5600, the frame's 9:16) so the last wide shows all of it on a phone.
import { g, f, ov, S, line, knock, fillV, circ, rect, text, textW, dim, arrow, LW, FONT, TAU, cam, camMatrix, NIBS, TXT, W, H } from './draw.js';
import { HEAD_TOK, ANSWER_TOK, ACT1, FINAL, TRACE, DEC0, CYCLE, STAMP, FIXED_NOTES, SRC_HEAD, SRC_COLS, NOTES_HEAD, SOURCES, TB_FIELDS, TITLE, REFS, LABELS, T, BEAT } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
export const SW = 3000, SH = 5600;
// is a sheet box on screen? (skip what the camera can't see)
export function vis(x0, y0, x1, y1, pad = 40) { const a = S(x0, y0), b = S(x1, y1); return Math.max(a[0], b[0]) > -pad && Math.min(a[0], b[0]) < W + pad && Math.max(a[1], b[1]) > -pad && Math.min(a[1], b[1]) < H + pad; }

// zones: 6 across (numbers), 10 down (letters, no I or O)
const ZX = 6, ZY = 10, ZL = 'KJHGFEDCBA';
export function border(u = 1) {
  if (u <= 0) return;
  line(rect(46, 46, SW - 46, SH - 46), { w: LW.hair, closed: true, u: stag(u, 0, 3), nib: false });
  line(rect(80, 80, SW - 80, SH - 80), { w: LW.out * 1.3, closed: true, u: stag(u, 1, 3), nib: false });
  const uz = stag(u, 2, 3);
  for (let i = 1; i < ZX; i++) { const x = 80 + (SW - 160) * i / ZX; line([[x, 46], [x, 80]], { w: LW.hair, u: uz, nib: false }); line([[x, SH - 80], [x, SH - 46]], { w: LW.hair, u: uz, nib: false }); }
  for (let i = 1; i < ZY; i++) { const y = 80 + (SH - 160) * i / ZY; line([[46, y], [80, y]], { w: LW.hair, u: uz, nib: false }); line([[SW - 80, y], [SW - 46, y]], { w: LW.hair, u: uz, nib: false }); }
  if (uz > .5) {
    for (let i = 0; i < ZX; i++) { const x = 80 + (SW - 160) * (i + .5) / ZX; text(String(ZX - i), x, 72, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text(String(ZX - i), x, SH - 54, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
    for (let i = 0; i < ZY; i++) { const y = 80 + (SH - 160) * (i + .5) / ZY + 8; text(ZL[i], 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); text(ZL[i], SW - 63, y, { size: 22, align: 'center', font: FONT.tech, v: .8, nib: false }); }
  }
}

// ——— lines of lettering that appear in bursts, a token at a time (a word in the English cut): each burst writes in ~0.14 s, then the pen waits,
// glowing like a cursor. toks: [[string, beat?, newLine?], ...]; o: {x, y, size, lh, ls}. Token positions are kept for the kitchen's flying words.
const LAY = new Map();
function layout(key, toks, o) {
  if (LAY.has(key)) return LAY.get(key);
  const lines = []; toks.forEach((tk, i) => { if (!i || tk[2] === true || tk[1] === true) lines.push([]); lines[lines.length - 1].push(i); });
  const pos = [], L = lines.map((ix, j) => {
    let s = ''; const pw = ix.map(i => { const st = textW(s, o.size, FONT.hand, o.ls); s += toks[i][0]; const en = textW(s, o.size, FONT.hand, o.ls); pos[i] = [o.x + (st + en) / 2, o.y + j * o.lh, j, en]; return en; });
    return { ix, str: s, pw, full: pw[pw.length - 1], y: o.y + j * o.lh };
  });
  const r = { lines: L, pos }; LAY.set(key, r); return r;
}
function burstLines(key, toks, beats, t, o) {
  const { lines, pos } = layout(key, toks, o);
  let k = -1; beats.forEach((b, i) => { if (t >= T(b)) k = i; });
  if (k < 0) return { k, lines };
  const p = i => i > k ? 0 : clamp((t - T(beats[i])) / .14);
  let tip = null;
  lines.forEach((ln, j) => {
    let w = 0; ln.ix.forEach((i, q) => { const prev = q ? ln.pw[q - 1] : 0; if (p(i) > 0) { w = prev + (ln.pw[q] - prev) * p(i); if (i === k) tip = [o.x + w, ln.y]; } });
    if (w > 0) text(ln.str, o.x, ln.y, { size: o.size, ls: o.ls, u: w / ln.full, nib: false, read: w >= ln.full - .5 && o.read ? o.read + j : false });
  });
  // the pen: bright while writing, then a slow pulse while it waits for the next burst
  const nb = beats[k + 1], writing = t - T(beats[k]) < .14;
  if (tip && o.nib !== false && (nb !== undefined || writing)) {
    const since = t - T(beats[k]) - .14, pulse = writing ? 1 : .45 + .35 * Math.cos(since * TAU * 1.6);
    NIBS.push([tip[0] + 6, tip[1] - o.size * .32, 0, pulse, 22]);
  }
  return { k, lines };
}
// the question, popping out a word at a time; underlined once it is complete
export const HD = { x: 220, y: 400, size: 130, lh: 160, ls: 2 };
export function header(t) {
  const r = burstLines('head', HEAD_TOK, HEAD_TOK.map(p => p[1]), t, { ...HD, read: 'header' });
  if (r.k < 0) return;
  const ul = clamp((t - T(7.25)) / T(1.5)), w = Math.max(...r.lines.map(l => l.full)), yb = HD.y + (r.lines.length - 1) * HD.lh;
  line([[HD.x, yb + 36], [HD.x + w, yb + 36]], { w: LW.out, u: ul, nib: false });
  line([[HD.x, yb + 50], [HD.x + w, yb + 50]], { w: LW.hair, u: ul, nib: false });
}
// sheet points of the header's words (the kitchen reads the question: every word drops in at once)
export function headerPts() { return layout('head', HEAD_TOK, HD).pos.map(([x, y]) => [x, y + 40]); }

// ——— the answer line, written by the model: four words in act one, the rest at the end ———
export const AL = { x: 220, y: 830, size: 104, lh: 128, ls: 2 };
const ANS_BEATS = [...ACT1, ...FINAL];
// where the i-th word of the answer lands (its centre, half a letter above the baseline)
export function answerPt(i) { const p = layout('ans', ANSWER_TOK, AL).pos[i]; return [p[0], p[1] - AL.size * .35]; }
export function answer(t, readable) {
  return burstLines('ans', ANSWER_TOK, ANS_BEATS, t, { ...AL, read: readable ? 'answer' : false });
}
// the recorder: a pen that moves at constant speed while the model writes; a spike for every word
export const TR = { x0: 300, y: 1110, h: 46, v: 100 };            // v = sheet units per second
export function traceX(t) { let run = 0; for (const [a, b] of TRACE) run += clamp(t, T(a), T(b)) - T(a); return TR.x0 + run * TR.v; }
export function trace(t, o = {}) {
  if (t < T(TRACE[0][0]) || !vis(TR.x0 - 40, TR.y - 140, 2100, TR.y + 160)) return;
  const xe = traceX(t), pts = [[TR.x0, TR.y]];
  const spikes = [...ACT1, ...FINAL.filter((b, i, a) => a.indexOf(b) === i)];
  for (const b of spikes) { if (t < T(b)) break; const x = traceX(T(b)); pts.push([x - 6, TR.y], [x, TR.y - TR.h], [x + 6, TR.y]); }
  pts.push([xe, TR.y]);
  line(pts, { w: LW.thin, nib: false });
  const running = TRACE.some(([a, b]) => t >= T(a) && t < T(b));
  if (running) NIBS.push([xe, TR.y, 0, .8, 14]);
  // the time axis under it, ticked every second, and its name (above the start: the sheet edge is close on the left)
  line([[TR.x0, TR.y + 20], [Math.max(TR.x0, xe), TR.y + 20]], { w: LW.hair, v: .6, nib: false });
  for (let x = TR.x0; x <= xe; x += TR.v) line([[x, TR.y + 14], [x, TR.y + 26]], { w: LW.hair, v: .6, nib: false });
  text(LABELS.trace, TR.x0, TR.y - 66, { size: 30, v: .85, nib: false, u: clamp((t - T(TRACE[0][0])) / .4) });
  // the waiting, measured: the third word's trip (live dimension), then the cooking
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

// ——— the seal: the only colour in the film (fx B channel → stamp red in paper.js); a rubber stamp in two lines ———
export let STP = { x: 1430, y: 960, rot: -.07, s: 1.1 };   // at the end of the answer line: what the slow part is
export function stamp(a, s = 1) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, STP.x, STP.y, STP.rot); f.scale(s * STP.s, s * STP.s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineJoin = 'round';
  f.lineWidth = 12; f.strokeRect(-175, -96, 350, 192); f.lineWidth = 4; f.strokeRect(-157, -78, 314, 156);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `700 64px ${FONT.tech}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.letterSpacing = '8px';
  f.lineWidth = 4; STAMP.forEach((s2, i) => { const y = (i - (STAMP.length - 1) / 2) * 66 + 4; f.strokeText(s2, 4, y); f.fillText(s2, 4, y); }); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}
export function stampBox() { const c = Math.cos(STP.rot), s = Math.sin(STP.rot); const pts = [[-175, -96], [175, -96], [175, 96], [-175, 96]].map(([x, y]) => S(STP.x + (c * x - s * y) * STP.s, STP.y + (s * x + c * y) * STP.s)); return { x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])) }; }

// word wrap (Latin): break at spaces; a word longer than the line stays whole
export function wrapWords(str, size, maxW, font = FONT.hand) {
  const out = []; let cur = '';
  for (const w of str.split(' ')) { const t = cur ? cur + ' ' + w : w; if (textW(t, size, font) > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
// ——— GENERAL NOTES: every narration line is lettered in as it is spoken ———
export const NC = { x0: 2130, x1: 2860, y0: 300, size: 19, lh: 25 };
export function notes(list, u = 1) {
  if (u <= 0 || !vis(NC.x0 - 50, NC.y0 - 80, NC.x1 + 50, NC.y0 + 1000)) return;
  const { x0, x1, y0, size, lh } = NC;
  text(NOTES_HEAD, x0, y0, { size: 32, u, nib: false });
  line([[x0, y0 + 14], [x0 + 300, y0 + 14]], { w: LW.thin, u, nib: false });
  let y = y0 + 54, n = 1;
  for (const [s, uu] of [...FIXED_NOTES.map(s => [s, u]), ...list]) {
    if (uu <= 0) { n++; continue; }
    const ls = wrapWords(s, size, x1 - x0 - 40);
    text(n + '.', x0, y, { size, font: FONT.latin, u: clamp(uu * 4), nib: false });
    ls.forEach((l, i) => text(l, x0 + 36, y + i * lh, { size, u: clamp(uu * ls.length - i), nib: false }));
    y += ls.length * lh + 5; n++;
  }
}

// ——— SOURCES: the source of each fact, written in as the fact is said ———
export const RT = { x0: 150, x1: 1450, y0: 4700, hh: 40, rh: 34, cols: [150, 200, 1450] };   // bottom left: the pile needs the right
export function sources(us = [], u = 1) {
  if (u <= 0 || !vis(RT.x0 - 40, RT.y0 - 80, RT.x1 + 40, RT.y0 + 340)) return;
  const { x0, x1, y0, hh, rh, cols } = RT, y1 = y0 + hh + rh * SOURCES.length;
  const rd = id => cam.z >= 1.2 ? id : false;
  text(SRC_HEAD, x0, y0 - 16, { size: 30, u, nib: false });
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u, nib: false });
  line([[cols[1], y0 + hh], [cols[1], y1]], { w: LW.hair, u, nib: false });
  for (let i = 0; i <= SOURCES.length; i++) line([[x0, y0 + hh + rh * i], [x1, y0 + hh + rh * i]], { w: LW.hair, u, nib: false, v: i ? .7 : 1 });
  text('#', (cols[0] + cols[1]) / 2, y0 + 28, { size: 20, font: FONT.tech, align: 'center', u, v: .8, nib: false });
  text(SRC_COLS, cols[1] + 12, y0 + 28, { size: 22, u, v: .8, nib: false, read: rd('srcCols') });
  SOURCES.forEach((r, i) => {
    const uu = us[i] ?? 0; if (uu <= 0) return;
    const y = y0 + hh + rh * i + 25;
    text(String(r.k), (cols[0] + cols[1]) / 2, y, { size: 20, font: FONT.tech, align: 'center', u: clamp(uu * 3), nib: false });
    text(r.text + ' · ' + r.src, cols[1] + 12, y, { size: 22, u: clamp(uu * 1.2 - .2), read: rd('src' + r.k) });
  });
}
export const TBK = { x0: 150, x1: 1450, rows: [5030, 5190, 5262, 5480] };
export function titleBlock(o = {}) {
  const u = o.u ?? 1; if (u <= 0 || !vis(TBK.x0 - 40, TBK.rows[0] - 40, TBK.x1 + 40, TBK.rows[3] + 40)) return;
  const { x0, x1, rows } = TBK;
  line(rect(x0, rows[0], x1, rows[3]), { w: LW.out * 1.2, closed: true, u, nib: false });
  for (let i = 1; i < rows.length - 1; i++) line([[x0, rows[i]], [x1, rows[i]]], { w: LW.det, u, nib: false });
  const c1 = x0 + (x1 - x0) / 3, c2 = x0 + 2 * (x1 - x0) / 3;
  line([[c1, rows[1]], [c1, rows[2]]], { w: LW.det, u, nib: false }); line([[c2, rows[1]], [c2, rows[2]]], { w: LW.det, u, nib: false });
  const rd = id => cam.z >= 1.0 ? id : false;
  const lab = (s, x, y, id) => text(s, x + 12, y + 28, { size: 20, font: FONT.tech, v: .75, u, nib: false, read: rd(id) });
  lab(TB_FIELDS.title, x0, rows[0], 'tbTitle'); lab(TB_FIELDS.no, x0, rows[1], 'tbNo'); lab(TB_FIELDS.scale, c1, rows[1], 'tbScale'); lab(TB_FIELDS.sheet, c2, rows[1], 'tbSheet'); lab(TB_FIELDS.refs, x0, rows[2], 'tbRefs');
  text(TB_FIELDS.noV, x0 + 160, rows[1] + 58, { size: 34, font: FONT.latin, u, nib: false, read: rd('tbNoV') });
  text(TB_FIELDS.scaleV, c1 + 140, rows[1] + 58, { size: 34, font: FONT.latin, u, nib: false, read: rd('tbScaleV') });
  text(TB_FIELDS.sheetV, c2 + 140, rows[1] + 58, { size: 34, font: FONT.latin, u, nib: false, read: rd('tbSheetV') });
  const ut = o.title ?? 0;
  if (ut > 0) text(TITLE, x0 + 50, rows[0] + 130, { size: 96, ls: 2, u: ut, read: 'title' });
  const ur = o.refs ?? 0;
  if (ur > 0) REFS.forEach((s, i) => { const uu = clamp(ur * REFS.length - i * .55); if (uu > 0) text(s, x0 + 24, rows[2] + 54 + i * 46, { size: 28, u: uu, read: 'ref' + i }); });
}

// ——— NOTE boxes: subtitles as drawing notes, on the overlay, placed per shot in empty sky ———
// (vertical cut: boxes stay inside the phone-safe area, x 50–930, y 200–1560, clear of the app's buttons and caption)
export function subtitle(n, str, u, a, x0, y0, maxW = 700) {
  if (a <= 0) return;
  const c = ov; c.setTransform(1, 0, 0, 1, 0, 0);
  const FS = 44, LH = 56;
  c.font = `400 ${FS}px ${FONT.hand}`;
  const ls = str.split('\n').flatMap(s => { const out = []; let cur = ''; for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; });
  const tw = Math.max(...ls.map(l => c.measureText(l).width));
  const w = 132 + tw + 36, h = 62 + ls.length * LH;
  x0 = Math.min(x0, 930 - w); y0 = Math.min(y0, H - 30 - h);
  c.globalAlpha = a;
  c.fillStyle = 'rgba(12,28,62,.66)'; c.fillRect(x0, y0, w, h);
  c.strokeStyle = 'rgba(232,240,250,.9)'; c.lineWidth = 1.2; c.strokeRect(x0 + .5, y0 + .5, w, h);
  c.lineWidth = .8; c.strokeRect(x0 + 5.5, y0 + 5.5, w - 10, h - 10);
  c.beginPath(); c.moveTo(x0 + 112, y0 + 16); c.lineTo(x0 + 112, y0 + h - 16); c.stroke();
  c.beginPath(); c.moveTo(x0, y0 + h); c.lineTo(x0 - 18, y0 + h + 18); c.stroke();
  c.fillStyle = 'rgba(234,241,250,1)'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 22px ${FONT.tech}`; c.letterSpacing = '2px'; c.fillText('NOTE', x0 + 57, y0 + 32); c.letterSpacing = '0px';
  c.font = `700 30px ${FONT.tech}`; c.fillText(String(n), x0 + 57, y0 + 68);
  c.textAlign = 'left'; c.font = `400 ${FS}px ${FONT.hand}`;
  const total = ls.reduce((s, l) => s + l.length, 0); let acc = 0;
  ls.forEach((l, i) => { const uu = clamp((u * total - acc) / l.length); acc += l.length; if (uu <= 0) return; const lw2 = c.measureText(l).width; c.save(); c.beginPath(); c.rect(x0 + 120, y0, (lw2 + 16) * uu, h); c.clip(); c.fillText(l, x0 + 132, y0 + 60 + i * LH); c.restore(); });
  c.globalAlpha = 1; c.textBaseline = 'alphabetic';
}
