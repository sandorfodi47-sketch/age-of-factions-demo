// ===== Gépi pilóták élete, 2. változat (Sanyi 2026-12-24) =====
// Mindenki nulláról indul, ugyanazzal, mint a játékos: Szikra, 10 000 G, kezdőkészlet, 1. szint.
// Mindenki célja a maximum. Saját pénzük, raktáruk és felszerelésük van, és maguk döntenek: hol farmolnak,
// mit szednek fel, kit támadnak, mit vesznek, mikor mennek a bosshoz.
// Ugyanazok a szabályok érvényesek rájuk, mint a játékosra: szintképlet, bolti árak, hajószintek, ölési és ládajutalom,
// lőütem, tár és újratöltés, lőszerfogyás, sebesség, 3 mp-es kapuugrás, Bosskulcs, javítás ára halál után.
const aiCsValue = 40, aiXpValue = 2;      // a döntésekhez: 1 Csillagszív ≈ 40 G, 1 tapasztalat ≈ 2 G
const aiStoreKey = () => profileKey + '-ai2'; // az új névsor külön kulcson van, a régi (-ai) érintetlenül megmarad
let aiRoster = null, aiBoss = null, aiSaveTimer = 0, aiSeenSector = null, aiMarkTimer = 0, aiClock = 0;
const aiCache = [];
function aiC(p) { return aiCache[p.id] ||= {acc:Math.random()}; }
// a `sector`-tól függő játékszabályokat (veszély, szörnyek, jutalom) a pilóta saját szektorában számoljuk
function aiIn(s, fn) { const keep = sector; sector = s; try { return fn(); } finally { sector = keep; } }

// ----- névsor, mentés -----
const aiStyles = {bekes:{name:'békés gyűjtögető', icon:'⛏', temper:.12, flee:.5, loot:1.8, hunt:0, boss:.8}, vegyes:{name:'vegyes', icon:'⚖', temper:.45, flee:.3, loot:1, hunt:.7, boss:1}, harcias:{name:'harcias', icon:'⚔', temper:.85, flee:.2, loot:.7, hunt:1.6, boss:1.25}};
function aiStyle(p) { return p.style ??= ['bekes', 'vegyes', 'harcias', 'bekes', 'vegyes'][(p.id * 7 + 3) % 5]; }
// Élpilóták (Sanyi 2026-12-26: „mind a 4 frakcióban legyen erősebben fejlődő … lehet 3-3-3-3, arányos legyen”): frakciónként ugyanannyi.
// Semmit nem kapnak ingyen: ugyanaz az ár, jutalom és felszerelés, csak jobban döntenek. Célratörően vásárolnak, kevesebbet kóvályognak, és okosabban harcolnak (aiElitHarc, aiElitVonz).
const aiElitDb = 3, aiElitek = new Set([0, 20, 40, 150].flatMap(a => Array.from({length:20}, (_, i) => a + i).filter(id => (id * 7 + 3) % 5 % 3 !== 0).slice(0, aiElitDb)));
const aiElit = p => Boolean(p) && aiElitek.has(p.id);
function aiNew(id, faction, name) {
  const stock = {}; for (const [k, n] of Object.entries(startingStock)) if (n) stock[k] = n;
  return {id, faction, name, exp:0, honor:0, battle:0, kills:0, pilotKills:0, deaths:0, boxes:0, bossRuns:0,
    g:10000, c:0, ore:[0, 0, 0], keys:{pirateKey:0, starKey:0, bossKey:0}, hull:'szikra', ships:['szikra'], items:{laser1:1, shield1:1}, drones:[], pet:null,
    plates:[0, 0], mod:0, stock, h:1, s:1, sector:factionHome(faction), from:null, goal:null, stay:0, dead:0, dock:Math.random() * 480}; // nem egyszerre szállnak fel
}
// Sanyi 2026-12-25: a pilóták még ne induljanak el: mind a saját anyahajója körül áll és vár. Indításhoz: false (a fejlődésük, pénzük, felszerelésük megmarad)
// 2026-12-26: „el akarom mindet, csak hogy kezdjen mindenki 0-val”: mind elindult, nulláról (aiNullarol)
let aiVar = false;
function aiParkSpot(p) { // két kör az anyahajó körül, a védett zónában
  const b = maps[factionHome(p.faction)].base, i = p.id >= 150 ? p.id - 150 : p.id < 60 ? p.id % 20 : 20 + (p.id - 60) % 30, out = i >= 22, n = out ? 28 : 22, a = ((out ? i - 22 : i) + (out ? .5 : 0)) / n * Math.PI * 2 - Math.PI / 2, r = out ? 690 : 560;
  return {x:b.x + Math.cos(a) * r, y:b.y + Math.sin(a) * r, angle:a};
}
function aiParkAll() { for (const p of aiRoster) { Object.assign(p, {sector:factionHome(p.faction), from:null, goal:null, war:null, dock:0, dead:0, stay:0, h:1, s:1, back:null, respawned:false}); aiC(p).heal = false; aiC(p).trip = null; } }
// egyszer, az induláskor: a régi mentésben lévő pilóták is nulláról kezdenek; az addigi állásuk félre van téve (…-ai-elott). A te mentésedhez nem nyúl
function aiNullarol() {
  const kor = profileKey + '-ai-kor'; if (localStorage.getItem(kor)) return;
  try { localStorage.setItem(profileKey + '-ai-elott', localStorage.getItem(aiStoreKey())); localStorage.setItem(kor, '1'); } catch { try { localStorage.removeItem(profileKey + '-ai-elott'); } catch {} return; } // ha nem fér el a mentés, nem nullázunk
  aiRoster = null; aiBoss = null;
}
function aiInit() {
  if (aiRoster) return;
  try { const s = JSON.parse(localStorage.getItem(aiStoreKey()) || 'null'); if (s?.v === 2 && (s.list?.length === 150 || s.list?.length === 200)) { aiRoster = s.list; aiBoss = s.boss || null; } } catch {}
  if (aiRoster) aiNullarol(); else try { localStorage.setItem(profileKey + '-ai-kor', '1'); } catch {}
  if (aiRoster) for (const p of aiRoster) { // régi mentés: ami már nincs a térképen, onnan haza
    const jo = i => maps[i] && !maps[i].kint; if (!jo(p.sector)) { p.sector = factionHome(p.faction); p.from = null; }
    if (p.goal != null && !jo(p.goal)) p.goal = null; if (p.war && !jo(p.war.to)) p.war = null; if (p.from != null && !jo(p.from)) p.from = null;
  }
  if (!aiRoster) {
    aiRoster = [];
    for (let f = 0; f < 3; f++) for (let i = 0; i < 20; i++) aiRoster.push(aiNew(f * 20 + i, f, pilotNames[f][i]));
    for (let f = 0; f < 3; f++) for (let i = 0; i < 30; i++) aiRoster.push(aiNew(60 + f * 30 + i, f, pilotNames2[f][i]));
  }
  // 4. frakció (Obszidián Rend, 50 pilóta): régi mentéshez is hozzáadódik, a többiek megmaradnak
  if (aiRoster.length === 150) for (let i = 0; i < 50; i++) aiRoster.push(aiNew(150 + i, 3, i < 20 ? pilotNames[3][i] : pilotNames2[3][i - 20]));
  if (aiVar) aiParkAll();
  aiMarks();
}
// Folyamatos mentés akadás nélkül (2026-12-25): képkockánként csak néhány pilóta íródik szöveggé, a végén egyszer kerül a tárolóba; a formátum ugyanaz
const aiRound = (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
let aiSaveJob = null;
function aiSaveStep() {
  const job = aiSaveJob; if (!job) return; if (saveLock || job.roster !== aiRoster) { aiSaveJob = null; return; }
  for (const end = Math.min(aiRoster.length, job.at + 25); job.at < end; job.at++) job.parts.push(JSON.stringify(aiRoster[job.at], aiRound));
  if (job.at < aiRoster.length) return; aiSaveJob = null;
  try { localStorage.setItem(aiStoreKey(), '{"v":2,"list":[' + job.parts.join(',') + '],"boss":' + JSON.stringify(aiBoss ?? null, aiRound) + '}'); } catch {}
}
function aiSave() { if (saveLock) return; try { localStorage.setItem(aiStoreKey(), JSON.stringify({v:2, list:aiRoster, boss:aiBoss}, (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v)); } catch {} }
// helyezés a frakción belül (1. arany, 2. ezüst, 3. bronz), a játékossal együtt: rangpontból, tehát ki kell érdemelni (legalább Pilóta rang kell hozzá)
// mark: csak a gépi pilóták sorrendje, a csatapontnál és a háborúnál számít
let aiMyPlace = 0;
// A galaxis elsője: egyetlen pilóta (vagy te), aki a Rangsor négy listájából a legtöbben első; azonos számnál a több rangpont dönt. {p: gépi pilóta vagy null = te, hol: [listák]}
let aiTop = null;
function aiTopSzamol(pts, mine) {
  const el = [{p:null, rank:mine, wealth:profile.credits + profile.crystals * aiCsValue, battle:Math.round(profile.battle || 0), exp:profile.experience || 0},
    ...aiRoster.map(p => ({p, rank:p.honor > traitorHonor ? pts.get(p) : -1, wealth:p.g + p.c * aiCsValue, battle:Math.round(p.battle), exp:Math.round(p.exp)}))].filter(e => e.rank >= 150); // áruló és kezdő nem lehet
  const nyert = new Map();
  for (const [k, nev] of [['rank', 'Rangpont'], ['wealth', 'Vagyon'], ['battle', 'Csatapont'], ['exp', 'Tapasztalat']]) { let b = null; for (const e of el) if (e[k] > 0 && (!b || e[k] > b[k])) b = e; if (b) (nyert.get(b) || nyert.set(b, []).get(b)).push(nev); }
  const [e, hol] = [...nyert].sort((a, b) => b[1].length - a[1].length || b[0].rank - a[0].rank)[0] || [];
  const volt = aiTop; aiTop = e ? {p:e.p, hol} : null;
  if (volt && aiTop && volt.p !== aiTop.p && (!volt.p || !aiTop.p)) notify(aiTop.p ? 'Már nem te vagy a galaxis elsője: ' + aiTop.p.name + ' megelőzött' : 'Te lettél a galaxis elsője!');
}
function aiMarks() {
  const mine = isTraitor() ? -1 : rankPoints(); aiMyPlace = 0;
  const pts = new Map(aiRoster.map(p => [p, aiRankPoints(p)])); // egyszer számoljuk, nem minden összehasonlításnál
  for (let f = 0; f < factions.length; f++) aiRoster.filter(p => p.faction === f).sort((a, b) => pts.get(b) - pts.get(a))
    .forEach((p, i) => { aiC(p).mark = pts.get(p) < 150 ? 0 : i === 0 ? 3 : i < 3 ? 2 : i < 8 ? 1 : 0; });
  for (const p of aiRoster) aiC(p).place = 0;
  for (let f = 0; f < factions.length; f++) {
    const list = aiRoster.filter(p => p.faction === f && p.honor > traitorHonor).map(p => ({p, n:pts.get(p)})); if (f === profile.faction) list.push({n:mine});
    list.filter(e => e.n >= 150).sort((a, b) => b.n - a.n).slice(0, 3).forEach((e, i) => { if (e.p) aiC(e.p).place = i + 1; else aiMyPlace = i + 1; });
  }
  aiTopSzamol(pts, mine);
  titleTick();
}
// drónalakzatok, amiket a gépi pilóta is megvehet: csak az, aminek minden hatása nála is számít
const aiForms = Object.keys(droneFormations).filter(k => { const f = droneFormations[k], m = Object.keys(f.mult); return m.length && (f.price || f.crystals) && f.mult.pvp !== 0 && m.every(x => ['laser', 'shield', 'hp', 'speed', 'absorb', 'npc', 'pvp', 'xp', 'honor'].includes(x)); });
function aiFormMult(key, n) { return {laser:1, shield:1, hp:1, speed:1, absorb:0, npc:1, pvp:1, xp:1, honor:1, ...(n && droneFormations[key]?.mult || {})}; }
function aiLevel(p) { // ugyanaz a szintképlet, mint a pilotLevel()
  const c = aiC(p); if (c.lvExp === p.exp) return c.lv;
  let level = 1; while (level < 98 && p.exp >= levelExperience(level + 1)) level++;
  c.lvExp = p.exp; return c.lv = level;
}
function aiRankPoints(p) { return Math.max(0, Math.floor(p.exp / 100) + Math.floor(p.honor / 10) + Math.floor(p.battle)); }
function rankIndexOf(points) { let index = 0; ranks.forEach(([, need], i) => { if (points >= need) index = i; }); return index; }
function rankNameOf(points) { return ranks[rankIndexOf(points)][0]; }

// ----- felszerelésből számolt erő: a játékos képletei (laserFactor, shieldFactor, shipSpeed, tár és újratöltés) -----
const aiGuns = equipItems.filter(e => e.kind === 'laser' && !e.heal && !e.prem).sort((a, b) => b.power * (b.alien || 1) - a.power * (a.alien || 1));
const aiShields = equipItems.filter(e => e.shield && !e.prem).sort((a, b) => b.shield - a.shield);
const aiDrives = equipItems.filter(e => e.kind === 'gen' && e.speed && !e.prem).sort((a, b) => b.speed - a.speed);
function aiTake(items, list, n) { const out = []; for (const e of list) for (let k = Math.min(items[e.key] || 0, n - out.length); k > 0; k--) out.push(e); return out; }
function aiBuild(hullKey, items, droneList, petState, plates, mod, form = 'alap') {
  const F = aiFormMult(form, droneList.length), base = models[hullKey], m = {...base, hp:Math.round(base.hp * F.hp), shield:base.shield * F.shield}, [L, G] = shipSlots(hullKey), B = laserBase(hullKey);
  const dl = [], dg = []; droneList.forEach((d, i) => { for (let k = 0; k < droneTypes[d.type].slots; k++) (i % 2 ? dg : dl).push(droneBonus(d)); });
  const petOn = petState && petState.fuel > 0;
  const guns = aiTake(items, aiGuns, L + dl.length + (petOn ? 1 : 0)), gens = aiTake(items, aiShields, G + dg.length), drives = aiTake(items, aiDrives, driveSlots(hullKey));
  const vsA = e => e.power * (e.alien || 1), vsP = e => e.pvp || e.power, petGun = petOn && guns.length > 1 ? guns.pop() : null;
  const factor = f => .3 + .7 * guns.slice(0, B).reduce((t, e) => t + f(e), 0) / (65 * B) + .7 * guns.slice(B, L).reduce((t, e) => t + f(e), 0) / (65 * 15) + .7 * guns.slice(L).reduce((t, e, i) => t + f(e) * dl[i], 0) / (65 * 15);
  const own = gens.slice(0, G).reduce((t, e) => t + e.shield, 0), extra = gens.slice(G).reduce((t, e, i) => t + e.shield * dg[i] * G / 15, 0), sum = own + extra;
  const fa = factor(vsA) * F.laser * F.npc, fp = factor(vsP) * F.laser * F.pvp, boost = (laserMagSize * m.cadence * laserBurstPace + laserReloadTime) / (laserMagSize * m.cadence);
  const shield = Math.round(m.shield * (.3 + .7 * Math.sqrt(sum / (1000 * G)))), armor = plates[0] * plateTiers[plates[1]].v;
  const petHit = petGun ? m.damage / 65 * .2 * (1 + Math.floor(petState.level / 2) * .02) : 0;
  return {type:hullKey, form, hp:m.hp, shield, absorb:clamp(F.absorb + (sum ? gens.reduce((t, e) => t + e.absorb * e.shield, 0) / gens.reduce((t, e) => t + e.shield, 0) : .5), .1, .95), armor, armorMax:plateSlots(hullKey) * plateTiers[plates[1]].v, cut:mod && armor ? armorModPct[mod - 1] : 0,
    shotA:m.damage * fa * boost, shotP:m.damage * fp * boost, dps:m.damage * fa / m.cadence + (petGun ? petHit * vsA(petGun) * 2 : 0), dpsP:m.damage * fp / m.cadence + (petGun ? petHit * vsP(petGun) * 2 : 0),
    petA:petGun ? petHit * vsA(petGun) : 0, petP:petGun ? petHit * vsP(petGun) : 0, cadence:m.cadence, ehp:m.hp + shield + armor,
    speed:(shipPace * m.speed + drives.reduce((t, e) => t + e.speed, 0)) * F.speed, cargo:Math.max(100, Math.round(base.hp * 2 / 50) * 50) + (petOn ? miraHold(petState.holdMod) : 0)};
}
function aiKit(p) { const c = aiC(p); if (!c.kit) c.kit = aiBuild(p.hull, p.items, p.drones, p.pet, p.plates, p.mod, p.form); return c.kit; }
function aiDirty(p) { const c = aiC(p); c.kit = null; c.fresh = true; }
function aiDare(p) { return .58 - aiStyles[aiStyle(p)].temper * .13; } // ekkora győzelmi eséllyel vállal harcot: a harcias az egyenlő ellenfelet is
function playerKit() { const dpsP = laserDamage({type:'szikra', faction:9}) / Math.max(.05, models[hull].cadence); return {dps:dpsP, dpsP, ehp:maxHp() + shieldCapacity() + (typeof armorPoints === 'function' ? armorPoints() : 0)}; }
// győzelmi esély: ki lövi le előbb a másikat (0–1)
function aiOdds(a, ah, b, bh) { const ta = b.ehp * bh / a.dpsP, tb = a.ehp * ah / b.dpsP; return tb / (ta + tb); }

// ----- jutalmak: ugyanaz, amit a játékos kap -----
function aiMerit(p, exp, honor) {
  const level = aiLevel(p), rank = rankIndexOf(aiRankPoints(p));
  const F = aiFormMult(p.form, p.drones.length);
  p.exp += Math.round(exp * F.xp); p.honor += Math.round(honor > 0 ? honor * F.honor : honor);
  const now = rankIndexOf(aiRankPoints(p));
  if (now > rank) p.c += 100 * now; else if (aiLevel(p) > level) p.c += 100;
}
function aiReward(p, t) { // p lelőtte t-t (a szektor szabályai szerint kell hívni: aiIn)
  const pilot = t.faction !== undefined, points = t.heavy ? 250 : 100, xp = pilot ? t.heavy ? 300 : 150 : points;
  if (pilot && t.faction === p.faction) { aiMerit(p, 0, -200); return; }
  p.kills++; p.battle += battlePoints(t); titleKillAi(p, t);
  for (const d of p.drones) { const was = droneLevel(d); d.xp += t.heavy || t.boss ? 5 : 1; if (droneLevel(d) > was) aiDirty(p); }
  if (p.pet?.fuel > 0 && p.pet.level < petMaxLevel) { p.pet.xp += points; while (p.pet.level < petMaxLevel && p.pet.xp >= petXpNeed(p.pet.level + 1)) { p.pet.level++; aiDirty(p); } }
  let [coins, star] = killReward(t, pilot); const resz = csapatOszt(p, coins, star, xp, t); coins = Math.round(coins * resz); star *= resz; // csapatban a jutalom eloszlik (csapat.js)
  if (pilot) { p.pilotKills++; aiMerit(p, xp * resz, t.heavy ? 100 : 50); } else aiMerit(p, xp * resz, t.heavy ? 3 : 1);
  p.g += coins; p.c += resz < 1 ? csapatKerek(star) : star >= 1 ? star : Math.random() < star ? 1 : 0;
}
function aiGive(p, action, n) { p.stock[action] = (p.stock[action] || 0) + n; }
function aiLoad(p) { return p.ore[0] + p.ore[1] + p.ore[2]; }
function aiSell(p) { let g = 0; p.ore.forEach((n, i) => { g += n * Math.min(orePrices[i] * 2, orePrices[i] + Math.max(0, p.honor) / oreHonorStep[i]); p.ore[i] = 0; }); p.g += Math.round(g); }
// zsákmány felvétele: a játékos ládáinak tartalma (openBonusBox, openEventBox, openChest, collectLoot). Hamis, ha nem viheti el.
function aiCollect(p, d) {
  if (d.chest && !(p.keys[chestKinds[d.chest].key] > 0)) return false;
  if (d.wisp) { p.wisp = (p.wisp || 0) + d.wisp; return true; }
  if (d.xshard) { if (!csapatTag(p)) return false; p.xshard = (p.xshard || 0) + d.xshard; return true; } // csak a csapattárs gyűjti, kérésre
  if (d.bonus) {
    const tier = Math.random() < .6 ? 0 : Math.random() < .75 ? 1 : 2, upper = danger() >= 3 ? 1.5 : 1, roll = Math.random();
    if (roll < .4) aiGive(p, randomAmmo(), Math.round([5, 10, 20][tier] * upper));
    else if (roll < .47 && p.pet) p.pet.fuel += Math.round([100, 250, 500][tier] * upper);
    else if (roll < .7) p.g += Math.round([100, 250, 500][tier] * upper);
    else if (roll < .95) p.c += Math.round([10, 25, 50][tier] * upper);
  } else if (d.event) {
    p.g += Math.round(500 + Math.random() * 1500);
    if (Math.random() < .5) p.c += 25 + Math.round(Math.random() * 75);
    if (Math.random() < .5) aiGive(p, randomAmmo(), 20 + Math.round(Math.random() * 30));
    if (Math.random() < .1) p.keys.pirateKey++;
    if (Math.random() < .04) p.keys.starKey++;
  } else if (d.chest) {
    const kind = chestKinds[d.chest], big = d.chest === 'star' ? 2.5 : 1, n = (a, b) => Math.round((a + Math.random() * (b - a)) * big);
    p.keys[kind.key]--;
    for (let i = 0; i < kind.picks; i++) { const r = Math.floor(Math.random() * 10); if (r === 0) aiGive(p, randomAmmo(), n(50, 150)); else if (r === 1) aiGive(p, 'rocket', n(10, 30)); else if (r === 5) p.c += n(50, 200); else if (r === 6) p.g += n(2000, 8000); }
  } else if (d.hunter) { p.c += 5 + Math.floor(Math.random() * 11) + danger() * 2; aiGive(p, 'pvp', 50 + Math.floor(Math.random() * 101)); }
  else {
    const free = aiKit(p).cargo - aiLoad(p), n = Math.min(free, d.amount || 0);
    if (n <= 0 && !d.box) return false;
    if (n > 0) p.ore[d.mineral ?? maps[sector].mineral ?? 0] += n;
    if (d.box) {
      const a = ['pulse', 'ion', 'rocket', 'bomb', 'mine', 'repair'][Math.floor(Math.random() * 6)]; aiGive(p, a, ['ion', 'pulse'].includes(a) ? 12 : 2);
      p.g += 200 + danger() * 100; if (Math.random() < .08) p.c += 10;
    }
  }
  if (!d.xenit) p.boxes++;
  if (aiLoad(p) > aiKit(p).cargo * .8) aiSell(p); // a bolt és az eladás a játékosnak is bárhonnan elérhető
  return true;
}
function aiDropWorth(p, d) {
  if (d.wisp) return 90 * d.wisp;
  if (d.xshard || d.amount === 0 && !d.box && !d.bonus && !d.event && !d.chest && !d.hunter) return 0;
  if (d.chest) return p.keys[chestKinds[d.chest].key] > 0 ? 6000 : 0;
  return d.event ? 2600 : d.hunter ? 2000 : d.bonus ? 450 : d.box ? 500 : (d.amount || 0) * 9;
}

// ----- bolt: maguk döntik el, mire költenek -----
const aiShipKeys = () => aiShipKeys.list ||= Object.keys(models).filter(k => { const m = models[k]; return m.hp && (m.price || m.crystals) && !m.admin && !m.eventShip && !m.eventBeast && m.level !== undefined && slotTable[k]; });
function aiWorth(k) { return .5 * Math.log(k.dps) + .6 * Math.log(k.ehp) + .5 * Math.log(1 / (620 / k.speed + 60 / k.dps)); }
function aiShop(p) {
  const saving = p.saveKey && !p.keys.bossKey;
  for (let round = 0; round < 14; round++) {
    const like = k => aiWorth(k) + (aiElit(p) ? .1 : .7) * aiDice(p.id, 100 + aiShipKeys().indexOf(k.type)) + (aiForms.includes(k.form) ? .2 * aiDice(p.id, 400 + aiForms.indexOf(k.form)) : 0), base = like(aiKit(p)), level = aiLevel(p), opts = [];
    const add = (name, g, c, make, buy) => { const gain = like(make()) - base; // egyéni ízlés is számít, hogy ne mindenki ugyanazzal repüljön
      if (gain > .002) opts.push({name, g, c, buy, rate:gain / (g + c * aiCsValue)}); };
    const more = key => ({...p.items, [key]:(p.items[key] || 0) + 1}), build = (o = {}) => aiBuild(o.hull || p.hull, o.items || p.items, o.drones || p.drones, 'pet' in o ? o.pet : p.pet, p.plates, p.mod, o.form || p.form);
    for (const e of equipItems) if (!e.heal && !e.prem) add(e.name, e.price || 0, e.crystals || 0, () => build({items:more(e.key)}), () => { p.items[e.key] = (p.items[e.key] || 0) + 1; });
    for (const k of aiShipKeys()) {
      const m = models[k]; if (m.level > level || p.ships.includes(k)) continue;
      const [L, G] = shipSlots(k), have = l => l.reduce((t, e) => t + (p.items[e.key] || 0), 0), needL = Math.max(0, L - have(aiGuns)), needG = Math.max(0, G - have(aiShields));
      const items = {...p.items, laser1:(p.items.laser1 || 0) + needL, shield1:(p.items.shield1 || 0) + needG}; // az üres helyek feltöltésével együtt nézi
      add(m.name, (m.price || 0) + needL * 5000 + needG * 4000, m.crystals || 0, () => build({hull:k, items}), () => { p.ships.push(k); p.hull = k; p.items = items; p.plates[0] = Math.min(p.plates[0], plateSlots(k)); }); 
    }
    if (p.drones.length < 8) for (const type of ['pille', 'lampas']) {
      const slots = droneTypes[type].slots, gun = p.drones.length % 2 === 0, key = gun ? 'laser1' : 'shield1', drones = [...p.drones, {type, xp:0}], items = {...p.items, [key]:(p.items[key] || 0) + slots};
      add(droneTypes[type].name + ' drón', (type === 'pille' ? 50000 : 0) + slots * (gun ? 5000 : 4000), type === 'lampas' ? 7500 + 2500 * p.drones.filter(d => d.type === 'lampas').length : 0, () => build({drones, items}), () => { p.drones = drones; p.items = items; });
    }
    if (p.drones.length >= 4) for (const key of aiForms) { // alakzat: ugyanaz az ár, mint a boltban; a megvettek között ingyen vált
      if (key === p.form) continue; const f = droneFormations[key], own = p.forms?.includes(key);
      add(f.name + ' alakzat', own ? 0 : f.price || 0, own ? 0 : f.crystals || 0, () => build({form:key}), () => { p.form = key; if (!own) p.forms = [...(p.forms || []), key]; });
    }
    if (!p.pet) { const pet = {level:0, xp:0, fuel:petStartFuel}, items = more('laser1'); add('M.I.R.A.', petPrice + 5000, 0, () => build({pet, items}), () => { p.pet = pet; p.items = items; }); }
    if (p.pet && (p.pet.holdMod || 0) < 6) { const g = holdModPrice[p.pet.holdMod || 0]; if (p.g > g * 8) { p.g -= g; p.pet.holdMod = (p.pet.holdMod || 0) + 1; aiDirty(p); continue; } } // M.I.R.A.-raktármodul
    if (p.mod < 6 && p.plates[0]) { const g = armorModPrice[p.mod]; if (p.g > g * 6) { p.g -= g; p.mod++; aiDirty(p); continue; } }
    // amire belátható időn belül össze tud gyűjteni, az is számít: inkább spórol a jobbra, mint hogy elaprózza
    const reach = opts.filter(o => o.g <= Math.max(20000, p.g * 5) && o.c <= Math.max(3000, p.c * 5)), best = reach.sort((a, b) => b.rate - a.rate)[0];
    if (!best) { p.want = ''; p.wantG = 0; return; }
    p.want = best.name; p.wantG = best.g;
    const keepG = 1500, keepC = saving ? 2500 : 0;
    const pick = reach.find(o => o.g <= p.g - keepG && o.c <= Math.max(0, p.c - keepC) && o.rate >= best.rate * (aiElit(p) ? .3 : .45));
    if (!pick) return;
    p.g -= pick.g; p.c -= pick.c; pick.buy(); p.bought = pick.name; aiDirty(p);
  }
}
// fogyóeszközök: javító, rakéta, lőszer, páncéllemez, üzemanyag; csak a vagyon kis részéből
function aiSupply(p) {
  const buy = (list, action, target, share) => { const row = list.find(r => r[0] === action); if (!row) return; const cur = list === market ? 'g' : 'c'; let left = p[cur] * share; while ((p.stock[action] || 0) < target && left >= row[2]) { p[cur] -= row[2]; left -= row[2]; aiGive(p, action, row[1]); } };
  buy(market, 'repair', p.g > 50000 ? 12 : 5, .3); buy(market, 'shieldup1', p.g > 50000 ? 6 : 2, .1);
  if (p.g > 100000) for (const a of ['repair2', 'shieldup2']) buy(market, a, 6, .1);
  if (p.g > 1000000) for (const a of ['repair3', 'shieldup3']) buy(market, a, 6, .1);
  aiArms(p, buy); // cellák, rakéták, rakétavető: harc.js
  const slots = plateSlots(p.hull); let tier = p.plates[1];
  while (tier < 5 && slots * plateTiers[tier + 1].price < p.g * .05) tier++;
  if (tier > p.plates[1]) { p.plates = [0, tier]; }
  const need = slots - p.plates[0], can = Math.min(need, Math.floor(p.g * .12 / plateTiers[p.plates[1]].price)); if (can > 0) { p.g -= can * plateTiers[p.plates[1]].price; p.plates[0] += can; aiDirty(p); }
  if (p.pet && p.pet.fuel < 1000 && p.g > 5000) { const off = !(p.pet.fuel > 0); p.g -= petFuelPack[1]; p.pet.fuel += petFuelPack[0]; if (off) aiDirty(p); }
}

// ----- halál és javítás: ugyanaz a négy lehetőség, ugyanazért az árért -----
function aiDie(p, spot) {
  p.deaths++; p.dead = 5 + Math.random() * 5; p.ore = p.ore.map(n => n - Math.floor(n * .1));
  const boss = maps[p.sector].bossMap, [free, kit, field, full] = repairOptions;
  const o = boss && aiBossLive() && p.c >= full.crystals * 2 ? full : !boss && p.c >= 1500 && !p.saveKey ? field : p.g >= 12000 ? kit : free;
  p.g -= o.credits || 0; p.c -= o.crystals || 0; p.h = o.hp; p.s = o.shield; p.back = o.home ? null : spot || null; p.rev = o.home ? 'home' : 'spot'; p.goal = null; p.stay = 0;
}
function aiRevive(p) {
  p.dead = 0;
  if (p.rev === 'home') { p.sector = factionHome(p.faction); p.from = null; p.respawned = true; }
  p.rev = null; aiC(p).trip = null;
}

// ----- döntés: hová érdemes menni? -----
const aiSectorInfo = {};
function aiSector(s) { // a szektor átlagos szörnye és jutalma, ugyanabból a sorsolásból, amiből a térkép is dolgozik
  return aiSectorInfo[s] ||= aiIn(s, () => { let hp = 0, hit = 0, pay = 0; const n = 60; for (let i = 0; i < n; i++) { const m = aiSpawn(); const [g, c] = killReward(m, false); hp += m.hp + m.shield; hit += m.hit; pay += g + c * aiCsValue + (m.heavy ? 250 : 100) * aiXpValue; } return {hp:hp / n, hit:hit / n, pay:pay / n}; });
}
function aiSpawn() { const pool = sectorPool().filter(([t]) => !models[t].trader); let roll = Math.random() * pool.reduce((t, [, w]) => t + w, 0), type = pool[0][0]; for (const [t, w] of pool) if ((roll -= w) <= 0) { type = t; break; } return makeMonster(type, 0, 0, sectorLevel()); }
function aiHops(from, to) { // hány kapuugrás; a gépi pilóták sokszor kérdezik, ezért pályánként egyszer számoljuk ki mindenhová
  const row = (aiHops.memo ||= {})[from] ||= (() => { const d = {[from]:0}, q = [from]; while (q.length) { const s = q.shift(); if (maps[s].bossMap && s !== from) continue; for (const g of maps[s].gates) if (!(g.to in d)) { d[g.to] = d[s] + 1; q.push(g.to); } } return d; })();
  return row[to] ?? 99;
}
// messziről haza Hazaugróval, háborúba Xenorit-palackkal, ugyanazon az áron, mint a játékos (7500 G, illetve 5000 Csillagszív; az Ugrómodul 10 000)
function aiWarp(p) {
  if (p.goal == null || p.goal === p.sector || maps[p.goal].bossMap || aiHops(p.sector, p.goal) < 4) return false;
  if (aiC(p).heal && p.goal === factionHome(p.faction)) { if (p.g < 7500) return false; p.g -= 7500; }
  else if (p.war) { const ar = XENO.packs[0][1] + (p.jump ? 0 : 10000); if (p.c < ar) return false; p.c -= ar; p.jump = 1; }
  else return false;
  return aiHop(p, p.goal);
}
function aiCrowd() { const n = maps.map(() => factions.map(() => 0)); for (const p of aiRoster) if (!p.dead && !(p.dock > 0)) n[p.goal ?? p.sector][p.faction]++; return n; }
function aiFarmScore(p, s, crowd) {
  const k = aiKit(p), i = aiSector(s), fight = i.hp / k.dps, hurt = i.hit / 1.8 * .5 * fight, hold = k.shield * .8 + (k.hp + k.armor) * .35;
  const here = crowd[s].reduce((a, b) => a + b, 0), foes = here - crowd[s][p.faction], foreign = maps[s].base && maps[s].faction !== p.faction ? .6 : 1;
  // a sokszoros jutalom tompítva számít, a zsúfoltság erősen: így minden térképen marad élet, nem csak a legjobban fizetőn
  return (i.pay / (fight + 380 / k.speed)) ** .7 * 3 / (1 + (hurt / hold) ** 3) / (1 + (Math.max(0, here - 5) / 4) ** 2) * foreign / (1 + foes * .02);
}
function aiBossLive() { return worldBoss?.hp > 0 || aiBoss?.ph === 'boss' && aiBoss.hp > 0; }
function aiBossPool(dps) { const pd = laserDamage({type:'leviathan'}) / Math.max(.08, models[hull].cadence) * 2.5; return Math.max(20000, (pd + Math.max(dps, pd * 2)) * 600); } // = worldBossSpawn
function aiBossScore(p, bm, crowd) {
  const k = aiKit(p), n = crowd[bm].reduce((a, b) => a + b, 0) + 1, pot = aiIn(bm, worldBossPot);
  const live = Math.min(700, 1 / (.0129 * Math.min(1, 3 / n)) * 1.2), share = Math.min(.9, k.dps * live / aiBossPool(k.dps * n));
  return (share * (pot.credits + pot.crystals * aiCsValue + pot.xp * aiXpValue) - (p.keys.bossKey ? 0 : 2500 * aiCsValue)) / (live + 180) * aiStyles[aiStyle(p)].boss / (1 + Math.max(0, n - 12) / 6);
}
// a szektorok szintje (1–9 … 90–98): a szintje fölé csak kicsit merészkedik (a harcias jobban), a nagyon alacsony már nem érdekli
function aiLevelFit(p, s) {
  const [lo, hi = lo] = String(maps[s].lv || '1').split('–').map(Number), l = aiLevel(p), over = Math.max(0, lo - l - (aiStyles[aiStyle(p)].hunt ? 16 : 8)), under = Math.max(0, l - hi - 5);
  return 1 / (1 + (over / 8) ** 2) / (1 + under / 20);
}
function aiDecide(p) {
  if (p.sector !== sector && SZF.otthon(p)) SZF.aiSzef(p); // otthon a konténerhajónál rendezi a holmiját; a képen lévő oda is repül (aiThink)
  aiShop(p); aiSupply(p);
  const crowd = aiCrowd(), k = aiKit(p), style = aiStyles[aiStyle(p)], bm = maps.findIndex(m => m.bossMap); let best = null;
  crowd[p.goal ?? p.sector][p.faction]--;
  const foesIn = style.hunt ? maps.map(() => []) : null; if (foesIn) for (const o of aiRoster) if (o.faction !== p.faction && !o.dead && !(o.dock > 0)) foesIn[o.sector].push(o);
  for (let s = 0; s < maps.length; s++) {
    if (maps[s].bonus || maps[s].bossMap || maps[s].kint) continue;
    let v = aiFarmScore(p, s, crowd) * aiLevelFit(p, s); const hops = aiHops(p.sector, s);
    if (style.hunt) { // vadászat: a más frakciósok lelövése ugyanazt a jutalmat adja, mint a játékosnak
      const good = foesIn[s].map(o => aiOdds(k, 1, aiKit(o), o.h)).filter(w => w > aiDare(p));
      if (good.length) v += 1700 / 70 * Math.min(1, good.length / 4) * style.hunt * (good.reduce((a, b) => a + b, 0) / good.length);
    }
    v *= 360 / (360 + hops * (4200 / k.speed + 3)) * (aiElit(p) ? .95 + Math.random() * .1 : .8 + Math.random() * .45);
    if (!best || v > best.v) best = {s, v};
  }
  const bv = bm >= 0 && !(p.bossRest > 0) ? aiBossScore(p, bm, crowd) : -1;
  p.saveKey = bv > best.v; // megéri a boss: gyűjt a Bosskulcsra
  if (p.saveKey && !p.keys.bossKey && p.c >= 2500) { p.c -= 2500; p.keys.bossKey++; }
  if (p.saveKey && p.keys.bossKey && p.h > .8) { p.goal = bm; aiSupply(p); return; }
  p.goal = best.s; p.stay = 200 + Math.random() * 260;
}
// kapuugrás: a boss-térképre csak Bosskulccsal, és az el is használódik
function aiHop(p, to) {
  if (maps[to].bossMap) { if (!(p.keys.bossKey > 0)) { p.goal = null; return false; } p.keys.bossKey--; p.bossRuns++; p.saveKey = false; }
  p.from = p.sector; p.sector = to; aiC(p).trip = null; aiC(p).hopAt = elapsed; if (p.goal === to) p.goal = null; if (p.war?.to === to) p.war = null; return true;
}
// Sanyi 2026-12-24: amikor te ugrasz, a kapuhoz tartó vagy már ugró gépi pilóta onnan folytatja, ahol látod, és utánad jön a túloldalra
function aiLeaveSector() {
  for (const unit of targets) {
    const p = unit.aiId === undefined ? null : aiRoster[unit.aiId]; if (!p || p.dead || p.sector !== sector || unit.left || !(unit.hp > 0)) continue;
    if (csapatEl(p)) { csapatUgras(unit, p); continue; }
    aiWriteBack(unit, p); if (p.goal === null || p.goal === sector || unit.combatTarget) continue;
    const hop = aiNextHop(sector, p.goal), gate = maps[sector].gates.find(g => g.to === hop); if (!gate) continue;
    aiC(p).trip = Math.max(0, distance(unit, gate) - 70) / unit.kit.speed + (unit.jump ?? 3); aiC(p).tripTo = hop;
  }
}
// aki nemrég ugrott át, az a kapunál van, vagy annyira jutott tőle, amennyi ideje megérkezett
function aiJustArrived(p) {
  const since = elapsed - (aiC(p).hopAt ?? -99); if (!(since >= 0 && since < 25) || !maps[sector].gates.some(g => g.to === p.from)) return null;
  const at = aiArrivalPoint(p, p.from), far = Math.max(0, since - 2) * aiKit(p).speed * .5, dir = Math.atan2(height / 2 - at.y, width / 2 - at.x) + (Math.random() - .5);
  return {...at, x:at.x + Math.cos(dir) * far, y:at.y + Math.sin(dir) * far};
}
// út a szektorok között az ugrókapukon át; a boss-térképen nem lehet átvágni
function aiNextHop(from, to) {
  if (from === to) return to;
  const memo = aiNextHop.memo ||= {}, key = from * 1000 + to; if (key in memo) return memo[key];
  const prev = {[from]:from}, queue = [from];
  while (queue.length) { const s = queue.shift(); for (const g of maps[s].gates) if (!(g.to in prev) && (!maps[g.to].bossMap || g.to === to)) { prev[g.to] = s; if (g.to === to) { let c = to; while (prev[c] !== from) c = prev[c]; return memo[key] = c; } queue.push(g.to); } }
  return maps[from].gates[0]?.to ?? from;
}

// ----- a nem látott szektorok: ugyanazok az ütemek, árak és jutalmak, rajzolás nélkül -----
// a gépi pilóta élet- vagy pajzstöltője: előbb a legerősebb, ugyanazzal a várakozással, mint a játékosé; a visszatöltött mennyiség, 0, ha nincs
function aiFix(p, what, max) {
  const c = aiC(p), list = what === 'hp' ? ['repair3', 'repair2', 'repair'] : ['shieldup3', 'shieldup2', 'shieldup1'];
  for (const a of list) { const cool = fixItems[a].cool; if (!(p.stock[a] > 0) || cool && c['fix' + what] > 0) continue; p.stock[a]--; if (cool) c['fix' + what] = cool; return fixAmount(a, max); }
  return 0;
}
function aiHurt(p, dmg, spot) { // igaz, ha belehalt
  const k = aiKit(p); dmg *= 1 - k.cut; const c = aiC(p); c.quiet = 0;
  const sh = p.s * k.shield, took = Math.min(sh, dmg * k.absorb); p.s = (sh - took) / Math.max(1, k.shield); dmg -= took;
  if (p.plates[0] > 0 && dmg > 0) { const v = plateTiers[p.plates[1]].v, a = p.plates[0] * v, t = Math.min(a, dmg); p.plates[0] = (a - t) / v; dmg -= t; if (!p.plates[0]) aiDirty(p); }
  p.h -= dmg / k.hp;
  while (p.h < .45 && p.h > 0) { const n = aiFix(p, 'hp', k.hp); if (!n) break; p.h = Math.min(1, p.h + n / k.hp); }
  if (p.s < .25 && p.h > 0 && k.shield > 0) p.s = Math.min(1, p.s + aiFix(p, 'shield', k.shield) / k.shield);
  if (p.h <= 0) { aiDie(p, spot); return true; }
  return false;
}
function aiDuel(a, b) {
  const ka = aiKit(a), kb = aiKit(b), w = aiOdds({...ka, dpsP:ka.dpsP * aiDuelPower(a)}, a.h, {...kb, dpsP:kb.dpsP * aiDuelPower(b)}, b.h), win = Math.random() < w ** 2 / (w ** 2 + (1 - w) ** 2), [x, y, kx, ky] = win ? [a, b, ka, kb] : [b, a, kb, ka];
  const flee = Math.random() < (ky.speed > kx.speed ? .6 : .35) + (aiElit(y) ? .25 : 0); // a vesztes el is menekülhet
  x.h = Math.max(.12, x.h - (1 - Math.abs(w - .5) * 2) * .6 * Math.random()); x.s *= .3; aiC(x).quiet = aiC(y).quiet = 0;
  if (flee) { y.h = Math.min(y.h, .15 + Math.random() * .1); y.s = 0; return; }
  const t = {faction:y.faction, heavy:aiLevel(y) >= 10, aiId:y.id};
  aiReward(x, t); aiCollect(x, {hunter:true}); aiDie(y); aiC(x).next = 15 + Math.random() * 20;
}
// Pihenő (Sanyi 2026-12-26): az ember sem játszik megállás nélkül. 15–25 perc repülés után hazamegy, és ugyanennyit dokkol; az élpilóta csak 5–8 percet
const aiPihenIdo = p => aiElit(p) ? 300 + Math.random() * 180 : 900 + Math.random() * 600;
function aiFarad(p, step) {
  if (p.fly === undefined) { // első alkalommal mindenki a saját körének más pontján tart, így mindig nagyjából ugyanannyian pihennek
    const r = aiPihenIdo(p); p.fly = Math.random() * 1200; if (Math.random() < r / (1200 + r)) { p.pihen = 1; p.maradt = Math.random() * r; return; }
  }
  if ((p.fly -= step) <= 0 && !p.war) p.pihen = 1;
}
function aiDokkol(p) { p.pihen = 0; p.fly = 900 + Math.random() * 600; p.dock = p.maradt || aiPihenIdo(p); p.maradt = 0; p.goal = null; p.stay = 0; p.h = p.s = 1; const c = aiC(p); c.trip = c.job = null; c.heal = false; }
function aiOff(p, dt, bySector) {
  const c = aiC(p), k = aiKit(p), home = factionHome(p.faction);
  if (p.pihen) { if (p.sector === home) { aiDokkol(p); return; } p.goal = home; }
  c.fixhp = (c.fixhp || 0) - dt; c.fixshield = (c.fixshield || 0) - dt;
  c.quiet = (c.quiet ?? 9) + dt; if (c.quiet > 3.3) p.s = Math.min(1, p.s + 13 * dt / Math.max(1, k.shield));
  if (maps[p.sector].bossMap && p.goal === null) return; // ezt az aiBossSim viszi
  const healing = p.h < aiStyles[aiStyle(p)].flee || c.heal;
  if (healing) { // haza kell mennie: élet csak a saját anyahajónál, javítóval vagy javítás után nő
    p.h = Math.min(1, p.h + aiFix(p, 'hp', k.hp) / k.hp);
    c.heal = p.h < .95;
    if (p.sector === home) { c.trip = null; if (c.heal) { p.h = Math.min(1, p.h + 12 * dt / k.hp); p.s = Math.min(1, p.s + 45 * dt / Math.max(1, k.shield)); if (p.h >= .95) { c.heal = false; aiDecide(p); } return; } }
    else if (c.heal) p.goal = home;
  }
  if (p.goal !== null && p.goal !== p.sector) { // repülés a következő kapuig, aztán 3 mp ugrás
    if (aiWarp(p)) return;
    if (c.trip == null) {
      const to = aiNextHop(p.sector, p.goal), gate = maps[p.sector].gates.find(g => g.to === to), a = maps[p.sector].gates.find(g => g.to === p.from) || maps[p.sector].base || {x:width / 2, y:height / 2};
      if (!gate) { p.goal = null; return; }
      c.trip = c.trip0 = Math.hypot(gate.x - a.x, gate.y - a.y) / k.speed + 3; c.tripTo = to;
    }
    c.trip -= dt; if (c.trip <= 0) aiHop(p, c.tripTo); return;
  }
  if (p.goal === p.sector) p.goal = null;
  p.stay -= dt; if (p.stay <= 0) { aiDecide(p); if (p.goal !== null && p.goal !== p.sector) return; p.goal = null; }
  const style = aiStyles[aiStyle(p)], here = bySector[p.sector];
  if (style.hunt && Math.random() < .006 * style.hunt * dt) {
    const foes = here.filter(o => o.faction !== p.faction && !o.dead), foe = foes[Math.floor(Math.random() * foes.length)];
    if (foe && aiOdds(k, p.h, aiKit(foe), foe.h) > aiDare(p)) { aiIn(p.sector, () => aiDuel(p, foe)); if (p.dead) return; }
  }
  c.next = (c.next ?? Math.random() * 15) - dt / Math.max(1, here.length / 10); // ha sokan vannak, lassabban jut mindenkinek szörny
  if (c.next > 0) return;
  aiIn(p.sector, () => {
    const gap = (aiElit(p) ? 160 + Math.random() * 240 : 200 + Math.random() * 420) / k.speed; // az élpilóta a legközelebbi zsákmányt választja
    if (c.job) { // az előbb elkezdett szörny most esett el
      const m = c.job; c.job = null; const fight = m.fight;
      if (aiHurt(p, m.hit * fight / 1.8 * .5 * Math.random() * 2)) return;
      aiReward(p, m); aiCollect(p, {amount:(m.heavy ? 3 : 1) + danger(), box:m.heavy || Math.random() < .3}); c.next = 1; return;
    }
    if (Math.random() < .3 * style.loot) { aiCollect(p, activeEvent() && Math.random() < .12 ? {event:1} : Math.random() < .7 ? {bonus:1} : {box:1, amount:2}); c.next = gap; return; }
    const m = aiSpawn(), use = aiOffCell(p, m, k), fight = m.fight = use.fight;
    if (m.hit / 1.8 * .5 * fight > (p.s * k.shield + p.h * k.hp + k.armor) * .8) { c.next = 2; return; } // túl erős, kikerüli
    if (use.n) { p.stock[use.cell] -= use.n; aiPotlo(p, use.cell); }
    c.job = m; c.next = gap + fight;
  });
}
// a boss-térkép, amikor a játékos nincs ott: 30 hívő, aztán a Leviatán, a jutalom sebzésarányos
function aiBossSim(dt, bm) {
  const here = aiRoster.filter(p => p.sector === bm && !p.dead && p.goal === null); if (!here.length) return;
  const B = aiBoss ||= {ph:'wait', t:3, round:0}, kits = here.map(aiKit), total = kits.reduce((t, k) => t + k.dps, 0), pd = laserDamage({type:'leviathanSpawn'}) / Math.max(.08, models[hull].cadence) * 2.5;
  aiIn(bm, () => {
    if (B.ph === 'wait') { B.t -= dt; if (B.t <= 0) { B.ph = 'minions'; B.left = bossMinionCount; B.round++; B.mhp = B.mMax = Math.max(60, pd * 3) * 1.3; } return; }
    if (B.ph === 'minions') {
      B.mhp -= total * .55 * dt; const hit = Math.max(11, (maxHp() + shieldCapacity()) * .07);
      while (B.mhp <= 0 && B.left > 0) { B.left--; B.mhp += B.mMax; let r = Math.random() * total, i = 0; while (i < here.length - 1 && (r -= kits[i].dps) > 0) i++; aiReward(here[i], {type:'leviathanSpawn', rank:1}); if (Math.random() < .3) aiCollect(here[i], {box:1, amount:1 + danger()}); }
      for (const p of here) if (!p.dead && Math.random() < dt / 3.6 * Math.min(1, B.left / (5 * here.length) + .15)) aiHurt(p, hit * 2);
      if (B.left <= 0) { B.ph = 'boss'; B.hp = B.max = aiBossPool(total); B.tally = {}; B.gun = 1.4; } return;
    }
    here.forEach((p, i) => {
      if (p.dead) return; let d = kits[i].dps * .75 * dt; const shots = Math.min(p.stock.xa || 0, 8 * dt); if (shots >= 1) { p.stock.xa = Math.floor(p.stock.xa - shots); d *= 3.5; }
      d = Math.min(d, B.hp); B.hp -= d; const e = B.tally['ai' + p.id] ||= {dmg:0, name:p.name, faction:p.faction}; e.dmg += d;
    });
    B.gun -= dt; if (B.gun <= 0) { B.gun += 1.4; const pool = here.filter(p => !p.dead); for (let i = 0; i < 3 && pool.length; i++) { const p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], k = aiKit(p); aiHurt(p, k.ehp * .02); } }
    if (B.hp <= 0) { aiBoss = {ph:'wait', t:12, round:B.round}; bossPayout(B.tally, null); }
  });
}
function aiBossPay(p, share, pot) { p.g += Math.round(pot.credits * share); p.c += Math.round(pot.crystals * share); aiMerit(p, pot.xp * share, pot.honor * share); p.bossWins = (p.bossWins || 0) + 1; if (Math.random() < .4) { p.bossRest = 600 + Math.random() * 1200; if (maps[p.sector].bossMap) p.goal = factionHome(p.faction); } } // a jutalommal sokan hazamennek vásárolni
// közös kifizetés: a gépi pilóták mindig itt kapják meg a részüket; ha a játékos már nincs a térképen, ő is
function bossPayout(tally, unit) {
  const total = Object.values(tally).reduce((t, e) => t + e.dmg, 0) || 1, pot = worldBossPot();
  for (const [key, e] of Object.entries(tally)) if (key.startsWith('ai')) { const p = aiRoster[+key.slice(2)]; if (p) aiBossPay(p, e.dmg / total, pot); }
  if (!unit && tally.me) { titleAdd('levi'); const s = tally.me.dmg / total, g = Math.round(pot.credits * s), c = Math.round(pot.crystals * s); profile.credits += g; profile.crystals += c; profile.dust += Math.round(pot.dust * s); gainMerit(Math.round(pot.xp * s), Math.round(pot.honor * s)); saveProfile(); notify('🏆 A Leviatán nélküled esett el · részed ' + (s * 100).toFixed(1) + '%: +' + fmt(g) + ' G · +' + fmt(c) + ' ' + crystalName); }
}
// a játékos belép a boss-térképre vagy elhagyja: ugyanaz a kör folytatódik, nem indul újra
function aiBossLeave(bm) {
  const st = sectorStates[bm]; if (!st?.targets) return;
  const boss = st.targets.find(u => u.worldBoss && u.hp > 0), minions = st.targets.filter(u => u.bossMinion && u.hp > 0), round = st.round || aiBoss?.round || 1;
  aiBoss = boss ? {ph:'boss', round, hp:boss.hp + boss.shield, max:boss.maxHp + boss.maxShield, tally:boss.tally, gun:1.4} : minions.length ? {ph:'minions', round, left:minions.length, mhp:minions[0].hp + minions[0].shield, mMax:minions[0].maxHp + minions[0].maxShield} : {ph:'wait', t:6, round};
  st.targets = []; st.phase = undefined; worldBoss = null; worldBossBar(null); if (wbBarNode) wbBarNode.hidden = true;
}
function aiBossEnter(state) { // a bossMapStep hívja, amikor még nincs szakasza; igaz, ha átvette a futó kört
  const B = aiBoss; if (!B || B.ph === 'wait') return false;
  state.round = B.round || 1;
  if (B.ph === 'minions') { state.phase = 'minions'; bossMinionSpawn(state); let extra = bossMinionCount - B.left; targets = targets.filter(u => !(u.bossMinion && extra-- > 0)); }
  else { state.phase = 'boss'; const u = worldBossSpawn(), left = clamp(B.hp / B.max, .02, 1); u.maxHp = Math.round(B.max * .85); u.maxShield = Math.round(B.max * .15); u.hp = Math.max(1, Math.min(u.maxHp, B.hp)); u.shield = Math.max(0, B.hp - u.hp); u.tally = B.tally || {}; for (const [k, e] of Object.entries(u.tally)) e.me = k === 'me'; notify('A Leviatán már harcban áll · élete ' + Math.round(left * 100) + '%'); }
  aiBoss = {ph:'wait', t:6, round:state.round}; return true;
}

// ----- a világ órája -----
function aiWorldStep(dt) {
  aiInit(); aiClock += dt;
  const bm = maps.findIndex(m => m.bossMap);
  if (aiSeenSector !== sector) {
    if (aiSeenSector === bm && bm >= 0) aiBossLeave(bm);
    targets = targets.filter(u => u.aiId === undefined); // friss állapottal jelennek meg újra
    aiSeenSector = sector; aiReconcile(true);
  }
  if (sector === bm && sectorStates[bm]?.round) (aiBoss ||= {ph:'wait', t:6}).round = sectorStates[bm].round;
  if ((aiMarkTimer -= dt) <= 0) { aiMarkTimer = 10; aiMarks(); }
  csapatOra(dt);
  if (aiVar) { for (const p of aiRoster) if (p.dead > 0 && (p.dead -= dt) <= 0) { if (csapatTag(p)) aiRevive(p); else Object.assign(p, {dead:0, back:null, sector:factionHome(p.faction)}); } /* annyi élettel, amennyit a kifizetett javítás ad */ aiReconcile(false); if (csapatIds().length && (aiSaveTimer -= dt) <= 0) { aiSaveTimer = 10; aiSaveJob = {roster:aiRoster, at:0, parts:[]}; } aiSaveStep(); return; }
  const bySector = maps.map(() => []); for (const p of aiRoster) if (!p.dead && !(p.dock > 0)) bySector[p.sector].push(p);
  for (const p of aiRoster) {
    const c = aiC(p); if ((c.acc += dt) < 1) continue; const step = c.acc; c.acc = 0; // pilótánként másodpercenként egyszer
    if (p.bossRest > 0) p.bossRest -= step; if (c.szefIn > 0) c.szefIn -= step;
    if (p.dead > 0) { p.dead -= step; if (p.dead <= 0) aiRevive(p); continue; }
    if (csapatTag(p)) continue; // a csapattársat a csapatOra viszi
    if (p.dock > 0) { p.dock -= step; if (p.dock <= 0) { p.dock = 0; p.respawned = true; aiDecide(p); } continue; }
    if (p.pet?.fuel > 0) { p.pet.fuel -= (.5 + p.pet.level * .08) * step; if (p.pet.fuel <= 0) { p.pet.fuel = 0; aiDirty(p); } }
    aiFarad(p, step); if (p.sector !== sector) aiOff(p, step, bySector);
    else if ((c.shop = (c.shop ?? Math.random() * 40) - step) <= 0) if (aiHarcban(p)) c.shop = 2; else { // harc közben nem vásárol, ahhoz pótló processzor kell
      c.shop = 40; if (aiLoad(p) > 20 && !(SZF.otthon(p) && SZF.gyujto(p))) aiSell(p); aiShop(p); aiSupply(p); }
  }
  if (sector !== bm && bm >= 0 && (aiWorldStep.b = (aiWorldStep.b || 0) + dt) >= 1) { aiBossSim(aiWorldStep.b, bm); aiWorldStep.b = 0; }
  if (drops.length > 260) { let extra = drops.filter(aiPlainOre).length - 90; if (extra > 0) drops = drops.filter(d => !(extra > 0 && aiPlainOre(d) && extra--)); } // a legrégebbi elszórt érc eltűnik
  aiReconcile(false, bySector[sector]);
  if ((aiSaveTimer -= dt) <= 0) { aiSaveTimer = aiRoster.length > 500 ? 30 : 10; aiSaveJob = {roster:aiRoster, at:0, parts:[]}; }
  aiSaveStep();
}

function aiPlainOre(d) { return !(d.box || d.bonus || d.event || d.chest || d.hunter || d.wisp || d.xshard || d.xenit); }

// ----- a látott térkép -----
function aiUnit(p, at) {
  const k = aiKit(p), level = aiLevel(p), unit = {x:at.x, y:at.y, home:at.home || {x:at.x, y:at.y}, faction:p.faction, aiId:p.id, angle:0, combatTarget:null, style:aiStyle(p), temperament:aiStyles[aiStyle(p)].temper, phase:Math.random() * 6, cooldown:Math.random(), mag:laserMagSize, reload:0, rmag:rocketMagSize, rcool:1 + Math.random() * 2, thinkIn:Math.random() * .5, hitAt:-99};
  aiRefit(unit, p, k, level); unit.hp = Math.max(1, unit.maxHp * p.h); unit.shield = unit.maxShield * p.s; return unit;
}
function aiRefit(unit, p, k = aiKit(p), level = aiLevel(p)) { // vásárlás vagy szintlépés után frissíti a hajót
  const h = unit.maxHp ? unit.hp / unit.maxHp : 1, s = unit.maxShield ? unit.shield / unit.maxShield : 1;
  Object.assign(unit, {type:k.type, kit:k, level, name:p.name + ' · ' + level, title:p.name, rank:aiC(p).mark ? 1 : 0, heavy:level >= 10, maxHp:k.hp, hp:Math.max(1, k.hp * h), maxShield:k.shield, shield:k.shield * s, absorb:k.absorb, armor:k.armor, armorMax:k.armorMax, armorCut:k.cut, hit:k.shotP, unitHit:k.shotP});
  unit.gear = {drones:p.drones.map(d => ({type:d.type, level:droneLevel(d)})), formation:p.form || 'alap', mira:p.pet?.fuel > 0 ? Math.max(1, p.pet.level) : 0, plates:p.plates[0], slots:plateSlots(k.type), tier:p.plates[1], mod:p.mod, shield:1};
  if (!unit.gear.mira) unit.mira = null;
  else { const hp = Math.round(k.hp * .6), sh = Math.round(k.shield * .4); unit.mira ||= {x:unit.x - 60, y:unit.y + 40, angle:0, hp, shield:sh, cool:1, flash:0, hitAt:-99, v:0, down:0}; Object.assign(unit.mira, {level:unit.gear.mira, maxHp:hp, maxShield:sh, armorMax:miraArmor(hp, p.mod), armor:Math.min(unit.mira.armor ?? Infinity, miraArmor(hp, p.mod)), hp:Math.min(unit.mira.hp, hp), shield:Math.min(unit.mira.shield, sh), show:{laser:k.petA > 0, shield:p.pet.level >= 3, drive:p.pet.level >= 5, armor:p.mod > 0}}); }
  if (p.pet?.dead && unit.mira && !(unit.mira.down > 0)) { unit.mira.down = 5; unit.mira.hp = 0; } // lelőve maradt, amíg ki nem fizeti a javítását
  aiC(p).fresh = false; unit.level = level;
}
function aiReconcile(scattered, list) { // list: képkockánként csak az itt lévőket nézi végig
  aiInit(); list ||= aiRoster;
  if (maps[sector].bonus) { targets = targets.filter(unit => unit.aiId === undefined); return; }
  const seen = new Set();
  targets = targets.filter(unit => { if (unit.aiId === undefined) return true; const p = aiRoster[unit.aiId], ok = p.sector === sector && !p.dead && unit.hp > 0 && !unit.left; if (ok) seen.add(p.id); return ok; });
  for (const p of list) {
    if (p.dead || p.dock > 0 || p.sector !== sector || seen.has(p.id)) continue;
    const at = aiVar && !csapatEl(p) ? aiParkSpot(p) : p.back ? {...p.back} : scattered ? aiJustArrived(p) || {...farSpot(300)} : aiArrivalPoint(p, p.from);
    targets.push(aiUnit(p, at)); p.respawned = false; p.back = null;
  }
}
function aiWriteBack(unit, p) { p.h = clamp(unit.hp / unit.maxHp, 0, 1); p.s = clamp(unit.shield / Math.max(1, unit.maxShield), 0, 1); const v = plateTiers[p.plates[1]].v; if (!aiC(p).fresh) p.plates[0] = unit.armor / v; }
function aiPilotKilled(unit) { const p = aiRoster[unit.aiId]; if (!p || unit.left) return; p.plates[0] = 0; aiDirty(p); aiDie(p, {x:unit.x, y:unit.y}); }
function aiCreditKill(p, t) { if (p && t.aiId !== p.id) aiReward(p, t); }
function aiCreditPlayerKill(unit) { const p = aiRoster?.[unit.aiId]; if (!p) return; aiReward(p, {faction:profile.faction, heavy:pilotLevel() >= 10, type:hull}); aiCollect(p, {hunter:true}); }
function aiSafeSpot(unit, o) { if (piacVed(o) && (o === player || o.aiId !== undefined) && unit.style !== 'harcias' && !(o.bunos > elapsed)) return false; // a feketepiacnál csak a harcias mer vásárlót támadni
  return !(maps[sector].base && maps[sector].base.faction !== unit.faction && distance(o, maps[sector].base) < (unit.style === 'harcias' ? 720 : 830)); } // az idegen anyahajó lövegei elől kitérnek
function aiCanHunt(unit) { // a játékos is csak egy pilóta; a saját anyahajója körében védett (a harcias a zöld kör széléig bemerészkedik), és a nála 10 szinttel nagyobb nem bántja
  const base = maps[sector].base; if (!(player.hp > 0) || playerCloak || isAlly(unit) || player.invuln > elapsed || mode !== 'play') return false;
  return !(base && base.faction === profile.faction && distance(player, base) < (unit.style === 'harcias' ? 720 : baseRange)) && unit.level <= pilotLevel() + 10;
}
function aiThink(unit, p) {
  const k = unit.kit, style = aiStyles[unit.style], c = aiC(p), base = maps[sector].base, own = base && base.faction === unit.faction, boss = maps[sector].bossMap, h = unit.hp / unit.maxHp;
  aiWriteBack(unit, p); if (c.fresh || !c.kit) aiRefit(unit, p);
  const hot = elapsed - unit.hitAt < 4, by = unit.hurtBy?.hp > 0 ? unit.hurtBy : null;
  // sérülten: javító (ugyanaz a 30 élet), aztán irány haza
  if (h < style.flee || h < .95 && c.heal) {
    if (!boss) { c.heal = true; unit.loot = null; unit.combatTarget = null; if (own) unit.home = {x:base.x + Math.cos(unit.phase) * 420, y:base.y + Math.sin(unit.phase) * 330}; else p.goal = factionHome(p.faction); return; }
  } else c.heal = false;
  if (p.pihen && !hot) { // hazarepül, az anyahajónál dokkol
    unit.loot = unit.combatTarget = null; if (!own) { p.goal = factionHome(p.faction); return; }
    p.goal = null; unit.home = {x:base.x + Math.cos(unit.phase) * 180, y:base.y + Math.sin(unit.phase) * 140}; if (distance(unit, base) < 320) { aiDokkol(p); unit.left = true; } return;
  }
  if (boss && p.goal === null) {
    const foes = targets.filter(o => o !== unit && o.hp > 0 && !isMate(unit, o));
    const near = (list, r) => list.filter(o => distance(unit, o) < r).sort((a, b) => distance(unit, a) - distance(unit, b))[0];
    const rival = Math.random() < style.temper * .025 ? near(foes.filter(o => o.faction !== undefined && aiOdds(k, h, o.kit || k, o.hp / o.maxHp) > .55), 320) : null;
    const me = aiCanHunt(unit) && distance(unit, player) < 320 && Math.random() < style.temper * .025 ? player : null;
    if (!(unit.combatTarget?.hp > 0) || unit.combatTarget.worldBoss || rival || me) unit.combatTarget = rival || me || near(foes.filter(o => o.bossMinion), 9e9) || foes.find(o => o.worldBoss) || null;
    return;
  }
  if (p.war && p.goal === null && p.sector !== p.war.to) p.goal = p.war.to;
  if (p.goal === null && p.stay <= 0) aiDecide(p);
  if (p.goal === p.sector) p.goal = null;
  const cur = unit.combatTarget;
  if (cur && (cur.hp <= 0 || cur.left || distance(unit, cur) > 1300 || cur === player && !aiCanHunt(unit) || !aiSafeSpot(unit, cur) || cur !== player && !targets.includes(cur))) unit.combatTarget = null;
  // ha rálőnek: visszalő, ha bírja, különben továbbáll
  if (hot && by && !isMate(unit, by) && by !== unit.combatTarget && distance(unit, by) < 900) {
    const pilot = by === player || by.faction !== undefined, w = pilot ? aiOdds(k, h, by === player ? playerKit() : by.kit || k, by === player ? player.hp / maxHp() : by.hp / by.maxHp) : 1;
    if (w > .42 - style.temper * .15) { unit.combatTarget = by; unit.loot = null; } else { unit.run = elapsed + 5; unit.loot = null; unit.combatTarget = null; }
  }
  if (aiElit(p) && !boss) aiElitDont(unit, p, k, h, hot);
  if (unit.combatTarget || unit.run > elapsed || p.goal !== null) return;
  if (own && !unit.loot && SZF.aiMegy(unit, p)) return;
  if (unit.loot && drops.includes(unit.loot)) return;
  unit.loot = null;
  // mi éri meg a legjobban? jutalom / idő, a saját erejéhez mérve
  let best = null; const offer = (v, kind, o) => { v *= .85 + Math.random() * .3; if (v > 0 && (!best || v > best.v)) best = {v, kind, o}; };
  const taken = new Set(targets.filter(o => o !== unit && o.aiId !== undefined).flatMap(o => [o.combatTarget, o.loot]));
  for (const d of drops) { const far = distance(unit, d); if (far > 1500 || taken.has(d) || distance(d, player) < 160 || !aiSafeSpot(unit, d)) continue; if (d.amount && !d.box && aiLoad(p) >= k.cargo) continue; offer(aiDropWorth(p, d) * style.loot / (far / k.speed + .4), 'loot', d); }
  for (const o of targets) {
    if (o === unit || o.hp <= 0 || o.titan || o.worldBoss || models[o.type]?.trader || isMate(unit, o) || !aiSafeSpot(unit, o)) continue;
    const far = distance(unit, o); if (far > 1700) continue;
    if (o.faction === undefined) {
      if (o === selected && autoFire) continue; // amit épp te lősz, azt nem veszik el
      const life = o.hp + (o.shield || 0), fight = life / k.dps, hurt = o.hit / 1.8 * .5 * fight, hold = unit.shield + unit.hp + (unit.armor || 0); if (hurt > hold * .7) continue;
      const [g, cs] = killReward(o, false); offer((g + cs * aiCsValue + (o.heavy ? 250 : 100) * aiXpValue) / (fight + Math.max(0, far - 300) / k.speed + 1) * (taken.has(o) ? .4 : 1) / (1 + (hurt / hold) * 2), 'foe', o);
    } else if (style.hunt) { const el = aiElit(p), w = Math.min(.97, aiOdds(k, h, o.kit || k, o.hp / o.maxHp) + (el ? aiTarsak(unit, o) * .12 : 0)); if (w > aiDare(p)) offer((el ? aiElitVonz(unit, p, o) : 1) * (o.heavy ? 3600 : 1750) * style.hunt * w * w / (2 * o.hp / k.dpsP + Math.max(0, far - 300) / k.speed + 6), 'foe', o); }
  }
  if (style.hunt && aiCanHunt(unit) && distance(unit, player) < 1700) { const el = aiElit(p), w = Math.min(.97, aiOdds(k, h, playerKit(), player.hp / maxHp()) + (el ? aiTarsak(unit, player) * .12 : 0)); if (w > aiDare(p)) offer((el ? aiElitVonz(unit, p, player) : 1) * (pilotLevel() >= 10 ? 3600 : 1750) * style.hunt * w * w / (2 * player.hp / k.dpsP + distance(unit, player) / k.speed + 6), 'foe', player); }
  if (!best) { if (distance(unit, unit.home) < 60) unit.home = farSpot(0); return; }
  if (best.kind === 'loot') unit.loot = best.o; else { unit.combatTarget = best.o; if (best.o === player && !unit.huntWarned) { unit.huntWarned = true; notify('⚠ ' + unit.title + ' (' + unit.level + '. szint) rád vadászik!'); } }
}
// ----- az élpilóták fejjel is harcolnak -----
function aiTarsak(unit, o) { let n = 0; for (const u of targets) if (u !== unit && u.hp > 0 && u.aiId !== undefined && u.faction === unit.faction && u.combatTarget === o && distance(u, o) < 700) n++; return Math.min(2, n); }
// melyik pilóta éri meg jobban: akit a társa már lő, aki éppen mással van elfoglalva, vagy aki korábban legyőzte
function aiElitVonz(unit, p, o) {
  const mas = o === player ? autoFire && selected?.hp > 0 && selected !== unit : o.combatTarget?.hp > 0 && o.combatTarget !== unit;
  return (1 + aiTarsak(unit, o) * .5) * (mas ? 1.4 : 1) * (aiC(p).bosszu === (o === player ? 'te' : o.aiId) ? 1.6 : 1);
}
const aiGyorsabb = (k, o) => k.speed > (o === player ? shipSpeed() : o.kit?.speed || 0) * 1.08; // egyforma gyors elől kár menekülni: utoléri, és közben nem lő vissza
function aiElitDont(unit, p, k, h, hot) {
  const cel = unit.combatTarget, pilot = o => o === player || o?.faction !== undefined, ero = o => (o.hp + (o.shield || 0) + (o.armor || 0)); // amennyi még hátravan belőle
  if (cel?.hp > 0 && pilot(cel) && hot && !(unit.run > elapsed)) { // vesztésre áll: időben kiszáll, rendbe jön, és visszajön érte
    const kk = cel === player ? playerKit() : cel.kit || k, w = aiOdds(k, ero(unit) / k.ehp, kk, ero(cel) / kk.ehp);
    if (w + aiTarsak(unit, cel) * .12 < .3 && aiGyorsabb(k, cel)) { unit.hurtBy = cel; unit.run = elapsed + 6; unit.combatTarget = unit.loot = null; aiC(p).bosszu = cel === player ? 'te' : cel.aiId; return; }
  }
  if (cel?.hp > 0 && pilot(cel) || unit.run > elapsed || h < .5) return;
  for (const u of targets) { // a közelben bajba jutott társának segít
    if (u === unit || u.aiId === undefined || u.faction !== unit.faction || !(u.hp > 0) || elapsed - u.hitAt > 4 || distance(unit, u) > 1200) continue; const o = u.hurtBy;
    if (!(o?.hp > 0) || !pilot(o) || isMate(unit, o) || o === player && !aiCanHunt(unit) || !aiSafeSpot(unit, o)) continue;
    if (aiOdds(k, h, o === player ? playerKit() : o.kit || k, o === player ? player.hp / maxHp() : o.hp / o.maxHp) > .25) { unit.combatTarget = o; unit.loot = null; return; } // ketten együtt már jók az esélyeik
  }
}
// Zavaró impulzus, ugyanaz, mint a tiéd: szorult helyzetben elveszítteti a célpontot azokkal, akik lövik, és ő lő tovább
function aiImpulzus(unit, p) {
  if (!(p.stock.emp > 0) || unit.empIn > elapsed || unit.hp > unit.maxHp * .5 || elapsed - unit.hitAt > 2) return;
  const lo = [player, ...targets].filter(o => o !== unit && o.hp > 0 && !isMate(unit, o) && distance(o, unit) < empRange), rad = lo.includes(player) && autoFire && (selected === unit || selected && selected === unit.mira);
  if (!rad && !lo.some(o => o.faction !== undefined && o.combatTarget === unit)) return;
  p.stock.emp--; unit.empIn = elapsed + 30; for (const o of lo) if (o !== player) { o.combatTarget = null; o.harag?.clear(); o.nextDecision = 3; o.empVak = elapsed + 3; }
  for (const s of shots) if (s.target === unit) s.life = 0;
  if (rad) { selected = null; autoFire = false; refreshSlots(); notify('⚡ ' + unit.title + ' Zavaró impulzust vetett be: elvesztetted a célpontot, jelöld ki újra!'); }
  snd('impulzus', unit); startWave(unit, empRange, empColor, 1.15, lo); burst(unit.x, unit.y, '#6fb8ff', 14);
}
// távolság: a szörnyet a lőtávja szélén tartja; pilóta elől üres pajzzsal kilép, és feltöltött pajzzsal tér vissza. [irány, sebesség]
function aiElitHarc(unit, target, aim, d, speed, k) {
  const pilot = target === player || target.faction !== undefined, oldal = unit.phase > 3 ? 1 : -1;
  if (pilot && !(unit.cselVar > elapsed) && unit.shield < unit.maxShield * .08 && fightShield(target) > .2 && unit.hp > unit.maxHp * .3 && aiGyorsabb(k, target)) { unit.csel = elapsed + 7; unit.cselVar = elapsed + 25; unit.boost ||= 5; }
  if (unit.csel > elapsed) { if (unit.shield > unit.maxShield * .6 || !pilot) unit.csel = 0; else return [aim + Math.PI + oldal * .35, speed]; }
  const want = pilot ? 300 : target.worldBoss || target.titan ? 385 : 350, near = clamp((want + 30 - d) / 90, 0, 1);
  return [aim + Math.PI * (d < want - 60 ? .9 : .62) * near * oldal, speed * (1 - (pilot ? .1 : .2) * near)];
}
function isMate(unit, o) { return o.faction !== undefined && o.faction === unit.faction || o === player && isAlly(unit); }
// Őrség (Sanyi 2026-12-25): amíg a pilóták az anyahajójuknál várnak, a helyükről lövik a lőtávon belül érő idegen pilótákat, téged és a társaidat is.
// Egy célpontra egyszerre legfeljebb négyen lőnek, különben ötven hajó sortüze egy pillanat alatt végezne vele
const orsegMax = 4;
function aiOrseg(unit, p, dt) {
  if (!(unit.hp > 0)) return;
  unit.rcool -= dt; unit.cooldown -= dt; if (unit.reload > 0 && (unit.reload -= dt) <= 0) unit.mag = laserMagSize;
  if ((unit.orIn = (unit.orIn || 0) - dt) <= 0) {
    unit.orIn = .4 + Math.random() * .3; const regi = unit.orCel; unit.orCel = null;
    const jo = o => o === player ? player.hp > 0 && (aiCanHunt(unit) || unit.hurtBy === player && elapsed - unit.hitAt < 4 && !isAlly(unit) && !playerCloak) : o.hp > 0 && o.aiId !== undefined && !o.left && o.faction !== unit.faction;
    let best = weaponRange; for (const o of [player, ...targets]) { const d = distance(unit, o) - (o === regi ? 60 : 0); if (d >= best || distance(unit, o) >= weaponRange || !jo(o)) continue;
      if (o !== regi && targets.filter(u => u !== unit && u.orCel === o).length >= orsegMax) continue; best = d; unit.orCel = o; }
  }
  const cel = unit.orCel; if (!cel || !(cel.hp > 0) || cel.left || distance(unit, cel) > weaponRange + 40 || cel === player && playerCloak) { unit.orCel = null; return; }
  const aim = unit.angle = bearing(unit, cel); unit.combatTarget = cel;
  aiSalvo(unit, p, cel, aim); if (unit.rcool <= 0) aiRocket(unit, p, cel, aim);
  if (unit.cooldown <= 0 && !(unit.reload > 0)) { aiFire(unit, aim, cel, p); unit.cooldown = unit.kit.cadence * laserBurstPace; if (--unit.mag <= 0) unit.reload = laserReloadTime; }
}
// A társad idegen anyahajónál (Sanyi 2026-12-25: „elkezdett remegni, de nem tudja támadni”): a célpont külső oldalára áll, lőtávon belül, a piros körön kívül;
// ha a cél a túloldalon van, körben, sima íven kerüli meg az anyahajót
const kerulKor = 850;
function csapatKerul(unit, base, target, goal, move, speed, dt) {
  const hely = target || goal, gr = distance(hely, base), r = distance(unit, base); if (gr > kerulKor + (target ? 300 : 0) && r > kerulKor + 40) return [move, speed];
  const ga = bearing(base, hely) + (target ? (unit.phase - 3) * .045 : 0), R = Math.max(kerulKor, gr + (target ? 230 : 0)), ua = bearing(base, unit), da = Math.atan2(Math.sin(ga - ua), Math.cos(ga - ua));
  const x = base.x + Math.cos(ga) * R, y = base.y + Math.sin(ga) * R, d = Math.hypot(x - unit.x, y - unit.y), v = unit.kit.speed * (unit.boost > 4.35 ? 2.14 : 1) * (unit.slowed > 0 ? 1 - (unit.slowAmount || .3) : 1);
  if (Math.abs(da) > .3 && r < 1500) return [ua + Math.sign(da) * (Math.PI / 2 + clamp((r - R) / 160, -1, 1)), v]; // az érintő mentén, a kör felé húzva
  if (d < 6) return [move, 0];
  return [Math.atan2(y - unit.y, x - unit.x), Math.min(v, 20 + d * 2, d / Math.max(dt, .001))];
}
// Sugárzás a térképen kívül (Sanyi 2026-12-26): a gépi pilótát ugyanúgy égeti, mint téged (radiationStep); igaz, ha belehalt
function aiSugar(unit, p, dt) {
  const out = outsideDistance(unit); if (!out || !(unit.hp > 0)) return false;
  let dmg = (unit.maxHp + unit.maxShield) * (.04 + Math.min(1, out / outerLimit) * .36) * dt; const sh = Math.min(unit.shield, dmg); unit.shield -= sh; dmg = aiArmorHit(unit, dmg - sh);
  unit.hp = Math.max(0, unit.hp - dmg); unit.hitAt = elapsed; unit.hurtBy = null; if (unit.hp > 0) return false;
  burst(unit.x, unit.y, '#ffb378', 19); snd('robban', unit); unit.x = clamp(unit.x, 60, width - 60); unit.y = clamp(unit.y, 60, height - 60); aiPilotKilled(unit); return true;
}
// kimegy-e a határon túlra: csak érted vagy a célpontjáért, és fél élet alatt már nem (80%-nál mer ki újra)
function aiKimehet(unit) { const h = unit.hp / unit.maxHp; if (h < .5) unit.sugarFel = true; else if (h > .8) unit.sugarFel = false; return !unit.sugarFel; }
function aiBrain(unit, dt) {
  const p = aiRoster[unit.aiId], c = aiC(p); let k = unit.kit;
  if (aiVar && !csapatEl(p)) { const at = aiParkSpot(p); unit.combatTarget = unit.loot = null; unit.x = at.x; unit.y = at.y; unit.home = at; unit.angle = at.angle; unit.hp = Math.min(unit.maxHp, unit.hp + 12 * dt); unit.shield = Math.min(unit.maxShield, unit.shield + 45 * dt); aiOrseg(unit, p, dt); aiWriteBack(unit, p); return; }
  if (aiSugar(unit, p, dt)) return;
  if (unit.slowed > 0) unit.slowed -= dt; if (unit.blind > 0) unit.blind -= dt;
  unit.rcool -= dt; unit.cooldown -= dt; if (unit.reload > 0 && (unit.reload -= dt) <= 0) unit.mag = laserMagSize;
  unit.boost = Math.max(0, (unit.boost || 0) - dt); unit.fixIn = (unit.fixIn || 0) - dt; if (p.goal === null) p.stay -= dt;
  c.fixhp = (c.fixhp || 0) - dt; c.fixshield = (c.fixshield || 0) - dt;
  const elit = aiElit(p); if (unit.shield < unit.maxShield * (elit ? .4 : .25) && unit.combatTarget && unit.fixIn <= 0) { const n = aiFix(p, 'shield', unit.maxShield); if (n) { unit.fixIn = .65; unit.shield = Math.min(unit.maxShield, unit.shield + n); burst(unit.x, unit.y, '#4fd8ff', 12); } }
  const mend = unit.hp < unit.maxHp * (elit ? .62 : .5) && unit.fixIn <= 0 ? aiFix(p, 'hp', unit.maxHp) : 0;
  if (mend) { unit.fixIn = .65; unit.hp = Math.min(unit.maxHp, unit.hp + mend); for (let i = 0; i < 4; i++) glowSpark(unit.x, unit.y, (Math.random() - .5) * 60, (Math.random() - .5) * 60 - 20, '#4dff8a', .5, 2.5, .7); }
  if ((unit.thinkIn -= dt) <= 0) { unit.thinkIn = .4 + Math.random() * .3; csapatEl(p) ? csapatGond(unit, p) : aiThink(unit, p); k = unit.kit; }
  const kovet = !unit.combatTarget && !unit.loot && p.goal === null && csapatHely(unit, p);
  if (unit.loot) { if (!drops.includes(unit.loot)) unit.loot = null; else if (distance(unit, unit.loot) < 32) aiTakeLoot(unit); }
  // kapu: odarepül, 3 mp-ig tölt az ugrás, közben egy helyben áll, mint a játékos
  const hop = p.goal !== null && p.goal !== sector && !unit.combatTarget ? aiNextHop(sector, p.goal) : null, gate = hop === null ? null : maps[sector].gates.find(g => g.to === hop);
  if (gate && distance(unit, gate) < 70) {
    if (maps[hop].bossMap && !(p.keys.bossKey > 0)) { p.goal = null; return; }
    unit.jump = (unit.jump ?? 3) - dt; if (unit.jump <= 0) { aiWriteBack(unit, p); if (aiHop(p, hop)) unit.left = true, unit.hp = 0; } return;
  }
  unit.jump = null;
  if (elit) aiImpulzus(unit, p); if (unit.empVak > elapsed) unit.combatTarget = null;
  const target = unit.combatTarget?.hp > 0 ? unit.combatTarget : null, run = unit.run > elapsed || c.heal && elapsed - unit.hitAt < 5;
  if (run && !unit.boost) unit.boost = 5;
  let goal = target || (unit.run > elapsed && unit.hurtBy ? {x:unit.x * 2 - unit.hurtBy.x, y:unit.y * 2 - unit.hurtBy.y} : gate || unit.loot || unit.home), aim = bearing(unit, goal), d = distance(unit, goal), move = aim;
  let speed = k.speed * (unit.boost > 4.35 ? 2.14 : 1) * (unit.slowed > 0 ? 1 - (unit.slowAmount || .3) : 1);
  if (target && elit) [move, speed] = aiElitHarc(unit, target, aim, d, speed, k);
  else if (target) { const want = (target.worldBoss ? 300 : 230) + unit.phase * 12, near = clamp((want + 70 - d) / 120, 0, 1); move = aim + Math.PI * .72 * near * (unit.phase > 3 ? 1 : -1); speed *= 1 - .35 * near; }
  else if (d < 12) speed = 0; else speed = Math.min(kovet ? Math.min(speed, 60 + d * 1.6) : speed, d / Math.max(dt, .001));
  const base = maps[sector].base; if (base && base.faction !== unit.faction && csapatEl(p)) [move, speed] = csapatKerul(unit, base, target, goal, move, speed, dt);
  else if (base && base.faction !== unit.faction && distance(unit, base) < (unit.style === 'harcias' && target && unit.hp > unit.maxHp * .4 ? 620 : 800)) move = bearing(base, unit) + .5; // idegen lövegek elől kifordul
  unit.angle = kovet && d < 40 ? csapat.szog : aim; // melletted veled egy irányba néz
  const cel = target || (unit.loot && !gate ? unit.loot : kovet ? unit.home : null), kint = cel && outsideDistance(cel) > 0; if (kint && !aiKimehet(unit)) { if (target) unit.combatTarget = null; else if (unit.loot) unit.loot = null; }
  const ki = kint && aiKimehet(unit) ? outerLimit : -18; // különben beljebb jöhet, kijjebb nem
  unit.x = clamp(unit.x + Math.cos(move) * speed * dt, Math.min(-ki, unit.x), Math.max(width + ki, unit.x)); unit.y = clamp(unit.y + Math.sin(move) * speed * dt, Math.min(-ki, unit.y), Math.max(height + ki, unit.y));
  if (!target || d > weaponRange) return;
  if (transit && target === player) unit.attacker = true;
  aiSalvo(unit, p, target, aim); if (unit.rcool <= 0) aiRocket(unit, p, target, aim);
  if (unit.cooldown <= 0 && !(unit.reload > 0)) {
    if (!(unit.blind > 0 && Math.random() < .4)) aiFire(unit, aim, target, p);
    unit.cooldown = k.cadence * laserBurstPace; if (--unit.mag <= 0) unit.reload = laserReloadTime; // tár: 12 lövés, aztán 1,5 mp
  }
}
const aiAmmoColor = {ion:'#5ff6f0', laser:'#ff3b3b', pulse:'#4aa8ff', x3:'#4dff5a', x4:'#fff0c0', x6:'#ffa726', xa:'#ffd23c', pvp:'#ff3b6b'};
function aiFire(unit, aim, target, p) {
  const k = unit.kit, ammo = aiFireCell(unit, p, target), pilot = target === player || target.faction !== undefined, hostile = target === player;
  if (ammo !== 'laser') { p.stock[ammo]--; aiPotlo(p, ammo); }
  fire(unit, aim, hostile, target, (pilot ? k.shotP : k.shotA) * (ammo === 'xa' && pilot ? 2 : ammo === 'pvp' && pilot ? 5 : ammo === 'ion' && !(fightShield(target) > 0) ? 1 : ammoMult[ammo]), aiAmmoColor[ammo], sndAmmo[ammo]?.[0]);
  const shot = shots[shots.length - 1]; shot.ammo = ammo; shot.drain = ammo === 'ion' && fightShield(target) > 0; shot.aimed = true; shot.life = 1; shot.vx = Math.cos(aim) * 780; shot.vy = Math.sin(aim) * 780;
}
function aiRocket(unit, p, target, aim) {
  const [spend, hit] = aiFight(unit, p, target), kind = fightPick(fightRockets(target, spend, hit), p.stock);
  if (kind === 'laser') { unit.rcool = 1; return; }
  p.stock[kind]--; aiPotlo(p, kind); fire(unit, aim, target === player, target, rocketTypes[kind].dmg, rocketTypes[kind].color, 'raketa');
  const shot = shots[shots.length - 1]; shot.rocket = true; shot.kind = kind; rocketLaunch(shot, (unit.rocketSide = -(unit.rocketSide || 1)), 0);
  if (--unit.rmag <= 0) { unit.rmag = rocketMagSize; unit.rcool = rocketReloadTime; } else unit.rcool = .65;
}
function aiTakeLoot(unit) {
  const d = unit.loot, p = aiRoster?.[unit.aiId]; if (!d) return; unit.loot = null;
  if (!p || !aiCollect(p, d)) return;
  drops = drops.filter(x => x !== d); burst(d.x, d.y, '#ffd27a', 6);
}

// ----- háború: a frakció három legjobbja -----
let warCooldown = 0;
function warSquad(faction) { aiInit(); return aiRoster.filter(p => p.faction === faction).sort((a, b) => aiRankPoints(b) - aiRankPoints(a)).slice(0, 3); }
function declareWar(foe, comeHere) {
  if (aiVar) return 'A pilóták még az anyahajójuknál várnak az indulásra';
  if (warCooldown > elapsed) return 'A következő háborúig várni kell még ' + Math.ceil(warCooldown - elapsed) + ' mp-et';
  const target = comeHere ? factionHome(profile.faction) : factionHome(foe), go = p => { p.war = {to:target}; p.goal = target; p.dock = 0; p.pihen = 0; p.stay = 150; };
  (comeHere ? warSquad(foe) : [...warSquad(profile.faction), ...warSquad(foe)]).forEach(go); // ha hozzájuk megyünk, a legjobbjaik hazasietnek védekezni
  warCooldown = elapsed + 240;
  return comeHere ? factions[foe].name + ' elfogadta a kihívást: a három legjobb pilótájuk úton van ide, ' + maps[target].name + ' bolygóra! Az út több perc.'
    : 'Háború! A ' + factions[profile.faction].name + ' három legjobbja indul ' + maps[target].name + ' felé, a ' + factions[foe].name + ' védőivel csapnak össze. Gyere velük!';
}
function buildWar(content, text, button, redraw) {
  aiInit();
  const head = document.createElement('section'); head.className = 'skill-head';
  text(head, 'p', 'Hívd ki egy ellenséges frakció három legjobb pilótáját: vagy ők jönnek hozzánk, vagy a mi legjobbjaink indulnak hozzájuk, és a védőik hazasietnek. 4 percenként egyszer.').className = 'skill-tip';
  content.append(head);
  for (let f = 0; f < factions.length; f++) {
    text(content, 'h3', factions[f].name + (f === profile.faction ? ' (mi)' : ''));
    for (const p of warSquad(f)) text(content, 'p', (aiC(p).place ? aiC(p).place + '. ' : '') + p.name + ' · ' + aiLevel(p) + '. szint · ' + models[p.hull].name + ' · ' + (p.dead > 0 ? 'javítás ' + Math.ceil(p.dead) + ' mp' : p.dock > 0 ? 'a dokkban' : maps[p.sector].name) + (p.war ? ' · úton: ' + maps[p.war.to].name : ''));
    if (f !== profile.faction) {
      button('Kihívás: jöjjenek hozzánk', () => { notify(declareWar(f, true)); redraw(); });
      button('Támadás: menjünk hozzájuk', () => { notify(declareWar(f, false)); redraw(); });
    }
  }
}

// ----- rangsor -----
function buildLadder(content, text, redraw) {
  aiInit(); aiMarks();
  const me = {me:true, top:!!aiTop && !aiTop.p, place:aiMyPlace, index:rankInfo().index, name:'Te · ' + decodeURIComponent(document.documentElement.dataset.callsign || 'Pilóta'), faction:profile.faction, rank:rankPoints(), battle:profile.battle || 0, exp:profile.experience || 0, level:pilotLevel(), ship:models[hull].name, g:profile.credits, c:profile.crystals};
  const all = [me, ...aiRoster.map(p => ({name:p.name + (aiElit(p) ? ' ★ ' : ' ') + aiStyles[aiStyle(p)].icon, top:aiTop?.p === p, place:aiC(p).place, index:p.honor <= traitorHonor ? -1 : rankIndexOf(aiRankPoints(p)), faction:p.faction, rank:aiRankPoints(p), battle:Math.round(p.battle), exp:Math.round(p.exp), level:aiLevel(p), ship:models[p.hull].name, g:p.g, c:p.c}))];
  for (const e of all) e.frak = e.index < 0 ? 0 : frakRang(e.rank, e.place);
  { const row = document.createElement('div'); row.className = 'skill-actions'; const b = document.createElement('button'); b.type = 'button'; b.textContent = '⟳ Frissítés';
    b.title = 'A rangsor újraszámolása a mostani pontokkal'; b.disabled = !redraw; b.addEventListener('click', () => { const top = content.scrollTop; redraw(); content.scrollTop = top; notify('Rangsor frissítve'); });
    row.append(b); content.append(row);
    clearTimeout(buildLadder.ora); const ujra = () => { if (!row.isConnected) return; if (!redraw || document.hidden || mode !== 'play' && mode !== 'pause' || !row.getClientRects().length) { buildLadder.ora = setTimeout(ujra, 5000); return; } const top = content.scrollTop; redraw(); content.scrollTop = top; };
    buildLadder.ora = setTimeout(ujra, 5000); } // nyitva hagyva is frissül (Sanyi 2026-12-26)
  text(content, 'p', 'Te és a négy frakció ' + aiRoster.length + ' pilótája egy listában. Mindenki nulláról indult, ugyanazokkal a szabályokkal és árakkal, mint te.').className = 'skill-tip';
  const line = (box, e, tail, value) => { const li = document.createElement('li'); if (value) li.value = value; li.textContent = e.name + ' (' + factions[e.faction].letter + ') · ' + tail; li.insertAdjacentHTML('afterbegin', '<span class="rank-badge" title="' + (e.index < 0 ? 'Áruló' : ranks[e.index][0]) + '">' + rankBadge(e.index) + '</span>' + (e.top ? '<span class="rank-badge" title="A galaxis elsője">' + sunBadge() + '</span>' : '') + (e.frak ? '<span class="rank-badge" title="' + frakNevek[e.faction][e.frak - 1] + '">' + frakBadge(e.faction, e.frak) + '</span>' : '') + (e.place && e.frak < 3 ? '<span class="rank-badge" title="A frakciója ' + e.place + '. helyezettje">' + placeBadge(e.place) + '</span>' : '')); li.style.color = factions[e.faction].color; if (e.me) li.className = 'me'; box.append(li); };
  if (aiTop) { const e = all.find(x => x.top); text(content, 'h3', 'A galaxis elsője'); const box = document.createElement('ol'); box.className = 'ladder napor'; line(box, e, 'itt vezet: ' + aiTop.hol.join(', ')); content.append(box); }
  { text(content, 'h3', 'A frakciók elsői'); const box = document.createElement('ol'); box.className = 'ladder';
    factions.map((_, f) => all.filter(e => e.faction === f).sort((a, b) => b.rank - a.rank)[0]).filter(Boolean).sort((a, b) => b.rank - a.rank).forEach(e => line(box, e, fmt(e.rank) + ' rangpont · ' + e.level + '. szint · ' + e.ship));
    content.append(box); }
  const lists = [['rank', 'Rangpont', e => fmt(e.rank) + ' rangpont · ' + rankNameOf(e.rank) + ' · ' + e.level + '. szint'], ['wealth', 'Vagyon', e => fmt(e.g) + ' G · ' + fmt(e.c) + ' ' + crystalName + ' · ' + e.ship], ['battle', 'Csatapont', e => fmt(e.battle) + ' csatapont'], ['exp', 'Tapasztalat', e => fmt(e.exp) + ' TP · ' + e.level + '. szint']];
  for (const e of all) e.wealth = e.g + e.c * aiCsValue;
  for (const [key, title, tail] of lists) {
    const list = [...all].sort((a, b) => b[key] - a[key]), mine = list.indexOf(me);
    text(content, 'h3', title + ' · te: ' + (mine + 1) + '. hely');
    const box = document.createElement('ol'); box.className = 'ladder'; list.slice(0, 15).forEach(e => line(box, e, tail(e)));
    if (mine >= 15) line(box, me, tail(me), mine + 1); content.append(box);
  }
  text(content, 'p', 'A galaxis elsője (nap 1-essel): egyetlen pilóta az egész galaxisban, aki a négy lista közül a legtöbben első. Azonos számnál a több rangpont dönt, árulóé nem lehet.').className = 'skill-tip';
  text(content, 'p', 'Számozott hatszög: a saját frakcióján belüli helyezés, arany az 1., ezüst a 2., bronz a 3. Legalább Pilóta rang (150 rangpont) kell hozzá, és te is megszerezheted.').className = 'skill-tip';
  text(content, 'p', '★ Élpilóta: frakciónként három; ugyanazok az áraik és jutalmaik, de jobban vásárolnak és ravaszabbul harcolnak. Jellem: ⛏ békés gyűjtögető, ⚖ vegyes, ⚔ harcias. A cél mindenkinél ugyanaz: a legjobb hajó és felszerelés.').className = 'skill-tip';
  text(content, 'p', 'Csatapont: szörny 1 (nehéz 3, főellenség 25, Vezér/Óriás többszörös), pilóta 10 (nehéz 20), a frakció három legjobb gépi pilótája 50, elit betévedő 60. Rangpont (ebből jön a rang): tapasztalat/100 + becsület/10 + csatapont.').className = 'skill-tip';
}

// ----- a galaxistérkép élő adatai (galaxis.html, beágyazva): pályánként érc, lények, kapuk, és a 200 gépi pilóta valódi helye és dolga -----
function aiDolga(p) {
  if (p.dead > 0) return ['javul', 'roncsa javítás alatt'];
  if (csapatTag(p)) return ['vadaszik', 'a te csapatodban repül'];
  if (aiVar) return ['var', 'indulásra vár'];
  if (p.dock > 0) return ['javul', 'pihen a dokkban'];
  if (p.goal !== null && p.goal !== undefined && p.goal !== p.sector) return ['uton', 'úton: ' + maps[p.goal].name];
  const c = aiC(p); if (c.heal) return ['javul', 'javíttatja a hajóját'];
  if (maps[p.sector].bossMap) return ['harcol', 'a Leviatánra vadászik'];
  const unit = p.sector === sector && targets.find(t => t.aiId === p.id && !t.left), foe = unit && unit.combatTarget;
  if (foe && foe.hp > 0 && (foe === player || foe.faction !== undefined)) return ['harcol', 'pilótával harcol'];
  if (unit ? foe && foe.hp > 0 : c.job) return ['vadaszik', 'szörnyre vadászik'];
  return ['gyujt', 'gyűjtöget'];
}
const galaxisPalyak = () => maps.map((m, i) => aiIn(i, () => {
  const nev = list => [...new Set(list.map(t => models[t].name))];
  return {nev:m.name, szerep:atlas[i]?.role, kint:m.kint, lv:m.lv, frakcio:m.faction ?? null, veszely:m.danger, erc:m.mineral, ercNev:oreNames[m.mineral], xenorit:!!m.bossMap,
    lenyek:m.bossMap ? ['A Leviatán hívei'] : nev([...sectorPool()].sort((a, b) => b[1] - a[1]).map(([t]) => t)), foellenseg:m.bossMap ? [models.leviathan.name] : nev(sectorBosses()), kapuk:m.gates.map(g => g.to)};
}));
window.galaxisAdat = () => {
  aiInit();
  return {itt:sector, te:{f:profile.faction, n:'Te'}, frakciok:factions.map(f => ({nev:f.name, b:f.letter, szin:f.color})), palyak:galaxisPalyak.memo ||= galaxisPalyak(),
    pilotak:aiRoster.map(p => {
      const [mit, szoveg] = aiDolga(p), c = aiC(p), megy = mit === 'uton' ? aiNextHop(p.sector, p.goal) : null;
      return {id:p.id, n:p.name, f:p.faction, hol:p.sector, mit, szoveg, megy, ut:megy === null ? 0 : c.trip > 0 && c.trip0 ? Math.max(0, Math.min(1, 1 - c.trip / c.trip0)) : .1};
    })};
};
