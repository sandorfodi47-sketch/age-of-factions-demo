// Pénznemek jele (Sanyi 2026-12-25): ahol összeg mellett „G” vagy „Csillagszív” állna, ott a napérme, illetve a csillagszív képe látszik.
// A pénz neve (pl. a Pilótaengedély bal oldalán) szöveg marad. A játék szövegeit nem kell egyenként átírni: ami a képernyőre kerül, azt ez a fájl cseréli le.
(() => {
  const st = document.createElement('style');
  st.textContent = 'x-erme{display:inline-block;width:1.2em;height:1.2em;vertical-align:-.26em;background:center/contain no-repeat;margin:0 .06em}x-erme[g]{background-image:url(icons/erme.png)}x-erme[c]{background-image:url(items/icons/csillagsziv.png)}#loot-log x-penz:not(:has(x-erme~x-erme)) x-erme{display:none}' // a zsákmánylistában elöl már ott a jele;
  document.head.append(st);
  const Q = /(\d[\s\u00a0]?|^|[\s\u00a0(+])G(?=$|[\s\u00a0·,.)!;:+<\/])|((?:\d|elég)[\s\u00a0]?)Csillagszív(ért|ből|be|hez|vel|et|re)?(?![a-záéíóöőúüűA-Z-])/g;
  const gyors = t => t.length < 4000 && (t.includes('G') || t.includes('Csillagszív'));
  const KI = 'SCRIPT,STYLE,TEXTAREA,INPUT,X-ERME,#cset,.chat,[contenteditable]', SZO = 'OPTION,TITLE,svg';
  const szoveg = t => t.replace(Q, (m, e, e2, rag) => e2 !== undefined ? m : e + 'napérme');
  function csere(n) {
    const t = n.data; if (!gyors(t)) return; Q.lastIndex = 0; if (!Q.test(t)) return;
    const p = n.parentElement; if (!p || p.closest(KI)) return;
    if (p.closest(SZO)) { const u = szoveg(t); if (u !== t) n.data = u; return; }
    const ki = document.createElement('x-penz'); let at = 0; Q.lastIndex = 0;
    for (let m; m = Q.exec(t);) {
      const cs = m[2] !== undefined; ki.append(t.slice(at, m.index) + (cs ? m[2] : m[1]));
      const i = document.createElement('x-erme'); i.setAttribute(cs ? 'c' : 'g', ''); i.setAttribute('role', 'img'); i.setAttribute('aria-label', cs ? 'Csillagszív' : 'napérme'); ki.append(i);
      if (m[3]) ki.append('-' + m[3]); at = m.index + m[0].length;
    }
    ki.append(t.slice(at)); n.replaceWith(ki);
  }
  const attr = e => { for (const a of ['title', 'aria-label', 'placeholder']) { const v = e.getAttribute(a); if (v && v.includes('G')) { const u = szoveg(v); if (u !== v) e.setAttribute(a, u); } } };
  function jar(e) {
    if (e.nodeType === 3) return csere(e); if (e.nodeType !== 1 || e.matches(KI)) return;
    attr(e); if (!gyors(e.textContent.length < 4000 ? e.textContent : 'G') && !e.querySelector('[title*=G],[aria-label*=G]')) return;
    const w = document.createTreeWalker(e, 5), L = []; while (w.nextNode()) L.push(w.currentNode); for (const x of L) x.nodeType === 3 ? csere(x) : attr(x);
  }
  new MutationObserver(l => { for (const m of l) if (m.type === 'attributes') attr(m.target); else if (m.type === 'characterData') csere(m.target); else for (const n of m.addedNodes) if (n.isConnected) jar(n); })
    .observe(document.documentElement, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['title', 'aria-label', 'placeholder']});
  jar(document.body);
})();
