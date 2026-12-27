// A rotary telephone as a character. The front slope is the face: two lit eyes, the dial is the mouth, the handset is the hair.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .28, clearcoat: .8, clearcoatRoughness: .18, ...o });
const brass = new THREE.MeshStandardMaterial({ color: 0xc99a4a, metalness: 1, roughness: .28 });
const ink = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: .4 });
const M = (g, m, p, r) => { const x = new THREE.Mesh(g, m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); x.castShadow = x.receiveShadow = true; return x; };
export function makePhone({ body = 0xb3261e, dial = 0xf0e2c4, eye = 0xffb45a, look = [0, 0], lid = 0, glasses = false, hat = false, eyeI = 2.2, lift = 0, simple = false } = {}) {
  const g = new THREE.Group(), mb = phys(body);
  const s = new THREE.Shape(); // side profile, x = depth (front +), y = height
  s.moveTo(-1, 0); s.lineTo(1.12, 0); s.lineTo(1.12, .26); s.quadraticCurveTo(.72, .75, .42, 1.62); s.lineTo(-.62, 1.62); s.quadraticCurveTo(-.72, .7, -1, .26); s.closePath();
  const bg = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: true, bevelSize: .13, bevelThickness: .16, bevelSegments: simple ? 1 : 6, curveSegments: simple ? 5 : 40 });
  bg.translate(0, .13, -.85); bg.rotateY(-Math.PI / 2); g.add(M(simple ? bg : toCreasedNormals(bg, .75), mb));
  // face plane on the front slope
  const face = new THREE.Group(); face.position.set(0, 1.0, .86); face.rotation.x = -.36; g.add(face);
  const R = .45, dg = new THREE.Group(); dg.position.set(0, -.2, .2); face.add(dg);
  dg.add(M(new THREE.CylinderGeometry(R + .06, R + .12, .3, 56), brass, [0, 0, -.1], [Math.PI / 2, 0, 0]));
  const ds = new THREE.Shape(); ds.absarc(0, 0, R, 0, Math.PI * 2);
  for (let i = 0; i < 10; i++) { const a = .55 + i * .5, h = new THREE.Path(); h.absarc(Math.cos(a) * .325, Math.sin(a) * .325, .062, 0, Math.PI * 2, true); ds.holes.push(h); }
  dg.add(M(new THREE.ExtrudeGeometry(ds, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: simple ? 1 : 3, curveSegments: simple ? 10 : 32 }), phys(dial), [0, 0, .07]));
  dg.add(M(new THREE.CylinderGeometry(R - .03, R - .03, .02, 48), ink, [0, 0, .055], [Math.PI / 2, 0, 0]));
  dg.add(M(new THREE.SphereGeometry(.17, 32, 16), brass, [0, 0, .1])); dg.children.at(-1).scale.z = .35;
  // eyes: glowing lenses with a dark pupil and an eyelid
  for (const sx of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(sx * .3, .52, .16); face.add(e);
    e.add(M(new THREE.SphereGeometry(.2, simple ? 14 : 32, simple ? 10 : 24), new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: eye, emissiveIntensity: eyeI, roughness: .25 })));
    const pu = M(new THREE.SphereGeometry(.105, 24, 16), ink, [look[0] * .09, look[1] * .09, .13]); pu.scale.z = .6; e.add(pu);
    const hi = M(new THREE.SphereGeometry(.026, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), [look[0] * .09 - .035, look[1] * .09 + .045, .2]); hi.castShadow = false; e.add(hi);
    if (lid) { const l = M(new THREE.SphereGeometry(.215, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mb, null, [.95 - lid, 0, sx * (lid > .5 ? .42 : -.16)]); e.add(l); }
    if (glasses) e.add(M(new THREE.TorusGeometry(.275, .024, 12, 48), brass, [0, 0, .16]));
  }
  if (glasses) face.add(M(new THREE.TorusGeometry(.07, .02, 8, 20, Math.PI), brass, [0, .52, .32]));
  // cradle and handset
  for (const sx of [-1, 1]) g.add(M(new THREE.CylinderGeometry(.09, .13, .28, 20), brass, [sx * .62, 1.88, -.1]));
  const h = new THREE.Group(); h.position.set(0, 2.08 + lift, -.1); h.rotation.z = lift * .3; g.add(h);
  const c = new THREE.CatmullRomCurve3([[-1.12, -.1, 0], [-.85, .13, 0], [-.4, .25, 0], [0, .28, 0], [.4, .25, 0], [.85, .13, 0], [1.12, -.1, 0]].map(p => new THREE.Vector3(...p)));
  h.add(M(new THREE.TubeGeometry(c, simple ? 14 : 48, .135, simple ? 8 : 18), mb));
  for (const sx of [-1, 1]) { h.add(M(new THREE.CylinderGeometry(.2, .32, .3, 36), mb, [sx * 1.14, -.14, 0], [0, 0, sx * .22])); h.add(M(new THREE.CylinderGeometry(.325, .3, .07, 36), brass, [sx * 1.105, -.3, 0], [0, 0, sx * .22])); }
  if (hat) { const f = new THREE.MeshStandardMaterial({ color: 0x24252c, roughness: .95 }), k = new THREE.Group(); k.position.set(0, 2.44, .08); k.rotation.set(.17, 0, -.09); g.add(k);
    const lp = [[0, .82], [.42, .8], [.6, .7], [.66, .4], [.7, .06], [.76, .03], [1.15, .02], [1.3, .1], [1.31, .07], [1.15, -.03], [.6, -.02]].map(p => new THREE.Vector2(...p));
    const m = M(new THREE.LatheGeometry(lp, 64), f); f.side = THREE.DoubleSide; m.scale.set(1, 1, .86); k.add(m); k.add(M(new THREE.CylinderGeometry(.685, .71, .17, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x6d1712, roughness: .6, side: THREE.DoubleSide }), [0, .14, 0])); k.children.at(-1).scale.z = .87; }
  g.userData.face = face; g.userData.handset = h; return g;
}
export function cord(pts, r = .035, coil = .1, turns = 60, color = 0x17120f) { // spiral phone cord along a curve
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), N = turns * 14, fr = c.computeFrenetFrames(N), out = [];
  for (let i = 0; i <= N; i++) { const a = i / 14 * Math.PI * 2, p = c.getPointAt(i / N); out.push(p.addScaledVector(fr.normals[i], Math.cos(a) * coil).addScaledVector(fr.binormals[i], Math.sin(a) * coil)); }
  return M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), N, r, 6), phys(color, { roughness: .45 }));
}
export { M, brass, phys };
