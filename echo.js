// E.C.H.O. – felfogadható társak (TERV 5/o, Sanyi 2026-12-24).
// Egyesült Csillagközi Hivatásos Osztag / Elite Cosmic Hired Operatives.
// Szándékosan egyszerű: egyszer kifizeted, örökre a tiéd, egyszerre egy jön veled, és két fix bónuszt ad (egy fő, egy kisebb); a prémiumok hármat.
// Az árak alapárak, később hangolandók. A képek: dist/echo/<id>.webp.
window.ECHO = (() => {
  // Sanyi szabálya: támadó vagy védő fő bónusz mellé semleges második jár, semleges mellé támadó vagy védő; ne legyen két társ egymás fordítottja
  // perks: [stat, százalék, felirat]; a stat a formation() szorzója (laser, rocket, armor, shield, speed, xp, honor), hozzáadva: evade; dmg: lézer és rakéta együtt; külön bekötve (mul): repair, cargo, box; plate: step()
  const list = [
    {id:'ignar',  name:'Ignar',  text:'lángoló plazmalény, páncélba zárva',      perks:[['laser', 5, 'lézersebzés'], ['repair', 5, 'javítás']], crystals:7500,  color:'#ff923f'},
    {id:'vexis',  name:'Vexis',  text:'négykarú, páncélos rovarlény',            perks:[['rocket', 5, 'rakétasebzés'], ['cargo', 5, 'raktér']], crystals:7500,  color:'#8bdd71'},
    {id:'gorrak', name:'Gorrak', text:'kőember, a repedéseiben izzó lávával',    perks:[['armor', 5, 'páncél'], ['honor', 5, 'becsület']], price:150000,   color:'#d4a883', tip:'A páncélbónusz a felszerelt páncéllemezek pontját növeli'},
    {id:'lumira', name:'Lumira', text:'áttetsző, élő kristály',                  perks:[['shield', 5, 'pajzs'], ['xp', 5, 'tapasztalat']], price:150000,   color:'#4de3d5'},
    {id:'zefir',  name:'Zefir',  text:'ködből és villámokból álló szellemlény',  perks:[['speed', 3, 'sebesség'], ['laser', 2, 'lézersebzés']], price:150000,   color:'#95ddff'},
    {id:'umbra',  name:'Umbra',  text:'árnylény, csak a szeme világít',          perks:[['evade', 3, 'kitérés'], ['box', 5, 'G a dobozokból']], crystals:10000, color:'#b68bef'},
    {id:'drovax', name:'Drovax', text:'ősi, rozsdás harci robot',                perks:[['repair', 10, 'javítás'], ['rocket', 2, 'rakétasebzés']], price:50000,    color:'#efbb55', tip:'A Javító és a javítórobot többet gyógyít'},
    {id:'oolu',   name:'Oolu',   text:'lebegő, csápos űrpolip',                  perks:[['cargo', 10, 'raktér'], ['shield', 2, 'pajzs']], price:50000,    color:'#fa947e'},
    {id:'quorr',  name:'Quorr',  text:'nagyfejű, ravasz űrkalmár',               perks:[['box', 10, 'G a dobozokból'], ['armor', 2, 'páncél']], price:50000,    color:'#d1d556', tip:'A páncélbónusz a felszerelt páncéllemezek pontját növeli'},
    {id:'selith', name:'Selith', text:'háromszemű, ősöreg látnok',               perks:[['xp', 10, 'tapasztalat'], ['evade', 1, 'kitérés']], crystals:10000, color:'#adb3fb'},
    // prémium társak: három bónusz, Csillagszívért (Sanyi 2026-12-24)
    {id:'auvrex', name:'Auvrex', text:'csillagfényből kovácsolt, szárnyas harcos', prem:1, perks:[['dmg', 5, 'sebzés'], ['shield', 5, 'pajzs'], ['repair', 10, 'javítás']], crystals:25000, color:'#ffd35a', tip:'A sebzés a lézerre és a rakétára is érvényes'},
    {id:'thalor', name:'Thalor', text:'folyékony fémből álló, alakváltó őrző', prem:1, perks:[['repair', 10, 'javítás'], ['plate', 5, 'páncéljavítás'], ['evade', 3, 'kitérés']], crystals:25000, color:'#7df5b8', tip:'Páncéljavítás: ha 3 mp-ig nem ér találat, a megkopott páncéllemez másodpercenként 5%-ot javul. Az elveszett lemez nem jön vissza.'},
    {id:'kaelis', name:'Kaelis', text:'csillagködből szőtt, agancsos fejedelem', prem:1, perks:[['xp', 10, 'tapasztalat'], ['speed', 3, 'sebesség'], ['honor', 10, 'becsület']], crystals:25000, color:'#f08bff'}
  ];
  const byId = Object.fromEntries(list.map(e => [e.id, e]));
  // hibás vagy régi mentésnél is ép állapot; aktív csak olyan lehet, akit már felfogadtál
  function state() {
    const s = profile.echo && typeof profile.echo === 'object' ? profile.echo : (profile.echo = {});
    if (!Array.isArray(s.own)) s.own = [];
    if (!s.own.includes(s.on) || !byId[s.on]) s.on = '';
    return s;
  }
  const active = () => byId[state().on] || null;
  const owns = id => state().own.includes(id);
  const pct = stat => (active()?.perks || []).reduce((t, [s, p]) => s === stat ? t + p : t, 0);
  const mul = stat => 1 + pct(stat) / 100;
  function apply(m) { for (const [s, p] of active()?.perks || []) { if (s === 'dmg') { m.laser *= 1 + p / 100; m.rocket *= 1 + p / 100; } if (!(s in m)) continue; if (s === 'evade') m.evade += p / 100; else m[s] *= 1 + p / 100; } }
  // páncéljavítás: a kopott (még meglévő) lemez javul, ha 3 mp-ig nem ér találat; elveszett lemezt nem ad vissza
  function step(dt) {
    const p = pct('plate'); if (!p || !(player?.hp > 0) || elapsed - (player.hitAt ?? -99) <= 3) return;
    const s = shipArmor(), i = s.plates.findIndex(n => n > 0); if (i < 0 || !(s.wear > 0)) return;
    s.wear = Math.max(0, s.wear - plateTiers[i].v * p / 100 * dt); armorDirty = true;
  }
  const perkText = e => e.perks.map(([, p, l]) => '+' + p + '% ' + l).join(' · ');
  const canSwap = () => typeof canRefit !== 'function' || mode === 'intro' || mode === 'over' || canRefit();
  const afford = e => profile.credits >= (e.price || 0) && profile.crystals >= (e.crystals || 0);
  function sync() {
    if (player) { player.hp = Math.min(player.hp, maxHp()); player.shield = Math.min(player.shield, shieldCapacity()); }
    saveProfile(); hud();
  }
  function hire(id) {
    const e = byId[id], s = state(); if (!e) return 'Nincs ilyen társ';
    if (owns(id)) return e.name + ' már a csapatodban van';
    if (!afford(e)) return 'Hiányzik: ' + (e.price ? fmt(e.price - profile.credits) + ' G' : fmt(e.crystals - profile.crystals) + ' ' + crystalName);
    profile.credits -= e.price || 0; profile.crystals -= e.crystals || 0; s.own.push(id);
    const joins = !s.on && canSwap(); if (joins) s.on = id; // az első társ rögtön veled jön, ha épp cserélhetsz
    sync();
    return e.name + ' csatlakozott az E.C.H.O. csapatodhoz' + (joins ? ', és veled tart' : '');
  }
  function pick(id) {
    const e = byId[id], s = state(); if (!e || !owns(id)) return 'Előbb fogadd fel';
    if (s.on === id) return e.name + ' már veled van';
    if (!canSwap()) return 'Társat cserélni a saját anyahajód zöld körén belül vagy a kezdőképernyőn lehet';
    s.on = id; sync();
    return 'Veled tart: ' + e.name + ' · ' + perkText(e);
  }
  return {list, step, active, owns, mul, apply, perkText, afford, hire, pick, canSwap};
})();
