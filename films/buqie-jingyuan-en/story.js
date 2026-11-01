// The Uncut Wafer: the English, vertical (1080×1920) cut of 不切的晶圆 (AI-03). The timeline, the single source of truth. 100 BPM, 4/4; everything is written in
// beats (b → b × BEAT s). Read by the page (film.js) and by node (fonts.sh, tools/story.mjs → story.json for score.py / mix.py).
export const BPM = 100, BEAT = 60 / BPM, BAR = 4 * BEAT;
export const T = b => +(b * BEAT).toFixed(4);
export const END = 145, DUR = T(156);              // the end card starts at END

// Narration: id, start beat, where the NOTE box sits (screen px on the 1080×1920 frame, top-left), w = wrap width.
// `with`: the next line shares this box. L3 has no box (the header lettering is its caption), nor has L23 (the answer line is).
export const VO = [
  { id: 'L1', b: 0.5, box: [60, 1340] },
  { id: 'L2', b: 5.75, box: [60, 1340] },
  { id: 'L3', b: 11.5, box: null },
  { id: 'L4', b: 17, box: [60, 1200] },
  { id: 'L5', b: 23.25, box: [60, 1200] },
  { id: 'L6', b: 30, box: [60, 1200] },
  { id: 'L7', b: 34.75, box: [60, 1200] },
  { id: 'L8', b: 39.25, box: [60, 1200] },
  { id: 'L9', b: 47.5, box: [60, 1380] },
  { id: 'L10', b: 52.25, box: [60, 1380] },
  { id: 'L11', b: 58.25, box: [60, 1380] },
  { id: 'L12', b: 63, box: [60, 200], with: 'L13' },
  { id: 'L13', b: 69, box: null },
  { id: 'L14', b: 74, box: [60, 200], with: 'L15' },
  { id: 'L15', b: 78.5, box: null },
  { id: 'L16', b: 93, box: [60, 200], with: 'L17' },
  { id: 'L17', b: 99, box: null },
  { id: 'L18', b: 105, box: [60, 1240], with: 'L19' },
  { id: 'L19', b: 109.75, box: null },
  { id: 'L20', b: 115.25, box: [60, 1200] },
  { id: 'L21', b: 124, box: [60, 1250] },
  { id: 'L22', b: 130.5, box: [60, 1250] },
  { id: 'L23', b: 136.5, box: null },
];

// Sections (beats). sil = true silence (paper sounds only).
export const SEC = {
  hook: [0, 11], question: [11, 16.5], wafer: [16.5, 43.5], sil1: [43.5, 47], wse: [47, 62.5], detail: [62.5, 84.5], alive: [84.5, 92.5],
  sram: [92.5, 104.5], cost: [104.5, 120.5], sil2: [120.5, 123.5], pair: [123.5, 136], answer: [136, END], end: [END, 156],
};
// Hit points (beats): every one has a sound and lands on the grid
export const HIT = {
  saw: 1, cut: [1.5, 2, 2.5, 3, 3.5, 4], drift: 5, cables: 6, ai02: 6.25,
  header: 11.5, waferDraw: 16.5, expose: 17.5, field: 24, defects: 30.25, bigChip: 35.25, scrap: 39.75,
  ghost: 44, erase: 47, wseDraw: 51, fields: 52.5, stitch: 54.25, whole: 58.5, gpuGhost: 58.75,
  detailOpen: 63, cmp: 64.75, drop: 69.5, spares: 74.5, defect2: 78.75, route: 80.25,
  lift: 84.5, settle: 91.25, sram: 93.5, bw: 99.25, model: 105.5, four: 108.5, section: 116, heat: 117.5,
  link: 121, prefill: 124.5, decode: 129.25, scale: 131.5, sawBack: 135.5, answer: 136.5, stamp: 142,
};
// The stepper exposes fields one at a time (the first few slowly, then fast): beat of field i
export const EXPOSE = i => HIT.expose + (i < 4 ? i : 4 + (i - 4) * .125);

// ——— texts on the sheet (English cut) ———
export const HEADER = ['Why not make hundreds', 'of chips into one?'];
export const ANSWER = ['Make the cores tiny,', 'and the chip can be huge.'];
export const STAMP = ['UNCUT'];
export const FIXED_NOTES = ['Chips are schematic, drawn to scale.', 'Defect positions are schematic.'];
export const LABELS = {
  fig1: 'FIG. 1 · CUT APART, WIRED BACK', ai02: 'see AI-02 · 256 chips per rack', saw: 'saw',
  fig2: 'FIG. 2 · ONE WAFER (300 mm)', field: 'one exposure', fieldW: '26 mm', fieldH: '33 mm', reticle: 'field limit 858 mm²', defect: 'defect',
  big: 'big chip', scrap: 'scrapped', lane: 'scribe lane',
  fig3: 'FIG. 3 · WAFER-SCALE ENGINE', side: '215 mm', area: '46,225 mm² · 84 fields', gpu: 'largest GPU · 814 mm²', stitch: 'wired across the scribe lanes',
  fig3a: 'DETAIL A', gpuCore: 'one GPU core ~ 6 mm²', wseCore: 'one wafer core ~ 0.05 mm²', spare: 'spare core', detour: 'detour',
  sram: 'SRAM · 48 KB per core', bw: 'on-chip bandwidth 21 PB/s',
  fig4: 'FIG. 4 · THE COST', model: '70B model · 140 GB', wafers: '4 wafers · 176 GB', act: 'activations only',
  secB: 'SECTION B–B', power: 'power (front)', wafer: 'wafer', cold: 'water cooling (back)', kw: '23 kW per system',
  other: 'other chips · read the prompt', wse: 'wafer · writes the answer', mw: '750 MW',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: 'largest exposure field 26 × 33 mm', src: 'WikiChip', b: 27 },
  { k: 2, text: '5 nm: about 0.001 defects per mm²', src: 'Cerebras blog 2025.1', b: 32 },
  { k: 3, text: '84 fields wired across reticle edges', src: 'Hot Chips 2024', b: 55 },
  { k: 4, text: 'core ~1% of an H100 SM · 970 k built / 900 k used', src: 'Cerebras blog', b: 75 },
  { k: 5, text: '44 GB SRAM · 21 PB/s', src: 'Hot Chips 2024', b: 100 },
  { k: 6, text: '70B (FP16) needs 4 wafers', src: 'same', b: 111 },
  { k: 7, text: 'CS-3 · 23 kW · water-cooled', src: 'Cerebras system page', b: 117 },
  { k: 8, text: 'Trainium prefill + wafer decode', src: 'AWS press release 2026.3', b: 127 },
  { k: 9, text: 'OpenAI · up to 750 MW', src: 'OpenAI 2026.1', b: 133 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-03', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '3', refs: 'REFERENCES' };
export const TITLE = 'The Uncut Wafer';
export const REFS = [
  'follows AI-02 "The Fridge Stays Shut"',
  'after videos by Silicon Valley 101 · Best Partners TV · Beige Xianliao',
  'Pony Talk · Cerebras, Hot Chips 2024',
  'picture and sound all original; no footage from these videos used',
];

// Every character the page draws (kept for the font check: the Latin fonts must hold them all)
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789FEDCBAHGJ#.', ...lines.map(l => l.text)].join('');
}
