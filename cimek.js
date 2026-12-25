// Viselhető címek (Sanyi 2026-12-24): lelövésekért és ládákért kiérdemelhető jelölés a hajó alatt; te kapcsolod be, melyik látszódjon.
// Kulcs: 'szorny:2' = fajta és fokozat · 'elso:szorny' = a galaxis legjobbja, egyszerre csak egy pilótáé · 'faj:slime:1' = egy szörnyfajta irtója
const titleKinds = {
  szorny:{label:'Szörny lelőve', need:[100, 1000, 10000], names:['Szörnyvadász', 'Könyörtelen szörnyvadász', 'Szörnyek réme'], first:'Első szörnyvadász'},
  pilota:{label:'Ellenséges pilóta lelőve', need:[10, 100, 1000], names:['Fejvadász', 'Könyörtelen fejvadász', 'Pilóták réme'], first:'Első fejvadász'},
  boss:{label:'Főellenség lelőve', need:[10, 100, 500], names:['Óriásölő', 'Könyörtelen óriásölő', 'Óriások réme'], first:'Első óriásölő'},
  kaloz:{label:'Kalóz lelőve', need:[50, 500, 5000], names:['Kalózvadász', 'Könyörtelen kalózvadász', 'Kalózok réme'], first:'Első kalózvadász'},
  esemeny:{label:'Eseményszörny lelőve', need:[50, 500, 5000], names:['Ünneprontó', 'Könyörtelen ünneprontó', 'Ünnepek réme']},
  kereskedo:{label:'Teherhordó lelőve', need:[10, 50, 250], names:['Útonálló', 'Könyörtelen útonálló', 'Kereskedők réme']},
  levi:{label:'Ősi Leviatán legyőzve veled', need:[1, 10, 50], names:['Leviatán-vadász', 'Könyörtelen Leviatán-vadász', 'Leviatánok réme']},
  ladak:{label:'Láda felvéve', need:[100, 1000, 10000], names:['Kincskereső', 'Megszállott kincskereső', 'Kincsek ura'], first:'Első kincskereső'}
};
const titleSpeciesNeed = [250, 1000, 5000];
const titleColors = ['', '#eda06a', '#e6f0fa', '#ffd23c', '#d9a0ff']; // bronz, ezüst, arany, első
const titleTierNames = ['', 'bronz', 'ezüst', 'arany'];
const titlePirates = ['marauder', 'raider', 'plunderer', 'annihilator', 'warlord', 'ollos', 'villa', 'porolyfej', 'erod', 'gyurus', 'korona'];
const titleFirsts = {}; // fajta → {me:true} vagy {p}
function titleKindsOf(t) {
  const m = models[t.type]; if (t.faction !== undefined || !m) return [];
  if (m.trader) return ['kereskedo'];
  const out = ['szorny']; if (m.boss || t.titan) out.push('boss'); if (titlePirates.includes(t.type)) out.push('kaloz'); if (t.type.startsWith('ev_')) out.push('esemeny');
  return out;
}
const titleSpecies = type => type.replace(/^(ev_[a-z]+?)[123]$/, '$1');
function titleSpeciesName(key) { return (models[key] || models[key + '1'])?.name.split(' · ')[0] || key; }
function titleTally() { const t = profile.tally ||= {}; t.faj ||= {}; return t; }
function titleAdd(kind) { const t = titleTally(); t[kind] = (t[kind] || 0) + 1; }
function titleKill(target) { // a játékos lelőtte
  const kinds = titleKindsOf(target); kinds.forEach(titleAdd);
  if (kinds[0] === 'szorny' && !kinds.includes('boss')) { const f = titleTally().faj, k = titleSpecies(target.type); f[k] = (f[k] || 0) + 1; }
}
function titleKillAi(p, target) { const t = p.tally ||= {}; for (const k of titleKindsOf(target)) if (k !== 'szorny') t[k] = (t[k] || 0) + 1; }
function titleCount(kind, p) { // p nélkül: a játékos
  if (kind === 'pilota') return (p || profile).pilotKills || 0;
  if (kind === 'ladak') return (p || profile).boxes || 0;
  return p ? kind === 'szorny' ? Math.max(0, p.kills - p.pilotKills) : p.tally?.[kind] || 0 : titleTally()[kind] || 0;
}
// szolgálati évek (Sanyi 2026-12-24): az első indulás napjától számított naptári évek, egyelőre 10-ig
const serviceMax = 10;
function serviceDate(years) { const d = new Date(profile.born); d.setFullYear(d.getFullYear() + years); return d; }
function serviceYears() { profile.born ||= Date.now(); let n = 0; while (n < serviceMax && Date.now() >= serviceDate(n + 1)) n++; return n; }
const serviceTier = n => n >= 10 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : 1;
const serviceName = n => n >= serviceMax ? n + ' éve pilóta · az űr veteránja' : n + ' éve pilóta';
const titleTier = (n, need) => need.filter(x => n >= x).length;
// a kulcshoz tartozó felirat és fokozat; null, ha (már) nem jár
function titleInfo(key) {
  const [a, b, c] = (key || '').split(':');
  if (a === 'elso') return titleKinds[b]?.first && titleFirsts[b]?.me ? {text:titleKinds[b].first, tier:4, sym:b} : null;
  if (a === 'ev') return +b && serviceYears() >= +b ? {text:serviceName(+b), tier:serviceTier(+b), num:+b} : null;
  if (a === 'faj') { const tier = +c, name = titleSpeciesName(b); return titleTier(titleTally().faj[b] || 0, titleSpeciesNeed) >= tier && tier ? {text:[name + '-irtó', 'Könyörtelen ' + name + '-irtó', name + ' réme'][tier - 1], tier, sym:'faj'} : null; }
  const k = titleKinds[a], tier = +b; return k && tier && titleTier(titleCount(a), k.need) >= tier ? {text:k.names[tier - 1], tier, sym:a} : null;
}
function titleEarned() {
  const out = [];
  for (let i = serviceYears(); i > 0; i--) out.push('ev:' + i);
  for (const [k, d] of Object.entries(titleKinds)) { for (let i = titleTier(titleCount(k), d.need); i > 0; i--) out.push(k + ':' + i); if (titleFirsts[k]?.me) out.push('elso:' + k); }
  for (const [s, n] of Object.entries(titleTally().faj)) for (let i = titleTier(n, titleSpeciesNeed); i > 0; i--) out.push('faj:' + s + ':' + i);
  return out;
}
// 10 mp-enként (aiMarks): ki az első miben, a gépi pilóták címe, és szól, ha új címet szereztél vagy elvesztetted az elsőséget
let titleClock = 0;
function titleTick() {
  { const t = Date.now(); if (mode === 'play' && titleClock) profile.playSec = (profile.playSec || 0) + Math.min(20, (t - titleClock) / 1000); titleClock = mode === 'play' ? t : 0; } // játékidő
  for (const [k, d] of Object.entries(titleKinds)) {
    if (!d.first) continue;
    let best = titleCount(k), who = best >= d.need[0] ? {me:true} : null; best = Math.max(best, d.need[0] - 1);
    for (const p of aiRoster) { const n = titleCount(k, p); if (n > best) { best = n; who = {p}; } }
    titleFirsts[k] = who ? {...who, n:best} : null;
  }
  for (const p of aiRoster) {
    let pick = null;
    for (const [k, d] of Object.entries(titleKinds)) {
      const first = titleFirsts[k]?.p === p, tier = first ? 4 : titleTier(titleCount(k, p), d.need); if (!tier) continue;
      const w = tier + .9 * aiDice(p.id, 700 + k.length * 7 + k.charCodeAt(0)); if (!pick || w > pick.w) pick = {w, text:first ? d.first : d.names[tier - 1], tier, sym:k};
    }
    aiC(p).title = pick && pick.tier > 1 ? pick : null; // bronzot nem mutatnak, hogy ne legyen tele a képernyő
  }
  if (mode !== 'play') return;
  const now = titleEarned(), seen = profile.titleSeen ||= [], fresh = now.filter(k => !seen.includes(k)), lost = seen.filter(k => k.startsWith('elso:') && !now.includes(k));
  if (!fresh.length && !lost.length) return;
  profile.titleSeen = [...seen.filter(k => !lost.includes(k)), ...fresh]; saveProfile();
  if (fresh.length) { const best = fresh.map(titleInfo).sort((a, b) => b.tier - a.tier)[0]; notify('Új cím: ' + best.text + ' · a Rang lap Címek fülén kapcsolhatod be'); }
  else notify('Elvesztetted: ' + titleKinds[lost[0].slice(5)].first + ' · valaki megelőzött');
}
// saját jel címfajtánként, 100×100-as hatszögbe; C: a fokozat színe, D: a sötét háttér
const titleSymbols = {
  szorny:'<path d="M30 28Q40 48 33 74Q45 54 40 27ZM45 24Q56 48 48 79Q61 54 56 23ZM61 27Q71 48 64 74Q76 52 71 28Z" fill="C"/>',
  pilota:'<circle cx="50" cy="50" r="19" fill="none" stroke="C" stroke-width="6"/><path d="M50 22V38M50 62V78M22 50H38M62 50H78" stroke="C" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="C"/>',
  boss:'<path d="M24 24Q26 42 36 43Q50 34 64 43Q74 42 76 24Q86 46 68 55Q68 64 62 67V77H38V67Q32 64 32 55Q14 46 24 24Z" fill="C"/><path d="M37 54L47 58L40 63ZM63 54L53 58L60 63Z" fill="D"/><path d="M46 69V77M54 69V77" stroke="D" stroke-width="3"/>',
  kaloz:'<path d="M26 60L74 80M74 60L26 80" stroke="C" stroke-width="7" stroke-linecap="round"/><path d="M50 21Q70 21 70 41Q70 51 62 55V64H38V55Q30 51 30 41Q30 21 50 21Z" fill="C" stroke="D" stroke-width="3"/><circle cx="42" cy="42" r="5.5" fill="D"/><circle cx="58" cy="42" r="5.5" fill="D"/><path d="M50 48L47 54H53Z" fill="D"/>',
  esemeny:'<path d="M29 46H71V74H29Z" fill="C"/><path d="M26 37H74V46H26Z" fill="C" stroke="D" stroke-width="2"/><path d="M50 37V74" stroke="D" stroke-width="6"/><path d="M50 36Q34 34 36 25Q44 20 50 36Q56 20 64 25Q66 34 50 36Z" fill="none" stroke="C" stroke-width="5"/>',
  kereskedo:'<path d="M41 24H59L55 35Q74 46 73 62Q72 77 50 77Q28 77 27 62Q26 46 45 35Z" fill="C"/><path d="M58 50Q51 45 45 51Q40 58 45 64Q51 69 58 64V58H51" fill="none" stroke="D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  levi:'<path d="M50 78V26M32 32V44Q32 56 50 56Q68 56 68 44V32" fill="none" stroke="C" stroke-width="7" stroke-linecap="round"/><path d="M50 17L58 31H42ZM32 23L39 36H25ZM68 23L75 36H61Z" fill="C"/>',
  ladak:'<path d="M27 47V40Q27 28 39 28H61Q73 28 73 40V47Z" fill="C"/><path d="M27 51H73V74H27Z" fill="C"/><path d="M44 44H56V60H44Z" fill="C" stroke="D" stroke-width="3.5"/><circle cx="50" cy="52" r="3" fill="D"/>',
  faj:'<ellipse cx="50" cy="63" rx="15" ry="12.5" fill="C"/><ellipse cx="29" cy="49" rx="6" ry="8.5" fill="C"/><ellipse cx="42" cy="35" rx="6" ry="9.5" fill="C"/><ellipse cx="58" cy="35" rx="6" ry="9.5" fill="C"/><ellipse cx="71" cy="49" rx="6" ry="8.5" fill="C"/>'
};
function titleIcon(tier, sym, num) { // num: szolgálati év száma a jel helyett; a galaxis elsője szárnyat kap
  const c = titleColors[tier], first = tier === 4, wings = first ? [-1, 1].map(m => [0, 1, 2].map(k => '<path d="M' + (50 + m * 30) + ' ' + (58 + k * 9) + 'L' + (50 + m * (62 - k * 7)) + ' ' + (34 + k * 11) + 'L' + (50 + m * (58 - k * 7)) + ' ' + (48 + k * 10) + 'L' + (50 + m * 30) + ' ' + (68 + k * 7) + 'Z" fill="' + c + '"/>').join('')).join('') : '';
  const mark = num ? '<text x="50" y="' + (num > 9 ? 66 : 69) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="' + (num > 9 ? 46 : 54) + '" font-weight="900" fill="' + c + '">' + num + '</text>' : titleSymbols[sym].replace(/"C"/g, '"' + c + '"').replace(/"D"/g, '"#0b1626"');
  return '<svg ' + (first ? 'class="wide" viewBox="-15 2 130 96"' : 'viewBox="4 2 92 96"') + ' aria-hidden="true">' + wings + '<polygon points="' + rankHex + '" fill="#0b1626" stroke="' + c + '" stroke-width="7" stroke-linejoin="round"/>' + mark + '</svg>';
}
// a jel a névtáblán van, a csákány vagy kard után (Sanyi 2026-12-24); a felirat csak a kijelölt pilóta csíkjai alatt
const titlePlate = title => plateImage('t' + title.tier + (title.num || title.sym), () => titleIcon(title.tier, title.sym, title.num));
function drawTitle(x, y, title) {
  if (!title) return;
  ctx.save(); ctx.font = 'bold 10.5px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#050910e0'; ctx.strokeText(title.text, x, y);
  ctx.fillStyle = titleColors[title.tier]; ctx.fillText(title.text, x, y);
  ctx.restore();
}
// ----- Rang lap, Címek fül -----
function buildTitles(content, text, redraw) {
  aiInit(); aiMarks();
  const worn = titleInfo(profile.title), box = (cls, parent = content) => { const e = document.createElement('div'); e.className = cls; parent.append(e); return e; };
  const wear = key => { profile.title = key; saveProfile(); const top = content.scrollTop; redraw(); content.scrollTop = top; };
  const head = box('cim-now'); head.innerHTML = worn ? titleIcon(worn.tier, worn.sym, worn.num) + '<span>Most viselt cím<b style="color:' + titleColors[worn.tier] + '">' + worn.text + '</b></span>' : '<span>Most nem viselsz címet<b>Kattints egy kiérdemelt címre, és a jele megjelenik a neved mellett</b></span>';
  if (profile.title) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kikapcsolás'; b.addEventListener('click', () => wear('')); head.append(b); }
  const chip = (parent, key, label, tier, ok, sub, sym, num) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cim' + (profile.title === key && ok ? ' on' : ''); b.disabled = !ok; b.style.setProperty('--c', titleColors[tier]);
    b.innerHTML = titleIcon(tier, sym, num) + '<span><b>' + label + '</b><small>' + (profile.title === key && ok ? 'viseled' : sub) + '</small></span>';
    b.addEventListener('click', () => wear(profile.title === key ? '' : key)); parent.append(b);
  };
  text(content, 'h3', 'A galaxis legjobbjai');
  text(content, 'p', 'Egyszerre csak egy pilótáé lehet. Addig a tiéd, amíg te vezetsz mind a ' + (aiRoster.length + 1) + ' pilóta közül.').className = 'skill-tip';
  const top = box('cim-row wide');
  for (const [k, d] of Object.entries(titleKinds)) if (d.first) { const f = titleFirsts[k], mine = titleCount(k);
    chip(top, 'elso:' + k, d.first, 4, !!f?.me, f ? (f.me ? 'te vezetsz · ' + fmt(f.n) : f.p.name + ' vezet · ' + fmt(f.n) + ' · te: ' + fmt(mine)) : 'még senkié · legalább ' + fmt(d.need[0]) + ' kell · te: ' + fmt(mine), k); }
  const row = (label, n, need, names, keyOf, sym) => {
    const r = box('cim-kind'), t = titleTier(n, need), next = need[Math.min(t, 2)];
    r.innerHTML = '<div class="cim-head"><b>' + label + '</b><span>' + fmt(n) + (t < 3 ? ' / ' + fmt(next) : ' · mind megvan') + '</span></div><div class="cim-bar"><i style="width:' + Math.min(100, n / next * 100) + '%;background:' + titleColors[Math.min(t + 1, 3)] + '"></i></div>';
    const line = box('cim-row', r); names.forEach((name, i) => chip(line, keyOf(i + 1), name, i + 1, t > i, t > i ? 'megvan' : '🔒 ' + fmt(need[i]) + ' kell', sym)); };
  const years = serviceYears(), day = 86400000, next = serviceDate(Math.min(serviceMax, years + 1)), born = new Date(profile.born), date = d => d.toLocaleDateString('hu-HU'), play = Math.floor((profile.playSec || 0) / 60);
  text(content, 'h3', 'Szolgálati évek');
  text(content, 'p', 'Pilóta vagy ' + date(born) + ' óta (' + fmt(Math.floor((Date.now() - profile.born) / day)) + ' napja). ' + (years < serviceMax ? 'A következő évjelig ' + fmt(Math.ceil((next - Date.now()) / day)) + ' nap van hátra. ' : 'Mind a tíz évjel megvan. ') + 'Mért játékidő: ' + (play >= 60 ? fmt(Math.floor(play / 60)) + ' óra ' : '') + play % 60 + ' perc.').className = 'skill-tip';
  const yr = box('cim-row years'); for (let i = 1; i <= serviceMax; i++) chip(yr, 'ev:' + i, i + ' év', serviceTier(i), years >= i, years >= i ? 'megvan' : '🔒 ' + date(serviceDate(i)), '', i);
  text(content, 'h3', 'Kiérdemelhető címek');
  text(content, 'p', 'Amit egyszer megszereztél, örökre a tiéd: bronz, ezüst, arany.').className = 'skill-tip';
  for (const [k, d] of Object.entries(titleKinds)) row(d.label, titleCount(k), d.need, d.names, i => k + ':' + i, k);
  text(content, 'h3', 'Szörnyfajták irtói');
  const list = Object.entries(titleTally().faj).sort((a, b) => b[1] - a[1]);
  text(content, 'p', list.length ? 'Minden szörnyfajtának saját címe van, ' + titleSpeciesNeed.map(fmt).join(', ') + ' lelövésért. Itt azok látszanak, amikből már lőttél.' : 'Lőj le egy szörnyet, és itt megjelenik a fajtája: ' + titleSpeciesNeed.map(fmt).join(', ') + ' lelövésért jár cím.').className = 'skill-tip';
  for (const [s, n] of list) { const name = titleSpeciesName(s); row(name, n, titleSpeciesNeed, [name + '-irtó', 'Könyörtelen ' + name + '-irtó', name + ' réme'], i => 'faj:' + s + ':' + i, 'faj'); }
}
