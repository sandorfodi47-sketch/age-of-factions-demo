// Az anyaszektorok pályái (Sanyi 2026-12-25, docs/gui-vazlatok/palyak-mind.jpg): bánya és finomító szállító konvojjal,
// feketepiac-kikötő védőtornyokkal, kereskedőhajó, és Őrállás minden kapunál. A 3D képet az epulet3d.js rajzolja.
// Minden hely és méret a jóváhagyott vázlaté; a modellek 80%-osak (az Őrállás 40%).
const palyaMeret = .8, bazisMeret = .8;
const palyaHely = {
  anya:{kereskedo:{x:3480, y:1770}, kontener:{x:3930, y:1245}}, // az anyahajó (3400, 1000), az eseménybolt és a konténerhajó közel, háromszögben (Sanyi 2026-12-25)
  banya:{banya:{x:820, y:780}, finomito:{x:4330, y:3560}},
  piac:{piac:{x:5360, y:1480}},
};
// a feketepiac körei, mint az anyahajónál: a belső piros a szörnyeké és az NPC-ké, a külső zöld a játékosoké
const piacNpc = 900, piacVedett = 1200, boltVedett = 700; // az eseménybolt köre
const szerep = () => (gateRun ? '' : maps[sector]?.szerep || '');

// ----- ferde nézet: ugyanaz, mint az anyahajóé; a feketepiacé meredekebb (Sanyi képe szerint) -----
function nezet(dx, dy, dz) {
  const l = Math.hypot(dx, dy, dz), d = [dx / l, dy / l, dz / l], h = Math.hypot(d[0], d[2]), r = [d[2] / h, 0, -d[0] / h];
  const u = [d[1] * r[2] - d[2] * r[1], d[2] * r[0] - d[0] * r[2], d[0] * r[1] - d[1] * r[0]], det = -(r[0] * u[2] - r[2] * u[0]);
  return {d, r, u,
    kep:(x, y, z) => [x * r[0] + z * r[2], -(x * u[0] + y * u[1] + z * u[2])], // modellpont → eltolás a képen
    fold:(sx, sy) => [(-u[2] * sx - r[2] * sy) / det, (u[0] * sx + r[0] * sy) / det], // képpont → a talaj (x, z) pontja
    irany(sx, sy) { const [x, z] = this.fold(sx, sy); return Math.atan2(-z, x); }};
}
const alapNezet = nezet(-.42, .82, .62), piacNezet = nezet(-.1526, .9397, .3061);

// ----- a szállítás útvonala -----
function gorbe(pts, n = 60) { // sima vonal a pontokon át, egyenletes haladáshoz hosszal
  const q = [pts[0], ...pts, pts[pts.length - 1]], o = [];
  for (let i = 1; i < q.length - 2; i++) { const [A, B, C, E] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => .5 * (2 * B[j] + (C[j] - A[j]) * t + (2 * A[j] - 5 * B[j] + 4 * C[j] - E[j]) * t * t + (3 * B[j] - A[j] - 3 * C[j] + E[j]) * t ** 3))); } }
  o.push(pts[pts.length - 1]);
  const s = [0]; for (let i = 1; i < o.length; i++) s.push(s[i - 1] + Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]));
  return {p:o, s, hossz:s[s.length - 1]};
}
function utPont(ut, s) {
  s = Math.max(0, Math.min(ut.hossz, s)); let a = 0, b = ut.s.length - 1;
  while (b - a > 1) { const m = a + b >> 1; if (ut.s[m] <= s) a = m; else b = m; }
  const t = (s - ut.s[a]) / Math.max(1e-6, ut.s[b] - ut.s[a]);
  return [ut.p[a][0] + (ut.p[b][0] - ut.p[a][0]) * t, ut.p[a][1] + (ut.p[b][1] - ut.p[a][1]) * t];
}
const szallitas = (() => {
  const B = palyaHely.banya.banya, F = palyaHely.banya.finomito, L = 522 * palyaMeret, FS = 15.2 * palyaMeret;
  const le = alapNezet.kep(0, 0, 1), l = Math.hypot(...le), u = [le[0] / l, le[1] / l]; // haladás a bányában és a dokkban
  const ki = [B.x + le[0] * L, B.y + le[1] * L], be = [B.x - le[0] * L, B.y - le[1] * L];
  const fin = (x, z) => { const k = alapNezet.kep(-x * FS, 0, -z * FS); return [F.x + k[0], F.y + k[1]]; }; // a finomító 180 fokkal fordítva áll
  const fbe = fin(-15, 17), fki = fin(-15, -17), tov = (p, t) => [p[0] + u[0] * t, p[1] + u[1] * t];
  const kint = 17 * FS * l; // a modell saját hajója ennyivel a dokk kapuja előtt jelenik meg, illetve tűnik el
  return {B:[B.x, B.y], ki, be, kint,
    tele:gorbe([ki, tov(ki, 260), [2260, 2330], [3180, 2790], tov(fbe, -420), fbe]),
    ures:gorbe([fki, tov(fki, 330), [5380, 4060], [5560, 3450], [5150, 2650], [4000, 2000], [2800, 1330], [1850, 420], [1150, 150], [500, 160], tov(be, -190), be])};
})();
// Egy kör 3 × 84 mp: a finomító 84 mp-es műsora mindig pont akkor kezd kirakodni, amikor egy teli hajó odaér. Három Telérjáró jár körbe.
const finomitoKor = 84, finomitoKi = 80.6, uresIdo = 72, banyaIdo = 34, korIdo = 3 * finomitoKor;
const kiserok = {
  tele:[['sarlopenge', 400, 150], ['sarlopenge', 400, -150], ['eskupajzs', 0, 300], ['eskupajzs', 0, -300], ['orszem', -300, 130], ['orszem', -300, -130]],
  ures:[['sarlopenge', 330, 0], ['orszem', -60, 190], ['orszem', -60, -190]]};
const finom = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function konvojLista(t) {
  const S = szallitas, out = [];
  for (let i = 0; i < 3; i++) {
    let c = (t + i * finomitoKor) % korIdo; // 0: a hajó a finomítóba ér
    const id = 'konvoj' + i;
    if (c < finomitoKi) continue; // bent rakodik ki: ezt a finomító modellje mutatja
    c -= finomitoKi;
    if (c < uresIdo) { menet(out, id, S.ures, S.kint + (S.ures.hossz - S.kint) * c / uresIdo, 'ures'); continue; }
    c -= uresIdo;
    if (c < banyaIdo) { // a bányában: beáll, megtelik, kiáll
      const k = c < 7 ? finom(c / 7) - 1 : c > banyaIdo - 7 ? finom((c - banyaIdo + 7) / 7) : 0;
      out.push({id, tipus:'telerjaro', x:S.B[0] + (S.ki[0] - S.B[0]) * k, y:S.B[1] + (S.ki[1] - S.B[1]) * k, rz:-Math.PI / 2, s:palyaMeret, rakomany:Math.max(0, Math.min(1, (c - 7) / (banyaIdo - 14)))});
      continue;
    }
    c -= banyaIdo;
    menet(out, id, S.tele, (S.tele.hossz - S.kint) * c / (korIdo - finomitoKi - uresIdo - banyaIdo), 'tele');
  }
  return out;
}
function menet(out, id, ut, s, fajta) {
  const [x, y] = utPont(ut, s), [ax, ay] = utPont(ut, s - 60), [bx, by] = utPont(ut, s + 60), [gx, gz] = alapNezet.fold(bx - ax, by - ay), rz = Math.atan2(-gz, gx);
  // a finomító modelljében a hajó kisebb és kicsit magasabban áll: a dokk előtt fokozatosan akkorára változik (mért arány)
  const F = .449, dokk = fajta === 'tele' ? finom((s - (ut.hossz - szallitas.kint - 800)) / 800) : finom(1 - (s - szallitas.kint) / 800);
  out.push({id, tipus:'telerjaro', x, y:y + alapNezet.kep(0, 19.5 * dokk, 0)[1], rz, s:palyaMeret + (F - palyaMeret) * dokk, rakomany:fajta === 'tele' ? 1 : 0});
  // a kísérők a kapuk közelében összezárnak, és a szállítóval együtt mennek be
  const k = Math.min(finom((s - (fajta === 'ures' ? szallitas.kint : 0)) / 700), finom((ut.hossz - (fajta === 'tele' ? szallitas.kint : 0) - s) / 700));
  if (k > .02) kiserok[fajta].forEach(([tipus, elore, oldal], j) => {
    const f = elore * k * palyaMeret, o = oldal * k * palyaMeret, wx = Math.cos(rz) * f - Math.sin(rz) * o, wz = -(Math.sin(rz) * f + Math.cos(rz) * o), [dx, dy] = alapNezet.kep(wx, 0, wz);
    out.push({id:id + tipus + j, tipus, x:x + dx, y:y + dy, rz, s:palyaMeret * Math.min(1, k * 1.5)});
  });
}

// ----- Őrállás a kapuknál: a kapu mögött, a pálya széle felől áll, így a bejárat szabad marad (Sanyi) -----
function kapuOrok(gate) {
  if (!szerep()) return null;
  const dx = gate.x - width / 2, dy = gate.y - height / 2, l = Math.hypot(dx, dy) || 1;
  const o = gate.or ||= {type:'guard', x:clamp(gate.x + dx / l * 300, 230, width - 230), y:clamp(gate.y + dy / l * 300, 170, height - 150)};
  return [o];
}

// ----- a pálya épületei és hajói -----
function palyaLista() {
  const z = szerep(); if (!z) return [];
  const H = palyaHely[z] || {}, out = [];
  if (H.kereskedo) out.push({id:'kereskedo', tipus:'rejtek', ...H.kereskedo, rz:0, s:palyaMeret, ido:elapsed, R:420}, ...boltTornyok.map(([nr, dx, dy], i) => ({id:'bastya' + nr, tipus:'bastya' + nr, x:H.kereskedo.x + dx, y:H.kereskedo.y + dy, rz:0, s:palyaMeret, celok:[boltAllas.irany[i] ?? alapNezet.irany(dx, dy)], R:200})));
  if (H.banya) {
    out.push({id:'banya', tipus:'toroktaro', ...H.banya, rz:-Math.PI / 2, s:palyaMeret, R:760});
    out.push({id:'alap', tipus:'finomito_alap', ...H.finomito, rz:Math.PI, s:15.2 * palyaMeret, R:1100});
    out.push({id:'finomito', tipus:'terkoho', ...H.finomito, rz:Math.PI, s:15.2 * palyaMeret, ido:elapsed % finomitoKor, R:1100});
    out.push(...konvojLista(elapsed));
  }
  if (H.piac) out.push({id:'piac', tipus:'feketepiac', ...H.piac, rz:0, s:palyaMeret, ido:elapsed, piac:true, celok:piacAllas.irany, R:900});
  for (const gate of maps[sector].gates) { const o = kapuOrok(gate)[0];
    out.push({id:'or' + gate.to, tipus:'orallas', x:o.x, y:o.y, rz:alapNezet.irany(width / 2 - o.x, (height / 2 - o.y) * .4), s:palyaMeret / 2, cel:transit?.gate === gate ? targets.find(e => e.attacker && e.hp > 0) : null}); }
  return out;
}
function palyaKor(x, y, r, color) { ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.stroke(); }
function palyaFelirat(text, x, y) {
  const k = ctx.getTransform().a, w = textWidth('bold 20px system-ui', text) + 8;
  const art = labelImage(['hely', text, k.toFixed(3)].join('|'), k, w, 32, c => { c.font = 'bold 20px system-ui'; c.lineWidth = 4; c.strokeStyle = '#050b16c0'; c.strokeText(text, 4, 6); c.fillStyle = '#eef7ff'; c.fillText(text, 4, 6); return true; });
  labelPut(art, x - w / 2 - 2, y - 24);
}
const palyaNevek = {anya:[['Eseménybolt', 3480, 2000], ['Konténerhajó', 3930, 1435]], banya:[['Bánya', 820, 1400], ['Finomító', 4250, 4440]], piac:[['Feketepiac-kikötő', 5360, 2220]]};
// Konténerhajó (széf): egy helyben áll, kicsivel kisebb az anyahajónál; a képét a ship3d.js készíti az anyahajóval együtt
function kontenerRajz(latszik) {
  const p = palyaHely.anya.kontener, k = window.ship3d?.mothership?.(maps[sector].faction)?.kont; if (!k || !latszik(p.x, p.y, 300)) return;
  const m = bazisMeret; ctx.drawImage(k.img, p.x - k.ox * m, p.y - k.oy * m, k.w * m, k.h * m);
}
function palyaRajz() {
  const z = szerep(); if (!z) return;
  const w = viewWidth / camera.scale, h = viewHeight / camera.scale, latszik = (x, y, r) => x + r > camera.x && x - r < camera.x + w && y + r > camera.y && y - r < camera.y + h;
  if (z === 'piac') { const p = palyaHely.piac.piac; // ugyanolyan halvány dupla kör, mint az anyahajónál
    if (latszik(p.x, p.y, piacVedett + 10)) { ctx.save(); ctx.lineWidth = 3; ctx.setLineDash([18, 22]); palyaKor(p.x, p.y, piacVedett, '#5dff7a80'); palyaKor(p.x, p.y, piacNpc, '#ff4a4a90'); ctx.restore(); } }
  if (z === 'anya') kontenerRajz(latszik);
  window.epulet3d?.draw(ctx, palyaLista().filter(e => latszik(e.x, e.y, e.R || 330)), {x:camera.x, y:camera.y, w, h}, z);
  for (const [t, x, y] of palyaNevek[z] || []) if (latszik(x, y, 200)) palyaFelirat(t, x, y);
}
// kistérkép: minden épületnek saját színű, fehér keretes hatszöge van, benne a jele (a sárga ládáktól és narancs pöttyöktől elüt)
const palyaJel = {
  kereskedo:['#e0319f', [[[-2.3, -.9], [2.3, -.9], [2.3, 2.3], [-2.3, 2.3], [-2.3, -.9]], [[0, -.9], [0, 2.3]], [[0, -.9], [-1.7, -2.5], [0, -.9], [1.7, -2.5]]]], // ajándékdoboz
  kontener:['#a8622a', [[[-2.5, -.6], [-2.5, 2.3], [2.5, 2.3], [2.5, -.6]], [[-2.5, -.6], [-1.9, -2.2], [1.9, -2.2], [2.5, -.6], [-2.5, -.6]], [[0, -.6], [0, .8]]]], // láda
  piac:['#8a35e0', [[[-2.4, 2.4], [.6, -.6]], [[-1.2, -1.4], [1.4, 1.2]], [[.4, -2.6], [2.6, -.4]], [[-1.2, -1.4], [.4, -2.6]], [[1.4, 1.2], [2.6, -.4]]]], // kalapács
  banya:['#1f7fd6', [[[-2.2, 2.4], [1.1, -.9]], [[-1.3, -2.4], [1, -2.1], [2.2, -.9], [2.5, 1.4]]]], // csákány
  finomito:['#0f9f8c', [[[-1, -2.6], [-1, -.8], [-2.4, 2.4], [2.4, 2.4], [1, -.8], [1, -2.6]], [[-1.7, .9], [1.7, .9]]]], // lombik
};
function palyaRadar(RX, RY) {
  radar.save(); radar.lineJoin = radar.lineCap = 'round';
  for (const [k, p] of Object.entries(palyaHely[szerep()] || {})) { const x = RX(p), y = RY(p), [szin, vonalak] = palyaJel[k], r = 5.6;
    radar.beginPath(); for (let i = 0; i < 6; i++) radar.lineTo(x + Math.sin(i * Math.PI / 3) * r, y - Math.cos(i * Math.PI / 3) * r); radar.closePath();
    radar.strokeStyle = '#050b16'; radar.lineWidth = 2.6; radar.stroke(); radar.fillStyle = szin; radar.fill(); radar.strokeStyle = '#fff'; radar.lineWidth = 1; radar.stroke();
    radar.lineWidth = .95; radar.beginPath(); for (const v of vonalak) v.forEach(([a, b], i) => radar[i ? 'lineTo' : 'moveTo'](x + a, y + b)); radar.stroke(); }
  radar.restore();
}
// a nagy térkép feliratai az épületek jelei alatt
const palyaJelNev = {kereskedo:'Eseménybolt', kontener:'Konténerhajó', piac:'Feketepiac', banya:'Bánya', finomito:'Finomító'};
function palyaNevLista(nev) { for (const [k, p] of Object.entries(palyaHely[szerep()] || {})) if (palyaJel[k]) nev(p, palyaJelNev[k], '#ffffff', 6); }
// épületre nem kerül zsákmány és nem születik szörny; a feketepiac körébe sem születik
function palyaTiltott(spot, szorny) {
  const z = szerep(), H = palyaHely[z]; if (!H) return false;
  if (z === 'piac') return distance(spot, H.piac) < (szorny ? piacVedett + 150 : 700);
  if (z === 'anya' && szorny) return distance(spot, H.kereskedo) < boltVedett + 100;
  return Object.entries(H).some(([k, p]) => distance(spot, p) < {kereskedo:320, kontener:260, banya:560, finomito:820}[k]);
}

// ----- a feketepiac tornyai: a körben vásárlókat védik -----
// Lőnek minden szörnyre és kalózra a piros körben, és bárkire (gépi pilótára és rád is), aki a zöld körön belül megtámad valakit.
const piacAllas = {irany:[], cool:0};
const piacTornyok = [[0, -720], [463, -552], [709, -125], [624, 360], [270, 668], [-174, 699], [-552, 463], [-709, -125], [-463, -552]];
const piacVed = unit => szerep() === 'piac' && distance(unit, palyaHely.piac.piac) < piacVedett;
const boltVed = unit => szerep() === 'anya' && distance(unit, palyaHely.anya.kereskedo) < boltVedett;
function piacBun(tamado, aldozat) { // aki előbb támad, az a bűnös; a visszalövés nem számít annak
  if (!tamado || tamado === aldozat || !(tamado.hp > 0) || !piacVed(aldozat) && !boltVed(aldozat) || aldozat.bunos > elapsed) return;
  if (boltVed(aldozat) && (tamado === player ? profile : tamado).faction === maps[sector].faction) return; // otthon a hazai pilóta a betolakodóra is lőhet
  if (aldozat !== player && aldozat.faction === undefined) return;
  if (tamado === player && !(player.bunos > elapsed)) notify('Megtámadtál egy vásárlót! ' + (szerep() === 'piac' ? 'A feketepiac tornyai' : 'Az eseménybolt bástyái') + ' rád lőnek');
  tamado.bunos = elapsed + 12;
}
// ----- az eseménybolt 3 bástyája: a kereskedőhajónál a szörnyekre lőnek, és arra, aki ott megtámad valakit -----
const boltAllas = {irany:[], cool:0}, boltTornyok = [[1, -440, -40], [4, 440, -40], [6, 0, 430]]; // modell, hely a hajóhoz képest (a jóváhagyott vázlat szerint)
function boltStep(dt) {
  if (player.bunos > elapsed + 13) player.bunos = 0;
  boltAllas.cool -= dt; if (boltAllas.cool > 0) return; boltAllas.cool = .6;
  const K = palyaHely.anya.kereskedo, ellen = targets.filter(e => e.hp > 0 && !e.worldBoss && distance(e, K) < boltVedett && (e.bunos > elapsed || e.faction === undefined && !models[e.type]?.trader));
  if (player.hp > 0 && player.bunos > elapsed && distance(player, K) < boltVedett + 200 && !skillActive('cloak') && !playerCloak) ellen.push(player);
  boltTornyok.forEach(([, x, y], k) => {
    if (!ellen.length) { boltAllas.irany[k] = undefined; return; }
    const [dx, dy] = alapNezet.kep(0, 62 * palyaMeret, 0), t = {x:K.x + x + dx, y:K.y + y + dy};
    toronyLo(t, ellen, a => { boltAllas.irany[k] = alapNezet.irany(Math.cos(a), Math.sin(a)); });
  });
}
function toronyLo(t, ellen, fordul) { // a toronyhoz legközelebbi ellenfélre
  const e = ellen.length > 1 ? [...ellen].sort((a, b) => distance(a, t) - distance(b, t))[0] : ellen[0], a = bearing(t, e);
  fordul(a); t.x += Math.cos(a) * 40; t.y += Math.sin(a) * 40;
  if (e === player) shots.push({x:t.x, y:t.y, vx:Math.cos(a) * 620, vy:Math.sin(a) * 620, hostile:true, attacker:null, damage:Math.max(3, maxHp() * .004), life:2.6, color:'#ff6a5a'});
  else shots.push({x:t.x, y:t.y, vx:Math.cos(a) * 950, vy:Math.sin(a) * 950, target:e, life:1.8, hostile:false, damage:Math.max(8, Math.round((e.maxHp + (e.maxShield || 0)) * .08)), color:'#45d8ff'});
}
function piacStep(dt) {
  if (szerep() === 'anya' && player) { boltStep(dt); return; }
  if (szerep() !== 'piac' || !player) return;
  const P = palyaHely.piac.piac, bent = player.hp > 0 && distance(player, P) < piacVedett;
  if (player.bunos > elapsed + 13) player.bunos = 0; // új játéknál az idő nulláról indul
  if (bent && !piacAllas.szolt) { notify('Feketepiac · védett terület: a tornyok megvédik, aki itt vásárol'); piacAllas.szolt = true; } else if (!bent && distance(player, P) > piacVedett + 200) piacAllas.szolt = false;
  piacAllas.cool -= dt; if (piacAllas.cool > 0) return; piacAllas.cool = .6;
  const ellen = targets.filter(e => e.hp > 0 && !e.worldBoss && (e.bunos > elapsed ? distance(e, P) < piacVedett + 200 : e.faction === undefined && !models[e.type]?.trader && distance(e, P) < piacNpc));
  const teged = player.hp > 0 && player.bunos > elapsed && distance(player, P) < piacVedett + 200 && !skillActive('cloak') && !playerCloak;
  if (teged) ellen.push(player);
  piacTornyok.forEach(([x, z], k) => {
    if (!ellen.length) { piacAllas.irany[k] = undefined; return; }
    const [dx, dy] = piacNezet.kep(x * palyaMeret, 62 * palyaMeret, z * palyaMeret), t = {x:P.x + dx, y:P.y + dy};
    toronyLo(t, ellen, a => { piacAllas.irany[k] = piacNezet.irany(Math.cos(a), Math.sin(a)); });
  });
}
