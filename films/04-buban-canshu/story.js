// 不搬的参数 (fourth sheet after 另一颗芯, 不开冰箱的厨房 and 不切的晶圆): the timeline, the single source of truth. 90 BPM, 4/4; everything
// is written in beats (b → b × BEAT s). Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 90, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 139, DUR = T(148);              // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px, top-left), w = wrap width, brk = break the box's line before this text.
// `with`: the next line shares this box. L3 has no box (the header lettering is its caption), nor has L24 (the answer line is).
export const VO = [
  { id: 'L1', b: 1.25, box: [1000, 36], with: 'L2' },
  { id: 'L2', b: 5.5, box: null },
  { id: 'L3', b: 10.75, box: null },
  { id: 'L4', b: 15.875, box: [60, 60], with: 'L5' },
  { id: 'L5', b: 20, box: null },
  { id: 'L6', b: 23.625, box: [60, 860], brk: '比乘' },
  { id: 'L7', b: 29.75, box: [60, 60] },
  { id: 'L8', b: 35.5, box: [60, 60] },
  { id: 'L9', b: 43.5, box: [60, 60] },
  { id: 'L10', b: 48.5, box: [1040, 40], with: 'L11' },
  { id: 'L11', b: 53.25, box: null },
  { id: 'L12', b: 58.25, box: [1040, 40], with: 'L13' },
  { id: 'L13', b: 63, box: null },
  { id: 'L14', b: 75.25, box: [1040, 40], brk: '参数' },
  { id: 'L15', b: 81.5, box: [1180, 880], brk: '估算' },
  { id: 'L16', b: 88.5, box: [1060, 870], with: 'L17' },
  { id: 'L17', b: 92, box: null },
  { id: 'L18', b: 97.25, box: [60, 880], with: 'L19' },
  { id: 'L19', b: 100.25, box: null },
  { id: 'L20', b: 105.5, box: [1140, 880] },
  { id: 'L21', b: 113.75, box: [1060, 40] },
  { id: 'L22', b: 119, box: [1060, 40], with: 'L23' },
  { id: 'L23', b: 123.5, box: null },
  { id: 'L24', b: 129.25, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 10.5], question: [10.5, 15.5], move: [15.5, 39.5], sil1: [39.5, 43], turn: [43, 48], xbar: [48, 67.5], alive: [67.5, 75],
  done: [75, 88], cost: [88, 110.5], sil2: [110.5, 113.5], today: [113.5, 128.5], answer: [128.5, END], end: [END, 148],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  close: .75, swing: 1, formula: 5.5, labels: 5,
  header: 10.75,
  fig2: 15.5, route: 16.5, trips: 17.5, mulBar: 23.25, dramBar: 24, perWord: 29.75, hops: [34.75, 35.5, 36.25],
  ghostX: 40.25, turn: 43, cimLab: 43.6,
  rows: 48, cols: 48.5, cells: 49.25, dacs: 50.25, meters: 50.75, cond: 51.25, gLab: 51.25,
  volts: 53.25, pulse: 54, uLab: 50.5, drip: 58.5, iLab: 60.25, merge: 63.25, sumLab: 63.5,
  fire: 67.75, pour: 68.25, kick: 72, settle: 73.25,
  outs: 73.5, ibm: 80.75, ibmLab: 81.5, ibmSave: 82,
  jitter: 88.75, wet: 92, drift: 93.5, adcs: 97.5, split: 100.25, splitLab: 101.75, chips: 105.5, chipsLab: 105.5,
  bud: 110.75, budLab: 112.5, budChip: 114.5, card: 119.25, gpu: 122.75, flow: 125,
  answer: 129.25, open: 133, stamp: 136,
};

// ——— texts on the sheet ———
export const HEADER = '参数不搬，能不能就在存储里算？';
export const ANSWER = '参数不动，让电流来算。';
export const STAMP = '不搬';
export const FIXED_NOTES = ['图中电路、芯片和耳机均为示意，数值只为说明。', '交叉阵列画成 8 × 8，真实阵列有数百行列。'];
export const LABELS = {
  fig1: 'FIG. 1 · 一道乘法', u: '输入 U = 0.5 V', gv: '参数 G = 0.4 mS', i: '结果 I = 0.2 mA', ohm: 'I = G × U', sw: '开关',
  fig2: 'FIG. 2 · 搬一趟，算一次', mem: '存储 · 参数', alu: '计算', mul: '乘一次 3.7 pJ', dram: '从内存读一个数 640 pJ',
  hop1: 'AI-01', hop2: 'AI-02', hop3: 'AI-03', perWord: '每写一个字，搬一遍', cim: '存算一体',
  fig3: 'FIG. 3 · 交叉阵列（示意）', g: '格子的电导 = 参数', uRow: '横线 · 输入电压', cellI: '每格 I = G × U', sum: '竖线 · 电流相加', sumEq: 'I = I1 + I2 + … + I8', out: '读数 = 一列的乘加',
  ibm: 'IBM 实验芯片（示意）', ibm2: '34 块阵列 · 3500 万格 · 14 nm', ibm3: '语音识别 · 估算省电 14 倍',
  noise: '噪声', drift: '漂移', adc: '模数转换',
  fig4: 'FIG. 4 · 代价', split: '一次计算的耗电（有的设计）', arr: '阵列', conv: '模数转换 ≈ 一半',
  chips: '70B ÷ 3500 万 ≥ 2000', one: '1 块',
  fig5: 'FIG. 5 · 今天', bud: '耳机里的存算芯片', card: '数字存内计算 · 写答案', gpu: 'GPU · 读题',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '读内存 640 pJ · 乘一次 3.7 pJ（45 nm）', src: 'Horowitz 2014', b: 26 },
  { k: 2, text: '每写一个字读一遍参数', src: '见 AI-02', b: 31 },
  { k: 3, text: '欧姆定律乘 · 基尔霍夫定律加', src: 'Sebastian 等 2020', b: 58.5 },
  { k: 4, text: '3500 万格 · 估算省电 14 倍', src: 'IBM · Nature 2023', b: 84 },
  { k: 5, text: '模数转换约占一半能耗', src: '存内计算综述 2024', b: 102 },
  { k: 6, text: '耳机里的存算芯片（THUS）', src: '安克 2026.5', b: 115.5 },
  { k: 7, text: '数字存内计算量产 · 专做解码', src: 'd-Matrix 2026.6', b: 121 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-04', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '4', refs: '参考' };
export const TITLE = '不搬的参数';
export const REFS = [
  '接 AI-03《不切的晶圆》',
  '参考 · 大刘科普 · 老石谈芯 · 新石器公园',
  '一刻Talks · IBM Nature 2023',
  '画面声音均为原创，未用上述视频素材',
];

// Every character the page draws (fonts.sh subsets the Chinese font to these)
export function allText(lines) {
  return [HEADER, ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, '说明注事实出处0123456789FIGABHLPUWSEDMNRVymXIA-–.,·：:%×÷≥≈±+=/（）()《》“”"²…', ...lines.map(l => l.text)].join('');
}
