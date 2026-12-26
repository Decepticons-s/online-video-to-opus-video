// 不止一颗芯 (AI-10, tenth and last sheet of 另一颗芯, 1080×1920). The timeline, the single source of truth. 108 BPM, 4/4; everything in beats.
export const BPM = 108, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 184, DUR = T(194);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L17 as the answer.
export const VO = [
  { id: 'L1', b: 1.5, box: [60, 210] },
  { id: 'L2', b: 7.5, box: [60, 210] },
  { id: 'L3', b: 16.5, box: null },
  { id: 'L4', b: 23.5, box: [60, 210] },
  { id: 'L5', b: 32, box: [60, 210] },
  { id: 'L6', b: 39.5, box: [60, 210] },
  { id: 'L7', b: 46.5, box: [60, 210] },
  { id: 'L8', b: 58, box: [60, 210] },
  { id: 'L9', b: 65, box: [60, 210] },
  { id: 'L10', b: 74, box: [60, 210] },
  { id: 'L11', b: 88, box: [60, 210] },
  { id: 'L12', b: 98.5, box: [60, 210] },
  { id: 'L13', b: 108, box: [60, 210] },
  { id: 'L14', b: 135, box: [60, 210] },
  { id: 'L15', b: 147.5, box: [60, 210] },
  { id: 'L16', b: 156.5, box: [60, 210] },
  { id: 'L17', b: 172, box: null },
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 16], question: [16, 23], light: [23, 38.5], gulp: [38.5, 57.5], words: [57.5, 73], ways: [73, 87], print: [87, 97.5], water: [97.5, 107], power: [107, 115],
  road: [115, 131], sil1: [131, 134], cost: [134, 167.5], sil2: [167.5, 170.5], answer: [170.5, END], end: [END, 194],
};
// The answer comes out one word at a time: a word every two beats from WORD0. RUN: the light runs the whole road, LEN beats, home again.
export const WORD0 = 59, WORDN = 2, RUN = 118.5, LEN = 9;
// Hit points (beats): every one has a sound
export const HIT = {
  type: .1, send: 7, dots: 8.2, header: 16.25,
  s1: 23.2, fiber: 24, fig2: 30, hall: 30.4, wake: 31.2,
  s2: 37.2, fig3: 39, gpu: 39.2, gulp: 41.5, read: 43, mem: 46.5, wires: 49.5, wlab: 52, words: 58, one: 60.5, haul: 65.3, slow: 65.8,
  s3: 71.6, fig4: 73.6, way1: 74.3, way2: 78, way3: 81,
  s4: 85.8, fig5: 87.6, mirrors: 88, print: 91,
  s5: 96, fig6: 98, chipw: 98.5, pipe: 100, away: 102,
  s6: 106, fig7: 107.4, jag: 108, box: 109.6, flat: 110.5,
  s7: 113.6, names: 118.5, settle: 129.5,
  fig8: 135, big: 141, tv: 148, drops: 151.5, many: 158, count: 161,
  home: 170.5, answer: 172, reply: 177.6, stamp: 178.6,
};
// ——— texts on the sheet ———
export const HEADER = ['回答你一句话，', '要用几颗芯？'];
export const ANSWER = ['不是一颗，', '是一整条路。'];
export const STAMP = '送达';
export const FIXED_NOTES = ['路线是示意：各家机房用的芯片和顺序并不一样。', '0.24 瓦时是谷歌 Gemini 文字提问的中位数，2025 年 5 月，不含训练、外部网络和手机。'];
export const ASK = '明天下雨吗？', WORDS = ['会下', '雨，', '记得', '带', '伞。'];
export const LABELS = {
  fiber: '光纤', fig2: 'FIG. 2 · 机房', wait: '等着干活',
  fig3: 'FIG. 3 · 算一句话', gpu: 'GPU', read: '一口气读完', mem: '内存', wlab: '每座两千多根线', one: '一个字一个字写', slow: '慢在搬',
  fig4: 'FIG. 4 · 三条别的路', way1: '摊进芯片', way2: '不切晶圆', way3: '电流来算',
  fig5: 'FIG. 5 · 印芯片', mir: '镜子', waf: '晶圆',
  fig6: 'FIG. 6 · 带走热', hot: '发烫', cool: '散热',
  fig7: 'FIG. 7 · 抹平电', jag: '一起用电', flat: '抹平了',
  fig8: 'FIG. 8 · 一次提问', big: '0.24 瓦时', tv: '不到 9 秒电视', drops: '约 5 滴水', many: '每天 25 亿次', who: 'ChatGPT，2025 年',
};
// the names on the road, one for each earlier sheet
export const NAMES = ['光', '机房', '内存', '新路', '镜子', '水', '电'];
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '每座 HBM4 内存 2048 根数据线', src: 'JEDEC', b: 54 },
  { k: 2, text: '一次文字提问 0.24 瓦时，中位数', src: '谷歌 2025.8', b: 143 },
  { k: 3, text: '不到 9 秒电视，约 5 滴水', src: '谷歌 2025.8', b: 153 },
  { k: 4, text: 'ChatGPT 每天约 25 亿次提问', src: 'OpenAI 2025.7', b: 160 },
  { k: 5, text: '其余各站，见前九集的依据', src: 'AI-01 至 09', b: 163 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-10', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '10', refs: '参考' };
export const TITLE = '不止一颗芯';
export const REFS = ['接 AI-09《不用镜头的相机》', '另一颗芯 · 全十集 · 完', '谷歌 · OpenAI · JEDEC', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ASK, ...WORDS, ...NAMES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–−.,·：:%×÷≥≈±+=/（）()《》“”\"'²…→", ...lines.map(l => l.text)].join('');
}
