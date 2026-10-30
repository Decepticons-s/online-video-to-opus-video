// 不切的晶圆 (third sheet after 另一颗芯 and 不开冰箱的厨房): the timeline, the single source of truth. 100 BPM, 4/4; everything is written in
// beats (b → b × BEAT s). Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 100, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 145, DUR = T(156);              // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px, top-left), w = wrap width, brk = break the box's line before this text.
// `with`: the next line shares this box. L3 has no box (the header lettering is its caption), nor has L23 (the answer line is).
export const VO = [
  { id: 'L1', b: 0.5, box: [70, 760] },
  { id: 'L2', b: 5.75, box: [1076, 22] },
  { id: 'L3', b: 11.5, box: null },
  { id: 'L4', b: 17, box: [1180, 60], brk: '一格' },
  { id: 'L5', b: 23.25, box: [1180, 60], brk: '大小' },
  { id: 'L6', b: 30, box: [1180, 60] },
  { id: 'L7', b: 34.75, box: [1180, 60] },
  { id: 'L8', b: 39.25, box: [1180, 60] },
  { id: 'L9', b: 47.5, box: [60, 900] },
  { id: 'L10', b: 52.25, box: [60, 900], brk: '跨过' },
  { id: 'L11', b: 58.25, box: [60, 900] },
  { id: 'L12', b: 63, box: [40, 40], with: 'L13' },
  { id: 'L13', b: 69, box: null },
  { id: 'L14', b: 74, box: [40, 40], with: 'L15' },
  { id: 'L15', b: 78.5, box: null },
  { id: 'L16', b: 93, box: [40, 40], with: 'L17' },
  { id: 'L17', b: 99, box: null },
  { id: 'L18', b: 105, box: [1060, 930], with: 'L19' },
  { id: 'L19', b: 109.75, box: null },
  { id: 'L20', b: 115.25, box: [1060, 930] },
  { id: 'L21', b: 124, box: [40, 50], brk: '自己' },
  { id: 'L22', b: 131, box: [40, 50] },
  { id: 'L23', b: 136.5, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 11], question: [11, 16.5], wafer: [16.5, 43.5], sil1: [43.5, 47], wse: [47, 62.5], detail: [62.5, 84.5], alive: [84.5, 92.5],
  sram: [92.5, 104.5], cost: [104.5, 120.5], sil2: [120.5, 123.5], pair: [123.5, 136], answer: [136, END], end: [END, 156],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  saw: 1, cut: [1.5, 2, 2.5, 3, 3.5, 4], drift: 5, cables: 6, ai02: 6.25,
  header: 11.5, waferDraw: 16.5, expose: 17.5, field: 24, defects: 30.25, bigChip: 35.25, scrap: 39.75,
  ghost: 44, erase: 47, wseDraw: 51, fields: 52.5, stitch: 54.25, whole: 58.5, gpuGhost: 58.75,
  detailOpen: 63, cmp: 64.75, drop: 69.5, spares: 74.5, defect2: 78.75, route: 80.25,
  lift: 84.5, settle: 91.25, sram: 93.5, bw: 99.25, model: 105.5, four: 108.5, section: 116, heat: 117.5,
  link: 121, prefill: 124.5, decode: 129.25, scale: 131.5, sawBack: 135.5, answer: 136.5, stamp: 142,
};
// The stepper exposes fields one at a time (the first few slowly, then fast): beat of field i
export const EXPOSE = i => HIT.expose + (i < 4 ? i : 4 + (i - 4) * .125);

// ——— texts on the sheet ———
export const HEADER = '几百颗芯片，为什么不做成一颗？';
export const ANSWER = '把核做小，芯片才能做大。';
export const STAMP = '不切';
export const FIXED_NOTES = ['图中芯片均为示意，尺寸按比例缩放。', '坏点的位置为示意。'];
export const LABELS = {
  fig1: 'FIG. 1 · 切开，再连回来', ai02: '见 AI-02 · 一个机柜 256 颗', saw: '锯片',
  fig2: 'FIG. 2 · 一张晶圆（300 mm）', field: '一次曝光', fieldW: '26 mm', fieldH: '33 mm', reticle: '一格上限 858 mm²', defect: '坏点',
  big: '大芯片', scrap: '报废', lane: '切割道',
  fig3: 'FIG. 3 · 晶圆级引擎（示意）', side: '215 mm', area: '46,225 mm² · 84 格', gpu: '最大 GPU · 814 mm²', stitch: '跨切割道连线',
  fig3a: '详图 A', gpuCore: 'GPU 一个核 ≈ 6 mm²', wseCore: '晶圆一个核 ≈ 0.05 mm²', spare: '备用核', detour: '绕行',
  sram: 'SRAM · 每核 48 KB', bw: '片上带宽 21 PB/s',
  fig4: 'FIG. 4 · 代价', model: '70B 模型 · 140 GB', wafers: '4 张 · 176 GB', act: '只传激活值',
  secB: '剖面 B–B', power: '供电（正面）', wafer: '晶圆', cold: '水冷（背面）', kw: '一台 23 kW',
  other: '别的芯片 · 读题', wse: '晶圆 · 写答案', mw: '750 MW',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '一次曝光最大 26 × 33 mm', src: 'WikiChip', b: 27 },
  { k: 2, text: '5 nm 约 0.001 缺陷/mm²', src: 'Cerebras 博客 2025.1', b: 32 },
  { k: 3, text: '84 格跨光罩边界相连', src: 'Hot Chips 2024', b: 55 },
  { k: 4, text: '核 ≈ H100 SM 的 1% · 97 万造 / 90 万用', src: 'Cerebras 博客', b: 75 },
  { k: 5, text: '44 GB SRAM · 21 PB/s', src: 'Hot Chips 2024', b: 100 },
  { k: 6, text: '70B（FP16）→ 4 张晶圆', src: '同上', b: 111 },
  { k: 7, text: 'CS-3 · 23 kW · 水冷', src: 'Cerebras 系统页', b: 117 },
  { k: 8, text: 'Trainium 预填充 + 晶圆解码', src: 'AWS 新闻稿 2026.3', b: 127 },
  { k: 9, text: 'OpenAI · 750 MW', src: 'OpenAI 官网 2026.1', b: 133 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-03', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '3', refs: '参考' };
export const TITLE = '不切的晶圆';
export const REFS = [
  '接 AI-02《不开冰箱的厨房》',
  '参考 · 硅谷101 · 最佳拍档 · 贝哥闲聊',
  '马儿聊世界 · Cerebras Hot Chips 2024',
  '画面与声音均为原创，未使用上述视频素材',
];

// Every character the page draws (fonts.sh subsets the Chinese font to these)
export function allText(lines) {
  return [HEADER, ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, '说明注事实出处0123456789FIGABHLPUWSE-–.,·：:%×+/（）()《》“”"²', ...lines.map(l => l.text)].join('');
}
