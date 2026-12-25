// 3D hajók (Codex V14 Hajótár, Three.js): minden hajómodellt egyszer, felülnézetből lerajzol egy képre,
// a game.js ship() pedig ezt a képet forgatja a régi 2D rajz helyett. Amíg a modell nem töltődött be, marad a régi rajz.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';
import {clone as boneClone} from './vendor/three/addons/utils/SkeletonUtils.js';

const RES = 384, sprites = {}, loading = {};
const canvas = document.createElement('canvas'); canvas.width = canvas.height = RES;
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, preserveDrawingBuffer:true}); renderer.debug.checkShaderErrors = false;
renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace;
const loader = new GLTFLoader();
// Felszerelés a hajókon pontosan úgy, ahogy a Codex V14 Stilus-14 nézegetője teszi fel (stilus.cjs alapján):
// alul középen rakétavető, alul forgótalpon 2 vagy 4 lézer, a hajtóműveknél hajtómű-egységek, felül középen pajzsgenerátor.
const parts = {}, LASERS = ['szikra-i', 'szikra-ii', 'szikra-iii', 'tuske', 'vadaszsugar-i', 'vadaszsugar-ii', 'javito-lezer'], LFIT = [26, 29, 32, 24, 29, 33, 30];
let rows = [];
const partsReady = Promise.all([
  ...LASERS.map(k => ['laser_' + k, 'items/glb/' + k + '.glb']), ['drive', 'items/glb/hajtomu-vi.glb'], ['shield', 'items/glb/pajzsgenerator-vi.glb'], ['pod', 'items/glb/raketaveto-i-3.glb']
].map(([k, f]) => loader.loadAsync(f).then(g => { parts[k] = g.scene; }).catch(() => {})).concat(fetch('ships3d/ships.json').then(r => r.json()).then(r => { rows = r; }).catch(() => {})));
function equip(scene, file) {
  if (file.startsWith('npc_')) return; // a szörnyekre és NPC-kre nem kerül felszerelés
  const T = THREE, body = scene.getObjectByName('body'); if (!body) return;
  const j = Math.max(0, rows.findIndex(r => r.id === file)), row = rows[j] || {}, admin = file.startsWith('admin_');
  const count = ({swift:1, sail:2, forge:2, hawk:3, rover:3, wasp:4, maul:4, raven:6, colossus:10})[file] || (typeof slotTable !== 'undefined' && slotTable[file]?.[0]) || 15;
  const cfg = {laser:admin || count < 6 ? 2 : 4, shield:1, drive:2, pod:1, tubes:3, beam:admin ? 2 : count < 5 ? 0 : count < 10 ? 1 : 2};
  const lasers = LASERS.map(k => parts['laser_' + k]); if (lasers.some(x => !x)) return;
  const sizes = lasers.map((l, i) => { const b = new T.Box3().setFromObject(l, true); return b.min.clone().negate().max(b.max).multiplyScalar(26 / LFIT[i]); });
  const fit = (g, index) => { const part = lasers[index].clone(); part.scale.multiplyScalar(26 / LFIT[index]); g.add(part); };
  scene.updateMatrixWorld(true); body.updateWorldMatrix(true, true);
  const surface = body.children.filter(q => q.isMesh), tris = [], cache = new Map();
  body.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position, idx = m.geometry.index, mat = body.matrixWorld.clone().invert().multiply(m.matrixWorld);
    for (let t = 0; t < (idx ? idx.count : a.count); t += 3) { const v = [0, 1, 2].map(k => new T.Vector3().fromBufferAttribute(a, idx ? idx.getX(t + k) : t + k).applyMatrix4(mat)); const b = new T.Box3().setFromPoints(v); if (b.min.y < 0) tris.push({v, b}); } });
  function floor(x, z, r) { const key = [x, z, r].join(); if (cache.has(key)) return cache.get(key); let low = 0;
    for (const {v, b} of tris) { if (b.min.y >= low || b.min.x > x + r || b.max.x < x - r || b.min.z > z + r || b.max.z < z - r) continue; let poly = v;
      for (const axis of ['x', 'z']) for (const sign of [1, -1]) { const out = [], c = axis === 'x' ? x : z;
        for (let i = 0; i < poly.length; i++) { const a = poly[i], b2 = poly[(i + 1) % poly.length], d = (a[axis] - c) * sign - r, e = (b2[axis] - c) * sign - r; if (d <= 0) out.push(a); if ((d > 0) !== (e > 0)) out.push(a.clone().lerp(b2, d / (d - e))); }
        poly = out; }
      for (const p of poly) low = Math.min(low, p.y); }
    cache.set(key, low); return low; }
  function sugar(x, z, s) { const ray = new T.Raycaster(body.localToWorld(new T.Vector3(x, 80 * s, z)), new T.Vector3(0, -s, 0)); const p = ray.intersectObjects(surface, false)[0]; if (!p) return; return {x, z, y:body.worldToLocal(p.point).y, m:p.object.material.name}; }
  // Magasságtérkép: minden lapot egyszer vetít a rácsra, így a pontokhoz nem kell egyenként sugarat lőni (hajófajtánként 150–220 ms-os akadás volt, 2026-12-25)
  const RX = -35, RW = 74, RH = 33, terkep = {};
  for (const s of [1, -1]) terkep[s] = {y:new Float64Array(RW * RH).fill(-s * Infinity), m:new Array(RW * RH), el:new Float64Array(RW * RH).fill(-s * Infinity)}; // el: lap pontos szélére eső találat, ott a sugár dönt
  { const inv = body.matrixWorld.clone().invert(), P = [0, 1, 2].map(() => new T.Vector3());
    for (const q of surface) { const pos = q.geometry.attributes.position, idx = q.geometry.index, mat = inv.clone().multiply(q.matrixWorld), tukor = mat.determinant() < 0 ? -1 : 1, side = q.material.side, name = q.material.name;
      for (let t = 0, n = idx ? idx.count : pos.count; t < n; t += 3) {
        const [a, b, c] = P; P.forEach((v, k) => v.fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(mat));
        const D = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (Math.abs(D) < 1e-12) continue;
        const felfele = -D * tukor > 0; // a lap felfelé néz-e
        const x0 = Math.max(RX, Math.ceil(Math.min(a.x, b.x, c.x) - 1e-7)), x1 = Math.min(RX + RW - 1, Math.floor(Math.max(a.x, b.x, c.x) + 1e-7)), z0 = Math.max(0, Math.ceil(Math.min(a.z, b.z, c.z) - 1e-7)), z1 = Math.min(RH - 1, Math.floor(Math.max(a.z, b.z, c.z) + 1e-7));
        for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
          const u = ((x - a.x) * (c.z - a.z) - (c.x - a.x) * (z - a.z)) / D, v = ((b.x - a.x) * (z - a.z) - (x - a.x) * (b.z - a.z)) / D; if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue; const szel = u < 1e-6 || v < 1e-6 || u + v > 1 - 1e-6;
          const y = a.y + u * (b.y - a.y) + v * (c.y - a.y), i = (x - RX) * RH + z;
          for (const s of [1, -1]) if ((side === T.DoubleSide || (side === T.BackSide) !== (felfele === (s > 0))) ) { if (szel) { if ((y - terkep[s].el[i]) * s > 0) terkep[s].el[i] = y; } else if ((y - terkep[s].y[i]) * s > 0) { terkep[s].y[i] = y; terkep[s].m[i] = name; } }
        } } } }
  function hit(x, z, s) {
    if (file === 'ev_tok_b' || !Number.isInteger(x) || !Number.isInteger(z) || x < RX || x >= RX + RW || z < 0 || z >= RH) return sugar(x, z, s);
    const i = (x - RX) * RH + z, y = terkep[s].y[i]; if (Number.isFinite(terkep[s].el[i]) && (terkep[s].el[i] - y) * s > -1e-4) return terkep[s].k?.[i] !== undefined ? terkep[s].k[i] || undefined : ((terkep[s].k ||= [])[i] = sugar(x, z, s) || null) || undefined; return Number.isFinite(y) ? {x, z, y, m:terkep[s].m[i]} : undefined; }
  let used = [];
  for (const s of [1, -1]) {
    const points = [];
    for (let x = -32; x <= 36; x += 2) for (let z = 0; z <= 32; z += 2) { const h = hit(x, z, s); if (h && (s < 0 || !['plasma', 'hot', 'faction', 'vent'].includes(h.m)) && hit(x - 2, z, s) && hit(x + 1, z, s)) points.push(h); }
    // Sanyi 2026-12-24: a pajzsgenerátor a hajó testén legyen, a pilótafülke mögött, ne az orrán az üveg előtt
    const glass = []; if (s > 0) for (let x = -32; x <= 36; x += 1) { const h = hit(x, 0, 1); if (h && /^(plasma|canopy|faction)/.test(h.m)) glass.push(x); }
    const cabin = glass.filter(x => glass.includes(x - 1) && glass.includes(x + 1)); // legalább 3 egység hosszú üveg, a kis lámpák nem számítanak
    let nose = Infinity, long = 0; for (let i = 0; i < cabin.length;) { let j = i; while (cabin[j + 1] === cabin[j] + 1) j++; if (j - i + 1 >= long) { long = j - i + 1; nose = cabin[i]; } i = j + 1; } // a fülke a leghosszabb üveg
    const choose = center => { let best, score = -Infinity;
      for (const h of points) { if (center ? h.z !== 0 : h.z < 4) continue; let v = -Math.abs(h.x + 3) * .22 - Math.abs(h.z - 8) * .21 - Math.abs(h.y) * .04;
        if (center) { if (h.x > nose) v -= 90; if (cabin.some(x => Math.abs(x - h.x) < 4)) v -= 8; v -= Math.max(0, h.x - 2) * .4; }
        for (const c of body.children) if (c.userData.kind === 'drive' && Math.abs(c.position.x - h.x) < 5 && Math.abs(Math.abs(c.position.z) - h.z) < 4) v -= 30;
        if (v > score) { score = v; best = h; } }
      if (best) used.push(best); return best; };
    const add = (kind, h) => { if (!h) return; for (const sign of h.z ? [-1, 1] : [1]) {
      const g = new T.Group(); if (kind === 'shield') g.add(parts.shield.clone()); if (kind === 'laser') fit(g, cfg.beam);
      const k = kind === 'shield' ? .175 : h.scale; g.scale.setScalar(k); g.rotation.z = kind === 'shield' ? 0 : -Math.PI / 2; g.position.set(h.x, h.y + s * (kind === 'shield' ? 1.58 : .7), sign * h.z);
      if (kind === 'laser') {
        const mount = new T.Group(); mount.position.set(h.x, h.y, sign * h.z); mount.rotation.x = Math.PI;
        const depth = Math.max(0, h.y - floor(h.x, sign * h.z, h.reach)), lift = depth + Math.max(2.12, ...sizes.map(v => v.x * k + .38)), ext = lift - 2.12;
        if (ext > .001) { const collar = new T.Mesh(new T.CylinderGeometry(1.33, 1.67, ext + .42, 12), new T.MeshStandardMaterial({color:0x374963})); collar.position.y = ext / 2; mount.add(collar); }
        for (const [y, r, u, t, c] of [[-.16, 1.85, 1.85, 1.03, 0x243546], [.46, 1.78, 1.57, .34, 0xb7c9dc], [.734, 1.39, 1.39, .24, 0xffcf38], [1.12, 1.18, .74, .66, 0x415572]]) {
          const part = new T.Mesh(new T.CylinderGeometry(u, r, t, 12), new T.MeshStandardMaterial({color:c, emissive:c === 0xffcf38 ? 0xffaa18 : 0, emissiveIntensity:.75})); part.position.set(0, y + ext, 0); mount.add(part); }
        const spin = new T.Group(); g.position.set(.85, lift, 0); spin.add(g); mount.add(spin); mount.userData.kind = 'laser'; body.add(mount);
      } else { g.userData.kind = kind; body.add(g); }
    } };
    if (s > 0) {
      // hajtómű-egységek a hajtóműpontoknál (alapból 2), felül középen 1 pajzsgenerátor
      const ports = body.children.filter(q => q.name.startsWith('engine_')).sort((a, b) => Math.abs(b.position.z) - Math.abs(a.position.z));
      if (ports.length >= cfg.drive) for (const {position:p} of ports.slice(0, cfg.drive)) { const z = p.z, x = p.x + 2.7, h = hit(x, z, 1); if (!h) continue;
        const k = Math.min(.084, Math.abs(z) * .0363) * .45, g = new T.Group(); g.add(parts.drive.clone()); /* Sanyi: a hajtómű-modul fele akkora (kicsit kevesebb) */ g.scale.setScalar(k); g.position.set(x, h.y + 8 * k, z); g.userData.kind = 'drive'; body.add(g); }
      add('shield', choose(true));
    } else {
      // alul középen a rakétavető
      const ports = body.children.filter(q => q.name.startsWith('engine_'));
      const c = points.filter(h => h.z === 0).sort((a, b) => Math.abs(a.x + 2) - Math.abs(b.x + 2))[0];
      if (c) { const g = new T.Group(); g.add(parts.pod.clone()); g.scale.set(.112, .084, .112); g.rotation.z = Math.PI; g.position.set(c.x, c.y - 1.6, 0); g.userData.kind = 'pod'; body.add(g); }
      // lézerek alul, forgótalpon (2 vagy 4)
      const qty = cfg.laser, scale = admin ? (qty === 4 ? .31 : .37) : .30, reach = Math.max(...sizes.map(v => Math.hypot(v.y * scale + .85, v.z * scale))) + .15;
      const extra = h => Math.max(0, h.y - floor(h.x, h.z, reach));
      let best, score = -Infinity;
      for (const a of points) { if (a.z < 4 || a.x < -14) continue;
        const targets = qty === 2 ? [a] : points.filter(b => b.x === a.x && b.z >= a.z + 4);
        for (const b of targets) { const [xx, zz, gap] = [[24, 7, 4], [4, 24, 6], [9, 9, 6], [0, 14, 4], [18, 16, 4], [-5, 18, 6]][j % 6];
          let v = -.17 * Math.abs(a.x - xx) - .22 * Math.abs(a.z - zz) - .32 * Math.abs(b.y - a.y) - .52 * Math.abs(b.z - a.z - (qty === 4 ? gap : 0));
          if (ports.some(({position:p}) => Math.abs(p.x + 3 - b.x) < 9 && Math.abs(Math.abs(p.z) - b.z) < 6)) v -= 9;
          if (ports.some(({position:p}) => Math.abs(p.x + 3 - a.x) < 9 && Math.abs(Math.abs(p.z) - a.z) < 6)) v -= 9;
          if (c && a.z < reach + 1.9 && Math.abs(a.x - c.x) < reach + 3.1) v -= 45;
          if (v <= score) continue; v -= 1.7 * (extra(a) + extra(b)); if (qty === 4 && b.z - a.z < 6) v -= 2.2;
          if (v > score) { best = qty === 2 ? [a] : [a, b]; score = v; } } }
      for (const h of best || []) add('laser', {...h, scale, reach});
    }
    used = [];
  }
  scene.updateMatrixWorld(true);
}

// Ahol a modellben nincs bejelölve a hajtómű (eseményhajók, prémium kinézetek, Szikra), ott a hátrafelé néző izzó lapokból keressük meg a fúvókákat
function findEngines(root) {
  const T = THREE, box = new T.Box3().setFromObject(root), len = box.max.x - box.min.x, mid = (box.min.z + box.max.z) / 2, found = {}, event = !!root.getObjectByName('crest');
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), e = new T.Vector3();
  root.traverse(o => {
    if (!o.isMesh || !o.visible || o.userData.kind || o.parent?.userData.kind) return;
    const g = o.geometry, p = g.attributes.position, ix = g.index, mats = Array.isArray(o.material) ? o.material : [o.material], total = ix ? ix.count : p.count;
    for (const part of g.groups.length ? g.groups : [{start:0, count:total, materialIndex:0}]) {
      const name = /^(hot|plasma|steel|carbon)/.exec(mats[part.materialIndex]?.name || '')?.[1]; if (!name) continue;
      for (let i = part.start; i < Math.min(total, part.start + part.count); i += 3) {
        const at = (v, k) => v.fromBufferAttribute(p, ix ? ix.getX(k) : k).applyMatrix4(o.matrixWorld); at(a, i); at(b, i + 1); at(c, i + 2);
        n.subVectors(b, a).cross(e.subVectors(c, a)); const area = n.length() / 2; if (!area || n.x / (area * 2) > -.75) continue; // csak ami hátrafelé néz
        const x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3; if (x > box.min.x + len * (event ? .4 : .55)) continue;
        const list = found[name] ||= []; let q = list.find(q => Math.hypot(q.x - x, q.z - z) < len * .05);
        if (!q) list.push(q = {x, z, area:0}); q.x = (q.x * q.area + x * area) / (q.area + area); q.z = (q.z * q.area + z * area) / (q.area + area); q.area += area;
      }
    }
  });
  // eseményhajó: nincs izzó fúvóka, a hátul kiálló két sötét hajtóműcső vége számít
  const tube = [...(found.steel || []), ...(found.carbon || [])].filter(q => Math.abs(q.z - mid) > len * .04 && Math.abs(q.z - mid) < len * .24);
  const back = Math.min(...tube.map(q => q.x)) + len * .1, ends = tube.filter(q => q.x < back).sort((q, w) => q.x - w.x).filter((q, i, all) => !all.slice(0, i).some(w => Math.abs(w.z - q.z) < len * .05));
  const list = event ? ends : found.hot || found.plasma; if (!list?.length) return [];
  const top = Math.max(...list.map(q => q.area));
  return list.filter(q => q.area > top * .3).sort((q, w) => q.x - w.x).slice(0, 6).map(q => [q.x, q.z]);
}
// a hajó valódi körvonala 48 irányban a kép közepétől, a modell hosszához mérve (0 = orr, óramutató szerint): ez alá kerül a név és a csíkok
function outline(sp) {
  if (sp.reach) return sp.reach;
  const size = sp.img.width, d = sp.img.getContext('2d').getImageData(0, 0, size, size).data, out = Array(48).fill(0), cs = out.map((_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)]), step = Math.max(1, Math.round(size / 96));
  for (let y = 0; y < size; y += step) for (let x = 0; x < size; x += step) if (d[(y * size + x) * 4 + 3] > 100) { const u = (x / size - .5) * sp.span, v = (y / size - .5) * sp.span; for (let i = 0; i < 48; i++) { const r = u * cs[i][0] + v * cs[i][1]; if (r > out[i]) out[i] = r; } }
  return sp.reach = out;
}
// Az új, csuklós szörnyek (docs/Szornyek): a modell orra −X felé néz, a mozgásuk a ships3d/szornyek.json-ból jön [rész, tengely, kitérés, fázis, sebesség]
let beasts = {}; fetch('ships3d/szornyek.json').then(r => r.json()).then(r => { beasts = r; }).catch(() => {});
function beastFit(gltf) {
  if (!gltf.file.startsWith('npc_') || !gltf.scene.getObjectByProperty('isMesh', true)) return;
  let own = false; gltf.scene.traverse(o => { if (o.material?.name === 'b_test') own = true; }); if (!own) return;
  // egyetlen csontvázas háló, színek a csúcspontokban (docs/Szornyek/jatek.py): test, saját fényű részek, áttetsző hártya
  gltf.scene.traverse(o => { const m = o.material; if (!m) return; o.frustumCulled = false;
    if (m.name === 'b_test') { m.metalness = 0; m.roughness = .55; m.color.setScalar(1.9); }
    else o.material = new THREE.MeshBasicMaterial({name:m.name, vertexColors:true, side:THREE.DoubleSide, transparent:m.name === 'b_hartya', opacity:m.name === 'b_hartya' ? .85 : 1}); });
  const g = new THREE.Group(); gltf.scene.rotation.y = Math.PI; g.add(gltf.scene); gltf.scene = g; gltf.beast = true;
}
function copyOf(gltf) { return gltf.beast ? boneClone(gltf.scene) : gltf.scene.clone(true); }
const AXES = {x:['x', 1], y:['z', -1], z:['y', 1]}; // Blender → glTF
function beastMove(L, t) {
  t *= 1.5;
  for (const [n, ax, a, ph, sp] of beasts[L.file] || []) { const o = L.nodes[n]; if (!o) continue;
    if (ax === 's') o.scale.setScalar(1 + a * Math.sin(t * sp + ph));
    else if (ax.length === 2) { const [q, j] = AXES[ax[1]]; o.rotation[q] = j * t * sp * a; }
    else { const [q, j] = AXES[ax]; o.rotation[q] = j * a * Math.sin(t * sp + ph); } }
}
const rollJobs = [];
function render(gltf, hide = '') {
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, .85));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-.5, 1, -.4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, 1); rim.position.set(.6, .5, .8); scene.add(rim);
  const root = copyOf(gltf); scene.add(root); root.updateMatrixWorld(true); equip(root, gltf.file);
  root.traverse(o => { if (o.userData.kind && hide.includes(o.userData.kind)) o.visible = false; });
  addShell(root, gltf.file, hide);
  const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const half = Math.max(s.x, s.z, s.y * 1.6) / 2 * 1.06;
  // a hajtóművek (Codex engine_ pontjai) helye a felülnézeti képen, a modell hosszához mérve: a láng csak innen jön
  const engines = []; root.updateMatrixWorld(true);
  root.traverse(o => { if (/^engine_/.test(o.name)) { const v = o.getWorldPosition(new THREE.Vector3()); engines.push([(v.x - c.x) / s.x, (v.z - c.z) / s.x, (v.y - c.y) / s.x]); } });
  if (!engines.length) engines.push(...findEngines(root).map(([x, z]) => [(x - c.x) / s.x, (z - c.z) / s.x]));
  // felülről nézünk le: képernyő jobbra = +X (orr), lefelé = +Z (jobb szárny)
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, -1e4, 1e4);
  cam.position.set(c.x, c.y + 1000, c.z); cam.up.set(0, 0, -1); cam.lookAt(c);
  // bedőlés: ROLLS fokban az orr tengelye körül (+ = jobbra dől, a jobb szárny lefelé), ebből választ a játék kanyarodáskor
  const pivot = new THREE.Group(); pivot.position.copy(c); scene.add(pivot); root.position.sub(c); pivot.add(root);
  const shoot = i => { // egy dőlés képe és a pirosas párja
    pivot.rotation.x = ROLLS[i] * Math.PI / 180; pivot.updateMatrixWorld(true);
    renderer.render(scene, cam);
    const out = document.createElement('canvas'); out.width = out.height = RES; out.getContext('2d').drawImage(canvas, 0, 0);
    const r = document.createElement('canvas'); r.width = r.height = RES; const g = r.getContext('2d');
    g.drawImage(out, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,50,70,.28)'; g.fillRect(0, 0, RES, RES);
    frames[i] = out; red[i] = r;
    for (const set of [frames, red]) createImageBitmap(set[i]).then(b => { set[i] = b; }, () => {}); // a kész képként tárolt rajz gyorsabban kerül a képernyőre
  };
  // először csak az egyenes kép készül el, a dőlések a következő képkockákban egyenként (különben az új hajófajta 0,1-0,2 mp-re megakasztaná a játékot)
  const mid = ROLLS.indexOf(0), frames = [], red = []; shoot(mid);
  const plain = frames[mid], foe = red[mid];
  ROLLS.forEach((_, i) => { if (i !== mid) { frames[i] = plain; red[i] = foe; rollJobs.push(() => shoot(i)); } });
  // a kép oldalhossza a modell hosszához képest (a game.js a 2D rajz hosszához igazítja)
  return {img:plain, hostile:foe, frames, red, span:half * 2 / s.x, tall:s.y / s.x, engines};
}
const ROLLS = [-28, -22, -17, -13, -10, -8, -6, -4.5, -3, -1.5, 0, 1.5, 3, 4.5, 6, 8, 10, 13, 17, 22, 28];
// hide: a rejtett részek nevei (pl. 'laser,pod'); minden változat külön képként tárolódik
const gltfs = {};
// Sanyi 2026-12-17: páncélmodullal a hajón látszanak az acéllemezek (Acélflotta-V5 héjak, ships3d/acel/<hajó>.glb)
const shells = {};
function shellReady(file, hide) {
  if (!hide.includes('acel')) return true;
  if (shells[file] === undefined) { shells[file] = 0; loader.load('ships3d/acel/' + file.split('/').pop() + '.glb', g => { shells[file] = g.scene; }, undefined, () => { shells[file] = null; }); }
  return shells[file] !== 0;
}
function addShell(root, file, hide) {
  const sh = hide.includes('acel') && shells[file]; if (!sh) return;
  const c = sh.clone(true), body = root.getObjectByName('body') || root;
  root.add(c); root.updateMatrixWorld(true); body.attach(c);
  for (const o of [...c.children]) if (o.name.startsWith('at_')) root.getObjectByName(o.name.slice(3))?.add(o); // a mozgó rész lapjai a résszel mozognak (docs/Szornyek/pancel_heja.py)
}
function sprite(file, hide = '') {
  if (!shellReady(file, hide)) hide = hide.replace(/,?acel/, '');
  const key = file + '|' + hide;
  if (sprites[key] !== undefined) return sprites[key];
  if (gltfs[file]) { try { sprites[key] = render(gltfs[file], hide); } catch (e) { sprites[key] = null; } return sprites[key]; }
  if (!loading[file]) { loading[file] = true; partsReady.then(() => loader.load('ships3d/' + file + '.glb', gltf => { gltf.file = file; beastFit(gltf); gltfs[file] = gltf; }, undefined, () => { sprites[key] = null; gltfs[file] = null; })); }
  if (gltfs[file] === null) sprites[key] = null;
  return null;
}
// Élő rajz a Codex saját Idle animációjával (4 mp: a test lebeg és billen, lámpák pulzálnak, hajtóművek izzanak),
// pont úgy, mint a Hajótárban. Képkockánként legfeljebb LIVE_MAX hajó, a többi a kész képet kapja.
const lives = {}, LIVE_MAX = 16; let liveFrame = -1, liveCount = 0;
const tintCanvas = document.createElement('canvas'); tintCanvas.width = tintCanvas.height = RES; const tintCtx = tintCanvas.getContext('2d');
function liveSetup(file, hide) {
  const gltf = gltfs[file]; if (!gltf) return null;
  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0xffffff, .85));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-.5, 1, -.4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, 1); rim.position.set(.6, .5, .8); scene.add(rim);
  const root = copyOf(gltf); root.updateMatrixWorld(true); equip(root, file);
  root.traverse(o => { if (o.userData.kind && hide.includes(o.userData.kind)) o.visible = false; });
  addShell(root, file, hide);
  // Sanyi 2026-12-25 (kevés FPS a tömegben): a közös anyagokat és a kétoldalas üveget a three.js képkockánként újra beállította, ez vitte az idő harmadát. Saját másolat és egy menet kell.
  { const own = new Map(), copy = m => { if (!m) return m; if (!own.has(m)) { const n = m.clone(); n.forceSinglePass = true; own.set(m, n); } return own.get(m); }; root.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(copy) : copy(o.material); }); }
  const box = new THREE.Box3().setFromObject(root), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
  const half = Math.max(sz.x, sz.z, sz.y * 1.6) / 2 * 1.06;
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, -1e4, 1e4); cam.position.set(c.x, c.y + 1000, c.z); cam.up.set(0, 0, -1); cam.lookAt(c);
  // tip: a nézet dőlése, yaw: a hajó iránya, pivot: a bedőlés (felülnézetben az első kettő 0)
  const tip = new THREE.Group(), yaw = new THREE.Group(), pivot = new THREE.Group(); tip.position.copy(c); scene.add(tip); tip.add(yaw); yaw.add(pivot); root.position.sub(c); pivot.add(root);
  // döntve bármerre fordulhat, ezért a kép akkora, hogy a legtávolabbi pontja is beleférjen
  let far = 0; tip.updateMatrixWorld(true); const v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh || !o.visible) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) far = Math.max(far, v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).distanceTo(c)); });
  far = (far || half) * 1.08;
  const camT = new THREE.OrthographicCamera(-far, far, far, -far, -1e4, 1e4); camT.position.copy(cam.position); camT.up.copy(cam.up); camT.lookAt(c);
  const nodes = {}; if (gltf.beast) root.traverse(o => { if (o.name) nodes[o.name] = o; });
  const mixer = new THREE.AnimationMixer(root), clip = gltf.animations[0]; if (clip) mixer.clipAction(clip).play();
  return {file, scene, cam, camT, tip, yaw, pivot, mixer, nodes:gltf.beast ? nodes : null, dur:clip ? clip.duration : 4, span:half * 2 / sz.x, spanT:far * 2 / sz.x, long:sz.x, wide:sz.z};
}
// a modell beállítása egy képhez; view: {tilt: a nézet dőlése, yaw: a hajó iránya} (radián), felülnézetben nincs
function pose(L, rollDeg, t, view) {
  if (L.nodes) beastMove(L, t); else L.mixer.setTime(((t % L.dur) + L.dur) % L.dur);
  L.tip.rotation.x = view ? -view.tilt : 0; L.yaw.rotation.y = view ? -view.yaw : 0; L.pivot.rotation.x = rollDeg * Math.PI / 180; L.tip.updateMatrixWorld(true);
  return view ? L.camT : L.cam;
}
function live(file, hide, rollDeg, t, hostile, frame) {
  if (!shellReady(file, hide)) hide = hide.replace(/,?acel/, '');
  if (frame !== liveFrame) { liveFrame = frame; liveCount = 0; }
  if (liveCount >= LIVE_MAX || !gltfs[file]) return null;
  const key = file + '|' + hide; let L = lives[key];
  if (L === undefined) { try { L = lives[key] = liveSetup(file, hide); } catch (e) { L = lives[key] = null; } }
  if (!L) return null;
  liveCount++;
  renderer.render(L.scene, pose(L, rollDeg, t));
  if (!hostile) return {img:canvas, span:L.span};
  tintCtx.globalCompositeOperation = 'copy'; tintCtx.drawImage(canvas, 0, 0);
  tintCtx.globalCompositeOperation = 'source-atop'; tintCtx.fillStyle = 'rgba(255,50,70,.28)'; tintCtx.fillRect(0, 0, RES, RES);
  return {img:tintCanvas, span:L.span};
}
// Közös kép az élő hajóknak (2026-12-25): eddig hajónként külön másolódott át a WebGL-kép, 14 hajónál ez képkockánként 12 ms volt.
// Most mind egy rácsba készül, és egyszer másolódik. A kért állás a következő képkockában látszik (a lebegésen ez nem vehető észre).
const AT = 4, atlas = {r:null, cells:new Map(), free:[...Array(AT * AT - 1).keys()], frame:0};
atlas.out = document.createElement('canvas'); atlas.out.width = atlas.out.height = RES * AT; atlas.ctx = atlas.out.getContext('2d');
// Sanyi 2026-12-25: döntött nézet. Amelyik hajó nem fér az élők közé, annak 48 irányból készül kis képe, mindig csak az, ami kell (képkockánként egy, a rács utolsó cellájában).
const DIRS = 48, SHEET = 192, sheets = {}, sheetJobs = [];
function tiltSprite(file, hide, view, hostile) { // {img, span, sx, sy, s} vagy null, amíg az az irány nincs kész
  if (!shellReady(file, hide)) hide = hide.replace(/,?acel/, '');
  const L = liveOf(file, hide); if (!L) return null;
  const key = file + '|' + hide + '|' + view.tilt.toFixed(3) + (hostile ? '!' : ''); let S = sheets[key];
  if (!S) { S = sheets[key] = {L, tilt:view.tilt, hostile, used:atlas.frame, state:[], img:document.createElement('canvas')}; S.img.width = SHEET * 8; S.img.height = SHEET * 6; S.ctx = S.img.getContext('2d');
    const old = Object.keys(sheets).sort((a, b) => sheets[a].used - sheets[b].used); while (old.length > 24) { const k = old.shift(); if (k !== key) delete sheets[k]; } } // legfeljebb 24 fajta képe marad a memóriában
  S.used = atlas.frame;
  const i = ((Math.round(view.yaw / (Math.PI * 2) * DIRS) % DIRS) + DIRS) % DIRS;
  if (!S.state[i]) { S.state[i] = 1; sheetJobs.push([S, i]); }
  return S.state[i] === 2 ? {img:S.img, span:L.spanT, sx:(i % 8) * SHEET, sy:Math.floor(i / 8) * SHEET, s:SHEET} : null;
}
// A drónok döntve (Sanyi 2026-12-25): ugyanúgy 48 irányból egy-egy kis kép a valódi modellről. tint: a design vagy a burkolat színe {color, filter}.
// Amíg egy irány készül, a legközelebbi kész irány látszik; null, amíg egy sincs. wide: a modell szélessége a képhez mérve
const DCELL = 144, droneSheets = {};
function droneTilt(file, view, tint) {
  if (gltfs[file] === undefined) { if (!loading[file]) { loading[file] = true; loader.load('ships3d/' + file + '.glb', g => { g.file = file; gltfs[file] = g; }, undefined, () => { gltfs[file] = null; }); } return null; }
  const L = liveOf(file, ''); if (!L) return null;
  const key = file + '|' + view.tilt.toFixed(3) + '|' + (tint ? tint.color + (tint.filter || '') : ''); let S = droneSheets[key];
  if (!S) { S = droneSheets[key] = {L, tilt:view.tilt, tint, cell:DCELL, state:[], img:document.createElement('canvas')}; S.img.width = DCELL * 8; S.img.height = DCELL * 6; S.ctx = S.img.getContext('2d');
    const old = Object.keys(droneSheets).sort((a, b) => (droneSheets[a].used || 0) - (droneSheets[b].used || 0)); while (old.length > 32) { const k = old.shift(); if (k !== key) delete droneSheets[k]; } }
  S.used = atlas.frame; let i = ((Math.round(view.yaw / (Math.PI * 2) * DIRS) % DIRS) + DIRS) % DIRS;
  if (!S.state[i]) { S.state[i] = 1; sheetJobs.push([S, i]); }
  if (S.state[i] !== 2) { let k = 1; while (k <= DIRS / 2 && S.state[(i + k) % DIRS] !== 2 && S.state[(i - k + DIRS) % DIRS] !== 2) k++; if (k > DIRS / 2) return null; i = S.state[(i + k) % DIRS] === 2 ? (i + k) % DIRS : (i - k + DIRS) % DIRS; }
  return {img:S.img, wide:L.wide / (L.spanT * L.long), sx:(i % 8) * DCELL, sy:Math.floor(i / 8) * DCELL, s:DCELL};
}
function liveOf(file, hide) { // a hajó élő színtere, ha a rajzoló már elkészült hozzá
  if (!gltfs[file]) return null;
  const key = file + '|' + hide; let L = lives[key];
  if (L === undefined) { try { L = lives[key] = liveSetup(file, hide); } catch (e) { L = lives[key] = null; } }
  if (!L) return null;
  if (!L.asked) { L.asked = true; atlasReady(); atlas.r.compileAsync(L.scene, L.cam).then(() => { L.ready = true; }, () => { L.ready = true; }); } // a rajzoló előkészítése a háttérben, addig a kész kép látszik
  return L.ready ? L : null;
}
function liveCell(unit, file, hide, rollDeg, t, hostile, view) { // {img, span, sx, sy, s} vagy null, amíg nincs kész
  if (!shellReady(file, hide)) hide = hide.replace(/,?acel/, '');
  const L = liveOf(file, hide), key = file + '|' + hide; if (!L) return null;
  let c = atlas.cells.get(unit);
  if (!c) { if (!atlas.free.length) return null; c = {i:atlas.free.shift(), done:'', me:unit === player}; atlas.cells.set(unit, c); }
  const look = key + (hostile ? '!' : '') + (view ? '^' : ''); Object.assign(c, {L, look, rollDeg, t, hostile, view, used:atlas.frame});
  if (c.done !== look) return null;
  return {img:atlas.out, span:view ? L.spanT : L.span, sx:(c.i % AT) * RES, sy:Math.floor(c.i / AT) * RES, s:RES};
}
function atlasReady() {
  if (atlas.r) return; atlas.r = new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); atlas.r.debug.checkShaderErrors = false;
  atlas.r.setClearColor(0x000000, 0); atlas.r.outputColorSpace = THREE.SRGBColorSpace; atlas.r.setSize(RES * AT, RES * AT, false); atlas.r.setScissorTest(true);
}
function liveFlush() { // a képkocka végén: a kért hajók egyetlen közös képre
  const job = sheetJobs.shift(); if (!job && rollJobs.length) rollJobs.shift()();
  let rows = 0; const list = [];
  for (const [unit, c] of atlas.cells) { if (c.used !== atlas.frame) { atlas.cells.delete(unit); atlas.free.push(c.i); atlas.free.sort((a, b) => a - b); } else { list.push(c); rows = Math.max(rows, Math.floor(c.i / AT) + 1); } }
  const H = RES * AT;
  if (job) { // egy irány képe annak, aki nem fér az élők közé
    const [S, i] = job, C = S.cell || SHEET, p = H - RES, x = (i % 8) * C, y = Math.floor(i / 8) * C;
    atlas.r.setViewport(p, 0, RES, RES); atlas.r.setScissor(p, 0, RES, RES); atlas.r.render(S.L.scene, pose(S.L, 0, 0, {tilt:S.tilt, yaw:i / DIRS * Math.PI * 2}));
    S.ctx.save(); S.ctx.beginPath(); S.ctx.rect(x, y, C, C); S.ctx.clip(); S.ctx.clearRect(x, y, C, C); if (S.tint?.filter) S.ctx.filter = S.tint.filter; S.ctx.drawImage(atlas.r.domElement, p, p, RES, RES, x, y, C, C);
    if (S.tint && !S.tint.filter) { S.ctx.globalCompositeOperation = 'color'; S.ctx.fillStyle = S.tint.color; S.ctx.fillRect(x, y, C, C); S.ctx.globalCompositeOperation = 'destination-in'; S.ctx.drawImage(atlas.r.domElement, p, p, RES, RES, x, y, C, C); }
    if (S.hostile) { S.ctx.globalCompositeOperation = 'source-atop'; S.ctx.fillStyle = 'rgba(255,50,70,.28)'; S.ctx.fillRect(x, y, SHEET, SHEET); }
    S.ctx.restore(); S.state[i] = 2;
  }
  atlas.frame++; if (!list.length) return;
  const crowd = list.length > 5; // tömegben a többiek képe minden második képkockában frissül, felváltva (a sajátod mindig)
  for (const c of list) {
    if (crowd && c.done === c.look && !c.me && (c.i + atlas.frame) % 2) continue;
    const x = (c.i % AT) * RES, y = Math.floor(c.i / AT) * RES, L = c.L;
    atlas.r.setViewport(x, H - y - RES, RES, RES); atlas.r.setScissor(x, H - y - RES, RES, RES);
    atlas.r.render(L.scene, pose(L, c.rollDeg, c.t, c.view)); c.done = c.look;
  }
  const g = atlas.ctx, h = rows * RES; g.globalCompositeOperation = 'copy'; g.drawImage(atlas.r.domElement, 0, 0, H, h, 0, 0, H, h);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,50,70,.28)';
  for (const c of list) if (c.hostile) g.fillRect((c.i % AT) * RES, Math.floor(c.i / AT) * RES, RES, RES);
}
// M.I.R.A. (Szárnysegéd) 3D, Codex 2026-12-19: ships3d/mira/mira_<szint>.glb, designok: design_<kulcs>.glb + designs.json
// show: mely minta-felszerelés látszódjon (laser, drive, shield, armor), a valódi felszerelés a mentésből jön
const mira = {cfg:null, glb:{}, spr:{}};
fetch('ships3d/mira/designs.json').then(r => r.json()).then(c => { mira.cfg = c; }).catch(() => { mira.cfg = false; });
function miraGlb(f) {
  if (mira.glb[f] === undefined) { mira.glb[f] = 0; loader.load('ships3d/mira/' + f, g => { mira.glb[f] = g; }, undefined, () => { mira.glb[f] = null; }); }
  return mira.glb[f];
}
function miraGear(root, L, show) { const cfg = mira.cfg; if (cfg) for (const part of [...(cfg.weaponMounts[L] || []), ...(cfg.equipmentMounts[L] || [])]) { const m = root.getObjectByName(part.node); if (m) m.visible = !!show[part.kind || 'laser']; } }
function miraSprite(level, look = '', show = {}) {
  const cfg = mira.cfg; if (!cfg) return null;
  const L = Math.max(1, Math.min(15, level | 0)), d = look && cfg.designs[look];
  const key = L + '|' + (d ? look : '') + '|' + ['laser', 'drive', 'shield', 'armor'].filter(k => show[k]).join();
  if (mira.spr[key] !== undefined) return mira.spr[key];
  const base = miraGlb(cfg.levels[L - 1] + '.glb'), deco = d ? miraGlb(d.file) : 1, full = d?.full; // full: teljes új test (prémium)
  if (base === null) return mira.spr[key] = null;
  if (!base || deco === 0) return null;
  try {
    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xffffff, .85));
    const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-.5, 1, -.4); scene.add(sun);
    const rim = new THREE.DirectionalLight(0x9fd4ff, 1); rim.position.set(.6, .5, .8); scene.add(rim);
    const root = full && deco ? new THREE.Group().add(deco.scene.clone(true)) : base.scene.clone(true); scene.add(root);
    // minta-felszerelés: csak az látszik, ami a M.I.R.A.-n tényleg rajta van
    miraGear(root, L, show);
    if (d && !full) {
      // dísz a foglalatba, a saját helyi elhelyezésével; színek az azonos nevű anyagok saját másolatára
      if (deco) for (const [part, socket] of Object.entries(d.mounts || {})) { const src = deco.scene.getObjectByName(part), to = root.getObjectByName(socket); if (src && to) { const q = src.clone(true); q.scale.multiplyScalar(d.scale || 1); to.add(q); } }
      const glow = {hot:.38, plasma:.38, faction:.18}, done = new Map();
      root.traverse(o => { if (!o.isMesh) return; const mats = Array.isArray(o.material) ? o.material : [o.material];
        const out = mats.map(m => { const c = m && d.colors[m.name]; if (!c || (L === 15 && m.name === 'plasma' && /gold|arany/i.test(m.userData?.role || ''))) return m;
          if (!done.has(m)) { const n = m.clone(); n.color?.set(c); if (n.emissive) { n.emissive.set(c); n.emissiveIntensity = glow[m.name] ?? n.emissiveIntensity; } done.set(m, n); }
          return done.get(m); });
        o.material = Array.isArray(o.material) ? out : out[0]; });
    }
    root.updateMatrixWorld(true);
    const box = new THREE.Box3(), c = new THREE.Vector3(), s = new THREE.Vector3();
    root.traverse(o => { if (o.isMesh && o.visible && (function v(x) { return !x || (x.visible && v(x.parent)); })(o)) box.expandByObject(o); });
    box.getCenter(c); box.getSize(s);
    const half = Math.max(s.x, s.z) / 2 * 1.08;
    const cam = new THREE.OrthographicCamera(-half, half, half, -half, -1e4, 1e4);
    cam.position.set(c.x, c.y + 1000, c.z); cam.up.set(0, 0, -1); cam.lookAt(c);
    renderer.render(scene, cam);
    const out = document.createElement('canvas'); out.width = out.height = RES; out.getContext('2d').drawImage(canvas, 0, 0);
    return mira.spr[key] = {img:out, span:half * 2 / s.x, scene, root, c, s};
  } catch (e) { return mira.spr[key] = null; }
}

// M.I.R.A. döntve: 48 irányból egy-egy kis kép, mindegyik akkor készül, amikor először kell
let miraJob = -1;
function miraTilt(sp, view) {
  const S = sp.sheet ||= {}, tk = view.tilt.toFixed(3); let M = S[tk];
  if (!M) {
    const pivot = new THREE.Group(), tip = new THREE.Group(); tip.position.copy(sp.c); tip.rotation.order = 'XYZ'; sp.scene.add(tip); tip.add(pivot); sp.root.position.set(0, 0, 0).sub(sp.c); pivot.add(sp.root);
    const far = sp.s.length() / 2 * 1.04, cam = new THREE.OrthographicCamera(-far, far, far, -far, -1e4, 1e4); cam.position.set(sp.c.x, sp.c.y + 1000, sp.c.z); cam.up.set(0, 0, -1); cam.lookAt(sp.c);
    M = S[tk] = {pivot, tip, cam, span:far * 2 / sp.s.x, state:[], img:document.createElement('canvas')}; M.img.width = SHEET * 8; M.img.height = SHEET * 6; M.ctx = M.img.getContext('2d');
  }
  const i = ((Math.round(view.yaw / (Math.PI * 2) * DIRS) % DIRS) + DIRS) % DIRS, x = (i % 8) * SHEET, y = Math.floor(i / 8) * SHEET;
  if (!M.state[i]) {
    if (miraJob === atlas.frame) return M.last === undefined ? null : {img:M.img, span:M.span, sx:(M.last % 8) * SHEET, sy:Math.floor(M.last / 8) * SHEET, s:SHEET};
    miraJob = atlas.frame; if (sp.root.parent !== M.pivot) M.pivot.add(sp.root);
    M.tip.rotation.x = -view.tilt; M.pivot.rotation.y = -i / DIRS * Math.PI * 2; M.tip.updateMatrixWorld(true);
    renderer.render(sp.scene, M.cam); M.ctx.drawImage(canvas, 0, 0, RES, RES, x, y, SHEET, SHEET); M.state[i] = 1;
  }
  M.last = i; return {img:M.img, span:M.span, sx:x, sy:y, s:SHEET};
}

// M.I.R.A. panelkép (Sanyi 2026-12-25): balra lefelé néz, ugyanabból a szögből, mint a bolti 3D képek; üres szél nélkül
function miraView(sp) {
  if (sp.view) return sp.view;
  const scene = new THREE.Scene(), o = sp.root.clone(true), dir = new THREE.Vector3(-1.2, 1, .85).normalize();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2a3442, 1.9)); const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(-3, 6, 4); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd8ff, .8); rim.position.set(4, 2, -3); scene.add(rim);
  const tart = new THREE.Group(); tart.rotation.y = Math.PI; o.position.set(0, 0, 0).sub(sp.c); tart.add(o); scene.add(tart); scene.updateMatrixWorld(true); // orr balra lefelé
  const far = sp.s.length() / 2 * 1.04, cam = new THREE.OrthographicCamera(-far, far, far, -far, -1e4, 1e4); cam.position.copy(dir).multiplyScalar(1000); cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
  const c = document.createElement('canvas'); c.width = c.height = RES; const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(canvas, 0, 0, RES, RES);
  const a = x.getImageData(0, 0, RES, RES).data; let x0 = RES, x1 = 0, y0 = RES, y1 = 0;
  for (let y = 0; y < RES; y++) for (let i = 0; i < RES; i++) if (a[(y * RES + i) * 4 + 3] > 12) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return sp.view = {c, x:x0, y:y0, w:Math.max(1, x1 - x0 + 1), h:Math.max(1, y1 - y0 + 1)};
}

// ===== Anyahajók 3D-ben (Codex, ships3d/anyahajo; Sanyi 2026-12-20: a mintaképe szerint erősen megdöntve, látszik az oldala és a magassága) =====
// A modell 1:1 a játék egységeivel, orra +X, játékbeli Y = modell Z. Egyszer lerendereljük képpé ferde kamerával:
// test egy kép; a tornyok 32 irányból (a célzás szerint választjuk); a Verdán-gyűrű 2D-ben forog, a ferde vetület torzításával.
const MS = {}; let msStarted = false;
const MS_DIR = new THREE.Vector3(-.42, .82, .62).normalize(), MS_PPU = 1.4, TURN = 32;
function msLights(scene) {
  scene.add(new THREE.AmbientLight(0xffffff, .8));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-.4, 1, .7); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, .9); rim.position.set(.7, .4, -.8); scene.add(rim);
}
function msCam() {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1e5, 1e5); cam.up.set(0, 1, 0); // természetes kamera: az orr jobbra fölfelé, a hajtóművek balra lent (Sanyi mintaképe)
  cam.position.copy(MS_DIR).multiplyScalar(5000); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); return cam;
}
// vetítés: modellpont → képernyő-eltolás (játékegység) a modell origójától
const msCamRef = msCam();
function msProj(x, y, z) { const q = new THREE.Vector3(x, y, z).applyMatrix4(msCamRef.matrixWorldInverse), o = new THREE.Vector3().applyMatrix4(msCamRef.matrixWorldInverse); return [q.x - o.x, o.y - q.y]; }
function msShot(rr, obj, topDown = false) {
  const scene = new THREE.Scene(); msLights(scene); scene.add(obj); obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj, true);
  const cam = topDown ? new THREE.OrthographicCamera(-1, 1, 1, -1, -1e5, 1e5) : msCam();
  if (topDown) { cam.up.set(0, 0, -1); cam.position.set(0, 5000, 0); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); }
  const inv = cam.matrixWorldInverse; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const p = new THREE.Vector3(i ? box.max.x : box.min.x, j ? box.max.y : box.min.y, k ? box.max.z : box.min.z).applyMatrix4(inv); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  const pad = 12; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  Object.assign(cam, {left:x0, right:x1, top:y1, bottom:y0}); cam.updateProjectionMatrix();
  const W = Math.ceil((x1 - x0) * MS_PPU), H = Math.ceil((y1 - y0) * MS_PPU);
  rr.setSize(W, H, false); rr.render(scene, cam);
  const out = document.createElement('canvas'); out.width = W; out.height = H; out.getContext('2d').drawImage(rr.domElement, 0, 0);
  const o = new THREE.Vector3().applyMatrix4(inv);
  const at = p => { const q = p.clone().applyMatrix4(inv); return [q.x - o.x, o.y - q.y]; };
  return {img:out, ox:o.x - x0, oy:y1 - o.y, w:x1 - x0, h:y1 - y0, at};
}
async function buildMotherships() {
  const conf = await fetch('ships3d/anyahajo/anyahajok.json').then(r => r.json());
  const rr = new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); rr.debug.checkShaderErrors = false;
  rr.setClearColor(0x000000, 0); rr.outputColorSpace = THREE.SRGBColorSpace;
  for (const [kind, key] of ['astra', 'verdan', 'karmazsin', 'obszidian'].entries()) {
    const c = conf[key]; if (!c) continue; // Obszidián Rend: Félgyűrűs bástya (docs/Anyahajo-Obszidian/lila.py), a tornyai lilára festett Karmazsin-tornyok
    const [b, t] = await Promise.all([loader.loadAsync('ships3d/anyahajo/' + c.body), loader.loadAsync('ships3d/anyahajo/' + c.turret)]);
    if (c.lila) t.scene.traverse(o => { const m = o.material, h = {}; if (!m?.color || m.userData.lila) return; m.userData.lila = 1; for (const x of [m.color, m.emissive]) if (x) { x.getHSL(h); if (m.name !== 'hot' && h.s > .1) x.setHSL(.745, Math.min(h.s, .75), h.l); } });
    const root = b.scene; // V2-test (Codex, 2026-12-22) a fás üvegkupolák nélkül (Sanyi 2026-12-25)
    { const kertek = []; root.traverse(o => { if (/^kert_\d+$/.test(o.name)) kertek.push(o); }); kertek.forEach(o => o.removeFromParent()); }
    root.updateMatrixWorld(true);
    const wp = n => { const o = root.getObjectByName(n); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
    const sockets = (c.turrets || []).map(wp), engines = (c.engines || []).map(wp).filter(Boolean);
    // Verdán-gyűrű: felülnézetből külön kép, a játék a ferde vetület mátrixával forgatja
    const ring = root.getObjectByName('ring'); let ring2 = null;
    if (ring) {
      const rc = ring.getWorldPosition(new THREE.Vector3()), r2 = ring.clone(true); ring.visible = false;
      const holder = new THREE.Group(); r2.position.set(0, 0, 0); r2.quaternion.copy(ring.getWorldQuaternion(new THREE.Quaternion())); holder.add(r2);
      const shot = msShot(rr, holder, true), rh = new THREE.Box3().setFromObject(ring, true).getCenter(new THREE.Vector3()).y; ring2 = {shot, h:rh}; // a gyűrű a test alatt van (Codex oldalnézet)
    }
    const body = msShot(rr, root);
    // Sanyi 2026-12-20: a test gyűrűsík alatti része (tartóoszlop, hajtóművek alja) a gyűrű ALÁ kerül, a többi fölé:
    // a testet a gyűrű magasságában kettévágjuk (ugyanaz a keret, csak a vágósík más)
    if (ring2) {
      rr.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), ring2.h)]; ring2.under = msShot(rr, root).img;
      rr.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -ring2.h)]; ring2.over = msShot(rr, root).img;
      rr.clippingPlanes = [];
    }
    // torony: 32 irányból, ugyanazzal a ferde kamerával
    const tRoot = t.scene, yaw = tRoot.getObjectByName('yaw'), mz = ['muzzle_1', 'muzzle_2'].map(n => tRoot.getObjectByName(n)).filter(Boolean);
    const turret = [];
    for (let i = 0; i < TURN; i++) {
      if (yaw) yaw.rotation.y = -i / TURN * Math.PI * 2;
      const f = msShot(rr, tRoot);
      tRoot.updateMatrixWorld(true);
      const m = mz.length ? mz.map(o => o.getWorldPosition(new THREE.Vector3())).reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / mz.length) : null;
      f.muzzle = m ? f.at(m) : [0, 0]; turret.push(f);
    }
    // konténerhajó (széf) az anyahajó mellett (Sanyi 2026-12-25; docs/Kontenerhajo/hat.py)
    let kont = null; try { kont = msShot(rr, (await loader.loadAsync('ships3d/anyahajo/kontener_' + key + '.glb')).scene); } catch (e) { console.warn('konténerhajó', key, e); }
    MS[kind] = {body, kont, ring:ring2, turret, heights:sockets.map(p => p ? p.y : 8), engines:engines.map(p => body.at(p))};
  }
  rr.dispose(); rr.forceContextLoss?.();
}
function mothership(kind) {
  if (!msStarted) { msStarted = true; buildMotherships().catch(e => console.warn('anyahajó 3D', e)); }
  return MS[kind] || null;
}
window.ship3d = {mothership, msProj, mira:miraSprite, miraTilt, miraView, miraGear, sprite, tiltSprite, droneTilt, outline, live, liveCell, liveFlush, ROLLS, reset() { for (const k in sprites) delete sprites[k]; for (const k in loading) delete loading[k]; }};
