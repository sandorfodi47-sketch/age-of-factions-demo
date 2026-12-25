// Kerek radar keretben (Sanyi saját képe és Krisztián ötlete, 2026-12-25; vázlat: docs/gui-vazlatok/radar-iv-vazlat.png): íves nagyító a bal szélén,
// a jobb sarkaiban a keretből kinövő fülek (beállítás, nagy térkép), alul a gyűrűre ülő koordinátatábla és a helykiírás. A kinézete az ujgui.css végén van.
window.radarKeret = () => {
  if (!document.getElementById('ug-radar-wrap')) return;
  const $ = id => document.getElementById(id), CX = 132, CY = 119, R = 96, KI = 107.5, RK = 123, W = 240, H = CY + 155;
  const poz = (f, r) => [CX - r * Math.cos(f * Math.PI / 180), CY - r * Math.sin(f * Math.PI / 180)]; // f: szög a bal széltől, fölfelé pozitív
  const iv = (a, b, r) => { const [x, y] = poz(a, r), [u, v] = poz(b, r); return `M${x.toFixed(1)} ${y.toFixed(1)}A${r} ${r} 0 0 ${b < a ? 0 : 1} ${u.toFixed(1)} ${v.toFixed(1)}`; };
  const V = 29; // az ív fele, fokban
  const wrap = $('ug-radar-wrap'), ful = j => `M${CX + 60} ${CY + j * 88}L${CX + 68} ${CY + j * 99}Q${CX + 70} ${CY + j * 102} ${CX + 74} ${CY + j * 102}H${CX + 100}Q${CX + 107} ${CY + j * 102} ${CX + 107} ${CY + j * 95}V${CY + j * 71}Q${CX + 107} ${CY + j * 67} ${CX + 104} ${CY + j * 64}L${CX + 90} ${CY + j * 54}Z`;
  const korok = [49, 73].map(r => `<circle cx="${CX}" cy="${CY}" r="${r}"/>`).join(''), at = (f, a, b) => { const [x, y] = poz(f, a), [u, v] = poz(f, b); return `M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}`; };
  wrap.insertAdjacentHTML('beforeend', `<svg id="rv" viewBox="0 0 ${W} ${H}" aria-hidden="true">
   <path d="${ful(-1)}${ful(1)}" fill="#22303b" stroke="#4a6069" stroke-width="1"/>
   <g fill="none" stroke="#7fd3dd" stroke-opacity=".24">${korok}<path d="${at(90, 32, 90)}${at(-90, 32, 90)}${at(45, 49, 92)}${at(135, 49, 92)}"/><circle cx="${CX}" cy="${CY}" r="91" stroke-dasharray="1.2 2.2" stroke-opacity=".5"/></g>
   <circle cx="${CX}" cy="${CY}" r="101.5" fill="none" stroke="#1a2632" stroke-width="12"/><circle cx="${CX}" cy="${CY}" r="${KI}" fill="none" stroke="#4a6069"/>
   <circle cx="${CX}" cy="${CY}" r="98.5" fill="none" stroke="#4f98a3" stroke-width="4"/>
   <path d="${at(0, 95, 102)}${at(180, 95, 102)}${at(90, 96, 104)}" stroke="#8df0f7" stroke-width="3" stroke-linecap="round"/>
   <g fill="#a9dde4" text-anchor="middle" style="font:500 14px system-ui"><text x="${CX}" y="${CY - 77}">N</text><text x="${CX}" y="${CY + 87}">S</text></g>
   <path d="${iv(V, -V, RK)}" fill="none" stroke="#33434d" stroke-width="9.5"/><path d="${iv(V - .4, .4 - V, RK)}" fill="none" stroke="#5b4a4c" stroke-width="7"/>
   <path id="rv-tolt" fill="none" stroke="#58a9b2" stroke-width="7"/><circle id="rv-gomb" r="7" fill="#7fe3ec"/>
   <path class="fog" d="${iv(V + 1, -V - 1, RK)}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="24"/></svg>`);
  wrap.append($('radar-coords'), $('hud-where'));
  const jel = {'zoom-in':'M7 2v10M2 7h10', 'zoom-out':'M2 7h10', pause:'M4.7 2.5v9M9.300 2.5v9'};
  const rak = (id, x, y, f) => { const b = $(id); b.classList.add('rb'); if (f) b.classList.add('ful'); else b.innerHTML = `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="${jel[id]}"/></svg>`; b.style.left = x + 'px'; b.style.top = y + 'px'; wrap.append(b); };
  rak('zoom-in', ...poz(38, RK)); rak('zoom-out', ...poz(-38, RK)); rak('pause', ...poz(57, RK)); rak('settings-btn', CX + 89, CY - 84, 1); rak('ug-nagyterkep', CX + 89, CY + 84, 1);
  { const p = []; for (let i = 0; i < 8; i++) for (const [d, r] of [[-15, 7.6], [-11, 10.6], [11, 10.6], [15, 7.6]]) { const w = (i * 45 + d) * Math.PI / 180; p.push((12 + r * Math.sin(w)).toFixed(2) + ' ' + (12 - r * Math.cos(w)).toFixed(2)); }
    $('settings-btn').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M${p.join('L')}Z"/><circle cx="12" cy="12" r="3.4"/></svg>`; } // fogaskerék, mint a képen
  const allit = () => { const f = V - 2 * V * (hudSettings.zoom - .4) / 4.6, [x, y] = poz(f, RK), g = $('rv-gomb'); g.setAttribute('cx', x); g.setAttribute('cy', y); $('rv-tolt').setAttribute('d', iv(f, .4 - V, RK)); };
  window.radarNagyito = allit; allit(); // a setZoom hívja (flight-systems.js)
  const fog = document.querySelector('#rv .fog'), huz = e => { const r = $('rv').getBoundingClientRect(), f = Math.atan2(CY - (e.clientY - r.top), CX - (e.clientX - r.left)) * 180 / Math.PI; setZoom(.4 + 4.6 * (V - Math.max(-V, Math.min(V, f))) / (2 * V)); };
  fog.addEventListener('pointerdown', e => { e.stopPropagation(); fog.setPointerCapture(e.pointerId); huz(e); }); fog.addEventListener('pointermove', e => { if (fog.hasPointerCapture(e.pointerId)) huz(e); });
}; // az ujgui.js hívja, amikor a radar elkészült
