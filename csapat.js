// ===== Csapat gépi pilótákkal (Sanyi 2026-12-25: „ha megkérem, segítsen, jöjjön csapatba, segítsen csatázni … csinálják”) =====
// Te vagy a vezető, legfeljebb 4 társ jöhet a saját frakciódból. Követnek, veled lőnek, megvédenek, átugranak utánad, és a jutalom eloszlik.
// A csapattárs ugyanazzal a hajóval, felszereléssel és lőszerrel harcol, mint eddig (ai-elet.js); akkor is repül, ha a többi pilóta még vár (aiVar).
const csapatMax = 4;
// elosztás létszám szerint: [vezető, társ]; a vezető kicsit többet kap (a kerek változat, Sanyi még átírhatja)
const csapatResz = [[1, 0], [.52, .48], [.34, .33], [.28, .24], [.24, .19]];
const csapat = {kesz:false, haza:new Set(), mod:{}, cel:null, szog:0, szolt:{}, gyogyit:null, gyogyKesz:0, rajz:'', ido:0};
const csapatModok = {kovet:'követ', ved:'véd téged', gyujt:'gyűjt', vadasz:'vadászik', var:'vár', bekes:'nem lő', javit:'javíttat'};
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
  csapat.haza.delete(p.id); csapatIds().push(p.id); csapat.mod[p.id] = 'kovet'; Object.assign(p, {goal:null, war:null, dock:0, stay:9e9}); aiC(p).trip = null; aiC(p).heal = false;
  const u = csapatHajo(p); if (u) { u.loot = null; u.combatTarget = null; }
  snd?.('kapu'); saveProfile(); csapatPanel(true); return true;
}
function csapatLe(p) {
  const i = csapatIds().indexOf(p.id); if (i < 0) return; csapatIds().splice(i, 1); delete csapat.mod[p.id]; Object.assign(p, {goal:null, stay:0}); aiC(p).trip = null;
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
    if ((c.shop = (c.shop ?? 5) - dt) <= 0) { c.shop = 40; if (aiLoad(p) > 20) aiSell(p); aiShop(p); aiSupply(p); }
    if (p.sector !== sector) csapatUt(p, dt);
  }
  csapatGyogyit(dt); csapatPanel();
}
// út utánad a szektorok között: annyi idő, amennyi alatt a hajója odaér a kapukhoz
function csapatUt(p, dt) {
  const c = aiC(p), k = aiKit(p), javit = csapatMod(p) === 'javit', home = factionHome(p.faction);
  if (javit && p.sector === home) { p.h = Math.min(1, p.h + 12 * dt / k.hp); p.s = Math.min(1, p.s + 45 * dt / Math.max(1, k.shield)); if (p.h >= .98) { csapat.mod[p.id] = 'kovet'; csapatSzol(p, ['Kész a javítás, megyek vissza hozzád!'], 'javult'); } return; }
  const to = javit ? home : sector; if (!javit && (csapatZart() || csapatMod(p) === 'var')) return;
  if (maps[to].bossMap && !(p.keys.bossKey > 0)) { if (p.c >= 2500) { p.c -= 2500; p.keys.bossKey++; } else { csapatSzol(p, ['Nincs Bosskulcsom, a kapunál megvárlak.'], 'kulcs', 90); return; } }
  if (c.trip == null || c.tripCel !== to) {
    const hop = aiNextHop(p.sector, to), gates = maps[p.sector].gates, gate = gates.find(g => g.to === hop), a = gates.find(g => g.to === p.from) || maps[p.sector].base || {x:width / 2, y:height / 2};
    if (!gate) { p.sector = to; p.from = null; return; }
    c.trip = c.trip0 = Math.hypot(gate.x - a.x, gate.y - a.y) / k.speed + 3; c.tripTo = hop; c.tripCel = to;
  }
  if ((c.trip -= dt) <= 0) { const hop = c.tripTo; if (aiHop(p, hop) && hop === sector) csapatSzol(p, ['Megjöttem!', 'Itt vagyok, mehetünk!', 'Megérkeztem.'], 'jott', 20); }
}
// amikor te ugrasz (ai-elet.js: aiLeaveSector): aki melletted van, veled ugrik, a többi elindul a kapuhoz
function csapatUgras(unit, p) {
  aiWriteBack(unit, p); if (!csapatTag(p)) return; const gate = transit?.gate, mod = csapatMod(p); if (!gate || mod === 'var' || mod === 'javit') return;
  const c = aiC(p), kell = maps[gate.to].bossMap && !(p.keys.bossKey > 0); if (kell && p.c >= 2500) { p.c -= 2500; p.keys.bossKey++; }
  if (maps[gate.to].bonus) return;
  if (distance(unit, gate) < 420 && aiHop(p, gate.to)) return;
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
  const mod = csapatMod(p), h = unit.hp / unit.maxHp, tag = u => u === player || u.aiId !== undefined && csapatIds().includes(u.aiId);
  if (mod === 'javit') { unit.combatTarget = unit.loot = null; const home = factionHome(p.faction), b = maps[sector].base; if (sector !== home) p.goal = home; else { unit.home = {x:b.x + Math.cos(unit.phase) * 420, y:b.y + Math.sin(unit.phase) * 330}; if (h > .98) { csapat.mod[p.id] = 'kovet'; csapatSzol(p, ['Kész a javítás, itt vagyok!'], 'javult'); } } return; }
  if (h < .3) { // sérülten kihúzódik mögéd; ha nincs javítója és nyugalom van, hazamegy, aztán visszajön
    unit.combatTarget = unit.loot = null; csapatSzol(p, ['Szétlőttek, hátrahúzódok!', 'Kevés az életem, mögéd állok!', 'Megsérültem! Egy javító töltet jól jönne.'], 'serult' + p.id, 40);
    if (elapsed - unit.hitAt > 8 && !(p.stock.repair > 0 || p.stock.repair2 > 0 || p.stock.repair3 > 0)) { csapat.mod[p.id] = 'javit'; csapatSzol(p, ['Hazaugrom javíttatni, aztán jövök vissza!'], 'haza' + p.id, 5); }
    return;
  }
  if (mod === 'bekes') { unit.combatTarget = unit.loot = null; return; }
  const kozep = mod === 'var' ? unit.home : player, elerheto = o => csapatEllen(unit, o) && distance(o, kozep) < 1300 && targets.includes(o);
  const legkozelebb = list => list.sort((a, b) => distance(unit, a) - distance(unit, b))[0];
  const tamado = targets.filter(o => elerheto(o) && distance(o, kozep) < 900 && o.combatTarget && tag(o.combatTarget));
  let foe = mod !== 'var' && elerheto(csapat.cel) ? csapat.cel : null;
  if (!foe && mod !== 'ved' && mod !== 'var' && autoFire && elerheto(selected?.isMira ? selected.owner : selected)) foe = selected.isMira ? selected.owner : selected; // amit te lősz
  foe ||= legkozelebb(tamado.filter(o => o.combatTarget === player)) || legkozelebb(tamado);
  if (!foe && elapsed - unit.hitAt < 4 && elerheto(unit.hurtBy)) foe = unit.hurtBy;
  if (!foe && (mod === 'vadasz' || mod === 'gyujt')) {
    if (unit.loot && drops.includes(unit.loot)) return; unit.loot = null; const k = unit.kit, foglalt = new Set(targets.filter(u => u !== unit && u.aiId !== undefined).flatMap(u => [u.loot, u.combatTarget]));
    if (mod === 'gyujt') { const jo = drops.filter(d => distance(d, player) < 1000 && !foglalt.has(d) && aiDropWorth(p, d) > 0 && !(d.amount && !d.box && aiLoad(p) >= k.cargo)); unit.loot = legkozelebb(jo) || null; unit.combatTarget = null; return; }
    if (unit.combatTarget && elerheto(unit.combatTarget)) return;
    foe = legkozelebb(targets.filter(o => elerheto(o) && o.faction === undefined && !o.titan && !o.worldBoss && !models[o.type]?.trader && distance(o, player) < 1000 && !foglalt.has(o) && o.hit / 1.8 * .5 * (o.hp + (o.shield || 0)) / k.dps < (unit.shield + unit.hp + (unit.armor || 0)) * .8));
  }
  if (foe) unit.loot = null; unit.combatTarget = foe || null;
  if (foe && foe !== unit.elozo && (foe.faction !== undefined || foe.rank >= 4 || foe.titan || foe.worldBoss)) csapatSzol(p, foe.faction !== undefined ? ['Ellenséges pilóta! Rajta vagyok!', 'Rálövök, segíts!'] : ['Ez nagy falat, együtt megy!', 'Lőjük, lőjük!'], 'cel', 25);
  unit.elozo = foe || null;
}
function csapatHely(unit, p) { // hol álljon: félkörben mögötted
  if (!csapatTag(p) || csapatMod(p) === 'var' || csapatMod(p) === 'javit') return false;
  const i = csapatIds().indexOf(p.id), a = csapat.szog + [2.35, -2.35, 1.5, -1.5][i], r = 165; unit.home = {x:clamp(player.x + Math.cos(a) * r, 30, width - 30), y:clamp(player.y + Math.sin(a) * r, 30, height - 30)};
  return true;
}
function csapatTempo(unit, p, speed) { // nem marad le tőled: követés közben felveszi a te sebességedet
  if (!csapatTag(p) || unit.combatTarget || unit.loot || csapatMod(p) !== 'kovet' && csapatMod(p) !== 'ved' && csapatMod(p) !== 'bekes') return speed;
  return Math.max(speed, shipSpeed() * (distance(unit, player) > 500 ? 1.3 : 1.02));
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
  if (p.dead > 0) return 'javítják · ' + Math.ceil(p.dead) + ' mp'; const u = csapatHajo(p), mod = csapatMod(p);
  if (!u) return mod === 'javit' ? (p.sector === factionHome(p.faction) ? 'javíttat' : 'hazamegy javítani') : p.sector === sector ? 'érkezik' : csapatZart() || mod === 'var' ? 'vár: ' + maps[p.sector].name : 'úton · ' + aiHops(p.sector, sector) + ' ugrás';
  return u.combatTarget?.hp > 0 ? 'harcol' : csapat.gyogyit?.p === p ? 'gyógyít téged' : u.loot ? 'gyűjt' : csapatModok[mod];
}
function csapatParancs(mod, kik = csapatTagok()) {
  for (const p of kik) { csapat.mod[p.id] = mod; const u = csapatHajo(p); if (u) { u.thinkIn = 0; u.loot = null; if (mod === 'var') u.home = {x:u.x, y:u.y}; if (mod === 'bekes' || mod === 'var') u.combatTarget = null; } }
  if (mod === 'bekes' || mod === 'var' || mod === 'kovet') csapat.cel = null; csapatPanel(true);
}
function csapatTamad(cel) { if (cel?.isMira) cel = cel.owner; if (!cel || !(cel.hp > 0) || isAlly(cel)) return false; csapat.cel = cel; for (const p of csapatTagok()) { if (csapatMod(p) !== 'javit') csapat.mod[p.id] = 'kovet'; const u = csapatHajo(p); if (u) u.thinkIn = 0; } csapatPanel(true); return true; }
function csapatPanel(most) {
  const n = $('csapat'); if (!n || !most && performance.now() < csapat.ido) return; csapat.ido = performance.now() + 250;
  const tagok = csapatTagok(), hiv = selected?.aiId !== undefined && selected.hp > 0 && aiRoster?.[selected.aiId], hivhat = hiv && !csapatMiertNem(hiv) ? hiv : null;
  const alap = tagok.map(p => p.id).join() + '|' + (hivhat?.id ?? ''); n.hidden = !tagok.length && !hivhat;
  if (alap !== csapat.rajz) {
    csapat.rajz = alap; n.replaceChildren(); const el = (tag, cls, txt, to = n) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; if (tag === 'button') e.type = 'button'; to.append(e); return e; };
    if (tagok.length) {
      el('h3', '', 'Csapat ' + (tagok.length + 1) + '/' + (csapatMax + 1)).title = 'A jutalom megosztása: te ' + Math.round(csapatResz[tagok.length][0] * 100) + '%, társanként ' + Math.round(csapatResz[tagok.length][1] * 100) + '%';
      for (const p of tagok) {
        const row = el('div', 'tag'); row.dataset.id = p.id; const b = el('button', 'nev', '', row); el('b', '', p.name, b); el('small', '', '', b); el('i', 'pajzs', '', b); el('i', 'elet', '', b); b.title = 'Kijelölés (például javító töltethez)';
        b.addEventListener('click', () => { const u = csapatHajo(p); if (u) { selected = u; autoFire = false; refreshSlots(); } else notify(p.name + ': ' + csapatAllapot(p)); });
        const x = el('button', 'ki', '×', row); x.title = p.name + ' elküldése a csapatból'; x.setAttribute('aria-label', x.title); x.addEventListener('click', () => { csapatLe(p); csapatSzol(p, ['Rendben, köszi a közös repülést!', 'Oké, szólj, ha kellek!'], 'ki' + p.id, 1); });
      }
      const sor = el('div', 'parancs');
      for (const [m, txt, cim] of [['kovet', 'Kövess', 'Melletted repülnek, és azt lövik, amit te'], ['tamad', 'Támadd', 'A kijelölt ellenfélre támadnak'], ['ved', 'Védj', 'Csak azt lövik, aki téged vagy őket támadja'], ['gyujt', 'Gyűjts', 'Zsákmányt szednek a közeledben'], ['vadasz', 'Vadássz', 'Maguktól lövik a szörnyeket a közeledben'], ['var', 'Várj', 'Ott maradnak, ahol vannak']]) {
        const b = el('button', '', txt, sor); b.dataset.mod = m; b.title = cim; b.addEventListener('click', () => { if (m === 'tamad') { if (!csapatTamad(selected)) { notify('Jelölj ki egy ellenfelet, amit támadjanak'); return; } } else csapatParancs(m); const p = csapatItt()[0]; if (p) csapatSzol(p, ['Vettem!', 'Rendben!', 'Értettem, vezér!'], 'gomb', 4); });
      }
    }
    if (hivhat) { const b = el('button', 'hiv', '+ ' + hivhat.name + ' a csapatba'); b.addEventListener('click', () => { if (csapatFel(hivhat)) csapatSzol(hivhat, ['Benne vagyok, mehetünk!', 'Jövök, vezess!', 'Szívesen, repüljünk!'], 'be' + hivhat.id, 1); }); }
  }
  for (const row of n.querySelectorAll('.tag')) { const p = aiRoster[row.dataset.id], u = csapatHajo(p), h = p.dead > 0 ? 0 : u ? u.hp / u.maxHp : p.h, s = p.dead > 0 ? 0 : u ? u.shield / Math.max(1, u.maxShield) : p.s, txt = aiLevel(p) + '. szint · ' + csapatAllapot(p), sm = row.querySelector('small'); if (sm.textContent !== txt) sm.textContent = txt; row.querySelector('.elet').style.setProperty('--v', clamp(h, 0, 1)); row.querySelector('.pajzs').style.setProperty('--v', clamp(s, 0, 1)); row.classList.toggle('kijelolt', Boolean(u) && u === selected); }
  const modok = new Set(tagok.map(csapatMod)); for (const b of n.querySelectorAll('.parancs button')) b.classList.toggle('on', b.dataset.mod === 'tamad' ? Boolean(csapat.cel) : !csapat.cel && modok.size === 1 && modok.has(b.dataset.mod));
}
{ const n = document.createElement('section'); n.id = 'csapat'; n.hidden = true; n.setAttribute('aria-label', 'Csapat'); document.querySelector('main').append(n); }
setInterval(() => { if (mode === 'play' && aiRoster) csapatPanel(); }, 300);
