// ===== Okos harc (Sanyi 2026-12-24): ki ellen milyen cella és rakéta való =====
// Közös a robotpilótának és a gépi pilótáknak. Kis ellenfél: 1×, legfeljebb 2×. Nagyobb: 2×, legfeljebb 3×. Nehéz: 3×.
// Nagyobb szörny és főellenség: Szörnyölő. Pilóta: előbb Pajzsszívó, amíg van pajzsa, aztán 4–6×, rakétával és sorozattal.
// költekezés: 0 = tartalékol, 1 = vegyes, 2 = pazarol
function fightKind(u) {
  if (u === player || u.faction !== undefined) return 'pilota';
  const m = models[u.type] || {}, tough = m.tough || 0;
  if (m.trader) return 'nagy';
  if (m.boss || u.worldBoss || u.titan) return 'szorny';
  if (u.heavy) return m.creature ? 'szorny' : 'nehez';
  return tough < 3 ? 'kicsi' : m.creature ? 'szorny' : 'nagy';
}
function fightShield(u) { return u === player ? player.shield / Math.max(1, shieldCapacity()) : (u.shield || 0) / Math.max(1, u.maxShield || u.shield || 1); }
function fightPool(u) { return u.hp + (u.shield || 0); }
// sorrendben a jó cellák; hit = egy sima lövés sebzése, time = mióta tart a harc (mp), shotTime = egy lövés átlagos ideje
function fightCells(u, spend, hit, time = 0, shotTime = .25) {
  const shots = fightPool(u) / Math.max(.01, hit);
  switch (fightKind(u)) {
    case 'kicsi': return spend === 2 || spend === 1 && shots > 12 ? ['pulse'] : [];
    case 'nagy': return spend === 2 || spend === 1 && shots > 30 ? ['x3', 'pulse'] : spend === 1 || shots > 12 ? ['pulse'] : [];
    case 'nehez': return ['x3', 'pulse'];
    case 'szorny': return ['xa', 'x3', 'pulse'];
  }
  const cells = spend === 2 ? ['x6', 'pvp', 'x4', 'x3', 'pulse'] : ['x4', 'x6', 'pvp', 'x3', 'pulse'];
  // Pajzsszívó: ha pár másodperc alatt lejön a pajzs, végig; nagy pajzsnál váltogatja a támadó cellával
  const quick = (u.shield || 0) / Math.max(.01, hit * 2) * shotTime < 10;
  return fightShield(u) > .12 && (quick || Math.floor(time / 4) % 2 === 0) ? ['ion', ...cells] : cells;
}
function fightRockets(u, spend, hit) {
  const kind = fightKind(u), shots = fightPool(u) / Math.max(.01, hit);
  if (kind === 'kicsi' || kind !== 'pilota' && shots < (spend === 2 ? 6 : 12) || kind === 'nagy' && spend === 0) return [];
  if (kind === 'pilota') return spend ? ['rocket4', 'rocket3', 'rocket2', 'rocket'] : ['rocket2', 'rocket', 'rocket3', 'rocket4'];
  return spend === 2 ? ['rocket4', 'rocket3', 'rocket2', 'rocket'] : ['rocket', 'rocket2', 'rocket3'];
}
function fightSalvos(u, spend, hit, turn = 0) {
  const kind = fightKind(u), shots = fightPool(u) / Math.max(.01, hit);
  if (kind === 'pilota') { const strong = spend ? ['obr', 'cbr', 'hstrm', 'eco'] : ['eco', 'hstrm', 'obr', 'cbr']; return fightShield(u) > .15 && turn % 2 === 0 ? ['sar2', 'sar1', ...strong] : strong; }
  if (kind === 'kicsi' || kind === 'nagy' && spend < 2 || shots < 25) return [];
  return spend === 2 || models[u.type]?.boss ? ['ubr', 'hstrm', 'eco'] : ['eco', 'hstrm'];
}
// az első, amiből van; a Viharcella két lövés közt tölt, addig a következő jó cella megy
function fightPick(list, stock) { return list.find(a => stock[a] >= 1) || 'laser'; }

// ----- gépi pilóták: a jellemük, a pénzük és a helyzetük dönti el, mennyire spórolnak -----
function aiSpend(p, desperate) {
  if (desperate || aiElit(p) && p.c > 3000 && !(p.saveKey && !p.keys.bossKey)) return 2; // az élpilóta nem ül a pénzén
  let n = {bekes:0, vegyes:1, harcias:2}[aiStyle(p)];
  if (p.c > 15000) n++; if (p.c < 150 || p.saveKey && !p.keys.bossKey) n--;
  return clamp(n, 0, 2);
}
function aiFight(unit, p, target) { // [költekezés, egy sima lövés sebzése, mióta lövi ugyanazt]
  if (unit.fightAt !== target) { unit.fightAt = target; unit.fightT = elapsed; }
  const pilot = fightKind(target) === 'pilota';
  return [aiSpend(p, pilot && unit.hp < unit.maxHp * .4), pilot ? unit.kit.shotP : unit.kit.shotA, elapsed - unit.fightT];
}
function aiFireCell(unit, p, target) {
  const [spend, hit, time] = aiFight(unit, p, target);
  // az élpilóta addig szívja az ellenfele pajzsát, amíg a sajátja nincs tele: amit elvesz, azt meg is kapja
  if (aiElit(p) && fightKind(target) === 'pilota' && p.stock.ion >= 1 && fightShield(target) > .03 && unit.shield < unit.maxShield * .9) return 'ion';
  const cell = fightPick(fightCells(target, spend, hit, time, unit.kit.cadence * laserBurstPace + laserReloadTime / laserMagSize), p.stock);
  return cell;
}
function aiSalvo(unit, p, target, aim) { // sorozatrakéta: csak annak, aki vett rakétavetőt; ugyanaz a töltés és sebzés, mint a tiéd
  const l = launchers[p.launcher]; if (!l || (unit.scool || 0) > elapsed) return false;
  const [spend, hit] = aiFight(unit, p, target), key = fightPick(fightSalvos(target, spend, hit, unit.salvoTurn || 0), p.stock);
  if (key === 'laser') { unit.scool = elapsed + 1; return false; }
  const v = salvoTypes[key], n = Math.min(l.size, Math.floor(p.stock[key])), pilot = fightKind(target) === 'pilota', dmg = v.alien && !pilot ? v.alien : v.pvp && pilot ? v.pvp : v.dmg || v.drain;
  p.stock[key] -= n; aiPotlo(p, key); unit.salvoTurn = (unit.salvoTurn || 0) + 1; unit.scool = elapsed + salvoCool * (p.launcher >= 2 ? .8 : 1);
  for (let i = 0; i < n; i++) {
    fire(unit, aim + (i - (n - 1) / 2) * .22, target === player, target, v.hit && Math.random() > v.hit ? 0 : dmg, v.color, 'raketa');
    const shot = shots[shots.length - 1]; shot.rocket = true; shot.kind = 'salvo'; shot.model = key; shot.drain = !!v.drain && fightShield(target) > 0; if (v.leech) shot.leech = v.leech; rocketLaunch(shot, i % 2 ? 1 : -1, i);
  }
  return true;
}
// a pajzsszívás a lövőt tölti: téged vagy a gépi pilótát
function drainTo(from, n) { if (from?.aiId !== undefined) from.shield = Math.min(from.maxShield, from.shield + n); else player.shield = Math.min(shieldCapacity(), player.shield + n); }
// ugyanez a nem látott szektorokban: mennyi idő alatt végez vele, és mennyi cella fogy
function aiOffCell(p, m, k) {
  const cell = fightPick(fightCells(m, aiSpend(p), k.shotA), p.stock), full = (m.hp + m.shield) / k.dps, mult = ammoMult[cell]; if (cell === 'laser') return {cell, n:0, fight:full};
  const need = (m.hp + m.shield) / k.shotA, n = Math.min(Math.floor(p.stock[cell]), Math.ceil(need / mult)); return {cell, n, fight:full * (n + Math.max(0, need - n * mult)) / Math.max(need, 1)};
}
function aiDuelPower(p) { // párbajban a legjobb megmaradt cella erejével lő
  const [cell, mult] = [['x6', 6], ['pvp', 5], ['x4', 4], ['x3', 3], ['pulse', 2]].find(([a]) => p.stock[a] >= 60) || [];
  if (!cell) return 1; p.stock[cell] -= 60; aiPotlo(p, cell); return mult;
}
// utánpótlás: mindenki a saját vagyonához mérve vesz; aki gyűjtöget, kevesebbet, de annak is telik rá
// Lőszerpótló és Rakétapótló a gépi pilótáknak is (Sanyi 2026-12-26: ugyanúgy meg kell venniük, mint neked): 100 alatt magától vesz, a bolti áron.
// Akinek nincs, az csak harcon kívül tud vásárolni. Aki kifogyna a pénzből, annál kikapcsolva marad.
function aiPotlo(p, key) {
  if (key === 'laser' || p.stock[key] >= 100) return; const cella = !!ammoMult[key]; if (!p.cpu?.[cella ? 'ammoBuy' : 'rocketBuy']) return;
  const g = !cella && market.find(e => e[0] === key), e = g || crystalMarket.find(e => e[0] === key); if (!e) return;
  const n = cella ? e[1] * 10 : 500, ar = e[2] * n / e[1], cur = g ? 'g' : 'c'; if (p[cur] < ar * 3 || !g && p.saveKey && !p.keys.bossKey && p.c < ar + 3500) return;
  p[cur] -= ar; p.stock[key] = (p.stock[key] || 0) + n;
}
function aiHarcban(p) { return p.sector === sector && targets.some(u => u.aiId === p.id && u.hp > 0 && u.combatTarget?.hp > 0); }
function aiArms(p, buy) {
  for (const [k, kell] of [['ammoBuy', 18000], ['rocketBuy', 30000]]) if (!p.cpu?.[k] && p.c > kell && !(p.saveKey && !p.keys.bossKey)) { p.c -= cpuList.find(c => c.key === k).crystals; p.cpu = {...p.cpu, [k]:1}; }
  const spend = aiSpend(p), rich = p.c > 20000 ? 10 : p.c > 5000 ? 4 : p.c > 1500 ? 2 : 1, saving = p.saveKey && !p.keys.bossKey && p.c < 3500;
  if (!p.launcher && p.g > 600000) { p.g -= launchers[1].price; p.launcher = 1; }
  if ((p.launcher || 0) < 2 && p.c > 40000 && !saving) { p.c -= Math.round(launchers[2].crystals * tierPrice[2]); p.launcher = 2; } // Rakétavető III, ugyanannyiért, mint neked
  buy(market, 'rocket', 20 + 20 * spend, .2); if (p.g > 60000) buy(market, 'rocket2', 20 + 20 * spend, .1);
  if (p.launcher) { buy(market, 'eco', 20 + 20 * spend, .12); if (spend) buy(market, 'sar1', 20, .08); }
  if (p.keys.bossKey) buy(crystalMarket, 'xa', 1500, .5);
  if (aiElit(p)) buy(market.some(e => e[0] === 'emp') ? market : crystalMarket, 'emp', 6, .06);
  const c = (action, target, share) => buy(crystalMarket, action, target * rich, share);
  if (saving) { c('xa', 300, .12); if (p.c > 800) c('x3', 100, .1); return; } // Bosskulcsra gyűjt: csak a vadászathoz valót veszi
  c('xa', 600, .2); c('x3', 200 + 100 * spend, .14); c('pulse', 200 + 100 * spend, .1);
  c('ion', 100, .06); c('x6', spend ? 100 : 50, .05 + .06 * spend); if (spend === 2) c('pvp', 60, .08);
  if (p.c > 3000 && spend) { c('rocket3', 20, .04); if (spend === 2) c('rocket4', 20, .05); }
  if (p.launcher && p.c > 5000) { c('hstrm', 10, .05); if (spend) { c('obr', 10, .05); c('ubr', 10, .05); c('sar2', 10, .03); } if (spend === 2) c('cbr', 10, .05); }
}

// ----- robotpilóta -----
const robotSpends = {tartalek:['Tartalékol', 0], vegyes:['Vegyes', 1], pazarol:['Pazarol', 2]};
const robotAuto = () => robotOn() && profile.robot.cfg.ammo === 'auto';
function robotSpend(target) { // a vegyes helyzet szerint dönt: bajban és főellenségnél nem spórol
  const n = robotSpends[profile.robot.cfg.spend]?.[1] ?? 1;
  return n === 1 && (fightKind(target) === 'pilota' && player.hp < maxHp() * .4 || target.worldBoss || target.titan) ? 2 : n;
}
function robotCell(target) { // minden lövés előtt (laserShot)
  if (!robotAuto() || !(target?.hp > 0)) return;
  const time = R.at === target ? R.time - (R.fightT ?? R.time) : 0, list = fightCells(target, robotSpend(target), laserDamage(target), time, models[hull].cadence * laserBurstPace + laserReloadTime / laserMagSize);
  R.wants = list; const cell = fightPick(list, profile.stock);
  if (cell === laserMode) return; laserMode = cell;
  if ((R.drawAt || 0) <= R.time) { R.drawAt = R.time + .5; refreshSlots(); }
}
function robotRockets(target) {
  const spend = robotSpend(target), hit = laserDamage(target), go = a => { if (!a || a === 'laser' || !fireRocket(a, true)) return false; refillRockets(a); refreshSlots(); return true; };
  if (profile.launcher && !((rocketReady.salvo || 0) > elapsed)) { R.salvos = fightSalvos(target, spend, hit, R.turn || 0); if (go(fightPick(R.salvos, profile.stock))) R.turn = (R.turn || 0) + 1; }
  if (fightKind(target) === 'pilota') for (const a of ['rpierce', 'rblind', 'rslow']) if (profile.stock[a] > 0 && !((rocketReady[a] || 0) > elapsed) && go(a)) break;
  if (!(rocketDelay > 0)) { R.rockets = fightRockets(target, spend, hit); go(fightPick(R.rockets, profile.stock)); }
}
function robotStock(c) { // utánpótlás: csak azt veszi, amire épp szüksége volt, és a megadott tartalékhoz nem nyúl
  if (!c.buy) return;
  const spend = robotSpends[c.spend]?.[1] ?? 1, top = [50, 250, 500][spend], goldKeep = 20000;
  const offer = a => { const g = market.find(e => e[0] === a), s = crystalMarket.find(e => e[0] === a); return g ? {n:g[1], g:g[2], c:0} : s ? {n:s[1], g:0, c:s[2]} : null; };
  const buy = (list, low) => { for (const a of list || []) { if ((profile.stock[a] || 0) >= low) return; const o = offer(a);
    if (!o || o.c > (low < 20 ? top / 5 : top) || o.g && profile.credits - o.g < goldKeep || o.c && profile.crystals - o.c < c.keep) continue;
    profile.credits -= o.g; profile.crystals -= o.c; profile.stock[a] = (profile.stock[a] || 0) + o.n; notify('+' + o.n + ' ' + (gear.find(g => g.action === a)?.name || rocketTypes[a]?.name || salvoTypes[a]?.name || a) + ' (a robotpilóta vette)'); saveProfile(); return; } };
  if (c.ammo === 'auto') buy(R.wants, 20);
  if (c.ammo === 'auto' && c.rocket) { buy(R.rockets, 3); if (profile.launcher) buy(R.salvos, 5); }
  if (c.heal.repair.on) buy(['repair'], 3);
  R.wants = R.rockets = R.salvos = null;
}
// a raktér tömörítése: a nyers ércből finomított anyag lesz, az nem foglal helyet
function robotPress() {
  if (!cpuOn('cargo2')) return false;
  const made = [0, 0]; let any = true;
  while (any) { any = false; for (const i of [0, 1]) { const r = refineRecipes[i]; if (r.can()) { r.pay(); profile[r.key]++; made[i]++; any = true; } } }
  if (!made[0] && !made[1]) return false;
  saveProfile(); hud?.(); notify('+' + made.map((n, i) => n ? fmt(n) + ' ' + refineRecipes[i].name : '').filter(Boolean).join(' és ') + ' · tömörített raktér'); return true;
}
