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
      ['shield', 'PAJZS', '#5fb2ff', 'linear-gradient(#bfe4ff,#5fb2ff 45%,#2f7fdc 55%,#5fb2ff)', `<img src="${UI}pajzs.png" alt="">`],
      ['armor', 'PÁNCÉL', '#ffc552', 'linear-gradient(#ffe6a8,#ffc552 45%,#e29a1e 55%,#ffc552)', '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11V2z" fill="#ffd27a"/><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11z" fill="#e39a2a"/></svg>'],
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
      if (gearBtn) { gearBtn.id = 'ug-gear'; gearBtn.innerHTML = `<img src="${UI}ikon/sav.png" alt="">`; box.append(gearBtn); }
      box.append(page);
      // Sanyi: a kamera-középre és a konfiguráció is ide, a gyorssáv végére, négyes hatszögcsoportba
      const cam = $id('center-camera'), cfgBtn = $id('config-current');
      if (cam) box.append(cam);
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
    const info = make('div', {id: 'ug-slotinfo', innerHTML: '<b></b><div><span></span></div>'}, main); info.style.opacity = 0;

    // ---------- oldalmenü ----------
    const menu = make('nav', {id: 'ug-menu'}, main); menu.setAttribute('aria-label', 'Menü');
    const sys = s => document.querySelector(`.system-buttons [data-system="${s}"]`);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const list = [
      [$id('menu-hangar'), 'hangar', 'Hangár'], [sys('shop'), 'bolt', 'Bolt'], [sys('cargo'), 'raktar', 'Raktár'], [sys('craft'), 'muhely', 'Műhely'],
      [sys('station'), 'telep', 'Telep'], [sys('rank'), 'rang', 'Rang'], [sys('gates'), 'kapuk', 'Kapuk'], [sys('cauldron'), 'ust', 'Üst'],
      [sys('map'), 'terkep', 'Térkép'], [sys('war'), 'haboru', 'Háború'], [sys('pet'), 'seged', 'Segéd'], [$id('ug-event'), 'esemeny', 'Esemény']
    ];
    const items = list.filter(([b]) => b);
    items.forEach(([btn, file, label]) => {
      btn.className = 'mh' + (file === 'esemeny' ? ' ev' : ''); btn.setAttribute('aria-label', label); btn.title = '';
      btn.innerHTML = `<img src="${file === 'esemeny' ? UI + 'honap/' + month : UI + 'ikon/' + file}.png" alt="">`;
      menu.append(btn);
    });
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

    // ---------- radar: kerek, mellette beállítás / szünet / térkép ----------
    const sc = $id('scanner'), rc = $id('radar');
    if (sc && rc) {
      rc.width = 200; rc.height = 200;
      const btns = make('div', {id: 'ug-radar-btns'});
      const wrap = make('div', {id: 'ug-radar-wrap'});
      sc.prepend(btns); sc.append(wrap);
      for (const id of ['settings-btn', 'pause']) { const b = $id(id); if (b) btns.append(b); }
      const map = $id('open-starmap'); if (map) { map.innerHTML = `<img src="${UI}ikon/terkep.png" alt="">`; map.title = 'Térképek'; btns.append(map); }
      wrap.append(rc); const co = $id('radar-coords'); if (co) wrap.append(co);
      const hw = $id('hud-where'); if (hw) wrap.append(hw); // hol vagy: a radar alatt
      const mini = make('div', {className: 'ug-mini'}, wrap);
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
          row('Becsület', $id('honor')?.textContent || '');
          const xb = make('div', {className: 'ug-xp'}, body); make('span', {}, xb).style.width = $id('xp-fill')?.style.width || '0';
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
      const open = () => {
        if (!prof.hidden) { prof.hidden = true; return; }
        try { refreshLobby(); } catch (e) {}
        const src = $id('license-body');
        prof.innerHTML = '<h3>Pilótaengedély</h3>'; if (src) prof.append(...[...src.children].map(n => n.cloneNode(true)));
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

    function frame() {
      requestAnimationFrame(frame);
      // töltés nélkül a körbefutó árnyék ne hagyjon vékony fekete vonalat a hatszög tetején
      for (const c of document.querySelectorAll('#weapon-slots .cd,#skill .cd')) {
        const v = parseFloat(c.parentElement.style.getPropertyValue('--cd')) || 0, vis = v > .06 ? '' : 'hidden';
        if (c.style.visibility !== vis) c.style.visibility = vis;
      }
      // a kapu (teleport) panelje a gyorssáv és a fölötte lévő név/töltés fölé kerül, ne mögé
      const gp = $id('gate-panel');
      if (gp && !gp.hidden) {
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
        r.fills.forEach((b, i) => { b.style.width = Math.max(0, Math.min(1, f - i)) * 100 + '%'; });
        r.num.textContent = fmtN(Math.ceil(cur)) + ' / ' + fmtN(Math.round(max));
      };
      try { set(rows.shield, p.shield, shieldCapacity()); set(rows.hp, p.hp, maxHp()); set(rows.armor, armorPoints(), armorMax()); } catch (e) {}
      try { set(rows.cargo, cargoLoad(), cargoCap()); } catch (e) {}
      // gyorssáv-infó: amelyik gomb épp tölteni kezdett, vagy amire rányomtál
      document.querySelectorAll('#weapon-slots button').forEach(b => {
        const cd = parseFloat(b.style.getPropertyValue('--cd')) || 0, prev = lastCd.get(b) || 0;
        if (cd > prev + .2) { shown = b; shownAt = performance.now(); }
        lastCd.set(b, cd);
      });
      if (shown && document.contains(shown)) {
        const cd = parseFloat(shown.style.getPropertyValue('--cd')) || 0, name = slotName(shown);
        info.querySelector('b').textContent = name + (cd > 0 ? ' · újratöltés' : ' · kész');
        info.querySelector('span').style.width = ((1 - cd) * 100) + '%';
        const age = performance.now() - shownAt;
        info.style.opacity = name && (cd > 0 || age < 2500) ? 1 : 0;
      } else info.style.opacity = 0;
      // ha a gyorssáv a bal alsó sávokra lógna, jobbra tolódik
      if (qb) { const vr = vit.getBoundingClientRect(), w = qb.offsetWidth, left = Math.max(innerWidth / 2 - w / 2, vr.right + 18);
        const want = Math.round(left + w / 2) + 'px'; if (qb.style.left !== want) qb.style.left = want; }
      const q = qb?.getBoundingClientRect(); if (q) { info.style.bottom = (innerHeight - q.top + 6) + 'px'; info.style.left = (q.left + q.width / 2) + 'px'; }
      // Megtámadtak!
      let t = -9, sel = null, now = 0; try { t = p.hitAt ?? -9; sel = selected; now = elapsed; } catch (e) {}
      const by = p.lastHitBy, inPlay = (() => { try { return mode === 'play'; } catch (e) { return true; } })();
      if (inPlay && by && by.hp > 0 && by !== sel && now - t < 4) {
        attacker = by; alarm.hidden = false;
        let n = by.name || by.title || ''; try { if (!n) n = models[by.type]?.name || ''; } catch (e) {}
        alarm.querySelector('small').textContent = n;
        const h = document.querySelector('header')?.getBoundingClientRect(), wb = $id('wb-bar'), wr = wb && !wb.hidden ? wb.getBoundingClientRect() : null; alarm.style.top = (Math.max(h ? h.bottom : 60, wr && wr.height ? wr.bottom : 0) + 6) + 'px';
      } else alarm.hidden = true;
    }
    const fmtN = v => { try { return fmt(v); } catch (e) { return String(v); } };
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'complete') setup(); else addEventListener('load', setup);
})();
