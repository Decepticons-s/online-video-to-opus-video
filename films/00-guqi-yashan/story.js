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

// Narration and subtitles (the subtitle text drops the closing full stop, as inscriptions do)
// cut: [seconds into the line, film time]: the rest of the line comes in later. L1 is split in the closure before 就,
// so the wave falls between 骨气 and 就没了 instead of on them (the cut is in this recording's silence: re-voice L1 → find the gap again)
export const VO = [
  { id: 'L1', t: 0.4, cut: [2.83, 3.9], sub: [0.4, 4.6], text: '都说，崖山之后，中国人的骨气就没了' },
  { id: 'L2', t: 5.9, sub: [5.8, 9.2], text: '雅和骨气，真是元朝灭掉的吗？' },
  { id: 'L3', t: 10.5, sub: [10.4, 14.0], text: '宋朝灭亡时，文天祥宁死不屈' },
  { id: 'L4', t: 15.6, sub: [15.5, 19.7], text: '元朝亡了，很多读书人不肯做明朝的官' },
  { id: 'L5', t: 20.0, sub: [19.9, 22.0], text: '他们大多是汉人' },
  { id: 'L6', t: 23.4, sub: [23.3, 25.5], text: '文人的雅，也没断' },
  { id: 'L7', t: 25.6, sub: [25.5, 29.1], text: '元代的山水画和元曲，都是高峰' },
  { id: 'L8', t: 32.9, sub: [32.8, 36.8], text: '变了的，是读书人在皇帝面前的位置' },
  { id: 'L9', t: 39.5, sub: [39.4, 43.7], text: '明朝有廷杖，当众打大臣，重在羞辱' },
  { id: 'L10', t: 44.6, sub: [44.5, 48.6], text: '清朝奏事要跪着，旗人官员自称奴才' },
  { id: 'L11', t: 50.1, sub: [50.0, 54.5], text: '这条下坡路从哪个朝代算起，学者还在争' },
  { id: 'L12', t: 55.0, sub: [54.9, 58.1], text: '民国初年，跪拜改成了鞠躬' },
  { id: 'L13', t: 59.2, sub: [59.1, 61.6], text: '骨气没有沉在崖山' },
];

// Source notes: vertical inscriptions in the picture's empty paper (shot-relative placement lives in shots.js)
export const NOTES = [
  { id: 'n1', t: [0.9, 4.4], text: '一二七九 · 崖山' },
  { id: 'n2', t: [10.7, 14.7], text: '文天祥 · 一二八三年就义' },
  { id: 'n3', t: [16.0, 22.6], text: '伯颜子中 · 郑玉 · 王翰' },
  { id: 'n4', t: [16.4, 22.6], text: '据姚大力《面朝故国的忠诚》' },
  { id: 'n5', t: [23.8, 29.3], text: '元四家 · 元曲' },
  { id: 'n6', t: [40.4, 44.2], text: '廷杖 · 《明史·刑法志》' },
  { id: 'n7', t: [44.6, 50.3], text: '旗籍官员奏称“奴才”\n祁美琴 二〇一一' },   // \n: a second column
];

export const TITLE = ['骨气没有', '沉在崖山'];
export const SEAL_TEXT = '风骨';
export const CREDITS = [
  '参考',
  '袁腾飞 会员节目 二〇二二',
  '张鸣 随笔 · 杨锦麟 朗读 二〇二五',
  '姚大力《面朝故国的忠诚》 二〇一九',
  '画面与声音均为原创',
];

export const beats = () => Array.from({ length: T.beatN }, (_, k) => T.beat0 + k);
export const steps = () => { const o = []; for (let s = T.walk[0]; s < T.walk[1]; s += T.stepDur) o.push(+s.toFixed(3)); return o; };
