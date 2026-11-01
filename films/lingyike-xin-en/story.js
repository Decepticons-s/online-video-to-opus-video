// The Other Chip: the English, vertical (1080×1920) cut of 另一颗芯 (AI-01). The timeline, the single source of truth. 96 BPM, 4/4; everything is written in beats (b → b × BEAT seconds).
// Read by the page (film.js), by node (fonts.sh, cues.mjs, story.mjs → story.json for score.py / mix.py).
export const BPM = 96, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const DUR = 89.0;

// Narration: id, start beat, subtitle text (digits), the note written into the 说明 column, where the NOTE box sits (screen px, top-left)
// A cue can hold two lines (L5 + L6, said with a natural pause): `with`.
export const VO = [
  { id: 'L1', b: 1, box: null },                                    // the header lettering is this line's caption
  { id: 'L2', b: 8, box: [60, 1300] },
  { id: 'L3', b: 13, box: [60, 1300] },
  { id: 'L4', b: 20.5, box: [60, 200] },
  { id: 'L5', b: 28.5, box: [60, 1300], with: 'L6' },
  { id: 'L6', b: 33, box: null },
  { id: 'L7', b: 40.5, box: [60, 1300] },
  { id: 'L8', b: 49.25, box: [60, 1300] },
  { id: 'L9', b: 54.25, box: [60, 1300] },
  { id: 'L10', b: 66, box: [60, 1300] },
  { id: 'L11', b: 72, box: [60, 1300] },
  { id: 'L12', b: 77, box: [60, 1300] },
  { id: 'L13', b: 84.5, box: [60, 1300] },
  { id: 'L14', b: 91, box: [60, 1300] },
  { id: 'L15', b: 100, box: [60, 200] },
  { id: 'L16', b: 108.5, box: [60, 1300] },
  { id: 'L18', b: 122, box: [60, 1300] },
  { id: 'L19', b: 125, box: [60, 1300] },
];

// Sections of the score and the picture (beats). `sil` = true silence (paper sounds only).
export const SEC = {
  question: [0, 7.5], kitchen: [7.5, 20], dish: [20, 28], ledger: [28, 40], months: [40, 46], sil1: [46, 49],
  array: [49, 59], alive: [59, 66], nomem: [66, 71], onething: [71, 76], today: [76, 99], other: [99, 115], sil2: [115, 118],
  answer: [118, 132], end: [132, 142.4],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  centreLine: 0, balloon: 4.5, cutA: 7.5, cutChefs: 13, menuIn: 20, flip: 22, counterDone: 25, panLedger: 27.5,
  plan1: 28, mic: 32, plan2Ghost: 35, plan2Solid: 37, twice: 38, tiltTPU: 39.5, tpuDraw: 40, monthsCount: 41, monthsDone: 44.5, musicCut: 46,
  rule: 47.5, hb1: 49, hb2: 51, hb3: 53, hb4: 55, hb5: 57, lift: 59, hb7: 61, hb8: 63, hb9: 65, hb10: 67, hb11: 69, settle: 69, hbSlow1: 71.5, bounce: 73, hbLast: 74.5,
  panRev: 76, revA: 77, revB: 84.5, revC: 91, pullTwo: 99, chain: 100, share86: 102, share14: 103, srcNote: 103.5, pushFoot: 107,
  sheets: [108.5, 109.5, 110.5, 111.5, 112.5], softLabel: 113, glideBack: 115, motif2: 118, stamp: 122, pullAll: 125, endCut: 132,
};
// Heartbeats (lub on the beat, dub an eighth later)
export const HB = [49, 51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71.5, 74.5];

// ——— texts on the sheet (English cut) ———
export const HEADER = ['Does AI really', 'need a GPU?'];
export const STAMP = ['NOT', 'NECESSARILY'];
export const FIXED_NOTES = ['Chips are schematic, not to scale.', 'No company logos or real product designs are drawn.'];
export const LABELS = {
  fig1: 'FIG. 1 · GPU', fig1cap: 'graphics processing unit', fig1a: 'FIG. 1a · THE PICTURE', mem: 'memory', memChef: 'memory (the fridge)',
  menu: 'MENU', menuRow: 'multiply-add  × +', qty: 'qty', count: '1 000 000 000 000+',
  fig2a: 'FIG. 2a · THE SUM GOOGLE DID IN 2013', mic: 'voice search|3 min / person / day', plan: 'data centers', twice: '× 2',
  fig2: 'FIG. 2 · TPU', fig2cap: 'tensor processing unit', months: '15 months', buf: 'buffer', wts: 'weights', acc: 'accumulators', ctl: 'control',
  macs: '256 × 256 = 65 536', share86: 'Nvidia 86%', share14: 'others 14%', srcNote: 'AI accelerator sales 2025, per Bloomberg Intelligence',
  soft: 'software (mostly written for GPUs)',
};
export const REV_HEAD = ['REV', 'DATE', 'DESCRIPTION', 'SOURCE'];
export const REVS = [
  { rev: 'A', date: '2025.10', text: 'Anthropic: up to 1 million TPUs', src: 'announcement' },
  { rev: 'B', date: '2025.11', text: 'Gemini 3 Pro trained on TPUs', src: 'model card' },
  { rev: 'C', date: '2026.08', text: 'Nvidia inference chip LPX shipping', src: 'press release' },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-01', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '1 / 1', refs: 'REFERENCES' };
export const TITLE = 'The Other Chip';
export const REFS = [
  'topic from Douyin henryz: "GPUs aren\'t the only choice for big models"',
  'refs · Silicon Valley 101 E228 ("chefs" image from guest Henry Zhu)',
  'Dr. J Class · Daliu Kepu · Best Partners TV',
  'picture and sound all original; no footage from these videos used',
];
export const DISHES = ['tri', 'circ', 'div', 'sqrt', 'wave', 'sq', 'minus', 'dia'];   // drawn as line work (chips.js), not glyphs
export const MAC = '×+';

// Every character the page draws (kept for the font check: the Latin fonts must hold them all)
export function allText(lines) {
  return [...HEADER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), ...REV_HEAD, ...REVS.flatMap(r => [r.rev, r.date, r.text, r.src]), NOTES_HEAD,
    ...Object.values(TB_FIELDS), TITLE, ...REFS, MAC, 'NOTE0123456789FEDCBAHGJ#.', ...lines.map(l => l.text)].join('');
}
