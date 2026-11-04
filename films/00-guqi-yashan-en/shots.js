// Shots: picks the scene by time, runs the ink-bloom transitions, lays subtitles and notes into the empty paper,
// and exports the sound events (events.json → mix.py, score.py) and the on-screen texts (readcheck).
import { DUR, SHOT, T, VO, NOTES, TITLE, CREDITS, beats, steps } from './story.js';
import { scholar, POSE, mixPose, spinePts } from './scholar.js';
import { roughSea, calmSea, boat } from './sea.js';
import { imperialSeal, fengguSeal } from './seal.js';
import { subtitle, vnote, noteBox, titleColumns, titleBox, creditLines } from './subs.js';
import { mountainLayer, ridgeFn, cun, ripple, reed, pine } from './land.js';
import { sparseTree, pavilion, rock } from './land2.js';
import { mk, draw, mass, blot, TONE } from './ink.js';
import { clamp, lerp, seg, ss, eio, eo, env, mulberry } from '/core/lib.js';
export { DUR };

const twos = t => Math.floor(t * 12) / 12;   // figures are drawn on twos
const boilOf = t => Math.floor(t * 12);
// the frame (1080×1920 in the vertical cut); a landscape screen point (x, y) maps to (x + OX, y + OY) at the same scale
const SW = innerWidth, SH = innerHeight, OX = (SW - 1920) / 2, OY = (SH - 1080) / 2;
const P = (x, y) => [x + OX, y + OY];
function cam(L, s, cx, cy, fx = SW / 2, fy = SH / 2) { const tx = fx - cx * s, ty = fy - cy * s; L.xf(s, tx, ty); return [-tx, -ty, s]; }   // paper follows the world
const shakeAt = (t, t0, amp, dur = .45) => { const u = (t - t0) / dur; if (u < 0 || u > 1) return [0, 0]; const k = amp * (1 - u) * (1 - u); return [Math.sin(t * 91) * k, Math.cos(t * 77) * k * .7]; };
const stroke = (pts, o) => mk(pts, o);

// ---------------------------------------------------------------- cached per-pixel layers
const MT = {};
export async function init() {
  MT.yuanFarR = ridgeFn([[300, 120, 260], [760, 170, 300], [1240, 140, 260], [1700, 190, 320]], 520, 3, 22);
  MT.yuanMidR = ridgeFn([[150, 210, 300], [560, 290, 260], [980, 240, 300]], 860, 7, 30);
  MT.yuanNearR = ridgeFn([[1350, 520, 520]], 1160, 13, 24);
  MT.yuanFar = mountainLayer({ W: 1920, H: 1700, ridge: MT.yuanFarR, depth: 260, tone: .14, rim: .5, rimW: 18, mist: .9, seed: 3 });
  MT.yuanMid = mountainLayer({ W: 1920, H: 1700, ridge: MT.yuanMidR, depth: 380, tone: .3, rim: .7, rimW: 16, mist: 1.1, seed: 7, xmask: x => clamp(1 - (x - 1150) / 300) });
  MT.yuanNear = mountainLayer({ W: 1920, H: 1700, ridge: MT.yuanNearR, depth: 620, tone: .32, rim: .85, rimW: 14, mist: .5, seed: 13 });
  MT.yaFarR = ridgeFn([[300, 90, 300], [760, 130, 260], [1180, 70, 240], [1500, 40, 200]], 600, 11, 12);
  MT.yaFar = mountainLayer({ W: 4200, H: 1080, ridge: MT.yaFarR, depth: 170, tone: .2, rim: .6, rimW: 12, mist: .8, seed: 11, xmask: x => clamp(1 - (x - 1350) / 350) });
  MT.staff = stroke([[1450, 330, .8], [1180, 498, 1], [900, 672, 1.05], [620, 846, 1], [380, 996, .7]], { w: 70, tone: TONE.jiao, dry: .74, wet: .1, prof: 'even', rough: .16, nb: 56, seed: 777 });
}

// ---------------------------------------------------------------- 1–2 the sea; the stroke rises
const FIG = { x: 960, y: 800, s: 3.0 };   // the scholar on the shore (shots 1–2, and again in 12)
function shore(L, am = 1) {
  draw(L.ink, stroke([[620, 806], [880, 802], [1120, 808], [1330, 804]], { w: 3, tone: .55, dry: .65, wet: .2, prof: 'tip', seed: 61 }), 1, am);
  for (let i = 0; i < 5; i++) blot(L.cw, 760 + i * 95, 812 + (i % 2) * 4, 2.2, .5 * am, i, .5, 62 + i);
}
export function sceneSea(L, t) {
  let s = 1.08, cy = 540;
  if (t < T.crash) s = lerp(1, 1.08, eio(t / T.crash));
  else if (t > T.pullBack[0]) { const u = eio(seg(t, ...T.pullBack)); s = lerp(1.08, .86, u); cy = lerp(540, 600, u); }
  const paper = cam(L, s, 960, cy);
  const sink = seg(t, 2.0, T.boatGone);
  roughSea(L.ink, t, { amp: 1 - eio(seg(t, T.crash, T.crash + 1)), ink: 1 - ss(seg(t, T.crash, T.crash + 1.3)),
    after: k => { if (k === 3 && sink < 1) boat(L.ink, 1180 - t * 30, 505 + Math.sin(t * 3.1) * 22 + sink * sink * 140, 1.9, 1 - sink * sink, Math.sin(t * 2.7) * .24 + sink * .5); } });
  const calm = ss(seg(t, T.crash + .5, T.crash + 1.5));
  calmSea(L.ink, { am: calm, horizon: 560, depth: 200 });
  shore(L, calm);
  if (t >= T.stroke[0]) scholar(L.ink, 'stand', { ...FIG, hat: 'cap', seed: 11, spineP: eio(seg(t, ...T.stroke)), p: seg(t, ...T.body), boil: boilOf(t) });
  const storm = 1 - seg(t, T.crash - .3, T.crash + .3);
  return { paper, bleed: 6, rim: .85, shake: [Math.sin(t * 13) * 2.5 * storm, Math.cos(t * 11) * 2 * storm] };
}

// ---------------------------------------------------------------- 3 the cell
export function sceneSong(L, t) {
  const paper = cam(L, lerp(1, 1.05, eio(seg(t, ...SHOT.song))), 960, 560);
  const c = L.cw, wall = ss(seg(t, ...T.walls));
  if (wall > 0) {
    mass(c, [[-40, -40], [1960, -40], [1960, 884], [-40, 884]], .36 * wall, 8, 21, [300, 0, 1500, 884, 1.3, .25]);
    mass(c, [[-40, -40], [300, -40], [270, 900], [-40, 960]], .52 * wall, 6, 22, [0, 0, 0, 960, 1, .7]);
    mass(c, [[1790, -40], [1960, -40], [1960, 960], [1810, 900]], .46 * wall, 6, 23, [0, 0, 0, 960, 1, .7]);
    c.save(); c.globalCompositeOperation = 'destination-out';   // the window, and the light it lets fall: ink lifted off the wall
    mass(c, [[690, 150], [830, 146], [834, 300], [688, 304]], 1, 3, 24);
    mass(c, [[688, 300], [834, 300], [1150, 884], [790, 884]], .6, 10, 25, [0, 300, 0, 884, 1, .3]);
    c.restore();
    draw(L.ink, stroke([[-40, 886], [700, 881], [1960, 887]], { w: 3, tone: .5, dry: .65, wet: .2, prof: 'even', seed: 26 }), wall, wall);
    draw(L.ink, stroke([[292, -30], [284, 420], [276, 900]], { w: 46, tone: .8, darkDir: [-1, 0], side: .9, brWet: true, body: .3, dry: .5, wet: .8, prof: 'robe', seed: 27 }), wall, wall);
    draw(L.ink, stroke([[1800, -30], [1806, 420], [1814, 900]], { w: 40, tone: .74, darkDir: [1, 0], side: .9, brWet: true, body: .3, dry: .55, wet: .8, prof: 'robe', seed: 28 }), wall, wall);
    const R = mulberry(29);
    for (let r = 0; r < 7; r++) for (let j = 0; j < 4; j++) { const y = 70 + r * 108 + (R() - .5) * 10, x = 360 + j * 360 + (r % 2) * 180 + R() * 60;   // stone courses on the far wall
      if (x > 640 && x < 900 && y < 340) continue;
      draw(L.ink, stroke([[x, y], [x + 120 + R() * 80, y + (R() - .5) * 6]], { w: 3, tone: .45, dry: .8, wet: .1, prof: 'tip', seed: 200 + r * 10 + j }), wall, wall * .7); }
  }
  T.bars.forEach((tb, i) => draw(L.ink, stroke([[707 + i * 36, 146], [709 + i * 36, 303]], { w: 9, tone: TONE.jiao, dry: .45, wet: .2, prof: 'even', seed: 30 + i }), eio(seg(t, tb, tb + .25))));
  scholar(L.ink, 'stand', { x: 1000, y: 900, s: 3.6, hat: 'cap', seed: 11, boil: boilOf(t) });
  return { paper, bleed: 7, rim: .9 };
}

// ---------------------------------------------------------------- 4 into the mountains
const PATH = [[620, 1075], [800, 1040], [900, 985], [1050, 905], [1180, 800], [1320, 700]];
const along = (P, u) => { const n = P.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; return [lerp(P[k][0], P[k + 1][0], f), lerp(P[k][1], P[k + 1][1], f)]; };
const CROWD = (() => { const R = mulberry(71), o = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 6 + r; i++) o.push({ x: 60 + r * 150 + i * 78 + R() * 18, y: 1235 + r * 110 - i * 9, s: .44 + r * .06, ph: R() * 4, seed: 80 + r * 10 + i }); return o; })();
export function sceneYuan(L, t) {
  const paper = cam(L, 1, 960, lerp(540, 1040, eio(seg(t, ...T.tilt))));
  L.cw.drawImage(MT.yuanFar, 0, 0); L.cw.drawImage(MT.yuanMid, 0, 0); L.cw.drawImage(MT.yuanNear, 0, 0);
  cun(L.ink, { x0: 0, x1: 1150, ridge: MT.yuanMidR, tone: .3, seed: 7, cun: .8, moss: 1 });
  cun(L.ink, { x0: 650, x1: 1920, ridge: MT.yuanNearR, tone: .34, seed: 13, cun: 1.1, moss: 1.6 });
  pine(L.ink, 1390, 650, .34, 5, t, .3);
  for (let i = 0; i < PATH.length - 1; i++) draw(L.ink, stroke([PATH[i], PATH[i + 1]], { w: 4, tone: .38, dry: .75, wet: .1, prof: 'tip', seed: 90 + i }), 1, .8);
  draw(L.ink, stroke([[-40, 1180], [500, 1150], [700, 1090]], { w: 4, tone: .35, dry: .75, prof: 'tip', seed: 99 }), 1, .7);   // the road on the plain
  // one man walks up the path into the mist; the step drawings change twice a step
  const u = seg(t, ...T.walk), p = along(PATH, u), am = 1 - seg(t, T.walk[1] - .2, T.walk[1] + .5);
  scholar(L.ink, Math.floor(t * 4) % 2 ? 'walkB' : 'walkA', { x: p[0], y: p[1], s: .72, seed: 3, am, boil: boilOf(t) });
  // the others, on the plain below, all walking the same way
  for (const f of CROWD) scholar(L.ink, Math.floor(t * 3 + f.ph) % 2 ? 'walkB' : 'walkA', { x: f.x + (t - 14.6) * 11, y: f.y, s: f.s, seed: f.seed, am: .9 });
  return { paper, bleed: 5, rim: .8 };
}

// ---------------------------------------------------------------- 5 the handscroll: one river, two banks (panned right → left)
const YA = [
  { k: 'rock', x: 3050, y: 905, s: .9, seed: 5 }, { k: 'rock', x: 3480, y: 925, s: 1.1, seed: 6 }, { k: 'rock', x: 3920, y: 910, s: .8, seed: 7 },
  { k: 'tree', x: 3200, y: 895, s: .85, seed: 1 }, { k: 'tree', x: 3315, y: 905, s: .72, seed: 2 }, { k: 'tree', x: 3410, y: 885, s: .95, seed: 3 },
  { k: 'pav', x: 3700, y: 890, s: .9 }, { k: 'reeds', x: 2860, y: 960 },
  { k: 'tree', x: 700, y: 605, s: .26, seed: 8 }, { k: 'tree', x: 860, y: 598, s: .22, seed: 9 },
];
const yaCx = t => lerp(3260, 1180, ss(seg(t, ...T.pan)));
export function sceneYa(L, t) {
  const cx = yaCx(t), paper = cam(L, 1, cx, 540);
  L.cw.drawImage(MT.yaFar, 0, 0);
  cun(L.ink, { x0: 100, x1: 1500, ridge: MT.yaFarR, tone: .18, seed: 11, cun: .7, moss: .8, cunLen: .6, cunW: .7 });
  calmSea(L.ink, { horizon: 640, depth: 230, x0: 1250, span: 1500, n: 7, seed: 9 });
  draw(L.ink, stroke([[2700, 930], [3300, 918], [4300, 926]], { w: 3, tone: .5, dry: .65, wet: .2, prof: 'tip', seed: 63 }), 1, .9);   // near bank line
  for (const e of YA) {
    const sx = e.x - (cx - SW / 2), p = clamp((sx + 150) / 550);   // painted in as it comes into the frame from the left
    if (p <= 0 || sx > 2400) continue;
    if (e.k === 'rock') rock(L.ink, e.x, e.y, e.s, e.seed, p);
    else if (e.k === 'tree') sparseTree(L.ink, e.x, e.y, e.s, e.seed, p);
    else if (e.k === 'pav') pavilion(L.ink, e.x, e.y, e.s, p);
    else for (let i = 0; i < 5; i++) reed(L.ink, e.x + i * 34, e.y, 90 + i * 14, 1, 40 + i, -.25 + i * .08, .7);
  }
  return { paper, bleed: 6, rim: .85 };
}

// ---------------------------------------------------------------- 6 silence: one drop of ink falls into the empty river
const DROP = [1700, 760];   // world, on the water; on screen at (1480, 760) once the pan has stopped
export function sceneHush(L, t) {
  const o = sceneYa(L, T.pan[1]);
  if (t < T.drop) { const u = seg(t, T.drop - .32, T.drop); if (u > 0) blot(L.cw, DROP[0], lerp(-80, DROP[1], u * u), 6, .9, 0, 1.7, 3); }
  else { const a = seg(t, T.drop, T.drop + 1.3); ripple(L.ink, DROP[0], DROP[1], 12 + 150 * eo(a), .8 * (1 - a), 4, .22, 3); blot(L.cw, DROP[0], DROP[1], 9 + 20 * eo(a), .8, 0, .5, 5); }
  return o;
}

// ---------------------------------------------------------------- 7 the seal comes down
export function sceneSeal(L, t) {
  const paper = cam(L, lerp(1, 1.06, eio(seg(t, T.bowDown[1], SHOT.seal[1]))), 960, 620);
  draw(L.ink, stroke([[-60, 930], [600, 926], [1300, 932], [1980, 928]], { w: 3, tone: .45, dry: .7, wet: .15, prof: 'even', seed: 41 }));
  for (let i = 0; i < 4; i++) draw(L.ink, stroke([[200 + i * 420, 962 + i * 10], [430 + i * 420, 959 + i * 10]], { w: 2, tone: .3, dry: .75, prof: 'tip', seed: 42 + i }));
  if (t >= T.sealFall[0]) { const u = seg(t, ...T.sealFall); imperialSeal(L.cc, 690, lerp(-760, 90, u * u), 540, 1, 17); }
  const b = eio(seg(twos(t), ...T.bowDown));
  scholar(L.ink, mixPose(POSE.stand, POSE.bowed, b), { x: 960, y: 930, s: 2.4, hat: 'cap', seed: 11, boil: boilOf(t) });
  return { paper, bleed: 6, rim: .85, shake: shakeAt(t, T.sealFall[1], 16) };
}

// ---------------------------------------------------------------- 8 the court beating
const PR = { x: 900, y: 720, s: 5.2 };
export function sceneMing(L, t) {
  const ecu = t >= T.ecu[0] && t < T.ecu[1];
  const cross = [940, 658];   // where the staff crosses the spine
  const paper = ecu ? cam(L, 3.2, 915, 664) : cam(L, lerp(1, 1.05, eio(seg(t, ...SHOT.ming))), 960, 640);
  [[790, 1.6], [850, 2], [935, 2.4], [1050, 2.8]].forEach(([y, w], i) => draw(L.ink, stroke([[-80, y], [900, y - 3], [2000, y + 2]], { w, tone: .3, dry: .78, wet: .1, prof: 'tip', seed: 70 + i }), 1, .8));
  scholar(L.ink, 'prone', { ...PR, hat: 'ming', seed: 31, spineW: 4.4, boil: ecu ? 0 : boilOf(t) });
  const p = seg(t, ...T.staff);
  if (p > 0) draw(L.ink, MT.staff, p);
  if (t >= T.staff[1]) { const R = mulberry(9); for (let i = 0; i < 8; i++) { const a = -2.6 + R() * 2.2, d = 60 + R() * 170; blot(L.cw, cross[0] + Math.cos(a) * d, cross[1] + Math.sin(a) * d * .6, 1.5 + R() * 2.5, .75, R() * 3, .7, i); } }
  return { paper, bleed: ecu ? 4 : 6, rim: .85, shake: shakeAt(t, T.staff[1], 12, .35) };
}

// ---------------------------------------------------------------- 9–11 the kneeling row; the ink dries; one man stands
const ROW = Array.from({ length: 9 }, (_, i) => ({ x: 200 + i * 260, seed: 50 + i })), ROWY = 870, ROWS = 2.9, MID = 4;
function qingCx(t) { const b = clamp(t - T.beat0, 0, 5.8), k = Math.floor(b), f = b - k; return 700 + 205 * (k + eio(f)); }
function rowCam(L, t) {
  if (t < SHOT.qing[1]) return cam(L, 1, qingCx(t), 640);
  if (t < SHOT.rise[0]) { const u = eio(seg(t, SHOT.doubt[0], SHOT.doubt[0] + 3.4)); return cam(L, lerp(1, .74, u), lerp(qingCx(SHOT.qing[1]), ROW[MID].x, u), 640); }
  return cam(L, lerp(.74, .92, eio(seg(t, ...SHOT.rise))), ROW[MID].x, 640);
}
export function sceneQing(L, t) {
  const paper = rowCam(L, t);
  draw(L.ink, stroke([[-200, ROWY + 4], [1200, ROWY], [2700, ROWY + 5]], { w: 3, tone: .45, dry: .7, wet: .15, prof: 'even', seed: 81 }));
  const dry = ss(seg(t, 50.2, 53.6)), others = 1 - .4 * ss(seg(t, 50.5, 53.8)) - .6 * ss(seg(t, T.standUp[0], T.standUp[0] + 2));
  ROW.forEach((f, i) => {
    const t0 = 43.6 + i * .55, g = eo(seg(t, t0, t0 + 2.4)), r = 16 + 60 * g;   // the ink pool under the knees spreads, then dries to a ring
    if (g > 0) blot(L.cw, f.x, ROWY + 3, r, .72 * (1 - dry) * g, 0, .22, 90 + i);
    if (dry > 0) ripple(L.ink, f.x, ROWY + 3, r, .3 * dry * g, 20 + i, .22, 2);
    if (i === MID && t >= SHOT.rise[0]) return;
    if (others > .01) scholar(L.ink, 'kneel', { x: f.x, y: ROWY, s: ROWS, hat: 'qing', queue: true, seed: f.seed, am: others, boil: boilOf(t + i) });
  });
  if (t >= SHOT.rise[0]) {   // the middle man: stands, the hat and queue fade into pale ink, bows, walks away into the paper
    const f = ROW[MID], tt = twos(t);
    let pose = mixPose(POSE.kneel, POSE.stand, eio(seg(tt, ...T.standUp)));
    const bw = Math.sin(Math.PI * seg(tt, ...T.bow)); if (bw > 0) pose = mixPose(pose, POSE.bowRep, bw);
    const w = seg(t, ...T.away), sway = Math.sin(t * 7.5) * 2.2 * (w > 0 && w < 1 ? 1 : 0);
    if (w > 0) pose = { ...pose, hemL: [pose.hemL[0] + sway * .7, pose.hemL[1]], hemR: [pose.hemR[0] + sway * .7, pose.hemR[1]] };
    scholar(L.ink, pose, { x: f.x + sway, y: ROWY - 190 * eio(w), s: lerp(ROWS, 1.7, eio(w)), hat: 'qing', queue: true, hatAm: 1 - ss(seg(t, ...T.hatGone)), seed: f.seed, boil: boilOf(t) });
  }
  return { paper, bleed: 6, rim: .85 };
}

// ---------------------------------------------------------------- 12 back to the sea; 13 the sources
const TITLE_AT = [540, 250, 96];   // centre x, top y, size (vertical cut: three lines across the sky)
export function sceneEnd(L, t) {
  const paper = cam(L, .86, 960, 600);   // the framing shot 2 ended on
  calmSea(L.ink, { horizon: 560, depth: 200 });
  shore(L);
  scholar(L.ink, 'stand', { ...FIG, hat: 'cap', seed: 11, boil: boilOf(t) });
  titleColumns(L, TITLE, ...TITLE_AT, seg(t, ...T.title));
  if (t >= T.stamp) { const c = L.cc; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); fengguSeal(c, 830, 640, 72, seg(t, T.stamp, T.stamp + .08)); c.restore(); }
  return { paper, bleed: 6, rim: .85 };
}
const CR_AT = [90, 700];
export function sceneCredits(L, t) {
  if (t < T.evaporate[1]) return { ...sceneEnd(L, t), flash: ss(seg(t, ...T.evaporate)) };   // the painting evaporates to blank paper
  cam(L, 1, 960, 540);
  creditLines(L, CREDITS, ...CR_AT, seg(t, T.credits, T.credits + .4));
  return { paper: [0, 0, 1], bleed: 5, rim: .8, fade: ss(seg(t, ...T.fadeOut)) };
}

// ---------------------------------------------------------------- dispatcher
const SCENES = [[SHOT.sea[0], sceneSea], [SHOT.song[0], sceneSong], [SHOT.yuan[0], sceneYuan], [SHOT.ya[0], sceneYa], [SHOT.hush[0], sceneHush],
  [SHOT.seal[0], sceneSeal], [SHOT.ming[0], sceneMing], [SHOT.qing[0], sceneQing], [SHOT.end[0], sceneEnd], [SHOT.credits[0], sceneCredits]];
// ink blooms: [t0, t1, from, to, centre on screen]; the next scene grows inside a spreading drop with a dark tide line
const BLOOMS = [
  [9.45, 10.25, sceneSea, sceneSong, P(960, 570)],
  [...T.bloomYuan, sceneSong, sceneYuan, P(760, 225)],
  [...T.bloomYa, sceneYuan, sceneYa, P(960, 560)],
  [...T.bloomSeal, sceneHush, sceneSeal, P(1480, 760)],
  [36.9, 37.5, sceneSeal, sceneMing, P(960, 760)],
  [43.7, 44.3, sceneMing, sceneQing, P(1254, 623)],
  [...T.bloomEnd, sceneQing, sceneEnd, P(960, 612)],
];
// vertical cut: subtitles (first baseline) and notes ([x, top y, right-aligned]) in the empty paper above or below each shot's subject
const SUB_AT = { L1: [80, 420], L2: [80, 1430], L3: [80, 1430], L4: [80, 360], L5: [80, 1430], L6: [80, 1430], L7: [80, 1430], L8: [80, 1430], L9: [80, 1430], L10: [80, 1430], L11: [80, 1430], L12: [80, 1430], L13: [80, 1430] };   // L1: the sky (the waves fill the bottom)
const NOTE_AT = { n1: [1000, 230, true], n2: [1000, 230, true], n3: [1000, 140, true], n4: [1000, 190, true], n5: [1000, 230, true], n6: [1000, 230, true], n7: [1000, 230, true] }, NOTE_SIZE = 36;

export function frame(t, A, B, TMP, op = {}) {
  let o, layers = [A];
  const bl = BLOOMS.find(b => t >= b[0] && t < b[1]);
  if (bl) {
    const oa = bl[2](A, t), ob = bl[3](B, t), u = seg(t, bl[0], bl[1]);
    o = { ...oa, paperB: ob.paper, bleedB: ob.bleed, rimB: ob.rim, trans: [bl[4][0], bl[4][1], 20 + 2300 * ss(u), 1] };
    layers = [A, B];
  } else {
    let fn = SCENES[0][1]; for (const [t0, f] of SCENES) if (t >= t0) fn = f;
    o = fn(A, t);
  }
  for (const L of layers) {
    for (const n of NOTES) { const k = env(t, n.t[0], n.t[1], .5, .5); const [nx, ny, right] = NOTE_AT[n.id]; if (k > 0) vnote(L, n.text, nx, ny, k, { size: NOTE_SIZE, right }); }
    if (!op.nosub) for (const v of VO) { const k = env(t, v.sub[0], v.sub[1], .35, .4); if (k > 0) subtitle(L, v.text, ...SUB_AT[v.id], k); }
  }
  return o;
}

// every on-screen text except the subtitles (those are checked from the .srt)
let MEAS = null;
export function texts(t) {
  const out = [], put = (id, text, b) => out.push({ id, text, x0: b[0], y0: b[1], x1: b[2], y1: b[3] });
  for (const n of NOTES) if (t > n.t[0] && t < n.t[1]) { const [nx, ny, right] = NOTE_AT[n.id]; put(n.id, n.text, noteBox(n.text, nx, ny, NOTE_SIZE, right)); }
  if (t > T.title[0] && t < T.evaporate[1]) put('title', TITLE.join(' '), titleBox(TITLE, ...TITLE_AT));
  if (t > T.credits) {
    MEAS = MEAS || document.createElement('canvas').getContext('2d');
    const L = { cw: MEAS, cd: MEAS, cc: MEAS };   // measuring only: draw calls land on a scratch canvas
    for (const b of creditLines(L, CREDITS, ...CR_AT, 1)) put(b.id, b.text, b.box);
  }
  return out;
}

// sound events for score.py and mix.py
export function events() {
  const E = [];
  for (const [id, [t0, t1]] of Object.entries(SHOT)) E.push({ type: 'sec', id, t0, t1 });
  for (const v of VO) E.push({ t: v.t, type: 'vo', id: v.id, ...(v.cut && { cut: v.cut }) });
  E.push({ type: 'amb', kind: 'storm', t0: 0, t1: T.crash + 1.2 });
  E.push({ t: T.crash, type: 'crash', gain: 1 });
  E.push({ type: 'amb', kind: 'lap', t0: T.crash + .4, t1: SHOT.song[0] + .6 });
  E.push({ t: T.stroke[0], type: 'brush', dur: T.stroke[1] - T.stroke[0], gain: 1 });
  [5.5, 5.85, 6.2].forEach(x => E.push({ t: x, type: 'brush', dur: .25, gain: .35 }));
  E.push({ type: 'amb', kind: 'stone', t0: SHOT.song[0], t1: T.bloomYuan[1] });
  E.push({ t: 12.6, type: 'drip', gain: .3 });
  T.bars.forEach(x => E.push({ t: x, type: 'brush', dur: .25, gain: .55 }));
  E.push({ type: 'amb', kind: 'wind', t0: T.bloomYuan[0], t1: T.bloomYa[1] });
  steps().forEach(x => E.push({ t: x, type: 'step', gain: .45 }));
  [16.5, 18.6].forEach(x => E.push({ t: x, type: 'cloth', gain: .25 }));
  E.push({ type: 'amb', kind: 'river', t0: T.bloomYa[0], t1: SHOT.hush[0] });
  E.push({ type: 'silence', t0: SHOT.hush[0], t1: T.sealFall[1] - .01 });
  E.push({ t: T.drop, type: 'drip', gain: 1 });
  E.push({ t: T.sealFall[1], type: 'seal', gain: 1 });
  E.push({ type: 'amb', kind: 'room', t0: T.sealFall[1], t1: T.hush2[0] });
  E.push({ type: 'silence', t0: T.hush2[0], t1: T.staff[0], near: true });
  E.push({ t: T.staff[0], type: 'swish', gain: .8 });
  E.push({ t: T.staff[1] - .02, type: 'staff', gain: 1 });
  E.push({ type: 'amb', kind: 'room', t0: T.staff[1], t1: SHOT.qing[0] + .3 });
  E.push({ type: 'amb', kind: 'hall', t0: SHOT.qing[0], t1: SHOT.rise[0] });
  ROW.forEach((f, i) => E.push({ t: 43.6 + i * .55, type: 'drip', gain: .22 }));   // ink running into each pool
  [45.3, 47.8].forEach(x => E.push({ t: x, type: 'cloth', gain: .28 }));
  beats().forEach(x => E.push({ t: x, type: 'beat' }));
  E.push({ type: 'silence', t0: SHOT.rise[0], t1: T.standUp[0], near: true });
  E.push({ t: T.standUp[0], type: 'cloth', gain: .7 });
  E.push({ t: T.bow[0], type: 'cloth', gain: .45 });
  [56.8, 57.3, 57.8, 58.3].forEach(x => E.push({ t: x, type: 'step', gain: .3 }));
  E.push({ type: 'amb', kind: 'air', t0: T.standUp[0], t1: T.bloomEnd[1] });
  E.push({ type: 'amb', kind: 'lap', t0: T.bloomEnd[0], t1: DUR });
  for (let i = 0; i < 8; i++) E.push({ t: T.title[0] + (T.title[1] - T.title[0]) * i / 8, type: 'brush', dur: .22, gain: .3 });
  E.push({ t: T.stamp, type: 'stamp', gain: 1 });
  return E;
}
