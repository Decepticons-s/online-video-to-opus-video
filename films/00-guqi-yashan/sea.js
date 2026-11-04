// The sea at Yashan. Rough: rows of Song-dynasty waves (a loaded stroke up each face that curls over at the crest, plus a few
// parallel wave lines, dense near the crest), far rows small and pale, near rows big and dark. Calm: a few dry horizontal lines.
// World units are screen pixels at camera scale 1; strokes are seeded by row and crest index so their texture stays put while they move.
import { mk, draw, mass, blot, TONE } from './ink.js';
import { lerp, clamp, mulberry } from '/core/lib.js';

export const HORIZON = 300;
// rows, far → near: base y, wavelength, height, stroke width, stroke tone, body tone, drift speed (px/s, leftward)
const ROWS = [
  [330, 170, 16, 6, .3, .1, 10], [390, 240, 30, 10, .4, .14, 16], [480, 340, 62, 18, .52, .18, 24], [600, 470, 115, 30, .64, .22, 34],
  [770, 640, 200, 48, .76, .26, 46], [975, 860, 310, 70, .86, .3, 62], [1190, 1100, 430, 95, .92, .32, 80],
];

// amp: 1 = storm, 0 = flat; ink: overall alpha (the ink is lifted off the paper as the sea calms); after(k): called after row k
export function roughSea(L, t, o = {}) {
  const amp = o.amp ?? 1, ink = o.ink ?? 1;
  if (ink <= .01) return;
  ROWS.forEach(([y0, lam, A0, w, tone, body, v], k) => {
    const drift = t * v + k * 131, i0 = Math.floor(drift / lam);
    for (let i = -1; i < Math.ceil(2200 / lam) + 1; i++) {
      const id = k * 1000 + ((i0 + i) % 997 + 997) % 997, R = mulberry(id * 7 + 3);
      const L0 = lam * (.8 + R() * .4), x0 = -200 + (i0 + i) * lam - drift + (R() - .5) * lam * .2;
      const A = A0 * amp * (.75 + .25 * Math.sin(t * (1.3 + k * .11) + id)) * (.8 + R() * .45);
      if (A < 1.5) continue;
      const y = y0 + (R() - .5) * A0 * .15, c = (.55 + R() * .15) * L0, X = (u, a) => [x0 + u, y + a];
      // the body: a pale wash under the crest, darkest near the top
      mass(L.wet, [X(0, A * .05), X(c * .5, -A * .42), X(c * .9, -A * .95), X(c, -A), X(c + A * .22, -A * .9), X(c + (L0 - c) * .5, -A * .45), X(L0, A * .05), X(L0, A * .5), X(0, A * .5)],
        body * ink * clamp(amp * 1.5), Math.max(2, w * .12), id, [0, y - A, 0, y + A * .5, 1.2, .15]);
      // the face: one loaded stroke up to the crest that curls over
      const face = [X(L0 * .04, A * .02), X(c * .55, -A * .45), X(c * .9, -A * .94), X(c, -A), X(c + A * .24, -A * .87), X(c + A * .3, -A * .62)];
      draw(L, mk(face, { w, tone, darkDir: [0, -1], side: .9, brWet: true, body: .3, dry: .48, wet: .85, prof: 'rise', rough: .18, nb: k > 3 ? 44 : 20, seed: id * 3 + 1, gapLen: 300 }), 1, ink);
      // parallel wave lines down the face, dense near the crest
      const nl = k < 2 ? 1 : k < 4 ? 3 : 5;
      for (let j = 1; j <= nl; j++) {
        const d = j * j * w * .16 + j * w * .3;
        draw(L, mk([X(L0 * .08 + d * .3, A * .04 + d * .1), X(c * .55 + d * .15, -A * .45 + d * .55), X(c * .88, -A * .9 + d * .8), X(c + A * .05, -A * .93 + d * .7)],
          { w: Math.max(1.2, w * .07), tone: tone * .85, dry: .6, wet: .2, prof: 'tip', seed: id * 3 + 2 + j * 11, gapLen: 260 }), 1, ink * .85);
      }
      if (k >= 3) {   // foam: claw-like hooks off the lip, and spray
        for (let f = 0; f < 3; f++) {
          const a = -.6 + f * .45, L1 = A * (.12 + R() * .1), s0 = X(c + A * .18, -A * (.95 - f * .06));
          draw(L, mk([s0, [s0[0] + Math.cos(a) * L1, s0[1] + Math.sin(a) * L1 - L1 * .3], [s0[0] + Math.cos(a + .9) * L1 * 1.3, s0[1] + Math.sin(a + .9) * L1]],
            { w: Math.max(2, w * .16), tone: tone * .95, dry: .4, wet: .3, prof: 'nail', seed: id * 3 + 50 + f }), 1, ink * amp);
        }
        for (let s = 0; s < 6; s++) blot(L.wet, x0 + c + A * (.15 + R() * .6), y - A * (1 + R() * .4), 2 + R() * w * .14, .75 * ink * amp, R() * 3, .7, id + s);
      }
    }
    if (o.after) o.after(k);
  });
}

// a few dry horizontal strokes: water seen as paper
export function calmSea(L, o = {}) {
  const am = o.am ?? 1, y0 = o.horizon ?? HORIZON + 260, seed = o.seed ?? 5, R = mulberry(seed);
  if (am <= .01) return;
  for (let i = 0; i < (o.n ?? 9); i++) {
    const u = i / ((o.n ?? 9) - 1), y = y0 + Math.pow(u, 1.5) * (o.depth ?? 420), len = lerp(180, 620, u), x = (o.x0 ?? 100) + R() * (o.span ?? 1600);
    draw(L, mk([[x, y], [x + len * .5, y - 2 - R() * 3], [x + len, y + R() * 2]], { w: lerp(1.4, 3.2, u), tone: lerp(.3, .55, u), dry: .7, wet: .15, prof: 'tip', seed: seed * 100 + i }), 1, am);
  }
  draw(L, mk([[o.x0 ?? 60, y0 - 4], [960, y0 - 6], [1860, y0 - 3]], { w: 1.6, tone: .18, dry: .55, wet: .4, prof: 'even', seed: seed * 100 + 99 }), 1, am * .9);   // far water line
}

// a small boat: a curved hull, a mast, a pale sail
export function boat(L, x, y, s, am = 1, tilt = 0) {
  if (am <= .01) return;
  const c = Math.cos(tilt), sn = Math.sin(tilt), T = p => [x + (p[0] * c - p[1] * sn) * s, y + (p[0] * sn + p[1] * c) * s];
  draw(L, mk([[-30, -6], [-12, 3], [14, 3], [32, -8]].map(T), { w: 9 * s, tone: .88, darkDir: [0, 1], side: .9, brWet: true, body: .4, dry: .35, wet: .7, prof: 'lens', seed: 501 }), 1, am);
  draw(L, mk([[0, -2], [1, -58]].map(T), { w: 2.2 * s, tone: TONE.jiao, dry: .35, prof: 'even', seed: 502 }), 1, am);
  draw(L, mk([[3, -54], [22, -30], [4, -8]].map(T), { w: 16 * s, tone: .28, wet: .9, dry: .2, prof: 'lens', seed: 503 }), 1, am);
}
