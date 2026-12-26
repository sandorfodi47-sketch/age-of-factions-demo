// ===== Gépi pilóták felszerelése: drónok, M.I.R.A., pajzs, páncél (Sanyi 2026-12-23) =====
// Kinek több, kinek kevesebb: a pilóta azonosítójából és szintjéből számoljuk, így mindig ugyanaz marad,
// és a pilóta fejlődésével együtt nő. Nem kerül a mentésbe.
// Csak álló alakzatok: ezeknél a drónok helyét elég egyszer kiszámolni.
const aiFormations = ['alap', 'pajzsgyuru', 'landzsa', 'kettosek', 'aknaveto', 'kristalyracs', 'csillag', 'harapofogo', 'ekszarny', 'ejlepke', 'ollos', 'denever', 'vedoburok', 'veteran', 'kupola', 'palya', 'pillango', 'harang'];
const aiDroneBonus = .015; // drónonként ennyi sebzés és pajzs
function aiDice(id, salt) { let h = Math.imul((id + 1) * 2654435761 ^ salt * 1597334677, 3812015801); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
function aiGear(p, level, type) {
  const r = salt => aiDice(p.id, salt), extra = p.tier === 'champion' ? 4 : p.tier === 'strong' ? 2 : 0, normal = !extra;
  const n = clamp(Math.round(extra + level * (.1 + .3 * r(1))), 0, maxDrones);
  const lvl = clamp(1 + Math.floor(level / 5 + r(2)), 1, droneMaxLevel), lampas = Math.min(1, level / 25);
  // ugyanaz a szabály, mint nálad: legfeljebb 8 Pille/Lámpás, a 9. Dongó, a 10. Mennykő
  const drones = Array.from({length:n}, (_, i) => ({type:i === 8 ? 'dongo' : i === 9 ? 'mennyko' : (Math.floor(i / 2) + .5) * 2 / Math.min(8, n) <= lampas ? 'lampas' : 'pille', level:lvl}));
  const has = (salt, chance) => !normal && extra === 4 || r(salt) < chance;
  const mira = has(3, normal ? (level < 3 ? 0 : .35 + level * .01) : .75) ? clamp(Math.round(level / 4 + r(4) * 2 + extra / 2), 1, petMaxLevel) : 0;
  const tier = clamp(Math.floor(level / 10 + r(5) * 1.5 + extra / 4), 0, 5), slots = (models[type]?.level ?? 1) + 5;
  const plates = has(6, normal ? .5 + level * .005 : .8) ? Math.max(1, Math.round(slots * (.4 + .6 * r(7)))) : 0;
  const mod = plates && has(8, .5) ? tier + 1 : 0;
  return {drones, formation:n < 4 ? 'alap' : aiFormations[Math.floor(r(9) * aiFormations.length)], mira, plates, slots, tier, mod, shield:.7 + .6 * r(10)};
}
// a kész hajóra ráteszi a felszerelést
function aiEquip(unit, p, level) {
  const g = unit.gear = aiGear(p, level, unit.type), bonus = 1 + g.drones.length * aiDroneBonus;
  unit.hit *= bonus; unit.unitHit *= bonus;
  unit.shield = unit.maxShield = Math.round(unit.maxShield * g.shield * bonus);
  unit.armor = g.plates * plateTiers[g.tier].v; unit.armorMax = g.plates ? g.slots * plateTiers[g.tier].v : 0;
  unit.armorCut = g.mod ? armorModPct[g.mod - 1] : 0;
  if (g.mira) { const hp = Math.round(unit.maxHp * .6), sh = Math.round(unit.maxShield * .4);
    unit.mira = {x:unit.x - 60, y:unit.y + 40, angle:0, level:g.mira, hp, maxHp:hp, shield:sh, maxShield:sh, cool:1 + Math.random(), flash:0, hitAt:-99, v:0, down:0, armorMax:miraArmor(hp, g.mod), armor:miraArmor(hp, g.mod),
      show:{laser:true, shield:g.mira >= 3, drive:g.mira >= 5, armor:g.mod > 0}}; }
  return unit;
}
// A M.I.R.A. önálló célpont (Sanyi 2026-12-25): rákattintva kijelölhető és lőhető, és a M.I.R.A.-k egymásra is lőnek.
function miraCel(unit, m) {
  if (m.owner === unit) return;
  Object.defineProperties(m, {owner:{value:unit, configurable:true}, faction:{get:() => unit.faction, configurable:true}});
  m.isMira = true; m.type = 'mira'; m.name ||= aiMiraName(unit);
}
function miraEl(m) { return Boolean(m && m.hp > 0 && !(m.down > 0) && m.owner?.hp > 0); }
function miraKozel(at, r) { return targets.filter(u => u.mira).map(u => (miraCel(u, u.mira), u.mira)).filter(m => miraEl(m) && distance(m, at) <= r); } // kattintáshoz
// kijelölve csak addig marad, amíg ő és a gazdája is itt van
function miraKijelolt() { if (selected?.isMira && !(miraEl(selected) && targets.includes(selected.owner))) { selected = null; if (autoFire) { autoFire = false; refreshSlots(); } } }
// mire lőjön: a gazdája célpontjára, vagy annak a M.I.R.A.-jára; arra, amelyik őt lövi, mindig visszalő
function miraCelpont(m, foe) {
  const other = foe === player ? pet.on && pet.hp > 0 ? pet : null : miraEl(foe.mira) ? foe.mira : null;
  if (elapsed > (m.parbajIg || 0)) { m.parbajIg = elapsed + 3 + Math.random() * 3; m.parbaj = Math.random() < .5; }
  return other && (m.parbaj || m.hurtBy === other && elapsed - m.hitAt < 4) ? other : foe;
}
function aiGearStep(unit, dt) {
  if (unit.aiId !== undefined) { // gépi pilóta: a játékos szabálya (13 pajzs/mp 3,3 mp nyugalom után; saját anyahajónál +45 pajzs és +12 élet; a lemezt venni kell)
    const base = maps[sector].base, calm = elapsed - (unit.hitAt ?? -99) > 3.3;
    if (calm) unit.shield = Math.min(unit.maxShield, unit.shield + 13 * dt);
    if (base && base.faction === unit.faction && distance(unit, base) < baseRange) { unit.shield = Math.min(unit.maxShield, unit.shield + 45 * dt); unit.hp = Math.min(unit.maxHp, unit.hp + 12 * dt); }
  } else {
  // a pajzs magától visszatölt, ha 4 mp-ig nem éri találat; a páncél nem, azt csak a saját bázison javítják
  if (unit.maxShield && elapsed - (unit.hitAt ?? -99) > 4) unit.shield = Math.min(unit.maxShield, unit.shield + unit.maxShield * .03 * dt);
  const base = maps[sector].base;
  if (unit.armor < unit.armorMax && base && base.faction === unit.faction && distance(unit, base) < 560 && elapsed - (unit.hitAt ?? -99) > 4)
    unit.armor = Math.min(unit.armorMax, unit.armor + unit.armorMax * .05 * dt);
  }
  const m = unit.mira; if (!m) return; miraCel(unit, m); if (m.frozen > 0) { m.frozen -= dt; return; }
  if (m.down > 0) { m.down -= dt; const P = aiRoster?.[unit.aiId], ar = P?.pet ? 1000 + P.pet.level * 1500 : 0; if (m.down <= 0 && !unit.combatTarget && (P?.g ?? 0) >= ar) { if (P?.pet) { P.g -= ar; delete P.pet.dead; } m.down = 0; /* a javítás ára ugyanaz, mint neked (petRepairCost) */ m.hp = m.maxHp; m.shield = m.maxShield; m.armor = m.armorMax; m.x = unit.x; m.y = unit.y; } else m.down = Math.max(.01, m.down); return; }
  const foe = unit.combatTarget?.hp > 0 && !(unit.combatTarget === player && playerCloak) ? unit.combatTarget : null;
  const cel = foe && miraCelpont(m, foe);
  const grab = !foe && unit.loot && drops.includes(unit.loot) && distance(m, unit.loot) < 260 ? unit.loot : null;
  const goal = grab || {x:unit.x - 82, y:unit.y - 34}, gap = distance(m, goal), a = bearing(m, goal);
  if (gap > 1600) { m.x = goal.x; m.y = goal.y; m.v = 0; }
  else { const want = gap < 3 ? 0 : Math.min(grab ? 160 : 260, gap * 1.4); m.v += clamp(want - m.v, -300 * dt, 240 * dt);
    const step = Math.min(gap, m.v * dt); m.x += Math.cos(a) * step; m.y += Math.sin(a) * step; }
  if (grab && distance(m, grab) < 22) aiTakeLoot(unit);
  const want = foe ? bearing(m, cel) : gap > 20 ? a : unit.angle, turn = Math.atan2(Math.sin(want - m.angle), Math.cos(want - m.angle));
  m.angle += clamp(turn, -6 * dt, 6 * dt); m.flash = Math.max(0, m.flash - dt); m.cool -= dt;
  if (elapsed - m.hitAt > 4) m.shield = Math.min(m.maxShield, m.shield + m.maxShield * .08 * dt);
  miraArmorRegen(m, m.armorMax || 0, dt);
  m.szerelo ??= clamp(Math.floor(unit.level / 12) + (aiDice(unit.aiId ?? 7, 31) < .5 ? 1 : 0), 0, 4) || 0; // a pilóták M.I.R.A.-ját is javítja szerelő: minél nagyobb a szint, annál jobb
  miraJavit(m, miraBots[m.szerelo], m.maxHp, !foe && !unit.loot, dt);
  const own = unit.kit; // gépi pilótánál a beletett lézer számít, fél mp-enként, mint a tiédnél
  if (foe && (!own || own.petA) && m.cool <= 0 && distance(m, cel) < (own ? 650 : detectionRadius(unit) + 60)) {
    m.cool = own ? .5 : 1.4 + Math.random() * .5;
    const aim = bearing(m, cel); // kb. a hajó sebzésének negyede
    fire(m, aim, foe === player, cel, own ? (foe === player || foe.faction !== undefined ? own.petP : own.petA) : (foe === player ? unit.hit ?? 12 : unit.unitHit ?? 1.4) * .25 * (1 + Math.floor(m.level / 2) * .02), '#7dffd0');
    const shot = shots[shots.length - 1]; shot.from = unit; shot.mira = m; if (shot.hostile) shot.attacker = unit;
    shot.aimed = true; shot.life = 1; shot.vx = Math.cos(aim) * 780; shot.vy = Math.sin(aim) * 780;
  }
}
// a gazdájának szánt lövés útközben a M.I.R.A.-t is eltalálhatja, ahogy a tiédet is (rakéta és gyógyítás nem)
// ha ő maga a célpont, minden lövés fogja: a rakéta, a pajzsszívó és a gyógyító is
function aiMiraHit(shot, unit) {
  const m = unit.mira, direkt = shot.target === m; if (!m || m.down > 0 || !direkt && (shot.rocket || shot.heal || shot.drain) || distance(shot, m) > (m.shield > 0 ? 24 : 17)) return false;
  shot.life = 0;
  if (shot.heal) { healHit(m, shot.heal); return true; }
  if (shot.rocket) rocketHit(m, shot);
  const szivas = shot.drain ? shot.damage : shot.leech || 0, vitt = Math.min(m.shield, szivas);
  if (vitt > 0) { m.shield -= vitt; drainTo(shot.from?.isMira ? unit : shot.from, vitt); }
  m.hurtBy = shot.mira || null; miraSeb(m, shot.drain ? 0 : shot.damage ?? 1, shot.credit, shot.from, shot.pierce);
  burst(shot.x, shot.y, m.shield > 0 ? '#8bbfff' : '#ff766f', 5);
  return true;
}
// a M.I.R.A. sebződése: a pajzs a felét fogja, utána a páncél, végül az élet; a gazdája védi, vagyis visszatámad
function miraSeb(m, damage, enyem, kitol, atut) {
  const unit = m.owner; if (!miraEl(m)) return;
  m.hitAt = elapsed; m.flash = .2;
  if (enyem) { piacBun(player, unit); if (unit.aiId !== undefined) unit.hurtBy = player; if (!isAlly(unit)) { unit.combatTarget = player; unit.provoked = elapsed + 15; } }
  else if (kitol?.aiId !== undefined && kitol !== unit) { piacBun(kitol, unit); if (unit.aiId !== undefined) unit.hurtBy = kitol; }
  const dmg = damage * (1 - unit.armorCut), took = atut ? 0 : Math.min(m.shield, dmg * .5); m.shield -= took; m.hp = Math.max(0, m.hp - miraArmorHit(m, dmg - took));
  if (m.hp) return;
  m.down = 30; if (aiRoster?.[unit.aiId]?.pet) aiRoster[unit.aiId].pet.dead = 1; burst(m.x, m.y, '#ffb378', 26); snd('robban', m); if (enyem) notify('Lelőtted ' + (unit.title || unit.name) + ' M.I.R.A.-ját');
  miraKijelolt();
}
// a páncél a pajzs után fog; visszaadja, mennyi sebzés megy tovább az életre
function aiArmorHit(unit, damage) { if (!(unit.armor > 0) || !(damage > 0)) return damage; const took = Math.min(unit.armor, damage); unit.armor -= took; return damage - took; }
function aiGearText(unit) { const g = unit.gear; if (!g) return ''; return (g.drones.length ? ' · ' + g.drones.length + ' drón' : '') + (g.mira ? ' · M.I.R.A. ' + g.mira + (unit.mira?.down > 0 ? ' (lelőve)' : '') : ''); }
// Tömegben (2026-12-25, sok FPS-t vitt a 400 külön rajzolt drón): a rajok három közös lapra kerülnek, képkockánként egy lap frissül,
// a pályára pilótánként egyetlen kép megy. A lap a képernyő valódi képpontjaival készül, ezért ugyanolyan éles.
const RAJ = 384, rajLapok = [0, 1, 2].map(() => ({cells:new Map(), k:0, g:null})); let rajKocka = 0, rajMegy = false;
function rajElokeszit(units) { // a hajók rajzolása előtt, egyszer képkockánként
  rajMegy = units.length >= 12 && units.length <= 72; if (!rajMegy) return;
  const n = rajKocka++ % 3, lap = rajLapok[n], k = ctx.getTransform().a;
  if (!lap.g) { lap.cv = document.createElement('canvas'); lap.cv.width = RAJ * 6; lap.cv.height = RAJ * 4; lap.g = lap.cv.getContext('2d'); lap.g.rajLap = true; }
  const g = lap.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lap.cv.width, lap.cv.height); lap.cells.clear(); lap.k = k;
  let i = 0;
  for (const u of units) {
    if (u.aiId % 3 !== n || i >= 24) continue;
    if (((u.dronReach || 0) / Math.max(.4, Math.cos(viewTilt())) + 24) * k > RAJ / 2) continue; // ami nem férne a cellába, az külön rajzolódik
    const cx = (i % 6 + .5) * RAJ, cy = (Math.floor(i / 6) + .5) * RAJ; i++;
    g.setTransform(k, 0, 0, k, cx - u.x * k, cy - u.y * k); drawAiDrones(u, g); lap.cells.set(u, [cx - RAJ / 2, cy - RAJ / 2]);
  }
}
function rajKep(unit) { // igaz, ha a raj kész képe kirajzolódott
  const lap = rajMegy && rajLapok[unit.aiId % 3], c = lap && lap.k === ctx.getTransform().a && lap.cells.get(unit); if (!c) return false;
  const w = RAJ / lap.k, r = Math.min(RAJ / 2, Math.ceil(((unit.dronReach || 0) / Math.max(.4, Math.cos(viewTilt())) + 24) * lap.k)), o = RAJ / 2 - r, d = r / lap.k;
  ctx.drawImage(lap.cv, c[0] + o, c[1] + o, r * 2, r * 2, unit.x - d, unit.y - d, d * 2, d * 2); return true;
}
function drawAiDrones(unit, surface) {
  const g = unit.gear; if (!g?.drones.length) return; if (surface === ctx && rajKep(unit)) return;
  const size = models[unit.type]?.size || 1;
  g.spots ||= formationSpots(g.formation, g.drones.length, (30 * size + 16) * .6);
  drawDroneSwarm(unit, surface, g.drones, () => g.spots, g.turn ||= {a:null, t:0, s:1}, true);
}
// a gépi pilóták is elnevezik a M.I.R.A.-jukat (Sanyi 2026-12-25): 1–9 karakter, pilótánként mindig ugyanaz
const aiMiraNames = 'Szikra Bogár Tücsök Morzsa Pötty Csavar Rozsda Villám Zizi Bika Kavics Mázli Sólyom Fürge Árnyék Pixel Bitang Huncut Zsömle Tappancs Mirmur Kormos Hópihe Parázs Karom Vakond Borsó Dió Mogyoró Szellő Cirmos Tüsök Rakonc Bodza Nyíl Fogas Dongó Sün Rigócska Kacsa Mák Paprika Retek Gombóc Lángos Pogácsa Kakaó Szafír Topáz Ónix Króm Titi Bolygó Kométa Nova-7 Omega Delta Orion Vega Lyra Zeta R-2 K-9 X-14 MM-3 Turbó Fecske Bagoly Hiúz Farkas Medve Róka Vidra Borz Csóka Varjú Szúnyog Darázs Pók Hangya Tigris Puma Cápa Delfin Manó Kobold Goblin Törpe Lord Báró Herceg Kapitány Bandi Pisti Lajcsi Jenő Béla Gizi Manci Zsuzsi Rozi'.split(' ');
function aiMiraName(unit) { let n = unit.aiId; if (n === undefined) { n = 0; for (const c of String(unit.name)) n = n * 31 + c.codePointAt(0) >>> 0; } return aiMiraNames[(n * 37 + 11) % aiMiraNames.length]; }
function drawAiMira(unit, surface) {
  const m = unit.mira; if (!m || m.down > 0) return; miraCel(unit, m);
  drawPetBody(surface, m, m.level, '', m.show, m.maxShield, m.maxHp); drawPetName(surface, m, m.level, m.name ||= aiMiraName(unit), '#d5e2ee'); if (m === selected) ring(m.x, m.y, 26, '#5dff9a'); drawMiraBot(surface, m, m.szerelo); // Sanyi 2026-12-25: mások M.I.R.A.-ján is mindig látszik az élet, a páncél és a pajzs
}
