// A finomító boltja (Sanyi 2026-12-25): a bánya-pályák finomítójánál nyílik. Vázlat: docs/gui-vazlatok/finomito-bolt-panel.html
// Kész anyagok: azonnal, drágábban, mint ha magad gyártod. Xenorit-finomítás: szilánkból palack, idő után, díjért (a számai: XENO, flight-systems.js).
const FIN = window.FIN = (() => {
  const kozel = 700; // ilyen közelről nyílik
  const aruk = [ // kulcs, szín, mire jó, ár, pénz (g: Napérme, c: Csillagszív), kép
    {k:'alloy', szin:'#8fd8ff', mire:'pajzs és páncélmodul fejlesztése, 1–4. fok', ar:1500, p:'g', kep:'ferrolit', n:10},
    {k:'glowstone', szin:'#ff9a3c', mire:'lézer és rakétavető fejlesztése, 1–4. fok', ar:2000, p:'g', kep:'pyronit', n:10},
    {k:'hardAlloy', szin:'#ffd23c', mire:'minden fejlesztés 5–8. foka', ar:250, p:'c', kep:'nexalit', n:4},
    {k:'starSteel', szin:'#c9a6ff', mire:'minden fejlesztés 9–16. foka', ar:800, p:'c', kep:'solarium', n:4},
    {k:'xvial', szin:'#4dff88', mire:'az Ugrómodul üzemanyaga, 1 palack = 1 ugrás', ar:XENO.packs[0][1], p:'c', kep:'xenorit-palack', n:1}
  ];
  let lap = 0, lead = 1, allapot = '';
  const nev = k => k === 'xvial' ? xvialName : materialNames[k], E = p => `<i class="${p === 'c' ? 'fpcs' : 'fpnp'}"></i>`;
  const penz = p => p === 'c' ? profile.crystals : profile.credits, hatar = v => Math.max(1, Math.min(buyCap, Math.floor(v) || 1)), szam = s => +String(s).replace(/\D/g, '') || 0;
  const bent = () => typeof szerep === 'function' && szerep() === 'banya' && !!player && player.hp > 0 && !transit && distance(player, palyaHely.banya.finomito) < kozel;
  const nyitva = () => window.proto?.cur === 'finomito';
  const kep = f => `<img src="items/icons/${f}.png" alt="">`, mezo = (id, v) => `<div class="lic"><div class="qty"><button data-fin="${id}:-1" aria-label="Kevesebb">−</button><input data-fini="${id}" value="${v}" inputmode="numeric" aria-label="Darab"><button data-fin="${id}:1" aria-label="Több">+</button><button class="qmx" data-fin="${id}:max" title="A legtöbb, amennyi megy">Összes</button></div></div>`;
  const vetel = () => `<div class="fpt"><em style="margin-left:0">Kész, finomított anyag azonnal. Drágább, mint ha magad gyártod.</em></div><div class="fb5">${aruk.map(a => `<div class="fpc fbk" style="--tc:${a.szin}"><div class="kep">${kep(a.kep)}</div><h3>${nev(a.k)}</h3><p class="mit">${a.mire}</p><div class="leg"><span><small>Neked van</small>${fmt(profile[a.k] || 0)} db</span><b>${fmt(a.ar)} ${E(a.p)}</b></div>${mezo(a.k, a.n)}<button class="go${penz(a.p) < a.ar * a.n ? ' nem' : ''}" data-fin="vesz:${a.k}">${fmt(a.ar * a.n)} ${E(a.p)}</button></div>`).join('')}</div>`;
  // a finomítás állása: r a sor, meg a következő palackig hátralévő ezredmásodperc
  const ora = () => { const r = xenoSettle(), per = XENO.hours * 3600000; return {r, per, meg:r.queue ? Math.max(0, per - (Date.now() - r.start)) : 0}; };
  const mutat = ms => { const s = Math.ceil(ms / 1000), k = v => String(v).padStart(2, '0'); return Math.floor(s / 3600) + ':' + k(Math.floor(s / 60) % 60) + ':' + k(s % 60); };
  const szoveg = ms => { const p = Math.ceil(ms / 60000), o = Math.floor(p / 60); return (o ? o + ' óra ' : '') + (p % 60 || !o ? p % 60 + ' perc ' : '') + 'múlva'; };
  const vihet = r => Math.min(r.ready, Math.floor(profile.credits / XENO.fee)) || r.ready; // ha nem futja mindre, annyit visz, amennyire igen
  function xenorit() {
    const {r, per, meg} = ora(), van = profile.xshard || 0, tud = Math.floor(van / XENO.perVial), n = lead = Math.max(1, Math.min(tud || 1, lead)), v = vihet(r);
    return `<div class="fbx"><div class="fpc" style="--tc:#4dff88"><div class="fel">1. LEADOD</div><div class="kep">${kep('xenorit-szilank')}</div><h3>${xshardName}</h3><p class="mit">a Leviatán-mélységben lebeg, ládákban is akad</p><div class="leg"><span><small>Neked van</small>${fmt(van)} db</span><b>${XENO.perVial} = 1 palack</b></div>${mezo('lead', n + ' palack')}<button class="go${tud ? '' : ' nem'}" data-fin="lead!">${tud ? 'Leadok ' + n * XENO.perVial + ' szilánkot' : 'Kevés a szilánkod'}</button></div>`
      + `<div class="nyil">➜</div><div class="fpc" style="--tc:#ffb347"><div class="fel">2. FINOMODIK<b class="ido" data-fido>${r.queue ? mutat(meg) : ''}</b></div><div class="kep"${r.queue ? '' : ' style="opacity:.35"'}>${kep('xenorit-palack')}</div><h3>${r.queue ? r.queue + ' palack készül' : 'Most üres a kohó'}</h3><p class="mit">palackonként ${XENO.hours} óra, akkor is halad, ha nem játszol</p><div class="sav"><i data-fsav style="width:${r.queue ? 100 - meg / per * 100 : 0}%"></i></div><div class="leg"><span><small>A következő kész</small><span data-fmeg>${r.queue ? szoveg(meg) : 'adj le szilánkot'}</span></span></div></div>`
      + `<div class="nyil">➜</div><div class="fpc" style="--tc:#4dff88"><div class="fel">3. ELVISZED</div><div class="kep"${r.ready ? '' : ' style="opacity:.35"'}>${kep('xenorit-palack')}</div><h3>${r.ready ? r.ready + ' palack kész' : 'Még nincs kész palack'}</h3><p class="mit">1 palack = 1 ugrás bármelyik pályára</p><div class="leg"><span><small>Finomítás díja</small>darabonként</span><b>${fmt(XENO.fee)} ${E('g')}</b></div>${r.ready ? `<button class="go${profile.credits < v * XENO.fee ? ' nem' : ''}" data-fin="visz">${v < r.ready ? v + ' db elvitele' : 'Elviszem'} · ${fmt(v * XENO.fee)} ${E('g')}</button>` : ''}</div></div>`;
  }
  const jel = () => { const r = xenoSettle(); return [r.queue, r.ready, profile.credits, profile.crystals, profile.xshard, ...aruk.map(a => profile[a.k])].join(); };
  const html = sub => { lap = sub; allapot = jel(); return sub === 1 ? xenorit() : vetel(); };
  const cim = () => (maps[sector]?.name || 'Finomító') + ' · Térkohó';
  const rajzol = () => { if (nyitva()) window.proto.render(); };
  const kesz = szoveg => { saveProfile(); hud(); refreshSlots?.(); notify(szoveg); };
  function vesz(k) {
    const a = aruk.find(x => x.k === k), ar = a.ar * a.n;
    if (penz(a.p) < ar) return notify('Nincs elég ' + (a.p === 'c' ? crystalName : 'Napérme') + ' · ' + fmt(ar) + ' kell');
    if (a.p === 'c') profile.crystals -= ar; else profile.credits -= ar;
    profile[k] = (profile[k] || 0) + a.n; kesz('+' + fmt(a.n) + ' ' + nev(k));
  }
  function visz() {
    const r = xenoSettle(), n = vihet(r), ar = n * XENO.fee; if (!r.ready) return;
    if (profile.credits < ar) return notify('Nincs elég Napérme · ' + fmt(ar) + ' kell');
    profile.credits -= ar; r.ready -= n; profile.xvial = (profile.xvial || 0) + n; kesz('+' + n + ' ' + xvialName);
  }
  function allit(id, v) { if (id === 'lead') lead = Math.max(1, Math.min(Math.floor((profile.xshard || 0) / XENO.perVial) || 1, v || 1)); else aruk.find(a => a.k === id).n = hatar(v); }
  function tesz(mit, a) {
    if (!bent()) return;
    if (mit === 'vesz') vesz(a); else if (mit === 'visz') visz();
    else if (mit === 'lead!') { if ((profile.xshard || 0) < lead * XENO.perVial) notify(XENO.perVial + ' ' + xshardName + ' kell egy palackhoz'); else xenoStart(lead); }
    else if (a === 'max') { const x = aruk.find(q => q.k === mit); allit(mit, mit === 'lead' ? Infinity : penz(x.p) / x.ar); }
    else allit(mit, (mit === 'lead' ? lead : aruk.find(x => x.k === mit).n) + +a);
    rajzol();
  }
  document.addEventListener('click', e => { const n = nyitva() && e.target.closest?.('#p [data-fin]'); if (!n) return; e.stopImmediatePropagation(); e.preventDefault(); tesz(...n.dataset.fin.split(':')); }, true);
  // a mezőbe írt szám ne indítson fegyvert a gyorssávon; kilépéskor számol újra
  document.addEventListener('keydown', e => { if (!e.target?.dataset?.fini || e.key === 'Escape') return; e.stopImmediatePropagation(); if (e.key === 'Enter') e.target.blur(); }, true);
  document.addEventListener('input', e => { const k = e.target?.dataset?.fini; if (k) allit(k, szam(e.target.value)); }, true);
  document.addEventListener('change', e => { if (e.target?.dataset?.fini) setTimeout(rajzol, 150); }, true); // előbb a gomb kattintása fusson le
  setInterval(() => {
    if (!nyitva()) return;
    if (!bent()) { window.proto.close(); if (mode === 'play') notify('Eltávolodtál a finomítótól'); return; }
    if (document.activeElement?.dataset?.fini) return;
    if (jel() !== allapot) return rajzol();
    if (lap === 1) { const {r, per, meg} = ora(), q = s => document.querySelector('#p ' + s); if (r.queue && q('[data-fido]')) { q('[data-fido]').textContent = mutat(meg); q('[data-fsav]').style.width = 100 - meg / per * 100 + '%'; q('[data-fmeg]').textContent = szoveg(meg); } }
  }, 500);
  FP.helyek.push({felirat:'Finomító (F)', szin:['#5fe3a1', '#0d2a1cf2', '#17492ff2', '#c9ffe2', '#effff6'], bent, nyitva, nyit:() => { if (nyitva()) { window.proto.close(); return; } window.ugNyit('p:finomito:0'); }});
  return {html, cim, bent, nyitva, tesz, aruk};
})();
