// Feketepiac (Sanyi 2026-12-25): árverés a kikötőben. Vázlat: docs/gui-vazlatok/feketepiac-panel.html
// - minden licit 10 perces, valós időben; az ajánlat után el lehet menni, a nyert tárgy magától a raktárba kerül
// - fizetni Napérmével vagy Csillagszívvel lehet, az eladó dönti el; valutát nem lehet eladni
// - az eladott tárgy árának 5%-a a Feketepiacé; ami nem kel el, díj nélkül visszajár
// - a gépi pilóták a saját tárgyaikat árulják, és a saját pénzükből licitálnak, ugyanezekkel a szabályokkal
// A licitek a profilban vannak (profile.piac), így a letett pénz és a feltett tárgy a mentéssel együtt jár.
const FP = window.FP = (() => {
  const TART = 600000, DIJ = .05, PENZ = {g:['credits', 'g', 'Napérme', 'fpnp'], c:['crystals', 'c', crystalName, 'fpcs']};
  const allas = () => { const s = profile.piac ||= {}; s.lots ||= []; s.naplo ||= []; s.id ||= 1; return s; };
  const bent = () => typeof szerep === 'function' && szerep() === 'piac' && !!player && player.hp > 0 && !transit && distance(player, palyaHely.piac.piac) < piacVedett;
  const kerek = v => { if (v < 100) return Math.max(1, Math.ceil(v)); const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.ceil(v / p - 1e-9) * p; };
  const nev = w => w === 'me' ? 'Te' : aiRoster?.[w]?.name || 'Ismeretlen';

  // ----- tárgyak: azonosító = fajta:kulcs -----
  const KULCS = {pirateKey:['Kalózkulcs', 750], starKey:['Csillagkulcs', 2500], bossKey:['Bosskulcs', 2500]};
  const ANYAG = {dust:[dustName, 'dust', 'Anyag', 800], xenit:[rareOre, 'xenit', 'Anyag', 400], alloy:[materialNames.alloy, 'alloy', 'Anyag', 500], glowstone:[materialNames.glowstone, 'glowstone', 'Anyag', 500], hardAlloy:[materialNames.hardAlloy, 'hardAlloy', 'Anyag', 5000], starSteel:[materialNames.starSteel, 'starSteel', 'Anyag', 15000],
    wisp:[wispName, 'wisp', 'Anyag', 250], xshard:[xshardName, 'xshard', 'Xenorit', 1000], xvial:[xvialName, 'xvial', 'Xenorit', 0], gateParts:['Kapudarab', 'gatePart', 'Anyag', 4000], mapParts:['Térképdarab', 'mapPart', 'Anyag', 4000], logbooks:[logbookName, 'logbook', 'Anyag', 0]};
  const bolti = a => { let r = market.find(x => x[0] === a); if (r) return [r[2] / r[1], 0]; r = crystalMarket.find(x => x[0] === a); return r ? [0, r[2] / r[1]] : [0, 0]; };
  const kep = f => '<image href="' + f + '" x="0" y="0" width="24" height="24"/>';
  const adatok = {};
  // {nev, ic, cat, tier, ar:[G, Csillagszív] darabonként, ertek: G-ben, amit egy gépi pilóta ér neki, egy: csak egy lehet belőle, up: a fejlesztés kulcsa}
  function adat(id) {
    if (adatok[id] && !id.startsWith('or:')) return adatok[id];
    const i = id.indexOf(':'), t = id.slice(0, i), k = id.slice(i + 1), a = {id, t, k, ar:[0, 0], tier:0, cat:'Felszerelés', leir:''};
    if (t === 'eq') { const e = equipByKey[k]; if (!e) return null; Object.assign(a, {kotott:!!e.prem, nev:e.name, ic:'eq_' + k, ar:[e.price || 0, e.crystals || 0], leir:e.text, up:k}); }
    else if (t === 'la') { const [l, f] = k.split('_').map(Number), x = launchers[l]; if (!x) return null; Object.assign(a, {kotott:!!x.prem, nev:launcherName(l, f), ic:'launcher' + l + (f > 1 ? '_f' + f : ''), tier:f, ar:[Math.round((x.price || 0) * tierPrice[f - 1]), Math.round((x.crystals || 0) * tierPrice[f - 1])], leir:x.size + ' rakéta egyszerre', up:'L' + k, tipp:1000000}); }
    else if (t === 'cp') { const c = cpuList.find(x => x.key === k); if (!c) return null; Object.assign(a, {kotott:!!c.prem, nev:c.name, ic:'cpu_' + k, tier:4, ar:[c.price || 0, c.crystals || 0], leir:c.text, egy:true}); }
    else if (t === 're') { const r = repairBots[+k]; if (!r) return null; Object.assign(a, {nev:r.name, ic:'repbot' + k, tier:+k, ar:[r.price || 0, r.crystals || 0], leir:'teljes javítás ' + r.time + ' mp alatt', egy:true}); }
    // ami csak a széfbe rakható, eladni nem lehet: a Ft-os lemezek, modulok és robotok, a raktármodul és a M.I.R.A. robotja
    else if (t === 'pl' && +k > 5) Object.assign(a, {kotott:true, nev:plateTiers[k].name, ic:plateTiers[k].prem, tier:6, leir:plateTiers[k].v * 10 + ' páncélpont'});
    else if (t === 'mo' && +k > 5) Object.assign(a, {kotott:true, nev:premMods[k].name, ic:premMods[k].prem, tier:6, up:'A' + k});
    else if (t === 'hm') Object.assign(a, {kotott:true, nev:'Raktármodul ' + armorRoman[k], ic:'holdmod' + (+k + 1), tier:+k + 1});
    else if (t === 'mb') Object.assign(a, {kotott:true, nev:miraBots[k].name, ic:'mbot' + k, tier:+k, egy:true});
    else if (t === 'bp') { const b = repairBots.find(x => x?.prem === k); if (!b) return null; Object.assign(a, {kotott:true, nev:b.name, ic:k, tier:6, egy:true}); }
    else if (t === 'pl') Object.assign(a, {nev:'Páncéllemez ' + armorRoman[k], ic:'platebox' + (+k + 1) + '_3', tier:+k + 1, ar:[plateTiers[k].price, 0], leir:plateTiers[k].v * 10 + ' páncélpont'});
    else if (t === 'mo') Object.assign(a, {nev:'Fejlett páncél ' + armorRoman[k], ic:'armormod' + (+k + 1), tier:+k + 1, ar:[armorModPrice[k], 0], leir:'−' + (armorModPct[k] * 100).toLocaleString('hu-HU') + '% sebzés, amíg van páncél', up:'A' + k});
    else if (t === 'st') { const g = gear.find(x => x.action === k); if (!g) return null; Object.assign(a, {nev:g.name, ic:k, cat:'Lőszer', ar:bolti(k), tipp:200}); }
    else if (t === 'ke') Object.assign(a, {nev:KULCS[k][0], ic:'key', img:'items/icons/' + {pirateKey:'kalozkulcs.png', starKey:'csillagkulcs.png', bossKey:'bosskulcs.png'}[k], tier:{pirateKey:2, starKey:3, bossKey:4}[k], cat:'Anyag', ar:[0, KULCS[k][1]], leir:'ládát vagy kaput nyit'});
    else if (t === 'or') Object.assign(a, {nev:oreNames[k], ic:'ore' + k, cat:'Anyag', tier:[1, 4, 6][k], ar:[orePrice(+k), 0], leir:'érc', erc:true});
    else if (t === 'an') { const x = ANYAG[k]; if (!x) return null; Object.assign(a, {nev:x[0], ic:x[1], cat:x[2], tipp:x[3], tier:k === 'xvial' || k === 'xshard' ? 4 : 0, ar:k === 'xvial' ? [0, XENO.packs[0][1]] : k === 'logbooks' ? [0, logbookPrice] : [0, 0]}); }
    else if (t === 'ma') Object.assign(a, {nev:monsterMats[k], ic:k, cat:'Anyag', tipp:k === 'gold' ? 500 : 150, leir:'szörnyanyag'});
    else if (t === 'pa') Object.assign(a, {nev:partNames[k], ic:k, cat:'Anyag', tipp:2500, leir:'alkatrész'});
    else if (t === 'fo') { const f = droneFormations[k]; if (!f) return null; Object.assign(a, {kotott:!!f.premium, nev:f.name + ' alakzat', ic:'form_' + k, tier:3, ar:f.assembly ? [0, 0] : [f.price || 0, f.crystals || 0], tipp:500000, leir:f.text, egy:true}); }
    else if (t === 'lo') { const l = droneLooks[k]; if (!l) return null; icons['look_' + k] ||= kep('items/drones/look-' + k + '.png'); Object.assign(a, {nev:l[0] + ' drónkinézet', ic:'look_' + k, img:'items/drones/look-' + k + '.png', cat:'Kinézet', tier:3, ar:[0, droneLookPrice], leir:'minden drónodra', egy:true}); }
    else if (t === 'ev') { if (!droneEvents[k]) return null; Object.assign(a, {nev:droneEvents[k], ic:'look_' + k, img:'items/drones/pille-10-' + k + '.png', cat:'Kinézet', tier:3, ar:[0, droneEventPrice], leir:'10. szintű drónokra', egy:true}); }
    else if (t === 'sh') { const m = models[k]; if (!m) return null; const e = /^ev_(.+)_([ab])$/.exec(k); Object.assign(a, {nev:m.name, img:e ? 'items/events/' + e[1] + (e[2] === 'a' ? '-small' : '-large') + '.png' : 'proto/katalogus/' + k + '.png', cat:'Hajó', tier:3, ar:[m.price || 0, m.crystals || 0], tipp:1000000, leir:'hajó · ' + (m.level ?? 1) + '. szinttől', egy:true}); }
    else if (t === 'dr') { const d = droneTypes[k]; if (!d) return null; Object.assign(a, {nev:d.name + ' drón', ic:droneIcon(k, 1), img:'items/drones/' + k + '-01.png', tier:3, ar:k === 'pille' ? [d.price, 0] : k === 'lampas' ? [0, 7500] : [0, 0], tipp:3000000, leir:'drón · ' + d.slots + ' hely'}); }
    else return null;
    if (!a.img) { const x = PD.mk(a.nev, a.ic, 0, a.tier ? {tier:a.tier} : {}); a.img = x.img || ''; a.svg = x.svg || ''; if (!a.tier) a.tier = x.col || x[2]; }
    a.ertek = a.ar[0] + a.ar[1] * aiCsValue || a.tipp || 100;
    return adatok[id] = a;
  }
  const kepe = a => a.img ? `<img src="${a.img}" alt="">` : `<span class="fpsvg">${a.svg || ''}</span>`;

  // ----- a saját eladható tárgyaid: ami szabad, vagyis nincs felszerelve -----
  function szabad(id) {
    const i = id.indexOf(':'), t = id.slice(0, i), k = id.slice(i + 1);
    if (t === 'eq') return Math.max(0, freeItems(k));
    if (t === 'la') return (profile.spareLaunchers || []).filter(([l, f]) => l + '_' + (f || 1) === k).length;
    if (t === 'cp') return profile.cpu?.[k] && !cpuOn(k) ? 1 : 0;
    if (t === 'hm') return Math.max(0, holdFree(+k));
    if (t === 'mb') return profile.mbot?.[k] && profile.mbotOn !== +k ? 1 : 0;
    if (t === 'bp') return profile.bots?.[k] && profile.botOn !== k ? 1 : 0;
    if (t === 're') return botVan(+k) && botNow() !== repairBots[+k] ? 1 : 0;
    if (t === 'pl') return armorState().plates[k] || 0;
    if (t === 'mo') return Math.max(0, modsFree(+k));
    if (t === 'st') return Math.floor(profile.stock?.[k] || 0);
    if (t === 'ke') return profile.keys?.[k] || 0;
    if (t === 'or') return Math.floor(profile.minerals[k] || 0);
    if (t === 'an') return Math.floor(profile[k] || 0);
    if (t === 'ma') return Math.floor(profile.mats?.[k] || 0);
    if (t === 'pa') return Math.floor(profile.parts?.[k] || 0);
    if (t === 'fo') return k !== 'alap' && profile.formations?.[k] && profile.formation !== k ? 1 : 0;
    if (t === 'lo') return (profile.ownLooks || []).includes(k) && profile.droneLook !== k ? 1 : 0;
    if (t === 'ev') return (profile.ownEvents || []).includes(k) && profile.droneEvent !== k ? 1 : 0;
    if (t === 'sh') return profile.ships.includes(k) && k !== hull && k !== 'szikra' && models[k] && !models[k].admin ? 1 : 0;
    if (t === 'dr') return droneStore().filter(d => d.type === k).length;
    return 0;
  }
  function keszlet(mind) { // mind: a széfhez az is, ami nem adható el
    const ids = [...equipItems.filter(e => mind || !e.prem).map(e => 'eq:' + e.key), ...new Set((profile.spareLaunchers || []).filter(([l]) => mind || !launchers[l].prem).map(([l, f]) => 'la:' + l + '_' + (f || 1))), ...cpuList.filter(c => mind || !c.prem).map(c => 'cp:' + c.key), ...[1, 2, 3, 4].filter(botVan).map(n => 're:' + n),
      ...[0, 1, 2, 3, 4, 5].map(i => 'mo:' + i), ...[0, 1, 2, 3, 4, 5].map(i => 'pl:' + i), ...Object.keys(droneTypes).map(k => 'dr:' + k), ...Object.keys(profile.formations || {}).filter(k => mind || !droneFormations[k]?.premium).map(k => 'fo:' + k),
      ...profile.ships.map(k => 'sh:' + k), ...(profile.ownLooks || []).map(k => 'lo:' + k), ...(profile.ownEvents || []).map(k => 'ev:' + k), ...gear.filter(g => g.action !== 'laser').map(g => 'st:' + g.action),
      'an:xvial', 'an:xshard', ...Object.keys(KULCS).map(k => 'ke:' + k), 'or:0', 'or:1', 'or:2', ...Object.keys(ANYAG).filter(k => k[0] !== 'x' || k === 'xenit').map(k => 'an:' + k), ...Object.keys(monsterMats).map(k => 'ma:' + k), ...Object.keys(partNames).map(k => 'pa:' + k)];
    if (mind) ids.push(...[6, 7, 8].flatMap(i => ['pl:' + i, 'mo:' + i]), ...[0, 1, 2, 3, 4, 5].map(i => 'hm:' + i), ...[1, 2, 3, 4].map(n => 'mb:' + n), ...Object.keys(profile.bots || {}).map(k => 'bp:' + k));
    return ids.map(id => ({id, n:szabad(id)})).filter(x => x.n > 0 && adat(x.id));
  }
  // kivétel és visszaadás; a visszatérő érték a darabbal vándorló adat (fejlesztési fok, drón szintje, hajó lemezei)
  function kivesz(id, n) {
    const a = adat(id), {t, k} = a, ki = {};
    if (a.up) { const L = pieceLevels(a.up).sort((x, y) => y - x); ki.up = L.splice(L.length - n, n); (profile.upl ||= {})[a.up] = L; }
    if (t === 'eq') profile.items[k] -= n;
    else if (t === 'la') for (let i = 0; i < n; i++) profile.spareLaunchers.splice(profile.spareLaunchers.findIndex(([l, f]) => l + '_' + (f || 1) === k), 1);
    else if (t === 'cp') delete profile.cpu[k];
    else if (t === 're') botEl(+k);
    else if (t === 'hm') holdMods()[k] -= n;
    else if (t === 'mb') delete profile.mbot[k];
    else if (t === 'bp') delete profile.bots[k];
    else if (t === 'pl') armorState().plates[k] -= n;
    else if (t === 'mo') armorState().mods[k] -= n;
    else if (t === 'st') profile.stock[k] -= n;
    else if (t === 'ke') profile.keys[k] -= n;
    else if (t === 'or') profile.minerals[k] -= n;
    else if (t === 'an') profile[k] -= n;
    else if (t === 'ma') profile.mats[k] -= n;
    else if (t === 'pa') profile.parts[k] -= n;
    else if (t === 'fo') delete profile.formations[k];
    else if (t === 'lo') profile.ownLooks = profile.ownLooks.filter(x => x !== k);
    else if (t === 'ev') profile.ownEvents = profile.ownEvents.filter(x => x !== k);
    else if (t === 'sh') { profile.ships = profile.ships.filter(x => x !== k); const s = armorState().ships[k]; if (s) { s.plates.forEach((m, i) => { armorState().plates[i] += m; }); delete armorState().ships[k]; } } // a rajta lévő lemezek nálad maradnak
    else if (t === 'dr') { ki.dr = []; for (let i = 0; i < n; i++) { const L = droneStore(); let j = -1; L.forEach((d, x) => { if (d.type === k && (j < 0 || (d.xp || 0) < (L[j].xp || 0))) j = x; }); ki.dr.push(L.splice(j, 1)[0].xp || 0); } }
    return ki;
  }
  function betesz(id, n, x = {}) {
    const a = adat(id), {t, k} = a, szint = a.up ? pieceLevels(a.up) : null;
    if (t === 'eq') profile.items[k] = (profile.items[k] || 0) + n;
    else if (t === 'la') { profile.spareLaunchers ||= []; for (let i = 0; i < n; i++) profile.spareLaunchers.push(k.split('_').map(Number)); }
    else if (t === 'cp') (profile.cpu ||= {})[k] = true;
    else if (t === 'hm') holdMods()[k] += n;
    else if (t === 'mb') (profile.mbot ||= {})[k] = 1;
    else if (t === 'bp') (profile.bots ||= {})[k] = 1;
    else if (t === 're') { const volt = botNow(); botMap()[k] = 1; if (!profile.cpu?.repair) { (profile.cpu ||= {}).repair = +k; if (!volt) (profile.cpuOff ||= {}).repair = true; } }
    else if (t === 'pl') armorState().plates[k] += n;
    else if (t === 'mo') armorState().mods[k] += n;
    else if (t === 'st') { profile.stock[k] = (profile.stock[k] || 0) + n; ensureSlot(k); }
    else if (t === 'ke') profile.keys[k] = (profile.keys[k] || 0) + n;
    else if (t === 'or') profile.minerals[k] += n;
    else if (t === 'an') profile[k] = (profile[k] || 0) + n;
    else if (t === 'ma') (profile.mats ||= {})[k] = (profile.mats[k] || 0) + n;
    else if (t === 'pa') (profile.parts ||= {})[k] = (profile.parts[k] || 0) + n;
    else if (t === 'fo') (profile.formations ||= {})[k] = true;
    else if (t === 'lo') (profile.ownLooks ||= []).push(k);
    else if (t === 'ev') (profile.ownEvents ||= []).push(k);
    else if (t === 'sh') profile.ships.push(k);
    else if (t === 'dr') for (let i = 0; i < n; i++) droneStore().push({type:k, xp:x.dr?.[i] || 0, items:[], skin:''});
    if (szint && x.up?.some(v => v > 0)) (profile.upl ||= {})[a.up] = [...szint, ...x.up];
  }
  // miért nem veheted meg ('' = megveheted)
  function akadaly(id, n = 1, lot = null) {
    const {t, k, egy} = adat(id);
    if (t === 'sh') { if (profile.ships.includes(k)) return 'Ez a hajó már megvan'; if (pilotLevel() < (models[k].level ?? 1)) return 'Ehhez ' + models[k].level + '. szint kell'; }
    if (t === 'cp' && profile.cpu?.[k] || t === 'fo' && profile.formations?.[k] || t === 'lo' && (profile.ownLooks || []).includes(k) || t === 'ev' && (profile.ownEvents || []).includes(k)) return 'Ez már megvan';
    if (t === 're' && botVan(+k) || t === 'mb' && profile.mbot?.[k] || t === 'bp' && profile.bots?.[k]) return 'Ez már megvan';
    if (t === 'dr' && (k === 'pille' || k === 'lampas' ? droneOwned(k) + n > maxPerDroneType : droneOwned(k) + n > 1)) return 'Ebből a drónból nem fér több';
    if (lot && (egy || t === 'dr')) { const mas = allas().lots.find(l => l !== lot && l.id === id && (l.b === 'me' || l.o === 'me')); if (mas) return mas.o === 'me' ? 'Épp ilyet árulsz' : 'Egy ilyenre már te vezetsz'; }
    return '';
  }

  // ----- pénz -----
  const penzem = (w, p) => w === 'me' ? profile[PENZ[p][0]] : aiRoster[w]?.[PENZ[p][1]] || 0;
  const mozgat = (w, p, v) => { if (w === 'me') profile[PENZ[p][0]] += v; else if (aiRoster[w]) aiRoster[w][PENZ[p][1]] += v; };
  const minimum = l => l.b === null ? l.s : Math.max(l.t + 1, kerek(l.t * 1.05));
  const dijbol = v => Math.ceil(v * DIJ);
  const PNEV = {g:'Napérme', c:crystalName};
  function felrak(ki, id, n, p, ar, szefbol) { // szefbol: a széfből megy, és oda is jön vissza, ha nem kel el
    const a = adat(id), x = szefbol ? ki === 'me' ? SZF.ki(id, n, true) : SZF.aiKi(aiRoster[ki], id, n) : ki === 'me' ? kivesz(id, n) : aiKivesz(aiRoster[ki], id, n), s = allas();
    s.lots.push({i:s.id++, id, n, x, p, s:Math.round(ar), t:0, b:null, o:ki, v:Date.now() + TART, m:0, ...(szefbol ? {f:1} : {})}); return a;
  }
  function licit(l, ki, v) { // csak ellenőrzött hívás után
    if (l.b !== null) mozgat(l.b, l.p, l.t);
    const regi = l.b; mozgat(ki, l.p, -v); l.b = ki; l.t = v; if (ki === 'me') l.m = v;
    if (regi === 'me' && ki !== 'me') { notify('Túllicitáltak: ' + cimke(l) + ' · ' + nev(ki) + ' ' + fmt(v) + ' ' + PNEV[l.p]); saveProfile(); hud(); }
  }
  const cimke = l => adat(l.id).nev + (l.n > 1 ? ' · ' + fmt(l.n) + ' db' : '');
  function lezar(l) {
    const s = allas(); s.lots.splice(s.lots.indexOf(l), 1);
    let nyertes = l.b; const ir = (k, tobb) => { s.naplo.unshift({k, nev:cimke(l), p:l.p, ar:l.t, mikor:Date.now(), ...tobb}); s.naplo.length = Math.min(s.naplo.length, 24); };
    if (nyertes === 'me' && akadaly(l.id, l.n)) { mozgat('me', l.p, l.t); notify('A licit pénze visszajött: ' + cimke(l) + ' · ' + akadaly(l.id, l.n)); nyertes = null; } // közben máshonnan meglett
    if (nyertes === null) { if (l.o === 'me') { (l.f ? SZF.be : betesz)(l.id, l.n, l.x); ir('vissza', l.f ? {f:1} : {}); notify('Nem kelt el, visszakerült a ' + (l.f ? 'széfedbe: ' : 'raktáradba: ') + cimke(l)); } else aiBetesz(aiRoster[l.o], l.id, l.n); return; }
    const dij = dijbol(l.t); mozgat(l.o, l.p, l.t - dij);
    if (nyertes === 'me') { betesz(l.id, l.n, l.x); ir('nyert', {}); notify('Megnyerted a licitet: ' + cimke(l) + ' · bekerült a raktáradba'); } else aiBetesz(aiRoster[nyertes], l.id, l.n);
    if (l.o === 'me') { ir('eladva', {dij, ki:nev(nyertes)}); notify('Eladva: ' + cimke(l) + ' · +' + fmt(l.t - dij) + ' ' + PNEV[l.p]); }
  }

  // ----- gépi pilóták: ugyanazok a szabályok, a saját készletükből és pénzükből -----
  let kovetkezo = 0;
  function aiKivesz(p, id, n) {
    const [t, k] = id.split(':'); if (t === 'eq') p.items[k] -= n; else if (t === 'st') p.stock[k] -= n; else if (t === 'or') p.ore[k] -= n; else if (t === 'ke') p.keys[k] -= n; else if (t === 'sh') p.ships = p.ships.filter(x => x !== k); else p.zsak[id] -= n;
    aiDirty(p); return {};
  }
  function aiBetesz(p, id, n) {
    if (!p) return; const [t, k] = id.split(':');
    if (t === 'eq') p.items[k] = (p.items[k] || 0) + n; else if (t === 'st') aiGive(p, k, n); else if (t === 'or') p.ore[k] += n; else if (t === 'ke') p.keys[k] = (p.keys[k] || 0) + n;
    else if (t === 'sh') { if (!p.ships.includes(k)) p.ships.push(k); if (slotTable[k] && aiWorth(aiBuild(k, p.items, p.drones, p.pet, p.plates, p.mod, p.form)) > aiWorth(aiKit(p))) { p.hull = k; p.plates[0] = Math.min(p.plates[0], plateSlots(k)); } }
    else { p.zsak ||= {}; p.zsak[id] = (p.zsak[id] || 0) + n; } // amit ő nem használ, azt később továbbadja
    aiDirty(p);
  }
  function aiKinal(p) { // ami fölösleges nála
    const ki = [], [L, G] = shipSlots(p.hull), dr = p.drones.reduce((s, d) => s + droneTypes[d.type].slots, 0);
    for (const [lista, hely] of [[aiGuns, L + dr + 1], [aiShields, G + dr]]) { let tobb = lista.reduce((s, e) => s + (p.items[e.key] || 0), 0) - hely; if (tobb > 0) { const e = [...lista].reverse().find(x => p.items[x.key] > 0); ki.push(['eq:' + e.key, Math.min(tobb, p.items[e.key], 5)]); } }
    for (const k of p.ships) if (k !== p.hull && k !== 'szikra' && models[k]) ki.push(['sh:' + k, 1]);
    for (const [k, n] of Object.entries(p.stock)) { const v = bolti(k), kell = fixItems[k] ? 15 : 200; if (k !== 'laser' && (v[0] || v[1]) && n > kell * 1.5) ki.push(['st:' + k, Math.max(1, Math.floor((n - kell) / 10) * 10 || Math.floor(n - kell))]); }
    p.ore.forEach((n, i) => { if (n >= 20) ki.push(['or:' + i, Math.floor(n)]); });
    for (const k of ['pirateKey', 'starKey']) if (p.keys[k] > 1) ki.push(['ke:' + k, p.keys[k] - 1]);
    for (const [id, n] of Object.entries(p.zsak || {})) if (n >= 1) ki.push([id, Math.floor(n)]);
    for (const [id, n] of Object.entries(p.szef || {})) if (n >= (id.startsWith('or:') ? 200 : 1)) ki.push([id, Math.floor(n), true]); // a széfjéből
    return ki.filter(x => adat(x[0]));
  }
  const elo = p => p && !(p.dead > 0);
  function aiArul() {
    const s = allas();
    for (let j = 0; j < 15; j++) {
      const p = aiRoster[Math.floor(Math.random() * aiRoster.length)]; if (!elo(p) || s.lots.filter(l => l.o === p.id).length >= 2) continue;
      const L = aiKinal(p); if (!L.length) continue; const [id, n, sz] = L[Math.floor(Math.random() * L.length)], a = adat(id), G = a.ertek * n * (.35 + Math.random() * .4), c = a.ar[1] > 0 && !a.ar[0];
      felrak(p.id, id, n, c ? 'c' : 'g', kerek(c ? G / aiCsValue : G), sz); return true;
    }
    return false;
  }
  function aiLicit(l) {
    const a = adat(l.id), min = minimum(l), p = aiRoster[Math.floor(Math.random() * aiRoster.length)];
    if (!elo(p) || p.id === l.o || p.id === l.b) return false;
    let v = a.ertek * l.n * (.5 + .55 * aiDice(p.id, 700 + l.i % 997)); // egyéni ízlés, de egy licit alatt nem változik
    if (a.t === 'sh') { const m = models[a.k]; if (aiLevel(p) < (m.level ?? 1) || p.ships.includes(a.k)) return false; }
    if (a.t === 'eq' && aiWorth(aiBuild(p.hull, {...p.items, [a.k]:(p.items[a.k] || 0) + l.n}, p.drones, p.pet, p.plates, p.mod, p.form)) - aiWorth(aiKit(p)) < .002) v *= .6; // csak továbbadná
    if (l.p === 'c') v /= aiCsValue;
    const keret = (penzem(p.id, l.p) - (l.p === 'g' ? 1500 : p.saveKey && !p.keys.bossKey ? 2500 : 0)) * .7; if (min > Math.min(v, keret)) return false;
    licit(l, p.id, min); return true;
  }
  function lepes() {
    if (typeof profile === 'undefined' || saveLock || !aiRoster || !profile.piac && aiVar) { frissit(); return; }
    const s = allas(), most = Date.now(); let valt = false;
    for (const l of s.lots.filter(l => l.v <= most)) { lezar(l); valt = true; }
    if (!aiVar && (mode === 'play' || mode === 'pause')) {
      const gepi = s.lots.filter(l => l.o !== 'me').length;
      if (most > kovetkezo && gepi < 9) { valt = aiArul() || valt; kovetkezo = most + (gepi < 4 ? 3000 : 12000 + Math.random() * 30000); }
      for (const l of s.lots) if (Math.random() < (l.v - most < 60000 ? .12 : .04)) valt = aiLicit(l) || valt;
    }
    if (valt) { saveProfile(); hud(); }
    frissit(valt);
  }

  // ----- panel -----
  const F = {resz:'v', szuro:'Mind', valaszt:'', db:1, ar:0, p:'g', ajanlat:{}};
  const E = p => `<i class="${PENZ[p][3]}" title="${PNEV[p]}"></i>`, szam = v => +String(v).replace(/\D/g, '') || 0;
  const ora = l => { const t = Math.max(0, Math.ceil((l.v - Date.now()) / 1000)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  const regen = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? 'most' : m < 60 ? m + ' perce' : m < 1440 ? Math.floor(m / 60) + ' órája' : Math.floor(m / 1440) + ' napja'; };
  const biztos = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const mezo = (kulcs, v, elott) => `<div class="qty"><button data-fp="${elott}:-1" aria-label="Kevesebb">−</button><input data-fpi="${kulcs}" inputmode="numeric" value="${fmt(v)}"><button data-fp="${elott}:1" aria-label="Több">+</button>${kulcs === 'db' ? '<button class="qmx" data-fp="db:9999999" title="Mind, ami szabad">Összes</button>' : ''}</div>`;
  const ajanlat = l => Math.max(minimum(l), F.ajanlat[l.i] || 0);
  function kartya(l) {
    const a = adat(l.id), v = ajanlat(l), te = l.b === 'me', gond = te ? '' : akadaly(l.id, l.n, l), fok = Math.max(0, ...(l.x?.up || [0])), leir = [l.n > 1 ? fmt(l.n) + ' db' : '', fok ? '+' + fok + ' fok' : '', a.leir].filter(Boolean).join(' · ');
    const all = te ? ['jo', '✔ Te vezetsz'] : l.m ? ['rossz', `✖ Túllicitáltak · a ${fmt(l.m)} ${E(l.p)} visszajött`] : gond ? ['rossz', gond] : ['nincs', 'Még nem licitáltál'];
    const keves = penzem('me', l.p) + (te ? l.t : 0) < v;
    return `<div class="fpc" style="--tc:var(--t${Math.min(6, a.tier || 1)})"><div class="fo">${kepe(a)}<div><h3 title="${biztos(a.nev)}">${a.nev}</h3><small title="${biztos(leir)}">${leir || '1 db'}</small><small>eladó: ${biztos(nev(l.o))}</small></div><b class="ido" data-ora="${l.i}">${ora(l)}</b></div><div class="sav"><i data-sav="${l.i}" style="width:${Math.min(100, 100 - (l.v - Date.now()) / TART * 100)}%"></i></div><div class="leg"><span><small>Legmagasabb ajánlat</small>${l.b === null ? 'még nincs · kezdő ár' : biztos(nev(l.b))}</span><b>${fmt(l.b === null ? l.s : l.t)} ${E(l.p)}</b></div><div class="te ${all[0]}">${all[1]}</div><div class="lic">${mezo('l' + l.i, v, 'lp:' + l.i)}<button class="go${gond || keves ? ' lockb' : ''}" data-fp="licit:${l.i}"${gond || keves ? ` title="${gond || 'Kevés a pénz'}"` : ''}>${keves && !gond ? 'Kevés a pénz' : te || l.m ? 'Emelem' : 'Licitálok'}</button></div></div>`;
  }
  const fulek = () => `<div class="fpt"><span class="${F.resz === 'v' ? 'on' : ''}" data-fp="resz:v">Vétel</span><span class="${F.resz === 'e' ? 'on' : ''}" data-fp="resz:e">Eladás</span><em>Minden licit 10 percig tart</em></div>`;
  function vetel() {
    const L = allas().lots.filter(l => l.o !== 'me' && adat(l.id)).sort((a, b) => a.v - b.v);
    return fulek() + (L.length ? `<div class="fpv">${L.map(kartya).join('')}</div>` : `<div class="empty">Most senki nem árul semmit.${aiVar ? '<br><br>A gépi pilóták még az anyahajójuknál várnak. Ha elindulnak, ők is tesznek fel tárgyakat, és licitálnak a tieidre.' : ''}</div>`);
  }
  const szurok = ['Mind', 'Felszerelés', 'Kinézet', 'Hajó', 'Lőszer', 'Anyag', 'Xenorit'];
  function alapAr() { const a = adat(F.valaszt); if (!a) return; F.p = a.ar[1] && !a.ar[0] ? 'c' : 'g'; const v = (F.p === 'c' ? a.ar[1] : a.ar[0] || a.ertek) * F.db * .6; F.ar = kerek(v); }
  function osszeg() { const d = dijbol(F.ar); return `<div class="sor"><span>Ha a kezdő áron kel el</span><b>${fmt(F.ar)} ${E(F.p)}</b></div><div class="sor"><span>Védelmi díj a Feketepiacnak (5%)</span><b>−${fmt(d)} ${E(F.p)}</b></div><div class="sor"><span>Neked marad</span><b>${fmt(F.ar - d)} ${E(F.p)}</b></div>`; }
  function eredeti() {
    const a = adat(F.valaszt), p = a.ar[0] ? 'g' : 'c', v = a.ar[0] || a.ar[1], tort = x => x < 100 && x % 1 ? x.toLocaleString('hu-HU', {maximumFractionDigits:1}) : fmt(Math.round(x));
    return `<div class="ered"><span>${a.erc ? 'Ennyit adnak érte az Ércraktárban' : 'Eredeti ára a játékban'}<small>ezt csak te látod, a vevők nem${v && F.db > 1 ? ' · darabja ' + tort(v) : ''}</small></span><b>${v ? tort(v * F.db) + ' ' + E(p) : 'boltban nem kapható'}</b></div>`;
  }
  function eladas() {
    const K = keszlet(); let L = K.filter(x => F.szuro === 'Mind' || adat(x.id).cat === F.szuro);
    if (!L.some(x => x.id === F.valaszt)) { F.valaszt = L[0]?.id || ''; F.db = 1; alapAr(); }
    const a = adat(F.valaszt), max = L.find(x => x.id === F.valaszt)?.n || 0, sajat = allas().lots.filter(l => l.o === 'me' && adat(l.id)); F.db = Math.max(1, Math.min(F.db, max || 1));
    return fulek() + `<div class="fpe"><div><h2>Mit adsz el?</h2><div class="filters">${szurok.filter(t => t === 'Mind' || t === F.szuro || K.some(x => adat(x.id).cat === t)).map(t => `<span class="${t === F.szuro ? 'on' : ''}" data-fp="szuro:${t}">${t}</span>`).join('')}</div>${L.length ? `<div class="fpi">${L.map(x => { const b = adat(x.id); return `<div class="${x.id === F.valaszt ? 'on' : ''}" style="--tc:var(--t${Math.min(6, b.tier || 1)})" data-fp="valaszt:${x.id}" title="${biztos(b.nev)}">${kepe(b)}<span>${b.nev}</span><i>${fmt(x.n)}</i></div>`; }).join('')}</div>` : '<div class="empty">Itt most nincs semmid, ami eladható. Ami a hajódon vagy a drónodon van, azt előbb vedd le.</div>'}</div>`
      + `<div class="fpf">${a && max ? `<h2 style="margin-bottom:0">${a.nev}</h2>${eredeti()}<div class="sor">Miért adod?<div class="fpval"><span class="${F.p === 'g' ? 'on' : ''}" data-fp="penz:g">${E('g')} Napérme</span><span class="${F.p === 'c' ? 'on' : ''}" data-fp="penz:c">${E('c')} ${crystalName}</span></div></div><div class="sor">Darab${mezo('db', F.db, 'db')}</div><div class="sor">Kezdő ár${mezo('ar', F.ar, 'ar')}</div><div class="szam">${osszeg()}</div><button class="go" data-fp="felteszem">Felteszem 10 percre</button>` : ''}</div></div>`
      + `<h2 style="margin-top:18px">Amit most árulsz</h2>${sajat.length ? `<table class="regi">${sajat.map(l => `<tr><td>${cimke(l)}</td><td>${l.b === null ? 'még nincs ajánlat' : 'vezet: ' + biztos(nev(l.b))}</td><td>${fmt(l.b === null ? l.s : l.t)} ${E(l.p)}</td><td data-ora="${l.i}">${ora(l)}</td></tr>`).join('')}</table>` : '<p class="have">Most semmit nem árulsz.</p>'}`;
  }
  function ajanlataim() {
    const s = allas(), L = s.lots.filter(l => l.m && l.o !== 'me' && adat(l.id)), ny = s.naplo.filter(x => x.k === 'nyert'), el = s.naplo.filter(x => x.k !== 'nyert'), semmi = t => `<p class="have">${t}</p>`;
    return '<h2>Amire licitálok</h2>' + (L.length ? `<table class="regi">${L.map(l => `<tr><td>${cimke(l)}</td><td><b class="${l.b === 'me' ? 'z">✔ Te vezetsz' : 'p">✖ Túllicitáltak'}</b></td><td>${fmt(l.t)} ${E(l.p)}</td><td>${l.b === 'me' ? '' : `<button class="go" data-fp="ugras:${l.i}">Emelem</button> `}<span data-ora="${l.i}">${ora(l)}</span></td></tr>`).join('')}</table>` : semmi('Most semmire nem licitálsz.'))
      + '<h2 style="margin-top:20px">Megnyertem</h2>' + (ny.length ? `<table class="regi">${ny.map(x => `<tr><td>${x.nev}</td><td><b class="z">Bekerült a raktáradba</b></td><td>${fmt(x.ar)} ${E(x.p)}</td><td>${regen(x.mikor)}</td></tr>`).join('')}</table>` : semmi('Még nem nyertél licitet.'))
      + '<h2 style="margin-top:20px">Eladtam</h2>' + (el.length ? `<table class="regi">${el.map(x => `<tr><td>${x.nev}</td><td>${x.k === 'vissza' ? 'Nem kelt el, visszakerült a ' + (x.f ? 'széfedbe' : 'raktáradba') : `${biztos(x.ki)} vette meg · 5% védelmi díj: ${fmt(x.dij)} ${E(x.p)}`}</td><td>${x.k === 'vissza' ? '–' : '+' + fmt(x.ar - x.dij) + ' ' + E(x.p)}</td><td>${regen(x.mikor)}</td></tr>`).join('')}</table>` : semmi('Még nem adtál el semmit.'));
  }
  const ritka = () => `<h2>Ritka dolgok</h2><div class="fpa">${['első', 'második', 'harmadik'].map((t, i) => `<div class="fpc fpr"><div class="fel">${i + 1}. HELY</div><div class="kep">?</div><h3>Hamarosan</h3><p class="mit">ide kerül az ${t} különleges dolog</p></div>`).join('')}</div>`.replace('az második', 'a második').replace('az harmadik', 'a harmadik');
  let lap = 0;
  const html = sub => { lap = sub; return sub === 1 ? ritka() : sub === 2 ? ajanlataim() : F.resz === 'e' ? eladas() : vetel(); };
  const cim = () => (maps[sector]?.name || 'Feketepiac') + ' · védett zóna';
  const nyitva = () => window.proto?.cur === 'piac';
  function rajzol() { // újrarajzolás úgy, hogy a mező, amelybe épp írsz, megmaradjon
    if (!nyitva()) return; const m = document.activeElement?.dataset?.fpi, h = m && [document.activeElement.selectionStart, document.activeElement.value];
    const lista = document.querySelector('#p .fpi')?.scrollTop || 0; window.proto.render(); const uj = document.querySelector('#p .fpi'); if (uj) uj.scrollTop = lista;
    if (m) { const n = document.querySelector(`#p [data-fpi="${CSS.escape(m)}"]`); if (n) { n.value = h[1]; n.focus(); n.setSelectionRange(h[0], h[0]); } }
  }
  function frissit(valt) {
    if (!nyitva()) return;
    if (!bent()) { window.proto.close(); if (mode === 'play') notify('Elhagytad a Feketepiac védett körét'); return; }
    if (valt) return rajzol();
    for (const l of allas().lots) { document.querySelectorAll(`#p [data-ora="${l.i}"]`).forEach(n => { n.textContent = ora(l); }); const s = document.querySelector(`#p [data-sav="${l.i}"]`); if (s) s.style.width = Math.min(100, 100 - (l.v - Date.now()) / TART * 100) + '%'; }
  }
  const lot = i => allas().lots.find(l => l.i === +i && l.v > Date.now());
  const lepeskoz = v => Math.max(1, kerek(v * .05));
  function tesz(mit, a, b) {
    if (mit === 'resz') F.resz = a;
    else if (mit === 'szuro') { F.szuro = a; F.valaszt = ''; }
    else if (mit === 'valaszt') { F.valaszt = a + ':' + b; F.db = 1; alapAr(); }
    else if (mit === 'penz') { if (F.p !== a) { F.ar = kerek(a === 'c' ? F.ar / aiCsValue : F.ar * aiCsValue); F.p = a; } }
    else if (mit === 'db') { const max = szabad(F.valaszt), regi = F.db; F.db = Math.max(1, Math.min(max, F.db + +a)); if (regi !== F.db) F.ar = kerek(F.ar / regi * F.db); }
    else if (mit === 'ar') F.ar = Math.max(1, F.ar + +a * lepeskoz(F.ar));
    else if (mit === 'lp') { const l = lot(a); if (l) F.ajanlat[l.i] = Math.max(minimum(l), ajanlat(l) + +b * lepeskoz(ajanlat(l))); }
    else if (mit === 'ugras') { F.resz = 'v'; window.ugNyit('p:piac:0'); return; }
    else if (mit === 'licit') licitalok(lot(a));
    else if (mit === 'felteszem') felteszem();
    rajzol();
  }
  function licitalok(l) {
    if (!bent()) return notify('Licitálni a Feketepiac zöld körén belül lehet');
    if (!l) return notify('Ez a licit már lejárt');
    const v = Math.floor(ajanlat(l)), van = penzem('me', l.p) + (l.b === 'me' ? l.t : 0), gond = l.b === 'me' ? '' : akadaly(l.id, l.n, l);
    if (gond) return notify(gond);
    if (van < v) return notify('Nincs elég ' + PNEV[l.p] + ' · ' + fmt(v) + ' kell');
    licit(l, 'me', v); delete F.ajanlat[l.i]; saveProfile(); hud(); notify('Ajánlatod: ' + cimke(l) + ' · ' + fmt(v) + ' ' + PNEV[l.p]);
  }
  function felteszem() {
    const id = F.valaszt, n = F.db; if (!bent()) return notify('Eladni a Feketepiac zöld körén belül lehet');
    if (!adat(id) || !(n >= 1) || szabad(id) < n) return notify('Ebből nincs ennyi szabad darabod');
    if (!(F.ar >= 1)) return notify('Adj meg egy kezdő árat');
    const a = felrak('me', id, n, F.p, F.ar); saveProfile(); hud(); refreshSlots?.(); notify('Feltetted 10 percre: ' + a.nev + (n > 1 ? ' · ' + fmt(n) + ' db' : '')); F.valaszt = '';
  }
  document.addEventListener('click', e => { const n = nyitva() && e.target.closest?.('#p [data-fp]'); if (!n) return; e.stopImmediatePropagation(); e.preventDefault(); tesz(...n.dataset.fp.split(':')); }, true);
  // a mezőkbe írt szám ne indítson fegyvert a gyorssávon; a számolt sorok gépelés közben is frissülnek
  document.addEventListener('keydown', e => { if (!e.target?.dataset?.fpi || e.key === 'Escape') return; e.stopImmediatePropagation(); if (e.key === 'Enter') e.target.blur(); }, true);
  document.addEventListener('input', e => { const k = e.target?.dataset?.fpi; if (!k) return; const v = szam(e.target.value);
    if (k === 'ar') { F.ar = v; document.querySelector('#p .fpf .szam').innerHTML = osszeg(); } else if (k === 'db') F.db = v; else F.ajanlat[k.slice(1)] = v; }, true);
  document.addEventListener('change', e => { const k = e.target?.dataset?.fpi; if (!k) return; if (k === 'ar') F.ar = Math.max(1, F.ar); if (k === 'db') F.db = Math.max(1, Math.min(szabad(F.valaszt), F.db)); const kesobb = () => rajzol(); setTimeout(kesobb, 150); }, true); // előbb a gomb kattintása fusson le
  setInterval(() => { try { lepes(); } catch (e) { console.error('Feketepiac', e); } }, 1000);

  // ----- a kattintható gomb a hajó alatt, mint a kapunál (F); az eseménybolt is ezt használja -----
  const helyek = [{felirat:'Feketepiac (F)', szin:['#d78bff', '#251433f2', '#4a2866f2', '#f0d4ff', '#fbf0ff'], bent, nyitva, nyit:() => { if (nyitva()) { window.proto.close(); return; } F.resz = 'v'; window.ugNyit('p:piac:0'); }}];
  // a gomb a név és a csíkok alatt van; ha ott már nem fér el a gyorssáv fölött, a hajó és a drónok fölé kerül
  function gombY() { const k = camera.scale, y = (player.y - camera.y) * k, r = 22 + plateDrop(player), also = Math.max(viewHeight * .62, y + r * k + 58), max = viewHeight - 262; return also <= max ? also : Math.max(70, y - r * k - 56); }
  const kozel = () => helyek.filter(x => x.bent()).sort((a, b) => (a.tav?.() || 0) - (b.tav?.() || 0))[0]; // ha kettő is elérhető, a közelebbi
  function gomb() { const g = mode === 'play' && kozel(); if (!g || g.nyitva()) return null; const w = 176, h = 38; return {...g, x:viewWidth / 2 - w / 2, y:gombY(), w, h}; }
  const folotte = e => { const b = gomb(); if (!b) return false; const box = field.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top; return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; };
  function gombRajz() {
    const b = gomb(); if (!b) return; const c = 11, r = field.piacHover, [keret, hatter, hatterR, keretR, betu] = b.szin;
    const k = ctx.getTransform().a, art = labelImage(['gomb', b.felirat, r ? 1 : 0, k.toFixed(3)].join('|'), k, b.w + 8, b.h + 4, c2 => {
    c2.beginPath(); c2.moveTo(4 + c, -19); c2.lineTo(4 + b.w - c, -19); c2.lineTo(4 + b.w, 0); c2.lineTo(4 + b.w - c, 19); c2.lineTo(4 + c, 19); c2.lineTo(4, 0); c2.closePath();
    c2.fillStyle = r ? hatterR : hatter; c2.fill(); c2.strokeStyle = r ? keretR : keret; c2.lineWidth = 2; c2.stroke();
    c2.fillStyle = betu; c2.font = 'bold 15px system-ui'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(b.felirat, 4 + b.w / 2, 0 + 1); return true;});
    labelPut(art, b.x - 6, b.y - 4);
  }
  function nyit() { const g = helyek.find(x => x.nyitva()) || kozel(); if (!g) return false; if (field.piacHover) { field.piacHover = false; field.style.cursor = ''; } g.nyit(); return true; }
  return {html, cim, bent, helyek, nyit, folotte, gombRajz, adat, kepe, kerek, aiKivesz, aiBetesz, szabad, keszlet, betesz, kivesz, felrak, licit, lezar, lepes, allas, minimum, akadaly, aiKinal, tesz, F};
})();
