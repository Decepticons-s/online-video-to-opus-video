// Don't Shake the Grid: the English cut of 不抖的电 (AI-08, 1080×1920; same beat grid, score and foley). 120 BPM, 4/4; everything in beats.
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
// ——— texts on the sheet (English cut) ———
export const HEADER = ['Enough power.', "So what's wrong?"];
export const ANSWER = ["It's not how much.", "It's all at once."];
export const STAMP = ['HOLD', 'STEADY'];
export const FIXED_NOTES = ['The load curve is schematic: its speed and depth change with the model and the site.', 'In FIG. 2 one square stands for a batch of chips. The generator and the swing in FIG. 4 only show the principle.'];
export const LABELS = {
  load: 'power', chips: "tens of thousands of AI chips",
  fig2: 'FIG. 2 · IN STEP', compute: 'compute', compare: 'compare', swing: 'tens of MW',
  fig3: 'FIG. 3 · A CITY', city: 'each on its own, the sum is flat',
  fig4: 'FIG. 4 · MADE AS YOU USE IT', gen: 'made', use: 'used', eq: 'equal at every moment', pend: 'push in rhythm and it grows',
  fig5: 'FIG. 5 · VIRGINIA, JULY 2024', minus: '-1,500 MW', cause: 'a line fault: the sites went to backup power',
  fig6: 'FIG. 6 · SMOOTHING IT', burn: 'fake math', peak: 'peak down 30%', grid: 'grid', batt: 'batteries', psu: 'supply', cap: 'capacitor', chip: 'chips',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'instant swings of tens of MW in training', src: 'Llama 3 paper 2024', b: 51 },
  { k: 2, text: 'mostly 0.2 to 3 swings a second', src: 'Microsoft et al. 2025.8', b: 53 },
  { k: 3, text: 'about 1,500 MW lost at once', src: 'NERC 2025.1', b: 129 },
  { k: 4, text: 'capacitors: half the volume, peak down 30%', src: 'Nvidia 2025.7', b: 166 },
  { k: 5, text: '20-25 GW of site batteries by 2030', src: 'IEA', b: 174 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-08', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '8', refs: 'REFERENCES' };
export const TITLE = "Don't Shake the Grid";
export const REFS = ['follows AI-07 "Hot Water, Cool Chips"', 'after videos by Q. Zhou · Daliu', 'Microsoft · Nvidia · IEA', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
