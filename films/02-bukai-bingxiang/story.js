// 不开冰箱的厨房 (second sheet after 另一颗芯): the timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT s).
// Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 136.5, DUR = T(146.5);          // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px, top-left), w = wrap width, brk = break the box's line before this text.
// `with`: the next line shares this box.
// L1 has no box (the header lettering is its caption), nor has L22 (the answer line is).
export const VO = [
  { id: 'L1', b: .5, box: null },
  { id: 'L2', b: 7.5, box: [1010, 400] },
  { id: 'L3', b: 13.75, box: [1010, 400], with: 'L4' },
  { id: 'L4', b: 17.25, box: null },
  { id: 'L5', b: 23.5, box: [940, 20] },
  { id: 'L6', b: 30.25, box: [820, 24] },
  { id: 'L7', b: 35, box: [300, 120], with: 'L8' },
  { id: 'L8', b: 40.25, box: null },
  { id: 'L9', b: 48.25, box: [560, 40] },
  { id: 'L10', b: 53, box: [560, 40] },
  { id: 'L11', b: 58.25, box: [560, 40], with: 'L12' },
  { id: 'L12', b: 64.75, box: null },
  { id: 'L13', b: 71.75, box: [24, 24], brk: '提前' },
  { id: 'L14', b: 76.5, box: [24, 24], brk: '都由' },
  { id: 'L15', b: 83, box: [24, 24], brk: '也就' },
  { id: 'L16', b: 94.5, box: [20, 170], with: 'L17', brk: '大模型' },
  { id: 'L17', b: 98.25, box: null },
  { id: 'L18', b: 105.25, box: [20, 170] },
  { id: 'L19', b: 112.5, box: [40, 850] },
  { id: 'L20', b: 117.75, box: [40, 850], with: 'L21' },
  { id: 'L21', b: 121.75, box: null },
  { id: 'L22', b: 128, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 7.5], kitchen: [7.5, 17.25], decode: [17.25, 34], wall: [34, 44.75], sil1: [44.75, 47.75], lpu: [47.75, 71.5],
  strip: [71.5, 88], alive: [88, 94], cost: [94, 109], sil2: [109, 112], pair: [112, 127], answer: [127, END], end: [END, 146.5],
};
// The header question pops out a token at a time (beats), like a model answering
export const HEAD_TOK = [['大模型', 0], ['回答', 1], ['你，', 2.25], ['为什么', 2.75], ['一个', 4], ['字', 4.5], ['一个', 5.5], ['字地', 6.25], ['蹦？', 7]];
// The answer line: four characters in act one, each after a trip to the fridge; the rest at the end, one every half beat
export const ANSWER = '卡住大模型的，常常不是算，是搬。';
export const CYCLE = 5;                                          // beats per character on the GPU: pages stream 4, cook .5, pop .25 later
export const DEC0 = 17.25;                                       // the first stream of pages starts
export const ACT1 = [0, 1, 2, 3].map(i => DEC0 + 4.75 + i * CYCLE);   // pops: 22, 27, 32, 37
export const TRACE = [[DEC0, 37.5], [128, 133]];                   // the recorder runs only while the model is writing (beats)
export const FIN0 = 128.5;                                       // the rest of the line, one character every half beat
export const FINAL = (() => { const o = []; let k = 0; for (let i = 4; i < ANSWER.length; i++) { if ('，。'.includes(ANSWER[i])) { o.push(o[o.length - 1]); continue; } o.push(FIN0 + k * .5); k++; } return o; })();
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  kitchenDraw: 7.5, mac: 11.5, prefill: 15.5, tutti: 16.75, chartDraw: 34.5, compute: 35.25, bandwidth: 40.5, bricks: 42.25, wallLab: 43.25,
  ghost: 45.25, strike: 47.75, fig2: 49, pagesFly: 54, sram: 56.75, bar150: 59.5, bar22: 66, roll: 72, comb: 73.5, punch: 77, run: 84,
  lift: 88, settle: 93.25, close500: 94.5, gridDraw: 99, gridLab: 102.5, pile: 105.5, link: 109.25, pairLab: 113.5, gpuTag: 118.5, slide: 119,
  lpuTag: 122.5, shuttle: 122.5, glide: 126.5, stamp: 133.5,
};
export const STEP = .25;                                          // the strip advances one row per sixteenth note
export const STATIONS = 8;

// ——— texts on the sheet ———
export const HEADER = HEAD_TOK.map(t => t[0]).join('');
export const STAMP = '搬';
export const FIXED_NOTES = ['图中芯片均为示意，不按比例。', '"搬"与"算"的长短为示意。'];
export const LABELS = {
  fig1: 'FIG. 1 · GPU 的厨房（见 AI-01）', fridge: '显存（冰箱）', book: '参数', door: '带宽', mac: '×+',
  carry: '搬', calc: '算', trace: '出字', fig1b: 'FIG. 1b · 内存墙', compute: '算力 ×3 / 两年', bandwidth: '带宽 ×1.6 / 两年',
  wall: '内存墙', years: '20 年', logy: '增长（对数）', src1b: '据 Gholami 等《AI and Memory Wall》，2024',
  fig2: 'FIG. 2 · LPU（示意）', sram: 'SRAM', bar150: 'LPU 片上 SRAM · 150 TB/s', bar22: 'GPU 显存 · 22 TB/s', mb: '500 MB',
  sched: '编译器排好的节拍', fig2a: 'FIG. 2a · 一个机柜', rack: '256 颗 · 合计 128 GB', detail: 'A', pile: '对话记忆', pileDim: '越聊越长',
  gpuTag: '读题 · 记忆', lpuTag: '参数最多的计算',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '解码受内存带宽限制', src: '英伟达技术博客 2023.11', b: 25 },
  { k: 2, text: '算力 ×3.0、带宽 ×1.6（每两年）', src: 'Gholami 等 2024', b: 41 },
  { k: 3, text: 'LPU 500 MB SRAM · 150 TB/s', src: '英伟达开发者博客 2026.3', b: 61 },
  { k: 4, text: 'Rubin GPU HBM4 · 22 TB/s', src: '英伟达开发者博客', b: 67.5 },
  { k: 5, text: '编译时静态排定每一步', src: 'Groq 官网 2025.3', b: 79 },
  { k: 6, text: '机柜 256 颗 · 128 GB', src: '英伟达开发者博客 2026.3', b: 101 },
  { k: 7, text: 'GPU 管预填充和注意力，LPU 管 FFN/MoE', src: '同上', b: 124 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-02', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '2', refs: '参考' };
export const TITLE = '不开冰箱的厨房';
export const REFS = [
  '接 AI-01《另一颗芯》',
  '参考 · 大刘科普 · 硅谷101 E228 · 白呀白Talk',
  '最佳拍档 · 科技马前卒',
  '画面与声音均为原创，未使用上述视频素材',
];

// Every character the page draws (fonts.sh subsets the Chinese font to these)
export function allText(lines) {
  return [HEADER, ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, '说明注0123456789FIGLPUAB-.,·：:%×+/（）()《》“”"', ...lines.map(l => l.text)].join('');
}
