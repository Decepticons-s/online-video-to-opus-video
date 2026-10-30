// 另一颗芯: the timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT seconds).
// Read by the page (film.js), by node (fonts.sh, cues.mjs, story.mjs → story.json for score.py / mix.py).
export const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const DUR = 89.0;

// Narration: id, start beat, subtitle text (digits), the note written into the 说明 column, where the NOTE box sits (screen px, top-left)
// A cue can hold two lines (L5 + L6, said with a natural pause): `with`.
export const VO = [
  { id: 'L1', b: 1, box: null },                                    // the header lettering is this line's caption
  { id: 'L2', b: 8, box: [560, 60] },
  { id: 'L3', b: 13, box: [940, 76] },
  { id: 'L4', b: 20.5, box: [130, 36] },
  { id: 'L5', b: 28.5, box: [150, 790], with: 'L6' },
  { id: 'L6', b: 33, box: null },
  { id: 'L7', b: 40.5, box: [140, 944] },
  { id: 'L8', b: 49.25, box: [24, 22] },
  { id: 'L9', b: 54.25, box: [24, 22] },
  { id: 'L10', b: 66, box: [1426, 36], w: 320 },
  { id: 'L11', b: 72, box: [20, 40], w: 360 },
  { id: 'L12', b: 77, box: [110, 60] },
  { id: 'L13', b: 84.5, box: [110, 60] },
  { id: 'L14', b: 91, box: [110, 60] },
  { id: 'L15', b: 100, box: [1000, 84] },
  { id: 'L16', b: 108, box: [1000, 84] },
  { id: 'L18', b: 122, box: [1080, 560] },
  { id: 'L19', b: 125, box: [560, 930] },
];

// Sections of the score and the picture (beats). `sil` = true silence (paper sounds only).
export const SEC = {
  question: [0, 7.5], kitchen: [7.5, 20], dish: [20, 28], ledger: [28, 40], months: [40, 46], sil1: [46, 49],
  array: [49, 59], alive: [59, 66], nomem: [66, 71], onething: [71, 76], today: [76, 99], other: [99, 115], sil2: [115, 118],
  answer: [118, 132], end: [132, 142.4],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  centreLine: 0, balloon: 4.5, cutA: 7.5, cutChefs: 13, menuIn: 20, flip: 22, counterDone: 25, panLedger: 27.5,
  plan1: 28, mic: 32, plan2Ghost: 35, plan2Solid: 37, twice: 38, tiltTPU: 39.5, tpuDraw: 40, monthsCount: 41, monthsDone: 44.5, musicCut: 46,
  rule: 47.5, hb1: 49, hb2: 51, hb3: 53, hb4: 55, hb5: 57, lift: 59, hb7: 61, hb8: 63, hb9: 65, hb10: 67, hb11: 69, settle: 69, hbSlow1: 71.5, bounce: 73, hbLast: 74.5,
  panRev: 76, revA: 77, revB: 84.5, revC: 91, pullTwo: 99, chain: 100, share86: 102, share14: 103, srcNote: 103.5, pushFoot: 107,
  sheets: [108.5, 109.5, 110.5, 111.5, 112.5], softLabel: 113, glideBack: 115, motif2: 118, stamp: 122, pullAll: 125, endCut: 132,
};
// Heartbeats (lub on the beat, dub an eighth later)
export const HB = [49, 51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71.5, 74.5];

// ——— texts on the sheet ———
export const HEADER = '大模型，一定要用 GPU 吗？';
export const STAMP = '不一定';
export const FIXED_NOTES = ['图中芯片均为示意，不按比例。', '不画任何公司标志和真实产品外观。'];
export const LABELS = {
  fig1: 'FIG. 1 · GPU', fig1cap: '图形处理器', fig1a: 'FIG. 1a · 画面', mem: '内存', memChef: '内存（冰箱）',
  menu: '菜单', menuRow: '乘加  × +', qty: '数量', count: '1 000 000 000 000+',
  fig2a: 'FIG. 2a · 2013 年的一笔账', mic: '语音搜索 3 分钟 / 人 / 天', plan: '数据中心', twice: '× 2',
  fig2: 'FIG. 2 · TPU', fig2cap: '张量处理器', months: '15 个月', buf: '缓冲区', wts: '权重', acc: '累加器', ctl: '控制',
  macs: '256 × 256 = 65 536', share86: '英伟达 86%', share14: '其他 14%', srcNote: '2025 年 AI 加速芯片销售额，据彭博行业研究',
  soft: '软件（大多为 GPU 写的）',
};
export const REV_HEAD = ['版次', '日期', '修订内容', '依据'];
export const REVS = [
  { rev: 'A', date: '2025.10', text: 'Anthropic 最多用 100 万颗 TPU', src: '官方公告' },
  { rev: 'B', date: '2025.11', text: 'Gemini 3 Pro 用 TPU 训练', src: '模型卡' },
  { rev: 'C', date: '2026.08', text: '英伟达推理芯片 LPX 量产', src: '新闻稿' },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-01', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '1 / 1', refs: '参考' };
export const TITLE = '另一颗芯';
export const REFS = [
  '选题参考 · 抖音 henryz《gpu 不是大模型的唯一选择》',
  '参考 · 硅谷101 E228（“大厨”比喻出自嘉宾 Henry Zhu）',
  '曲博科技教室 · 大刘科普 · 最佳拍档',
  '画面与声音均为原创，未使用上述视频素材',
];
export const DISHES = ['tri', 'circ', 'div', 'sqrt', 'wave', 'sq', 'minus', 'dia'];   // drawn as line work (chips.js), not glyphs
export const MAC = '×+';

// Every character the page draws (fonts.sh subsets the Chinese font to these)
export function allText(lines) {
  return [HEADER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), ...REV_HEAD, ...REVS.flatMap(r => [r.rev, r.date, r.text, r.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, MAC, '说明注0123456789FIGTPUA-.,·：:%×+（）()《》“”', ...lines.map(l => l.text)].join('');
}
