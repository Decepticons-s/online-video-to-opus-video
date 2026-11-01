// Inscriptions (题跋) for the English cut, in Cormorant Garamond italic (the style's inscription face): subtitles in a shot's empty paper,
// small source notes, the written title, the sources card. Text appears wet (into the wet layer, which bleeds) and dries within a fraction
// of a second (into the dry layer, sharp). Everything here is screen space: the camera transform is reset first. Functions return the
// text's box for window.TEXTS.
import { clamp } from '/core/lib.js';
import { VERM } from './scholar.js';

const FONT = s => `italic 500 ${s}px Cormorant`;
let MC = null;
const measure = (txt, size) => { MC = MC || document.createElement('canvas').getContext('2d'); MC.font = FONT(size); return MC.measureText(txt).width; };

function inkText(A, k, wetK, fn) {
  for (const [ctx, kk] of [[A.cw, wetK], [A.cd, 1 - wetK * .6]]) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(k * kk); ctx.fillStyle = '#000';
    fn(ctx); ctx.restore();
  }
}
// word wrap to maxW (a word longer than the line stays whole)
export function wrap(str, size, maxW) {
  const out = []; let cur = '';
  for (const w of str.split(' ')) { const t = cur ? cur + ' ' + w : w; if (measure(t, size) > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}

// subtitle: at most two lines from (x, y = first baseline); k = appear/disappear envelope 0..1; a vermilion square starts each line
export function subtitle(A, text, x, y, k = 1, o = {}) {
  if (k <= 0) return null;
  const size = o.size || 54, tone = o.tone ?? .9, lh = size * 1.18, maxW = o.maxW || 860;
  const wetK = clamp(1 - k) * .8, ls = wrap(text, size, maxW);
  let w = 0;
  inkText(A, k * tone, wetK, c => { c.font = FONT(size); c.textBaseline = 'alphabetic'; ls.forEach((l, i) => { c.fillText(l, x + size * .62, y + i * lh); w = Math.max(w, c.measureText(l).width); }); });
  const s = size * .26, cc = A.cc;
  cc.save(); cc.setTransform(1, 0, 0, 1, 0, 0); cc.globalAlpha = clamp(k * .9); cc.fillStyle = `rgb(${VERM.join(',')})`;
  ls.forEach((_, i) => cc.fillRect(x, y + i * lh - size * .32 - s / 2, s, s)); cc.restore();
  return [x, y - size, x + size * .62 + w, y + (ls.length - 1) * lh + size * .25];
}

// a source note: small lines from (x, y = top), left-aligned, or right-aligned when o.right; '\n' starts the next line
export function noteBox(text, x, y, size = 30, right = false) {
  const ls = text.split('\n'), w = Math.max(...ls.map(l => measure(l, size)));
  return right ? [x - w, y, x, y + ls.length * size * 1.25] : [x, y, x + w, y + ls.length * size * 1.25];
}
export function vnote(A, text, x, y, k = 1, o = {}) {
  if (k <= 0) return null;
  const size = o.size || 30, tone = o.tone ?? .62, wetK = clamp(1 - k) * .8;
  inkText(A, k * tone, wetK, c => {
    c.font = FONT(size); c.textAlign = o.right ? 'right' : 'left'; c.textBaseline = 'alphabetic';
    text.split('\n').forEach((l, i) => c.fillText(l, x, y + size + i * size * 1.25));
  });
  return noteBox(text, x, y, size, o.right);
}

// the title: centred lines, written a word at a time; prog 0..1 over all words
export function titleColumns(A, lines, x, y, size, prog, am = 1) {
  const words = lines.map(l => l.split(' ')), n = words.reduce((a, l) => a + l.length, 0), lh = size * 1.12;
  let idx = 0;
  words.forEach((ws, li) => {
    const full = ws.join(' '), x0 = x - measure(full, size) / 2;
    let pre = '';
    ws.forEach(word => {
      const k = clamp((prog * n - idx) / 1.2) * am; idx++;
      const xw = x0 + measure(pre, size); pre += word + ' ';
      if (k <= 0) return;
      const wetK = clamp(1 - k * 1.4) * .9;
      inkText(A, k * .95, wetK, c => { c.font = FONT(size); c.textBaseline = 'alphabetic'; c.fillText(word, xw, y + size + li * lh); });
    });
  });
  return titleBox(lines, x, y, size);
}
export function titleBox(lines, x, y, size) {
  const w = Math.max(...lines.map(l => measure(l, size))), lh = size * 1.12;
  return [x - w / 2, y, x + w / 2, y + size * .25 + size + (lines.length - 1) * lh];
}

// the sources card: horizontal lines, the first one a little larger
export function creditLines(A, lines, x, y, k = 1, o = {}) {
  if (k <= 0) return [];
  const size = o.size || 40, boxes = [];
  const wetK = clamp(1 - k) * .8;
  let yy = y;
  lines.forEach((ln, i) => {
    const s = i === 0 ? size * 1.3 : size, tone = i === 0 ? .9 : .78;
    let w = 0;
    inkText(A, k * tone, wetK, c => { c.font = FONT(s); c.textBaseline = 'alphabetic'; c.fillText(ln, x, yy); w = c.measureText(ln).width; });
    boxes.push({ id: 'cr' + i, text: ln, box: [x, yy - s, x + w, yy + s * .25] });
    yy += s * (i === 0 ? 1.9 : 1.6);
  });
  return boxes;
}
