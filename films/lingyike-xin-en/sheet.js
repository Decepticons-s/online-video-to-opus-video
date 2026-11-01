// Sheet furniture of the vertical English cut: border, header (the question), the stamp, the GENERAL NOTES column, the revision table,
// the title block, the share dimension chain, the stack of code sheets, and the NOTE boxes (subtitles) on the overlay.
// The sheet is portrait (3000 × 5600, the frame's 9:16) so the last wide shows all of it on a phone.
import { g, f, ov, S, line, knock, fillV, circ, rect, text, textW, dim, arrow, LW, FONT, TAU, cam, camMatrix, NIBS, TXT, W, H, fxShadow, fxUnshadow } from './draw.js';
import { HEADER, STAMP, FIXED_NOTES, NOTES_HEAD, REV_HEAD, REVS, TB_FIELDS, TITLE, REFS, LABELS } from './story.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const stag = (P, i, n, span = .4) => clamp((P - (i / Math.max(1, n)) * (1 - span)) / span);
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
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

// ——— the header (the question), lettered in at the start, then underlined ———
export const HD = { x: 220, y: 420, size: 150, lh: 180, ls: 3 };
export function header(u = 1, ul = 1) {
  if (u <= 0) return;
  const total = HEADER.reduce((s2, l) => s2 + l.length, 0); let acc = 0;
  const ws = HEADER.map((l, i) => { const uu = clamp((u * total - acc) / l.length); acc += l.length; if (uu > 0) text(l, HD.x, HD.y + i * HD.lh, { size: HD.size, ls: HD.ls, u: uu, read: uu >= 1 ? 'header' + i : false }); return textW(l, HD.size, FONT.hand, HD.ls); });
  const w = Math.max(...ws), yb = HD.y + (HEADER.length - 1) * HD.lh;
  line([[HD.x, yb + 36], [HD.x + w, yb + 36]], { w: LW.out, u: ul, nib: false });
  line([[HD.x, yb + 50], [HD.x + w, yb + 50]], { w: LW.hair, u: ul, nib: false });
}
// ——— the stamp: the only colour in the film (fx B channel → stamp red in paper.js), beside the question it answers ———
export const STP = { x: 1700, y: 480, rot: -.11, s: 1.15 };
export function stamp(a, s = 1) {
  if (a <= 0) return;
  f.globalCompositeOperation = 'lighter';
  camMatrix(f, STP.x, STP.y, STP.rot); f.scale(s * STP.s, s * STP.s);
  f.strokeStyle = `rgba(0,0,255,${a})`; f.lineWidth = 11; f.strokeRect(-250, -92, 500, 184);
  f.lineWidth = 4; f.strokeRect(-232, -74, 464, 148);
  f.fillStyle = `rgba(0,0,255,${a})`; f.font = `700 56px ${FONT.tech}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.letterSpacing = '4px';
  f.lineWidth = 4; STAMP.forEach((s2, i) => { const y = (i - (STAMP.length - 1) / 2) * 62 + 4; f.strokeText(s2, 2, y); f.fillText(s2, 2, y); }); f.letterSpacing = '0px';
  f.setTransform(1, 0, 0, 1, 0, 0);
}
export function stampBox() { const c = Math.cos(STP.rot), s = Math.sin(STP.rot); const k = STP.s, pts = [[-250, -92], [250, -92], [250, 92], [-250, 92]].map(([x, y]) => S(STP.x + k * (c * x - s * y), STP.y + k * (s * x + c * y))); return { x0: Math.min(...pts.map(p => p[0])), y0: Math.min(...pts.map(p => p[1])), x1: Math.max(...pts.map(p => p[0])), y1: Math.max(...pts.map(p => p[1])) }; }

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

// ——— REVISIONS: what changed since the drawing was made, written in as it is said ———
export const RT = { x0: 1760, x1: 2860, y0: 2960, hh: 46, rh: 70, cols: [1760, 1830, 1990, 2600, 2860] };
export function revTable(us = [], u = 1) {
  if (u <= 0 || !vis(RT.x0 - 40, RT.y0 - 80, RT.x1 + 40, RT.y0 + 300)) return;
  const { x0, x1, y0, hh, rh, cols } = RT, y1 = y0 + hh + rh * REVS.length;
  const rd = id => cam.z >= .85 ? id : false;
  text('REVISIONS', x0, y0 - 18, { size: 30, u, read: rd('revHead') });
  line(rect(x0, y0, x1, y1), { w: LW.det, closed: true, u, nib: false });
  for (const c of cols.slice(1, -1)) line([[c, y0], [c, y1]], { w: LW.hair, u, nib: false });
  for (let i = 0; i <= REVS.length; i++) line([[x0, y0 + hh + rh * i], [x1, y0 + hh + rh * i]], { w: LW.hair, u, nib: false });
  REV_HEAD.forEach((s2, i) => text(s2, (cols[i] + cols[i + 1]) / 2, y0 + 32, { size: 22, font: FONT.tech, align: 'center', u, v: .85, read: rd('rh' + i) }));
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
export const TBK = { x0: 1560, x1: 2860, rows: [5030, 5190, 5262, 5480] };

// ——— the share of AI-accelerator sales, as a dimension chain under both figures (proportional: 86 : 14) ———
export const CH = { x0: 300, x86: 300 + .86 * 2400, x1: 2700, y: 4740 };
export function chain(o = {}) {
  const u = o.u ?? 0; if (u <= 0) return;
  dim([CH.x0, CH.y], [CH.x86, CH.y], 34, o.l86 > 0 ? LABELS.share86 : '', { u: clamp(u * 1.2), size: 56, read: 'share86' });
  dim([CH.x86, CH.y], [CH.x1, CH.y], 34, o.l14 > 0 ? LABELS.share14 : '', { u: clamp(u * 1.2 - .2), size: 40, read: 'share14' });
  if (o.src > 0) text(LABELS.srcNote, CH.x0, CH.y + 112, { size: 42, u: o.src, v: .9, read: 'srcNote' });
}
// ——— the code sheets piling up (drawn in their own place: film.js PL.code) ———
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
  if (o.lab > 0) text(LABELS.soft, CS0[0], CS0[3] + 100, { size: 38, u: o.lab, read: 'soft' });   // vertical cut: under the stack
}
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
