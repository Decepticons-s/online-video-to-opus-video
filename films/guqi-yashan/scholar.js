// The scholar: a xieyi (写意) figure, mostly seen from behind. The spine — one stroke of jiao (焦) ink down the back — is the film's protagonist:
// it is painted first, it bends under the seal, it lies flat under the staff, it carries the Qing queue, and it never breaks.
// Poses are joint dictionaries in local units (height ≈ 100, y negative upward, origin between the feet). Strokes are rebuilt every frame
// from the pose with fixed seeds, so the bristle texture stays put; pass `boil` (drawing index on twos) for a small living wobble.
import { mk, draw, mass, blot, TONE } from './ink.js';
import { lerp, clamp } from '/core/lib.js';

export const VERM = [176, 46, 34];

const back = (o) => ({ v: 'back', feet: null, ...o });
export const POSE = {
  stand: back({ Hd: [0, -86], nape: [0, -78], sL: [-11.5, -73], sR: [11.5, -73], eL: [-14.5, -58], eR: [14.5, -58], hL: [-13.5, -45], hR: [13.5, -45],
    wL: [-9.5, -47], wR: [9.5, -47], hemL: [-16, -2], hemR: [16, -2], spine: [[.3, -31], [0, -44], [-.5, -57], [0, -69], [.2, -77]] }),
  // pressed down by the seal: head sunk below the shoulders, back rounded and short
  bowed: back({ Hd: [0, -61], nape: [0, -65], sL: [-13, -68], sR: [13, -68], eL: [-16, -56], eR: [16, -56], hL: [-11, -44], hR: [11, -44],
    wL: [-10.5, -45], wR: [10.5, -45], hemL: [-16.5, -2], hemR: [16.5, -2], spine: [[.3, -33], [0, -43], [-.6, -53], [0, -62], [.3, -66]] }),
  // kneeling: robe spread on the ground, the soles show under the hem
  kneel: back({ Hd: [0, -60], nape: [0, -52], sL: [-12, -47], sR: [12, -47], eL: [-15.5, -33], eR: [15.5, -33], hL: [-14, -19], hR: [14, -19],
    wL: [-10.5, -24], wR: [10.5, -24], hemL: [-21, -1.5], hemR: [21, -1.5], spine: [[.2, -12], [0, -22], [-.4, -33], [0, -44], [.2, -51]], feet: [[-5.5, -.8], [5.5, -.8]] }),
  // a bow (鞠躬) seen from behind: the head dips, the back leans a little
  bowRep: back({ Hd: [0, -78], nape: [0, -72], sL: [-11.5, -70], sR: [11.5, -70], eL: [-14, -56], eR: [14, -56], hL: [-12.5, -44], hR: [12.5, -44],
    wL: [-9.5, -46], wR: [9.5, -46], hemL: [-16, -2], hemR: [16, -2], spine: [[.3, -31], [0, -43], [-.5, -55], [0, -66], [.2, -72]] }),
  // side view, walking (two drawings, on twos), facing right
  walkA: { v: 'side', H: [0, -46], C: [1.5, -75], Hd: [4, -84], aF: [[2, -74], [8, -61], [13, -52]], lF: [[1, -46], [6, -23], [9, 0]], lB: [[-1, -46], [-5, -23], [-9, 0]], hemF: [12, -6], hemB: [-13, -5], lean: .04 },
  walkB: { v: 'side', H: [0, -47], C: [1.5, -76], Hd: [4, -85], aF: [[2, -75], [8, -62], [13, -53]], lF: [[1, -47], [1.5, -24], [1, -1]], lB: [[-1, -47], [-1, -24], [0, -2]], hemF: [10, -6], hemB: [-12, -5], lean: .02 },
  prone: { v: 'prone' },
};

export function mixPose(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((x, i) => mixPose(x, b[i], t));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a)) { const o = {}; for (const k in b) o[k] = k in a ? mixPose(a[k], b[k], t) : b[k]; return o; }
  return t < .5 ? a : b;
}

const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mid = (a, b, t = .5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const curve = (a, c, b, n) => { const o = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; };
// one loaded stroke: dark on one side, pale on the other, so the stroke carries its own contour (没骨)
const LOAD = (w, tone, dark, o = {}) => ({ w, tone, darkDir: dark, side: o.side ?? .85, brWet: true, body: o.body ?? .18, dry: o.dry ?? .4, wet: .9, prof: o.prof || 'robe', nb: o.nb, rough: .12 });

// ---- headwear, seen from behind -------------------------------------------------------------
function headBack(P, S, M, X, hk) {
  const Hd = P.Hd, r = 6.4;
  if (X.hat === 'none') {   // short hair (Republic)
    S([[Hd[0], Hd[1] - r * .9], [Hd[0], Hd[1] + r * .7]], { w: r * 1.9, tone: .62, wet: .9, dry: .15, prof: 'lens', hk });
    S([[Hd[0] - r * .85, Hd[1] - r * .2], [Hd[0], Hd[1] - r * 1.02], [Hd[0] + r * .85, Hd[1] - r * .2]], { w: 1.6, tone: TONE.nong, dry: .5, prof: 'tip', hk });
    return;
  }
  S([[Hd[0], Hd[1] - r * .6], [Hd[0], Hd[1] + r * .9]], { w: r * 1.85, tone: .62, wet: .9, dry: .15, prof: 'lens' });   // hair on the back of the head
  if (X.hat === 'cap') {   // a scholar's soft cap with two short tails
    M([[Hd[0] - r * .95, Hd[1] - r * .2], [Hd[0] - r * .8, Hd[1] - r * 1.55], [Hd[0] + r * .8, Hd[1] - r * 1.55], [Hd[0] + r * .95, Hd[1] - r * .2]], .55, hk);
    S([[Hd[0] - r * .8, Hd[1] - r * 1.5], [Hd[0] + r * .8, Hd[1] - r * 1.5]], { w: 1.8, tone: TONE.jiao, dry: .4, prof: 'tip', hk });
    S([[Hd[0] - r * .95, Hd[1] - r * .25], [Hd[0], Hd[1] - r * .05], [Hd[0] + r * .95, Hd[1] - r * .25]], { w: 2.2, tone: TONE.jiao, dry: .35, wet: .2, prof: 'nail', hk });
    S([[Hd[0] - 1.5, Hd[1] + r * .1], [Hd[0] - 3, Hd[1] + r * 1.6], [Hd[0] - 3.6, Hd[1] + r * 2.4]], { w: 1.6, tone: TONE.zhong, dry: .5, prof: 'tip', hk });
    S([[Hd[0] + 1.5, Hd[1] + r * .1], [Hd[0] + 2.8, Hd[1] + r * 1.7], [Hd[0] + 3.2, Hd[1] + r * 2.5]], { w: 1.6, tone: TONE.zhong, dry: .5, prof: 'tip', hk });
  } else if (X.hat === 'ming') {   // black gauze hat: a rounded crown and two oval wings
    M([[Hd[0] - r * .95, Hd[1] - r * .1], [Hd[0] - r * .9, Hd[1] - r * 1.35], [Hd[0] - r * .4, Hd[1] - r * 1.7], [Hd[0] + r * .4, Hd[1] - r * 1.7], [Hd[0] + r * .9, Hd[1] - r * 1.35], [Hd[0] + r * .95, Hd[1] - r * .1]], .8, hk);
    for (const sg of [-1, 1]) {
      const a = [Hd[0] + sg * r * .9, Hd[1] - r * .9], b = [Hd[0] + sg * r * 2.6, Hd[1] - r * 1.15];
      S([a, b], { w: 1.4, tone: TONE.jiao, dry: .3, prof: 'even', hk });
      S([[b[0] - sg * 1.2, b[1] + .2], [b[0] + sg * 2.4, b[1] - .4]], { w: 4.2, tone: TONE.nong, wet: .5, dry: .2, prof: 'lens', hk });
    }
  } else if (X.hat === 'qing') {   // Qing official's hat: dome, upturned brim, a knob on top
    M([[Hd[0] - r * 1.15, Hd[1] - r * .55], [Hd[0] - r * .7, Hd[1] - r * 1.45], [Hd[0], Hd[1] - r * 1.7], [Hd[0] + r * .7, Hd[1] - r * 1.45], [Hd[0] + r * 1.15, Hd[1] - r * .55]], .5, hk);
    S([[Hd[0] - r * 1.3, Hd[1] - r * .45], [Hd[0], Hd[1] - r * .2], [Hd[0] + r * 1.3, Hd[1] - r * .45]], { w: 2.6, tone: TONE.jiao, dry: .3, wet: .2, prof: 'even', hk });
    S([[Hd[0], Hd[1] - r * 1.65], [Hd[0], Hd[1] - r * 2.05]], { w: 2.6, tone: TONE.jiao, dry: .1, wet: .3, prof: 'dot', hk });
  }
}

// the Qing queue: a braid from under the hat down along the spine
function queue(P, S, hk) {
  const top = [P.Hd[0] + .3, P.Hd[1] + 4], sp = P.spine, end = add(sp[0], [.4, 6]);
  const path = [top, add(sp[sp.length - 1], [.6, 1]), add(sp[2], [.9, 0]), add(sp[1], [.6, 0]), end];
  S(path, { w: 2.8, tone: TONE.nong, dry: .35, wet: .2, prof: 'cone', hk });
  for (let i = 1; i < 9; i++) {   // the braid's ticks
    const u = i / 9, k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))), f = u * (path.length - 1) - k, p = mid(path[k], path[k + 1], f);
    S([[p[0] - 1.3, p[1] - .8], [p[0] + 1.3, p[1] + .8]], { w: .9, tone: TONE.jiao, dry: .5, prof: 'tip', hk });
  }
}

// ---- back view -----------------------------------------------------------------------------------
function backStrokes(P, S, M, X) {
  const hk = 'hat';
  // 1. the spine first: bottom → top, burnt ink, it is the figure's one decisive stroke
  S(P.spine.map((p, i) => [p[0], p[1], [.85, 1, 1.06, 1, .8][i]]), { w: X.spineW ?? 3.6, tone: TONE.jiao, dry: .34, wet: .25, prof: 'rise', rough: .1, nb: 22, spine: true });
  const napeL = add(P.nape, [-4.5, .5]), napeR = add(P.nape, [4.5, 1]);
  const hemC = [0, Math.max(P.hemL[1], P.hemR[1]) + 1.6];
  const hem = curve(P.hemL, hemC, P.hemR, 6);
  // the sleeves hang from the shoulders and flare at the cuffs; body and sleeves are one silhouette
  const cuffOutL = add(P.hL, [-4, 3]), cuffInL = add(P.hL, [3.5, 4.5]), cuffOutR = add(P.hR, [4.5, 2.5]), cuffInR = add(P.hR, [-3.5, 4]);
  // 2. one pale mass for robe and sleeves, darker at the shoulders and fading toward the hem
  M([napeL, P.sL, add(P.eL, [-2.5, 0]), cuffOutL, cuffInL, add(P.wL, [-.5, 6]), ...hem, add(P.wR, [.5, 6]), cuffInR, cuffOutR, add(P.eR, [2.5, 0]), P.sR, napeR],
    .24, null, [0, P.nape[1], 0, hemC[1], 1, .55]);
  // 3. one loaded stroke per side, shoulder → sleeve → cuff, dark edge outward (the left one heavier: the figure is not a mirror image)
  S([add(napeL, [-.5, -.8]), add(P.sL, [-.6, -.4]), add(P.eL, [-2.2, 0]), add(cuffOutL, [-.3, -1])], LOAD(9, .78, [-1, -.2], { dry: .4 }));
  S([add(napeR, [.5, -.6]), add(P.sR, [.5, -.2]), add(P.eR, [2, .5]), add(cuffOutR, [0, -1.5])], LOAD(8, .62, [1, -.2], { dry: .5 }));
  // 4. cuffs, the robe's sides below the sleeves and the hem: dry, thin, broken
  S([cuffOutL, mid(cuffOutL, cuffInL), cuffInL], { w: 2, tone: TONE.nong, dry: .45, prof: 'tip' });
  S([cuffOutR, mid(cuffOutR, cuffInR), cuffInR], { w: 1.8, tone: TONE.nong, dry: .5, prof: 'tip' });
  S([add(cuffInL, [-1.2, 1]), add(mid(cuffInL, P.hemL), [-1.5, 0]), add(P.hemL, [.5, -1])], { w: 2.2, tone: TONE.zhong, dry: .62, prof: 'tip' });
  S([add(cuffInR, [1, 1]), add(mid(cuffInR, P.hemR), [1.2, 0]), add(P.hemR, [-.5, -1])], { w: 2, tone: TONE.zhong, dry: .66, prof: 'tip' });
  S(hem, { w: 1.4, tone: TONE.zhong, dry: .72, prof: 'tip' });
  if (P.feet) for (const f of P.feet) S([add(f, [-2.2, 0]), add(f, [2.2, .2])], { w: 3, tone: TONE.jiao, dry: .2, wet: .2, prof: 'even' });
  // 5. head and headwear; the queue rides on the spine
  headBack(P, S, M, X, hk);
  if (X.queue) queue(P, S, hk);
}

// ---- side view (small walking figure with a staff) ---------------------------------------------
function sideStrokes(P, S, M, X) {
  const [hx, hy] = P.H, [cx, cy] = P.C, Hd = P.Hd;
  const nape = [Hd[0] - 3.5, Hd[1] + 5], bw = [hx - 7, hy - 1], fw = [hx + 7, hy - 2], chestF = [cx + 5, cy + 1.5];
  const hem = curve(P.hemB, [lerp(P.hemB[0], P.hemF[0], .5), Math.max(P.hemB[1], P.hemF[1]) + 1], P.hemF, 4);
  for (const l of [P.lB, P.lF]) {
    const hemY = lerp(P.hemB[1], P.hemF[1], .5) - 1, [hp, kn, ft] = l;
    const seg = kn[1] >= hemY ? [mid(hp, kn, clamp((hemY - hp[1]) / ((kn[1] - hp[1]) || 1))), kn, ft] : [mid(kn, ft, clamp((hemY - kn[1]) / ((ft[1] - kn[1]) || 1))), ft];
    S(seg, { w: 2.2, tone: TONE.nong, dry: .4, wet: .1, prof: 'even' });
    S([[ft[0] - 1, ft[1] - .3], [ft[0] + 4, ft[1] + .3]], { w: 2.8, tone: TONE.jiao, dry: .2, wet: .2, prof: 'nail' });
  }
  M([nape, chestF, add(fw, [1, 0]), P.hemF, ...hem.slice(1, -1).reverse(), P.hemB, add(bw, [-1, 0])], .2);
  S([[nape[0] + .5, nape[1] - 1], add(mid(nape, bw), [-1.6, 0]), [bw[0] - .8, bw[1]], P.hemB], LOAD(9, .78, [-1, 0], { dry: .42 }));
  S([[chestF[0] - 1, chestF[1] - 1.5], add(mid(chestF, fw), [1, 0]), fw, P.hemF], LOAD(7, .55, [1, 0], { dry: .5 }));
  const [sh, e, h] = P.aF, droop = add(mid(e, h, .6), [-.5, 7.5]);
  M([add(sh, [-2, -1]), add(e, [0, -2]), add(h, [0, -2.2]), add(h, [.5, 4]), droop, add(e, [-1, 3])], .13);
  S([[sh[0] - 1, sh[1] - .5], add(e, [0, 1]), add(h, [0, .5])], LOAD(7, .5, [0, 1], { dry: .45 }));
  S([add(h, [1, -1]), add(h, [8, 52])], { w: 1.5, tone: TONE.jiao, dry: .35, prof: 'even' });   // walking staff
  S([[Hd[0], Hd[1] - 1], [Hd[0], Hd[1] + 4]], { w: 7.5, tone: .3, wet: .9, dry: .2, prof: 'lens' });
  M([[Hd[0] - 5, Hd[1] - 1], [Hd[0] - 4, Hd[1] - 9], [Hd[0] + 4, Hd[1] - 9], [Hd[0] + 5.5, Hd[1] - 1]], .55);   // soft cap
  S([[Hd[0] - 5, Hd[1] - 1.5], [Hd[0] + 5.5, Hd[1] - 1.5]], { w: 2, tone: TONE.jiao, dry: .35, prof: 'nail' });
  S([[Hd[0] - 4, Hd[1]], [Hd[0] - 8, Hd[1] + 7]], { w: 1.4, tone: TONE.zhong, dry: .5, prof: 'tip' });
}

// ---- lying face down (the court beating), head to the right; the hat has fallen in front of him ----
function proneStrokes(P, S, M, X) {
  const hk = 'hat';
  S([[-12, -12.6, .85], [-2, -11.6, 1], [8, -11, 1.05], [18, -12, 1], [28, -12, .8]], { w: X.spineW ?? 3.6, tone: TONE.jiao, dry: .34, wet: .25, prof: 'rise', rough: .1, nb: 22, spine: true });
  M([[-54, -.5], [-50, -4.5], [-36, -7.5], [-22, -11], [-13, -13.2], [-4, -11.8], [4, -10.4], [14, -11.6], [24, -12.8], [31, -10.6], [35, -6], [35, 0], [-50, .5]], .22);
  S([[-53, -.3], [-20, .4], [10, .2], [34, -.2]], LOAD(4.5, .5, [0, 1], { dry: .5 }));
  S([[-55, -3.5], [-53, .2]], { w: 3, tone: TONE.jiao, dry: .2, wet: .2, prof: 'even' });       // soles
  M([[29, -9.5], [42, -6.5], [53, -2.8], [54, .3], [36, .3], [28, -3]], .15);                     // the sleeve, stretched forward
  S([[29, -10], [42, -6.8], [54, -2.6]], LOAD(6, .58, [0, -1], { dry: .45 }));
  S([[38, -11.5], [42, -1.5]], { w: 10.5, tone: .62, wet: .9, dry: .15, prof: 'lens' });          // the head, face down
  S([[42.5, -12], [46, -14]], { w: 3.4, tone: TONE.jiao, wet: .3, dry: .1, prof: 'dot' });        // topknot, bare
  if (X.hat !== 'none') {   // the black gauze hat on the ground ahead of him
    const hx = 66, hy = 0;
    M([[hx - 7, hy], [hx - 6.5, hy - 8], [hx - 2, hy - 10.5], [hx + 4, hy - 10], [hx + 7, hy - 6], [hx + 7.5, hy]], .78, hk);
    S([[hx - 7, hy - 6.5], [hx - 15, hy - 9]], { w: 1.3, tone: TONE.jiao, dry: .3, prof: 'even', hk });
    S([[hx - 14, hy - 8.6], [hx - 19, hy - 10]], { w: 4, tone: TONE.nong, wet: .5, dry: .2, prof: 'lens', hk });
  }
}

// Draw the scholar. X: {x, y, s, dir, seed, am, p (0..1 painted in), spineP (spine's own progress), hat, queue, hatAm (0..1), boil, spineW}
export function scholar(L, pose, X = {}) {
  const P = typeof pose === 'string' ? POSE[pose] : pose;
  const x0 = X.x ?? 0, y0 = X.y ?? 0, sc = X.s ?? 1, dir = X.dir ?? 1, am = X.am ?? 1;
  const list = []; let idx = 0;
  const T = p => [x0 + p[0] * sc * dir, y0 + p[1] * sc, p[2] ?? 1];
  const S = (pts, o) => {
    const oo = { ...o, w: o.w * sc, seed: (X.seed ?? 11) * 1000 + (idx++) * 97, gapLen: 45 * sc, boil: X.boil ? (Math.floor(X.boil) % 5) : 0 };
    if (o.darkDir) oo.darkDir = [o.darkDir[0] * dir, o.darkDir[1]];
    list.push({ s: mk(pts.map(T), oo), spine: !!o.spine, hk: o.hk });
  };
  const M = (poly, a, hk, g) => list.push({ m: poly.map(T), a, seed: idx++, hk, g: g ? [...T([g[0], g[1]]).slice(0, 2), ...T([g[2], g[3]]).slice(0, 2), g[4], g[5]] : null });
  if (P.v === 'back') backStrokes(P, S, M, X);
  else if (P.v === 'side') sideStrokes(P, S, M, X);
  else proneStrokes(P, S, M, X);
  const p = X.p ?? 1, rest = list.filter(it => !it.spine), N = rest.length;
  for (const it of list) {
    const hatA = it.hk === 'hat' ? (X.hatAm ?? 1) : 1;
    let pi;
    if (it.spine) pi = X.spineP ?? p;
    else { const i = rest.indexOf(it); pi = p >= 1 ? 1 : (p - i / N * .8) / .25; }
    if (pi <= 0 || hatA <= 0) continue;
    if (it.s) draw(L, it.s, pi, am * hatA);
    else mass(L.wet, it.m, it.a * am * hatA * clamp(pi), .6 * sc, it.seed, it.g);
  }
  return list;
}

// where the spine is, in screen space (for close-ups and for aiming the staff)
export function spinePts(pose, X = {}) {
  const P = typeof pose === 'string' ? POSE[pose] : pose, sc = X.s ?? 1, dir = X.dir ?? 1;
  const pts = P.v === 'prone' ? [[-12, -12.6], [-2, -11.6], [8, -11], [18, -12], [28, -12]] : P.spine;
  return pts.map(p => [(X.x ?? 0) + p[0] * sc * dir, (X.y ?? 0) + p[1] * sc]);
}
