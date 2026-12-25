// Élő frissítés fejlesztéshez (Sanyi 2026-12-20: „a frissülések azonnal láthatóak legyenek”).
// Csak a saját gépen (localhost) fut: másodpercenként megnézi, változott-e a játék valamelyik fájlja.
// CSS változás: újratöltés nélkül cseréli. Más változás: frissít, és visszavisz oda, ahol voltál (szektor, nyitott panel).
(() => {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  const KEY = 'elo-vissza', stamp = {};
  const files = () => [location.pathname.replace(/\/$/, '/index.html'),
    ...[...document.scripts].map(s => s.getAttribute('src')),
    ...[...document.querySelectorAll('link[rel=stylesheet]')].map(l => l.getAttribute('href'))]
    .filter(f => f && !/^(https?:)?\/\//.test(f) && !/^vendor\//.test(f)).map(f => f.split('?')[0]);
  async function last(f) { try { const r = await fetch(f, {method:'HEAD', cache:'no-store'}); return r.headers.get('last-modified') || ''; } catch (e) { return null; } }
  async function check() {
    const changed = [];
    for (const f of new Set(files())) {
      const t = await last(f); if (t === null) continue;
      if (stamp[f] === undefined) stamp[f] = t; else if (stamp[f] !== t) { stamp[f] = t; changed.push(f); }
    }
    if (!changed.length) return;
    const css = changed.filter(f => /\.css$/.test(f));
    if (css.length === changed.length) {
      for (const l of document.querySelectorAll('link[rel=stylesheet]')) if (css.includes(l.getAttribute('href').split('?')[0])) l.href = l.getAttribute('href').split('?')[0] + '?t=' + Date.now();
      return;
    }
    // a böngésző tárolt példányát is frissítjük, különben a régi fájl jönne vissza
    await Promise.all(changed.map(f => fetch(f, {cache:'reload'}).catch(() => 0)));
    try { if (typeof saveProfile === 'function') saveProfile(); } catch (e) {}
    const startHidden = !document.querySelector('button') || ![...document.querySelectorAll('button')].some(b => /Indulás a szektorba/.test(b.textContent) && b.offsetParent);
    sessionStorage.setItem(KEY, JSON.stringify({fly:startHidden, panel:window.proto?.cur || null, sub:window.proto?.sub || 0}));
    location.reload();
  }
  // frissítés után: vissza a szektorba és a nyitott panelre
  const back = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY);
  if (back) {
    let n = 0; const t = setInterval(() => {
      const go = [...document.querySelectorAll('button')].find(b => /Indulás a szektorba/.test(b.textContent) && b.offsetParent);
      if (back.fly && go) { go.click(); back.fly = false; }
      if (!back.fly && back.panel && window.proto) { window.proto.open(back.panel, back.sub || 0); back.panel = null; }
      if ((!back.fly && !back.panel) || ++n > 40) clearInterval(t);
    }, 250);
  }
  setInterval(check, 1000); check();
})();
