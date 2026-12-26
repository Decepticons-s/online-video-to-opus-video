// 不用镜头的相机 (AI-09, ninth sheet of 另一颗芯, 1080×1920): the timeline, the single source of truth. 100 BPM, 4/4; everything in beats.
export const BPM = 100, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 170, DUR = T(180);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L18 as the answer.
export const VO = [
  { id: 'L1', b: 1.5, box: [60, 210] },
  { id: 'L2', b: 8, box: [60, 210] },
  { id: 'L3', b: 15.5, box: null },
  { id: 'L4', b: 22.75, box: [60, 210] },
  { id: 'L5', b: 30, box: [60, 210] },
  { id: 'L6', b: 36.75, box: [60, 210] },
  { id: 'L7', b: 47, box: [60, 210] },
  { id: 'L8', b: 55, box: [60, 210] },
  { id: 'L9', b: 61, box: [60, 210] },
  { id: 'L10', b: 72, box: [60, 210] },
  { id: 'L11', b: 77, box: [60, 210] },
  { id: 'L12', b: 102.75, box: [60, 210] },
  { id: 'L13', b: 108.75, box: [60, 210] },
  { id: 'L14', b: 117, box: [60, 210] },
  { id: 'L15', b: 127.5, box: [60, 210] },
  { id: 'L16', b: 139, box: [60, 210] },
  { id: 'L17', b: 148, box: [60, 210] },
  { id: 'L18', b: 159, box: null },
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 15], question: [15, 22], camera: [22, 54.5], mirrors: [54.5, 85], alive: [85, 99], sil1: [99, 102],
  lamp: [102, 127], flat: [127, 138.5], next: [138.5, 155], sil2: [155, 158], answer: [158, END], end: [END, 180],
};
// The bounces: eleven mirrors, one per beat in the light passage; what is left after k of them
export const MIRRORS = 11, KEEP = .667, RUN = 85.5;
// The lamp: one drop every two beats (slowed down some tens of thousands of times)
export const DROP = 2;
// Hit points (beats): every one has a sound
export const HIT = {
  beam: .4, glass: 4, away: 7.2, air: 10, header: 15.25,
  fig2: 22.25, mask: 22.75, lens: 25, print: 26.5, wave1: 38, wave2: 42.5, block: 49,
  fig3: 54.75, room: 55, pump: 56.5, mirrors: 61, path: 65, loss: 72.5, left: 80,
  real: 85, settle: 97.5,
  fig4: 102.25, nozzle: 103, drops: 108, rate: 111.5, laser: 116, lab1: 119, lab2: 121.8,
  fig5: 127.25, ground: 127.75, zoom: 131.3, bump: 132.8,
  fig6: 138.75, old: 139, fine: 141.5, one: 148.5,
  over: 158.25, answer: 159, stamp: 164.5,
};
// ——— texts on the sheet ———
export const HEADER = ['光穿不过玻璃，', '怎么印芯片？'];
export const ANSWER = ['穿不过去，', '就弹过去。'];
export const STAMP = '印上';
export const FIXED_NOTES = ['镜子画成 11 面，每面留下约三分之二；不同机型的面数不一样。', '锡滴的画面放慢了几万倍；两种波长按比例画。'];
export const LABELS = {
  euv: '极紫外光', glass: '玻璃', air: '空气', wafer: '晶圆',
  fig2: 'FIG. 2 · 用光印', mask: '图样', lens: '镜头', chip: '芯片', w1: '193 纳米', w2: '13.5 纳米', block: '进不去',
  fig3: 'FIG. 3 · 只有镜子', vac: '抽成真空', loss: '每弹一次，剩三分之二', left: '约 1%',
  fig4: 'FIG. 4 · 一盏灯', tin: '锡滴', rate: '每秒约 5 万颗', laser: '激光', hit1: '拍扁', hit2: '打成火球',
  fig5: 'FIG. 5 · 镜子有多平', de: '放大到德国那么大', bump: '不超过 1 毫米',
  fig6: 'FIG. 6 · 更细一代', o1: '13 纳米', o2: '8 纳米', o3: '2026 年 7 月量产', one: '只有 ASML 一家造',
};
export const SRC_HEAD = '依据';
export const SOURCES = [
  { k: 1, text: '13.5 纳米光被空气和玻璃吸收', src: 'ASML · 蔡司', b: 50 },
  { k: 2, text: '每面镜子最多反射约七成', src: '蔡司', b: 74 },
  { k: 3, text: '每秒约 5 万颗锡滴，各打两下', src: 'ASML · 通快', b: 112 },
  { k: 4, text: '放大到德国，起伏 0.1 到 1 毫米', src: '蔡司 · ASML', b: 135 },
  { k: 5, text: '新一代在英特尔进入量产', src: 'ASML 2026.7', b: 142 },
];
export const TB_FIELDS = { title: '图名', no: '图号', noV: 'AI-09', scale: '比例', scaleV: '示意', sheet: '张次', sheetV: '9', refs: '参考' };
export const TITLE = '不用镜头的相机';
export const REFS = ['接 AI-08《不抖的电》', '参考 · 科学早班机 · 52赫兹 · 股感', 'ASML · 蔡司 · 通快', '画面声音原创，未用视频素材'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, "说明注事实出处另一颗芯0123456789FIGABHLPUWSEDMNRVymXIA°C-–−.,·：:%×÷≥≈±+=/（）()《》“”\"'²…→", ...lines.map(l => l.text)].join('');
}
