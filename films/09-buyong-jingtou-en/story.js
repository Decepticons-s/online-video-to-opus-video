// A Camera, No Lens: the English cut of 不用镜头的相机 (AI-09, 1080×1920; same beat grid, score and foley). 100 BPM, 4/4; everything in beats.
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
// ——— texts on the sheet (English cut) ———
export const HEADER = ['Blocked by glass.', 'How can it print?'];
export const ANSWER = ["If it can't go through,", 'bounce it.'];
export const STAMP = ['CHIP', 'PRINTED'];
export const FIXED_NOTES = ['Eleven mirrors are drawn, each keeping about two thirds; the count differs between machines.', 'The tin drops are slowed down tens of thousands of times. The two wavelengths are drawn to scale.'];
export const LABELS = {
  euv: 'extreme ultraviolet', glass: 'glass', air: 'air', wafer: 'wafer',
  fig2: 'FIG. 2 · PRINTING WITH LIGHT', mask: 'pattern', lens: 'lens', chip: 'chip', w1: '193 nm', w2: '13.5 nm', block: "can't get in",
  fig3: 'FIG. 3 · ONLY MIRRORS', vac: 'pumped to vacuum', loss: 'each bounce keeps two thirds', left: 'about 1%',
  fig4: 'FIG. 4 · THE LAMP', tin: 'tin drops', rate: '50,000 a second', laser: 'laser', hit1: 'flatten', hit2: 'fireball',
  fig5: 'FIG. 5 · HOW FLAT', de: 'a mirror as big as Germany', bump: '1 mm at most',
  fig6: 'FIG. 6 · FINER STILL', o1: '13 nm', o2: '8 nm', o3: 'in production, July 2026', one: 'made only by ASML',
};
export const SRC_HEAD = 'SOURCES';
export const SRC_COLS = 'fact · source';
export const SOURCES = [
  { k: 1, text: '13.5 nm light is absorbed by air and glass', src: 'ASML, Zeiss', b: 50 },
  { k: 2, text: 'a mirror reflects up to 70%', src: 'Zeiss', b: 74 },
  { k: 3, text: 'about 50,000 tin drops a second, hit twice', src: 'ASML, Trumpf', b: 112 },
  { k: 4, text: 'Germany-sized, bumps of 0.1 to 1 mm', src: 'Zeiss, ASML', b: 135 },
  { k: 5, text: 'High NA in volume production at Intel', src: 'ASML 2026.7', b: 142 },
];
export const NOTES_HEAD = 'GENERAL NOTES';
export const TB_FIELDS = { title: 'TITLE', no: 'DWG NO.', noV: 'AI-09', scale: 'SCALE', scaleV: 'NTS', sheet: 'SHEET', sheetV: '9', refs: 'REFERENCES' };
export const TITLE = 'A Camera, No Lens';
export const REFS = ['follows AI-08 "Don\'t Shake the Grid"', 'after videos by Kexue Zaobanji · 52Hz · StockFeel', 'ASML · Zeiss · Trumpf', 'picture and sound all original'];
export function allText(lines) {
  return [...HEADER, ...ANSWER, ...STAMP, ...FIXED_NOTES, ...Object.values(LABELS), SRC_HEAD, SRC_COLS, NOTES_HEAD, ...SOURCES.flatMap(s => [s.text, s.src]),
    ...Object.values(TB_FIELDS), TITLE, ...REFS, 'NOTE0123456789#.', ...lines.map(l => l.text)].join('');
}
