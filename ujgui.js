// Új felület (Sanyi, 2026-12-17): docs/gui-vazlatok/osszes.html alapján.
// A meglévő elemeket rendezi át (az eseménykezelőik megmaradnak), a játék logikájához nem nyúl.
(() => {
  const $id = id => document.getElementById(id);
  const UI = 'icons/ui/';
  function make(tag, props = {}, parent) { const n = document.createElement(tag); Object.assign(n, props); if (parent) parent.append(n); return n; }

  function setup() {
    document.body.classList.add('ujgui');
    const main = document.querySelector('main') || document.body;

    // ---------- pajzs / páncél / élet ----------
    const vit = make('div', {id: 'ug-vitals'}, main);
    const rows = {};
    const kinds = [
      ['speed', 'SEBESSÉG', '#c08cff', 'linear-gradient(#ead8ff,#c08cff 45%,#8145d6 55%,#c08cff)', '<svg viewBox="0 0 24 24"><path d="M3 4h5l7 8-7 8H3l7-8z" fill="#8145d6"/><path d="M10 4h5l7 8-7 8h-5l7-8z" fill="#c08cff"/></svg>'], // a pajzs fölött (Sanyi 2026-12-25)
      ['shield', 'PAJZS', '#5fb2ff', 'linear-gradient(#bfe4ff,#5fb2ff 45%,#2f7fdc 55%,#5fb2ff)', `<img src="${UI}pajzs.png" alt="">`],
      ['armor', 'PÁNCÉL', '#b9c6d4', 'linear-gradient(#eef3f8,#a9b7c6 45%,#74859a 55%,#a9b7c6)', '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11V2z" fill="#d5dee8"/><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11z" fill="#8494a6"/></svg>'],
      ['hp', 'ÉLET', '#5fe08e', 'linear-gradient(#c6ffdb,#5fe08e 45%,#22a85a 55%,#5fe08e)', '<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#5fe08e"/></svg>'],
      ['cargo', 'RAKTÁR', '#d2a878', 'linear-gradient(#f3dcc0,#d2a878 45%,#9a6c3e 55%,#d2a878)', `<img src="${UI}ikon/raktar.png" alt="">`]
    ];
    for (const [key, tip, c, g, icon] of kinds) {
      const ic = make('span', {className: 'ic', innerHTML: icon}, vit); ic.dataset.tip = tip; ic.style.setProperty('--c', c);
      const segs = make('div', {className: 'segs'}, vit); segs.style.setProperty('--g', g);
      const fills = []; for (let i = 0; i < 10; i++) { const s = make('i', {}, segs); fills.push(make('b', {}, s)); }
      const num = make('span', {className: 'num'}, vit); num.style.setProperty('--c', c);
      rows[key] = {ic, segs, num, fills};
    }
    // páncél még nincs a játékban: a sor rejtve, amíg nem lesz szabálya
    // páncél még nincs a játékban: a sor látszik (Sanyi kérése), üresen, amíg nem lesz szabálya

    // ---------- gyorssáv: Sáv gomb + 1/2 lapozó egymás alatt ----------
    const page = $id('slot-page'), qb = document.querySelector('.quickbar');
    const gearBtn = document.querySelector('.system-buttons [data-system="gear"]');
    if (page && qb) {
      const box = make('div', {id: 'ug-pagebox'}, qb);
      // Sanyi 2026-12-24: a sáv legördülős beállító ablaka megszűnt (mindent húzni lehet); a Teszt lap gombja a Beállításokban van
      if (gearBtn) { gearBtn.dataset.system = 'test'; gearBtn.id = 'set-test'; gearBtn.textContent = 'Teszt'; gearBtn.title = 'Teszt'; gearBtn.setAttribute('aria-label', 'Teszt'); gearBtn.addEventListener('click', () => { $id('settings-panel').hidden = true; }); $id('settings-panel').append(gearBtn); }
      box.append(page);
      // Sanyi: a kamera-középre és a konfiguráció is ide, a gyorssáv végére, négyes hatszögcsoportba
      const cam = $id('center-camera'), cfgBtn = $id('config-current');
      if (cam) { box.append(cam); cam.innerHTML = '<svg viewBox="0 0 24 24"><path class="cb" d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><path class="cs" d="M18 12 8.5 7.5 10.5 12 8.5 16.5Z"/></svg>'; cam.title = 'Kamera a hajóra – a kép a saját hajódra áll'; } // a vázlat ikonja
      if (cfgBtn) {
        box.append(cfgBtn);
        // a konfigurációs lista lent fölfelé nyíljon, ne lógjon ki a képernyőből
        cfgBtn.addEventListener('click', () => requestAnimationFrame(() => {
          const m = $id('config-menu'); if (!m) return;
          const r = cfgBtn.getBoundingClientRect();
          m.style.top = Math.max(4, Math.round(r.top - m.offsetHeight - 6)) + 'px';
          m.style.left = Math.round(Math.max(4, Math.min(innerWidth - m.offsetWidth - 4, r.left + r.width / 2 - m.offsetWidth / 2))) + 'px';
        }));
      }
    }
    // az élet sora is zöldből pirosba megy, ugyanazzal a színnel, mint a hajó alatti csík (hpColor)
    const hpTone = (row, f) => {
      const c = hpColor(f); if (row.tone === c) return; row.tone = c;
      row.num.style.setProperty('--c', c); row.ic.style.setProperty('--c', c); row.ic.querySelector('path').setAttribute('fill', c);
      row.segs.style.setProperty('--g', `linear-gradient(color-mix(in srgb,${c} 35%,#fff),${c} 45%,color-mix(in srgb,${c} 70%,#000) 55%,${c})`);
    };
    const info = make('div', {id: 'ug-slotinfo', innerHTML: '<b></b><div><span></span></div>'}, main); info.style.opacity = 0;

    // ---------- oldalmenü ----------
    const menu = make('nav', {id: 'ug-menu'}, main); menu.setAttribute('aria-label', 'Menü');
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    // Sanyi 2026-12-24: 15 helyett 10 gomb. Egy gomb több lapot fog össze, a lapok felül, egy közös fülsorban vannak.
    // [ikonfájl, név, [[fül, cél]…]]; cél: 'p:lap:alfül' = a fő prototípus panelje (proto.js), 's:lap' = játékfül (flight-systems.js show)
    const GOMBOK = [
      ['hangar', 'Hangár', [['Hajók', 'p:hangar:0'], ['Szerelődokk', 'p:dokk:0'], ['Drónok', 'p:dokk:1'], ['Hajókonfiguráció / Drónalakzatok', 'p:dokk:2']]],
      ['raktar', 'Raktár', [['Felszerelések', 'p:raktar:0'], ['Lőszer és rakéták', 'p:raktar:1'], ['Egyebek', 'p:raktar:2'], ['Ércek', 'p:ercraktar:0'], ['Finomított anyagok', 'p:ercraktar:1'], ['Szörnyanyagok', 'p:ercraktar:2'], ['Alkatrészek', 'p:ercraktar:3'], ['Kapu- és térképdarabok', 'p:ercraktar:4']]],
      ['muhely', 'Műhely', [['Összeszerelés', 'p:muhely:0'], ['Fejlesztés', 'p:muhely:1'], ['Szétszedés', 'p:muhely:2'], ['Csillagtelep', 's:station']]],
      ['bolt', 'Bolt', [['Játékbeli', 'p:bolt:0'], ['Prémium (Ft)', 'p:bolt:1']]],
      ['ust', 'Csillagüst', [['Csillagüst', 's:cauldron']]],
      ['terkep', 'Térkép', [['Galaxis', 'p:terkep:0'], ['Szektor', 'p:terkep:1'], ['Névsor', 'p:terkep:2'], ['Bónuszkapuk', 's:gates'], ['Háború', 's:war']]],
      ['rang', 'Rang', [['Rangom', 's:rank'], ['Rangsor', 's:ladder'], ['Címek', 's:titles']]],
      ['kepzes', 'Pilótaképzés', [['Pilótaképzés', 's:skills']]],
      ['tarsak', 'Társak', [['M.I.R.A.', 's:pet'], ['M.I.R.A. designok', 'p:seged:1'], ['E.C.H.O.', 'p:echo:0']]],
      ['robot', 'Robotpilóta', [['Robotpilóta', 's:robot']]],
      ['esemeny', 'Esemény', [['Havi esemény', 's:event'], ['Krónika', 's:chronicle']]]
    ];
    const lapja = cel => cel.split(':').slice(0, 2).join(':'), csoport = lap => GOMBOK.find(g => g[2].some(f => lapja(f[1]) === lapja(lap)));
    const PIAC = [['Árverés', 'p:piac:0'], ['Ritka dolgok', 'p:piac:1'], ['Ajánlataim', 'p:piac:2']], FINF = [['Kész anyagok', 'p:finomito:0'], ['Xenorit-finomítás', 'p:finomito:1']], SZEF = () => SZF.FULEK.map((n, i) => [n, 'p:szef:' + i]); // a Feketepiac nincs a menüben: csak a kikötőben nyílik (F)
    window.ugCim = lap => lap === 'p:piac' ? 'Feketepiac' : lap === 'p:finomito' ? 'Finomító' : lap === 'p:szef' ? 'Széf' : csoport(lap)?.[1] || '';
    window.ugFulek = (lap, sub = 0) => { const g = lap === 'p:piac' ? [0, 0, PIAC] : lap === 'p:finomito' ? [0, 0, FINF] : lap === 'p:szef' ? [0, 0, SZEF()] : csoport(lap); if (!g || g[2].length < 2) return ''; const most = lap[0] === 'p' ? lap + ':' + sub : lap;
      const f = g[2].map(([nev, cel]) => lap[0] === 'p' ? `<span data-ful="${cel}" class="${cel === most ? 'on' : ''}">${nev}</span>` : `<button type="button" data-ful="${cel}"${cel === most ? ' aria-current="page"' : ''}>${nev}</button>`).join('');
      return lap[0] === 'p' ? `<div class="subs">${f}</div>` : f; };
    const aktiv = fajl => menu.querySelectorAll('.mh').forEach(b => b.classList.toggle('active-tab', b.dataset.g === fajl));
    window.ugNyit = cel => { // egy lap megnyitása bárhonnan; mindig csak egy panel van nyitva
      const [t, lap, sub] = cel.split(':'), s = $id('systems'), h = $id('hangar'), g = csoport(cel);
      if (h?.open) h.close();
      if (t === 'p') { if (s?.open) s.close(); aktiv(''); window.proto?.open(lap, +sub || 0); }
      else { if (window.proto?.cur) window.proto.close(); aktiv(g?.[0]); window.gameOpen?.(lap); requestAnimationFrame(() => window.ugFrame?.()); }
    };
    const items = GOMBOK;
    GOMBOK.forEach(([file, label, fulek]) => {
      const btn = make('button', {type: 'button', className: 'mh' + (file === 'esemeny' ? ' ev' : '')}, menu); btn.setAttribute('aria-label', label);
      btn.innerHTML = `<img src="${(file === 'esemeny' ? UI + 'honap/' + month : UI + 'ikon/' + (file === 'ust' ? 'csillagust' : file)) + '.png'}" alt=""><span class="tip">${label}</span>`;
      btn.dataset.g = file;
      const lapok = [...new Set(fulek.filter(f => f[1][0] === 'p').map(f => f[1].split(':')[1]))];
      btn.dataset.f = lapok[0] || file; btn.dataset.m = (lapok.join(' ') || file) + (file === 'bolt' ? ' piac finomito' : file === 'raktar' ? ' szef' : ''); // a fő prototípus panelje (proto.js) ezzel azonosítja
      btn.addEventListener('click', () => { // a nyitott lap gombja bezár, a többi az első fülét nyitja
        if (btn.classList.contains('active-tab') && $id('systems')?.open) return $id('systems').close();
        if (btn.classList.contains('on') && window.proto?.cur && !['piac', 'finomito', 'szef'].includes(window.proto.cur)) return window.proto.close();
        window.ugNyit(fulek[0][1]);
      });
    });
    $id('systems')?.addEventListener('close', () => { if (!$id('systems').open) aktiv(''); }); // a close esemény késve jön: ha közben új lap nyílt, marad a kijelölés
    // a fülek, és a játék többi gombja (szünet, radar), ami régi lapot nyitna: mind ide vezet
    const REGI = {equip: 'p:dokk:0', cargo: 'p:raktar:0', craft: 'p:muhely:0', shop: 'p:bolt:0', map: 'p:terkep:0', station: 's:station', cauldron: 's:cauldron', gates: 's:gates', war: 's:war', rank: 's:rank', pet: 's:pet', event: 's:event'};
    document.addEventListener('click', e => {
      const ful = e.target.closest?.('[data-ful]')?.dataset.ful, regi = !ful && (e.target.closest?.('#open-hangar,#menu-hangar') ? 'p:hangar:0' : REGI[e.target.closest?.('[data-system]')?.dataset.system]); // a régi Hangár gomb is az új hangárt nyitja
      if (!ful && !regi) return;
      e.stopImmediatePropagation(); e.preventDefault(); window.ugNyit(ful || regi);
    }, true);
    const tab = make('button', {id: 'ug-menu-tab', type: 'button'}, main);
    let closed = localStorage.getItem('ujgui-menu') === 'zarva';
    function layoutMenu() {
      // pontosan a képernyő függőleges közepén; akkora, hogy se a felső sávba, se a bal alsó sávokba ne lógjon
      const head = document.querySelector('header')?.getBoundingClientRect(), top = (head ? head.bottom : 60) + 8;
      const vt = $id('ug-vitals')?.getBoundingClientRect(), bottom = vt && vt.height ? vt.top - 10 : innerHeight - 110;
      const mid = innerHeight / 2, half = Math.max(80, Math.min(mid - top, bottom - mid));
      const n = items.length, MS = Math.max(30, Math.min(62, half * 2 / (n * .75 + .25)));
      const mw = MS * 220 / 256, dx = mw / 2 + 1, dy = MS * .75 + 1;
      menu.style.top = (mid - ((n - 1) * dy + MS) / 2) + 'px';
      menu.style.width = (dx + MS) + 'px'; menu.style.height = ((n - 1) * dy + MS) + 'px';
      [...menu.children].forEach((b, i) => { b.style.cssText = `left:${(i & 1) * dx}px;top:${i * dy}px;width:${MS}px;height:${MS}px`; });
      menu.classList.toggle('closed', closed);
      tab.textContent = closed ? '▶' : '◀'; tab.title = closed ? 'Menü megnyitása' : 'Menü elrejtése';
      tab.style.left = closed ? '0px' : (4 + dx + MS + 2) + 'px'; tab.style.top = (parseFloat(menu.style.top) + ((n - 1) * dy + MS) / 2) + 'px';
    }
    tab.addEventListener('click', () => { closed = !closed; localStorage.setItem('ujgui-menu', closed ? 'zarva' : 'nyitva'); layoutMenu(); });
    addEventListener('resize', layoutMenu); layoutMenu();

    // ---------- új panel (Sanyi, 2026-12-20): a méhsejt menü mellett, sarkos kerettel; a kiválasztott méhsejt kicsúszik a keret bal szélére ----------
    const panels = [$id('systems'), $id('hangar')].filter(Boolean);
    // a <main> saját rétegben van (isolation): a panelek is oda kerülnek, hogy a méhsejt menü fölöttük legyen
    panels.forEach(p => main.append(p));
    { const k = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); k.id = 'ug-keret'; main.insertBefore(k, main.querySelector(':scope > #p')); } // a panelek egyetlen, közös kerete és háttere
    // a <main> nem görgethető (overflow:hidden), de a panelen belüli fókusz elgörgetné: mindig visszaáll
    main.addEventListener('scroll', () => { if (main.scrollTop || main.scrollLeft) { main.scrollTop = 0; main.scrollLeft = 0; } });
    const hang = $id('hangar'), hangBtn = $id('menu-hangar');
    function ugHead(p) {
      try {
        const fac = factions[profile.faction]; p.style.setProperty('--fc', fac.color);
        if (p.querySelector('.ug-fac')) p.querySelector('.ug-fac').textContent = fac.name;
        p.querySelector('.ug-money').innerHTML = '<span class="chip lvc" title="A pilótád szintje">★ ' + pilotLevel() + '. szint</span>'
          + '<span class="chip" title="Napérme"><img src="icons/erme.png" alt="">' + fmt(profile.credits) + '</span>'
          + '<span class="chip" title="Csillagszív"><img src="icons/csillagsziv.png" alt="">' + fmt(profile.crystals) + '</span>'
          + '<span class="chip" title="Lidércfény"><img src="items/icons/lidercfeny.png" alt="">' + fmt(profile.wisp || 0) + '</span>';
      } catch (e) {}
    }
    let moneyKey = '';
    window.ugMoney = () => {
      const p = panels.find(q => q.open), k = p ? p.id + '|' + profile.credits + '|' + profile.crystals + '|' + (profile.wisp || 0) + '|' + pilotLevel() : '';
      if (k !== moneyKey) { moneyKey = k; if (p) ugHead(p); }
    };
    if (hang) new MutationObserver(() => { hangBtn?.classList.toggle('active-tab', hang.open); if (hang.open) { ugHead(hang); if ($id('systems')?.open) $id('systems').close(); } requestAnimationFrame(ugFrame); }).observe(hang, {attributes: true, attributeFilter: ['open']});
    $id('systems')?.addEventListener('toggle', () => { if ($id('systems').open && hang?.open && !hang.matches(':modal')) hang.close(); });
    function ugFrame() {
      // a vázlatpanel (proto) saját, kiugrott méhsejtjéhez nem nyúlunk, különben bezáráskor visszaugrana
      menu.querySelectorAll('.mh:not(.on)').forEach(b => b.style.transform = '');
      const sysd = panels.find(p => p.open && !p.matches(':modal')) || panels.find(p => p.open);
      document.body.classList.toggle('ug-open', !!sysd);
      if (!sysd) return;
      const head = document.querySelector('header')?.getBoundingClientRect(), mr = menu.getBoundingClientRect();
      const qb = document.querySelector('.quickbar')?.getBoundingClientRect(), sc2 = $id('scanner')?.getBoundingClientRect();
      const left = closed ? 14 : mr.right + 16, top = (head ? head.bottom : 60) + 10;
      const right = innerWidth > 1000 && sc2 && sc2.width ? Math.max(12, innerWidth - sc2.left + 12) : 12;
      const bottom = qb && qb.height ? innerHeight - qb.top + 10 : 100;
      // Sanyi 2026-12-20: a régi fülek panelje pontosan ott legyen, ahol a vázlat panelje (#p: bal 120, fent 72, jobb 210, lent 100), hogy ne ugráljon
      const pp = document.getElementById('p'), pcs = pp && getComputedStyle(pp), px = v => parseFloat(v) || 0;
      const L2 = pcs ? (closed ? 14 : px(pcs.getPropertyValue('--ML')) || 120) : left, tel = document.documentElement.classList.contains('telefon'), T2 = tel ? 12 : pcs ? 72 : top, R2 = tel ? 14 : pcs ? 210 : right, B2 = tel ? 12 : pcs ? 100 : bottom; // telefonon a lap a teljes magasságot kapja
      Object.assign(sysd.style, {left: L2 + 'px', top: T2 + 'px', width: Math.max(320, innerWidth - L2 - R2) + 'px', height: Math.max(260, innerHeight - T2 - B2) + 'px'});
      const pr = sysd.getBoundingClientRect();
      const b = menu.querySelector('.mh.active-tab');
      let cy = 0, bw = 0, bh = 0;
      if (b && !closed) {
        const bl = mr.left + b.offsetLeft, bt = mr.top + b.offsetTop; bw = b.offsetWidth; bh = b.offsetHeight; // eltolás nélkül mérve, hogy ne ugráljon
        b.style.transform = `translateX(${L2 + 1 - (bl + bw / 2)}px) scale(1.12)`; cy = bt + bh / 2 - pr.top;
      }
      // ugyanaz a keret, mint a vázlat paneljéé; csak a kezdőképernyőről nyitott (legfelső rétegű) ablaknak kell saját
      const own = sysd.querySelector('.ug-frame'), modal = sysd.matches(':modal'); if (!modal) own.innerHTML = '';
      window.keretRajz?.(pr, cy, bw, bh, getComputedStyle(sysd), modal ? own : undefined);
    }
    // Szünet / Pilótaközpont ugyanabban a panelben, mint minden más (Sanyi 2026-12-25)
    const ov = $id('overlay'), lob = ov?.querySelector('.lobby');
    if (lob) {
      const bal = lob.querySelector('.brief'), side = lob.querySelector('.lobby-side'), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
      const fej = el('div', 'ug-head'), cim = el('div'), money = el('div', 'ug-money'), x = el('button', '', '✕'); x.type = 'button'; x.title = 'Folytatás'; x.setAttribute('aria-label', 'Folytatás'); x.onclick = () => $id('start').click();
      cim.append($id('kicker'), $id('heading')); fej.append(cim, money, x);
      const ful = el('div'); ful.id = 'lobby-subs';
      const fo = el('div', 'lobby-lap fo'), b1 = el('div', 'bal'), b2 = el('div', 'jobb'), ind = el('section', 'doboz'); ind.append($id('description'), $id('start'));
      b1.append(ind, side.querySelector('.lobby-menu'), side.querySelector('.news')); b2.append(side.querySelector('.license')); fo.append(b1, b2);
      const lapok = [['Pilótaközpont', fo]]; bal.querySelectorAll('details.help').forEach(d => { const l = el('div', 'lobby-lap'), bx = el('section', 'doboz'), n = d.querySelector('summary').textContent; bx.append(el('h2', '', n), ...d.querySelectorAll('p')); l.append(bx); lapok.push([n, l]); });
      const mutat = i => { [...ful.children].forEach((b, k) => b.classList.toggle('on', k === i)); lapok.forEach((l, k) => l[1].hidden = k !== i); };
      lapok.forEach(([n], i) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => mutat(i); ful.append(b); });
      const kf = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); kf.setAttribute('class', 'ug-frame'); kf.setAttribute('aria-hidden', 'true');
      lob.replaceChildren(kf, fej, ful, ...lapok.map(l => l[1])); mutat(0);
      const ovRajz = () => {
        if (ov.hidden) return;
        ugHead(lob); const cs = getComputedStyle(document.getElementById('p')), ML = closed ? 14 : parseFloat(cs.getPropertyValue('--ML')) || 120;
        Object.assign(lob.style, {left: ML + 'px', top: '72px', width: Math.max(320, innerWidth - ML - 210) + 'px', height: Math.max(260, innerHeight - 172) + 'px'});
        window.keretRajz?.(lob.getBoundingClientRect(), 0, 0, 0, getComputedStyle(lob), kf);
      };
      new MutationObserver(() => { if (!ov.hidden) mutat(0); ovRajz(); }).observe(ov, {attributes: true, attributeFilter: ['hidden']});
      addEventListener('resize', ovRajz); tab.addEventListener('click', () => requestAnimationFrame(ovRajz)); requestAnimationFrame(ovRajz); setTimeout(ovRajz, 1500);
    }
    window.ugFrame = ugFrame;
    addEventListener('resize', ugFrame);
    tab.addEventListener('click', () => requestAnimationFrame(ugFrame));

    // ---------- radar: kerek, mellette beállítás / szünet / térkép ----------
    const sc = $id('scanner'), rc = $id('radar');
    if (sc && rc) {
      rc.width = 200; rc.height = 200;
      const btns = make('div', {id: 'ug-radar-btns'});
      const wrap = make('div', {id: 'ug-radar-wrap'});
      sc.prepend(btns); sc.append(wrap);
      for (const id of ['settings-btn', 'pause']) { const b = $id(id); if (b) btns.append(b); }
      { // nagyító gomb: az egész pálya nagyban, a radar mellett (Sanyi 2026-12-25)
        const lupe = j => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="10" cy="10" r="6.6"/><path d="M15 15l5.6 5.6M7 10h6' + (j ? 'M10 7v6' : '') + '"/></svg>';
        const nb = make('button', {id: 'ug-nagyterkep', type: 'button'}, btns), nt = make('div', {id: 'ug-nt', hidden: true}, document.querySelector('main') || document.body), fej = make('div', {className: 'fej'}, nt), cim = make('div', {className: 'cim'}, fej), hova = make('span', {className: 'hova'}, fej), indul = make('button', {type: 'button', className: 'indul', hidden: true}, fej), vaszon = make('canvas', {}, nt);
        const allit = be => { nt.hidden = !be; nagyTerkep = be ? vaszon : null; if (!be) terkepJel = null; nb.innerHTML = lupe(!be); nb.title = be ? 'Nagy térkép bezárása' : 'Nagy térkép: az egész pálya'; nb.setAttribute('aria-label', nb.title); if (be) { vaszon.style.aspectRatio = width + ' / ' + height; } };
        allit(false); nb.addEventListener('click', () => { allit(nt.hidden); nb.blur(); });
        vaszon.addEventListener('pointerdown', e => { if (e.button === 0) terkepCel(e); }); vaszon.setAttribute('aria-label', 'Nagy térkép: kattintással cél jelölhető ki');
        setInterval(() => { if (!nt.hidden) { const t = maps[sector]?.name || ''; if (cim.textContent !== t) cim.textContent = t; const c = terkepJelMost(), k = c ? Math.round(c.x / 10) + ',' + Math.round(c.y / 10) + c.ok + c.megy : ''; if (fej.dataset.k !== k) { fej.dataset.k = k; indul.hidden = !c; hova.innerHTML = c ? robotFej + 'X ' + Math.round(c.x / 10) + ' · Y ' + Math.round(c.y / 10) : 'Kattints a térképre, hová menjen a hajó'; fej.className = 'fej' + (c ? c.ok ? ' ok' : ' nem' : ''); indul.textContent = c?.megy ? 'Megállás' : 'Indulás'; } } }, 100);
        indul.addEventListener('click', () => { terkepIndul(); indul.blur(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && !nt.hidden && mode === 'play' && !document.querySelector('dialog[open]') && !document.getElementById('p')?.getBoundingClientRect().width) { e.preventDefault(); e.stopImmediatePropagation(); allit(false); } }, true);
      }
      const map = $id('open-starmap'); if (map) map.hidden = true; // a vázlatban a radar mellett nincs térképgomb: a Térkép a méhsejt menüben van
      wrap.append(rc); const co = $id('radar-coords'); if (co) wrap.append(co);
      const hw = $id('hud-where'); if (hw) wrap.append(hw); // hol vagy: a radar alatt
      const mini = make('div', {className: 'ug-mini'}, wrap);
      const nagyito = $id('zoom-bar'); if (nagyito) sc.append(nagyito); // a kamera csúszkája a radar gombjai mellett (Krisztián ötlete, 2026-12-25)
      window.radarKeret?.();
    }

    // ---------- a pilótaengedélybe (szünet és profil) a térkép, a tapasztalat és a becsület is bekerül ----------
    try {
      const origLobby = refreshLobby;
      refreshLobby = function () {
        const r = origLobby.apply(this, arguments);
        const body = $id('license-body');
        if (body) {
          const row = (k, v) => { const d = make('div', {className: 'license-row'}, body); make('span', {textContent: k}, d); make('b', {textContent: v}, d); };
          row('Térkép', $id('sector')?.textContent || '');
          row('Tapasztalat', ($id('xp-text')?.textContent || '').replace(/^.*?·\s*/, ''));
          const xb = make('div', {className: 'ug-xp'}, body); make('span', {}, xb).style.width = $id('xp-fill')?.style.width || '0';
          // becsület: mínuszban piros, és a csík azt mutatja, mennyire van közel az áruló határ (Sanyi 2026-12-24)
          const hon = Math.round(profile.honor || 0), left = hon - traitorHonor, bad = hon < 0, traitor = left <= 0;
          row(bad ? '⚠ Becsület' : 'Becsület', (hon > 0 ? '+' : hon < 0 ? '−' : '') + fmt(Math.abs(hon)));
          body.lastElementChild.classList.add('ug-hon', bad ? 'bad' : hon > 0 ? 'good' : 'zero');
          if (bad) {
            const hb = make('div', {className: 'ug-xp ug-honbar'}, body); make('span', {}, hb).style.width = Math.min(100, hon / traitorHonor * 100) + '%';
            make('small', {className: 'ug-honnote', textContent: traitor ? 'Áruló vagy: a saját flottád is rád lő. Még ' + fmt(1 - left) + ' becsület kell a visszatéréshez.' : 'Még ' + fmt(left) + ' veszteség, és áruló leszel.'}, body);
          }
        }
        return r;
      };
      refreshLobby();
    } catch (e) {}

    // ---------- profil-hatszög bal fent (a név és a rang a hajó alatt úgyis látszik) ----------
    const badge = $id('hud-faction');
    const prof = make('div', {id: 'ug-profile', hidden: true}, main);
    if (badge) {
      badge.title = 'Profil (pilótaengedély)'; badge.setAttribute('role', 'button'); badge.tabIndex = 0;
      let seen = '';
      const fill = () => { // nyitva fél másodpercenként frissül; csak akkor rajzol újra, ha változott valami
        try { refreshLobby(); } catch (e) {}
        const src = $id('license-body'), now = (src?.innerHTML || '').replace(/_\d+/g, ''); // a jelvényrajzok sorszáma nélkül
        if (now === seen && prof.children.length) return; seen = now;
        prof.innerHTML = '<h3>Pilótaengedély</h3>'; if (src) prof.append(...[...src.children].map(n => n.cloneNode(true)));
      };
      setInterval(() => { if (!prof.hidden) fill(); }, 500);
      const open = () => {
        if (!prof.hidden) { prof.hidden = true; return; }
        fill();
        const r = badge.getBoundingClientRect(); prof.style.left = Math.round(r.left) + 'px'; prof.style.top = Math.round(r.bottom + 8) + 'px';
        prof.hidden = false;
      };
      badge.addEventListener('click', e => { e.stopPropagation(); open(); });
      badge.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      document.addEventListener('pointerdown', e => { if (!prof.hidden && !prof.contains(e.target) && e.target !== badge) prof.hidden = true; }, true);
    }

    // ---------- Megtámadtak! ----------
    const alarm = make('div', {id: 'ug-attacked', hidden: true, innerHTML: '<b>⚠ MEGTÁMADTAK!</b><small></small>'}, main);
    let attacker = null;
    alarm.addEventListener('click', () => { if (attacker?.hp > 0) { try { selected = attacker; } catch (e) {} } alarm.hidden = true; });

    // ---------- kiválasztott eszköz: név + töltés ----------
    let shown = null, shownAt = -99;
    const lastCd = new WeakMap();
    function slotName(btn) {
      let a = btn.dataset.action;
      try { if (a === 'rocketPick') a = selectedRocket(); if (a === 'ammoPick') a = laserMode; } catch (e) {}
      if (a === 'fire') return 'Tűz'; if (a === 'stop') return 'Állj';
      try { return gear.find(g => g.action === a)?.name || ''; } catch (e) { return ''; }
    }
    document.addEventListener('click', e => { const b = e.target.closest?.('#weapon-slots button'); if (b) { shown = b; shownAt = performance.now(); } }, true);
    // ugyanez billentyűről: 1–0 a felső, F1–F10 az alsó sor
    window.addEventListener('keydown', e => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input,textarea')) return;
      const m = /^(F?)(\d+)$/.exec(e.key); if (!m) return;
      const b = document.querySelectorAll('#weapon-slots button')[m[1] ? 9 + +m[2] : (+m[2] + 9) % 10]; if (b?.dataset.action) { shown = b; shownAt = performance.now(); }
    }, true);

    // A helyek mérése (getBoundingClientRect) drága: elég másodpercenként tízszer, és átméretezéskor azonnal (2026-12-25)
    let layoutAt = -999; addEventListener('resize', () => { layoutAt = -999; });
    const put = (el, prop, v) => { if (el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } }, say = (el, v) => { if (el._txt !== v) { el._txt = v; el.textContent = v; } };
    const infoB = info.querySelector('b'), infoS = info.querySelector('span');
    let arnyekok = [], helyek = []; // a gyorssáv gombjai: elég tízszer másodpercenként megkeresni
    function frame() {
      requestAnimationFrame(frame);
      const stamp = performance.now(), gateOpen = !$id('gate-panel')?.hidden, layout = gateOpen || stamp - layoutAt > 100; // a kapupanelt minden képkockában igazítjuk, hogy ne ugráljon
      if (layout) { layoutAt = stamp; arnyekok = document.querySelectorAll('#weapon-slots .cd,#skill .cd'); helyek = document.querySelectorAll('#weapon-slots button'); }
      // töltés nélkül a körbefutó árnyék ne hagyjon vékony fekete vonalat a hatszög tetején
      for (const c of arnyekok) {
        const v = parseFloat(c.parentElement.style.getPropertyValue('--cd')) || 0, vis = v > .06 ? '' : 'hidden';
        if (c.style.visibility !== vis) c.style.visibility = vis;
      }
      // a kapu (teleport) panelje a gyorssáv és a fölötte lévő név/töltés fölé kerül, ne mögé
      const gp = $id('gate-panel');
      if (layout && gp && !gp.hidden) {
        let top = innerHeight;
        for (const el of [$id('weapon-slots'), $id('ug-slotinfo'), $id('ug-pagebox'), $id('skill')]) {
          if (!el || el.hidden) continue; const r = el.getBoundingClientRect(); if (r.height) top = Math.min(top, r.top);
        }
        document.body.style.setProperty('--ug-gate-bottom', Math.round(innerHeight - top + 10) + 'px');
      }
      let p; try { p = player; } catch (e) { return; }
      if (!p) return;
      // sávok
      const set = (r, cur, max) => {
        const f = max > 0 ? Math.max(0, Math.min(1, cur / max)) * 10 : 0;
        r.fills.forEach((b, i) => put(b, 'width', Math.max(0, Math.min(1, f - i)) * 100 + '%'));
        say(r.num, fmtN(Math.ceil(cur)) + ' / ' + fmtN(Math.round(max)));
      };
      try { set(rows.shield, p.shield, shieldCapacity()); set(rows.hp, p.hp, maxHp()); hpTone(rows.hp, p.hp / maxHp()); set(rows.armor, armorPoints(), armorMax()); } catch (e) {}
      if (stamp - (rows.speed.at || 0) > 90) { rows.speed.at = stamp; set(rows.speed, p.vnow || 0, p.vmax || shipSpeed()); } // tízszer másodpercenként, hogy olvasható legyen
      try { set(rows.cargo, cargoLoad(), cargoCap()); } catch (e) {}
      // gyorssáv-infó: amelyik gomb épp tölteni kezdett, vagy amire rányomtál
      helyek.forEach(b => {
        const cd = parseFloat(b.style.getPropertyValue('--cd')) || 0, prev = lastCd.get(b) || 0;
        if (cd > prev + .2 && !(shown !== b && performance.now() - shownAt < 400)) { shown = b; shownAt = performance.now(); } // a közös újratöltésnél az marad kiírva, amit megnyomtál
        lastCd.set(b, cd);
      });
      if (shown && document.contains(shown)) {
        const cd = parseFloat(shown.style.getPropertyValue('--cd')) || 0, name = slotName(shown);
        say(infoB, name + (cd > 0 ? ' · újratöltés' : ' · kész'));
        put(infoS, 'width', ((1 - cd) * 100) + '%');
        info.style.setProperty('--szin', shown.style.getPropertyValue('--szin') || '#7dff9a'); // a felirat a cella, rakéta színét kapja
        const age = performance.now() - shownAt;
        put(info, 'opacity', name && (cd > 0 || age < 2500) ? 1 : 0);
      } else put(info, 'opacity', 0);
      // ha a gyorssáv a bal alsó sávokra lógna, jobbra tolódik
      if (layout && qb) { const vr = vit.getBoundingClientRect(), w = qb.offsetWidth, left = Math.max(innerWidth / 2 - w / 2, vr.right + 18);
        const want = Math.round(left + w / 2) + 'px'; if (qb.style.left !== want) qb.style.left = want; }
      const q = layout ? qb?.getBoundingClientRect() : null; if (q) { info.style.bottom = (innerHeight - q.top + 6) + 'px'; const h = document.querySelectorAll('#weapon-slots button'), e = h[0]?.getBoundingClientRect(), v = h[9]?.getBoundingClientRect(); info.style.left = (v?.width ? (e.left + v.right) / 2 : q.left + q.width / 2) + 'px'; } // a felirat a választó sor és a tíz hely közepén (Sanyi 2026-12-24)
      // Megtámadtak!
      let t = -9, sel = null, now = 0; try { t = p.hitAt ?? -9; sel = selected; now = elapsed; } catch (e) {}
      const by = p.lastHitBy, inPlay = (() => { try { return mode === 'play'; } catch (e) { return true; } })();
      if (inPlay && by && by.hp > 0 && by !== sel && now - t < 4) {
        const uj = alarm.hidden || attacker !== by; attacker = by; if (alarm.hidden) alarm.hidden = false;
        let n = by.name || by.title || ''; try { if (!n) n = models[by.type]?.name || ''; } catch (e) {}
        if (alarm._n !== n) { alarm._n = n; alarm.querySelector('small').textContent = n; }
        if (layout || uj) { const h = document.querySelector('header')?.getBoundingClientRect(), also = [$id('wb-bar'), $id('titan-bar')].map(e => e && !e.hidden ? e.getBoundingClientRect().bottom : 0); alarm.style.top = (Math.max(h ? h.bottom : 60, ...also) + 6) + 'px'; }
      } else if (!alarm.hidden) alarm.hidden = true;
    }
    const fmtN = v => { try { return fmt(v); } catch (e) { return String(v); } };
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'complete') setup(); else addEventListener('load', setup);
})();
