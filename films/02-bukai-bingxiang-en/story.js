// The Fridge Stays Shut: the English, vertical (1080×1920) cut of 不开冰箱的厨房 (AI-02). The timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT s).
// Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 136.5, DUR = T(146.5);          // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px, top-left), w = wrap width, brk = break the box's line before this text.
// `with`: the next line shares this box.
// L1 has no box (the header lettering is its caption), nor has L22 (the answer line is).
export const VO = [
  { id: 'L1', b: .5, box: null },
  { id: 'L2', b: 7.5, box: [60, 560] },
  { id: 'L3', b: 13.75, box: [60, 560], with: 'L4' },
  { id: 'L4', b: 17.25, box: null },
  { id: 'L5', b: 23.5, box: [60, 200] },
  { id: 'L6', b: 30.25, box: [60, 1250] },
  { id: 'L7', b: 35, box: [60, 1300], with: 'L8' },
  { id: 'L8', b: 40.25, box: null },
  { id: 'L9', b: 48.25, box: [60, 1420] },
  { id: 'L10', b: 53, box: [60, 1420] },
  { id: 'L11', b: 58.25, box: [60, 1300], with: 'L12' },
  { id: 'L12', b: 64.75, box: null },
  { id: 'L13', b: 71.75, box: [60, 1400] },
  { id: 'L14', b: 76.5, box: [60, 1400] },
  { id: 'L15', b: 83, box: [60, 1400] },
  { id: 'L16', b: 94.5, box: [60, 200], with: 'L17' },
  { id: 'L17', b: 98.25, box: null },
  { id: 'L18', b: 105.25, box: [60, 180] },
  { id: 'L19', b: 112.5, box: [60, 160] },
  { id: 'L20', b: 117.75, box: [60, 160], with: 'L21' },
  { id: 'L21', b: 121.75, box: null },
  { id: 'L22', b: 128, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 7.5], kitchen: [7.5, 17.25], decode: [17.25, 34], wall: [34, 44.75], sil1: [44.75, 47.75], lpu: [47.75, 71.5],
  strip: [71.5, 88], alive: [88, 94], cost: [94, 109], sil2: [109, 112], pair: [112, 127], answer: [127, END], end: [END, 146.5],
};
// The header question pops out a token at a time (beats), like a model answering
// (English cut: one word a token; the third element breaks the line before the token)
export const HEAD_TOK = [['Why', 0], [' does', 1], [' an AI', 2.25], [' answer', 2.75], [' you', 4], ['one', 4.5, true], [' word', 5.5], [' at a', 6.25], [' time?', 7]];
// The answer line: four words in act one, each after a trip to the fridge; the rest at the end, one every half beat
// (English cut: tokens are words; the third element breaks the line before the token)
export const ANSWER_TOK = [['Often'], [" it's"], [' not'], [' the'], [' math.'], ["It's", true], [' the'], [' moving.']];
export const ANSWER = ANSWER_TOK.map(t => (t[1] ? ' ' : '') + t[0]).join('');
export const CYCLE = 5;                                          // beats per character on the GPU: pages stream 4, cook .5, pop .25 later
export const DEC0 = 17.25;                                       // the first stream of pages starts
export const ACT1 = [0, 1, 2, 3].map(i => DEC0 + 4.75 + i * CYCLE);   // pops: 22, 27, 32, 37
export const TRACE = [[DEC0, 37.5], [128, 133]];                   // the recorder runs only while the model is writing (beats)
export const FIN0 = 128.5;                                       // the rest of the line, one character every half beat
export const FINAL = ANSWER_TOK.slice(4).map((_, k) => FIN0 + k * .5);
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  kitchenDraw: 7.5, mac: 11.5, prefill: 15.5, tutti: 16.75, chartDraw: 34.5, compute: 35.25, bandwidth: 40.5, bricks: 42.25, wallLab: 43.25,
  ghost: 45.25, strike: 47.75, fig2: 49, pagesFly: 54, sram: 56.75, bar150: 59.5, bar22: 66, roll: 72, comb: 73.5, punch: 77, run: 84,
  lift: 88, settle: 93.25, close500: 94.5, gridDraw: 99, gridLab: 102.5, pile: 105.5, link: 109.25, pairLab: 113.5, gpuTag: 118.5, slide: 119,
  lpuTag: 122.5, shuttle: 122.5, glide: 126.5, stamp: 133.5,
};
export const STEP = .25;                                          // the strip advances one row per sixteenth note
export const STATIONS = 8;

// ——— texts on the sheet (English cut) ———
export const HEADER = HEAD_TOK.map(t => (t[2] ? ' ' : '') + t[0]).join('');
export const STAMP = ['MOVING'];
export const FIXED_NOTES = ['Chips are schematic, not to scale.', 'The lengths of "moving" and "math" are schematic.'];
export const LABELS = {
  fig1: "FIG. 1 · THE GPU'S KITCHEN (SEE AI-01)", fridge: 'GPU memory (the fridge)', book: 'weights', door: 'bandwidth', mac: '×+',
  carry: 'moving', calc: 'math', trace: 'words out', fig1b: 'FIG. 1b · THE MEMORY WALL', compute: 'compute ×3 / 2 yrs', bandwidth: 'bandwidth ×1.6 / 2 yrs',
  wall: 'memory wall', years: '20 years', logy: 'growth (log)', src1b: 'after Gholami et al., "AI and Memory Wall", 2024',
  fig2: 'FIG. 2 · LPU (SCHEMATIC)', sram: 'SRAM', bar150: 'LPU on-chip SRAM · 150 TB/s', bar22: 'GPU memory · 22 TB/s', mb: '500 MB',
  sched: 'beats set by the compiler', fig2a: 'FIG. 2a · ONE RACK', rack: '256 chips · 128 GB total', detail: 'A', pile: 'chat memory', pileDim: 'growing',
  gpuTag: 'reading · memory', lpuTag: 'weight-heavy math',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'decoding is limited by memory bandwidth', src: 'Nvidia tech blog 2023.11', b: 25 },
  { k: 2, text: 'compute ×3.0, bandwidth ×1.6 (per 2 years)', src: 'Gholami et al. 2024', b: 41 },
  { k: 3, text: 'LPU 500 MB SRAM · 150 TB/s', src: 'Nvidia developer blog 2026.3', b: 61 },
  { k: 4, text: 'Rubin GPU HBM4 · 22 TB/s', src: 'Nvidia developer blog', b: 67.5 },
  { k: 5, text: 'every step scheduled at compile time', src: 'Groq 2025.3', b: 79 },
  { k: 6, text: 'rack of 256 chips · 128 GB', src: 'Nvidia developer blog 2026.3', b: 101 },
  { k: 7, text: 'GPU: prefill and attention; LPU: FFN/MoE', src: 'same', b: 124 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-02', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '2', refs: 'REFERENCES' };
export const TITLE = 'The Fridge Stays Shut';
export const REFS = [
  'follows AI-01 "The Other Chip"',
  'after videos by Daliu Kepu · Silicon Valley 101 E228 · Baiyabai Talk',
  'Best Partners TV · Keji Maqianzu',
  'picture and sound all original; no footage from these videos used',
];

// Every character the page draws (kept for the font check: the Latin fonts must hold them all)
export function allText(lines) {
  return [HEADER, ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789FEDCBAHGJ#.', ...lines.map(l => l.text)].join('');
}
