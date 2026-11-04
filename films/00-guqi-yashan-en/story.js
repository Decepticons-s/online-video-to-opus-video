// The single source of truth for the timeline (seconds). music/score.py and mix.py read the same numbers through events.json.
// Voice lines start at VO[i].t; their lengths come from voice/out/dur.json; subtitles hold ≥ max(1.8 s, voice + 0.6 s).
export const DUR = 70.8;

// Shots: [start, end)
export const SHOT = {
  sea: [0, 9.6],        // 1–2  the sea at Yashan, the stroke rises
  song: [9.6, 14.8],    // 3    Wen Tianxiang's cell
  yuan: [14.8, 22.8],   // 4    the loyalists walk into the mountains
  ya: [22.8, 29.6],     // 5    the handscroll: one river, two banks
  hush: [29.6, 31.8],   // 6    silence, one drop of ink
  seal: [31.8, 37.2],   // 7    the seal comes down
  ming: [37.2, 44.0],   // 8    the court beating
  qing: [44.0, 49.8],   // 9    the kneeling row
  doubt: [49.8, 54.0],  // 10   the ink dries
  rise: [54.0, 58.4],   // 11   one man stands up
  end: [58.4, 64.4],    // 12   back to the sea
  credits: [64.4, 70.8] // 13   sources
};

export const T = {
  // 1–2
  crash: 3.3,                       // waves fall flat, ink lifts off the paper
  boatGone: 2.6,
  stroke: [4.7, 5.4],               // the spine is painted bottom → top
  body: [5.4, 6.5],                 // robe wash, head, sleeves
  pullBack: [6.5, 9.6],
  // 3
  walls: [9.6, 10.3],
  bars: [10.3, 10.6, 10.9, 11.2],   // each window bar lands on a pluck
  // 4
  bloomYuan: [14.6, 15.4],
  walk: [15.2, 19.8], stepDur: .5,
  tilt: [19.2, 20.6],
  // 5
  bloomYa: [22.4, 23.2],
  pan: [22.4, 29.6],
  // 6
  drop: 30.5,                       // the drop lands
  bloomSeal: [30.5, 31.8],
  // 7
  sealFall: [31.8, 32.2],           // lands at 32.2: the first sound after the silence
  bowDown: [32.2, 32.6],
  // 8
  hush2: [37.2, 38.3],
  staff: [38.3, 38.47],             // the staff crosses the frame in four frames
  ecu: [38.9, 40.4],                // hard cut to the unbroken stroke, and back
  // 9
  beat0: 44.0, beatN: 6,            // 60 BPM: one kneeling man per beat
  // 11
  standUp: [54.5, 55.3], hatGone: [54.8, 55.8], bow: [55.9, 56.5], away: [56.7, 58.4],
  // 12
  bloomEnd: [58.0, 58.8],
  title: [59.6, 61.8],
  stamp: 62.2,
  // 13
  evaporate: [64.4, 65.0],
  credits: 65.0,
  fadeOut: [70.3, 70.8],
};

// Narration and subtitles (English cut: The Backbone Did Not Sink at Yashan)
// cut: [seconds into the line, film time]: the rest of the line comes in later. L1 is split in the closure before "gone",
// so the wave falls between "backbone was" and "gone" (the cut is in this recording's silence: re-voice L1 → find the gap again)
export const VO = [
  { id: 'L1', t: 0.4, cut: [2.735, 3.9], sub: [0.4, 4.9], text: "They say that after Yashan, China's backbone was gone." },
  { id: 'L2', t: 5.9, sub: [5.8, 9.95], text: 'Did the Yuan really end both its grace and its backbone?' },
  { id: 'L3', t: 10.5, sub: [10.4, 14.8], text: 'When the Song fell, Wen Tianxiang chose death over surrender.' },
  { id: 'L4', t: 15.6, sub: [15.5, 19.85], text: 'When the Yuan fell, many scholars refused to serve the Ming.' },
  { id: 'L5', t: 20.0, sub: [19.9, 22.3], text: 'Most of them were Han Chinese.' },
  { id: 'L6', t: 23.4, sub: [23.3, 25.7], text: "The scholars' grace lived on." },
  { id: 'L7', t: 25.8, sub: [25.75, 29.6], text: 'Yuan painting and Yuan drama were both high peaks.' },
  { id: 'L8', t: 32.9, sub: [32.8, 36.8], text: 'What changed was where scholars stood before the emperor.' },
  { id: 'L9', t: 39.5, sub: [39.4, 43.7], text: 'The Ming flogged ministers in open court, to humiliate them.' },
  { id: 'L10', t: 44.6, sub: [44.5, 49.6], text: "Qing officials reported on their knees; bannermen called themselves 'slave'." },
  { id: 'L11', t: 50.1, sub: [50.0, 54.5], text: 'Where this decline began, historians still debate.' },
  { id: 'L12', t: 55.0, sub: [54.9, 58.6], text: 'In the early Republic, kneeling gave way to bowing.' },
  { id: 'L13', t: 59.2, sub: [59.1, 61.9], text: 'The backbone did not sink at Yashan.' },
];

// Source notes: small inscriptions in the picture's empty paper (shot-relative placement lives in shots.js); '\n' starts a second line
export const NOTES = [
  { id: 'n1', t: [0.9, 4.4], text: '1279 · Yashan' },
  { id: 'n2', t: [10.7, 14.7], text: 'Wen Tianxiang\nexecuted 1283' },
  { id: 'n3', t: [16.0, 22.6], text: 'Boyan Zizhong · Zheng Yu · Wang Han' },
  { id: 'n4', t: [16.4, 22.6], text: 'after Yao Dali,\n"Loyalty to the Fallen Dynasty"' },
  { id: 'n5', t: [23.8, 29.3], text: 'the Four Yuan Masters · Yuan drama' },
  { id: 'n6', t: [40.4, 44.2], text: 'court flogging\nHistory of Ming, on punishments' },
  { id: 'n7', t: [44.6, 50.3], text: 'Banner officials wrote "your slave"\nQi Meiqin, 2011' },
];

export const TITLE = ['The Backbone', 'Did Not Sink', 'at Yashan'];
export const SEAL_TEXT = '风骨';   // the painter's seal stays as it is: a seal, not a caption
export const CREDITS = [
  'Sources',
  "Yuan Tengfei, members' Q&A, 2022",
  'Zhang Ming, essay, read by Yang Jinlin, 2025',
  'Yao Dali, "Loyalty to the Fallen Dynasty", 2019',
  'Picture and sound are original',
];

export const beats = () => Array.from({ length: T.beatN }, (_, k) => T.beat0 + k);
export const steps = () => { const o = []; for (let s = T.walk[0]; s < T.walk[1]; s += T.stepDur) o.push(+s.toFixed(3)); return o; };
