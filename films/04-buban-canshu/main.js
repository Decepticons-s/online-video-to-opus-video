// Page entry: window.render(t) / DUR / EV / TEXTS for the Lemo-Opuscar render tools. ?nosub hides the NOTE boxes; ?poster adds the title card.
import { W, H, ov, inkC, fxC, ovC, TXT } from './draw.js';
import { makePaper } from './paper.js';
import { renderFilm, DUR, EV, setCues, setLines, setDurs, buildEV } from './film.js';
import { TITLE, HEADER } from './story.js';
const Q = new URLSearchParams(location.search);
const comp = makePaper(document.getElementById('c'), W, H);
await Promise.all(['400 40px Zhuque', '400 40px Architects', '400 40px B612', '700 40px B612'].map(s => document.fonts.load(s, '参数电流注1')));
setCues(await (await fetch('cues.json')).json());
setLines(await (await fetch('voice/lines.json')).json());
setDurs(await (await fetch('voice/out/dur.json')).json());
buildEV();
const nosub = Q.has('nosub') || Q.has('poster');
// ?from=a&to=b renders only that stretch of the film (seconds), for re-rendering a few shots and splicing them back in
const FROM = +(Q.get('from') || 0), TO = Q.has('to') ? +Q.get('to') : DUR;
window.render = t => {
  const o = renderFilm(t + FROM, { nosub, poster: Q.has('poster') });
  if (Q.has('poster')) {
    const bx = 56, by = 56, bw = 840, bh = 226;
    ov.setTransform(1, 0, 0, 1, 0, 0); ov.fillStyle = 'rgba(12,28,62,.6)'; ov.fillRect(bx, by, bw, bh);
    ov.strokeStyle = 'rgba(234,241,250,.9)'; ov.lineWidth = 1.5; ov.strokeRect(bx + .5, by + .5, bw, bh); ov.strokeRect(bx + 8.5, by + 8.5, bw - 16, bh - 16);
    ov.fillStyle = '#eaf1fa'; ov.font = '400 96px Zhuque'; ov.letterSpacing = '10px'; ov.fillText(TITLE, bx + 40, by + 128);
    ov.font = '400 31px Zhuque'; ov.letterSpacing = '2px'; ov.fillText(HEADER, bx + 44, by + 190); ov.letterSpacing = '0px';
  }
  if (Q.has('textonly')) return;   // readcheck: TEXTS(t) is collected while painting the 2D layers; skip the WebGL composite
  if (Q.has('paperonly')) {   // look-dev: the bare procedural sheet for a seed (?paperonly&seed=N)
    for (const c of [inkC, fxC]) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
    ovC.getContext('2d').clearRect(0, 0, W, H); o.seed = +(Q.get('seed') || o.seed);
  }
  comp(inkC, fxC, ovC, o);
};
window.TEXTS = () => TXT.slice();
window.DUR = TO - FROM; window.EV = EV;
window.READY = true;
