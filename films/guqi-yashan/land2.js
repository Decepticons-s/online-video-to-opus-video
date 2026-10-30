// Additions to the landscape kit for "one river, two banks": a sparse tree, an empty pavilion, a bank rock.
// Every random number is drawn up front, so a stroke never jumps while the element is being painted in (p: 0..1).
import { mk, draw, mass, blot, drawSeq } from './ink.js';
import { mulberry, lerp, clamp } from '/core/lib.js';

// a sparse tree: one crooked trunk, a few thin branches, clusters of flat dots for leaves (painted last)
export function sparseTree(L, x, y, s, seed = 1, p = 1, am = 1) {
  if (p <= 0) return;
  const R = mulberry(seed), T = q => [x + q[0] * s, y + q[1] * s];
  const lean = (R() - .5) * 34, h = 210 + R() * 90;
  const trunk = [[0, 0], [lean * .2 - 6, -h * .3], [lean * .6 + 5, -h * .62], [lean, -h]];
  const strokes = [mk(trunk.map(T), { w: 13 * s, tone: .78, darkDir: [-1, 0], side: .85, brWet: true, body: .3, dry: .55, wet: .7, prof: 'press', seed: seed * 10 })];
  const nb = 4 + Math.floor(R() * 3), tips = [];
  for (let i = 0; i < nb; i++) {
    const u = .42 + .5 * (i / (nb - 1)), k = Math.min(2, Math.floor(u * 3)), f = u * 3 - k;
    const bx = lerp(trunk[k][0], trunk[k + 1][0], f), by = lerp(trunk[k][1], trunk[k + 1][1], f);
    const side = i % 2 ? 1 : -1, len = (50 + R() * 60) * (1.1 - u * .4), tip = [bx + side * len, by - len * (.35 + R() * .3)];
    strokes.push(mk([[bx, by], [bx + side * len * .5, by - len * .2 - 6], tip].map(T), { w: 4 * s, tone: .8, dry: .55, wet: .2, prof: 'tip', seed: seed * 10 + 1 + i }));
    tips.push(tip);
  }
  tips.push([lean, -h]);
  const leaves = [];
  tips.forEach((tp, i) => { const n = 7 + Math.floor(R() * 5); for (let j = 0; j < n; j++) leaves.push({ c: T([tp[0] + (R() - .5) * 46, tp[1] + (R() - .5) * 26]), tone: .7 + R() * .2, sd: seed * 100 + i * 20 + j }); });
  drawSeq(L, strokes, clamp(p / .7), am);
  const pl = clamp((p - .6) / .4), nl = Math.floor(leaves.length * pl);
  for (let i = 0; i < nl; i++) { const { c, tone, sd } = leaves[i]; draw(L, mk([[c[0] - 7 * s, c[1]], [c[0] + 7 * s, c[1] - 1.5 * s]], { w: 6 * s, tone, dry: .3, wet: .5, prof: 'lens', seed: sd }), 1, am); }
}

// an empty pavilion: a roof, two posts, a platform; nobody in it
export function pavilion(L, x, y, s, p = 1, am = 1, seed = 3) {
  if (p <= 0) return;
  const T = q => [x + q[0] * s, y + q[1] * s];
  mass(L.wet, [[-74, -76], [0, -120], [74, -76], [50, -80], [-50, -80]].map(T), .28 * am * clamp(p * 2), 2 * s, seed);
  drawSeq(L, [
    mk([[-60, 0], [60, 0]].map(T), { w: 4 * s, tone: .75, dry: .5, wet: .2, prof: 'even', seed: seed * 10 }),
    mk([[-42, -2], [-40, -78]].map(T), { w: 3 * s, tone: .85, dry: .4, prof: 'even', seed: seed * 10 + 1 }),
    mk([[42, -2], [40, -78]].map(T), { w: 3 * s, tone: .85, dry: .4, prof: 'even', seed: seed * 10 + 2 }),
    mk([[-74, -76], [-30, -102], [0, -118], [30, -102], [74, -76]].map(T), { w: 9 * s, tone: .8, darkDir: [0, -1], side: .85, brWet: true, body: .3, dry: .5, wet: .7, prof: 'robe', seed: seed * 10 + 3 }),
  ], p, am);
}

// a bank rock: wash, broken outline, a few axe-cut strokes, moss dots on top
export function rock(L, x, y, s, seed = 5, p = 1, am = 1) {
  if (p <= 0) return;
  const R = mulberry(seed), T = q => [x + q[0] * s, y + q[1] * s];
  const w = 120 + R() * 80, h = 50 + R() * 40;
  const outline = [[-w / 2, 0], [-w * .42, -h * .6], [-w * .15, -h], [w * .2, -h * .9], [w * .45, -h * .45], [w / 2, 0]];
  const cuts = [], moss = [];
  for (let i = 0; i < 4; i++) { const u = .2 + R() * .6, px = lerp(-w / 2, w / 2, u), py = -h * (.3 + R() * .4); cuts.push([[px, py], [px - 12, py + 18], [px - 16, py + 30]]); }
  for (let i = 0; i < 5; i++) moss.push([T([lerp(-w * .3, w * .3, R()), -h * (.85 + R() * .2)]), 1.5 + R() * 2, R() * 3]);
  mass(L.wet, [...outline, [w / 2, 6], [-w / 2, 6]].map(T), .25 * am * clamp(p * 2), 3 * s, seed, [0, y - h * s, 0, y, 1.1, .3]);
  drawSeq(L, [mk(outline.map(T), { w: 4.5 * s, tone: .9, dry: .5, wet: .25, prof: 'brush', seed: seed * 7 }),
    ...cuts.map((c, i) => mk(c.map(T), { w: 7 * s, tone: .7, dry: .6, wet: .4, prof: 'nail', seed: seed * 7 + 1 + i }))], p, am);
  if (p > .85) moss.forEach(([q, r, rot], i) => blot(L.wet, q[0], q[1], r * s, .8 * am, rot, .6, seed + i));
}
