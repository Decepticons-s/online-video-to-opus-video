// Inscriptions (题跋) in Ma Shan Zheng: subtitles in a shot's empty paper, vertical source notes, the written title, the sources card.
// Text appears wet (into the wet layer, which bleeds) and dries within a fraction of a second (into the dry layer, sharp).
// Everything here is screen space: the camera transform is reset first. Functions return the text's box for window.TEXTS.
import { clamp } from '/core/lib.js';
import { VERM } from './scholar.js';

const FONT = s => `${s}px MaShanZheng`;
const ROT = new Set(['《', '》', '“', '”', '（', '）']);   // brackets and quotes turn 90° in vertical text

function inkText(A, k, wetK, fn) {
  for (const [ctx, kk] of [[A.cw, wetK], [A.cd, 1 - wetK * .6]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * kk); ctx.fillStyle = '#000';
    fn(ctx); ctx.restore();
  }
}

// horizontal subtitle; k = appear/disappear envelope 0..1
export function subtitle(A, text, x, y, k = 1, o = {}) {
  if (k <= 0) return null;
  const size = o.size || 44, tone = o.tone ?? .9;
  const wetK = clamp(1 - k) * .8;
  let w = 0;
  inkText(A, k * tone, wetK, c => { c.font = FONT(size); c.letterSpacing = '2px'; c.textBaseline = 'alphabetic'; c.fillText(text, x + size * .62, y); w = c.measureText(text).width; });
  const s = size * .3, cc = A.cc;
  cc.save(); cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalAlpha = clamp(k * .9); cc.fillStyle = `rgb(${VERM.join(',')})`;
  cc.fillRect(x, y - size * .38 - s / 2, s, s); cc.restore();
  return [x, y - size, x + size * .62 + w, y + size * .25];
}

// vertical note, top → bottom from (x, y); x is the first column's centre; '\n' starts the next column to the left
export function noteBox(text, x, y, size = 30) {
  const cols = text.split('\n'), lh = size * 1.12, gap = size * 1.3;
  return [x - (cols.length - 1) * gap - size * .6, y, x + size * .6, y + Math.max(...cols.map(c => [...c].length)) * lh];
}
export function vnote(A, text, x, y, k = 1, o = {}) {
  if (k <= 0) return null;
  const size = o.size || 30, tone = o.tone ?? .62, lh = size * 1.12, gap = size * 1.3;
  const wetK = clamp(1 - k) * .8;
  inkText(A, k * tone, wetK, c => {
    c.font = FONT(size); c.textAlign = 'center'; c.textBaseline = 'middle';
    text.split('\n').forEach((col, ci) => [...col].forEach((ch, i) => {
      const cx = x - ci * gap, cy = y + i * lh + lh / 2;
      if (ch === ' ') return;
      if (ROT.has(ch)) { c.save(); c.translate(cx, cy); c.rotate(Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); }
      else c.fillText(ch, cx, cy);
    }));
  });
  return noteBox(text, x, y, size);
}

// the title: columns right → left, each character written in order; prog 0..1 over all characters
export function titleColumns(A, cols, x, y, size, prog, am = 1) {
  const n = cols.reduce((a, c) => a + [...c].length, 0), lh = size * 1.08, gap = size * 1.25;
  let idx = 0;
  cols.forEach((col, ci) => {
    const cx = x - ci * gap;
    [...col].forEach((ch, i) => {
      const k = clamp((prog * n - idx) / 1.2) * am; idx++;
      if (k <= 0) return;
      const wetK = clamp(1 - k * 1.4) * .9;
      inkText(A, k * .95, wetK, c => { c.font = FONT(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, cx, y + i * lh + lh / 2); });
    });
  });
  const rows = Math.max(...cols.map(c => [...c].length));
  return [x - (cols.length - 1) * gap - size * .6, y, x + size * .6, y + rows * lh];
}

// the sources card: horizontal lines, the first one a little larger
export function creditLines(A, lines, x, y, k = 1, o = {}) {
  if (k <= 0) return [];
  const size = o.size || 34, boxes = [];
  const wetK = clamp(1 - k) * .8;
  let yy = y;
  lines.forEach((ln, i) => {
    const s = i === 0 ? size * 1.25 : size, tone = i === 0 ? .9 : .78;
    let w = 0;
    inkText(A, k * tone, wetK, c => { c.font = FONT(s); c.letterSpacing = '2px'; c.textBaseline = 'alphabetic'; c.fillText(ln, x, yy); w = c.measureText(ln).width; });
    boxes.push({ id: 'cr' + i, text: ln, box: [x, yy - s, x + w, yy + s * .25] });
    yy += s * (i === 0 ? 1.9 : 1.6);
  });
  return boxes;
}

export function titleBox(cols, x, y, size) {
  const lh = size * 1.08, gap = size * 1.25, rows = Math.max(...cols.map(c => [...c].length));
  return [x - (cols.length - 1) * gap - size * .6, y, x + size * .6, y + rows * lh];
}
