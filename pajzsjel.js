// Pajzsjelek (Sanyi 2026-12-26, az elfogadott vázlat: docs/gui-vazlatok/regen-vazlat.html). Mind a pajzsgömb hatszöglapjaiból épül.
// Az eredeti gömb és a találat (game.js: pajzsGomb, hexShield) változatlan; minden jel külön kikapcsolható, akkor a régi rajz marad.
const pajzsJelek = {
  elet:{nev:'Hajó javul', szin:'zold', mozgas:true, info:'Zöld vízcseppek, amikor javul a hajó élete'},
  tolt:{nev:'Pajzs tölt', szin:'jeg', mozgas:true, info:'Jégkék vízcseppek, amikor a pajzs visszatölt'},
  lok:{nev:'Töltő hulláma', ketszin:true, feny:75, info:'Bentről kifelé, amikor javítót (zöld) vagy pajzstöltőt (kék) használsz; a színe a fenti kettőé'},
  tores:{nev:'Pajzstörés', szin:'narancs', info:'Repedések, ha a pajzs 20% alá esik'},
  zavar:{nev:'Zavarva', szin:'lila', info:'Akit eltalált a Zavaró impulzus'},
  hullam:{nev:'Impulzus hulláma', szin:'kek', info:'Hatszögletű hullám a Zavaró impulzusnál'}
};
const pajzsJelSzin = {zold:['Zöld', [95,235,150]], arany:['Arany', [255,205,90]], jeg:['Jégkék', [95,215,255]], kek:['Kék', [120,170,255]], turkiz:['Türkiz', [70,240,220]], narancs:['Narancs', [255,120,60]], piros:['Piros', [255,80,80]], lila:['Lila', [165,140,255]], feher:['Fehér', [225,240,255]]};
function pajzsJelBeall(id) { const m = hudSettings.pajzsjel?.[id] || {}; return {be:m.be !== false, szin:pajzsJelSzin[m.szin] ? m.szin : pajzsJelek[id].szin || 'zold', feny:m.feny ?? pajzsJelek[id].feny ?? 38, seb:m.seb ?? 70, szort:!!m.szort}; }
const jelCfg = {}; // kész beállítások, hogy ne képkockánként számoljuk
function pajzsJelFrissit() { for (const id in pajzsJelek) { const b = pajzsJelBeall(id); jelCfg[id] = {...b, rgb:pajzsJelSzin[b.szin][1].join(','), ero:b.feny / 100, v:b.seb / 100}; } }
pajzsJelFrissit();

const jelHarang = (d, w) => Math.exp(-((d / w) ** 2)), jelTort = x => x - Math.floor(x), jelVel = m => jelTort(Math.sin(m * 91.7 + 3.3) * 43758.5);
// a hatszögrács csúcsai és szomszédai (ugyanaz a rács, mint a pajzsLapok): ezeken futnak a repedések és a kisülések
let jelRacs = null;
function jelRacsKesz() {
  if (jelRacs) return jelRacs; const cs = [], volt = new Set(), h = .2, w = h * Math.sqrt(3);
  for (let r = -8; r <= 8; r++) for (let c = -7; c <= 7; c++) for (let k = 0; k < 6; k++) {
    const x = c * w + (r & 1) * w / 2 + hexCos[k] * h, y = r * h * 1.5 + hexSin[k] * h, i = Math.round(x * 40) + ',' + Math.round(y * 40);
    if (Math.hypot(x, y) < 1.55 && !volt.has(i)) { volt.add(i); cs.push([x, y]); }
  }
  const szom = cs.map(a => cs.map((b, i) => [i, Math.hypot(a[0] - b[0], a[1] - b[1])]).filter(q => q[1] > .01 && q[1] < .22).map(q => q[0]));
  jelRacs = {cs, szom}; jelRacs.rep = [1, 2, 3, 4, 5, 6, 7].map(k => jelSeta(k * 13, true, 9)); return jelRacs;
}
function jelSeta(mag, be, n) { // séta a rács élein; be: a perem felől a közép felé
  const {cs, szom} = jelRacs; let i = Math.floor(jelVel(mag) * cs.length), elozo = -1;
  if (be) { const a = jelVel(mag) * tau; let leg = 9; cs.forEach((q, k) => { const d = Math.hypot(q[0] - Math.cos(a) * 1.45, q[1] - Math.sin(a) * 1.45); if (d < leg) { leg = d; i = k; } }); }
  const ut = [i];
  for (let j = 0; j < n; j++) {
    const sz = szom[i].filter(k => k !== elozo); if (!sz.length) break; if (be) sz.sort((a, b) => Math.hypot(...cs[a]) - Math.hypot(...cs[b]));
    const u = jelVel(mag + j * 7), k = be ? sz[u < .72 ? 0 : sz.length - 1] : sz[Math.floor(u * sz.length)]; elozo = i; i = k; ut.push(i);
  }
  return ut.map(k => { const [x, y] = cs[k], d = Math.hypot(x, y), q = d ? Math.sin(Math.min(d, Math.PI / 2)) / d : 1; return [x * q, y * q]; });
}
function jelVonal(c, L, meddig, rgb, a, w) {
  if (meddig <= 0 || a < .02) return; const n = Math.min(1, meddig) * (L.length - 1); c.beginPath(); c.moveTo(L[0][0], L[0][1]);
  for (let k = 1; k <= Math.ceil(n); k++) { const u = Math.min(1, n - k + 1), p = L[k - 1], q = L[k]; c.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); }
  c.strokeStyle = `rgba(${rgb},${(a * .25).toFixed(3)})`; c.lineWidth = w * 4; c.stroke(); c.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`; c.lineWidth = w; c.stroke();
}
// a halvány, teljes gömb a jel alá: egyszer rajzoljuk meg, utána kép (csak ha az eredeti gömb nem látszik)
let jelAlap = null;
function jelAlapKep() {
  if (jelAlap) return jelAlap; const R = 200, cv = new OffscreenCanvas(R * 2 + 24, R * 2 + 24), c = cv.getContext('2d'); c.translate(R + 12, R + 12); c.scale(R, R); c.globalCompositeOperation = 'lighter';
  for (const l of pajzsLapok()) { c.fillStyle = `rgba(${l.szin},${(.026 + l.n * .02 + l.szel * .11).toFixed(3)})`; c.fill(l.path); }
  for (let k = 0; k < 48; k++) { const q = (k + .5) / 48 * tau, s = pajzsSzin(Math.cos(q), Math.sin(q)); for (const [r, w, a] of [[.97, .06, .07], [1, .008, .26]]) { c.beginPath(); c.arc(0, 0, r, k / 48 * tau, (k + 1) / 48 * tau); c.lineWidth = w; c.strokeStyle = `rgba(${s},${a})`; c.stroke(); } }
  return jelAlap = {kep:cv.transferToImageBitmap(), fel:(R + 12) / R};
}
// egy lap fénye (0–1) az adott jelnél
const jelCseppek = [];
function jelElokeszit(id, t) { // amit egy képkockában elég egyszer kiszámolni
  if (id === 'elet' || id === 'tolt' || id === 'ketto') for (let k = 0; k < 3; k++) { const q = t * .3 + k / 3, p = jelTort(q), i = Math.floor(q) * 3 + k + (id === 'tolt' ? 500 : 0), a = jelVel(i) * tau, b = id === 'ketto' ? .42 + jelVel(i + 77) * .38 : .15 + jelVel(i + 77) * .65; jelCseppek[k] = {p, x:Math.cos(a) * b, y:Math.sin(a) * b, h:(1 - p) ** 1.3}; }
  else if (id === 'zavar') { const b = Math.floor(t * 5); jelCseppek[0] = {b, p:jelTort(t * 5), x:jelVel(b) * 1.5 - .75, y:jelVel(b + 50) * 1.5 - .75, x2:jelVel(b + 90) * 1.6 - .8, y2:jelVel(b + 140) * 1.6 - .8}; }
}
function jelCsepp(l, old = 1) { // vízcsepp: egy ponton megindul, onnan két halk gyűrű fut szét és elhal; old = −1: a gömb túloldalán
  let m = 0;
  for (let k = 0; k < 3; k++) { const c = jelCseppek[k], d = Math.hypot(l.x * old - c.x, l.y * old - c.y); if (d > c.p * .72 + .3) continue; m = Math.max(m, c.p < .2 ? jelHarang(d, .12) * (1 - c.p * 5) : 0, jelHarang(d - c.p * .72, .1) * c.h, c.p > .2 ? jelHarang(d - (c.p - .2) * .72, .09) * c.h * .55 : 0); }
  return Math.min(1, m * 1.3);
}
function jelRajz(c, r, t0, id, a, q = .1, alap = true) { // c: a gömb közepén álló vászon; a: be- és elhalványulás; q: a pajzs aránya
  const ketto = id === 'ketto', b = jelCfg[ketto ? 'elet' : id], t = t0 * b.v, ero = b.ero * a, G = jelRacsKesz(); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
  if (alap) { const k = jelAlapKep(); c.globalAlpha *= a; c.drawImage(k.kep, -r * k.fel, -r * k.fel, r * k.fel * 2, r * k.fel * 2); c.globalAlpha /= a; }
  c.scale(r, r); jelElokeszit(id, t); const elek = 1.1 / r, eleje = Math.min(1, b.ero * 1.15) * a;
  let fejek = null, hany = 7;
  if (id === 'tores') { // minél kevesebb a pajzs, annál több repedés
    hany = Math.max(2, Math.min(7, Math.round(2 + 5 * (1 - q / .2)))); fejek = [];
    for (let k = 0; k < hany; k++) { const p = jelTort(t * .38 + k / 7), v = Math.min(1, (1 - p) * 2.2), n = Math.floor(Math.min(1, p * 2) * (G.rep[k].length - 1)); for (let i = Math.max(0, n - 2); i <= n; i++) fejek.push([G.rep[k][i][0], G.rep[k][i][1], v]); }
  }
  c.lineWidth = elek; const szort = l => { const p = jelTort(l); return p < .1 ? p / .1 : Math.max(0, 1 - (p - .1) / .42) ** 1.6; };
  for (const l of pajzsLapok()) {
    let e = 0;
    if (id === 'tores') { for (const f of fejek) { const d = Math.hypot(l.x - f[0], l.y - f[1]); if (d < .32) e = Math.max(e, jelHarang(d, .15) * f[2] * .9); } }
    else if (id === 'zavar') { const z = jelCseppek[0]; e = Math.max(jelHarang(Math.hypot(l.x - z.x, l.y - z.y), .26), jelHarang(Math.hypot(l.x - z.x2, l.y - z.y2), .2)) * (jelVel(z.b * 3 + l.n * 50) > .3 ? 1 : .2) * (1 - z.p * .75); }
    else e = b.szort ? szort(t * .34 - l.n * 7.3) : jelCsepp(l);
    let k = b, er = ero, el = eleje;
    if (ketto) { // élet és pajzs egyszerre (Sanyi: „ne egy helyen, mert nem látszik mind a kettő”): a pajzsé a zölddel szemközti oldalon, egy lapon csak az egyik szín
      const g = jelCfg.tolt, e2 = b.szort ? szort(t * .34 - l.n * 7.3 + .5) : jelCsepp(l, -1); if (e2 > e) { e = e2; k = g; er = g.ero * a; el = Math.min(1, g.ero * 1.15) * a; }
    }
    if (e < .03) continue;
    c.fillStyle = `rgba(${k.rgb},${(e * er * (.32 + l.n * .16 + l.szel * .12)).toFixed(3)})`; c.fill(l.path); c.strokeStyle = `rgba(${k.rgb},${(e * el).toFixed(3)})`; c.stroke(l.path);
  }
  if (id === 'tores') for (let k = 0; k < hany; k++) { const p = jelTort(t * .38 + k / 7); jelVonal(c, G.rep[k], p * 2, b.rgb, Math.min(1, (1 - p) * 2.2) * Math.min(1, b.ero * 1.8) * a, elek); }
  if (id === 'zavar') { const z = jelCseppek[0]; for (let k = 0; k < 3; k++) jelVonal(c, jelSeta(z.b * 11 + k * 5, false, 6), 1, b.rgb, (1 - z.p) * Math.min(1, b.ero * 2.2) * a, elek); }
  c.restore();
}
// Töltő hulláma (Sanyi 2026-12-26: „ha rányomok a hp vagy pajzs töltőre, jöhetne bentről kifelé”; a régi ki-be hullám vázlatból, csak kifelé, erősebben)
function jelLokRajz(c, r, p, id, a) { // p: 0–1, hol tart a hullám
  const b = jelCfg.lok, ero = Math.min(1, b.ero) * a, rgb = jelCfg[id].rgb, ki = 1 - Math.max(0, p - .6) / .4; c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.scale(r, r); c.lineWidth = 1.7 / r;
  for (const l of pajzsLapok()) {
    const d = Math.hypot(l.x, l.y) + (l.n - .5) * .07, h = d - p * 1.65, e = Math.min(1, Math.max(jelHarang(h, h > 0 ? .17 : .3), .5 * jelHarang(h + .5, .16)) * ki); if (e < .03) continue;
    c.fillStyle = `rgba(${rgb},${(e * ero * (.42 + l.n * .16 + l.szel * .12)).toFixed(3)})`; c.fill(l.path); c.strokeStyle = `rgba(${rgb},${(e * Math.min(1, ero * 1.3)).toFixed(3)})`; c.stroke(l.path);
  }
  const g = Math.max(0, 1 - Math.abs(p - .62) / .3) * ero; if (g > .02) { c.beginPath(); c.arc(0, 0, 1, 0, tau); c.strokeStyle = `rgba(${rgb},${g.toFixed(3)})`; c.lineWidth = 2.4 / r; c.stroke(); } // amikor eléri a peremet, az is felfénylik
  c.restore();
}
const jelLokok = new Map(); // hajó → futó hullámok; ha kettő jön egyszerre, a második fél másodperccel később indul
function jelLok(unit, what) {
  const s = jelAllapot.get(unit); if (s) { s.hp = unit.hp; s.sh = unit.shield || 0; } if (!jelCfg.lok.be) return; // a gombnyomás ugrását nem jelzi külön a vízcsepp
  const L = (jelLokok.get(unit) || []).filter(q => q.t <= elapsed + 1 && elapsed - q.t < 3), id = what === 'hp' ? 'elet' : 'tolt', mas = L.filter(q => q.id !== id).at(-1); L.push({id, t:mas ? Math.max(elapsed, mas.t + .5) : elapsed}); jelLokok.set(unit, L);
}
function jelLokStep(unit, r) {
  const L = jelLokok.get(unit); if (!L) return; const ido = .85 * .7 / jelCfg.lok.v; let fut = false;
  for (const q of L) { const p = (elapsed - q.t) / ido; if (p < 1 && p > -2) fut = true; if (p > 0 && p < 1) jelLokRajz(ctx, r, p, q.id, 1); }
  if (!fut) jelLokok.delete(unit);
}
// melyik jel látszik egy hajón: sorrend: zavarva, pajzstörés, majd javítás és pajzstöltés (a kettő együtt is mehet, de a gömb két oldalán)
const jelAllapot = new WeakMap();
function pajzsJel(unit) {
  const zavart = jelCfg.zavar.be && empMarks.some(m => m.unit === unit);
  if (unit !== player && unit !== selected && !zavart) return; // rajtad és a kijelölt célon; a Zavarva jel mindenkin, akit eltalált
  if (!(unit.hp > 0)) return;
  let s = jelAllapot.get(unit); const elso = !s || elapsed < s.t || elapsed - s.t > 1; if (elso) jelAllapot.set(unit, s = {t:elapsed, hp:unit.hp, sh:unit.shield || 0, elet:-9, tolt:-9, le:-9, id:'', a:0});
  const dt = elapsed - s.t, sh = unit.shield || 0, max = unit === player ? shieldCapacity() : unit.maxShield || 0, q = max > 0 ? sh / max : 0; s.t = elapsed;
  if (unit.hp > s.hp + .001) s.elet = elapsed; if (sh > s.sh + .001) s.tolt = elapsed; else if (sh < s.sh - .001) s.le = elapsed; s.hp = unit.hp; s.sh = sh;
  const javul = elapsed - s.elet < 1.1, tolt = elapsed - s.tolt < .7, B = jelCfg;
  const id = zavart ? 'zavar' : B.tores.be && q > 0 && q <= .2 && !(tolt && elapsed - s.le > 1.5) ? 'tores' : B.elet.be && javul ? (B.tolt.be && tolt ? 'ketto' : 'elet') : B.tolt.be && tolt ? 'tolt' : '';
  if (s.id !== id && s.a > 0) s.a = Math.max(0, s.a - dt * 3.5); else { s.id = id; s.a = id ? Math.min(1, s.a + dt * 3) : 0; } // lágyan vált egyikről a másikra
  if ((!s.id || s.a < .02) && !jelLokok.has(unit) || !onScreen(unit, 200)) return;
  const nagy = Math.max(0, (models[unit.type]?.size || 1) - 1.8) * .32, r = shieldRadius(unit) * (1.04 + nagy);
  ctx.save(); ctx.translate(unit.x, unit.y); if (unit === player && playerCloak) ctx.globalAlpha = .35;
  if (s.id && s.a >= .02) jelRajz(ctx, r, elapsed, s.id, s.a, q, !(unit === player && skillMaxed('shieldTech') && player.shield > 0)); jelLokStep(unit, r); ctx.restore();
}
// a Zavaró impulzus hulláma hatszögben (az empDraw hívja); a hatósugár ugyanaz, mint a régi köré
function jelHullam(c, n, sugar, fade) {
  const b = jelCfg.hullam, hat = R => { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(n.x + hexCos[k] * R, n.y + hexSin[k] * R); c.closePath(); }, e = Math.min(1, b.ero * 1.9) * fade, f = 1 / Math.max(.5, camera.scale);
  c.save(); c.lineJoin = 'round';
  hat(sugar * 1.05); c.strokeStyle = `rgba(8,30,70,${.35 * e})`; c.lineWidth = 12 * f; c.stroke(); c.globalCompositeOperation = 'lighter';
  for (let g = 0; g < 3; g++) {
    const R = (sugar - g * 46) * 1.05, a = e * (1 - g * .3); if (R < 20) continue;
    hat(R); c.strokeStyle = `rgba(${b.rgb},${a * .24})`; c.lineWidth = 9 * f; c.stroke(); c.strokeStyle = `rgba(${b.rgb},${a})`; c.lineWidth = 1.8 * f; c.stroke();
  }
  const R = sugar * 1.05; c.lineWidth = 1.2 * f;
  for (let k = 0; k < 6; k++) for (let i = 0; i < 9; i++) { // leváló lapkák a hullám élén
    const z = jelVel(k * 9 + i); if (z < .35) continue; const u = (i + .5) / 9, m = (k + 1) % 6, h = 1 - z * .08, x = n.x + (hexCos[k] * (1 - u) + hexCos[m] * u) * R * h, y = n.y + (hexSin[k] * (1 - u) + hexSin[m] * u) * R * h, r = 7 + z * 13;
    c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(x + hexCos[j] * r, y + hexSin[j] * r); c.closePath(); c.fillStyle = `rgba(${b.rgb},${(e * z * .32).toFixed(3)})`; c.fill(); c.strokeStyle = `rgba(${b.rgb},${(e * z * .8).toFixed(3)})`; c.stroke();
  }
  c.restore();
}
// ---------- Beállítások → Pajzsjelek ----------
addEventListener('load', () => {
  const hely = document.getElementById('set-pajzsjel'); if (!hely) return;
  const ment = (id, k, v) => { const m = hudSettings.pajzsjel ||= {}; (m[id] ||= {})[k] = v; saveHudSettings(); pajzsJelFrissit(); };
  const epit = () => {
    const nyitva = hely.querySelector('details[open]')?.dataset.id; hely.replaceChildren();
    for (const [id, j] of Object.entries(pajzsJelek)) {
      const b = pajzsJelBeall(id), d = document.createElement('details'); d.dataset.id = id; d.open = id === nyitva;
      d.innerHTML = `<summary><i style="background:${j.ketszin ? 'linear-gradient(90deg,rgb(95,235,150) 50%,rgb(95,215,255) 50%)' : `rgb(${pajzsJelSzin[b.szin][1]})`}"></i><span>${j.nev}</span><input type="checkbox" aria-label="${j.nev} be" ${b.be ? 'checked' : ''}></summary><div><canvas width="120" height="120" aria-hidden="true"></canvas><p>${j.info}</p></div>`
        + `${j.ketszin ? '' : `<label><span>Szín</span><select data-k="szin">${Object.entries(pajzsJelSzin).map(([k, s]) => `<option value="${k}"${k === b.szin ? ' selected' : ''}>${s[0]}</option>`).join('')}</select></label>`}`
        + (j.mozgas ? `<label><span>Mozgás</span><select data-k="szort"><option value="">Vízcsepp</option><option value="1"${b.szort ? ' selected' : ''}>Szórt</option></select></label>` : '')
        + `<label><span>Fényerő</span><input type="range" data-k="feny" min="15" max="100" value="${b.feny}"></label>` + (id === 'hullam' ? '' : `<label><span>Sebesség</span><input type="range" data-k="seb" min="40" max="180" value="${b.seb}"></label>`);
      const be = d.querySelector('summary input'); be.addEventListener('click', e => e.stopPropagation()); be.addEventListener('change', () => ment(id, 'be', be.checked));
      for (const el of d.querySelectorAll('[data-k]')) el.addEventListener(el.type === 'range' ? 'input' : 'change', () => { const k = el.dataset.k; ment(id, k, k === 'szin' ? el.value : k === 'szort' ? !!el.value : +el.value); if (k === 'szin') d.querySelector('summary i').style.background = `rgb(${pajzsJelSzin[el.value][1]})`; });
      d.addEventListener('toggle', () => { if (d.open) { for (const m of hely.querySelectorAll('details')) if (m !== d) m.open = false; elo(); } });
      hely.append(d);
    }
    const vissza = document.createElement('button'); vissza.type = 'button'; vissza.textContent = 'Pajzsjelek alaphelyzetbe'; vissza.addEventListener('click', () => { delete hudSettings.pajzsjel; saveHudSettings(); pajzsJelFrissit(); epit(); }); hely.append(vissza);
  };
  let fut = false; // mozgó minta a nyitott sorban
  const elo = () => { if (fut) return; fut = true; const kep = now => {
    const d = hely.querySelector('details[open]'), cv = d?.querySelector('canvas'); if (!cv || !cv.offsetParent) { fut = false; return; }
    const c = cv.getContext('2d'), id = d.dataset.id; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 120, 120); c.translate(60, 60);
    if (id === 'hullam') { const t = jelTort(now / 2200), h = {x:0, y:0}, k = camera.scale; c.scale(.09, .09); camera.scale = .09; try { jelHullam(c, h, 60 + 520 * (1 - (1 - t) ** 2), 1 - t * .8); } finally { camera.scale = k; } }
    else if (id === 'lok') { c.drawImage(jelAlapKep().kep, -57, -57, 114, 114); const t = now / 1000 * jelCfg.lok.v / .7 / 1.5; if (jelTort(t) < .57) jelLokRajz(c, 54, jelTort(t) / .57, Math.floor(t) % 2 ? 'tolt' : 'elet', 1); }
    else jelRajz(c, 54, now / 1000, id, 1, .05);
    requestAnimationFrame(kep); }; requestAnimationFrame(kep); };
  epit(); document.getElementById('settings-btn')?.addEventListener('click', () => setTimeout(elo, 50));
});
