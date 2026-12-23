// A fő prototípus paneljeinek (proto.js, Sanyi terve) valódi játékadatai és műveletei (2026-12-20).
// A proto.js a vázlat kódja egy az egyben; ami benne kitalált adat volt (hajók, raktár, konfigok, pénz), azt innen kapja,
// és amit a panelen csinálsz (beszerelés, vásárlás, beszállás), az itt a játék saját szabályai szerint történik.
// PROTO_KESZ: azok a menüpontok, amelyeket már a vázlat panelje nyit (a többi a mostani játékfül, az új keretben).
window.PROTO_KESZ = ['hangar', 'dokk', 'raktar', 'ercraktar', 'bolt', 'muhely', 'terkep'];
window.PD = (() => {
  const T = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  const icon = f => f ? 'items/icons/' + f + '.png' : '';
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
  function slotText(k) { const [l, g] = shipSlots(k); return l + ' lézer · ' + g + ' pajzs · ' + driveSlots(k) + ' hajtómű · ' + cpuSlots(k) + ' processzor'; }
  function shipAct(a, x) {
    const m = models[x.k];
    if (!(mode === 'intro' || mode === 'over' || canRefit())) return 'Hajót váltani a saját anyahajód zöld körén belül vagy a kezdőképernyőn lehet';
    if (a === 'vesz') {
      if (owns(x.k)) return '';
      if (pilotLevel() < (m.level ?? 1)) return 'Még ' + m.level + '. szint kell (most ' + pilotLevel() + '.)';
      const g = Math.max(0, (m.price || 0) - profile.credits), c = Math.max(0, (m.crystals || 0) - profile.crystals);
      if (g || c) return 'Hiányzik: ' + [g ? fmt(g) + ' G' : '', c ? fmt(c) + ' ' + crystalName : ''].filter(Boolean).join(' + ');
      profile.credits -= m.price || 0; profile.crystals -= m.crystals || 0; profile.ships.push(x.k);
      notify('Új hajó a hangárban · ' + m.name);
    }
    if (x.k !== hull) leaveGear(cfgNo(), hull);
    hull = x.k; profile.hull = x.k; saveProfile();
    if (mode === 'intro' || mode === 'over') reset();
    else if (player) { player.type = x.k; player.hp = maxHp(); player.shield = shieldCapacity(); refreshSlots?.(); hud(); }
    return 'Most ezzel repülsz: ' + m.name + ' · ' + configName(cfgNo()) + ': ' + gearSummary(cfgNo());
  }

  // ---------- Szerelődokk ----------
  // a vázlat fajtái → a játék tárolói. Név = a tárgy játékbeli neve; IT[név] = [fajta, fokozat], ITF[név] = ikonfájl
  const CPUT = {rocketTurbo:4, autoRocket:5, ammoBuy:3, mine1:4, mine2:6, cargo2:3, rocketBuy:3, instaShield:5, petRepair:4, jumper:6};
  const lName = (lv, f) => launchers[lv].name + (f > 1 ? ' · ' + T[f - 1] + '. fok' : '');
  const lIcon = (lv, f) => ['raketaveto-i', 'raketaveto-ii', 'sarkanyveto', 'harmas-orveny'][lv - 1] + '-' + (f || 1);
  const rName = lv => repairBots[lv].name, pName = i => 'Páncéllemez ' + T[i], aName = i => 'Fejlett páncél ' + T[i];
  let BY = {}; // név → {kind, key/level/index}
  function reg(name, kind, tier, file, ref) { BY[name] = {kind, ...ref}; return [name, kind, tier, file]; }
  function dock(k, ci) {
    gearStart(); BY = {};
    const IT = {}, ITF = {}, STASH = {}, put = ([n, kind, tier, file]) => { IT[n] = [kind, Math.max(1, Math.min(6, tier || 1))]; ITF[n] = file; return n; };
    const cfgs = loadouts();
    const gear = cfgs[ci].ships[k] ? (cfgNo() === ci + 1 ? gearOf(k) : cfgs[ci].ships[k]) : (cfgNo() === ci + 1 ? gearOf(k) : {lasers:[], gens:[], drives:[], cpus:[]});
    gear.drives ||= []; gear.cpus ||= [];
    const [nl, ng] = shipSlots(k), pad = (a, n) => Array.from({length:n}, (_, i) => a[i] ?? null);
    const eq = key => { const e = equipByKey[key]; return put(reg(e.name, e.kind === 'laser' ? 'laser' : isDrive(key) ? 'drive' : 'shield', itemTier(e), iconPng['eq_' + key], {key})); };
    const a = shipArmor(k), plates = [];
    for (let i = 5; i >= 0; i--) for (let n = 0; n < a.plates[i]; n++) plates.push(i);
    const boxes = Math.ceil(plateSlots(k) / 3), plateSl = Array.from({length:boxes}, (_, j) => plates[j * 3] !== undefined ? put(reg(pName(plates[j * 3]), 'plate', plates[j * 3] + 1, 'lemezlada-' + (plates[j * 3] + 1) + '-3db', {i:plates[j * 3]})) : null);
    const lv = profile.launcher, rp = profile.cpu?.repair && !profile.cpuOff?.repair ? profile.cpu.repair : 0;
    const c = {
      laser: pad(gear.lasers.map(eq), nl), shield: pad(gear.gens.map(eq), ng), drive: pad(gear.drives.map(eq), driveSlots(k)),
      cpu: pad(gear.cpus.map(key => { const cp = cpuList.find(x => x.key === key); return cp ? put(reg(cp.name, 'cpu', CPUT[key] || 4, iconPng['cpu_' + key], {key})) : null; }), cpuSlots(k)),
      plate: plateSl,
      pod: [lv ? put(reg(lName(lv, launcherTier()), 'pod', launcherTier(), lIcon(lv, launcherTier()), {lv, f:launcherTier(), on:1})) : null],
      repair: [rp ? put(reg(rName(rp), 'repair', rp + 1, 'javitorobot-' + T[rp - 1].toLowerCase(), {lv:rp})) : null],
      armor: [a.mod ? put(reg(aName(a.mod - 1), 'armor', a.mod, 'fejlett-pancel-' + T[a.mod - 1].toLowerCase(), {i:a.mod - 1})) : null]
    };
    // Raktár: ami szabad (nincs ezen a hajón ebben a konfigban, és nincs drónban / a Segédben)
    for (const e of equipItems) { const n = (profile.items[e.key] || 0) - gearList(gear, e.key).filter(x => x === e.key).length - sideUse(e.key); if (n > 0) STASH[eq(e.key)] = n; }
    for (const cp of cpuList) if (profile.cpu?.[cp.key] && !gear.cpus.includes(cp.key)) STASH[put(reg(cp.name, 'cpu', CPUT[cp.key] || 4, iconPng['cpu_' + cp.key], {key:cp.key}))] = 1;
    armorState().plates.forEach((n, i) => { if (n > 0) STASH[put(reg(pName(i), 'plate', i + 1, 'lemezlada-' + (i + 1) + '-3db', {i}))] = n; });
    for (const [l2, f2] of profile.spareLaunchers || []) { const n = put(reg(lName(l2, f2), 'pod', f2, lIcon(l2, f2), {lv:l2, f:f2})); STASH[n] = (STASH[n] || 0) + 1; }
    if (profile.cpu?.repair && profile.cpuOff?.repair) STASH[put(reg(rName(profile.cpu.repair), 'repair', profile.cpu.repair + 1, 'javitorobot-' + T[profile.cpu.repair - 1].toLowerCase(), {lv:profile.cpu.repair}))] = 1;
    for (let i = 0; i < 6; i++) { const n = modsFree(i); if (n > 0) STASH[put(reg(aName(i), 'armor', i + 1, 'fejlett-pancel-' + T[i].toLowerCase(), {i}))] = n; }
    const SLOTS = {laser:['Lézerek', nl], shield:['Pajzsgenerátorok', ng], drive:['Hajtóművek', driveSlots(k)], cpu:['Processzorok', cpuSlots(k)], plate:['Páncéllemezek', boxes], pod:['Rakétavető', 1], repair:['Javítórobot', 1], armor:['Páncélmodul', 1]};
    return {c, IT, ITF, STASH, SLOTS, gear};
  }
  // beszerelés: a vázlat kockájába (fajta, hely) a név szerinti tárgy
  function fit(k, ci, kind, idx, name) {
    if (!refitOk()) return NOREFIT;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    const d = dock(k, ci), b = BY[name], g = d.gear;
    if (!b || b.kind !== kind) return 'Ide nem illik: ' + name;
    const old = d.c[kind][idx];
    if (old) unfit(k, ci, kind, idx, true);
    if (kind === 'laser' || kind === 'shield' || kind === 'drive') { const list = gearList(g, b.key), max = slotsFor(k, b.key); if (list.length >= max) return 'Tele a helyek'; list.splice(Math.min(idx, list.length), 0, b.key); }
    else if (kind === 'cpu') { if (g.cpus.length >= cpuSlots(k)) return 'Tele a processzorhelyek'; g.cpus.splice(Math.min(idx, g.cpus.length), 0, b.key); }
    else if (kind === 'plate') { const s = shipArmor(k), st = armorState(), room = plateSlots(k) - platesOn(k), n = Math.min(3, room, st.plates[b.i]); if (n < 1) return 'Nincs több hely a lemezeknek'; st.plates[b.i] -= n; s.plates[b.i] += n; }
    else if (kind === 'pod') { const sp = profile.spareLaunchers || [], j = sp.findIndex(([l, f]) => l === b.lv && f === b.f); if (j < 0) return 'Nincs ilyen a Raktárban'; sp.splice(j, 1); if (profile.launcher) sp.push([profile.launcher, launcherTier()]); profile.launcher = b.lv; profile.launcherF = b.f; profile.spareLaunchers = sp; }
    else if (kind === 'repair') { profile.cpuOff = {...profile.cpuOff, repair:false}; }
    else if (kind === 'armor') { if (modsFree(b.i) < 1) return 'Nincs szabad'; shipArmor(k).mod = b.i + 1; }
    save(); return (old ? 'Csere: ' + old + ' → ' : 'Felszerelve: ') + name;
  }
  function unfit(k, ci, kind, idx, quiet) {
    if (!refitOk()) return NOREFIT;
    if (cfgNo() !== ci + 1) switchConfigNow(ci + 1);
    const d = dock(k, ci), g = d.gear, old = d.c[kind][idx];
    if (!old) return '';
    if (kind === 'laser') g.lasers.splice(idx, 1); else if (kind === 'shield') g.gens.splice(idx, 1); else if (kind === 'drive') g.drives.splice(idx, 1); else if (kind === 'cpu') g.cpus.splice(idx, 1);
    else if (kind === 'plate') { const s = shipArmor(k), st = armorState(), i = BY[old].i, n = Math.min(3, s.plates[i]); s.plates[i] -= n; st.plates[i] += n; if (!platesOn(k)) s.wear = 0; }
    else if (kind === 'pod') { (profile.spareLaunchers ||= []).push([profile.launcher, launcherTier()]); profile.launcher = 0; }
    else if (kind === 'repair') profile.cpuOff = {...profile.cpuOff, repair:true};
    else if (kind === 'armor') shipArmor(k).mod = 0;
    if (!quiet) save();
    return 'Leszerelve: ' + old;
  }
  // a dokkban a konfiguráció gombja az aktív konfigurációt is váltja (amit látsz, azzal repülsz) – a 5 mp-es várakozás nélkül, mert a dokkban vagy
  function switchConfigNow(n) { if (cfgNo() === n) return; leaveGear(cfgNo(), hull); profile.config = n; gearOf(hull); configButtons?.(); }
  // konfiguráció kiválasztása a dokkban: az anyahajónál azonnal, máshol a játék szokásos 5 mp-es várakozásával
  function pickCfg(i) { if (refitOk()) switchConfigNow(i + 1); else switchConfig(i + 1); save(); }
  function cfgLabel(i) { const n = loadouts()[i].name; return (i + 1) + '. konfig' + (n ? ' · ' + n : ''); }
  // ---------- Drónok (a játék drónjai: típus, szint, a beletett lézer / pajzsgenerátor / hajtómű) ----------
  function droneList() {
    const seen = {};
    return drones().map(d => { const t = droneTypes[d.type]; seen[d.type] = (seen[d.type] || 0) + 1;
      return {t:d.type, lv:droneLevel(d), n:t.name + ' ' + seen[d.type], s:Array.from({length:t.slots}, (_, j) => d.items[j] && equipByKey[d.items[j]] ? equipByKey[d.items[j]].name : null)}; });
  }
  function dfit(i, j, name) {
    if (!refitOk()) return NOREFIT;
    const d = drones()[i], b = BY[name]; if (!d || !b || !b.key) return 'Drónba lézer, pajzsgenerátor vagy hajtómű illik';
    if (freeItems(b.key) < 1) return 'Nincs szabad ' + name;
    const old = d.items[j]; if (j < d.items.length) d.items[j] = b.key; else d.items.push(b.key);
    save(); return (old ? 'Csere: ' + equipByKey[old].name + ' → ' : 'Felszerelve: ') + name;
  }
  function dunfit(i, j) { if (!refitOk()) return NOREFIT; const d = drones()[i], old = d?.items[j]; if (!old) return ''; d.items.splice(j, 1); save(); return 'Leszerelve: ' + equipByKey[old].name; }
  let formReady = 0;
  function setForm(key) {
    if (!ownsFormation(key)) return 'Ez az alakzat még nincs meg: a Műhelyben rakhatod össze';
    const now = performance.now() / 1000; if (formReady > now) return 'Alakzatváltás ' + Math.ceil(formReady - now) + ' mp múlva';
    formReady = now + 3; profile.formation = key; save(); return 'Alakzat: ' + droneFormations[key].name;
  }
  function droneWhy(t) { if (drones().length >= maxDrones) return 'megvan a 10 drón'; if (canAddDrone(t)) return ''; return t === 'dongo' || t === 'mennyko' ? 'legfeljebb 1 ' + droneTypes[t].name : 'legfeljebb 8 Pille vagy Lámpás'; }
  function droneAfford(t) { return t === 'pille' ? profile.credits >= droneTypes.pille.price : t === 'lampas' ? profile.crystals >= lampasPrice() : true; }
  function dronePrice(t) { return t === 'pille' ? fmt(droneTypes.pille.price) + ' G' : t === 'lampas' ? fmt(lampasPrice()) + ' ' + crystalName : 'alkatrészekből'; }
  function buyDrone(t) {
    const why = droneWhy(t); if (why) return why;
    if (t !== 'pille' && t !== 'lampas') return droneTypes[t].name + ': a Műhelyben rakhatod össze';
    const price = t === 'pille' ? droneTypes.pille.price : 0, crystals = t === 'lampas' ? lampasPrice() : 0;
    if (profile.credits < price || profile.crystals < crystals) return 'Nincs elég ' + (price ? 'G' : crystalName);
    profile.credits -= price; profile.crystals -= crystals; addDrone(t); save(); return droneTypes[t].name + ' drón megvéve';
  }
  // ---------- Kártyák (Raktár, Ércraktár, Bolt): a vázlat kártyája [név, ikon, fokozat, van, ár, fajta, leírás] + a játék műveletei ----------
  const romanTier = n => { const m = / (I|II|III|IV|V|VI)(?:\b|$)/.exec(n); return m ? T.indexOf(m[1]) + 1 : 1; };
  function iconInfo(ic) { const p = iconPngFor(ic); return p ? {img:icon(p[0]), tier:p[1] || 0} : {svg:svgIcon(ic), tier:0}; }
  function mk(name, ic, have, o = {}) {
    const ii = iconInfo(ic), eqk = /^eq_(.+)$/.exec(ic)?.[1], tier = o.tier || (eqk && equipByKey[eqk] ? itemTier(equipByKey[eqk]) : ii.tier || romanTier(name));
    const price = o.price || 0, cr = o.crystals || 0, x = [name, 'lada', Math.max(1, Math.min(6, tier)), have, price || cr, o.kind || '', o.desc || ''];
    Object.assign(x, {img:ii.img, svg:ii.svg ? ii.svg.replace('viewBox="0 0 24 24"', 'viewBox="0 0 24 24" width="100%" height="100%"') : '', cur:!price && cr ? 'c' : '', run:o.run, sell:o.sell, sellText:o.sellText, act:o.act, dis:o.dis, single:o.single});
    return x;
  }
  const rowsText = rows => (rows || []).filter(r => r && r[1] !== '' && r[1] != null).map(r => r[0] + ': ' + r[1]).join(' · ');
  // a játék saját lapjait (Bolt, Ércraktár) a háttérben felépíttetjük, és a kártyáikat átvesszük – így minden ár, darabszám és vétel a játéké
  // a Bolt szűrői a vázlat szerint néhány fő csoport (nem minden szakasz külön gomb)
  function group(title, ic) {
    const t = title.toLowerCase();
    if (/rakétavető/.test(t)) return 'Rakétavető';
    if (/lőszer|rakéta/.test(t)) return /^r|rocket/.test(ic) ? 'Rakéta' : 'Lőszer';
    if (/processzor/.test(t)) return 'Processzor';
    if (/lézer|generátor/.test(t)) return 'Felszerelés';
    if (/páncél/.test(t)) return 'Páncél';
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
        let sec = out.find(x => x[0] === title); if (!sec) out.push(sec = [title, []]);
        const fajta = (o.info || []).find(r => r[0] === 'Fajta')?.[1];
        sec[1].push(mk(o.name + (o.qty ? ' ' + o.qty : ''), o.icon, typeof o.have === 'number' ? o.have : 0,
          {price:o.price, crystals:o.crystals, kind:group(title, o.icon), desc:(typeof o.have === 'string' && o.have ? o.have + ' · ' : '') + rowsText(o.info), fajta, run, sell, sellText:o.sellText, act:o.action, dis:o.disabled, single:o.single}));
      }
      return card;
    };
    const dlg = document.getElementById('systems'), wasOpen = dlg?.open;
    try { window.gameShow(tab); } finally { itemCard = orig; }
    if (!wasOpen) document.querySelectorAll('[data-system].active-tab').forEach(n => n.classList.remove('active-tab'));
    return out.filter(s => s[1].length);
  }
  function raktar() {
    const fel = [];
    for (const e of equipItems) { const n = profile.items[e.key] || 0; if (n > 0) fel.push(mk(e.name, 'eq_' + e.key, n, {kind:e.kind === 'laser' ? 'Lézer' : isDrive(e.key) ? 'Hajtómű' : 'Pajzsgenerátor', desc:e.text + ' · szabad: ' + Math.max(0, freeItems(e.key)) + ' · beszerelni a Szerelődokkban', sell:() => notify(sellEquip(e)), sellText:sellText(e.price, e.crystals)})); }
    if (profile.launcher) fel.push(mk(lName(profile.launcher, launcherTier()), 'launcher' + profile.launcher + (launcherTier() > 1 ? '_f' + launcherTier() : ''), 1, {kind:'Rakétavető', tier:launcherTier(), desc:'beszerelve'}));
    for (const [l, f] of profile.spareLaunchers || []) fel.push(mk(lName(l, f), 'launcher' + l + (f > 1 ? '_f' + f : ''), 1, {kind:'Rakétavető', tier:f, desc:'a Raktárban'}));
    for (const c of cpuList) if (profile.cpu?.[c.key]) fel.push(mk(c.name, 'cpu_' + c.key, 1, {kind:'Processzor', tier:CPUT[c.key] || 4, desc:(c.text || '') + (cpuOn(c.key) ? ' · beszerelve' : ' · a Raktárban')}));
    if (profile.cpu?.repair) fel.push(mk(rName(profile.cpu.repair), 'repair', 1, {kind:'Javítórobot', tier:profile.cpu.repair + 1, desc:profile.cpuOff?.repair ? 'a Raktárban' : 'beszerelve'}));
    armorState().plates.forEach((n, i) => { if (n > 0) fel.push(mk(pName(i), 'platebox' + (i + 1) + '_3', n, {kind:'Páncéllemez', tier:i + 1, desc:'szabad lemez · ' + plateTiers[i].v * 10 + ' páncélpont darabonként'})); });
    armorState().mods.forEach((n, i) => { if (n > 0) fel.push(mk(aName(i), 'armormod' + (i + 1), n, {kind:'Páncélmodul', tier:i + 1, desc:'−' + (armorModPct[i] * 100).toLocaleString('hu-HU') + '% sebzés, amíg van páncél · szabad: ' + modsFree(i)})); });
    const lo = []; for (const g of gear) { const n = profile.stock?.[g.action] || 0; if (n > 0 && g.action !== 'laser') lo.push(mk(g.name, g.action, n, {kind:/rak|rocket|^r[a-z]/.test(g.action) ? 'Rakéta' : 'Lőszer', desc:rowsText(typeof itemStats === 'function' ? itemStats(g.action) : [])})); }
    const KN = {pirateKey:'Kalózkulcs', starKey:'Csillagkulcs', bossKey:'Bosskulcs'}, egy = [];
    for (const [k, n] of Object.entries(profile.keys || {})) if (n > 0) egy.push(mk(KN[k] || k, k === 'pirateKey' ? 'key' : k, n, {kind:'Kulcs'}));
    if (profile.boxes) egy.push(mk('Felvett láda', 'chest', profile.boxes, {kind:'Láda', desc:'begyűjtött ládák'}));
    return [['Felszerelések', fel], ['Lőszer és rakéták', lo], ['Egyebek', egy]].filter(s => s[1].length);
  }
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
      const img = dr ? 'dr:' + dr : fm ? 'form:' + fm : fileOf(r.launcher ? 'launcher' + r.launcher : /^Rakétavető/.test(r.name) ? 'launcher2' : /Javítórobot/.test(r.name) ? 'repair' : /lézer/.test(r.name) ? 'eq_laser3' : /Pajzs/.test(r.name) ? 'eq_shield4' : /Hármas/.test(r.name) ? 'x3' : /Pajzsszívó/.test(r.name) ? 'ion' : /Viharcella/.test(r.name) ? 'x6' : 'ubr');
      const why = dr ? droneWhy(dr) : r.can && !r.can() ? 'már megvan, vagy most nem rakható össze' : '';
      const x = [grp, r.name, img, {...r.need}, r.credits || 0, dr ? '2 hely (lézer, pajzsgenerátor vagy hajtómű). Legfeljebb 1 lehet.' : fm ? 'Drónalakzat: így állnak a drónjaid a hajó körül. ' + (droneFormations[fm]?.text || '') : 'Kapsz: ' + r.name, dr || ''];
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
    for (let i = 0; i < 6; i++) add('A' + i, aName(i), 'armor', i + 1, 'fejlett-pancel-' + T[i].toLowerCase());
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
  const DKEY = ['ship', 'drone'], design = m => profile.design?.[DKEY[m]] || '';
  function setDesign(m, id, name) {
    (profile.design ||= {})[DKEY[m]] = id || '';
    if (m === 1 && id) { profile.droneLook = ''; profile.droneEvent = ''; }
    saveProfile();
    if (!id) return (m ? 'Drón' : 'Hajó') + ' design levéve: a saját kinézet látszik';
    if (m === 1 && !drones().length) return name + ' aktív, de még nincs drónod';
    if (m === 1 && id[0] === 'e' && !drones().some(d => droneLevel(d) >= 10)) return name + ' esemény design: csak 10. szintű drónon látszik, neked még nincs ilyen';
    return name + (m ? ' a drónjaidon' : ' a hajódon');
  }
  function money() { return [profile.credits, profile.crystals, profile.wisp || 0]; }
  return {design, setDesign, shipSize:k => models[k]?.size || 1, ships, max, slotText, shipAct, owns, dock, fit, unfit, cfgLabel, pickCfg, money, droneList, dfit, dunfit, setForm, form:() => profile.formation || 'alap', droneWhy, dronePrice, droneAfford, buyDrone, harvest, raktar, runCard, recipes, mats, mbuild, upPieces, upgrade, level:() => pilotLevel(), fly:() => hull, cfg:() => Math.max(0, cfgNo() - 1), switchConfigNow, faction:() => profile.faction | 0};
})();
