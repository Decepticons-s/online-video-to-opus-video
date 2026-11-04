// Sheet furniture: border, the header (the question) and the answer line, the seal,
// the 说明 notes column, the 依据 (sources) table, the title block, and the NOTE boxes (subtitles) on the overlay.
import { g, f, ov, S, line, knock, fillV, circ, rect, text, textW, dim, arrow, LW, FONT, TAU, cam, camMatrix, NIBS, TXT, W, H } from './draw.js';
import { HEADER, ANSWER, STAMP, FIXED_NOTES, SRC_HEAD, SOURCES, TB_FIELDS, TITLE, REFS, LABELS, T, BEAT } from './story.js';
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

// ——— the header (the question) and the answer line under it: hand-lettered left to right at the pace of the voice ———
export const HD = { x: 200, y: 300, size: 118, ls: 4 };
export function header(t, t0, d) {
  const u = clamp((t - t0) / d); if (u <= 0) return;
  const w = textW(HEADER, HD.size, FONT.hand, HD.ls);
  text(HEADER, HD.x, HD.y, { size: HD.size, ls: HD.ls, u, read: u >= 1 ? 'header' : false });
  const ul = clamp((t - t0 - d) / T(1.5));
  line([[HD.x, HD.y + 32], [HD.x + w, HD.y + 32]], { w: LW.out, u: ul, nib: false });
  line([[HD.x, HD.y + 44], [HD.x + w, HD.y + 44]], { w: LW.hair, u: ul, nib: false });
}
export const AL = { x: 200, y: 540, size: 92, ls: 4 };
export function answer(t, t0, d) {
  const u = clamp((t - t0) / d); if (u <= 0) return;
  text(ANSWER, AL.x, AL.y, { size: AL.size, ls: AL.ls, u, read: u >= 1 ? 'answer' : false });
}

// ——— the seal: the only colour in the film (fx B channel → stamp red in paper.js) ———
export const STP = { x: 2100, y: 1225, rot: -.05, s: 1.7 };   // on FIG. 2's route, where the parameters used to be carried
export function stamp(a, s = 1) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, STP.x, STP.y, STP.rot); f.scale(s * STP.s, s * STP.s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineJoin = 'round';
  f.lineWidth = 12; f.strokeRect(-175, -96, 350, 192); f.lineWidth = 4; f.strokeRect(-157, -78, 314, 156);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `400 124px ${FONT.hand}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.letterSpacing = '16px';
  f.lineWidth = 7; f.strokeText(STAMP, 8, 6); f.fillText(STAMP, 8, 6); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}
export function stampBox() { const c = Math.cos(STP.rot), s = Math.sin(STP.rot); const pts = [[-175, -96], [175, -96], [175, 96], [-175, 96]].map(([x, y]) => S(STP.x + (c * x - s * y) * STP.s, STP.y + (s * x + c * y) * STP.s)); return { x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])) }; }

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
export const RT = { x0: 3950, x1: 4720, y0: 1690, hh: 38, rh: 31, cols: [3950, 3996, 4720] };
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
