// Az anyaszektorok épületei és konvojhajói élő 3D-ben, az anyahajó nézetében (a helyüket a palya-elet.js adja).
// Egy rejtett vászonra rajzol, csak azt, ami a képen van; a modellek csak a saját pályájukon töltődnek be.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/addons/loaders/GLTFLoader.js';

const hajok = ['telerjaro', 'orszem', 'sarlopenge', 'eskupajzs'];
const palyaModellek = {anya:['orallas', 'rejtek', 'bastya1', 'bastya4', 'bastya6'], banya:['orallas', 'toroktaro', 'finomito_alap', 'terkoho', ...hajok], piac:['orallas', 'rejtek', 'feketepiac'], kijarat:['orallas'], boss:['orallas']};
const canvas = document.createElement('canvas'), loader = new GLTFLoader(), modellek = {}, peldanyok = new Map();
let renderer = null, scene, cam, utolso = 0;

function indul() {
  renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true}); renderer.debug.checkShaderErrors = false; renderer.setClearColor(0, 0);
  scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = true;
  scene.add(new THREE.AmbientLight(0xffffff, .8)); // ugyanaz a fény, mint az anyahajónál
  const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-.4, 1, .7); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x9fd4ff, .9); rim.position.set(.7, .4, -.8); scene.add(rim);
  cam = new THREE.OrthographicCamera(0, 1, 0, -1, -60000, 60000);
  cam.position.set(...alapNezet.d).multiplyScalar(1000); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
}
// a feketepiac saját, meredekebb nézete: a modellt annyira döntjük, hogy a közös kamerából úgy lássuk
const tengely = n => new THREE.Matrix4().makeBasis(new THREE.Vector3(...n.r), new THREE.Vector3(...n.u), new THREE.Vector3(...n.d));
const piacDoles = new THREE.Quaternion().setFromRotationMatrix(tengely(alapNezet).multiply(tengely(piacNezet).transpose()));

// Összevonás: ami együtt mozog és egyforma anyagú, egyetlen rajzolás lesz
function osszevon(darabok) {
  let v = 0, n = 0; for (const [g] of darabok) { v += g.attributes.position.count; n += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(v * 3), N = new Float32Array(v * 3), I = new Uint32Array(n), p = new THREE.Vector3(), nm = new THREE.Matrix3(); let o = 0, k = 0;
  for (const [g, m] of darabok) {
    const gp = g.attributes.position, gn = g.attributes.normal, forditott = m.determinant() < 0, elso = k; nm.getNormalMatrix(m);
    for (let i = 0; i < gp.count; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(m).toArray(P, (o + i) * 3); if (gn) p.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize().toArray(N, (o + i) * 3); }
    if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = o + g.index.getX(i); else for (let i = 0; i < gp.count; i++) I[k++] = o + i;
    if (forditott) for (let i = elso; i < k; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
    o += gp.count;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
function tomorit(gltf, kotegelt) {
  const root = gltf.scene, mozog = new Set(), csoport = new Map();
  for (const a of gltf.animations) for (const t of a.tracks) { const o = root.getObjectByName(THREE.PropertyBinding.parseTrackName(t.name).nodeName); if (o) mozog.add(o); }
  root.traverse(o => { if (/^turret_\d|^loveg_\d$|^dock_rejtek$/.test(o.name)) mozog.add(o); });
  root.traverse(o => {
    if (!o.isMesh) return;
    const m = new THREE.Matrix4(); let a = o;
    while (a !== root && !mozog.has(a)) { a.updateMatrix(); m.premultiply(a.matrix); a = a.parent; }
    let c = csoport.get(a); if (!c) csoport.set(a, c = new Map()); (c.get(o.material) || c.set(o.material, []).get(o.material)).push([o.geometry, m]);
  });
  const kell = o => { for (const c of [...o.children]) if (!kell(c)) o.remove(c); o.layers.disableAll(); return mozog.has(o) || o.children.length > 0; }; kell(root);
  const koteg = new Map();
  for (const [a, anyagok] of csoport) for (const [anyag, d] of anyagok) {
    const g = osszevon(d);
    if (kotegelt && a !== root) { (koteg.get(anyag) || koteg.set(anyag, []).get(anyag)).push([a, g]); continue; }
    const mesh = new THREE.Mesh(g, anyag); a.add(mesh);
  }
  // sok kis mozgó alkatrész (finomító): anyagonként egy köteg, a helyüket a mozgatott csomópontból vesszük
  root.userData.koteg = [...koteg].map(([anyag, l]) => {
    const b = new THREE.BatchedMesh(l.length, l.reduce((t, [, g]) => t + g.attributes.position.count, 0), l.reduce((t, [, g]) => t + g.index.count, 0), anyag);
    b.sortObjects = false; b.perObjectFrustumCulled = false; b.frustumCulled = false;
    const tag = l.map(([a, g]) => [b.addInstance(b.addGeometry(g)), a]); root.add(b); return {b, tag};
  });
  return {root, anim:gltf.animations};
}
const utak = {terkoho:'terkoho', feketepiac:'feketepiac', finomito_alap:'finomito_alap'};
function tolt(z) {
  for (const n of palyaModellek[z] || []) if (!(n in modellek)) { modellek[n] = null;
    loader.load('ships3d/palya/' + (utak[n] || n) + '.glb', g => { modellek[n] = tomorit(g, n === 'terkoho'); }, undefined, e => console.warn('pálya 3D', n, e)); }
}
function peldany(e) {
  let p = peldanyok.get(e.id); if (p && p.tipus === e.tipus) return p;
  if (p) scene.remove(p.tarto);
  const m = modellek[e.tipus], egy = e.tipus === 'terkoho' || e.tipus === 'feketepiac', test = egy ? m.root : m.root.clone(true), tarto = new THREE.Group(); tarto.add(test); scene.add(tarto);
  p = {tipus:e.tipus, tarto, test, mixer:null, hossz:0, toronyok:[], alap:[]};
  if (m.anim.length && /telerjaro|terkoho|feketepiac|rejtek/.test(e.tipus)) { p.mixer = new THREE.AnimationMixer(test); for (const a of m.anim) { const c = p.mixer.clipAction(a); c.play(); p.hossz = Math.max(p.hossz, a.duration); } }
  if (e.tipus === 'telerjaro') test.traverse(o => { if (/^ore_/.test(o.name)) p.alap.push(o); });
  test.traverse(o => { if (e.tipus === 'orallas' && /^turret_\d/.test(o.name) || /^loveg_\d$/.test(o.name)) { p.toronyok.push(o); o.userData.allo = o.quaternion.clone(); } });
  if (e.tipus === 'feketepiac') { p.toronyok.sort((a, b) => a.name < b.name ? -1 : 1); p.dokk = test.getObjectByName('dock_rejtek'); }
  peldanyok.set(e.id, p); return p;
}
const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
function mozgat(e, p, most, dt) {
  const n = e.piac ? piacNezet : alapNezet, [gx, gz] = alapNezet.fold(e.x, e.y);
  p.tarto.position.set(gx, 0, gz); p.tarto.scale.setScalar(e.s); p.tarto.quaternion.setFromAxisAngle(Y, e.rz); if (e.piac) p.tarto.quaternion.premultiply(piacDoles);
  if (p.mixer) {
    if (e.tipus === 'telerjaro') { if (p.rako !== e.rakomany) { p.rako = e.rakomany; p.mixer.setTime(Math.min(.999, e.rakomany) * p.hossz); for (const o of p.alap) o.visible = e.rakomany > 0; } }
    else if (e.tipus !== 'terkoho' || !(most - p.volt < 30)) { p.volt = most; p.mixer.setTime(e.ido % p.hossz); p.friss = true; } // a finomító sok alkatrésze legfeljebb 30-szor mozdul másodpercenként
  }
  if (p.dokk && !p.dokk.children.length && modellek.rejtek) p.dokk.add(modellek.rejtek.root.clone(true)); // a kereskedőhajó a dokkban
  p.toronyok.forEach((o, i) => {
    if (e.tipus === 'orallas') { const cel = e.cel ? alapNezet.irany(e.cel.x - e.x, e.cel.y - e.y) - e.rz : Math.sin(most / 2600 + i * 1.7) * .7; o.userData.szog = kozelit(o.userData.szog ?? 0, cel, dt * 5); o.quaternion.copy(o.userData.allo).premultiply(q.setFromAxisAngle(Y, o.userData.szog)); }
    else if (!e.piac) { const u = o.userData; u.szog = kozelit(u.szog ?? e.celok[i], e.celok[i], dt * 6); o.quaternion.setFromAxisAngle(Y, u.szog); } // bástya: célra vagy kifelé néz
    else { const cel = e.celok[i]; const u = o.userData; u.k = Math.max(0, Math.min(1, (u.k || 0) + (cel === undefined ? -dt : dt * 5))); if (cel !== undefined) u.cel = cel; if (u.k) o.quaternion.slerp(q.setFromAxisAngle(Y, u.cel), u.k); }
  });
}
function kozelit(a, b, k) { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * Math.min(1, k); }
let szerepVolt = '';
function draw(ctx, lista, view, z) {
  if (!renderer) indul();
  tolt(z);
  if (z !== szerepVolt) { szerepVolt = z; for (const p of peldanyok.values()) scene.remove(p.tarto); peldanyok.clear(); }
  const kesz = lista.filter(e => modellek[e.tipus]); if (!kesz.length) return;
  const most = performance.now(), dt = Math.min(.1, (most - utolso) / 1000); utolso = most;
  const w = ctx.canvas.width, h = ctx.canvas.height; if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
  Object.assign(cam, {left:view.x, right:view.x + view.w, top:-view.y, bottom:-(view.y + view.h)}); cam.updateProjectionMatrix();
  for (const p of peldanyok.values()) p.tarto.visible = false;
  for (const e of kesz) { const p = peldany(e); p.tarto.visible = true; mozgat(e, p, most, dt);
    if (p.friss && p.test.userData.koteg?.length) { // a kötegelt alkatrészek helye
      p.friss = false; p.test.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(p.test.matrixWorld).invert(), m = new THREE.Matrix4();
      for (const {b, tag} of p.test.userData.koteg) for (const [i, a] of tag) b.setMatrixAt(i, m.multiplyMatrices(inv, a.matrixWorld));
    } }
  renderer.render(scene, cam);
  ctx.drawImage(canvas, view.x, view.y, view.w, view.h);
}
window.epulet3d = {draw, modellek, peldanyok, info:() => renderer?.info.render};
