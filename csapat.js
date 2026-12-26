// ===== Csapat gépi pilótákkal (Sanyi 2026-12-25: „ha megkérem, segítsen, jöjjön csapatba, segítsen csatázni … csinálják”) =====
// Te vagy a vezető, legfeljebb 4 társ jöhet a saját frakciódból. Követnek, veled lőnek, megvédenek, átugranak utánad, és a jutalom eloszlik.
// A csapattárs ugyanazzal a hajóval, felszereléssel és lőszerrel harcol, mint eddig (ai-elet.js); akkor is repül, ha a többi pilóta még vár (aiVar).
const csapatMax = 4;
// elosztás létszám szerint: [vezető, társ]; a vezető kicsit többet kap (a kerek változat, Sanyi még átírhatja)
const csapatResz = [[1, 0], [.52, .48], [.34, .33], [.28, .24], [.24, .19]];
const csapat = {kesz:false, haza:new Set(), mod:{}, cel:null, szog:0, szolt:{}, gyogyit:null, gyogyKesz:0, rajz:'', ido:0};
const csapatModok = {kovet:'követ', ved:'véd téged', gyujt:'gyűjt', vadasz:'vadászik', var:'vár', bekes:'nem lő', javit:'javíttat', kapu:'a kapunál vár', vissza:'visszavonul'};
function csapatIds() { return profile.csapat ||= []; }
const csapatTag = p => Boolean(p) && csapatIds().includes(p.id);
const csapatEl = p => csapatTag(p) || Boolean(p) && csapat.haza.has(p.id); // hazaindulva is maga repül, nem a helyére ugrik
const csapatTagok = () => aiRoster ? csapatIds().map(id => aiRoster[id]).filter(Boolean) : [];
const csapatHajo = p => targets.find(u => u.aiId === p.id && u.hp > 0 && !u.left);
const csapatMod = p => csapat.mod[p.id] || 'kovet';
const csapatZart = () => Boolean(maps[sector].bonus || maps[sector].kint); // ide nem jöhetnek utánad

// ----- belépés, kilépés -----
function csapatMiertNem(p) { // miért nem jöhet; üres, ha jöhet
  if (isTraitor()) return 'arulo'; if (p.faction !== profile.faction) return 'ellen';
  if (csapatTag(p)) return 'mar'; if (csapatIds().length >= csapatMax) return 'tele'; if (p.dead > 0) return 'roncs';
  return '';
}
function csapatFel(p) {
  if (csapatMiertNem(p)) return false;
  csapat.haza.delete(p.id); csapatIds().push(p.id); csapat.mod[p.id] = 'kovet'; csapatTiszta(p); Object.assign(p, {goal:null, war:null, dock:0, pihen:0, stay:9e9}); aiC(p).trip = null; aiC(p).heal = false;
  const u = csapatHajo(p); if (u) { u.loot = null; u.combatTarget = null; }
  snd?.('kapu'); saveProfile(); csapatPanel(true); return true;
}
function csapatLe(p) {
  const i = csapatIds().indexOf(p.id); if (i < 0) return; csapatIds().splice(i, 1); delete csapat.mod[p.id]; csapatTiszta(p); delete aiC(p).xeno; Object.assign(p, {goal:null, stay:0}); aiC(p).trip = null;
  const u = csapatHajo(p); if (u) { u.combatTarget = null; u.loot = null; if (aiVar) csapat.haza.add(p.id); } else if (aiVar) p.sector = factionHome(p.faction);
  saveProfile(); csapatPanel(true);
}
function csapatIndul() { // betöltés után a mentett csapat melletted folytatja
  csapat.kesz = true; profile.csapat = csapatIds().filter(id => aiRoster[id]?.faction === profile.faction).slice(0, csapatMax);
  if (!csapatZart() && !maps[sector].bossMap) csapatTagok().forEach((p, i) => Object.assign(p, {sector, from:null, goal:null, dead:0, back:{x:player.x - 150, y:player.y - 120 + i * 80}}));
}

// ----- a világ órájából (ai-elet.js: aiWorldStep) -----
function csapatOra(dt) {
  if (!csapat.kesz) csapatIndul();
  if (csapatIds().some(id => aiRoster[id]?.faction !== profile.faction) || isTraitor()) csapatTagok().filter(p => p.faction !== profile.faction || isTraitor()).forEach(csapatLe);
  for (const id of [...csapat.haza]) { const p = aiRoster[id]; if (!aiVar || p.dead > 0) csapat.haza.delete(id); else if (p.sector !== sector) { p.sector = factionHome(p.faction); p.goal = null; csapat.haza.delete(id); } }
  if (!csapatIds().length) { csapatPanel(); return; }
  // a csapat iránya lassan követi a tiédet, hogy ne kapkodjanak körülötted
  const d = Math.atan2(Math.sin(player.angle - csapat.szog), Math.cos(player.angle - csapat.szog)); csapat.szog += clamp(d, -.9 * dt, .9 * dt);
  if (csapat.cel && (!(csapat.cel.hp > 0) || !targets.includes(csapat.cel))) csapat.cel = null;
  for (const p of csapatTagok()) {
    const c = aiC(p); p.stay = 9e9; if (p.dead > 0) { csapat.szolt['halt' + p.id] = 1; continue; }
    if (csapat.szolt['halt' + p.id]) { delete csapat.szolt['halt' + p.id]; csapatSzol(p, ['Megjavították a hajómat, indulok utánad!', 'Újra bevethető vagyok, megyek!'], 'vissza'); }
    if (p.pet?.fuel > 0 && !p.pet.dead) { p.pet.fuel -= (.5 + p.pet.level * .08) * dt; if (p.pet.fuel <= 0) { p.pet.fuel = 0; aiDirty(p); } } // a M.I.R.A.-ja üzemanyaga nálad is fogy
    if ((c.shop = (c.shop ?? 5) - dt) <= 0) if (aiHarcban(p)) c.shop = 2; else { // harc közben nem vásárol, ahhoz pótló processzor kell
      c.shop = 40; if (aiLoad(p) > 20 && !(SZF.otthon(p) && SZF.gyujto(p))) aiSell(p); aiShop(p); aiSupply(p); }
    csapatFinom(p); if (c.xeno) csapatXenoLep(p, dt); else if (p.sector !== sector) csapatUt(p, dt);
  }
  csapatGyogyit(dt); csapatPanel();
}
// út utánad a szektorok között: annyi idő, amennyi alatt a hajója odaér a kapukhoz
function csapatUt(p, dt) {
  const c = aiC(p), k = aiKit(p), javit = csapatMod(p) === 'javit', home = factionHome(p.faction);
  if (javit && p.sector === home) { p.h = Math.min(1, p.h + 12 * dt / k.hp); p.s = Math.min(1, p.s + 45 * dt / Math.max(1, k.shield)); if (p.h >= .98) { csapatVisszaall(p); csapatSzol(p, [csapat.hely[p.id] ? 'Kész a javítás, megyek vissza a helyemre!' : 'Kész a javítás, megyek vissza hozzád!'], 'javult'); } return; }
  const hely = csapat.hely[p.id], to = javit ? home : hely ? hely.to : sector; if (!javit && !hely && (csapatZart() || csapatMod(p) === 'var')) return;
  if (hely && !javit && p.sector === to) { csapatTavol(p, dt); return; }
  if (c.xenoNem !== to && aiHops(p.sector, to) >= 3) { c.xenoNem = to; if (p.jumper && p.xvial > 0 && csapatXeno(p, to)) return; } // akinek van modulja és palackja, a hosszú utat átugorja
  if (maps[to].bossMap && !(p.keys.bossKey > 0)) { if (p.c >= 2500) { p.c -= 2500; p.keys.bossKey++; } else { csapatSzol(p, ['Nincs Bosskulcsom, a kapunál megvárlak.'], 'kulcs', 90); return; } }
  if (c.trip == null || c.tripCel !== to) {
    const hop = aiNextHop(p.sector, to), gates = maps[p.sector].gates, gate = gates.find(g => g.to === hop), a = gates.find(g => g.to === p.from) || maps[p.sector].base || {x:width / 2, y:height / 2};
    if (!gate) { p.sector = to; p.from = null; return; }
    c.trip = c.trip0 = Math.hypot(gate.x - a.x, gate.y - a.y) / k.speed + 3; c.tripTo = hop; c.tripCel = to;
  }
  if ((c.trip -= dt) <= 0) { const hop = c.tripTo; if (aiHop(p, hop)) { if (hely && hop === hely.to) csapatOtt(p); else if (!hely && hop === sector) csapatSzol(p, ['Megjöttem!', 'Itt vagyok, mehetünk!', 'Megérkeztem.'], 'jott', 20); } }
}
// amikor te ugrasz (ai-elet.js: aiLeaveSector): aki melletted van, veled ugrik, a többi elindul a kapuhoz
function csapatUgras(unit, p) {
  aiWriteBack(unit, p); if (!csapatTag(p)) return; const gate = transit?.gate, mod = csapatMod(p); if (!gate || mod === 'var' || mod === 'javit' || csapat.hely[p.id]) return;
  const c = aiC(p), kell = maps[gate.to].bossMap && !(p.keys.bossKey > 0); if (kell && p.c >= 2500) { p.c -= 2500; p.keys.bossKey++; }
  if (maps[gate.to].bonus) return;
  if (distance(unit, gate) < 420 && aiHop(p, gate.to)) { if (mod === 'kapu') csapatVisszaall(p); return; }
  c.trip = c.trip0 = Math.max(0, distance(unit, gate) - 70) / unit.kit.speed + 3; c.tripTo = gate.to; c.tripCel = gate.to;
}

// ----- viselkedés a látott térképen -----
function csapatEllen(unit, o) { return o && o.hp > 0 && !o.left && o !== unit && !isAlly(o) && o.faction !== unit.faction; }
function csapatGond(unit, p) { // fél másodpercenként dönt: kire lőjön, mit szedjen fel
  aiWriteBack(unit, p); if (aiC(p).fresh || !aiC(p).kit) aiRefit(unit, p); aiC(p).heal = false; p.goal = null;
  if (!csapatTag(p)) { // hazafelé
    const home = factionHome(p.faction); unit.combatTarget = unit.loot = null; if (sector !== home) { p.goal = home; return; }
    unit.home = aiParkSpot(p); if (distance(unit, unit.home) < 30) csapat.haza.delete(p.id); return;
  }
  const mod = csapatMod(p), h = unit.hp / unit.maxHp, hely = csapat.hely[p.id];
  if (aiC(p).xeno) { unit.combatTarget = unit.loot = null; unit.home = {x:unit.x, y:unit.y}; return; } // ugrás előtt áll és tölt
  if (hely && mod !== 'javit' && hely.to !== sector) { unit.combatTarget = unit.loot = null; p.goal = hely.to; return; }
  const itt = hely && !hely.ott; if (itt) { hely.ott = true; unit.home = {x:unit.x, y:unit.y}; }
  const tag = u => u === player || u.aiId !== undefined && csapatIds().includes(u.aiId);
  if (mod === 'javit') { unit.combatTarget = unit.loot = null; const home = factionHome(p.faction), b = maps[sector].base; if (sector !== home) p.goal = home; else { unit.home = {x:b.x + Math.cos(unit.phase) * 420, y:b.y + Math.sin(unit.phase) * 330}; if (h > .98) { csapatVisszaall(p); csapatSzol(p, ['Kész a javítás, itt vagyok!'], 'javult'); } } return; }
  if (h < .3) { // sérülten kihúzódik mögéd; ha nincs javítója és nyugalom van, hazamegy, aztán visszajön
    unit.combatTarget = unit.loot = null; csapatSzol(p, ['Szétlőttek, hátrahúzódok!', 'Kevés az életem, mögéd állok!', 'Megsérültem! Egy javító töltet jól jönne.'], 'serult' + p.id, 40);
    if (elapsed - unit.hitAt > 8 && !(p.stock.repair > 0 || p.stock.repair2 > 0 || p.stock.repair3 > 0)) { csapat.mod[p.id] = 'javit'; csapatSzol(p, ['Hazaugrom javíttatni, aztán jövök vissza!'], 'haza' + p.id, 5); }
    return;
  }
  if (mod === 'bekes') { unit.combatTarget = unit.loot = null; return; }
  if (mod === 'vissza') { // visszavonulás: nem lő, gyorsítóval melletted marad, amíg 6 mp-ig egyikőtöket sem éri találat
    unit.combatTarget = unit.loot = null; const v = csapat.vissza[p.id] ||= {t:elapsed, hp:player.hp + playerShieldNow()}, most = player.hp + playerShieldNow();
    if (elapsed - unit.hitAt < 1 || most < v.hp - .01) v.t = elapsed; v.hp = most; if (!unit.boost && distance(unit, player) > 260) unit.boost = 5;
    if (elapsed - v.t > 6) { csapatVisszaall(p); csapatSzol(p, ['Leráztuk őket, itt a csapat!', 'Tiszta a levegő, mehetünk tovább!'], 'leraz', 12); } return;
  }
  if (mod === 'kovet' && !hely && distance(unit, player) > 850 && unit.kit.speed < shipSpeed() * .97 && player.hp > 0) csapatSzol(p, ['Várj meg, az én hajóm lassabb! A sebessége csak ' + Math.round(unit.kit.speed) + '.', 'Lassíts egy kicsit, lemaradok!', 'Várj meg! Neked gyorsabb a hajód.'], 'lassu', 45);
  const szerep = csapat.szerep[p.id], kozep = hely && mod !== 'var' ? unit : mod === 'var' ? unit.home : player;
  const elerheto = o => csapatEllen(unit, o) && (!szerep || o === csapat.cel || o === csapat.egyCel[p.id] || (szerep === 'pilota') === (o.faction !== undefined)) && distance(o, kozep) < 1300 && targets.includes(o);
  const legkozelebb = list => list.sort((a, b) => distance(unit, a) - distance(unit, b))[0];
  const tamado = targets.filter(o => elerheto(o) && distance(o, kozep) < 900 && o.combatTarget && tag(o.combatTarget));
  let foe = mod === 'var' ? null : elerheto(csapat.egyCel[p.id]) ? csapat.egyCel[p.id] : !hely && elerheto(csapat.cel) ? csapat.cel : null;
  if (!foe && !hely && mod !== 'ved' && mod !== 'var' && mod !== 'kapu' && autoFire && elerheto(selected?.isMira ? selected.owner : selected)) foe = selected.isMira ? selected.owner : selected; // amit te lősz
  foe ||= legkozelebb(tamado.filter(o => o.combatTarget === player)) || legkozelebb(tamado);
  if (!foe && elapsed - unit.hitAt < 4 && elerheto(unit.hurtBy)) foe = unit.hurtBy;
  if (!foe && (mod === 'vadasz' || mod === 'gyujt')) {
    if (unit.loot && drops.includes(unit.loot)) return; unit.loot = null; const k = unit.kit, foglalt = new Set(targets.filter(u => u !== unit && u.aiId !== undefined).flatMap(u => [u.loot, u.combatTarget]));
    if (mod === 'gyujt') { const mit = csapat.szuro[p.id], jo = drops.filter(d => distance(d, kozep) < (hely ? 1600 : 1000) && !foglalt.has(d) && (!mit || csapatFajta(d) === mit) && (mit === 'xeno' || aiDropWorth(p, d) > 0) && !(d.amount && !d.box && aiLoad(p) >= k.cargo)); unit.loot = legkozelebb(jo) || null; unit.combatTarget = null; if (!unit.loot && hely && distance(unit, unit.home) < 60) unit.home = farSpot(0); return; }
    if (unit.combatTarget && elerheto(unit.combatTarget)) return;
    if (szerep === 'pilota') foe = legkozelebb(targets.filter(o => elerheto(o) && distance(o, kozep) < 1000 && aiSafeSpot(unit, o)));
    else foe = legkozelebb(targets.filter(o => elerheto(o) && o.faction === undefined && !o.titan && !o.worldBoss && !models[o.type]?.trader && distance(o, kozep) < 1000 && !foglalt.has(o) && o.hit / 1.8 * .5 * (o.hp + (o.shield || 0)) / k.dps < (unit.shield + unit.hp + (unit.armor || 0)) * .8));
  }
  if (!foe && hely && mod === 'vadasz' && distance(unit, unit.home) < 60) unit.home = farSpot(0); // kiküldve bejárja a pályát
  if (foe) unit.loot = null; unit.combatTarget = foe || null;
  if (foe && foe !== unit.elozo && (foe.faction !== undefined || foe.rank >= 4 || foe.titan || foe.worldBoss)) csapatSzol(p, foe.faction !== undefined ? ['Ellenséges pilóta! Rajta vagyok!', 'Rálövök, segíts!'] : ['Ez nagy falat, együtt megy!', 'Lőjük, lőjük!'], 'cel', 25);
  unit.elozo = foe || null;
}
function csapatHely(unit, p) { // hol álljon: félkörben mögötted
  if (!csapatTag(p) || csapat.hely[p.id] || aiC(p).xeno || csapatMod(p) === 'var' || csapatMod(p) === 'javit') return false;
  const kapu = csapatMod(p) === 'kapu' && csapat.kapu[p.id]; if (kapu && kapu.sector === sector) { const w = unit.phase + csapatIds().indexOf(p.id) * 1.6; unit.home = {x:clamp(kapu.x + Math.cos(w) * 130, 30, width - 30), y:clamp(kapu.y + Math.sin(w) * 130, 30, height - 30)}; return true; }
  const i = csapatIds().indexOf(p.id), a = csapat.szog + [2.35, -2.35, 1.5, -1.5][i], r = 165; const kint = outsideDistance(player) > 0, ki = kint && aiKimehet(unit) ? outerLimit : -30; // a sugárzásba is követ, amíg bírja
  if (kint) csapatSzol(p, ki > 0 ? ['Éget a sugárzás, forduljunk vissza!', 'Itt kint megsülünk, menjünk vissza!'] : ['Nem bírom tovább a sugárzást, bent várlak!', 'Szétéget a sugárzás, a határnál megvárlak!'], ki > 0 ? 'sugar' : 'sugarbent', 25);
  unit.home = {x:clamp(player.x + Math.cos(a) * r, -ki, width + ki), y:clamp(player.y + Math.sin(a) * r, -ki, height + ki)};
  return true;
}
// Sanyi 2026-12-25: mindenki a saját, felszerelésből számolt sebességével repül (régen a társ megkapta a tiédet); aki lemarad, szól

// ----- részletes kérések (Sanyi 2026-12-25: „szedjük össze, mit kérhetek”) -----
// hely: másik pályára küldve {to, utana}; szuro: mit gyűjtsön; szerep: szörny vagy pilóta; kapu: találkozó; egyCel: csak neki kiadott célpont
Object.assign(csapat, {hely:{}, szuro:{}, szerep:{}, kapu:{}, egyCel:{}, vissza:{}});
function csapatTiszta(p) { for (const k of ['hely', 'szuro', 'szerep', 'kapu', 'egyCel', 'vissza']) delete csapat[k][p.id]; aiC(p).xenoNem = null; }
function csapatVisszaall(p) { csapat.mod[p.id] = csapat.hely[p.id]?.utana || 'kovet'; delete csapat.kapu[p.id]; delete csapat.vissza[p.id]; }
const playerShieldNow = () => player.shield || 0;
const csapatFajta = d => d.xshard ? 'xeno' : d.box || d.bonus || d.event || d.chest ? 'lada' : aiPlainOre(d) || d.xenit ? 'erc' : '';
const csapatJarhato = i => maps[i] && !maps[i].bossMap && !maps[i].bonus && !maps[i].kint;
function csapatOtt(p) { csapatSzol(p, ['Megérkeztem, itt vagyok: ' + maps[p.sector].name + '.', maps[p.sector].name + ', a helyemen vagyok.'], 'ott' + p.id, 5); }
function csapatKuld(p, to, utana) { csapatTiszta(p); delete aiC(p).xeno; csapat.mod[p.id] = utana; csapat.hely[p.id] = {to, utana, ott:false}; aiC(p).trip = null; const u = csapatHajo(p); if (u) { u.thinkIn = 0; u.combatTarget = u.loot = null; } csapatPanel(true); }
// távoli pályán, ahol te nem vagy ott: ugyanazok az ütemek és jutalmak, mint a többi pilótánál (aiOff)
function csapatTavol(p, dt) {
  const c = aiC(p), k = aiKit(p), hely = csapat.hely[p.id], mod = csapatMod(p); c.tav = (c.tav || 0) + dt; if (c.tav < 1) return; const step = c.tav; c.tav = 0; hely.ott = false;
  c.fixhp = (c.fixhp || 0) - step; if (p.h < .5) p.h = Math.min(1, p.h + aiFix(p, 'hp', k.hp) / k.hp);
  if (p.h < (mod === 'vadasz' ? aiStyles[aiStyle(p)].flee : .3)) { csapat.mod[p.id] = 'javit'; csapatSzol(p, ['Szétlőttek, hazamegyek javíttatni, aztán vissza a helyemre!'], 'haza' + p.id, 5); return; }
  if (mod === 'vadasz') { const by = maps.map(() => []); for (const o of aiRoster) if (!o.dead && !(o.dock > 0)) by[o.sector].push(o); p.goal = null; p.stay = 9e9; c.heal = false; aiOff(p, step, by); if (p.sector === hely.to) p.goal = null; return; }
  p.s = Math.min(1, p.s + 13 * step / Math.max(1, k.shield)); if (mod !== 'gyujt' || (c.next = (c.next ?? 5) - step) > 0) return;
  c.next = (300 + Math.random() * 500) / k.speed; const mit = csapat.szuro[p.id], erc = mit ? mit === 'erc' : Math.random() < .5;
  aiIn(p.sector, () => aiCollect(p, erc ? {amount:3 + danger()} : Math.random() < .7 ? {bonus:1} : {box:1, amount:2}));
}
// ----- Xenorit-ugrás: Ugrómodul (10 000 Csillagszív) és ugrásonként egy palack, bolti áron, a saját pénzéből -----
const csapatModulAr = () => cpuList.find(x => x.key === 'jumper').crystals, csapatPalackAr = () => XENO.packs[0][1];
const csapatXenoAr = p => (p.jumper ? 0 : csapatModulAr()) + (p.xvial > 0 ? 0 : csapatPalackAr());
function csapatXeno(p, to) { // igaz, ha elkezdte tölteni; ami hiányzik, azt megveszi
  if (!csapatJarhato(to) || p.sector === to || p.dead > 0) return false; const ar = csapatXenoAr(p); if (p.c < ar) return false;
  p.c -= ar; if (!p.jumper) p.jumper = 1; if (!(p.xvial > 0)) p.xvial = 1; aiC(p).xeno = {to, t:3}; aiC(p).trip = null; const u = csapatHajo(p); if (u) { u.thinkIn = 0; u.combatTarget = u.loot = null; u.home = {x:u.x, y:u.y}; } return true;
}
function csapatXenoLep(p, dt) {
  const c = aiC(p), x = c.xeno, u = csapatHajo(p), hely = csapat.hely[p.id]; if (p.dead > 0 || !csapatTag(p)) { c.xeno = null; return; }
  if (!hely) { if (!csapatJarhato(sector) || p.sector === sector) { c.xeno = null; return; } x.to = sector; } // közben te is továbbmehettél
  if (u && Math.random() < dt * 40) { const a = Math.random() * 6.28; glowSpark(u.x + Math.cos(a) * 46, u.y + Math.sin(a) * 46, -Math.cos(a) * 60, -Math.sin(a) * 60, '#4dff88', .5, 3, .8); }
  if ((x.t -= dt) > 0) return; c.xeno = null; p.xvial--; const base = maps[x.to].base, sajat = base && base.faction === p.faction, gate = maps[x.to].gates[0], w = p.id * 2.4;
  if (u) { aiWriteBack(u, p); u.left = true; u.hp = 0; burst(u.x, u.y, '#4dff88', 18); }
  const at = !hely && x.to === sector ? {x:player.x, y:player.y, r:210} : sajat ? {x:base.x, y:base.y + 340, r:90} : gate ? {x:gate.x, y:gate.y, r:170} : {x:width / 2, y:height / 2, r:120};
  Object.assign(p, {sector:x.to, from:null, goal:null, back:{x:clamp(at.x + Math.cos(w) * at.r, 40, width - 40), y:clamp(at.y + Math.sin(w) * at.r, 40, height - 40)}}); c.trip = null;
  if (x.to === sector) burst(p.back.x, p.back.y, '#4dff88', 18);
  if (hely) csapatOtt(p); else csapatSzol(p, ['Itt vagyok! Xenorittal egy pillanat az egész.', 'Megjöttem, elhasználtam egy palackot!', 'Ugrás kész, melletted vagyok!'], 'xjott', 4);
}
// 10 szilánk → 1 palack, 2 óra és 2000 G, mint a te finomítód
function csapatFinom(p) {
  if (p.finom && Date.now() >= p.finom) { p.finom = 0; p.xvial = (p.xvial || 0) + 1; csapatSzol(p, ['Kész a finomítás, van egy új Xenorit-palackom!'], 'finom' + p.id, 5); }
  if (!p.finom && p.xshard >= XENO.perVial && p.g >= XENO.fee) { p.xshard -= XENO.perVial; p.g -= XENO.fee; p.finom = Date.now() + XENO.hours * 3600000; }
}
// vásárlás kérésre: legfeljebb a pénze 30%-áig, a palackot és a modult teljes áron; visszaadja, mit mondjon
function csapatVesz(p, mit) {
  const penz = n => fmt(Math.round(n)) + ' ' + crystalName, vesz = (lista, cur, reszek) => { // [kulcs, név, legfeljebb hány csomag]
    let keret = p[cur] * .3; const volt = []; for (const [k, nev, max] of reszek) { const r = lista.find(x => x[0] === k); if (!r) continue; const n = Math.min(max, Math.floor(keret / r[2])); if (n < 1) continue; p[cur] -= n * r[2]; keret -= n * r[2]; aiGive(p, k, n * r[1]); volt.push(fmt(n * r[1]) + ' ' + nev); }
    return volt.length ? 'Megvettem: ' + volt.join(', ') + '.' : '';
  };
  if (mit === 'palack' || mit === 'modul') { const ar = mit === 'modul' ? csapatModulAr() : csapatPalackAr(), nev = mit === 'modul' ? 'Ugrómodul' : xvialName; if (mit === 'modul' && p.jumper) return 'Ugrómodulom már van!'; if (p.c < ar) return 'Erre nincs pénzem: ' + penz(ar) + ' kell, nekem ' + penz(p.c) + ' van.'; p.c -= ar; if (mit === 'modul') p.jumper = 1; else p.xvial = (p.xvial || 0) + 1; return 'Megvettem: 1 ' + nev + '.' + (mit === 'palack' ? ' Most ' + p.xvial + ' van.' : ''); }
  const kap = mit === 'javito' ? vesz(market, 'g', [['repair3', 'Javító III', 2], ['repair2', 'Javító II', 3], ['repair', 'Javító', 4]]) : mit === 'pajzs' ? vesz(market, 'g', [['shieldup3', 'Pajzstöltő III', 2], ['shieldup2', 'Pajzstöltő II', 3], ['shieldup1', 'Pajzstöltő', 4]]) : mit === 'raketa' ? vesz(market, 'g', [['rocket2', 'Rakéta II', 5], ['rocket', 'Rakéta I', 5]]) : [vesz(crystalMarket, 'c', [['x3', 'Hármas cella', 4], ['xa', 'Szörnyölő cella', 4]])].join('');
  return kap || 'Most nincs rá pénzem: ' + fmt(Math.round(p.g)) + ' G-m és ' + penz(p.c) + 'em van.';
}
// gyógyítás kérésre: 8 mp alatt az életed 20%-a, 40 mp-enként
function csapatGyogyit(dt) {
  csapat.gyogyKesz -= dt; const g = csapat.gyogyit; if (!g) return; const u = csapatHajo(g.p);
  if (!u || !(player.hp > 0) || (g.t -= dt) <= 0 || player.hp >= maxHp()) { csapat.gyogyit = null; return; }
  if (distance(u, player) > 520) return; player.hp = Math.min(maxHp(), player.hp + maxHp() * .025 * dt);
  if (Math.random() < dt * 30) { const t = Math.random(); glowSpark(u.x + (player.x - u.x) * t, u.y + (player.y - u.y) * t, (Math.random() - .5) * 20, (Math.random() - .5) * 20, '#4dff8a', .4, 3, .8); }
}

// ----- jutalom -----
const csapatItt = () => profile.csapat?.length ? csapatTagok().filter(p => p.sector === sector && !p.dead && csapatHajo(p)) : [];
const csapatKerek = x => Math.floor(x) + (Math.random() < x % 1 ? 1 : 0);
function csapatAd(p, g, cs, xp) { p.g += Math.round(g); p.c += csapatKerek(cs); aiMerit(p, Math.round(xp), 0); }
// mennyi jut neked a saját lelövésedből (a társak itt kapják meg a részüket)
function csapatEnyem(g, cs, xp) { const t = csapatItt(), [en, tars] = csapatResz[t.length]; for (const p of t) csapatAd(p, g * tars, cs * tars, xp * tars); return en; }
// társ lőtte le: a saját része marad nála, a többié és a tiéd szétosztva
function csapatOszt(p, g, cs, xp, t) {
  const itt = csapatItt(); if (!csapatTag(p) || !itt.includes(p) || !(player.hp > 0)) return 1; const [en, tars] = csapatResz[itt.length];
  for (const o of itt) if (o !== p) csapatAd(o, g * tars, cs * tars, xp * tars);
  const G = Math.round(g * en), C = csapatKerek(cs * en); profile.credits += G; profile.crystals += C; gainMerit(Math.round(xp * en), 0); saveProfile();
  if (!lastBusMessage || busTimeout <= 0 || C) notify('+' + fmt(G) + ' G' + (C ? ' · +' + C + ' ' + crystalName : '') + ' · csapat: ' + p.name + ' lőtte le' + (models[t.type]?.name && t.faction === undefined ? ' (' + models[t.type].name + ')' : ''));
  return tars;
}

// ----- beszéd: maguktól is szólnak, ha fontos (a fajtánként megadott szünettel) -----
function csapatSzol(p, list, kulcs, szunet = 8) {
  const now = performance.now(); if (now < (csapat.szolt['t' + kulcs] || 0)) return; csapat.szolt['t' + kulcs] = now + szunet * 1000;
  if (hudSettings.botChat !== false) window.chatCsapat?.(p, list[Math.floor(Math.random() * list.length)]);
}

// ----- kis lista a képernyőn -----
function csapatAllapot(p) {
  if (p.dead > 0) return 'javítják · ' + Math.ceil(p.dead) + ' mp'; const u = csapatHajo(p), mod = csapatMod(p), hely = csapat.hely[p.id];
  if (aiC(p).xeno) return 'Xenorit-ugrás · ' + Math.max(1, Math.ceil(aiC(p).xeno.t)) + ' mp';
  if (hely && mod !== 'javit' && !(u && hely.to === sector)) return p.sector === hely.to ? csapatModok[mod] + ' · ' + maps[hely.to].name : 'úton · ' + maps[hely.to].name;
  if (!u) return mod === 'javit' ? (p.sector === factionHome(p.faction) ? 'javíttat' : 'hazamegy javítani') : p.sector === sector ? 'érkezik' : csapatZart() || mod === 'var' ? 'vár: ' + maps[p.sector].name : 'úton · ' + aiHops(p.sector, sector) + ' ugrás';
  return u.combatTarget?.hp > 0 ? 'harcol' : csapat.gyogyit?.p === p ? 'gyógyít téged' : u.loot ? 'gyűjt' : csapatModok[mod];
}
function csapatParancs(mod, kik = csapatTagok()) {
  for (const p of kik) { csapatTiszta(p); csapat.mod[p.id] = mod; const u = csapatHajo(p); if (u) { u.thinkIn = 0; u.loot = null; if (mod === 'var') u.home = {x:u.x, y:u.y}; if (mod === 'bekes' || mod === 'var' || mod === 'vissza') u.combatTarget = null; } }
  if (mod === 'bekes' || mod === 'var' || mod === 'kovet' || mod === 'vissza') csapat.cel = null; csapatPanel(true);
}
// a kapu, ahol találkoztok: a megnevezett pálya felé vezető, különben a hozzád legközelebbi
function csapatKapu(kik, to) {
  const g = (to != null && maps[sector].gates.find(x => x.to === aiNextHop(sector, to))) || [...maps[sector].gates].sort((a, b) => distance(a, player) - distance(b, player))[0]; if (!g) return null;
  csapatParancs('kapu', kik); for (const p of kik) csapat.kapu[p.id] = {x:g.x, y:g.y, sector}; csapat.cel = null; return g;
}
// a panel gombjához: mindenki, aki másik pályán van, Xenorittal ugrik hozzád; akinek nincs rá pénze, a kapukon jön
function csapatIde(kik = csapatTagok()) { return kik.filter(p => p.sector !== sector && !(p.dead > 0)).map(p => { csapatParancs('kovet', [p]); return [p, csapatXeno(p, sector)]; }); }
function csapatTamad(cel) { if (cel?.isMira) cel = cel.owner; if (!cel || !(cel.hp > 0) || isAlly(cel)) return false; csapat.cel = cel; for (const p of csapatTagok()) { if (csapat.hely[p.id] && p.sector !== sector) continue; if (csapatMod(p) !== 'javit') { csapatTiszta(p); csapat.mod[p.id] = 'kovet'; } const u = csapatHajo(p); if (u) u.thinkIn = 0; } csapatPanel(true); return true; }
function csapatPanel(most) {
  const n = $('csapat'); if (!n || !most && performance.now() < csapat.ido) return; csapat.ido = performance.now() + 250;
  const tagok = csapatTagok(), hiv = selected?.aiId !== undefined && selected.hp > 0 && aiRoster?.[selected.aiId], hivhat = hiv && !csapatMiertNem(hiv) ? hiv : null;
  const alap = tagok.map(p => p.id).join() + '|' + (hivhat?.id ?? ''); n.hidden = !tagok.length && !hivhat;
  if (alap !== csapat.rajz) {
    csapat.rajz = alap; n.replaceChildren(); const el = (tag, cls, txt, to = n) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (tag === 'button') e.type = 'button'; to.append(e); return e; };
    const hex = el('button', 'hex'); hex.innerHTML = '<svg viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="13" cy="6" r="3.6"/><path d="M6.5 19c0-4.200 2.700-6.800 6.500-6.800s6.500 2.600 6.500 6.800"/><circle cx="4.800" cy="8.600" r="2.300"/><circle cx="21.200" cy="8.600" r="2.300"/><path d="M1.300 17c0-2.600 1.200-4 3.300-4.200M24.700 17c0-2.600-1.200-4-3.300-4.200"/></svg>'; el('b', '', tagok.length ? (tagok.length + 1) + '/' + (csapatMax + 1) : '+', hex);
    hex.title = 'Csapat: kattintásra kinyílik, húzva áttehető'; hex.setAttribute('aria-label', 'Csapat kinyitása'); hex.addEventListener('click', () => csapatCsuk(false));
    const fej = el('div', 'fej'); fej.title = 'Fogd meg és húzd, ahova szeretnéd'; if (!tagok.length) el('h3', '', 'Csapat', fej);
    if (tagok.length) {
      el('h3', '', 'Csapat ' + (tagok.length + 1) + '/' + (csapatMax + 1), fej).title = 'A jutalom megosztása: te ' + Math.round(csapatResz[tagok.length][0] * 100) + '%, társanként ' + Math.round(csapatResz[tagok.length][1] * 100) + '%';
    }
    const cs = el('button', 'csuk', '–', fej); cs.title = 'Összecsukás hatszöggé'; cs.setAttribute('aria-label', cs.title); cs.addEventListener('click', () => csapatCsuk(true));
    if (tagok.length) {
      for (const p of tagok) {
        const row = el('div', 'tag'); row.dataset.id = p.id; const b = el('button', 'nev', '', row); el('b', '', p.name, b); el('small', '', '', b); el('i', 'pajzs', '', b); el('i', 'elet', '', b); b.title = 'Kijelölés (például javító töltethez)';
        b.addEventListener('click', () => { const u = csapatHajo(p); if (u) { selected = u; autoFire = false; refreshSlots(); } else notify(p.name + ': ' + csapatAllapot(p)); });
        const x = el('button', 'ki', '×', row); x.title = p.name + ' elküldése a csapatból'; x.setAttribute('aria-label', x.title); x.addEventListener('click', () => { csapatLe(p); csapatSzol(p, ['Rendben, köszi a közös repülést!', 'Oké, szólj, ha kellek!'], 'ki' + p.id, 1); });
      }
      const sor = el('div', 'parancs');
      for (const [m, txt, cim] of [['kovet', 'Kövess', 'Melletted repülnek, és azt lövik, amit te'], ['tamad', 'Támadd', 'A kijelölt ellenfélre támadnak'], ['ved', 'Védj', 'Csak azt lövik, aki téged vagy őket támadja'], ['gyujt', 'Gyűjts', 'Zsákmányt szednek a közeledben'], ['vadasz', 'Vadássz', 'Maguktól lövik a szörnyeket a közeledben'], ['var', 'Várj', 'Ott maradnak, ahol vannak'], ['ide', 'Ugorj ide', 'Aki másik pályán van, Xenorit-palackkal hozzád ugrik (Ugrómodul kell hozzá, a saját pénzéből veszi meg)'], ['kapu', 'Kapuhoz', 'A hozzád legközelebbi kapunál várnak rád'], ['vissza', 'Vissza!', 'Abbahagyják a harcot, és melletted menekülnek']]) {
        const b = el('button', '', txt, sor); b.dataset.mod = m; b.title = cim; b.addEventListener('click', () => { if (m === 'tamad') { if (!csapatTamad(selected)) { notify('Jelölj ki egy ellenfelet, amit támadjanak'); return; } }
          else if (m === 'ide') { const r = csapatIde(); if (!r.length) { notify('Mindenki itt van a csapatból'); return; } for (const [t, ok] of r) csapatSzol(t, [ok ? 'Töltöm az ugrást, 3 másodperc!' : 'Nincs pénzem Xenorit-ugrásra, a kapukon megyek: ' + aiHops(t.sector, sector) + ' ugrás.'], 'ide' + t.id, 3); return; }
          else if (m === 'kapu') { if (!csapatKapu(csapatTagok())) { notify('Ezen a pályán nincs kapu'); return; } }
          else csapatParancs(m); const p = csapatItt()[0]; if (p) csapatSzol(p, ['Vettem!', 'Rendben!', 'Értettem, vezér!'], 'gomb', 4); });
      }
    }
    if (hivhat) { const b = el('button', 'hiv', '+ ' + hivhat.name + ' a csapatba'); b.addEventListener('click', () => { if (csapatFel(hivhat)) csapatSzol(hivhat, ['Benne vagyok, mehetünk!', 'Jövök, vezess!', 'Szívesen, repüljünk!'], 'be' + hivhat.id, 1); }); }
  }
  if (alap !== csapat.volt) { csapat.volt = alap; csapatHelyre(); }
  n.querySelector('.hex')?.classList.toggle('baj', tagok.some(p => { const u = csapatHajo(p); return p.dead > 0 || (u ? u.hp / u.maxHp : p.h) < .3; })); // piros a hatszög, ha valaki bajban van
  for (const row of n.querySelectorAll('.tag')) { const p = aiRoster[row.dataset.id], u = csapatHajo(p), h = p.dead > 0 ? 0 : u ? u.hp / u.maxHp : p.h, s = p.dead > 0 ? 0 : u ? u.shield / Math.max(1, u.maxShield) : p.s, txt = aiLevel(p) + '. szint · ' + csapatAllapot(p), sm = row.querySelector('small'); if (sm.textContent !== txt) sm.textContent = txt; row.querySelector('.elet').style.setProperty('--v', clamp(h, 0, 1)); row.querySelector('.pajzs').style.setProperty('--v', clamp(s, 0, 1)); row.classList.toggle('kijelolt', Boolean(u) && u === selected); }
  const modok = new Set(tagok.map(csapatMod)); for (const b of n.querySelectorAll('.parancs button')) b.classList.toggle('on', b.dataset.mod === 'tamad' ? Boolean(csapat.cel) : !csapat.cel && modok.size === 1 && modok.has(b.dataset.mod));
}
{ const n = document.createElement('section'); n.id = 'csapat'; n.hidden = true; n.setAttribute('aria-label', 'Csapat'); document.querySelector('main').append(n);
  // a fejlécénél (vagy összecsukva a hatszögnél) fogva bárhová húzható; a helyét és a csukott állapotot megjegyzi (Sanyi 2026-12-26)
  let fog = null, huzott = false;
  n.addEventListener('pointerdown', e => { if (e.button || !e.target.closest('.fej,.hex') || e.target.closest('.csuk')) return; const r = n.getBoundingClientRect(); fog = {id:e.pointerId, x:e.clientX, y:e.clientY, dx:e.clientX - r.left, dy:e.clientY - r.top}; huzott = false; });
  addEventListener('pointermove', e => { if (!fog || e.pointerId !== fog.id) return; if (!huzott && Math.hypot(e.clientX - fog.x, e.clientY - fog.y) < 5) return; huzott = true; n.classList.add('huz'); hudSettings.csapatHely = [e.clientX - fog.dx, e.clientY - fog.dy]; csapatHelyre(true); });
  const el = e => { if (!fog || e.pointerId !== fog.id) return; fog = null; n.classList.remove('huz'); if (huzott) saveHudSettings(); setTimeout(() => { huzott = false; }, 0); };
  addEventListener('pointerup', el); addEventListener('pointercancel', el); addEventListener('resize', () => csapatHelyre());
  n.addEventListener('click', e => { if (huzott) { e.stopPropagation(); e.preventDefault(); } }, true); // a húzás végén nem kattint
}
function csapatCsuk(be) { hudSettings.csapatCsukva = be; saveHudSettings(); csapatHelyre(); }
function csapatHelyre(ment) { // a képernyőn tartja; kinyitva beljebb csúszhat, de a választott helyét nem felejti el
  const n = $('csapat'); if (!n || n.hidden) return; n.classList.toggle('csukva', !!hudSettings.csapatCsukva); const h = hudSettings.csapatHely; if (!h) return;
  const x = clamp(h[0], 4, Math.max(4, innerWidth - n.offsetWidth - 4)), y = clamp(h[1], 4, Math.max(4, innerHeight - n.offsetHeight - 4)); if (ment) hudSettings.csapatHely = [x, y];
  const o = n.offsetParent?.getBoundingClientRect(); n.style.left = x - (o?.left || 0) + 'px'; n.style.top = y - (o?.top || 0) + 'px';
}
setInterval(() => { if (mode === 'play' && aiRoster) csapatPanel(); }, 300);
