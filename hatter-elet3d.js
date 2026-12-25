// Age of Factions – a háttérlények 3D-ből (Sanyi, 2026-12-20). A hatter3d/leny-*.glb modellekből indításkor
// lényenként F képkockát renderel a mozgásleírás (hatter3d/lenyek.json) szerint, oldalról, kicsit felülről nézve
// (balra néznek, mint a 2D rajzok). A színváltozatot a pálya fénye választja ki. A hatter-elet.js ezeket rajzolja.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

const F = 16;
// színváltozatok: bőr, sötét gépezet, fény (ugyanaz, mint a nézőben)
const PAL = {csapos: ['#8a98b8', '#24262c', '#1ad9ff'], parazs: ['#43434c', '#141416', '#ff6b14'], smaragd: ['#7a9d91', '#162620', '#33ff80'],
  holdfeny: ['#eef0f4', '#8a6a2a', '#a866ff'], arnyek: ['#1c1c26', '#060608', '#c84dff'], jeg: ['#dbeaff', '#566f94', '#8cf2ff']};
// a sprite szélessége képpontban 1-es méretű rétegen (a hatter-elet.js a réteg méretével szorozza)
const SIZE = {hal: 40, manta: 80, balna: 300, meduza: 46, lepke: 34, fereg: 90, teknos: 100, csiko: 34, csiga: 60, rak: 66, polip: 80, ustokos: 74};
const AX = {x: ['x', 1], y: ['z', -1], z: ['y', 1]}; // Blender-tengely → glTF
let models = null, anim = null, loading = false;
const cache = {}; // paletta → {lény: {frames, w, h, period}}

async function loadAll() {
  loading = true;
  anim = await fetch('hatter3d/lenyek.json').then(r => r.json());
  const L = new GLTFLoader(), out = {};
  await Promise.all(Object.keys(anim).map(async k => {
    const g = await L.loadAsync('hatter3d/leny-' + k + '.glb'), nodes = {};
    g.scene.traverse(o => { nodes[o.name] = o; if (o.material) o.material = o.material.clone(); });
    out[k] = {scene: g.scene, nodes, spec: anim[k].mozgas};
  }));
  models = out;
}
function paint(m, pal) {
  const [sk, dk, gl] = PAL[pal].map(c => new THREE.Color(c));
  m.scene.traverse(o => { const t = o.material; if (!t) return; const n = t.name;
    if (n.startsWith('bor')) t.color.copy(sk);
    else if (n.startsWith('illeszto')) t.color.copy(dk);
    else if (n.startsWith('csuklolemez')) t.color.copy(sk).multiplyScalar(.55).addScalar(.05);
    else if (n.startsWith('feny')) { t.color.copy(gl); t.emissive.copy(gl); t.emissiveIntensity = 1.6; } });
}
// a mozgás egy körbe zárva: minden lengés a leglassabb egész számú többszörösével fut, így a 16 kép hézag nélkül ismétlődik
function base(spec) { return Math.min(...spec.filter(e => e[1].length === 1 || e[1] === 's').map(e => e[4]), 99); }
function pose(m, th) {
  const b = base(m.spec);
  for (const [n, ax, amp, ph, sp] of m.spec) {
    const o = m.nodes[n]; if (!o) continue; const k = Math.max(1, Math.round(sp / (b === 99 ? sp : b)));
    if (ax === 's') o.scale.setScalar(1 + amp * Math.sin(th * k + ph));
    else if (ax.length === 2) { const [a, s] = AX[ax[1]]; o.rotation[a] = s * th * k * Math.sign(amp); }
    else { const [a, s] = AX[ax]; o.rotation[a] = s * amp * Math.sin(th * k + ph); }
  }
  m.scene.updateMatrixWorld(true);
}
function buildPal(pal) {
  const set = {}; cache[pal] = set;
  const rr = new THREE.WebGLRenderer({alpha: true, antialias: true, preserveDrawingBuffer: true}); rr.debug.checkShaderErrors = false;
  rr.setClearColor(0, 0); rr.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xbcd6ff, 0x1a2240, 1.5));
  const d1 = new THREE.DirectionalLight(0xffffff, 2.4); d1.position.set(-4, 6, 5); scene.add(d1);
  const d2 = new THREE.DirectionalLight(0x7fb8ff, 1); d2.position.set(5, -2, -4); scene.add(d2);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000);
  cam.position.set(0, .35, 1).multiplyScalar(50); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  const keys = Object.keys(models);
  const step = () => { // lényenként egy lépés, hogy ne akadjon meg a játék
    const k = keys.shift(); if (!k) { rr.dispose(); rr.forceContextLoss?.(); return; }
    const m = models[k]; paint(m, pal); scene.add(m.scene);
    // közös keret az összes képkockához (így a lény nem ugrál)
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const inv = cam.matrixWorldInverse, box = new THREE.Box3();
    for (let i = 0; i < F; i++) {
      pose(m, i / F * Math.PI * 2); box.setFromObject(m.scene, true);
      for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
        const p = new THREE.Vector3(a ? box.max.x : box.min.x, b ? box.max.y : box.min.y, c ? box.max.z : box.min.z).applyMatrix4(inv);
        x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
      }
    }
    Object.assign(cam, {left: x0, right: x1, top: y1, bottom: y0}); cam.updateProjectionMatrix();
    const W = Math.min(900, Math.round(SIZE[k] * 2.6)), H = Math.max(8, Math.round(W * (y1 - y0) / (x1 - x0)));
    rr.setSize(W, H, false);
    const frames = [];
    for (let i = 0; i < F; i++) {
      pose(m, i / F * Math.PI * 2); rr.render(scene, cam);
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(rr.domElement, 0, 0); frames.push(c);
    }
    scene.remove(m.scene);
    const b = base(m.spec), sp = b === 99 ? 1 : b;
    // a nézőben t += dt*1.6 → egy kör 2π/(1.6·sp) másodperc (Sanyi: lassabban)
    set[k] = {frames, w: SIZE[k], h: SIZE[k] * H / W, period: Math.PI * 2 / (1.6 * sp)};
    setTimeout(step, 30);
  };
  step();
}
// a pálya fényéhez legközelebbi színárnyalatú változat
function palFor(tint) {
  const t = new THREE.Color(tint || '#9fd8ff'), h0 = {}; t.getHSL(h0);
  let best = 'csapos', bd = 9;
  for (const [k, c] of Object.entries(PAL)) {
    const h = {}; new THREE.Color(c[2]).getHSL(h); let d = Math.abs(h.h - h0.h); d = Math.min(d, 1 - d);
    if (d < bd) { bd = d; best = k; }
  }
  return best;
}
window.HatterElet3D = {
  // kész sprite-készlet a pályához, vagy null (akkor a 2D rajz marad)
  get(kind, tint) {
    if (!models) { if (!loading) loadAll().catch(e => console.warn('háttérlények 3D', e)); return null; }
    const pal = palFor(tint);
    if (!cache[pal]) buildPal(pal);
    return cache[pal][kind] || null;
  },
  kinds: () => Object.keys(SIZE)
};
