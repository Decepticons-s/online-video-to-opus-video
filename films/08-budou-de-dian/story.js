// 不抖的电 (AI-08, eighth sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 120 BPM, 4/4; everything in beats.
export const BPM = 120, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 197, DUR = T(209);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L20 as the answer.
export const VO = [
  { id: 'L1', b: 1, box: [60, 210] },
  { id: 'L2', b: 10.5, box: [60, 210] },
  { id: 'L3', b: 17, box: null },
  { id: 'L4', b: 23.5, box: [60, 210] },
  { id: 'L5', b: 31, box: [60, 210] },
  { id: 'L6', b: 39.4, box: [60, 210] },
  { id: 'L7', b: 47.9, box: [60, 210] },
  { id: 'L8', b: 73.5, box: [60, 210] },
  { id: 'L9', b: 84.5, box: [60, 210] },
  { id: 'L10', b: 93.5, box: [60, 210] },
  { id: 'L11', b: 102.3, box: [60, 210] },
  { id: 'L12', b: 112, box: [60, 210] },
  { id: 'L13', b: 117.25, box: [60, 210] },
  { id: 'L14', b: 128.75, box: [60, 210] },
  { id: 'L15', b: 139.5, box: [60, 210] },
  { id: 'L16', b: 150.25, box: [60, 210] },
  { id: 'L17', b: 158.25, box: [60, 210] },
  { id: 'L18', b: 165, box: [60, 210] },
  { id: 'L19', b: 172.75, box: [60, 210] },
  { id: 'L20', b: 185, box: null },
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 16.5], question: [16.5, 22.9], step: [22.9, 55], alive: [55, 72.5], city: [72.5, 84], grid: [84, 111.5], off: [111.5, 135],
  sil1: [135, 138.5], fix: [138.5, 180], sil2: [180, 184], answer: [184, END], end: [END, 209],
};
// The load of a training run (0–1): up on every fourth beat, down 2.6 beats later. Everything that shakes in the film shakes with this.
export const PULSE = 4;
export const load = b => { const p = ((b % PULSE) + PULSE) % PULSE, s = (x, a, c) => { const q = Math.max(0, Math.min(1, (x - a) / (c - a))); return q * q * (3 - 2 * q); }; return .16 + .84 * s(p, 0, .3) * (1 - s(p, 2.6, 2.95)) + .02 * Math.sin(b * 23) * Math.sin(b * 7.1); };
// Hit points (beats): every one has a sound
export const HIT = {
  label: 4.25, header: 16.5, fig2: 23, chips: 23.2, compute: 32, compare: 35, curve: 40, swing: 49,
  real: 56, settle: 69.5, fig3: 72.75, city: 73, flat: 75, fig4: 84.25, gen: 84.75, eq: 88.5, push: 94, pend: 101.5,
  fig5: 111.75, sites: 112, cut: 121, minus: 128.75,
  fig6: 138.75, raw: 139, burn: 142, burnLab: 143, psu: 150, cap: 153, capOn: 158, peak: 165.5, batt: 172.5,
  calm: 185, answer: 185, stamp: 191,
};
// ——— texts on the sheet ———
export const HEADER = ['电明明够用，', '还怕什么？'];
export const ANSWER = ['不怕用得多，', '就怕一起抖。'];
export const STAMP = '稳住';
export const FIXED_NOTES = ['用电曲线是示意：起落的快慢和深浅随模型、机房而变。', 'FIG. 2 的一格代表一批芯片；FIG. 4 的发电机和秋千只表示道理。'];
export const LABELS = {
  load: '用电', chips: '几万颗 AI 芯片',
  fig2: 'FIG. 2 · 齐步走', compute: '一起算', compare: '对答案', swing: '几十兆瓦',
  fig3: 'FIG. 3 · 一座城', city: '各开各的，加起来是平的',
  fig4: 'FIG. 4 · 现发现用', gen: '发电', use: '用电', eq: '每一刻都得相等', pend: '推在点子上，越晃越大',
  fig5: 'FIG. 5 · 2024 年 7 月，弗吉尼亚', minus: '−1500 兆瓦', cause: '线路故障，机房自己切到备用电源',
  fig6: 'FIG. 6 · 把它抹平', burn: '空转', peak: '高峰矮三成', grid: '电网', batt: '电池', psu: '电源', cap: '电容', chip: '芯片',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '训练时瞬间起落几十兆瓦', src: 'Llama 3 论文 2024', b: 51 },
  { k: 2, text: '起落多在每秒 0.2 到 3 次', src: '微软等 2025.8', b: 53 },
  { k: 3, text: '同时少了约 1500 兆瓦', src: '北美电力可靠性公司 2025.1', b: 129 },
  { k: 4, text: '电容占一半体积，高峰降三成', src: '英伟达 2025.7', b: 166 },
  { k: 5, text: '机房电池 2030 年或达 20 到 25 GW', src: '国际能源署', b: 174 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-08', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '8', refs: '参考' };
export const TITLE = '不抖的电';
export const REFS = ['接 AI-07《不冰的水》', '参考 · Quntao Zhou · 大刘科普', '微软 · 英伟达 · 国际能源署', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–−.,·：:%×÷≥≈±+=/（）()《》“”\"'²…→", ...lines.map(l => l.text)].join('');
}
