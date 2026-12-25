// Széf (Sanyi 2026-12-25): végtelen tároló a saját frakciód konténerhajójánál. Vázlat: docs/gui-vazlatok/szef-panel.html
// - bármi berakható, ami nincs felszerelve; a fejlesztési fok és a drón szintje a tárggyal együtt jár
// - a széfből rögtön el lehet adni, vagy a Feketepiacra lehet tenni (ugyanaz az 5% díj); ami nem kel el, a széfbe jön vissza
// - a gépi pilóták ugyanígy használják a saját frakciójuk hajóját (aiSzef)
// Tárolás: profile.szef[azonosító] = {n: darab, x: {up, dr}}; a gépieknél p.szef[azonosító] = darab. Az azonosítók a Feketepiacéi.
const SZF = window.SZF = (() => {
  const T = FP, KOR = 420, tar = () => profile.szef ||= {};
  const hely = () => palyaHely.anya.kontener;
  const itt = () => typeof szerep === 'function' && szerep() === 'anya' && maps[sector].faction === profile.faction && !!player && player.hp > 0 && !transit;
  const bent = () => itt() && distance(player, hely()) < KOR;
  const nyitva = () => window.proto?.cur === 'szef';
  const van = id => tar()[id]?.n || 0;

  // ----- mozgatás -----
  function be(id, n, x = {}) { const e = tar()[id] ||= {n:0}; e.n += n; for (const k of ['up', 'dr']) if (x[k]?.length) { e.x ||= {}; e.x[k] = [...(e.x[k] || []), ...x[k]].sort((a, b) => b - a); } }
  function ki(id, n, gyenge) { // gyenge: eladáskor a legkevésbé fejlesztett megy, kivételkor a legjobb jön
    const e = tar()[id], x = {}; e.n -= n;
    for (const k of ['up', 'dr']) if (e.x?.[k]) x[k] = gyenge ? e.x[k].splice(Math.max(0, e.x[k].length - n), n) : e.x[k].splice(0, n);
    if (e.n <= 0) delete tar()[id]; return x;
  }
  const raktert = id => id.startsWith('or:') || id === 'an:xenit'; // ezek a hajó rakterét foglalják
  const ferhet = id => raktert(id) ? Math.max(0, Math.floor(cargoCap() - cargoLoad())) : Infinity;
  function berak(id, n) { n = Math.min(n, T.szabad(id)); if (!(n >= 1)) return 0; be(id, n, T.kivesz(id, n)); return n; }
  function kirak(id, n) { // darabszám, vagy az ok, amiért nem megy
    n = Math.min(n, van(id), ferhet(id)); if (!(n >= 1)) return raktert(id) && van(id) ? 'Tele van a hajó raktere' : 'Ebből nincs a széfben';
    const x = ki(id, n), gond = id.startsWith('sh:') ? profile.ships.includes(id.slice(3)) && 'Ez a hajó már megvan' : T.akadaly(id, n); // a saját hajódhoz nem kell újra a szint
    if (gond) { be(id, n, x); return gond; }
    T.betesz(id, n, x); return n;
  }
  // mennyit adnak érte rögtön: [Napérme, Csillagszív] darabonként, vagy null, ha csak a Feketepiacon adható el
  function boltAr(id) {
    const [t, k] = id.split(':'); if (T.adat(id)?.kotott) return null;
    if (t === 'eq') { const v = sellValue(equipByKey[k].price, equipByKey[k].crystals); return v[0] || v[1] ? v[1] ? [0, v[1]] : v : null; }
    if (t === 'la') { const v = launcherValue(...k.split('_').map(Number)); return v[1] ? [0, v[1]] : v; }
    if (t === 'or') return [orePrice(+k), 0];
    return null;
  }

  // ----- panel -----
  const FULEK = ['Mind', 'Felszerelések', 'Lőszer és rakéták', 'Ércek', 'Anyagok', 'Egyebek'];
  const KI = ['Érceket', 'Felszerelést', 'Lőszert', 'Érceket', 'Anyagokat', 'Egyebeket']; // a kivevő gomb a fülhöz igazodik (Sanyi 2026-12-25)
  const fule = a => a.t === 'or' ? 3 : a.t === 'st' ? 2 : a.t === 'ke' || ['Kinézet', 'Hajó'].includes(a.cat) || ['dr', 'fo'].includes(a.t) ? 5 : a.cat === 'Felszerelés' ? 1 : 4;
  const S = {o:'h', id:'', db:1, piac:false, p:'g', ar:1}; let lap = 0, allapot = '';
  const biztos = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const E = p => `<i class="${p === 'c' ? 'fpcs' : 'fpnp'}"></i>`, rovid = n => n.replace('Pajzsgenerátor', 'Pajzsgen.').replace('Fejlett páncél', 'F. páncél').replace('Páncéllemez', 'Lemez').replace('Raktármodul', 'Raktárm.').replace(' drónkinézet', '').replace(' alakzat', '');
  const szin = a => `--tc:var(--t${Math.min(6, a.tier || 1)})`, jo = a => !lap || fule(a) === lap;
  const nalam = () => T.keszlet(true).filter(x => jo(T.adat(x.id)));
  const benne = () => Object.keys(tar()).filter(id => van(id) > 0 && T.adat(id)).map(id => ({id, n:van(id)})).filter(x => jo(T.adat(x.id))).sort((a, b) => fule(T.adat(a.id)) - fule(T.adat(b.id)));
  const legtobb = () => S.o === 'h' ? T.szabad(S.id) : van(S.id);
  const tomeg = id => /^(or|st|an|ma|pa|pl):/.test(id); // ezekből egyszerre az összeset ajánlja, a többiből egyet
  function valaszt(o, id) { S.o = o; S.id = id; S.piac = false; S.db = tomeg(id) ? Math.max(1, legtobb()) : 1; }
  function racs(L, o) {
    const ures = Math.max(56, Math.ceil(L.length / 7) * 7 + 7) - L.length;
    return `<div class="szg" data-o="${o}">${L.map(x => { const a = T.adat(x.id); return `<button class="${S.o === o && S.id === x.id ? 'on' : ''}" style="${szin(a)}" data-sz="${o}|${x.id}" title="${biztos(a.nev)}">${T.kepe(a)}<span>${rovid(a.nev)}</span><i>${fmt(x.n)}</i></button>`; }).join('')}${'<div class="ur"></div>'.repeat(ures)}</div>`;
  }
  const mezo = (k, v) => `<div class="qty"><button data-sz="${k}|-1" aria-label="Kevesebb">−</button><input data-szi="${k}" inputmode="numeric" value="${fmt(v)}"><button data-sz="${k}|1" aria-label="Több">+</button></div>`;
  function also() {
    const a = S.id && T.adat(S.id), max = a ? legtobb() : 0;
    if (!a || !max) return '<p class="have">Kattints valamire, és itt berakhatod, kiveheted vagy eladhatod.</p>';
    S.db = Math.max(1, Math.min(S.db, max)); const fok = S.o === 's' ? tar()[S.id].x?.up?.[0] || 0 : 0, b = boltAr(S.id), pc = b?.[1] ? 'c' : 'g', kap = b && Math.floor((b[0] || b[1]) * S.db + 1e-6);
    const fej = `${T.kepe(a)}<div class="nv"><b>${a.nev}</b><small>${S.o === 'h' ? 'Nálad' : 'A széfben'}: ${fmt(max)} db${fok ? ' · legjobb: +' + fok + ' fok' : ''}</small></div>`;
    if (S.piac) return `${fej}<div class="kz">${mezo('db', S.db)}<div class="fpval"><span class="${S.p === 'g' ? 'on' : ''}" data-sz="penz|g">${E('g')}</span><span class="${S.p === 'c' ? 'on' : ''}" data-sz="penz|c">${E('c')}</span></div><em>Kezdő ár</em>${mezo('ar', S.ar)}<button class="go ki" data-sz="felteszem" title="A Feketepiac 5%-ot kér, ha elkel. Ami nem kel el, visszakerül a széfbe.">Felteszem 10 percre</button><button class="szb" data-sz="megse">Mégse</button></div>`;
    return `${fej}<div class="kz">${mezo('db', S.db)}<button class="szb" data-sz="db|max">Összes</button>${S.o === 'h' ? '<button class="go be" data-sz="be">Berakom a széfbe ▸</button>'
      : `<button class="go ki" data-sz="ki">◂ Kiveszem</button><button class="szb" data-sz="elad"${b ? '' : ` disabled title="${a.kotott ? 'Ez nem adható el' : 'Ezt csak a Feketepiacon lehet eladni'}"`}>Eladom${b ? ` <span class="szar">+${fmt(kap)} ${E(pc)}</span>` : ''}</button><button class="szb" data-sz="piac"${a.kotott ? ' disabled title="Ez nem adható el"' : ''}>Feketepiacra</button>`}</div>`;
  }
  const jel = () => JSON.stringify([T.keszlet(true).map(x => x.id + x.n), Object.entries(tar()).map(([k, e]) => k + e.n), cargoLoad(), cargoCap()]);
  function html(sub) {
    if (sub !== lap) { lap = sub; S.piac = false; } allapot = jel();
    const N = nalam(), B = benne(), latszik = (S.o === 'h' ? N : B).some(x => x.id === S.id);
    if (!latszik) { if (N[0]) valaszt('h', N[0].id); else if (B[0]) valaszt('s', B[0].id); else S.id = ''; }
    const cap = cargoCap(), load = cargoLoad();
    return `<div class="szk"><div class="szd"><div class="szf"><h3>Hajó és Raktár</h3><div class="szr">Hajó raktere: <b>${fmt(load)} / ${fmt(cap)}</b><u><i style="width:${Math.min(100, load / cap * 100)}%"></i></u></div><button class="szb" data-sz="mindbe" title="Minden, ami ezen a fülön szabad; hajót, drónt, processzort, robotot, alakzatot és kinézetet csak egyenként">Mindent be ▸</button></div>${racs(N, 'h')}</div>`
      + `<div class="szd"><div class="szf"><h3>Széf</h3><div class="szr"><span class="vg">∞ végtelen hely</span> · ${fmt(Object.keys(tar()).length)} féle dolog</div><button class="szb" data-sz="mindki" title="${lap && lap !== 3 ? 'Minden, ami a széfben ezen a fülön van; hajót, drónt, processzort, robotot, alakzatot és kinézetet csak egyenként' : 'Annyi érc, amennyi a hajó rakterébe befér'}">◂ ${KI[lap]} ki</button></div>${racs(B, 's')}</div><div class="szd sza" style="${S.id ? szin(T.adat(S.id)) : ''}">${also()}</div></div>`;
  }
  const cim = () => factions[profile.faction].name + ' · Konténerhajó';
  function rajzol() {
    if (!nyitva()) return; const g = o => document.querySelector(`#p .szg[data-o="${o}"]`), y = ['h', 's'].map(o => g(o)?.scrollTop || 0);
    window.proto.render(); ['h', 's'].forEach((o, i) => { if (g(o)) g(o).scrollTop = y[i]; });
  }
  const kesz = szoveg => { saveProfile(); hud(); refreshSlots?.(); if (szoveg) notify(szoveg); };
  const nevdb = (id, n) => T.adat(id).nev + (n > 1 ? ' · ' + fmt(n) + ' db' : '');
  const lepes = v => Math.max(1, T.kerek(v * .05));
  function allit(k, v) { if (k === 'db') S.db = Math.max(1, Math.min(legtobb(), Math.floor(v) || 1)); else S.ar = Math.max(1, Math.floor(v) || 1); }
  function alapAr() { const a = T.adat(S.id); S.p = a.ar[1] && !a.ar[0] ? 'c' : 'g'; S.ar = T.kerek((S.p === 'c' ? a.ar[1] : a.ar[0] || a.ertek) * S.db * .6); }
  function tesz(mit, a) {
    if (!bent()) return notify('A széfet a saját konténerhajódnál éred el');
    const id = S.id, n = S.db;
    if (mit === 'h' || mit === 's') valaszt(mit, a);
    else if (mit === 'db') { const regi = S.db; allit('db', a === 'max' ? Infinity === legtobb() ? 1 : legtobb() : S.db + +a); if (S.piac && regi !== S.db) S.ar = T.kerek(S.ar / regi * S.db); }
    else if (mit === 'ar') allit('ar', S.ar + +a * lepes(S.ar));
    else if (mit === 'penz') { if (S.p !== a) { S.ar = T.kerek(a === 'c' ? S.ar / aiCsValue : S.ar * aiCsValue); S.p = a; } }
    else if (mit === 'megse') S.piac = false;
    else if (mit === 'be') { const d = berak(id, n); kesz(d ? 'A széfbe került: ' + nevdb(id, d) : 'Ebből nincs szabad darabod'); if (d) S.db = tomeg(id) ? Math.max(1, legtobb()) : 1; }
    else if (mit === 'ki') { const d = kirak(id, n); if (typeof d === 'string') notify(d); else { kesz('Kivetted: ' + nevdb(id, d) + (d < n ? ' · több nem fér a hajó rakterébe' : '')); S.db = tomeg(id) ? Math.max(1, legtobb()) : 1; } }
    else if (mit === 'mindbe') { let f = 0; for (const x of nalam()) { const b = T.adat(x.id); if (!b.egy && b.t !== 'dr' && berak(x.id, x.n)) f++; } kesz(f ? f + ' féle dolog a széfbe került' : 'Ezen a fülön nincs mit berakni'); }
    else if (mit === 'mindki') {
      if (lap && lap !== 3) { let f = 0, tele = false; for (const x of benne()) { const b = T.adat(x.id); if (b.egy || b.t === 'dr') continue; const v = kirak(x.id, x.n); if (v > 0) f++; else if (raktert(x.id)) tele = true; } kesz(f ? f + ' féle dolgot vettél ki' : tele ? 'Tele van a hajó raktere' : 'Ezen a fülön nincs mit kivenni'); }
      else { let d = 0; for (const k of [2, 1, 0]) { const v = van('or:' + k) ? kirak('or:' + k, van('or:' + k)) : 0; if (v > 0) d += v; } kesz(d ? 'Kivettél ' + fmt(d) + ' ércet' : ferhet('or:0') ? 'Nincs érc a széfben' : 'Tele van a hajó raktere'); }
    }
    else if (mit === 'elad') { const b = boltAr(id), d = Math.min(n, van(id)); if (S.o !== 's' || !b || !(d >= 1)) return; ki(id, d, true); const v = Math.floor((b[0] || b[1]) * d + 1e-6); profile[b[1] ? 'crystals' : 'credits'] += v; kesz('Eladva: ' + nevdb(id, d) + ' · +' + fmt(v) + ' ' + (b[1] ? crystalName : 'Napérme')); }
    else if (mit === 'piac') { if (S.o === 's' && !T.adat(id).kotott) { S.piac = true; alapAr(); } }
    else if (mit === 'felteszem') { if (S.o !== 's' || !S.piac || T.adat(id).kotott || van(id) < n) return; T.felrak('me', id, n, S.p, S.ar, true); S.piac = false; kesz('Feltetted a Feketepiacra 10 percre: ' + nevdb(id, n)); }
    rajzol();
  }
  document.addEventListener('click', e => { const n = nyitva() && e.target.closest?.('#p [data-sz]'); if (!n) return; e.stopImmediatePropagation(); e.preventDefault(); if (n.disabled) return; const i = n.dataset.sz.indexOf('|'); i < 0 ? tesz(n.dataset.sz) : tesz(n.dataset.sz.slice(0, i), n.dataset.sz.slice(i + 1)); }, true);
  // a mezőbe írt szám ne indítson fegyvert a gyorssávon; kilépéskor számol újra
  document.addEventListener('keydown', e => { if (!e.target?.dataset?.szi || e.key === 'Escape') return; e.stopImmediatePropagation(); if (e.key === 'Enter') e.target.blur(); }, true);
  document.addEventListener('input', e => { const k = e.target?.dataset?.szi; if (k) allit(k, +e.target.value.replace(/\D/g, '')); }, true);
  document.addEventListener('change', e => { if (e.target?.dataset?.szi) setTimeout(rajzol, 150); }, true); // előbb a gomb kattintása fusson le
  setInterval(() => {
    if (!nyitva()) return;
    if (!bent()) { window.proto.close(); if (mode === 'play') notify('Eltávolodtál a konténerhajótól'); return; }
    if (!document.activeElement?.dataset?.szi && jel() !== allapot) rajzol(); // közben elkelt vagy megjött valami
  }, 500);
  FP.helyek.push({felirat:'Széf (F)', szin:['#ffd76a', '#2a200cf2', '#4a3914f2', '#ffecb8', '#fff8e6'], bent, nyitva, tav:() => distance(player, hely()), nyit:() => { if (nyitva()) { window.proto.close(); return; } S.piac = false; window.ugNyit('p:szef:0'); }});

  // ----- gépi pilóták -----
  const gyujto = p => aiDice(p.id, 901) > .45; // a gyűjtögető otthon elrakja az ércet, a többi rögtön eladja
  function aiKi(p, id, n) { p.szef[id] -= n; if (p.szef[id] <= 0) delete p.szef[id]; return {}; }
  function aiSzef(p) {
    const s = p.szef ||= {}, c = aiC(p); c.szefIn = 120;
    // 1. ami kell neki, azt kiveszi: fogyóeszköz, és jobb felszerelés az üres vagy gyengébb helyekre
    for (const id of Object.keys(s)) if (id.startsWith('st:')) { const k = id.slice(3), kell = (fixItems[k] ? 15 : 200) - (p.stock[k] || 0); if (kell > 0) { const n = Math.min(kell, s[id]); aiKi(p, id, n); T.aiBetesz(p, id, n); } }
    const alap = aiWorth(aiKit(p));
    for (const id of Object.keys(s)) if (id.startsWith('eq:')) { const k = id.slice(3); if (aiWorth(aiBuild(p.hull, {...p.items, [k]:(p.items[k] || 0) + s[id]}, p.drones, p.pet, p.plates, p.mod, p.form)) - alap > .002) { const n = s[id]; aiKi(p, id, n); T.aiBetesz(p, id, n); } }
    // 2. ha gyűjt valamire, és van miből, elad annyit, amennyi hiányzik
    let hiany = (p.wantG || 0) + 1500 - p.g;
    for (const id of p.wantG ? Object.keys(s) : []) {
      if (hiany <= 0) break; const [t, k] = id.split(':'), db = t === 'or' ? Math.min(orePrices[k] * 2, orePrices[k] + Math.max(0, p.honor) / oreHonorStep[k]) : t === 'eq' ? sellValue(equipByKey[k]?.price, 0)[0] : 0; if (!(db > 0)) continue;
      const n = Math.min(s[id], Math.ceil(hiany / db)), v = Math.floor(n * db); aiKi(p, id, n); p.g += v; hiany -= v;
    }
    // 3. a fölöslegét elrakja (a hajói nála maradnak)
    for (const [id, n, sz] of T.aiKinal(p)) { if (sz || id.startsWith('sh:') || id.startsWith('or:') && !gyujto(p)) continue; T.aiKivesz(p, id, n); s[id] = (s[id] || 0) + n; }
    if (p.zsak) for (const k of Object.keys(p.zsak)) if (!(p.zsak[k] > 0)) delete p.zsak[k];
  }
  const otthon = p => p.sector === factionHome(p.faction);
  // a képen lévő pilóta tényleg odarepül a konténerhajójához; igaz, amíg úton van
  function aiMegy(unit, p) {
    const c = aiC(p); if (c.szefIn > 0 || !otthon(p) || szerep() !== 'anya') return false;
    if (c.szefKell === undefined) c.szefKell = Object.keys(p.szef || {}).length > 0 || T.aiKinal(p).some(([id]) => !id.startsWith('sh:') && (!id.startsWith('or:') || gyujto(p)));
    const h = hely(); if (!c.szefKell) { c.szefIn = 60; delete c.szefKell; return false; }
    if (distance(unit, h) < KOR) { delete c.szefKell; aiSzef(p); return false; }
    unit.home = {x:h.x + Math.cos(unit.phase) * 230, y:h.y + Math.sin(unit.phase) * 230}; return true;
  }
  return {html, cim, bent, nyitva, be, ki, berak, kirak, boltAr, van, tesz, S, FULEK, aiSzef, aiKi, aiMegy, otthon, gyujto};
})();
