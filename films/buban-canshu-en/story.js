// Weights That Stay Put: the English, vertical (1080×1920) cut of 不搬的参数 (AI-04). The timeline, the single source of truth. 90 BPM, 4/4; everything
// is written in beats (b → b × BEAT s). Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 90, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 139, DUR = T(148);              // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px on the 1080×1920 frame, top-left), w = wrap width.
// `with`: the next line shares this box. L3 has no box (the header lettering is its caption), nor has L24 (the answer line is).
export const VO = [
  { id: 'L1', b: 1.25, box: [60, 1250], with: 'L2' },
  { id: 'L2', b: 5.5, box: null },
  { id: 'L3', b: 10.75, box: null },
  { id: 'L4', b: 15.875, box: [60, 1180], with: 'L5' },
  { id: 'L5', b: 20, box: null },
  { id: 'L6', b: 23.625, box: [60, 1180] },
  { id: 'L7', b: 29.75, box: [60, 1180] },
  { id: 'L8', b: 35.5, box: [60, 1180] },
  { id: 'L9', b: 43.5, box: [60, 1290] },
  { id: 'L10', b: 48.5, box: [60, 1250], with: 'L11' },
  { id: 'L11', b: 53.25, box: null },
  { id: 'L12', b: 58, box: [60, 210], with: 'L13' },
  { id: 'L13', b: 63, box: null },
  { id: 'L14', b: 75, box: [60, 200] },
  { id: 'L15', b: 81, box: [60, 210] },
  { id: 'L16', b: 88.75, box: [60, 200], with: 'L17' },
  { id: 'L17', b: 92, box: null },
  { id: 'L18', b: 97.25, box: [60, 210], with: 'L19' },
  { id: 'L19', b: 100.25, box: null },
  { id: 'L20', b: 105, box: [60, 1390] },
  { id: 'L21', b: 113.75, box: [60, 1130] },
  { id: 'L22', b: 119, box: [60, 1120], with: 'L23' },
  { id: 'L23', b: 123.5, box: null },
  { id: 'L24', b: 129.25, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 10.5], question: [10.5, 15.5], move: [15.5, 39.5], sil1: [39.5, 43], turn: [43, 48], xbar: [48, 67.5], alive: [67.5, 75],
  done: [75, 88], cost: [88, 110.5], sil2: [110.5, 113.5], today: [113.5, 128.5], answer: [128.5, END], end: [END, 148],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  close: .75, swing: 1, formula: 5.5, labels: 5,
  header: 10.75,
  fig2: 15.5, route: 16.5, trips: 17.5, mulBar: 23.25, dramBar: 24, perWord: 29.75, hops: [34.75, 35.5, 36.25],
  ghostX: 40.25, turn: 43, cimLab: 43.6,
  rows: 48, cols: 48.5, cells: 49.25, dacs: 50.25, meters: 50.75, cond: 51.25, gLab: 51.25,
  volts: 53.25, pulse: 54, uLab: 50.5, drip: 58.5, iLab: 60.25, merge: 63.25, sumLab: 63.5,
  fire: 67.75, pour: 68.25, kick: 72, settle: 73.25,
  outs: 73.5, ibm: 80.75, ibmLab: 81.5, ibmSave: 82,
  jitter: 88.75, wet: 92, drift: 93.5, adcs: 97.5, split: 100.25, splitLab: 101.75, chips: 105.5, chipsLab: 105.5,
  bud: 110.75, budLab: 112.5, budChip: 114.5, card: 119.25, gpu: 122.75, flow: 125,
  answer: 129.25, open: 133, stamp: 136,
};

// ——— texts on the sheet (English cut) ———
export const HEADER = ['Can we compute where', 'the weights are stored?'];
export const ANSWER = ["Don't move the weights.", 'Let the current do the math.'];
export const STAMP = ['STAY', 'PUT'];
export const FIXED_NOTES = ['Circuits, chips and the earbud are schematic; values are illustrative.', 'The crossbar is drawn 8 × 8; real arrays have hundreds of rows and columns.'];
export const LABELS = {
  fig1: 'FIG. 1 · ONE MULTIPLICATION', u: 'input U = 0.5 V', gv: 'weight G = 0.4 mS', i: 'result I = 0.2 mA', ohm: 'I = G × U', sw: 'switch',
  fig2: 'FIG. 2 · ONE TRIP, ONE MULTIPLY', mem: 'memory · weights', alu: 'multiplier', mul: 'one multiply 3.7 pJ', dram: 'one read from memory 640 pJ',
  hop1: 'AI-01', hop2: 'AI-02', hop3: 'AI-03', perWord: 'one trip per word', cim: 'in-memory computing',
  fig3: 'FIG. 3 · CROSSBAR ARRAY (SCHEMATIC)', g: 'cell conductance = weight', uRow: 'rows · input voltages', cellI: 'each cell I = G × U', sum: 'columns · currents add', sumEq: 'I = I1 + I2 + … + I8', out: "reading = a column's multiply-add",
  ibm: 'IBM test chip (schematic)', ibm2: '34 arrays · 35 M cells · 14 nm', ibm3: 'speech recognition · est. 14× saving',
  noise: 'noise', drift: 'drift', adc: 'A/D converters',
  fig4: 'FIG. 4 · THE COST', split: 'energy of one computation (some designs)', arr: 'array', conv: 'conversion: about half',
  chips: '70 B ÷ 35 M = 2,000+ chips', one: '1 chip',
  fig5: 'FIG. 5 · TODAY', bud: 'in-memory chip in an earbud', card: 'digital in-memory · writes answers', gpu: 'GPU · reads prompt',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'memory read 640 pJ · multiply 3.7 pJ (45 nm)', src: 'Horowitz 2014', b: 26 },
  { k: 2, text: 'every word written reads the weights', src: 'see AI-02', b: 31 },
  { k: 3, text: "Ohm's law multiplies · Kirchhoff's law adds", src: 'Sebastian et al. 2020', b: 58.5 },
  { k: 4, text: '35 M cells · est. 14× energy saving', src: 'IBM · Nature 2023', b: 84 },
  { k: 5, text: 'A/D conversion about half the energy', src: 'CIM survey 2024', b: 102 },
  { k: 6, text: 'in-memory chip in earbuds (THUS)', src: 'Anker 2026.5', b: 115.5 },
  { k: 7, text: 'digital in-memory compute in production', src: 'd-Matrix 2026.6', b: 121 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-04', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '4', refs: 'REFERENCES' };
export const TITLE = 'Weights That Stay Put';
export const REFS = [
  'follows AI-03 "The Uncut Wafer"',
  'after videos by Daliu Kepu · Shilicon Talk · Xinshiqi Gongyuan',
  'Yike Talks · IBM, Nature 2023',
  'picture and sound all original; no footage from these videos used',
];

// Every character the page draws (kept for the font check: the Latin fonts must hold them all)
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789FEDCBAHGJ#.', ...lines.map(l => l.text)].join('');
}
