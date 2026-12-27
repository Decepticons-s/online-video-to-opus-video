import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makePhone, cord, M, brass, phys } from './phone.js';
const W = innerWidth, H = innerHeight, A = '/core/assets/polyhaven/';
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setSize(W, H); document.body.appendChild(renderer.domElement);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const TL = new THREE.TextureLoader(), GL = new GLTFLoader();
const tex = async (f, rx, ry, srgb) => { const t = await TL.loadAsync(A + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const wood = new THREE.MeshStandardMaterial({ map: await tex('walnut_diff.jpg', 2, 2, true), normalMap: await tex('walnut_nor.jpg', 2, 2), roughnessMap: await tex('walnut_rough.jpg', 2, 2), roughness: .8 });
const tea = (await GL.loadAsync(A + 'tea_set_01/tea_set_01.gltf')).scene, lamp = (await GL.loadAsync(A + 'desk_lamp_arm_01/desk_lamp_arm_01.gltf')).scene;
const V = (...p) => new THREE.Vector3(...p);
const spot = (s, col, I, pos, at, ang, pen = .7, map = 2048) => { const l = new THREE.SpotLight(col, I, 0, ang, pen, 1.6); l.position.set(...pos); l.target.position.set(...at); if (map) { l.castShadow = true; l.shadow.mapSize.set(map, map); l.shadow.radius = 7; l.shadow.bias = -.0004; l.shadow.normalBias = .02; l.shadow.camera.near = .5; l.shadow.camera.far = 40; } s.add(l, l.target); return l; };
const point = (s, col, I, pos) => { const l = new THREE.PointLight(col, I, 0, 1.8); l.position.set(...pos); s.add(l); return l; };
const beam = (s, col, from, to, r0, r1, a) => { // light shaft: soft additive cone
  const d = V(...to).sub(V(...from)), h = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, a: { value: a } },
    vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){u=uv; vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 u; varying vec3 n, v; uniform vec3 c; uniform float a; void main(){ float e=pow(abs(dot(normalize(n),normalize(v))),2.2); gl_FragColor=vec4(c*a*e*pow(u.y,1.4),1.);} ' }));
  m.position.copy(V(...from).add(V(...to)).multiplyScalar(.5)); m.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); s.add(m); };
const dust = (s, n, box, col, seed) => { let k = seed; const r = () => (k = (k * 16807) % 2147483647) / 2147483647, p = []; for (let i = 0; i < n; i++) p.push(box[0] + r() * box[3], box[1] + r() * box[4], box[2] + r() * box[5]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: .012, transparent: true, opacity: .16, depthWrite: false, blending: THREE.AdditiveBlending }))); };
const canvasTex = (w, h, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const mk = (bg, e, fog) => { const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.environment = env; s.environmentIntensity = e; if (fog) s.fog = new THREE.FogExp2(bg, fog); return s; };

// 1. Granny's room: warm lamp key from the left, cold moon rim from the window
function granny() {
  const s = mk(0x05070d, .05);
  s.add(M(new THREE.BoxGeometry(16, .3, 8), wood, [0, -.15, 0]));
  const wp = canvasTex(256, 256, c => { c.fillStyle = '#3c5a4e'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#7d8f63'; c.lineWidth = 5; for (const [x, y] of [[64, 64], [192, 192]]) for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + Math.cos(i * 1.047) * 20, y + Math.sin(i * 1.047) * 20, 18, 8, i * 1.047, 0, 7); c.stroke(); } }, 8, 6);
  const wall = new THREE.MeshStandardMaterial({ map: wp, roughness: .95 });
  s.add(M(new THREE.PlaneGeometry(9, 16), wall, [-5.6, 6, -4.6]), M(new THREE.PlaneGeometry(9, 16), wall, [8.1, 6, -4.6]), M(new THREE.PlaneGeometry(4.7, 5), wall, [1.25, .6, -4.6]), M(new THREE.PlaneGeometry(4.7, 6), wall, [1.25, 11.3, -4.6]));
  s.add(M(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0c2142'); g.addColorStop(1, '#4a78a0'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.fillStyle = '#e9f2ff'; c.beginPath(); c.arc(300, 190, 26, 0, 7); c.fill(); }) }), [1.5, 6, -8]));
  const fr = new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: .5 });
  for (const x of [-1.05, 1.25, 3.55]) s.add(M(new THREE.BoxGeometry(.16, 5.4, .22), fr, [x, 5.7, -4.5])); for (const y of [3.1, 5.7, 8.35]) s.add(M(new THREE.BoxGeometry(4.8, .16, .22), fr, [1.25, y, -4.5]));
  s.add(M(new THREE.CylinderGeometry(1.75, 1.75, .03, 80), new THREE.MeshStandardMaterial({ color: 0xe9dcc4, roughness: 1 }), [.1, .02, .1]));
  for (let i = 0; i < 36; i++) s.add(M(new THREE.TorusGeometry(.13, .022, 8, 16), new THREE.MeshStandardMaterial({ color: 0xe9dcc4, roughness: 1 }), [.1 + Math.cos(i / 36 * 6.283) * 1.82, .03, .1 + Math.sin(i / 36 * 6.283) * 1.82], [Math.PI / 2, 0, 0]));
  const p = makePhone({ body: 0xa01d18, glasses: true, look: [-.4, .3], lift: .14, eyeI: .5 }); p.position.set(.1, .03, 0); p.rotation.y = .16; s.add(p);
  const sh = M(new THREE.CylinderGeometry(.62, 1.15, 1.25, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xf6c987, emissive: 0xff9a3c, emissiveIntensity: .75, side: THREE.DoubleSide, roughness: .9 }), [-2.0, 4.0, -2.0]); sh.castShadow = false; s.add(sh);
  s.add(M(new THREE.CylinderGeometry(.07, .07, 3.6, 16), brass, [-2.0, 1.8, -2.0]), M(new THREE.CylinderGeometry(.62, .7, .16, 40), brass, [-2.0, .08, -2.0]));
  const t = tea.clone(); t.scale.setScalar(6.2); t.position.set(2.05, 0, 1.25); t.rotation.y = -.5; t.traverse(o => o.castShadow = o.receiveShadow = true); s.add(t);
  s.add(cord([[-1.05, 1.95, 0], [-1.6, 1, .5], [-1.75, .14, 1.1], [-1, .14, 1.9], [.3, .14, 2.3], [1.4, .14, 3.4]], .03, .085, 70, 0x7a1a14));
  spot(s, 0xffa850, 120, [-3.6, 4.6, 3.2], [.1, 1.1, 0], .62); point(s, 0xff9440, 13, [-2.0, 3.6, -1.7]);
  spot(s, 0x6ea8ff, 330, [3.6, 6.2, -4.2], [0, 1.2, 0], .5); point(s, 0x3a5f9a, 5, [3, 3, 4]);
  dust(s, 200, [-3, .5, -3, 6, 6, 5], 0xffcf90, 7);
  return { s, cam: [.9, 2.3, 9.6], at: [.05, 2.35, 0], fov: 41, focus: 8.6, aper: 95, exp: 1 };
}
// 2. The scammer: one hard lamp from above, green tube light behind, smoke
function scammer() {
  const s = mk(0x04080a, .03, .045);
  s.add(M(new THREE.BoxGeometry(16, .3, 9), new THREE.MeshStandardMaterial({ color: 0x20262a, roughness: .35, metalness: .3 }), [0, -.15, 0]));
  s.add(M(new THREE.PlaneGeometry(30, 20), new THREE.MeshStandardMaterial({ color: 0x24423f, roughness: .9 }), [0, 6, -7]));
  for (let i = 0; i < 7; i++) s.add(M(new THREE.BoxGeometry(.16, 12, .16), new THREE.MeshStandardMaterial({ color: 0x101817, roughness: .7 }), [-6 + i * 2, 6, -6.7]));
  const tube = new THREE.MeshStandardMaterial({ color: 0x9fffe0, emissive: 0x3cf0b8, emissiveIntensity: 5 }); s.add(M(new THREE.CylinderGeometry(.06, .06, 4.6, 12), tube, [1.9, 5.2, -6.4], [0, 0, 0])); s.children.at(-1).castShadow = false;
  const p = makePhone({ body: 0x111114, dial: 0xb9b1a0, eye: 0xff3a1c, eyeI: 1.5, look: [-.4, -.35], lid: .55, hat: true }); p.rotation.y = -.34; s.add(p);
  const pm = new THREE.MeshStandardMaterial({ map: canvasTex(256, 360, c => { c.fillStyle = '#d9d2bd'; c.fillRect(0, 0, 256, 360); c.fillStyle = '#4b4840'; for (let i = 0; i < 17; i++) { c.fillRect(22, 24 + i * 19, 60, 5); c.fillRect(100, 24 + i * 19, 90 + (i * 37) % 40, 5); } c.strokeStyle = '#b3261e'; c.lineWidth = 5; for (const i of [1, 4, 5, 9]) { c.beginPath(); c.moveTo(18, 27 + i * 19); c.lineTo(235, 25 + i * 19); c.stroke(); } }), roughness: .95 });
  for (let i = 0; i < 26; i++) s.add(M(new THREE.BoxGeometry(1.3, .02, 1.8), i % 3 ? new THREE.MeshStandardMaterial({ color: 0xcfc7b2, roughness: 1 }) : pm, [-2.35 + Math.sin(i * 7) * .07, .02 + i * .035, .3 + Math.cos(i * 5) * .07], [0, .3 + Math.sin(i * 3) * .12, 0]));
  for (const [x, z, r] of [[1.9, 1.7, -.4], [-.6, 2.5, .25], [2.8, .3, .7]]) s.add(M(new THREE.BoxGeometry(1.3, .012, 1.8), pm, [x, .012, z], [0, r, 0]));
  const c = M(new THREE.ConeGeometry(1.15, .8, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x1c3a31, metalness: .5, roughness: .35, side: THREE.DoubleSide }), [-.3, 6.35, .3]); c.castShadow = false; s.add(c, M(new THREE.SphereGeometry(.24, 20, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 5, 3.4) }), [-.3, 6.08, .3]), M(new THREE.CylinderGeometry(.03, .03, 5), brass, [-.3, 9.2, .3])); s.children.at(-2).castShadow = false;
  s.add(cord([[-1, 1.8, 0], [-1.5, .9, .7], [-1, .14, 1.7], [.4, .14, 2.1], [1.4, .14, 3], [1.2, .14, 4.5]], .03, .085, 80));
  spot(s, 0xffd9a0, 190, [-.3, 5.9, 2.6], [0, 0, .25], .62, .35); beam(s, 0xffd9a0, [-.3, 6.1, .3], [-.3, 0, .3], .9, 3.9, .16);
  spot(s, 0x35e0ae, 240, [3.6, 4.4, -4.6], [0, 1.3, 0], .55); point(s, 0x35e0ae, 16, [2.1, 5.4, -5]); point(s, 0xff7a40, 9, [-2.4, 1.2, 3.6]);
  dust(s, 380, [-2.6, .3, -1.6, 5, 6, 4], 0xffe2b0, 11);
  return { s, cam: [-1.1, .9, 9.4], at: [0, 2.95, 0], fov: 43, focus: 8.5, aper: 85, exp: 1.05 };
}
// 3. The wall: hundreds of phones, eyes lighting up, seen from the small scammer's side
function wall() {
  const s = mk(0x05060c, .04, .034), cols = [0xb3261e, 0xe8dcc0, 0x2c6e68, 0xd98a2b, 0x3c4a7a, 0x8a3a55];
  s.add(M(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x141a26, roughness: .22, metalness: .4 }), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  const shelf = new THREE.MeshStandardMaterial({ color: 0x3a2417, roughness: .6 }); let k = 5; const r = () => (k = (k * 16807) % 2147483647) / 2147483647;
  const lib = []; for (let i = 0; i < 6; i++) for (const on of [0, 1]) { const p = makePhone({ body: cols[i], eye: [0xffb45a, 0xffc878, 0xffa040][i % 3], eyeI: on ? 2.6 : .02, look: [0, -.8], simple: true, glasses: i % 3 === 0 }); lib.push(p); }
  for (let y = 0; y < 9; y++) for (const side of [-1, 0, 1]) { const n = side ? 4 : 3; for (let j = 0; j < n; j++) {
    const d = Math.hypot(j - 1, y - 2.5), on = y < 5 || r() > .55 ? 1 : 0, p = lib[Math.floor(r() * 6) * 2 + on].clone(); const Y = .5 + y * 3.05;
    if (!side) { p.position.set((j - 1) * 3.1, Y, -9); p.rotation.y = (r() - .5) * .25; } else { p.position.set(side * 5.3, Y, -7.2 + j * 3.1); p.rotation.y = -side * (1.25 + (r() - .5) * .2); } p.traverse(o => { o.castShadow = false; }); s.add(p); }
    if (!side) s.add(M(new THREE.BoxGeometry(10.4, .16, 2.6), shelf, [0, .42 + y * 3.05, -9])); else s.add(M(new THREE.BoxGeometry(2.6, .16, 13), shelf, [side * 5.4, .42 + y * 3.05, -2.6])); }
  const v = makePhone({ body: 0x111114, dial: 0xb9b1a0, eye: 0xff3a1c, look: [0, 1], hat: true }); v.position.set(0, 0, 1.2); v.rotation.y = Math.PI - .35; v.scale.setScalar(.8); s.add(v);
  spot(s, 0xffb05a, 900, [0, 16, 3], [0, 0, -1], .42, .8); beam(s, 0xffb05a, [0, 24, -2.5], [0, 0, 0], 1, 5, .07);
  for (const y of [3, 9, 16]) point(s, 0xffa24a, 42, [0, y, -4.4]); spot(s, 0x5f8cff, 420, [-3.5, 7, 9], [0, 1, 0], .5, .8, 0);
  dust(s, 700, [-5, 0, -8, 10, 22, 13], 0xffc27a, 13);
  return { s, cam: [.5, 1.0, 8.2], at: [0, 5.6, -4], fov: 58, focus: 8, aper: 55, exp: 1.1 };
}
const mkS = { 1: granny, 2: scammer, 3: wall }, cache = {};
window.render = t => { const k = Math.round(t); let q = cache[k]; if (!q) { const d = mkS[k](), cam = new THREE.PerspectiveCamera(d.fov, W / H, .1, 80); cam.position.set(...d.cam); cam.lookAt(...d.at); const post = makePost(renderer, d.s, cam, W, H, { ssaa: +(new URLSearchParams(location.search).get('ss') || 1) }); post.dof.focus = d.focus; post.dof.aper = d.aper; post.dof.maxCoc = 22; post.bloom.strength = .24; post.bloom.threshold = 1.15; post.bloom.radius = .7; post.vig.uniforms.amt.value = .5; post.vig.uniforms.contrast.value = .22; post.vig.uniforms.sat.value = 1.08; q = cache[k] = { d, post }; }
  renderer.toneMappingExposure = q.d.exp; q.post.composer.render(); };
window.DUR = 4; window.READY = true;
