// story.js → story.json (for score.py and mix.py) + timing checks: subtitles hold ≥ max(1.8 s, line + 0.6 s) and never overlap,
// every line ends before the next starts, silences are free of voice.   node tools/story.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const S = await import(path.join(HERE, 'story.js'));
const dur = JSON.parse(fs.readFileSync(path.join(HERE, 'voice/out/dur.json'), 'utf8'));
const lines = JSON.parse(fs.readFileSync(path.join(HERE, 'voice/lines.json'), 'utf8'));
const vo = S.VO.map(v => ({ ...v, t: S.T(v.b), d: dur[v.id], text: lines.find(l => l.id === v.id).text }));
let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'BAD  ') + m); };
for (let i = 0; i + 1 < vo.length; i++) say(vo[i].t + vo[i].d <= vo[i + 1].t - .3, `${vo[i].id} ends ${(vo[i].t + vo[i].d).toFixed(2)} < ${vo[i + 1].id} at ${vo[i + 1].t.toFixed(2)} − 0.3`);
// subtitle cues: a line with `with` carries the next line too (the partner gets no cue of its own); lines with box null and no carrier are lettered on the sheet
const cues = [], carried = new Set(vo.filter(v => v.with).map(v => v.with));
for (const v of vo) {
  if (carried.has(v.id)) continue;
  const w = v.with ? vo.find(x => x.id === v.with) : null, last = w || v;
  cues.push({ id: v.id, t0: v.t, t1: Math.max(last.t + last.d + .6, v.t + 1.8), need: Math.max(last.t + last.d + .6, v.t + 1.8), text: w ? v.text + '\n' + w.text : v.text, box: v.box });
}
for (let i = 0; i < cues.length; i++) {
  const n = cues[i + 1];
  if (n) { cues[i].t1 = Math.min(cues[i].t1 + .25, n.t0 - .05); say(cues[i].t1 >= cues[i].need - 1e-6, `${cues[i].id} subtitle ${cues[i].t0.toFixed(2)}–${cues[i].t1.toFixed(2)} holds long enough (≥ ${cues[i].need.toFixed(2)}) before ${n.id}`); }
}
for (const k of ['sil1', 'sil2']) { const [a, b] = S.SEC[k].map(S.T); const hit = vo.filter(v => v.t < b && v.t + v.d > a + .05); say(!hit.length, `${k} ${a.toFixed(2)}–${b.toFixed(2)} has no voice`); }
say(vo[vo.length - 1].t + vo[vo.length - 1].d < S.T(S.END), `last line ends before the end card (${S.T(S.END).toFixed(2)})`);
const out = { bpm: S.BPM, beat: S.BEAT, dur: S.DUR, end: S.END, sec: S.SEC, hit: S.HIT, step: S.STEP, stations: S.STATIONS, dec0: S.DEC0, cycle: S.CYCLE, act1: S.ACT1, final: S.FINAL,
  head: S.HEAD_TOK, vo: vo.map(({ id, t, d }) => ({ id, t, d })), cues: cues.map(({ need, ...c }) => c) };
fs.writeFileSync(path.join(HERE, 'story.json'), JSON.stringify(out, null, 1));
fs.writeFileSync(path.join(HERE, 'cues.json'), JSON.stringify(cues.map(({ id, t0, t1, text }) => ({ id, t0: +t0.toFixed(3), t1: +t1.toFixed(3), text })), null, 1));
console.log(bad ? `${bad} problem(s)` : 'timeline ok', '· film', S.DUR, 's');
process.exit(bad ? 1 : 0);
