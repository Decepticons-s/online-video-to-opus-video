// Seals, drawn by code in the colour layer: the only red in the film.
// imperialSeal: a zhuwen (朱文, red lines) seal in a folded-line script like the jiudie (九叠) style of court seals: four "characters", each a meander.
// fengguSeal: a baiwen (白文, lines knocked out of red) seal reading 风骨, the strokes simplified from seal script.
import { vnoise, clamp, mulberry } from '/core/lib.js';
import { VERM } from './scholar.js';

const jitterPath = (c, pts, S, jit, seed) => {
  c.beginPath();
  pts.forEach(([a, b], i) => { const X = a * S + (vnoise(seed + i * 2.1 + a * 9) - .5) * jit, Y = b * S + (vnoise(seed + 7 + i * 2.1 + b * 9) - .5) * jit; i ? c.lineTo(X, Y) : c.moveTo(X, Y); });
  c.stroke();
};
function squarePath(c, S, jit, seed, inset = 0) {
  c.beginPath();
  for (let i = 0; i < 32; i++) {
    const t = i / 32 * 4, side = Math.floor(t), u = t - side, a = inset * S, b = S - inset * S, L = b - a;
    let px, py; if (side === 0) { px = a + u * L; py = a; } else if (side === 1) { px = b; py = a + u * L; } else if (side === 2) { px = b - u * L; py = b; } else { px = a; py = b - u * L; }
    px += (vnoise(seed + i * 1.3) - .5) * jit * 2; py += (vnoise(seed + 40 + i * 1.3) - .5) * jit * 2;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
}
function speckle(c, S, seed, n, r) {   // uneven seal paste: specks of paper show through
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
  for (let i = 0; i < n; i++) { const a = vnoise(seed + i * 3.7), b = vnoise(seed + 91 + i * 2.9); c.globalAlpha = .4 + .6 * vnoise(i * 1.1); c.beginPath(); c.arc(a * S, b * S, S * r * (.3 + vnoise(i * 5.3)), 0, 7); c.fill(); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

export function imperialSeal(c, x, y, size, am = 1, seed = 17) {
  if (am <= 0) return;
  const S = size, jit = S * .006;
  c.save(); c.translate(x, y); c.globalAlpha = clamp(am);
  c.strokeStyle = `rgb(${VERM.join(',')})`; c.lineCap = 'square'; c.lineJoin = 'miter';
  // frame
  c.lineWidth = S * .055; squarePath(c, S, jit, seed, .03); c.stroke();
  // four cells, read top-right first; each a folded meander of horizontal runs joined at alternating ends
  c.lineWidth = S * .024;
  const R = mulberry(seed);
  for (let cell = 0; cell < 4; cell++) {
    const cx = cell < 2 ? .52 : .09, cy = cell % 2 ? .52 : .09, w = .39, h = .39;
    const runs = 6 + Math.floor(R() * 3), pts = [];
    for (let r = 0; r < runs; r++) {
      const yy = cy + .02 + (r / (runs - 1)) * (h - .04);
      const l = cx + .02 + R() * .04, rgt = cx + w - .02 - R() * .04;
      if (r % 2 === 0) pts.push([l, yy], [rgt, yy]); else pts.push([rgt, yy], [l, yy]);
    }
    jitterPath(c, pts, S, jit, seed + cell * 31);
    const vx = cx + w * (.3 + R() * .4);   // one vertical stem through each character
    jitterPath(c, [[vx, cy + .02], [vx, cy + h - .02]], S, jit, seed + cell * 31 + 9);
  }
  // the gutter lines between the cells
  c.lineWidth = S * .016;
  jitterPath(c, [[.5, .06], [.5, .94]], S, jit, seed + 200); jitterPath(c, [[.06, .5], [.94, .5]], S, jit, seed + 201);
  speckle(c, S, seed, 160, .006);
  c.restore();
}

// 风 (right) and 骨 (left), reading right to left; coordinates in the unit square
const FENG = [[[.56, .86], [.56, .2], [.64, .1], [.86, .1], [.9, .2], [.9, .9]], [[.64, .32], [.82, .32]], [[.73, .32], [.73, .78]], [[.63, .55], [.83, .55]], [[.64, .78], [.84, .78]], [[.66, .42], [.66, .66], [.8, .66], [.8, .42]]];
const GU = [[[.12, .1], [.42, .1], [.42, .42], [.12, .42], [.12, .1]], [[.27, .1], [.27, .28], [.36, .28]], [[.08, .48], [.46, .48]], [[.14, .56], [.14, .92]], [[.14, .56], [.4, .56], [.4, .9], [.34, .92]], [[.14, .68], [.4, .68]], [[.14, .79], [.4, .79]]];
export function fengguSeal(c, x, y, size, am = 1, seed = 23) {
  if (am <= 0) return;
  const S = size, jit = S * .016;
  c.save(); c.translate(x, y); c.globalAlpha = clamp(am);
  squarePath(c, S, jit, seed); c.fillStyle = `rgb(${VERM.join(',')})`; c.fill();
  c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = S * .062;
  [...FENG, ...GU].forEach((p, i) => jitterPath(c, p, S, jit * .6, seed + i * 5));
  c.globalCompositeOperation = 'source-over';
  speckle(c, S, seed, 70, .012);
  c.restore();
}
