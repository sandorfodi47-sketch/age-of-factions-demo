// Teljesítmény (Sanyi 2026-12-25): FPS-számláló, FPS-korlát (alapból a monitor frissítése mínusz 3) és a játéktér felbontása.
// A panelek és feliratok mindig teljes élességűek, csak a játéktér képe készül kisebb felbontáson.
const perfDefaults = {fps:false, cap:'auto', res:'auto'};
const perf = {hz:60, next:0, last:0, gaps:[], count:0, since:0, fps:0, step:0, slow:0, hold:0};
const perfSteps = [Infinity, 1080, 900, 720]; // az automatikus felbontás lépcsői (képpontsor)
const perfOpt = key => (typeof hudSettings !== 'undefined' && hudSettings['perf_' + key]) ?? perfDefaults[key];
const perfLines = () => { const r = perfOpt('res'); return r === 'full' ? Infinity : r === 'auto' ? perfSteps[perf.step] : +r || Infinity; };
const perfScale = (dpr, high) => Math.min(dpr, perfLines() / Math.max(1, high)); // képpont / CSS-képpont
const perfCap = () => { const c = perfOpt('cap'); return c === 'auto' ? Math.max(27, perf.hz - 3) : +c || 0; };
// a monitor frissítése: a képkockák közti legrövidebb szokásos időből, a szabványos értékekhez igazítva
function perfMeasure(gap) {
  if (gap > 0 && gap < 100) perf.gaps.push(gap); if (perf.gaps.length < 120) return;
  const hz = 1000 / perf.gaps.sort((a, b) => a - b)[30]; perf.gaps = [];
  const near = [50, 60, 72, 75, 85, 90, 100, 120, 144, 160, 165, 170, 180, 200, 240, 280, 300, 360].reduce((a, b) => Math.abs(b - hz) < Math.abs(a - hz) ? b : a);
  const value = Math.abs(near - hz) < near * .04 ? near : Math.round(hz);
  if (value > perf.hz) { perf.hz = value; perfText(); } // lassú gépen a mért érték kisebb lehet, ezért csak felfelé javítunk
}
function perfTick(now) { // igaz: ezt a képkockát ki kell rajzolni
  perfMeasure(now - perf.last); perf.last = now;
  const cap = perfCap();
  if (cap) { if (now < perf.next - .5) return false; perf.next = Math.max(perf.next + 1000 / cap, now); }
  perf.count++;
  if (now - perf.since >= 1000) { if (now - perf.since < 3000) { perf.fps = Math.round(perf.count * 1000 / (now - perf.since)); perfAuto(); perfMeter(); } perf.count = 0; perf.since = now; }
  return true;
}
function perfAuto() { // automatikus felbontás: 4 lassú másodperc után egy lépcsővel lejjebb, 20 bőven gyors után vissza
  if (perfOpt('res') !== 'auto' || document.hidden || typeof mode === 'undefined' || mode !== 'play') { perf.slow = perf.hold = 0; return; }
  const goal = Math.min(perfCap() || perf.hz, 60);
  if (perf.fps < goal * .8) { perf.slow++; perf.hold = 0; } else { perf.slow = 0; perf.hold = perf.fps >= goal * .97 ? perf.hold + 1 : 0; }
  const lines = innerHeight * Math.min(2, devicePixelRatio || 1);
  if (perf.slow >= 4 && perf.step < perfSteps.length - 1) { do perf.step++; while (perf.step < perfSteps.length - 1 && perfSteps[perf.step] >= lines); perf.slow = 0; perf.back = Math.min(600, (perf.back || 10) * 2); resize(); perfText(); }
  else if (perf.step && perf.hold >= (perf.back || 20)) { do perf.step--; while (perf.step && perfSteps[perf.step] >= lines); perf.hold = 0; resize(); perfText(); }
}
function perfMeter() {
  let el = document.getElementById('fps-meter');
  if (!perfOpt('fps')) { if (el) el.hidden = true; return; }
  if (!el) { el = document.createElement('div'); el.id = 'fps-meter'; document.body.append(el); }
  el.hidden = false; el.textContent = perf.fps + ' FPS'; const goal = Math.min(perfCap() || perf.hz, 60); el.className = perf.fps >= goal * .9 ? '' : perf.fps >= goal * .6 ? 'mid' : 'low';
}
function perfText() {
  const el = document.getElementById('set-perf-text'); if (!el) return; const cap = perfCap(), f = document.getElementById('field');
  el.textContent = 'Monitor: ' + perf.hz + ' Hz · korlát: ' + (cap || 'nincs') + ' · játéktér: ' + (f ? f.width + '×' + f.height : '');
}
addEventListener('load', () => {
  const bind = (id, key, prop) => { const el = document.getElementById(id); el[prop] = perfOpt(key); el.addEventListener('change', () => { hudSettings['perf_' + key] = el[prop]; saveHudSettings(); perf.next = 0; perf.step = 0; perf.slow = perf.hold = perf.back = 0; resize(); perfMeter(); perfText(); }); };
  bind('set-fps', 'fps', 'checked'); bind('set-fpscap', 'cap', 'value'); bind('set-res', 'res', 'value'); perfText();
});
addEventListener('resize', () => setTimeout(perfText));
