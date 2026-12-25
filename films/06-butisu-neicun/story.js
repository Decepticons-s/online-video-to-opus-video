// 不提速的内存 (AI-06, sixth sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 90 BPM, 4/4; everything in beats.
export const BPM = 90, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 157, DUR = T(166);                 // the end card starts at END

// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). `with`: the next line shares this box.
export const VO = [
  { id: 'L1', b: 1, box: [60, 210], with: 'L2' }, { id: 'L2', b: 5.75, box: null },
  { id: 'L3', b: 12, box: [60, 210] },
  { id: 'L4', b: 19, box: null },                      // lettered as the header
  { id: 'L5', b: 25, box: [60, 210], with: 'L6' }, { id: 'L6', b: 30.5, box: null },
  { id: 'L7', b: 39, box: [60, 210], with: 'L8' }, { id: 'L8', b: 44.25, box: null },
  { id: 'L9', b: 53, box: [60, 210] },
  { id: 'L10', b: 59, box: [60, 210], with: 'L11' }, { id: 'L11', b: 65.75, box: null },
  { id: 'L12', b: 71.5, box: [60, 210] },
  { id: 'L13', b: 78.5, box: [60, 210], with: 'L14' }, { id: 'L14', b: 83.5, box: null },
  { id: 'L15', b: 89, box: [60, 210] },
  { id: 'L16', b: 105.5, box: [60, 210] },
  { id: 'L17', b: 117.5, box: [60, 210] },
  { id: 'L18', b: 124, box: [60, 210], with: 'L19' }, { id: 'L19', b: 130.25, box: null },
  { id: 'L20', b: 135.5, box: [60, 210] },
  { id: 'L21', b: 149, box: null },                    // lettered as the answer
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 18], question: [18, 24], race: [24, 52], board: [52, 70.5], tower: [70.5, 88.5], alive: [88.5, 105], energy: [105, 114],
  sil1: [114, 117.25], price: [117.25, 139.5], sil2: [139.5, 142], rerun: [142, 149], answer: [149, END], end: [END, 166],
};
// Floors land one by one, faster and faster: 4 at one beat, 4 at 3/4, 4 at 1/2
export const FLOORS = Array.from({ length: 12 }, (_, k) => 88.5 + (k < 4 ? k : k < 8 ? 4 + (k - 4) * .75 : 7 + (k - 8) * .5));
// Hit points (beats): every one has a sound
export const HIT = {
  road: 12, chip1: 9, header: 18.5,
  fig1: 24.25, labL: 25, labR: 31, spdL: 39, spdR: 40.25, fill: 44.5, full: 50, sum: 47,
  fig2: 52, board: 52.25, traces: 52.75, strike: 54.75, erase: 58.5, sheet: 59.25, sheetLab: 61.5, move: 65.75, fine: 66.75, fineLab: 66.25,
  fig3: 70.5, base: 70.75, up: 73, die: 77.75, thin: 79, thinLab: 79, holes: 83.5, copper: 86,
  close: 98, pour: 98.5, kick: 100.5, settle: 104, floorsLab: 105.25, pj: 107.5,
  dimmer: 114, heat: 117.5, heatLab: 117.25,
  fig4: 123.25, w1: 123.75, w3: 126.5, capLab: 125.25, stick: 130, gone: 131.5, price: 135.5,
  empty: 139.5, rerun: 142, full2: 147.5, answer: 149, stamp: 153,
};

// ——— texts on the sheet ———
export const HEADER = ['线更慢，', '怎么送得更多？'];
export const ANSWER = ['不用跑得更快，', '把路修宽。'];
export const STAMP = '加宽';
export const FIXED_NOTES = ['图上 1 条线画的是 32 根；线数和速度的比例按标准画。', '芯片、中介层和内存楼均为示意，厚度和孔数不按比例。'];
export const LABELS = {
  fig1: 'FIG. 1 · 两条路', memL: 'GDDR7', memR: 'HBM4', nL: '32 根线', nR: '2048 根线', sL: '每根 32 Gb/s', sR: '每根 8 Gb/s', sumL: '128 GB/s', sumR: '2 TB/s', one: '图上 1 条 = 32 根', times: '16 倍', got: '收到的数据',
  fig2: 'FIG. 2 · 路修在哪', chip: '芯片', mem: '内存', board: '电路板', no: '画不下', si: '硅中介层', dense: '走线密几十倍',
  fig3: 'FIG. 3 · 内存盖成楼', up: '往上盖', thin: '几十微米', holes: '硅通孔 · 灌铜', floors: '12 层 · 36 GB', pj: '搬 1 比特：14 → 3.9 pJ', pj2: '英伟达论文 · GDDR5 比 HBM2', heat: '热，要一层层往外传',
  fig4: 'FIG. 4 · 代价', w1: '普通内存', w3: 'HBM', cap: '同样容量', wafer: '晶圆', ram: '普通内存条', price: '价格',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: 'GDDR7：32 根 × 32 Gb/s', src: '三星 2023.7', b: 39 },
  { k: 2, text: 'HBM4：2048 根 × 8 Gb/s', src: 'JEDEC JESD270-4', b: 41 },
  { k: 3, text: '每比特 14 → 3.9 pJ', src: "O'Connor 等 · MICRO 2017", b: 107 },
  { k: 4, text: '同样容量约 3 倍晶圆（HBM3E）', src: '美光', b: 126 },
  { k: 5, text: 'HBM 挤占普通内存产能', src: 'TrendForce 2026', b: 135 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-06', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '6', refs: '参考' };
export const TITLE = '不提速的内存';
export const REFS = ['接 AI-05《不算的光》', '参考 · 大刘科普 · Redknot-乔红 · OneChipTW', 'JEDEC JESD270-4 · MICRO 2017', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA-–.,·：:%×÷≥≈±+=/（）()《》“”\"'²…→", ...lines.map(l => l.text)].join('');
}
