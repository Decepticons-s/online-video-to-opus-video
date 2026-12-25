// Wider, Not Faster: the English cut of 不提速的内存 (AI-06, 1080×1920; same beat grid, score and foley). 90 BPM, 4/4; everything in beats.
export const BPM = 90, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 157, DUR = T(166);                 // the end card starts at END

// Narration: id, start beat, NOTE box position (screen px, phone-safe area x 50–930, y 200–1560). `with`: the next line shares this box.
export const VO = [
  { id: 'L1', b: 1, box: [60, 210], with: 'L2' }, { id: 'L2', b: 5.75, box: null },
  { id: 'L3', b: 12, box: [60, 210] },
  { id: 'L4', b: 19, box: null },                      // lettered as the header
  { id: 'L5', b: 25, box: [60, 210], with: 'L6' }, { id: 'L6', b: 30.5, box: null },
  { id: 'L7', b: 39, box: [60, 210], with: 'L8' }, { id: 'L8', b: 44.25, box: null },
  { id: 'L9', b: 53, box: [60, 210] },
  { id: 'L10', b: 59, box: [60, 210], with: 'L11' }, { id: 'L11', b: 65.75, box: null },
  { id: 'L12', b: 71.5, box: [60, 210] },
  { id: 'L13', b: 78.5, box: [60, 210], with: 'L14' }, { id: 'L14', b: 83.5, box: null },
  { id: 'L15', b: 89, box: [60, 210] },
  { id: 'L16', b: 105.5, box: [60, 210] },
  { id: 'L17', b: 117.5, box: [60, 210] },
  { id: 'L18', b: 124, box: [60, 210], with: 'L19' }, { id: 'L19', b: 130.25, box: null },
  { id: 'L20', b: 135.5, box: [60, 210] },
  { id: 'L21', b: 149, box: null },                    // lettered as the answer
];
// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 18], question: [18, 24], race: [24, 52], board: [52, 70.5], tower: [70.5, 88.5], alive: [88.5, 105], energy: [105, 114],
  sil1: [114, 117.25], price: [117.25, 139.5], sil2: [139.5, 142], rerun: [142, 149], answer: [149, END], end: [END, 166],
};
// Floors land one by one, faster and faster: 4 at one beat, 4 at 3/4, 4 at 1/2
export const FLOORS = Array.from({ length: 12 }, (_, k) => 88.5 + (k < 4 ? k : k < 8 ? 4 + (k - 4) * .75 : 7 + (k - 8) * .5));
// Hit points (beats): every one has a sound
export const HIT = {
  road: 12, chip1: 9, header: 18.5,
  fig1: 24.25, labL: 25, labR: 31, spdL: 39, spdR: 40.25, fill: 44.5, full: 50, sum: 47,
  fig2: 52, board: 52.25, traces: 52.75, strike: 54.75, erase: 58.5, sheet: 59.25, sheetLab: 61.5, move: 65.75, fine: 66.75, fineLab: 66.25,
  fig3: 70.5, base: 70.75, up: 73, die: 77.75, thin: 79, thinLab: 79, holes: 83.5, copper: 86,
  close: 98, pour: 98.5, kick: 100.5, settle: 104, floorsLab: 105.25, pj: 107.5,
  dimmer: 114, heat: 117.5, heatLab: 117.25,
  fig4: 123.25, w1: 123.75, w3: 126.5, capLab: 125.25, stick: 130, gone: 131.5, price: 135.5,
  empty: 139.5, rerun: 142, full2: 147.5, answer: 149, stamp: 153,
};

// ——— texts on the sheet (English cut) ———
export const HEADER = ['Slower wires.', 'Why more data?'];
export const ANSWER = ["It doesn't run faster.", 'It runs wider.'];
export const STAMP = ['GO', 'WIDER'];
export const FIXED_NOTES = ['One line on the sheet stands for 32 wires; wire counts and speeds are to scale.', 'Chips, interposer and tower are schematic; thickness and holes are not to scale.'];
export const LABELS = {
  fig1: 'FIG. 1 · TWO ROADS', memL: 'GDDR7', memR: 'HBM4', nL: '32 wires', nR: '2,048 wires', sL: '32 Gb/s each', sR: '8 Gb/s each', sumL: '128 GB/s', sumR: '2 TB/s', one: '1 line here = 32 wires', times: '16×', got: 'data received',
  fig2: 'FIG. 2 · WHERE THE ROAD GOES', chip: 'chip', mem: 'memory', board: 'circuit board', no: "doesn't fit", si: 'silicon interposer', dense: 'wires far denser',
  fig3: 'FIG. 3 · THE TOWER', up: 'build up', thin: 'tens of microns', holes: 'through-silicon vias · copper', floors: '12 floors · 36 GB', pj: 'per bit: 14 to 3.9 pJ', pj2: 'Nvidia paper · GDDR5 vs HBM2', heat: 'heat leaves floor by floor',
  fig4: 'FIG. 4 · THE PRICE', w1: 'ordinary memory', w3: 'HBM', cap: 'same capacity', wafer: 'wafers', ram: 'ordinary RAM', price: 'price',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'GDDR7: 32 wires × 32 Gb/s', src: 'Samsung 2023.7', b: 39 },
  { k: 2, text: 'HBM4: 2,048 wires × 8 Gb/s', src: 'JEDEC JESD270-4', b: 41 },
  { k: 3, text: '14 to 3.9 pJ per bit', src: "O'Connor et al. · MICRO 2017", b: 107 },
  { k: 4, text: 'about 3× the wafers (HBM3E)', src: 'Micron', b: 126 },
  { k: 5, text: 'HBM crowds out ordinary DRAM', src: 'TrendForce 2026', b: 135 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-06', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '6', refs: 'REFERENCES' };
export const TITLE = 'Wider, Not Faster';
export const REFS = ['follows AI-05 "Light That Doesn\'t Compute"', 'after videos by Daliu Kepu · Redknot · OneChipTW', 'JEDEC JESD270-4 · MICRO 2017', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
