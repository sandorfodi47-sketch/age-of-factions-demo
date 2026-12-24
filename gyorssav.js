// Gyorssáv (Sanyi 2026-12-24): két sor egymás alatt (1–0 és F1–F10), fölöttük kategóriaválasztó.
// Kategóriára kattintva listát nyit; a listából kattintással használod, húzással a gyorssávra teszed az eszközt.
// A helyek a sávon is áthúzhatók, jobb kattintás kiüríti őket. Mind a 20 hely szabad; a Tűz és az Állj külön áll a sorok előtt.
(() => {
  const mines = ['bomb', 'mine', 'mpierce', 'mshield', 'mslow', 'mreveal', 'emp'], fire = ['fws', 'fwm', 'fwl'];
  const isRocket = a => !!rocketTypes[a], isSalvo = a => !!salvoTypes[a];
  const cats = [
    {name:'Lézercellák', icon:'x4', pick:'ammoPick', has:a => laserAmmo.includes(a)},
    {name:'Rakéták', icon:'rocket', pick:'rocketPick', has:isRocket},
    {name:'Sorozatrakéták', icon:'eco', has:isSalvo},
    {name:'Bombák és aknák', icon:'mine', has:a => mines.includes(a)},
    {name:'Tűzijáték', icon:'fwm', has:a => fire.includes(a)},
    // ide kerül minden, ami máshova nem illik, így új eszköz sem maradhat ki
    {name:'Segédeszközök', icon:'repair', has:a => !laserAmmo.includes(a) && !isRocket(a) && !isSalvo(a) && !mines.includes(a) && !fire.includes(a)}
  ];
  const pickNames = {ammoPick:'Cellaválasztó', rocketPick:'Rakétaválasztó'};
  // a gyűjtőgombok saját képe a listában (három színes cella / három rakéta), hogy ne tűnjenek ismétlésnek
  const three = shape => '<svg viewBox="0 0 24 24">' + [['#ff6a4a', 2], ['#6fb8ff', 9], ['#7dff8a', 16]].map(([c, x]) => '<g transform="translate(' + x + ' 0)" fill="' + c + '">' + shape + '</g>').join('') + '</svg>';
  const pickIcons = {ammoPick:three('<rect y="7" width="6" height="11"/><path d="M0 4h6v2H0zM0 19h6v2H0z" fill="#8a97a6"/>'), rocketPick:three('<path d="M3 3l3 5v9H0V8z"/><path d="M0 18h6l-1 3H1z" fill="#ffcf4a"/>')};
  const iconOf = a => pickIcons[a] || svgIcon(a);
  const locked = i => i >= 20; // Tűz és Állj
  const nameOf = a => pickNames[a] || gear.find(g => g.action === a)?.name || a;
  const amountOf = a => a === 'laser' ? '∞' : profile.stock[a] ?? '';
  let drag = null, dragEnd = 0;

  // ---------- mire való: kis színes jel + pár szó (Sanyi 2026-12-24) ----------
  const marks = {
    uni:['#6fc3ff', '<circle cx="8" cy="8" r="5"/><path d="M8 1v4M8 11v4M1 8h4M11 8h4"/>'],
    alien:['#7dff8a', '<g stroke="#04101a" stroke-width="1"><path fill="#7dff8a" d="M2.6 .9 5.2 3.7Q8 2.8 10.8 3.7L13.4 .9 14.4 6.6Q14.8 11.6 11.8 14L10.2 12.4 8.8 14.8H7.2L5.8 12.4 4.2 14Q1.2 11.6 1.6 6.6Z"/></g><g fill="#04101a" stroke="none"><path d="M3.8 6.2 7 7.9Q6.4 10 4.8 9.4 3.6 8.6 3.8 6.2ZM12.2 6.2 9 7.9Q9.6 10 11.2 9.4 12.4 8.6 12.2 6.2Z"/></g>'], // kis szörnyfej
    pilot:['#ff8fa8', '<g fill="#ff8fa8" stroke="#04101a" stroke-width="1"><path d="M1.8 15.2C1.8 11 4.2 8.8 8 8.8s6.2 2.2 6.2 6.4z"/><circle cx="8" cy="4.5" r="3.7"/></g>'], // bábu: másik játékos
    drain:['#5ff6f0', '<path d="M2.7 3.3L4.1 4.1L4.1 5.7L2.7 6.5L1.3 5.7L1.3 4.1ZM4.4 6.4L5.9 7.2L5.9 8.8L4.4 9.6L3.0 8.8L3.0 7.2ZM6.2 9.5L7.6 10.3L7.6 11.9L6.2 12.7L4.8 11.9L4.8 10.3ZM8.0 12.5L9.4 13.3L9.4 15.0L8.0 15.8L6.6 15.0L6.6 13.3ZM4.4 0.2L5.9 1.0L5.9 2.7L4.4 3.5L3.0 2.7L3.0 1.0ZM6.2 3.3L7.6 4.1L7.6 5.7L6.2 6.5L4.8 5.7L4.8 4.1ZM8.0 6.4L9.4 7.2L9.4 8.8L8.0 9.6L6.6 8.8L6.6 7.2ZM9.8 9.5L11.2 10.3L11.2 11.9L9.8 12.7L8.4 11.9L8.4 10.3ZM11.6 12.5L13.0 13.3L13.0 15.0L11.6 15.8L10.1 15.0L10.1 13.3ZM8.0 0.2L9.4 1.0L9.4 2.7L8.0 3.5L6.6 2.7L6.6 1.0ZM9.8 3.3L11.2 4.1L11.2 5.7L9.8 6.5L8.4 5.7L8.4 4.1ZM11.6 6.4L13.0 7.2L13.0 8.8L11.6 9.6L10.1 8.8L10.1 7.2ZM13.3 9.5L14.7 10.3L14.7 11.9L13.3 12.7L11.9 11.9L11.9 10.3Z" stroke="#04182a" stroke-width="2.2"/><path fill="#8fd4ff" stroke="none" d="M2.7 3.3L4.1 4.1L4.1 5.7L2.7 6.5L1.3 5.7L1.3 4.1ZM4.4 6.4L5.9 7.2L5.9 8.8L4.4 9.6L3.0 8.8L3.0 7.2ZM6.2 9.5L7.6 10.3L7.6 11.9L6.2 12.7L4.8 11.9L4.8 10.3ZM8.0 12.5L9.4 13.3L9.4 15.0L8.0 15.8L6.6 15.0L6.6 13.3ZM4.4 0.2L5.9 1.0L5.9 2.7L4.4 3.5L3.0 2.7L3.0 1.0ZM6.2 3.3L7.6 4.1L7.6 5.7L6.2 6.5L4.8 5.7L4.8 4.1ZM8.0 6.4L9.4 7.2L9.4 8.8L8.0 9.6L6.6 8.8L6.6 7.2ZM9.8 9.5L11.2 10.3L11.2 11.9L9.8 12.7L8.4 11.9L8.4 10.3ZM11.6 12.5L13.0 13.3L13.0 15.0L11.6 15.8L10.1 15.0L10.1 13.3ZM8.0 0.2L9.4 1.0L9.4 2.7L8.0 3.5L6.6 2.7L6.6 1.0ZM9.8 3.3L11.2 4.1L11.2 5.7L9.8 6.5L8.4 5.7L8.4 4.1ZM11.6 6.4L13.0 7.2L13.0 8.8L11.6 9.6L10.1 8.8L10.1 7.2ZM13.3 9.5L14.7 10.3L14.7 11.9L13.3 12.7L11.9 11.9L11.9 10.3Z"/>'], // a pajzscsík méhsejtes ikonja élesen újrarajzolva (a kép ekkorában elmosódik): pajzsszívó (Sanyi 2026-12-24)
    shield:['#5ff6f0', '<path d="M8 1.5l5.5 2v4c0 3.5-2.5 5.8-5.5 7-3-1.2-5.5-3.5-5.5-7v-4z"/>'],
    refill:['#5ff6f0', '<path d="M8 1l6 2.1v4.3c0 3.8-2.7 6.2-6 7.6-3.3-1.4-6-3.8-6-7.6V3.1z" stroke-width="1.6"/><path d="M8 5v5.6M5.2 7.8h5.6" stroke="#7dff8a" stroke-width="1.6"/>'], // pajzstöltő: pajzsban vékony zöld kereszt (Sanyi 2026-12-24)
    ally:['#8dffb0', '<path d="M8 2.5v11M2.5 8h11"/>'],
    blind:['#fff3b0', '<path d="M8 1l1.6 5.4L15 8l-5.4 1.6L8 15l-1.6-5.4L1 8l5.4-1.6z" fill="#fff3b0"/>'],
    freeze:['#a8ecff', '<path d="M8 1v14M2 4.5l12 7M14 4.5l-12 7M6 2l2 2 2-2M6 14l2-2 2 2"/>'],
    slow:['#ffb03a', '<g fill="#ffb03a" stroke="none"><path d="M8.5 0L2 7.5h3.5l1.5-1.3 1.5 1.3 1-1L11.5 0z"/><path d="M4.5 9.5l1.5-1 1.5 1.3 2-1.5 4 .2L5.5 16l1.5-5.5z" transform="translate(1.5 0)"/></g>'],
    pierce:['#a9b7c6', '<g fill="#a9b7c6" stroke="none"><path d="M7 .8L1.5 2.8v4.7c0 3.5 2 6 4.7 7.5L7.4 11 5 8.5l2.4-3z"/><path d="M9.2 .8l5.3 2v4.7c0 3.5-2.3 6.2-6 7.7L9.8 11 7.3 8.5l2.4-3z"/></g>'],
    boom:['#ff9a3c', '<ellipse cx="8" cy="8" rx="7" ry="5.4" stroke-width="1.5"/><ellipse cx="8" cy="8" rx="4.1" ry="3" stroke-width="1.5"/><ellipse cx="8" cy="8" rx="1.4" ry=".9" fill="#ff9a3c" stroke-width=".8"/>'], // lökéshullám, a bomba robbanásának színében (Sanyi 2026-12-24)
    // minden eszköznek van jele (Sanyi 2026-12-24): áthúzott halvány bábu = álcázás, ház = haza, dupla nyíl = gyorsítás, távolság = hatótáv
    cloak:['#aab6c4', '<g fill="#aab6c4" fill-opacity=".6" stroke="#04101a" stroke-width="1"><path d="M1.8 15.2C1.8 11 4.2 8.8 8 8.8s6.2 2.2 6.2 6.4z"/><circle cx="8" cy="4.5" r="3.7"/></g><path d="M1.6 13.6L14.4 2.4" stroke="#04101a" stroke-width="3"/><path d="M1.6 13.6L14.4 2.4" stroke="#eef3f8" stroke-width="1.5"/>'],
    home:['#8fd0ff', '<path d="M1.6 8.2L8 2l6.4 6.2" /><path fill="#8fd0ff" fill-opacity=".35" d="M3.7 7.6v6.2h8.6V7.6"/><path d="M8 13.6v-3"/>'],
    speed:['#5fe3ff', '<path d="M2.6 3l5.2 5-5.2 5M8.2 3l5.2 5-5.2 5" stroke-width="2.4"/>'],
    range:['#ffe08a', '<path d="M1.2 3.2v9.6M14.8 3.2v9.6M3.6 8h8.8M6 5.4L3.4 8 6 10.6M10 5.4L12.6 8 10 10.6" stroke-width="1.7"/>'],
    fx:['#ffcf4a', '<path d="M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z"/>']
  };
  // törött pajzs: a páncéltörő a páncélcsík acélszürkéjében, a pajzsbontó a pajzscsík kékjében
  marks.strip = ['#5fb2ff', marks.pierce[1].replace('#a9b7c6', '#5fb2ff')];
  // ugyanez a hullám az aknáé, a felfedő aknáé és a Zavaró impulzusé, mindegyik a saját robbanása színében
  for (const [k, c] of [['boommine', '#ffbc64'], ['boomreveal', '#e8e8ff'], ['boomemp', '#6ebeff']]) marks[k] = [c, marks.boom[1].replace('#ff9a3c', c)];
  // tűzijáték: szétnyíló szikrák, a kicsi, közepes és nagy egyre nagyobb
  for (const [k, c, z] of [['fw1', '#ffcf4a', .62], ['fw2', '#ff8ad8', .8], ['fw3', '#c79bff', 1]]) marks[k] = [c, '<g transform="translate(8 8) scale(' + z + ') translate(-8 -8)"><path d="M8 .8v4M8 11.2v4M.8 8h4M11.2 8h4M2.9 2.9l2.8 2.8M10.3 10.3l2.8 2.8M13.1 2.9l-2.8 2.8M5.7 10.3l-2.8 2.8"/></g>'];
  const info = {
    laser:['uni', 'Univerzális'], pulse:['uni', 'Univerzális'], x3:['uni', 'Univerzális'], x4:['uni', 'Univerzális'], x6:['uni', 'Univerzális · a legerősebb'],
    ion:['drain', 'Pajzsot szív, a tiédet tölti'], xa:['alien', 'Szörny ellen ×3,5 · játékos ×2'], pvp:['pilot', 'Játékos ellen ×5 · szörny ×1'], heal:['ally', 'Csapattársat gyógyít'],
    ammoPick:['fx', 'Egy gomb, összes cella'], rocketPick:['fx', 'Egy gomb, összes rakéta'],
    rslow:['slow', 'Lassít · 5 mp'], rblind:['blind', 'Vakít · 5 mp'], rfreeze:['freeze', 'Megállít · 2 mp'], rpierce:['pierce', 'Átüti a pajzsot'],
    ubr:['alien', 'Szörny ellen erősebb'], obr:['pilot', 'Játékos ellen erősebb'], sar1:['drain', 'Pajzsot szív'], sar2:['drain', 'Sok pajzsot szív'], cbr:['drain', 'Sebez és pajzsot szív'],
    bomb:['boom', 'Mindenkit sebez körülötted'], mine:['boommine', 'Univerzális'], mpierce:['pierce', 'Átüti a pajzsot'], mshield:['strip', 'Leszedi a pajzs felét'], mslow:['slow', 'Lassít · 5 mp'], mreveal:['boomreveal', 'Elveszítik a célpontjukat'], emp:['boomemp', 'Elveszítenek szem elől'],
    fws:['fw1', 'Kicsi'], fwm:['fw2', 'Közepes'], fwl:['fw3', 'Nagy'],
    homejump:['home', 'Haza az anyahajóhoz'], cpucloak:['cloak', 'Láthatatlan, amíg nem lősz'], instaShield:['shield', '3 mp sebezhetetlenség'], rangechip:['range', 'Mutatja a lőtávodat'], ...Object.fromEntries(Object.entries(fixItems).map(([k, f]) => [k, [f.what === 'hp' ? 'ally' : 'refill', (f.flat ? '+' + f.flat : '+' + f.pct * 100 + '%') + (f.what === 'hp' ? ' élet' : ' pajzs') + (f.cool ? ' · ' + f.cool + ' mp' : ' azonnal')]])), boost:['speed', 'Gyorsabb · 5 mp']
  };
  function infoLine(a) {
    const [mark, text] = info[a] || (isRocket(a) || isSalvo(a) ? ['uni', 'Univerzális · ' + (rocketTypes[a] || salvoTypes[a]).dmg + ' sebzés'] : ['', '']);
    // a sima cellák és rakéták itt is a sáv színes szorzóját kapják (Sanyi 2026-12-24)
    if (ammoTags[a]) return '<em class="mire"><b class="szorzo" style="color:' + slotColor(a) + '">' + ammoTags[a] + '</b>' + text + '</em>';
    return text && '<em class="mire"><svg viewBox="0 0 16 16" fill="none" stroke="' + marks[mark][0] + '" stroke-width="' + (mark === 'ally' ? 3.4 : 2) + '" stroke-linejoin="round" stroke-linecap="round">' + marks[mark][1] + '</svg>' + text + '</em>';
  }
  // ugyanez a jel kicsiben a gyorssáv gombjain, a hatszög csúcsában (ujgui.css: data-mark); az általános célkereszt és villám nem mond semmit, az nem kerül ki
  const slotMarks = Object.keys(marks).filter(k => k !== 'uni' && k !== 'fx');
  for (const k of slotMarks) document.documentElement.style.setProperty('--jel-' + k, 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="' + marks[k][0] + '" stroke-width="' + (k === 'ally' ? 3.4 : 2) + '" stroke-linejoin="round" stroke-linecap="round">' + marks[k][1] + '</svg>') + '")');
  window.slotMarkColor = a => { const m = info[a]?.[0]; return slotMarks.includes(m) ? marks[m][0] : ''; };
  window.slotMark = a => { const m = info[a]?.[0]; return slotMarks.includes(m) ? m : ''; };
  window.slotInfo = infoLine; // a gyorssávról nyíló cellalista is ezt mutatja

  function use(action) {
    if (laserAmmo.includes(action)) pickFromSlot('ammo', action);
    else if (isRocket(action) || isSalvo(action)) pickFromSlot('rocket', action);
    else { closeSlotPicker(); weaponAction(action); }
  }
  function openCat(i, anchor) {
    const kind = 'cat' + i, same = slotPicker?.dataset.kind === kind;
    closeSlotPicker(); if (same) return;
    const box = document.createElement('div'); box.id = 'slot-picker'; box.dataset.kind = kind; box.className = 'cat';
    box.setAttribute('role', 'group'); box.setAttribute('aria-label', cats[i].name);
    const head = document.createElement('p'); head.innerHTML = '<b></b><span>Húzd le a használni kívánt tárgyat a lenti <img src="icons/ui/alap/normal.png" alt="hatszögek"> egyikébe</span>'; head.firstChild.textContent = cats[i].name; box.append(head);
    // oszloponként: a bal oldal fentről lefelé, aztán a jobb oldalon folytatódik; a gyűjtőgomb a végén
    const items = [...gear.filter(g => cats[i].has(g.action)), ...(cats[i].pick ? [{action:cats[i].pick, name:pickNames[cats[i].pick]}] : [])];
    const rows = document.createElement('div'); rows.className = 'rows'; rows.style.setProperty('--n', Math.ceil(items.length / 2)); box.append(rows);
    for (const item of items) {
      const amount = amountOf(item.action), row = document.createElement('button'); row.type = 'button';
      row.className = (item.action === laserMode || item.action === selectedRocket() ? 'on' : '') + (amount === 0 ? ' out' : '');
      row.innerHTML = '<i>' + iconOf(item.action) + '</i><span></span><small></small>';
      row.querySelector('span').innerHTML = '<b></b>' + infoLine(item.action); row.querySelector('span > b').textContent = item.name;
      row.querySelector('small').textContent = typeof amount === 'number' ? fmt(amount) : amount;
      row.addEventListener('pointerdown', e => begin(e, item.action, -1));
      row.addEventListener('click', e => { e.stopPropagation(); if (performance.now() - dragEnd < 300) return; if (pickNames[item.action]) notify('Húzd a gyorssáv egyik helyére'); else use(item.action); });
      rows.append(row);
    }
    document.body.append(box);
    const r = anchor.getBoundingClientRect();
    box.style.left = Math.max(6, Math.min(innerWidth - box.offsetWidth - 6, r.left + r.width / 2 - box.offsetWidth / 2)) + 'px';
    box.style.top = Math.max(6, r.top - box.offsetHeight - 6) + 'px';
    slotPicker = box;
  }

  // ---------- húzás ----------
  function begin(e, action, from) { if (e.button > 0 || !action) return; drag = {action, from, x:e.clientX, y:e.clientY, ghost:null}; }
  const slotAt = e => slotNodes.indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#weapon-slots button'));
  function stop() { drag?.ghost?.remove(); slotNodes.forEach(n => n.classList.remove('drop')); drag = null; }
  function put(action, from, to) {
    if (to < 0 || to === from) return;
    if (locked(to)) { notify('A Tűz és az Állj helye rögzített · válassz másikat'); return; }
    const old = profile.slots[to], had = from >= 0 ? from : profile.slots.indexOf(action);
    if (had === to) return;
    if (had >= 0) profile.slots[had] = from >= 0 ? old : ''; // sávon belül csere, a listából áthelyezés
    profile.slots[to] = action; saveProfile(); refreshSlots();
    if (from < 0) notify(nameOf(action) + ' a gyorssávon · ' + slotKey(to));
  }
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.ghost = document.createElement('div'); drag.ghost.id = 'slot-ghost'; drag.ghost.innerHTML = iconOf(drag.action); document.body.append(drag.ghost);
    }
    drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
    const to = slotAt(e); slotNodes.forEach((n, i) => n.classList.toggle('drop', i === to && !locked(i)));
  });
  addEventListener('pointerup', e => {
    if (!drag) return;
    const {action, from, ghost} = drag, to = ghost ? slotAt(e) : -1; stop();
    if (ghost) { dragEnd = performance.now(); put(action, from, to); }
  });
  addEventListener('pointercancel', stop);
  addEventListener('blur', stop);
  addEventListener('resize', closeSlotPicker);

  // ---------- az egész sáv törlése; amíg üres, ugyanez a gomb visszateszi ----------
  let wiped = null, clearBtn = null;
  const canUndo = () => wiped && profile.slots.every(a => !a);
  function clearIcon() {
    if (!clearBtn) return; const undo = !!canUndo(); if (clearBtn.dataset.undo === String(undo)) return; clearBtn.dataset.undo = undo;
    clearBtn.title = undo ? 'Gyorssáv visszaállítása' : 'Egész gyorssáv törlése'; clearBtn.setAttribute('aria-label', clearBtn.title);
    clearBtn.innerHTML = '<i><svg viewBox="0 0 24 24" fill="none" stroke="' + (undo ? '#8dffb0' : '#ff8a7a') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + (undo ? '<path d="M9 5L4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3"/>' : '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>') + '</svg></i>';
  }
  window.slotClearIcon = clearIcon;
  function wipe() {
    closeSlotPicker(); clearBtn.blur();
    if (canUndo()) { profile.slots = wiped; wiped = null; notify('Gyorssáv visszaállítva'); }
    else if (profile.slots.every(a => !a)) { notify('A gyorssáv már üres'); return; }
    else { wiped = [...profile.slots]; profile.slots.fill(''); notify('Gyorssáv törölve · a zöld nyíllal visszateheted'); }
    saveProfile(); refreshSlots();
  }

  function setup() {
    const bar = document.getElementById('weapon-slots'); if (!bar || document.getElementById('slot-cats')) return;
    const wrap = document.createElement('div'); wrap.id = 'slot-wrap'; bar.before(wrap);
    const row = document.createElement('div'); row.id = 'slot-cats'; row.setAttribute('aria-label', 'Eszközválasztó'); wrap.append(row, bar);
    cats.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.title = c.name; b.setAttribute('aria-label', c.name);
      b.innerHTML = '<i>' + svgIcon(c.icon) + '</i>'; b.addEventListener('click', () => { openCat(i, b); b.blur(); }); row.append(b);
    });
    clearBtn = document.createElement('button'); clearBtn.type = 'button'; clearBtn.id = 'slot-clear'; clearBtn.addEventListener('click', wipe); row.append(clearBtn); clearIcon();
    slotNodes[20].classList.add('lead', 'lead-fire'); slotNodes[21].classList.add('lead', 'lead-stop');
    slotNodes.forEach((node, i) => {
      node.addEventListener('pointerdown', e => { if (!locked(i)) begin(e, profile.slots[i], i); });
      // húzás után a kattintás ne süsse el az eszközt
      node.addEventListener('click', e => { if (performance.now() - dragEnd < 300) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      node.addEventListener('click', () => node.blur()); // ne maradjon fókuszkeret, és a Space ne nyomja meg újra
      node.addEventListener('contextmenu', e => {
        e.preventDefault(); const a = profile.slots[i]; if (!a || locked(i)) return;
        profile.slots[i] = ''; saveProfile(); refreshSlots(); notify(nameOf(a) + ' levéve a gyorssávról');
      });
    });
  }
  if (document.readyState === 'complete') setup(); else addEventListener('load', setup);
})();
