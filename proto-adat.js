// A fő prototípus paneljeinek (proto.js, Sanyi terve) valódi játékadatai és műveletei (2026-12-20).
// A proto.js a vázlat kódja egy az egyben; ami benne kitalált adat volt (hajók, raktár, konfigok, pénz), azt innen kapja,
// és amit a panelen csinálsz (beszerelés, vásárlás, beszállás), az itt a játék saját szabályai szerint történik.
// PROTO_KESZ: azok a menüpontok, amelyeket már a vázlat panelje nyit (a többi a mostani játékfül, az új keretben).
window.PROTO_KESZ = ['hangar', 'dokk', 'raktar', 'ercraktar', 'bolt', 'muhely', 'terkep', 'echo'];
window.PD = (() => {
  const T = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const icon = f => f ? 'items/icons/' + f + '.png?v=' + iconVer : '';
  const playable = (k, m) => m.hp && !m.eventBeast && !m.admin && (!m.eventShip || profile.ships.includes(k)) && window.PROTO_SLOTMAP?.[k];
  const owns = k => profile.ships.includes(k);
  const refitOk = () => typeof canRefit !== 'function' || mode === 'intro' || mode === 'over' || canRefit();
  const NOREFIT = 'Szerelni a saját anyahajód zöld körén belül (vagy a kezdőképernyőn) lehet';
  const save = () => { saveProfile(); if (player) { player.hp = Math.min(player.hp, maxHp()); player.shield = Math.min(player.shield, shieldCapacity()); } hud(); refreshSlots?.(); };

  // ---------- Hangár ----------
  function ships() {
    const L = Object.entries(models).filter(([k, m]) => playable(k, m)).map(([k, m]) => ({ship:1, k, n:m.name, r:m.role, hp:m.hp, sh:m.shield, sp:m.speed, dm:m.damage, c:m.color || '#8ff0ff', g:m.price || 0, cr:m.crystals || 0, lv:m.level ?? 1, ab:m.ability ? m.ability.name + ': ' + m.ability.desc : ''}));
    return L.sort((a, b) => a.lv - b.lv);
  }
  const MAX = {};
  function max() { const L = ships(); for (const f of ['hp', 'sh', 'sp', 'dm']) MAX[f] = Math.max(...L.map(x => x[f])); return MAX; }
  // A hajó tényleges értékei most (Sanyi 2026-12-25): „a”: a hajó magában, „v”: a felszerelt modulokkal, drónokkal, alakzattal és képzéssel együtt.
  // Ugyanazokkal a képletekkel számol, mint a játék; a nem használt saját hajónál a mentett felszerelés másolatával.
  // lézer: sebzés másodpercenként ×1 cellával (a tár újratöltését a játék a lövések sebzésével kiegyenlíti)
  const dps = (d, k) => Math.round(d / (models[k].cadence || .15) * 10) / 10;
  // amennyit egy darab a tárgyból valójában ad: a játék saját képlete a tárggyal és nélküle, másolaton számolva.
  // Ha már fent van (vagy tele a hely), egy lent lévő darabhoz mér. at: {k: hajó, ci: konfiguráció, dr: drón sorszáma}
  function gain(key, at = {}) {
    const e = equipByKey[key]; if (!e) return '';
    const oh = hull, oc = profile.config, oi = profile.items, k = at.k || hull, ci = at.ci ?? Math.max(0, cfgNo() - 1);
    const set = loadouts()[ci].ships, had = set[k], d = at.dr == null ? null : drones()[at.dr], di = d?.items; let g = 0;
    try {
      hull = k; profile.config = ci + 1; profile.items = {...oi, [key]:(oi[key] || 0) + 1000};
      set[k] = had ? JSON.parse(JSON.stringify(had)) : {lasers:[], gens:[], drives:[], cpus:[]};
      if (d) d.items = [...di];
      const list = d ? d.items : gearList(gearOf(k), key), cap = d ? droneTypes[d.type].slots : slotsFor(k, key);
      const mer = () => e.kind === 'laser' ? laserDamage() / (models[k].cadence || .15) : e.shield ? shieldCapacity() : shipSpeed();
      const i = list.indexOf(key); if (i >= 0) list.splice(i, 1); else if (list.length >= cap) list.pop();
      const nelkul = mer(); list.push(key); g = mer() - nelkul;
    } finally { hull = oh; profile.config = oc; profile.items = oi; if (d) d.items = di; if (had) set[k] = had; else delete set[k]; }
    const r = e.shield ? Math.round(g) : Math.round(g * 10) / 10;
    return '+' + r.toLocaleString('hu-HU') + (e.kind === 'laser' ? ' sebzés/mp' : e.shield ? ' pajzs' : ' sebesség');
  }
  let dockAt = {};
  // a Szerelődokk kártyájához: a tárgy neve alapján, a mutatott hajón és konfigurációban (vagy a kijelölt drónban)
  function gainOf(name, dr) { const b = BY[name]; return b?.key && equipByKey[b.key] ? gain(b.key, {...dockAt, dr}) : ''; }
  function stat(k) {
    const m = models[k], a = {hp:m.hp, ar:0, ca:Math.max(100, Math.round(m.hp * 2 / 50) * 50), sh:Math.round(m.shield * .3), ab:50, sp:Math.round(m.speed * shipPace), dm:dps(m.damage * .3, k)};
    if (!owns(k)) return {a, v:{...a}, own:false};
    const old = hull, set = activeLoadout().ships, had = set[k]; let v;
    if (k !== old && had) set[k] = JSON.parse(JSON.stringify(had));
    try { hull = k; v = {hp:maxHp(), ar:armorPoints(k), ca:cargoCap(), sh:shieldCapacity(), ab:Math.round(shieldAbsorb() * 100), sp:Math.round(shipSpeed()), dm:dps(laserDamage(), k)}; }
    finally { hull = old; if (k !== old) { if (had) set[k] = had; else delete set[k]; } }
    return {a, v, own:true};
  }
  function slotText(k) { const [l, g] = shipSlots(k); return l + ' lézer · ' + g + ' pajzs · ' + driveSlots(k) + ' hajtómű · ' + cpuSlots(k) + ' processzor'; }
  function shipAct(a, x) {
    const m = models[x.k];
    // venni bárhol lehet (Sanyi 2026-12-24), beüzemelni csak a saját anyahajónál vagy a kezdőképernyőn
    const free = mode === 'intro' || mode === 'over' || canRefit();
    if (a !== 'vesz' && !free) return 'Beüzemelni a saját anyahajód zöld körén belül vagy a kezdőképernyőn tudod';
    if (a === 'vesz') {
      if (owns(x.k)) return '';
      if (pilotLevel() < (m.level ?? 1)) return 'Még ' + m.level + '. szint kell (most ' + pilotLevel() + '.)';
      const g = Math.max(0, (m.price || 0) - profile.credits), c = Math.max(0, (m.crystals || 0) - profile.crystals);
      if (g || c) return 'Hiányzik: ' + [g ? fmt(g) + ' G' : '', c ? fmt(c) + ' ' + crystalName : ''].filter(Boolean).join(' + ');
      profile.credits -= m.price || 0; profile.crystals -= m.crystals || 0; profile.ships.push(x.k);
      notify('Új hajó a hangárban · ' + m.name);
      if (!free) { saveProfile(); hud(); return 'Megvetted: ' + m.name + ' · beüzemelni az anyahajódnál tudod'; }
    }
    if (x.k !== hull) leaveGear(cfgNo(), hull);
    const valt = x.k !== hull; hull = x.k; profile.hull = x.k; if (valt) confLoad(); saveProfile();
    if (mode === 'intro' || mode === 'over') reset();
    else if (player) { player.type = x.k; player.hp = maxHp(); player.shield = shieldCapacity(); refreshSlots?.(); hud(); }
    return 'Most ezzel repülsz: ' + m.name + ' · ' + configName(cfgNo()) + ': ' + gearSummary(cfgNo());
  }

  // ---------- Szerelődokk ----------
  // a vázlat fajtái → a játék tárolói. Név = a tárgy játékbeli neve; IT[név] = [fajta, fokozat], ITF[név] = ikonfájl
  const CPUT = {rocketTurbo:4, autoRocket:5, autoFix:5, ammoBuy:3, mine1:4, mine2:6, cargo2:3, rocketBuy:3, instaShield:5, petRepair:4, jumper:6, autopilot:5, napvihar_cpu:6, orbastya_cpu:6, sarkifeny_cpu:6};
  const lName = (lv, f) => launcherName(lv, f);
  const PF = id => '../../proto/premium/' + id, glbOf = f => f.replace(/^\.\.\/\.\.\/proto\/premium\//, '../../proto/m3/premium/');
  const lIcon = (lv, f) => launchers[lv].prem ? PF(launchers[lv].prem) : ['raketaveto-i', 'raketaveto-ii', 'sarkanyveto', 'harmas-orveny'][lv - 1] + '-' + (f || 1);
  const rName = lv => repairBots[lv].name, pName = i => plateTiers[i].name || 'Páncéllemez ' + T[i], aName = i => premMods[i]?.name || 'Fejlett páncél ' + T[i];
  const pFile = i => plateTiers[i].prem ? PF(plateTiers[i].prem) : 'lemezlada-' + (i + 1) + '-3db', aFile = i => premMods[i] ? PF(premMods[i].prem) : 'fejlett-pancel-' + T[i].toLowerCase();
  // Melyik kockában mi van (Sanyi 2026-12-24): a tárgy ott marad, ahová húzták. A játék listái hézag nélküliek maradnak,
  // a kockák sorrendje külön, a host.at-ban van, és mindig a valódi listához igazodik (ami már nincs meg, kiesik; ami új, az első üres kockába kerül)
  function settle(host, kind, list, n) {
    const at = host.at ||= {}, old = at[kind] || [], rest = [...list], out = Array(n).fill(null);
    for (let i = 0; i < n; i++) { const j = old[i] === null || old[i] === undefined ? -1 : rest.indexOf(old[i]); if (j >= 0) { out[i] = old[i]; rest.splice(j, 1); } }
    for (const x of rest) { const p = out.indexOf(null); if (p >= 0) out[p] = x; }
    return at[kind] = out;
  }
  const drop1 = (list, key) => { const i = list.indexOf(key); if (i >= 0) list.splice(i, 1); };
  let BY = {}; // név → {kind, key/level/index}
  function reg(name, kind, tier, file, ref) { BY[name] = {kind, ...ref}; return [name, kind, tier, file]; }
  function dock(k, ci) {
    gearStart(); BY = {}; dockAt = {k, ci};
    const IT = {}, ITF = {}, STASH = {}, put = ([n, kind, tier, file]) => { IT[n] = [kind, Math.max(1, Math.min(6, tier || 1))]; ITF[n] = file; return n; };
    const cfgs = loadouts();
    const gear = cfgs[ci].ships[k] ? (cfgNo() === ci + 1 ? gearOf(k) : cfgs[ci].ships[k]) : (cfgNo() === ci + 1 ? gearOf(k) : {lasers:[], gens:[], drives:[], cpus:[]});
    gear.drives ||= []; gear.cpus ||= [];
    const [nl, ng] = shipSlots(k), seat = (kind, list, n, f) => settle(gear, kind, list, n).map(x => x === null ? null : f(x));
    const eq = key => { const e = equipByKey[key]; return put(reg(e.name, e.kind === 'laser' ? 'laser' : isDrive(key) ? 'drive' : 'shield', itemTier(e), iconPng['eq_' + key], {key})); };
    const a = shipArmor(k), plates = [];
    for (const i of [6, 7, 8, 5, 4, 3, 2, 1, 0]) for (let n = 0; n < a.plates[i]; n++) plates.push(i);
    const boxes = Math.ceil(plateSlots(k) / 3), plateSl = settle(a, 'plate', plates.filter((_, j) => j % 3 === 0), boxes).map(i => i !== null ? put(reg(pName(i), 'plate', i + 1, pFile(i), {i})) : null);
    const lv = profile.launcher, pb = botNow()?.prem ? botNow() : null, rp = !pb && profile.cpu?.repair && !profile.cpuOff?.repair ? profile.cpu.repair : 0;
    const bot = b => put(reg(b.name, 'repair', 6, PF(b.prem), {prem:b.prem}));
    const rReg = n => reg(rName(n), 'repair', n, 'javitorobot-' + T[n - 1].toLowerCase(), {lv:n}), mReg = n => reg(miraBots[n].name, 'repair', n, miraBotFile(n), {lv:n, mira:true});
    const c = {
      laser: seat('laser', gear.lasers, nl, eq), shield: seat('shield', gear.gens, ng, eq), drive: seat('drive', gear.drives, driveSlots(k), eq),
      cpu: seat('cpu', gear.cpus, cpuSlots(k), key => { const cp = cpuList.find(x => x.key === key); return cp ? put(reg(cp.name, 'cpu', CPUT[key] || 4, iconPng['cpu_' + key], {key})) : null; }),
      plate: plateSl,
      pod: [lv ? put(reg(lName(lv, launcherTier()), 'pod', launcherTier(), lIcon(lv, launcherTier()), {lv, f:launcherTier(), on:1})) : null],
      repair: [pb ? bot(pb) : rp ? put(rReg(rp)) : null, miraBotNow() ? put(mReg(profile.mbotOn)) : null], // 1. hely: a hajóé, 2. hely: a M.I.R.A.-é
      armor: [a.mod ? put(reg(aName(a.mod - 1), 'armor', a.mod, aFile(a.mod - 1), {i:a.mod - 1})) : null]
    };
    for (const d of drones()) for (const key of d.items) if (equipByKey[key]) eq(key); // a drónokba tett tárgyak is kellenek a képhez, akkor is, ha nincs belőlük szabad
    // Raktár: ami szabad (nincs ezen a hajón ebben a konfigban, és nincs drónban / a Segédben)
    for (const e of equipItems) { const n = (profile.items[e.key] || 0) - gearList(gear, e.key).filter(x => x === e.key).length - sideUse(e.key); if (n > 0) STASH[eq(e.key)] = n; }
    for (const cp of cpuList) if (profile.cpu?.[cp.key] && !gear.cpus.includes(cp.key)) STASH[put(reg(cp.name, 'cpu', CPUT[cp.key] || 4, iconPng['cpu_' + cp.key], {key:cp.key}))] = 1;
    armorState().plates.forEach((n, i) => { if (n > 0) STASH[put(reg(pName(i), 'plate', i + 1, pFile(i), {i}))] = n; });
    for (const [l2, f2] of profile.spareLaunchers || []) { const n = put(reg(lName(l2, f2), 'pod', f2, lIcon(l2, f2), {lv:l2, f:f2})); STASH[n] = (STASH[n] || 0) + 1; }
    for (const b of repairBots) if (b?.prem && profile.bots?.[b.prem] && b !== pb) STASH[bot(b)] = 1;
    for (let n = 1; n < 5; n++) { if (botVan(n) && n !== rp) STASH[put(rReg(n))] = 1; if (profile.mbot?.[n] && n !== profile.mbotOn) STASH[put(mReg(n))] = 1; }
    for (let i = 0; i < 9; i++) { const n = modsFree(i); if (n > 0) STASH[put(reg(aName(i), 'armor', i + 1, aFile(i), {i}))] = n; }
    const SLOTS = {laser:['Lézerek', nl], shield:['Pajzsgenerátorok', ng], drive:['Hajtóművek', driveSlots(k)], cpu:['Processzorok', cpuSlots(k)], plate:['Páncéllemezek', boxes], pod:['Rakétavető', 1], repair:['Javítórobotok', 2], armor:['Páncélmodul', 1]};
    // leírás minden tárgyhoz (a Raktár-oszlop kártyájára kattintva látszik)
    const ITD = {}, botTip = l => l.still ? 'magától javít, ha állsz, nem lősz, és 3 mp-ig nem ér találat' : 'menet közben is javít, ha 3 mp-ig nem ér találat';
    for (const [n, b] of Object.entries(BY)) {
      let d = '';
      if (b.kind === 'cpu') d = cpuList.find(x => x.key === b.key)?.text;
      else if (b.key) d = equipByKey[b.key]?.text;
      else if (b.kind === 'plate') d = plateTiers[b.i].v * 10 + ' páncélpont lemezenként, egy helyre 3 lemez fér' + (plateTiers[b.i].text ? ' · ' + plateTiers[b.i].text : '');
      else if (b.kind === 'armor') d = '−' + (armorModPct[b.i] * 100).toLocaleString('hu-HU') + '% sebzés, amíg van páncél' + (premMods[b.i]?.text ? ' · ' + premMods[b.i].text : '');
      else if (b.kind === 'pod') d = launchers[b.lv].size + ' rakétás sorozat' + (launcherText(launchers[b.lv]) ? ' · ' + launcherText(launchers[b.lv]) : '');
      else if (b.prem) { const r = repairBots.find(x => x?.prem === b.prem); d = 'menet közben is javít, ha ' + (r.wait || 3) + ' mp-ig nem ér találat · teljes javítás ' + r.time + ' mp alatt · ' + r.text; }
      else if (b.mira) { const r = miraBots[b.lv]; d = 'a M.I.R.A. életét javítja ' + (r.still ? ', ha a hajód áll, nem lősz, és 3 mp-ig nem éri találat' : 'menet közben is, ha 3 mp-ig nem éri találat') + ' · teljes javítás ' + r.time + ' mp alatt'; d = d.replace(' ,', ','); }
      else if (b.kind === 'repair') d = botTip(repairBots[b.lv]) + ' · teljes javítás ' + repairBots[b.lv].time + ' mp alatt';
      if (d) ITD[n] = d[0].toUpperCase() + d.slice(1);
    }
    return {c, IT, ITF, ITD, STASH, SLOTS, gear};
  }
  // beszerelés: a vázlat kockájába (fajta, hely) a név szerinti tárgy
  function fit(k, ci, kind, idx, name, quiet) {
    if (!refitOk()) return NOREFIT;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    const d = dock(k, ci), b = BY[name], g = d.gear;
    if (!b || b.kind !== kind) return 'Ide nem illik: ' + name;
    if (kind === 'repair') idx = b.mira ? 1 : 0; // a hajó robotja és a M.I.R.A.-szerelő külön helyen ül
    const old = d.c[kind][idx];
    if (old) unfit(k, ci, kind, idx, true);
    if (kind === 'laser' || kind === 'shield' || kind === 'drive') { const list = gearList(g, b.key), max = slotsFor(k, b.key); if (list.length >= max) return 'Tele a helyek'; list.push(b.key); g.at[kind][idx] = b.key; }
    else if (kind === 'cpu') { if (g.cpus.length >= cpuSlots(k)) return 'Tele a processzorhelyek'; g.cpus.push(b.key); g.at.cpu[idx] = b.key; }
    else if (kind === 'plate') { const s = shipArmor(k), st = armorState(), room = plateSlots(k) - platesOn(k), n = Math.min(3, room, st.plates[b.i]); if (n < 1) return 'Nincs több hely a lemezeknek'; st.plates[b.i] -= n; s.plates[b.i] += n; s.at.plate[idx] = b.i; s.pmod = true; if (s.want !== undefined) s.want = Math.max(s.want, platesOn(k)); }
    else if (kind === 'pod') { const sp = profile.spareLaunchers || [], j = sp.findIndex(([l, f]) => l === b.lv && f === b.f); if (j < 0) return 'Nincs ilyen a Raktárban'; sp.splice(j, 1); if (profile.launcher) sp.push([profile.launcher, launcherTier()]); profile.launcher = b.lv; profile.launcherF = b.f; profile.spareLaunchers = sp; }
    else if (b.mira) profile.mbotOn = b.lv;
    else if (kind === 'repair') { profile.botOn = b.prem || ''; if (!b.prem) { profile.cpu.repair = b.lv; profile.cpuOff = {...profile.cpuOff, repair:false}; } }
    else if (kind === 'armor') { if (modsFree(b.i) < 1) return 'Nincs szabad'; shipArmor(k).mod = b.i + 1; }
    if (!quiet) save(); return (old ? 'Csere: ' + old + ' → ' : 'Felszerelve: ') + name;
  }
  function unfit(k, ci, kind, idx, quiet) {
    if (!refitOk()) return NOREFIT;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    const d = dock(k, ci), g = d.gear, old = d.c[kind][idx];
    if (!old) return '';
    const list = {laser:g.lasers, shield:g.gens, drive:g.drives, cpu:g.cpus}[kind];
    if (list) { drop1(list, BY[old].key); g.at[kind][idx] = null; }
    else if (kind === 'plate') { const s = shipArmor(k), st = armorState(), i = BY[old].i, n = Math.min(3, s.plates[i]); s.plates[i] -= n; st.plates[i] += n; s.at.plate[idx] = null; s.want = platesOn(k); s.pmod = true; if (!platesOn(k)) s.wear = 0; }
    else if (kind === 'pod') { (profile.spareLaunchers ||= []).push([profile.launcher, launcherTier()]); profile.launcher = 0; }
    else if (kind === 'repair' && idx === 1) profile.mbotOn = 0;
    else if (kind === 'repair') { profile.botOn = ''; profile.cpuOff = {...profile.cpuOff, repair:true}; }
    else if (kind === 'armor') shipArmor(k).mod = 0;
    if (!quiet) save();
    return 'Leszerelve: ' + old;
  }
  // egyszerre mind fel (az üres helyekre a legerősebb szabad tárgyak) vagy mind le, a megadott fajtákból (Sanyi 2026-12-25)
  const ero = b => b.kind === 'laser' ? equipByKey[b.key].power : b.kind === 'shield' ? equipByKey[b.key].shield : b.kind === 'drive' ? equipByKey[b.key].speed : b.kind === 'plate' ? plateTiers[b.i].v : b.kind === 'armor' ? armorModPct[b.i]
    : b.kind === 'pod' ? b.lv * 10 + b.f : b.kind === 'repair' ? (b.prem ? 1000 : b.lv * 100) : CPUT[b.key] || 4;
  function fitAll(k, ci, kinds, up) {
    if (!refitOk()) return NOREFIT;
    let n = 0;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    if (kinds.includes('plate')) { // a lemezek hármasával ülnek egy helyen, vegyes készletnél is mind mozogjon: itt darabra számolunk
      const A = shipArmor(k), st = armorState(), full = () => dock(k, ci).c.plate.filter(Boolean).length, was = full();
      if (up) for (const i of plateTiers.map((_, j) => j).sort((x, y) => plateTiers[y].v - plateTiers[x].v)) { const m = Math.min(st.plates[i], plateSlots(k) - platesOn(k)); st.plates[i] -= m; A.plates[i] += m; }
      else { A.plates.forEach((m, i) => { st.plates[i] += m; A.plates[i] = 0; }); A.wear = 0; }
      if (up) delete A.want; else A.want = 0; if (full() !== was) A.pmod = true;
      n += Math.abs(full() - was);
    }
    for (const kind of kinds) if (kind !== 'plate') for (let i = 0, d = dock(k, ci); i < d.c[kind].length; i++, d = dock(k, ci)) {
      if (up === !!d.c[kind][i]) continue;
      if (!up) { if (unfit(k, ci, kind, i, true)) n++; continue; }
      const best = Object.keys(d.STASH).filter(x => d.STASH[x] > 0 && d.IT[x][0] === kind && (kind !== 'repair' || !!BY[x].mira === (i === 1))).sort((a, b) => (ero(BY[b]) || 0) - (ero(BY[a]) || 0))[0];
      if (!best) { if (kind === 'repair') continue; break; }
      fit(k, ci, kind, i, best, true); if (dock(k, ci).c[kind][i]) n++; else break;
    }
    if (n) save();
    return n ? n + ' hely ' + (up ? 'feltöltve a Raktárból' : 'kiürítve, minden a Raktárban van') : up ? 'Nincs mit feltenni' : 'Nincs mit levenni';
  }
  // egyik kockából a másikba: üresre áttevés, foglaltra csere
  function moveFit(k, ci, kind, i, j) {
    if (!refitOk()) return NOREFIT;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    const d = dock(k, ci), name = d.c[kind][i], at = (kind === 'plate' ? shipArmor(k) : d.gear).at?.[kind];
    if (!name || !at || i === j || !(j >= 0 && j < at.length)) return '';
    const other = d.c[kind][j]; [at[i], at[j]] = [at[j], at[i]]; save();
    return other ? 'Helyet cseréltek' : name + ' · ' + (j + 1) + '. hely';
  }
  // a dokkban a konfiguráció gombja az aktív konfigurációt is váltja (amit látsz, azzal repülsz) – a 5 mp-es várakozás nélkül, mert a dokkban vagy
  function switchConfigNow(n) { if (cfgNo() === n) return; leaveGear(cfgNo(), hull); profile.config = n; confLoad(); gearOf(hull); configButtons?.(); }
  // konfiguráció kiválasztása a dokkban: az anyahajónál azonnal, máshol a játék szokásos 5 mp-es várakozásával
  function pickCfg(i) { if (refitOk()) switchConfigNow(i + 1); else switchConfig(i + 1); save(); }
  function cfgLabel(i) { const n = loadouts()[i].name; return (i + 1) + '. konfig' + (n ? ' · ' + n : ''); }
  // ---------- Drónok (a játék drónjai: típus, szint, a beletett lézer / pajzsgenerátor / hajtómű) ----------
  function dseat(d) { return settle(d, 'items', d.items, droneTypes[d.type].slots); }
  function droneList() {
    const seen = {}, places = dronePlaces();
    return drones().map((d, i) => { const t = droneTypes[d.type]; seen[d.type] = (seen[d.type] || 0) + 1;
      return {t:d.type, p:places[i], lv:droneLevel(d), n:t.name + ' ' + seen[d.type], s:dseat(d).map(key => key && equipByKey[key] ? equipByKey[key].name : null)}; });
  }
  function dfit(i, j, name) {
    if (!refitOk()) return NOREFIT;
    const d = drones()[i], b = BY[name]; if (!d || !b || !b.key) return 'Drónba lézer, pajzsgenerátor vagy hajtómű illik';
    if (freeItems(b.key) < 1) return 'Nincs szabad ' + name;
    const at = dseat(d), old = at[j]; if (old) drop1(d.items, old); d.items.push(b.key); at[j] = b.key;
    save(); return (old ? 'Csere: ' + equipByKey[old].name + ' → ' : 'Felszerelve: ') + name;
  }
  function dunfit(i, j) { if (!refitOk()) return NOREFIT; const d = drones()[i], at = d && dseat(d), old = at?.[j]; if (!old) return ''; drop1(d.items, old); at[j] = null; save(); return 'Leszerelve: ' + equipByKey[old].name; }
  // tárgy áthúzása: ugyanabban a drónban másik kockába, vagy másik drónba (j2 nélkül az első üres helyére)
  function dcarry(i, j, i2, j2) {
    if (!refitOk()) return NOREFIT;
    const a = drones()[i], b = drones()[i2]; if (!a || !b) return '';
    const A = dseat(a), B = a === b ? A : dseat(b), key = A[j]; if (!key) return '';
    if (j2 === undefined) { if (a === b) return ''; j2 = B.indexOf(null); if (j2 < 0) return 'Ez a drón már tele van'; }
    if (a === b && j === j2) return '';
    const other = B[j2]; [A[j], B[j2]] = [other, key];
    if (a !== b) { drop1(a.items, key); b.items.push(key); if (other) { drop1(b.items, other); a.items.push(other); } }
    save(); return other ? 'Helyet cseréltek' : equipByKey[key].name + ' · ' + droneTypes[b.type].name + ' ' + (j2 + 1) + '. hely';
  }
  let formReady = 0;
  // '' = megvan, különben hogy honnan szerezhető meg
  function formLack(key) {
    if (ownsFormation(key)) return '';
    const f = droneFormations[key]; return f?.premium ? 'Bolt · Prémium (Ft)' : f?.price ? 'Bolt · ' + fmt(f.price) + ' G' : f?.crystals ? 'Bolt · ' + fmt(f.crystals) + ' ' + crystalName : 'Műhelyben rakható össze';
  }
  function setForm(key) {
    if (!ownsFormation(key)) return 'Ez az alakzat még nincs meg · ' + formLack(key);
    const now = performance.now() / 1000; if (formReady > now) return 'Alakzatváltás ' + Math.ceil(formReady - now) + ' mp múlva';
    formReady = now + 3; profile.formation = key; save(); return 'Alakzat: ' + droneFormations[key].name;
  }
  // ---------- Tartalék drónok: leszerelés, csere, helycsere ----------
  function spares() { return droneStore().map(d => ({t:d.type, lv:droneLevel(d), n:droneTypes[d.type].name})); }
  function dstore(i) {
    if (!refitOk()) return NOREFIT;
    const d = drones()[i]; if (!d) return '';
    dronePlaces(); drones().splice(i, 1); delete d.pos; delete d.at; d.items = []; droneStore().push(d); save(); // a beletett tárgyak visszakerülnek a raktárba
    return droneTypes[d.type].name + ' leszerelve, a tartalékban van';
  }
  function dmount(s, place) { // place: a kiválasztott üres hely
    if (!refitOk()) return NOREFIT;
    const d = droneStore()[s]; if (!d) return '';
    if (!droneFits(d.type)) return drones().length >= maxDrones || d.type === 'pille' || d.type === 'lampas' ? 'Nincs szabad hely: húzd rá arra a drónra, amelyiket cseréled' : 'Már van fent ' + droneTypes[d.type].name;
    droneStore().splice(s, 1); if (!dronePlaces().includes(place)) d.pos = place; drones().push(d); save(); return droneTypes[d.type].name + ' felszerelve';
  }
  function dswap(i, s) {
    if (!refitOk()) return NOREFIT;
    const old = drones()[i], d = droneStore()[s]; if (!old || !d) return '';
    if (!droneFits(d.type, i)) return d.type === 'pille' || d.type === 'lampas' ? 'Már fent van 8 Pille vagy Lámpás: ezek közül cserélj egyet' : 'Már van fent ' + droneTypes[d.type].name;
    // a tárgyak és a burkolat a helyen maradnak; ami nem fér az új drónba, visszakerül a raktárba
    d.items = old.items.slice(0, droneTypes[d.type].slots); old.items = []; [d.skin, old.skin] = [old.skin, d.skin]; dronePlaces(); d.pos = old.pos; delete old.pos; d.at = old.at; delete old.at;
    drones()[i] = d; droneStore()[s] = old; save(); return 'Csere: ' + droneTypes[old.type].name + ' → ' + droneTypes[d.type].name;
  }
  function dmove(i, j) { const a = drones()[i], b = drones()[j]; if (i === j || !a || !b) return ''; dronePlaces(); [a.pos, b.pos] = [b.pos, a.pos]; save(); return 'Helyet cseréltek'; }
  function dplace(i, place) { const d = drones()[i]; if (!d || dronePlaces().includes(place) || !(place >= 0 && place < maxDrones)) return ''; d.pos = place; save(); return droneTypes[d.type].name + ' áthelyezve'; }
  // ha valakinek 10-nél több van egy típusból, a fölösleges (legalacsonyabb szintű) tartalék visszaváltódik teljes áron; ami repül, az marad
  function refundExtra() {
    const back = [];
    for (const t of ['pille', 'lampas']) {
      let n = 0, sum = 0;
      while (droneOwned(t) > maxPerDroneType) {
        const L = droneStore(); let k = -1; L.forEach((d, i) => { if (d.type === t && (k < 0 || (d.xp || 0) <= (L[k].xp || 0))) k = i; });
        if (k < 0) break; L.splice(k, 1); n++;
        const p = t === 'pille' ? droneTypes.pille.price : lampasPrice(); sum += p; profile[t === 'pille' ? 'credits' : 'crystals'] += p;
      }
      if (n) back.push(n + ' fölösleges ' + droneTypes[t].name + ' visszaváltva: ' + fmt(sum) + (t === 'pille' ? ' G' : ' ' + crystalName));
    }
    if (back.length) { saveProfile(); hud(); notify(back.join(' · ')); }
    return back;
  }
  addEventListener('load', refundExtra);
  function droneWhy(t) {
    if (canAddDrone(t)) return '';
    if (t === 'dongo' || t === 'mennyko') return drones().length >= maxDrones ? 'megvan a 10 drón' : 'legfeljebb 1 ' + droneTypes[t].name;
    return 'megvan mind a ' + maxPerDroneType + ' ' + droneTypes[t].name;
  }
  function droneAfford(t) { return t === 'pille' ? profile.credits >= droneTypes.pille.price : t === 'lampas' ? profile.crystals >= lampasPrice() : true; }
  function dronePrice(t) { return t === 'pille' ? fmt(droneTypes.pille.price) + ' G' : t === 'lampas' ? fmt(lampasPrice()) + ' ' + crystalName : 'alkatrészekből'; }
  function buyDrone(t) {
    const why = droneWhy(t); if (why) return why;
    if (t !== 'pille' && t !== 'lampas') return droneTypes[t].name + ': a Műhelyben rakhatod össze';
    const price = t === 'pille' ? droneTypes.pille.price : 0, crystals = t === 'lampas' ? lampasPrice() : 0;
    if (profile.credits < price || profile.crystals < crystals) return 'Nincs elég ' + (price ? 'G' : crystalName);
    const up = droneFits(t); profile.credits -= price; profile.crystals -= crystals; addDrone(t); save(); return droneTypes[t].name + ' drón megvéve' + (up ? '' : ' · a tartalékba került, a Szerelődokk Drónok lapján cserélheted be');
  }
  // ---------- Kártyák (Raktár, Ércraktár, Bolt): a vázlat kártyája [név, ikon, fokozat, van, ár, fajta, leírás] + a játék műveletei ----------
  const romanTier = n => { const m = / (I|II|III|IV|V|VI)(?:\b|$)/.exec(n); return m ? T.indexOf(m[1]) + 1 : 1; };
  // kinézetek: nagy kép a 3D-modellből, és maga a forgatható modell (Codex Event72 csomag)
  function lookInfo(ic) {
    const m3 = f => new URL(f, location.href).href; let m = /^look_(.+)$/.exec(ic);
    if (m) return {img:'items/events/' + m[1] + '-drone.png', g:m3('proto/m3/premium/ev-' + m[1] + '-drone.glb'), tier:0};
    if (m = /^evs_ev_(.+)_([ab])$/.exec(ic)) return {img:'items/events/' + m[1] + (m[2] === 'a' ? '-small' : '-large') + '.png', g:m3('ships3d/ev_' + m[1] + '_' + m[2] + '.glb'), tier:0};
    if (m = /^drone_(pille|lampas|dongo|mennyko)(\d+)$/.exec(ic)) { const f = m[1] + '-' + m[2].padStart(2, '0'); return {img:'items/drones/' + f + '.png', g:m3('proto/m3/drone/' + f + '.glb'), tier:0}; }
    return null;
  }
  // a kártya színe (Sanyi: amiből 3 fokozat van, az zöld, kék, lila): 2: zöld, kék · 3: + lila · 4: szürke, zöld, kék, lila, mint a modelljük · 6: mind a hat; ami egyféle, szürke
  const famTiers = {'Javító':3, 'Pajzstöltő':3, 'Turbóakna':2, 'Pajzsszívó sorozat':2, 'Rakéta':4, 'Javítórobot':4, 'M.I.R.A.-szerelő':4};
  const famColor = {'Kis tűzijáték':2, 'Közepes tűzijáték':3, 'Nagy tűzijáték':4, 'Kettős cella':2, 'Hármas cella':3, 'Négyes cella':4, 'Viharcella':6, 'Kalózkulcs':2, 'Csillagkulcs':3, 'Bosskulcs':4};
  function tierColor(name) {
    const n = name.replace(/ [×(].*$/, ''), q = / · (\S+)$/.exec(n)?.[1], qi = q ? tierNames.findIndex(x => x.toLowerCase() === q.toLowerCase()) : -1; if (qi >= 0) return qi + 1;
    if (famColor[n]) return famColor[n];
    const m = /^(.+) (I|II|III|IV)$/.exec(n), c = m && famTiers[m[1]]; return c ? (c === 4 ? [1, 2, 3, 4] : [2, 3, 4])[T.indexOf(m[2])] : 0;
  }
  // Drónalakzat a boltban (Sanyi 2026-12-24): mindegyik a saját formáját mutatja, 10 drónnal, a hajó jobbra néz – ugyanaz a jel, mint a Drónok lapon
  // a képhez a széthúzott, eredeti formából indulunk (repülés közben szorosabban állnak), és egyik drón sem lóghat a másikra vagy a hajóra
  function formSpread(key) {
    const p = formationSpotsMirror(key, 10, 10, 0).map(q => [...q]), G = 6.2, IN = 9.5;
    let gap = Infinity; p.forEach((a, i) => p.forEach((b, j) => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (j < i && l > .01) gap = Math.min(gap, l); }));
    const ext = Math.max(...p.map(q => Math.hypot(...q))), k = ext <= 14 && gap >= G ? 1 : Math.min(G / gap, 23 / ext); /* a tág kör (Védőburok) tág marad */ p.forEach(q => { q[0] *= k; q[1] *= k; });
    p.forEach((a, i) => { if (p.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < .01)) { const l = Math.hypot(...a) || 1; a[0] *= (l + G) / l; a[1] *= (l + G) / l; } }); // két drón egy helyen: a második kijjebb
    for (let it = 0; it < 300; it++) {
      const mv = p.map(() => [0, 0]);
      for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) {
        let dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], l = Math.hypot(dx, dy); if (l >= G) continue;
        if (l < .01) { dx = p[i][0] < 0 ? -1 : 1; dy = 0; l = 1; }
        const m = (G - l) / 4 / l; mv[i][0] += dx * m; mv[i][1] += dy * m; mv[j][0] -= dx * m; mv[j][1] -= dy * m;
      }
      p.forEach((q, i) => { q[0] += mv[i][0]; q[1] += mv[i][1]; const l = Math.hypot(...q) || 1; if (l < IN) { q[0] *= IN / l; q[1] *= IN / l; } });
    }
    return p;
  }
  function formSvg(key) {
    const sp = formSpread(key), xs = sp.map(p => p[0]).concat(-6, 8), ys = sp.map(p => p[1]).concat(-6, 6);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, h = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2 + (key === 'forgokerek' ? 9 : 4);
    // a Forgókerék álló képe ugyanaz, mint a Pajzsgyűrűé: két ív nyíl mutatja, hogy forog
    const R = Math.max(...sp.map(p => Math.hypot(...p))) + 5.5, ar = d => { const q = a => [R * Math.cos(a), R * Math.sin(a)].map(v => v.toFixed(2)).join(' '); return '<path d="M' + q(d) + 'A' + R.toFixed(2) + ' ' + R.toFixed(2) + ' 0 0 1 ' + q(d + 1.7) + '" style="fill:none;stroke:#7fd6ff;stroke-width:1.3;stroke-linecap:round"/><path d="M-2 -2.4L2.4 0L-2 2.4z" style="fill:#7fd6ff" transform="translate(' + q(d + 1.75).replace(' ', ',') + ') rotate(' + ((d + 1.75) * 180 / Math.PI + 90).toFixed(0) + ')"/>'; };
    const hex = ([x, y]) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k; return (x + 2.7 * Math.cos(a)).toFixed(2) + ',' + (y + 2.7 * Math.sin(a)).toFixed(2); }).join(' ');
    return '<svg class="formsvg" viewBox="' + [cy - h, -cx - h, 2 * h, 2 * h].map(v => v.toFixed(2)).join(' ') + '" width="100%" height="100%" role="img" aria-label="Drónalakzat"><g transform="rotate(-90)">' // a hajó orra felfelé néz (Sanyi 2026-12-25)
      + sp.map(p => '<polygon points="' + hex(p) + '" fill="#16486a" stroke="#7fd6ff" stroke-width=".8" stroke-linejoin="round"/>').join('')
      + '<path d="M6 0L-4.4 -4L-2.4 0L-4.4 4z" fill="#ffd36b" stroke="#7a5310" stroke-width=".5" stroke-linejoin="round"/>' + (key === 'forgokerek' ? ar(-2.4) + ar(.74) : '') + '</g></svg>';
  }
  function iconInfo(ic) { const lk = lookInfo(ic); if (lk) return lk; if (/^form_/.test(ic) && droneFormations[ic.slice(5)]) return {svg:formSvg(ic.slice(5)), tier:0}; const p = iconPngFor(ic); return p ? {f:p[0], img:icon(p[0]), tier:p[1] || 0} : {svg:/<svg[^>]*><\/svg>/.test(svgIcon(ic)) ? '' : svgIcon(ic), tier:0}; }
  function mk(name, ic, have, o = {}) {
    const ii = iconInfo(ic), eqk = /^eq_(.+)$/.exec(ic)?.[1], tier = o.tier || (eqk && equipByKey[eqk] ? itemTier(equipByKey[eqk]) : ii.tier || romanTier(name));
    const price = o.price || 0, cr = o.crystals || 0, x = [name, 'lada', Math.max(1, Math.min(6, tier)), have, price || cr, o.kind || '', o.desc || ''];
    Object.assign(x, {col:/^launcher/.test(ic) && o.tier || tierColor(name), g:ii.g, glb:ii.g || (ii.f && !/^(fejlett-pancel|lemezlada)/.test(ii.f) && !window.PROTO_NOG?.has(ii.f) ? new URL('items/glb/' + glbOf(ii.f) + '.glb', location.href).href : null), hv:o.hv || '', img:ii.img, svg:ii.svg ? ii.svg.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="100%" height="100%"') : '', cur:!price && cr ? 'c' : '', run:o.run, sell:o.sell, mx:o.mx, sellText:o.sellText, act:o.act, dis:o.dis, single:o.single, alt:o.alt, ear:o.ear, edb:o.edb});
    x.nt = !!(useRow(ic) || /^form_/.test(ic)) && !/(^|\s)(I|II|III|IV|V|VI)(\s|$)/.test(name); // aminek nincs fokozata, arra nem írunk római számot
    return x;
  }
  const rowsText = rows => (rows || []).filter(r => r && r[1] !== '' && r[1] != null).map(r => r[0] + ': ' + (r[0] === 'A hajódon egy darab' ? '<b class="gp">' + r[1] + '</b>' : r[1])).join(' · ');
  // a játék saját lapjait (Bolt, Ércraktár) a háttérben felépíttetjük, és a kártyáikat átvesszük – így minden ár, darabszám és vétel a játéké
  // a Bolt szűrői a vázlat szerint néhány fő csoport (nem minden szakasz külön gomb)
  // Fogyóeszközök sorai (Sanyi 2026-12-24: „ha már van élet, külön sor legyen a pajzs”): [szűrő, cím, cikkek a sor rendjében]
  const useRows = [
    ['Rakéta', 'Rakéták', ['rocket', 'rocket2', 'rocket3', 'rocket4', 'rslow', 'rblind', 'rfreeze', 'rpierce']],
    ['Rakéta', 'Sorozatrakéták (rakétavető kell hozzájuk)', ['eco', 'hstrm', 'ubr', 'sar1', 'sar2', 'obr', 'cbr']],
    ['Lőszer', 'Lőszerek (lézercellák)', ['laser', 'pulse', 'x3', 'x4', 'x6', 'ion', 'xa', 'pvp', 'heal']],
    ['Akna és bomba', 'Aknák és bombák', ['bomb', 'mine', 'mpierce', 'mshield', 'mslow', 'mreveal', 'emp']],
    ['Élet', 'Élettöltők', ['repair', 'repair2', 'repair3']],
    ['Pajzs', 'Pajzstöltők', ['shieldup1', 'shieldup2', 'shieldup3']],
    ['Egyéb', 'Tűzijáték', ['fws', 'fwm', 'fwl']],
    ['Egyéb', 'Kulcsok és Xyrium', ['key', 'xenit']]
  ];
  const useRow = ic => useRows.find(r => r[2].includes(ic));
  function group(title, ic) {
    if (useRow(ic)) return useRow(ic)[0];
    if (/^launcher/.test(ic)) return 'Rakétavető';
    const t = title.toLowerCase();
    if (/rakétavető/.test(t)) return 'Rakétavető';
    if (/lőszer|rakéta/.test(t)) return /^r|rocket/.test(ic) ? 'Rakéta' : 'Lőszer';
    if (/processzor|javítórobot/.test(t)) return 'Proci és robot';
    if (/lézer|generátor/.test(t)) return 'Felszerelés';
    if (/páncél/.test(t)) return 'Páncél';
    if (/raktármodul/.test(t)) return 'Felszerelés';
    if (/alakzat/.test(t)) return 'Drón';
    if (/kinézet|esemény/.test(t)) return 'Kinézet';
    if (/ércek|anyag|alkatrész/.test(t)) return 'Anyag';
    return 'Egyéb';
  }
  function harvest(tab, skip = () => false) {
    if (!window.gameShow) return [];
    const out = [], orig = itemCard;
    itemCard = function (grid, o) {
      const run = o.buy, sell = o.sell, card = orig(grid, o);
      let h = grid.previousElementSibling; while (h && h.tagName !== 'H3') h = h.previousElementSibling;
      const title = (h ? h.textContent : '').trim();
      if (!skip(title)) {
        const row = tab === 'shop' && /^(Lőszer és rakéták|Kristálybolt)$/.test(title) && useRow(o.icon);
        // egy címen belül két fajta: külön sor (Sanyi 2026-12-24)
        const head = row ? row[1] : /^Generátorok/.test(title) ? (isDrive(o.icon.slice(3)) ? 'Hajtóművek' : 'Pajzsgenerátorok') + ' (a római szám a fokozat)'
          : /lemezládák/.test(title) ? 'Páncél: lemezládák, ' + /_(\d+)$/.exec(o.icon)[1] + ' db-os (a szín a fokozat)' : title;
        let sec = out.find(x => x[0] === head); if (!sec) out.push(sec = [head, []]);
        if (row) sec.row = row;
        const fajta = (o.info || []).find(r => r[0] === 'Fajta')?.[1];
        const it = mk(o.name + (o.qty ? ' ' + o.qty : ''), o.icon, typeof o.have === 'number' ? o.have : 0,
          {price:o.price, crystals:o.crystals, kind:group(title, o.icon), desc:(typeof o.have === 'string' && o.have ? o.have + ' · ' : '') + rowsText(o.info), fajta, tier:o.tier, run, sell, sellText:o.sellText, act:o.action, mx:() => cardMax(o), dis:o.disabled, single:o.single, alt:o.alt, hv:typeof o.have === 'string' ? o.have : ''});
        it.ord = row ? row[2].indexOf(o.icon) : 0; sec[1].push(it);
      }
      return card;
    };
    const dlg = document.getElementById('systems'), wasOpen = dlg?.open;
    try { window.gameShow(tab); } finally { itemCard = orig; }
    if (!wasOpen) document.querySelectorAll('[data-system].active-tab').forEach(n => n.classList.remove('active-tab'));
    for (const s of out) if (s.row) s[1].sort((a, b) => a.ord - b.ord);
    const place = s => !s.row ? 50 : s.row[0] === 'Egyéb' ? 90 : useRows.indexOf(s.row);
    return out.filter(s => s[1].length).sort((a, b) => place(a) - place(b));
  }
  function raktar() {
    const fel = [];
    for (const e of equipItems) { const n = profile.items[e.key] || 0; if (n > 0) fel.push(mk(e.name, 'eq_' + e.key, n, {kind:e.kind === 'laser' ? 'Lézer' : isDrive(e.key) ? 'Hajtómű' : 'Pajzsgenerátor', desc:e.text + ' · a hajódon egy darab: <b class="gp">' + gain(e.key) + '</b> · szabad: ' + Math.max(0, freeItems(e.key)) + ' · beszerelni a Szerelődokkban', ...(e.prem ? {} : {sell:() => notify(sellEquip(e)), sellText:sellText(e.price, e.crystals), ear:sellValue(e.price, e.crystals), edb:Math.max(0, freeItems(e.key))})})); }
    if (profile.launcher) fel.push(mk(lName(profile.launcher, launcherTier()), 'launcher' + profile.launcher + (launcherTier() > 1 ? '_f' + launcherTier() : ''), 1, {kind:'Rakétavető', tier:launcherTier(), desc:'beszerelve'}));
    // fajtánként egy kártya, darabszámmal; a Ft-os nem adható el
    const vt = {}; for (const [l, f] of profile.spareLaunchers || []) { const k = l + '_' + (f || 1); vt[k] = (vt[k] || 0) + 1; }
    for (const [k, n] of Object.entries(vt)) { const [l, f] = k.split('_').map(Number), [g, c] = launcherValue(l, f);
      fel.push(mk(lName(l, f), 'launcher' + l + (f > 1 ? '_f' + f : ''), n, {kind:'Rakétavető', tier:f, desc:'tartalékban · beszerelni a Szerelődokkban', ...(launchers[l].prem ? {} : {sell:() => { const i = (profile.spareLaunchers || []).findIndex(([a, b]) => a === l && (b || 1) === f); if (i >= 0) notify(sellLauncher(i)); }, sellText:sellText(g / sellRate, c / sellRate), ear:[g, c], edb:n})})); }
    for (const c of cpuList) if (profile.cpu?.[c.key]) fel.push(mk(c.name, 'cpu_' + c.key, 1, {kind:'Processzor', tier:CPUT[c.key] || 4, desc:(c.text || '') + (cpuOn(c.key) ? ' · beszerelve' : ' · a Raktárban')}));
    for (let n = 1; n < 5; n++) if (botVan(n)) fel.push(mk(rName(n), 'repbot' + n, 1, {kind:'Javítórobot', tier:n, desc:'a hajó életét javítja · teljes javítás ' + repairBots[n].time + ' mp · ' + (botNow() === repairBots[n] ? 'beszerelve' : 'a Raktárban')}));
    for (let n = 1; n < 5; n++) if (profile.mbot?.[n]) fel.push(mk(miraBots[n].name, 'mbot' + n, 1, {kind:'Javítórobot', tier:n, desc:'a M.I.R.A. életét javítja · teljes javítás ' + miraBots[n].time + ' mp · ' + (profile.mbotOn === n ? 'beszerelve' : 'a Raktárban')}));
    for (const b of repairBots) if (b?.prem && profile.bots?.[b.prem]) fel.push(mk(b.name, b.prem, 1, {kind:'Javítórobot', tier:6, desc:b.text + ' · ' + (botNow() === b ? 'beszerelve' : 'a Raktárban')}));
    armorState().plates.forEach((n, i) => { if (n > 0) fel.push(mk(pName(i), plateTiers[i].prem || 'platebox' + (i + 1) + '_3', n, {kind:'Páncéllemez', tier:i + 1, desc:'szabad lemez · ' + plateTiers[i].v * 10 + ' páncélpont darabonként'})); });
    armorState().mods.forEach((n, i) => { if (n > 0) fel.push(mk(aName(i), premMods[i]?.prem || 'armormod' + (i + 1), n, {kind:'Páncélmodul', tier:i + 1, desc:'−' + (armorModPct[i] * 100).toLocaleString('hu-HU') + '% sebzés, amíg van páncél · szabad: ' + modsFree(i)})); });
    holdMods().forEach((n, i) => { if (n > 0) fel.push(mk('Raktármodul ' + T[i], 'holdmod' + (i + 1), n, {kind:'Raktármodul', tier:i + 1, desc:'a M.I.R.A. raktere +' + fmt(holdModAdd[i]) + ' · szabad: ' + holdFree(i) + ' · beszerelni a Társak → M.I.R.A. fülön'})); });
    const lo = []; for (const g of gear) { const n = profile.stock?.[g.action] || 0; if (n > 0 && g.action !== 'laser') lo.push(mk(g.name, g.action, n, {kind:useRow(g.action)?.[0] || 'Lőszer', desc:rowsText(typeof itemStats === 'function' ? itemStats(g.action) : [])})); }
    const KN = {pirateKey:'Kalózkulcs', starKey:'Csillagkulcs', bossKey:'Bosskulcs'}, egy = [];
    for (const [k, n] of Object.entries(profile.keys || {})) if (n > 0) egy.push(mk(KN[k] || k, k === 'pirateKey' ? 'key' : k, n, {kind:'Kulcs'}));
    return [['Felszerelések', fel], ['Lőszer és rakéták', lo], ['Egyebek', egy]].filter(s => s[1].length);
  }
  // a Bolt Eladás oldala (Sanyi 2026-12-25): csak ami szabad és eladható, a visszakapott összeggel
  function eladhato() {
    const F = [['Lézer', 'Lézerek'], ['Hajtómű', 'Hajtóművek'], ['Pajzsgenerátor', 'Pajzsgenerátorok'], ['Rakétavető', 'Rakétavetők']];
    const L = raktar().flatMap(s => s[1]).filter(x => x.sell && x.edb > 0);
    for (const x of L) { x[3] = x.edb; x[4] = x.ear[1] || x.ear[0]; x.cur = x.ear[1] ? 'c' : ''; }
    return F.map(([k, n]) => [n, L.filter(x => x[5] === k)]).filter(s => s[1].length);
  }
  function sellCard(x, q) { if (!x.sell) return 0; if (q <= 1) { x.sell(); return 1; } return buyMany(x.sell, Math.min(q, x.edb || q)); }
  // vétel egy kattintással a kártya zöld árán (Sanyi 2026-12-24); visszaadja, mi történt
  function quickBuy(x, q = 1) {
    if (!x?.run || x.dis) return '';
    const before = buyState(); let n = 1; if (q > 1 && !x.single) n = buyMany(x.run, q); else x.run();
    return buyState() !== before ? 'Megvetted: ' + x[0] + (n > 1 ? ' · ' + fmt(n) + '-szer' : '') + ' · ' + fmt(x[4] * n) + ' ' + (x.cur === 'c' ? crystalName : 'Napérme') : '';
  }
  const cardMx = (x, sell) => sell ? Math.max(1, x.edb || x[3] || 1) : x.mx ? x.mx() : 1; // „Összes” gomb
  function runCard(x, q) { if (!x.run) return; if (x.single || q <= 1) x.run(); else buyMany(x.run, q); }
  // ---------- Műhely · Összeszerelés: a játék összes receptje (összeszerelés, finomítás, hadianyag) a vázlat receptlistájában ----------
  // RCP: [csoport, név, képfájl / dr:típus / form:kulcs, {hozzávaló:db}, G, leírás, drón]; MAT[k] = [név, ikonfájl, honnan]; MHAVE[k] = van
  const matHave = k => monsterMats[k] || partNames[k] ? haveMat(k) : have(k) || 0;
  function matInfo(k) {
    const f = iconPngFor(k)?.[0] || k;
    if (partNames[k]) return [partNames[k], f, 'alkatrész · ládák, kapuk'];
    if (monsterMats[k]) return [monsterMats[k], f, 'szörnyanyag · a szörnyek ejtik'];
    if (materialNames[k]) return [materialNames[k], f, 'finomított anyag · Műhely'];
    return [ingredientNames[k] || k, f, /^ore/.test(k) ? 'érc · bányászat' : 'nyersanyag'];
  }
  function recipes() {
    const out = [], fileOf = ic => iconPngFor(ic)?.[0] || ic;
    for (const r of assemblyRecipes) {
      const dr = r.icon?.startsWith('drone_') ? r.icon.slice(6) : '', fm = r.icon?.startsWith('form_') ? r.icon.slice(5) : '';
      if (!dr && !fm) continue; // Sanyi: az Összeszerelésben csak az van, ami a vázlatban (drónok, alakzat)
      const grp = dr ? 'Drónok' : fm ? 'Alakzat' : r.launcher || /^Rakétavető/.test(r.name) ? 'Rakétavető' : /×/.test(r.name) ? 'Lőszer' : 'Felszerelés';
      const img = dr ? 'dr:' + dr : fm ? 'form:' + fm : fileOf(r.launcher ? 'launcher' + r.launcher : /^Rakétavető/.test(r.name) ? 'launcher2' : /Javítórobot/.test(r.name) ? 'repbot4' : /lézer/.test(r.name) ? 'eq_laser3' : /Pajzs/.test(r.name) ? 'eq_shield4' : /Hármas/.test(r.name) ? 'x3' : /Pajzsszívó/.test(r.name) ? 'ion' : /Viharcella/.test(r.name) ? 'x6' : 'ubr');
      const why = dr ? droneWhy(dr) : r.launcher && r.can && !r.can() ? (profile.launcher === r.launcher ? 'már fel van szerelve' : 'előbb szerelj fel egy Rakétavető II-t') : r.can && !r.can() ? 'már megvan, vagy most nem rakható össze' : '';
      const x = [grp, r.name, img, {...r.need}, r.credits || 0, dr ? '2 hely (lézer, pajzsgenerátor vagy hajtómű). Legfeljebb 1 lehet.' : fm ? 'Drónalakzat: így állnak a drónjaid a hajó körül. ' + (droneFormations[fm]?.text || '') : r.launcher ? launchers[r.launcher].size + ' rakéta egyszerre · ' + launcherText(launchers[r.launcher]) + '. A mostani rakétavetőd a tartalékba kerül.' : 'Kapsz: ' + r.name, dr || ''];
      x.why = why; x.okv = !why && Object.entries(r.need).every(([k, n]) => matHave(k) >= n) && profile.credits >= (r.credits || 0);
      x.build = () => { for (const [k, n] of Object.entries(r.need)) { if (monsterMats[k]) profile.mats[k] -= n; else profile.parts[k] -= n; } profile.credits -= r.credits || 0; r.give(); return r.name + ' elkészült'; };
      out.push(x);
    }
    if (0) for (const [grp, list, give] of [['Finomítás', refineRecipes, r => { profile[r.key]++; }], ['Hadianyag', munitionRecipes, r => { profile.stock[r.stockKey] += r.yieldAmount; ensureSlot(r.stockKey); }]]) for (const r of list) {
      const x = [grp, r.name + (r.yieldAmount > 1 ? ' ×' + r.yieldAmount : ''), fileOf(r.stockKey || r.key), {...r.cost}, 0, r.tier + ' · kapsz ' + (r.yieldAmount || 1) + ' db · van: ' + fmt((r.stockKey ? profile.stock[r.stockKey] : have(r.key)) || 0), ''];
      x.why = ''; x.okv = r.can(); x.build = () => { r.pay(); give(r); refreshSlots?.(); return x[1] + ' elkészült'; };
      out.push(x);
    }
    return out;
  }
  // ---------- Műhely · Fejlesztés: darabonként (a játék pieceLevels / pieceCost szabálya) ----------
  function upPieces() {
    const IT = {}, ITF = {}, P = [], UPL = {};
    const add = (b, n, kind, tier, file) => { const L = pieceLevels(b); if (!L.length) return; IT[n] = [kind, Math.max(1, Math.min(6, tier || 1))]; ITF[n] = file; L.forEach((lv, j) => { const k = b + '#' + j; UPL[k] = lv; P.push({n, k, i:j + 1, c:L.length, b, j}); }); };
    for (const e of equipItems) if (e.kind === 'laser' || (e.shield && !isDrive(e.key))) add(e.key, e.name, e.kind === 'laser' ? 'laser' : 'shield', itemTier(e), iconPng['eq_' + e.key]);
    const ls = new Set([...(profile.launcher ? [profile.launcher + '_' + launcherTier()] : []), ...(profile.spareLaunchers || []).map(([a, c]) => a + '_' + (c || 1))]);
    for (const x of ls) { const [lv, f] = x.split('_').map(Number); add('L' + x, lName(lv, f), 'pod', f, lIcon(lv, f)); }
    for (let i = 0; i < 9; i++) add('A' + i, aName(i), 'armor', i + 1, aFile(i));
    const mk = ['glowstone', 'alloy', 'hardAlloy', 'starSteel'], M = {}, H = {};
    for (const k of mk) { M[k] = matInfo(k); H[k] = matHave(k); }
    return {IT, ITF, P, UPL, M, H};
  }
  function upgrade(p, kind) {
    const a = (profile.upl ||= {})[p.b] ||= [], lv = a[p.j] || 0, c = pieceCost(kind, lv);
    if (!c) return p.n + ' elérte a legmagasabb fokot';
    if ((profile[c.m] || 0) < c.a) return 'Kevés a ' + materialNames[c.m] + ': ' + c.a + ' kell, ' + (profile[c.m] || 0) + ' van';
    if (profile.credits < c.g) return 'Kevés a G: ' + fmt(c.g) + ' kell';
    profile[c.m] -= c.a; profile.credits -= c.g; a[p.j] = lv + 1; saveProfile(); hud();
    return p.n + ' · ' + (lv + 1) + '. fok';
  }
  function mats(list) { const M = {}, H = {}; for (const r of list) for (const k of Object.keys(r[3])) { M[k] = matInfo(k); H[k] = matHave(k); } return [M, H]; }
  function mbuild(r) { if (!r.okv) return r.why || 'Még hiányzik valami'; const t = r.build(); saveProfile(); hud(); return t; }
  // ---------- Designok (hajó: 0, drón: 1): a profilba mentve, a játék innen rajzol ----------
  const DKEY = ['ship', 'drone'], design = m => m === 2 ? profile.pet?.look || '' : profile.design?.[DKEY[m]] || '';
  function setDesign(m, id, name) {
    if (m === 2) { if (!profile.pet) return 'Előbb kell egy M.I.R.A. (Társak lap), vagy egy komplett M.I.R.A. a Boltból'; profile.pet.look = id || ''; save(); return id ? name + ' a M.I.R.A.-don' : 'M.I.R.A. design levéve: a saját kinézet látszik'; }
    (profile.design ||= {})[DKEY[m]] = id || '';
    if (m === 1 && id) { profile.droneLook = ''; profile.droneEvent = ''; }
    save();
    if (!id) return (m ? 'Drón' : 'Hajó') + ' design levéve: a saját kinézet látszik';
    if (m === 1 && !drones().length) return name + ' aktív, de még nincs drónod';
    if (m === 1 && id[0] === 'e' && !drones().some(d => droneLevel(d) >= 10)) return name + ' esemény design: csak 10. szintű drónon látszik, neked még nincs ilyen';
    return name + (m ? ' a drónjaidon' : ' a hajódon');
  }
  // Ft-os vétel: „id:db,id:db”. A fizetés még nincs bekötve; a saját gépen ingyen megkapod (Sanyi 2026-12-25)
  function ftBuy(list, name) {
    if (!ftLocal) return name + ' · a valódi pénzes fizetés még nincs bekötve';
    if (!list) return name + ' · ez már a tiéd, a Kinézet lapon felveheted';
    if (/^mirafull:/.test(list)) { // komplett M.I.R.A.: a gép is jár vele (Sanyi 2026-12-25)
      const van = !!profile.pet, look = list.slice(9); if (van && !petMachine()) profile.pet.simaLook = profile.pet.look || '';
      if (van && profile.pet.look === look) return name + ' · már ez a M.I.R.A.-d';
      profile.pet ||= {name:'M.I.R.A.', level:0, xp:0, fuel:petStartFuel, dead:false}; profile.pet.look = look; save();
      return 'Ingyen a tiéd (saját gép): ' + name + (van ? ' · átvette a M.I.R.A.-d szintjét és felszerelését' : ' · indítás: E');
    }
    const L = list.split(',').map(x => x.split(':')), one = L.filter(([id]) => /_(cpu|repair)$|^autopilot$/.test(id) || droneFormations[id]);
    if (one.length === L.length && one.every(([id]) => ftHave(id))) return name + ' · ez már megvan, egy elég belőle';
    for (const [id, n] of L) ftGive(id, +n || 1);
    save(); return 'Ingyen a tiéd (saját gép): ' + name + (L.length === 1 && cpuOn(L[0][0]) ? ' · beszerelve' : ' · a Raktárban van');
  }
  function money() { return [profile.credits, profile.crystals, profile.wisp || 0]; }
  return {eladhato, sellCard, cardMx, konfok, konfIr, konfTorol, konfUj:() => { const i = konfUj(); if (refitOk()) pickCfg(i); return i; }, confSt:i => confState(i + 1), confSave, fitAll, ftBuy, ftHave, design, setDesign, shipSize:k => models[k]?.size || 1, ships, max, stat, gain, gainOf, slotText, shipAct, owns, dock, fit, unfit, cfgLabel, pickCfg, money, refitOk, quickBuy, mk, refundExtra, spares, dstore, dmount, dswap, dmove, dplace, moveFit, dcarry, droneList, dfit, dunfit, formLack, setForm, form:() => profile.formation || 'alap', droneWhy, dronePrice, droneAfford, buyDrone, harvest, formSvg, raktar, runCard, recipes, mats, mbuild, upPieces, upgrade, level:() => pilotLevel(), fly:() => hull, cfg:() => Math.max(0, cfgNo() - 1), switchConfigNow, faction:() => profile.faction | 0};
})();
