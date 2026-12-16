// 3D hajók (Codex V14 Hajótár, Three.js): minden hajómodellt egyszer, felülnézetből lerajzol egy képre,
// a game.js ship() pedig ezt a képet forgatja a régi 2D rajz helyett. Amíg a modell nem töltődött be, marad a régi rajz.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

const RES = 384, sprites = {}, loading = {};
const canvas = document.createElement('canvas'); canvas.width = canvas.height = RES;
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, preserveDrawingBuffer:true});
renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
const loader = new GLTFLoader();
// fegyverek a hajókon: lézerek a szárnyak tetején (az orr felé néznek), rakéták a szárnyak alatt
const parts = {};
const partsReady = Promise.all([['laser', 'items/glb/szikra-i.glb'], ['rocket', 'items/glb/raketa-i.glb']].map(([k, f]) => loader.loadAsync(f).then(g => { parts[k] = g.scene; }).catch(() => {})));
// a modell leghosszabb tengelyét +X felé fordítja (tip: melyik vége legyen elöl: 1 = a tengely + vége)
function aimX(obj, tip = 1) {
  const g = new THREE.Group(), inner = obj.clone(true); g.add(inner);
  const s = new THREE.Box3().setFromObject(inner).getSize(new THREE.Vector3());
  if (s.y >= s.x && s.y >= s.z) inner.rotation.z = -Math.PI / 2 * tip; else if (s.z >= s.x) inner.rotation.y = Math.PI / 2 * tip; else if (tip < 0) inner.rotation.y = Math.PI;
  inner.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(inner), c = b.getCenter(new THREE.Vector3());
  inner.position.sub(c); return {g, len:b.getSize(new THREE.Vector3()).x, h:b.getSize(new THREE.Vector3()).y};
}
function arm(root, file) {
  const box = new THREE.Box3().setFromObject(root), s = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const ray = new THREE.Raycaster(), meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
  const top = (x, z) => { ray.set(new THREE.Vector3(x, box.max.y + 50, z), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObjects(meshes, false)[0]; return h ? h.point.y : null; };
  const slots = file.startsWith('admin_') ? 15 : (window.shipSlots ? window.shipSlots(file)[0] : 2), pairs = slots >= 6 ? 2 : 1;
  if (parts.laser) for (let p = 0; p < pairs; p++) for (const side of [1, -1]) {
    let z = c.z + side * s.z * (p ? .34 : .2), x = c.x + s.x * (p ? -.08 : .06), y = top(x, z);
    if (y === null) { z = c.z + side * s.z * .12; y = top(x, z); }
    if (y === null) continue;
    const L = aimX(parts.laser, 1), k = s.x * .3 / L.len; L.g.scale.setScalar(k); L.g.position.set(x, y + L.h * k / 2 - s.y * .02, z); root.add(L.g);
  }
  if (parts.rocket) for (const side of [1, -1]) {
    const R = aimX(parts.rocket, rocketTip), k = s.x * .24 / R.len; R.g.scale.setScalar(k); R.g.position.set(c.x + s.x * .02, box.min.y + R.h * k * .2, c.z + side * s.z * .3); root.add(R.g);
  }
  root.updateMatrixWorld(true);
}
let rocketTip = 1;

function render(gltf) {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, .85));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-.5, 1, -.4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, 1); rim.position.set(.6, .5, .8); scene.add(rim);
  const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true); arm(root, gltf.file);
  const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const half = Math.max(s.x, s.z) / 2 * 1.04;
  // felülről nézünk le: képernyő jobbra = +X (orr), lefelé = +Z
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, -1e4, 1e4);
  cam.position.set(c.x, c.y + 1000, c.z); cam.up.set(0, 0, -1); cam.lookAt(c);
  renderer.render(scene, cam);
  const out = document.createElement('canvas'); out.width = out.height = RES; out.getContext('2d').drawImage(canvas, 0, 0);
  // ellenséges változat: vöröses árnyalat
  const red = document.createElement('canvas'); red.width = red.height = RES; const g = red.getContext('2d');
  g.drawImage(out, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,50,70,.28)'; g.fillRect(0, 0, RES, RES);
  // a kép oldalhossza a modell hosszához képest (a game.js a 2D rajz hosszához igazítja)
  return {img:out, hostile:red, span:half * 2 / s.x, offX:(c.x - (box.min.x + box.max.x) / 2) / s.x};
}
function sprite(file) {
  if (sprites[file] !== undefined) return sprites[file];
  if (!loading[file]) { loading[file] = true; partsReady.then(() => loader.load('ships3d/' + file + '.glb', gltf => { gltf.file = file; try { sprites[file] = render(gltf); } catch (e) { sprites[file] = null; } }, undefined, () => { sprites[file] = null; })); }
  return null;
}
window.ship3d = {sprite, reset(t) { if (t) rocketTip = t; for (const k in sprites) delete sprites[k]; for (const k in loading) delete loading[k]; }};
