// 不算的光 (fifth sheet after 另一颗芯, 不开冰箱的厨房, 不切的晶圆 and 不搬的参数; the first drawn for the phone, 1080×1920):
// the timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT s).
// Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 159.5, DUR = T(168.5);              // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px on the 1080×1920 frame, top-left; phone-safe area x 50–930, y 200–1560),
// w = wrap width. `with`: the next line shares this box. L3 has no box (the header lettering is its caption), nor has L21 (the answer is).
export const VO = [
  { id: 'L1', b: 1.5, box: [60, 210], with: 'L2' },
  { id: 'L2', b: 6, box: null },
  { id: 'L3', b: 12.25, box: null },
  { id: 'L4', b: 19, box: [60, 210], with: 'L5' },
  { id: 'L5', b: 24.25, box: null },
  { id: 'L6', b: 30.5, box: [60, 210] },
  { id: 'L7', b: 37, box: [60, 210], with: 'L8' },
  { id: 'L8', b: 42, box: null },
  { id: 'L9', b: 65, box: [60, 210] },
  { id: 'L10', b: 80.5, box: [60, 210], with: 'L11' },
  { id: 'L11', b: 84.75, box: null },
  { id: 'L12', b: 90, box: [60, 210], with: 'L13' },
  { id: 'L13', b: 93.5, box: null },
  { id: 'L14', b: 98.5, box: [60, 1340], with: 'L15' },
  { id: 'L15', b: 103.5, box: null },
  { id: 'L16', b: 113.25, box: [60, 210] },
  { id: 'L17', b: 119.75, box: [60, 210], with: 'L18' },
  { id: 'L18', b: 124, box: null },
  { id: 'L19', b: 130.25, box: [60, 210], with: 'L20' },
  { id: 'L20', b: 136.5, box: null },
  { id: 'L21', b: 150, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 12], question: [12, 18], dot: [18, 36], wdm: [36, 54], alive: [54, 64], done: [64, 76], sil1: [76, 80],
  turn: [80, 110], sil2: [110, 113], carry: [113, 142], answer: [142, END], end: [END, 168.5],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  fire: .5, filter: 1.25, det: 2, read: 2.5, fig1: 3.5, labIn: 4.5, labW: 5.25, labOut: 6, formula: 7.5, lights: 10.25,
  header: 12.25,
  fig2: 18, rays: 18.75, filters: 19.5, lens: 20.25, det2: 21, labIn2: 19.25, labW2: 20.5, converge: 25, sumLab: 27.25, run: 30.5, formula2: 29.5,
  strike: 36, rename: 36.5, waves: 38, lamLab: 39.5, erase: 46, prism: 46.75, outs: 47.75, dets: 48.5, prismLab: 49, answers: 50.5,
  fire2: 54, travel: 54.5, fan: 58, kick: 60, settle: 62,
  fig4: 64, pkg: 64.25, chiplets: 65.5, lmLab: 68.5,
  bar: 76.5, barLab: 80.5, shrink: 85, infLab: 85.5, twoX: 90.25, wait: 94, conv: 98.5, convLab: 102.75, flash: [100.75, 104.25],
  fig5: 110.25, chip: 110.5, modules: 113.5, traces: 114.25, fibers: 119.75, pulses: 120.5, copper: 124.5, copperLab: 123.5, cpo: 130.5, short: 136.5, nv: 137,
  crane: 142, answer: 150, stamp: 155.5,
};

// ——— texts on the sheet ———
export const HEADER = ['能不能，', '让光来算？'];
export const ANSWER = ['光能算；', '可今天，它先替电去搬。'];
export const STAMP = '先搬';
export const FIXED_NOTES = ['图中光路、芯片和交换机均为示意，数值只为说明。', '光的颜色画成不同的波长 λ，图纸上只有蓝白两色。'];
export const LABELS = {
  fig1: 'FIG. 1 · 一道乘法', src: '光源', inp: '输入 · 亮度 0.8', w: '参数 · 透光率 0.5', out: '结果 · 0.4', mul: '0.8 × 0.5 = 0.4',
  fig2: 'FIG. 2 · 一次乘加', in2: '输入 = 亮度', w2: '参数 = 透光率', lens: '透镜', det2: '探测器', sum: '聚到一点 · 亮度相加', eq: 'y = w1x1 + w2x2 + w3x3 + w4x4',
  fig3: 'FIG. 3 · 几道题一起算', lam1: '每束光里四种颜色', lam2: 'λ1  λ2  λ3  λ4', prism: '棱镜 · 按颜色分开', ans: '四道题的答案',
  fig4: 'FIG. 4 · 光处理器（示意）', pkg: '6 块芯片 · 光做乘加', lm: '跑通图像、语言模型 · 2025',
  bar: '一次任务的时间', calc: '算', wait: '等数据', inf: '算得无限快、一分电不花', two: '快不到 2 倍',
  d2a: '数字', e2o: '电 → 光', core: '光算', o2e: '光 → 电', d2b: '数字', conv: '每转一次：费电 · 丢精度',
  fig5: 'FIG. 5 · 今天：光去搬', sw: '交换芯片', mod: '光模块', copper: '铜线 · 几十厘米 · 约 22 dB', fiber: '光纤', cpo: '共封装：光贴到芯片旁边', short: '几毫米 · 约 4 dB', nv: '英伟达：能效高 5 倍',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '光做乘加 · 几种颜色并行', src: 'Feldmann 等 · Nature 2021', b: 41 },
  { k: 2, text: '光处理器跑通 ResNet、BERT', src: 'Lightmatter · Nature 2025', b: 68 },
  { k: 3, text: '无限快也快不到 2 倍', src: 'Harris · Physics 2025', b: 90 },
  { k: 4, text: '铜线损耗 22 dB → 4 dB', src: '英伟达 GTC 2025', b: 124 },
  { k: 5, text: '共封装交换机量产 · 能效 5 倍', src: '英伟达 2026.5', b: 137.5 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-05', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '5', refs: '参考' };
export const TITLE = '不算的光';
export const REFS = [
  '接 AI-04《不搬的参数》',
  '参考 · 大刘科普 · 谈三圈 · 白呀白Talk',
  'Lightmatter · Nature 2025',
  '画面声音原创，未用视频素材',
];

// Every character the page draws (fonts.sh subsets the Chinese font to these)
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, '说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA-–.,·：:%×÷≥≈±+=/（）()《》“”"²…λ→', ...lines.map(l => l.text)].join('');
}
