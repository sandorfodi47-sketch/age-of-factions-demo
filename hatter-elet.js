'use strict';
// Age of Factions – élő háttér (Sanyi, 2026-12-20): gépesített kis halak, mantaszerű lények és ritkán
// egy messzi gépbálna úsznak balra a háttérben, több mélységi rétegben.
// A hátsóbb réteg kisebb, halványabb, lassabb, és kevésbé mozdul a kamerával (parallaxis).
// A harctér vásznára rajzol, közvetlenül a 3D háttér után, minden más előtt (a hajók, lövések fölötte vannak).
(function () {
  // p: mennyire követi a kamerát (kisebb = messzebb), s: méret, a: átlátszóság, v: úszási sebesség (képpont/mp)
  const LAYERS = [
    {p: .32, s: .9, a: .34, v: 14},
    {p: .52, s: 1.35, a: .5, v: 24},
    {p: .74, s: 1.9, a: .66, v: 38}
  ];
  let pack = null, last = 0, clock = 0;

  // egy raj: hely a képernyő-arányban, lények eltolása a raj közepéhez képest, saját ütem
  function school(li, kind) {
    const L = LAYERS[li], n = kind === 'hal' ? 7 + Math.floor(Math.random() * 11) : kind === 'manta' ? 2 + Math.floor(Math.random() * 3) : 1;
    const m = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
      m.push({dx: Math.cos(a) * r * 95, dy: Math.sin(a) * r * 42, k: .8 + Math.random() * .45, ph: Math.random() * 6.3});
    }
    return {li, L, kind, x: Math.random(), y: .1 + Math.random() * .8, m, ph: Math.random() * 6.3, wob: 8 + Math.random() * 14};
  }
  function build() {
    pack = [];
    // Sanyi 2026-12-20: kevesebb raj, egy nagy (3×3 képernyőnyi) területen szétszórva: egyszerre csak egy-kettő látszik
    for (let i = 0; i < 3; i++) pack.push(school(0, 'hal'));
    pack.push(school(0, 'balna'));
    for (let i = 0; i < 2; i++) pack.push(school(1, 'hal'));
    pack.push(school(1, 'manta'));
    pack.push(school(2, 'hal'));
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
    if (!pack) build();
    const now = performance.now() / 1000; clock += Math.min(.1, last ? now - last : 0); last = now;
    const tint = window.SpaceBackdrop?.tint?.(o.sector) || '#9fd8ff';
    const camX = (o.camX - o.worldW / 2) * o.scale, camY = (o.camY - o.worldH / 2) * o.scale;
    ctx.save();
    const B = ctx.getTransform(); // a vászon képpontaránya (dpr) megmarad
    for (const sc of pack) {
      const L = sc.L, big = sc.kind === 'balna' ? 1.6 : 1, span = o.w * 3 + 520 * L.s * big, spanY = o.h * 3 + 300;
      // balra úsznak; a képernyőn túl körbeérnek, a kamera mozgását a mélységgel arányosan követik
      let x = (sc.x * span - clock * L.v * (sc.kind === 'balna' ? .45 : 1) - camX * L.p) % span; if (x < 0) x += span;
      x -= 260 * L.s * big;
      let y = (sc.y * spanY - camY * L.p) % spanY; if (y < 0) y += spanY; y -= 150;
      if (x < -300 * L.s * big || x > o.w + 300 * L.s * big || y < -200 || y > o.h + 200) continue; // most nem látszik
      y += Math.sin(clock * .35 + sc.ph) * sc.wob;
      ctx.globalAlpha = L.a;
      for (const f of sc.m) {
        const s = L.s * f.k * (sc.kind === 'balna' ? 1.15 : 1);
        ctx.setTransform(B.a, 0, 0, B.d, B.e + (x + f.dx * L.s) * B.a, B.f + (y + f.dy * L.s + Math.sin(clock * 1.3 + f.ph) * 3) * B.d);
        DRAW[sc.kind](ctx, s, clock + f.ph, tint, mix(L.p < .1 ? '#34507a' : L.p < .2 ? '#5a74a0' : '#8aa0c8', tint, .35));
      }
    }
    ctx.restore();
  }

  window.HatterElet = {draw};
})();
