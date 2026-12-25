// Eseménybolt (Sanyi 2026-12-25): kis ablak az anyahajó pályáján lévő kereskedőhajónál. Vázlat: docs/gui-vazlatok/esemenybolt-panel.html
// Nem valutával, hanem az esemény gyűjthető tárgyával lehet fizetni (seasonalEvents, relicPrices); ami megmaradt, az esemény után is beváltható.
const EB = window.EB = (() => {
  const doboz = document.createElement('div'); doboz.id = 'eb'; doboz.hidden = true; document.body.append(doboz);
  let kulcs = '';
  const bent = () => typeof szerep === 'function' && szerep() === 'anya' && !!player && player.hp > 0 && !transit && distance(player, palyaHely.anya.kereskedo) < 420;
  const nyitva = () => !doboz.hidden;
  const most = () => activeEvent() || null;
  const vege = e => new Date(2000, e.to[0] - 1, e.to[1]).toLocaleDateString('hu-HU', {month:'long', day:'numeric'});
  const vegIdo = e => { const d = new Date(), [ho, n] = e.to; let v = new Date(d.getFullYear(), ho - 1, n + 1); if (v < d) v = new Date(d.getFullYear() + 1, ho - 1, n + 1); return v; }; // az utolsó nap éjfele
  const valaszthato = () => { const m = most(); return seasonalEvents.filter(e => e === m || (relics()[e.key] || 0) > 0).sort((a, b) => (b === m) - (a === m)); };
  function kovetkezo() { const d = new Date(), y = d.getFullYear(); return seasonalEvents.map(e => { let t = new Date(y, e.from[0] - 1, e.from[1]); if (t < d) t = new Date(y + 1, e.from[0] - 1, e.from[1]); return [t, e]; }).sort((a, b) => a[0] - b[0])[0]; }
  function aruk(e) {
    const hajo = v => { const k = 'ev_' + e.key + '_' + v, m = models[k]; return m && {id:v, adat:[['Szint', m.level + '.'], ['Élet', fmt(m.hp)], ['Pajzs', fmt(m.shield)], ['Sebesség', fmt(m.speed)], ['Lézerhely', shipSlots(k)[0]], ['Pajzs- és hajtóműhely', shipSlots(k)[1]]], hova:'Örökre a tiéd, a Hangárban ülhetsz bele.', nev:m.name, fajta:(v === 'a' ? 'kis' : 'nagy') + ' eseményhajó', kep:'items/events/' + e.key + (v === 'a' ? '-small' : '-large') + '.png', ar:relicPrices[v], van:profile.ships.includes(k), ad:() => { profile.ships.push(k); return 'Új hajó a Hangárban: ' + m.name; }}; };
    const l = droneLooks[e.key];
    return [hajo('a'), hajo('b'), l && {id:'look', adat:[['Kinek', 'minden drónodnak'], ['Hatás', 'csak kinézet'], ['Meddig', 'örökre a tiéd'], ['Helye', 'drón design']], hova:'Itt veheted fel és le, a drón design helyére kerül.', rajta:profile.droneLook === e.key && !profile.design?.drone, fel:() => { const le = profile.droneLook === e.key && !profile.design?.drone; if (profile.design) profile.design.drone = ''; profile.droneEvent = ''; profile.droneLook = le ? '' : e.key; return le ? 'Drónok: alap kinézet' : l[0] + ' minden drónodon'; }, nev:l[0], fajta:'drónkinézet', kep:'items/drones/look-' + e.key + '.png', ar:relicPrices.look, van:(profile.ownLooks || []).includes(e.key), ad:() => { (profile.ownLooks ||= []).push(e.key); return 'Új drónkinézet: ' + l[0]; }}].filter(Boolean);
  }
  function rajzol() {
    const L = valaszthato(), e = L.find(x => x.key === kulcs) || L[0]; kulcs = e?.key || '';
    const kep = e && `<img src="items/events/${e.key}-relic.png" alt="${e.relic}" title="${e.relic}">`, m = most(), van = e ? relics()[e.key] || 0 : 0, [t, kov] = kovetkezo();
    doboz.style.setProperty('--c', e?.color || '#7fb6d8');
    const tart = e && e === m, nap = tart ? Math.max(1, Math.ceil((vegIdo(e) - Date.now()) / 864e5)) : 0;
    // honnan esik: az esemény négy szörnye és a ládája; ugyanannyi, amennyit a játék ad (gainRelic)
    const honnan = e ? [...[1, 2, 3, 4].filter(n => models['ev_' + e.key + n]).map(n => { const x = models['ev_' + e.key + n]; return ['items/events/' + e.key + '-beast-' + n + '.png', n === 4 ? 'Boss' : x.name.split(' · ')[1] || x.name, '+' + [0, 1, 2, 5, 25][n], x.name + (n === 3 ? ' · csak veszélyesebb pályákon' : n === 4 ? ' · ritkán, a boss helyén' : '')]; }), ['items/events/' + e.key + '-crate.png', 'Láda', '+2–4', e.box + ' · a pályákon lebeg, repülj rá']] : [];
    doboz.innerHTML = `<div class="f"><div><h1>Eseménybolt</h1><small>${e ? e.name + (tart ? ' · ' + vege(e).replace(/\.$/, '') + '-ig' : ' · vége, a maradékot még beválthatod') : 'Most nincs esemény'}</small></div><button class="x" data-eb="zar" aria-label="Bezárás">✕</button></div>`
      + (L.length > 1 ? `<div class="v">${L.map(x => `<button class="${x === e ? 'on' : ''}" data-eb="esemeny:${x.key}" title="${x.name}" style="--c:${x.color}"><img src="items/events/${x.key}-relic.png" alt="${x.name}">${fmt(relics()[x.key] || 0)}</button>`).join('')}</div>` : '')
      + (e ? `<div class="gy"><div class="gt">${kep}<div><b>${fmt(van)}</b><span>${e.relic}</span></div></div><div class="gi"><h2>Itt gyűjtheted</h2><div class="gh${tart ? '' : ' nem'}">${honnan.map(([k, n, db, tipp]) => `<div title="${tipp}"><img src="${k}" alt=""><span>${n}</span><b>${db}</b></div>`).join('')}</div></div></div>
        <div class="hat"><span>${tart ? `Gyűjthető: <b>${vege(e).replace(/\.$/, '')}-ig</b> · még ${nap} nap` : 'Most nem gyűjthető, majd a következő ilyen eseményen'}</span><span>Beváltható: <b>bármikor</b>, az esemény után is</span></div>
        <div class="l">${aruk(e).map(a => `<div class="t"><img class="k" src="${a.kep}" alt=""><b>${a.nev}</b><small>${a.fajta}</small><dl>${a.adat.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl><small class="ho">${a.hova}</small>${a.van ? '' : `<div class="sv" title="${fmt(Math.min(van, a.ar))} / ${fmt(a.ar)}"><i style="width:${Math.min(100, van / a.ar * 100)}%"></i></div><small class="kell">${van < a.ar ? 'Még ' + fmt(a.ar - van) + ' kell' : 'Megvan hozzá elég'}</small>`}<button class="g${a.van ? a.fel && !a.rajta ? '' : ' m' : van < a.ar ? ' n' : ''}" data-eb="vesz:${a.id}"${a.van ? ` title="${a.rajta ? 'Kattints, ha le akarod venni' : 'Már megvan'}"` : ''}>${a.van ? a.rajta ? '✔ Rajta van' : a.fel ? 'Felveszem' : '✔ Megvan' : fmt(a.ar) + ' ' + kep}</button></div>`).join('')}</div>`
        : `<p>A következő: <b>${kov.name}</b>, ${t.toLocaleDateString('hu-HU', {month:'long', day:'numeric'}).replace(/\.$/, '')}. Akkor ${kov.relic} esik a szörnyekből és a ládákból, és itt válthatod be.</p>`);
  }
  function vesz(id) {
    const e = seasonalEvents.find(x => x.key === kulcs), a = e && aruk(e).find(x => x.id === id), van = e ? relics()[e.key] || 0 : 0; if (!a) return;
    if (!bent()) return zar();
    if (a.van && a.fel) { notify(a.fel()); saveProfile(); return rajzol(); }
    if (a.van) return notify('Ez már megvan');
    if (van < a.ar) return notify('Még ' + fmt(a.ar - van) + ' ' + e.relic + ' kell hozzá');
    relics()[e.key] = van - a.ar; notify(a.ad()); saveProfile(); hud(); rajzol();
  }
  function zar() { doboz.hidden = true; }
  function nyit() { if (nyitva()) return zar(); window.proto?.cur && window.proto.close(); kulcs = most()?.key || ''; rajzol(); doboz.hidden = false; }
  doboz.addEventListener('click', e => { const n = e.target.closest('[data-eb]'); if (!n) return; n.blur(); const [mit, a] = n.dataset.eb.split(':'); if (mit === 'zar') zar(); else if (mit === 'esemeny') { kulcs = a; rajzol(); } else vesz(a); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nyitva()) { e.preventDefault(); e.stopImmediatePropagation(); zar(); } }, true);
  // bezárul, ha elrepülsz, meghalsz, vagy egy nagy panelt nyitsz; közben követi, ha új tárgy esett
  let volt = -1;
  setInterval(() => { if (!nyitva()) return; if (!bent() || window.proto?.cur || mode === 'title') { zar(); return; } const n = relics()[kulcs] || 0; if (n !== volt) { volt = n; rajzol(); } }, 400);
  FP.helyek.push({felirat:'Eseménybolt (F)', szin:['#54e59a', '#0d2a1cf2', '#17492ff2', '#c9ffe2', '#effff6'], bent, nyitva, nyit, tav:() => distance(player, palyaHely.anya.kereskedo)});
  return {bent, nyitva, nyit, zar, rajzol};
})();
