// Sheet furniture: border, header (the question), the stamp, the 说明 notes column, revision table, title block, the share dimension chain,
// the stack of code sheets, and the NOTE boxes (subtitles) on the overlay.
import { g, f, ov, S, line, knock, fillV, hatch, circ, rect, text, textW, dim, LW, FONT, TAU, cam, lw, camMatrix, fxShadow, fxUnshadow, W, H } from './draw.js';
import { HEADER, STAMP, FIXED_NOTES, REV_HEAD, REVS, TB_FIELDS, TITLE, REFS, LABELS } from './story.js';
import { vis } from './chips.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
export const SW = 4800, SH = 2700;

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
// the header is the question itself
export const HD = { x: 200, y: 300, size: 150, ls: 6 };
export function headerW() { return textW(HEADER, HD.size, FONT.hand, HD.ls); }
export function header(u = 1, ul = 1) {
  if (u <= 0) return;
  text(HEADER, HD.x, HD.y, { size: HD.size, ls: HD.ls, u, read: 'header' });
  const w = headerW();
  line([[HD.x, HD.y + 34], [HD.x + w, HD.y + 34]], { w: LW.out, u: ul, nib: false });
  line([[HD.x, HD.y + 46], [HD.x + w, HD.y + 46]], { w: LW.hair, u: ul, nib: false });
}
// the stamp: the only colour in the film (fx B channel → stamp red in paper.js)
export const STP = { x: 2500, y: 222, rot: -.11, s: 1.3 };
export function stamp(a, s = 1) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, STP.x, STP.y, STP.rot); f.scale(s * STP.s, s * STP.s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineWidth = 11; f.strokeRect(-250, -92, 500, 184);
  f.lineWidth = 4; f.strokeRect(-232, -74, 464, 148);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `400 118px ${FONT.hand}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.letterSpacing = '18px';
  f.lineWidth = 7; f.strokeText(STAMP, 9, 6); f.fillText(STAMP, 9, 6); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}
export function stampBox() { const c = Math.cos(STP.rot), s = Math.sin(STP.rot); const k = STP.s, pts = [[-250, -92], [250, -92], [250, 92], [-250, 92]].map(([x, y]) => S(STP.x + k * (c * x - s * y), STP.y + k * (s * x + c * y))); return { x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])) }; }

// ——— 说明: the notes column. Every narration line is lettered in here as it is spoken ———
export const NC = { x0: 3950, x1: 4720, y0: 470 };
export function wrapCJK(str, size, maxW, font = FONT.hand) {
  const out = []; let cur = '';
  for (const ch of str) { const t = cur + ch; if (textW(t, size, font) > maxW && cur) { out.push(cur); cur = ch; } else cur = t; }
  if (cur) out.push(cur); return out;
}
export function notes(list, u = 1) {
  if (u <= 0 || !vis(NC.x0 - 50, NC.y0 - 80, NC.x1 + 50, 1700)) return;
  const { x0, y0 } = NC;
  text('说明', x0, y0, { size: 40, u, read: 'notesHead' });
  line([[x0, y0 + 16], [x0 + 240, y0 + 16]], { w: LW.thin, u, nib: false });
  let y = y0 + 66, n = 1;
  for (const [s, uu] of [...FIXED_NOTES.map(s => [s, u]), ...list]) {
    if (uu <= 0) { n++; continue; }
    const ls = wrapCJK(s, 26, 700);
    text(n + '.', x0, y, { size: 26, font: FONT.latin, u: clamp(uu * 4), nib: false });
    ls.forEach((l, i) => text(l, x0 + 44, y + i * 36, { size: 26, u: clamp(uu * ls.length - i), nib: false }));
    y += ls.length * 36 + 10; n++;
  }
}

// ——— revisions and title block (bottom right) ———
export const RT = { x0: 3950, x1: 4720, y0: 1740, hh: 46, rh: 70, cols: [3950, 4010, 4160, 4580, 4720] };
export const TBK = { x0: 3950, x1: 4720, rows: [2040, 2190, 2262, 2620] };
export function revTable(us = [], u = 1) {
  if (u <= 0 || !vis(RT.x0 - 40, RT.y0 - 80, RT.x1 + 40, RT.y0 + 300)) return;
  const { x0, x1, y0, hh, rh, cols } = RT, y1 = y0 + hh + rh * REVS.length;
  text('修订', x0, y0 - 18, { size: 30, u, read: cam.z >= 1.5 ? 'revHead' : false });
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u, nib: false });
  for (const c of cols.slice(1, -1)) line([[c, y0], [c, y1]], { w: LW.hair, u, nib: false });
  for (let i = 0; i <= REVS.length; i++) line([[x0, y0 + hh + rh * i], [x1, y0 + hh + rh * i]], { w: LW.hair, u, nib: false });
  const rd = id => cam.z >= 1.5 ? id : false;
  REV_HEAD.forEach((s, i) => text(s, (cols[i] + cols[i + 1]) / 2, y0 + 32, { size: 24, align: 'center', u, v: .85, read: rd('rh' + i) }));
  REVS.forEach((r, i) => {
    const uu = us[i] ?? 0; if (uu <= 0) return;
    const y = y0 + hh + rh * i + 46, t = k => clamp(uu * 4 - k);
    // the revision triangle
    const cx = (cols[0] + cols[1]) / 2, cy = y - 10;
    line([[cx, cy - 22], [cx + 22, cy + 16], [cx - 22, cy + 16]], { w: LW.det, closed: true, u: t(0) });
    text(r.rev, cx, cy + 12, { size: 24, font: FONT.latin, align: 'center', u: t(.3), nib: false, read: 'rev' + r.rev });
    text(r.date, cols[1] + 14, y, { size: 28, font: FONT.latin, u: t(.6), read: 'date' + r.rev });
    text(r.text, cols[2] + 14, y, { size: 29, u: t(1), read: 'revtext' + r.rev });
    text(r.src, cols[3] + 14, y, { size: 28, u: t(2.4), read: 'src' + r.rev });
  });
}
export function titleBlock(o = {}) {
  const u = o.u ?? 1; if (u <= 0 || !vis(TBK.x0 - 40, TBK.rows[0] - 40, TBK.x1 + 40, TBK.rows[3] + 40)) return;
  const { x0, x1, rows } = TBK;
  line(rect(x0, rows[0], x1, rows[3]), { w: LW.out * 1.2, closed: true, u, nib: false });
  for (let i = 1; i < rows.length - 1; i++) line([[x0, rows[i]], [x1, rows[i]]], { w: LW.det, u, nib: false });
  const c1 = x0 + 257, c2 = x0 + 514;
  line([[c1, rows[1]], [c1, rows[2]]], { w: LW.det, u, nib: false }); line([[c2, rows[1]], [c2, rows[2]]], { w: LW.det, u, nib: false });
  const rd = id => cam.z >= 1.5 ? id : false;
  const lab = (s, x, y, id) => text(s, x + 12, y + 30, { size: 22, v: .75, u, nib: false, read: rd(id) });
  lab(TB_FIELDS.title, x0, rows[0], 'tbTitle'); lab(TB_FIELDS.no, x0, rows[1], 'tbNo'); lab(TB_FIELDS.scale, c1, rows[1], 'tbScale'); lab(TB_FIELDS.sheet, c2, rows[1], 'tbSheet'); lab(TB_FIELDS.refs, x0, rows[2], 'tbRefs');
  text(TB_FIELDS.noV, x0 + 80, rows[1] + 50, { size: 30, font: FONT.latin, u, nib: false, read: rd('tbNoV') });
  text(TB_FIELDS.scaleV, c1 + 80, rows[1] + 50, { size: 30, u, nib: false, read: rd('tbScaleV') });
  text(TB_FIELDS.sheetV, c2 + 80, rows[1] + 50, { size: 30, font: FONT.latin, u, nib: false, read: rd('tbSheetV') });
  const ut = o.title ?? 0;
  if (ut > 0) text(TITLE, x0 + 120, rows[0] + 118, { size: 96, ls: 14, u: ut, read: 'title' });
  const ur = o.refs ?? 0;
  if (ur > 0) REFS.forEach((s, i) => { const uu = clamp(ur * REFS.length - i * .55); if (uu > 0) text(s, x0 + 22, rows[2] + 84 + i * 62, { size: 26, u: uu, read: 'ref' + i }); });
}

// ——— the share of AI-accelerator sales, as a dimension chain under both figures ———
export const CH = { x0: 300, x86: 300 + .86 * 3400, x1: 3700, y: 2000 };
export function chain(o = {}) {
  const u = o.u ?? 0; if (u <= 0) return;
  dim([CH.x0, CH.y], [CH.x86, CH.y], 34, o.l86 > 0 ? LABELS.share86 : '', { u: clamp(u * 1.2), size: 52, read: 'share86' });
  dim([CH.x86, CH.y], [CH.x1, CH.y], 34, o.l14 > 0 ? LABELS.share14 : '', { u: clamp(u * 1.2 - .2), size: 40, read: 'share14' });
  if (o.src > 0) text(LABELS.srcNote, CH.x0, CH.y + 112, { size: 42, u: o.src, v: .9, read: 'srcNote' });
}
// ——— the code sheets piling up under the GPU ———
const CS0 = [720, 2230, 1220, 2500];
export function codeSheets(o = {}) {
  const ks = o.k || []; if (!ks.some(k => k > 0)) return;
  ks.forEach((k, i) => {
    if (k <= 0) return;
    const drop = 1 - eo(clamp(k * 1.6)), dx = 34 * i, dy = -14 * i - 120 * drop;
    const b = [CS0[0] + dx, CS0[1] + dy, CS0[2] + dx, CS0[3] + dy], sh = rect(b[0] + 12, b[1] + 16, b[2] + 12, b[3] + 16);
    fxShadow(sh, .35, 8); knock(rect(...b)); fxUnshadow(rect(...b));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; fillV(rect(...b), .06); g.globalCompositeOperation = 'source-over';
    line(rect(...b), { w: LW.thin, closed: true, nib: false });
    // lines of code: indents and lengths only, no real text
    for (let r = 0; r < 9; r++) { const ind = [0, 1, 2, 2, 1, 2, 3, 1, 0][r] * 30, len = 120 + ((r * 53 + i * 31) % 230); line([[b[0] + 30 + ind, b[1] + 34 + r * 26], [b[0] + 30 + ind + len, b[1] + 34 + r * 26]], { w: LW.hair, v: .8, nib: false }); }
  });
  if (o.lab > 0) text(LABELS.soft, 1330, 2390, { size: 34, u: o.lab, read: 'soft' });
}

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
