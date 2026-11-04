// Entry: the film (shots.js), or a design page with ?test=sheet|frames
import { makeComp, layerSet } from './comp.js';
const q = new URLSearchParams(location.search);
const cv = document.getElementById('c'); cv.width = innerWidth; cv.height = innerHeight;
const comp = makeComp(cv);
const A = layerSet(), B = layerSet(), TMP = layerSet();
await Promise.all([document.fonts.load('40px MaShanZheng', '风骨'), document.fonts.load('italic 500 40px Cormorant', 'Backbone')]);
const mode = q.get('test');
let render;
if (mode) {
  const mod = await import('./test.js');
  window.DUR = 1;
  render = t => mod.render(t, A, B, comp, mode);
} else {
  const S = await import('./shots.js');
  await S.init(TMP);
  // ?from=a&to=b renders only that stretch of the film (seconds), for rendering in chunks or re-rendering a few shots
  const FROM = +(q.get('from') || 0), TO = q.has('to') ? +q.get('to') : S.DUR;
  window.DUR = TO - FROM;
  window.EV = S.events();
  window.TEXTS = t => S.texts(t);
  const nosub = q.has('nosub') || q.has('poster');
  render = t => { A.clear(); B.clear(); comp(A, B, S.frame(t + FROM, A, B, TMP, { nosub, poster: q.has('poster') }) || {}); };
  if (q.has('textonly')) render = () => {};   // readcheck: TEXTS(t) is computed from the timeline alone, no need to paint
}
window.render = render;
window.READY = true;
