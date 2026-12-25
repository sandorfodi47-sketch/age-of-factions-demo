// ===== Páncél (Sanyi 2026-12-17) =====
// Harmadik réteg a pajzs és az élet között: előbb a pajzs fogy, aztán a páncél, végül az élet.
// A páncél páncéllemezekből áll. A lemezek kopnak, és ha elfogynak, újat kell venni (Bolt → Páncél).
// - 1 lemez = 10 × érték páncélpont: szürke 10, zöld 12, kék 14, lila 16, piros 18, arany 20.
// - Egy hajóra annyi lemez fér, mint a hajó szintje + 5.
// - Lemezláda: minden fokozatból 3 és 6 darabos. A 3-as = 3 × darabár, a 6-os kb. 5%-kal olcsóbb.
// - Páncélmodul (Fejlett páncél I–VI): hajónként 1, %-os sebzéscsökkentést ad, amíg van páncél.
const plateTiers = [{v:10, price:100}, {v:12, price:150}, {v:14, price:200}, {v:16, price:250}, {v:18, price:300}, {v:20, price:350},
  // 6–8: prémium (Ft) lemezek; maguktól nem kerülnek fel, mert elkopnak
  {v:19, name:'Salakpajzs', prem:'napvihar_plate', text:'rakétasebzés −1%'}, {v:22, name:'Rétegvért', prem:'orbastya_plate'}, {v:20, name:'Hártyavért', prem:'sarkifeny_plate', text:'sugárzás −2%'}];
const armorModPct = [.005, .01, .015, .02, .025, .03, .025, .035, .02];
const premMods = [null, null, null, null, null, null, {name:'Hőelvezető', prem:'napvihar_armor', text:'páncéllal +3% lézersebzés'}, {name:'Vármag', prem:'orbastya_armor'}, {name:'Fázisváltó', prem:'sarkifeny_armor', text:'páncéllal +2% sebesség'}];
function plateOn(i) { return shipArmor().plates[i] > 0; }
function modOn(i) { return shipArmor().mod === i + 1 && armorPoints() > 0; }
const armorModPrice = [2000, 5000, 12000, 25000, 50000, 100000];
const armorRoman = ['I', 'II', 'III', 'IV', 'V', 'VI'];
for (let i = 0; i < 6; i++) {
  iconPng['armormod' + (i + 1)] = 'fejlett-pancel-' + armorRoman[i].toLowerCase();
  iconPng['platebox' + (i + 1) + '_3'] = 'lemezlada-' + (i + 1) + '-3db';
  iconPng['platebox' + (i + 1) + '_6'] = 'lemezlada-' + (i + 1) + '-6db';
}
function armorState() {
  const a = profile.armor ||= {};
  a.plates ||= [0, 0, 0, 0, 0, 0]; a.mods ||= [0, 0, 0, 0, 0, 0]; a.ships ||= {};
  while (a.plates.length < 9) a.plates.push(0); while (a.mods.length < 9) a.mods.push(0);
  return a;
}
function shipArmor(type = hull) { const s = armorState().ships[type] ||= {plates:[0, 0, 0, 0, 0, 0], wear:0, mod:0}; while (s.plates.length < 9) s.plates.push(0); return s; }
function plateSlots(type = hull) { return (models[type]?.level ?? 1) + 5; }
function platesOn(type = hull) { return shipArmor(type).plates.reduce((s, n) => s + n, 0); }
function platePoints(type = hull) { return shipArmor(type).plates.reduce((t, n, i) => t + n * plateTiers[i].v, 0); }
// páncélbónusz (drón design): minden lemez ennyivel többet bír
function armorMul() { return formation().armor; }
function armorPoints(type = hull) { return Math.max(0, Math.round((platePoints(type) - shipArmor(type).wear) * armorMul())); }
// a sáv teljes hossza: a hely tele a most fent lévő lemezek átlagával (üresen szürkével számolva)
function armorMax(type = hull) { const n = platesOn(type); return Math.round(plateSlots(type) * (n ? platePoints(type) / n : plateTiers[0].v) * armorMul()); }
function armorReduce(type = hull) { const m = shipArmor(type).mod; return m && armorPoints(type) > 0 ? armorModPct[m - 1] * pieceBest('A' + (m - 1)) : 0; }
function modsFree(i) { const a = armorState(); return a.mods[i] - Object.values(a.ships).filter(s => s.mod === i + 1).length - (profile.pet?.armorMod === i + 1 ? 1 : 0); }
let armorDirty = false;
// a páncélra jutó sebzés: a lemezek közül előbb a gyengébbek kopnak el. Visszaadja, mennyi megy tovább az életre.
function armorHit(dmg) {
  if (!(dmg > 0)) return 0;
  const s = shipArmor(), mul = armorMul();
  let left = dmg / mul;
  while (left > 0) {
    const i = s.plates.findIndex(n => n > 0); if (i < 0) break;
    const room = plateTiers[i].v - s.wear;
    if (left < room) { s.wear += left; left = 0; } else { left -= room; s.wear = 0; s.plates[i]--; }
  }
  armorDirty = true;
  return left * mul;
}
// üres lemezhelyek feltöltése a Raktárból, a legerősebb lemezekkel kezdve
// want: ennyi lemezt akar a játékos a hajón (amit ő levett, az nem kerül vissza magától, csak a harcban elkopott; Sanyi 2026-12-25)
function plateWant(type = hull) { return Math.min(plateSlots(type), shipArmor(type).want ?? plateSlots(type)); }
function armorRefill(type = hull, kezi = false) {
  const a = armorState(), s = shipArmor(type); let put = 0; if (kezi) { delete s.want; s.pmod = true; }
  for (let i = 5; i >= 0; i--) while (platesOn(type) < plateWant(type) && a.plates[i] > 0) { a.plates[i]--; s.plates[i]++; put++; }
  if (put) armorDirty = true;
  return put;
}
function armorStrip(type = hull) { const a = armorState(), s = shipArmor(type); let back = 0;
  // a kopott lemez nem jár vissza
  if (s.wear > 0) { const i = s.plates.findIndex(n => n > 0); if (i >= 0) { s.plates[i]--; } s.wear = 0; }
  s.plates.forEach((n, i) => { a.plates[i] += n; back += n; s.plates[i] = 0; }); s.want = 0; s.pmod = true; armorDirty = true; return back; }
// zsákmányládákból ritkán 1–2 lemez esik, véletlen fokozattal (a gyengébb a gyakoribb)
const _collectLootNoArmor = collectLoot;
collectLoot = function (drop) {
  const kept = _collectLootNoArmor(drop);
  if (!kept && !drop.plateRolled && (drop.box || drop.bonus || drop.chest || drop.hunter || drop.event)) {
    drop.plateRolled = true;
    if (Math.random() < .05) {
      const r = Math.random() * 100, w = [50, 25, 13, 7, 4, 1]; let t = 0, acc = 0;
      for (; t < 5; t++) { acc += w[t]; if (r < acc) break; }
      const n = Math.random() < .35 ? 2 : 1;
      armorState().plates[t] += n; armorDirty = true;
      notify('+' + n + ' ' + tierNames[t].toLowerCase() + ' páncéllemez');
    }
  }
  return kept;
};
// Felszerelés lap: páncél rész a generátorhelyek után
const _buildEquipNoArmor = buildEquip;
buildEquip = function (content, text, redraw) {
  _buildEquipNoArmor(content, text, redraw);
  const after = [...content.querySelectorAll('h3')].find(h => h.textContent.startsWith('Generátorhelyek'))?.nextElementSibling;
  const box = document.createElement('div'); box.className = 'armor-equip';
  if (after) after.after(box); else content.append(box);
  const refit = canRefit() && cfgNo() !== 0, a = armorState(), s = shipArmor();
  const h = document.createElement('h3'); h.textContent = 'Páncél · ' + armorPoints() + ' / ' + armorMax() + ' · lemezek ' + platesOn() + ' / ' + plateSlots(); box.append(h);
  const line = document.createElement('div'); line.className = 'skill-row equip-row'; box.append(line);
  // a modul helye (hajónként 1)
  { const card = document.createElement('button'); card.type = 'button'; card.className = 'skill-card' + (s.mod ? ' full' : ' locked'); card.style.setProperty('--tone', s.mod ? qualityColors[Math.min(6, s.mod) - 1] : '#ffc552');
    card.innerHTML = '<i>' + svgIcon(s.mod ? premMods[s.mod - 1]?.prem || 'armormod' + s.mod : 'settings') + '</i>'; card.disabled = !refit;
    text(card, 'b', s.mod ? premMods[s.mod - 1]?.name || 'Fejlett páncél ' + armorRoman[s.mod - 1] : 'Páncélmodul helye');
    if (s.mod) { text(card, 'small', '−' + String(armorModPct[s.mod - 1] * 100).replace('.', ',') + '% sebzés, amíg van páncél · kattints a levételhez'); card.addEventListener('click', () => { s.mod = 0; saveProfile(); hud(); redraw(); }); }
    else { const own = [0, 1, 2, 3, 4, 5].filter(i => modsFree(i) > 0); text(card, 'small', own.length ? '+ a legjobb szabad modul fel' : 'nincs szabad modul · Bolt → Páncél');
      card.addEventListener('click', () => { const i = own.pop(); if (i === undefined) return notify('Nincs szabad páncélmodul · a Boltban veheted'); s.mod = i + 1; saveProfile(); hud(); redraw(); }); }
    line.append(card); }
  // a fent lévő lemezek fokozatonként
  s.plates.forEach((n, i) => { if (!n) return; const card = document.createElement('div'); card.className = 'skill-card full'; card.style.setProperty('--tone', qualityColors[Math.min(5, i)]);
    card.innerHTML = '<i>' + svgIcon(plateTiers[i].prem || 'platebox' + (i + 1) + '_3') + '</i>'; text(card, 'b', plateTiers[i].name || tierNames[i] + ' lemez'); text(card, 'em', '×' + n); text(card, 'small', plateTiers[i].v + ' páncél darabja'); line.append(card); });
  const spare = a.plates.reduce((t, n) => t + n, 0);
  const row = document.createElement('div'); row.className = 'skill-actions'; box.append(row);
  const act = (label, run, off) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !refit || off; b.addEventListener('click', () => { const msg = run(); if (msg) notify(msg); saveProfile(); hud(); redraw(); }); row.append(b); };
  act('Lemezek fel a Raktárból (' + spare + ' szabad)', () => { const n = armorRefill(hull, true); return n ? n + ' páncéllemez felszerelve' : 'Nincs szabad lemez vagy hely'; }, !spare || platesOn() >= plateSlots());
  act('Lemezek le', () => { const n = armorStrip(); return n + ' lemez vissza a Raktárba (a kopott elveszett)'; }, !platesOn());
  const tip = document.createElement('p'); tip.className = 'skill-tip';
  tip.textContent = 'A páncél a pajzs és az élet között véd. Nem töltődik vissza: a kopott lemez elfogy, újat a Boltban veszel (Páncél). Az anyahajódnál a harcban elkopott lemezek helyére magától felkerül, ami a Raktárban van.';
  box.append(tip);
};
// Bolt: Páncél rész (hívja a bolt a Kristálybolt előtt)
function armorShop(content, text, cardGrid, redraw) {
  const a = armorState();
  text(content, 'h3', 'Páncél: lemezládák (a szín a fokozat)');
  let grid = cardGrid(content);
  for (const k of [3, 6]) for (let i = 0; i < 6; i++) {
    const price = k === 3 ? 3 * plateTiers[i].price : Math.round(6 * plateTiers[i].price * .95);
    itemCard(grid, {icon:'platebox' + (i + 1) + '_' + k, name:'Lemezláda ' + armorRoman[i] + ' · ' + k + ' db', price, have:'Raktárban: ' + a.plates[i] + ' ' + tierNames[i].toLowerCase(),
      info:[['Fokozat', (i + 1) + '. · ' + tierNames[i]], ['Tartalom', k + ' páncéllemez'], ['Egy lemez', plateTiers[i].v + ' páncél'], ['Darabár', fmt(plateTiers[i].price) + ' G'], ['Kopás', 'a lemez elhasználódik, újat kell venni']],
      disabled:profile.credits < price,
      buy:() => { if (profile.credits < price) return; profile.credits -= price; a.plates[i] += k; if (canRefit()) armorRefill(); saveProfile(); notify('Lemezláda ' + armorRoman[i] + ' megvéve · +' + k + ' lemez'); redraw(); }});
  }
  text(content, 'h3', 'Páncélmodul (hajónként 1)');
  grid = cardGrid(content);
  for (let i = 0; i < 6; i++) {
    const price = armorModPrice[i];
    itemCard(grid, {single:true, icon:'armormod' + (i + 1), name:'Fejlett páncél ' + armorRoman[i], price, have:a.mods[i] || 0,
      info:[['Fokozat', (i + 1) + '. · ' + tierNames[i]], ['Sebzéscsökkentés', String(armorModPct[i] * 100).replace('.', ',') + '%, amíg van páncél'], ['Hely', 'hajónként 1, a M.I.R.A.-ra is'], ['A M.I.R.A.-n', '+' + (i + 1) * 10 + '% páncélpont (az életéhez mérve)'], ['Kopás', 'nem kopik']],
      disabled:profile.credits < price,
      buy:() => { if (profile.credits < price) return; profile.credits -= price; a.mods[i]++; const s = shipArmor(); if (!s.mod && canRefit()) s.mod = i + 1; saveProfile(); notify('Fejlett páncél ' + armorRoman[i] + ' megvéve'); redraw(); }});
  }
}
// Raktármodul: a M.I.R.A. saját rakterét növeli, egy hely van rajta (Sanyi 2026-12-25)
for (let i = 0; i < 6; i++) iconPng['holdmod' + (i + 1)] = 'raktarmodul-' + armorRoman[i].toLowerCase();
function holdMods() { const h = profile.holdMods ||= [0, 0, 0, 0, 0, 0]; return h; }
function holdFree(i) { return holdMods()[i] - (profile.pet?.holdMod === i + 1 ? 1 : 0); }
function holdShop(content, text, cardGrid, redraw) {
  text(content, 'h3', 'Raktármodul (M.I.R.A.)');
  const grid = cardGrid(content);
  for (let i = 0; i < 6; i++) {
    const price = holdModPrice[i], name = 'Raktármodul ' + armorRoman[i];
    itemCard(grid, {single:true, icon:'holdmod' + (i + 1), name, price, have:holdMods()[i],
      info:[['Fokozat', (i + 1) + '. · ' + tierNames[i]], ['Raktér', '+' + fmt(holdModAdd[i]) + ' (vele összesen ' + fmt(miraHold(i + 1)) + ')'], ['Hely', 'a M.I.R.A.-n 1'], ['Mire jó', 'amit a M.I.R.A. szed fel, a saját rakterébe kerül; a bázison magától átpakolja a hajódba'], ['Kopás', 'nem kopik']],
      disabled:profile.credits < price,
      buy:() => { if (profile.credits < price) return; profile.credits -= price; holdMods()[i]++; if (profile.pet && !profile.pet.holdMod && canRefit()) profile.pet.holdMod = i + 1; saveProfile(); notify(name + ' megvéve'); redraw(); }});
  }
}
// mentés harc közben (a páncél kopása), és feltöltés az anyahajónál
setInterval(() => {
  try {
    if (typeof mode !== 'undefined' && mode === 'play' && typeof player !== 'undefined' && player && shipArmor().var && canRefit()) confPlates();
    if (typeof mode !== 'undefined' && mode === 'play' && typeof player !== 'undefined' && player && canRefit() && platesOn() < plateSlots() && armorState().plates.some(n => n > 0)) {
      const n = armorRefill(); if (n) notify(n + ' páncéllemez felszerelve a Raktárból');
    }
    if (typeof mode !== 'undefined' && mode === 'play') { const n = petUnload(); if (n) notify('A M.I.R.A. átpakolt a hajódba: ' + fmt(n) + ' érc'); }
    if (armorDirty) { armorDirty = false; saveProfile(); }
  } catch (e) {}
}, 3000);
// ===== Szárnysegéd: 1 páncélmodul (Sanyi: a petre is lehet rakni, mint a hajóra). Lemeze nincs, ezért a modul mindig hat. =====
function petArmorReduce() { const m = profile.pet?.armorMod; return m ? armorModPct[m - 1] : 0; }
const _buildPetNoArmor = buildPet;
buildPet = function (content, text, redraw) {
  _buildPetNoArmor(content, text, redraw);
  const d = profile.pet; if (!d) return;
  const grids = content.querySelectorAll('.pet-slots'), after = grids[grids.length - 1]; if (!after) return;
  const box = document.createElement('div'); after.after(box);
  const h = document.createElement('h4'); h.className = 'pet-slot-title'; h.textContent = 'Páncélmodul · ' + (d.armorMod ? 1 : 0) + ' / 1'; box.append(h);
  const grid = document.createElement('div'); grid.className = 'pet-slots'; box.append(grid);
  const b = document.createElement('button'); b.type = 'button'; grid.append(b);
  if (d.armorMod) { b.className = 'full'; b.innerHTML = svgIcon('armormod' + d.armorMod); b.title = 'Fejlett páncél ' + armorRoman[d.armorMod - 1] + ' · −' + String(armorModPct[d.armorMod - 1] * 100).replace('.', ',') + '% sebzés · +' + fmt(petArmorMax()) + ' páncélpont · kattints a kivételhez';
    b.addEventListener('click', () => { d.armorMod = 0; delete d.armorHp; pet.armor = 0; saveProfile(); redraw(); }); }
  else { b.className = 'empty'; b.textContent = '+'; b.title = 'Üres hely · kattints és válassz';
    b.addEventListener('click', () => { 
      const a = armorState(), own = [5, 4, 3, 2, 1, 0].filter(i => modsFree(i) > 0), on = Object.entries(a.ships).filter(([, s]) => s.mod).map(([k]) => models[k]?.name).filter(Boolean);
      const none = on.length ? 'Nincs szabad páncélmodulod: ami van, az már hajón ül (' + on.slice(0, 4).join(', ') + (on.length > 4 ? '…' : '') + '). Vedd ki onnan a Szerelődokkban, vagy vegyél újat a Boltban.' : 'Még nincs páncélmodulod. A Boltban vehetsz (Fejlett páncél I–VI).';
      pickForSlot('Páncélmodul', own.map(i => ({key:i, icon:'armormod' + (i + 1), n:modsFree(i), name:'Fejlett páncél ' + armorRoman[i], text:'+' + (i + 1) * 10 + '% páncél · −' + String(armorModPct[i] * 100).replace('.', ',') + '% sebzés'})), i => { if (modsFree(i) > 0) { d.armorMod = i + 1; delete d.armorHp; pet.armor = petArmorMax(); } saveProfile(); redraw(); }, none);
    }); }
  // a Raktármodul helye a páncélmodul mellett
  const box2 = document.createElement('div'), h2 = document.createElement('h4'), grid2 = document.createElement('div'), c = document.createElement('button'), pair = document.createElement('div');
  h2.className = 'pet-slot-title'; h2.textContent = 'Raktármodul · ' + (d.holdMod ? 1 : 0) + ' / 1'; grid2.className = 'pet-slots'; c.type = 'button'; grid2.append(c); box2.append(h2, grid2); pair.className = 'pet-modok'; box.after(pair); pair.append(box, box2);
  if (d.holdMod) { c.className = 'full'; c.innerHTML = svgIcon('holdmod' + d.holdMod); c.title = 'Raktármodul ' + armorRoman[d.holdMod - 1] + ' · +' + fmt(holdModAdd[d.holdMod - 1]) + ' raktér · kattints a kivételhez';
    c.addEventListener('click', () => { d.holdMod = 0; saveProfile(); redraw(); }); }
  else { c.className = 'empty'; c.textContent = '+'; c.title = 'Üres hely · kattints és válassz';
    c.addEventListener('click', () => pickForSlot('Raktármodul', [5, 4, 3, 2, 1, 0].filter(i => holdFree(i) > 0).map(i => ({key:i, icon:'holdmod' + (i + 1), n:holdFree(i), name:'Raktármodul ' + armorRoman[i], text:'+' + fmt(holdModAdd[i]) + ' raktér'})), i => { if (holdFree(i) > 0) d.holdMod = i + 1; saveProfile(); redraw(); }, 'Még nincs raktármodulod. A Boltban vehetsz (Raktármodul I–VI).')); }
};
// ===== Prémium (Ft) vétel (Sanyi 2026-12-25): egy vétel 1 darab, a csomagokban több. A fizetés még nincs bekötve; a saját gépen (localhost) ingyen megkapod =====
const ftLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
function ftGive(id, n = 1) {
  const pi = plateTiers.findIndex(x => x.prem === id), mi = premMods.findIndex(x => x?.prem === id), li = launchers.findIndex(x => x?.prem === id);
  if (equipByKey[id]) profile.items = {...profile.items, [id]:(profile.items?.[id] || 0) + n};
  else if (pi >= 0) armorState().plates[pi] += n; else if (mi >= 0) armorState().mods[mi] += n;
  else if (li >= 0) for (let i = 0; i < n; i++) (profile.spareLaunchers ||= []).push([li, 6]);
  else if (cpuList.some(c => c.key === id && (c.prem || c.ft))) { profile.cpu = {...profile.cpu, [id]:true}; if (id === 'autopilot') cpuInstall(id, true); }
  else if (repairBots.some(b => b?.prem === id)) profile.bots = {...profile.bots, [id]:true};
  else if (droneFormations[id]?.premium) profile.formations = {...profile.formations, [id]:true};
  else return false;
  return true;
}
function ftHave(id) { // hány darab van (a hajón lévőkkel együtt)
  const pi = plateTiers.findIndex(x => x.prem === id), mi = premMods.findIndex(x => x?.prem === id), li = launchers.findIndex(x => x?.prem === id), a = armorState();
  if (equipByKey[id]) return profile.items?.[id] || 0;
  if (pi >= 0) return a.plates[pi] + Object.values(a.ships).reduce((t, s) => t + (s.plates[pi] || 0), 0);
  if (mi >= 0) return a.mods[mi]; if (li >= 0) return pieceCount('L' + li + '_6');
  return profile.cpu?.[id] || profile.bots?.[id] || profile.formations?.[id] ? 1 : 0;
}
// „minden, ami Ft-ért vehető, legyen meg nekem” és „mindenből 1 darab”: a saját gépén, mentésenként egyszer
if (ftLocal && (profile.ftMind || 0) < 2) {
  if (!profile.ftMind) { (profile.robot ||= {}).owned = true; for (const k in droneFormations) if (droneFormations[k].premium) ftGive(k); }
  for (const f of ['napvihar', 'orbastya', 'sarkifeny']) for (const k of ['laser', 'pod', 'shield', 'drive', 'cpu', 'repair', 'plate', 'armor']) ftGive(f + '_' + k);
  profile.ftMind = 2;
}
