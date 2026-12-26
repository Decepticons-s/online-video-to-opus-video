// 不冰的水 (AI-07, seventh sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 96 BPM, 3/4; everything in beats.
export const BPM = 96, BEAT = 60 / BPM, BAR = 3 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 157.5, DUR = T(167);                 // the end card starts at END

// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560).
export const VO = [
  { id: 'L1', b: 1, box: [60, 210] }, { id: 'L2', b: 9, box: [60, 210] },
  { id: 'L3', b: 15.75, box: null },                     // lettered as the header
  { id: 'L4', b: 22, box: [60, 210] }, { id: 'L5', b: 30, box: [60, 210] },
  { id: 'L6', b: 36, box: [60, 210] }, { id: 'L7', b: 43, box: [60, 210] },
  { id: 'L8', b: 51.25, box: [60, 210] }, { id: 'L9', b: 59.5, box: [60, 210] },
  { id: 'L10', b: 69, box: [60, 210] }, { id: 'L11', b: 75.25, box: [60, 210] }, { id: 'L12', b: 82.5, box: [60, 210] },
  { id: 'L13', b: 100.5, box: [60, 210] }, { id: 'L14', b: 105.75, box: [60, 210] }, { id: 'L15', b: 114.25, box: [60, 210] },
  { id: 'L16', b: 121.25, box: [60, 210] }, { id: 'L17', b: 130, box: [60, 210] },
  { id: 'L18', b: 136, box: [60, 210] },
  { id: 'L19', b: 147.5, box: null },                    // lettered as the answer
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 15], question: [15, 21], load: [21, 35.25], air: [35.25, 50.5], plate: [50.5, 68], stairs: [68, 87], alive: [87, 97],
  sil1: [97, 100], pit: [100, 121], raise: [121, 135], etch: [135, 144], sil2: [144, 147], answer: [147, END], end: [END, 167],
};
// Hit points (beats): every one has a sound
export const HIT = {
  needle: .3, bath: 3.5, chip0: 8.5, header: 15.5,
  fig2: 21.25, rack: 21.5, rackLab: 24.5, kettles: 30, kettleLab: 31.5,
  fig3: 35.5, wind: 36, airLab: 38, dots: 42.75, times: 45.5, same: 42.75,
  fig4: 50.75, chip: 51, plate: 52.5, fins: 54, plateLab: 53.5, water: 57, inLab: 59.5, outLab: 62,
  fig5: 68.25, chipStep: 69, waterStep: 71.5, outStep: 73, chipLab: 74.75, waterLab: 77, outLab2: 79,
  heatOn: 72, real: 87, kick: 90, settle: 95, old: 100.5, cold: 102, chill: 108.75, chillLab: 109.5, bar: 114.5, raise: 124, off: 126.5, hot: 130, hotEnd: 134,
  etch: 136.5, etchLab: 137, etchLab2: 137.75, answer: 147.5, stamp: 153,
};

// ——— texts on the sheet ———
export const HEADER = ['水是热的，', '怎么降温？'];
export const ANSWER = ['水不用冰，', '比芯片凉，就够。'];
export const STAMP = '够凉';
export const FIXED_NOTES = ['水壶按每只 2 千瓦算；FIG. 3 的点数按比例画，1 个点代表的热量相同。', '冷板、台阶和热的小球均为示意；芯片不标具体温度，室外按夏天 35 度画。'];
export const LABELS = {
  bath: '泡澡水', aichip: 'AI 芯片',
  fig2: 'FIG. 2 · 有多热', rack: '一柜 · 120 千瓦', kettles: '60 只电水壶',
  fig3: 'FIG. 3 · 风和水', air: '1 升空气', water: '1 升水', same: '升高同样的温度，带走的热', times: '3000 多倍',
  fig4: 'FIG. 4 · 冷板', plate: '铜冷板 · 细水道', chip: '芯片', tin: '进 45°C', tout: '出 55°C', etch: '水道刻进芯片背面', etch2: '微软 · 实验室测试',
  fig5: 'FIG. 5 · 热往低处流', s1: '芯片', s2: '水', s3: '室外', chiller: '制冷机', stuck: '热出不去', bar: '制冷用电：有的机房超过 30%',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '冷却液进 45°C、出约 55°C', src: '英伟达 2026.6', b: 60 },
  { k: 2, text: '一柜 GB200 NVL72 约 120 千瓦', src: '英伟达用户手册', b: 25 },
  { k: 3, text: '水的体积热容约为空气 3500 倍', src: '物性数据', b: 47 },
  { k: 4, text: '制冷占机房用电 7% 到 30% 以上', src: '国际能源署 2025', b: 115 },
  { k: 5, text: '芯片背面刻水道，实验室阶段', src: '微软 2025.9', b: 139 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-07', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '7', refs: '参考' };
export const TITLE = '不冰的水';
export const REFS = ['接 AI-06《不提速的内存》', '参考 · 通俗解释 · 泛科学 · 算力女粉丝', '英伟达 · 国际能源署 · 微软', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–.,·：:%×÷≥≈±+=/（）()《》“”\"'²…→", ...lines.map(l => l.text)].join('');
}
