// Robotpilóta (Sanyi 2026-12-24): 1 órára bérelhető robot (örökre nem vehető meg), aki helyetted repül, és csak azt csinálja, amit beállítasz neki.
// A bérelt idő csak repülés közben fogy. A gépi pilótáknak nincs ilyenjük. Az árak alapárak, később hangolandók.
// Robotidő, három egyszerű lehetőség (Sanyi 2026-12-24):
// 1. naponta 1 óra ingyen; 2. naponta még 1 óra G-ért, az ára a szinttől függ (legfeljebb 3 millió); 3. ami ezen felül kell: 1–8 órás csomag Csillagszívért vagy forintért
// Egy nap legfeljebb 8 órát repül: egy munkanapnyit, amíg a gazdája dolgozik.
const robotHirePrice = 30000, robotHireTime = 3600, robotFreeTime = 3600, robotDayMax = 8 * 3600; // Csillagszív óránként, másodperc
const robotHours = [1, 2, 3, 4, 5, 6, 7, 8], robotForint = [499, 949, 1399, 1799, 2149, 2499, 2799, 3079];
const robotGoldTable = [[1, 1e5], [6, 1e5], [10, 2e5], [15, 6e5], [20, 11e5], [25, 15e5], [30, 2e6], [40, 3e6]]; // [szint, G], közte egyenletesen, 100 000-re kerekítve
function robotGold(level = pilotLevel()) {
  const t = robotGoldTable, i = t.findIndex(([l]) => l >= level); if (i < 0) return t[t.length - 1][1]; if (i === 0) return t[0][1];
  const [a, x] = t[i - 1], [b, y] = t[i]; return Math.round((x + (y - x) * (level - a) / (b - a)) / 1e5) * 1e5;
}
// Pótlásnál a robot órája a kimaradt időben jár, nem a mostaniban (így éjfélkor ott is új nap kezdődik)
const robotOpen = {};
let robotCatch = null, robotBoot = profile.robot?.beat || 0;
const robotNow = () => robotCatch ? robotCatch.at : robotBoot || Date.now();
function robotDaily(s) { const d = new Date(robotNow()), day = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); if (!(s.day >= day)) { s.day = day; s.free = robotFreeTime; s.goldDay = 0; s.flown = 0; } return s; }
const robotTime = s => (s.free || 0) + s.left;
const robotToday = s => Math.min(robotTime(s), Math.max(0, robotDayMax - (s.flown || 0))); // ennyit repülhet még ma
function robotSpendTime(s, dt) { robotDaily(s); s.flown = (s.flown || 0) + dt; const f = Math.min(s.free || 0, dt); s.free = (s.free || 0) - f; s.left = Math.max(0, s.left - (dt - f)); return robotToday(s) > 0; } // előbb az ingyenes fogy
const robotModes = {
  tamado:['Támadó', 'Megkeresi és lelövi, amit alább „Lője le”-re állítasz. Ha megtámadják, visszalő.'],
  semleges:['Semleges', 'Gyűjtöget, magától nem támad. Csak arra lő, aki őt támadja.'],
  menekulo:['Menekülő', 'Soha nem lő. Gyűjtöget, és ha megtámadják, elmenekül.']
};
const robotCollect = {feny:['Fényládák', 'bonus'], roncs:['Roncsládák, vadászládák', 'box'], erc:['Érc és ' + rareOre, 'ore0'], liderc:[wispName, 'wisp'], esemeny:['Eseményládák', 'event'], kincs:['Lezárt ládák, ha van kulcs', 'key']};
const robotFoes = {kicsi:'Kisebb szörnyek', nagy:'Nehéz szörnyek', kaloz:'Kalózok', esemeny:'Eseményszörnyek', boss:'Főellenségek, titánok', pilota:'Ellenséges pilóták', kereskedo:'Teherhordók (−50 becsület)'};
const robotRules = {lo:'Lője le', hagy:'Hagyja békén', kerul:'Kerülje el'};
const robotHeals = {
  repair:['Javító I–III', 'életet tölt a készletedből, a sérüléshez illőt választja', 'repair'],
  shieldup:['Pajzstöltő I–III', 'harc közben pajzsot tölt a készletedből', 'shieldup1'],
  emp:['Zavaró impulzus', 'a támadók elvesztik a célzást', 'emp'],
  insta:['Villámpajzs', '3 mp sebezhetetlenség, CPU, 10 akna és 100 ' + rareOre + ' kell hozzá', 'instaShield'],
  homejump:['Hazaugró', 'azonnal az anyahajóhoz ugrik', 'homejump']
};
function robotState() {
  const s = profile.robot ||= {}, c = s.cfg ||= {};
  s.left = Math.max(0, +s.left || 0); robotDaily(s); s.hours = clamp(Math.round(+s.hours) || 1, 1, 8);
  const fill = (key, base) => { c[key] = {...base, ...(c[key] && typeof c[key] === 'object' ? c[key] : {})}; };
  if (!robotModes[c.mode]) c.mode = 'tamado';
  fill('gy', {feny:true, roncs:true, erc:true, liderc:true, esemeny:true, kincs:false});
  fill('foe', {kicsi:'lo', nagy:'lo', kaloz:'lo', esemeny:'lo', boss:'kerul', pilota:'hagy', kereskedo:'hagy'});
  fill('heal', {}); for (const [k, p] of [['repair', 60], ['shieldup', 25], ['emp', 40], ['insta', 30], ['homejump', 15]]) c.heal[k] ||= {on:k === 'repair' || k === 'shieldup', p};
  fill('flee', {to:'ott', p:35, back:90}); fill('death', {o:'auto', max:5});
  if (!Array.isArray(c.maps)) c.maps = [];
  if (!c.v2) { c.v2 = true; if (!c.ammo || c.ammo === 'laser') { c.ammo = 'auto'; c.rocket = true; } if (c.flee.to === 'haza') c.flee.to = 'ott'; c.cargo = c.cargo === false ? 'nem' : 'tomor'; } // 2026-12-24: okos lőszer, helyben javítás, tömörítés
  if (!c.v3) { c.v3 = true; if (c.death.o === 'common') c.death.o = 'auto'; }
  c.stay ||= 10; c.ammo ||= 'auto'; c.rocket ??= true; c.skill ??= true; c.cargo ||= 'tomor'; c.spend ||= 'vegyes'; c.buy ??= true; c.keep ??= 2000;
  return s;
}
const robotReady = () => { const s = robotState(); return s.owned || robotToday(s) > 0; };
const R = {on:false};
const robotOn = () => R.on;
const robotGroup = u => models[u.type]?.trader ? 'kereskedo' : u.faction !== undefined ? 'pilota' : u.titan || u.worldBoss || u.elite || models[u.type]?.boss ? 'boss'
  : u.type.startsWith('ev_') ? 'esemeny' : titlePirates.includes(u.type) ? 'kaloz' : u.heavy ? 'nagy' : 'kicsi';
function robotDropKind(d) {
  if (d.chest) return canOpenChest(d) ? 'kincs' : null;
  if (d.bonus) return 'feny'; if (d.event) return 'esemeny'; if (d.wisp) return 'liderc';
  if (d.amount > 0 && cargoLoad() >= cargoCap()) return null; // nem fér el
  return d.box || d.hunter ? 'roncs' : 'erc';
}
// ----- indítás, leállítás -----
function robotCounts() { return {szorny:titleCount('szorny'), pilota:profile.pilotKills || 0, lada:profile.boxes || 0, g:profile.credits, c:profile.crystals, xp:profile.experience}; }
function robotReport(from = R.from, time = R.time) {
  if (!from) return ''; const n = robotCounts(), d = k => n[k] - from[k], sign = v => (v < 0 ? '−' : '+') + fmt(Math.abs(Math.round(v)));
  return robotClock(time) + ' alatt: ' + fmt(d('szorny')) + ' szörny, ' + fmt(d('pilota')) + ' pilóta lelőve · ' + fmt(d('lada')) + ' láda · ' + sign(d('g')) + ' G · ' + sign(d('c')) + ' ' + crystalName + ' · ' + sign(d('xp')) + ' tapasztalat · ' + R.deaths + ' vereség';
}
function robotClock(sec) { sec = Math.max(0, Math.ceil(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return (h ? h + ' óra ' : '') + (h || m ? m + ' perc' : sec + ' mp'); }
function robotStart() {
  if (R.on || !robotReady()) return;
  $('systems').close();
  if (mode !== 'play') $('start').click(); // szünetből folytat, a kezdőlapról elindít
  if (mode !== 'play') { notify('Előbb indulj el a szektorba, utána kapcsold be a robotpilótát'); return; }
  Object.assign(R, {on:true, time:0, deaths:0, dead:0, manual:0, next:0, stay:0, idle:0, run:0, goal:null, foe:null, drop:null, flee:null, sell:false, sellOff:false, dest:null, skip:new Map(), used:{}, wants:null, rockets:null, salvos:null, turn:0, drawAt:0, stockAt:3, mode0:laserMode, start:sector, from:robotCounts(), say:'Indul'});
  const s = profile.robot; if (s.run) { R.from = s.run.from; R.deaths = s.run.deaths; } else s.run = {from:R.from, deaths:0}; s.beat = robotNow();
  player.destination = null; notify('A robotpilóta átvette a kormányt'); robotWorker(); robotPill();
}
function robotStop(why) {
  if (!R.on) return;
  R.on = false; if (player.destination === R.dest) player.destination = null;
  if (autoFire) stopFire();
  if (laserMode !== R.mode0) { laserMode = R.mode0 || 'laser'; refreshSlots(); }
  profile.robot.last = {why:why || 'Leállítottad', text:robotReport()}; profile.robot.beat = 0; profile.robot.run = null; saveProfile(); robotPill();
  notify('Robotpilóta: ' + (why || 'leállítva') + ' · te kormányzol');
}
// ----- repülés -----
function robotBan(spot, extra = 60) { const b = maps[sector].base; return Boolean(b && b.faction !== profile.faction && distance(spot, b) < baseRange + extra); } // idegen anyahajó lövegzónája
function robotGo(spot, arrive = 8) {
  let to = {x:clamp(spot.x, 25, width - 25), y:clamp(spot.y, 25, height - 25)};
  if (distance(player, to) <= arrive) { player.destination = R.dest = null; return true; }
  const b = maps[sector].base;
  if (b && b.faction !== profile.faction) { // az idegen anyahajót megkerüli
    const dx = to.x - player.x, dy = to.y - player.y, t = clamp(((b.x - player.x) * dx + (b.y - player.y) * dy) / (dx * dx + dy * dy), 0, 1);
    const near = {x:player.x + dx * t, y:player.y + dy * t}, d = distance(near, b), r = baseRange + 60;
    if (d < r && t > 0) { const nx = d > 1 ? (near.x - b.x) / d : -dy / Math.hypot(dx, dy), ny = d > 1 ? (near.y - b.y) / d : dx / Math.hypot(dx, dy); to = {x:b.x + nx * (r + 120), y:b.y + ny * (r + 120)}; }
  }
  player.destination = R.dest = to; return false;
}
function robotRoute(goal) { // a legrövidebb út első kapuja; idegen anyabázison csak végső esetben megy át, boss-térképen soha
  const cost = {[sector]:0}, first = {}, open = [sector];
  while (open.length) {
    const at = open.sort((a, b) => cost[a] - cost[b]).shift(); if (at === goal) return first[at] || null;
    for (const g of maps[at].gates) { const m = maps[g.to]; if (m.bossMap || m.bonus) continue;
      const c = cost[at] + 1 + (m.base && m.faction !== profile.faction ? 3 : 0); if (cost[g.to] !== undefined && cost[g.to] <= c) continue;
      cost[g.to] = c; first[g.to] = at === sector ? g : first[at]; open.push(g.to); }
  }
  return null;
}
function robotTravel(goal) {
  const gate = robotRoute(goal); if (!gate) return false;
  if (distance(player, gate) < jumpRadius - 30) { player.destination = R.dest = null; startJump(); } else robotGo(gate, 20);
  return true;
}
function robotHome(say) { // az anyahajóhoz; igaz, ha odaért
  const home = homeSector(), base = maps[home].base; R.say = say;
  if (sector !== home) { robotTravel(home); return false; }
  return !base || distance(player, base) < 330 || robotGo({x:base.x, y:base.y + 300}, 20);
}
function robotAway(foes) { // a legtávolabbi irány az ellenfelektől
  if (R.away && R.awayAt > R.time && distance(player, R.away) > 60) { robotGo(R.away); return; }
  let best = null;
  for (let i = 0; i < 16; i++) { const a = i * tau / 16, spot = {x:player.x + Math.cos(a) * 650, y:player.y + Math.sin(a) * 650};
    if (spot.x < 60 || spot.y < 60 || spot.x > width - 60 || spot.y > height - 60 || robotBan(spot)) continue;
    const score = Math.min(1500, ...foes.map(u => distance(spot, u))); if (!best || score > best.score) best = {...spot, score}; }
  R.away = best || {x:width / 2, y:height / 2}; R.awayAt = R.time + 1.2; robotGo(R.away);
}
function robotHold() { if (autoFire) { autoFire = false; refreshSlots(); } }
const robotSkip = (thing, sec) => R.skip.set(thing, R.time + sec);
const robotSkipped = thing => (R.skip.get(thing) || 0) > R.time;
// ----- gyógyítás, védelem -----
// a legnagyobb töltő, ami még nem megy kárba; ha csak nagyobb van, az is jó
const robotFixes = {repair:['repair3', 'repair2', 'repair'], shieldup:['shieldup3', 'shieldup2', 'shieldup1']};
const robotFixStock = k => robotFixes[k].reduce((n, a) => n + (profile.stock[a] || 0), 0);
function robotFix(k) {
  const max = k === 'repair' ? maxHp() : shieldCapacity(), lost = max - (k === 'repair' ? player.hp : player.shield);
  const can = robotFixes[k].filter(a => profile.stock[a] > 0 && fixWait(a) <= 0); return can.find(a => fixAmount(a, max) <= lost * 1.2) || can.at(-1);
}
function robotItems(c) {
  const life = player.hp / maxHp() * 100, hot = elapsed - (player.hitAt ?? -99) < 3, want = (k, wait) => c.heal[k].on && life < (k === 'repair' && R.flee === 'tavol' ? Math.max(c.heal[k].p, c.flee.back) : c.heal[k].p) && (R.used[k] || 0) <= R.time && (R.used[k] = R.time + wait);
  if (weaponDelay <= 0 && robotFix('repair') && !(canRefit() && !hot) && want('repair', 1)) weaponAction(robotFix('repair'));
  if (!hot) return;
  if (weaponDelay <= 0 && c.heal.shieldup.on && player.shield < shieldCapacity() * c.heal.shieldup.p / 100 && robotFix('shieldup')) weaponAction(robotFix('shieldup'));
  if (cpuOn('instaShield') && instaReady <= elapsed && profile.stock.mine >= 10 && profile.xenit >= 100 && want('insta', 5)) useInstaShield();
  if (weaponDelay <= 0 && profile.stock.emp > 0 && want('emp', 10)) weaponAction('emp');
  if (profile.stock.homejump > 0 && !canRefit() && want('homejump', 20)) { weaponAction('homejump'); if (canRefit()) R.flee = 'haza'; }
}
// tud-e a helyszínen javítani: Javítórobot, vagy van még Javító a készletben
const robotMends = c => botNow() || c.heal.repair.on && robotFixStock('repair') > 0;
// ----- döntés, másodpercenként ötször -----
function robotThink(c) {
  const foes = targets.filter(u => u.hp > 0 && !isAlly(u)), rule = u => c.foe[robotGroup(u)], life = player.hp / maxHp() * 100;
  const attackers = foes.filter(u => u.combatTarget === player && distance(u, player) < 700);
  // 1. kevés az élet
  if (!R.flee && c.flee.to !== 'nem' && life < c.flee.p) { R.flee = c.flee.to !== 'haza' && robotMends(c) ? 'tavol' : 'haza'; R.foe = R.drop = null; R.fleeAt = R.time; R.chase = 0; R.healed = 0; }
  if (R.flee) {
    // az élet után a pajzsot is megvárja (az magától töltődik), de legfeljebb 40 mp-ig
    const fit = life >= Math.max(c.flee.back, c.flee.p) - .5; if (fit) R.healed ||= R.time;
    if (fit && (player.shield >= shieldCapacity() * c.flee.back / 100 || R.time - R.healed > 40)) R.flee = null;
    else {
      if (R.flee === 'tavol' && !fit && (!robotMends(c) || c.flee.to === 'ott' && R.chase > 25)) R.flee = 'haza'; // nincs mivel, vagy nem hagyják nyugton
      robotHold();
      if (R.flee === 'haza') { if (robotHome('Hazamegy javítani')) R.say = 'Javít az anyahajónál'; }
      else { const near = foes.filter(u => distance(u, player) < 520); R.say = near.length ? 'Menekül' : fit ? 'Töltődik a pajzsa' : 'Helyben javít'; if (near.length) { R.chase += .2; robotAway(near); } else player.destination = R.dest = null; }
      return;
    }
  }
  // 2. tele a raktér
  if (c.cargo !== 'nem' && !R.sellOff && !R.sell && cargoLoad() >= cargoCap()) { if (c.cargo === 'tomor') robotPress(); if (cargoLoad() >= cargoCap() * .85) R.sell = true; }
  if (R.sell) {
    robotHold(); if (!robotHome('Hazaviszi az ércet')) return;
    petUnload(); let g = 0; profile.minerals.forEach((n, i) => { g += Math.round(n * orePrice(i)); profile.minerals[i] = 0; });
    profile.credits += g; R.sell = false; R.sellOff = cargoLoad() >= cargoCap(); saveProfile(); notify('+' + fmt(g) + ' G · eladott érc');
    if (R.sellOff) notify('A rakteret ' + rareOre + ' tölti meg, azt a robot nem adja el');
  }
  // 3. a kijelölt térképre megy
  const allowed = c.maps.filter(i => maps[i] && !maps[i].bossMap && !maps[i].bonus && !maps[i].kint); if (!allowed.length) allowed.push(R.start);
  if (!allowed.includes(R.goal)) { R.goal = allowed.includes(sector) ? sector : allowed[0]; R.stay = 0; }
  if (allowed.length > 1 && sector === R.goal && (R.stay > c.stay * 60 || R.idle > 60)) { R.goal = allowed[(allowed.indexOf(R.goal) + 1) % allowed.length]; R.stay = R.idle = 0; }
  if (sector !== R.goal) { robotHold(); R.foe = R.drop = null; R.say = 'Úton: ' + maps[R.goal].name; if (robotTravel(R.goal)) return; R.goal = R.start = sector; }
  if (robotBan(player, 0)) { const b = maps[sector].base, a = bearing(b, player); robotHold(); R.say = 'Kerüli az idegen anyahajót'; player.destination = R.dest = {x:b.x + Math.cos(a) * (baseRange + 150), y:b.y + Math.sin(a) * (baseRange + 150)}; return; }
  // 4. kitérés
  const threats = foes.filter(u => rule(u) === 'kerul' && distance(u, player) < detectionRadius(u) + 130 || c.mode === 'menekulo' && u.combatTarget === player && distance(u, player) < 600);
  if (threats.length) { R.run = 1.4; if (R.drop) robotSkip(R.drop, 15); R.foe = R.drop = null; }
  if (R.run > 0) { R.run -= .2; robotHold(); R.say = 'Kitér az ellenfél elől'; robotAway(threats.length ? threats : foes.filter(u => distance(u, player) < 900)); return; }
  // 5. harc vagy gyűjtés: ami közelebb van; a támadó mindig előbb
  const fair = u => !robotSkipped(u) && !robotBan(u) && rule(u) !== 'kerul';
  const own = c.mode === 'menekulo' ? [] : attackers.filter(fair), byNear = (a, b) => distance(a, player) - distance(b, player);
  if (R.foe && (!(R.foe.hp > 0) || !targets.includes(R.foe) || isAlly(R.foe) || !fair(R.foe) || (c.mode !== 'tamado' || rule(R.foe) !== 'lo') && R.foe.combatTarget !== player)) R.foe = null;
  if (own.length && R.foe?.combatTarget !== player) { R.foe = own.sort(byNear)[0]; R.drop = null; }
  if (R.drop && (!drops.includes(R.drop) || robotSkipped(R.drop) || !c.gy[robotDropKind(R.drop)])) R.drop = null;
  if (!R.foe && !R.drop) {
    const foe = c.mode === 'tamado' ? foes.filter(u => rule(u) === 'lo' && fair(u)).sort(byNear)[0] : null;
    const scared = foes.filter(u => c.mode === 'menekulo' ? u.faction === undefined : rule(u) === 'kerul');
    const drop = drops.filter(d => c.gy[robotDropKind(d)] && !robotSkipped(d) && !robotBan(d, 10) && !scared.some(u => distance(u, d) < detectionRadius(u) + 150)).sort(byNear)[0];
    if (drop && (!foe || distance(drop, player) < distance(foe, player) * 1.2)) R.drop = drop; else R.foe = foe || null;
    R.since = R.time; R.left = Infinity;
  }
  if (R.foe) return robotFight(R.foe, c);
  robotHold();
  if (R.drop) { R.idle = 0; R.say = 'Begyűjt: ' + robotCollect[robotDropKind(R.drop)][0].split(/[ ,]/)[0].toLowerCase().replace(/ák$/, 'a'); robotGo(R.drop, 4); if (R.time - R.since > 60) robotSkip(R.drop, 60); return; }
  R.idle += .2; R.say = 'Járőrözik';
  if (!R.post || R.postAt !== sector || robotGo(R.post, 40)) { let k = 0; do R.post = {x:random(300, width - 300), y:random(300, height - 300)}; while (robotBan(R.post, 150) && ++k < 30); R.postAt = sector; }
}
function robotFight(foe, c) {
  const d = distance(foe, player), pool = foe.hp + (foe.shield || 0); R.idle = 0;
  if (R.at !== foe) { R.at = foe; R.fightT = R.time; R.since = R.time; R.left = Infinity; }
  if (pool < R.left - .01) { R.left = pool; R.since = R.time; }
  if (R.time - R.since > 30) { robotSkip(foe, 40); R.foe = null; robotHold(); return; } // nem bír vele vagy nem éri utol
  R.say = 'Harcol: ' + (foe.name || foe.title || models[foe.type]?.name || 'ellenfél'); selected = foe;
  if (c.ammo !== 'auto') { const ammo = c.ammo !== 'laser' && profile.stock[c.ammo] > 0 ? c.ammo : 'laser'; if (laserMode !== ammo) { laserMode = ammo; refreshSlots(); } }
  const reach = laserRange();
  if (d <= reach * .97 && !autoFire) { autoFire = true; refreshSlots(); }
  if (d <= reach && c.rocket && c.ammo === 'auto') robotRockets(foe);
  else if (d <= reach && c.rocket && !cpuOn('autoRocket')) { const a = selectedRocket(); if (profile.stock[a] > 0 && fireRocket(a, true)) { profile.lastRocket = a; refillRockets(a); refreshSlots(); } }
  if (d <= reach && c.skill && skill.cool <= 0 && models[hull].ability && models[hull].ability.kind !== 'freeze') useSkill();
  if (d > reach * .9) { robotGo(foe, 1); return; }
  R.side ||= 1; let a, spot; // lőtávon belül köröz, hogy nehezebb legyen eltalálni
  for (let i = 0; i < 2; i++) { a = bearing(foe, player) + .45 * R.side; spot = {x:foe.x + Math.cos(a) * reach * .74, y:foe.y + Math.sin(a) * reach * .74}; if (spot.x > 40 && spot.y > 40 && spot.x < width - 40 && spot.y < height - 40 && !robotBan(spot)) break; R.side *= -1; }
  robotGo(spot, 2);
}
function robotStep(dt) { // az update() hívja minden lépésben
  if (!R.on || !(player?.hp > 0)) return;
  const s = profile.robot; R.time += dt;
  if (!s.owned && !robotSpendTime(s, dt)) { robotStop(robotTime(s) > 0 ? 'mára megvolt a napi 8 óra' : 'lejárt az ideje'); setTimeout(() => { if (mode === 'play') setMode('pause'); }, 0); return; } // szünettel áll meg, hogy a hajó ne maradjon őrizetlenül
  if (gateRun) { robotStop('bónuszkapuban nem dolgozik'); return; }
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].some(k => keys.has(k)) || player.destination && player.destination !== R.dest) R.manual = 4;
  if (R.manual > 0) { R.manual -= dt; R.say = 'Te kormányzol, mindjárt folytatja'; return; }
  if (transit) { R.say = 'Ugrik: ' + maps[transit.gate.to].name; return; }
  if (sector === R.goal) R.stay += dt;
  robotItems(s.cfg); if (R.time >= R.stockAt) { R.stockAt = R.time + 3; robotStock(s.cfg); }
  if ((R.next -= dt) <= 0) { R.next = .2; robotThink(s.cfg); }
}
// Háttérben is dolgozik: a böngésző a nem látszó lapot lelassítja, a külön szál órája viszont megy tovább
let robotThread = null;
function robotWorker() {
  R.tick = performance.now(); if (robotThread) return;
  try { robotThread = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),200)'], {type:'text/javascript'}))); robotThread.onmessage = robotTick; }
  catch (e) { robotThread = setInterval(robotTick, 200); }
}
function robotTick() {
  const now = performance.now(), gap = Math.min(1.5, (now - R.tick) / 1000); R.tick = now;
  if (!R.on) return;
  if (robotCatch) { if (document.hidden) robotCatchSlice(150); return; } // háttérben az óra hajtja a pótlást
  const s = profile.robot, flies = mode === 'play' || mode === 'defeat', lost = s.beat ? Date.now() - s.beat : 0;
  if (flies && lost > robotLost) return robotCatchUp(s.beat); // a gép aludt
  s.beat = flies ? Date.now() : 0; s.run.deaths = R.deaths;
  if (mode === 'defeat') return robotRevive(gap);
  R.dead = 0;
  if (document.hidden && mode === 'play' && !$('systems').open) for (let t = gap; t > .001 && mode === 'play'; t -= .034) update(Math.min(.034, t));
  robotPill();
}
// ----- pótlás: amíg a gép aludt vagy ki volt kapcsolva -----
// A robot 'beat' néven menti, meddig dolgozott. Induláskor vagy ébredéskor a kimaradt időt gyorsítva lejátssza (kb. 60-szoros sebesség, legfeljebb 1 percig),
// a maradékot a lejátszott rész átlagából számolja, a legjobb szakasz nélkül, hogy egy szerencsés zsákmány ne sokszorozódjon. Az idő ugyanúgy fogy, és a napi 8 óra itt is határ.
const robotLost = 60000, robotChunk = 5000, robotChunks = 12;
const robotGains = ['credits', 'crystals', 'experience', 'honor', 'battle', 'dust', 'wisp', 'alloy', 'hardAlloy', 'boxes', 'eventBoxes', 'pilotKills', 'gateParts', 'mapParts', 'logbooks', 'stock', 'mats', 'parts', 'tally'];
function robotSnap() {
  const out = new Map(), walk = (v, path) => { if (typeof v === 'number') out.set(path, v); else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], path + '/' + k); };
  for (const k of robotGains) walk(profile[k], k); return out;
}
function robotAwayBox(html, buttons = []) {
  let n = $('robot-away'); if (!html) { n?.remove(); return null; }
  if (!n) { n = document.createElement('div'); n.id = 'robot-away'; document.body.append(n); }
  n.innerHTML = '<div role="dialog" aria-label="Robotpilóta"><img src="icons/robot/orion-portre.webp?v=2" alt=""><section>' + html + '<p class="btns"></p></section></div>';
  for (const [label, run] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', () => { robotAwayBox(); run?.(); }); n.querySelector('.btns').append(b); }
  return n;
}
function robotCatchUp(from) {
  if (robotCatch) return; const end = Date.now(); robotBoot = 0; if ($('systems').open) $('systems').close();
  try { localStorage.setItem(profileKey + '-robot', JSON.stringify(profile)); } catch {} // mentés a pótlás előttről
  robotCatch = {from, at:from, end, spent:0, chunk:0, snaps:[robotSnap()], counts:robotCounts(), deaths:R.deaths, played:0};
  robotAwayBox('<h3>Amíg távol voltál</h3><p>Orion–7 tovább dolgozott. Most lejátssza a kimaradt időt, ez legfeljebb egy perc.</p><progress max="1" value="0"></progress><small></small>');
  const step = () => { if (!robotCatch) return; if (!document.hidden) robotCatchSlice(40); setTimeout(step, 0); }; step();
}
function robotCatchSlice(ms) {
  const c = robotCatch, t0 = performance.now(); if (!c) return; let over = false;
  try {
    while (performance.now() - t0 < ms) {
      if (!R.on || c.at >= c.end || mode !== 'play' && mode !== 'defeat') { over = true; break; }
      c.at += 34; if (mode === 'defeat') robotRevive(.034); else { R.dead = 0; update(.034); }
    }
  } catch (e) { console.error('Robot pótlás', e); over = true; }
  const used = performance.now() - t0; c.spent += used; c.chunk += used; c.played = c.at - c.from;
  if (R.on) { profile.robot.beat = c.at; profile.robot.run.deaths = R.deaths; }
  if (!over && c.chunk >= robotChunk) { c.chunk = 0; c.snaps.push(robotSnap()); if (c.snaps.length > robotChunks) over = true; }
  const n = $('robot-away'), part = Math.min(1, Math.max(c.spent / (robotChunk * robotChunks), (c.at - c.from) / (c.end - c.from)));
  if (n?.querySelector('progress')) { n.querySelector('progress').value = part; n.querySelector('small').textContent = robotClock((c.at - c.from) / 1000) + ' lejátszva · ' + robotReport(c.counts); }
  if (over) robotCatchEnd();
}
function robotCatchEnd() {
  const c = robotCatch, s = profile.robot; let why = '';
  if (R.on && c.end - c.at > 1000 && c.snaps.length > 3 && (mode === 'play' || mode === 'defeat')) { // a maradék számolva
    const died = R.deaths - c.deaths, limit = died ? (s.cfg.death.max - R.deaths) * c.played / died : Infinity, start = c.at;
    while (c.at < c.end) {
      const step = Math.min(60, (c.end - c.at) / 1000, s.owned ? 60 : Math.max(.01, robotToday(s))); c.at += step * 1000;
      if (!s.owned && !robotSpendTime(s, step)) { why = robotTime(s) > 0 ? 'mára megvolt a napi 8 óra' : 'lejárt az ideje'; break; }
      if (c.at - start >= limit) { why = 'elesett ' + s.cfg.death.max + ' alkalommal, ezért leállt'; break; }
    }
    const times = (c.at - start) / (c.played / (c.snaps.length - 1)), a = c.snaps, last = a[a.length - 1];
    for (const [path, now] of robotSnap()) {
      const d = a.slice(1).map((m, i) => (m.get(path) || 0) - (a[i].get(path) || 0)), sum = d.reduce((t, v) => t + v, 0); if (!sum) continue;
      const rate = sum > 0 ? Math.max(0, sum - Math.max(...d)) / (d.length - 1) : sum / d.length;
      const floor = path === 'credits' ? Math.min(now, 20000) : path === 'crystals' ? Math.min(now, s.cfg.keep) : path === 'honor' ? -Infinity : 0;
      const keys = path.split('/'), leaf = keys.pop(); keys.reduce((o, k) => o[k], profile)[leaf] = Math.max(floor, Math.round(now + rate * times));
    }
    c.guess = c.at - start; R.time += c.guess / 1000;
  }
  if (why) robotStop(why);
  const worked = (c.at - c.from) / 1000, on = R.on, text = robotReport(c.counts, worked); robotCatch = null;
  if (on) { s.beat = Date.now(); R.tick = performance.now(); } else setTimeout(() => { if (mode === 'play') setMode('pause'); }, 0);
  saveProfile(); aiSave(); hud(); refreshSlots(); robotPill();
  robotAwayBox('<h3>Amíg távol voltál</h3><p>Orion–7 <b>' + robotClock(worked) + '</b> dolgozott helyetted.</p><p class="got">' + text + '</p>' + (on ? '' : '<p>Leállt: ' + (s.last?.why || '') + '.</p>') + (c.guess ? '<small>Ebből ' + robotClock(c.played / 1000) + ' lejátszva, a többi ennek az átlagából számolva.</small>' : ''),
    on ? [['Repüljön tovább'], ['Átveszem a kormányt', () => robotStop()]] : [['Rendben']]);
}
addEventListener('load', () => { // a lap újranyitásakor ott folytatja, ahol abbahagyta
  const from = robotBoot; if (!from) return; const s = robotState(); robotStart();
  if (!R.on) { robotBoot = 0; s.beat = 0; s.run = null; saveProfile(); return; }
  if (Date.now() - from > robotLost) robotCatchUp(from); else { robotBoot = 0; s.beat = Date.now(); }
});
// automatikus újraéledés: nagy jutalomnál vagy a hazájától legalább 2 térképre ott, ahol elesett, közelebb az anyahajónál;
// mindig a legerősebbel kezdi (arany, lila, kék, szürke), és azt veszi, amire a tartalékon felül telik
function robotBig(u) { if (!(u?.hp > 0)) return false; if (robotGroup(u) === 'boss') return true; const [g, c] = killReward(u, u.faction !== undefined); return g + c * aiCsValue >= 20000; }
function robotRepairPick(c) {
  const big = robotBig(R.fell) || targets.some(u => c.foe[robotGroup(u)] === 'lo' && distance(u, player) < 1200 && robotBig(u)), far = aiHops(homeSector(), sector) >= 2;
  const list = [...repairOptions].reverse().filter(o => o.home || big || far);
  return list.find(o => profile.credits >= (o.credits || 0) && (!o.crystals || profile.crystals - o.crystals >= c.keep)) || repairOptions[0];
}
function robotRevive(dt) {
  const d = robotState().cfg.death; if (!R.dead) { R.deaths++; R.fell = R.foe; R.foe = R.drop = R.flee = null; }
  R.dead += dt; R.say = 'Vereség · javítja a hajót'; robotPill();
  if (d.o === 'stop') return robotStop('elesett, a beállításod szerint leállt');
  if (R.deaths >= d.max) return robotStop('elesett ' + R.deaths + ' alkalommal, ezért leállt');
  if (R.dead < 2.5) return;
  const want = d.o === 'auto' ? robotRepairPick(robotState().cfg) : repairOptions.find(o => o.rar === d.o), can = want && profile.credits >= (want.credits || 0) && profile.crystals >= (want.crystals || 0);
  R.dead = 0; player.destination = R.dest = null; repairShip(can ? want : repairOptions[0]);
}
// ----- kis sáv a képernyő tetején, amíg repül -----
function robotPill() {
  let n = $('robot-pill');
  if (!n) {
    n = document.createElement('div'); n.id = 'robot-pill'; n.innerHTML = '<button type="button" class="open"><img src="icons/ui/ikon/robot.png" alt=""><span><b></b><small></small></span></button><button type="button" class="stop">Állj</button>';
    n.querySelector('.open').addEventListener('click', () => window.ugNyit?.('s:robot')); n.querySelector('.stop').addEventListener('click', () => robotStop());
    document.querySelector('main').append(n);
  }
  n.hidden = !R.on; if (!R.on) return;
  const s = profile.robot, a = R.say || 'Dolgozik', b = s.owned ? 'Robotpilóta · saját' : 'Robotpilóta · még ' + robotClock(robotToday(s));
  if (n.querySelector('b').textContent !== a) n.querySelector('b').textContent = a; if (n.querySelector('small').textContent !== b) n.querySelector('small').textContent = b;
}
// ----- a bolt Prémium (Ft) lapjának robotkártyája (proto.js hívja) -----
function robotPremium() {
  const s = robotState(), n = s.hours, price = n => fmt(robotForint[n - 1]) + '\u00a0Ft';
  return '<h2>Robotpilóta idő</h2><p class="have">Naponta 1 óra ingyen jár, és még 1 óra G-ért is vehető. Ha ennél is több kell, itt a csomag; a vett idő nem jár le, és csak repülés közben fogy.</p><div class="pgrid"><div class="pcard robot-prem" style="--pc:#6cbcff"><h3>Orion–7</h3><div class="pin"><img src="icons/robot/orion-portre.webp?v=2" alt=""><div><label>Mennyi idő? <select data-robot-hours>'
    + robotHours.map(h => '<option value="' + h + '"' + (h === n ? ' selected' : '') + '>' + h + ' óra · ' + price(h) + '</option>').join('') + '</select></label><small data-robot-rate>' + robotRate(n) + '</small></div></div><div class="pbuy"><span class="pft">' + price(n) + '</span>' + (s.owned ? '<button class="meg" disabled>Megvan</button>' : '<button data-prem="Robotpilóta · ' + n + ' óra">Megveszem</button>') + '</div></div></div>';
}
function robotRate(n) { return 'óránként ' + fmt(robotForint[n - 1] / n) + '\u00a0Ft'; }
document.addEventListener('change', e => { const sel = e.target.closest?.('[data-robot-hours]'); if (!sel) return;
  const s = robotState(), card = sel.closest('.robot-prem'); s.hours = +sel.value; saveProfile(); card.querySelector('.pft').textContent = fmt(robotForint[s.hours - 1]) + '\u00a0Ft'; card.querySelector('[data-robot-rate]').textContent = robotRate(s.hours); const b = card.querySelector('[data-prem]'); if (b) b.dataset.prem = 'Robotpilóta · ' + s.hours + ' óra'; });
// ----- beállítólap -----
function buildRobot(content, text, redraw) {
  const s = robotState(), c = s.cfg, make = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; parent.append(e); return e; };
  const again = () => { saveProfile(); const top = content.scrollTop; redraw(); content.scrollTop = top; };
  const root = make('div', 'rb', content), btn = (parent, label, run, cls = '', off = false) => { const b = make('button', cls, parent); b.type = 'button'; b.textContent = label; b.disabled = off; b.addEventListener('click', run); return b; };
  const tick = (parent, on, label, run, icon) => { const b = make('button', 'rb-tick' + (on ? ' on' : ''), parent, '<i></i>' + (icon ? '<em>' + svgIcon(icon) + '</em>' : '') + '<span></span>'); b.type = 'button'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', String(!!on)); b.querySelector('span').innerHTML = label; b.addEventListener('click', () => { run(); again(); }); return b; };
  const pick = (parent, options, value, run) => { const e = make('select', '', parent); for (const [k, l] of options) { const o = make('option', '', e); o.value = k; o.textContent = l; } e.value = String(value); e.addEventListener('change', () => { run(e.value); saveProfile(); }); return e; };
  const percent = [10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90].map(n => [n, n + '%']);
  const part = (title, tip) => { const b = make('section', 'rb-part', root); make('h3', '', b).textContent = title; if (tip) make('p', '', b).textContent = tip; return b; };
  // „összes” gombok a rész címe mellett: [felirat, művelet, már így van-e]
  const quick = (section, list) => { const bar = make('div', 'rb-all', section); section.querySelector('h3').after(bar); for (const [label, run, done] of list) btn(bar, label, () => { run(); again(); }, '', done); };
  const quickAll = (section, all, none, set, extra = []) => quick(section, [['Összes bepipálása', () => set(true), all], ...extra, ['Összes törlése', () => set(false), none]]);
  // fejléc: kép, állapot, bérlés és vétel
  const head = make('section', 'rb-head', root, '<img src="icons/robot/orion-portre.webp?v=2" alt="Orion–7 robotpilóta"><div><h3>Orion–7 robotpilóta</h3><p>Helyetted repül, amikor nem érsz rá, és csak azt csinálja, amit itt beállítasz neki.</p><p class="rb-state"></p><div class="rb-btns"></div></div>');
  const state = head.querySelector('.rb-state'), row = head.querySelector('.rb-btns');
  state.textContent = R.on ? 'Most repül: ' + R.say : s.owned ? 'A tiéd, bármikor indíthatod.' : robotToday(s) > 0 ? 'Ma még ' + robotClock(robotToday(s)) + ' repülhet.' + (robotTime(s) > robotToday(s) ? ' Összesen ' + robotClock(robotTime(s)) + ' ideje van, a többi holnapra marad.' : '') + ' Csak repülés közben fogy, egy nap legfeljebb 8 óra.' : robotTime(s) > 0 ? 'Mára megvolt a napi 8 óra. A maradék ' + robotClock(robotTime(s)) + ' éjfél után használható.' : 'Mára elfogyott az ideje. Éjfélkor újra kap 1 ingyenes órát.';
  if (R.on) btn(row, 'Leállítás', () => { robotStop(); again(); }, 'main'); else if (robotReady()) btn(row, 'Indítás', () => robotStart(), 'main');
  if (!s.owned) { // három sor: ingyen, G-ért, csomag
    const shop = make('div', 'rb-shop', head.lastChild), line = (title, tip) => { const l = make('div', 'rb-line', shop); make('span', '', l, '<b>' + title + '</b><small>' + tip + '</small>'); return make('div', 'rb-btns', l); };
    const add = (n, text) => { s.left += robotHireTime * n; notify('Robotpilóta: +' + n + ' óra ' + text); again(); hud(); };
    make('em', s.free > 0 ? 'ok' : '', line('Ingyen', 'naponta 1 óra, mindenkinek')).textContent = s.free > 0 ? 'ma még ' + robotClock(s.free) : 'mára elfogyott';
    const price = robotGold(), done = s.goldDay > 0, gold = line('G-ért', 'naponta még 1 óra, az ára a szinteddel nő');
    if (done) make('em', '', gold).textContent = 'mára megvetted'; else btn(gold, fmt(price) + ' G', () => { if (s.goldDay > 0 || profile.credits < price) return; profile.credits -= price; s.goldDay = 1; add(1, 'G-ért'); }, '', profile.credits < price);
    const box = line('Csomag', 'ha ennél is több kell, nem jár le'), sel = pick(box, robotHours.map(n => [n, n + ' óra']), s.hours, v => { s.hours = +v; paint(); }), cost = () => robotHirePrice * s.hours;
    const ft = btn(box, '', () => window.ugNyit?.('p:bolt:1')), cs = btn(box, '', () => { if (profile.crystals < cost()) return; profile.crystals -= cost(); add(s.hours, 'Csillagszívért'); });
    const paint = () => { ft.textContent = fmt(robotForint[s.hours - 1]) + '\u00a0Ft'; cs.textContent = fmt(cost()) + ' ' + crystalName; cs.disabled = profile.crystals < cost(); };
    sel.setAttribute('aria-label', 'Hány óra'); paint();
  }
  const report = R.on ? robotReport() : s.last?.text; if (report) make('p', 'rb-note', head.lastChild).textContent = (R.on ? 'Eddig ' : 'Legutóbb (' + s.last.why.toLowerCase() + ') ') + report;
  // viselkedés
  const how = part('Viselkedés'), cards = make('div', 'rb-modes', how);
  for (const [k, [name, tip]] of Object.entries(robotModes)) { const b = make('button', c.mode === k ? 'on' : '', cards, '<b>' + name + '</b><small>' + tip + '</small>'); b.type = 'button'; b.setAttribute('aria-pressed', String(c.mode === k)); b.addEventListener('click', () => { c.mode = k; again(); }); }
  // gyűjtés
  const gyPart = part('Mit szedjen össze?'), gyKeys = Object.keys(robotCollect), gy = make('div', 'rb-grid', gyPart);
  quickAll(gyPart, gyKeys.every(k => c.gy[k]), gyKeys.every(k => !c.gy[k]), v => gyKeys.forEach(k => { c.gy[k] = v; }));
  for (const [k, [name, icon]] of Object.entries(robotCollect)) tick(gy, c.gy[k], name, () => { c.gy[k] = !c.gy[k]; }, icons[icon] ? icon : '');
  // ellenfelek
  const foe = part('Kivel mit csináljon?', c.mode === 'tamado' ? '' : 'Ebben a viselkedésben senkit nem támad meg magától, de akit „Kerülje el”-re állítasz, azt messziről kikerüli.');
  { // mindenki egyszerre; „Lője le” esetén a Teherhordó békén marad, mert a lelövése becsületbe kerül
    const line = make('div', 'rb-line all', foe), want = (k, r) => k === 'kereskedo' && r === 'lo' ? 'hagy' : r, keys = Object.keys(robotFoes); make('span', '', line).innerHTML = '<b>Mindenki egyszerre</b><small>„Lője le” esetén a Teherhordókat akkor is békén hagyja</small>'; const seg = make('div', 'rb-seg', line);
    for (const [r, label] of Object.entries(robotRules)) { const on = keys.every(k => c.foe[k] === want(k, r)), b = make('button', r + (on ? ' on' : ''), seg); b.type = 'button'; b.textContent = label; b.disabled = r === 'lo' && c.mode !== 'tamado'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { keys.forEach(k => { c.foe[k] = want(k, r); }); again(); }); }
  }
  for (const [k, name] of Object.entries(robotFoes)) { const line = make('div', 'rb-line', foe); make('span', '', line).textContent = name; const seg = make('div', 'rb-seg', line);
    for (const [r, label] of Object.entries(robotRules)) { const b = make('button', r + (c.foe[k] === r ? ' on' : ''), seg); b.type = 'button'; b.textContent = label; b.disabled = r === 'lo' && c.mode !== 'tamado'; b.setAttribute('aria-pressed', String(c.foe[k] === r)); b.addEventListener('click', () => { c.foe[k] = r; again(); }); } }
  if (c.mode !== 'menekulo') {
    const w = make('div', 'rb-line', foe); make('span', '', w).textContent = 'Ezzel a lőszerrel lőjön'; pick(w, [['auto', 'Automatikus, célpont szerint']].concat(laserAmmo.filter(a => a !== 'heal').map(a => [a, gear.find(g => g.action === a).name + (a === 'laser' ? ' (végtelen)' : ' · ' + fmt(profile.stock[a] || 0) + ' db')])), c.ammo, v => { c.ammo = v; again(); });
    if (c.ammo === 'auto') {
      make('p', 'rb-note', foe).textContent = 'Kicsikre 1–2×, nagyobbakra 2–3×, nehezekre 3×, nagyobb szörnyre és főellenségre Szörnyölő. Pilótára előbb Pajzsszívó, aztán 4–6×, rakétákkal.';
      const l = make('div', 'rb-line', foe); make('span', '', l).innerHTML = 'Hogyan bánjon a lőszerrel<small style="display:block;color:#a9bdd0">Vegyes: a gyengékre spórol, bajban és főellenségnél nem</small>'; const seg = make('div', 'rb-seg', l);
      for (const [k, [label]] of Object.entries(robotSpends)) { const b = make('button', 'hagy' + (c.spend === k ? ' on' : ''), seg); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', String(c.spend === k)); b.addEventListener('click', () => { c.spend = k; again(); }); }
    }
    const st = make('div', 'rb-line', foe); tick(st, c.buy, 'Vegyen utánpótlást, ha fogy<small>cella, rakéta, Javító, a bolti áron</small>', () => { c.buy = !c.buy; }); const kl = make('label', '', st); kl.append('ennyi ' + crystalName + ' maradjon '); pick(kl, [0, 500, 2000, 5000, 20000, 50000].map(n => [n, fmt(n)]), c.keep, v => { c.keep = +v; });
    const more = make('div', 'rb-grid', foe); tick(more, c.rocket, c.ammo === 'auto' ? 'Lőjön rakétát és sorozatot is' : 'Lőjön rakétát is (a kiválasztottat)', () => { c.rocket = !c.rocket; }); tick(more, c.skill, 'Használja a hajó képességét (Q)', () => { c.skill = !c.skill; });
  }
  // térképek
  const where = part('Hova mehet?', c.maps.length ? '' : 'Még egyet sem jelöltél ki: ott marad, ahol elindítod.');
  const every = maps.map((m, i) => i).filter(i => !maps[i].bossMap && !maps[i].bonus && !maps[i].kint), mine = every.filter(i => maps[i].faction === profile.faction), same = l => l.length === c.maps.length && l.every(i => c.maps.includes(i));
  quickAll(where, same(every), !c.maps.length, v => { c.maps = v ? [...every] : []; }, [['Csak a saját frakcióm', () => { c.maps = [...mine]; }, same(mine)]]);
  GALAXIS.teruletek.forEach((ter, q) => { // területenként lenyitható, szektoronként csoportosítva
    const box = make('details', 'rb-ter', where), sum = make('summary', '', box), ids = GALAXIS.szektorok.filter(s => s.ter === q).flatMap(s => s.palyak), on = ids.filter(i => c.maps.includes(i)).length;
    box.open = robotOpen[q] ??= on > 0 || factions[profile.faction] && q === profile.faction; box.addEventListener('toggle', () => { robotOpen[q] = box.open; });
    sum.style.setProperty('--c', ter.szin); sum.textContent = (ter.faj ? ter.faj + ' · ' : '') + ter.nev + (on ? ' · ' + on + ' bolygó' : '');
    for (const s of GALAXIS.szektorok) { if (s.ter !== q) continue;
      make('b', 'rb-szek', box).textContent = (s.n ? s.n + '. ' : '') + s.nev + ' · ' + s.lv + '. szint'; const grid = make('div', 'rb-grid maps', box);
      for (const i of s.palyak) tick(grid, c.maps.includes(i), maps[i].name + '<small>' + (maps[i].base ? 'anyabolygó · ' : '') + 'veszély: ' + (maps[i].danger || 'nincs') + '</small>', () => { c.maps = c.maps.includes(i) ? c.maps.filter(x => x !== i) : [...c.maps, i]; }).style.setProperty('--c', ter.szin);
    }
  });
  if (c.maps.length > 1) { const l = make('div', 'rb-line', where); make('span', '', l).textContent = 'Ennyi ideig marad egy térképen'; pick(l, [5, 10, 20, 30, 60].map(n => [n, n + ' perc']), c.stay, v => { c.stay = +v; }); }
  // élet
  const hp = part('Élet és javítás'), healKeys = Object.keys(robotHeals);
  quickAll(hp, healKeys.every(k => c.heal[k].on), healKeys.every(k => !c.heal[k].on), v => healKeys.forEach(k => { c.heal[k].on = v; }));
  for (const [k, [name, tip, icon]] of Object.entries(robotHeals)) { const l = make('div', 'rb-line', hp), h = c.heal[k];
    tick(l, h.on, name + '<small>' + tip + (k === 'insta' ? '' : ' · van: ' + fmt(robotFixes[k] ? robotFixStock(k) : profile.stock[icon] || 0)) + '</small>', () => { h.on = !h.on; }, icon); const r = make('label', '', l); r.append(k === 'shieldup' ? 'ennyi pajzs alatt ' : 'ennyi élet alatt '); pick(r, percent, h.p, v => { h.p = +v; }).disabled = !h.on; }
  { const l = make('div', 'rb-line', hp); make('span', '', l).textContent = 'Ha kevés az élete'; const r = make('label', '', l);
    pick(r, [['ott', 'javítson ott, ahol van; ha nem tud, haza'], ['tavol', 'csak félrehúzódva javítson'], ['haza', 'menjen haza javítani'], ['nem', 'harcoljon tovább']], c.flee.to, v => { c.flee.to = v; }); pick(r, percent.map(([n]) => [n, n + '% alatt']), c.flee.p, v => { c.flee.p = +v; }); pick(r, [60, 75, 90, 100].map(n => [n, n + '%-ig javít']), c.flee.back, v => { c.flee.back = +v; }); }
  make('p', 'rb-note', hp).textContent = 'Az életet a Javítórobot vagy a Javító bárhol visszatölti, a pajzs magától töltődik. Új páncéllemez viszont csak az anyahajónál kerül fel.';
  { const l = make('div', 'rb-line', hp), on = cpuOn('cargo2'); make('span', '', l).innerHTML = 'Ha megtelik a raktér<small style="display:block;color:#a9bdd0">Raktársűrítő: ' + (on ? 'a hajón van' : profile.cpu?.cargo2 ? 'megvan, de nincs a hajón' : 'nincs, addig hazaviszi') + '</small>';
    pick(l, [['tomor', 'tömörítse; ha nem tudja, vigye haza'], ['haza', 'vigye haza és adja el az ércet'], ['nem', 'ne törődjön vele']], c.cargo, v => { c.cargo = v; }); }
  // vereség
  const dead = part('Ha szétlövik'), l1 = make('div', 'rb-line', dead), l2 = make('div', 'rb-line', dead); make('span', '', l1).textContent = 'Hol és hogyan éledjen újra';
  pick(l1, [['auto', 'Automatikus, a legerősebbtől lefelé'], ...[...repairOptions].reverse().map(o => [o.rar, {legend:'Arany', epic:'Lila', rare:'Kék', common:'Szürke'}[o.rar] + ' · ' + (o.home ? 'Anyahajónál, ' : 'Ott, ahol elesett, ') + Math.round(o.hp * 100) + '% élettel · ' + (o.credits ? fmt(o.credits) + ' G' : o.crystals ? o.crystals + ' ' + crystalName : 'ingyen')]), ['stop', 'Ne éledjen újra, álljon le']], c.death.o, v => { c.death.o = v; again(); });
  if (c.death.o === 'auto') make('p', '', dead).textContent = 'Ha nagy jutalom van a közelben (főellenség, drága ellenfél), vagy legalább 2 térképre jár a hazájától, ott éled újra. Közelebb az anyahajónál. Mindig a legerősebb javítással kezdi, amire telik; a megadott Csillagszív-tartalékhoz nem nyúl.';
  make('span', '', l2).textContent = 'Ennyi vereség után álljon le'; pick(l2, [1, 3, 5, 10, 20].map(n => [n, String(n)]), c.death.max, v => { c.death.max = +v; });
  if (c.death.o !== 'auto') make('p', '', dead).textContent = 'Ha nincs elég pénz a választott újraéledésre, az ingyenessel folytatja.';
  make('p', 'rb-note', root).textContent = 'Jó tudni: a játéknak nyitva kell maradnia a böngészőben, és a gép nem alhat el. Másik lapra vagy programra nyugodtan átválthatsz. Ha közben te kormányzol, 4 másodpercre átadja az irányítást, utána folytatja.';
}
