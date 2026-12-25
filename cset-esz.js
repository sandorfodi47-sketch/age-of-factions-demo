// ===== A gépi pilóták megértik, amit írsz (Sanyi 2026-12-25) =====
// Kulcsszavakból kitalálják a szándékot (ékezet nélkül is), a valódi állapotukból válaszolnak, és a kérést végre is hajtják (csapat.js).
const eszSima = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\p{Extended_Pictographic}\s?!]/gu, ' ').replace(/\s+/g, ' ').trim();
// sorrend számít: az első illeszkedő szándék nyer
// előbb a pontosabb kérések (Sanyi 2026-12-25): ezek a szándékok nyernek az általánosabbak előtt
const eszSzandek = [
  ['vegyel', /\bvegy(el|etek)\b|vasarol/],
  ['leltar', /\bmi(d|tek) van\b|leltar|felszerelesed|mi van nalad|(mennyi|hany).{0,12}(palack|loszer|cella|raketa)/],
  ['szerep', /(\bte\b|\bti\b|\bcsak\b|\bo\b).{0,24}(szorny|\bnpc|\bmob|pilota|jatekos)/],
  ['ugorj', /\bugorj|\bugras|\bugorjatok|teleport|xenorittal|palackkal|ugrom.dul(lal|t hasz)/],
  ['vissza', /visszavonul|vonulj|hatralj|huzz(unk|atok) (el|vissza|innen)|meneku|\btunj|\bfuss|hatraarc|tuzet.* vissza/],
  ['kapu', /talalkoz|(varj|varjatok|menj|menjetek|gyere|gyertek|legyel|legyetek|kapu).{0,20}\bkapu|\bkapu(nal|hoz)/],
  ['kilep', /kilep|lepj ki|lephetsz|feloszl|oszlass|szetszed|kirug|elbocsat|nem kellesz|vege a csap|menj(etek)? (el|innen|a dolgodra)|hagyj(atok)? (el|bekén|beken|magam)|mehetsz|mehettek|leleph/],
  ['tanacs', /(hol|hova|merre|melyik).*(erdemes|farm|menj|lojek|gyujtsek|jo hely|penz|szint)|mit (csinaljak|vegyek|tegyek|ajanl)|tanacs|tipp/],
  ['bekes', /ne lo|ne tamad|tuzszun|hagyd? abba|hagyjatok abba|ne harcol|eleg legyen|ne band/],
  ['javit', /menj(etek)? (haza )?(javit|javul)|javittas|javitsd meg magad|menj(etek)? haza|repulj(etek)? haza/],
  ['gyogyit', /gyogyit|javits|heal|foltozz|toltsd (fel |vissza )?(az )?(elet|hp)|(kell|kene) (egy )?(kis )?(elet|hp|javit)/],
  ['hivas', /csapat(ba|om|hoz|tars|unk|ot)|csopi|csoport|\bparty|\bpt\b|csatlakoz|(gyere|gyertek|jossz|jottok|repulj|repuljetek|tarts|tartsatok) (velem|velunk|egyutt)|velem (jon|jossz|jottok|tart|gyer)|egyutt (repul|megy|menj|jatssz|farm|harcol)|(kell|keresek) (par |egy |nehany |ket |harom )?(ember|tars|pilot)|(ki|valaki) (jon|jonne|er ra|kiser)|beveszlek|meghiv|kiserj|kisernetek/],
  ['vedj', /\bved(j|d|jetek|jel|jed|enetek|eni|elmez\w*)\b|fedez|vigyazz(atok)? ram|ovj|orizz|🛡/],
  ['tamad', /tamad(d|j|ju|ni|un|as\b)|\bloj|\blodd|lojj|loni|old meg|kapd|kapjuk|csataz|harcol|oljuk|\bold\b|verjuk|szed(d|juk|jetek) le|puszti|rohadjon|\bezt\b.*(le|meg)\b|utan+a|rajta|⚔|🎯/],
  ['segits', /segit|segits|segics|\bhelp|\bsos\b|ments|bajban|szorul|(ram|engem) (lo|tamad)|(ram|engem)\w* tamad|tamadnak|lonek|megolnek|meghal|🆘/],
  ['var', /\bvarj(?!(atok)? meg)|\ballj|maradj(atok)? (itt|ott)|ne mozogj|\bstop\b|itt varj|egy helyben/],
  ['gyujts', /gyujts|gyujte(ni|sd)|szedd|szedj|felszed|\blada|\bladat|\berc|banyas|zsakmany/],
  ['vadassz', /vadassz|vadasz|szorny|\bnpc|\bmob|takarit|farmol|irts/],
  ['hol', /hol vagy|merre vagy|hol jar|merre jar|hol repul|merre repul|melyik (palya|szektor|terkep)|hol tartotok/],
  ['kovess', /varj(atok)? meg|kovess|kovet|\bgyere|gyertek|utanam|mogem|mellem|mellettem|\bide\b|indul(as|j|junk)|menjunk|mehetunk|jossz mar|folytas/],
  ['szint', /hanyas|(mi|milyen|mennyi|hany).{0,12}szint|szinted|rangod|(milyen|mi) .{0,6}rang/],
  ['hajo', /(milyen|mi|mivel).{0,14}(hajo|repul)|hajod|felszerel|(milyen|hany).{0,12}(lezer|dron|fegyver)/],
  ['allapot', /(mennyi|hogy all|mi van).{0,14}(elet|pajzs|hp)|eleted|pajzsod|serult|jol vagy|minden rendben|\bstatusz|jelentes/],
  ['penz', /penz|vagyon|gazdag|\bmennyi g\b|csillagsziv|mire (gyujt|sporol)|mit veszel|mit vettel/],
  ['legjobb', /ki (a |az )?(legjobb|leger|elso|vezet|top)|\btop ?1|rangsor/],
  ['csinal', /mit (csinal|muvel)|mizu|mi ujs|hogy vagy|hogy ityeg|mi a helyzet|na mi (van|ujs)|mi van|unatk/],
  ['szia', /\bszia|\bhell|\bhali|\budv|\bcsa\b|\bcso\b|\bjo (nap|est|reg)|sziaszt|👋/],
  ['koszi', /kosz|koszon|\bthx|halas|❤/], ['bucsu', /viszl|jo ejt|\bbye|pihen|alszom|kilepek|\bpa\b|szia+sztok most/],
  ['jo', /\bgg\b|ugyes|kiraly|szep (volt|loves)|szuper|\bfasza|profi|nagyon jo|\bjol? (volt|csinal)|👍|🏆|🔥/], ['bocs', /bocs|sajnal|elnez/],
  ['szid', /hulye|\bbena|idiota|noob|\bszar\b|\bgyenge vagy|\bbunk|lusta|vesztes/],
  ['tref', /\bvicc|mondj valami|nevess|😂/], ['igen', /^(igen|ja|jaja|oke|ok|persze|johet|gyere|mehet|aha|naná|nana|hajra|igy van)\b/], ['nem', /^(nem|ne|inkabb ne|kosz nem|most nem|hagyjuk)\b/]
];
const eszSzoveg = {
  ugrik:['Töltöm az ugrást, 3 másodperc és ott vagyok!', 'Megvan a palack, ugrom hozzád!', 'Xenorit betöltve, jövök!'], ugrikvesz:['Megvettem hozzá, ami kellett ({ar}), és ugrom!', 'Vásároltam rá ({ar}), 3 másodperc!'],
  nincsugras:['Nincs elég Csillagszívem Xenorit-ugrásra: {ar} kell, nekem {van} van. A kapukon megyek, {n} ugrás.'], ugraszart:['Oda Xenorittal nem lehet ugrani, a kapun át kell mennem.'], itt:['Itt vagyok melletted! 😀', 'De hát ugyanazon a pályán vagyunk!'],
  megy:['Indulok ide: {hely}, {n} ugrás.', 'Vettem, irány {hely}! {n} ugrásra van.'], megyx:['Xenorittal ugrom ide: {hely}!', 'Töltöm az ugrást, irány {hely}!'], ottvar:['Ott megvárlak.', 'Ott leszek, és várok.'], ottvadasz:['Ott vadászom, amíg mást nem mondasz.'], ottgyujt:['Ott gyűjtök, amíg mást nem mondasz.'],
  bosspalya:['Oda csak veled megyek, Bosskulccsal. Ugorj be a kapun, és tartok veled!'], nempalya:['Oda nem tudok menni, az a pálya még zárva van.'], kapuhoz:['A kapunál várlak: {hely} felé.', 'Találkozunk a kapunál ({hely})!'], nincskapu:['Itt nem látok kaput.'], vissza:['Visszavonulás, veled tartok!', 'Hátrálok, menjünk innen!', 'Tüzet szüntess, húzunk el!'],
  gyujterc:['Csak ércet szedek!', 'Rendben, az érc az enyém.'], gyujtlada:['Csak a ládákat szedem!', 'Rendben, ládára megyek.'], gyujtxeno:['Szedem a Xenorit-szilánkot!'], nincsxeno:['Itt nem lebeg Xenorit-szilánk, az a Leviatán-mélységben van. Ha ott leszünk, azt szedem.'],
  szorny:['A szörnyek az enyémek!', 'Vettem, a szörnyekre megyek.'], pilota:['A pilótákat bízd rám!', 'Vettem, az ellenséges pilótákra megyek.'],
  belep:['Benne vagyok, mehetünk!', 'Jövök, vezess!', 'Szívesen, {te}! Beállok melléd.', 'Rendben, a csapatban vagyok.'],
  segit:['Megyek, tarts ki!', 'Jövök segíteni, {te}!', 'Vettem, máris ott vagyok!'], messze:['Jövök, de a(z) {hely} pályán vagyok: {n} ugrás.', 'Indulok hozzád, {n} ugrásnyira vagyok ({hely}).'],
  kilep:['Rendben, köszi a közös repülést!', 'Oké, szólj, ha kellek!', 'Jó volt veled, {te}!'], bekes:['Tüzet szüntess, vettem.', 'Rendben, nem lövök.'], javit:['Megyek javíttatni, utána jövök vissza.', 'Rendben, hazaugrom a műhelybe.'],
  gyogyit:['Tartsd magad, gyógyítalak!', 'Rajtad a javítósugár!'], gyogyvar:['Még töltődik a javítósugaram: {n} mp.'], gyogytele:['Tele az életed, nincs mit javítani!'], gyogymessze:['Gyere közelebb, innen nem ér el a javítósugár!'],
  vedj:['Fedezlek!', 'Senki nem jut a közeledbe.', 'Védelem, vettem!'], tamad:['Támadom: {cel}!', 'Rajta! {cel} a célpont!', '{cel} mindjárt a múlté!'], nincscel:['Melyiket? Jelöld ki, és arra lövök!', 'Jelöld ki a célpontot, vagy kezdd el lőni, és veled lövöm!'], tamadvez:['Amit te lősz, azt lövöm én is!'],
  var:['Itt várok.', 'Rendben, tartom a helyet.'], gyujts:['Szedem a zsákmányt!', 'Gyűjtök, amíg mást nem mondasz.'], vadassz:['Vadászat indul!', 'Tisztítom a környéket!'], kovess:['Mögötted vagyok!', 'Követlek!', 'Mehetünk!'],
  tele:['Tele a csapatod, öten vagyunk. Valakit előbb küldj el.'], roncs:['Most javítják a hajómat, mindjárt mehetek.'], mar:['De hát már veled vagyok! 😀', 'Itt vagyok a csapatodban, mondd, mi legyen!'], arulo:['Árulóval nem repülök.'],
  senki:['Senki nincs a közelben, aki jöhetne. Írd a Frakció csatornára!'], szia:['Szia, {te}!', 'Helló, {te}!', 'Üdv! Merre tartasz?', 'Hali! Jól nézel ki azzal a hajóval.'], koszi:['Nincs mit!', 'Szívesen, {te}!', 'Bármikor.'], bucsu:['Szia, jó pihenést!', 'Viszlát, {te}! Vigyázok a szektorra.'],
  jo:['Köszi! Te is ügyes voltál!', 'Csapatmunka! 😎', 'Így kell ezt!'], bocs:['Semmi gond.', 'Előfordul.'], szid:['Hé, ezt nem kellett volna. 😕', 'Majd a rangsorban megbeszéljük.', 'Inkább lőjünk valamit, jó?'],
  tref:['Mit mond a kapu a hajónak? „Ugorj be máskor is!” 😂', 'Egyszer lelőttem egy aszteroidát. Azt hittem, boss.', 'Miért nem vitatkozik a Leviatán? Mert mindig lenyeli a sértést.'],
  nem:['Rendben, akkor nem.', 'Oké, szólj, ha meggondoltad!'], igen:['Szuper!', '👍', 'Akkor hajrá!'],
  nemertem:['Ezt most nem értem. Kérhetsz tőlem ilyet: „segíts”, „támadd”, „védj”, „ugorj utánam”, „menj az Őrlángra”, „gyűjts ércet”, „vegyél palackot”, „mid van?”.', 'Hogy érted? Ha társ kell, írd: „gyere velem”.', 'Hm, ezt kifejted? Harcban, gyűjtésben, védésben tudok segíteni.'],
  kerdes:['Jó kérdés, ezt én sem tudom.', 'Hát, erre nem tudok biztosat mondani.', 'Passz. De ha közben lövünk valamit, hátha kiderül. 😀'],
  ellen:['Ez a mi szektorunk!', 'Jobb, ha elfordulsz.', 'Még találkozunk.'], ellenkeres:['Másik frakcióval nem repülök!', 'Segítsek? Neked? Örülj, hogy nem lövök!', 'Kérd meg a sajátjaidat, pilóta.'], ellenbeke:['Ma jókedvemben találtál, menj csak.', 'Ha te nem lősz, én se.'], ellenszia:['Üdv. Tartsd a távolságot.', 'Szia. Csak nézelődsz, remélem.']
};
const eszParancs = {bekes:'bekes', javit:'javit', vedj:'ved', var:'var', gyujts:'gyujt', vadassz:'vadasz', kovess:'kovet'};
const esz = {utobbi:null, ajanlat:null};
const eszIr = (kulcs, adat = {}) => { let s = chatPick(eszSzoveg[kulcs]); for (const [k, v] of Object.entries({te:playerCallsign, ...adat})) s = s.replaceAll('{' + k + '}', v); return s.replace(/\ba\(z\) (\S)/g, (m, b) => (/[aáeéiíoóöőuúüű]/i.test(b) ? 'az ' : 'a ') + b); };
// melyik pályát írtad: a név ragozva is jó („Őrlángra”, „az Azúr-öbölben”)
function eszPalya(t) {
  const szavak = t.replace(/[?!]/g, ' ').split(/\s+/).filter(Boolean); let jo = null;
  maps.forEach((m, i) => { const n = eszSima(m.name).split(' '); for (let j = 0; j + n.length <= szavak.length; j++) if (n.every((w, k) => k < n.length - 1 ? szavak[j + k] === w : szavak[j + k].startsWith(w) && szavak[j + k].length - w.length <= 4) && (!jo || n.length > jo.n)) jo = {i, n:n.length, t:[...szavak.slice(0, j), ...szavak.slice(j + n.length)].join(' ')}; });
  return jo;
}
// a részletes kérések végrehajtása; igaz, ha elintézte
function eszKeres(csatorna, szoveg, sz, palya, most, beszel) {
  const mond = (p, kulcs, adat) => { if (beszel) eszMondd(csatorna, p, kulcs in eszSzoveg ? eszIr(kulcs, adat) : kulcs); }, penz = n => fmt(Math.round(n)) + ' ' + crystalName, t = eszSima(szoveg);
  if (sz === 'vegyel') { const mit = /modul/.test(t) ? 'modul' : /palack|xenorit/.test(t) ? 'palack' : /pajzs/.test(t) ? 'pajzs' : /javit|elet/.test(t) ? 'javito' : /raket/.test(t) ? 'raketa' : /loszer|cella|tolteny|toltet|muniti/.test(t) ? 'loszer' : ''; most.slice(0, 4).forEach(p => mond(p, mit ? csapatVesz(p, mit) : 'Mit vegyek? Lehet palack, Ugrómodul, lőszer, rakéta, javító vagy pajzstöltő.')); saveProfile(); return true; }
  if (sz === 'leltar') { most.slice(0, 4).forEach(p => mond(p, eszLeltar(p))); return true; }
  if (sz === 'szerep') { // tagmondatonként: „Kova te a szörnyet, Rigó te a pilótát”; név nélkül sorban osztja ki
    const reszek = szoveg.split(/[,;.!]|\s(?:és|es|meg)\s/i).map(r => eszSima(r)).filter(r => /szorny|npc|\bmob|pilota|jatekos/.test(r)).map(r => ({r:/pilota|jatekos/.test(r) ? 'pilota' : 'szorny', p:eszNevek(r).find(csapatTag)}));
    const maradt = most.filter(p => !reszek.some(x => x.p === p)), nevtelen = reszek.filter(x => !x.p), lista = reszek.filter(x => x.p).map(x => [x.p, x.r]), ures = !lista.length; if (nevtelen.length) maradt.forEach((p, i) => { if (ures || i < nevtelen.length) lista.push([p, nevtelen[i % nevtelen.length].r]); });
    for (const [p, r] of lista) { csapatParancs('vadasz', [p]); csapat.szerep[p.id] = r; mond(p, r); } csapat.cel = null; csapatPanel(true); return true;
  }
  if (sz === 'vissza') { csapatParancs('vissza', most); most.slice(0, 2).forEach(p => mond(p, 'vissza')); autoFire = false; return true; }
  if (sz === 'kapu') { const g = csapatKapu(most, palya?.i); most.slice(0, 2).forEach(p => mond(p, g ? 'kapuhoz' : 'nincskapu', {hely:g && maps[g.to].name})); return true; }
  // hová: másik pályára küldöd, vagy magadhoz ugrasztod
  const to = palya && (palya.i !== sector || sz === 'hova' && /vadas|gyujt|szed|varj|marad/.test(t)) ? palya.i : null, ugrik = sz === 'ugorj';
  if (palya && !csapatJarhato(palya.i)) { mond(most[0], maps[palya.i].bossMap ? 'bosspalya' : 'nempalya'); return true; }
  for (const p of most) {
    const utana = /vadas|szorny|lojj|farmol/.test(t) ? 'vadasz' : /gyujt|szed|banyas/.test(t) ? 'gyujt' : 'var', cel = to ?? sector, n = aiHops(p.sector, cel), ar = csapatXenoAr(p), van = p.c;
    if (to === null) { // hozzám
      if (p.sector === sector) { mond(p, 'itt'); continue; }
      csapatParancs('kovet', [p]); if (!csapatJarhato(sector)) { mond(p, 'ugraszart'); continue; }
      if (csapatXeno(p, sector)) mond(p, ar ? 'ugrikvesz' : 'ugrik', {ar:penz(ar)}); else mond(p, 'nincsugras', {ar:penz(ar), van:penz(van), n}); continue;
    }
    csapatKuld(p, to, utana); if (utana === 'gyujt') eszSzuro(t, [p]); if (p.sector === to) { mond(p, 'ott' + utana); continue; }
    if (ugrik && csapatXeno(p, to)) mond(p, 'megyx', {hely:maps[to].name}); else if (ugrik) mond(p, 'nincsugras', {ar:penz(ar), van:penz(van), n}); else mond(p, 'megy', {hely:maps[to].name, n});
    if (beszel) eszMondd(csatorna, p, eszIr('ott' + utana), 2);
  }
  saveProfile(); return true;
}
// mit gyűjtsön: érc, láda vagy Xenorit; visszaadja a válasz kulcsát
function eszSzuro(t, kik) {
  const mit = /xenorit|szilank/.test(t) ? 'xeno' : /\berc|asvany|banyas/.test(t) ? 'erc' : /lada|doboz/.test(t) ? 'lada' : ''; if (mit) for (const p of kik) csapat.szuro[p.id] = mit;
  return mit === 'xeno' ? drops.some(d => d.xshard) ? 'gyujtxeno' : 'nincsxeno' : mit ? 'gyujt' + mit : 'gyujts';
}
function eszLeltar(p) { // a valódi felszerelése
  const db = list => list.map(e => [e, p.items[e.key] || 0]).filter(x => x[1]).slice(0, 2).map(([e, n]) => n + ' ' + e.name).join(', '), cellak = laserAmmo.filter(a => a !== 'laser' && a !== 'heal').reduce((n, a) => n + (p.stock[a] || 0), 0), raketa = Object.keys(rocketTypes).reduce((n, k) => n + (p.stock[k] || 0), 0);
  return models[p.hull].name + ' (sebessége ' + Math.round(aiKit(p).speed) + '). ' + [db(aiGuns), db(aiShields), db(aiDrives)].filter(Boolean).join(', ') + '. ' + (p.drones.length ? p.drones.length + ' drón, ' : 'Drón nincs, ') + (p.pet ? 'M.I.R.A. van' : 'M.I.R.A. nincs') + '. Lőszer: ' + fmt(cellak) + ' cella, ' + fmt(raketa) + ' rakéta. ' + (p.jumper ? 'Ugrómodulom van, ' : 'Ugrómodulom nincs, ') + (p.xvial || 0) + ' ' + xvialName + '.';
}
function eszNevek(t) { // kit szólítottál meg: a legközelebbi ilyen nevű pilóta
  const szavak = t.split(' '), ki = [];
  for (const p of aiRoster || []) { const n = eszSima(p.name); if (szavak.some((w, i) => { const r = n.includes(' ') ? szavak.slice(i, i + n.split(' ').length).join(' ') : w; return r === n || n.length >= 5 && r.startsWith(n) && r.length - n.length <= 3; })) ki.push(p); }
  const suly = p => (csapatTag(p) ? 0 : 10) + (p.faction === profile.faction ? 0 : 5) + (csapatHajo(p) && distance(csapatHajo(p), player) < chatRange ? 0 : 2);
  return ki.sort((a, b) => suly(a) - suly(b)).slice(0, 1);
}
function eszMondd(csatorna, p, szoveg, kesz = 1) { // a pilóta válaszol, kis gondolkodás után
  chatLater(() => { const u = csapatHajo(p); esz.utobbi = p; if (csatorna === 'kornyek' && !(u && distance(u, player) < chatRange)) csatorna = csapatTag(p) ? 'csapat' : 'frakcio'; chatAdd(csatorna, p.name, p.faction, szoveg); if (u && distance(u, player) < chatRange) chatBubble(u, szoveg); }, .5 * kesz, 1.4 * kesz);
}
window.chatCsapat = (p, szoveg) => { const u = csapatHajo(p); chatAdd('csapat', p.name, p.faction, szoveg); if (u && distance(u, player) < chatRange) chatBubble(u, szoveg); };
function eszJeloltek(csatorna) { // aki jöhet: előbb a közeliek, a Frakción bárki; közelség, aztán erő szerint
  const tav = p => { const u = csapatHajo(p); return u ? distance(u, player) / 1e4 : aiHops(p.sector, sector) || .9; };
  return aiRoster.filter(p => !csapatMiertNem(p) && (csatorna !== 'kornyek' || (csapatHajo(p) && distance(csapatHajo(p), player) < chatRange * 1.6))).map(p => [p, tav(p) - aiLevel(p) / 400]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
function eszHany(t) { return /mindenki|mindannyi|sracok|fiuk|tobben|osszes|negyen|4/.test(t) ? 4 : /harom|harman|3/.test(t) ? 3 : /ketten|ket |par |nehany|2/.test(t) ? 2 : 1; }
function eszBelep(csatorna, p, kulcs = 'belep') {
  if (!csapatFel(p)) return false; const n = p.sector === sector ? 0 : aiHops(p.sector, sector);
  eszMondd(csatorna, p, n ? eszIr('messze', {hely:maps[p.sector].name, n}) : eszIr(kulcs)); return true;
}
function eszAdat(p, sz) { // válasz a pilóta valódi állapotából
  const u = csapatHajo(p), k = aiKit(p), hely = maps[p.sector].name, h = Math.round((u ? u.hp / u.maxHp : p.h) * 100), s = Math.round((u ? u.shield / Math.max(1, u.maxShield) : p.s) * 100), lv = aiLevel(p), en = pilotLevel();
  if (sz === 'hol') return p.sector === sector ? 'Itt vagyok, ' + hely + (u && distance(u, player) < 500 ? ', pont melletted! 😀' : ', nézd a radart!') : hely + ', ' + aiHops(p.sector, sector) + ' ugrásra tőled.';
  if (sz === 'szint') return lv + '. szintű vagyok, ' + rankNameOf(aiRankPoints(p)) + ' ranggal. ' + (lv > en ? 'Majd utolérsz!' : lv < en ? 'Te előrébb jársz, gratulálok!' : 'Pont, mint te!');
  if (sz === 'hajo') return models[p.hull].name + ' a hajóm' + (p.drones.length ? ', ' + p.drones.length + ' drónnal' : '') + (p.pet ? ' és egy M.I.R.A.-val' : '') + '. ' + (p.want ? 'Most erre gyűjtök: ' + p.want + '.' : 'Elégedett vagyok vele.');
  if (sz === 'allapot') return 'Életem ' + h + '%, pajzsom ' + s + '%. ' + (h < 35 ? 'Rám férne egy javítás!' : h < 80 ? 'Volt már jobb is, de bírom.' : 'Harcra kész!');
  if (sz === 'penz') return fmt(Math.round(p.g)) + ' G-m van' + (p.c >= 1 ? ' és ' + fmt(Math.round(p.c)) + ' ' + crystalName : '') + '.' + (p.want ? ' Erre gyűjtök: ' + p.want + '.' : '');
  if (sz === 'csinal') { const t = csapatTag(p) ? 'Veled repülök' + (u?.combatTarget ? ', éppen harcolok!' : ', várom a parancsot.') : p.dead > 0 ? 'A hajómat javítják.' : aiVar ? 'Az anyahajónál állok, indulásra várok. Ha kell társ, szólj!' : 'Éppen ' + aiDolga(p)[1] + ' (' + hely + ').'; if (!csapatTag(p) && !csapatMiertNem(p) && Math.random() < .6) { esz.ajanlat = {p, ig:performance.now() + 40000}; return t + ' Menjek veled?'; } return t; }
  if (sz === 'legjobb') { const top = aiRoster.filter(x => x.faction === p.faction).sort((a, b) => aiRankPoints(b) - aiRankPoints(a))[0]; return aiMyPlace === 1 ? 'Te vagy a frakciónk elsője, {te}!'.replace('{te}', playerCallsign) : 'Nálunk most ' + (top === p ? 'én vezetek 😎' : top.name + ' vezet') + ', ' + fmt(aiRankPoints(top)) + ' rangponttal.'; }
  if (sz === 'tanacs') { const jo = maps.map((m, i) => ({m, i, lv:String(m.lv || '').split('–').map(Number)})).filter(e => !e.m.bossMap && !e.m.bonus && !e.m.kint && e.lv[0] <= en && (e.lv[1] ?? e.lv[0]) >= en - 2 && (e.m.faction === undefined || e.m.faction === null || e.m.faction === profile.faction)).sort((a, b) => aiHops(sector, a.i) - aiHops(sector, b.i))[0]; return jo ? 'A te szinteden ' + (jo.i === sector ? 'itt jó helyen vagy' : 'ezt ajánlom: ' + jo.m.name + ' (' + jo.m.lv + '. szint, ' + aiHops(sector, jo.i) + ' ugrás)') + '. A fényládák ingyen vannak!' : 'Csapatban több szörny megy le, hívj társakat!'; }
  return '';
}
function eszValasz(csatorna, szoveg) { // igaz, ha elintézte
  aiInit(); const t0 = eszSima(szoveg), palya0 = eszPalya(t0), igeje = /\bmen(j|n)|repul|\bug(o)?r|indul|\bvarj|vadas|gyujt|szed|gyer|\bjojj|talalk|marad|kapu|irany/.test(palya0?.t || '') && !/\bhol\b|merre|milyen|melyik/.test(t0), palya = igeje ? palya0 : null, t = palya ? palya.t : t0; // a pálya nevét nem nézi pilótanévnek
  const nev = eszNevek(t), alap = eszSzandek.find(([, re]) => re.test(t))?.[0] || '', reszlet = ['vegyel', 'leltar', 'szerep', 'ugorj', 'vissza', 'kapu'].includes(alap), sz = palya && !reszlet ? 'hova' : alap, beszel = hudSettings.botChat !== false, tagok = csapatTagok();
  const kozel = chatNear().sort((a, b) => distance(a, player) - distance(b, player)).map(u => aiRoster[u.aiId]), parancs = eszParancs[sz];
  const mind = /mindenki|sracok|fiuk|csapat|tobbiek|skacok/.test(t), cimzett = nev[0] || null;
  // másik frakció pilótája: nem engedelmeskedik, de felel
  const idegen = cimzett ? cimzett.faction !== profile.faction ? cimzett : null : csatorna === 'kornyek' && !tagok.length && kozel[0]?.faction !== profile.faction && !kozel.some(p => p.faction === profile.faction) ? kozel[0] : null;
  if (idegen) { if (!beszel) return true; if (csatorna !== 'kornyek' || !kozel.includes(idegen)) return true; eszMondd('kornyek', idegen, eszIr(['hova', 'vegyel', 'szerep', 'ugorj', 'vissza', 'kapu', 'hivas', 'segits', 'gyogyit', 'vedj', 'kovess', 'gyujts', 'vadassz', 'tamad'].includes(sz) ? 'ellenkeres' : sz === 'bekes' ? 'ellenbeke' : sz === 'szia' ? 'ellenszia' : 'ellen')); return true; }
  // „menjek veled?” – igen
  if ((sz === 'igen' || sz === 'kovess' || sz === 'nem') && esz.ajanlat?.ig > performance.now() && !cimzett) { const p = esz.ajanlat.p; esz.ajanlat = null; if (sz === 'nem') { eszMondd(csatorna, p, eszIr('nem')); return true; } if (eszBelep(csatorna, p)) return true; }
  if (reszlet || sz === 'hova') {
    if (cimzett && sz === 'leltar') { if (beszel) eszMondd(csatorna, cimzett, eszLeltar(cimzett)); return true; }
    if (cimzett && !csapatTag(cimzett)) { const ok = csapatMiertNem(cimzett); if (ok) { eszMondd(csatorna, cimzett, eszIr(ok)); return true; } csapatFel(cimzett); }
    const most = cimzett && sz !== 'szerep' ? [cimzett] : csapatTagok(); if (most.length) return eszKeres(csatorna, szoveg, sz, palya, most, beszel);
    if (sz !== 'leltar') { notify('Ehhez előbb társ kell. Írd: „gyere a csapatba”'); return true; }
  }
  const kik = cimzett ? [cimzett] : tagok, szol = cimzett || (tagok.includes(esz.utobbi) ? esz.utobbi : tagok[Math.floor(Math.random() * tagok.length)]);
  if (sz === 'hivas' && !(cimzett && csapatTag(cimzett))) {
    if (cimzett) { const ok = csapatMiertNem(cimzett); if (!ok) eszBelep(csatorna, cimzett); else eszMondd(csatorna, cimzett, eszIr(ok)); return true; }
    const hely = csapatMax - tagok.length; if (hely <= 0) { eszMondd(csatorna, szol, eszIr('tele')); return true; }
    const list = eszJeloltek(csatorna).slice(0, Math.min(hely, eszHany(t))); if (!list.length) { notify(eszIr(isTraitor() ? 'arulo' : 'senki')); return true; }
    list.forEach((p, i) => setTimeout(() => eszBelep(csatorna, p), i * 700)); return true;
  }
  if (sz === 'hivas') { eszMondd(csatorna, cimzett, eszIr('mar')); return true; }
  // aki nincs a csapatban, de harcra vagy segítségre kéred, az beáll melléd, és csinálja
  const kell = sz === 'segits' || sz === 'tamad' || sz === 'vedj' || sz === 'gyogyit' || (parancs && parancs !== 'bekes' && parancs !== 'javit' && parancs !== 'var');
  let uj = [];
  if (kell && (cimzett ? !csapatTag(cimzett) : !tagok.length || sz === 'segits' && tagok.length < 2)) {
    if (cimzett) { const ok = csapatMiertNem(cimzett); if (ok) { eszMondd(csatorna, cimzett, eszIr(ok)); return true; } uj = [cimzett]; }
    else uj = eszJeloltek(csatorna).slice(0, Math.max(sz === 'segits' ? 2 : 1, eszHany(t))).slice(0, csapatMax - tagok.length);
    if (!uj.length && !tagok.length) { notify(eszIr(isTraitor() ? 'arulo' : 'senki')); return true; }
    uj = uj.filter(csapatFel);
  }
  const most = cimzett ? [cimzett] : csapatTagok(), beszelo = uj[0] || szol, ertesit = (kulcs, adat) => { if (beszel && beszelo) eszMondd(csatorna, beszelo, eszIr(kulcs, adat)); const masik = most.find(p => p !== beszelo && csapatTag(p)); if (beszel && masik && Math.random() < .5) eszMondd(csatorna, masik, chatPick(['👍', 'Vettem!', 'Én is!', 'Értettem.']), 1.8); };
  const messze = uj.find(p => p.sector !== sector); if (messze) { ertesit('messze', {hely:maps[messze.sector].name, n:aiHops(messze.sector, sector)}); if (parancs) csapatParancs(parancs, most); if (sz === 'gyujts') eszSzuro(t, most); return true; }
  if (most.length && csapatTag(most[0])) {
    if (sz === 'kilep') { const megy = cimzett ? [cimzett] : [...tagok]; if (beszel) megy.slice(0, 2).forEach(p => eszMondd(csatorna, p, eszIr('kilep'))); megy.forEach(csapatLe); return true; }
    if (sz === 'tamad' && cimzett && selected?.hp > 0 && !isAlly(selected)) { const c = selected.isMira ? selected.owner : selected; csapatParancs('kovet', most); csapat.egyCel[cimzett.id] = c; ertesit('tamad', {cel:c.title || models[c.type]?.name || 'a célpont'}); return true; } // névre szólóan csak ő
    if (sz === 'tamad') { const cel = csapatTamad(selected) ? selected : null; if (!cel) csapatParancs('kovet', most); ertesit(cel ? 'tamad' : autoFire ? 'tamadvez' : 'nincscel', {cel:cel && (cel.title || models[cel.type]?.name || 'a célpont')}); return true; }
    if (sz === 'segits') { const rank = targets.filter(o => o.hp > 0 && !isAlly(o) && o.combatTarget === player).sort((a, b) => distance(a, player) - distance(b, player))[0]; csapatParancs('kovet', most); if (rank || selected && autoFire) csapatTamad(rank || selected); if (player.hp < maxHp() * .6) csapatKezd(most); ertesit('segit'); return true; }
    if (sz === 'gyogyit') { const r = csapatKezd(most); ertesit(r[0], {n:r[1]}); return true; }
    if (parancs) { csapatParancs(parancs, most); ertesit(sz === 'gyujts' ? eszSzuro(t, most) : sz); return true; }
  } else if (sz === 'kilep' && tagok.length === 0 && !cimzett) return false;
  if (!beszel) return true;
  // beszélgetés
  const felelo = cimzett || (csatorna === 'csapat' ? szol : csatorna === 'kornyek' ? kozel.find(p => p.faction === profile.faction && p === esz.utobbi) || kozel.find(p => p.faction === profile.faction) : Math.random() < .7 && szol || chatPick(aiRoster.filter(p => p.faction === profile.faction && !p.dead)));
  if (!felelo) { if (csatorna === 'csapat') notify('Még nincs csapatod. Írd a Környék vagy a Frakció csatornára: „gyere a csapatba”'); return true; }
  if (chatOnlyEmoji(szoveg)) { eszMondd(csatorna, felelo, chatReply(szoveg, true)); return true; }
  const adat = eszAdat(felelo, sz); eszMondd(csatorna, felelo, adat || eszIr(eszSzoveg[sz] && !parancs ? sz : szoveg.includes('?') ? 'kerdes' : cimzett || csatorna !== 'frakcio' ? 'nemertem' : 'igen'));
  if (sz === 'szia' && csatorna === 'kornyek') kozel.filter(p => p !== felelo && p.faction === profile.faction).slice(0, 2).forEach(p => { if (Math.random() < .5) eszMondd(csatorna, p, chatPick(['👋', 'Szia!', 'Üdv!']), 2); });
  return true;
}
function csapatKezd(kik) { // gyógyítás indítása: [szövegkulcs, szám]
  if (player.hp >= maxHp() * .99) return ['gyogytele']; if (csapat.gyogyKesz > 0) return ['gyogyvar', Math.ceil(csapat.gyogyKesz)];
  const p = kik.filter(x => csapatTag(x) && csapatHajo(x)).sort((a, b) => distance(csapatHajo(a), player) - distance(csapatHajo(b), player))[0]; if (!p || distance(csapatHajo(p), player) > 520) return ['gyogymessze'];
  csapat.gyogyit = {p, t:8}; csapat.gyogyKesz = 40; return ['gyogyit'];
}
