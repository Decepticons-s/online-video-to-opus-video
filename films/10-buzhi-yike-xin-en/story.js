// Not Just One Chip: the English cut of 不止一颗芯 (AI-10, 1080×1920; same beat grid, score and foley). The timeline, the single source of truth. 108 BPM, 4/4; everything in beats.
export const BPM = 108, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 184, DUR = T(194);                 // the end card starts at END
// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). L3 is lettered as the header, L17 as the answer.
export const VO = [
  { id: 'L1', b: 1.5, box: [60, 210] },
  { id: 'L2', b: 7.5, box: [60, 210] },
  { id: 'L3', b: 16.5, box: null },
  { id: 'L4', b: 23.5, box: [60, 210] },
  { id: 'L5', b: 32, box: [60, 210] },
  { id: 'L6', b: 39.5, box: [60, 210] },
  { id: 'L7', b: 46.5, box: [60, 210] },
  { id: 'L8', b: 58, box: [60, 210] },
  { id: 'L9', b: 65, box: [60, 210] },
  { id: 'L10', b: 74, box: [60, 210] },
  { id: 'L11', b: 88, box: [60, 210] },
  { id: 'L12', b: 98.5, box: [60, 210] },
  { id: 'L13', b: 108, box: [60, 210] },
  { id: 'L14', b: 135, box: [60, 210] },
  { id: 'L15', b: 147.5, box: [60, 210] },
  { id: 'L16', b: 156.5, box: [60, 210] },
  { id: 'L17', b: 172, box: null },
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 16], question: [16, 23], light: [23, 38.5], gulp: [38.5, 57.5], words: [57.5, 73], ways: [73, 87], print: [87, 97.5], water: [97.5, 107], power: [107, 115],
  road: [115, 131], sil1: [131, 134], cost: [134, 167.5], sil2: [167.5, 170.5], answer: [170.5, END], end: [END, 194],
};
// The answer comes out one word at a time: a word every two beats from WORD0. RUN: the light runs the whole road, LEN beats, home again.
export const WORD0 = 59, WORDN = 2, RUN = 118.5, LEN = 9;
// Hit points (beats): every one has a sound
export const HIT = {
  type: .1, send: 7, dots: 8.2, header: 16.25,
  s1: 23.2, fiber: 24, fig2: 30, hall: 30.4, wake: 31.2,
  s2: 37.2, fig3: 39, gpu: 39.2, gulp: 41.5, read: 43, mem: 46.5, wires: 49.5, wlab: 52, words: 58, one: 60.5, haul: 65.3, slow: 65.8,
  s3: 71.6, fig4: 73.6, way1: 74.3, way2: 78, way3: 81,
  s4: 85.8, fig5: 87.6, mirrors: 88, print: 91,
  s5: 96, fig6: 98, chipw: 98.5, pipe: 100, away: 102,
  s6: 106, fig7: 107.4, jag: 108, box: 109.6, flat: 110.5,
  s7: 113.6, names: 118.5, settle: 129.5,
  fig8: 135, big: 141, tv: 148, drops: 151.5, many: 158, count: 161,
  home: 170.5, answer: 172, reply: 177.6, stamp: 178.6,
};
// ——— texts on the sheet (English cut) ———
export const HEADER = ['One short answer.', 'How many chips?'];
export const ANSWER = ['Not one chip.', 'A whole road.'];
export const STAMP = ['ANSWER', 'SENT'];
export const FIXED_NOTES = ['The route is a sketch: every data center uses its own chips, in its own order.', '0.24 Wh is the median Gemini text prompt, May 2025. It leaves out training, outside networks and the phone.'];
export const ASK = 'Rain tomorrow?', WORDS = ['Yes.', 'Take', 'your', 'umbrella', 'along.'];
export const LABELS = {
  fiber: 'optical fiber', fig2: 'FIG. 2 · THE DATA CENTER', wait: 'waiting',
  fig3: 'FIG. 3 · ONE ANSWER', gpu: 'GPU', read: 'read in one go', mem: 'memory', wlab: '2,000+ wires each', one: 'one word at a time', slow: 'slow part: the moving',
  fig4: 'FIG. 4 · THREE OTHER WAYS', way1: 'spread out', way2: 'left uncut', way3: 'done by current',
  fig5: 'FIG. 5 · PRINTING IT', mir: 'mirrors', waf: 'wafer',
  fig6: 'FIG. 6 · HEAT OUT', hot: 'hot', cool: 'cooled',
  fig7: 'FIG. 7 · POWER', jag: 'all in step', flat: 'smooth',
  fig8: 'FIG. 8 · ONE QUESTION', big: '0.24 Wh', tv: 'under 9 s of TV', drops: 'about 5 drops', many: '2.5 billion a day', who: 'ChatGPT, 2025',
};
// the names on the road, one for each earlier sheet
export const NAMES = ['light', 'chips', 'memory', 'new ways', 'mirrors', 'water', 'power'];
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: '2,048 data wires per HBM4 stack', src: 'JEDEC', b: 54 },
  { k: 2, text: 'median text prompt: 0.24 Wh', src: 'Google 2025.8', b: 143 },
  { k: 3, text: 'under 9 s of TV, about 5 drops of water', src: 'Google 2025.8', b: 153 },
  { k: 4, text: 'about 2.5 billion ChatGPT prompts a day', src: 'OpenAI 2025.7', b: 160 },
  { k: 5, text: 'other stations: see the first nine sheets', src: 'AI-01 to 09', b: 163 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-10', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '10', refs: 'REFERENCES' };
export const TITLE = 'Not Just One Chip';
export const REFS = ['follows AI-09 "A Camera, No Lens"', 'The Other Chip · ten sheets · complete', 'Google · OpenAI · JEDEC', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ASK, ...WORDS, ...NAMES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
