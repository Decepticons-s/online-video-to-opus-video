// Entry: the film (shots.js), or a design page with ?test=sheet|frames
import { makeComp, layerSet } from './comp.js';
const q = new URLSearchParams(location.search);
const comp = makeComp(document.getElementById('c'));
const A = layerSet(), B = layerSet(), TMP = layerSet();
await document.fonts.load('40px MaShanZheng', '骨气');
const mode = q.get('test');
let render;
if (mode) {
  const mod = await import('./test.js');
  window.DUR = 1;
  render = t => mod.render(t, A, B, comp, mode);
} else {
  const S = await import('./shots.js');
  await S.init(TMP);
  window.DUR = S.DUR;
  window.EV = S.events();
  window.TEXTS = t => S.texts(t);
  const nosub = q.has('nosub') || q.has('poster');
  render = t => { A.clear(); B.clear(); comp(A, B, S.frame(t, A, B, TMP, { nosub, poster: q.has('poster') }) || {}); };
  if (q.has('textonly')) render = () => {};   // readcheck: TEXTS(t) is computed from the timeline alone, no need to paint
}
window.render = render;
window.READY = true;
