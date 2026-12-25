// Kijelzőhöz igazítás tableten és telefonon (Sanyi 2026-12-25: „optimalizáld kijelzőkre”). PC-n nem csinál semmit.
// A kisebb érintős képernyő ugyanazt a felületet kapja, mint a PC, egyben, arányosan kicsinyítve, így semmi nem csúszik szét.
(() => {
  if (!matchMedia('(any-pointer: coarse)').matches || !matchMedia('(hover: none)').matches) return; // érintős laptop: marad a PC-s nézet
  const W = Math.max(screen.width, screen.height), telefon = Math.min(screen.width, screen.height) < 500, eredeti = window.devicePixelRatio || 1;
  const meta = document.querySelector('meta[name=viewport]'), fekvo = matchMedia('(orientation: landscape)');
  const minH = telefon ? 600 : 760, minW = telefon ? 1100 : 1280; // telefonon kevésbé kicsinyít, hogy a szöveg olvasható maradjon
  let szel = 0;
  // Csak a képernyő arányát nézi, ezért böngészősávval és teljes képernyőn is jó. A viewport-fit nincs megadva:
  // iPhone-on így a kivágás (kamera) mellől magától beljebb kerül a játék.
  const allit = () => {
    if (!fekvo.matches) { if (szel) { szel = 0; meta.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no'; } return; }
    const arany = innerWidth / innerHeight, w = Math.round(Math.max(minH * arany, minW, W));
    if (arany > 1 && Math.abs(w - szel) > szel * .02) { szel = w; meta.content = 'width=' + w + ', maximum-scale=1, user-scalable=no'; }
  };
  allit(); addEventListener('resize', allit); fekvo.addEventListener('change', () => setTimeout(allit, 120));
  // a valódi képpontsűrűség a kicsinyítés után; nélküle a vászon feleslegesen nagy lenne
  Object.defineProperty(window, 'devicePixelRatio', {configurable:true, get:() => eredeti * (szel ? Math.min(1, W / szel) : 1)});
  window.ERINTO = true; document.documentElement.classList.add('erinto'); if (telefon) document.documentElement.classList.add('telefon');
  // iPhone Safari: két ujjal ne a lapot nagyítsa
  addEventListener('gesturestart', e => e.preventDefault(), {passive:false});
})();
