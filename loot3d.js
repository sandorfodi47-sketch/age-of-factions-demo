// Igazi 3D zsákmány az űrben (V8 tárgytár GLB modelljei, Three.js r187).
// Egy rejtett WebGL vásznon rajzolja ki a látható zsákmányokat, a game.js pedig egyetlen képként teszi a 2D jelenetbe,
// így a hajók és a lövések továbbra is fölötte vannak. Ha egy modell még nem töltődött be, marad a régi rajz (drawLoot).
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

const files = {ferron:'ferron', nebulit:'nebulit', pyrion:'pyrion', xyrium:'xyrium', lidercfeny:'lidercfeny', xenorit:'xenorit-szilank',
  roncs:'roncslada', feny:'fenylada', vadasz:'vadaszlada', kaloz:'kalozlada', csillag:'csillaglada',
  jeg:'jeglada', sziv:'szivlada', tojas:'tojaslada', nap:'naplada', tok:'toklada',
  // lerakott aknák és a bomba (Sanyi: amit lerak, az is 3D legyen)
  m_mine:'akna', m_mpierce:'panceltoro-akna', m_mshield:'pajzsbonto-akna', m_mslow:'lassito-akna', m_mreveal:'felfedo-akna', m_bomb:'bomba'};
// Codex Esemenyek-12-V2 eseményládái (méret és szín nincs az items.json-ban)
const extra = {tok:'#ff8532', jeg:'#6aeaff', tojas:'#ff91bc', nap:'#ffc939', arny:'#c58bff', sziv:'#ff537b', sakura:'#ffafdb', mely:'#42efdb', denever:'#ff395e', fenyo:'#54e59a', csillag:'#8ebcff', skarabeusz:'#ffca62'};
for (const [g, c] of Object.entries(extra)) { files['ev_' + g] = 'ev-' + g + '-lada'; }
const own = Object.fromEntries(Object.entries(extra).map(([g, c]) => ['ev-' + g + '-lada', {size:29, color:c}]));
own['xenorit-szilank'] = {size:.7, color:'#ffd23c'}; // Codex Xenorit-3D szilánkja (egységnyi méretű modell)
const models = {}, info = {};
const canvas = document.createElement('canvas');
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true}); renderer.debug.checkShaderErrors = false;
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
scene.add(new THREE.AmbientLight(0xffffff, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-0.6, 0.8, 1); scene.add(sun);
const rim = new THREE.DirectionalLight(0x9fd4ff, 1.1); rim.position.set(0.8, -0.4, 0.6); scene.add(rim);
const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000); cam.position.z = 1000;
const instances = new WeakMap();
let last = performance.now();

fetch('items/items.json').then(r => r.json()).then(list => { for (const it of list) info[it.id] = it; }).catch(() => {});
const loader = new GLTFLoader();
for (const [id, file] of Object.entries(files)) loader.load('items/glb/' + file + '.glb', gltf => { models[id] = gltf; renderer.compileAsync(gltf.scene, cam, scene).catch(() => {}); }, undefined, () => {});

function instance(drop, id) {
  let inst = instances.get(drop);
  if (inst && inst.id === id) return inst;
  const gltf = models[id], root = gltf.scene.clone(true), holder = new THREE.Group(); holder.add(root);
  const mixer = new THREE.AnimationMixer(root);
  if (gltf.animations[0]) { const a = mixer.clipAction(gltf.animations[0]); a.play(); a.time = Math.random() * 12; }
  const crate = /lada$/.test(files[id]) || /^m_/.test(id); // a ládák lassabban forognak (Sanyi kérése)
  inst = {id, holder, mixer, phase:Math.random() * 6.28, spin:crate ? .3 + Math.random() * .15 : .6 + Math.random() * .5};
  instances.set(drop, inst); return inst;
}

// list: [{drop, id, x, y, size}] · visszaadja, melyik zsákmányokat rajzolta ki (a többit a régi rajzoló viszi)
function draw(ctx, list, view) {
  const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
  const done = new Set(), todo = list.filter(e => models[e.id]);
  const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(view.pw * dpr), h = Math.round(view.ph * dpr);
  if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); // már üres pályán elkészül, így az első zsákmány nem akaszt meg
  if (!todo.length) return done;
  cam.left = view.x; cam.right = view.x + view.w; cam.top = -view.y; cam.bottom = -(view.y + view.h); cam.updateProjectionMatrix();
  for (const child of [...scene.children]) if (child.isGroup) scene.remove(child);
  for (const e of todo) {
    const inst = instance(e.drop, e.id), size = (info[files[e.id]] || own[files[e.id]])?.size || 16, want = e.size * .68; // Sanyi: a 3D modell fele akkora
    inst.holder.scale.setScalar(want / size);
    inst.holder.position.set(e.x, -e.y, 0);
    inst.phase += dt * inst.spin;
    inst.holder.rotation.set(.38, inst.phase, 0);
    inst.mixer.update(dt);
    scene.add(inst.holder); done.add(e.drop);
  }
  // halvány fényudvar a modell alatt, a tárgy színében
  // erős, lüktető fényudvar a tárgy színében, hogy messziről is látszódjon (Sanyi kérése)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const e of todo) {
    const c = (info[files[e.id]] || own[files[e.id]])?.color || '#9fd4ff', pulse = .85 + .15 * Math.sin(now / 420 + e.x * .01), r = e.size * 1.5 * pulse;
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
    g.addColorStop(0, c + 'cc'); g.addColorStop(.25, c + '77'); g.addColorStop(.6, c + '26'); g.addColorStop(1, c + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  renderer.render(scene, cam);
  // csak a tárgyak körüli részt másolja át, nem az egész képernyőt
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const e of todo) { const r = e.size * 1.6 + 4; x0 = Math.min(x0, e.x - r); y0 = Math.min(y0, e.y - r); x1 = Math.max(x1, e.x + r); y1 = Math.max(y1, e.y + r); }
  const kx = w / view.w, ky = h / view.h, sx = Math.max(0, Math.floor((x0 - view.x) * kx)), sy = Math.max(0, Math.floor((y0 - view.y) * ky)), sw = Math.min(w, Math.ceil((x1 - view.x) * kx)) - sx, sh = Math.min(h, Math.ceil((y1 - view.y) * ky)) - sy;
  if (sw > 0 && sh > 0) ctx.drawImage(canvas, sx, sy, sw, sh, view.x + sx / kx, view.y + sy / ky, sw / kx, sh / ky);
  return done;
}
// Kis 3D képek (rakéták repülés közben, javítórobot): egyszer kirajzolja a modellt egy saját vászonra, képkockánként (animációval)
// Sanyi: ami még 2D volt, az is 3D legyen. sprite(file, frame, frames) → vászon vagy null, amíg töltődik
const sCanvas = document.createElement('canvas'), SR = 128;
const sRenderer = new THREE.WebGLRenderer({canvas:sCanvas, alpha:true, antialias:true}); sRenderer.debug.checkShaderErrors = false; sRenderer.setClearColor(0, 0); sRenderer.setSize(SR, SR, false);
const sScene = new THREE.Scene(); sScene.add(new THREE.AmbientLight(0xffffff, 1.7));
const sSun = new THREE.DirectionalLight(0xffffff, 2.4); sSun.position.set(-.5, 1, .7); sScene.add(sSun);
const sRim = new THREE.DirectionalLight(0x9fd4ff, 1); sRim.position.set(.6, .5, -.8); sScene.add(sRim);
const sGltf = {}, sLoading = {}, sCache = {};
// Kész képek (items/sprite): az első rakétánál a modell betöltése és kirajzolása ~0,2 mp-re megállította a játékot (Sanyi 2026-12-25: „leesik az FPS”).
// Ugyanezzel a rajzolóval készültek a modellekből; ha egy modell változik, a képét újra kell készíteni. Ami nincs itt, azt továbbra is a modellből rajzolja.
fetch('items/sprite/adat.json').then(r => r.json()).then(lap => { for (const [file, [n, len]] of Object.entries(lap)) {
  const im = new Image(); im.src = 'items/sprite/' + file.split('/').pop() + '.png';
  im.decode().then(async () => { for (let i = 0; i < n; i++) { const b = await createImageBitmap(im, i * SR, 0, SR, SR); b.len = len[i]; sCache[file + '|' + i] ||= b; } }).catch(() => {});
} }).catch(() => {});
function sprite(file, frame = 0, frames = 1) {
  const key = file + '|' + frame; if (sCache[key]) return sCache[key];
  const g = sGltf[file];
  if (!g) { if (!sLoading[file]) { sLoading[file] = 1; loader.load('items/glb/' + file + '.glb', x => { sGltf[file] = x; }, undefined, () => {}); } return null; }
  const root = g.scene.clone(true); root.updateMatrixWorld(true);
  const clip = g.animations[0];
  if (clip) { const m = new THREE.AnimationMixer(root); m.clipAction(clip).play(); m.setTime(clip.duration * frame / frames); root.updateMatrixWorld(true); }
  const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  // felülnézet (+Y felől); a hosszú tengely jobbra mutat, ha a modell állva van (Y a leghosszabb), akkor eldönti, orral jobbra
  const holder = new THREE.Group(); root.position.sub(c); holder.add(root);
  const upright = sz.y > sz.x * 1.3 && sz.y > sz.z * 1.3;
  if (upright) holder.rotation.z = -Math.PI / 2;
  else if (/_rocket$|^(sorozatraketa|jegeso|szornyirto|pajzsszivo-sorozat-ii?|pilotavadasz|viharszivo)$/.test(file)) holder.rotation.y = Math.PI; // a sorozatrakéták orra a modellben balra áll
  sScene.add(holder); holder.updateMatrixWorld(true);
  const b2 = new THREE.Box3().setFromObject(holder), s2 = b2.getSize(new THREE.Vector3()), half = Math.max(s2.x, s2.z) / 2 * 1.08;
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, -1e4, 1e4); cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  sRenderer.render(sScene, cam); sScene.remove(holder);
  const out = document.createElement('canvas'); out.width = out.height = SR; out.getContext('2d').drawImage(sCanvas, 0, 0);
  out.len = s2.x / (half * 2); // a modell hossza a kép szélességéhez képest
  return (sCache[key] = out);
}
window.loot3d = {draw, sprite, get count() { return Object.keys(models).length; }};
