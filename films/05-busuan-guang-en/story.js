// Light That Doesn't Compute: the English cut of 不算的光 (AI-05, 1080×1920; same beat grid, score and foley as the Chinese cut).
// The timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT s).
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
  { id: 'L5', b: 24.5, box: null },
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
  fire: .5, filter: 1.25, det: 2, read: 2.5, fig1: 5.5, labIn: 4.5, labW: 5.25, labOut: 6, formula: 7.5, lights: 10.25,
  header: 12.25,
  fig2: 18, rays: 18.75, filters: 19.5, lens: 20.25, det2: 21, labIn2: 19.25, labW2: 20.5, converge: 25, sumLab: 27.25, run: 30.5, formula2: 29.5,
  strike: 36, rename: 36.5, waves: 38, lamLab: 39.5, erase: 46, prism: 46.75, outs: 47.75, dets: 48.5, prismLab: 49, answers: 50.5,
  fire2: 54, travel: 54.5, fan: 58, kick: 60, settle: 62,
  fig4: 64, pkg: 64.25, chiplets: 65.5, lmLab: 68.5,
  bar: 76.5, barLab: 80.5, shrink: 85, infLab: 85.5, twoX: 90.25, wait: 94, conv: 98.5, convLab: 102.75, flash: [100.75, 104.25],
  fig5: 110.25, chip: 110.5, modules: 113.5, traces: 114.25, fibers: 119.75, pulses: 120.5, copper: 124.5, copperLab: 123.5, cpo: 130.5, short: 136.5, nv: 137,
  crane: 142, answer: 150, stamp: 155.5,
};

// ——— texts on the sheet (English cut) ———
export const HEADER = ['Can light', 'do the math?'];
export const ANSWER = ['Yes, light can do the math.', 'Today, it carries first.'];
export const STAMP = ['CARRY', 'FIRST'];
export const FIXED_NOTES = ['Light paths, chips and the switch are schematic; values are illustrative.', 'Colors are drawn as wavelengths: the sheet has only blue and white.'];
export const LABELS = {
  fig1: 'FIG. 1 · ONE MULTIPLICATION', src: 'light source', inp: 'input · brightness 0.8', w: 'weight · transparency 0.5', out: 'result · 0.4', mul: '0.8 × 0.5 = 0.4',
  fig2: 'FIG. 2 · MULTIPLY-ADD', in2: 'input =\nbrightness', w2: 'weight =\ntransparency', lens: 'lens', det2: 'detector', sum: 'one point · brightness adds', eq: 'y = w1x1 + w2x2 + w3x3 + w4x4',
  fig3: 'FIG. 3 · MANY AT ONCE', lam1: 'four colors\nper beam', lam2: 'wavelengths 1–4', prism: 'prism · sorts by color', ans: 'four answers',
  fig4: 'FIG. 4 · PHOTONIC PROCESSOR', pkg: '6 chips · light multiplies and adds', lm: 'ran image and language models · 2025',
  bar: 'time for one job', calc: 'compute', wait: 'waiting for data', inf: 'infinitely fast, zero energy', two: 'not even 2× faster',
  d2a: 'digital', e2o: 'E/O', core: 'light', o2e: 'O/E', d2b: 'digital', conv: 'each costs energy and precision',
  fig5: 'FIG. 5 · TODAY: LIGHT CARRIES', sw: 'switch chip', mod: 'optics', copper: 'copper · tens of cm · ~22 dB', fiber: 'fiber', cpo: 'co-packaged: optics beside the chip', short: 'millimeters · ~4 dB', nv: 'Nvidia: 5× the efficiency',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'light multiplies and adds · colors in parallel', src: 'Feldmann et al. · Nature 2021', b: 41 },
  { k: 2, text: 'photonic processor ran ResNet, BERT', src: 'Lightmatter · Nature 2025', b: 68 },
  { k: 3, text: 'infinitely fast, still not 2× faster', src: 'Harris · Physics 2025', b: 90 },
  { k: 4, text: 'copper loss 22 dB to 4 dB', src: 'Nvidia GTC 2025', b: 124 },
  { k: 5, text: 'co-packaged switches in production · 5×', src: 'Nvidia 2026.5', b: 137.5 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-05', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '5', refs: 'REFERENCES' };
export const TITLE = "Light That Doesn't Compute";
export const REFS = [
  'follows AI-04 "Weights That Stay Put"',
  'after videos by Daliu Kepu · Tan Sanquan',
  'Baiyabai Talk · Lightmatter, Nature 2025',
  'picture and sound all original',
];

// Every character the page draws (kept for the font check: the Latin fonts must hold them all)
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
