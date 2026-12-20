'use strict';
// Age of Factions – élő háttér (Sanyi, 2026-12-20): gépesített kis halak, mantaszerű lények és ritkán
// egy messzi gépbálna úsznak balra a háttérben, több mélységi rétegben.
// A hátsóbb réteg kisebb, halványabb, lassabb, és kevésbé mozdul a kamerával (parallaxis).
// A harctér vásznára rajzol, közvetlenül a 3D háttér után, minden más előtt (a hajók, lövések fölötte vannak).
(function () {
  // p: mennyire követi a kamerát (kisebb = messzebb), s: méret, a: átlátszóság, v: úszási sebesség (képpont/mp)
  const LAYERS = [
    {p: .55, s: .9, a: .34, v: 14},
    {p: .75, s: 1.35, a: .5, v: 24},
    {p: .9, s: 1.9, a: .66, v: 38}
  ];
  let pack = null, last = 0, clock = 0;

  // egy raj: a lények eltolása a raj közepéhez képest, saját ütem; a helye a pálya koordinátáiban van (wx, wy)
  function school(li, kind) {
    const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const L = LAYERS[li], n = kind === 'hal' ? R(7, 17) : kind === 'lepke' ? R(5, 9) : kind === 'manta' ? R(2, 4) : kind === 'csiko' ? R(2, 3) : kind === 'ustokos' || kind === 'meduza' ? R(1, 3) : 1;
    const spread = n > 1 && SPREAD[kind] || 1;
    const m = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
      m.push({dx: Math.cos(a) * r * 95 * spread, dy: Math.sin(a) * r * 42 * spread, k: .8 + Math.random() * .45, ph: Math.random() * 6.3});
    }
    return {li, L, kind, m, ph: Math.random() * 6.3, wob: 8 + Math.random() * 14, wx: 0, wy: 0, side: -1, tilt: 0};
  }
  // Sanyi 2026-12-20: a pályán belül úszkálnak: valamelyik oldalon beúsznak, átúsznak, a túloldalon kiúsznak (elmennek),
  // aztán máshol érkezik helyettük új raj. Az irány összevissza: balra vagy jobbra, ferdén, a pálya közepe felé.
  const EDGE = 500;
  // Sanyi 2026-12-20: mind a 12 lény 3D-ből (hatter-elet3d.js); rétegenként más lakók: mélyen a nagyok és lassúak, elöl a kicsik
  const POOL = [['teknos', 'csiga', 'meduza', 'hal'], ['hal', 'hal', 'manta', 'meduza', 'fereg', 'rak', 'polip'], ['hal', 'hal', 'lepke', 'csiko', 'ustokos', 'manta']];
  const SPREAD = {manta: 1.6, meduza: 1.3, csiko: .9, ustokos: 1.8};
  const UPRIGHT = {csiko: 1}; // ezek nem dőlnek a haladás irányába
  function spawn(sc, W, H, inside) {
    sc.side = Math.random() < .5 ? -1 : 1;
    sc.wy = H * (.08 + Math.random() * .84);
    sc.wx = inside ? Math.random() * W : sc.side < 0 ? W + EDGE * .8 : -EDGE * .8;
    sc.tilt = (sc.wy > H / 2 ? -1 : 1) * Math.random() * .45 + (Math.random() - .5) * .3;
  }
  // a rajok száma a pálya méretéhez igazodik, hogy minden pályán jusson belőlük mindenhová; minden pályán egy gépbálna
  function build(o) {
    pack = [];
    // rétegenként annyi raj, hogy egy képernyőnyi helyre rétegenként kb. negyed raj jusson (a mélyebb réteg összesűrűsödik, ott kevesebb kell)
    const screens = (o.worldW * o.worldH) / Math.max(1, (o.w / o.scale) * (o.h / o.scale));
    LAYERS.forEach((L, li) => {
      const n = Math.max(1, Math.min(8, Math.round(screens * L.p * L.p * .25)));
      for (let i = 0; i < n; i++) { const P = POOL[li], sc = school(li, P[Math.floor(Math.random() * P.length)]); spawn(sc, o.worldW, o.worldH, true); pack.push(sc); }
    });
    const w = school(0, 'balna'); spawn(w, o.worldW, o.worldH, true); pack.push(w);
    pack.key = o.sector + '|' + o.worldW + '|' + o.worldH;
  }

  // ---- lények: balra néznek; a test acéllemezekből áll, a szemük és a hátuk világít ----
  function fish(ctx, s, t, glow, steel) {
    const flap = Math.sin(t * 9) * .35;
    ctx.fillStyle = steel; ctx.strokeStyle = '#0b1622';
    ctx.lineWidth = 1.2;
    // farok (csapkod)
    ctx.beginPath(); ctx.moveTo(9 * s, 0); ctx.lineTo(17 * s, (-6 + flap * 6) * s); ctx.lineTo(15 * s, 0); ctx.lineTo(17 * s, (6 + flap * 6) * s); ctx.closePath(); ctx.fill();
    // test
    ctx.beginPath(); ctx.ellipse(0, 0, 11 * s, 4.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    // hátúszó
    ctx.beginPath(); ctx.moveTo(-1 * s, -4 * s); ctx.lineTo(4 * s, -8 * s); ctx.lineTo(5 * s, -3.6 * s); ctx.closePath(); ctx.fill();
    // lemezek illesztése
    ctx.globalAlpha *= .7; ctx.beginPath(); ctx.moveTo(-3 * s, -4.3 * s); ctx.lineTo(-3 * s, 4.3 * s); ctx.moveTo(3 * s, -4 * s); ctx.lineTo(3 * s, 4 * s); ctx.stroke(); ctx.globalAlpha /= .7;
    // világító szem és hátcsík
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(-7 * s, -1 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-2 * s, -.6 * s, 8 * s, 1.1 * s);
  }
  function manta(ctx, s, t, glow, steel) {
    const w = Math.sin(t * 2.4) * .28;
    ctx.fillStyle = steel; ctx.strokeStyle = '#0b1622'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-16 * s, 0);
    ctx.quadraticCurveTo(-2 * s, (-10 - w * 22) * s, 10 * s, (-24 - w * 30) * s);
    ctx.quadraticCurveTo(6 * s, -6 * s, 14 * s, 0);
    ctx.quadraticCurveTo(6 * s, 6 * s, 10 * s, (24 + w * 30) * s);
    ctx.quadraticCurveTo(-2 * s, (10 + w * 22) * s, -16 * s, 0);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14 * s, 0); ctx.lineTo(34 * s, Math.sin(t * 3) * 3 * s); ctx.stroke(); // farok-antenna
    ctx.fillStyle = glow; ctx.fillRect(-12 * s, -.8 * s, 22 * s, 1.6 * s);
    for (const y of [-9, 9]) { ctx.beginPath(); ctx.arc(2 * s, y * s, 1.4 * s, 0, Math.PI * 2); ctx.fill(); }
  }
  function balna(ctx, s, t, glow, steel) {
    const b = Math.sin(t * .9) * .12;
    ctx.fillStyle = steel; ctx.strokeStyle = '#0b1622'; ctx.lineWidth = 2;
    // farokúszó
    ctx.beginPath(); ctx.moveTo(88 * s, 0); ctx.lineTo(124 * s, (-26 + b * 60) * s); ctx.lineTo(112 * s, 0); ctx.lineTo(124 * s, (26 + b * 60) * s); ctx.closePath(); ctx.fill();
    // test: elöl tompa, hátrafelé keskenyedik
    ctx.beginPath();
    ctx.moveTo(-90 * s, 0);
    ctx.bezierCurveTo(-90 * s, -34 * s, -20 * s, -36 * s, 30 * s, -24 * s);
    ctx.bezierCurveTo(70 * s, -14 * s, 90 * s, -6 * s, 96 * s, 0);
    ctx.bezierCurveTo(90 * s, 6 * s, 70 * s, 16 * s, 30 * s, 22 * s);
    ctx.bezierCurveTo(-20 * s, 30 * s, -90 * s, 30 * s, -90 * s, 0);
    ctx.fill(); ctx.stroke();
    // oldalúszó
    ctx.beginPath(); ctx.moveTo(-20 * s, 16 * s); ctx.lineTo(8 * s, (48 + b * 40) * s); ctx.lineTo(16 * s, 18 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    // lemezillesztések
    ctx.globalAlpha *= .6; ctx.beginPath();
    for (const x of [-55, -20, 15, 50]) { ctx.moveTo(x * s, -28 * s); ctx.quadraticCurveTo((x + 6) * s, 0, x * s, 26 * s); }
    ctx.stroke(); ctx.globalAlpha /= .6;
    // világító ablaksor és szem
    ctx.fillStyle = glow;
    for (let i = 0; i < 7; i++) ctx.fillRect((-62 + i * 16) * s, -6 * s, 6 * s, 3 * s);
    ctx.beginPath(); ctx.arc(-74 * s, -8 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  }
  const DRAW = {hal: fish, manta, balna};
  // a lények acélszíne a szektor fényéhez hangolva (messzebb sötétebb, kékesebb)
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };

  function draw(ctx, o) {
    if (!o.worldW || !o.worldH) return;
    if (!pack || pack.key !== o.sector + '|' + o.worldW + '|' + o.worldH) build(o); // új pálya: új lakók
    const now = performance.now() / 1000, dt = Math.min(.1, last ? now - last : 0); clock += dt; last = now;
    const tint = window.SpaceBackdrop?.tint?.(o.sector) || '#9fd8ff';
    ctx.save();
    const B = ctx.getTransform(); // a vászon képpontaránya (dpr) megmarad
    for (const sc of pack) {
      const L = sc.L, big = sc.kind === 'balna' ? 1.6 : 1;
      // úszás a pályán: a képernyőn L.v képpont/mp, a mélyebb réteg a pályán mérve gyorsabban halad (messzebb van)
      const ang = sc.tilt + Math.sin(clock * .08 + sc.ph) * .25, vx = sc.side * Math.cos(ang), vy = Math.sin(ang);
      const ws = L.v * (sc.kind === 'balna' ? .45 : 1) / (o.scale * L.p);
      sc.wx += vx * ws * dt; sc.wy += vy * ws * dt;
      if (sc.wx < -EDGE || sc.wx > o.worldW + EDGE || sc.wy < -EDGE || sc.wy > o.worldH + EDGE) { spawn(sc, o.worldW, o.worldH, false); continue; } // elment: máshol jön új
      // orral a haladás felé: balra úszva elforgatva, jobbra úszva tükrözve (hogy ne legyen fejjel lefelé)
      const rot = UPRIGHT[sc.kind] ? 0 : sc.side < 0 ? Math.atan2(-vy, -vx) : Math.atan2(vy, vx), flip = sc.side < 0 ? 1 : -1;
      const spr = window.HatterElet3D?.get(sc.kind, tint);
      if (!spr && !DRAW[sc.kind]) continue; // a 3D képkockák még készülnek
      // a háttér mélységében: a kamerához képest a mélységgel arányosan tolódik el
      const x = o.w / 2 + (sc.wx - o.camX) * o.scale * L.p;
      let y = o.h / 2 + (sc.wy - o.camY) * o.scale * L.p;
      const mg = spr ? spr.w * L.s + 150 : 300 * L.s * big;
      if (x < -mg || x > o.w + mg || y < -200 || y > o.h + 200) continue; // most nem látszik
      y += Math.sin(clock * .35 + sc.ph) * sc.wob;
      ctx.globalAlpha = L.a;
      for (const f of sc.m) {
        const s = L.s * f.k * (sc.kind === 'balna' ? 1.15 : 1);
        ctx.setTransform(B.a, 0, 0, B.d, B.e + (x + f.dx * L.s) * B.a, B.f + (y + f.dy * L.s + Math.sin(clock * 1.3 + f.ph) * 3) * B.d); ctx.rotate(rot); ctx.scale(flip, 1);
        if (spr) { // 3D képkocka: a mozgás körében a saját fázisával
          const fr = spr.frames[Math.floor(((clock / spr.period + f.ph / 6.3) % 1) * spr.frames.length) % spr.frames.length], k = L.s * f.k;
          ctx.drawImage(fr, -spr.w * k / 2, -spr.h * k / 2, spr.w * k, spr.h * k);
        } else DRAW[sc.kind](ctx, s, clock + f.ph, tint, mix(sc.li === 0 ? '#34507a' : sc.li === 1 ? '#5a74a0' : '#8aa0c8', tint, .35));
      }
    }
    ctx.restore();
  }

  window.HatterElet = {draw};
})();
