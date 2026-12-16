// 3D hajók (Codex V14 Hajótár, Three.js): minden hajómodellt egyszer, felülnézetből lerajzol egy képre,
// a game.js ship() pedig ezt a képet forgatja a régi 2D rajz helyett. Amíg a modell nem töltődött be, marad a régi rajz.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

const RES = 384, sprites = {}, loading = {};
const canvas = document.createElement('canvas'); canvas.width = canvas.height = RES;
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, preserveDrawingBuffer:true});
renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
const loader = new GLTFLoader();

function render(gltf) {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, .85));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-.5, 1, -.4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, 1); rim.position.set(.6, .5, .8); scene.add(rim);
  const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);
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
  if (!loading[file]) { loading[file] = true; loader.load('ships3d/' + file + '.glb', gltf => { try { sprites[file] = render(gltf); } catch (e) { sprites[file] = null; } }, undefined, () => { sprites[file] = null; }); }
  return null;
}
window.ship3d = {sprite};
