'use strict';

const factions = [
  {name:'Astra Flotta', letter:'A', color:'#71baff', home:'Azúria',
    leader:'Orion Vasakarat', title:'Főadmirális', motto:'A rend a csillagok fölött áll.',
    speech:'Pilóta. A galaxis azért ég, mert túl sokan hitték, hogy a szabadság fontosabb a rendnél. Az Astra Flotta nem ígér kényelmet. Fegyelmet ígér, parancsot és győzelmet. Ha követed a parancsot, a flotta mögötted áll. Ha nem, a flotta átgázol rajtad. Válassz.'},
  {name:'Verdán Szövetség', letter:'V', color:'#80e9a1', home:'Verda',
    leader:'Mirra', title:'a Gyökéranya', motto:'Ami nő, az túlél.',
    speech:'Gyere közelebb, pilóta. A háborút nem a fegyverek nyerik meg, hanem azok, akik tovább bírják. Mi bányászunk, kereskedünk és növekszünk, és minden ércből, amit hozol, mindannyian erősebbek leszünk. Velünk soha nem leszel üres zsebű. Csak ne felejtsd el, kinek a gyökerei tartanak meg.'},
  {name:'Karmazsin Kollektíva', letter:'K', color:'#ff746e', home:'Parázs',
    leader:'Vorax', title:'a Hamukirály', motto:'Minden a miénk lesz.',
    speech:'Hallod, ahogy zúg a hamu? Az Egység hazugság volt, amit a gyengék találtak ki, hogy megvédjék magukat az erősektől. Mi nem kérünk. Mi elvesszük: minden szektort, minden szilánkot, minden érmét. Ha van benned tűz, köztünk a helyed. Ha nincs, állj félre.'},
  // Obszidián Rend (Sanyi 2026-12-25): a vezető, a beszéd, a kép, az anyahajó és a pilótanevek IDEIGLENESEK, a véglegest a Codex készíti (docs/CODEX_4_FRAKCIO_PROMPT.md)
  {name:'Obszidián Rend', letter:'O', color:'#c9a2ff', home:'Visszhang',
    leader:'A Nagymester', title:'a Rend feje', motto:'A csend is válasz.',
    speech:'Azt hitted, az Ametisztmély lakatlan? Mindenki ezt hitte. Mi hallgattunk és figyeltünk, amíg a többiek egymást emésztették. A Rend most előlép. Ha tudsz hallgatni, és ki mersz tartani ott, ahová más be sem merészkedik, közöttünk a helyed. A többit majd odabent.'}
];
// Helyőrző vezetőportrék (a végleges képeket a Codex rajzolja)
function leaderPortrait(index) {
  const c = factions[index].color;
  const parts = [
    `<path d="M60 150 Q60 105 100 100 Q140 105 140 150Z" fill="#1d2c44"/><ellipse cx="100" cy="68" rx="30" ry="36" fill="#2a3a55"/><rect x="74" y="60" width="52" height="9" rx="4" fill="${c}"/><path d="M70 82 L130 82" stroke="#5b7090" stroke-width="3"/><circle cx="80" cy="120" r="5" fill="${c}"/><circle cx="120" cy="120" r="5" fill="${c}"/>`,
    `<path d="M62 150 Q66 104 100 100 Q134 104 138 150Z" fill="#1f3a2a"/><ellipse cx="100" cy="70" rx="26" ry="36" fill="#3a5a3a"/><path d="M76 44 Q60 20 70 10 M88 38 Q84 14 96 6 M112 38 Q118 14 106 6 M124 44 Q142 22 132 10" stroke="#6fbf6a" stroke-width="4" fill="none"/><path d="M100 50 L100 100 M100 70 L86 84 M100 70 L114 84" stroke="${c}" stroke-width="2"/><circle cx="90" cy="66" r="3" fill="${c}"/><circle cx="110" cy="66" r="3" fill="${c}"/>`,
    `<path d="M50 150 Q54 100 100 96 Q146 100 150 150Z" fill="#2a1414"/><ellipse cx="100" cy="68" rx="34" ry="34" fill="#1a1414"/><path d="M70 46 Q52 20 56 6 Q72 30 82 40 M130 46 Q148 20 144 6 Q128 30 118 40" fill="#3a2a2a"/><path d="M84 80 L96 92 L90 104 M118 58 L108 72 L116 84" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="88" cy="66" r="4.5" fill="#ffb347"/><circle cx="112" cy="66" r="4.5" fill="#ffb347"/>`,
    `<path d="M46 150 Q52 60 100 26 Q148 60 154 150Z" fill="#1a1230"/><path d="M66 150 Q70 76 100 48 Q130 76 134 150Z" fill="#0b0716"/><path d="M100 26 Q52 60 46 150 M100 26 Q148 60 154 150" stroke="${c}" stroke-width="2.5" fill="none"/><path d="M84 84 L96 88 M116 84 L104 88" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M100 112 L110 124 L100 140 L90 124Z" fill="${c}" opacity=".8"/>`
  ];
  return `<svg viewBox="0 0 200 150" aria-hidden="true"><defs><radialGradient id="lp${index}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${c}" stop-opacity=".45"/><stop offset="1" stop-color="#05080f"/></radialGradient></defs><rect width="200" height="150" fill="url(#lp${index})"/>${parts[index]}</svg>`;
}
const gear = [
  {name:'Egyes cella', icon:'1', action:'laser'},
  {name:'Kettős cella', icon:'2', action:'pulse'},
  {name:'Hármas cella', icon:'3', action:'x3'},
  {name:'Négyes cella', icon:'4', action:'x4'},
  {name:'Viharcella', icon:'6', action:'x6'},
  {name:'Pajzsszívó', icon:'P', action:'ion'},
  {name:'Szörnyölő', icon:'S', action:'xa'},
  {name:'Vadászcella', icon:'V', action:'pvp'},
  {name:'Javító töltet', icon:'+', action:'heal'},
  {name:'Rakéta I', icon:'R', action:'rocket'},
  {name:'Rakéta II', icon:'R', action:'rocket2'},
  {name:'Rakéta III', icon:'R', action:'rocket3'},
  {name:'Rakéta IV', icon:'R', action:'rocket4'},
  {name:'Lassító rakéta', icon:'R', action:'rslow'},
  {name:'Vakító rakéta', icon:'R', action:'rblind'},
  {name:'Fagyasztó rakéta', icon:'R', action:'rfreeze'},
  {name:'Páncéltörő rakéta', icon:'R', action:'rpierce'},
  {name:'Sorozatrakéta', icon:'S', action:'eco'},
  {name:'Jégeső', icon:'S', action:'hstrm'},
  {name:'Szörnyirtó', icon:'S', action:'ubr'},
  {name:'Pajzsszívó sorozat I', icon:'S', action:'sar1'},
  {name:'Pajzsszívó sorozat II', icon:'S', action:'sar2'},
  {name:'Pilótavadász sorozat', icon:'S', action:'obr'},
  {name:'Viharszívó sorozat', icon:'S', action:'cbr'},
  {name:'Bomba', icon:'B', action:'bomb'},
  {name:'Akna', icon:'A', action:'mine'},
  {name:'Páncéltörő akna', icon:'A', action:'mpierce'},
  {name:'Pajzsbontó akna', icon:'A', action:'mshield'},
  {name:'Lassító akna', icon:'A', action:'mslow'},
  {name:'Felfedő akna', icon:'A', action:'mreveal'},
  {name:'Zavaró impulzus', icon:'Z', action:'emp'},
  {name:'Hazaugró', icon:'H', action:'homejump'},
  {name:'Álcázás', icon:'Á', action:'cpucloak'},
  {name:'Villámpajzs', icon:'V', action:'instaShield'},
  {name:'Hatótáv-chip', icon:'C', action:'rangechip'},
  {name:'Kis tűzijáték', icon:'T', action:'fws'},
  {name:'Közepes tűzijáték', icon:'T', action:'fwm'},
  {name:'Nagy tűzijáték', icon:'T', action:'fwl'},
  {name:'Javító I', icon:'+', action:'repair'},
  {name:'Javító II', icon:'+', action:'repair2'},
  {name:'Javító III', icon:'+', action:'repair3'},
  {name:'Pajzstöltő I', icon:'P', action:'shieldup1'},
  {name:'Pajzstöltő II', icon:'P', action:'shieldup2'},
  {name:'Pajzstöltő III', icon:'P', action:'shieldup3'},
  {name:'Hajtómű', icon:'H', action:'boost'}
];
// Lézerlőszer (TERV 5/g): szorzó a lézersebzésre. A Viharcella is minden lövésnél a sajátját lövi (Sanyi 2026-12-24).
const laserAmmo = ['laser','pulse','x3','x4','x6','ion','xa','pvp','heal'];
const ammoMult = {laser:1, pulse:2, x3:3, x4:4, x6:6, ion:2, xa:3.5, pvp:1, heal:1};
function randomAmmo() { const r = Math.random(); return r<.4 ? 'pulse' : r<.65 ? 'x3' : r<.8 ? 'ion' : r<.93 ? 'x4' : 'x6'; }
const startingStock = {repair2:0, repair3:0, shieldup1:0, shieldup2:0, shieldup3:0, heal:0, pulse:30, x3:0, x4:0, x6:0, xa:0, pvp:0, ion:24, mpierce:0, mshield:0, mslow:0, mreveal:0, emp:0, homejump:0, cpucloak:0, rangechip:0, fws:0, fwm:0, fwl:0, rocket2:0, rocket3:0, rocket4:0, rslow:0, rblind:0, rfreeze:0, rpierce:0, eco:0, hstrm:0, ubr:0, sar1:0, sar2:0, obr:0, cbr:0, rocket:8, bomb:3, mine:4, repair:3};
// Egységes árlista (TERV 5/d): a DarkOrbit-értékek fele. G = Galaktikus érme, a Csillagszív a ritka fizetőeszköz.
const fmt = n => Math.round(n).toLocaleString('hu-HU');
const market = [
  ['rocket',10,500],['rocket2',10,2500],['eco',10,7500],['sar1',10,10000],['bomb',3,750],['repair',3,750],['repair2',3,3750],['repair3',3,15000],['shieldup1',3,750],['shieldup2',3,3750],['shieldup3',3,15000],['heal',100,2500]
];
const playerCallsign = decodeURIComponent(document.documentElement.dataset.callsign ?? '') || 'Pilóta';
const ranks = [
  ['Újonc',0,'·'],['Kadét',50,'▴'],['Pilóta',150,'▴▴'],['Tizedes',300,'▴▴▴'],['Őrmester',600,'❯'],['Törzsőrmester',1000,'❯❯'],
  ['Hadnagy',1600,'◆'],['Főhadnagy',2500,'◆◆'],['Százados',4000,'◆◆◆'],['Őrnagy',6000,'✦'],['Alezredes',9000,'✦✦'],['Ezredes',13000,'✦✦✦'],
  ['Dandártábornok',18000,'★'],['Tábornok',25000,'★★'],['Főparancsnok',35000,'★★★'],
  ['Kommodor',60000,'▲'],['Admirális',100000,'▲▲'],['Vezéradmirális',160000,'▲▲▲'],['Hadúr',240000,'†'],['Nagyhadúr',350000,'††'],['Csillaghadúr',500000,'†††'],
  ['Napőr',700000,'☀'],['Napvezér',850000,'☀☀'],['Napkirály',1000000,'☀☀☀'],
  ['Galaxisőr',1250000,'♛'],['Galaxisvezér',1600000,'♛♛'],['Legenda',2000000,'♛♛♛'],
  ['Gyémántőr',2500000,'◈'],['Gyémántvezér',3200000,'◈◈'],['Csillagszív ura',4000000,'◈◈◈']
];
const traitorHonor = -500;
// ===== HUD-ikonok (saját rajz, 24×24) =====
const strokeIcon = d => '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+d+'</g>';
const ammoCells = (c, extra='') => '<rect x="3" y="5" width="4.5" height="14" rx="1.2" fill="'+c+'"/><rect x="9.75" y="5" width="4.5" height="14" rx="1.2" fill="'+c+'"/><rect x="16.5" y="5" width="4.5" height="14" rx="1.2" fill="'+c+'"/><path d="M3 6.5h18" stroke="#fff8" stroke-width="1.4"/>'+extra;
// Lőszerdoboz: talp, fedél és izzó cellák (saját rajz a minta stílusában)
const ammoCrate = (c, n=2, extra='', stripe='#ffffff') => {
  const w = n===3 ? 5.2 : 7.4, gap = n===3 ? 1.2 : 1.6, start = 12 - (n*w + (n-1)*gap)/2;
  let cells = '';
  for (let i=0; i<n; i++) {
    const x = start + i*(w+gap);
    cells += '<rect x="'+x+'" y="6.5" width="'+w+'" height="12" rx="2" fill="#0b121c" stroke="'+c+'" stroke-width=".9"/>'
      + '<rect x="'+(x+1)+'" y="8" width="'+(w-2)+'" height="9" rx="1.2" fill="'+c+'" opacity=".9"/>'
      + '<path d="M'+(x+1.2)+' 10.2h'+(w-2.4)+'M'+(x+1.2)+' 12.6h'+(w-2.4)+'M'+(x+1.2)+' 15h'+(w-2.4)+'" stroke="'+stripe+'" stroke-opacity=".55" stroke-width=".8"/>';
  }
  return '<ellipse cx="12" cy="12.5" rx="11" ry="8" fill="'+c+'" opacity=".16"/>'
    + '<rect x="2" y="3.6" width="20" height="2.9" rx="1" fill="#2a3446" stroke="#9aaac0" stroke-width=".6"/>'
    + cells
    + '<rect x="2" y="18.5" width="20" height="3" rx="1" fill="#1a2230" stroke="#5a6a80" stroke-width=".7"/><path d="M4 21.5v1.4M20 21.5v1.4" stroke="#5a6a80" stroke-width="1.2"/>' + extra;
};
const icons = {
  laser: ammoCrate('#ff5a5a'),
  pulse: ammoCrate('#4aa8ff'),
  x3: ammoCrate('#5dff6a', 3),
  x4: ammoCrate('#fff2c8', 3, '', '#8a7a50'),
  x6: ammoCrate('#ffa726', 2, '<path d="M12 .6l1.6 2.6h-3.2z" fill="#fff3b0"/>', '#7a2a00'),
  xa: ammoCrate('#ffd23c', 2, '<path d="M2.5 5l3-1.4M7 5l3-1.4M11.5 5l3-1.4M16 5l3-1.4" stroke="#111" stroke-width="1"/>', '#111111'),
  pvp: ammoCrate('#ff3b6b', 2, '<circle cx="12" cy="12.5" r="4.2" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M12 7v3M12 15v3M6.8 12.5h3M14.2 12.5h3" stroke="#fff" stroke-width="1.1"/>'),
  ion: '<ellipse cx="12" cy="12.5" rx="11" ry="8" fill="#5ff6f0" opacity=".16"/><rect x="3" y="4" width="18" height="17" rx="1.5" fill="#0b121c" stroke="#3a4a5a" stroke-width=".8"/><path d="M6 9h12M12 9v9" stroke="#5ff6f0" stroke-width="3.2" stroke-linecap="round"/><path d="M6 9h12M12 9v9" stroke="#e8ffff" stroke-width="1" stroke-linecap="round"/><rect x="10.5" y="1.5" width="3" height="2.5" rx=".6" fill="#5ff6f0"/>',
  ionOld: ammoCells('#5ff6f0','<path d="M4 21q8-5 16 0" stroke="#cfe6ff" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>'),
  rocket: '<path d="M12 2c3 3 4 7 4 11l-4 3-4-3c0-4 1-8 4-11z" fill="#d8e4f0"/><path d="M8 12l-3 5 3 1zM16 12l3 5-3 1z" fill="#ff7a4a"/><path d="M10 17l2 5 2-5z" fill="#ffb347"/><circle cx="12" cy="9" r="1.7" fill="#4a90c8"/>',
  bomb: '<circle cx="11" cy="14" r="7" fill="#3a4658" stroke="#9fb4c8" stroke-width="1.2"/><path d="M15.5 8.5l3-3" stroke="#c8a060" stroke-width="2"/><circle cx="19.5" cy="4.5" r="2.2" fill="#ffb347"/><circle cx="8.5" cy="11.5" r="2" fill="#ffffff40"/>',
  mine: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" stroke="#ffbc64" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#4a3a2a" stroke="#ffbc64" stroke-width="1.5"/><circle cx="12" cy="12" r="2" fill="#ff5a4a"/>',
  repair: '<path d="M14.5 3a5 5 0 0 0-4.6 6.9L3 16.8 7.2 21l6.9-6.9A5 5 0 0 0 21 9.5l-3 3-3.5-1-1-3.5 3-3a5 5 0 0 0-2-.5z" fill="#7dffb0"/>',
  boost: '<path d="M3 6l6 6-6 6M10 6l6 6-6 6" stroke="#c08cff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 8l4 4-4 4" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>',
  skill: '<path d="M13 2L4 14h7l-2 8 9-12h-7z" fill="#ffd23c" stroke="#7a5a00" stroke-width=".8"/>',
  credits: '<image href="icons/erme.png" x="0" y="0" width="24" height="24"/>', // festett Galaktikus érme (a régi rajzolt: creditsOld)
  creditsOld: '<circle cx="12" cy="12" r="9.5" fill="#ffc93c" stroke="#a87412" stroke-width="1.5"/><circle cx="12" cy="12" r="6.8" fill="none" stroke="#fff4"/><text x="12" y="16.2" text-anchor="middle" font-size="11" font-weight="900" fill="#7a4e00" font-family="system-ui,sans-serif">G</text>',
  crystals: '<image href="icons/csillagsziv.png" x="0" y="0" width="24" height="24"/>', // festett Csillagszív (a régi rajzolt: crystalsOld)
  crystalsOld: '<path d="M12 2l7 7-7 13-7-13z" fill="#ff6fc8"/><path d="M5 9h14M12 2l-3 7 3 13 3-13z" fill="none" stroke="#ffd0ee" stroke-width=".8"/>',
  ore: '<path d="M4 15l5-10 6 2 5 8-7 6-7-1z" fill="#4dff88" opacity=".9"/><path d="M9 5l2 9 9 1M11 14l-7 1" stroke="#0b5" fill="none" stroke-width="1.1"/>',
  xp: '<path d="M12 2l2.6 6.5 7 .5-5.4 4.4 1.8 6.8L12 16.4l-6 3.8 1.8-6.8L2.4 9l7-.5z" fill="#c9a2ff"/>',
  key: '<circle cx="7" cy="12" r="4.5" fill="none" stroke="#ffd23c" stroke-width="2.4"/><path d="M11 12h10M17 12v4M20 12v3" stroke="#ffd23c" stroke-width="2.4"/>',
  settings: strokeIcon('<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" stroke-width="2.4"/>'),
  'm-gear': strokeIcon('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M17.5 14v7M14 17.5h7"/>'),
  'm-hangar': strokeIcon('<path d="M2 12l8-3.5 12 3.5-12 3.5z"/><path d="M7 10V6l4 3M7 14v4l4-3"/>'),
  'm-shop': strokeIcon('<path d="M5 8h14l-1.2 13H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  'm-cargo': strokeIcon('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
  'm-craft': strokeIcon('<path d="M14 3l7 7-3 3-7-7z"/><path d="M12.5 8.5L3 18l3 3 9.5-9.5"/>'),
  'm-station': strokeIcon('<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4"/><path d="M12 2v7M12 15v7"/>'),
  'm-rank': strokeIcon('<path d="M4 5l8 5 8-5M4 11l8 5 8-5M4 17l8 5 8-5"/>'),
  'm-map': strokeIcon('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>')
};
icons.fire = '<circle cx="12" cy="12" r="7.5" fill="none" stroke="#ff6a5a" stroke-width="1.8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5" stroke="#ff6a5a" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#ffd0c8"/>';
icons.stop = '<rect x="5.5" y="5.5" width="13" height="13" rx="2" fill="none" stroke="#dcfffd" stroke-width="1.8"/><rect x="9" y="9" width="6" height="6" rx="1" fill="#dcfffd" opacity=".55"/>';
// Sanyi 2026-12-16: mindennél 6 erősségi fokozat, a szín jelzi: szürke, zöld, kék, lila, piros, arany (Codex V14)
const qualityColors = ['#95a3b8', '#49ff82', '#46aaff', '#b180ff', '#ff434a', '#ffcd37'];
const tierNames = ['Szürke', 'Zöld', 'Kék', 'Lila', 'Piros', 'Arany'];
const tierMult = [1, 1.1, 1.2, 1.3, 1.45, 1.6], tierPrice = [1, 2, 3.5, 6, 10, 16];
// Sanyi 2026-12-16: mindenhol a Codex 3D képei (dist/items/icons) legyenek az ikonok; ahol nincs, marad a 2D rajz.
// A fokozatos lézereknél a kép sarkában színes pont jelzi a fokozatot; a vetőknél a Codex mind a 6 színt megcsinálta.
const iconPng = {"repair2": "javito-ii", "repair3": "javito-iii", "shieldup1": "pajzstolto", "shieldup2": "pajzstolto-ii", "shieldup3": "pajzstolto-iii", "xenit": "xyrium", "crystals": "csillagsziv", "dust": "lumenpor", "logbook": "fedelzeti-naplo", "gatePart": "kapudarab", "key": "kalozkulcs", "alloy": "ferrolit", "glowstone": "pyronit", "hardAlloy": "nexalit", "starSteel": "solarium", "gel": "nyalkagel", "prism": "prizmako", "plasma": "plazmaszal", "scrapIron": "roncsvas", "cube": "kockakristaly", "gold": "kalozarany", "cable": "fenykabel", "nanocase": "nanohaz", "socket": "prizmafoglalat", "condenser": "nanosurito", "hybrid": "hibrid-processzor", "transistor": "mikrotranzisztor", "laser": "alapcella", "pulse": "kettos-cella", "x3": "harmas-cella", "x4": "negyes-cella", "x6": "viharcella", "ion": "pajzsszivo", "xa": "szornyolo", "pvp": "vadaszcella", "heal": "javito-toltet", "rocket": "raketa-i", "rocket2": "raketa-ii", "rocket3": "raketa-iii", "rocket4": "raketa-iv", "rslow": "lassito-raketa", "rblind": "vakito-raketa", "rfreeze": "fagyaszto-raketa", "rpierce": "panceltoro-raketa", "eco": "sorozatraketa", "hstrm": "jegeso", "ubr": "szornyirto", "sar1": "pajzsszivo-sorozat-i", "sar2": "pajzsszivo-sorozat-ii", "bomb": "bomba", "mine": "akna", "mpierce": "panceltoro-akna", "mshield": "pajzsbonto-akna", "mslow": "lassito-akna", "mreveal": "felfedo-akna", "emp": "zavaro-impulzus", "homejump": "hazaugro", "cpucloak": "alcazas", "rangechip": "hatotav-chip", "fws": "kis-tuzijatek", "fwm": "kozepes-tuzijatek", "fwl": "nagy-tuzijatek", "repair": "javito", "boost": "hajtomu-lila", "eq_laser1": "szikra-i", "eq_needle": "tuske", "eq_hunt1": "vadaszsugar-i", "eq_laser2": "szikra-ii", "eq_hunt2": "vadaszsugar-ii", "eq_medlaser": "javito-lezer", "eq_laser3": "szikra-iii", "eq_engine1": "hajtomu-i", "eq_engine2": "hajtomu-ii", "eq_engine3": "hajtomu-iii", "eq_engine4": "hajtomu-iv", "eq_engine5": "hajtomu-v", "eq_engine6": "hajtomu-vi", "eq_shield1": "pajzsgenerator-i", "eq_shield2": "pajzsgenerator-ii", "eq_shield3": "pajzsgenerator-iii", "eq_shield4": "pajzsgenerator-iv", "eq_shield5": "pajzsgenerator-v", "eq_shield6": "pajzsgenerator-vi", "instaShield": "villampajzs", "ore0": "ferron", "ore1": "nebulit", "ore2": "pyrion", "wisp": "lidercfeny", "credits": "galaktikus-erme-g", "xp": "tapasztalat-tp", "obr": "pilotavadasz", "cbr": "viharszivo", "mbot1": "mira-szerelo-i", "mbot2": "mira-szerelo-ii", "mbot3": "mira-szerelo-iii", "mbot4": "mira-szerelo-iv", "repbot1": "javitorobot-i", "repbot2": "javitorobot-ii", "repbot3": "javitorobot-iii", "repbot4": "javitorobot-iv", "cpu_rocketTurbo": "raketagyorsito", "cpu_autoRocket": "automata-raketa", "cpu_ammoBuy": "loszerpotlo", "cpu_mine1": "turboakna-i", "cpu_mine2": "turboakna-ii", "cpu_cargo2": "raktarsurito", "cpu_rocketBuy": "raketapotlo", "cpu_instaShield": "villampajzs", "cpu_petRepair": "szarnyseged-javito"};
// Xenorit-csomag (Codex Xenorit-3D, 2026-12-20): szilánk, palack, 1–6 palackos rekesz, Ugrómodul (a műszerfali dokk)
Object.assign(iconPng, {xshard:'xenorit-szilank', xvial:'xenorit-palack', cpu_jumper:'ugromodul', cpu_autopilot:'robotpilota-processzor', cpu_autoFix:'automata-javito', xpack1:'xenorit-rekesz-1', xpack2:'xenorit-rekesz-2', xpack3:'xenorit-rekesz-3', xpack4:'xenorit-rekesz-4', xpack5:'xenorit-rekesz-5', xpack6:'xenorit-rekesz-6'});
function iconPngFor(name) {
  let m = /^(eq_.+)_f([2-6])$/.exec(name); if (m && iconPng[m[1]]) return [iconPng[m[1]], +m[2]];
  m = /^launcher([5-7])(?:_f\d)?$/.exec(name); if (m) return ['../../proto/premium/' + ['napvihar', 'orbastya', 'sarkifeny'][m[1] - 5] + '_pod', 0];
  m = /^launcher([1-4])(?:_f([2-6]))?$/.exec(name); if (m) return [['raketaveto-i', 'raketaveto-ii', 'sarkanyveto', 'harmas-orveny'][m[1] - 1] + '-' + (m[2] || 1), 0];
  return iconPng[name] ? [iconPng[name], 0] : null;
}
// A tárgyképek változata: új képeknél emeld, különben a böngésző a régit mutatja
const iconVer = '20261225w';
function svgIcon(name) {
  const p = typeof hudSettings !== 'undefined' && hudSettings.icons3d === false ? null : iconPngFor(name);
  if (p) return '<svg viewBox="0 0 24 24" aria-hidden="true"><image href="items/icons/' + p[0] + '.png?v=' + iconVer + '" x="0" y="0" width="24" height="24"/>' + (p[1] ? '<circle cx="20.5" cy="3.5" r="2.6" fill="' + qualityColors[p[1] - 1] + '" stroke="#0a1220" stroke-width=".8"/>' : '') + '</svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (icons[name] || '') + '</svg>';
}
function paintIcons(root=document) { root.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = svgIcon(node.dataset.icon); }); }

// ===== Rangjelvények (Sanyi 2026-12-24, „A · Hatszög”; vázlat: docs/gui-vazlatok/rangjelek-vazlat.png) =====
// öt csoport, mindegyikben 1, 2, 3 jel: acél ív · bronz ív pánttal · ezüst gyémánt · arany csillag · lila korona szárnnyal
const rankMetals = [['#c9d6e4','#66788c','#1b2836','#0a121c'], ['#ffc493','#b0602f','#3a1f12','#150a06'], ['#f4faff','#8fb4d6','#17375a','#071524'], ['#fff0a0','#d6951a','#4a3208','#1a1002'], ['#ffe9ff','#b65cff','#3b1466','#12041f']];
const rankHex = '50,7 87.2,28.5 87.2,71.5 50,93 12.8,71.5 12.8,28.5';
const rankDefs = (id, [a, b, c, d]) => '<defs><linearGradient id="g' + id + '" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient><linearGradient id="f' + id + '" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="' + c + '"/><stop offset="1" stop-color="' + d + '"/></linearGradient></defs>';
const rankFrame = (id, a) => '<polygon points="' + rankHex + '" fill="url(#f' + id + ')" stroke="url(#g' + id + ')" stroke-width="7" stroke-linejoin="round"/><path d="M31 18L50 7L69 18M31 82L50 93L69 82" fill="none" stroke="' + a + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
let badgeNo = 0; // minden rajz saját színátmenet-azonosítót kap: rejtett elemben lévő azonosra hivatkozva üresen maradna
function rankBadge(index) {
  const rbx = 'rbx_' + ++badgeNo;
  if (index < 0) return '<svg viewBox="4 2 92 96" aria-hidden="true">' + rankDefs(rbx, ['#ff9a9a','#e0303a','#5a1418','#1c0508']) + rankFrame(rbx, '#ff7070') + '<path d="M35 34L65 66M65 34L35 66" stroke="#ff7070" stroke-width="10" stroke-linecap="round"/></svg>';
  if (index > 26) return glassBadge(index - 26);
  if (index > 14) return topRankBadge(index - 15);
  const t = Math.floor(index / 3), n = index % 3 + 1, metal = rankMetals[t], [a, , , d] = metal, id = 'rb' + index + '_' + badgeNo, fill = 'url(#g' + id + ')';
  const star = ([x, y, r], f) => { let q = ''; for (let k = 0; k < 10; k++) { const w = k * Math.PI / 5, l = k % 2 ? r * .42 : r; q += (x + Math.sin(w) * l).toFixed(1) + ',' + (y - Math.cos(w) * l).toFixed(1) + ' '; } return '<polygon points="' + q + '" fill="' + f + '"/>'; };
  let back = '', g = '';
  if (t === 0) for (let k = 0; k < n; k++) { const y = 47 - (n - 1) * 8.5 + k * 17; g += '<path d="M27 ' + (y - 9) + 'L50 ' + (y + 5) + 'L73 ' + (y - 9) + 'V' + (y + 1) + 'L50 ' + (y + 15) + 'L27 ' + (y + 1) + 'Z" fill="' + fill + '"/>'; }
  else if (t === 1) { for (let k = 0; k < n; k++) { const y = 42 - (n - 1) * 7 + k * 14; g += '<path d="M27 ' + (y + 9) + 'L50 ' + (y - 5) + 'L73 ' + (y + 9) + 'V' + (y + 1) + 'L50 ' + (y - 13) + 'L27 ' + (y + 1) + 'Z" fill="' + fill + '"/>'; }
    g += '<path d="M28 72Q50 83 72 72V65Q50 76 28 65Z" fill="' + a + '"/>'; }
  else if (t === 2) for (const [x, y, r] of [[[50,50,21]], [[36,50,15],[64,50,15]], [[50,34,13],[35,59,13],[65,59,13]]][n - 1]) { const h = r * 1.25; g += '<path d="M' + x + ' ' + (y - h) + 'L' + (x + r) + ' ' + y + 'L' + x + ' ' + (y + h) + 'L' + (x - r) + ' ' + y + 'Z" fill="' + fill + '"/><path d="M' + x + ' ' + (y - h) + 'L' + (x + r) + ' ' + y + 'H' + (x - r) + 'Z" fill="#fff" opacity=".35"/>'; }
  else if (t === 3) g = [[[50,51,25]], [[35,51,16],[65,51,16]], [[50,34,15],[34,60,15],[66,60,15]]][n - 1].map(q => star(q, fill)).join('');
  else {
    for (const m of [-1, 1]) for (let k = 0; k < n; k++) back += '<path d="M' + (50 + m * 30) + ' ' + (58 + k * 9) + 'L' + (50 + m * (62 - k * 7)) + ' ' + (34 + k * 11) + 'L' + (50 + m * (58 - k * 7)) + ' ' + (48 + k * 10) + 'L' + (50 + m * 30) + ' ' + (68 + k * 7) + 'Z" fill="' + fill + '" stroke="' + d + '" stroke-width="1.5"/>';
    g = '<path d="M30 78L26 56L39 65L50 50L61 65L74 56L70 78Z" fill="' + fill + '"/>' + [[[50,34,18]], [[37,36,13],[63,36,13]], [[50,27,13],[32,42,11],[68,42,11]]][n - 1].map(q => star(q, a)).join('');
  }
  return '<svg ' + (t === 4 ? 'class="wide" viewBox="-15 2 130 96"' : 'viewBox="4 2 92 96"') + ' aria-hidden="true">' + rankDefs(id, metal) + back + rankFrame(id, a) + g + '</svg>';
}
// Magas rangok (16–27.) és frakciórangok (Sanyi 2026-12-25; vázlat: docs/gui-vazlatok/rang-bovites-vazlat.html)
const [topRankBadge, frakBadge] = (() => {
const st=(x,y,r,f)=>{let q='';for(let k=0;k<10;k++){const w=k*Math.PI/5,l=k%2?r*.42:r;q+=(x+Math.sin(w)*l).toFixed(1)+','+(y-Math.cos(w)*l).toFixed(1)+' '}return `<polygon points="${q}" fill="${f}"/>`}
const pos=[[[50,50,1]],[[34,50,.72],[66,50,.72]],[[50,33,.62],[33,61,.62],[67,61,.62]]]
const wing=n=>(f,m)=>[-1,1].map(s=>Array.from({length:n},(_,k)=>`<path d="M${50+s*30} ${56+k*9}L${50+s*(66-k*7)} ${30+k*12}L${50+s*(61-k*7)} ${46+k*11}L${50+s*30} ${67+k*8}Z" fill="${f}" stroke="${m[3]}" stroke-width="1.5"/>`).join('')).join('')
const pen=n=>(f,m)=>[-1,1].map(s=>Array.from({length:n},(_,k)=>`<path d="M${50+s*34} ${34+k*15}H${50+s*(66-k*6)}L${50+s*(58-k*6)} ${44+k*15}H${50+s*34}Z" fill="${f}" stroke="${m[3]}" stroke-width="1.5"/>`).join('')).join('')
const ray=n=>(f,m)=>Array.from({length:12},(_,k)=>{const a=k*30*Math.PI/180,l=52+(k%2?0:4)+n*3,p=(r,d)=>`${(50+Math.sin(a+d)*r).toFixed(1)} ${(50-Math.cos(a+d)*r).toFixed(1)}`;return `<path d="M${p(38,-.17)}L${p(l,0)}L${p(38,.17)}Z" fill="${f}" stroke="${m[3]}" stroke-width="1"/>`}).join('')
const deltas=n=>f=>pos[n-1].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -27L22 21L0 9L-22 21Z" fill="${f}"/><path transform="translate(${x} ${y}) scale(${s})" d="M0 -27L22 21L0 9Z" fill="#fff" opacity=".28"/>`).join('')
const sword=n=>(f,m)=>{const b=`<path d="M46 20L50 12L54 20V60H64V66H54V80H46V66H36V60H46Z" fill="${f}"/>`;return n===1?b:n===2?`<g transform="rotate(38 50 50)">${b}</g><g transform="rotate(-38 50 50)">${b}</g>`:`<g transform="rotate(45 50 54)">${b}</g><g transform="rotate(-45 50 54)">${b}</g>`+st(50,27,13,m[0])}
const crown=n=>(f,m)=>`<path d="M27 78L22 50L37 62L50 42L63 62L78 50L73 78Z" fill="${f}"/><path d="M29 72H71" stroke="${m[3]}" stroke-width="3"/>`+(n===1?[[50,30,13]]:n===2?[[37,32,12],[63,32,12]]:[[50,25,12],[31,38,9],[69,38,9]]).map(q=>st(...q,m[0])).join('')
function J(m,back,g,box='-20 -8 140 112'){const id='mb_'+ ++badgeNo,f=`url(#g${id})`;return `<svg class="wide" viewBox="${box}" aria-hidden="true">${rankDefs(id,m)}${back(f,m)}${rankFrame(id,m[0])}${g(f,m)}</svg>`}
const bolt=f=>`<path d="M57 17L30 54H47L41 83L71 43H53Z" fill="${f}"/>`,leaf=(f,m)=>`<path d="M50 16Q78 38 70 62Q64 76 50 78Q36 76 30 62Q22 38 50 16Z" fill="${f}"/><path d="M50 30V86M50 52L62 42M50 52L38 42M50 66L63 56M50 66L37 56" stroke="${m[2]}" stroke-width="4" fill="none"/>`,flame=(f,m)=>`<path d="M52 15Q56 32 68 43Q78 56 70 70Q63 82 50 82Q35 82 30 69Q26 56 36 45Q38 54 44 55Q41 33 52 15Z" fill="${f}"/><path d="M51 50Q61 61 57 71Q51 78 44 71Q41 61 51 50Z" fill="${m[0]}"/>`,cry=(f,m)=>`<path d="M50 14L66 36L60 80H40L34 36Z" fill="${f}"/><path d="M50 14L66 36L50 42Z" fill="#fff" opacity=".45"/><path d="M34 36L50 42L48 80H40Z" fill="${m[3]}" opacity=".35"/><path d="M28 50L34 80H22ZM72 50L78 80H66Z" fill="${f}"/>`
const koro=(f,m)=>`<path d="M24 12L19 -8L35 2L50 -14L65 2L81 -8L76 12Z" fill="${f}" stroke="${m[3]}" stroke-width="2"/>`
const sun=n=>(f,m)=>`<circle cx="50" cy="50" r="${n===1?17:14}" fill="${f}"/>`+(n>1?`<circle cx="50" cy="50" r="22" fill="none" stroke="${m[0]}" stroke-width="4"/>`:'')+(n>2?`<path d="M36 47L43 52L50 43L57 52L64 47L61 60H39Z" fill="${m[3]}"/>`+[0,120,240].map(a=>`<circle transform="rotate(${a} 50 50)" cx="50" cy="28" r="6" fill="#fff"/>`).join(''):'')
// függő: láncszem és csiszolt csepp, fokozatonként eggyel több (Sanyi)
const fuggo=n=>[[[50,91,1.1]],[[34,88,.95],[66,88,.95]],[[27,84,.8],[73,84,.8],[50,91,1.1]]][n-1].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="3" rx="3.6" ry="5" fill="none" stroke="#fff0b8" stroke-width="2.6"/><path d="M0 7L10 19L0 35L-10 19Z" fill="#ffb43a" stroke="#3a2606" stroke-width="4" stroke-linejoin="round"/><path d="M0 7L-10 19L-2 21Z" fill="#fffbe0"/><path d="M0 7L-2 21L10 19Z" fill="#ffd968"/><path d="M-10 19L-2 21L0 35Z" fill="#ffb02e"/><path d="M-2 21L10 19L0 35Z" fill="#d9780f"/><path d="M0 7L10 19L0 35L-10 19Z" fill="none" stroke="#fff3c4" stroke-width="1.6" stroke-linejoin="round"/></g>`).join('');
const medal=n=>J(FA,ray(n),(f,m)=>crown(n)(f,m)+fuggo(n),'-20 -10 140 144').replace('class="wide"','class="wide medal"');
const NA=['#fff6c8','#ff9426','#5c2806','#1e0c02'];
const TU=['#d5fffb','#19b8b4','#0b3d46','#041519'],VO=['#ffd0c8','#e8323f','#4c0f18','#1b0408'],FA=['#ffffff','#f0c04a','#574010','#1c1402'];
const FR=[[['#dff0ff','#4a90ff','#142f66','#050d20'],bolt],[['#dcffd6','#3fc46a','#123f22','#04160b'],leaf],[VO,flame],[['#f0e0ff','#8f55f0','#2b1358','#0d051e'],cry]];
return [i=>{const g=Math.floor(i/3),n=i%3+1;return g===0?J(TU,wing(n),deltas(n)):g===1?J(VO,pen(n),sword(n)):g===2?J(NA,ray(n),sun(n)):medal(n)},
  (f,k)=>J(FR[f][0],(c,m)=>(k>1?wing(k)(c,m):'')+(k>2?koro(c,m):''),FR[f][1],k>2?'-20 -16 140 120':k>1?'-20 -8 140 112':'4 2 92 96').replace(k>1?'\0':'class="wide" ','')];
})();
function glassBadge(n) { // 28–30. rang: áttetsző üveghatszög lapolt gyémánttal, a Csillagszív modellje nyomán (Sanyi 2026-12-25)
  const id = 'uv_' + ++badgeNo, P = [[50,3],[90.7,26.5],[90.7,73.5],[50,97],[9.3,73.5],[9.3,26.5]], q = P.map(([x, y]) => [50 + (x - 50) * .74, 50 + (y - 50) * .74]);
  const pt = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '), lap = [.78, .42, .24, .34, .5, .92];
  let s = '<svg class="wide" viewBox="-20 -8 140 116" aria-hidden="true"><defs><linearGradient id="b' + id + '" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#d9fffb" stop-opacity=".5"/><stop offset=".5" stop-color="#2fb9c4" stop-opacity=".22"/><stop offset="1" stop-color="#0d4f63" stop-opacity=".6"/></linearGradient><radialGradient id="k' + id + '"><stop offset="0" stop-color="#ffcf5a"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient></defs>';
  // 1. bronz, 2. fehéres ezüst, 3. szilánkszínű; a szárny is a kristály színét kapja, a keret türkiz üveg marad (Sanyi rajza)
  const [szin, el, mag] = [[['#f6c3a0', '#dd946a', '#a85a35', '#c47a50', '#7c3d22', '#ecb08a'], '#ffe3d0', '#e08a58'], [['#ffffff', '#f4f5f7', '#cfd2d6', '#e6e8ea', '#b3b7bd', '#ffffff'], '#ffffff', '#ffffff'], [['#fffc8a', '#ffd84a', '#ffa632', '#ffc23a', '#ef7f24', '#ffe982'], '#fff3b0', '#ffb63c']][n - 1];
  // kristályszárnyak: fokozatonként eggyel több, fényes felső és sötétebb alsó lappal
  for (const m of [-1, 1]) for (let k = 0; k < n; k++) { const h = (x, y) => (50 + m * (44 + x)).toFixed(1) + ' ' + (y + [37, 29, 24][n - 1] + k * 18).toFixed(1), l = 24 - k * 3;
    s += '<path d="M' + h(0, 0) + 'L' + h(l * .62, -13) + 'L' + h(l, -17) + 'L' + h(l * .92, -5) + 'L' + h(0, 13) + 'Z" fill="' + szin[2] + '"/><path d="M' + h(0, 0) + 'L' + h(l * .62, -13) + 'L' + h(l, -17) + 'L' + h(0, 7) + 'Z" fill="' + szin[1] + '"/><path d="M' + h(0, 0) + 'L' + h(l * .62, -13) + 'L' + h(l * .55, -5) + 'Z" fill="' + szin[0] + '"/><path d="M' + h(0, 0) + 'L' + h(l * .62, -13) + 'L' + h(l, -17) + 'L' + h(l * .92, -5) + 'L' + h(0, 13) + 'Z" fill="none" stroke="' + el + '" stroke-width="2" stroke-linejoin="round"/>'; }
  s += '<polygon points="' + pt(P) + '" fill="url(#b' + id + ')"/>';
  P.forEach((p, i) => { const j = (i + 1) % 6; s += '<polygon points="' + pt([p, P[j], q[j], q[i]]) + '" fill="#9ff6f0" fill-opacity="' + lap[i] + '" stroke="#e6fffd" stroke-opacity=".7" stroke-width="1.2"/>'; });
  s += '<polygon points="' + pt(P) + '" fill="none" stroke="#eafffd" stroke-width="3" stroke-linejoin="round"/>';
  for (let k = 0; k < n; k++) s += '<ellipse cx="50" cy="50" rx="31" ry="11" transform="rotate(' + [-28, 28, 90][k] + ' 50 50)" fill="none" stroke="#bafff8" stroke-width="2" opacity=".85"/>';
  // gyémánt: hat áttetsző lap, meleg maggal
  const T = [50,17], B = [50,83], L = [32,43], R = [68,43], M = [46,49], N = [57,40];
  s += '<circle cx="50" cy="52" r="' + (17 + n * 3) + '" fill="url(#k' + id + ')"/>';
  s = s.replace('#ffcf5a', mag).replace('#ff9a2e', mag);
  for (const [a, f, o] of [[T, L, M], [T, M, N], [T, N, R], [L, M, B], [M, R, B], [M, N, R]].map((a, i) => [a, szin[i], .96])) s += '<polygon points="' + pt(a) + '" fill="' + f + '" fill-opacity="' + o + '"/>';
  s += '<polygon points="' + pt([T, R, B, L]) + '" fill="none" stroke="' + el + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 30L46 14.5L52 18L22 38Z" fill="#fff" opacity=".5"/>';
  if (n > 2) s += '<path d="M76 6Q78 15 87 17Q78 19 76 28Q74 19 65 17Q74 15 76 6Z" fill="#fff"/>';
  return s + '</svg>';
}
// frakciórang: 1 = 150 000, 2 = 500 000 rangpont, 3 = a frakció elsője, ha már megvan az 1. fok
const frakNevek = [['Viharlovag','Viharúr','Viharkorona'],['Lombőr','Gyökérúr','Életkorona'],['Parázslovag','Hamuúr','Lángkorona'],['Árnylovag','Mélységúr','Obszidiánkorona']], frakPont = [150000, 500000];
const frakRang = (points, place) => points < frakPont[0] ? 0 : place === 1 ? 3 : points >= frakPont[1] ? 2 : 1;
const ownFrak = () => isTraitor() ? 0 : frakRang(rankPoints(), aiMyPlace);
// A galaxis elsője (Sanyi 2026-12-25): napjelvény 1-essel, az egész galaxisban egyetlen pilótáé, aki a legtöbb rangsorban első
function sunBadge() {
  const id = 'nap_' + ++badgeNo, m = ['#fff6c8','#ff9426','#5c2806','#1e0c02'], f = 'url(#g' + id + ')', p = (r, a) => (50 + Math.sin(a) * r).toFixed(1) + ' ' + (50 - Math.cos(a) * r).toFixed(1);
  let rays = ''; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; rays += '<path d="M' + p(38, a - .17) + 'L' + p(k % 2 ? 55 : 59, a) + 'L' + p(38, a + .17) + 'Z" fill="' + f + '" stroke="' + m[3] + '"/>'; }
  return '<svg viewBox="-6.5 -9 113 118" aria-hidden="true">' + rankDefs(id, m) + rays + rankFrame(id, m[0]) + '<circle cx="50" cy="50" r="26" fill="' + f + '"/><path d="M40 39L52 30H57V70H47V43L40 47Z" fill="' + m[3] + '"/></svg>';
}
// helyezés a saját frakción belül: 1. arany, 2. ezüst, 3. bronz hatszög
function placeBadge(n) {
  const c = [, ['#fff3a8','#e0a11c','#6b4700'], ['#ffffff','#a9bccf','#33424f'], ['#ffd0a4','#c0703a','#4a230c']][n]; if (!c) return '';
  const id = 'pl' + n + '_' + ++badgeNo;
  return '<svg viewBox="4 2 92 96" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs><polygon points="' + rankHex + '" fill="url(#' + id + ')" stroke="' + c[2] + '" stroke-width="6" stroke-linejoin="round"/><text x="50" y="71" text-anchor="middle" font-family="system-ui,sans-serif" font-size="58" font-weight="900" fill="' + c[2] + '">' + n + '</text></svg>';
}
const plateImages = {};
function plateImage(key, svg) { // rajz a hajók alatti táblára; w: szélesség a magassághoz képest
  if (!plateImages[key]) { const text = svg(), wide = text.includes('class="wide'), img = new Image(), [, , vw, vh] = text.match(/viewBox="([^"]+)"/)[1].split(' '); img.w = vw / vh; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="' + (wide ? 130 : 92) + '" height="96" ')); plateImages[key] = img; }
  return plateImages[key];
}
const actIcons = {
  fight:'<svg viewBox="0 0 24 24"><path d="M4 4L18 18M20 4L6 18M3 16L8 21M21 16L16 21" fill="none" stroke="#ff5a5a" stroke-width="3" stroke-linecap="round"/></svg>',
  farm:'<svg viewBox="0 0 24 24"><path d="M5 20L16 9M6 6Q14 1 20 12" fill="none" stroke="#ffc552" stroke-width="3" stroke-linecap="round"/></svg>'
};
// HUD-beállítások (külön mentve a profiltól)
const hudSettings = (() => { try { return Object.assign({allBars:false, log:true}, JSON.parse(localStorage.getItem('viharfal-hud') || '{}')); } catch { return {allBars:false, log:true}; } })();
function saveHudSettings() { localStorage.setItem('viharfal-hud', JSON.stringify(hudSettings)); }
// Zsákmánynapló: felül középen, a felső sáv és a figyelmeztető sor alatt
// kis zsákmányrajz a napló sorába: a játékban látható kinézettel, az érc a saját színével
function lootIconFor(message) {
  const m = String(message);
  if (m.includes(rareOre)) return 'xyrium';
  if (/Pyrion/.test(m)) return 'pyrion'; if (/Nebulit/.test(m)) return 'nebulit'; if (/Ferron/.test(m)) return 'ferron';
  if (m.includes(wispName)) return 'lidercfeny';
  return '';
}
function lootCanvas(id) {
  const c = document.createElement('canvas'); c.width = c.height = 36; c.className = 'loot-pic';
  try { drawLoot(c.getContext('2d'), id, 18, 18, 26, 1.2, .7); } catch {}
  return c;
}
// lelőtt szörny / NPC kis rajza a naplóba (a saját hajórajzolóval, típusonként egyszer megrajzolva)
const monsterPics = {};
function monsterIcon(name) {
  const type = Object.keys(models).find(k => models[k].name === name); if (!type || typeof ship !== 'function') return null;
  if (!monsterPics[type]) {
    const size = 30, pic = document.createElement('canvas'); pic.width = pic.height = size * 2;
    const scale = size / (34 * (models[type].size || 1));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, size * 2, size * 2);
    ctx.setTransform(scale, 0, 0, scale, size, size);
    try { ship({type, x:0, y:0, angle:-Math.PI / 2, hp:1, maxHp:1}, true); } catch (e) {}
    ctx.restore(); pic.getContext('2d').drawImage(ctx.canvas, 0, 0, size * 2, size * 2, 0, 0, size * 2, size * 2);
    monsterPics[type] = pic;
  }
  const c = document.createElement('canvas'); c.width = c.height = 60; c.className = 'loot-pic'; c.getContext('2d').drawImage(monsterPics[type], 0, 0); return c;
}
function lootLog(message, lootId) {
  const box = document.getElementById('loot-log'); if (!box || !hudSettings.log || !message) return;
  { // jobb oldalt, a radar alatt (Sanyi kérése); ha nincs radar, a felső sáv alatt
    const sc = document.getElementById('scanner'), r = sc && sc.offsetParent ? sc.getBoundingClientRect() : null, head = document.querySelector('header')?.getBoundingClientRect();
    if (r) { box.style.top = Math.round(r.bottom + 8) + 'px'; box.style.right = Math.round(innerWidth - r.right) + 'px'; box.style.width = Math.round(r.width) + 'px'; }
    else if (head) { box.style.top = Math.round(head.bottom + 8) + 'px'; box.style.right = '12px'; box.style.width = ''; } }
  const line = document.createElement('div');
  const icon = / G$/.test(message) ? 'credits' : message.includes(crystalName) ? 'crystals' : message.includes(wispName) ? 'wisp' : /kulcs/i.test(message) ? 'key' : /tapasztalat|TP\b/.test(message) ? 'xp' : /Ferron|Nebulit|Pyrion|Xyrium|érc/i.test(message) ? 'ore' : '';
  const pic = lootId || lootIconFor(message), bare = message.replace(/^[+−-][\d\s.,]+/, '').trim();
  const item = !pic && typeof itemIconFor === 'function' ? itemIconFor(bare) : null, mon = !pic && !item?.svg ? monsterIcon(bare) : null;
  if (pic && typeof drawLoot === 'function') line.append(lootCanvas(pic));
  else if (item?.svg) line.innerHTML = svgIcon(item.svg);
  else if (mon) line.append(mon);
  else line.innerHTML = icon ? svgIcon(icon) : '';
  const span = document.createElement('span'); span.textContent = message; line.append(span);
  if (message.startsWith('+') || lootId) line.className = 'gain';
  box.append(line); while (box.children.length > 5) box.firstChild.remove();
  setTimeout(() => line.remove(), 4200);
}

// ===== Pilótaképzés (készségfa) – TERV 5/f =====
// 25 saját készség, 3 szín × 3 oszlop. Ár: a DarkOrbit-ár fele (Kredit → G, Seprom → Nexalit, Uridium → Csillagszív).
const skillTone = {blue:'#5aa8ff', purple:'#c77dff', red:'#ff6a5a'};
const steps = (a, n) => Array.from({length:n}, (_, i) => a * (i + 1));
const pilotSkills = [
  {key:'hull1', name:'Páncélzat I', tone:'blue', col:1, values:[3,6], text:'% páncél', cost:[5000,10000], icon:'hull'},
  {key:'repair', name:'Javítómérnök', tone:'blue', col:1, values:[5,10,15,20,30], text:'%-kal többet javít a Javító', cost:steps(5000,5), icon:'repair', max:'kék javítófény'},
  {key:'shieldTech', name:'Pajzstechnika', tone:'blue', col:1, values:[4,8,12,18,25], text:'% pajzs', cost:steps(5000,5), icon:'shield', max:'derengő hatszöges pajzsgömb'},
  {key:'hull2', name:'Páncélzat II', tone:'blue', col:2, values:[8,12,18], text:'% páncél', cost:steps(50000,3), nexalit:steps(50,3), req:{keys:['hull1'], need:2}, icon:'hull'},
  {key:'evade1', name:'Cselezés I', tone:'blue', col:2, values:[2,4], text:'% esély, hogy egy lövés elkerül', cost:steps(50000,2), nexalit:steps(50,2), req:{keys:['repair','shieldTech'], need:2}, icon:'evade'},
  {key:'shieldMech', name:'Pajzsfeszítés', tone:'blue', col:3, values:[2,4,6,8,12], text:'%-kal kevesebb sebzés, amíg van pajzs', cost:steps(500000,5), nexalit:steps(500,5), req:{keys:['hull2'], need:3}, icon:'shield'},
  {key:'evade2', name:'Cselezés II', tone:'blue', col:3, values:[6,8,12], text:'% esély, hogy egy lövés elkerül (kéken villan)', cost:steps(500000,3), nexalit:steps(500,3), req:{keys:['evade1'], need:2}, icon:'evade'},
  {key:'tactics', name:'Harcászat', tone:'purple', col:1, values:[2,4,6,8,12], text:'% tapasztalat szörnyekért', cost:steps(5000,5), icon:'xp'},
  {key:'cargo', name:'Raktérbővítés', tone:'purple', col:1, values:[4,8,12,18,25], text:'% több érc felvételkor', cost:steps(5000,5), icon:'cargo'},
  {key:'luck1', name:'Szerencse I', tone:'purple', col:2, values:[2,4], text:'% több Csillagszív a Fénylládákból', cost:steps(50000,2), nexalit:steps(50,2), req:{keys:['cargo','tactics'], need:2}, icon:'crystals'},
  {key:'honor1', name:'Dicsőség I', tone:'purple', col:2, values:[4,8], text:'% több becsület', cost:steps(50000,2), nexalit:steps(50,2), req:{keys:['tactics','hull1'], need:2}, icon:'honor'},
  {key:'tractor1', name:'Vonónyaláb I', tone:'purple', col:2, values:[1,2,3,4,6], text:'% több G a roncsládákból', cost:steps(50000,5), nexalit:steps(50,5), req:{keys:['cargo'], need:2}, icon:'tractor'},
  {key:'luck2', name:'Szerencse II', tone:'purple', col:3, values:[6,8,12], text:'% több Csillagszív a Fénylládákból', cost:steps(500000,3), nexalit:steps(500,3), req:{keys:['luck1'], need:2}, icon:'crystals'},
  {key:'honor2', name:'Dicsőség II', tone:'purple', col:3, values:[12,18,25], text:'% több becsület', cost:steps(500000,3), nexalit:steps(500,3), req:{keys:['honor1'], need:2}, icon:'honor'},
  {key:'greed', name:'Zsákmányvadász', tone:'purple', col:3, values:[4,8,12,18,25], text:'% több G szörnyekért', cost:steps(500000,5), nexalit:steps(500,5), req:{keys:['tractor1'], need:3}, icon:'credits'},
  {key:'tractor2', name:'Vonónyaláb II', tone:'purple', col:3, values:[2,6,10,15,20], text:'% több minden a Fénylládákból', cost:steps(500000,5), nexalit:steps(500,5), req:{keys:['tractor1'], need:5}, icon:'tractor'},
  {key:'blast1', name:'Robbantás I', tone:'red', col:1, values:[7,14], text:'% aknasebzés', cost:[5000,10000], icon:'mine'},
  {key:'explosive', name:'Robbanóanyag', tone:'red', col:1, values:[4,8,12,18,25], text:'% aknasugár', cost:steps(5000,5), icon:'burst'},
  {key:'seeker', name:'Hőkövetés', tone:'red', col:1, values:[2,4,6,10,15], text:'% rakéta-hatótáv', cost:steps(5000,5), icon:'rocket'},
  {key:'fusion', name:'Rakétafúzió', tone:'red', col:2, values:[2,4,6,8,15], text:'% rakétasebzés', cost:steps(50000,5), nexalit:steps(50,5), req:{keys:['seeker'], need:2}, icon:'rocket', max:'lángoló rakéta'},
  {key:'hunter1', name:'Fejvadász I', tone:'red', col:2, values:[2,4], text:'% lézersebzés pilóták ellen', cost:steps(50000,2), nexalit:steps(50,2), req:{keys:['seeker','blast1'], need:2}, icon:'target'},
  {key:'alien', name:'Szörnyvadász', tone:'red', col:2, values:[2,4,6,8,12], text:'% lézersebzés szörnyek ellen', cost:steps(50000,5), nexalit:steps(50,5), req:{keys:['explosive','blast1'], need:2}, icon:'alien'},
  {key:'blast2', name:'Robbantás II', tone:'red', col:3, values:[21,28,50], text:'% aknasebzés', cost:steps(500000,3), nexalit:steps(500,3), req:{keys:['blast1'], need:2}, icon:'mine', max:'nagyobb robbanás'},
  {key:'hunter2', name:'Fejvadász II', tone:'red', col:3, values:[6,8,12], text:'% lézersebzés pilóták ellen', cost:steps(500000,3), nexalit:steps(500,3), req:{keys:['hunter1'], need:2}, icon:'target'},
  {key:'optics', name:'Célzóoptika', tone:'red', col:3, values:[2,4,6,8,10], text:'% esély kritikus (dupla) találatra', cost:steps(500000,5), nexalit:steps(500,5), req:{keys:['alien','fusion'], need:3}, icon:'optics'}
];
Object.assign(icons, {
  hull: '<path d="M5 3h14v9q0 7-7 10-7-3-7-10z" fill="#5aa8ff55" stroke="#bfe0ff" stroke-width="1.6"/><path d="M8 8h8M8 12h8" stroke="#bfe0ff" stroke-width="1.6"/>',
  shield: '<path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5z" fill="#ffffff22" stroke="#dff2ff" stroke-width="1.6"/><path d="M8.5 11.5l2.5 2.5 4.5-5" stroke="#dff2ff" stroke-width="2" fill="none"/>',
  evade: '<path d="M3 18l5-6 4 4 7-10" stroke="#9fd8ff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 5h5v5" stroke="#9fd8ff" stroke-width="2.4" fill="none"/>',
  cargo: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z" fill="#c77dff33" stroke="#e6c8ff" stroke-width="1.5"/><path d="M3 7l9 4 9-4M12 11v10" stroke="#e6c8ff" stroke-width="1.5" fill="none"/>',
  honor: '<circle cx="12" cy="14" r="6" fill="#ffd23c" stroke="#8a6200" stroke-width="1"/><path d="M8 2l4 6 4-6" stroke="#c77dff" stroke-width="3" fill="none"/><path d="M12 10.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#8a6200"/>',
  tractor: '<path d="M6 3v9a6 6 0 0 0 12 0V3h-4v9a2 2 0 0 1-4 0V3z" fill="#c77dff" stroke="#f0e0ff" stroke-width="1"/><path d="M6 6h4M14 6h4" stroke="#fff" stroke-width="1.6"/>',
  burst: '<path d="M12 2l2 6 6-3-3 6 6 2-6 2 3 6-6-3-2 6-2-6-6 3 3-6-6-2 6-2-3-6 6 3z" fill="#ffb347" stroke="#ff6a3a" stroke-width="1"/>',
  target: '<circle cx="12" cy="12" r="8" fill="none" stroke="#ff8a7a" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#ff5a4a"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="#ff8a7a" stroke-width="2"/>',
  alien: '<path d="M4 14c0-6 3.5-10 8-10s8 4 8 10c0 4-3 6-8 6s-8-2-8-6z" fill="#6fd36f" stroke="#c8ffc8" stroke-width="1.2"/><circle cx="9" cy="12" r="2" fill="#102010"/><circle cx="15" cy="12" r="2" fill="#102010"/>',
  optics: '<circle cx="12" cy="12" r="9" fill="none" stroke="#6fb8ff" stroke-width="1.8"/><path d="M3 12q9-8 18 0-9 8-18 0z" fill="#6fb8ff44" stroke="#bfe0ff" stroke-width="1.2"/><circle cx="12" cy="12" r="2.6" fill="#ff5a4a"/>'
});
const logbookSteps = [30,33,36,40,44,48,53,58,64,71,78,86,94,104,114,125,138,152,167,183,202,222,244,269,295,325,358,393,433,476,523,576,633,697,766,843,927,1020,1122,1234,1358,1494,1643,1807,1988,2187,2405,2646,2911,3202];
const logbookName = 'Fedélzeti napló', maxPilotPoints = 50, logbookPrice = 150; // 1 napló = 150 Csillagszív (a DarkOrbit-ár fele)
function skillLevel(key) { return profile.skills?.[key] || 0; }
function skillBonus(key) { const s = pilotSkills.find(entry => entry.key === key), level = skillLevel(key); return level ? s.values[level - 1] / 100 : 0; }
function skillMaxed(key) { const s = pilotSkills.find(entry => entry.key === key); return skillLevel(key) >= s.values.length; }
function spentPilotPoints() { return pilotSkills.reduce((sum, s) => sum + skillLevel(s.key), 0); }
function freePilotPoints() { return (profile.pilotPoints || 0) - spentPilotPoints(); }
function nextPointLogs() { return logbookSteps[profile.pilotPoints || 0]; }
function skillUnlocked(s) { return !s.req || s.req.keys.some(key => skillLevel(key) >= s.req.need); }
function maxHp() { return Math.round(models[hull]['hp'] * (1 + skillBonus('hull1') + skillBonus('hull2')) * formation().hp * (1 + launcherBonus('hp'))); }
function luckyRound(x) { return Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); }
function dropLogbook(chance) {
  if ((profile.pilotPoints || 0) >= maxPilotPoints || Math.random() >= chance) return;
  profile.logbooks = (profile.logbooks || 0) + 1;
  notify('+1 ' + logbookName);
}
function upgradeSkill(s) {
  const level = skillLevel(s.key);
  if (level >= s.values.length) return 'Ez a készség már a legmagasabb fokon van';
  if (!skillUnlocked(s)) return 'Előbb ' + s.req.need + ' pont kell ebben: ' + s.req.keys.map(key => pilotSkills.find(e => e.key === key).name).join(' vagy ');
  if (freePilotPoints() < 1) return 'Nincs szabad pilótapontod';
  const cost = s.cost[level], nex = s.nexalit?.[level] || 0;
  if (profile.credits < cost) return 'Kevés a G: ' + fmt(cost) + ' G kell';
  if ((profile.hardAlloy || 0) < nex) return 'Kevés a Nexalit: ' + nex + ' kell, ' + (profile.hardAlloy || 0) + ' van · a Műhelyben készül (2 Ferrolit + 2 Pyronit + 1 ' + rareOre + ')';
  profile.credits -= cost; profile.hardAlloy -= nex;
  profile.skills = {...profile.skills, [s.key]: level + 1};
  saveProfile();
  return s.name + ' · ' + (level + 1) + '. fok';
}
let skillMsg = null; // az utolsó kattintás eredménye a lapon belül is látszik (a felső üzenet a lap mögé eshet)
function buildSkillTree(content, text, redraw) {
  const points = profile.pilotPoints || 0, need = nextPointLogs(), logs = profile.logbooks || 0;
  if (skillMsg) { const m = document.createElement('p'); m.className = 'skill-msg' + (skillMsg.ok ? ' ok' : ''); m.textContent = (skillMsg.ok ? '✓ ' : '⚠ ') + skillMsg.text; content.append(m); skillMsg = null; }
  { const m = document.createElement('p'); m.className = 'skill-tip'; m.textContent = 'Nálad: ' + fmt(profile.credits) + ' G · ' + fmt(profile.hardAlloy || 0) + ' Nexalit. A 2. körtől minden fok Nexalitba is kerül (Műhely: 2 Ferrolit + 2 Pyronit + 1 ' + rareOre + ').'; content.append(m); }
  const head = document.createElement('section'); head.className = 'skill-head';
  text(head, 'p', logbookName + ': ' + fmt(logs) + (need ? ' / ' + fmt(need) : '') + ' · Pilótapont: ' + freePilotPoints() + ' szabad · ' + points + ' / ' + maxPilotPoints + ' megszerezve');
  const row = document.createElement('div'); row.className = 'skill-actions'; head.append(row);
  const action = (label, enabled, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !enabled; b.addEventListener('click', () => { notify(run()); redraw(); }); row.append(b); };
  if (need) {
    action('Napló beváltása pilótapontra', logs >= need, () => { profile.logbooks -= need; profile.pilotPoints = points + 1; saveProfile(); return 'Új pilótapont · ' + (points + 1) + '. pont'; });
    const missing = Math.max(0, need - logs), price = missing * logbookPrice;
    action('Pont vásárlása: ' + fmt(price) + ' ' + crystalName, missing > 0 && profile.crystals >= price, () => { profile.crystals -= price; profile.logbooks = logs - (need - missing); profile.pilotPoints = points + 1; saveProfile(); return 'Új pilótapont · ' + (points + 1) + '. pont (' + fmt(price) + ' ' + crystalName + ')'; });
  }
  const respec = 500 * 2 ** (profile.respecs || 0);
  action('Újraosztás: ' + fmt(respec) + ' ' + crystalName, spentPilotPoints() > 0 && profile.crystals >= respec, () => { profile.crystals -= respec; profile.respecs = (profile.respecs || 0) + 1; profile.skills = {}; saveProfile(); return 'A pontok visszakerültek, oszd el őket újra'; });
  content.append(head);
  const tree = document.createElement('div'); tree.className = 'skill-tree';
  for (const col of [1, 2, 3]) {
    const column = document.createElement('div'); column.className = 'skill-col';
    text(column, 'h4', col + '. kör');
    for (const tone of ['blue', 'purple', 'red']) {
      const line = document.createElement('div'); line.className = 'skill-row';
      for (const s of pilotSkills.filter(entry => entry.col === col && entry.tone === tone)) {
        const level = skillLevel(s.key), open = skillUnlocked(s), full = level >= s.values.length;
        const card = document.createElement('button'); card.type = 'button';
        card.className = 'skill-card' + (open ? '' : ' locked') + (full ? ' full' : '');
        card.style.setProperty('--tone', skillTone[tone]);
        card.innerHTML = '<i>' + svgIcon(s.icon) + '</i>';
        text(card, 'b', s.name); text(card, 'em', level + '/' + s.values.length);
        const now = level ? '+' + s.values[level - 1] + s.text : 'még nincs';
        const next = full ? 'legmagasabb fok' + (s.max ? ' · ' + s.max : '') : 'következő: +' + s.values[level] + s.text + ' · ' + fmt(s.cost[level]) + ' G' + (s.nexalit ? ' + ' + s.nexalit[level] + ' Nexalit' : '') + ' + 1 pont';
        const lock = open ? '' : ' · Feltétel: ' + s.req.need + ' pont ebben: ' + s.req.keys.map(key => pilotSkills.find(e => e.key === key).name).join(' vagy ');
        card.title = s.name + ' · most: ' + now + ' · ' + next + lock;
        text(card, 'small', full ? 'MAX' : fmt(s.cost[level]) + ' G' + (s.nexalit ? ' · ' + s.nexalit[level] + ' Nexalit' : ''));
        infoDot(card, s.icon, s.name, [['Szint', level + ' / ' + s.values.length], ['Most', now], ['Következő', full ? 'legmagasabb fok' : '+' + s.values[level] + s.text], ['Ár', full ? '–' : fmt(s.cost[level]) + ' G' + (s.nexalit ? ' + ' + s.nexalit[level] + ' Nexalit' : '') + ' + 1 pilótapont'], ...(s.max ? [['Maximumon', s.max]] : []), ...(open ? [] : [['Feltétel', s.req.need + ' pont ebben: ' + s.req.keys.map(key => pilotSkills.find(e => e.key === key).name).join(' vagy ')]])]);
        const lacks = !full && (profile.credits < s.cost[level] || (profile.hardAlloy || 0) < (s.nexalit?.[level] || 0));
        if (lacks && open) card.classList.add('skill-poor');
        card.addEventListener('click', () => { const msg = upgradeSkill(s); skillMsg = {text:msg, ok:skillLevel(s.key) > level}; notify(msg); redraw(); });
        line.append(card);
      }
      column.append(line);
    }
    tree.append(column);
  }
  content.append(tree);
  text(content, 'p', 'Az i gombbal látod egy készség részleteit. A 2. kör egy 1. körös, a 3. kör egy 2. körös készség pontjaitól nyílik. ' + logbookName + ' szörnyből (3%), ellenséges pilótából (10%) és Fénylládából (2%) esik.').className = 'skill-tip';
  text(content, 'p', 'Ajánlott sorrend: Páncélzat I → Javítómérnök → Pajzstechnika → Cselezés I → Páncélzat II → Pajzsfeszítés → Cselezés II → Hőkövetés → Rakétafúzió → Fejvadász I–II → Szörnyvadász → Célzóoptika → Harcászat → Dicsőség I–II.').className = 'skill-tip';
}
function slotAction(index) { return index === 20 ? 'fire' : index === 21 ? 'stop' : profile.slots[index]; } // 20 = Tűz, 21 = Állj: külön, a sorok előtt
function slotKey(index) { return index === 20 ? 'Space' : index > 20 ? '' : index < 10 ? String((index + 1) % 10) : 'F' + (index - 9); } // felső sor 1–0, alsó sor F1–F10
// Ércek, finomítás, ritka fizetőeszköz
const oreNames = ['Ferron','Nebulit','Pyrion'];
// Anyagszínek (érc a földön, útmutató, rakomány)
const materialColors = {ore0:'#5aa8ff', ore1:'#b07cff', ore2:'#ff5a4a', xenit:'#4dff88', dust:'#ffe08a', alloy:'#8fd8ff', glowstone:'#ff9a3c', hardAlloy:'#ffd23c', starSteel:'#f2e8ff', crystals:'#ff7fd0'};
const orePrices = [5,8,13];
// Kereskedő: az ár a becsülettel nő, legfeljebb a duplájáig (a DarkOrbit-képlet fele)
const oreHonorStep = [100000,66666,40000];
function orePrice(index) { return Math.min(orePrices[index]*2, orePrices[index] + Math.max(0, profile.honor||0)/oreHonorStep[index]); }
const rareOre = 'Xyrium';
const coinName='Napérme'; // Sanyi 2026-12-25, előtte Galaktikus érme; a képernyőn a G helyén a képe látszik (ermek.js) · csak a Védőr-rend veri, napenergiát zár magába
const crystalName = 'Csillagszív';
const dustName = 'Lumenpor';
// Finomítási lánc: ércek → Ferrolit / Pyronit → Nexalit → Solarium, plusz hadianyag-gyártás
const materialNames = {alloy:'Ferrolit', glowstone:'Pyronit', hardAlloy:'Nexalit', starSteel:'Solarium'};
function have(key) {
  if (key==='ore0') return profile.minerals[0]; if (key==='ore1') return profile.minerals[1]; if (key==='ore2') return profile.minerals[2];
  if (key==='xenit') return profile.xenit; if (key==='dust') return profile.dust; if (key==='crystals') return profile.crystals;
  return profile[key];
}
function take(key, amount) {
  if (key.startsWith('ore')) profile.minerals[+key[3]]-=amount;
  else profile[key]-=amount;
}
const ingredientNames = {ore0:'Ferron', ore1:'Nebulit', ore2:'Pyrion', xenit:rareOre, dust:dustName, crystals:crystalName, ...materialNames};
function recipe(key, name, tier, cost, yieldAmount=1, stockKey=null) {
  return {key, name, tier, cost, yieldAmount, stockKey,
    need: Object.entries(cost).map(([k,n])=>n+' '+ingredientNames[k]).join(', '),
    can:()=>Object.entries(cost).every(([k,n])=>have(k)>=n),
    pay:()=>Object.entries(cost).forEach(([k,n])=>take(k,n))};
}
const refineRecipes = [
  recipe('alloy','Ferrolit','Finomított',{ore0:4, ore1:2}),
  recipe('glowstone','Pyronit','Finomított',{ore2:4, ore1:2}),
  recipe('hardAlloy','Nexalit','Fejlett',{alloy:2, glowstone:2, xenit:1}),
  recipe('starSteel','Solarium','Fejlett erősítőanyag',{hardAlloy:2, dust:3, crystals:50})
];
const munitionRecipes = [
  recipe('pulse','Kettős cella','Hadianyag',{glowstone:2},30,'pulse'),
  recipe('x3','Hármas cella','Hadianyag',{glowstone:3, alloy:2},30,'x3'),
  recipe('ion','Pajzsszívó cella','Hadianyag',{alloy:1, glowstone:1},24,'ion'),
  recipe('rocket','Rakéta','Hadianyag',{alloy:2, glowstone:1},6,'rocket'),
  recipe('repair','Javító I','Hadianyag',{alloy:2, dust:1},3,'repair')
];
const upgradeTiers = [
  {material:'alloy', name:'Ferrolit', label:'I. fokozat'},
  {material:'hardAlloy', name:'Nexalit', label:'II. fokozat'},
  {material:'starSteel', name:'Solarium', label:'III. fokozat'}
];
const maxUpgrade = 9;
// ===== Darabonkénti fejlesztés (Sanyi 2026-12-20, a fő prototípus Műhely › Fejlesztés füle szerint) =====
// Minden lézer, pajzsgenerátor, rakétavető és páncélmodul darab külön fejleszthető 1–16. fokig, fokonként +1%
// (lézer: sebzés, generátor: pajzs, rakétavető: rakétasebzés, páncélmodul: védelem). Ár: 1–4. fok Pyronit (lézer, rakétavető)
// vagy Ferrolit, 5–8. Nexalit, 9–16. Solarium, mellé fokonként 25 000 G. A darabokat a játék darabszámként tartja,
// ezért a beszerelt darabok mindig a legjobban fejlesztettek: a fejlesztés nem vész el, bárhová teszed.
const pieceMax = 16;
function pieceCount(b) {
  if (b[0] === 'L') { const [lv, f] = b.slice(1).split('_').map(Number); return (profile.launcher === lv && launcherTier() === f ? 1 : 0) + (profile.spareLaunchers || []).filter(([a, c]) => a === lv && (c || 1) === f).length; }
  if (b[0] === 'A') return armorState().mods[+b.slice(1)] || 0;
  return profile.items?.[b] || 0;
}
function pieceLevels(b) { const n = pieceCount(b), a = profile.upl?.[b] || []; return Array.from({length:n}, (_, i) => a[i] || 0); }
function pieceTaker() { const used = {}, levels = {}; return b => { const L = levels[b] ||= pieceLevels(b).sort((x, y) => y - x), i = used[b] = used[b] || 0; used[b]++; return 1 + (L[i] || 0) / 100; }; }
function pieceBest(b) { return 1 + Math.max(0, ...pieceLevels(b)) / 100; }
function pieceCost(kind, lv) { const f = lv + 1; if (f > pieceMax) return null; return {m:f <= 4 ? (kind === 'laser' || kind === 'pod' ? 'glowstone' : 'alloy') : f <= 8 ? 'hardAlloy' : 'starSteel', a:f <= 4 ? f * 3 : f <= 8 ? (f - 4) * 2 : f - 8, g:f * 25000}; }
function upgradeCost(level, key) {
  let tier = upgradeTiers[Math.floor(level/3)];
  if (tier && tier.material==='alloy' && key==='laser') tier = {material:'glowstone', name:'Pyronit', label:tier.label};
  return tier && {...tier, amount: level%3 + 1};
}
const crystalMarket = [
  ['pulse',100,25,'Kettős cella'],['x3',100,50,'Hármas cella'],['x6',100,250,'Viharcella'],['ion',100,50,'Pajzsszívó cella'],['xa',100,25,'Szörnyölő cella'],['pvp',100,500,'Vadászcella (pilóták ellen 5×)'],['rocket3',10,25,'Rakéta III'],['rocket4',10,35,'Rakéta IV'],['hstrm',10,125,'Jégeső'],['ubr',10,150,'Szörnyirtó'],['sar2',10,100,'Pajzsszívó sorozat II'],['obr',10,175,'Pilótavadász sorozat'],['cbr',10,200,'Viharszívó sorozat'],['mpierce',4,300,'Páncéltörő akna'],['mshield',4,300,'Pajzsbontó akna'],['mslow',4,100,'Lassító akna'],['mreveal',4,300,'Felfedő akna'],['emp',1,250,'Zavaró impulzus'],['fws',1,10,'Kis tűzijáték'],['fwm',1,10,'Közepes tűzijáték'],['fwl',1,10,'Nagy tűzijáték'],['rslow',1,250,'Lassító rakéta'],['rblind',1,50,'Vakító rakéta'],['rfreeze',1,150,'Fagyasztó rakéta'],['rpierce',1,125,'Páncéltörő rakéta'],['mine',4,200,'Akna'],['xenit',1,250,rareOre],
  ['pirateKey',1,750,'Kalózkulcs'],['starKey',1,2500,'Csillagkulcs'],['bossKey',1,2500,'Bosskulcs']
];
// Ölésenkénti jutalom: [G, Csillagszív] (a tört Csillagszív esélyt jelent)
// A DarkOrbit-jutalmak fele (Streuner, Lordakia, Saimon, Mordon, Devolarium, Sibelon, Kristallin, Cubikon, kalózok…)
const killRewards = {...Object.fromEntries(['tok','jeg','tojas','nap','arny','sziv','sakura','mely','denever','fenyo','csillag','skarabeusz'].flatMap(g => [[`ev_${g}1`,[3000,3]],[`ev_${g}2`,[12000,8]],[`ev_${g}3`,[60000,20]],[`ev_${g}4`,[400000,60]]])), ollos:[500,1], villa:[900,2], porolyfej:[20000,12], erod:[80000,24], gyurus:[400000,48], korona:[800000,80], ikermotor:[700,1.5], jegpenge:[1200,2], teherhordo:[4000,2], hamupok:[3200,4], leviathanSpawn:[3000,3], gnat:[200,.5], needle:[200,.5], ember:[400,1], wraith:[400,1], lance:[400,1], scrap:[800,2], ram:[600,1], hive:[12800,16], ravager:[51200,16],
  slime:[400,1], blot:[800,2], swampbeast:[3200,4], leech:[25600,8], whalet:[6400,6], capa:[6400,6], spacewhale:[51200,16], slimequeen:[102400,32],
  crystalspider:[6400,8], crystalmother:[204800,64], hivewarden:[6400,8], cubehive:[819200,512],
  marauder:[12500,10], raider:[45000,12], plunderer:[62500,22], annihilator:[125000,32], warlord:[580000,58]};
for (const r of newMonsters) killRewards[r[0]] = [r[13], r[14]];
function killReward(target, enemyPilot) {
  if (enemyPilot) return target.heavy ? [2000,4] : [1000,2];
  const [coins, stars] = killRewards[target.type] || (target.heavy ? [3200,4] : [200,.5]);
  const rank = target.rank || 1;
  return [coins*rank, stars>=1 ? stars*rank : rank>1 ? rank/2 : stars];
}
function gainCrystals(amount, reason) {
  profile.crystals += amount;
  notify('+'+fmt(amount)+' '+crystalName+' · '+reason);
}
const profileKey = 'viharfal-profile-v1' + (document.documentElement.dataset.pilot ? ':' + document.documentElement.dataset.pilot : '');
function loadProfile() {
  const base = {start0:true, faction:0, factionChosen:false, experience:0, credits:10000, econ2:true, minerals:[0,0,0], alloy:0, glowstone:0, dust:0, xenit:0, gateEnergy:0, keys:{pirateKey:0, starKey:0, bossKey:0}, launcher:0, mats:{}, parts:{}, gateParts:0, mapParts:0, gatesBuilt:{}, gatesDone:{}, cpu:{}, cpuOff:{}, items:{}, equip:{}, gearStart:false, skills:{}, logbooks:0, pilotPoints:0, respecs:0, hardAlloy:0, starSteel:0, crystals:0, ships:['szikra'], hull:'szikra', laser:0, shield:0, boxes:0, honor:0, pilotKills:0, allyKills:0,
    rewards:[], stock:{...startingStock}, slots:['laser','rocket','mine','repair','boost','bomb',...Array(14).fill('')], bar2:true, bar3:true, gear10:true, zero1:true, bar4:true};
  try {
    const saved = JSON.parse(localStorage.getItem(profileKey));
    // Sanyi 2026-12-24: „legyen minden 0-ról ismét”. A régi mentés egyszer félrekerül (…-regi), és új pilóta indul.
    if (saved && !saved.zero1) {
      if (!localStorage.getItem(profileKey + '-regi')) localStorage.setItem(profileKey + '-regi', JSON.stringify(saved));
      return {...base, storySeen:saved.storySeen};
    }
    if (saved && factions[saved.faction]) {
      const merged = {...base,...saved,stock:{...base.stock,...saved.stock},keys:{...base.keys,...saved.keys}};
      merged.slots = [...(saved.slots || base.slots), ...Array(20).fill('')].slice(0, 20); // két gyorssáv-lap
      // Új gyorssáv (Sanyi vázlata): 1 Tűz, 2 Állj, 3 lőszerválasztó, 4 rakétaválasztó, a többi szabad.
      // Régi mentésnél a lőszerek és rakéták a választókba kerülnek, a többi eszköz a szabad helyekre.
      if (!saved.bar2) {
        const fixed = ['fire','stop','ammoPick','rocketPick'], ammoLike = ['laser','pulse','x3','x4','x6','ion','xa','pvp','heal'];
        const rocketLike = a => /^rocket/.test(a) || ['rslow','rblind','rfreeze','rpierce','eco','hstrm','ubr','sar1','sar2','obr','cbr'].includes(a);
        const rest = [...new Set(merged.slots.filter(a => a && !ammoLike.includes(a) && !rocketLike(a) && !fixed.includes(a)))];
        merged.slots = [...fixed, ...rest, ...Array(20).fill('')].slice(0, 20); merged.bar2 = true;
      }
      // Sanyi 2026-12-24: a Tűz és az Állj külön áll a két sor előtt, mind a 20 hely szabad. Régi mentésnél a felső sor kettővel balra csúszik.
      if (!saved.bar3) {
        merged.slots.splice(0, 4, 'fire', 'stop', 'ammoPick', 'rocketPick');
        merged.slots = [...merged.slots.slice(2, 10), '', '', ...merged.slots.slice(10)]; merged.bar3 = true;
      }
      // Sanyi 2026-12-24: a sávra a felső választóból húzod le, ami kell; a demó megkezdett mentéseiben a két régi lenyíló választó helyére igazi eszköz kerül
      if (document.documentElement.dataset.pilot === 'vendeg' && !saved.bar4) {
        for (const [pick, item] of [['ammoPick', 'laser'], ['rocketPick', 'rocket']]) { const i = merged.slots.indexOf(pick); if (i >= 0) merged.slots[i] = merged.slots.includes(item) ? '' : item; }
        merged.bar4 = true;
      }
      // Régi mentés átváltása az új árskálára: G ×10, Csillagszív ×70 (a Titán 350 → 25 000 aránya)
      if (!saved.econ2) { merged.credits = Math.round(merged.credits*10); merged.crystals = Math.round(merged.crystals*70); merged.econ2 = true; }
      // 10 konfiguráció (Sanyi kérése): egyszerre csak a használt hajón van felszerelés. Régi mentésnél
      // egyszer minden hajóról minden felszerelés lekerül, és szabadon a Raktárban marad.
      if (!saved.gear10) {
        if (saved.gearStart) merged.gearResetNote = true;
        delete merged.equip; delete merged.equip2; merged.loadouts = []; merged.config = 1; merged.gear10 = true;
      }
      // Sanyi 2026-12-20: mindenki a 0. hajóval, a Szikrával kezd. A régi ingyenes kezdőhajók (Fecske, Viharszárny, Bástya) egyszer kikerülnek.
      if (!saved.start0) {
        merged.ships = ['szikra', ...(merged.ships || []).filter(k => !['swift', 'sail', 'forge', 'szikra'].includes(k))];
        if (!merged.ships.includes(merged.hull)) merged.hull = 'szikra';
        merged.start0 = true;
      }
      return merged;
    }
  } catch {}
  return base;
}
const profile = loadProfile();

// ===== Rakéták és rakétavető (TERV 5/g) – a DarkOrbit-sebzések 1/200-a =====
const rocketTypes = {
  rocket:{name:'Rakéta I', dmg:5, color:'#ffb566'},
  rocket2:{name:'Rakéta II', dmg:10, color:'#ffd27a'},
  rocket3:{name:'Rakéta III', dmg:20, color:'#ff8a4a'},
  rocket4:{name:'Rakéta IV', dmg:30, range:1.25, color:'#ff5a3a'},
  rslow:{name:'Lassító rakéta', dmg:2, effect:'slow', cool:60, color:'#7fd0ff', text:'5 mp-ig 30%-kal lassabb'},
  rblind:{name:'Vakító rakéta', dmg:2, effect:'blind', cool:30, color:'#f0f0ff', text:'5 mp-ig 40%-ban mellélő'},
  rfreeze:{name:'Fagyasztó rakéta', dmg:2, effect:'freeze', cool:120, color:'#bff4ff', text:'2 mp-re megáll'},
  rpierce:{name:'Páncéltörő rakéta', dmg:36, pierce:true, cool:10, color:'#ff4ad0', text:'átüti a pajzsot'}
};
const salvoTypes = {
  eco:{name:'Sorozatrakéta', dmg:10, color:'#ffc06a'},
  hstrm:{name:'Jégeső', dmg:20, color:'#e8ff6a'},
  ubr:{name:'Szörnyirtó', dmg:20, alien:37.5, color:'#ff5a5a'},
  sar1:{name:'Pajzsszívó sorozat I', drain:5, color:'#5ff6f0'},
  sar2:{name:'Pajzsszívó sorozat II', drain:20, color:'#5ff6f0'},
  // DarkOrbit-minta (OBR-100, CBR), saját nevekkel, a sebzés itt is 1/200
  obr:{name:'Pilótavadász sorozat', dmg:30, pvp:45, hit:.9, color:'#ff8ad8', text:'pilóták ellen erősebb, 90% találat'},
  cbr:{name:'Viharszívó sorozat', dmg:15, leech:15, color:'#9a8aff', text:'sebez, és ugyanannyi pajzsot szív el'}
};
// Rakétavetők. 3–4: különleges vetők (DarkOrbit-minta: Hydra, Triskelion), összeszereléssel,
// saját nevekkel. Bónuszok: rdmg = rakétasebzés, hp = élet, shield = pajzs, dmg = lézersebzés, acool = képesség-töltés rövidebb, alien = szörnyek ellen
const launchers = [null, {name:'Rakétavető I', size:3, price:250000}, {name:'Rakétavető II', size:5, crystals:7500},
  {name:'Sárkányvető', size:5, rdmg:.095, hp:.3, shield:.25},
  {name:'Hármas örvény', size:3, rdmg:.38, acool:.25},
  // Sanyi 2026-12-25: a 3 prémium (Ft) készlet vetői, arany fokozaton, a saját rakétájukkal
  {name:'Lángzápor', size:5, rdmg:.12, prem:'napvihar_pod', rocket:'napvihar_rocket'}, {name:'Bástyasor', size:5, shield:.2, prem:'orbastya_pod', rocket:'orbastya_rocket'}, {name:'Csillagraj', size:3, cool:.15, prem:'sarkifeny_pod', rocket:'sarkifeny_rocket'}];
// A boltban kapható 6 vető: [fajta, fokozat]. I–II: 3 rakéta egyszerre, III–VI: 5. A régi mentések más párosai is működnek.
const launcherRow = [[1, 1], [1, 2], [2, 3], [2, 4], [2, 5], [2, 6]];
function launcherName(level, f) {
  f = f || 1; const l = launchers[level]; if (!l) return 'nincs'; if (l.prem) return l.name; if (level > 2) return l.name + ' · ' + tierNames[f - 1];
  return 'Rakétavető ' + ['I', 'II', 'III', 'IV', 'V', 'VI'][f - 1] + (launcherRow.some(([a, b]) => a === level && b === f) ? '' : ' (' + l.size + ' rakétás)');
}
function launcherBonus(k) { return launchers[profile?.launcher]?.[k] || 0; }
function launcherTier() { return Math.max(1, Math.min(6, profile?.launcherF || 1)); }
function launcherIconName() { return 'launcher' + (profile.launcher || 1) + (launcherTier() > 1 ? '_f' + launcherTier() : ''); }
function launcherText(l) {
  const t = [];
  if (l.rdmg) t.push('+' + String(Math.round(l.rdmg * 1000) / 10).replace('.', ',') + '% rakétasebzés');
  if (l.hp) t.push('+' + Math.round(l.hp * 100) + '% élet');
  if (l.shield) t.push('+' + Math.round(l.shield * 100) + '% pajzs');
  if (l.dmg) t.push('+' + Math.round(l.dmg * 100) + '% lézersebzés');
  if (l.acool) t.push(Math.round(l.acool * 100) + '%-kal gyorsabban töltő képesség');
  if (l.cool) t.push(Math.round(l.cool * 100) + '%-kal rövidebb újratöltés');
  if (l.alien) t.push('sorozatai szörnyek ellen ' + l.alien + '×');
  return t.join(', ') || 'nincs bónusz';
}
const salvoCool = 5;
let rocketReady = {};
const rocketIcon = fin => icons.rocket.split('#ff7a4a').join(fin);
const salvoIcon = fin => '<g transform="translate(-4 4) scale(.66)">' + rocketIcon(fin) + '</g><g transform="translate(8 4) scale(.66)">' + rocketIcon(fin) + '</g><g transform="translate(2 -2) scale(.66)">' + rocketIcon(fin) + '</g>';
for (const [key, r] of Object.entries(rocketTypes)) if (key !== 'rocket') icons[key] = rocketIcon(r.color);
for (const [key, r] of Object.entries(salvoTypes)) icons[key] = salvoIcon(r.color);
// a tárikon (salvoMagIcon) később van megadva; amint létezik, felülírja ezt
function ensureSlot(action) {
  if (profile.slots.includes(action)) return;
  const free = profile.slots.indexOf('');
  if (free >= 0) { profile.slots[free] = action; refreshSlots?.(); }
}
// ===== Élet- és pajzstöltők (Sanyi 2026-12-24; Codex-képek: docs/PremiumMuhely). Az I. fokozat fix, a II. és a III. százalékos, legalább min; ezek egymásra is várnak =====
const fixItems = {
  repair:{what:'hp', flat:30}, repair2:{what:'hp', pct:.15, min:60, cool:8}, repair3:{what:'hp', pct:.3, min:120, cool:15},
  shieldup1:{what:'shield', flat:30}, shieldup2:{what:'shield', pct:.15, min:60, cool:8}, shieldup3:{what:'shield', pct:.3, min:120, cool:15}
};
const fixReady = {hp:{at:0, cool:1}, shield:{at:0, cool:1}};
function fixAmount(action, max) { const f = fixItems[action]; return f.flat || Math.max(f.min, max * f.pct); }
function fixWait(action) { const f = fixItems[action], r = fixReady[f.what], left = r.at - elapsed; return !f.cool || left <= 0 || left > r.cool ? 0 : left; } // új bevetésnél az óra nulláról indul
function fixText(action) { const f = fixItems[action], w = f.what === 'hp' ? 'élet' : 'pajzs'; return f.flat ? '+' + f.flat + ' ' + w : '+' + f.pct * 100 + '% ' + w + ', legalább ' + f.min; }
function useFix(action) { // igaz, ha elhasználta
  const f = fixItems[action], hp = f.what === 'hp', max = hp ? maxHp() : shieldCapacity(), was = player[f.what], wait = fixWait(action);
  if (was >= max) { notify(hp ? 'Tele az életed' : max ? 'Tele a pajzsod' : 'Ezen a hajón nincs pajzs'); return false; }
  if (wait > 0) { notify((hp ? 'A Javító' : 'A Pajzstöltő') + ' még tölt · ' + Math.ceil(wait) + ' mp'); return false; }
  player[f.what] = Math.min(max, was + fixAmount(action, max) * (hp ? (1 + skillBonus('repair')) * echoMul('repair') : 1));
  if (f.cool) fixReady[f.what] = {at:elapsed + f.cool, cool:f.cool};
  snd('javit');
  if (hp) { repairNote(player.hp - was); if (skillMaxed('repair')) burst(player.x, player.y, '#6fb8ff', 22); }
  else { burst(player.x, player.y, '#4fd8ff', 24); repairFx.floats.push({dx:0, dy:-16, age:0, text:'+' + Math.round(player.shield - was), big:true, color:'#7fe4ff'}); }
  jelLok(player, f.what); // hatszögletű hullám bentről kifelé (pajzsjel.js)
  return true;
}
// Automata javító processzor (Sanyi 2026-12-26: „akkor nem kellene nyomkodnom”): a beállított határ alatt magától elhasznál egyet a készletből,
// a legerősebbel kezdi, betartja a várakozást; az I. csak akkor megy, ha a II. és a III. elfogyott. Az anyahajónál nem pazarol, ott úgyis töltődsz
const autoFix = {var:0, szolt:{hp:false, shield:false}};
function autoFixHatar(what) { return hudSettings.autofix?.[what] ?? (what === 'hp' ? 50 : 40); }
function autoFixStep(dt) {
  autoFix.var = Math.max(0, autoFix.var - dt); if (autoFix.var > 0 || !(player.hp > 0) || !cpuOn('autoFix') || canRefit()) return;
  for (const what of ['hp', 'shield']) {
    const max = what === 'hp' ? maxHp() : shieldCapacity(); if (!(max > 0) || player[what] >= max * autoFixHatar(what) / 100) continue;
    const list = (what === 'hp' ? ['repair3', 'repair2', 'repair'] : ['shieldup3', 'shieldup2', 'shieldup1']).filter(a => profile.stock[a] > 0);
    if (!list.length) { if (!autoFix.szolt[what]) { autoFix.szolt[what] = true; notify(what === 'hp' ? 'Automata javító: elfogyott a javítód' : 'Automata javító: elfogyott a pajzstöltőd'); } continue; }
    autoFix.szolt[what] = false; const a = list.find(x => fixItems[x].cool && !fixWait(x)) || (fixItems[list[0]].cool ? null : list[0]);
    if (!a || !useFix(a)) continue;
    profile.stock[a]--; autoFix.var = .7; if (!fixItems[a].cool) autoFix.var = 1.5; refreshSlots(); mentesHamar(); return;
  }
}
addEventListener('load', () => { // Beállítások → Automata javító
  for (const what of ['hp', 'shield']) { const r = $('set-fix-' + what), t = $('set-fix-' + what + '-text'), ir = () => { t.textContent = +r.value ? r.value + '% alatt' : 'kikapcsolva'; };
    r.value = autoFixHatar(what); ir(); r.addEventListener('input', () => { (hudSettings.autofix ||= {})[what] = +r.value; saveHudSettings(); ir(); }); }
});
function actionCooldown(action) {
  if (fixItems[action]?.cool) { const w = typeof elapsed === 'number' ? fixWait(action) : 0; if (w > 0) return w / fixReady[fixItems[action].what].cool; return weaponDelay > 0 ? weaponDelay / weaponDelayMax : 0; }
  const now = typeof elapsed === 'number' ? elapsed : 0;
  if (salvoTypes[action]) return Math.min(1, Math.max(0, (rocketReady.salvo || 0) - now) / (salvoCool * rocketCoolMult()));
  if (rocketTypes[action]?.cool) return Math.min(1, Math.max(0, (rocketReady[action] || 0) - now) / (rocketTypes[action].cool * rocketCoolMult()));
  return null;
}
function fireRocket(action, quiet=false) {
  const say = quiet ? () => {} : notify;
  const r = rocketTypes[action], salvo = salvoTypes[action], now = elapsed;
  const range = weaponRange * (1 + skillBonus('seeker')) * (r?.range || 1);
  if (!(selected?.hp > 0) || distance(player, selected) > range || isAlly(selected)) { say('Jelölj ki egy ellenfelet hatótávon belül'); return false; }
  if (salvo && !profile.launcher) { say('Ehhez rakétavető kell (Bolt)'); return false; }
  const key = salvo ? 'salvo' : action;
  if ((rocketReady[key] || 0) > now) { say((salvo ? 'A rakétavető' : r.name) + ' még tölt · ' + Math.ceil(rocketReady[key] - now) + ' mp'); return false; }
  if (!r?.cool && !salvo && rocketDelay > 0) return false;
  const boost = (1 + skillBonus('fusion')) * formation().rocket * (1 + launcherBonus('rdmg')) * tierMult[launcherTier() - 1] * pieceBest('L' + profile.launcher + '_' + launcherTier()), flame = skillMaxed('fusion');
  if (salvo) {
    const count = Math.min(launchers[profile.launcher].size, profile.stock[action]);
    profile.stock[action] -= count;
    const pilot = selected.faction !== undefined, dmg = (salvo.alien && !pilot ? salvo.alien : salvo.pvp && pilot ? salvo.pvp : salvo.dmg || salvo.drain) * boost * (!pilot && launcherBonus('alien') ? launcherBonus('alien') : 1);
    for (let i = 0; i < count; i++) {
      const miss = salvo.hit && Math.random() > salvo.hit;
      fire(player, bearing(player, selected) + (i - (count - 1) / 2) * .22, false, selected, miss ? 0 : dmg, flame ? '#ff5a2a' : salvo.color);
      const shot = shots[shots.length - 1]; shot.rocket = true; shot.kind = 'salvo'; shot.model = launchers[profile.launcher].rocket || action; shot.drain = !!salvo.drain && selected.shield > 0; if (salvo.leech) shot.leech = salvo.leech * boost; rocketLaunch(shot, i % 2 ? 1 : -1, i);
    }
    rocketReady.salvo = now + salvoCool * (profile.launcher >= 2 ? .8 : 1) * (1 - launcherBonus('cool')) * rocketCoolMult();
  } else {
    profile.stock[action]--;
    fire(player, bearing(player, selected), false, selected, r.dmg * boost, flame && !r.effect ? '#ff5a2a' : r.color);
    const shot = shots[shots.length - 1]; shot.rocket = true; shot.kind = action; shot.effect = r.effect; shot.pierce = r.pierce; rocketLaunch(shot, (rocketSide = -rocketSide), 0);
    if (r.cool) rocketReady[action] = now + r.cool * rocketCoolMult();
    else if (--rocketMag <= 0) { rocketMag = rocketMagSize; rocketDelay = rocketDelayMax = rocketReloadTime * rocketCoolMult(); } // 3 rakéta, aztán újratöltés
    else rocketDelay = rocketDelayMax = .65 * rocketCoolMult();
  }
  setCloak(false);
  return true;
}
// ===== Rakéták: oldalra indulnak, nagy ívben kanyarodnak rá a célra, hosszú vékony füstcsíkot
// húznak, kis izzó fejjel; becsapódáskor tüzes, gomolygó robbanásfelhő marad utánuk =====
let rocketSide = 1, fireballs = [], rocketGhosts = [];
// minden rakéta más: van, ami nagy ívben kerül, van, ami szinte egyenesen megy, van, ami kígyózik
// ha a célpont meghalt: a legközelebbi ellenfélre fordul, ha nincs ilyen, szétesik, a füstje elhalványul
function rocketOrphan(shot) {
  const next = targets.filter(u => u.hp > 0 && !isAlly(u) && distance(u, shot) < 450).sort((a, b) => distance(a, shot) - distance(b, shot))[0];
  if (next) { shot.target = next; shot.dest = null; return; }
  // Sanyi kérése: ha a cél előbb megsemmisült és nincs más a közelben, a rakéta akkor is
  // elrepül a cél utolsó helyéig, és ott robban fel (csak már nincs mit sebeznie)
  if (!shot.dest) { const t = shot.target; shot.dest = t ? {x:t.x, y:t.y} : {x:shot.x + shot.vx * .3, y:shot.y + shot.vy * .3}; shot.life = Math.max(shot.life, 2.5); }
  if (distance(shot, shot.dest) < 18 || shot.life < .05) {
    shot.life = 0; if (shot.trail?.length > 1) rocketGhosts.push({trail:shot.trail, born:elapsed});
    rocketBlast(shot.dest.x, shot.dest.y, shot.pierce ? 1.4 : 1); return;
  }
  const keep = shot.target; shot.target = shot.dest; rocketSteer(shot, 1 / 60); shot.target = keep;
}
function rocketLaunch(shot, side, i) {
  snd('raketa', shot.from);
  const style = Math.random(), wide = style < .25 ? .1 + Math.random() * .3 : style < .8 ? .45 + Math.random() * .4 : .85 + Math.random() * .3; // legfeljebb ~65°, sosem hátrafelé
  const a = Math.atan2(shot.vy, shot.vx) + side * wide, v = 260 + Math.random() * 170;
  shot.vx = Math.cos(a) * v; shot.vy = Math.sin(a) * v; shot.life = 4; shot.age = -i * .04; shot.trail = [];
  shot.agile = .65 + Math.random() * .8;                       // milyen élesen fordul
  shot.accel = 450 + Math.random() * 400;                      // milyen gyorsan gyorsul
  shot.weave = Math.random() < .35 ? .6 + Math.random() * 1.4 : 0; // kígyózó röppálya
  shot.wPhase = Math.random() * 6.3; shot.wFreq = 7 + Math.random() * 8;
}
function rocketSteer(shot, dt) {
  shot.age = (shot.age || 0) + dt;
  const want = bearing(shot, shot.target), cur = Math.atan2(shot.vy, shot.vx);
  let d = want - cur; d = Math.atan2(Math.sin(d), Math.cos(d));
  const near = distance(shot, shot.target) < 160; // a végső szakaszon élesen ráfordul, nem kering
  // ha már régóta repül, egyre élesebben fordul: nem kering a cél körül
  const late = Math.max(0, shot.age - .6) * 30, dist = distance(shot, shot.target);
  const turn = (near ? 9 + shot.age * 6 : (2.8 + Math.max(0, shot.age) * 6) * (shot.agile || 1) + late) * dt;
  const wob = !near && shot.weave && shot.age < 1 ? Math.sin(shot.age * (shot.wFreq || 10) + (shot.wPhase || 0)) * shot.weave * dt * 4 : 0;
  const a = cur + Math.max(-turn, Math.min(turn, d)) + wob;
  // a sebesség a távolsághoz igazodik, hogy ne húzzon el a cél mellett
  const speed = Math.min(near ? 760 : 980, 560 + dist * 1.6, Math.hypot(shot.vx, shot.vy) + (shot.accel || 620) * dt);
  shot.vx = Math.cos(a) * speed; shot.vy = Math.sin(a) * speed;
  shot.trail.push([shot.x, shot.y, elapsed]); if (shot.trail.length > 46) shot.trail.shift();
}
// becsapódás: a célhajó testének egy pontján kis tűzpamacs-csomó, ami a hajóval együtt mozog
// és egy ideig ég rajta; körülötte apró szikrák
function rocketBlast(x, y, size = 1, unit = null) {
  // változatos robbanás: néha kicsi pukkanás, néha nagy gomolygás, néha kettős (utórobbanással)
  const kind = Math.random(), big = kind > .8 ? 1.5 : kind < .25 ? .7 : 1, count = 3 + Math.floor(Math.random() * 5) + (big > 1 ? 3 : 0);
  const puffs = [], spread = (5 + Math.random() * 6) * size * big, late = kind > .9 ? .25 : .18;
  for (let i = 0; i < count; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * spread; puffs.push({dx:Math.cos(a) * d, dy:Math.sin(a) * d, r:(4 + Math.random() * 7) * size * big, delay:Math.random() * late + (kind > .9 && i > count / 2 ? .22 : 0), drift:[Math.cos(a) * (3 + Math.random() * 8), Math.sin(a) * (3 + Math.random() * 8)]}); }
  size *= big;
  fireballs.push({x, y, unit, ox:unit ? x - unit.x : 0, oy:unit ? y - unit.y : 0, born:elapsed, life:.8 + Math.random() * 1.1, puffs});
  for (let i = 0, sparks = 3 + Math.floor(Math.random() * 7 * size); i < sparks; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 150; glowSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 2 ? '#ffd23c' : '#ff7a2a', .35, 2, .6); }
}
const rocketModel = {rocket:'raketa-i', rocket2:'raketa-ii', rocket3:'raketa-iii', rocket4:'raketa-iv', rslow:'lassito-raketa', rblind:'vakito-raketa', rfreeze:'fagyaszto-raketa', rpierce:'panceltoro-raketa', salvo:'sorozatraketa', eco:'sorozatraketa', hstrm:'jegeso', ubr:'szornyirto', sar1:'pajzsszivo-sorozat-i', sar2:'pajzsszivo-sorozat-ii', obr:'pilotavadasz', cbr:'viharszivo', ...Object.fromEntries(['napvihar', 'orbastya', 'sarkifeny'].map(f => [f + '_rocket', '../../proto/m3/premium/' + f + '_rocket']))};
function drawRocketTrail(c, shot) {
  const t = shot.trail; if (!t || t.length < 2) return;
  c.save(); c.lineCap = 'round'; c.shadowBlur = 0;
  for (let i = 1; i < t.length; i++) { const k = i / t.length; c.strokeStyle = 'rgba(150,150,160,' + (k * .55).toFixed(3) + ')'; c.lineWidth = .8 + k * 1.4; c.beginPath(); c.moveTo(t[i - 1][0], t[i - 1][1]); c.lineTo(t[i][0], t[i][1]); c.stroke(); }
  const [hx, hy] = [shot.x, shot.y], a = Math.atan2(shot.vy, shot.vx);
  // Sanyi: a repülő rakéta is 3D (Codex rakétamodellek); hátul kis láng, a régi rajz csak amíg a modell töltődik
  const sp = window.loot3d && hudSettings.loot3d !== false && window.loot3d.sprite(rocketModel[shot.model || shot.kind] || 'raketa-i');
  if (sp) {
    c.globalCompositeOperation = 'lighter'; const tx = hx - Math.cos(a) * 11, ty = hy - Math.sin(a) * 11, fl = c.createRadialGradient(tx, ty, 0, tx, ty, 6 + Math.random() * 2);
    fl.addColorStop(0, '#fffbe0'); fl.addColorStop(.45, '#ffb347aa'); fl.addColorStop(1, '#ff7a2a00'); c.fillStyle = fl; c.beginPath(); c.arc(tx, ty, 8, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over'; const w = 24 / sp.len; c.translate(hx, hy); c.rotate(a); c.drawImage(sp, -w / 2 - 2, -w / 2, w, w); c.restore(); return;
  }
  c.strokeStyle = '#ffb347'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(hx - Math.cos(a) * 9, hy - Math.sin(a) * 9); c.lineTo(hx, hy); c.stroke();
  c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(hx, hy, 0, hx, hy, 7); g.addColorStop(0, '#fffbe0'); g.addColorStop(.4, '#ffd23caa'); g.addColorStop(1, '#ff7a2a00');
  c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 7, 0, Math.PI * 2); c.fill();
  c.restore();
}
// tűz: fehér-sárga mag, narancs, vörös szél; ahogy öregszik, füstszürkébe hűl. 41 kész fázis, nem rajzoljuk újra minden képkockában
const puffArt = [];
function puffImage(step) {
  if (puffArt[step]) return puffArt[step];
  const k = step / 40, fire = Math.max(0, 1 - k * 1.6), alpha = Math.max(0, 1 - k), cv = new OffscreenCanvas(64, 64), c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,' + Math.round(250 - 60 * k) + ',' + Math.round(200 * fire) + ',' + (alpha * (.4 + .6 * fire)).toFixed(3) + ')');
  g.addColorStop(.45, 'rgba(' + Math.round(255 - 140 * k) + ',' + Math.round(150 - 60 * k) + ',' + Math.round(40 + 60 * k) + ',' + (alpha * .85).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(' + Math.round(170 - 90 * k) + ',' + Math.round(50 + 30 * k) + ',' + Math.round(30 + 50 * k) + ',0)');
  c.fillStyle = g; c.beginPath(); c.arc(32, 32, 32, 0, Math.PI * 2); c.fill(); return puffArt[step] = cv.transferToImageBitmap();
}
function drawFireballs(c) {
  // a becsapódott rakéták füstcsíkja még fél másodpercig halványul
  rocketGhosts = rocketGhosts.filter(g => elapsed >= g.born && elapsed - g.born < .6);
  c.save(); c.lineCap = 'round';
  for (const g of rocketGhosts) { const fade = 1 - (elapsed - g.born) / .6, t = g.trail;
    for (let i = 1; i < t.length; i++) { const k = i / t.length; c.strokeStyle = 'rgba(150,150,160,' + (k * .5 * fade).toFixed(3) + ')'; c.lineWidth = .8 + k * 1.2; c.beginPath(); c.moveTo(t[i - 1][0], t[i - 1][1]); c.lineTo(t[i][0], t[i][1]); c.stroke(); } }
  c.restore();
  fireballs = fireballs.filter(f => elapsed >= f.born && elapsed - f.born < f.life);
  for (const f of fireballs) for (const p of f.puffs) {
    const age = elapsed - f.born - p.delay; if (age < 0) continue;
    if (f.unit && f.unit.hp > 0) { f.x = f.unit.x + f.ox; f.y = f.unit.y + f.oy; } // a láng a hajón marad
    const k = age / (f.life - p.delay), x = f.x + p.dx + p.drift[0] * age, y = f.y + p.dy + p.drift[1] * age, r = p.r * (.5 + Math.min(1, age * 5) * .7 + k * .5); if (!onScreen({x, y}, r)) continue;
    c.drawImage(puffImage(Math.round(k * 40)), x - r, y - r, r * 2, r * 2);
  }
}
function rocketHit(hit, shot) {
  if (shot.trail?.length > 1) rocketGhosts.push({trail:shot.trail, born:elapsed});
  // a test egy véletlen pontján csapódik be, nem mindig középen
  const reach = 14 * (models[hit.type]?.size || 1) * (hit.heavy ? 1.3 : 1), a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * reach;
  rocketBlast(hit.x + Math.cos(a) * d, hit.y + Math.sin(a) * d, shot.pierce ? 1.4 : 1, hit);
  if (shot.effect === 'slow') { hit.slowed = 5; hit.slowAmount = .3; notify(models[hit.type]?.name + ' lelassult'); }
  if (shot.effect === 'blind') hit.blind = 5;
  if (shot.effect === 'freeze') hit.frozen = 2;
  if (shot.effect) burst(hit.x, hit.y, shot.color, 12);
}

// ===== Aknák és tűzijáték (TERV 5/g) =====
// a ledobott bomba 3D modellje egy pillanatig látszik, ahogy felrobban (game.js rajzolja, loot3d)
const bombFx = [], bombColor = '#ff9a3c'; // a robbanás, a jel és a felirat színe
function bombFxStep(dt) { for (const b of bombFx) b.life -= dt; for (let i = bombFx.length - 1; i >= 0; i--) if (bombFx[i].life <= 0) bombFx.splice(i, 1); }
const mineTypes = {
  mine:{name:'Akna', color:'#ffbc64', text:'a célpont pajzsának és páncéljának 20%-a'},
  mpierce:{name:'Páncéltörő akna', color:'#ff4ad0', text:'a páncél 20%-a, a pajzson át'},
  mshield:{name:'Pajzsbontó akna', color:'#5ff6f0', text:'leszedi a pajzs felét'},
  mslow:{name:'Lassító akna', color:'#7fd0ff', text:'5 mp-ig 50%-kal lassít'},
  mreveal:{name:'Felfedő akna', color:'#e8e8ff', text:'a közeli ellenfelek elveszítik a célpontjukat'}
};
const fireworkTypes = {fws:{name:'Kis tűzijáték', size:1}, fwm:{name:'Közepes tűzijáték', size:2}, fwl:{name:'Nagy tűzijáték', size:3}};
const mineIcon = c => icons.mine.split('#ffbc64').join(c);
for (const [key, m] of Object.entries(mineTypes)) if (key !== 'mine') icons[key] = mineIcon(m.color);
icons.emp = '<circle cx="12" cy="12" r="3" fill="#bfe8ff"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#6fb8ff" stroke-width="1.6"/><circle cx="12" cy="12" r="10" fill="none" stroke="#6fb8ff" stroke-width="1.2" stroke-dasharray="2.5 2"/><path d="M13 5l-3 6h3l-2 6" stroke="#fff" stroke-width="1.2" fill="none"/>';
for (const [key, f] of Object.entries(fireworkTypes)) icons[key] = '<path d="M12 22V11" stroke="#c8a060" stroke-width="1.6"/>' + Array.from({length:5 + f.size * 2}, (_, i) => { const a = i / (5 + f.size * 2) * Math.PI * 2, r = 4 + f.size * 2; return '<path d="M12 9L' + (12 + Math.cos(a) * r).toFixed(1) + ' ' + (9 + Math.sin(a) * r * .8).toFixed(1) + '" stroke="' + ['#ff5a5a','#ffd23c','#5dff6a','#4aa8ff','#ff7ad9'][i % 5] + '" stroke-width="1.3"/>'; }).join('');
function mineBlast(mine) {
  const type = mine.kind || 'mine', radius = 43 * (1 + skillBonus('explosive')) * 1.6, power = (1 + skillBonus('blast1') + skillBonus('blast2')) * formation().mine;
  const hit = targets.filter(unit => unit.hp > 0 && !isAlly(unit) && distance(unit, mine) < radius);
  for (const unit of hit) {
    if (type === 'mine') damageUnit(unit, Math.max(5, .2 * (unit.hp + (unit.shield || 0))) * power, true);
    if (type === 'mpierce') { const kept = unit.shield || 0; unit.shield = 0; damageUnit(unit, Math.max(5, .2 * unit.hp) * power, true); if (unit.hp > 0) unit.shield = kept; }
    if (type === 'mshield' && unit.shield > 0) unit.shield *= .5;
    if (type === 'mslow') { unit.slowed = 5; unit.slowAmount = .5; }
    if (type === 'mreveal') { unit.combatTarget = null; unit.harag?.clear(); unit.nextDecision = 3; }
  }
  startWave(mine, radius, mineTypes[type].color, .38); snd('nagyrobban', mine, 1.2, .8); burst(mine.x, mine.y, mineTypes[type].color, type === 'mine' && skillMaxed('blast2') ? 34 : 16);
}
function launchFirework(size) {
  if (!player) return;
  // Sanyi 2026-12-24: előbb felszáll, és csak a végén robban; a durranás a villanással egyszerre szól
  const colors = ['#ff5a5a','#ffd23c','#5dff6a','#4aa8ff','#ff7ad9','#ffffff'], up = 900, x = player.x, y = player.y, tx = x + (Math.random() - .5) * 120, ty = y - 150 - size * 20;
  snd('felszall'); setTimeout(() => snd('tuzijatek'), Math.max(0, up - sndPeak('tuzijatek') * 1000));
  for (let i = 0; i < 14; i++) setTimeout(() => { const k = 1 - (1 - i / 14) ** 2; burst(x + (tx - x) * k, y + (ty - y) * k, '#ffd98a', 2); }, i / 14 * up);
  for (let i = 0; i < 3; i++) {
    const a = Math.random() * tau, d = i ? 40 + Math.random() * 50 * size : 0;
    setTimeout(() => burst(tx + Math.cos(a) * d, ty + Math.sin(a) * d, colors[Math.floor(Math.random() * colors.length)], 14 + size * 12), up + i * 350);
  }
}

// ===== Hajóprocesszorok (TERV 5/g) – a pilóta minden hajóján működnek =====
const repairBots = [null, {name:'Javítórobot I', time:165, price:5000, still:true}, {name:'Javítórobot II', time:120, price:32000, still:true}, {name:'Javítórobot III', time:105, crystals:2500}, {name:'Javítórobot IV', time:90, crystals:10000},
  // prémium (Ft): profile.bots mondja meg, melyik van meg, profile.botOn, hogy melyik van a hajón
  {name:'Kohász', time:95, prem:'napvihar_repair', shield:.03, text:'a teljes javítás végén 3% pajzsot is ad'}, {name:'Vasmester', time:85, prem:'orbastya_repair', armor:.02, text:'a teljes javítás végén a kopott páncél 2%-át is rendbe hozza'}, {name:'Suhanó', time:90, prem:'sarkifeny_repair', wait:2, text:'1 mp-cel hamarabb indul'}];
// A megvett robotok (profile.botLv) közül bármelyik felszerelhető, nem csak a legjobb (Sanyi 2026-12-25); profile.cpu.repair: amelyik a hajón van
function botMap() { if (!profile.botLv) { profile.botLv = {}; for (let i = 1; i <= Math.min(4, profile.cpu?.repair || 0); i++) profile.botLv[i] = 1; } return profile.botLv; }
function botVan(n) { return !!botMap()[n]; }
function botAd(n) { botMap()[n] = 1; if ((profile.cpu?.repair || 0) < n) profile.cpu = {...profile.cpu, repair:n}; } // a jobb robot rögtön a helyére kerül
function botEl(n) { const m = botMap(); delete m[n]; if (profile.cpu.repair === n) profile.cpu.repair = Math.max(0, ...Object.keys(m).map(Number)); }
// M.I.R.A.-szerelő I–IV: a M.I.R.A. életét javítja repülés közben; a legjobb sem gyorsabb a prémium Javítórobotoknál (Sanyi 2026-12-25)
const miraBots = [null, {name:'M.I.R.A.-szerelő I', time:165, price:2500, still:true}, {name:'M.I.R.A.-szerelő II', time:130, price:16000, still:true}, {name:'M.I.R.A.-szerelő III', time:110, crystals:1250}, {name:'M.I.R.A.-szerelő IV', time:95, crystals:5000}];
const miraBotNow = () => profile.mbot?.[profile.mbotOn] ? miraBots[profile.mbotOn] : null;
const miraBotFile = n => 'mira-szerelo-' + ['i', 'ii', 'iii', 'iv'][n - 1];
function miraJavit(m, bot, max, nyugton, dt) {
  const on = bot && m.hp > 0 && m.hp < max && elapsed - m.hitAt > 3 && (!bot.still || nyugton);
  if (on) m.hp = Math.min(max, m.hp + max / bot.time * dt);
  m.javit = clamp((m.javit || 0) + (on ? dt * 2.5 : -dt * 1.6), 0, 1);
}
// a kis szerelő a M.I.R.A. körül köröz és hegeszt
function drawMiraBot(g, m, n) {
  if (!(m.javit > 0) || !n) return;
  const a = elapsed * 1.9 + n, r = 30 * (.4 + .6 * m.javit), x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r * .8, d = Math.atan2(m.y - y, m.x - x), tx = x + Math.cos(d) * 8, ty = y + Math.sin(d) * 8;
  g.save(); g.globalAlpha = m.javit; g.strokeStyle = 'rgba(125,255,208,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.lineTo(m.x, m.y); g.stroke();
  if (Math.random() < .4) glowSpark(tx, ty, (Math.random() - .5) * 80, (Math.random() - .5) * 80, '#9dffe0', .3, 1.3, .3);
  const rb = window.loot3d?.sprite(miraBotFile(n), Math.floor(elapsed * 8) % 12, 12); if (rb) { const w = 17 / rb.len; g.translate(x, y); g.rotate(Math.atan2(m.y - y, m.x - x) - Math.PI / 2); g.drawImage(rb, -w / 2, -w / 2, w, w); } // a karjai a M.I.R.A. felé
  g.restore();
}
function botNow() { const k = profile.botOn; return k && profile.bots?.[k] ? repairBots.find(b => b?.prem === k) : profile.cpuOff?.repair ? null : repairBots[profile.cpu?.repair || 0]; }
const cpuList = [
  {key:'rocketTurbo', name:'Rakétagyorsító', text:'a rakéták és a rakétavető fele annyi idő alatt tölt', crystals:5000},
  {key:'autoRocket', name:'Automata rakéta', text:'a lézerrel együtt magától lövi az utoljára használt rakétát', crystals:12500},
  {key:'autoFix', name:'Automata javító', text:'magától használja a javítót, ha az élet, és a pajzstöltőt, ha a pajzs a beállított határ alá esik; mindig a legerősebbel kezdi (a határok: Beállítások → Automata javító)', crystals:12500},
  {key:'ammoBuy', name:'Lőszerpótló', text:'ha a használt lőszer 100 alá fogy, magától vesz 1000-et (Csillagszívért)', crystals:7500},
  {key:'mine1', name:'Turbóakna I', text:'aknák töltése −25%', price:2500000},
  {key:'mine2', name:'Turbóakna II', text:'aknák töltése −50%', crystals:12500},
  {key:'cargo2', name:'Raktársűrítő', text:'kétszer annyi érc fér a raktérbe', price:1500000},
  // DarkOrbit-minta (Rocket CPU, Insta-Shield CPU, Drone Repair CPU), saját nevekkel, félárasan
  {key:'rocketBuy', name:'Rakétapótló', text:'ha egy rakéta vagy sorozat 100 alá fogy, magától vesz 500-at (a bolti áron)', crystals:7500},
  {key:'instaShield', name:'Villámpajzs', text:'a gyorssávról 3 mp-ig sebezhetetlenné tesz; használatonként 10 Aknát és 100 Xyriumot fogyaszt, 30 mp töltés', crystals:25000},
  {key:'petRepair', name:'M.I.R.A.-javító', text:'ha lelövik a M.I.R.A.-t, magától megjavítja (a javítás árát kifizeti)', crystals:5000},
  // Sanyi 2026-12-20: bolti tárgy, a Szerelődokkba kerül; a Térképen bármelyik pályára ugrik, ugrásonként 1 Xenorit-palack
  {key:'jumper', name:'Ugrómodul', text:'a Térképen bármelyik pályára átugrik (a boss-pályára nem); ugrásonként 1 Xenorit-palackot használ el', crystals:10000},
  // Sanyi 2026-12-25: a nagy térképen kattintva odarepül; háromféleképpen vehető meg (G, Csillagszív vagy Ft), egyszer, örökre
  {key:'autopilot', ft:299, price:1000000, alt:25000, name:'Robotpilóta-processzor', text:'a nagy térképen (nagyító gomb a radar mellett) bárhová kattintasz, a hajó magától odarepül; örökre a tiéd marad'},
  {key:'napvihar_cpu', prem:1, name:'Tűzvezető', text:'a rakéták és a rakétavető 8%-kal rövidebb idő alatt tölt'},
  {key:'orbastya_cpu', prem:1, name:'Strázsa', text:'találat után a pajzs 1 mp-cel hamarabb kezd visszatölteni'},
  {key:'sarkifeny_cpu', prem:1, name:'Iránytű', text:'Ugrómodul is (ugrásonként 1 Xenorit-palack), és a kapuugrás 10%-kal rövidebb'}
];
function jumperOn() { return cpuOn('jumper') || cpuOn('sarkifeny_cpu'); }
// ===== Raktér: hajónként más méret (a páncél kétszerese, 50-re kerekítve); csak az ércek számítanak =====
function cargoCap() { const model = models[hull] || models.sail; return Math.round(Math.max(100, Math.round(model.hp * 2 / 50) * 50) * (cpuOn('cargo2') ? 2 : 1) * echoMul('cargo')); }
function echoMul(stat) { return window.ECHO ? ECHO.mul(stat) : 1; } // E.C.H.O. társ bónusza (echo.js)
function cargoLoad() { return profile.minerals.reduce((a, b) => a + b, 0) + (profile.xenit || 0); }
let playerCloak = false;
// Hatótáv-chip: egyszer használható, 90 mp-ig mutatja a fegyverek hatótávját a hajó körül
let rangeChipUntil = 0;
const rangeChipTime = 90;
const weaponRange = 400; // a játékos lézerének és rakétáinak alap hatótávja (korábban 660)
function laserRange() { return weaponRange * (premOn('sarkifeny_laser') ? 1.06 : 1); }
function rocketRange() { const r = rocketTypes[profile.lastRocket] || rocketTypes.rocket; return weaponRange * (1 + skillBonus('seeker')) * (r?.range || 1); }
function drawRangeChip(g) {
  const left = rangeChipUntil - elapsed;
  if (left <= 0 || !player || player.hp <= 0) return;
  const fade = Math.min(1, left / 3), lw = 2.6 / camera.scale, font = 13 / camera.scale;
  const lr = laserRange(), rr = rocketRange();
  // ha egyforma a hatótáv, egy kör és egy felirat, különben kettő
  const rings = Math.abs(lr - rr) < 1 ? [[lr, '#4ad8ff', 'Lézer és rakéta']] : [[lr, '#4ad8ff', 'Lézer'], [rr, '#ff9a3a', 'Rakéta']];
  g.save(); g.font = '600 ' + font + 'px system-ui'; g.textAlign = 'center';
  for (const [r, color, label] of rings) {
    g.shadowColor = color; g.shadowBlur = 8; g.globalAlpha = .9 * fade; g.strokeStyle = color; g.lineWidth = lw; g.setLineDash([10 / camera.scale, 7 / camera.scale]);
    g.lineDashOffset = -elapsed * 20 / camera.scale; g.beginPath(); g.arc(player.x, player.y, r, 0, Math.PI * 2); g.stroke();
    g.shadowBlur = 0; g.globalAlpha = .05 * fade; g.fillStyle = color; g.beginPath(); g.arc(player.x, player.y, r, 0, Math.PI * 2); g.fill();
    g.globalAlpha = .9 * fade; g.fillStyle = color; g.fillText(label + ' · ' + Math.round(r), player.x, player.y - r - 6 / camera.scale);
  }
  g.globalAlpha = .85 * fade; g.fillStyle = '#dff6ff'; g.fillText('Hatótáv-chip · ' + Math.ceil(left) + ' mp', player.x, player.y + plateDrop(player) + 74 / camera.scale);
  g.restore();
}
icons.homejump = '<path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z" fill="#5aa8ff" stroke="#dff2ff" stroke-width="1"/><path d="M2 21l4-4M5 22l3-3" stroke="#ffd23c" stroke-width="1.6"/>';
icons.rangechip = '<rect x="6" y="6" width="12" height="12" rx="2" fill="#123a4a" stroke="#4ad8ff" stroke-width="1.5"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" stroke="#4ad8ff" stroke-width="1.2"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#ff9a3a" stroke-width="1.3"/><circle cx="12" cy="12" r="1" fill="#dff6ff"/>';
icons.instaShield_old = '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#2a3446" stroke="#ffd23c" stroke-width="1.4"/><path d="M13 6l-4 7h3l-1 5 4-7h-3z" fill="#ffd23c"/>';
icons.cpucloak = '<path d="M3 12q9-9 18 0-9 9-18 0z" fill="none" stroke="#b9a3ff" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="3" fill="#b9a3ff" opacity=".6"/><path d="M4 20L20 4" stroke="#fff" stroke-width="1.4"/>';
// ===== Saját 2D ikonok (2026-12-16): rakétavetők (kilövő talppal, csövekkel, hátul tárfoglalat), javítórobotok, CPU-k =====
function launcherIcon(ring, tubes, deco='') {
  // kilövő: talp, forgó tartó, vastag ház színes gyűrűvel, elöl csőköteg; a tár FELÜLRŐL csúszik bele a ház tetején lévő foglalatba
  const ys = tubes === 3 ? [10.2, 12.6, 15] : [9.4, 11.2, 13, 14.8, 16.6];
  return '<ellipse cx="13" cy="21.6" rx="6.5" ry="1.4" fill="#2a3446" stroke="#9fb0c8" stroke-width=".8"/><path d="M11 18.8h4l1.5 2.6h-7z" fill="#3a4658" stroke="#9fb0c8" stroke-width=".7"/>'
    + '<rect x="10.5" y="2" width="6" height="5.4" rx=".7" fill="#2a3446" stroke="#c8d6ea" stroke-width=".8"/><rect x="11.4" y="3" width="4.2" height=".9" fill="' + ring + '"/><path d="M13.5 1.2v-1M12.2 1.4l-.6-.8M14.8 1.4l.6-.8" stroke="' + ring + '" stroke-width=".5" opacity=".8"/>'
    + '<rect x="9.6" y="6.6" width="7.8" height="1.4" rx=".4" fill="#0f1520" stroke="#9fb0c8" stroke-width=".5"/>'
    + '<rect x="8" y="7.6" width="11" height="11.4" rx="2.4" fill="#2a3446" stroke="#c8d6ea" stroke-width="1.2"/><path d="M15.5 10h2.2M15.5 12h2.2M15.5 14h2.2M15.5 16h2.2" stroke="#0f1520" stroke-width=".7"/>'
    + '<rect x="12" y="7.2" width="2.4" height="12.2" rx=".8" fill="' + ring + '" stroke="#0f1520" stroke-width=".5"/>'
    + ys.map(y => '<rect x="2.2" y="' + (y - 1) + '" width="6.4" height="2" rx=".6" fill="#55657c" stroke="#0f1520" stroke-width=".5"/><circle cx="2.4" cy="' + y + '" r=".75" fill="#0f1520" stroke="' + ring + '" stroke-width=".4"/>').join('')
    + '<rect x="1.6" y="' + (ys[0] - 1.5) + '" width="1.2" height="' + (ys[ys.length - 1] - ys[0] + 3) + '" rx=".4" fill="#8a9ab0"/>' + deco;
}
// sorozatrakéta-tár: doboz, elöl a csőnyílások a tár színében (ezt töltöd a vetőbe)
function salvoMagIcon(c) {
  return '<path d="M4 7l2-2h12l2 2v11l-2 2H6l-2-2z" fill="#2a3446" stroke="#c8d6ea" stroke-width="1.1"/><rect x="15" y="6.2" width="4" height="12.6" rx=".8" fill="#141b28" stroke="' + c + '" stroke-width=".6"/>'
    + [8.4, 12.5, 16.6].map(y => '<circle cx="17" cy="' + y + '" r="1.35" fill="#0f1520" stroke="' + c + '" stroke-width=".9"/>').join('')
    + '<rect x="6" y="8.5" width="7.5" height="1.2" fill="' + c + '"/><path d="M6.5 11.5l1 3M8.5 11.5l1 3M10.5 11.5l1 3" stroke="#9fb0c8" stroke-width=".8"/><rect x="6.5" y="16" width="5" height="1.5" fill="' + c + '" opacity=".7"/>';
}
// rakétavetők 6 fokozatban: a forma a fajtát, a szín a fokozatot mutatja (launcher2_f4 = Rakétavető II, lila)
for (let f = 1; f <= 6; f++) { const q = qualityColors[f - 1], n = f === 1 ? '' : '_f' + f;
  icons['launcher1' + n] = launcherIcon(q, 3);
  icons['launcher2' + n] = launcherIcon(q, 5, '<path d="M8.4 9h3.2" stroke="' + q + '" stroke-width="1"/>');
  icons['launcher3' + n] = launcherIcon(q, 5, '<circle cx="10" cy="17" r="1.1" fill="' + q + '"/><circle cx="17" cy="17.6" r="1.1" fill="' + q + '"/><path d="M8.4 9h3.2" stroke="' + q + '" stroke-width="1"/>');
  icons['launcher4' + n] = launcherIcon(q, 3, '<path d="M8.6 11.5l2.6-3M8.6 15l3.2-3.8M9 18.4l2.8-3.3" stroke="' + q + '" stroke-width="1"/>');
}
function repairBotIcon(c, lv) {
  // ugyanaz a robot, mint a játékbeli Javítódrón: kerek fémtest, zöld szem, két csuklós kar zöld csipesszel, hátul kék hajtómű.
  // A fokozatot a perem színe és a pöttyök száma mutatja.
  const id = 'rb' + lv;
  const pips = Array.from({length:lv}, (_, i) => '<circle cx="' + (9.2 + i * 1.9) + '" cy="20.6" r=".75" fill="' + c + '"/>').join('');
  const arm = sd => { const y = 12 + sd * 2.6, ey = 12 + sd * 6.2, hy = 12 + sd * 4.6;
    return '<path d="M13 ' + y + 'L17 ' + ey + 'L21 ' + hy + '" fill="none" stroke="#2a3340" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M13 ' + y + 'L17 ' + ey + 'L21 ' + hy + '" fill="none" stroke="#a8b4c4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<circle cx="17" cy="' + ey + '" r=".9" fill="#e0e8f0"/><path d="M21 ' + hy + 'l1.8 -1.2M21 ' + hy + 'l1.8 1.2" stroke="#7dffb0" stroke-width=".9" stroke-linecap="round"/>'; };
  return '<defs><radialGradient id="' + id + '" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#e8eef6"/><stop offset=".6" stop-color="#7a889a"/><stop offset="1" stop-color="#2a3340"/></radialGradient></defs>'
    + arm(-1) + arm(1)
    + '<circle cx="3.2" cy="12" r="1.6" fill="#8cdcff" opacity=".85"/>'
    + '<ellipse cx="9.5" cy="12" rx="6.4" ry="5.4" fill="url(#' + id + ')" stroke="' + c + '" stroke-width="1"/>'
    + '<circle cx="11.4" cy="12" r="2.6" fill="#123a2a"/><circle cx="11.8" cy="11.6" r="1.3" fill="#7dffb0"/>'
    + (lv >= 3 ? '<path d="M5.5 8.3q4-2.4 8 0" fill="none" stroke="' + c + '" stroke-width=".8"/>' : '') + (lv >= 4 ? '<path d="M5.5 15.7q4 2.4 8 0" fill="none" stroke="' + c + '" stroke-width=".8"/>' : '') + pips;
}
['#6dff8a', '#5aa8ff', '#b77dff', '#ffcc33'].forEach((c, i) => { icons['repbot' + (i + 1)] = icons['mbot' + (i + 1)] = repairBotIcon(c, i + 1); }); // zöld, kék, lila, arany
for (const [key, r] of Object.entries(salvoTypes)) icons[key] = salvoMagIcon(r.color);
function cpuIcon(c, sym) {
  const legs = [7, 10, 13, 16].map(v => '<path d="M' + v + ' 2.5v2.5M' + v + ' 19v2.5M2.5 ' + v + 'h2.5M19 ' + v + 'h2.5" stroke="#9fb0c8" stroke-width="1.1"/>').join('');
  return legs + '<rect x="4.5" y="4.5" width="15" height="15" rx="2.2" fill="#1d2636" stroke="' + c + '" stroke-width="1.3"/><rect x="6" y="17" width="12" height="1" rx=".5" fill="' + c + '" opacity=".7"/><g fill="none" stroke="' + c + '" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' + sym + '</g>';
}
const rocketSym = '<path d="M9 15l5-5m-3-1l4-2-2 4M9.3 12.7l2 2M8 16l1-1" />';
icons.cpu_rocketTurbo = cpuIcon('#ff9a3a', rocketSym + '<path d="M7 9.5h2.5M7 11.5h1.8"/>');
icons.cpu_autopilot = cpuIcon('#4dff88', '<rect x="7.5" y="8.5" width="9" height="6.5" rx="1.5"/><path d="M12 8.5V6M10 11.5h.1M14 11.5h.1"/>');
icons.cpu_autoRocket = cpuIcon('#ff5a4a', '<circle cx="12" cy="11" r="4"/><path d="M12 5.8v2M12 14v2M6.8 11h2M15 11h2"/><circle cx="12" cy="11" r=".6" fill="#ff5a4a"/>');
icons.cpu_autoFix = cpuIcon('#2ee6c0', '<path d="M12 6.5l4.5 1.7v3.3c0 2.6-2 4.4-4.5 5.4-2.5-1-4.5-2.8-4.5-5.4V8.2z"/><path d="M12 9v5M9.5 11.5h5"/>');
icons.cpu_ammoBuy = cpuIcon('#4ad8ff', '<rect x="9.5" y="7.5" width="3" height="7" rx="1"/><path d="M15.5 8.5a4 4 0 1 1-1-1.8M15.6 6.4v2.2h-2.2"/>');
icons.cpu_rocketBuy = cpuIcon('#ffb566', '<path d="M8.5 14.5l3.5-3.5m-2-.8l3-1.6-1.5 3"/><path d="M16 9a4.3 4.3 0 1 1-1.2-2M15.2 5v2.3H13"/>');
icons.cpu_mine1 = cpuIcon('#ffbc64', '<circle cx="10.5" cy="12" r="3"/><path d="M10.5 7.8v1.2M10.5 15v1.2M6.3 12h1.2M13.5 12h1.2"/><path d="M16.5 6.5l-1.5 3h2l-1.5 3"/>');
icons.cpu_mine2 = cpuIcon('#ffd23c', '<circle cx="9.5" cy="12" r="3"/><path d="M9.5 7.8v1.2M9.5 15v1.2M5.8 12h1M12.5 12h1"/><path d="M15.5 6l-1.3 2.6h1.8l-1.3 2.6M17.5 9l-1.3 2.6h1.8l-1.3 2.6"/>');
icons.cpu_cargo2 = cpuIcon('#8fd8ff', '<path d="M8 10l4-2 4 2v4l-4 2-4-2z M8 10l4 2 4-2M12 12v4"/><path d="M6.5 8.5l1.2 1.2M17.5 8.5l-1.2 1.2M6.5 15.5l1.2-1.2M17.5 15.5l-1.2-1.2"/>');
icons.cpu_instaShield = icons.instaShield = cpuIcon('#ffd23c', '<path d="M12 6.5l4.5 1.7v3.3c0 2.6-2 4.4-4.5 5.4-2.5-1-4.5-2.8-4.5-5.4V8.2z"/><path d="M12.6 8.8l-2 3.2h1.8l-.8 2.7 2.2-3.4h-1.8z" fill="#ffd23c"/>');
icons.cpu_petRepair = cpuIcon('#8dffb0', '<path d="M7 12l3-2.5v1.5h3v2h-3v1.5z"/><path d="M14 15l2.6-2.6M17.4 11.6a1.3 1.3 0 1 1-1.6 1.6"/>');
// Sanyi 2026-12-20: csak a hajóba (a mostani konfigurációba) beszerelt processzor működik
function cpuOn(key) { return !!profile.cpu?.[key] && (gearOf(hull).cpus || []).includes(key); }
function cpuInstall(key, on, type = hull) { const g = gearOf(type), i = g.cpus.indexOf(key); if (on && i < 0 && g.cpus.length < cpuSlots(type) && profile.cpu?.[key]) g.cpus.push(key); if (!on && i >= 0) g.cpus.splice(i, 1); return g.cpus.includes(key); }
// Sanyi 2026-12-24: az I. és a II. javítórobot csak akkor dolgozik, ha a hajó áll és nem lő (still), a III. és a IV. menet közben is
const botRest = {x:0, y:0, since:0};
function botResting() { return elapsed - botRest.since > .6; }
function cpuStep(dt) {
  if (Math.hypot(player.x - botRest.x, player.y - botRest.y) > 8 * dt || autoFire || botRest.since > elapsed) botRest.since = elapsed; botRest.x = player.x; botRest.y = player.y;
  const bot = botNow();
  if (bot && (!bot.still || botResting()) && player.hp > 0 && player.hp < maxHp() && elapsed - (player.hitAt ?? -99) > (bot.wait || 3)) { const was = player.hp; player.hp = Math.min(maxHp(), player.hp + maxHp() / bot.time * echoMul('repair') * dt); repairNote(player.hp - was);
    if (player.hp >= maxHp()) { // kész a javítás: a prémium robotok ráadása
      if (bot.shield) player.shield = Math.min(shieldCapacity(), player.shield + shieldCapacity() * bot.shield);
      if (bot.armor) { const s = shipArmor(); s.wear = Math.max(0, s.wear - platePoints() * bot.armor); armorDirty = true; } } }
  autoFixStep(dt);
  window.ECHO?.step(dt);
  repairStep(dt);
}
// ===== Javítódrón (Sanyi ötlete): javításkor kis robot repül ki, köröz a hajó körül, a karjaival
// „szerel”, zöld hegesztőszikrák pattognak, a javított páncél zöld +számokként és + jelekként száll fel =====
const repairFx = {until:0, acc:0, tick:0, show:0, floats:[]};
function repairNote(amount) { if (!(amount > 0)) return; repairFx.until = Math.max(repairFx.until, elapsed + 2.2); repairFx.acc += amount; }
function repairStep(dt) {
  const on = elapsed < repairFx.until && player.hp > 0;
  repairFx.show = clamp(repairFx.show + (on ? dt * 2.5 : -dt * 1.6), 0, 1);
  repairFx.tick -= dt;
  if (on && repairFx.tick <= 0) {
    repairFx.tick = .45;
    if (repairFx.acc >= 1) { repairFx.floats.push({dx:(Math.random() - .5) * 26, dy:-16, age:0, text:'+' + Math.round(repairFx.acc), big:true}); repairFx.acc %= 1; }
    for (let i = 0; i < 2; i++) repairFx.floats.push({dx:(Math.random() - .5) * 44, dy:(Math.random() - .5) * 24, age:0, text:'+'});
  }
  for (const f of repairFx.floats) f.age += dt;
  repairFx.floats = repairFx.floats.filter(f => f.age < (f.big ? 1.4 : 1));
}
function drawRepairDrone(g) {
  if (!player.hp || (repairFx.show <= 0 && !repairFx.floats.length)) return;
  const s = models[hull]?.size || 1, px = player.x, py = player.y;
  g.save();
  if (repairFx.show > 0) {
    const a = elapsed * 1.7, r = (30 + 8 * Math.sin(elapsed * .9)) * s * (.4 + .6 * repairFx.show);
    const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r * .8, toShip = Math.atan2(py - y, px - x);
    g.globalAlpha = repairFx.show;
    // hegesztőfény a hajó felé
    const tip = 17, tx = x + Math.cos(toShip) * tip, ty = y + Math.sin(toShip) * tip;
    g.strokeStyle = 'rgba(120,255,170,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.lineTo(px + Math.cos(toShip + Math.PI) * 8 * s, py + Math.sin(toShip + Math.PI) * 8 * s); g.stroke();
    if (Math.random() < .5) glowSpark(tx, ty, (Math.random() - .5) * 90, (Math.random() - .5) * 90, Math.random() < .5 ? '#9dffc0' : '#e8fff0', .3, 1.4, .3);
    g.translate(x, y); g.rotate(toShip); g.scale(1.35, 1.35);
    // Sanyi: a javítórobot is 3D (Codex javítórobot I–IV, a saját mozgó animációjával); a régi rajz csak amíg töltődik
    const bn = botNow(), rlv = Math.max(1, Math.min(4, profile.cpu?.repair || 1)), rfr = Math.floor(elapsed * 8) % 12;
    const rb = window.loot3d && hudSettings.loot3d !== false && window.loot3d.sprite(bn?.prem ? '../../proto/m3/premium/' + bn.prem : 'javitorobot-' + ['i', 'ii', 'iii', 'iv'][rlv - 1], rfr, 12);
    if (rb) { g.rotate(bn?.prem ? -Math.PI : -Math.PI / 2); const w = 20 / rb.len; // a karjai a hajó felé (a képen az I–IV. karja lefelé, a prémiumoké balra áll)
      g.drawImage(rb, -w / 2, -w / 2, w, w); } else {
    // két robotkar: váll, könyök, csipesz; ritmusra mozognak, mintha szerelne
    for (const side of [-1, 1]) {
      const swing = Math.sin(elapsed * 9 + (side > 0 ? 0 : 2.2)) * .45, sx = 2, sy = side * 3.2;
      const ex = sx + Math.cos(side * .55 + swing * side) * 6, ey = sy + Math.sin(side * .55 + swing * side) * 6;
      const hx = ex + Math.cos(-side * .25 - swing * .6 * side) * 6, hy = ey + Math.sin(-side * .25 - swing * .6 * side) * 6;
      g.strokeStyle = '#2a3340'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      g.strokeStyle = '#a8b4c4'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
      g.fillStyle = '#e0e8f0'; g.beginPath(); g.arc(ex, ey, 1.1, 0, tau); g.fill();
      const open = .35 + Math.abs(Math.sin(elapsed * 12 + side)) * .4;
      g.strokeStyle = '#7dffb0'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(open) * 2.6, hy + Math.sin(open) * 2.6); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(-open) * 2.6, hy + Math.sin(-open) * 2.6); g.stroke();
    }
    // test: kis kerek fémtest, kék-zöld kupola, villogó zöld fény, apró hajtómű hátul
    const body = g.createRadialGradient(-1.5, -1.5, .5, 0, 0, 5.5); body.addColorStop(0, '#e8eef6'); body.addColorStop(.6, '#7a889a'); body.addColorStop(1, '#2a3340');
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 5.6, 4.6, 0, 0, tau); g.fill(); g.strokeStyle = '#1a222c'; g.lineWidth = .6; g.stroke();
    g.fillStyle = '#123a2a'; g.beginPath(); g.arc(1.6, 0, 2.2, 0, tau); g.fill();
    const blink = .5 + .5 * Math.sin(elapsed * 8); g.fillStyle = 'rgba(125,255,176,' + (.6 + .4 * blink) + ')'; g.beginPath(); g.arc(1.9, -.3, 1.1, 0, tau); g.fill();
    g.fillStyle = 'rgba(140,220,255,' + (.5 + .3 * Math.sin(elapsed * 20)) + ')'; g.beginPath(); g.arc(-5.6, 0, 1.4, 0, tau); g.fill();
    }

  }
  g.restore();
  // felszálló zöld számok és + jelek
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const k = 1 / Math.max(.5, camera.scale);
  for (const f of repairFx.floats) {
    const life = f.big ? 1.4 : 1, t = f.age / life, x = px + f.dx, y = py + f.dy - f.age * (f.big ? 34 : 26);
    g.globalAlpha = Math.max(0, 1 - t * t);
    g.font = (f.big ? 'bold ' + 13 * k : 'bold ' + 10 * k) + 'px system-ui, sans-serif';
    g.lineWidth = 2.5 * k; g.strokeStyle = 'rgba(0,30,10,.75)'; g.strokeText(f.text, x, y);
    g.fillStyle = f.color || (f.big ? '#7dffb0' : '#b8ffd2'); g.fillText(f.text, x, y);
  }
  g.restore();
}
function rocketCoolMult() { return (cpuOn('rocketTurbo') ? .5 : 1) * (cpuOn('napvihar_cpu') ? .92 : 1) * formation().rocketCool; }
function mineCoolMult() { return cpuOn('mine2') ? .5 : cpuOn('mine1') ? .75 : 1; }
function refillRockets(key) {
  if (!cpuOn('rocketBuy') || (profile.stock[key] || 0) >= 100) return;
  const g = market.find(e => e[0] === key), c = crystalMarket.find(e => e[0] === key);
  if (g) { const cost = g[2] * 500 / g[1]; if (profile.credits < cost) return; profile.credits -= cost; profile.stock[key] += 500; notify('+500 ' + (rocketTypes[key] || salvoTypes[key]).name + ' (Rakétapótló, ' + fmt(cost) + ' G)'); return; }
  if (c) { const cost = c[2] * 500 / c[1]; if (profile.crystals < cost) return; profile.crystals -= cost; profile.stock[key] += 500; notify('+500 ' + c[3] + ' (Rakétapótló, ' + fmt(cost) + ' ' + crystalName + ')'); }
}
let instaReady = 0;
function useInstaShield() {
  if (!cpuOn('instaShield')) { notify('Ehhez Villámpajzs CPU kell (Bolt · CPU)'); return; }
  if (instaReady > elapsed) { notify('A Villámpajzs még tölt · ' + Math.ceil(instaReady - elapsed) + ' mp'); return; }
  if ((profile.stock.mine || 0) < 10 || (profile.xenit || 0) < 100) { notify('A Villámpajzshoz 10 Akna és 100 ' + rareOre + ' kell'); return; }
  profile.stock.mine -= 10; profile.xenit -= 100; player.invuln = elapsed + 3; instaReady = elapsed + 30 * mineCoolMult();
  snd('kepesseg'); burst(player.x, player.y, '#ffd23c', 26); notify('Villámpajzs · 3 mp sebezhetetlenség'); saveProfile(); refreshSlots();
}
function refillAmmo(ammo) {
  if (!cpuOn('ammoBuy') || ammo === 'laser' || profile.stock[ammo] >= 100) return;
  const offer = crystalMarket.find(entry => entry[0] === ammo);
  if (!offer || profile.crystals < offer[2] * 10) return;
  profile.crystals -= offer[2] * 10; profile.stock[ammo] += offer[1] * 10;
  notify('+' + offer[1] * 10 + ' ' + offer[3] + ' (Lőszerpótló, ' + fmt(offer[2] * 10) + ' ' + crystalName + ')');
}
// ===== Vereség-panel (Sanyi vázlata, jóváhagyva): a játékon belül, négy javítással ritkasági színekben =====
const repairOptions = [
  {rar:'common', name:'Alap javítás', label:'Közönséges', text:'Újraéledés az anyahajónál <b>10% életerővel</b>', hp:.1, shield:0, home:true},
  {rar:'rare', name:'Javítókészlet', label:'Ritka', text:'Újraéledés az anyahajónál <b>50% életerővel</b>, teli pajzzsal', hp:.5, shield:1, home:true, credits:2500},
  {rar:'epic', name:'Helyszíni javítás', label:'Epikus', text:'Újraéledés <b>ott, ahol elestél</b>, 70% életerővel', hp:.7, shield:.5, crystals:20},
  {rar:'legend', name:'Teljes helyreállítás', label:'Legendás', text:'Helyben, <b>100% életerő</b> + 5 mp sebezhetetlenség', hp:1, shield:1, crystals:60, invuln:5}];
const wrenchSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0 5 5L22 13.6a7 7 0 0 1-8.6 1.2L6 22.2a2.1 2.1 0 0 1-3-3l7.4-7.4A7 7 0 0 1 11.6 3.2l2.3 2.3z" fill="currentColor" stroke="#0b0f18" stroke-width="1"/><circle cx="4.6" cy="20.6" r="1" fill="#0b0f18"/></svg>';
function openDefeat() {
  if (mode === 'defeat') return;
  profile.resume = null; saveProfile(); // vereség után az anyahajónál kezdesz
  snd('vereseg'); mode = 'defeat'; keys.clear(); heldBoost = false; transit = null; updateGatePanel(); autoFire = false; selected = null;
  const by = player.lastHitBy, unit = by && typeof by === 'object' ? by : null;
  const who = by === 'radiation' ? 'A térkép szélén a <b class="foe">sugárzás</b> felőrölte a ' + models[hull].name + ' páncélját.'
    : unit?.faction !== undefined && unit ? 'A <b class="foe">' + unit.name + '</b> (' + factions[unit.faction].name + ') szétlőtte a ' + models[hull].name + ' hajódat.'
    : unit ? 'Egy <b class="foe">' + (models[unit.type]?.name || 'ellenség') + '</b> szétlőtte a ' + models[hull].name + ' hajódat.'
    : 'A ' + models[hull].name + ' megsemmisült.';
  // a raktér egy része elvész: minden ércből 10%
  const lost = [];
  ['Ferron', 'Nebulit', 'Pyrion'].forEach((n, i) => { const k = Math.floor((profile.minerals[i] || 0) * .1); if (k) { profile.minerals[i] -= k; lost.push(k + ' ' + n); } });
  const kx = Math.floor((profile.xenit || 0) * .1); if (kx) { profile.xenit -= kx; lost.push(kx + ' ' + rareOre); }
  saveProfile(); hud();
  document.getElementById('defeat')?.remove();
  const box = document.createElement('div'); box.id = 'defeat';
  box.innerHTML = '<div class="defeat-card" role="dialog" aria-label="Vereség"><div class="defeat-head"><span class="defeat-boom">💥</span><div><p class="defeat-kicker">Vereség</p><h2>Megtámadtak, a hajód megsemmisült</h2></div></div>'
    + '<p class="defeat-text">' + who + ' A hajód súlyos károkat szenvedett: a páncél átszakadt, a pajzsgenerátor leállt.</p>'
    + '<p class="defeat-lost">' + (lost.length ? 'Elveszett a raktérből: ' + lost.join(' · ') : 'A raktér épen maradt.') + '</p>'
    + '<p class="defeat-sub">Hajó megjavítása</p><div class="defeat-list"></div></div>';
  const list = box.querySelector('.defeat-list');
  for (const o of repairOptions) {
    const price = o.credits ? fmt(o.credits) + ' G' : o.crystals ? o.crystals + ' ' + crystalName : 'Ingyenes';
    const can = (profile.credits || 0) >= (o.credits || 0) && (profile.crystals || 0) >= (o.crystals || 0);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'repair-opt rar-' + o.rar + (can ? '' : ' poor'); b.disabled = !can;
    b.innerHTML = '<span class="repair-ico">' + wrenchSvg + '<i class="rar-seal">★</i></span><span class="repair-body"><b>' + o.name + '</b><small>' + o.label + '</small><br><span>' + o.text + '</span></span><span class="repair-price">' + (can ? price : 'Kevés: ' + price) + '</span>';
    b.addEventListener('click', () => repairShip(o)); list.append(b);
  }
  document.body.append(box);
  list.querySelector('button:not([disabled])')?.focus();
}
function repairShip(o) {
  if ((profile.credits || 0) < (o.credits || 0) || (profile.crystals || 0) < (o.crystals || 0)) return;
  profile.credits -= o.credits || 0; profile.crystals -= o.crystals || 0; saveProfile();
  document.getElementById('defeat')?.remove();
  for (const enemy of targets) if (enemy.combatTarget === player) enemy.combatTarget = null;
  snd('javit'); shots = shots.filter(s => !s.hostile); player.lastHitBy = null;
  if (o.home) { mode = 'play'; if (!homeJump()) { player.x = width / 2; player.y = height / 2; centerCamera(); } }
  player.hp = Math.max(1, Math.round(maxHp() * o.hp)); player.shield = Math.round(shieldCapacity() * o.shield);
  player.delay = 0; player.destination = null; player.invuln = o.invuln ? elapsed + o.invuln : 0;
  repairNote?.(player.hp);
  setMode('play'); hud();
  notify(o.name + ' · a hajó ' + Math.round(o.hp * 100) + '% életerővel újra harcképes' + (o.invuln ? ' · 5 mp sebezhetetlen' : ''));
}
function homeJump() {
  if (gateRun) { notify('A kapuból csak a végén vagy feladással lehet kijutni (Kapuk fül)'); return false; }
  if (transit) { notify('Ugrás közben nem lehet'); return false; }
  const home = homeSector(), base = maps[home].base;
  if (!base) { notify('Nincs hová hazaugrani'); return false; }
  const previous = sector;
  sectorStates[previous] = {targets, drops, wave, nextWave, mines};
  sector = home;
  ({targets, drops, wave, nextWave, mines} = sectorStates[sector] ?? {targets:[], drops:[], wave:0, nextWave:1.15, mines:[]});
  if (!sectorStates[sector]) seedSector();
  for (const enemy of targets) if (enemy.combatTarget === player) enemy.combatTarget = null;
  autoFire = false; selected = null; shots = []; player.destination = null;
  player.x = base.x; player.y = base.y + 340;
  centerCamera(); refreshSlots();
  notify('Hazaugrás · ' + maps[sector].name);
  return true;
}
function setCloak(on) {
  if (playerCloak === on) return;
  playerCloak = on;
  if (on) { for (const enemy of targets) if (enemy.combatTarget === player) enemy.combatTarget = null; notify('Álcázva · amíg nem lősz, nem látnak'); }
  else notify('Az álcád lehullott');
}
// ===== Kártyák ikonnal, árral és info gombbal (bolt és a többi lap) =====
icons.eqlaser = '<path d="M3 14h11l2-2h5v4h-5l-2-2" fill="#2a3446" stroke="#9aaac0" stroke-width="1"/><rect x="3" y="11" width="11" height="6" rx="1.5" fill="#3a4a62" stroke="#c8d6ea" stroke-width=".9"/><path d="M21 14h2" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round"/><circle cx="7" cy="14" r="1.4" fill="#ff7a6a"/>';
icons.eqshield = '<path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5z" fill="#123a5a" stroke="#7fd0ff" stroke-width="1.4"/><path d="M12 6l4 1.5v3.5q0 4-4 6.5-4-2.5-4-6.5V7.5z" fill="#4aa8ff" opacity=".7"/>';
icons.eqengine = '<rect x="3" y="8" width="11" height="8" rx="2" fill="#2a3446" stroke="#c8d6ea" stroke-width=".9"/><path d="M14 9l4-2v10l-4-2z" fill="#5a6a80" stroke="#c8d6ea" stroke-width=".8"/><path d="M18 10q4 2 0 4" fill="#ffb566"/><path d="M5 12h7" stroke="#7fd0ff" stroke-width="1.2"/>';
icons.cpu = '<rect x="6" y="6" width="12" height="12" rx="1.5" fill="#1c2a3e" stroke="#5ff6f0" stroke-width="1.2"/><rect x="9" y="9" width="6" height="6" fill="#5ff6f0" opacity=".6"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3" stroke="#9aaac0" stroke-width="1"/>';
icons.launcher = '<rect x="3" y="9" width="16" height="8" rx="1.5" fill="#2a3446" stroke="#c8d6ea" stroke-width=".9"/><circle cx="7" cy="13" r="1.8" fill="#ffb566"/><circle cx="11" cy="13" r="1.8" fill="#ffb566"/><circle cx="15" cy="13" r="1.8" fill="#ffb566"/><path d="M19 11h3v4h-3" fill="#5a6a80"/>';
icons.xenit = '<path d="M12 2l6 6-2 12h-8l-2-12z" fill="#7a3cff" stroke="#e0ccff" stroke-width="1"/><path d="M12 2v18M6 8h12" stroke="#e0ccff" stroke-width=".6" opacity=".7"/>';
const gemIcon = (c, d='#ffffff') => '<ellipse cx="12" cy="13" rx="10" ry="8" fill="'+c+'" opacity=".15"/><path d="M5 10l4-6h6l4 6-7 11z" fill="'+c+'" stroke="'+d+'" stroke-width=".9" stroke-linejoin="round"/><path d="M5 10h14M9 4l3 6 3-6M12 10v11" stroke="'+d+'" stroke-width=".6" opacity=".6" fill="none"/>';
const oreIcon = c => '<ellipse cx="12" cy="14" rx="10" ry="7" fill="'+c+'" opacity=".15"/><path d="M3 15l4-8 5 2 4-4 5 7-3 7H6z" fill="#2a3446" stroke="'+c+'" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 11l2 3M14 9l1 4M11 16l3-1" stroke="'+c+'" stroke-width="1.6" stroke-linecap="round"/>';
const barIcon = (c, d) => '<ellipse cx="12" cy="15" rx="10" ry="6" fill="'+c+'" opacity=".15"/><path d="M3 15l4-6h12l2 6-4 4H5z" fill="'+c+'" stroke="'+d+'" stroke-width="1"/><path d="M7 9l-2 6h16M19 9l-2 6" stroke="'+d+'" stroke-width=".7" fill="none" opacity=".7"/>';
const blobIcon = c => '<path d="M5 14q-1-7 6-9 8-1 9 6 1 7-7 9-7 1-8-6z" fill="'+c+'" opacity=".85" stroke="#ffffff" stroke-width=".8"/><circle cx="9" cy="10" r="1.6" fill="#ffffff" opacity=".8"/>';
const partIcon = c => '<rect x="4" y="6" width="16" height="12" rx="2" fill="#1c2a3e" stroke="'+c+'" stroke-width="1.2"/><path d="M7 10h10M7 14h6" stroke="'+c+'" stroke-width="1.4"/><circle cx="17" cy="14" r="1.4" fill="'+c+'"/>';
Object.assign(icons, {ore0:oreIcon('#5aa8ff'), ore1:oreIcon('#b07cff'), ore2:oreIcon('#ff5a4a'), dust:gemIcon('#ffe08a'),
  alloy:barIcon('#8fd8ff','#e8f8ff'), glowstone:barIcon('#ff9a3c','#ffe0c0'), hardAlloy:barIcon('#ffd23c','#fff4c0'), starSteel:barIcon('#f2e8ff','#ffffff'),
  gel:blobIcon('#7dff8f'), prism:gemIcon('#8fe8ff'), plasma:blobIcon('#ff6fe0'), scrapIron:oreIcon('#9aaac0'), cube:gemIcon('#5ff6f0'), gold:gemIcon('#ffcc33'),
  cable:partIcon('#ffe08a'), nanocase:partIcon('#9aaac0'), socket:partIcon('#8fe8ff'), condenser:partIcon('#7dff8f'), hybrid:partIcon('#ff7fd0'), transistor:partIcon('#ffb566'),
  gatePart:'<path d="M4 20V9a8 8 0 0116 0v11" fill="none" stroke="#5ff6f0" stroke-width="2.4"/><path d="M8 20v-9a4 4 0 018 0v9" fill="none" stroke="#5ff6f0" stroke-width="1" opacity=".6" stroke-dasharray="2 2"/>',
  mapPart:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#2a3446" stroke="#ffe08a" stroke-width="1"/><path d="M9 4v14M15 6v14" stroke="#ffe08a" stroke-width=".7"/><path d="M6 12l4-2 3 3 4-3" stroke="#ff7a6a" stroke-width="1.2" fill="none"/>',
  logbook:'<rect x="5" y="3" width="14" height="18" rx="1.5" fill="#3a2a1c" stroke="#ffcf7f" stroke-width="1"/><path d="M8 7h8M8 10h8M8 13h5" stroke="#ffcf7f" stroke-width="1"/>',
  laserUp:'<path d="M12 3l6 7h-4v9h-4v-9H6z" fill="#ff7a6a" stroke="#ffe0d8" stroke-width=".8"/>',
  shieldUp:'<path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5z" fill="#123a5a" stroke="#7fd0ff" stroke-width="1.4"/><path d="M12 7l4 4h-2.5v5h-3v-5H8z" fill="#7fd0ff"/>'});
function recipeCard(grid, r, icon, give, after) {
  const parts = Object.entries(r.cost);
  itemCard(grid, {icon, name:r.name + (r.yieldAmount > 1 ? ' ×' + r.yieldAmount : ''), have:'Van: ' + fmt((r.stockKey ? profile.stock[r.stockKey] : have(r.key)) || 0), need:parts.map(([k, n]) => [k, n, have(k) || 0]),
    info:[['Fajta', r.tier], ['Kell', r.need], ['Kapsz', (r.yieldAmount || 1) + ' db'], ...(r.stockKey ? itemStats(r.stockKey) : [])], action:'Gyártás', disabled:!r.can(), buy:() => { if (!r.can()) return; r.pay(); give(); saveProfile(); after(); }});
}
function infoDot(card, icon, name, rows) {
  const dot = document.createElement('span'); dot.className = 'info-btn'; dot.textContent = 'i'; dot.title = 'Infó'; dot.setAttribute('role', 'button');
  dot.addEventListener('click', event => { event.stopPropagation(); event.preventDefault(); itemInfo(icon, name, rows); });
  card.append(dot); return dot;
}
icons.sun = '<circle cx="12" cy="12" r="5" fill="#ffd23c"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#ffd23c" stroke-width="1.6" stroke-linecap="round"/>';
icons.core = '<circle cx="12" cy="12" r="9" fill="#1c2a3e" stroke="#5ff6f0" stroke-width="1.2"/><circle cx="12" cy="12" r="4" fill="#5ff6f0"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5" stroke="#5ff6f0" stroke-width="1"/>';
icons.storage = '<ellipse cx="12" cy="12" rx="10" ry="5" fill="none" stroke="#8fd8ff" stroke-width="2"/><rect x="8" y="8" width="8" height="8" rx="1" fill="#2a3446" stroke="#c8d6ea"/>';
icons.gateIcon = '<path d="M4 21V10a8 8 0 0116 0v11" fill="none" stroke="#5ff6f0" stroke-width="2.4"/><ellipse cx="12" cy="14" rx="5" ry="6" fill="#5ff6f0" opacity=".35"/>';
// ===== Fokozatonként más felszerelés-ikon: a gyengétől a jóig nő a mérete, a részlete és a színe =====
const equipTier = {medlaser:[1,1], laser1:[1,3], laser2:[2,3], laser3:[3,3], needle:[1,3], hunt1:[2,3], hunt2:[3,3], engine1:[1,6], engine2:[2,6], engine3:[3,6], engine4:[4,6], engine5:[5,6], engine6:[6,6], shield1:[1,6], shield2:[2,6], shield3:[3,6], shield4:[4,6], shield5:[5,6], shield6:[6,6]};
function tierWrap(svg, t, max) { const k = .62 + .38 * (t - 1) / Math.max(1, max - 1), off = 12 * (1 - k); return '<g transform="translate(' + off + ' ' + off + ') scale(' + k + ')">' + svg + '</g>'; }
function laserTierIcon(q, beam, t) {
  let g = '<ellipse cx="12" cy="13" rx="11" ry="7" fill="' + q + '" opacity="' + (.08 + t * .06) + '"/>';
  if (t >= 2) g += '<path d="M5 10l2-3h5l1 3z" fill="' + q + '" opacity=".75"/>';
  if (t >= 3) g += '<path d="M5 16l2 3h5l1-3z" fill="' + q + '" opacity=".75"/>';
  g += '<rect x="2.5" y="9.5" width="11" height="7" rx="1.6" fill="#2a3446" stroke="' + q + '" stroke-width="1"/>';
  const n = Math.min(3, t);
  for (let i = 0; i < n; i++) { const y = 13 - (n - 1) * 1.7 + i * 3.4; g += '<rect x="13.5" y="' + (y - .9) + '" width="' + (5 + t) + '" height="1.8" rx=".6" fill="#c8d6ea"/><circle cx="' + (19 + t) + '" cy="' + y + '" r="' + (.9 + t * .25) + '" fill="' + beam + '"/>'; }
  g += '<circle cx="7" cy="13" r="' + (1.2 + t * .35) + '" fill="' + beam + '"' + (t >= 3 ? ' stroke="#fff" stroke-width=".5"' : '') + '/>';
  return g;
}
// Pajzsgenerátor (2026-12-16, Sanyi mintaképe alapján, saját rajz): álló fémhenger, felül izzó energiagyűrű,
// középen a fokozat színes sávja, bordák; magasabb fokozaton több gyűrű és erősebb fény.
function shieldTierIcon(q, t) {
  // laposabb, szögletes doboz: letört sarkú ház, elöl a fokozat színes sávja, felül lapos energialemez, fölötte gyűrűk
  let g = '<ellipse cx="12" cy="19.6" rx="8" ry="1.2" fill="' + q + '" opacity=".25"/>';
  for (let i = 0; i < Math.min(3, t); i++) g += '<ellipse cx="12" cy="' + (8.2 - i * .9) + '" rx="' + (6.5 + i * 1.5) + '" ry="' + (1.3 + i * .3) + '" fill="none" stroke="' + q + '" stroke-width=".7" opacity="' + (.75 - i * .2) + '"/>';
  g += '<path d="M3.5 11l1.6-1.8h13.8l1.6 1.8v6.6l-1.6 1.6H5.1l-1.6-1.6z" fill="#3a4658" stroke="#c8d6ea" stroke-width=".9"/>'
    + '<path d="M5.1 9.2l1.4 1.6h11l1.4-1.6" fill="none" stroke="#8a9ab0" stroke-width=".7"/>'
    + '<rect x="4.6" y="13" width="14.8" height="2.4" fill="' + q + '"/><path d="M6.5 14.2h2M15.5 14.2h2" stroke="#fff" stroke-width=".6" opacity=".7"/>'
    + '<path d="M8 11.8v.8M10 11.8v.8M12 11.8v.8M14 11.8v.8M16 11.8v.8" stroke="#1a2230" stroke-width=".8"/>'
    + '<rect x="7" y="16.6" width="10" height="1.4" rx=".4" fill="#1a2230"/>'
    + '<rect x="8.5" y="8.4" width="7" height="1.6" rx=".5" fill="#55657c" stroke="#c8d6ea" stroke-width=".6"/><rect x="9.6" y="8.8" width="4.8" height=".8" fill="' + q + '" opacity="' + (.5 + t * .12) + '"/>';
  if (t >= 4) g += '<circle cx="12" cy="7" r=".8" fill="#fff"/>';
  return g;
}
function engineTierIcon(q, t) {
  // laposabb, szögletes gépház: letört tetejű doboz, elöl kémlelő a fokozat színében, oldalt szögletes tartály, hátul izzó fúvókák
  const flame = 2 + t * .5, n = t >= 4 ? 2 : 1;
  let g = '<path d="M3.5 18.6h17l-1.2 1.8H4.7z" fill="#2a3446" stroke="#9fb0c8" stroke-width=".7"/>'
    + '<path d="M4 18.6v-6l2.4-2.6h9.8l2.4 2.6v6z" fill="#3a4658" stroke="#c8d6ea" stroke-width="1"/>'
    + '<path d="M6.4 10l1.2 1.6h7.4l1.2-1.6" fill="none" stroke="#8a9ab0" stroke-width=".7"/>'
    + '<rect x="6.2" y="13" width="5.4" height="3.2" rx=".6" fill="#141b28" stroke="#9fb0c8" stroke-width=".6"/><rect x="7" y="13.8" width="3.8" height="1.6" rx=".4" fill="' + q + '" opacity=".9"/>'
    + '<rect x="18.6" y="12.2" width="2.8" height="6.2" rx=".6" fill="#55657c" stroke="#c8d6ea" stroke-width=".8"/><path d="M18.6 14.2h2.8M18.6 16.4h2.8" stroke="#1a2230" stroke-width=".6"/>';
  for (let i = 0; i < Math.min(4, Math.ceil(t / 1.5)); i++) g += '<path d="M13 ' + (12.6 + i * 1.4) + 'h3.6" stroke="#1a2230" stroke-width=".8"/>';
  for (let i = 0; i < n; i++) { const y = n === 1 ? 15.4 : 13.8 + i * 3; g += '<rect x="2.2" y="' + (y - 1) + '" width="1.8" height="2" fill="#55657c" stroke="#c8d6ea" stroke-width=".4"/><path d="M2.2 ' + (y - .8) + 'q-' + flame + ' .8 0 1.6z" fill="' + q + '"/>'; }
  if (t >= 5) g += '<path d="M7 9.4l1-1.4h8l1 1.4" fill="none" stroke="' + q + '" stroke-width=".9"/>';
  return g;
}
// Codex 3D drónok (Dronok-NOVA V3): 4 fajta × 10 szint, felülnézeti képek (orr felfelé), méret szintenként a Codex szerint
const droneSize3d = {pille:[.329,.414,.517,.573,.639,.714,.808,.855,.902,.94], lampas:[.35,.44,.55,.61,.68,.76,.86,.91,.96,1], dongo:[.357,.449,.561,.622,.694,.775,.877,.928,.979,1.02], mennyko:[.364,.458,.572,.634,.707,.79,.894,.946,.998,1.04]};
const droneImgs = {};
// Drón design a Szerelődokkból (profile.design.drone): 's:Név' sima (átszínezés, minden drónra), 'e:kulcs' esemény (csak 10. szintű drónra), 'p:fájl' prémium (minden drónra)
function droneDesign(level) {
  const id = typeof profile !== 'undefined' && profile.design?.drone; if (!id) return null;
  const kind = id[0], name = id.slice(2);
  if (kind === 's') { const d = (window.PROTO_DPLAIN || []).find(x => x[0] === name); return d ? {id, color:d[1], filter:d[2]} : null; }
  if (kind === 'e') return level >= 10 ? {id, file:'items/drones/look-' + name + '.png', scale:1} : null;
  return {id, file:'proto/premium/' + name + '.png', scale:.72}; // a prémium képen a drón kitölti a lapot
}
function droneDesignImg(design, type, level) {
  const src = design.file || droneFile(type, level, true), key = design.id + '|' + src; let e = droneImgs[key];
  if (!e) { e = droneImgs[key] = {ready:null}; const im = new Image(); im.onload = () => {
      if (!design.filter) { e.ready = im; return; }
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d');
      if (g.filter !== undefined) { g.filter = design.filter; g.drawImage(im, 0, 0); }
      else { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = design.color; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); }
      e.ready = cv; };
    im.src = src; }
  return e.ready;
}
function droneFile(type, level, plain) {
  if (!plain && typeof profile !== 'undefined') {
    if (profile.droneLook && droneLooks[profile.droneLook]) return 'items/drones/look-' + profile.droneLook + '.png';
    if (level >= 10 && profile.droneEvent && droneEvents[profile.droneEvent]) return 'items/drones/' + type + '-10-' + profile.droneEvent + '.png';
  }
  return 'items/drones/' + type + '-' + String(level).padStart(2, '0') + '.png';
}
// burkolatnál a kép átfestve a burkolat színére (a világos részek színt kapnak)
function droneImg(type, level, skin, plain) { // plain: gépi pilóta drónja, a te kinézeted nélkül
  if (hudSettings.icons3d === false || !droneSize3d[type]) return null;
  const special = !plain && typeof profile !== 'undefined' && (profile.droneLook || (level >= 10 && profile.droneEvent));
  if (special) skin = '';
  const key = droneFile(type, level, plain) + (skin || ''); let e = droneImgs[key];
  if (!e) { e = droneImgs[key] = {ready:null}; const im = new Image(); im.onload = () => {
      if (!skin || !droneSkins[skin]) { e.ready = im; return; }
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d');
      g.drawImage(im, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = droneSkins[skin].color; g.fillRect(0, 0, cv.width, cv.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); e.ready = cv; };
    im.src = droneFile(type, level, plain); }
  return e.ready;
}
const droneSvgCache = {};
function droneScale(level) { return .6 * (1 + (level - 1) * .1); } // 1. szint 100%, 10. szint 190%
function droneSvg(type, level, skin) {
  if (hudSettings.icons3d !== false && droneSize3d[type] && !skin) return '<image href="' + droneFile(type, level, true) + '" x="0" y="0" width="24" height="24"/>';
  const c = droneSkins[skin]?.color || droneTypes[type].color, key = type + level + c;
  if (!droneSvgCache[key]) { const cv = document.createElement('canvas'); cv.width = cv.height = 72; const g = cv.getContext('2d'); const k = 1.65 + level * .145;
    g.translate(36, 36); g.rotate(-Math.PI / 2); g.scale(k, k); drawDroneBody(g, type, level, c); droneSvgCache[key] = cv.toDataURL(); }
  return '<image href="' + droneSvgCache[key] + '" x="0" y="0" width="24" height="24"/>';
}
function droneIcon(type, level = 1, skin = '') { const key = 'drone_' + type + level + skin; icons[key] ||= droneSvg(type, level, skin); return key; }
// a drónok ív alakban a hajó mögött; szintenként nagyobbak, a 4. szinttől szárnyuk nő
// A raj nem egyszerre fordul a hajóval: lassabban követi az irányt, és nagy fordulónál
// közelebb húzódik a hajóhoz (összemegy), majd a fordulás után újra szétnyílik az alakzatba.
const droneTurn = {a:null, t:0, s:1};
// ===== Szárnysegéd (saját P.E.T.): kis kísérőhajó, saját szintekkel és üzemanyaggal =====
// 1. lépés: vásárlás, 15 szint, üzemanyag, indítás/leállítás (E), lövés a célpontodra, lelövés és javítás.
const petMaxLevel = 15, petPrice = 100000, petStartFuel = 5000, petFuelPack = [1000, 500];
const pet = {x:0, y:0, angle:0, hp:0, shield:0, cool:0, flash:0, hitAt:-99, on:false};
function petXpNeed(l) { return Math.round(800 * l * l); }           // összes tapasztalat az l. szinthez
function petLevel() { return profile.pet?.level || 0; }
// helyek: a szint engedi (lézer 1→12, generátor 2→22), a többletet Csillagszívért kell megnyitni
function petSlotMax(kind, L = petLevel()) { return kind === 'laser' ? Math.min(12, 1 + Math.round(L * 11 / 15)) : Math.min(22, 2 + Math.round(L * 20 / 15)); }
function petSlotOpen(kind) { const d = profile.pet; return kind === 'laser' ? (d.openL ||= 1) : (d.openG ||= 2); }
function petSlotCost(kind, n) { return kind === 'laser' ? 1500 + (n - 2) * 2100 : 2500 + (n - 3) * 3000; } // a DarkOrbit-ár fele
function petSlotLevel(kind, n) { for (let l = 0; l <= petMaxLevel; l++) if (petSlotMax(kind, l) >= n) return l; return petMaxLevel; }
function petGear() { const d = profile.pet; d.lasers ||= []; d.gens ||= []; return d; }
function petLasers() { return profile.pet ? petGear().lasers.length : 0; }
function petHpUpCost(n) { return 2500 * n; }                     // n. életfejlesztés ára (Csillagszív), a DO-ár fele
function petShieldBonus() { return Math.ceil(petLevel() / 2) * .02; } // páratlan szinteken +2% pajzs
function petDamageBonus() { return Math.floor(petLevel() / 2) * .02; } // páros szinteken +2% sebzés
function petMaxHp() { return Math.round(maxHp() * .6 * (1 + (profile.pet?.hpUp || 0) * .1)); } // élet: a boltban fejleszthető, szintenként egyszer
// páncél (Sanyi 2026-12-25): a páncélmodul adja, fokozatonként az élet 10%-a (I. +10% … VI. +60%). A pajzs után, az élet előtt fogy.
// Nem kopik el: ha 10 mp-ig nem éri találat, másodpercenként 3% visszatöltődik; a bázison indítva tele van. A gépi pilótákéra is ez érvényes.
const miraArmor = (maxHp, mod) => mod ? Math.round(maxHp * .1 * mod) : 0;
// saját raktér (Sanyi 2026-12-25): alapból 100, a Raktármodul (I–VI) növeli. Amit a M.I.R.A. szed fel, előbb ide kerül, aztán a hajóba;
// a saját bázison magától átpakolja a hajó rakterébe, onnan adható el. A gépi pilótákéra is ez érvényes.
const holdModAdd = [100, 200, 350, 500, 750, 1000], holdModPrice = [2000, 5000, 12000, 25000, 50000, 100000];
const miraHold = mod => 100 + (mod ? holdModAdd[mod - 1] : 0);
let petPicks = false; // igaz, amíg épp a M.I.R.A. vesz fel valamit
function petCargo() { const h = profile.pet.hold ||= {ore:[0, 0, 0], xen:0}; return h; }
function petHoldCap() { return profile.pet ? miraHold(profile.pet.holdMod) : 0; }
function petHoldLoad() { if (!profile.pet) return 0; const h = petCargo(); return h.ore.reduce((a, b) => a + b, 0) + h.xen; }
function petHoldFree() { return Math.max(0, petHoldCap() - petHoldLoad()); }
function petUnload() { // a bázison: minden a hajóba
  if (!profile.pet || !petHoldLoad() || !canRefit()) return 0;
  const h = petCargo(), n = petHoldLoad(); h.ore.forEach((k, i) => { profile.minerals[i] += k; }); profile.xenit = (profile.xenit || 0) + h.xen; profile.pet.hold = {ore:[0, 0, 0], xen:0}; saveProfile(); return n;
}
function petArmorMax() { return miraArmor(petMaxHp(), profile.pet?.armorMod); }
function miraArmorRegen(m, max, dt) { m.armorMax = max; m.armor = Math.min(max, m.armor ?? max); if (elapsed - m.hitAt > 10) m.armor = Math.min(max, m.armor + max * .03 * dt); }
function miraArmorHit(m, dmg) { const took = Math.min(m.armor || 0, dmg); if (took > 0) m.armor -= took; return dmg - took; }
function petMaxShield() {
  if (!profile.pet) return 0; const sum = petGear().gens.reduce((t, k) => t + (equipByKey[k]?.shield || 0), 0);
  return Math.round(models[hull].shield * .5 * (.2 + .8 * Math.min(4, Math.sqrt(sum / 2000))) * (1 + petShieldBonus()));
}
function petAbsorb() { const g = petGear().gens.map(k => equipByKey[k]).filter(x => x?.shield), sum = g.reduce((t, x) => t + x.shield, 0); return sum ? g.reduce((t, x) => t + x.absorb * x.shield, 0) / sum : .5; }
function petEngine() { return petGear().gens.reduce((t, k) => t + (equipByKey[k]?.speed || 0), 0); }
function petShotDamage(target, ammo) {
  const pilot = target.faction !== undefined;
  const sum = petGear().lasers.reduce((t, k) => { const l = equipByKey[k]; return t + (pilot ? (l.pvp || l.power) : l.power * (l.alien || 1)); }, 0);
  const mult = ammo === 'xa' && pilot ? 2 : ammo === 'pvp' && pilot ? 5 : (ammoMult[ammo] || 1);
  return models[hull].damage * sum / 65 * .2 * mult * (1 + petDamageBonus()); // tele (12 lézer) kb. a hajó sebzésének fele-kétharmada
}
function petFuelUse() { return .5 + petLevel() * .08; }             // üzemanyag másodpercenként
function petRepairCost() { return 1000 + petLevel() * 1500; }
// a játékos M.I.R.A.-t lát; a régi mentésekben még „Szárnysegéd” a neve (Sanyi 2026-12-25)
const petNameMax = 9, petNameClean = s => [...String(s).replace(/[<>&\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim()].slice(0, petNameMax).join('').trim(); // saját név: 1–9 karakter
const petName = d => !d.name || d.name === 'Szárnysegéd' ? 'M.I.R.A.' : d.name;
// mit csináljon: pipával állítható (M.I.R.A. fül)
const petOptLabels = [['fight','Harcoljon (a célpontodra lő)'], ['guard','Védjen (arra lő, aki rád lő, ha nincs célpontod)'], ['heal','Gyógyítson (Javító lézerrel tölti az életedet)'], ['loot','Érceket és zsákmányt szedjen'], ['bonus','Fényládákat szedjen'], ['wisp','Lidércfényeket szedjen'], ['chest','Kincsesládákat nyisson (ha van kulcs)']];
function petOpts() { const d = profile.pet; d.opts ||= {}; for (const [k] of petOptLabels) d.opts[k] ??= true; return d.opts; }
// Sanyi: a Szárnysegédbe tett Javító lézerek a te életedet töltik (legfeljebb 4 számít, másodpercenként kb. 0,8% lézerenként)
function petMeds() { return profile.pet ? Math.min(4, petGear().lasers.filter(k => k === 'medlaser').length) : 0; }
function petWants(drop) {
  const o = petOpts();
  if (drop.chest) return o.chest && canOpenChest(drop);
  if (drop.bonus) return o.bonus;
  if (drop.wisp !== undefined) return o.wisp;
  if (drop.amount > 0 && petHoldFree() <= 0 && cargoCap() <= cargoLoad()) return false; // nem fér el sehol
  return o.loot;
}
function petToggle() {
  const d = profile.pet;
  if (!d) { notify('Még nincs M.I.R.A.-d · Társak → M.I.R.A.'); return; }
  if (pet.on) { pet.on = false; d.hp = pet.hp; d.armorHp = pet.armor; notify(petName(d) + ' visszatért a hangárba'); saveProfile(); return; }
  if (d.dead) { notify('A M.I.R.A.-t lelőtték · előbb javítsd meg (Társak → M.I.R.A.)'); return; }
  if (d.fuel <= 0) { notify('Nincs üzemanyag a M.I.R.A.-ban'); return; }
  pet.on = true; pet.hol = null; pet.x = player.x - 60; pet.y = player.y + 40; pet.angle = player.angle;
  pet.hp = Math.min(petMaxHp(), d.hp ?? petMaxHp()); pet.shield = petMaxShield(); pet.armor = canRefit() ? petArmorMax() : Math.min(petArmorMax(), d.armorHp ?? petArmorMax()); pet.cool = .5;
  notify(petName(d) + ' indul (' + d.level + '. szint)');
}
function petGainXp(points) {
  const d = profile.pet; if (!d || !pet.on || d.level >= petMaxLevel) return;
  d.xp += points;
  while (d.level < petMaxLevel && d.xp >= petXpNeed(d.level + 1)) {
    d.level++; pet.hp = petMaxHp(); pet.shield = petMaxShield(); pet.armor = petArmorMax();
    notify('M.I.R.A. ' + d.level + '. szint! ' + (d.level % 2 ? '+2% pajzs' : '+2% sebzés') + ' · új helyek nyithatók, élet fejleszthető');
    burst(pet.x, pet.y, '#7dffd0', 24);
  }
}
function petStep(dt) {
  const d = profile.pet; if (!d) return;
  if (!pet.on) { if (!d.dead && d.hp !== undefined) d.hp = Math.min(petMaxHp(), d.hp + petMaxHp() * .02 * dt); return; } // hangárban lassan gyógyul
  if (player.hp <= 0) { pet.on = false; d.hp = pet.hp; d.armorHp = pet.armor; return; }
  // ugráskor (haza, kapu, Ugrómodul) a M.I.R.A. is veled ugrik, nem a régi helyéről repül utánad (Sanyi 2026-12-25)
  const volt = pet.hol; pet.hol = {s:sector, x:player.x, y:player.y};
  if (volt && (volt.s !== sector || distance(volt, player) > 300)) { pet.x = player.x - 82; pet.y = player.y - 34; pet.angle = player.angle; pet.v = 0; pet.grab = null; }
  const opts = petOpts();
  let target = opts.fight && selected?.hp > 0 && !isAlly(selected) && distance(player, selected) < 700 ? selected : null;
  let firing = target && (autoFire || selected.combatTarget === player);
  if (!firing && opts.guard) { const foe = targets.filter(u => u.hp > 0 && !isAlly(u) && u.combatTarget === player && distance(u, player) < 650).sort((a, b) => distance(a, pet) - distance(b, pet))[0]; if (foe) { target = foe; firing = true; } }
  // gyűjtés: ha nem harcol, a hajó közelében (600) a legközelebbi kívánt dolgot felszedi
  if (!firing && (!pet.grab || !drops.includes(pet.grab) || distance(pet.grab, player) > 700)) pet.grab = drops.filter(dr => distance(dr, player) < 600 && petWants(dr)).sort((a, b) => distance(a, pet) - distance(b, pet))[0] || null;
  // ha egy másik M.I.R.A. lövi, visszalő rá
  if (opts.guard && elapsed - pet.hitAt < 4 && miraEl(pet.hurtBy) && !isAlly(pet.hurtBy) && distance(pet, pet.hurtBy) < 650) { target = pet.hurtBy; firing = true; }
  if (firing) pet.grab = null;
  d.fuel = Math.max(0, d.fuel - petFuelUse() * dt * (firing ? 1.5 : 1));
  if (d.fuel <= 0) { pet.on = false; d.hp = pet.hp; d.armorHp = pet.armor; notify('Elfogyott a M.I.R.A. üzemanyaga, leállt'); saveProfile(); return; }
  // a hajó bal-felső oldalán repül, hogy a névfelirat ne takarja
  const goal = pet.grab || {x:player.x - 82, y:player.y - 34}, gap = distance(pet, goal);
  // nyugodt tempó tehetetlenséggel: lassan gyorsul és lassít; gyűjtéskor 100, követéskor a hajó sebessége
  if (distance(pet, player) > 1600) { pet.x = goal.x; pet.y = goal.y; pet.v = 0; }
  else { const cap = pet.grab ? 100 * (1 + petEngine() / 30) : shipSpeed() * 1.15, want = gap < 3 ? 0 : Math.min(cap, gap * 1.4), a = bearing(pet, goal);
    pet.v = pet.v || 0; pet.v += Math.max(-300 * dt, Math.min(240 * dt, want - pet.v));
    const step = Math.min(gap, pet.v * dt); pet.x += Math.cos(a) * step; pet.y += Math.sin(a) * step; }
  if (pet.grab && distance(pet, pet.grab) < 22) { // felszedi, ugyanúgy, mintha a hajó venné fel
    const dr = pet.grab; pet.grab = null;
    petPicks = true; let kept; try { kept = collectPickup(dr); } finally { petPicks = false; }
    if (!kept) { drops = drops.filter(x => x !== dr); burst(dr.x, dr.y, '#7dffd0', 8); sndPickup(dr); }
  }
  const want = firing ? bearing(pet, target) : gap > 20 ? bearing(pet, goal) : player.angle;
  let turn = Math.atan2(Math.sin(want - pet.angle), Math.cos(want - pet.angle)); pet.angle += Math.max(-6 * dt, Math.min(6 * dt, turn));
  if (elapsed - pet.hitAt > 4) pet.shield = Math.min(petMaxShield(), pet.shield + petMaxShield() * .08 * dt);
  miraArmorRegen(pet, petArmorMax(), dt);
  miraJavit(pet, miraBotNow(), petMaxHp(), botResting(), dt);
  pet.flash = Math.max(0, pet.flash - dt);
  pet.healBeam = Math.max(0, (pet.healBeam || 0) - dt); pet.healCool = (pet.healCool || 0) - dt;
  if (opts.heal && petMeds() && pet.healCool <= 0 && player.hp > 0 && player.hp < maxHp() && distance(pet, player) < 420) {
    const amount = Math.min(maxHp() - player.hp, petMeds() * Math.max(2, maxHp() * .004));
    player.hp += amount; pet.healCool = .5; pet.healBeam = .25; repairNote?.(amount);
    for (let i = 0; i < 4; i++) { const a = Math.random() * Math.PI * 2; glowSpark(player.x + Math.cos(a) * 10, player.y + Math.sin(a) * 10, Math.cos(a) * 30, Math.sin(a) * 30 - 20, '#4dff8a', .5, 2.5, .7); }
  }
  pet.cool -= dt;
  if (firing && pet.cool <= 0 && petLasers() && distance(pet, target) < 650) {
    // a te épp betöltött lőszeredet használja és fogyasztja; ha elfogy vagy gyógyító, alaplövést ad
    let ammo = laserAmmo.includes(laserMode) && laserMode !== 'heal' && laserMode !== 'ion' ? laserMode : 'laser';
    if (ammo !== 'laser') { if ((profile.stock[ammo] || 0) > 0) profile.stock[ammo]--; else ammo = 'laser'; }
    const colors = {laser:'#7dffd0', pulse:'#4aa8ff', x3:'#4dff5a', x4:'#fff0c0', x6:'#ffa726', xa:'#ffd23c', pvp:'#ff3b6b'};
    fire(pet, bearing(pet, target), false, target, petShotDamage(target, ammo), colors[ammo] || '#7dffd0', sndAmmo[ammo]?.[0] || 'lezer1');
    const shot = shots[shots.length - 1]; shot.credit = true; shot.mira = pet; pet.cool = .5;
  }
}
function petHitTest(shot) {
  if (!pet.on || distance(shot, pet) > (pet.shield > 0 ? 24 : 17)) return false;
  shot.life = 0; pet.hitAt = elapsed; pet.flash = .2; pet.hurtBy = shot.mira || null;
  let dmg = shot.damage * (1 - petArmorReduce()); const took = Math.min(pet.shield, dmg * petAbsorb()); pet.shield -= took; dmg -= took; // páncélmodul: %-os csökkentés; a pajzs a sebzés egy részét elnyeli
  dmg = miraArmorHit(pet, dmg); pet.hp = Math.max(0, pet.hp - dmg); burst(shot.x, shot.y, took ? '#8bbfff' : '#ff766f', 5);
  if (!pet.hp) { pet.on = false; profile.pet.dead = true; profile.pet.hp = 0; delete profile.pet.armorHp; { const h = petCargo(); h.ore = h.ore.map(n => n - Math.floor(n * .1)); h.xen -= Math.floor(h.xen * .1); } // a raktere tizede elvész, mint a hajóé
    burst(pet.x, pet.y, '#ffb378', 26);
    if (cpuOn('petRepair') && profile.credits >= petRepairCost()) { profile.credits -= petRepairCost(); profile.pet.dead = false; profile.pet.hp = petMaxHp(); notify('A M.I.R.A.-t lelőtték · a M.I.R.A.-javító megjavította (' + fmt(petRepairCost()) + ' G)'); }
    else notify('⚠ A M.I.R.A.-t lelőtték! Javítás: Társak → M.I.R.A.');
    saveProfile(); }
  return true;
}
// saját kinézet, 15 fokozat: kerek kis gömbtestből szárnyas, ágyús vadászgép lesz (orr: +x irány)
// 1-3: gömbtest két előre nyúló pengével · 4-6: megnyúlik, karcsúsodik · 7-8: farokuszony, hátsó lábak
// 9: nagy hátranyilazott szárnyak · 10-12: szárnyágyúk (2, 4, 6) · 13: gerinc · 14-15: arany csíkok, izzás
function petShape(g, level, color, scale) {
  const L = Math.max(1, Math.min(15, level || 1)), hull = '#1d4250', dark = '#10262f', gold = '#ffd23c';
  const poly = (pts, fill, stroke, w = 1) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  const mirror = (pts, ...rest) => { poly(pts, ...rest); poly(pts.map(([x, y]) => [x, -y]), ...rest); };
  g.save(); g.scale(scale, scale); g.lineJoin = 'round';
  // nagy szárnyak (9+)
  if (L >= 9) { const span = 19 + (L - 9) * .9;
    mirror([[3, 5], [-5, span], [-11, span + 1.5], [-13, span - 1], [-8, 6]], hull, color, 1.1);
    if (L >= 14) mirror([[-3, 9], [-9, span - 1], [-10.5, span - 1.5], [-5, 9]], gold);
    else mirror([[-4, 10], [-9, span - 2], [-10, span - 2.5], [-5.5, 10]], color + '55'); }
  // szárnyágyúk (10: 2, 11: 4, 12+: 6)
  if (L >= 10) { const guns = [[-3, 12]]; if (L >= 11) guns.push([-1, 8.5]); if (L >= 12) guns.push([-6, 17]);
    for (const [gx, gy] of guns) for (const sy of [-1, 1]) { g.fillStyle = dark; g.fillRect(gx - 2, sy * gy - 1.6, 5, 3.2); g.strokeStyle = color; g.lineWidth = 1; g.strokeRect(gx - 2, sy * gy - 1.6, 5, 3.2); g.fillStyle = '#9fb7c0'; g.fillRect(gx + 3, sy * gy - .6, 7, 1.2); } }
  // farokuszony (7+) és hátsó lábak (8+)
  if (L >= 7) mirror([[-6, 3], [-15, 9], [-16, 7.5], [-10, 2.5]], hull, color, 1);
  if (L >= 8) { g.strokeStyle = '#9fb7c0'; g.lineWidth = 1.2; for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(-8, sy * 4); g.lineTo(-14, sy * 6); g.lineTo(-16, sy * 6); g.stroke(); } }
  // előre nyúló pengék: rövidek, majd hosszú oldalpengék
  const blade = 12 + Math.min(L, 8) * 1.3, bw = L >= 4 ? 2.8 : 3.6, by = L >= 4 ? 4.8 : 6.2;
  mirror([[-4, by], [blade, by - 1], [blade + 2, by - 2.2], [blade - 1, by - bw], [-3, by - bw + .6]], dark, color, 1);
  if (L >= 14) mirror([[0, by - 1.2], [blade - 2, by - 1.6], [blade - 2, by - 2], [0, by - 1.8]], gold);
  // oldalsó hajtóműgondolák (3+), oldalpáncél (6+)
  if (L >= 3) mirror([[-9, 5.5], [-3, 6.2], [-3, 8.6], [-9, 9]], dark, color, .9);
  if (L >= 6) mirror([[-2, 5], [5, 4.6], [3, 7.2], [-3, 7.6]], hull, color, .9);
  // hajtóművek
  const eng = L >= 5 ? [[-9, 0], [-8, 3.6], [-8, -3.6]] : [[-7, 3.2], [-7, -3.2]];
  for (const [ex, ey] of eng) { g.fillStyle = dark; g.beginPath(); g.arc(ex, ey, 2.2, 0, Math.PI * 2); g.fill(); g.fillStyle = color; g.beginPath(); g.arc(ex - 1, ey, 1.1, 0, Math.PI * 2); g.fill(); }
  // törzs: gömbből egyre nyúlánkabb
  const rx = L <= 3 ? 6.5 : 6.5 + (L - 3) * .75, ry = L <= 3 ? 6.5 : Math.max(4.2, 6.5 - (L - 3) * .4);
  g.fillStyle = hull; g.strokeStyle = color; g.lineWidth = 1.3; g.beginPath(); g.ellipse(L <= 3 ? 0 : 1.5, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (L <= 3) { g.strokeStyle = color + '99'; g.lineWidth = .9; g.beginPath(); g.arc(0, 0, 4, 0, Math.PI * 2); g.stroke(); }
  // gerinc (13+) és orrantenna (2+)
  if (L >= 13) poly([[-8, 0], [rx + 3, -1], [rx + 6, 0], [rx + 3, 1]], dark, color, .9);
  if (L >= 2) { g.strokeStyle = '#cfe9ef'; g.lineWidth = 1; g.beginPath(); g.moveTo(rx + 1, 0); g.lineTo(rx + 4 + L * .35, 0); g.stroke(); }
  if (L >= 14) { g.fillStyle = gold; g.fillRect(-5, -.7, rx + 4, 1.4); }
  // pilótafülke
  g.fillStyle = L >= 15 ? '#fff7cf' : '#eafff7'; g.beginPath(); g.ellipse(L <= 3 ? 1.5 : rx * .55, 0, L <= 3 ? 2.6 : 3.4, 1.8, 0, 0, Math.PI * 2); g.fill();
  if (L >= 15) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55; g.strokeStyle = gold; g.lineWidth = 1.4; g.beginPath(); g.ellipse(1.5, 0, rx + .8, ry + .8, 0, 0, Math.PI * 2); g.stroke(); for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(-4, sy * by); g.lineTo(blade + 2, sy * (by - 2.2)); g.stroke(); } }
  g.restore();
}
// a 3D modellen ez a minta-felszerelés látszik: ami a M.I.R.A.-n tényleg rajta van
function petShow() { const d = petGear(), gens = d.gens.map(k => equipByKey[k]).filter(Boolean);
  return {laser:d.lasers.length > 0, shield:gens.some(x => x.shield), drive:gens.some(x => x.speed), armor:petArmorReduce() > 0}; }
function drawPet(g) {
  if (!pet.on || !profile.pet) return;
  if (pet.healBeam > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pet.healBeam * 3; g.strokeStyle = '#4dff8a'; g.lineWidth = 2.5; g.shadowColor = '#4dff8a'; g.shadowBlur = 10; g.beginPath(); g.moveTo(pet.x, pet.y); g.lineTo(player.x, player.y); g.stroke(); g.restore(); }
  drawPetBody(g, pet, petLevel(), profile.pet.look || '', petShow(), petMaxShield(), petMaxHp());
  drawPetName(g, pet, petLevel(), petName(profile.pet), '#9fffd9');
  drawMiraBot(g, pet, profile.mbotOn);
}
// a csíkok a test alatt kezdődnek (a nagy szintű M.I.R.A. hosszabb), a neve a csíkok alatt van (Sanyi 2026-12-25)
function petBarY(lvl) { const l = Math.max(1, lvl); return Math.max(24, (26 + (l - 1) * 1.1) * (1.15 + l * .05) / 2 + 5); }
function drawPetName(g, m, lvl, name, color) {
  if (g === ctx) { const art = labelImage('mira|' + name + color, 1, Math.ceil(textWidth('700 12px system-ui', name)) + 6, 18, c => { c.font = '700 12px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = '#050910dd'; c.fillStyle = color; c.strokeText(name, 3, 0); c.fillText(name, 3, 0); return true; });
    const z = 1 / camera.scale, y = m.y + petBarY(lvl) + (m.armorMax > 0 ? 3 : 2) * 3.6 * z + 10 * z; g.drawImage(art, m.x - art.width * z / 2, y - art.height * z / 2, art.width * z, art.height * z); return; }
  const z = 1 / camera.scale, y = m.y + petBarY(lvl) + (m.armorMax > 0 ? 3 : 2) * 3.6 * z + 10 * z;
  g.save(); g.font = '700 ' + 12 * z + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3.5 * z; g.strokeStyle = '#050910dd'; g.fillStyle = color;
  g.strokeText(name, m.x, y); g.fillText(name, m.x, y); g.restore();
}
// közös rajzoló: a te M.I.R.A.-d és a gépi pilótáké
function drawPetBody(g, pet, lvl, look, show, maxShield, maxHp, bars = true) {
  const scale = 1.15 + lvl * .05;
  const tilt = g === ctx ? viewTilt() : 0;
  g.save(); g.translate(pet.x, pet.y); if (tilt) g.scale(1, Math.cos(tilt)); g.rotate(pet.angle);
  const thrust = Math.min(1, (pet.v || 0) / 120); // csak mozgás közben ég a láng, a sebességgel arányosan
  if (thrust > .05) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#7dffd0'; g.globalAlpha = (.45 + Math.random() * .3) * thrust;
    g.beginPath(); g.moveTo(-8 * scale, -2); g.lineTo(-8 * scale - (6 + Math.random() * 6) * scale * thrust, 0); g.lineTo(-8 * scale, 2); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  // 3D M.I.R.A. (Codex modellek): a 2D rajz hosszára méretezve; amíg nem töltődött be, marad a régi rajz
  const sp3 = window.ship3d?.mira && hudSettings.ships3d !== false && window.ship3d.mira(Math.max(1, lvl), look, show);
  if (sp3) { const len = (26 + (Math.max(1, lvl) - 1) * 1.1) * scale, p = tilt && window.ship3d.miraTilt(sp3, {tilt, yaw:pet.angle}), w = (p || sp3).span * len;
    if (p) { g.restore(); g.save(); g.translate(pet.x, pet.y); } // döntve a modell fordul el, nem a kép
    const pic = () => p ? g.drawImage(p.img, p.sx, p.sy, p.s, p.s, -w / 2, -w / 2, w, w) : g.drawImage(sp3.img, -w / 2, -w / 2, w, w); pic();
    if (pet.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, pet.flash * 3); pic(); } }
  else petShape(g, lvl, pet.flash > 0 ? '#ffffff' : '#7dffd0', scale);
  g.restore();
  if (pet.shield > 0 && pet.flash > 0) { g.strokeStyle = 'rgba(120,180,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.arc(pet.x, pet.y, 24, 0, Math.PI * 2); g.stroke(); }
  if (!bars) return;
  const w = 34 / camera.scale, h = 2.6 / camera.scale, y = pet.y + petBarY(lvl), arm = pet.armorMax > 0, hpY = y + (h + 1 / camera.scale) * (arm ? 2 : 1); // pajzs · páncél (ha van) · élet, mint a hajónál
  g.fillStyle = '#0009'; g.fillRect(pet.x - w / 2, y, w, hpY - y + h);
  if (arm) { g.fillStyle = armorColor; g.fillRect(pet.x - w / 2, y + h + 1 / camera.scale, w * Math.min(1, pet.armor / pet.armorMax), h); }
  g.fillStyle = '#4aa8ff'; g.fillRect(pet.x - w / 2, y, w * pet.shield / Math.max(1, maxShield), h);
  g.fillStyle = '#5dff8a'; g.fillRect(pet.x - w / 2, hpY, w * pet.hp / Math.max(1, maxHp), h);
}
// Gépválasztó (Sanyi 2026-12-25): a sima M.I.R.A. és a komplett M.I.R.A.-k; a szint és a felszerelés közös, a sima gép megjegyzi a designját
const petMachines = [['', 'Sima', '#7dffd0'], ['ostromor', 'Ostromőr', '#ff7474'], ['szitakoto', 'Szitakötő', '#57ffcf'], ['ikermag', 'Ikermag', '#ffa53d']];
const statGrad = c => `linear-gradient(color-mix(in srgb,${c} 35%,#fff),${c} 45%,color-mix(in srgb,${c} 70%,#000) 55%,${c})`;
const statBars = {shield:['#5fb2ff', '<img src="icons/ui/pajzs.png" alt="">', 'linear-gradient(#bfe4ff,#5fb2ff 45%,#2f7fdc 55%,#5fb2ff)'],
  armor:['#b9c6d4', '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11V2z" fill="#d5dee8"/><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11z" fill="#8494a6"/></svg>', 'linear-gradient(#eef3f8,#a9b7c6 45%,#74859a 55%,#a9b7c6)'],
  hp:['hsl(132 100% 68%)', '<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="hsl(132 100% 68%)"/></svg>'],
  cargo:['#d2a878', '<img src="icons/ui/ikon/raktar.png" alt="">', 'linear-gradient(#f3dcc0,#d2a878 45%,#9a6c3e 55%,#d2a878)'],
  xp:['#ffd23c', '<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" fill="#ffd23c"/></svg>'],
  fuel:['#ff9a3c', '<svg viewBox="0 0 24 24"><path d="M12 2c4 5.500 6.500 8.600 6.500 12.200A6.500 6.500 0 0 1 5.500 14.200C5.500 10.600 8 7.500 12 2z" fill="#ff9a3c"/></svg>']};
function petMachine() { const l = profile.pet?.look || ''; return petMachines.some(m => m[0] === l) ? l : ''; }
function setPetMachine(id) {
  const d = profile.pet; if (!d || petMachine() === id) return;
  if (id) { if (!petMachine()) d.simaLook = d.look || ''; d.look = id; } else d.look = d.simaLook || '';
  saveProfile(); notify((id ? petMachines.find(m => m[0] === id)[1] : 'Sima M.I.R.A.') + ' beállítva');
}
function petMachineRow(redraw) {
  const d = profile.pet, row = document.createElement('div'), now = petMachine(); row.className = 'pet-gepek';
  for (const [id, name, color] of petMachines) {
    const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('b'); b.type = 'button'; b.style.setProperty('--gc', color); b.dataset.gep = id; if (id === now) { b.className = 'now'; b.setAttribute('aria-pressed', 'true'); }
    b.title = id === now ? name + ' · ezzel repülsz' : name + ' · kattints a cseréhez'; c.width = 200; c.height = 120; n.textContent = name; b.append(c, n); if (id === now) b.insertAdjacentHTML('beforeend', '<i class="gep-pipa"><svg viewBox="0 0 40 44"><path d="M20 2L37 12V32L20 42L3 32V12z" fill="#04140bee" stroke="#2fd36b" stroke-width="2.4"/><path d="M20 6.5L33 14.2V29.8L20 37.5L7 29.8V14.2z" fill="#127a3b"/><path d="M20 6.5L33 14.2V19Q20 24 7 19V14.2z" fill="#ffffff2e"/><path d="M12.5 22.5L18 28.5L28 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>'); petHeadPic(c, id ? id : now ? d.simaLook || '' : d.look || '');
    b.addEventListener('click', () => { if (petMachine() === id) return; setPetMachine(id); hud?.(); redraw(); }); row.append(b);
  }
  return row;
}
// 3D-s képek a M.I.R.A. fülön (Sanyi 2026-12-25). A nagy kép az, ami repül: a mostani szint, kinézet és felszerelés.
// Orral balra lefelé, mint a bolti képek (Sanyi 2026-12-25), eredeti arányban; amíg a modell nem töltődött be (vagy ha nem tölthető), a vonalas rajz látszik.
function petHeadPic(cv, look = profile.pet.look || '') {
  const d = profile.pet, g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const line = () => { g.setTransform(1, 0, 0, 1, W / 2, H / 2); g.rotate(-Math.PI / 2); petShape(g, d.level, '#7dffd0', H / 58); };
  let tries = 0, drawn = false;
  const step = () => {
    const s = window.ship3d?.mira?.(Math.max(1, d.level), look, petShow());
    if (s) { const b = window.ship3d.miraView(s), k = Math.min(W / b.w, H / b.h) * .92; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; g.drawImage(b.c, b.x, b.y, b.w, b.h, (W - b.w * k) / 2, (H - b.h * k) / 2, b.w * k, b.h * k); cv.dataset.kep = '3d'; return; }
    if (!drawn) { line(); drawn = true; }
    if (tries++ < 80 && (tries < 3 || cv.isConnected)) setTimeout(step, 150);
  };
  step();
}
// a 15 szint kis képe: a modellekről készült képek (proto/mira), a szélükön lévő üres rész nélkül
const petPics = {};
function petLevelPic(cv, l) {
  const p = petPics[l] ||= new Promise((ok, no) => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(im, 0, 0);
    const a = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (a[(y * c.width + i) * 4 + 3] > 12) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    ok({c, x:x0, y:y0, w:x1 - x0 + 1, h:y1 - y0 + 1});
  }; im.onerror = no; im.src = 'proto/mira/bal_' + String(l).padStart(2, '0') + '.png'; });
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const num = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#9fffd9'; g.font = 'bold 22px sans-serif'; g.textAlign = 'right'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText(String(l), W - 7, H - 7); g.shadowBlur = 0; };
  p.then(b => { const k = Math.min((W - 12) / b.w, (H - 12) / b.h); g.translate(W / 2, H / 2); g.imageSmoothingQuality = 'high'; g.drawImage(b.c, b.x, b.y, b.w, b.h, -b.w * k / 2, -b.h * k / 2, b.w * k, b.h * k); num(); cv.dataset.kep = '3d'; })
    .catch(() => { g.translate(W / 2, H / 2 - 4); g.rotate(-Math.PI / 2); petShape(g, l, '#7dffd0', 1.24 + l * .036); num(); });
}
// M.I.R.A. fül a Társak ablakban
function buildPet(content, text, redraw) {
  const d = profile.pet, box = document.createElement('div'); box.className = 'pet-panel'; content.append(box);
  const btn = (label, fn, off) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !!off; b.addEventListener('click', () => { fn(); hud?.(); redraw(); }); return b; };
  if (!d) {
    text(box, 'h3', 'M.I.R.A.');
    text(box, 'p', 'Saját kis kísérőhajó: melletted repül, a célpontodra lő, és veled együtt fejlődik 15 szinten át. Üzemanyaggal megy, ha lelövik, meg kell javítani.');
    text(box, 'p', 'Ár: ' + fmt(petPrice) + ' G · ajándék ' + fmt(petStartFuel) + ' üzemanyag');
    box.append(btn('Megveszem (' + fmt(petPrice) + ' G)', () => { if (profile.credits < petPrice) return; profile.credits -= petPrice; profile.pet = {name:'M.I.R.A.', level:0, xp:0, fuel:petStartFuel, dead:false}; saveProfile(); notify('Megvan a M.I.R.A.! Indítás: E'); }, profile.credits < petPrice));
    return;
  }
  const head = document.createElement('div'); head.className = 'pet-head'; box.append(head);
  const pic = document.createElement('canvas'); pic.width = 300; pic.height = 300; head.append(pic); petHeadPic(pic);
  const info = document.createElement('div'); head.append(info);
  text(info, 'h3', petName(d) + ' · ' + d.level + '. szint' + (d.level >= petMaxLevel ? ' (max)' : ''));
  // névadás: 1–9 karakter; üresen marad az eddigi név
  const form = document.createElement('form'), inp = document.createElement('input'), ok = document.createElement('button'); form.className = 'pet-name';
  inp.type = 'text'; inp.value = petName(d); inp.maxLength = petNameMax; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('aria-label', 'A M.I.R.A. neve, 1–9 karakter'); inp.title = 'Név: 1–9 karakter';
  ok.type = 'submit'; ok.textContent = 'Átnevezés';
  const check = () => { const n = petNameClean(inp.value); ok.disabled = !n || n === petName(d); }; check(); inp.addEventListener('input', check);
  for (const t of ['keydown', 'keyup']) inp.addEventListener(t, e => { if (e.key !== 'Escape') e.stopPropagation(); }); // gépelés közben ne lőjön, ne nyisson panelt
  form.addEventListener('submit', e => { e.preventDefault(); const n = petNameClean(inp.value); if (!n) return; d.name = n; saveProfile(); notify('Új név: ' + n); redraw(); });
  form.append(inp, ok); info.append(form);
  const state = pet.on ? 'Repül' : d.dead ? 'Lelőtték, javításra vár' : 'Hangárban';
  text(info, 'p', 'Állapot: ' + state);
  head.append(petMachineRow(redraw));
  // ugyanolyan sáv, mint a hajóé bal lent: ikon, tíz ferde szelet, szám a sáv színével (Sanyi 2026-12-25)
  const bar = (kind, label, value, max, num, tip = '') => {
    const [c, icon, g] = statBars[kind], col = kind === 'hp' ? hpColor(value / Math.max(1, max)) : c, row = document.createElement('div'), f = Math.max(0, Math.min(1, value / Math.max(1, max))) * 10; row.className = 'pet-bar'; row.title = tip;
    row.style.setProperty('--c', col); row.style.setProperty('--g', g || statGrad(col));
    row.innerHTML = '<span class="ic">' + icon + '</span><span>' + label + '</span><div class="s10">' + Array.from({length:10}, (_, i) => '<s><u style="width:' + Math.max(0, Math.min(1, f - i)) * 100 + '%"></u></s>').join('') + '</div><em>' + num + '</em>'; box.append(row); };
  const hpNow = pet.on ? pet.hp : d.dead ? 0 : (d.hp ?? petMaxHp());
  petUnload();
  const armMax = petArmorMax(), armNow = d.dead ? 0 : pet.on ? Math.min(armMax, pet.armor ?? armMax) : canRefit() ? armMax : Math.min(armMax, d.armorHp ?? armMax), shNow = pet.on ? pet.shield : petMaxShield(), per = (a, b) => fmt(Math.ceil(a)) + ' / ' + fmt(Math.round(b));
  bar('shield', 'Pajzs', shNow, petMaxShield(), per(shNow, petMaxShield()));
  if (armMax) bar('armor', 'Páncél', armNow, armMax, per(armNow, armMax));
  bar('hp', 'Élet', hpNow, petMaxHp(), per(hpNow, petMaxHp()));
  bar('cargo', 'Raktér', petHoldLoad(), petHoldCap(), per(petHoldLoad(), petHoldCap()), 'A M.I.R.A. saját raktere · a bázison magától átpakol a hajódba');
  const lo = petXpNeed(d.level), hi = petXpNeed(d.level + 1);
  if (d.level < petMaxLevel) bar('xp', 'Tapasztalat', Math.max(0, d.xp - lo), hi - lo, per(Math.max(0, d.xp - lo), hi - lo));
  bar('fuel', 'Üzemanyag', d.fuel, 20000, fmt(d.fuel) + '<small>≈ ' + fmt(Math.floor(d.fuel / petFuelUse() / 60)) + ' perc</small>', '20 000-nél van tele a sáv');
  const stats = document.createElement('p'); stats.className = 'pet-stats';
  stats.textContent = 'Lézerek: ' + petLasers() + ' / ' + petSlotOpen('laser') + ' · Generátorok: ' + petGear().gens.length + ' / ' + petSlotOpen('gen') + ' · Pajzsbónusz: +' + Math.round(petShieldBonus() * 100) + '% · Sebzésbónusz: +' + Math.round(petDamageBonus() * 100) + '% · Fogyasztás: ' + petFuelUse().toFixed(2).replace('.', ',') + '/mp (harcban ×1,5)';
  box.append(stats);
  // felszerelés: lézer- és generátorhelyek, ugyanúgy, mint a hajón (csak a saját bázisodon)
  const refit = canRefit(), g2 = petGear();
  if (!refit) text(box, 'p', 'Felszerelni csak a saját bázisod zöld körében lehet (mint a hajót).').className = 'skill-tip';
  for (const [kind, title, list] of [['laser', 'Lézerhelyek', g2.lasers], ['gen', 'Generátorhelyek (pajzs, hajtómű)', g2.gens]]) {
    const open = petSlotOpen(kind), max = petSlotMax(kind), all = kind === 'laser' ? 12 : 22;
    text(box, 'h4', title + ' · ' + list.length + ' / ' + open + ' nyitva · ' + all + ' összesen').className = 'pet-slot-title';
    const grid = document.createElement('div'); grid.className = 'pet-slots'; box.append(grid);
    for (let n = 1; n <= all; n++) {
      const b = document.createElement('button'); b.type = 'button';
      if (n <= list.length) { const key = list[n - 1]; b.className = 'full'; b.innerHTML = svgIcon('eq_' + key); b.title = equipByKey[key].name + ' · kattints a kivételhez';
        b.addEventListener('click', () => { list.splice(n - 1, 1); saveProfile(); redraw(); }); }
      else if (n <= open) { b.className = 'empty'; b.textContent = '+'; b.title = 'Üres hely · kattints és válassz';
        b.addEventListener('click', () => pickForSlot(title.split(' ')[0], equipItems.filter(it => (kind === 'laser' ? it.kind === 'laser' : it.kind === 'gen') && freeItems(it.key) > 0), key => { if (freeItems(key) > 0 && list.length < petSlotOpen(kind)) list.push(key); saveProfile(); redraw(); })); }
      else if (n === open + 1 && n <= max) { const c = petSlotCost(kind, n); b.className = 'buy'; b.innerHTML = '🔒<small>' + fmt(c) + '</small>'; b.title = 'Hely megnyitása: ' + fmt(c) + ' ' + crystalName; b.disabled = profile.crystals < c;
        b.addEventListener('click', () => { if (profile.crystals < c) return; profile.crystals -= c; if (kind === 'laser') d.openL = n; else d.openG = n; saveProfile(); notify('Új M.I.R.A.-hely nyitva'); redraw(); }); }
      else { b.className = 'locked'; b.innerHTML = '🔒' + (n > max ? '<small>' + petSlotLevel(kind, n) + '. sz.</small>' : ''); b.disabled = true; b.title = n > max ? petSlotLevel(kind, n) + '. szinttől nyitható' : 'előbb az előzőt nyisd meg'; }
      grid.append(b);
    }
  }
  if (!petLasers()) text(box, 'p', 'Tegyél bele legalább egy lézert, különben nem tud harcolni.').className = 'skill-tip';
  { // életfejlesztés: szintenként egy
    const up = d.hpUp || 0, can = up < d.level, cost = petHpUpCost(up + 1), row2 = document.createElement('div'); row2.className = 'pet-actions'; box.append(row2);
    const b = btn(up >= petMaxLevel ? 'Élet: maximumon (+' + up * 10 + '%)' : 'Élet fejlesztése +10% (' + fmt(cost) + ' ' + crystalName + ')' + (can ? '' : ' · ' + (up + 1) + '. szinttől'), () => { if (!can || profile.crystals < cost) return; profile.crystals -= cost; d.hpUp = up + 1; if (pet.on) pet.hp += maxHp() * .06; saveProfile(); notify('M.I.R.A. élete +10%'); }, !can || profile.crystals < cost || up >= petMaxLevel);
    row2.append(b); text(row2, 'span', 'Jelenleg +' + up * 10 + '% élet').className = 'pet-stats';
  }
  // kinézet szintenként: mind a 15, a mostani kiemelve
  const strip = document.createElement('div'); strip.className = 'pet-strip'; box.append(strip);
  for (let l = 1; l <= petMaxLevel; l++) { const c = document.createElement('canvas'); c.width = 120; c.height = 132; c.title = l + '. szint'; if (l === Math.max(1, d.level)) c.className = 'now'; else if (l > d.level) c.className = 'later';
    petLevelPic(c, l); strip.append(c); }
  const opt = document.createElement('fieldset'); opt.className = 'pet-opts'; text(opt, 'legend', 'Mit csináljon?'); box.append(opt);
  const o = petOpts();
  for (const [k, label] of petOptLabels) { const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!o[k]; c.addEventListener('change', () => { o[k] = c.checked; pet.grab = null; saveProfile(); }); l.append(c, ' ' + label); opt.append(l); }
  const row = document.createElement('div'); row.className = 'pet-actions'; box.append(row);
  row.append(btn(pet.on ? 'Leállítás (E)' : 'Indítás (E)', petToggle, !pet.on && (d.dead || d.fuel <= 0 || mode !== 'play')));
  if (d.dead) row.append(btn('Javítás (' + fmt(petRepairCost()) + ' G)', () => { if (profile.credits < petRepairCost()) return; profile.credits -= petRepairCost(); d.dead = false; d.hp = petMaxHp(); saveProfile(); notify('M.I.R.A. megjavítva'); }, profile.credits < petRepairCost()));
  for (const n of [1, 10]) row.append(btn('+' + fmt(petFuelPack[0] * n) + ' üzemanyag (' + fmt(petFuelPack[1] * n) + ' G)', () => { const c = petFuelPack[1] * n; if (profile.credits < c) return; profile.credits -= c; d.fuel += petFuelPack[0] * n; saveProfile(); }, profile.credits < petFuelPack[1] * n));
  text(box, 'p', 'Szintenként: felváltva +2% pajzs és +2% sebzés, újabb lézer- és generátorhelyek nyithatók (Csillagszívért), és egyszer fejleszthető az élete. A lézerek a te betöltött lőszeredet lövik és fogyasztják. Tapasztalatot akkor kap, ha repül, amikor ellenfelet győzöl le. Ha nem harcol, a hajód 600-as körzetében felszedi, amit bepipáltál. Hamarosan: felszerelések és protokollok.').className = 'pet-note';
  // két oszlop: balra a kép és az adatok, jobbra a helyek, pipák és gombok
  const left = document.createElement('div'), right = document.createElement('div'); left.className = right.className = 'pet-col';
  for (const el of [...box.children]) (el.matches('.pet-head,.pet-bar,.pet-stats,.pet-strip,.pet-note') ? left : right).append(el);
  box.classList.add('two'); box.append(left, right);
  // távol a bázistól a helyek nem cserélhetők: kattintásra kiírja, miért (eddig csak nem történt semmi)
  if (!refit) box.addEventListener('click', e => { if (!e.target.closest('.pet-slots .full,.pet-slots .empty')) return; e.stopPropagation(); e.preventDefault(); pickForSlot('Most nem szerelhető', [], () => {}, 'Felszerelni csak a saját bázisod zöld körében lehet. Repülj haza az anyahajódhoz, és ott megy.'); }, true);
}
// drón teste: fémes, árnyalt test, a fajta színe csak csíkokban és a lencsében; fajtánként apró jegy, szintenként (1-6) új rész
// Sanyi 2026-12-16: a 10 szint jól láthatóan eltér, minden szint új körvonalat ad (orr +X).
// 1–3 kezdő: csupasz mag, szárnycsonk, hajtómű · 4–6 megerősített: oldalgondolák, 2. szárnypár, páncél és gyűrű
// 7–9 harci: hosszú hátrahajló szárny, uszonyok, dupla, majd hármas hajtómű, fegyvertüskék, izzó csíkok · 10 mester: arany
function drawDroneBody(g, type, level, c) {
  const metal = g.createLinearGradient(0, -6, 0, 6); metal.addColorStop(0, '#8b9bb0'); metal.addColorStop(.45, '#3c4a5e'); metal.addColorStop(1, '#141b26');
  const wingMetal = g.createLinearGradient(-8, 0, 2, 0); wingMetal.addColorStop(0, '#1a2230'); wingMetal.addColorStop(1, '#55657a');
  const edge = '#0a0e15', gold = '#ffd23c', trim = level >= 10 ? gold : c;
  const glow = (x, y, rx, ry, col) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  const shape = (pts, fill, stroke, lw = .6) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); };
  // 10: fénykoszorú a háttérben
  if (level >= 10) { g.save(); g.globalCompositeOperation = 'lighter'; const h = g.createRadialGradient(0, 0, 2, 0, 0, 12); h.addColorStop(0, gold + '44'); h.addColorStop(1, gold + '00'); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill(); g.restore(); }
  // 6: vékony gyűrű (10-en arany)
  if (level >= 6) { g.strokeStyle = (level >= 10 ? gold : c) + (level >= 10 ? 'cc' : '77'); g.lineWidth = level >= 10 ? .9 : .5; g.beginPath(); g.arc(0, 0, 10.8, 0, Math.PI * 2); g.stroke(); }
  // hajtóművek: 3. szinttől 1, 7-től 2, 9-től 3
  if (level >= 3) { const ys = level >= 9 ? [-2.4, 0, 2.4] : level >= 7 ? [-1.8, 1.8] : [0];
    for (const y of ys) { g.fillStyle = '#1c2431'; g.strokeStyle = edge; g.lineWidth = .5; g.beginPath(); g.rect(-9.2, y - 1, 3.4, 2); g.fill(); g.stroke(); glow(-10.2, y, 1.5 + level * .08, .8, c + 'bb'); } }
  // szárnyak: 2: csonk · 7-től hosszú, hátrahajló
  if (level >= 2) for (const s of [-1, 1]) {
    if (level >= 7) shape([2, s * 3, -5.5, s * 10.6, -8.2, s * 10.2, -5.5, s * 2.6], wingMetal, edge);
    else shape([1.5, s * 3, -2.5, s * 6.2, -4.5, s * 6, -4.5, s * 2.6], wingMetal, edge);
    g.strokeStyle = trim; g.lineWidth = .7; g.beginPath(); if (level >= 7) { g.moveTo(1, s * 3.4); g.lineTo(-5.6, s * 10.2); } else { g.moveTo(1, s * 3.4); g.lineTo(-2.6, s * 5.8); } g.stroke();
    if (level >= 9) { g.strokeStyle = c + 'cc'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1.5, s * 4.5); g.lineTo(-6.2, s * 8.6); g.stroke(); }
  }
  // 5: második (hátsó) szárnypár
  if (level >= 5) for (const s of [-1, 1]) shape([-4, s * 2.4, -7.4, s * (level >= 7 ? 6.8 : 5.6), -8.8, s * (level >= 7 ? 6.4 : 5.2), -7.2, s * 2], '#2c3646', trim, .5);
  // 7: farokuszonyok
  if (level >= 7) for (const s of [-1, 1]) shape([-5, s * 1, -11, s * 2.8, -9.5, s * .6], '#2c3646', c, .5);
  // 4: oldalgondolák
  if (level >= 4) for (const s of [-1, 1]) { g.fillStyle = '#323d4f'; g.strokeStyle = edge; g.lineWidth = .6; g.beginPath(); g.ellipse(-.5, s * 5.6, 3.6, 1.4, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = trim; g.lineWidth = .4; g.beginPath(); g.moveTo(-3.5, s * 5.6); g.lineTo(2.6, s * 5.6); g.stroke(); glow(3.1, s * 5.6, .7, .5, c + 'cc'); }
  // 8: fegyvertüskék előre a gondoláktól
  if (level >= 8) for (const s of [-1, 1]) { shape([2.6, s * 5, 9.4, s * 5.4, 2.6, s * 6.2], '#b8c6d6', edge, .4); glow(9.4, s * 5.4, .9, .6, c + 'dd'); }
  // test
  const sz = level === 1 ? .82 : 1;
  g.save(); g.scale(sz, sz); g.beginPath();
  if (type === 'mennyko') { g.moveTo(9.5, 0); g.lineTo(1, 4.6); g.lineTo(-7, 0); g.lineTo(1, -4.6); g.closePath(); }
  else if (type === 'pille') g.arc(0, 0, 5.6, 0, Math.PI * 2);
  else g.ellipse(0, 0, 8.4, 4.8, 0, 0, Math.PI * 2);
  g.fillStyle = metal; g.fill(); g.strokeStyle = level >= 10 ? gold : edge; g.lineWidth = level >= 10 ? 1 : .8; g.stroke();
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(1, -3.4, 7, 2, 0, 0, Math.PI * 2); g.fill();
  // 6: páncéllemezek a tetején
  if (level >= 6) { g.fillStyle = '#56667c'; g.strokeStyle = trim; g.lineWidth = .4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-4.5, s * .7); g.lineTo(2, s * .7); g.lineTo(1, s * 3.4); g.lineTo(-4, s * 3.4); g.closePath(); g.fill(); g.stroke(); } }
  // 9: izzó csíkok
  if (level >= 9) { g.strokeStyle = c; g.lineWidth = .7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-6, s * 2.1); g.lineTo(6, s * 1.4); g.stroke(); } }
  g.restore();
  // fajtajegyek
  g.lineWidth = .7; g.strokeStyle = c;
  if (type === 'pille') { g.beginPath(); g.arc(0, 0, 4.4, Math.PI * .65, Math.PI * 1.35); g.stroke(); }
  if (type === 'lampas') for (const s of [-1, 1]) { glow(-1.5, s * 3.1, 2, 2, '#ffe9a833'); glow(-1.5, s * 3.1, .9, .9, '#ffe9a8'); }
  if (type === 'dongo') for (const x of [-4.5, -2]) { g.beginPath(); g.moveTo(x, -4.1); g.quadraticCurveTo(x - .8, 0, x, 4.1); g.stroke(); }
  if (type === 'mennyko') { g.beginPath(); g.moveTo(-3.5, -1.8); g.lineTo(-.5, .3); g.lineTo(-1.8, .3); g.lineTo(1.2, 2.3); g.stroke(); }
  g.restore();
  // lencse (szintenként nagyobb és fényesebb), 5-től második lencse
  const lx = (type === 'pille' ? 2.4 : 4.4) * sz, lr = 1.3 + level * .16;
  if (level >= 6) glow(lx, 0, lr * 1.9, lr * 1.9, (level >= 10 ? gold : c) + '33');
  const lens = g.createRadialGradient(lx - .4, -.4, .1, lx, 0, lr); lens.addColorStop(0, '#ffffff'); lens.addColorStop(.35, level >= 10 ? gold : c); lens.addColorStop(1, '#0a0e15');
  g.fillStyle = lens; g.beginPath(); g.arc(lx, 0, lr, 0, Math.PI * 2); g.fill();
  if (level >= 5) { g.fillStyle = '#dff3ff'; g.beginPath(); g.arc(lx - 3, 0, .8, 0, Math.PI * 2); g.fill(); glow(lx - 3, 0, 1.4, 1.4, c + '55'); }
}
function drawDrones(unit, surface) {
  const list = drones(); if (!list.length) return;
  const size = models[hull]?.size || 1;
  const spread = Math.max(.4, Math.min(.6, profile.droneSpread || .6)); // 0,4 alatt a drónok egymásra és a hajóra kerülnének; csúszkával állítható távolság (Sanyi: 5–60%, 2026-12-25 óta 40–60%)
  const places = dronePlaces(), count = places.every(p => p < list.length) ? list.length : maxDrones; // ha kihagyott helyet, a tízhelyes alakzatban ott marad a rés
  drawDroneSwarm(unit, surface, list, now => { const spots = formationSpots(profile.formation || 'alap', count, (30 * size + 16) * spread, now); return places.map(p => spots[p]); }, droneTurn, false, 1 + (hudSettings.droneFar || 0) / 100);
}
// Sanyi 2026-12-24: a hajó mögötti drónok ne lógjanak a hajtóműlángba, a hátsók legyenek távolabb.
// Az egész hátsó rész együtt csúszik hátrébb (elöl semmi nem mozdul), így az alakzat formája és a drónok köze megmarad.
const flameGap = 9; // ennyi hely marad a láng vége és a drón között
function clearFlame(unit, spots, half) {
  const k = models[unit.type]?.size || 1, pts = enginePoints(unit); if (!pts.length) return spots;
  const back = Math.min(...pts.map(p => p[0])) * k - flameLen * 1.15 * k - half - flameGap, side = Math.max(...pts.map(p => Math.abs(p[1]))) * k + flameWide * k + half;
  // a láng sávjának széle puha, hogy a forgó és hullámzó alakzatok ne ugráljanak
  const push = Math.max(0, ...spots.map(([x, y]) => x < 0 ? (x - back) * Math.max(0, Math.min(1, (side + 8 - Math.abs(y)) / 8)) : 0));
  const deep = .35 * Math.max(...spots.map(([x, y]) => Math.hypot(x, y)));
  return push ? spots.map(([x, y]) => x < 0 ? [x - push * Math.min(1, -x / deep), y] : [x, y]) : spots;
}
// Döntött nézetben a drón valódi modellje látszik, a hajóval azonos szögben. A kép ugyanolyan széles, mint a felülnézeti rajz volt; null, amíg a modell nincs kész (vagy nincs modellje)
function droneModel(im, d, level, design, plain) { // [modell a ships3d-hez képest, színezés]
  if (design?.file) { const m = /^items\/drones\/look-(.+)\.png$/.exec(design.file), q = /^proto\/premium\/(.+)\.png$/.exec(design.file); return m ? ['../proto/m3/premium/ev-' + m[1] + '-drone'] : q ? ['../proto/m3/premium/' + q[1]] : null; }
  const own = !plain && !design && typeof profile !== 'undefined', base = '../proto/m3/drone/' + d.type + '-' + String(level).padStart(2, '0');
  if (own && profile.droneLook && droneLooks[profile.droneLook]) return ['../proto/m3/premium/ev-' + profile.droneLook + '-drone'];
  if (own && level >= 10 && profile.droneEvent) return null;
  return [base, design ? {color:design.color, filter:design.filter} : droneSkins[d.skin] ? {color:droneSkins[d.skin].color} : null];
}
function drawDroneTilted(surface, im, d, level, design, plain, x, y, turn, sz) {
  const m = window.ship3d?.droneTilt && droneModel(im, d, level, design, plain); if (!m) return false;
  const p = window.ship3d.droneTilt(m[0], {tilt:viewTilt(), yaw:turn}, m[1]); if (!p) return false;
  if (im.wide === undefined) { // a felülnézeti rajz valódi szélessége a laphoz mérve
    const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d', {willReadFrequently:true}); g.drawImage(im, 0, 0, n, n); const a = g.getImageData(0, 0, n, n).data; let lo = n, hi = -1;
    for (let i = 0; i < n * n; i++) if (a[i * 4 + 3] > 60) { lo = Math.min(lo, i % n); hi = Math.max(hi, i % n); } im.wide = hi < lo ? 1 : (hi - lo + 1) / n; }
  const w = sz * im.wide / p.wide; surface.drawImage(p.img, p.sx, p.sy, p.s, p.s, x - w / 2, y - w / 2, w, w); return true;
}
// közös rajzoló: a te drónjaid és a gépi pilótáké (ai-felszereles.js); droneTurn: a raj saját fordulási állapota
function drawDroneSwarm(unit, surface, list, spotsAt, droneTurn, plain = false, far = 1) {
  const now = performance.now() / 1000;
  const gap = now - droneTurn.t, dt = Math.min(.1, Math.max(0, gap)); droneTurn.t = now;
  if (droneTurn.a === null || gap > 1) { droneTurn.a = unit.angle; droneTurn.s = 1; } // szünet vagy ugrás után a helyükön
  let diff = unit.angle - droneTurn.a; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  droneTurn.a += Math.sign(diff) * Math.min(Math.abs(diff), (1.2 + Math.abs(diff) * 1.6) * dt); // kb. 1 mp egy teljes fordulat
  const squeeze = 1 - .6 * Math.min(1, Math.abs(diff) / 1.1);
  droneTurn.s += (squeeze - droneTurn.s) * Math.min(1, dt * (squeeze < droneTurn.s ? 9 : 3)); // gyorsan összemegy, lassan nyílik szét
  const turn = droneTurn.a, ss = droneTurn.s * far;
  // a gépi pilóták alakzata áll: egyszer számoljuk ki, nem képkockánként (sokan egy helyen, 2026-12-25)
  let still = plain && droneTurn.still; if (still && (still.list !== list || still.type !== unit.type || still.form !== unit.gear?.formation)) still = null;
  const half = still ? still.half : Math.max(...list.map(d => 34 * (droneSize3d[d.type]?.[(d.level || droneLevel(d)) - 1] || .6) / 2));
  const place = () => { const shape = hullShape(unit); return evenEnds(unit === player ? profile.formation : unit.gear?.formation, clearFlame(unit, clearHull(unit, spotsAt(now), half), half), shape ? shape.cx + (shape.h[0] - shape.h[24]) / 2 : 0); };
  if (plain && !still && unit.hullOf) droneTurn.still = still = {list, type:unit.type, form:unit.gear?.formation, half, at:place()};
  const spots = (still ? still.at : place()).map(([x, y]) => [x * ss, y * ss]), ca = Math.cos(turn), sa = Math.sin(turn);
  // meddig érnek a drónok (ez alá kerül a név és a csík); a hullámzó alakzatnál se ugráljon, ezért kis eltérésre nem mozdul
  const ky = surface === ctx || surface.rajLap ? Math.cos(viewTilt()) : 1; // döntött nézetben a raj síkja is dől
  const reach = (Math.max(...spots.map(([x, y]) => Math.hypot(x, y))) / Math.max(.1, ss) * far + half * .8) * ky; if (!(unit.dronReach >= reach && unit.dronReach < reach + 10)) unit.dronReach = reach; unit.dronAt = performance.now();
  list.forEach((d, i) => {
    const [fx, fy] = spots[i], x = unit.x + fx * ca - fy * sa, y = unit.y + (fx * sa + fy * ca) * ky + Math.sin(now * 2 + i) * 1.5;
    const level = d.level || droneLevel(d), c = droneSkins[d.skin]?.color || droneTypes[d.type].color, k = droneScale(level);
    const des = !plain && hudSettings.icons3d !== false && droneSize3d[d.type] ? droneDesign(level) : null;
    const im = (des && droneDesignImg(des, d.type, level)) || droneImg(d.type, level, d.skin, plain);
    if (im) { const sz = 34 * droneSize3d[d.type][level - 1] * (des?.scale || 1); if (ky < 1 && drawDroneTilted(surface, im, d, level, des, plain, x, y, turn, sz)) return; surface.save(); surface.translate(x, y); surface.scale(1, ky); surface.rotate(turn + Math.PI / 2); surface.drawImage(im, -sz / 2, -sz / 2, sz, sz); surface.restore(); return; }
    surface.save(); surface.translate(x, y); surface.scale(1, ky); surface.rotate(turn); surface.scale(k, k);
    surface.globalCompositeOperation = 'lighter'; surface.fillStyle = '#ffb56633'; surface.beginPath(); surface.ellipse(-12, 0, 4.5, 1.6, 0, 0, Math.PI * 2); surface.fill(); surface.globalCompositeOperation = 'source-over';
    drawDroneBody(surface, d.type, level, c);
    surface.restore();
  });
}
// Napkitörés: a lánggyűrű kifut a hajótól a teljes hatótávig, és akit elér, azt akkor sebzi
let novas = [];
function startNova(from, range, damage, hits) {
  novas.push({x:from.x, y:from.y, range, damage, age:0, time:.6, hits:hits.map(unit => ({unit, at:distance(unit, from)}))});
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; glowSpark(from.x, from.y, Math.cos(a) * range * 1.6, Math.sin(a) * range * 1.6, i % 2 ? '#ffd23c' : '#ff7a2a', .6, 7, 1.2); }
}
// Zavaró impulzus (Sanyi 2026-12-24: „nem láttam a hatótávot vagy a hullámot”): kék lökéshullám fut ki a teljes hatótávig,
// és akit elér, azon 3 mp-ig villámlik a zavarás (addig nem céloz). A bomba és az aknák robbanása ugyanez a hullám,
// a saját színükben, pontosan addig, ameddig sebeznek
let empWaves = [], empMarks = [];
const empRange = 600, empColor = '#6ebeff';
function startWave(from, range, color, time, hits = []) {
  const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).join(','), emp = range === empRange;
  empWaves.push({x:from.x, y:from.y, range, time, rgb, emp, age:0, hits:hits.map(unit => ({unit, at:distance(unit, from)}))});
  const n = emp ? 40 : 26;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = range / time * (emp ? .4 : .8) + range / time * Math.random() * .7; glowSpark(from.x, from.y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? '#fff6e0' : color, time * .9, emp ? 7 : 8, 1.2); }
}
function empRadius(n) { return n.range * (1 - (1 - Math.min(1, n.age / n.time)) ** 2); }
function empStep(dt) {
  for (const n of empWaves) {
    n.age += dt; const radius = empRadius(n);
    for (const h of n.hits) if (!h.done && radius >= h.at) { h.done = true; if (h.unit.hp > 0) { if (n.emp) empMarks.push({unit:h.unit, left:3}); burst(h.unit.x, h.unit.y, '#8fd0ff', 16); } }
  }
  empWaves = empWaves.filter(n => n.age < n.time + (n.emp ? .7 : .35));
  for (const m of empMarks) m.left -= dt;
  empMarks = empMarks.filter(m => m.left > 0 && m.unit.hp > 0 && targets.includes(m.unit));
}
// cikcakkos villámív egy kör mentén
function empArc(surface, x, y, radius, from, sweep, jag) {
  surface.beginPath();
  for (let i = 0; i <= 8; i++) { const a = from + sweep * i / 8, r = radius + (i % 8 ? (Math.random() - .5) * jag : 0); surface[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  surface.stroke();
}
function empDraw(surface) {
  for (const n of empWaves) {
    const t = Math.min(1, n.age / n.time), radius = empRadius(n), fade = n.age < n.time ? 1 : Math.max(0, 1 - (n.age - n.time) / (n.emp ? .7 : .35)); if (n.emp && jelCfg.hullam.be) { jelHullam(surface, n, radius, fade); continue; } // hatszögletű hullám (pajzsjel.js)
    const dark = n.emp ? '8,40,96' : '50,20,8', w = n.emp ? 1 : .6;
    const ring = (r, width, color) => { surface.strokeStyle = color; surface.lineWidth = width; surface.beginPath(); surface.arc(n.x, n.y, r, 0, Math.PI * 2); surface.stroke(); };
    surface.save(); surface.lineCap = surface.lineJoin = 'round';
    // sötét alap, hogy világos háttér előtt is látszódjon
    ring(radius, (20 - 8 * t) * w, 'rgba(' + dark + ',' + .5 * fade + ')');
    const g = surface.createRadialGradient(n.x, n.y, radius * .5, n.x, n.y, radius);
    g.addColorStop(0, 'rgba(' + n.rgb + ',0)'); g.addColorStop(.7, 'rgba(' + n.rgb + ',' + .16 * fade + ')'); g.addColorStop(1, 'rgba(' + n.rgb + ',' + .5 * fade + ')');
    surface.fillStyle = g; surface.beginPath(); surface.arc(n.x, n.y, radius, 0, Math.PI * 2); surface.fill();
    surface.globalCompositeOperation = 'lighter';
    ring(radius, (9 - 4 * t) * w, 'rgba(' + n.rgb + ',' + .9 * fade + ')'); ring(radius, 3 * w, 'rgba(250,250,255,' + fade + ')');
    if (t > .25) ring(radius * .8, 3 * w, 'rgba(' + n.rgb + ',' + .45 * fade * (1 - t * .5) + ')');
    if (n.emp) surface.strokeStyle = 'rgba(200,235,255,' + .85 * fade + ')'; surface.lineWidth = 2.5;
    if (n.emp) for (let i = 0; i < 9; i++) empArc(surface, n.x, n.y, radius - 10, i / 9 * Math.PI * 2 + n.age * 1.5, .38, 34);
    surface.restore();
  }
  if (!jelCfg.zavar.be) for (const m of empMarks) { // bekapcsolva a Zavarva pajzsjel mutatja
    const u = m.unit, r = (u.r || u.radius || 24) + 16, fade = Math.min(1, m.left / .6);
    surface.save(); surface.lineCap = surface.lineJoin = 'round';
    for (const [w, c] of [[6, 'rgba(8,40,96,' + .45 * fade + ')'], [2.2, 'rgba(150,215,255,' + fade + ')']]) { surface.strokeStyle = c; surface.lineWidth = w; for (let i = 0; i < 3; i++) empArc(surface, u.x, u.y, r, i * 2.09 + m.left * 5, 1.25, 12); }
    surface.restore();
  }
}
function novaStep(dt) {
  empStep(dt);
  for (const n of novas) {
    n.age += dt; const radius = n.range * Math.min(1, 1 - (1 - n.age / n.time) ** 3);
    for (const h of n.hits) if (!h.done && radius >= h.at) { h.done = true; if (h.unit.hp > 0) { damageUnit(h.unit, n.damage, true, true); burst(h.unit.x, h.unit.y, '#ffb347', 14); } }
  }
  novas = novas.filter(n => n.age < n.time + .35);
}
function novaDraw(surface) {
  empDraw(surface);
  for (const n of novas) {
    const t = Math.min(1, n.age / n.time), radius = n.range * (1 - (1 - t) ** 3), fade = n.age < n.time ? 1 : Math.max(0, 1 - (n.age - n.time) / .35);
    surface.save(); surface.globalCompositeOperation = 'lighter';
    const g = surface.createRadialGradient(n.x, n.y, radius * .55, n.x, n.y, radius);
    g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(.75, 'rgba(255,140,40,' + .22 * fade + ')'); g.addColorStop(1, 'rgba(255,220,90,' + .55 * fade + ')');
    surface.fillStyle = g; surface.beginPath(); surface.arc(n.x, n.y, radius, 0, Math.PI * 2); surface.fill();
    surface.strokeStyle = 'rgba(255,236,150,' + .95 * fade + ')'; surface.lineWidth = 6 * (1 - t * .5); surface.beginPath(); surface.arc(n.x, n.y, radius, 0, Math.PI * 2); surface.stroke();
    surface.strokeStyle = 'rgba(255,120,40,' + .5 * fade + ')'; surface.lineWidth = 2; surface.beginPath(); surface.arc(n.x, n.y, n.range, 0, Math.PI * 2); surface.stroke();
    surface.restore();
  }
}
function cardGrid(content) { const grid = document.createElement('div'); grid.className = 'card-grid'; content.append(grid); return grid; }
function priceTag(price, crystals) {
  const tag = document.createElement('span'); tag.className = 'card-price';
  if (price) tag.insertAdjacentHTML('beforeend', svgIcon('credits') + '<i>' + fmt(price) + '</i>');
  if (crystals) tag.insertAdjacentHTML('beforeend', svgIcon('crystals') + '<i>' + fmt(crystals) + '</i>');
  if (!price && !crystals) tag.textContent = 'ingyen';
  return tag;
}
// Darabszám minden vásárló kártyán: − / + gomb és beírható szám. A vétel n-szer fut le,
// és megáll, ha elfogy a pénz vagy nem vehető több; a lap csak a végén frissül.
let buyBatch = 0, batchNote = '', batchShow = null;
function buyState() { return JSON.stringify([Object.values(profile).filter(v => typeof v === 'number'), profile.items, profile.stock, profile.drones?.length, profile.formations, profile.cpu, profile.minerals, profile.mats, profile.parts, profile.keys, profile.armor, profile.spareLaunchers, profile.holdMods]); }
// az „Összes” gomb száma: legfeljebb hányszor megy (pénz, hozzávaló; o.max: a kártya saját határa)
const buyCap = 999999;
function cardMax(o) {
  let m = Infinity; if (o.max) m = o.max();
  if (o.price > 0) m = Math.min(m, profile.credits / o.price); if (o.crystals > 0) m = Math.min(m, profile.crystals / o.crystals);
  for (const [, n, got] of o.need || []) if (n > 0) m = Math.min(m, got / n);
  return m === Infinity ? 1 : Math.max(1, Math.min(buyCap, Math.floor(m)));
}
const numSnap = () => JSON.parse(JSON.stringify(profile));
function numDiff(a, b, path = [], out = []) { // csak számok változtak? akkor [[út, különbség], …], különben null
  if (a === b) return out;
  if (typeof a === 'number' && typeof b === 'number') { out.push([path, b - a]); return out; }
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return null;
  const ka = Object.keys(a); if (ka.length !== Object.keys(b).length) return null;
  for (const k of ka) { if (!(k in b) || !numDiff(a[k], b[k], [...path, k], out)) return null; }
  return out;
}
function buyMany(run, n) {
  buyBatch = 1; batchNote = ''; batchShow = null; let done = 0; const lock = saveLock; saveLock = true; // sok darabnál csak a végén ment egyszer
  try {
    const one = () => { const before = buyState(); run(); if (buyState() === before) return false; done++; return true; };
    let ok = true; while (ok && done < Math.min(n, 3)) ok = one();
    if (ok && n > 20) { // sok darabnál: ha két egymás utáni vétel pontosan ugyanannyit változtat, a többit egyszerre számoljuk
      const s0 = numSnap(); ok = one(); const s1 = numSnap(); ok = ok && one(); const d1 = numDiff(s0, s1), d2 = ok && numDiff(s1, numSnap());
      if (d1?.length && d2 && JSON.stringify(d1) === JSON.stringify(d2)) {
        const at = path => path.slice(0, -1).reduce((o, k) => o[k], profile); let k = n - done;
        for (const [path, d] of d1) if (d < 0) k = Math.min(k, Math.floor(at(path)[path.at(-1)] / -d + 1e-9));
        if (k > 0) { for (const [path, d] of d1) at(path)[path.at(-1)] += d * k; done += k; }
        n = done;
      }
    }
    for (const top = Math.min(n, 9999); ok && done < top;) ok = one();
  }
  finally { buyBatch = 0; saveLock = lock; saveProfile(); }
  if (batchNote) notify(done > 1 ? batchNote + ' · ×' + fmt(done) : batchNote);
  if (batchShow) batchShow();
  return done;
}
function itemCard(grid, o) {
  const card = document.createElement('div'); card.className = 'item-card' + (o.disabled ? ' off' : '');
  const pic = document.createElement('div'); pic.className = 'card-pic'; pic.innerHTML = svgIcon(o.icon);
  const name = document.createElement('b'); name.textContent = o.name + (o.qty ? ' ' + o.qty : '');
  card.append(pic, name);
  if (o.have !== undefined && o.have !== '') { const have = document.createElement('small'); have.textContent = typeof o.have === 'number' ? 'Van: ' + fmt(o.have) : o.have; card.append(have); }
  if (o.need) { const need = document.createElement('span'); need.className = 'card-need';
    for (const [k, n, got] of o.need) { const one = document.createElement('span'); one.className = got >= n ? 'ok' : 'miss'; one.title = ingredientNames[k] || monsterMats[k] || partNames[k] || k; one.innerHTML = svgIcon(k) + '<i>' + fmt(got) + '/' + fmt(n) + '</i>'; need.append(one); }
    card.append(need); }
  if (o.price !== undefined || o.crystals !== undefined) card.append(priceTag(o.price, o.crystals));
  const info = document.createElement('button'); info.type = 'button'; info.className = 'info-btn'; info.textContent = 'i'; info.title = 'Infó';
  info.addEventListener('click', event => { event.stopPropagation(); itemInfo(o.icon, o.name, o.info || []); });
  card.append(info);
  if (o.buy && !o.single) {
    const label = o.action || 'Vétel', step = document.createElement('div'); step.className = 'qty-step';
    const minus = document.createElement('button'), plus = document.createElement('button'), count = document.createElement('input');
    minus.type = plus.type = 'button'; minus.textContent = '−'; plus.textContent = '+'; minus.title = 'Kevesebb'; plus.title = 'Több';
    count.type = 'number'; count.min = '1'; count.max = String(buyCap); count.value = '1'; count.inputMode = 'numeric'; count.setAttribute('aria-label', 'Darabszám');
    const n = () => Math.max(1, Math.min(buyCap, Math.floor(+count.value) || 1)), all = document.createElement('button');
    all.type = 'button'; all.className = 'qty-all'; all.textContent = 'Összes'; all.title = 'A legtöbb, amennyi megy'; all.addEventListener('click', () => { count.value = cardMax(o); sync(); });
    minus.addEventListener('click', () => { count.value = Math.max(1, n() - 1); sync(); });
    plus.addEventListener('click', () => { count.value = Math.min(buyCap, n() + 1); sync(); });
    count.addEventListener('change', () => { count.value = n(); sync(); });
    count.addEventListener('input', () => sync());
    step.append(minus, count, plus, all); step.hidden = !!o.disabled;
    card.append(step);
    o.buy = (run => () => buyMany(run, n()))(o.buy);
    var sync = () => { const b = card.querySelector('.buy-btn'); if (b) b.textContent = n() > 1 ? label + ' ×' + fmt(n()) : label; const p = card.querySelector('.card-price'); if (p) p.replaceWith(priceTag((o.price || 0) * n(), (o.crystals || 0) * n())); };
  }
  if (o.buy) { const buy = document.createElement('button'); buy.type = 'button'; buy.className = 'buy-btn'; buy.textContent = o.action || 'Vétel'; buy.disabled = !!o.disabled; buy.addEventListener('click', o.buy); card.append(buy); }
  if (o.sell) { const sell = document.createElement('button'); sell.type = 'button'; sell.className = 'buy-btn sell-btn'; sell.textContent = o.sellText || 'Eladás 75%'; sell.title = 'Visszaadod az árának 75%-áért'; sell.addEventListener('click', o.sell); card.append(sell); }
  grid.append(card); return card;
}
function itemInfo(icon, name, rows) {
  document.querySelector('.item-info')?.remove();
  const box = document.createElement('div'); box.className = 'item-info';
  box.innerHTML = '<div class="card-pic">' + svgIcon(icon) + '</div>';
  const title = document.createElement('h3'); title.textContent = name; box.append(title);
  const table = document.createElement('dl');
  for (const [label, value] of rows) { const dt = document.createElement('dt'); dt.textContent = label; const dd = document.createElement('dd'); dd.textContent = value; table.append(dt, dd); }
  box.append(table);
  const close = document.createElement('button'); close.type = 'button'; close.className = 'info-x'; close.textContent = '✕'; close.title = 'Bezárás'; close.setAttribute('aria-label', 'Bezárás'); close.addEventListener('click', () => box.remove()); box.append(close);
  (document.querySelector('dialog[open]') || document.body).append(box);
}
// amennyit egy darab a mostani hajón valójában ad (Sanyi 2026-12-25: a tárgy száma csak erősség, nem a tényleges sebzés)
function egyDarab(key) { const g = window.PD?.gain?.(key); return g ? [['A hajódon egy darab', g]] : []; }
// a tárgyak adatai az info ablakhoz
function itemStats(key) {
  const sec = n => String(Math.round(n * 100) / 100).replace('.', ',') + ' mp', cad = models[hull]?.cadence || .15;
  if (ammoMult[key]) {
    const rows = [['Fajta', 'lézerlőszer'], ['Sebzésszorzó', '×' + String(ammoMult[key]).replace('.', ',')], ['Lövésidő', sec(cad) + ' (a hajód üteme)']];
    if (key === 'ion') rows.push(['Hatás', 'a célpont pajzsát szívja, a te pajzsodat tölti']);
    if (key === 'xa') rows.push(['Kinek', 'szörnyek ellen erős']);
    if (key === 'pvp') rows.push(['Kinek', 'pilóták ellen 5× sebzés']);
    if (key === 'heal') return [['Fajta', 'javító lézerlőszer'], ['Kell hozzá', 'legalább 1 Javító lézer a hajón'], ['Hatás', 'a kijelölt csapattárs (saját frakció) életét, majd pajzsát tölti'], ['Gyógyítás', 'Javító lézerenként a cél életének 0,6%-a, legalább 6 lövésenként'], ['Ellenségre', 'nem lő']];
    return rows;
  }
  const r = rocketTypes[key];
  if (r) return [['Fajta', 'rakéta'], ['Sebzés', String(r.dmg)], ['Újratöltés', sec((r.cool || .65) * rocketCoolMult())], ...(r.text ? [['Hatás', r.text]] : []), ...(r.pierce ? [['Pajzs', 'átüti']] : []), ...(r.range ? [['Hatótáv', '+' + Math.round((r.range - 1) * 100) + '%']] : [])];
  const v = salvoTypes[key];
  if (v) return [['Fajta', 'sorozatrakéta (rakétavető kell)'], v.drain ? ['Pajzsszívás', v.drain + ' rakétánként'] : ['Sebzés', String(v.dmg).replace('.', ',') + ' rakétánként'], ...(v.alien ? [['Szörnyek ellen', String(v.alien).replace('.', ',')]] : []), ...(v.pvp ? [['Pilóták ellen', String(v.pvp)]] : []), ...(v.leech ? [['Pajzsszívás', String(v.leech).replace('.', ',') + ' rakétánként']] : []), ...(v.hit ? [['Találat', Math.round(v.hit * 100) + '%']] : []), ['Egyszerre', (launchers[profile.launcher]?.size || 0) + ' rakéta'], ['Újratöltés', sec(salvoCool * (profile.launcher >= 2 ? .8 : 1) * rocketCoolMult())]];
  const m = mineTypes[key];
  if (m) return [['Fajta', 'akna'], ['Hatás', m.text], ['Élettartam', '18 mp'], ['Lerakás után', sec(.65 * mineCoolMult()) + ' várakozás']];
  const e = equipByKey[key];
  if (e) return e.kind === 'laser'
    ? [['Fajta', 'lézerágyú'], ['Lézererő', '+' + e.power], ...egyDarab(key), ...(e.pvp ? [['Pilóták ellen', String(e.pvp)]] : []), ...(e.alien ? [['Szörnyek ellen', '+' + Math.round((e.alien - 1) * 100) + '%']] : []), ['Lövésidő', sec(cad) + ' (a hajód üteme)'], ['Van', String(profile.items[key] || 0)]]
    : e.shield ? [['Fajta', 'pajzsgenerátor'], ['Pajzserő', '+' + fmt(e.shield)], ...egyDarab(key), ['Elnyelés', Math.round(e.absorb * 100) + '% (ennyit fog fel a találatból)'], ['Visszatöltés', 'ha 3,3 mp-ig nem ér találat'], ['Van', String(profile.items[key] || 0)]]
    : [['Fajta', 'hajtómű'], ['Sebesség', '+' + e.speed + ' (drónban +' + String(e.speed / 2).replace('.', ',') + ')'], ...egyDarab(key), ['Van', String(profile.items[key] || 0)]];
  const fixed = {
    bomb:[['Fajta', 'bomba'], ['Sebzés', '4 minden közeli ellenfélnek'], ['Sugár', '135']],
    ...Object.fromEntries(Object.entries(fixItems).map(([k, f]) => [k, [['Fajta', f.what === 'hp' ? 'élettöltő' : 'pajzstöltő'], ['Hatás', fixText(k) + ', azonnal'], ...(f.cool ? [['Újratöltés', f.cool + ' mp (a II. és a III. közös)']] : [])]])),
    boost:[['Fajta', 'hajtómű-löket'], ['Hatás', '5 mp-ig gyorsabb']],
    emp:[['Fajta', 'zavaró impulzus'], ['Hatás', 'a 600-on belüli ellenfelek elveszítik a célpontjukat, a feléd tartó lövések eltűnnek']],
    homejump:[['Fajta', 'ugrás'], ['Hatás', 'hazaugrasz a frakciód anyahajójához'], ['Csomag', '10 ugrás']],
    rangechip:[['Fajta', 'egyszer használható chip'], ['Hatás', rangeChipTime + ' mp-ig körök mutatják a hajód körül, meddig ér el a lézered (kék) és a rakétád (narancs)'], ['Csomag', '5 chip']],
    instaShield:[['Fajta', 'CPU-képesség'], ['Hatás', '3 mp sebezhetetlenség'], ['Ára', '10 Akna és 100 ' + rareOre + ' használatonként'], ['Töltés', '30 mp'], ['Kell hozzá', 'Villámpajzs CPU']],
    cpucloak:[['Fajta', 'álcázás'], ['Hatás', 'láthatatlan vagy, amíg nem lősz'], ['Csomag', '10 álcázás']],
    fws:[['Fajta', 'tűzijáték'], ['Méret', 'kicsi']], fwm:[['Fajta', 'tűzijáték'], ['Méret', 'közepes']], fwl:[['Fajta', 'tűzijáték'], ['Méret', 'nagy']],
    xenit:[['Fajta', 'ritka érc'], ['Mire jó', 'fejlesztésekhez és gyártáshoz']],
    pirateKey:[['Fajta', 'kulcs'], ['Mire jó', 'kalózládák kinyitása']], starKey:[['Fajta', 'kulcs'], ['Mire jó', 'csillagládák kinyitása']], bossKey:[['Fajta', 'kulcs'], ['Mire jó', 'belépés a Leviatán-mélységbe (egy belépés)'], ['Hol', 'a főhadiszállások kapuja: Hajnal, Harmatkapu, Parázsöv']]
  };
  return fixed[key] || [['Leírás', 'nincs adat']];
}
function buildCpuShop(content, text, button, redraw) {
  let grid;
  // mind a négy fokozat látszik, és külön-külön megvehető (Sanyi 2026-12-25: „ne csak színben térjen el”)
  const robotKartya = (b, n, ic, van, ad, mit) => itemCard(grid, {icon:ic + n, name:b.name, price:b.price || 0, crystals:b.crystals || 0, have:van ? 'megvan' : '', single:true,
    info:[['Hatás', mit + (b.still ? ', ha a hajód áll, nem lősz, és 3 mp-ig nem éri találat' : ' menet közben is, ha 3 mp-ig nem éri találat')], ['Teljes javítás', b.time + ' mp alatt'], ['Hol cserélhető', 'a Szerelődokkban, a Javítórobotok helyein']],
    disabled:van || profile.credits < (b.price || 0) || profile.crystals < (b.crystals || 0), buy:() => {
      if (van || profile.credits < (b.price || 0) || profile.crystals < (b.crystals || 0)) return;
      profile.credits -= b.price || 0; profile.crystals -= b.crystals || 0; ad(); saveProfile(); redraw(); }});
  text(content, 'h3', 'Javítórobotok (hajó és M.I.R.A.)'); grid = cardGrid(content);
  repairBots.forEach((b, n) => { if (b && !b.prem) robotKartya(b, n, 'repbot', botVan(n), () => botAd(n), 'a hajó életét javítja'); });
  miraBots.forEach((b, n) => { if (b) robotKartya(b, n, 'mbot', !!profile.mbot?.[n], () => { profile.mbot = {...profile.mbot, [n]:1}; if ((profile.mbotOn || 0) < n) profile.mbotOn = n; }, 'a M.I.R.A. életét javítja'); });
  text(content, 'h3', 'Hajóprocesszorok'); grid = cardGrid(content);

  for (const c of cpuList) {
    if (c.prem) continue;
    const owned = !!profile.cpu?.[c.key];
    if (c.alt) { // többféle pénzért is megvehető: a kártyán az, amire futja, a részleteknél mind
      const vesz = (p, k) => () => { if (profile.cpu?.[c.key] || profile.credits < p || profile.crystals < k) return; profile.credits -= p; profile.crystals -= k; profile.cpu = {...profile.cpu, [c.key]: true}; const inst = cpuInstall(c.key, true); saveProfile(); notify(c.name + (inst ? ' beszerelve' : ' megvéve · a processzorhelyek tele, a Szerelődokkban cserélheted')); redraw(); };
      const cs = !owned && profile.credits < c.price && profile.crystals >= c.alt;
      itemCard(grid, {icon:'cpu_' + c.key, name:c.name, price:cs ? 0 : c.price, crystals:cs ? c.alt : 0, have:owned ? 'megvan' : '', info:[['Hatás', c.text]], single:true, disabled:owned || !cs && profile.credits < c.price, buy:cs ? vesz(0, c.alt) : vesz(c.price, 0),
        alt:owned ? null : [{cur:'', ar:c.price, ok:profile.credits >= c.price, run:vesz(c.price, 0)}, {cur:'c', ar:c.alt, ok:profile.crystals >= c.alt, run:vesz(0, c.alt)}, {cur:'ft', ar:c.ft, ok:true, id:c.key}]});
      continue;
    }
    itemCard(grid, {icon:'cpu_' + c.key, name:c.name, price:c.price || 0, crystals:c.crystals || 0, have:owned ? 'megvan' : '', info:[['Hatás', c.text], ['Ki- és bekapcsolás', 'a Felszerelés lapon']],
      disabled:owned || profile.credits < (c.price || 0) || profile.crystals < (c.crystals || 0), buy:() => {
      if (owned || profile.credits < (c.price || 0) || profile.crystals < (c.crystals || 0)) return;
      profile.credits -= c.price || 0; profile.crystals -= c.crystals || 0; profile.cpu = {...profile.cpu, [c.key]: true}; const inst = cpuInstall(c.key, true); saveProfile(); notify(c.name + (inst ? ' beszerelve' : ' megvéve · a processzorhelyek tele, a Szerelődokkban cserélheted')); redraw();
    }});
  }
  for (const [key, label, count, cost, unit] of [['homejump','Hazaugró',10,75000,'G'],['cpucloak','Álcázó egység',10,2500,'cs'],['rangechip','Hatótáv-chip',5,10000,'G']]) {
    const money = unit === 'G' ? profile.credits : profile.crystals;
    itemCard(grid, {icon:key, name:label, qty:'×' + count, price:unit === 'G' ? cost : 0, crystals:unit === 'G' ? 0 : cost, have:profile.stock[key] || 0, info:itemStats(key), disabled:money < cost, buy:() => {
      if ((unit === 'G' ? profile.credits : profile.crystals) < cost) return;
      if (unit === 'G') profile.credits -= cost; else profile.crystals -= cost;
      profile.stock[key] = (profile.stock[key] || 0) + count; ensureSlot(key); saveProfile(); redraw();
    }});
  }
}
function buildCpuToggles(content, text) {
  const owned = [...(profile.cpu?.repair ? [{key:'repair', name:repairBots[profile.cpu.repair].name}] : []), ...cpuList.filter(c => profile.cpu?.[c.key])];
  text(content, 'h3', 'Hajóprocesszorok');
  if (!owned.length) { text(content, 'p', 'Még nincs processzorod. A Boltban veheted meg őket.').className = 'skill-tip'; return; }
  const row = document.createElement('div'); row.className = 'skill-actions equip-row';
  for (const c of owned) {
    const b = document.createElement('button'); b.type = 'button';
    // a javítórobot ki-be kapcsolható; a processzor be- vagy kiszerelhető (helyek: cpuSlots)
    const on = () => c.key === 'repair' ? !profile.cpuOff?.repair : cpuOn(c.key);
    b.textContent = c.name + (on() ? ' · BE' : ' · KI');
    b.addEventListener('click', () => { if (c.key === 'repair') { profile.cpuOff = {...profile.cpuOff, repair: on()}; profile.botOn = ''; } else if (!cpuInstall(c.key, !on()) && !on() && gearOf(hull).cpus.length >= cpuSlots(hull)) notify('Tele a processzorhelyek (' + cpuSlots(hull) + '): előbb vegyél ki egyet'); saveProfile(); b.textContent = c.name + (on() ? ' · BE' : ' · KI'); });
    row.append(b);
  }
  content.append(row);
}

// ===== Szörnyanyagok és alkatrészek (TERV 5/i) =====
const monsterMats = {gel:'Nyálkagél', prism:'Prizmakő', plasma:'Plazmaszál', scrapIron:'Roncsvas', cube:'Kockakristály', gold:'Kalózarany'};
const partNames = {cable:'Fénykábel', nanocase:'Nanoház', socket:'Prizmafoglalat', condenser:'Nanosűrítő', hybrid:'Hibrid processzor', transistor:'Mikrotranzisztor'};
const pirateTypes = ['marauder','raider','plunderer','annihilator','warlord'];
function matOf(type) {
  const m = models[type] || {};
  if (pirateTypes.includes(type)) return 'gold';
  return {blob:'gel', crystal:'prism', beast:'plasma', cube:'cube', spider:'scrapIron'}[m.creature] || 'scrapIron';
}
function dropMonsterMats(target) {
  const m = models[target.type] || {}, key = matOf(target.type);
  const amount = Math.max(1, Math.round((m.tough || 1) * (m.boss ? 3 : 1) * (.6 + Math.random() * .8) * (1 + danger() * .25)));
  profile.mats = {...profile.mats, [key]: (profile.mats?.[key] || 0) + amount};
  return '+' + amount + ' ' + monsterMats[key];
}
function dropPart(chance) {
  if (Math.random() >= chance) return '';
  const keys = Object.keys(partNames), key = keys[Math.floor(Math.random() * keys.length)];
  profile.parts = {...profile.parts, [key]: (profile.parts?.[key] || 0) + 1};
  return '+1 ' + partNames[key];
}
const assemblyRecipes = [
  {name:'Szikra III lézer', need:{cable:2, nanocase:1, prism:40}, credits:100000, give:() => { profile.items.laser3 = (profile.items.laser3 || 0) + 1; }},
  {name:'Pajzsgenerátor IV', need:{condenser:1, gel:50}, credits:100000, give:() => { profile.items.shield4 = (profile.items.shield4 || 0) + 1; }},
  {name:'Javítórobot IV', need:{scrapIron:375, gel:160}, credits:0, can:() => !botVan(4), give:() => botAd(4)},
  {name:'Hármas cella ×1000', need:{prism:12, gel:8, plasma:2}, credits:0, give:() => { profile.stock.x3 += 1000; ensureSlot('x3'); }},
  {name:'Pajzsszívó cella ×500', need:{gel:6, plasma:2, prism:1}, credits:0, give:() => { profile.stock.ion += 500; }},
  {name:'Szörnyirtó sorozat ×100', need:{plasma:215, scrapIron:55, prism:2}, credits:0, give:() => { profile.stock.ubr += 100; ensureSlot('ubr'); }},
  {name:'Viharcella ×500', need:{gold:40, hybrid:1, cube:150}, credits:0, give:() => { profile.stock.x6 += 500; ensureSlot('x6'); }},
  {name:'Dongó drón', icon:'drone_dongo', need:{cable:3, socket:2, condenser:1, gel:80}, credits:100000, can:() => canAddDrone('dongo'), give:() => addDrone('dongo')},
  {name:'Mennykő drón', icon:'drone_mennyko', need:{hybrid:2, transistor:2, cube:120, plasma:60}, credits:150000, can:() => canAddDrone('mennyko'), give:() => addDrone('mennyko')},
  {name:'Aknavető alakzat', icon:'form_aknaveto', need:{scrapIron:120, gold:30, socket:1}, credits:250000, can:() => !ownsFormation('aknaveto'), give:() => { profile.formations = {...profile.formations, aknaveto:true}; }},
  {name:'Rakétavető II', need:{transistor:2, socket:1, scrapIron:200, gold:60}, credits:500000, can:() => profile.launcher < 2, give:() => swapLauncher(2, 1)},
  // különleges rakétavetők: Rakétavető II kell hozzájuk (azt cseréled le), a vásárlás a régit felváltja
  ...[[3, {hybrid:2, transistor:3, gel:400, plasma:240}], [4, {hybrid:2, transistor:3, cube:300, plasma:160}]].map(([lv, need]) =>
    ({name:launchers[lv].name, need, credits:1000000, launcher:lv, can:() => profile.launcher >= 2 && profile.launcher !== lv, give:() => swapLauncher(lv, 1)}))
];
function haveMat(key) { return monsterMats[key] ? (profile.mats?.[key] || 0) : (profile.parts?.[key] || 0); }
function matName(key) { return monsterMats[key] || partNames[key]; }
function buildAssembly(content, text, button, redraw) {
  text(content, 'h3', 'Összeszerelés');
  text(content, 'p', 'Szörnyanyagokból és ládákból szerzett alkatrészekből.').className = 'skill-tip';
  const grid = cardGrid(content);
  for (const r of assemblyRecipes) {
    const ok = Object.entries(r.need).every(([k, n]) => haveMat(k) >= n) && profile.credits >= r.credits && (!r.can || r.can());
    const icon = r.icon?.startsWith('form_') ? r.icon : r.icon ? droneIcon(r.icon.slice(6)) : r.launcher ? 'launcher' + r.launcher : r.name.startsWith('Rakétavető') ? 'launcher2' : r.name.startsWith('Javítórobot') ? 'repbot4' : r.name.includes('lézer') ? 'eq_laser3' : r.name.includes('Pajzs') ? 'eq_shield4' : 'cpu';
    itemCard(grid, {icon, name:r.name, need:Object.entries(r.need).map(([k, n]) => [k, n, haveMat(k)]), price:r.credits || undefined,
      info:[['Kell', Object.entries(r.need).map(([k, n]) => n + ' ' + matName(k)).join(', ') + (r.credits ? ' + ' + fmt(r.credits) + ' G' : '')], ['Kapsz', r.name]], action:'Összerakás', disabled:!ok, buy:() => {
      if (!ok) return;
      for (const [k, n] of Object.entries(r.need)) { if (monsterMats[k]) profile.mats[k] -= n; else profile.parts[k] -= n; }
      profile.credits -= r.credits; r.give(); saveProfile(); notify(r.name + ' elkészült'); hud(); redraw();
    }});
  }
}
function buildMatsCargo(content, text) {
  text(content, 'h3', 'Szörnyanyagok');
  let grid = cardGrid(content);
  for (const [k, n] of Object.entries(monsterMats)) itemCard(grid, {icon:k, name:n, have:profile.mats?.[k] || 0, info:[['Fajta', 'szörnyanyag'], ['Mire jó', 'összeszerelés, Csillagüst']]});
  text(content, 'h3', 'Alkatrészek');
  grid = cardGrid(content);
  for (const [k, n] of Object.entries(partNames)) itemCard(grid, {icon:k, name:n, have:profile.parts?.[k] || 0, info:[['Fajta', 'alkatrész'], ['Honnan', 'ládákból és a Csillagüstből'], ['Mire jó', 'összeszerelés']]});
  // Sanyi 2026-12-24: nem szörnyanyagok, külön csoport
  text(content, 'h3', 'Kapu- és térképdarabok');
  grid = cardGrid(content);
  itemCard(grid, {icon:'gatePart', name:'Kapudarab', have:profile.gateParts || 0, info:[['Fajta', 'bónuszkapu darabja'], ['Mire jó', 'ezekből raksz össze egy bónuszkaput (20–80 darab), a kapu visz a hullámos bónusztérképre'], ['Hol', 'Térkép › Bónuszkapuk'], ['Honnan', 'ládákból, Csillagüstből, kapuk végjutalmából'], ['Összerakott kapu', String(Object.values(profile.gatesBuilt || {}).reduce((a, b) => a + b, 0))]]});
  itemCard(grid, {icon:'mapPart', name:'Térképdarab', have:profile.mapParts || 0, info:[['Fajta', 'bónusztérkép darabja'], ['Mire jó', 'a három legnehezebb kapuhoz kell a kapudarabok mellé: Fagykapu 1, Mélykapu 3, Ürességkapu 5'], ['Honnan', 'Csillagüstből és kapuk végjutalmából']]});
}

// ===== Csillagüst (TERV 5/j): bedobott anyagokért véletlen jutalom =====
// Érték Csillagszívben: a szörnyanyag fél–két, az alkatrész 60, a lőszer a Kristálybolt-ára szerint.
// ===== Lidércfény: mindenhol előfordul (szörnyek, roncsládák, szabadon lebegve), csak ez kerülhet az üstbe =====
const wispName = 'Lidércfény';
function wispAmount() { return 1 + Math.floor(Math.random() * (2 + danger())); }
function scatterWisps(count) { for (let i = 0; i < count; i++) drops.push({...freeSpot(120), wisp:wispAmount(), phase:Math.random() * 6}); }
// Lidércfény: henger alakú üvegcse fémkupakokkal, benne egy bezárt kis lila lidérc
icons.wisp = '<defs><radialGradient id="wispg" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#fff4ff"/><stop offset=".35" stop-color="#c58cff"/><stop offset="1" stop-color="#6a2dd8" stop-opacity="0"/></radialGradient><linearGradient id="wispv" x1="0" x2="1"><stop offset="0" stop-color="#b8a0ff" stop-opacity=".35"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".45"/><stop offset=".55" stop-color="#8a60d8" stop-opacity=".18"/><stop offset="1" stop-color="#5a3aa8" stop-opacity=".4"/></linearGradient><linearGradient id="wispm" x1="0" x2="1"><stop offset="0" stop-color="#6a6478"/><stop offset=".4" stop-color="#e8e2f4"/><stop offset="1" stop-color="#4a4458"/></linearGradient></defs><circle cx="12" cy="12.5" r="9" fill="url(#wispg)" opacity=".55"/><rect x="7.5" y="5" width="9" height="15" rx="2" fill="url(#wispv)" stroke="#d8c8ff" stroke-width=".8"/><path d="M12 8.2q2.6 3 1.4 5.6q-.6 1.4.2 3q-2.6-.6-3-3.2q-.3-2 1.4-5.4z" fill="url(#wispg)"/><circle cx="12" cy="13.6" r="1.6" fill="#fff6ff"/><rect x="6.6" y="2.6" width="10.8" height="3" rx="1" fill="url(#wispm)" stroke="#2a2438" stroke-width=".5"/><rect x="6.6" y="19.2" width="10.8" height="2.6" rx="1" fill="url(#wispm)" stroke="#2a2438" stroke-width=".5"/><path d="M9 6.5v12" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".55"/>';
// A Lidércfény története (az üst fülén és a leírásban)
const wispLore = 'Volt egy csillag, a Hamvadó Szív. Amikor haldoklott, a Fényőrök apró szikrákra bontották, és üvegcsékbe zárták, hogy megmentsék. Egy háborúban az üvegcsék szétszóródtak az űrben: ezek a Lidércfények. Ha az üstbe dobod őket, a szikrák újra egyesülnek, és ezért jutalmat kapsz.';
icons.cauldron = '<path d="M3 9h18l-2 9q-1 3-7 3t-7-3z" fill="#2a2440" stroke="#b9a3ff" stroke-width="1.2"/><ellipse cx="12" cy="9" rx="9" ry="2.6" fill="#7a4dff" stroke="#e0d0ff" stroke-width=".8"/><circle cx="9" cy="8.6" r=".8" fill="#fff"/><circle cx="14.5" cy="9.2" r=".6" fill="#fff"/><path d="M7 21l-1 2M17 21l1 2" stroke="#b9a3ff" stroke-width="1.4"/><path d="M10 5q1-2 0-3M14 6q1-2 0-4" stroke="#c8b8ff" stroke-width="1" fill="none"/>';
// Sanyi 2026-12-24: a Seafight Arubai üstje szerint minden bedobott Lidércfény EGY külön húzás, az azonos nyeremények összeadódnak.
// Ezért mindegy, egyesével vagy egyben dobod be. A fajták aránya a régi DarkOrbit-kapugenerátort követi (főleg lőszer, ritkán napló).
// [csoport, kulcs, súly (100-ból), legkevesebb, legtöbb]
const brewTable = [
  ['ammo','x3',18,10,20], ['ammo','xa',10,20,40], ['ammo','x4',9,5,10], ['ammo','ion',8,10,20], ['ammo','x6',5,3,5], ['ammo','pvp',2,1,3],
  ['rocket','rocket3',5,2,4], ['rocket','rocket4',3,1,3], ['repair','repair',5,1,2],
  ['crystals','crystals',14.7,5,15],
  ['mats','gel',3,8,14], ['mats','scrapIron',3,8,14], ['mats','plasma',3,8,14], ['mats','cube',3,8,14], ['mats','prism',1.5,4,8], ['mats','gold',.5,2,4],
  ['gate','gatePart',3,1,1], ['gate','mapPart',.4,1,1],
  ['part','part',1.5,1,1], ['log','logbook',.7,1,1],
  ['key','pirateKey',.06,1,1], ['key','starKey',.01,1,1], ['key','bossKey',.015,1,1],
  ['jackpot','shower',.05,500,1500], ['jackpot','shield4',.01,1,1], ['jackpot','ship',.002,1,1]
];
const brewTotal = brewTable.reduce((sum, row) => sum + row[2], 0);
const brewGroups = [['ammo','Lézerlőszer','hatféle, a Hármastól a Vadászcelláig'],['crystals',crystalName,'ritkább pénz a boltban'],['mats','Szörnyanyag','összeszereléshez'],['rocket','Rakéta III és IV','erős rakéták'],['repair','Javító','harc közben gyógyít'],['gate','Kapu- és térképdarab','bónuszkapu építéséhez'],['part','Alkatrész','összeszereléshez'],['log',logbookName,'pilótapontra váltható'],['key','Kulcs','Kalóz-, Csillag- vagy Bosskulcs'],['jackpot','NAGYDÍJ','500–1500 ' + crystalName + ', Pajzsgenerátor IV vagy hajó']];
const brewChance = group => brewTable.reduce((sum, row) => sum + (row[0] === group ? row[2] : 0), 0) / brewTotal * 100;
// a különleges hajók közül az olcsóbb a gyakoribb
function brewShip() {
  const list = Object.keys(models).filter(type => models[type].crystals && models[type].ability && !profile.ships.includes(type));
  let r = Math.random() * list.reduce((sum, type) => sum + 1 / models[type].crystals, 0);
  return list.find(type => (r -= 1 / models[type].crystals) <= 0) || list.at(-1);
}
// n húzás; vissza: [{icon, name, n, big}] a legritkábbal elöl
function brewRewards(count) {
  const sum = new Map();
  const add = (id, icon, name, n, rare, big) => { const e = sum.get(id); if (e) e.n += n; else sum.set(id, {icon, name, n, rare, big}); };
  for (let i = 0; i < count; i++) {
    let r = Math.random() * brewTotal, row = brewTable[0];
    for (row of brewTable) if ((r -= row[2]) < 0) break;
    const [group, key, weight, lo, hi] = row, n = lo + Math.floor(Math.random() * (hi - lo + 1));
    if (group === 'ammo' || group === 'rocket' || group === 'repair') { profile.stock[key] = (profile.stock[key] || 0) + n; add(key, key, gear.find(item => item.action === key)?.name || key, n, weight); }
    else if (group === 'crystals') { profile.crystals += n; add(key, key, crystalName, n, weight); }
    else if (group === 'mats') { profile.mats = {...profile.mats, [key]:(profile.mats?.[key] || 0) + n}; add(key, key, monsterMats[key], n, weight); }
    else if (key === 'gatePart') { profile.gateParts = (profile.gateParts || 0) + n; add(key, key, 'Kapudarab', n, weight); }
    else if (key === 'mapPart') { profile.mapParts = (profile.mapParts || 0) + n; add(key, key, 'Térképdarab', n, weight); }
    else if (group === 'part') { const keys = Object.keys(partNames), part = keys[Math.floor(Math.random() * keys.length)]; profile.parts = {...profile.parts, [part]:(profile.parts?.[part] || 0) + 1}; add(part, part, partNames[part], 1, weight / keys.length); }
    else if (group === 'log') { profile.logbooks = (profile.logbooks || 0) + n; add(key, key, logbookName, n, weight); }
    else if (group === 'key') { profile.keys[key] = (profile.keys[key] || 0) + n; add(key, key === 'pirateKey' ? 'key' : key, {pirateKey:'Kalózkulcs', starKey:'Csillagkulcs', bossKey:'Bosskulcs'}[key], n, weight); }
    else if (key === 'shield4') { profile.items.shield4 = (profile.items.shield4 || 0) + 1; add(key, 'eq_shield4', 'NAGYDÍJ: Pajzsgenerátor IV', 1, weight, true); }
    else {
      const type = key === 'ship' ? brewShip() : ''; // ha már minden hajód megvan, Csillagszív jár helyette
      if (type) { profile.ships.push(type); add('ship' + type, '', 'NAGYDÍJ · ÚJ HAJÓ: ' + models[type].name, 1, weight, true); }
      else { const c = key === 'ship' ? 50000 : n; profile.crystals += c; add('shower', 'crystals', 'NAGYDÍJ: ' + crystalName, c, weight, true); }
    }
  }
  return [...sum.values()].sort((a, b) => a.rare - b.rare);
}
// napló: [[bedobott db, [[ikon, név, db, nagydíj], …]], …], a legújabb elöl, összesen legfeljebb 500 tétel
const brewLogMax = 500;
function brewLog(used, got) {
  let left = brewLogMax; const log = [];
  for (const [count, items] of [[used, got.map(g => [g.icon, g.name, g.n, g.big ? 1 : 0])], ...(profile.potLog || [])]) { if (left <= 0) break; const part = items.slice(0, left); left -= part.length; log.push([count, part]); }
  profile.potLog = log;
}
function brewList(items) {
  const list = document.createElement('ul'); list.className = 'cauldron-loot';
  for (const [icon, name, n, big] of items) { const li = document.createElement('li'); if (big) li.className = 'big'; li.innerHTML = (icon ? (/Key$/.test(icon) ? '<img src="items/icons/' + (icon === 'bossKey' ? 'bosskulcs' : 'csillagkulcs') + '.png" alt="">' : svgIcon(icon)) : '') + '<span><b>+' + fmt(n) + '</b> ' + name + '</span>'; list.append(li); }
  return list;
}
// Sanyi rajza (2026-12-24): balra a mostani jutalom, középen az üst és alatta az eddigi 500 tétel, jobbra a történet és a bedobás.
// Sanyi 2026-12-24: egy lépés. Beállítod, mennyi Lidércfényt dobsz be, és egy gombbal fel is használod (nincs külön „Kavarás”).
let potAmount = null;
function buildCauldron(content, text, button, redraw) {
  const have = profile.wisp || 0, refit = canRefit(), page = document.createElement('div'); page.className = 'ust'; content.append(page);
  const stage = document.createElement('div'); stage.className = 'cauldron-stage';
  stage.innerHTML = '<svg viewBox="0 0 200 170" aria-hidden="true"><defs><radialGradient id="brew" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#f0e0ff"/><stop offset=".35" stop-color="#9a6bff"/><stop offset="1" stop-color="#2a1a6a"/></radialGradient><linearGradient id="bowl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a4468"/><stop offset="1" stop-color="#16122a"/></linearGradient></defs>'
    + '<path d="M40 150l-8 16M160 150l8 16M100 158v10" stroke="#6a5a9a" stroke-width="6" stroke-linecap="round"/>'
    + '<path d="M18 70h164l-14 62q-8 28-68 28t-68-28z" fill="url(#bowl)" stroke="#b9a3ff" stroke-width="2"/>'
    + '<path d="M26 100h148M30 120h140" stroke="#8a7acc" stroke-opacity=".35" stroke-width="2"/>'
    + '<ellipse cx="100" cy="70" rx="82" ry="20" fill="#120c26" stroke="#d8c8ff" stroke-width="3"/>'
    + '<g class="swirl"><ellipse cx="100" cy="71" rx="74" ry="15" fill="url(#brew)"/><path d="M50 70q25-12 50 0t50 0" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/><circle cx="70" cy="68" r="2" fill="#fff"/><circle cx="128" cy="74" r="1.6" fill="#fff"/><circle cx="102" cy="64" r="1.2" fill="#fff"/></g>'
    + '<g class="bubbles"><circle cx="76" cy="58" r="4" fill="#c8b8ff" opacity=".7"/><circle cx="118" cy="52" r="3" fill="#e0d0ff" opacity=".7"/><circle cx="98" cy="46" r="2.4" fill="#fff" opacity=".7"/></g></svg>';
  const side = document.createElement('section'); side.className = 'ust-side ust-box';
  const log = profile.potLog || [], now = document.createElement('section'), past = document.createElement('section'); now.className = 'ust-now ust-box'; past.className = 'ust-past ust-box'; page.append(now, stage, past, side);
  text(now, 'h4', 'Most kaptad'); const nowBody = document.createElement('div'); nowBody.className = 'ust-scroll'; now.append(nowBody);
  if (log.length) { text(nowBody, 'p', fmt(log[0][0]) + ' Lidércfényért'); nowBody.append(brewList(log[0][1])); } else text(nowBody, 'p', 'Itt jelenik meg, amit az üst ad.');
  text(past, 'h4', 'Eddig kaptad').title = 'Az utolsó ' + brewLogMax + ' tétel, a legújabb felül'; const pastBody = document.createElement('div'); pastBody.className = 'ust-scroll'; past.append(pastBody);
  if (!log.length) text(pastBody, 'p', 'Még üres. Az utolsó ' + brewLogMax + ' tételt őrzi meg.');
  for (const [count, items] of log) { text(pastBody, 'p', fmt(count) + ' Lidércfényért'); pastBody.append(brewList(items)); }
  const lore = document.createElement('div'); lore.className = 'ust-lore'; text(lore, 'b', 'A Lidércfények története'); text(lore, 'p', wispLore); side.append(lore);
  text(side, 'b', 'Mennyi Lidércfényt dobsz be?').className = 'ust-q';
  let n = have ? clamp(potAmount ?? have, 1, have) : 0;
  const pick = document.createElement('div'); pick.className = 'ust-pick';
  pick.innerHTML = '<span class="ust-ico">' + svgIcon('wisp') + '</span><input type="range" min="1" max="' + Math.max(1, have) + '" aria-label="Mennyi Lidércfényt dobsz be">' + [1, 10, 100, 1000].map(d => '<button type="button" data-d="' + d + '">' + fmt(d) + '</button>').join('') + '<button type="button" data-d="all">Mind</button>';
  const sum = document.createElement('p'); sum.className = 'ust-sum';
  const use = document.createElement('button'); use.type = 'button'; use.className = 'ust-use';
  const range = pick.querySelector('input');
  const paint = () => {
    range.value = n; range.disabled = !have; pick.querySelectorAll('button').forEach(b => { b.disabled = !have || +b.dataset.d > have; });
    sum.innerHTML = !have ? '' : '<span>Bedobsz: <b>' + fmt(n) + '</b> Lidércfényt</span><i>→</i><span>Húzol: <b>' + fmt(n) + '</b> jutalmat</span><small>Minden Lidércfény egy húzás. Az egyformákat összeadja az üst.</small>';
    use.textContent = !have ? 'Nincs Lidércfényed' : !refit ? 'Itt nem lehet: repülj az anyahajódhoz' : 'Bedobom az üstbe'; use.disabled = !have || !refit;
  };
  range.addEventListener('input', () => { n = potAmount = +range.value; paint(); });
  pick.addEventListener('click', e => { const d = e.target.closest('button')?.dataset.d; if (!d) return; n = d === 'all' ? have : clamp(Number(d), 1, have); potAmount = d === 'all' ? null : n; paint(); });
  use.addEventListener('click', () => {
    if (!(n > 0) || n > (profile.wisp || 0) || !canRefit()) return;
    profile.wisp -= n; potAmount = n; const used = n, got = brewRewards(n); brewLog(used, got); saveProfile(); refreshSlots(); hud();
    stage.classList.add('brewing'); use.disabled = true; use.textContent = 'Az üst dolgozik…'; nowBody.textContent = 'Az üst dolgozik…'; range.disabled = true; pick.querySelectorAll('button').forEach(b => b.disabled = true);
    setTimeout(() => {
      notify('Csillagüst · ' + got.slice(0, 3).map(g => '+' + fmt(g.n) + ' ' + g.name).join(' · ') + (got.length > 3 ? ' · és még ' + (got.length - 3) + ' féle' : '')); if (!stage.isConnected) return; // közben másik lapra váltott
      redraw(); document.querySelector('#system-content .ust')?.classList.add('fresh'); document.querySelector('#system-content .cauldron-stage')?.classList.add('reveal');
    }, 1500);
  });
  side.append(pick, sum, use); paint();
  const tip = !have ? 'Mindenhol találsz: szabadon lebeg az űrben, a lelőtt ellenfelek elejtik, és a roncsládákban is van.' : !refit ? 'Az üst az anyahajódnál van. Repülj a zöld körön belülre, és nyisd meg újra ezt a lapot.' : '';
  if (tip) text(side, 'p', tip).className = 'ust-tip';
  const win = document.createElement('div'); win.className = 'ust-win'; side.append(win);
  text(win, 'b', 'Ezekből sorsol az üst (esély húzásonként)');
  for (const [group, name, use] of brewGroups) {
    const c = brewChance(group), row = document.createElement('div'); text(row, 'strong', name + ' · ' + (c < 1 ? c.toFixed(c < .1 ? 2 : 1).replace('.', ',') : Math.round(c)) + '%'); text(row, 'span', use); win.append(row);
  }
}

// ===== Bónusztérkép-kapuk (TERV 5/j): kapudarabokból összerakott kapu, hullámok, óriási végjutalom =====
const bonusGates = [
  {key:'dawn', name:'Hajnalkapu', parts:20, mapParts:0, waves:15, danger:2, look:0, text:'könnyebb szörnyek, 15 hullám',
    reward:{crystals:2500, credits:200000, x4:1000, parts:3, logbooks:3, gateParts:5, mapParts:1}},
  {key:'storm', name:'Viharkapu', parts:40, mapParts:0, waves:25, danger:4, look:3, text:'erős szörnyek és kalózok, 25 hullám',
    reward:{crystals:6000, credits:600000, x4:2500, x6:500, parts:5, logbooks:6, gateParts:10, mapParts:2}},
  {key:'deep', name:'Mélykapu', parts:60, mapParts:3, waves:35, danger:6, look:5, text:'a legerősebb lények, 35 hullám; térképdarab is kell hozzá',
    reward:{crystals:15000, credits:2000000, x4:5000, x6:1500, parts:8, logbooks:12, gateParts:15, mapParts:3, ship:.3}},
  {key:'ember', name:'Parázskapu', parts:30, mapParts:0, waves:20, danger:3, look:2, text:'tüzes kalózrajok, 20 hullám',
    reward:{crystals:4000, credits:400000, x4:1800, parts:4, logbooks:4, gateParts:8, mapParts:1}},
  {key:'frost', name:'Fagykapu', parts:50, mapParts:1, waves:30, danger:5, look:4, text:'páncélos lények, 30 hullám; 1 térképdarab is kell',
    reward:{crystals:9000, credits:1000000, x4:3500, x6:900, parts:6, logbooks:8, gateParts:12, mapParts:2}},
  {key:'void', name:'Ürességkapu', parts:80, mapParts:5, waves:40, danger:7, look:5, text:'a legvégső próba, 40 hullám; 5 térképdarab kell',
    reward:{crystals:25000, credits:3500000, x4:8000, x6:2500, parts:12, logbooks:16, gateParts:20, mapParts:4, ship:.5}}
];
let gateRun = null;
icons['m-gates'] = '<ellipse cx="12" cy="12" rx="7" ry="9" fill="none" stroke="#7fd0ff" stroke-width="2"/><ellipse cx="12" cy="12" rx="3.5" ry="5" fill="#7a4dff" opacity=".7"/><path d="M12 1v3M12 20v3M3 12h2M19 12h2" stroke="#ffd23c" stroke-width="1.6"/>';
function gateMapIndex(g) {
  let index = maps.findIndex(map => map.bonus === g.key);
  if (index < 0) { maps.push({name:g.name, tint:'#2a1a5a40', danger:g.danger, mineral:2, look:g.look, faction:undefined, gates:[], base:null, bonus:g.key}); index = maps.length - 1; }
  return index;
}
function switchSector(index, x, y, fresh) {
  sectorStates[sector] = {targets, drops, wave, nextWave, mines};
  sector = index;
  ({targets, drops, wave, nextWave, mines} = !fresh && sectorStates[sector] || {targets:[], drops:[], wave:0, nextWave:fresh ? 3 : 1.15, mines:[]});
  if (!fresh && !sectorStates[sector] && !maps[sector].bonus) seedSector();
  for (const enemy of targets) if (enemy.combatTarget === player) enemy.combatTarget = null;
  autoFire = false; selected = null; shots = []; player.destination = null; transit = null;
  player.x = x; player.y = y;
  centerCamera(); refreshSlots();
}
function gateHud() {
  let node = document.getElementById('gate-hud');
  if (!gateRun) { if (node) node.hidden = true; return; }
  if (!node) { node = document.createElement('div'); node.id = 'gate-hud'; document.body.append(node); }
  node.hidden = false;
  const shown = Math.min(Math.max(1, wave), gateRun.total);
  node.innerHTML = '<span>' + gateRun.name + '</span><div>HULLÁM<b>' + String(shown).padStart(2, '0') + ' / ' + gateRun.total + '</b></div><div>PONT<b>' + String(score - gateRun.startScore).padStart(5, '0') + '</b></div>';
}
function enterGate(g) {
  if (mode !== 'play' && mode !== 'pause') return 'Előbb indulj el a szektorba';
  if (!canRefit()) return 'Kapuba lépni az anyahajód védett zónájából lehet';
  if (!(profile.gatesBuilt?.[g.key] > 0)) return 'Ehhez előbb rakd össze a kaput';
  profile.gatesBuilt = {...profile.gatesBuilt, [g.key]: profile.gatesBuilt[g.key] - 1};
  const home = sector, back = {x:player.x, y:player.y}, index = gateMapIndex(g);
  switchSector(index, width / 2, height / 2, true);
  delete sectorStates[index];
  gateRun = {key:g.key, name:g.name, total:g.waves, home, back, startScore:score, done:false, leave:0};
  player.hp = maxHp(); player.shield = shieldCapacity();
  saveProfile(); gateHud();
  return g.name + ' · ' + g.waves + ' hullám vár rád. Sok sikert!';
}
function leaveGate(text) {
  const run = gateRun; gateRun = null;
  switchSector(run.home, run.back.x, run.back.y, false);
  gateHud(); notify(text);
}
function gateReward(g) {
  const r = g.reward, got = [];
  profile.crystals += r.crystals; got.push('+' + fmt(r.crystals) + ' ' + crystalName);
  profile.credits += r.credits; got.push('+' + fmt(r.credits) + ' G');
  for (const a of ['x4','x6']) if (r[a]) { profile.stock[a] += r[a]; ensureSlot(a); got.push('+' + r[a] + ' ' + potName(a)); }
  for (let i = 0; i < r.parts; i++) got.push(dropPart(1));
  profile.logbooks = (profile.logbooks || 0) + r.logbooks; got.push('+' + r.logbooks + ' ' + logbookName);
  profile.gateParts = (profile.gateParts || 0) + r.gateParts; got.push('+' + r.gateParts + ' kapudarab');
  profile.mapParts = (profile.mapParts || 0) + r.mapParts; got.push('+' + r.mapParts + ' térképdarab');
  for (const key of Object.keys(monsterMats)) profile.mats = {...profile.mats, [key]: (profile.mats?.[key] || 0) + 40 + Math.round(Math.random() * 60)};
  got.push('+ szörnyanyagok mindenből');
  const special = Object.keys(models).filter(type => models[type].crystals && models[type].ability && !profile.ships.includes(type));
  if (r.ship && special.length && Math.random() < r.ship) { const type = special[Math.floor(Math.random() * special.length)]; profile.ships.push(type); got.push('ÚJ HAJÓ: ' + models[type].name); }
  profile.gatesDone = {...profile.gatesDone, [g.key]: (profile.gatesDone?.[g.key] || 0) + 1};
  profile.rewards = [g.name + ': ' + got.join(' · '), ...profile.rewards].slice(0, 12);
  saveProfile(); hud();
  return got;
}
function gateStep(dt) {
  if (!gateRun) return;
  if (wave >= gateRun.total) nextWave = 999;
  const alive = targets.some(unit => unit.hp > 0);
  if (!gateRun.done && wave >= gateRun.total && !alive) {
    gateRun.done = true; gateRun.leave = 6;
    const g = bonusGates.find(entry => entry.key === gateRun.key), got = gateReward(g);
    for (let i = 0; i < 6; i++) setTimeout(() => { if (player) burst(player.x + random(-160, 160), player.y + random(-120, 120), ['#ffd23c','#ff7ad9','#5dff6a','#4aa8ff'][i % 4], 30); }, i * 250);
    notify(g.name + ' teljesítve! ' + got.join(' · '));
  }
  if (gateRun.done) { gateRun.leave -= dt; if (gateRun.leave <= 0) leaveGate('Visszatértél · a jutalom a Raktárban'); }
  gateHud();
}
function buildGates(content, text, button, redraw) {
  const head = document.createElement('section'); head.className = 'skill-head';
  text(head, 'p', 'Kapudarab: ' + (profile.gateParts || 0) + ' · Térképdarab: ' + (profile.mapParts || 0));
  text(head, 'p', 'A kapudarabokból kaput rakhatsz össze. A kapun át egy bónusztérképre jutsz, ahol egymás után jönnek a hullámok, minden 5. hullámban főellenséggel. Ha az összeset legyőzöd, óriási jutalom jár, benne újabb kapu- és térképdarabokkal. Ha a kapuban lelőnek, a kapu elveszik.').className = 'skill-tip';
  content.append(head);
  if (gateRun) {
    text(content, 'p', 'Most a(z) ' + gateRun.name + ' kapuban vagy: ' + Math.max(1, wave) + ' / ' + gateRun.total + '. hullám.');
    button('Kapu feladása (jutalom nélkül vissza)', () => { leaveGate('Feladtad a kaput'); redraw(); });
  }
  const grid = cardGrid(content);
  for (const g of [...bonusGates].sort((a, b) => a.danger - b.danger)) {
    const built = profile.gatesBuilt?.[g.key] || 0, done = profile.gatesDone?.[g.key] || 0;
    const canBuild = (profile.gateParts || 0) >= g.parts && (profile.mapParts || 0) >= g.mapParts;
    const card = itemCard(grid, {icon:'gateIcon', name:g.name, have:'Összerakva: ' + built + ' · teljesítve: ' + done, need:[['gatePart', g.parts, profile.gateParts || 0], ...(g.mapParts ? [['mapPart', g.mapParts, profile.mapParts || 0]] : [])],
      info:[['Milyen', g.text], ['Hullámok', g.waves + ', minden 5. főellenséggel'], ['Kell', g.parts + ' kapudarab' + (g.mapParts ? ' + ' + g.mapParts + ' térképdarab' : '')], ['Végjutalom', fmt(g.reward.crystals) + ' ' + crystalName + ', ' + fmt(g.reward.credits) + ' G, ritka lőszer, alkatrészek, naplók, kapu- és térképdarabok']],
      action:'Összerakás', disabled:!canBuild, buy:() => {
      if (!canBuild) return;
      profile.gateParts -= g.parts; profile.mapParts -= g.mapParts;
      profile.gatesBuilt = {...profile.gatesBuilt, [g.key]: built + 1}; saveProfile(); notify(g.name + ' összerakva'); redraw();
    }});
    const enter = document.createElement('button'); enter.type = 'button'; enter.className = 'buy-btn'; enter.textContent = 'Belépés'; enter.disabled = !built || !!gateRun;
    enter.addEventListener('click', () => { const msg = enterGate(g); notify(msg); if (gateRun) $('systems').close(); else redraw(); });
    card.append(enter);
  }
}
// ===== Kamera-távolság: álló csúszka a bal szélen; fent a mostani (legközelebbi), lent ötször távolabb =====
// Sanyi 2026-12-20: közelebb is lehessen menni (0,4 = 2,5× közelebb az eddigi legközelebbinél)
function setZoom(value) {
  hudSettings.zoom = Math.min(5, Math.max(.4, Math.round(value * 10) / 10)); saveHudSettings();
  const slider = document.getElementById('zoom-slider'); if (slider) slider.value = hudSettings.zoom; window.radarNagyito?.();
}
(function buildZoomBar() {
  const bar = document.createElement('div'); bar.id = 'zoom-bar';
  bar.innerHTML = '<button type="button" id="zoom-in" title="Közelítés" aria-label="Közelítés">+</button><input id="zoom-slider" type="range" min="0.4" max="5" step="0.1" aria-label="Kamera távolsága"><button type="button" id="zoom-out" title="Távolítás" aria-label="Távolítás">−</button>';
  document.body.append(bar);
  const slider = bar.querySelector('#zoom-slider'); slider.value = hudSettings.zoom || 1;
  slider.addEventListener('input', () => setZoom(Number(slider.value)));
  bar.querySelector('#zoom-in').addEventListener('click', () => setZoom((hudSettings.zoom || 1) - ((hudSettings.zoom || 1) > 1 ? .5 : .2)));
  bar.querySelector('#zoom-out').addEventListener('click', () => setZoom((hudSettings.zoom || 1) + ((hudSettings.zoom || 1) >= 1 ? .5 : .2)));
  // a hajópanel fölé igazítva, bármilyen képernyőméretnél
  const place = () => { if (bar.closest('#scanner')) return; const panel = document.querySelector('.ship-panel'), foot = document.querySelector('footer'); if (!panel || !foot) return; const top = Math.min(foot.getBoundingClientRect().top, panel.getBoundingClientRect().top, ...[...foot.children].map(node => node.getBoundingClientRect().top)); bar.style.left = Math.max(8, panel.getBoundingClientRect().left) + 'px'; bar.style.bottom = (innerHeight - top + 12) + 'px'; };
  addEventListener('resize', place); setInterval(place, 1000); setTimeout(place, 50);
})();
// ===== Határon túl: sugárzás. Minél messzebb, annál erősebb; először a pajzs fogy, aztán a HP =====
const outerLimit = 1400;
let radiationWarned = 0;
function outsideDistance(unit) { return Math.max(0, -unit.x, unit.x - width, -unit.y, unit.y - height); }
function radiationStep(dt) {
  const p = player, out = p ? outsideDistance(p) : 0;
  let node = document.getElementById('radiation');
  if (!out || mode !== 'play') { if (node) node.hidden = true; return; }
  if (!node) { node = document.createElement('div'); node.id = 'radiation'; document.body.append(node); }
  const level = Math.min(1, out / outerLimit);
  // másodpercenként a teljes (pajzs + HP) 4%-a a határon, legkijjebb 40%-a
  let dmg = (maxHp() + shieldCapacity()) * (.04 + level * .36) * dt * formation().taken * (plateOn(8) ? .98 : 1);
  const fromShield = Math.min(p.shield, dmg); p.shield -= fromShield; dmg -= fromShield;
  if (dmg > 0) dmg = armorHit(dmg); // pajzs → páncél → élet
  if (dmg > 0) { p.hp = Math.max(0, p.hp - dmg); p.lastHitBy = 'radiation'; }
  p.hitAt = elapsed;
  node.hidden = false; node.textContent = '☢ SUGÁRZÁS · ' + Math.round(level * 100) + '% · fordulj vissza!';
  node.style.setProperty('--rad', (.25 + level * .6).toFixed(2));
  if (elapsed - radiationWarned > 8) { radiationWarned = elapsed; notify('Elhagytad a térképet: a sugárzás fogyasztja a pajzsot, aztán a HP-t'); }
}
let laserMode = 'laser', autoFire = false, weaponDelay = 0, mines = [];
let lastBusMessage = '', busTimeout = 0;
let slotNodes = [];

function isTraitor() { return profile.honor <= traitorHonor; }
function rankPoints() {
  return Math.max(0, Math.floor(profile.experience/100) + Math.floor(profile.honor/10) + Math.floor(profile.battle||0));
}
function rankInfo() {
  if (isTraitor()) return {name:'Áruló', insignia:'✖', index:-1, traitor:true};
  const points = rankPoints();
  let index = 0;
  ranks.forEach(([,need],i)=>{ if (points>=need) index=i; });
  return {name:ranks[index][0], insignia:ranks[index][2], index, next:ranks[index+1]};
}
// 10. szintig duplázódik, utána egyenletesebben nő, így a 60. szint is elérhető
function levelExperience(level) { return level<=1 ? 0 : level<=10 ? 1000*2**(level-2) : Math.round(256000 + 150000*(level-10)**1.5); }
function pilotLevel() {
  let level = 1;
  while (level<98 && profile.experience>=levelExperience(level+1)) level++;
  return level;
}
function gainMerit(experience, honor) {
  const before = rankInfo(), level = pilotLevel();
  experience = luckyRound(experience * formation().xp);
  profile.experience += experience;
  profile.honor += honor>0 ? Math.round(honor*(1+skillBonus('honor1')+skillBonus('honor2'))*formation().honor) : honor;
  const after = rankInfo();
  if (after.traitor && !before.traitor) notify('Árulónak nyilvánítottak · a saját flottád is rád lő');
  else if (before.traitor && !after.traitor) notify('Visszafogadtak · rang: '+after.name);
  else if (after.index>before.index) {
    profile.crystals += 100*after.index; snd('szint');
    notify('Előléptetés · '+after.name+' · +'+fmt(100*after.index)+' '+crystalName);
  }
  else if (after.index<before.index) notify('Lefokozás · '+after.name);
  else if (pilotLevel()>level) { profile.crystals += 100; snd('szint'); notify('Szintlépés · '+pilotLevel()+'. szint · +100 '+crystalName); }
}
let saveLock = false; // nullázás közben semmi nem írhatja vissza a régi mentést
// Harc közben (minden lövésnél, rakétánál, bombánál) nem ment azonnal: 1 mp-en belül egyszer, egyben; az oldal elhagyásakor rögtön.
// A teljes profil kiírása lövésenként megakasztotta a képet (Sanyi 2026-12-25)
let mentesVar = 0;
function mentesHamar() { refreshSlots(); window.moneyHud?.(); if (!mentesVar && !saveLock) mentesVar = setTimeout(saveProfile, 1000); }
for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, () => { if (mentesVar && (e === 'pagehide' || document.hidden)) saveProfile(); }, true);
function saveProfile() {
  clearTimeout(mentesVar); mentesVar = 0; if (saveLock) return;
  try { localStorage.setItem(profileKey, JSON.stringify(profile)); } catch {}
  refreshSlots(); window.moneyHud?.();
}
// ===== Felvétel: minden, amit egy zsákmány ad, egyetlen sorba kerül (Sanyi kérése) =====
let pickupBatch = null;
function pickupLootId(drop) {
  return drop.event ? (({tok:'tok', jeg:'jeg', tojas:'tojas', nap:'nap', sziv:'sziv', fenyo:'jeg', csillag:'csillag'})[drop.event] || 'jeg') : drop.chest ? (drop.chest === 'star' ? 'csillag' : 'kaloz')
    : drop.bonus ? 'feny' : drop.wisp ? 'lidercfeny' : drop.xshard ? 'xenorit' : drop.box ? 'roncs' : drop.hunter ? 'vadasz' : drop.xenit ? 'xyrium' : ['ferron', 'nebulit', 'pyrion'][drop.mineral ?? 0] || 'ferron';
}
// tételenként kis ikon a felvételi sorban: érc, Lidércfény a zsákmányrajzzal, a többi a saját ikonjával
let itemIconNames = null;
function itemIconFor(name) {
  if (!itemIconNames) {
    itemIconNames = {G:'credits', [crystalName]:'crystals', [coinName]:'credits', [logbookName]:'logbook', [dustName]:'dust'};
    const add = (obj, key = k => k) => { for (const [k, v] of Object.entries(obj || {})) { const n = typeof v === 'string' ? v : v?.name; if (n && !itemIconNames[n]) itemIconNames[n] = key(k); } };
    for (const g of gear) if (g.name && g.action) itemIconNames[g.name] ??= g.action;
    add(partNames); add(rocketTypes); add(typeof salvoTypes !== 'undefined' ? salvoTypes : {}); add(monsterMats); add(materialNames); add(mineTypes); add(typeof fireworkTypes !== 'undefined' ? fireworkTypes : {});
    for (const e of equipItems) itemIconNames[e.name] ??= 'eq_' + e.key;
    for (const k of Object.values(chestKinds)) if (k.keyName) itemIconNames[k.keyName] ??= 'key';
  }
  const loot = lootIconFor(name); if (loot) return {loot};
  const key = itemIconNames[name] || (/kulcs/i.test(name) ? 'key' : /kapudarab/i.test(name) ? 'gatePart' : '');
  return icons[key] ? {svg:key} : null;
}
// láda felvétele: felül „Kinyitottál egy …” a láda rajzával, alatta egymás alatt a tételek, mindegyik a saját ikonjával
function pickupLine(title, gains, lootId) {
  const box = document.getElementById('loot-log'); if (!box || !hudSettings.log) return;
  lootLog(' ', lootId); const line = box.lastElementChild; if (!line) return;
  line.className = 'gain pickup'; line.querySelector('span')?.remove();
  setTimeout(() => line.remove(), 2300); // gyorsan eltűnik, hogy ne takarja a játékot
  const head = document.createElement('div'); head.className = 'pick-head'; const pic = line.querySelector('canvas'); if (pic) head.append(pic);
  const t = document.createElement('b'); t.textContent = title; head.append(t); line.append(head);
  for (const g of gains) {
    const item = document.createElement('div'); item.className = 'pick-item';
    const icon = itemIconFor(g.replace(/^[+−-][\d\s.,]+/, '').trim());
    if (icon?.loot) item.append(lootCanvas(icon.loot)); else if (icon?.svg) item.insertAdjacentHTML('beforeend', svgIcon(icon.svg));
    const span = document.createElement('span'); span.textContent = g; item.append(span); line.append(item);
  }
}
function collectPickup(drop) {
  pickupBatch = [];
  let kept;
  try { kept = collectLoot(drop); } finally {
    const msgs = pickupBatch; pickupBatch = null;
    const gains = [], warnings = [];
    for (const msg of msgs) {
      const parts = String(msg).split(/ · |: /).map(p => p.trim()).filter(Boolean);
      const plus = parts.filter(p => /^[+−-]\d/.test(p)).map(p => p.replace(/ érc$/, ''));
      if (plus.length) gains.push(...plus); else warnings.push(msg);
      if (/megtelt/i.test(msg) && plus.length) warnings.push('Megtelt a raktér · add el az ércet az anyahajónál (Raktár)');
    }
    // a fő zsákmány elöl (pl. a Xyrium a vele jövő Ferron előtt)
    if (drop.xenit) gains.sort((a, b) => (b.includes(rareOre) ? 1 : 0) - (a.includes(rareOre) ? 1 : 0));
    const name = drop.event ? (seasonalEvents.find(e => e.key === drop.event)?.box || 'Eseményláda') : drop.chest ? chestKinds[drop.chest].name : drop.bonus ? 'Fényláda' : drop.box ? 'Roncsláda' : drop.hunter ? 'Vadászláda' : '';
    const title = !name ? '' : drop.chest ? 'Kinyitottál egy lezárt ' + name.replace(/a$/, 'át') + ' · −1 ' + chestKinds[drop.chest].keyName : 'Kinyitottál egy ' + name.replace(/a$/, 'át');
    if (gains.length) { pickupLine(title || 'Begyűjtve', gains, pickupLootId(drop)); }
    for (const w of warnings) notify(w);
  }
  return kept;
}
function notify(message) {
  if (pickupBatch) { pickupBatch.push(message); return; } // felvétel közben gyűjtjük, a végén egy sorban jelenik meg
  if (buyBatch) { batchNote = message; return; } // darabos vételnél csak a végén szólunk egyszer
  // zsákmány (+…) a naplóba megy, minden más a középső üzenetsávba
  if (message.startsWith('+')) { message.split(' · ').forEach(m => lootLog(m)); return; } // (a forEach sorszáma ne legyen ikonazonosító)
  lastBusMessage = message;
  busTimeout = 2.8;
}
// 1–3. szint erősebb lépés, utána kisebb, hogy a III. fokozat se borítsa fel a játékot

// ===== Felszerelés: lézerek és generátorok a hajó helyein (TERV 5/g) =====
const equipItems = [
  {key:'laser1', kind:'laser', name:'Szikra I', power:65, price:5000, text:'+65 lézererő'},
  {key:'needle', kind:'laser', name:'Tüske', power:60, pvp:70, price:20000, text:'+60 lézererő szörny ellen · +70 pilóta ellen'},
  {key:'hunt1', kind:'laser', name:'Vadászsugár I', power:130, pvp:85, price:25000, text:'+130 lézererő szörny ellen · +85 pilóta ellen'},
  {key:'laser2', kind:'laser', name:'Szikra II', power:140, price:125000, text:'+140 lézererő'},
  {key:'hunt2', kind:'laser', name:'Vadászsugár II', power:145, pvp:90, price:150000, text:'+145 lézererő szörny ellen · +90 pilóta ellen'},
  {key:'medlaser', kind:'laser', name:'Javító lézer', power:20, heal:1, price:40000, text:'+20 lézererő · Javító töltettel a csapattársat gyógyítja'},
  {key:'laser3', kind:'laser', name:'Szikra III', power:175, alien:1.15, crystals:25000, text:'+175 lézererő · szörnyek ellen +15%'},
  {key:'engine1', kind:'gen', name:'Hajtómű I', speed:2, price:1000, text:'+2 sebesség'},
  {key:'engine2', kind:'gen', name:'Hajtómű II', speed:3, price:2000, text:'+3 sebesség'},
  {key:'engine3', kind:'gen', name:'Hajtómű III', speed:4, price:4000, text:'+4 sebesség'},
  {key:'engine4', kind:'gen', name:'Hajtómű IV', speed:5, price:8000, text:'+5 sebesség'},
  {key:'engine5', kind:'gen', name:'Hajtómű V', speed:7, crystals:500, text:'+7 sebesség'},
  {key:'engine6', kind:'gen', name:'Hajtómű VI', speed:10, crystals:1000, text:'+10 sebesség'},
  {key:'shield1', kind:'gen', name:'Pajzsgenerátor I', shield:1000, absorb:.6, price:4000, text:'+1 000 pajzserő · 60% elnyelés'},
  {key:'shield2', kind:'gen', name:'Pajzsgenerátor II', shield:2000, absorb:.7, price:8000, text:'+2 000 pajzserő · 70% elnyelés'},
  {key:'shield3', kind:'gen', name:'Pajzsgenerátor III', shield:5000, absorb:.75, price:128000, text:'+5 000 pajzserő · 75% elnyelés'},
  {key:'shield4', kind:'gen', name:'Pajzsgenerátor IV', shield:10000, absorb:.85, crystals:5000, text:'+10 000 pajzserő · 85% elnyelés'},
  {key:'shield5', kind:'gen', name:'Pajzsgenerátor V', shield:15000, absorb:.88, crystals:10000, text:'+15 000 pajzserő · 88% elnyelés'},
  {key:'shield6', kind:'gen', name:'Pajzsgenerátor VI', shield:20000, absorb:.9, crystals:20000, text:'+20 000 pajzserő · 90% elnyelés'},
  // Sanyi 2026-12-25: a 3 prémium (Ft) készlet (Izzókorona, Őrbástya, Sarki fény), arany fokozat; a „hajónként egyszer” hatás több darabtól sem nő
  {key:'napvihar_laser', prem:1, f:6, kind:'laser', name:'Koronalándzsa', power:180, alien:1.12, text:'+180 lézererő · szörnyek ellen +12%'},
  {key:'orbastya_laser', prem:1, f:6, kind:'laser', name:'Ostromágyú', power:165, vsShield:1.12, text:'+165 lézererő · pajzs ellen +12%'},
  {key:'sarkifeny_laser', prem:1, f:6, kind:'laser', name:'Fényvilla', power:170, text:'+170 lézererő · +6% lézerhatótáv (hajónként egyszer)'},
  {key:'napvihar_drive', prem:1, f:6, kind:'gen', name:'Fellobbanás', speed:10, text:'+10 sebesség · +4% gyorsítás (hajónként egyszer)'},
  {key:'orbastya_drive', prem:1, f:6, kind:'gen', name:'Ellensúly', speed:9, text:'+9 sebesség · a titánok vonzása 8%-kal rövidebb (hajónként egyszer)'},
  {key:'sarkifeny_drive', prem:1, f:6, kind:'gen', name:'Siklófény', speed:11, text:'+11 sebesség'},
  {key:'napvihar_shield', prem:1, f:6, kind:'gen', name:'Hőburok', shield:18500, absorb:.9, text:'+18 500 pajzserő · 90% elnyelés'},
  {key:'orbastya_shield', prem:1, f:6, kind:'gen', name:'Citadella', shield:22000, absorb:.9, text:'+22 000 pajzserő · 90% elnyelés'},
  {key:'sarkifeny_shield', prem:1, f:6, kind:'gen', name:'Fátyol', shield:19000, absorb:.88, text:'+19 000 pajzserő · 88% elnyelés · +12% visszatöltés (hajónként egyszer)'}
];
// van-e ilyen prémium tárgy a hajón vagy a drónjain
function premOn(key) { if (!(profile.items?.[key] > 0)) return false; const g = gearOf(hull); return gearList(g, key).includes(key) || drones().some(d => d.items.includes(key)); }
function boostMult() { return 2.14 * (premOn('napvihar_drive') ? 1.04 : 1); }
// Sanyi 2026-12-16: a lézerekből mindegyik 1 darab, a saját színével; a lézerek sora maga a fokozat
// (Szikra I szürke → Tüske zöld → Vadászsugár I kék → Szikra II lila → Vadászsugár II piros → Szikra III arany), a Javító lézer külön, zöld.
const laserTier = {laser1:1, needle:2, hunt1:3, laser2:4, hunt2:5, laser3:6, medlaser:2};
for (const e of equipItems) if (laserTier[e.key]) e.f = laserTier[e.key];
function itemTier(e) { return e.f || (equipTier[e.key] && e.kind === 'gen' ? equipTier[e.key][0] : 1); }
const equipByKey = Object.fromEntries(equipItems.map(item => [item.key, item]));
for (const [key, [t, max]] of Object.entries(equipTier)) {
  const item = equipItems.find(e => e.key === key);
  // generátor: a római szám a fokozat; fegyver: mind a 6 fokozat saját színnel
  for (const v of [item]) {
    const q = qualityColors[(item.kind === 'laser' ? (laserTier[key] || 1) : t) - 1];
    const svg = item.kind === 'laser' ? laserTierIcon(q, item.heal ? '#4dff8a' : item.pvp ? '#ff4a8a' : '#ff6a5a', t) : item.shield ? shieldTierIcon(q, t) : engineTierIcon(q, t);
    icons['eq_' + v.key] = tierWrap(svg, t, max) + (item.heal ? '<rect x="15" y="2" width="8" height="8" rx="2" fill="#0d2a1a" stroke="' + q + '"/><path d="M19 3.6v4.8M16.6 6h4.8" stroke="#eafff0" stroke-width="1.6"/>' : '');
  }
}
icons.heal = '<rect x="4" y="6" width="16" height="12" rx="3" fill="#0d2a1a" stroke="#4dff8a" stroke-width="1.4"/><path d="M12 8.4v7.2M8.4 12h7.2" stroke="#7dffb0" stroke-width="2.4" stroke-linecap="round"/>';
// a prémium tárgyak képe: proto/premium, modellje: proto/m3/premium
for (const f of ['napvihar', 'orbastya', 'sarkifeny']) for (const [k, i] of [['laser', 'eq_'], ['drive', 'eq_'], ['shield', 'eq_'], ['cpu', 'cpu_'], ['pod', ''], ['repair', ''], ['plate', ''], ['armor', '']]) { const id = f + '_' + k; iconPng[i + id] = '../../proto/premium/' + id; icons[i + id] = '<image href="proto/premium/' + id + '.png" x="0" y="0" width="24" height="24"/>'; }
const slotTable = {...{"szikra": [1, 1], "uj_smaragdsiklo": [7, 7], "uj_hangyaleso": [9, 9], "uj_saska": [5, 5], "uj_ormanyos": [4, 4], "uj_imakarom": [11, 11], "uj_zummogo": [3, 3], "uj_lombszarny": [6, 6], "uj_ikervilla": [8, 8], "uj_ikerhordo": [10, 10], "uj_voros_tartalyos": [7, 7], "uj_rezsolyom": [15, 15], "uj_homoki_futar": [13, 13], "uj_aranyollo": [14, 14], "uj_pajzskorong": [15, 15], "uj_ordarda": [15, 15], "uj_viharkarom": [15, 15], "uj_hattyu": [15, 15], "uj_ikerpajzs": [15, 15], "uj_szarvasbogar": [15, 15], "uj_szitakoto": [15, 15], "uj_forgoszel": [15, 15], "uj_holdkapu": [15, 15], "uj_hosiraly": [15, 15], "uj_gyuruszarny": [15, 15], "uj_torlevel": [15, 15], "uj_haromszel": [15, 15]}, ...Object.fromEntries(['tok','jeg','tojas','nap','arny','sziv','sakura','mely','denever','fenyo','csillag','skarabeusz'].flatMap(g => [[`ev_${g}_a`,[6,6]],[`ev_${g}_b`,[9,9]]])), swift:[1,1], sail:[2,2], forge:[2,2], hawk:[3,3], rover:[3,3], wasp:[4,5], maul:[4,5], raven:[6,6], colossus:[10,10], nova_rozsdafark:[4,4], nova_sarlo:[4,5], nova_deltaszel:[5,5], nova_esthajnal:[5,6], nova_albatrosz:[7,7], nova_napsolyom:[8,8], nova_jegvilla:[9,9], nova_smaragdiv:[10,10], nova_aranykarom:[12,12]};
// lézerhely: a táblázat fölött +1, és 25 szintenként még +1 (Sanyi 2026-12-25). A sebzésben a többlet lézer annyit ér, mint egy drónban lévő (laserFactor),
// így a kis hajó nem lesz túl erős, a régi felszerelés pedig nem gyengül
function laserBase(type) { return (slotTable[type] || [15,15])[0]; }
function shipSlots(type) { const [l, g] = slotTable[type] || [15,15]; return [l + 1 + Math.floor(hullLevel(type) / 25), g]; }
// Sanyi 2026-12-20 (Szerelődokk, fő prototípus): a hajtóműnek külön helye van (nem a pajzsgenerátorok közt),
// és a processzoroknak is. Csak a beszerelt processzor működik.
// Hajtómű- és processzorhely a hajó szintje szerint (Sanyi 2026-12-25: a kicsin kevés, a nagyon bőven; a 98-as hajó 100-nak számít):
// hajtómű: a kicsikben kettő, a nagyokban sok, hogy 300–380 sebességgel is mehessenek · processzor 8, 15 szintenként +1 (legfeljebb 14). A helyek rajza: worker/proto_dokk.py
function hullLevel(type) { const l = models[type]?.level || 0; return l >= 98 ? 100 : l; }
function driveSlots(type) { return [2, 4, 8, 14, 20, 24][Math.floor(hullLevel(type) / 20)]; }
function cpuSlots(type) { return 8 + Math.floor(hullLevel(type) / 15); }
function isDrive(key) { const e = equipByKey[key]; return !!e && e.kind === 'gen' && !e.shield && !!e.speed; }
function gearList(gear, key) { const e = equipByKey[key]; return e?.kind === 'laser' ? gear.lasers : isDrive(key) ? gear.drives : gear.gens; }
function slotsFor(type, key) { const e = equipByKey[key]; return e?.kind === 'laser' ? shipSlots(type)[0] : isDrive(key) ? driveSlots(type) : shipSlots(type)[1]; }
function gearStart() {
  // a rövid ideig létezett lézer-színváltozatok (pl. laser1_f3) visszaolvadnak az alap lézerbe
  for (const k of Object.keys(profile.items || {})) { const m = /^(.+)_f[2-6]$/.exec(k); if (m && equipByKey[m[1]]) { profile.items[m[1]] = (profile.items[m[1]] || 0) + profile.items[k]; delete profile.items[k]; } }
  if (profile.gearStart) return;
  profile.items = profile.items || {};
  for (const type of profile.ships) {
    const [lasers, gens] = shipSlots(type);
    loadouts()[0].ships[type] = {lasers:Array(lasers).fill('laser1'), gens:Array(gens).fill('shield1'), drives:[], cpus:[]};
    profile.items.laser1 = (profile.items.laser1 || 0) + lasers;
    profile.items.shield1 = (profile.items.shield1 || 0) + gens;
  }
  profile.gearStart = true;
}
// ===== 10 konfiguráció: mindegyik hajónként egy mentett összeállítás. Egyszerre csak az aktív
// konfiguráció és a használt hajó összeállítása van „felszerelve”, a többi csak mentett terv:
// hajóváltáskor az új hajóra a mentett összeállítás kerül fel abból, ami a Raktárban van. =====
const configCount = 10;
function loadouts() { const list = profile.loadouts ||= []; while (list.length < configCount) list.push({ships:{}}); return list; }
// 0 = „minden le”: egyik hajón sincs semmi, de a 10 mentett konfiguráció megmarad
function cfgNo() { return profile.config ?? 1; }
let bareLoadout = {ships:{}};
function activeLoadout() { if (cfgNo() === 0) { bareLoadout = {ships:{}}; return bareLoadout; } return loadouts()[clamp(cfgNo() - 1, 0, configCount - 1)]; }
function configName(n) { return n === 0 ? 'Minden levéve' : loadouts()[n - 1].name || n + '. konfiguráció'; }
function sideUse(key) { return drones().reduce((sum, d) => sum + d.items.filter(k => k === key).length, 0) + [...(profile.pet?.lasers || []), ...(profile.pet?.gens || [])].filter(k => k === key).length; }
// ha valami közben drónba vagy a Szárnysegédbe került, a mentett összeállításból kimarad, ami már nincs meg
function fitGear(gear) {
  const seen = {};
  gear.cpus = (gear.cpus || []).filter(k => profile.cpu?.[k]);
  for (const list of [gear.lasers, gear.gens, gear.drives]) for (let i = 0; i < list.length; i++) {
    const k = list[i]; seen[k] = (seen[k] || 0) + 1;
    if (!equipByKey[k] || seen[k] > (profile.items[k] || 0) - sideUse(k)) { list.splice(i, 1); i--; seen[k]--; }
  }
}
function gearOf(type) {
  gearStart();
  const [lasers, gens] = shipSlots(type), set = activeLoadout().ships;
  const gear = set[type] ||= {lasers:[], gens:[], drives:[]};
  // régi mentés: a hajtóművek a generátorhelyeken voltak, átkerülnek a saját helyükre (ami nem fér el, a Raktárba megy)
  if (!gear.drives) { gear.drives = gear.gens.filter(isDrive); for (let i = gear.gens.length - 1; i >= 0; i--) if (isDrive(gear.gens[i])) gear.gens.splice(i, 1); }
  // régi mentés: eddig minden megvett processzor működött (ki-be kapcsolható volt); most a bekapcsoltak kerülnek a helyekre
  if (!gear.cpus) gear.cpus = cpuList.map(c => c.key).filter(k => profile.cpu?.[k] && !profile.cpuOff?.[k]).slice(0, cpuSlots(type));
  if (gear.lasers.length > lasers) gear.lasers.length = lasers; if (gear.gens.length > gens) gear.gens.length = gens; // helyben vágjuk, hogy a lista ugyanaz maradjon
  if (gear.drives.length > driveSlots(type)) gear.drives.length = driveSlots(type); if (gear.cpus.length > cpuSlots(type)) gear.cpus.length = cpuSlots(type);
  if (type === hull) fitGear(gear);
  return gear;
}
// mentés ki: a konfiguráció nem őrzi meg az összeállítást, hajó- vagy konfigurációváltáskor lekerül
function configSaved(n) { return n > 0 && !loadouts()[n - 1].nosave; }
function leaveGear(n, type) {
  if (n > 0 && !configSaved(n)) { delete loadouts()[n - 1].ships[type]; return; }
  const m = n > 0 && loadouts()[n - 1].ment?.[type]; if (!m) return;
  if (confState(n) === 'mod') notify(configName(n) + ': a nem mentett változás elveszett, a mentett összeállítás marad');
  loadouts()[n - 1].ships[type] = confGear(m);
}
// Mentés gomb és pipa (Sanyi 2026-12-25): az elmentett konfiguráció a hajó teljes összeállítását őrzi (lézer, pajzs, hajtómű, processzor, páncéllemez,
// rakétavető, javítórobot, páncélmodul), és konfig- vagy hajóváltáskor magától visszakerül. Amelyik konfig nincs elmentve, az a régi módon működik
const confCopy = x => JSON.parse(JSON.stringify(x ?? null));
function confGear(m) { return confCopy({lasers:m.lasers, gens:m.gens, drives:m.drives, cpus:m.cpus, at:m.at}); }
function confNow() {
  const g = gearOf(hull), a = shipArmor(hull), bot = profile.botOn || '';
  return confCopy({lasers:g.lasers, gens:g.gens, drives:g.drives, cpus:g.cpus, at:g.at || {}, plates:a.plates, want:a.want, pat:a.at || {}, mod:a.mod || 0, pod:profile.launcher ? [profile.launcher, launcherTier()] : null, bot, rep:bot ? false : !!profile.cpuOff?.repair, rl:profile.cpu?.repair || 0, mb:profile.mbotOn || 0});
}
function confSign(m) { return JSON.stringify([...['lasers', 'gens', 'drives', 'cpus'].map(k => [...m[k]].sort()), m.mod, m.pod, m.bot, m.rep, m.rl ?? (profile.cpu?.repair || 0), m.mb ?? (profile.mbotOn || 0)]); }
// ok: elmentve · mod: változott a mentés óta · ures: még nincs elmentve
function confState(n) { const m = n > 0 && configSaved(n) && loadouts()[n - 1].ment?.[hull]; return !m ? 'ures' : n !== cfgNo() || !shipArmor(hull).pmod && confSign(m) === confSign(confNow()) ? 'ok' : 'mod'; }
function confSave() {
  const n = cfgNo(); if (!n) return 'A „Minden levéve” nem menthető';
  const l = loadouts()[n - 1]; delete l.nosave; shipArmor(hull).pmod = shipArmor(hull).var = false; (l.ment ||= {})[hull] = confNow(); saveProfile();
  return configName(n) + ' elmentve · ' + models[hull].name;
}
// a mentett lemezek fel; menet közben a páncél nem cserélhető (harc közbeni feltöltés lenne), az anyahajóhoz érve kerül a helyére
function confPlates() {
  const n = cfgNo(), m = n > 0 && loadouts()[n - 1].ment?.[hull], a = shipArmor(hull), st = armorState(); a.pmod = false;
  if (!m) { a.var = false; return; }
  a.var = !canRefit(); if (a.var) return;
  a.plates.forEach((c, i) => { st.plates[i] += c; const k = Math.min(m.plates[i] || 0, st.plates[i]); a.plates[i] = k; st.plates[i] -= k; });
  a.at = confCopy(m.pat); a.want = m.want ?? m.plates.reduce((t, c) => t + c, 0); a.wear = Math.min(a.wear || 0, platePoints(hull)); armorDirty = true;
}
function confLoad() { // az aktív konfig mentett összeállítása felkerül a hajóra; ami közben elfogyott, az kimarad
  const n = cfgNo(), l = n > 0 && configSaved(n) && loadouts()[n - 1], m = l && l.ment?.[hull]; if (!m) return;
  l.ships[hull] = confGear(m); gearOf(hull);
  confPlates(); const a = shipArmor(hull);
  a.mod = 0; if (m.mod && modsFree(m.mod - 1) > 0) a.mod = m.mod;
  const sp = profile.spareLaunchers ||= [], now = profile.launcher ? [profile.launcher, launcherTier()] : null;
  if (JSON.stringify(now) !== JSON.stringify(m.pod)) {
    const j = m.pod ? sp.findIndex(([v, f]) => v === m.pod[0] && (f || 1) === m.pod[1]) : -1;
    if (!m.pod || j >= 0) { if (j >= 0) sp.splice(j, 1); if (now) sp.push(now); profile.launcher = m.pod ? m.pod[0] : 0; if (m.pod) profile.launcherF = m.pod[1]; }
  }
  profile.botOn = m.bot && profile.bots?.[m.bot] ? m.bot : ''; if (!m.bot) profile.cpuOff = {...profile.cpuOff, repair:m.rep};
  if (m.rl && botVan(m.rl)) profile.cpu.repair = m.rl; if (m.mb !== undefined) profile.mbotOn = profile.mbot?.[m.mb] ? m.mb : 0;
}
function gearSummary(n, type = hull) { if (n === 0) return 'a mentettek megmaradnak'; const g = loadouts()[n - 1].ships[type]; return g && (g.lasers.length || g.gens.length || g.drives?.length) ? g.lasers.length + ' lézer · ' + g.gens.length + ' pajzsgenerátor' + (g.drives?.length ? ' · ' + g.drives.length + ' hajtómű' : '') : 'üres'; }
// ===== Drónok (TERV 5/e): a hajó körül repülnek, mindegyikbe lézer, pajzsgenerátor vagy hajtómű tehető =====
// Szint 1–10 a harcban gyűjtött tapasztalattal (0/100/200/…/25 600, szintenként duplázódik), szintenként +2% a beletett tárgyra, és nagyobb lesz.
const droneTypes = {
  pille:{name:'Pille', slots:1, color:'#d8e6f5', price:50000, text:'olcsó, 1 hely'},
  lampas:{name:'Lámpás', slots:2, color:'#ffd27a', crystals:7500, text:'2 hely, minden újabb drágább'},
  dongo:{name:'Dongó', slots:2, color:'#9dff8a', text:'2 hely, összeszerelésből, legfeljebb 1'},
  mennyko:{name:'Mennykő', slots:2, color:'#8fd8ff', text:'2 hely, összeszerelésből, legfeljebb 1'}
};
const droneLevelXp = [0, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600], droneMaxLevel = 10, maxDrones = 10;
const droneSkins = {
  red:{name:'Vérvörös burkolat', color:'#ff4a4a', crystals:5000, text:'ha minden drónodon ez van: +10% lézersebzés'},
  blue:{name:'Mélykék burkolat', color:'#4a8aff', crystals:5000, text:'+15% pajzs a drónokba tett generátorokból'}
};
// Codex drónkinézetek (2026-12-16): 12 közös ünnepi kinézet (Dron-12-Kinezet-V4) és a 10. szintű drónok 4 ünnepi burkolata (Dronok-Event-10).
// Csak kinézet, nincs hatásuk; minden drónodra egyszerre kerülnek, a Boltban vehetők, és bármikor visszaállíthatók.
const droneLooks = {tok:['Töklámpás','Halloween'], jeg:['Jégszilánk','Téli ünnep'], tojas:['Hímes tojás','Húsvét'], nap:['Napkorona','Napforduló'], arny:['Sötétanyag','Fogyatkozás'], sziv:['Szívzár','Szívek napja'], sakura:['Cseresznyevirág','Tavaszünnep'], mely:['Mélységi medúza','Óceánünnep'], denever:['Vérhold','Halloween'], fenyo:['Csillagfenyő','Karácsony'], csillag:['Üstökös','Csillaghullás'], skarabeusz:['Skarabeusz','Sivatagi napéj']};
const droneEvents = {halloween:'Tökös éjszaka (Halloween)', tel:'Jégvirág (Téli ünnep)', husvet:'Tavaszi ébredés (Húsvét)', nap:'Napkorona (Napforduló)'};
const droneLookPrice = 15000, droneEventPrice = 10000;
function drones() { return profile.drones ||= []; }
// Minden drónnak saját helye van az alakzatban (0–9), oda húzható, ahová a játékos akarja; a régi hely üresen marad (Sanyi 2026-12-24)
function dronePlaces() {
  const used = new Set(), list = drones();
  for (const d of list) if (Number.isInteger(d.pos) && d.pos >= 0 && d.pos < maxDrones && !used.has(d.pos)) used.add(d.pos); else delete d.pos;
  for (const d of list) if (d.pos === undefined) { let p = 0; while (used.has(p)) p++; d.pos = p; used.add(p); }
  return list.map(d => d.pos);
}
// Drónalakzatok (TERV 5/e): egyszerre egy, mindegyiknek előnye és hátránya van; a drónok is úgy állnak be
const droneFormations = {
  alap:{name:'Ív', text:'nincs hatása', mult:{}},
  pajzsgyuru:{name:'Pajzsgyűrű', text:'+10% pajzs, −7,5% lézer', price:500000, mult:{shield:1.1, laser:.925}},
  landzsa:{name:'Lándzsahegy', text:'+20% rakétasebzés, −3% lézer', price:500000, mult:{rocket:1.2, laser:.97}},
  aknaveto:{name:'Aknavető', text:'+50% aknasebzés', assembly:true, mult:{mine:1.5}},
  kettosek:{name:'Kettős ék', text:'+30% rakétasebzés, −20% pajzs', crystals:37500, mult:{rocket:1.3, shield:.8}},
  kristalyracs:{name:'Kristályrács', text:'a pajzs magától töltődik (1%/mp), −30% páncél', crystals:50000, mult:{hp:.7, regen:.01}},
  eletkor:{name:'Életkör', text:'+20% páncél, +20% pajzs, −5% lézer', crystals:50000, mult:{hp:1.2, shield:1.2, laser:.95}},
  csillag:{name:'Csillagtüske', text:'+25% rakétasebzés, 5% esély kitérni a lövés elől, +33% rakéta-újratöltési idő', crystals:37500, mult:{rocket:1.25, evade:.05, rocketCool:1.33}},
  harapofogo:{name:'Harapófogó', text:'+3% lézer pilóták ellen, +5% becsület, −5% pajzs', crystals:50000, mult:{pvp:1.03, honor:1.05, shield:.95}},
  ekszarny:{name:'Ékszárny', text:'+65% rakétasebzés, −20% páncél', crystals:37500, mult:{rocket:1.65, hp:.8}},
  ejlepke:{name:'Éjlepke', text:'+20% páncél, +10% lézer pilóták ellen, a pajzs lassan fogy (−1%/mp)', crystals:50000, mult:{hp:1.2, pvp:1.1, regen:-.01}},
  ollos:{name:'Ollós', text:'+20% pajzselnyelés, −15% sebesség', crystals:50000, mult:{absorb:.2, speed:.85}},
  zapor:{name:'Zápor', text:'+5% lézer szörnyek ellen, +5% tapasztalat, −15% pajzselnyelés', crystals:50000, mult:{npc:1.05, xp:1.05, absorb:-.15}},
  denever:{name:'Denevérraj', text:'+8% sebzés szörnyek ellen, +8% tapasztalat, −15% sebesség', crystals:62500, mult:{npc:1.08, xp:1.08, speed:.85}},
  vedoburok:{name:'Védőburok', text:'+85% pajzs, −5% sebesség, −25% lézer, +25% rakéta-újratöltési idő', crystals:75000, mult:{shield:1.85, speed:.95, laser:.75, rocketCool:1.25}},
  furo:{name:'Fúró', text:'+20% lézer, −25% pajzs, −5% sebesség', crystals:75000, mult:{laser:1.2, shield:.75, speed:.95}},
  veteran:{name:'Veterán', text:'+20% becsület, −20% lézer, −20% páncél, −20% pajzs', crystals:75000, mult:{honor:1.2, laser:.8, hp:.8, shield:.8}},
  kupola:{name:'Kupola', text:'+30% pajzs, pajzs töltődik (0,5%/mp), −25% rakéta-újratöltési idő, −50% lézer, −50% sebesség', crystals:75000, mult:{shield:1.3, regen:.005, rocketCool:.75, laser:.5, speed:.5}},
  forgokerek:{name:'Forgókerék', text:'+5% sebesség, −20% lézer, a pajzs lassan fogy (−1%/mp); a drónok körbeforognak', crystals:75000, mult:{speed:1.05, laser:.8, regen:-.01}},
  beke:{name:'Békekereszt', text:'pilótákat nem sebzel és nem kapsz becsületet; +5% lézer szörnyek ellen, +5% tapasztalat, +8% páncél', crystals:75000, mult:{pvp:0, honor:0, npc:1.05, xp:1.05, hp:1.08}},
  palya:{name:'Pályagyűrű', text:'+5% lézer, +5% pajzs, −5% sebesség', crystals:75000, mult:{laser:1.05, shield:1.05, speed:.95}},
  pillango:{name:'Pillangó', text:'+10% páncél, +5% tapasztalat, −5% lézer', crystals:75000, mult:{hp:1.1, xp:1.05, laser:.95}},
  sarkany:{name:'Sárkány', text:'+15% rakétasebzés, +5% sebesség, −10% pajzs', crystals:75000, mult:{rocket:1.15, speed:1.05, shield:.9}},
  harang:{name:'Harang', text:'+15% pajzs, +5% pajzselnyelés, −10% lézer', crystals:75000, mult:{shield:1.15, absorb:.05, laser:.9}},
  hullam:{name:'Hullám', text:'csak látvány: a drónok hullámzanak, se előny, se hátrány', price:2475000, mult:{}},
  // Sanyi 2026-12-25: 5 prémium alakzat (Ft), mind egyforma erős. pts: [előre, oldalra] a hajó sugarában, oldalra tükrözve; ezek
  // szélesebbek (legfeljebb 1,95), ezért a compactSpots nem húzza össze őket. Vázlat: docs/gui-vazlatok/premium-alakzatok.html
  skorpio:{name:'Skorpió', text:'+15% sebzés szörnyek ellen, +15% rakétasebzés, +15% páncél', premium:true, mult:{monster:1.15, rocket:1.15, armor:1.15}, pts:[[1.75, 0.55], [1.55, 1.05], [0.85, 1.25], [-0.2, 1.0], [-1.2, 0], [-1.8, 0]]},
  haromtor:{name:'Háromtőr', text:'+10% lézer, +15% tapasztalat, +15% becsület', premium:true, mult:{laser:1.1, xp:1.15, honor:1.15}, pts:[[1.9, 0], [1.35, 0.32], [-0.95, 1.62], [-0.37, 1.29], [-0.93, 0.97], [-1.1, 0]]},
  raja:{name:'Rája', text:'+15% pajzs, +10% lézer, −8% kapott sebzés', premium:true, mult:{shield:1.15, laser:1.1, taken:.92}, pts:[[1.1, 0.3], [0.6, 0.9], [0.05, 1.4], [-0.5, 1.8], [-1.2, 0], [-1.8, 0]]},
  farkasfej:{name:'Farkasfej', text:'+10% lézer, +20% rakétasebzés, +7% sebesség', premium:true, mult:{laser:1.1, rocket:1.2, speed:1.07}, pts:[[1.6, 1.0], [1.02, 0.5], [0.45, 1.4], [-0.5, 1.05], [-1.5, 0.3]]},
  kristalyvirag:{name:'Kristályvirág', text:'+10% sebesség, +15% páncél, +15% pajzs', premium:true, mult:{speed:1.1, armor:1.15, shield:1.15}, pts:[[1.56, 0.9], [0.52, 0.9], [0, 1.8], [-0.52, 0.9], [-1.56, 0.9]]}
};
let formationReady = 0; // alakzatváltás bárhol, 3 mp-enként
// A drón designok bónusza (a Szerelődokk Design panelje szerint): 6 fajta, drónonként +1%, esemény designnál +1,1%
// (az csak a 10. szintű drónokon számít). 10 drónnál teljes készlet: egy külön extra is jár.
function designBonusInfo() {
  const id = profile.design?.drone, b = id && window.PROTO_DBONUS?.(id); if (!b) return null;
  const n = id[0] === 'e' ? drones().filter(d => droneLevel(d) >= 10).length : drones().length;
  return {kind:b.k, pct:n * b.p / 100, full:n >= 10};
}
const designStats = ['laser', 'shield', 'armor', 'rocket', 'xp', 'monster'];
function designBonus(m) {
  // hajó design: fix bónusz, esemény +3%, prémium +5%
  const sh = profile.design?.ship && window.PROTO_SBONUS?.(profile.design.ship); if (sh) m[designStats[sh.k]] *= 1 + sh.p / 100;
  const b = designBonusInfo(); if (!b) return;
  m[designStats[b.kind]] *= 1 + b.pct;
  if (!b.full) return;
  if (b.kind === 0) m.crit += .03; // lézerpontosság: a lézer sosem téveszt, ezért kritikus találat (dupla sebzés) esélye
  if (b.kind === 1) m.armor *= 1.03;
  if (b.kind === 2) m.shield *= 1.03;
  if (b.kind === 3) m.rocketCool *= .97;
  if (b.kind === 4) m.skillCool *= .97;
  if (b.kind === 5) m.evade += .03;
}
function skillCoolMult() { return (1 - launcherBonus('acool')) * formation().skillCool; }
function formation() { const f = drones().length ? droneFormations[profile.formation] : null; const m = {laser:1, shield:1, rocket:1, mine:1, hp:1, regen:0, speed:1, absorb:0, npc:1, pvp:1, xp:1, honor:1, rocketCool:1, evade:0, armor:1, monster:1, crit:0, skillCool:1, taken:1, ...(f?.mult || {})}; designBonus(m); window.ECHO?.apply(m); return m; }
function ownsFormation(key) { return key === 'alap' || !!profile.formations?.[key] || !!(profile.formTest && droneFormations[key]?.premium); } // formTest: a Teszt lapon kipróbálható
// helyek a hajóhoz képest (előre = +x), r: a hajó méretéhez igazított sugár
// a rajzolt (10 pontos) alakzatoknál kevesebb drónnal is az egész forma látszik:
// a 10 pontból tükrös párokban, egyenletesen szétszórva választunk
const fixedFormations = ['palya', 'pillango', 'sarkany', 'harang'];
function balancedSpots(all, n) {
  const groups = [], used = new Set();
  all.forEach(([x, y], i) => { if (used.has(i)) return; used.add(i);
    const j = all.findIndex(([x2, y2], k) => !used.has(k) && Math.abs(x2 - x) < .01 && Math.abs(y2 + y) < .01);
    if (j >= 0 && Math.abs(y) > .01) { used.add(j); groups.push([all[i], all[j]]); } else groups.push([all[i]]); });
  const pick = [];
  while (pick.length < n) {
    const left = n - pick.length, fits = groups.filter(g => g.length <= left && !g.taken);
    if (!fits.length) break;
    // olyan csoport, ami a legmesszebb van a már kiválasztottaktól (az elsőnél: az orr)
    let best = fits[0], bestD = -1;
    for (const g of fits) { const d = pick.length ? Math.min(...g.flatMap(([x, y]) => pick.map(([a, b]) => Math.hypot(x - a, y - b)))) : g[0][0] + (g.length === 1 ? 1e6 : 0); if (d > bestD) { bestD = d; best = g; } }
    best.taken = true; pick.push(...best);
  }
  return pick;
}
// Sanyi szabálya: páros drónszámnál az alakzat tükrös (10-nél 5–5), páratlannál tükrös párok + 1 drón a tengelyen (a hajó előtt vagy mögött)
function mirrorOk(p, n, r) {
  if (p.length !== n) return false;
  const e = r * .02, used = p.map(() => false); let axis = 0;
  for (let i = 0; i < p.length; i++) { if (used[i]) continue; used[i] = true;
    if (Math.abs(p[i][1]) < e) { axis++; continue; }
    const j = p.findIndex((q, k) => !used[k] && Math.abs(q[0] - p[i][0]) < e && Math.abs(q[1] + p[i][1]) < e);
    if (j < 0) return false; used[j] = true; }
  return axis % 2 === n % 2;
}
// Sanyi: a drónok egy (láthatatlan) körön belül maradjanak a hajó körül, bármilyen alakzatban.
// Ami kilógna, azt az alakzat arányos kicsinyítésével behúzzuk; ami így a hajóra kerülne, a hajó szélére megy;
// az egymáshoz túl közel került drónokat a hajó és a kör közti sávban széttoljuk – a tükrösség megmarad.
const formationReach = 1.45, formationInner = .95, formationGap = .3;
function compactSpots(p, r) {
  if (!p.length) return p;
  const d = p.map(([x, y]) => Math.hypot(x, y)), max = Math.max(...d), C = r * formationReach, IN = r * formationInner, G = r * formationGap;
  let gap = Infinity; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) gap = Math.min(gap, Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]));
  if (max <= C && gap >= G * .8) return p; // belefér a körbe, és a drónok sem állnak egymáson
  const e = r * .02, mate = p.map(() => -1); // minden drónnak pontosan egy tükörpárja (vagy -2: a tengelyen áll)
  p.forEach((a, i) => { if (mate[i] !== -1) return; if (Math.abs(a[1]) < e) { mate[i] = -2; return; }
    const j = p.findIndex((b, k) => k !== i && mate[k] === -1 && Math.abs(b[0] - a[0]) < e && Math.abs(b[1] + a[1]) < e); if (j >= 0) { mate[i] = j; mate[j] = i; } });
  const clamp = q => { const l = Math.hypot(q[0], q[1]) || 1, nl = Math.max(IN, Math.min(C, l)); q[0] *= nl / l; q[1] *= nl / l; };
  const q = p.map(([x, y], i) => { const k = Math.min(1, C / max), a = [x * k, y * k]; if (!(d[i] > .001)) { a[0] = -IN; a[1] = 0; } clamp(a); return a; });
  // ha két drón pontosan egymáson áll, a későbbit (és a tükörpárját) kijjebb tesszük, hogy legyen merre széttolni
  q.forEach((a, i) => { if (q.some((b, j) => j < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < .01)) { const l = Math.hypot(a[0], a[1]) || 1, k = (l + G) / l; a[0] *= k; a[1] *= k; clamp(a); const m = mate[i]; if (m >= 0 && m > i) { q[m][0] = a[0]; q[m][1] = -a[1]; } } });
  for (let it = 0; it < 80; it++) {
    const mv = q.map(() => [0, 0]); let any = false;
    for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      let dx = q[i][0] - q[j][0], dy = q[i][1] - q[j][1], l = Math.hypot(dx, dy);
      if (l >= G) continue; any = true; if (l < .001) { dx = 0; dy = i < j ? -1 : 1; l = 1; }
      const s = (G - l) / 2 / l; mv[i][0] += dx * s; mv[i][1] += dy * s; mv[j][0] -= dx * s; mv[j][1] -= dy * s;
    }
    if (!any) break;
    q.forEach((a, i) => { a[0] += mv[i][0]; a[1] += mv[i][1]; if (mate[i] === -2) a[1] = 0; clamp(a); });
    q.forEach((a, i) => { const j = mate[i]; if (j > i) { const x = (a[0] + q[j][0]) / 2, y = (Math.abs(a[1]) + Math.abs(q[j][1])) / 2 * (p[i][1] >= 0 ? 1 : -1); a[0] = x; a[1] = y; q[j][0] = x; q[j][1] = -y; } });
  }
  return q;
}
// Sanyi 2026-12-25: a hajót körbevevő alakzatoknál a hajó középen legyen, elöl és hátul ugyanakkora hellyel (a rövidebb oldal nyúlik ki)
const roundForms = new Set(['pajzsgyuru', 'kristalyracs', 'eletkor', 'csillag', 'vedoburok', 'forgokerek', 'beke', 'palya', 'pillango', 'harang', 'skorpio', 'farkasfej', 'kristalyvirag']);
function evenEnds(key, p, mid = 0) {
  if (!roundForms.has(key) || p.length < 4) return p;
  const F = Math.max(...p.map(q => q[0])) - mid, B = mid - Math.min(...p.map(q => q[0])), T = Math.max(F, B);
  return F > 0 && B > 0 ? p.map(([x, y]) => [mid + (x - mid) * T / (x > mid ? F : B), y]) : p;
}
// Sanyi 2026-12-25: „akármekkora a hajó, igazodjon ehhez, akár design”: egy drón se lógjon a hajó valódi körvonalába.
// Aki belelógna, arra az oldalra tolódik, amerre rövidebb az út (többnyire oldalra); a két fél együtt mozdul, így a forma és a drónok köze megmarad.
const hullDirs = Array.from({length:48}, (_, i) => [Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)]);
function clearHull(unit, p, half) {
  const s = hullShape(unit); if (!s) return p;
  const old = unit.hullFit; if (old && old.p === p && old.s === s && old.half === half) return old.out; // álló alakzatnál (gépi pilóták) elég egyszer kiszámolni
  const out = clearHullNow(s, p, half); unit.hullFit = {p, s, half, out}; return out;
}
function clearHullNow(s, p, half) {
  const need = half * .8 + 5, W = s.h[12], push = {side:0, front:0, back:0};
  const way = (x, y, ax) => { let best = Infinity; for (let i = 0; i < 48; i++) { const c = hullDirs[i][0], d = hullDirs[i][1], v = ax === 'side' ? d : ax === 'front' ? c : -c; if (v > .05) best = Math.min(best, (s.h[i] + need - x * c - y * d) / v); } return Math.max(0, best); };
  const at = p.map(([x, y]) => [x - s.cx, Math.abs(y)]), ramp = y => Math.min(1, y / (W * .5));
  at.forEach(([x, y]) => { const end = x >= 0 ? 'front' : 'back', a = way(x, y, 'side'), b = way(x, y, end); if (!a || !b) return;
    if (y > W * .2 && a / ramp(y) <= b) push.side = Math.max(push.side, a / ramp(y)); else push[end] = Math.max(push[end], b); });
  if (!push.side && !push.front && !push.back) return p;
  return p.map(([x, y], i) => {
    const [u, v] = at[i], e = Math.min(1, Math.abs(u) / (s.h[0] * .8));
    let a = u + (u >= 0 ? push.front : -push.back) * e, b = v < .01 ? 0 : v + push.side * ramp(v);
    // ami a közös tolás után is közel maradt, az külön lép kijjebb (a tükörpárja ugyanígy)
    const end = u >= 0 ? 'front' : 'back', w = way(a, b, 'side'), l = way(a, b, end);
    if (w > .01 && l > .01) { if (b > .01 && w <= l) b += w; else a += u >= 0 ? l : -l; }
    return [a + s.cx, (y < 0 ? -1 : 1) * b];
  });
}
function formationSpots(key, n, r, time = 0) { const p = formationSpotsMirror(key, n, r, time); return evenEnds(key, droneFormations[key]?.pts ? p : compactSpots(p, r)); }
function formationSpotsMirror(key, n, r, time = 0) {
  const p = formationSpotsRaw(key, n, r, time);
  if (n % 2 === 0 || mirrorOk(time ? formationSpotsRaw(key, n, r, 0) : p, n, r)) return p; // mozgó alakzatnál az álló helyzet dönt
  const even = n > 1 ? formationSpotsRaw(key, n - 1, r, time) : [];
  // a páratlan drón a tengelyre kerül: oda, ahol az alakzat összefut (a tengelyhez legközelebbi pár vonalában), kifelé, de a hajón kívül
  let x = -r;
  if (even.length) { const near = even.reduce((a, q) => Math.abs(q[1]) < Math.abs(a[1]) ? q : a), xs = even.map(q => q[0]);
    x = near[0] >= 0 ? Math.max(...xs) + r * .35 : Math.min(...xs) - r * .35; }
  x = Math.sign(x || -1) * Math.max(Math.abs(x), r);
  return [...even, [x, 0]];
}
function formationSpotsRaw(key, n, r, time = 0) {
  const pts = droneFormations[key]?.pts;
  if (pts) { const all = pts.flatMap(([x, y]) => y ? [[x * r, y * r], [x * r, -y * r]] : [[x * r, 0]]); return n < 10 ? balancedSpots(all, n) : all; }
  if (fixedFormations.includes(key) && n < 10) return balancedSpots(formationSpotsRaw(key, 10, r, time), n);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : .5, side = i % 2 ? 1 : -1, step = Math.floor(i / 2) + 1, a = i / n * Math.PI * 2;
    if (key === 'csillag') { const rr = i % 2 ? r * .55 : r * 1.1; out.push([Math.cos(a) * rr, Math.sin(a) * rr]); continue; }
    if (key === 'harapofogo') { const k = Math.floor(i / 2) / Math.max(1, Math.ceil(n / 2) - 1); out.push([r * (-.6 + 1.6 * k), side * r * (.95 - .55 * k * k)]); continue; }
    if (key === 'ekszarny') { out.push([r * .7 - step * 10, side * step * 9]); continue; }
    if (key === 'ejlepke') { const wing = Math.floor(i / 2) % 2; out.push([wing ? -r * .5 - step * 3 : r * .35 - step * 3, side * (r * .55 + step * 5)]); continue; }
    if (key === 'ollos') { const k = Math.floor(i / 2); out.push([r * .9 - (k % 3) * 9, side * (r * .7 + (k % 3 === 1 ? 9 : 0))]); continue; }
    if (key === 'zapor') { const b = (t - .5) * 1.5; const rr = r * 1.3 + (Math.round(Math.abs(i - (n - 1) / 2) - .5) % 2) * 10; out.push([Math.cos(b) * rr, Math.sin(b) * rr]); continue; }
    if (key === 'denever') { const k = Math.floor(i / 2); out.push([-k * 6 + Math.sin(k) * 4, side * (r * .5 + k * 10)]); continue; }
    if (key === 'vedoburok') { out.push([Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35]); continue; }
    if (key === 'furo') { const k = Math.floor(i / 2), m = Math.ceil(n / 2), w = r * .75 * (1 - k / m) + 3; out.push([r * 1.0 + k * r * .25, side * w * (.75 + .25 * Math.cos(time * 5 - k * .9))]); continue; } // tükrös kúp előre, csúccsal előre, forgást utánozva
    if (key === 'veteran') { out.push([-r * .35 - step * 10, side * (r * .7 + step * 9)]); continue; } // V a hajó mögött, a hajó a csúcsa
    if (key === 'kupola') { const b = -Math.PI / 2 + t * Math.PI; out.push([Math.cos(b) * r * 1.1, Math.sin(b) * r * 1.1]); continue; }
    if (key === 'forgokerek') { const b = a + time * 1.5; out.push([Math.cos(b) * r, Math.sin(b) * r]); continue; }
    if (key === 'beke') { const diag = i % 4, k = Math.floor(i / 4) + 1, dx = diag < 2 ? 1 : -1, dy = diag % 2 ? 1 : -1; const dd = (r + (k - 1) * 14) / Math.SQRT2; out.push([dx * dd, dy * dd]); continue; }
    if (key === 'palya') { const P = [[1.33, 1.33], [.21, 2.33], [-.58, 3.67], [-1.21, 1.83], [-2.2, .75]][Math.floor(i / 2) % 5]; out.push([P[0] * r, side * P[1] * r]); continue; } // Sanyi vázlata, tükrösítve
    if (key === 'pillango') { const P = [[1.45, 1.35], [.35, 2.3], [.6, 3.5], [-.6, 3], [-1.1, 1.85]][Math.floor(i / 2) % 5]; out.push([P[0] * r, side * P[1] * r]); continue; } // Sanyi 2. vázlata: két szárny, tükrösítve
    if (key === 'sarkany') { const P = [[2.4, 0], [1.45, -1.35], [1.45, 1.35], [-.1, -1.75], [-.1, 1.75], [-1.85, -.8], [-1.85, .8], [-3.1, 0], [-4.45, 0], [-5.8, 0]][i % 10]; out.push([P[0] * r, P[1] * r]); continue; } // Sanyi 3. vázlata: kör a hajó körül, farokkal
    if (key === 'harang') { const P = [[2.4, 0], [1.45, -1.35], [1.45, 1.35], [-.1, -1.8], [-.1, 1.8], [-1.45, -2.3], [-1.45, 2.3], [-1.85, -.75], [-1.85, .75], [-3, 0]][i % 10]; out.push([P[0] * r, P[1] * r]); continue; } // Sanyi 4. vázlata: harang alak
    if (key === 'hullam') { const k = Math.floor(i / 2); out.push([r * .7 - k * 13, side * (r * .95 + 4 + Math.sin(time * 3 - k * .9) * 8)]); continue; } // tükrös: a hullám mindkét oldalon elölről hátra fut
    if (key === 'pajzsgyuru') { const a = i / n * Math.PI * 2; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    else if (key === 'landzsa') out.push([r * .9 - step * 9, side * step * 8]);
    else if (key === 'kettosek') { const wing = i % 2 ? 1 : -1, k = Math.floor(i / 2); out.push([r * .4 - k * 8, wing * (r * .7 + (k % 2 ? 8 : 0))]); }
    else if (key === 'aknaveto') out.push([r * .3 - Math.floor(i / 2) * 15, side * r * .97]); // két egyenes sor a hajó két oldalán, hátra nyúlva
    else if (key === 'kristalyracs') { const a = i / n * Math.PI * 2, rr = r / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))); out.push([Math.cos(a) * rr * 1.2, Math.sin(a) * rr]); }
    else if (key === 'eletkor') { const a = i / n * Math.PI * 2, hx = 16 * Math.sin(a) ** 3, hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); out.push([hy / 16 * r, hx / 16 * r]); }
    else { const a = Math.PI + (i - (n - 1) / 2) * .3, rr = r * 1.1; out.push([Math.cos(a) * rr, Math.sin(a) * rr]); } // tükrös ív a hajó mögött
  }
  // hagyjon helyet a hajó és a drónok között
  return out.map(([x, y]) => { const d = Math.hypot(x, y), min = r * .95; return d < min ? (d ? [x / d * min, y / d * min] : [min, 0]) : [x, y]; });
}
// az ikon pontosan azt mutatja, ami a játékban lesz: annyi pöttyel, ahány drónod van (ha nincs, 10)
let formationIconCount = 0;
function refreshFormationIcons() {
  let count = 10; try { count = profile?.drones?.length || 10; } catch {}
  if (count === formationIconCount) return; formationIconCount = count;
for (const key of Object.keys(droneFormations)) {
  // a képhez igazítva, hogy egyik pötty se lógjon ki; a hajó (sárga) középen, orral felfelé
  const spots = formationSpots(key, count, 10), reach = Math.max(10, ...spots.map(([x, y]) => Math.max(Math.abs(x), Math.abs(y)))), k = 9.6 / reach;
  const dots = spots.map(([x, y]) => '<circle cx="' + (12 + y * k).toFixed(1) + '" cy="' + (12 - x * k).toFixed(1) + '" r="1.25" fill="#7fd0ff"/>').join('');
  const ship = Math.max(1.6, 10 * k * .55);
  icons['form_' + key] = '<path d="M12 ' + (12 - ship).toFixed(1) + 'l' + (ship * .6).toFixed(1) + ' ' + (ship * 2).toFixed(1) + 'h-' + (ship * 1.2).toFixed(1) + 'z" fill="#ffe08a"/>' + dots;
}
}
refreshFormationIcons();
function droneLevel(d) { let level = 1; while (level < droneMaxLevel && (d.xp || 0) >= droneLevelXp[level]) level++; return level; }
function droneBonus(d) { return 1 + (droneLevel(d) - 1) * .02; }
function droneSet(skin) { const list = drones(); return list.length > 0 && list.every(d => d.skin === skin); }
// Tartalék drónok (Sanyi 2026-12-24): a leszerelt vagy a 8 fölött vett drónok; nem repülnek és nem fejlődnek, de a szintjük megmarad
const maxPerDroneType = 10; // Sanyi: minden típusból legfeljebb 10 vehető (a fent lévők és a tartalék együtt)
function droneStore() { return profile.droneStore ||= []; }
function droneSzef(type) { return profile.szef?.['dr:' + type]?.n || 0; } // a széfben lévő is a tiéd: az ára és a darabkorlát nem kerülhető meg vele
function droneOwned(type) { return [...drones(), ...droneStore()].filter(d => d.type === type).length + droneSzef(type); }
function droneFits(type, except = -1) { // felkerülhet-e a hajó mellé (except: ennek a helyére)
  const list = drones().filter((d, i) => i !== except); if (list.length >= maxDrones) return false;
  if (type === 'dongo' || type === 'mennyko') return !list.some(d => d.type === type);
  return list.filter(d => d.type === 'pille' || d.type === 'lampas').length < 8;
}
function lampasPrice() { return 7500 + 2500 * droneOwned('lampas'); }
function canAddDrone(type) { if (type === 'dongo' || type === 'mennyko') return droneFits(type) && !droneStore().some(d => d.type === type) && !droneSzef(type); return droneOwned(type) < maxPerDroneType; }
function addDrone(type) { (droneFits(type) ? drones() : droneStore()).push({type, xp:0, items:[], skin:''}); }
function droneGear(kind) { const out = []; for (const d of drones()) for (const key of d.items) { const item = equipByKey[key]; if (item && (kind === 'laser' ? item.kind === 'laser' : kind === 'shield' ? item.shield : item.speed)) out.push([item, droneBonus(d)]); } return out; }
function droneXp(amount) { for (const d of drones()) { const before = droneLevel(d); d.xp = (d.xp || 0) + amount; if (droneLevel(d) > before) notify(droneTypes[d.type].name + ' drón · ' + droneLevel(d) + '. szint'); } }
function droneFill(d, kind) {
  const ranked = equipItems.filter(item => (kind === 'laser' ? item.kind === 'laser' : kind === 'shield' ? item.shield : item.speed)).sort((a, b) => (b.power || b.shield || b.speed) - (a.power || a.shield || a.speed));
  for (const item of ranked) while (d.items.length < droneTypes[d.type].slots && freeItems(item.key) > 0) d.items.push(item.key);
}
let configReady = 0;
function switchConfig(n) {
  if (cfgNo() === n) return;
  const now = performance.now() / 1000;
  if (configReady > now) { notify('Konfigváltás ' + Math.ceil(configReady - now) + ' mp múlva'); return; }
  leaveGear(cfgNo(), hull);
  profile.config = n; configReady = now + 5; confLoad(); gearOf(hull);
  if (player) { player.hp = Math.min(player.hp, maxHp()); player.shield = Math.min(player.shield, shieldCapacity()); }
  saveProfile(); configButtons(); hud(); notify(configName(n) + ' (' + gearSummary(n) + ') · lézersebzés ' + laserDamage().toFixed(2) + ' · pajzs ' + shieldCapacity() + ' · sebesség ' + Math.round(shipSpeed()));
  if (document.getElementById('systems')?.open && document.querySelector('.system-tabs [aria-current]')?.textContent === 'Felszerelés') document.querySelector('.system-tabs [aria-current]').click();
}
// ----- Konfigok fül (Sanyi 2026-12-25): név, jel, új, törlés. Az üres konfigok sehol nem látszanak -----
const gearCount = g => g ? ['lasers', 'gens', 'drives', 'cpus'].reduce((t, k) => t + (g[k]?.length || 0), 0) : 0;
function confVan(n, type = hull) { const l = loadouts()[n - 1]; return n === cfgNo() || !!l.ment?.[type] || gearCount(l.ships[type]) > 0; } // ezen a hajón van benne valami, vagy ezzel repülsz
function confHasznalt(n) { const l = loadouts()[n - 1]; return !!(l.name || l.jel) || Object.keys({...l.ships, ...l.ment}).some(t => confVan(n, t)); }
function konfok() {
  return loadouts().map((l, i) => i).filter(i => confHasznalt(i + 1)).map(i => { const l = loadouts()[i], g = l.ships[hull] || {};
    return {i, nev:l.name || '', jel:l.jel || '', on:cfgNo() === i + 1, st:confState(i + 1), van:confVan(i + 1) && (gearCount(g) > 0 || !!l.ment?.[hull]), db:[['Lézer', g.lasers?.length || 0], ['Pajzs', g.gens?.length || 0], ['Hajtómű', g.drives?.length || 0], ['Processzor', g.cpus?.length || 0]]}; });
}
function konfIr(i, {nev, jel}) { const l = loadouts()[i]; if (nev !== undefined) l.name = nev.slice(0, 20) || undefined; if (jel !== undefined) l.jel = jel || undefined; saveProfile(); configButtons(); }
function konfUj() { // a mostani felszerelés másolata az első szabad számra, elmentve
  const i = loadouts().findIndex((l, j) => !confHasznalt(j + 1)); if (i < 0) return cfgNo() - 1;
  const m = confNow(); loadouts()[i] = {ships:{[hull]:confGear(m)}, ment:{[hull]:m}}; saveProfile(); return i;
}
function konfTorol(i) { if (cfgNo() === i + 1) return; loadouts()[i] = {ships:{}}; saveProfile(); }
// a gyorssáv végén a hatszög: az aktív konfig jele vagy száma és egy nyíl; lenyitva a meglévő konfigok
function configButtons() { const b = document.getElementById('config-current'), jel = cfgNo() && loadouts()[cfgNo() - 1].jel; if (!b) return; b.title = configName(cfgNo()) + ' · konfiguráció választása'; const h = jel && window.konfJel ? window.konfJel(jel) + '<i>▾</i>' : (cfgNo() || '–') + ' ▾'; if (b._h !== h) { b._h = h; b.innerHTML = h; } }
function closeConfigMenu() { document.getElementById('config-menu')?.remove(); document.getElementById('config-current')?.setAttribute('aria-expanded', 'false'); }
function openConfigMenu() {
  if (document.getElementById('config-menu')) { closeConfigMenu(); return; }
  const at = document.getElementById('config-current'), r = at.getBoundingClientRect();
  const menu = document.createElement('div'); menu.id = 'config-menu'; menu.setAttribute('role', 'listbox'); menu.setAttribute('aria-label', 'Konfigurációk');
  for (let n = 1; n <= configCount + 1; n++) {
    if (n > configCount) n = 0; // utolsó sor: minden le
    if (n && !confVan(n)) continue; // az üres nem látszik
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'option'); if (!n) b.className = 'config-bare'; b.setAttribute('aria-selected', String(n === cfgNo()));
    const name = document.createElement('b'); name.textContent = configName(n) + (n && !configSaved(n) ? ' · mentés ki' : ''); const sum = document.createElement('small'); sum.textContent = gearSummary(n);
    if (n) name.insertAdjacentHTML('afterbegin', window.konfJel?.(loadouts()[n - 1].jel, n) || ''); const pick = n; b.append(name, sum); b.addEventListener('click', () => { closeConfigMenu(); switchConfig(pick); }); menu.append(b);
    if (!n) break;
  }
  document.body.append(menu);
  menu.style.top = Math.round(r.bottom + 4) + 'px'; menu.style.left = Math.round(Math.max(4, Math.min(innerWidth - menu.offsetWidth - 4, r.left))) + 'px';
  at.setAttribute('aria-expanded', 'true');
}
document.getElementById('config-current')?.addEventListener('click', e => { e.stopPropagation(); openConfigMenu(); });
document.addEventListener('pointerdown', e => { if (!e.target.closest?.('#config-menu, #config-current')) closeConfigMenu(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeConfigMenu(); });
setTimeout(() => { if (profile.gearResetNote) { delete profile.gearResetNote; saveProfile(); notify('Minden hajóról levettük a felszerelést, szabadon a Raktárban van · 10 konfigurációt rakhatsz össze (Felszerelés lap, radar melletti ▾)'); } }, 2500);
function usedItems(key) { gearStart(); return gearList(gearOf(hull), key).filter(k => k === key).length + sideUse(key); }
function freeItems(key) { return (profile.items[key] || 0) - usedItems(key); }
function laserFactor(target) {
  const gear = gearOf(hull), slots = laserBase(hull);
  const pilot = target && target.faction !== undefined;
  const t = pieceTaker(), own = gear.lasers.map(key => { const l = equipByKey[key]; return (pilot ? (l.pvp || l.power) : target ? l.power * (l.alien || 1) : l.power) * (l.vsShield && target?.shield > 0 ? l.vsShield : 1) * t(key); }).sort((a, b) => b - a);
  const sum = own.slice(0, slots).reduce((a, b) => a + b, 0), plus = own.slice(slots).reduce((a, b) => a + b, 0); // plus: a többlethelyek lézerei
  const extra = droneGear('laser').reduce((total, [l, k]) => total + k * (pilot ? (l.pvp || l.power) : target ? l.power * (l.alien || 1) : l.power) * (l.vsShield && target?.shield > 0 ? l.vsShield : 1) * t(l.key), 0);
  // a drónok lézerei minden hajón egy 15 helyes hajóhoz mérten adnak, hogy a kis hajókon se legyenek túl erősek
  const f = formation(), vs = pilot ? f.pvp : target ? f.npc : 1;
  return (.3 + .7 * sum / (65 * slots) + .7 * (extra + plus) / (65 * 15)) * (droneSet('red') ? 1.1 : 1) * f.laser * vs;
}
function shieldGens() { const blue = 1 + drones().filter(d => d.skin === 'blue').length / Math.max(1, drones().length) * .15; const t = pieceTaker(); return [...gearOf(hull).gens.map(key => equipByKey[key]).filter(g => g.shield).map(g => ({...g, shield:g.shield * t(g.key)})), ...droneGear('shield').map(([g, k]) => ({...g, shield:g.shield * t(g.key) * k * blue * shipSlots(hull)[1] / 15}))]; }
function shieldFactor() { const sum = shieldGens().reduce((t, g) => t + g.shield, 0); return .3 + .7 * Math.sqrt(sum / (1000 * shipSlots(hull)[1])); }
function shieldAbsorb() { const g = shieldGens(), sum = g.reduce((t, x) => t + x.shield, 0); return Math.max(.1, Math.min(.95, (sum ? g.reduce((t, x) => t + x.absorb * x.shield, 0) / sum : .5) + formation().absorb)); }
// Sanyi 2026-12-16: minden hajó egyformán 35%-kal lassabb (játékos, pilóták, kalózok, szörnyek), mert túl gyorsan suhantak
const shipPace = .65, foePace = .65;
// a hajtómű a ráírt sebességet adja minden hajón, drónban a felét (Sanyi 2026-12-25; előtte a hajó alapsebességének 1/300-a volt pontonként)
function shipSpeed() { return (shipPace * models[hull].speed + gearOf(hull).drives.reduce((t, key) => t + (equipByKey[key].speed || 0), 0) + droneGear('speed').reduce((t, [g, k]) => t + g.speed * k, 0) / 2) * formation().speed * (modOn(8) ? 1.02 : 1); }
function canRefit() {
  if (mode !== 'play' && mode !== 'pause') return true;
  const base = maps[sector]?.base;
  return !!base && base.faction === profile.faction && Math.hypot(player.x - base.x, player.y - base.y) < baseRange;
}
// a tárgy fajtája kiírva és színnel: lézer piros, pajzs kék, hajtómű lila (mint a HUD-sávok); a többit a hívó adja meg (Sanyi 2026-12-25: „érthetőbb legyen, mi az, mit ad, mennyit”)
const itemKinds = {laser:['Lézer', '#ff7a6a'], drive:['Hajtómű', '#b98cff'], shield:['Pajzs', '#5aa8ff']};
function itemKind(key) { const e = equipByKey[key]; return e ? e.kind === 'laser' ? 'laser' : e.shield ? 'shield' : 'drive' : ''; }
// üres helyre kattintva: kis ablak a szabad (raktárban levő) tárgyakkal, abból választasz
function pickForSlot(title, items, onPick, none = 'Nincs ide illő szabad tárgy a raktárban. Újat a Boltban vehetsz.') {
  document.querySelector('.slot-pick')?.remove();
  const box = document.createElement('div'); box.className = 'item-info slot-pick'; box.style.setProperty('--o', Math.max(1, Math.min(3, items.length)));
  const h = document.createElement('h3'); h.textContent = title; box.append(h);
  const grid = document.createElement('div'); grid.className = 'slot-pick-grid';
  const sor = ['laser', 'drive', 'shield'], ero = e => equipByKey[e.key]?.power || e.shield || e.speed || 0; // fajtánként együtt, elöl a legerősebb
  if (items.length && items.every(e => itemKind(e.key))) items = [...items].sort((a, b) => sor.indexOf(itemKind(a.key)) - sor.indexOf(itemKind(b.key)) || ero(b) - ero(a));
  for (const item of items) {
    const b = document.createElement('button'), fajta = itemKinds[itemKind(item.key)]; b.type = 'button';
    b.innerHTML = '<i>' + svgIcon(item.icon || 'eq_' + item.key) + '</i>'; if (fajta) b.style.setProperty('--fc', fajta[1]);
    const n = document.createElement('b'); n.textContent = item.name; const c = document.createElement('em'); c.textContent = '×' + (item.n ?? freeItems(item.key));
    b.append(n, c);
    if (fajta) { // fajta · fő érték nagyban · a többi hatás kicsiben
      const [fo, ...tobbi] = item.text.split(' · '), f = document.createElement('u'), v = document.createElement('strong'), t = document.createElement('small');
      f.textContent = fajta[0]; v.textContent = fo; t.textContent = tobbi.join(' · '); b.append(f, v, t);
    } else { const t = document.createElement('small'); t.textContent = item.text; b.append(t); }
    b.addEventListener('click', () => { box.remove(); onPick(item.key); });
    grid.append(b);
  }
  if (!items.length) { const p = document.createElement('p'); p.className = 'skill-tip'; p.textContent = none; grid.append(p); }
  box.append(grid);
  const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Mégse'; close.addEventListener('click', () => box.remove()); box.append(close);
  (document.querySelector('dialog[open]') || document.body).append(box);
}
function equipItem(key) {
  const item = equipByKey[key], gear = gearOf(hull), list = gearList(gear, key), max = slotsFor(hull, key);
  if (freeItems(key) < 1 || list.length >= max) return false;
  list.push(key); return true;
}
function fillSlots(kind, pick) {
  const ranked = equipItems.filter(item => item.kind === kind && pick(item)).sort((a, b) => (b.power || b.shield || b.speed) - (a.power || a.shield || a.speed));
  let placed = 0;
  for (const item of ranked) while (equipItem(item.key)) placed++;
  return placed;
}
function buyEquip(item) {
  if (profile.credits < (item.price || 0) || profile.crystals < (item.crystals || 0)) return 'Nincs elég ' + (item.crystals ? crystalName : 'G');
  profile.credits -= item.price || 0; profile.crystals -= item.crystals || 0;
  profile.items[item.key] = (profile.items[item.key] || 0) + 1;
  const placed = canRefit() && equipItem(item.key);
  saveProfile();
  return item.name + ' megvéve' + (placed ? ' és felszerelve' : ' · a Felszerelés lapon teheted fel');
}
// Sanyi 2026-12-16: ami fölöslegessé vált, eladható az ára 75%-áért (ugyanabban a pénznemben, amiben vetted)
const sellRate = .75;
function sellValue(price, crystals) { return [Math.floor((price || 0) * sellRate), Math.floor((crystals || 0) * sellRate)]; }
function sellText(price, crystals) { const [g, c] = sellValue(price, crystals); return 'Eladás: ' + (c ? fmt(c) + ' ' + crystalName : fmt(g) + ' G'); }
function sellEquip(item) {
  if (item.prem) return 'A Ft-os tárgy nem adható el';
  if (freeItems(item.key) <= 0) return 'Nincs szabad ' + item.name + ' (a felszerelt nem adható el)';
  const [g, c] = sellValue(item.price, item.crystals);
  profile.items[item.key]--; profile.credits += g; profile.crystals += c; saveProfile();
  return item.name + ' eladva · +' + (c ? fmt(c) + ' ' + crystalName : fmt(g) + ' G');
}
function launcherValue(level, f) { const l = launchers[level]; return l.price || l.crystals ? sellValue((l.price || 0) * tierPrice[f - 1], (l.crystals || 0) * tierPrice[f - 1]) : sellValue(1000000 * tierPrice[f - 1], 0); }
function sellLauncher(i) {
  if (launchers[profile.spareLaunchers[i][0]].prem) return 'A Ft-os tárgy nem adható el';
  const [level, f] = profile.spareLaunchers[i], [g, c] = launcherValue(level, f);
  profile.spareLaunchers.splice(i, 1); profile.credits += g; profile.crystals += c; saveProfile();
  return launcherName(level, f) + ' eladva · +' + (c ? fmt(c) + ' ' + crystalName : fmt(g) + ' G');
}
// új vető felszerelésekor a régi a tartalékba kerül (eladható, vagy később visszaszerelhető)
function swapLauncher(level, f) {
  profile.spareLaunchers = profile.spareLaunchers || [];
  if (profile.launcher) profile.spareLaunchers.push([profile.launcher, launcherTier()]);
  profile.launcher = level; profile.launcherF = f;
}
function equipPrice(item) { return item.crystals ? fmt(item.crystals) + ' ' + crystalName : fmt(item.price) + ' G'; }
function buildDroneBay(content, text, refit, redraw) {
  refreshFormationIcons();
  const list = drones();
  text(content, 'h3', 'Drónok · ' + list.length + ' / ' + maxDrones);
  if (!list.length) { text(content, 'p', 'Még nincs drónod. A Boltban veheted (Pille, Lámpás), a Műhelyben rakhatod össze (Dongó, Mennykő).').className = 'skill-tip'; return; }
  const row = document.createElement('div'); row.className = 'skill-actions equip-row'; content.append(row);
  const all = (label, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !refit; b.addEventListener('click', () => { run(); saveProfile(); hud(); redraw(); }); row.append(b); };
  all('Minden drón: lézer', () => list.forEach(d => droneFill(d, 'laser')));
  all('Minden drón: pajzs', () => list.forEach(d => droneFill(d, 'shield')));
  all('Minden drón: hajtómű', () => list.forEach(d => droneFill(d, 'speed')));
  all('Drónok kiürítése', () => list.forEach(d => { d.items = []; }));
  { // a drónok távolsága a hajótól: csúszka, rögtön látszik a játékban
    const row = document.createElement('label'); row.className = 'drone-spread';
    const cap = document.createElement('span'), slider = document.createElement('input'), val = document.createElement('b');
    cap.textContent = 'Drónok távolsága a hajótól:';
    slider.type = 'range'; slider.min = '40'; slider.max = '60'; slider.step = '5'; slider.value = String(Math.round(Math.max(.4, Math.min(.6, profile.droneSpread || .6)) * 100));
    const show = () => { val.textContent = slider.value + '%'; };
    slider.addEventListener('input', () => { profile.droneSpread = +slider.value / 100; show(); });
    slider.addEventListener('change', () => saveProfile());
    show(); row.append(cap, slider, val); content.append(row);
  }
  text(content, 'p', 'Alakzat (egyszerre egy, bárhol váltható, 3 mp-enként; az aktívra kattintva kikapcsolod):');
  const forms = cardGrid(content);
  for (const [key, f] of Object.entries(droneFormations)) {
    if (!ownsFormation(key)) continue;
    const on = (profile.formation || 'alap') === key;
    itemCard(forms, {single:true, icon:'form_' + key, name:f.name, have:on ? 'használatban' : '', info:[['Hatás', f.text]], action:on ? (key === 'alap' ? 'Aktív' : 'Kikapcsolás') : 'Választás', disabled:on && key === 'alap', buy:() => { const now = performance.now() / 1000; if (formationReady > now) { notify('Alakzatváltás ' + Math.ceil(formationReady - now) + ' mp múlva'); return; } formationReady = now + 3; profile.formation = on ? 'alap' : key; if (player) { player.hp = Math.min(player.hp, maxHp()); player.shield = Math.min(player.shield, shieldCapacity()); } saveProfile(); hud(); redraw(); }});
  }
  const grid = cardGrid(content);
  list.forEach((d, index) => {
    const t = droneTypes[d.type], level = droneLevel(d), next = droneLevelXp[level];
    const card = itemCard(grid, {icon:droneIcon(d.type, level, d.skin), name:t.name + ' · ' + level + '. szint', have:level < 6 ? 'Tapasztalat: ' + fmt(d.xp || 0) + ' / ' + fmt(next) : 'Tapasztalat: ' + fmt(d.xp || 0) + ' · MAX',
      info:[['Szint', level + ' / ' + droneMaxLevel], ['Bónusz', '+' + (level - 1) * 2 + '% a beletett tárgyakra'], ['Helyek', t.slots], ['Burkolat', droneSkins[d.skin]?.name || 'nincs'], ['Benne', d.items.map(k => equipByKey[k].name).join(', ') || 'üres']]});
    const slots = document.createElement('div'); slots.className = 'drone-slots';
    for (let i = 0; i < t.slots; i++) {
      const key = d.items[i], b = document.createElement('button'); b.type = 'button'; b.className = 'drone-slot' + (key ? ' full' : '');
      b.innerHTML = key ? svgIcon('eq_' + key) : '+'; b.title = key ? equipByKey[key].name + ' · kattints a kivételhez' : 'üres hely';
      b.disabled = !refit; if (key) b.addEventListener('click', () => { d.items.splice(i, 1); saveProfile(); hud(); redraw(); });
      else { b.title = 'Kattints, és válaszd ki, mi kerüljön ide'; b.addEventListener('click', () => pickForSlot(t.name + ' drón: mit teszel bele?', equipItems.filter(e => freeItems(e.key) > 0), key => { d.items.push(key); saveProfile(); hud(); redraw(); })); }
      slots.append(b);
    }
    card.append(slots);
    const fill = document.createElement('div'); fill.className = 'drone-fill';
    for (const [kind, label] of [['laser', 'Lézer'], ['shield', 'Pajzs'], ['speed', 'Hajtómű']]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !refit || d.items.length >= t.slots; b.addEventListener('click', () => { droneFill(d, kind); saveProfile(); hud(); redraw(); }); fill.append(b); }
    card.append(fill);
  });
}
function buildEquip(content, text, redraw) {
  const gear = gearOf(hull), [laserSlots, genSlots] = shipSlots(hull), bare = cfgNo() === 0, refit = canRefit() && !bare;
  const head = document.createElement('section'); head.className = 'skill-head';
  const cfg = document.createElement('div'); cfg.className = 'skill-actions config-row'; head.append(cfg);
  for (let n = 1; n <= configCount; n++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.title = configName(n) + ' · ' + gearSummary(n); b.setAttribute('aria-pressed', String(cfgNo() === n)); b.addEventListener('click', () => { configReady = 0; switchConfig(n); redraw(); }); cfg.append(b); }
  { const label = document.createElement('label'); label.className = 'config-name'; const span = document.createElement('span'); span.textContent = 'Neve:';
    const input = document.createElement('input'); input.type = 'text'; input.maxLength = 24; input.placeholder = cfgNo() + '. konfiguráció'; input.value = activeLoadout().name || '';
    input.addEventListener('change', () => { activeLoadout().name = input.value.trim() || undefined; saveProfile(); configButtons(); redraw(); });
    label.append(span, input); if (!bare) head.append(label); }
  { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Minden hajóról le (a mentett konfigurációk maradnak)'; b.setAttribute('aria-pressed', String(bare));
    b.addEventListener('click', () => { configReady = 0; switchConfig(0); redraw(); }); cfg.append(b); }
  if (!bare) { // az aktív konfiguráció kezelése: leszedés, mentés be/ki, törlés
    const n = cfgNo(), row = document.createElement('div'); row.className = 'skill-actions config-manage'; head.append(row);
    const add = (label, run, title, pressed) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title; if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed)); b.addEventListener('click', () => { run(); saveProfile(); hud(); redraw(); }); row.append(b); };
    add('Leszedés', () => { configReady = 0; switchConfig(0); }, 'Minden felszerelés lekerül a Raktárba, ez a konfiguráció mentve marad', undefined);
    add('Mentés: ' + (configSaved(n) ? 'be' : 'ki'), () => { loadouts()[n - 1].nosave = configSaved(n) ? true : undefined; notify(configName(n) + ' · mentés ' + (configSaved(n) ? 'bekapcsolva: megőrzi az összeállítást' : 'kikapcsolva: hajó- vagy konfigurációváltáskor lekerül')); }, 'Bekapcsolva megőrzi az összeállítást; kikapcsolva váltáskor leszedi', configSaved(n));
    add('Mentett konfiguráció törlése', () => { if (!confirm(configName(n) + ' törlése minden hajóról? A tárgyak a Raktárban maradnak.')) return; loadouts()[n - 1] = {ships:{}}; notify(n + '. konfiguráció törölve'); }, 'Minden hajóhoz mentett összeállítás és a név törlődik', undefined);
  }
  if (bare) text(head, 'p', 'Most egyik hajódon sincs felszerelés, minden a Raktárban van. Válassz egy konfigurációt (1–10), és az kerül fel újra.').className = 'skill-tip';
  text(head, 'p', '10 összeállítás, mindegyik hajónként külön mentve (pl. 1: támadás, 2: menekülés, 3: farmolás). Egyszerre csak azon a hajón van felszerelés, amivel repülsz: ha hajót váltasz, a mentett összeállítás kerül rá abból, ami a Raktárban van. Harc közben a radar melletti ▾ keretből választhatsz (5 mp-enként).').className = 'skill-tip';
  text(head, 'p', models[hull].name + ' · lézersebzés ' + laserDamage().toFixed(2) + ' · pajzs ' + shieldCapacity() + ' (' + Math.round(shieldAbsorb() * 100) + '% elnyelés) · sebesség ' + Math.round(shipSpeed()));
  if (!refit) text(head, 'p', 'Felszerelni csak a saját anyahajód védett zónájában vagy a hangárban lehet.').className = 'skill-tip';
  const row = document.createElement('div'); row.className = 'skill-actions'; head.append(row);
  const action = (label, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !refit; b.addEventListener('click', () => { run(); saveProfile(); hud(); redraw(); }); row.append(b); };
  action('Minden lézer fel', () => fillSlots('laser', () => true));
  action('Pajzsgenerátorok fel', () => fillSlots('gen', item => item.shield));
  action('Hajtóművek fel', () => fillSlots('gen', item => item.speed));
  action('Konfiguráció ürítése', () => { gear.lasers.length = 0; gear.gens.length = 0; gear.drives.length = 0; gear.cpus.length = 0; });
  content.append(head);
  const slotRow = (title, list, max, tone) => {
    text(content, 'h3', title + ' · ' + list.length + ' / ' + max);
    const line = document.createElement('div'); line.className = 'skill-row equip-row';
    for (let i = 0; i < max; i++) {
      const item = equipByKey[list[i]], card = document.createElement('button'); card.type = 'button';
      card.className = 'skill-card' + (item ? ' full' : ' locked'); card.style.setProperty('--tone', tone);
      card.innerHTML = '<i>' + svgIcon(item ? ('eq_' + item.key) : 'settings') + '</i>';
      text(card, 'b', item ? item.name : 'üres hely');
      if (item) infoDot(card, 'eq_' + item.key, item.name, itemStats(item.key));
      if (item) { text(card, 'small', item.text); card.title = item.name + ' · kattints a levételhez'; card.disabled = !refit; card.addEventListener('click', () => { list.splice(i, 1); saveProfile(); hud(); redraw(); }); }
      else { card.title = 'Kattints, és válaszd ki, mi kerüljön ide'; card.disabled = !refit; text(card, 'small', '+ választás');
        card.addEventListener('click', () => pickForSlot(title.replace(/helyek$/, 'hely') + ': mit teszel ide?',
          equipItems.filter(e => (tone === '#ff6a5a' ? e.kind === 'laser' : tone === '#7dffb0' ? isDrive(e.key) : e.kind !== 'laser' && !isDrive(e.key)) && freeItems(e.key) > 0),
          key => { list.push(key); saveProfile(); hud(); redraw(); })); }
      line.append(card);
    }
    content.append(line);
  };
  slotRow('Lézerhelyek', gear.lasers, laserSlots, '#ff6a5a');
  slotRow('Pajzsgenerátor-helyek', gear.gens, genSlots, '#5aa8ff');
  slotRow('Hajtóműhelyek', gear.drives, driveSlots(hull), '#7dffb0');
  buildDroneBay(content, text, refit, redraw);
  buildCpuToggles(content, text);
  text(content, 'h3', 'Raktárban (szabad)');
  const store = document.createElement('div'); store.className = 'skill-row equip-row';
  for (const item of equipItems.filter(entry => freeItems(entry.key) > 0)) {
    const card = document.createElement('button'); card.type = 'button'; card.className = 'skill-card';
    card.style.setProperty('--tone', item.kind === 'laser' ? '#ff6a5a' : item.shield ? '#5aa8ff' : '#7dffcf');
    card.innerHTML = '<i>' + svgIcon('eq_' + item.key) + '</i>';
    text(card, 'b', item.name); text(card, 'em', '×' + freeItems(item.key)); text(card, 'small', item.text);
    infoDot(card, 'eq_' + item.key, item.name, itemStats(item.key));
    card.title = 'Kattints a felszereléshez'; card.disabled = !refit;
    card.addEventListener('click', () => { if (!equipItem(item.key)) notify('Nincs szabad ' + (item.kind === 'laser' ? 'lézerhely' : 'generátorhely')); saveProfile(); hud(); redraw(); });
    store.append(card);
  }
  if (!store.children.length) text(store, 'p', 'Nincs szabad tárgy. Újat a Boltban vehetsz.').className = 'skill-tip';
  content.append(store);
  text(content, 'p', 'A lézerek adják a sebzést, a pajzsgenerátorok a pajzsot és az elnyelést (ekkora része megy a pajzsra, a többi a páncélra), a hajtóművek a sebességet. Egy tárgy egyszerre egy hajón lehet.').className = 'skill-tip';
  // Sanyi 2026-12-16: mit lássanak mások a hajódon (csak a kinézet, a darabszám és az erő nem változik) – a Codex Stilus-14 kapcsolói
  text(content, 'h3', 'Kinézet: mi látszódjon a hajódon');
  const look = document.createElement('div'); look.className = 'skill-actions look-row';
  profile.shipLook = profile.shipLook || {};
  for (const [k, label] of [['laser', 'Lézerek'], ['pod', 'Rakétavető'], ['drive', 'Hajtóművek'], ['shield', 'Pajzsgenerátor']]) {
    const b = document.createElement('button'); b.type = 'button'; const on = profile.shipLook[k] !== false;
    b.textContent = label + ': ' + (on ? 'látszik' : 'rejtve'); b.setAttribute('aria-pressed', String(on));
    b.title = 'Csak a kinézet: a felszerelés ugyanúgy működik, akkor is, ha rejtve van';
    b.addEventListener('click', () => { profile.shipLook = {...profile.shipLook, [k]:!on}; saveProfile(); redraw(); });
    look.append(b);
  }
  content.append(look);
  text(content, 'p', 'Csak azt állítod, mit látnak a többiek a hajódon; a felszerelés ereje és darabszáma nem változik.').className = 'skill-tip';
}
function shieldCapacity() { return Math.round(formation().shield * (models[hull].shield * shieldFactor()) * (1 + skillBonus('shieldTech')) * (1 + launcherBonus('shield'))); }
function laserDamage(target) { return (models[hull].damage * laserFactor(target)) * (1 + launcherBonus('dmg')) * (modOn(6) ? 1.03 : 1); }
// harci kockák: a Tűz és az Állj a sorok előtt áll, a két választó bárhová tehető
const fixedSlots = {fire:'Tűz', stop:'Állj', ammoPick:'Lőszer', rocketPick:'Rakéta'};
// a lövedékek színe egy helyen: ilyen a lézer, a szorzó a cella fölött és a „kész” felirat is (Sanyi 2026-12-24)
const ammoColors = {laser:'#ff3b3b', pulse:'#4aa8ff', x3:'#4dff5a', x4:'#fff0c0', x6:'#ffa726', ion:'#5ff6f0', xa:'#ffd23c', pvp:'#ff3b6b', heal:'#4dff8a'};
const slotColor = a => (['rpierce', 'mpierce', 'mshield'].includes(a) && window.slotMarkColor?.(a)) || ammoColors[a] || rocketTypes[a]?.color || salvoTypes[a]?.color || (a === 'bomb' ? bombColor : a === 'emp' ? empColor : mineTypes[a]?.color || window.slotMarkColor?.(a) || '');
const ammoTags = {laser:'×1', pulse:'×2', x3:'×3', x4:'×4', x6:'×6',
  rocket:'×1', rocket2:'×2', rocket3:'×4', rocket4:'×6', eco:'×2', hstrm:'×4'}; // rakétánál a Rakéta I sebzéséhez képest (5 · 10 · 20 · 30), sorozatnál rakétánként; // a szívó, a szörny elleni és a pilóta elleni cella rajzolt jelet kap (gyorssav.js slotMark)
function rocketChoices() { return gear.filter(g => rocketTypes[g.action] || salvoTypes[g.action]).map(g => g.action); }
function selectedRocket() { return rocketTypes[profile.lastRocket] || salvoTypes[profile.lastRocket] ? profile.lastRocket : 'rocket'; }
// Zöld keret (Sanyi 2026-12-24): ami ki van választva vagy épp használatban van: a betöltött lézercella, a kiválasztott rakéta,
// a Tűz, amíg lő (különben az Állj), és ami még hat (hajtómű, hatótáv-chip, álcázás, Villámpajzs)
function slotInUse(action) {
  if (!action) return false;
  if (action === 'fire') return autoFire;
  if (action === 'stop') return !autoFire;
  if (laserAmmo.includes(action)) return action === laserMode;
  if (rocketTypes[action] || salvoTypes[action]) return action === selectedRocket();
  if (action === 'boost') return (player?.boost || 0) > 0;
  if (typeof elapsed !== 'number') return false;
  if (action === 'rangechip') return rangeChipUntil > elapsed;
  if (action === 'cpucloak') return Boolean(playerCloak);
  if (action === 'instaShield') return (player?.invuln || 0) > elapsed;
  return false;
}
function refreshSlots() {
  window.slotClearIcon?.();
  slotNodes.forEach((button,index)=>{
    const action = slotAction(index) || '';
    if (fixedSlots[action]) {
      const shown = action === 'ammoPick' ? laserMode : action === 'rocketPick' ? selectedRocket() : action;
      const item = gear.find(entry => entry.action === shown);
      const amount = action === 'ammoPick' ? (laserMode === 'laser' ? '∞' : profile.stock[laserMode] ?? 0) : action === 'rocketPick' ? (profile.stock[shown] ?? 0) : '';
      const key = action + ':' + shown;
      if (button.dataset.shown !== key) { button.dataset.shown = key; button.querySelector('i').innerHTML = svgIcon(shown); }
      button.dataset.action = action;
      ir(button.querySelector('strong'), action === 'ammoPick' ? (item?.name ?? 'Lőszer') + ' ▴' : action === 'rocketPick' ? (item?.name ?? 'Rakéta') + ' ▴' : fixedSlots[action]);
      ir(button.querySelector('small'), amount);
      button.classList.remove('empty'); button.classList.toggle('out', amount === 0);
      button.dataset.tag = ammoTags[shown] || ''; button.dataset.mark = window.slotMark?.(shown) || '';
      button.classList.toggle('armed', action === 'fire' && autoFire);
      button.classList.toggle('loaded', action === 'ammoPick');
      button.classList.toggle('rocket-sel', action === 'rocketPick');
      button.classList.toggle('fixed-slot', true);
      const help = {fire:'Tűz: támadja a kijelölt célt (Space)', stop:'Állj: leállítja a tüzelést', ammoPick:'Lőszer választása (betölti, nem indít tüzelést)', rocketPick:'Rakéta választása (lenyíló lista) · kilövés: R, Automata rakéta chippel magától'}[action];
      button.title = help; button.setAttribute('aria-label', slotKey(index) + ' · ' + help + (amount !== '' ? ' · ' + amount : ''));
      return;
    }
    button.classList.remove('loaded','rocket-sel','fixed-slot'); delete button.dataset.shown;
    const item = gear.find(entry=>entry.action===action);
    const amount = item && profile.stock[item.action];
    if (button.dataset.action !== action || button.querySelector('i').innerHTML === '') { button.dataset.action = action; button.querySelector('i').innerHTML = item ? svgIcon(item.action) : ''; }
    ir(button.querySelector('strong'), item?.name ?? 'Üres');
    ir(button.querySelector('small'), amount ?? (item?.action==='laser' ? '∞' : ''));
    button.classList.toggle('empty', !item);
    button.classList.toggle('out', amount === 0);
    button.dataset.tag = ammoTags[action] || ''; button.dataset.mark = window.slotMark?.(action) || '';
    button.classList.toggle('armed',Boolean(item && autoFire && item.action===laserMode));
    button.classList.toggle('loaded',Boolean(item && item.action===laserMode && laserAmmo.includes(item.action)));
    button.title = item ? item.name : 'Üres hely';
    button.setAttribute('aria-label',slotKey(index) + ' · ' + (item?.name ?? 'Üres') + (amount!==undefined ? ' · '+amount : ''));
  });
  slotNodes.forEach(button => { const a = button.dataset.action, c = slotColor(a === 'ammoPick' ? laserMode : a === 'rocketPick' ? selectedRocket() : a); if (c) button.style.setProperty('--szin', c); else button.style.removeProperty('--szin'); });
  slotNodes.forEach(button => button.classList.toggle('inuse', slotInUse(button.dataset.action)));
}
// töltődés: a fogyóeszközöknél a közös újratöltés, a hajtóműnél a saját ideje
// csak ezek használják a közös újratöltést (bomba, akna, javító, tűzijáték, EMP és a többi fogyóeszköz); a hazaugrás, chipek, pajzs nem
function sharedDelayItem(action) { return !['homejump', 'rangechip', 'cpucloak', 'instaShield', 'boost', 'x6'].includes(action) && !laserAmmo.includes(action) && profile.stock?.[action] !== undefined; }
// töltődés-árnyék a helyeken
function slotCooldowns() {
  slotNodes.forEach(button => {
    let action = button.dataset.action; button.classList.toggle('inuse', slotInUse(action));
    const cd = v => { if (button._cd !== v) { button._cd = v; button.style.setProperty('--cd', v); } };
    if (action === 'fire' || action === 'stop') { cd('0'); return; }
    if (action === 'ammoPick') action = laserMode;
    if (action === 'rocketPick') action = selectedRocket();
    const own = actionCooldown(action);
    const frac = own !== null ? own : action === 'boost' ? (player?.boost || 0) / 5 : !action ? 0 : laserAmmo.includes(action) ? (action === laserMode && laserReload > 0 ? laserReload / laserReloadTime : 0) : (rocketTypes[action] || salvoTypes[action]) ? rocketDelay / rocketDelayMax : sharedDelayItem(action) ? weaponDelay / weaponDelayMax : 0;
    cd(Math.max(0, Math.min(1, frac)).toFixed(3));
  });
}
let slotPicker = null;
function closeSlotPicker() { slotPicker?.remove(); slotPicker = null; }
// Sanyi 2026-12-17: a rakétalistában látszódjon, mennyit sebez és mi ellen (szörny/NPC vagy pilóta), a mostani erősítésekkel
function rocketDamageLine(action) {
  const n = v => (Math.round(v * 10) / 10).toLocaleString('hu-HU');
  let boost = 1; try { boost = (1 + skillBonus('fusion')) * formation().rocket * (1 + launcherBonus('rdmg')) * tierMult[launcherTier() - 1] * pieceBest('L' + profile.launcher + '_' + launcherTier()); } catch (e) {}
  const r = rocketTypes[action], v = salvoTypes[action];
  if (r) return (r.effect || r.pierce ? n(r.dmg * boost) + ' sebzés · ' + (r.text || '') : 'NPC ' + n(r.dmg * boost) + ' · pilóta ' + n(r.dmg * boost));
  if (!v) return '';
  const size = profile.launcher ? launchers[profile.launcher].size : 0, per = size ? ' · ' + size + ' rakéta egyszerre' : ' · rakétavető kell';
  if (v.drain) return 'pajzsot szív: ' + n(v.drain * boost) + ' / rakéta' + per;
  const alienB = launcherBonus('alien') || 1;
  return 'NPC ' + n((v.alien || v.dmg) * boost * alienB) + ' · pilóta ' + n((v.pvp || v.dmg) * boost) + ' / rakéta' + (v.hit ? ' · ' + Math.round(v.hit * 100) + '% talál' : '') + (v.leech ? ' · +pajzsszívás' : '') + per;
}
function openSlotPicker(kind) {
  if (slotPicker?.dataset.kind === kind) { closeSlotPicker(); return; }
  closeSlotPicker();
  const anchor = slotNodes.find(node => node.dataset.action === (kind === 'ammo' ? 'ammoPick' : 'rocketPick'));
  if (!anchor) return;
  const list = kind === 'ammo' ? laserAmmo.filter(a => a !== 'heal' || gearOf(hull).heal || profile.stock.heal) : rocketChoices();
  const current = kind === 'ammo' ? laserMode : selectedRocket();
  const box = document.createElement('div'); box.id = 'slot-picker'; box.dataset.kind = kind; box.className = kind;
  box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', kind === 'ammo' ? 'Lézercella választása' : 'Rakéta választása');
  list.forEach((action, i) => {
    const item = gear.find(g => g.action === action); if (!item) return;
    const amount = action === 'laser' ? '∞' : profile.stock[action] ?? 0;
    const row = document.createElement('button'); row.type = 'button'; row.setAttribute('role', 'option');
    row.className = (action === current ? 'on' : '') + (amount === 0 ? ' out' : '');
    row.innerHTML = '<kbd>' + (i < 9 ? i + 1 : '') + '</kbd><i>' + svgIcon(action) + '</i><span>' + item.name + (kind === 'ammo' ? window.slotInfo?.(action) || '' : '<em>' + rocketDamageLine(action) + '</em>') + '</span><small>' + (typeof amount === 'number' ? fmt(amount) : amount) + '</small>';
    row.addEventListener('click', event => { event.stopPropagation(); pickFromSlot(kind, action); });
    box.append(row);
  });
  document.body.append(box);
  const r = anchor.getBoundingClientRect();
  box.style.left = Math.max(6, Math.min(innerWidth - box.offsetWidth - 6, r.left + r.width / 2 - box.offsetWidth / 2)) + 'px';
  box.style.top = Math.max(6, r.top - box.offsetHeight - 6) + 'px';
  slotPicker = box;
}
function pickFromSlot(kind, action) {
  if (kind === 'ammo') {
    if (action !== 'laser' && !profile.stock[action]) { notify('Ebből nincs · előbb vegyél a Boltban'); return; }
    laserMode = action; notify((gear.find(g => g.action === action)?.name || action) + ' betöltve' + (autoFire ? '' : ' · tüzelés: Space'));
  } else {
    profile.lastRocket = action; saveProfile();
    notify((gear.find(g => g.action === action)?.name || action) + ' kiválasztva' + (cpuOn('autoRocket') ? ' · az Automata rakéta ezt lövi' : ' · kilövés: R'));
  }
  closeSlotPicker(); refreshSlots();
}
document.addEventListener('pointerdown', event => { if (slotPicker && !slotPicker.contains(event.target) && !event.target.closest?.('#weapon-slots, #slot-cats')) closeSlotPicker(); }, true);
document.addEventListener('keydown', event => {
  if (!slotPicker) return;
  if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); closeSlotPicker(); return; }
  if (/^[1-9]$/.test(event.key) && slotPicker.className !== 'cat') { const row = slotPicker.querySelectorAll('button')[Number(event.key) - 1]; if (row) { event.preventDefault(); event.stopImmediatePropagation(); row.click(); } }
}, true);
function startFire() {
  if (!(selected?.hp > 0)) { notify('Előbb jelölj ki egy célt (kattints rá)'); return; }
  if (isAlly(selected) && laserMode !== 'heal') { notify('Ez szövetséges · válassz ellenfelet'); return; }
  autoFire = true; refreshSlots();
}
function stopFire() { autoFire = false; anchorOff(); refreshSlots(); }
function weaponAction(action) {
  if (mode!=='play' || portraitPhone.matches || transit || !action || $('systems').open) return;
  if (action === 'fire') { if (autoFire) stopFire(); else startFire(); return; }
  if (action === 'stop') { stopFire(); return; }
  if (action === 'ammoPick') { openSlotPicker('ammo'); return; }
  if (action === 'rocketPick') { openSlotPicker('rocket'); return; }
  // R billentyű: a kiválasztott rakéta kilövése
  if (action === 'rocketFire') { action = selectedRocket(); if (!profile.stock[action]) { notify('Elfogyott a kiválasztott rakéta · válassz másikat a rakétaválasztóban'); return; } }
  // szabad helyre tett lőszer: csak betölti (ha épp tüzelsz, arra vált), nem indít tüzelést
  if (laserAmmo.includes(action)) { pickFromSlot('ammo', action); return; }
  if (action==='boost') { if (!player.boost) { player.boost=5; snd('hajtomu'); } return; }
  if (action==='instaShield') { useInstaShield(); return; }
  if (!profile.stock[action]) { notify('Elfogyott a felszerelés'); return; }
  if (rocketTypes[action] || salvoTypes[action]) { if (fireRocket(action)) { profile.lastRocket = action; refillRockets(action); mentesHamar(); } return; }
  if (action==='homejump') { if (homeJump()) { profile.stock.homejump--; saveProfile(); refreshSlots(); } return; }
  if (action==='rangechip') { profile.stock.rangechip--; rangeChipUntil = Math.max(rangeChipUntil, elapsed) + rangeChipTime; notify('Hatótáv-chip bekapcsolva · ' + Math.ceil(rangeChipUntil - elapsed) + ' mp'); saveProfile(); refreshSlots(); return; }
  if (action==='cpucloak') { if (playerCloak) { notify('Már álcázva vagy'); return; } profile.stock.cpucloak--; setCloak(true); saveProfile(); refreshSlots(); return; }
  if (weaponDelay>0) return;
  if (fixItems[action] && !useFix(action)) return;
  profile.stock[action]--;
  weaponDelay=weaponDelayMax=.65;
  if (action==='bomb') {
    bombFx.push({x:player.x, y:player.y, life:.7});
    startWave(player, 135, bombColor, .4); burst(player.x,player.y,'#ffbb77',38); snd('nagyrobban');
    for (const target of targets) if (!isAlly(target) && distance(player,target)<135) damageUnit(target,4,true);
  }
  if (mineTypes[action]) { snd('akna'); mines.push({x:player.x,y:player.y,life:18,kind:action}); weaponDelay=weaponDelayMax=.65*mineCoolMult(); }
  if (fireworkTypes[action]) launchFirework(fireworkTypes[action].size);
  if (action==='emp') { snd('impulzus'); const hit = targets.filter(unit => unit.hp>0 && !isAlly(unit) && distance(unit,player)<empRange); for (const unit of hit) { unit.combatTarget=null; unit.harag?.clear(); unit.nextDecision=3; unit.empVak=elapsed+3; } for (const shot of shots) if (shot.hostile && shot.target===player) shot.life=0; startWave(player, empRange, empColor, 1.15, hit); burst(player.x,player.y,'#6fb8ff',40); notify('Zavaró impulzus · ' + (hit.length ? hit.length + ' ellenfél elveszítette a célzást' : 'nincs ellenfél a közelben')); }
  mentesHamar();
}
// Különleges hajók képessége (Q): időtartam, újratöltés
let skill = {time:0, cool:0, kind:null, charge:false};
function skillActive(kind) { return skill.time>0 && skill.kind===kind; }
function skillSpeed() { return skillActive('haste') ? 1+models[hull].ability.value : skillActive('fortify') ? .6 : 1; }
function skillShield() { return skillActive('fortify') || skillActive('barrier') ? 1-models[hull].ability.value : 1; }
function skillStep(dt) {
  skill.cool=Math.max(0,skill.cool-dt);
  if (skill.time>0) {
    skill.time=Math.max(0,skill.time-dt);
    if (skill.kind==='burn' && skill.target?.hp>0) damageUnit(skill.target, models[hull].ability.value*dt, true, true);
    if (skill.kind==='mark' && skill.target?.hp<=0) skill.time=0;
  }
  const button=$('skill'), ability=models[hull].ability;
  if (!button) return;
  // új HUD (fő prototípus): a nagy sárga képesség-méhsejt mindig ott van a gyorssáv bal szélén, képesség nélküli hajónál üresen
  const ug=document.body.classList.contains('ujgui');
  button.hidden=(!ability && !ug) || mode!=='play';
  if (!ability) { const sp=button.querySelector('span')||button; if (sp.textContent!=='Nincs képesség') sp.textContent='Nincs képesség'; button.title='Ennek a hajónak nincs saját képessége'; button.classList.add('none'); return; }
  button.classList.remove('none');
  const label=ability.name+(skill.time>0 ? ' · '+Math.ceil(skill.time)+' mp' : skill.cool>0 ? ' · '+Math.ceil(skill.cool)+' mp' : ' · Q');
  const span=button.querySelector('span')||button;
  if (span.textContent!==label) span.textContent=label;
  button.title=ability.name+': '+ability.desc+' (Q)';
  button.style.setProperty('--cd', skill.time>0 || !ability.cool ? 0 : Math.min(1, skill.cool/(ability.cool*skillCoolMult())).toFixed(3));
  button.classList.toggle('active', skill.time>0 || anchorOn);
  button.classList.toggle('ready', !skill.cool);
}
// Gravitációs horgony (Sanyi 2026-12-23): a hajó magától lőtávon belül tartja, amit lősz, így a boss sem megy el.
// Mindig a kijelölt ellenfelet követi. Elengedi: kormányzás, Állj (2), ugrás, ha a célpont meghal vagy nincs ellenfél kijelölve.
let anchorOn = false;
function anchorOff() { anchorOn = false; }
function anchorFoe() { return anchorOn && models[hull].ability?.kind==='freeze' && player.hp>0 && selected?.hp>0 && !isAlly(selected) ? selected : null; }
function anchorPull(p) {
  const foe = anchorFoe(); if (!foe) { anchorOn = false; return null; }
  const d = distance(p, foe), gap = d - laserRange()*.8; // 20% ráhagyás, hogy mozgó célnál se szakadjon meg a lövés
  return gap > .5 ? {x:(foe.x-p.x)/d*gap, y:(foe.y-p.y)/d*gap} : null;
}
function anchorDraw(g) {
  const foe = anchorFoe(); if (!foe) return;
  g.save(); g.strokeStyle='#5fd0ff'; g.globalAlpha=.45+Math.sin(elapsed*5)*.15; g.lineWidth=2; g.setLineDash([10,8]); g.lineDashOffset=elapsed*40;
  g.beginPath(); g.moveTo(player.x,player.y); g.lineTo(foe.x,foe.y); g.stroke(); g.restore();
}
function useSkill() {
  const ability=models[hull].ability;
  if (!ability || mode!=='play' || !player.hp) return;
  if (skill.cool>0) { notify(ability.name+' · még '+Math.ceil(skill.cool)+' mp'); return; }
  const foe=selected?.hp>0 && !isAlly(selected) ? selected : null;
  if (['burn','freeze','mark'].includes(ability.kind) && !foe) { notify(ability.name+' · előbb jelölj ki egy ellenfelet'); return; }
  skill={time:ability.time, cool:ability.cool*skillCoolMult(), kind:ability.kind, target:foe, charge:ability.kind==='charge'};
  const near=targets.filter(unit=>unit.hp>0 && !isAlly(unit)).sort((a,b)=>distance(a,player)-distance(b,player));
  if (ability.kind==='repair') { const was=player.hp; player.hp=Math.min(maxHp(), player.hp+maxHp()*ability.value); repairNote(player.hp-was); player.shield=shieldCapacity(); burst(player.x,player.y,'#8dffb0',24); }
  if (ability.kind==='barrier') { player.shield=shieldCapacity(); burst(player.x,player.y,'#f2e8ff',24); }
  if (ability.kind==='freeze') { foe.frozen=ability.time; anchorOn=true; player.destination=null; }
  if (ability.kind==='nova') startNova(player, 240, ability.value, near.filter(unit=>distance(unit,player)<240));
  if (ability.kind==='chain') for (const unit of near.filter(unit=>distance(unit,player)<480).slice(0,3)) { damageUnit(unit,ability.value,true,true); burst(unit.x,unit.y,'#7fb6ff',16); }
  snd(ability.kind==='repair' ? 'javit' : 'kepesseg'); notify(ability.name+' · '+ability.desc);
}
// ===== Tár és újratöltés (Sanyi videója alapján: minden ágyúnak és rakétavetőnek van újratöltése) =====
const laserMagSize = 12, laserReloadTime = 1.5, laserBurstPace = .8, rocketMagSize = 3, rocketReloadTime = 3;
let laserMag = laserMagSize, laserReload = 0, rocketMag = rocketMagSize, weaponDelayMax = .65;
// Sanyi: a rakéták saját újratöltése (eddig a közös időt állították, és a gyorssávon minden gomb folyton töltött)
let rocketDelay = 0, rocketDelayMax = .65;
// a sorozat + újratöltés ideje alatt ugyanannyit sebezzen, mint régen folyamatos lövéssel
function laserMagBoost() { const c = models[hull]?.cadence || .15; return (laserMagSize * c * laserBurstPace + laserReloadTime) / (laserMagSize * c); }
// gépi pilóták és szörnyek: 6 lövés kicsit gyorsabban, aztán 2,5 mp újratöltés
function enemyCooldown(unit, base) { unit.mag = (unit.mag ?? 6) - 1; if (unit.mag <= 0) { unit.mag = 6; return base + 2.5; } return base * .8; }
function laserShot(target) {
  robotCell(target); // robotpilóta: célhoz illő cella (harc.js)
  if (laserMode!=='laser' && !profile.stock[laserMode]) {
    notify('Elfogyott a lőszer · alaplézer betöltve');
    laserMode='laser'; refreshSlots();
  }
  if (laserMode === 'heal') { healShot(target); return; }
  const ammo = laserMode;
  if (ammo!=='laser') { profile.stock[ammo]--; refillAmmo(ammo); mentesHamar(); }
  setCloak(false);
  const pilot = target.faction!==undefined;
  let damage = laserDamage(target) * laserMagBoost() * (ammo==='xa' && pilot ? 2 : ammo==='pvp' && pilot ? 5 : ammoMult[ammo]);
  const drain = ammo==='ion' && target.shield > 0;
  if (ammo==='ion' && !drain) damage = laserDamage(target) * laserMagBoost(); // pajzs nélkül egyes cella
  if (skillActive('rage')) damage *= 1+models[hull].ability.value;
  if (skillActive('mark') && skill.target===target) damage *= models[hull].ability.value;
  if (skill.charge) { damage *= models[hull].ability.value; skill.charge=false; skill.time=0; burst(player.x,player.y,'#ffe08a',14); }
  damage *= 1 + (target.faction!==undefined ? skillBonus('hunter1')+skillBonus('hunter2') : skillBonus('alien'));
  const critical = Math.random() < skillBonus('optics') + formation().crit;
  if (critical) damage *= 2;
  // lövésszín a minta szerint: csupa Szikra III-mal kék (1×, 2×) vagy zöld (3×)
  const topLasers = gearOf(hull).lasers.length > 0 && gearOf(hull).lasers.every(key => key === 'laser3');
  const color = critical ? '#e8f6ff' : ammo === 'laser' && topLasers ? '#ff7a6a' : ammoColors[ammo];
  fire(player,bearing(player,target),false,target,damage,color);
  const shot = shots[shots.length-1]; shot.ammo = ammo; shot.drain = drain; sndLaser(ammo);
  if (cpuOn('autoRocket') && profile.lastRocket && profile.stock[profile.lastRocket] > 0 && target === selected && fireRocket(profile.lastRocket, true)) { refillRockets(profile.lastRocket); refreshSlots(); }
}
// ===== Javító lézer: Javító töltettel a kijelölt csapattársat gyógyítja =====
function medLasers() { return gearOf(hull).lasers.filter(key => equipByKey[key]?.heal).length; }
function healShot(target) {
  const n = medLasers();
  if (!n) { notify('Ehhez Javító lézer kell a hajóra (Bolt → Felszerelés)'); autoFire = false; laserMode = 'laser'; refreshSlots(); return; }
  if (!isAlly(target)) { notify('Javító töltettel csak csapattársat gyógyíthatsz'); autoFire = false; refreshSlots(); return; }
  if (!profile.stock.heal) { notify('Elfogyott a Javító töltet · alaplézer betöltve'); autoFire = false; laserMode = 'laser'; refreshSlots(); return; }
  profile.stock.heal--; refillAmmo?.('heal'); saveProfile(); setCloak(false);
  const amount = n * Math.max(6, (target.maxHp || target.hp) * .006) * laserMagBoost();
  fire(player, bearing(player, target), false, target, 0, '#4dff8a');
  const shot = shots[shots.length - 1]; shot.heal = amount; shot.ammo = 'heal'; snd('gyogy');
}
function healHit(unit, amount) {
  const room = Math.max(0, (unit.maxHp || unit.hp) - unit.hp), toHp = Math.min(room, amount);
  unit.hp += toHp; const rest = amount - toHp;
  if (rest > 0 && unit.maxShield) unit.shield = Math.min(unit.maxShield, (unit.shield || 0) + rest);
  for (let i = 0; i < 5; i++) { const a = Math.random() * Math.PI * 2; glowSpark(unit.x + Math.cos(a) * 8, unit.y + Math.sin(a) * 8, Math.cos(a) * 30, Math.sin(a) * 30 - 20, '#4dff8a', .5, 2.5, .7); }
}
function isAlly(unit) {
  return !isTraitor() && unit?.faction === profile.faction;
}
function detectionRadius(unit) {
  if (unit.faction!==undefined) return unit.heavy ? 295 : 235;
  return unit.sniper ? 315 : unit.heavy ? 255 : 220;
}
function damageUnit(target,damage,credit,fromPlayer=false) {
  if (target.hp<=0) return;
  if (target.isMira) { miraSeb(target, damage, fromPlayer, damageSource); return; }
  if (fromPlayer && target.faction===undefined) damage *= formation().monster;
  if (target.worldBoss) worldBossTally(target, damage, fromPlayer || credit);
  bossHarag(target, fromPlayer ? player : damageSource || (credit ? player : null), damage);
  target.hitAt = elapsed;
  if (target.aiId !== undefined) target.hurtBy = fromPlayer ? player : damageSource || target.hurtBy;
  piacBun(fromPlayer ? player : damageSource, target);
  if (target.armor > 0) damage *= 1 - target.armorCut; // páncélmodul: %-os csökkentés, amíg van páncél
  sndFoeHit(target, fromPlayer, damage);
  // a pajzs fogja fel először a sebzést, utána a páncél (gépi pilótáknál), végül az élet
  if (target.shield>0) { const absorbed=Math.min(target.shield,damage*(target.absorb??1)); target.shield-=absorbed; damage-=absorbed; }
  damage=aiArmorHit(target,damage);
  target.hp=Math.max(0,target.hp-damage);
  burst(target.x,target.y,'#ff926c',5);
  // aki rálő, azzal harcolni kezd: 15 mp-ig üldözi és visszalő, akkor is, ha messzebb kerül az otthonától
  if (fromPlayer && target.hp>0 && !isAlly(target)) { target.combatTarget=player; target.provoked=elapsed+15; }
  if (target.titan) target.hurtAt = elapsed;
  if (target.hp) {
    if (fromPlayer && isAlly(target) && distance(target,player)<=detectionRadius(target)) target.combatTarget=player;
    return;
  }
  burst(target.x,target.y,'#ffb378',19); snd(target.titan || target.worldBoss || target.heavy || target.rank >= 4 ? 'nagyrobban' : 'robban', target);
  if (target.worldBoss) worldBossDefeated(target);
  const enemyPilot = credit && target.faction!==undefined && target.faction!==profile.faction;
  const aiKiller = !credit && damageSource?.aiId !== undefined ? aiRoster?.[damageSource.aiId] : null; // a gépi pilóta ugyanazt a jutalmat és zsákmányt kapja
  if (aiKiller) aiCreditKill(aiKiller, target);
  const aiPilotDown = aiKiller && target.faction!==undefined && target.faction!==aiKiller.faction;
  const xenit = (enemyPilot || aiPilotDown) && target.heavy && Math.random()<.5 ? 1 : 0;
  drops.push({x:target.x,y:target.y,amount:(target.heavy ? 3 : 1)+danger(), mineral:maps[sector].mineral, box:(credit || aiKiller) && !enemyPilot && !aiPilotDown && (target.heavy || Math.random()<.30)});
  if (xenit) drops.push({x:target.x+14, y:target.y+12, amount:0, xenit}); // a Xyrium külön zöld kristály, csak Xyriumot ad
  if (enemyPilot || aiPilotDown) drops.push({x:target.x+16, y:target.y-10, hunter:true});
  if (target.aiId!==undefined) aiPilotKilled(target);
    if (Math.random() < .45) drops.push({x:target.x+(Math.random()-.5)*40, y:target.y+(Math.random()-.5)*40, wisp:wispAmount(), phase:Math.random()*6});
  // Teherhordó: semleges kereskedő; lelőve árut ejt, de a frakciód rossz néven veszi
  if (credit && models[target.type]?.trader) { drops.push({x:target.x-18, y:target.y+12, box:true, mineral:maps[sector].mineral, amount:4+danger()*2}); }
  if (credit && ['marauder','raider','plunderer','annihilator','warlord','ollos','villa','porolyfej','erod','gyurus','korona'].includes(target.type) && Math.random()<.25) placeChest('pirate', target.x+20, target.y);
  if (credit && models[target.type]?.boss && Math.random()<.15) placeChest('star', target.x-20, target.y);
  if (credit) {
    const boss=Boolean(models[target.type]?.boss) || (target.rank||1)>=8;
    const dust=boss ? 2+Math.floor(Math.random()*3) : target.heavy && Math.random()<.15 ? 1 : 0;
    if (dust) { profile.dust+=dust; notify('+'+dust+' '+dustName+' · a csillag szívének pora'); }
  }
  if (credit) {
    const points = target.heavy ? 250 : 100;
    // Sanyi 2026-12-24: a saját társ lelövéséért nem jár csatapont és pénz (árulónak a saját flottája már ellenfél)
    const own = target.faction!==undefined && target.faction===profile.faction && !isTraitor(), trader = Boolean(models[target.type]?.trader);
    if (!own) { profile.battle = (profile.battle || 0) + battlePoints(target); titleKill(target); }
    droneXp(target.heavy || target.boss ? 5 : 1);
    petGainXp(points);
    score += points;
    // csapatban a jutalom eloszlik: a társak itt kapják meg a részüket, neked a vezetői rész marad (csapat.js)
    const resz = own || trader ? 1 : csapatEnyem(...killReward(target, enemyPilot), enemyPilot ? (target.heavy ? 300 : 150) : points);
    if (target.faction===undefined) {
      const xp = profile.experience; gainMerit(Math.round(points*resz*(1+skillBonus('tactics'))), trader ? -50 : target.heavy ? 3 : 1);
      if (trader && !isTraitor()) notify('Semleges kereskedőt lőttél le · −50 becsület · +' + fmt(profile.experience - xp) + ' tapasztalat');
    } else if (target.faction===profile.faction) {
      if (own) { profile.allyKills++; gainMerit(0,-200); if (!isTraitor()) notify('Saját társadat lőtted le · −200 becsület'); }
    } else { profile.pilotKills++; gainMerit(Math.round((target.heavy ? 300 : 150)*resz), target.heavy ? 100 : 50); }
    let [coins, star] = own ? [0, 0] : killReward(target, enemyPilot);
    if (resz<1) { coins = Math.round(coins*resz); star = csapatKerek(star*resz); }
    if (target.titan) { coins += 60000; star += 150; placeChest('star', target.x - 30, target.y); placeChest('star', target.x + 30, target.y + 20); notify('🏆 Legyőzted a titánt: ' + target.title + '! Hatalmas zsákmány'); }
    if (target.elite) { coins += 25000; star += 60; placeChest('star', target.x-20, target.y); notify('Legyőzted: ' + target.name + '! Óriási zsákmány'); }
    if (target.faction===undefined) coins = Math.round(coins*(1+skillBonus('greed')));
    const relicText = models[target.type]?.eventBeast ? gainRelic(models[target.type].eventBeast, [0,1,2,5,25][models[target.type].eventRank]) : '';
    if (relicText) notify(relicText + ' · ' + (models[target.type]?.name || ''));
    dropLogbook(enemyPilot ? .10 : target.faction===undefined ? .03 : 0);
    const matText = target.faction===undefined ? ' · '+dropMonsterMats(target) : '';
    const stars = star>=1 ? Math.round(star) : Math.random()<star ? 1 : 0;
    profile.credits += coins; profile.crystals += stars;
    if (!own && (trader || !lastBusMessage || busTimeout<=0 || stars)) notify('+'+fmt(coins)+' G'+(stars ? ' · +'+stars+' '+crystalName : '')+matText+' · '+(enemyPilot ? 'ellenséges pilóta' : target.title || models[target.type]?.name || 'drón'));
    saveProfile();
  }
}
// Fényláda (bónuszláda): szabadon lebeg a szektorban, a DarkOrbit-ládák tartalmának fele.
// Felső szektorban (Vörös Határ) másfélszeres mennyiség.
function openBonusBox() {
  const tier = Math.random()<.6 ? 0 : Math.random()<.75 ? 1 : 2, upper = (danger()>=3 ? 1.5 : 1)*(1+skillBonus('tractor2'));
  const roll = Math.random();
  let reward;
  if (roll<.4) {
    const action = randomAmmo(), count = Math.round([5,10,20][tier]*upper);
    profile.stock[action]+=count; reward = '+'+count+' '+gear.find(item=>item.action===action).name;
  } else if (roll<.7 && profile.pet && roll<.47) { // Szárnysegéd-üzemanyag (ha van Szárnysegéded)
    const fuel = Math.round([100,250,500][tier]*upper); profile.pet.fuel+=fuel; reward = '+'+fmt(fuel)+' üzemanyag';
  } else if (roll<.7) {
    const coins = Math.round([100,250,500][tier]*upper*echoMul('box')); profile.credits+=coins; reward = '+'+fmt(coins)+' G';
  } else if (roll<.95) {
    const stars = Math.round([10,25,50][tier]*upper*(1+skillBonus('luck1')+skillBonus('luck2'))); profile.crystals+=stars; reward = '+'+stars+' '+crystalName;
  } else {
    const n = danger()>=3 ? 2 : 1; profile.gateParts=(profile.gateParts||0)+n; reward = '+'+n+' kapudarab';
  }
  profile.boxes++;
  dropLogbook(.02);
  const part = dropPart(.06); if (part) reward += ' · '+part;
  profile.rewards=['Fényláda: '+reward,...profile.rewards].slice(0,12);
  notify('Fényláda · '+reward);
  saveProfile();
}
// Saját ládakészlet: Fényláda (szabad), Kalózláda (Kalózkulcs kell), Csillagláda (Csillagkulcs kell)
const chestKinds = {
  pirate:{name:'Kalózláda', key:'pirateKey', keyName:'Kalózkulcs', color:'#5dff9a', picks:2},
  star:{name:'Csillagláda', key:'starKey', keyName:'Csillagkulcs', color:'#ffd23c', picks:3}
};
// Évszakos események dátum szerint (hónap, nap). Ilyenkor eseményládák lebegnek minden szektorban, kulcs nélkül nyithatók.
const seasonalEvents = [
  // Codex Esemenyek-12-V2: mindegyikhez saját láda, ereklye, 4 szörny (Kicsi, Nagy, Óriás, Boss), két hajó és drónkinézet
  {key:'fenyo', name:'Karácsony', from:[12,1], to:[1,6], box:'Karácsonyi láda', relic:'Csillagajándék', color:'#54e59a', glyph:'★', text:'Karácsonyi ládák és Fagyagancsok a szektorokban. Gyűjts Csillagajándékot!'},
  {key:'jeg', name:'Téli Ünnep', from:[1,7], to:[1,31], box:'Jégszilánk láda', relic:'Dérpehely', color:'#6aeaff', glyph:'❄', text:'Jégszilánk ládák és Dérpókok a szektorokban. Gyűjts Dérpehelyt!'},
  {key:'sziv', name:'Szívek Napja', from:[2,7], to:[2,21], box:'Szívláda', relic:'Rubinszív', color:'#ff537b', glyph:'♥', text:'Szívládák és Szívrablók, dupla Csillagszív-esély. Gyűjts Rubinszívet!'},
  {key:'sakura', name:'Tavaszünnep', from:[3,1], to:[3,19], box:'Cseresznyevirág láda', relic:'Cseresznyeág', color:'#ffafdb', glyph:'✿', text:'Virágládák és Sziromkirálynők. Gyűjts Cseresznyeágat!'},
  {key:'tojas', name:'Húsvét', from:[3,20], to:[4,25], box:'Tojásláda', relic:'Szalagos tojás', color:'#ff91bc', glyph:'◎', text:'Tojásládák és Héjmarók a szektorokban. Gyűjts Szalagos tojást!'},
  {key:'arny', name:'Fogyatkozás', from:[5,1], to:[5,31], box:'Sötétanyag láda', relic:'Sötétanyag', color:'#c58bff', glyph:'●', text:'Sötétanyag ládák és Üregjárók. Gyűjts Sötétanyagot!'},
  {key:'nap', name:'Napforduló', from:[6,15], to:[7,15], box:'Napláda', relic:'Napmag', color:'#ffc939', glyph:'☀', text:'Izzó Napládák és Napfalók. Gyűjts Napmagot!'},
  {key:'mely', name:'Óceánünnep', from:[7,16], to:[8,10], box:'Mélységi láda', relic:'Árapálygyöngy', color:'#42efdb', glyph:'≈', text:'Mélységi ládák és Ároklakók. Gyűjts Árapálygyöngyöt!'},
  {key:'csillag', name:'Csillaghullás', from:[8,11], to:[8,31], box:'Üstökösláda', relic:'Üstököskő', color:'#8ebcff', glyph:'✦', text:'Üstökösládák és Csillagráják. Gyűjts Üstököskövet!'},
  {key:'skarabeusz', name:'Sivatagi Napéj', from:[9,1], to:[9,30], box:'Skarabeuszláda', relic:'Ankh', color:'#ffca62', glyph:'☥', text:'Skarabeuszládák és a Sírok őrei. Gyűjts Ankh-ot!'},
  {key:'denever', name:'Vérhold', from:[10,1], to:[10,19], box:'Vérhold láda', relic:'Vérholdagyar', color:'#ff395e', glyph:'☾', text:'Vérhold ládák és Vérszárnyak. Gyűjts Vérholdagyart!'},
  {key:'tok', name:'Tökös Éjszakák', from:[10,20], to:[11,5], box:'Tökláda', relic:'Lidérclámpás', color:'#ff8532', glyph:'◆', text:'Tökládák és Tökfalók a szektorokban. Gyűjts Lidérclámpást!'}
];
// Ereklyék: az esemény szörnyeiből és ládáiból; a Boltban hajóra és drónkinézetre válthatók (az esemény után is megmaradnak)
const relicPrices = {a:300, b:800, look:120};
function relics() { return profile.relics ||= {}; }
function gainRelic(key, n) { if (!n) return ''; relics()[key] = (relics()[key] || 0) + n; const ev = seasonalEvents.find(e => e.key === key); return '+' + n + ' ' + (ev ? ev.relic : 'ereklye'); }
// Eseményszörny választása: esemény idején a sima szörnyek egy része az esemény saját szörnye (Boss csak boss helyett)
function eventBeast(boss) {
  const ev = activeEvent(); if (!ev || !models['ev_' + ev.key + '1']) return '';
  if (boss) return Math.random() < .4 ? 'ev_' + ev.key + '4' : '';
  if (Math.random() > .25) return '';
  const d = typeof danger === 'function' ? danger() : 1, roll = Math.random();
  return 'ev_' + ev.key + (roll < .5 || d < 1 ? 1 : roll < .85 || d < 2 ? 2 : 3);
}
const eventImgs = {};
function eventImg(name) { const im = eventImgs[name] ||= Object.assign(new Image(), {src:'items/events/' + name + '.png'}); return im.complete && im.naturalWidth ? im : null; }
function eventCrateImg(key) { return eventImg(key + '-crate'); }
function activeEvent(date = new Date()) {
  const md = (date.getMonth()+1)*100 + date.getDate();
  return seasonalEvents.find(e => {
    const from = e.from[0]*100+e.from[1], to = e.to[0]*100+e.to[1];
    return from <= to ? md>=from && md<=to : md>=from || md<=to;
  }) || null;
}
function openEventBox() {
  const ev = activeEvent() || seasonalEvents[0];
  const got = [];
  const coins = Math.round((500+Math.random()*1500)*echoMul('box')); profile.credits+=coins; got.push('+'+fmt(coins)+' G');
  const starChance = ev.key==='sziv' ? .9 : .5;
  got.push(gainRelic(ev.key, 2 + Math.floor(Math.random() * 3)));
  if (Math.random()<starChance) { const n=25+Math.round(Math.random()*75); profile.crystals+=n; got.push('+'+n+' '+crystalName); }
  if (Math.random()<.5) { const a=randomAmmo(), n=20+Math.round(Math.random()*30); profile.stock[a]+=n; got.push('+'+n+' '+gear.find(item=>item.action===a).name); }
  if (Math.random()<.1) { profile.keys.pirateKey++; got.push('+1 Kalózkulcs'); }
  if (Math.random()<.04) { profile.keys.starKey++; got.push('+1 Csillagkulcs'); }
  profile.eventBoxes=(profile.eventBoxes||0)+1; profile.boxes++;
  profile.rewards=[ev.box+': '+got.join(', '),...profile.rewards].slice(0,12);
  notify(ev.name+' · '+ev.box+' · '+got.join(' · '));
  saveProfile();
}
function canOpenChest(drop) { return (profile.keys[chestKinds[drop.chest].key]||0)>0; }
function openChest(drop) {
  const kind = chestKinds[drop.chest], big = drop.chest==='star' ? 2.5 : 1;
  profile.keys[kind.key]--;
  const between = (a,b) => Math.round((a+Math.random()*(b-a))*big);
  const table = [
    () => { const n=between(50,150), a=randomAmmo(); profile.stock[a]+=n; return '+'+n+' '+gear.find(item=>item.action===a).name; },
    () => { const n=between(10,30); profile.stock.rocket+=n; return '+'+n+' Rakéta'; },
    () => { const n=between(4,8); profile.stock.mine+=n; return '+'+n+' Akna'; },
    () => { const n=between(2,5); profile.xenit+=n; return '+'+n+' '+rareOre; },
    () => { const n=between(2,4); profile.dust+=n; return '+'+n+' '+dustName; },
    () => { const n=between(50,200); profile.crystals+=n; return '+'+n+' '+crystalName; },
    () => { const n=between(2000,8000); profile.credits+=n; return '+'+fmt(n)+' G'; },
    () => { const n=between(1,3); profile.gateParts=(profile.gateParts||0)+n; return '+'+n+' kapudarab'; },
    () => dropPart(1) + (drop.chest==='star' ? ' · ' + dropPart(1) : ''),
    () => { const key=Object.keys(monsterMats)[Math.floor(Math.random()*6)], n=between(20,60); profile.mats={...profile.mats,[key]:(profile.mats?.[key]||0)+n}; return '+'+n+' '+monsterMats[key]; }
  ];
  const got = [];
  for (let i=0;i<kind.picks;i++) got.push(table[Math.floor(Math.random()*table.length)]());
  // Csillagládában ritka főnyeremény: egy még nem birtokolt különleges hajó
  if (drop.chest==='star' && Math.random()<.03) {
    const special = Object.keys(models).filter(type => models[type].crystals && models[type].ability && !profile.ships.includes(type));
    if (special.length) { const type = special[Math.floor(Math.random()*special.length)]; profile.ships.push(type); got.push('ÚJ HAJÓ: '+models[type].name); }
  }
  profile.boxes++;
  profile.rewards=[kind.name+': '+got.join(', '),...profile.rewards].slice(0,12);
  notify(kind.name+' · '+got.join(' · '));
  saveProfile();
}
// szabad hely a térképen: nem az anyahajó testén
function freeSpot(margin) {
  const base = maps[sector]?.base;
  for (let k=0;k<20;k++) {
    const spot = {x:margin+Math.random()*(width-margin*2), y:margin+Math.random()*(height-margin*2)};
    if ((!base || distance(spot, base) > 560) && !palyaTiltott(spot)) return spot;
  }
  return {x:margin, y:margin};
}
function placeChest(kind, x, y) {
  const spot = freeSpot(140);
  drops.push({x:x ?? spot.x, y:y ?? spot.y, chest:kind});
}
function scatterBonusBoxes(count) {
  for (let i=0;i<count;i++) drops.push({...freeSpot(120), bonus:true, phase:Math.random()*6});
}
function collectLoot(drop) {
  if (drop.bonus) { openBonusBox(); return; }
  if (drop.event) { openEventBox(); return; }
  if (drop.chest) { openChest(drop); return; }
  if (drop.hunter) {
    const stars = 5 + Math.floor(Math.random() * 11) + danger() * 2, ammo = 50 + Math.floor(Math.random() * 101);
    profile.crystals += stars; profile.stock.pvp = (profile.stock.pvp || 0) + ammo; ensureSlot('pvp'); profile.boxes++;
    const reward = 'Vadászláda: +' + stars + ' ' + crystalName + ' · +' + ammo + ' Vadászcella';
    profile.rewards = [reward, ...profile.rewards].slice(0, 12); notify(reward); saveProfile(); return;
  }
  if (drop.wisp) { profile.wisp = (profile.wisp || 0) + drop.wisp; notify('+' + drop.wisp + ' ' + wispName); saveProfile(); return; }
  if (drop.xshard) { profile.xshard = (profile.xshard || 0) + drop.xshard; notify('+' + drop.xshard + ' ' + xshardName); saveProfile(); return; }
  let amount = luckyRound((drop.amount || 0)*(1+skillBonus('cargo')));
  // ha a M.I.R.A. szedi: először a saját raktere telik, a maradék megy a hajóba
  const own = petPicks ? Math.min(amount, petHoldFree()) : 0;
  if (own > 0) {
    petCargo().ore[drop.mineral ?? maps[sector].mineral] += own; ore += own; score += own * 25; amount -= own;
    if (amount > 0) drop.amount = Math.max(1, Math.round(amount / (1 + skillBonus('cargo'))));
  }
  const free = cargoCap() - cargoLoad() - (drop.xenit || 0);
  if (amount > 0 && free < amount) {
    if (free <= 0) { if (own > 0) { notify('+' + own + ' érc'); saveProfile(); } if (!drop.warned) { notify('Megtelt a raktér · add el az ércet az anyahajónál (Raktár)'); drop.warned = true; } return true; }
    drop.amount = Math.max(1, Math.round((amount - free) / (1 + skillBonus('cargo')))); amount = free;
    profile.minerals[drop.mineral ?? maps[sector].mineral] += amount; ore += amount; score += amount * 25;
    notify('+' + (amount + own) + ' érc · megtelt a raktér'); saveProfile(); return true;
  }
  ore+=amount; score+=amount*25;
  profile.minerals[drop.mineral ?? maps[sector].mineral]+=amount;
  const oreText = amount + own > 0 ? '+' + (amount + own) + ' ' + oreNames[drop.mineral ?? maps[sector].mineral] : '';
  if (drop.xenit) { if (petPicks && petHoldFree() >= drop.xenit) petCargo().xen += drop.xenit; else profile.xenit+=drop.xenit; notify((oreText ? oreText + ' · ' : '') + '+'+drop.xenit+' '+rareOre+' · ritka érc'); }
  else if (!drop.box && oreText) notify(oreText);
  if (drop.box && Math.random()<(danger()>=4 ? .2 : .06)) { profile.xenit++; notify('Ládában: +1 '+rareOre); }
  if (drop.box && Math.random()<(maps[sector].mineral===1 ? .12 : .04)) { profile.dust++; notify('Ládában: +1 '+dustName); }
  if (drop.box && Math.random()<.08) gainCrystals(10,'láda');
  if (drop.box && Math.random()<(maps[sector].bossMap ? .4 : .03)) { const n = maps[sector].bossMap ? 1 + Math.floor(Math.random() * 3) : 1; profile.xshard = (profile.xshard || 0) + n; notify('Ládában: +' + n + ' ' + xshardName); }
  if (drop.box) { const w = wispAmount(); profile.wisp = (profile.wisp || 0) + w; notify('Roncsládában: +' + w + ' ' + wispName); }
  if (drop.box) {
    const action = ['pulse','ion','rocket','bomb','mine','repair'][Math.floor(Math.random()*6)];
    const count = ['ion','pulse'].includes(action) ? 12 : 2;
    const credits = Math.round((200+danger()*100)*(1+skillBonus('tractor1'))*echoMul('box'));
    profile.stock[action]+=count; profile.credits+=credits; profile.boxes++;
    const reward = '+'+count+' '+gear.find(item=>item.action===action).name+' · +'+fmt(credits)+' G';
    profile.rewards=[reward,...profile.rewards].slice(0,12);
    notify('Roncsláda · '+(oreText ? oreText+' · ' : '')+reward);
  }
  saveProfile();
}
// ===== Nyílt térkép (MMO): minden szektorban állandóan élnek szörnyek és kalózok =====
// Lelőtt ellenfél helyett 15–35 mp múlva új jelenik meg, messze a játékostól. Főellenség ritkán, egyszerre egy.
function sectorLevel() { return danger() * 3; }
function populationCap() { return maps[sector].name === 'Kalózfészek' ? 46 : 32 + danger() * 5; }
function sectorPool() { return rosterOf(maps[sector]).filter(([type, , from]) => !models[type].boss && from <= 4 + sectorLevel() && hotOk(type)); }
function sectorBosses() { return rosterOf(maps[sector]).filter(([type]) => models[type].boss).map(([type]) => type); }
function farSpot(min = 650) {
  const base = maps[sector].base;
  for (let i = 0; i < 40; i++) {
    const spot = {x:80 + Math.random() * (width - 160), y:80 + Math.random() * (height - 160)};
    if ((!base || distance(spot, base) > 1050) && !palyaTiltott(spot, true) && (!player || distance(spot, player) > min)) return spot;
  }
  return {x:80 + Math.random() * (width - 160), y:80 + Math.random() * (height - 160)};
}
function spawnRoamer(boss) {
  let type;
  if (boss) { const list = sectorBosses(); if (!list.length) return; type = list[Math.floor(Math.random() * list.length)]; }
  else { const pool = sectorPool().filter(([t]) => !models[t].trader || targets.filter(u => u.hp > 0 && models[u.type]?.trader).length < 4); let roll = Math.random() * pool.reduce((sum, [, w]) => sum + w, 0); type = pool[0][0]; for (const [t, w] of pool) if ((roll -= w) <= 0) { type = t; break; } }
  type = eventBeast(boss) || type;
  const spot = farSpot(boss ? 900 : 650), unit = makeMonster(type, spot.x, spot.y, sectorLevel());
  if (boss) unit.roamBoss = true;
  targets.push(unit);
  return unit;
}
function populationStep(dt) {
  const state = sectorStates[sector] || (sectorStates[sector] = {});
  if (maps[sector].bossMap) { pilotRespawnStep(dt, state); bossMapStep(dt, state); return; }
  titanSpawnStep(dt, state);
  const alive = targets.filter(unit => unit.hp > 0 && unit.faction === undefined);
  pilotRespawnStep(dt, state);
  state.respawn = (state.respawn ?? 0) - dt;
  if (alive.filter(unit => !unit.roamBoss && !models[unit.type]?.trader).length < populationCap() && state.respawn <= 0) { spawnRoamer(false); state.respawn = (8 + Math.random() * 12) / (1 + targets.filter(u => u.aiId !== undefined).length * 1.6); } // több pilóta, több szörny kell
  if (!alive.some(unit => unit.roamBoss)) {
    state.bossTimer = (state.bossTimer ?? 120 + Math.random() * 120) - dt;
    if (state.bossTimer <= 0) { const boss = spawnRoamer(true); if (boss) notify('Főellenség jelent meg a szektorban: ' + boss.title); state.bossTimer = 240 + Math.random() * 180; }
  }
}
// Ritka, nagyon erős betévedő: néha egy másik frakció elit hajója kóborol a saját anyahajód közelében
function eliteStep(dt, state) {
  const base = maps[sector].base;
  if (!base || base.faction !== profile.faction) return;
  const elite = targets.find(unit => unit.elite && unit.hp > 0);
  if (elite) { elite.leaveAt -= dt; if (elite.leaveAt <= 0 && elite.combatTarget !== player) { elite.hp = 0; notify(elite.name + ' elhagyta a szektort'); } return; }
  state.eliteTimer = (state.eliteTimer ?? 150 + Math.random() * 150) - dt;
  if (state.eliteTimer > 0) return;
  state.eliteTimer = 240 + Math.random() * 240;
  const foe = factions.map((_, f) => f).filter(f => f !== profile.faction)[Math.floor(Math.random() * (factions.length - 1))], a = Math.random() * Math.PI * 2;
  const x = base.x + Math.cos(a) * 1150, y = base.y + Math.sin(a) * 1000, ship = models.colossus, k = 2 + danger() * .3;
  const hp = Math.round(ship.hp * k), sh = Math.round(ship.shield * k);
  const name = ['Vasrém', 'Feketeszárny', 'Zúzó', 'Vörös Kaszás', 'Árnyvihar'][Math.floor(Math.random() * 5)];
  targets.push({x, y, home:{x, y}, hp, maxHp:hp, shield:sh, maxShield:sh, hit:38, unitHit:12, faction:foe, name, title:name, rank:1, type:'colossus', heavy:true, elite:true,
    angle:0, cooldown:1, combatTarget:null, temperament:.5, nextDecision:0, phase:Math.random() * 6, leaveAt:180});
  aiEquip(targets[targets.length - 1], {id:900 + Math.floor(Math.random() * 90), tier:'champion'}, 12 + danger() * 2);
  notify('Vigyázz! Nagyon erős ellenséges hajó tévedt az anyahajó közelébe: ' + name);
}
// ===== Állandó AI-pilóták: nevek és érkezési hely. Az életük, pénzük és döntéseik: ai-elet.js =====
const pilotNames=[['Kova','Vektor','Rigó','Acél','Zord','Villám','Kardos','Holló','Orkán','Bástya','Csillag','Penge-7','Tárnok','Vasfog','Kormos','Sólyomszem','Dörej','Ezüst','Hajnal','Rém'],
  ['Harmat','Írisz','Moha','Fűz','Liget','Szirom','Berek','Nádas','Tölgy','Gyopár','Vadrózsa','Zsálya','Kankalin','Bükk','Szellő','Patak','Mohar','Tüske','Rügy','Boróka'],
  ['Szikra','Penge','Hamu','Parázs','Tövis','Vér','Karom','Üszök','Korom','Láng','Salak','Bíbor','Kaszás','Rozsda','Vihar','Agyar','Fekete','Tűzfog','Hamvas','Skarlát'],
  ['Ametiszt','Obszidián','Éjfél','Csendes','Mélység','Ónix','Lidérc','Suttogó','Rúna','Kripta','Fátyol','Révész','Ében','Néma','Sötétszem','Baglyos','Indigó','Denevér','Alkony','Csonttorony']]; // a 4. sor ideiglenes (Obszidián Rend)
// frakciónként még 30 pilóta (összesen 50), hogy élettel teljenek a térképek
const pilotNames2=[['Ion','Kobalt','Nyíl','Szárnyas','Tengely','Radar','Kvarc','Pulzár','Iránytű','Rotor','Neon','Halogén','Prizma','Titán-3','Rakéta','Kristály','Fénysáv','Szonda','Orbit','Platina','Zenit','Horgony','Járőr','Kompasz','Lézer-9','Szikla','Aszter','Gyémánt','Vasmadár','Égőr'],
  ['Páfrány','Lóhere','Mákvirág','Fenyő','Csalán','Kökény','Rozmaring','Mohos','Gyökér','Hárs','Nyír','Iszalag','Levendula','Bodza','Akác','Szeder','Kamilla','Galagonya','Lápi','Venyige','Ciprus','Juhar','Ibolya','Tavirózsa','Kakukkfű','Erdész','Rét','Csermely','Mohaszív','Fűzfa'],
  ['Hamuvér','Izzó','Vasmarok','Füst','Kénkő','Lávakő','Pörkölt','Szurok','Árnyék','Sárkány','Pokol','Vasrozsda','Tüzes','Csontos','Lángnyelv','Égetés','Kráter','Vulkán','Rézfog','Karmos','Vérhold','Dúló','Zsarátnok','Kohó','Bosszú','Rémisztő','Szénfekete','Pusztító','Hamuszárny','Vörösszem'],
  ['Éjszirom','Szellem','Kámea','Holdtalan','Ködjáró','Varjú','Ciklámen','Jóslat','Árnyfog','Tükörszem','Kvazár','Ereklye','Hollószárny','Lunáris','Mélykút','Pecsétes','Vándor','Örvény','Zafír','Bagolyszem','Remete','Lepel','Koponya','Tintahal','Éjjeli','Fekete-7','Ibolyántúl','Üvegszív','Csillagtalan','Obeliszk']];
function factionHome(faction) { const i = maps.findIndex(map => map.base && map.faction === faction); return i >= 0 ? i : 0; }
function aiArrivalPoint(p, from) {
  const map = maps[sector];
  if (p.respawned && map.base && map.faction === p.faction) { const a = Math.random() * Math.PI * 2; return {x:map.base.x + Math.cos(a) * 260, y:map.base.y + Math.sin(a) * 200, home:farSpot(0)}; }
  const gate = map.gates.find(g => g.to === from) || map.gates[Math.floor(Math.random() * map.gates.length)];
  return gate ? {x:gate.x + (Math.random() - .5) * 100, y:gate.y + (Math.random() - .5) * 100, home:farSpot(0)} : farSpot(400);
}
// ===== Rangsor: rangpont, csatapont, tapasztalat; az AI ugyanúgy gyűjti, mint a játékos =====
let damageSource = null;
function battlePoints(t) {
  if (t.elite) return 60;
  if (t.aiId !== undefined && aiC(aiRoster[t.aiId]).mark >= 2) return 50;
  if (t.faction !== undefined) return t.heavy ? 20 : 10;
  const m = models[t.type] || {}; return m.boss ? 25 : (t.heavy ? 3 : 1) * (t.rank || 1);
}
function pilotRespawnStep(dt, state) {
  eliteStep(dt, state);
  aiWorldStep(dt);
}
function seedSector() {
  if (maps[sector].bossMap) { aiReconcile(true); return; } // a boss-térképen csak a boss és a hívei vannak
  if (!maps[sector].bonus) { for (let i = 0; i < populationCap(); i++) spawnRoamer(false); if (Math.random() < .4) spawnRoamer(true); }
  aiReconcile(true);
  for (let i=0;i<14;i++) drops.push({x:width*.12+i*width*.055,y:height/2+Math.sin(i*2.7+sector)*height*.3,amount:i%2 ? 0 : 2,box:Boolean(i%2),mineral:maps[sector].mineral});
  if (maps[sector].base) drops = drops.filter(drop => distance(drop, maps[sector].base) > 560);
  drops = drops.filter(drop => !palyaTiltott(drop));
  scatterBonusBoxes(40);
  // Kalózládák a Törmelékövben és a Vörös Határban, Csillagláda ritkán bárhol
  const pirates = maps[sector].name==='Kalózfészek' ? 8 : Math.min(danger()+1, 6)*(danger()>=1 ? 1 : 0);
  for (let i=0;i<pirates;i++) placeChest('pirate');
  for (let i=0;i<3;i++) if (Math.random()<.35) placeChest('star');
  const ev = activeEvent();
  if (ev) for (let i=0;i<16;i++) drops.push({...freeSpot(140), event:ev.key});
}
// Teherhordó: nem támad; lassan halad a kereskedelmi útvonalán, ha rálőnek, elmenekül
function traderStep(unit, dt) {
  const model = models[unit.type], flee = (unit.provoked || 0) > elapsed && player.hp > 0;
  unit.combatTarget = null;
  if (!unit.route || distance(unit, unit.route) < 40) unit.route = {x:clamp(unit.home.x + (Math.random() - .5) * 1400, 80, width - 80), y:clamp(unit.home.y + (Math.random() - .5) * 1000, 80, height - 80)};
  const dest = flee ? {x:unit.x * 2 - player.x, y:unit.y * 2 - player.y} : unit.route;
  const aim = bearing(unit, dest); unit.angle = aim;
  if (unit.slowed > 0) unit.slowed -= dt;
  if (unit.blind > 0) unit.blind -= dt;
  const speed = (flee ? 130 : 45) * foePace * (model.pace || 1) * (unit.slowed > 0 ? 1 - (unit.slowAmount || .3) : 1);
  unit.x = clamp(unit.x + Math.cos(aim) * speed * dt, 18, width - 18);
  unit.y = clamp(unit.y + Math.sin(aim) * speed * dt, 18, height - 18);
}
// ===== A szörnyek lövése (Sanyi 2026-12-25): követi a célt, mint a játékosé, de az erejük szerint más =====
// aim: ennyi eséllyel talál mozgó célt (álló célt mindig), speed: a lövedék sebessége, pace: a két lövés közti idő szorzója, dmg: a sebzés szorzója (amióta talál, kisebbet üt)
const monsterGrades = {gyenge:{aim:.5, speed:430, pace:1, dmg:.9}, kozepes:{aim:.62, speed:520, pace:.95, dmg:.75}, eros:{aim:.75, speed:620, pace:.85, dmg:.65}, boss:{aim:.88, speed:720, pace:.7, dmg:.5}};
function monsterGrade(unit) {
  const m = models[unit.type] || {};
  return monsterGrades[m.boss ? 'boss' : unit.heavy || unit.rank >= 4 ? 'eros' : (m.tough || 0) >= 5 ? 'kozepes' : 'gyenge'];
}
// Minden fajta mindig ugyanazzal támad; a szint és a rang csak az erejét változtatja (Sanyi 2026-12-25)
const monsterAttacks = {
  kopes:['slime', 'blot', 'swampbeast', 'leech', 'slimequeen', 'ev_tojas', 'ev_skarabeusz'],
  hanghullam:['whalet', 'spacewhale', 'leviathanSpawn', 'ev_mely', 'ev_denever', 'ev_sziv'],
  szilank:['crystalspider', 'crystalmother', 'jegpenge', 'ev_jeg', 'ev_fenyo', 'ev_sakura'],
  golyo:['hivewarden', 'cubehive', 'hive', 'wraith', 'ev_arny', 'ev_csillag'],
  tuz:['ember', 'ravager', 'ev_tok', 'ev_nap']
}; // aki nincs a listában (kalózok, zsoldosok, drónok, gépek): lézer
const monsterAttackOf = {}; for (const kind in monsterAttacks) for (const type of monsterAttacks[kind]) monsterAttackOf[type] = kind;
for (const r of newMonsters) monsterAttackOf[r[0]] = r[12];
function monsterAttack(type) { return monsterAttackOf[type] || monsterAttackOf[String(type).replace(/[1-4]$/, '')] || 'lezer'; }
function drawMonsterShot(g, shot) {
  const a = Math.atan2(shot.vy, shot.vx), c = shot.color, t = elapsed * 9 + (shot.life || 0), disc = (x, y, r, color, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, tau); g.fill(); };
  g.save(); g.translate(shot.x, shot.y); g.rotate(a); g.shadowBlur = 0; g.lineCap = 'round';
  if (shot.style === 'kopes') { // nyálkacsepp, mögötte leszakadó cseppek
    disc(-1, 0, 8, c, .22); disc(-10, Math.sin(t) * 2, 3, c, .8); disc(-16, Math.cos(t) * 2.5, 2, c, .6);
    g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(-3, -5.5, 2, -5); g.arc(2, 0, 5, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-3, 5.5, -10, 0); g.fill();
    disc(3, -1.8, 1.5, '#ffffff', .75);
  } else if (shot.style === 'hanghullam') { // egymás mögött táguló ívek
    g.strokeStyle = c; for (let i = 0; i < 3; i++) { g.globalAlpha = 1 - i * .28; g.lineWidth = 2.6 - i * .6; g.beginPath(); g.arc(-13 - i * 5, 0, 15 - i * 2.4 + Math.sin(t - i) * .8, -.72, .72); g.stroke(); }
  } else if (shot.style === 'szilank') { // éles kristály, fényes éllel
    g.globalAlpha = .25; g.fillStyle = c; g.beginPath(); g.moveTo(8, 0); g.lineTo(-20, -2.5); g.lineTo(-20, 2.5); g.fill();
    g.globalAlpha = 1; g.beginPath(); g.moveTo(11, 0); g.lineTo(-1, -4.2); g.lineTo(-9, 0); g.lineTo(-1, 4.2); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.globalAlpha = .7; g.beginPath(); g.moveTo(11, 0); g.lineTo(-1, -4.2); g.lineTo(-3, 0); g.fill();
  } else if (shot.style === 'golyo') { // energiagolyó körülötte cikázó szikrával
    disc(0, 0, 10, c, .22); disc(0, 0, 5.5, c); disc(0, 0, 2.6, '#ffffff', .9);
    g.globalAlpha = .9; g.strokeStyle = c; g.lineWidth = 1.3; for (let i = 0; i < 3; i++) { const b = t * 1.4 + i * 2.1; g.beginPath(); g.moveTo(Math.cos(b) * 5, Math.sin(b) * 5); g.lineTo(Math.cos(b + .35) * 8, Math.sin(b + .35) * 8); g.lineTo(Math.cos(b + .1) * 11, Math.sin(b + .1) * 11); g.stroke(); }
  } else { // tűzgolyó lobogó csóvával
    for (let i = 3; i > 0; i--) disc(-i * 5.5, Math.sin(t * 1.6 + i) * 1.8, 5.2 - i * 1.1, i > 1 ? '#ff5a1f' : c, .75 - i * .14);
    disc(0, 0, 9, '#ff7a2a', .25); disc(0, 0, 5.4, c); disc(1, 0, 3, '#fff2b8');
  }
  g.restore(); g.globalAlpha = 1;
}
function monsterFire(unit, aim, target, damage, moving) {
  const g = monsterGrade(unit), miss = Math.random() > 1 - (1 - g.aim) * Math.min(1, moving / 60);
  // a mellé menő lövés láthatóan a cél mellett húz el
  const angle = miss ? aim + (Math.random() < .5 ? -1 : 1) * Math.atan2(75 + Math.random() * 45, Math.max(60, distance(unit, target))) : aim;
  if (target === player || target.aiId !== undefined) damage *= g.dmg;
  const kind = unit.faction === undefined ? monsterAttack(unit.type) : 'lezer';
  fire(unit, angle, target === player, target, damage, unit.faction === undefined ? models[unit.type]?.color : undefined, kind === 'lezer' ? undefined : kind);
  const shot = shots[shots.length - 1]; if (kind !== 'lezer') shot.style = kind;
  if (!shot.hostile && !shot.wild) return;
  shot.vx = Math.cos(angle) * g.speed; shot.vy = Math.sin(angle) * g.speed; shot.prey = true; shot.aimed = !miss; shot.life = miss ? .9 : 1.3;
}
// ===== Kit támad a boss? (Sanyi 2026-12-26: „ha én abbahagytam és más bántja, őt lője”) =====
// Minden boss, titán, vezér és óriás megjegyzi, ki mennyit sebzett rajta. Azt lövi, aki az utóbbi 6 mp-ben a legjobban bántotta;
// ha abbahagyod és más lövi tovább, arra vált. Csak akkor vált, ha a másik jóval (1,4×) többet üt, így nem kapkod ide-oda
const bossHaragIdo = 6;
function bossHarag(boss, ki, seb) {
  if (boss.faction !== undefined || !(boss.worldBoss || bossE(boss)) || !ki || !(seb > 0)) return;
  if (ki === pet) ki = player; else if (ki.owner) ki = ki.owner; if (ki !== player && ki.faction === undefined) return;
  const h = boss.harag ||= new Map(), e = h.get(ki), d = e ? elapsed - e.t : 0; h.set(ki, {t:elapsed, seb:(e && d >= 0 ? e.seb * Math.exp(-d / bossHaragIdo) : 0) + seb});
}
function bossVedett(ki) { const b = maps[sector].base; return ki === player && (playerCloak || !!b && b.faction === profile.faction && distance(player, b) < baseRange); }
function bossTamadok(boss, tav) { // akik most bántják, a legnagyobb sebzővel az elején
  if (!boss.harag) return []; const L = [];
  for (const [ki, e] of boss.harag) { const d = elapsed - e.t; if (d < 0 || d > bossHaragIdo || !(ki.hp > 0) || ki !== player && !targets.includes(ki)) { boss.harag.delete(ki); continue; } if (distance(boss, ki) <= tav && !bossVedett(ki)) L.push([ki, e.seb * Math.exp(-d / bossHaragIdo)]); }
  return L.sort((a, b) => b[1] - a[1]);
}
function bossCelja(boss, tav) { const L = bossTamadok(boss, tav); if (!L.length) return boss.haragCel = null; const most = L.find(x => x[0] === boss.haragCel); return boss.haragCel = most && L[0][1] < most[1] * 1.4 ? most[0] : L[0][0]; }
function pilotStep(unit, dt) {
  if (unit.gear) aiGearStep(unit, dt); // drón, M.I.R.A., pajzs, páncél
  if (unit.titan) { titanStep(unit, dt); return; }
  if (unit.worldBoss) { worldBossStep(unit, dt); return; }
  if (unit.aiId !== undefined) { aiBrain(unit, dt); return; } // gépi pilóta: ai-elet.js
  if (worldBoss?.hp > 0 && unit.faction !== undefined && worldBossAi(unit, dt)) return; // világboss idején az elit betévedő is oda tart
  if (models[unit.type]?.trader) { traderStep(unit, dt); return; }
  const ai = unit.faction!==undefined;
  const radius = detectionRadius(unit);
  const leash = radius+100;
  const home = unit.home;
  const bantja = unit.harag ? bossCelja(unit, 1100) : null; if (bantja) unit.combatTarget = bantja; // boss: aki épp bántja
  const provoked = !!bantja || unit.combatTarget===player && (unit.provoked||0)>elapsed && distance(unit,player)<1100 && !playerCloak;
  if (unit.combatTarget && !provoked && (unit.combatTarget.hp<=0 || distance(unit,unit.combatTarget)>leash ||
      distance(unit,home)>radius+230)) unit.combatTarget=null;
  unit.nextDecision=(unit.nextDecision ?? 0)-dt;
  if (!unit.combatTarget && unit.nextDecision<=0 && distance(unit,home)<radius) {
    unit.nextDecision=.65+Math.random()*.55;
    const candidates=targets.filter(other=>other!==unit && other.hp>0 && (ai ? other.faction!==unit.faction && !models[other.type]?.trader : other.faction!==undefined) && distance(unit,other)<=radius);
    if (unit.chase && unit.chase!==player && candidates.includes(unit.chase)) candidates.splice(0,candidates.length,unit.chase);
    if (!playerCloak && distance(unit,player)<=radius && (!ai || (!isAlly(unit) && Math.random()<unit.temperament))) candidates.push(player);
    unit.combatTarget=candidates.sort((a,b)=>distance(unit,a)-distance(unit,b))[0] ?? null;
  }
  const target=unit.combatTarget;
  // milyen gyorsan mozog a célpont (a kitérés esélyéhez)
  const moving=target && unit.seen===target && dt>0 ? distance(target,{x:unit.seenX,y:unit.seenY})/dt : 0;
  if (target) { unit.seen=target; unit.seenX=target.x; unit.seenY=target.y; }
  const patrol={x:home.x+Math.cos(elapsed*.28+unit.phase)*48,y:home.y+Math.sin(elapsed*.28+unit.phase)*36};
  const aim=bearing(unit,target ?? patrol);
  unit.angle=aim;
  // Sanyi: csatában remegtek. 150-nél éles váltás volt (közel: hátrál, távol: előre), képkockánként oda-vissza rángatott.
  // Most fokozatosan fordul körözésbe: 190 felett egyenesen jön, közelebb egyre inkább oldalaz, így simán kering a cél körül
  const near=target ? Math.max(0,Math.min(1,(190-distance(unit,target))/60)) : 0;
  const stride=aim+Math.PI*.62*near*(unit.phase>3 ? -1 : 1);
  if (unit.slowed>0) unit.slowed-=dt;
  if (unit.blind>0) unit.blind-=dt;
  const travel=!target && unit.aiId!==undefined && distance(unit,home)>90;
  const speed=(target ? (unit.heavy ? 79 : 112) : travel ? (unit.heavy ? 95 : 120) : 43)*(models[unit.type]?.pace || 1)*(unit.slowed>0 ? 1-(unit.slowAmount||.3) : 1);
  if (target || distance(unit,patrol)>4) {
    unit.x=clamp(unit.x+Math.cos(stride)*speed*dt,18,width-18);
    unit.y=clamp(unit.y+Math.sin(stride)*speed*dt,18,height-18);
  }
  unit.cooldown-=dt;
  if (target && distance(unit,target)<=(bantja ? Math.max(radius+25,430) : radius+25) && unit.cooldown<=0) { // a boss visszaér arra, aki messzebbről lövi
    if (transit && target===player) unit.attacker=true;
    const dmg=target===player || target.aiId!==undefined ? (unit.hit ?? 12) : (unit.unitHit ?? 1.4); // a szörny a gépi pilótát is ugyanakkorát üti, mint a játékost
    if (!(unit.blind>0 && Math.random()<.4)) monsterFire(unit,aim,target,dmg,moving);
    unit.cooldown=enemyCooldown(unit, random(1.05,2.4))*monsterGrade(unit).pace;
  }
}
// ===== Titánok: ritka, nagyon nehéz főellenségek (Sanyi kérése: 4-5 perces csaták) =====
// Életük a játékos sebzéséhez igazodik, három szakaszuk van, a 2. és 3. szakasz elején
// pajzsuk visszatöltődik és kísérőket hívnak. Ha otthagyod, 12 mp után visszagyógyulnak.
const titanTypes = ['ironcolossus', 'ashbringer', 'stareater'];
function titanSpawn(type) {
  type = titanTypes.includes(type) ? type : titanTypes[Math.floor(Math.random() * titanTypes.length)];
  const spot = farSpot(1100), unit = makeMonster(type, spot.x, spot.y, Math.max(6, sectorLevel()));
  // ~4-5 perc a játékos becsült sebzésével (Hármas cella szintje), a két pajzs-visszatöltéssel együtt
  const dps = laserDamage(unit) / Math.max(.08, models[hull].cadence) * 2.5, pool = Math.max(2500, dps * 240);
  unit.maxHp = unit.hp = Math.round(pool * .72); unit.maxShield = unit.shield = Math.round(pool * .28);
  const tank = maxHp() + shieldCapacity();
  unit.dpsIn = Math.max(25, tank / 45);          // alapegység: egy helyben állva kb. 40 mp alatt leszed
  unit.hit = unit.dpsIn; unit.unitHit = unit.dpsIn * .35;
  unit.titan = true; unit.stage = 1; unit.hurtAt = -99; unit.gun = 1; unit.special = 6; unit.charge = 0; unit.pull = 0;
  unit.title = 'Titán: ' + models[type].name;
  targets.push(unit);
  notify('⚠ TITÁN érkezett a szektorba: ' + models[type].name + ' · kemény, hosszú csata!');
  return unit;
}
function titanSpawnStep(dt, state) {
  if (rosterIndex() < 1 || targets.some(u => u.titan && u.hp > 0)) return;
  state.titanTimer = (state.titanTimer ?? 300 + Math.random() * 300) - dt;
  if (state.titanTimer <= 0) { titanSpawn(); state.titanTimer = 900 + Math.random() * 600; }
}
function titanEscorts(unit, n, cel) {
  const pool = sectorPool().map(([t]) => t).filter(t => !models[t].boss && !models[t].titan);
  for (let i = 0; i < n && pool.length; i++) {
    const a = i / n * Math.PI * 2, e = makeMonster(pool[Math.floor(Math.random() * pool.length)], unit.x + Math.cos(a) * 120, unit.y + Math.sin(a) * 120, Math.max(6, sectorLevel()));
    e.combatTarget = cel; if (cel === player) e.provoked = elapsed + 90; targets.push(e);
  }
}
function titanEro(unit, ki) { return ki === player ? unit.dpsIn : Math.max(1, ((ki.maxHp || ki.hp) + (ki.maxShield || 0)) / 45); } // a gépi pilótát a saját erejéhez mérve üti, mint téged
function titanKor(unit, angle, mult, color) { titanFire(unit, angle, mult, color, 0, player); shots[shots.length - 1].mindenki = mult; } // gyűrű: akit útközben ér, azt találja el
function titanKorTalal(shot) {
  for (const u of targets) if (u.aiId !== undefined && u.hp > 0 && distance(shot, u) < (shieldUp(u) ? shieldRadius(u) : 20)) { shot.life = 0; impact(shot, u); damageSource = shot.from; damageUnit(u, titanEro(shot.from, u) * shot.mindenki, false); damageSource = null; return; }
}
function titanFire(unit, angle, mult, color, seek, cel = player) {
  fire(unit, angle, cel === player, cel, titanEro(unit, cel) * mult, color);
  const shot = shots[shots.length - 1]; shot.life = 3.2; if (seek) { shot.seek = seek; shot.vx *= .75; shot.vy *= .75; shot.life = 4.5; }
}
function titanStep(unit, dt) {
  const model = models[unit.type], tav = distance(unit, player), bantja = bossCelja(unit, 1700);
  // aki bántja, arra megy; ha épp senki, akkor rád, ha a közelében vagy (vagy 20 mp-en belül te lőtted)
  const cel = bantja || (player.hp > 0 && !bossVedett(player) && (tav < 760 || (elapsed - unit.hurtAt < 20 && tav < 1700)) ? player : null), engaged = !!cel, d = cel ? distance(unit, cel) : tav;
  // szakaszok
  const frac = unit.hp / unit.maxHp;
  if (unit.stage === 1 && frac < .66) { unit.stage = 2; unit.shield = Math.max(unit.shield, unit.maxShield * .6); titanEscorts(unit, 3, cel || player); notify('⚠ ' + unit.title + ' feldühödött! Pajzsa feltöltődött, kísérőket hívott'); burst(unit.x, unit.y, model.color, 40); }
  if (unit.stage === 2 && frac < .33) { unit.stage = 3; unit.shield = Math.max(unit.shield, unit.maxShield * .6); titanEscorts(unit, 4, cel || player); notify('⚠ ' + unit.title + ' utolsó erejével tör rád!'); burst(unit.x, unit.y, model.color, 60); }
  // otthagyva visszagyógyul
  if (elapsed - unit.hurtAt > 12 && !engaged) { unit.hp = Math.min(unit.maxHp, unit.hp + unit.maxHp * .005 * dt); unit.shield = Math.min(unit.maxShield, unit.shield + unit.maxShield * .02 * dt); }
  if (cel === player || tav < 1200) titanKozel = unit; else if (titanKozel === unit) titanKozel = null;
  const rage = unit.stage === 3 ? 1.45 : unit.stage === 2 ? 1.2 : 1;
  const aim = bearing(unit, cel || unit.home);
  unit.angle = aim;
  let move = aim, speed = 90 * foePace * (model.pace || 1) * (unit.slowed > 0 ? .85 : 1);
  if (unit.slowed > 0) unit.slowed -= dt;
  if (engaged) { const k = Math.max(0, Math.min(1, (420 - d) / 240)); move = aim + Math.PI * .8 * k * (unit.phase > 3 ? 1 : -1); speed *= 1 - .4 * k; } // fokozatos, nem rángat
  else if (distance(unit, unit.home) < 30) speed = 0;
  unit.x = clamp(unit.x + Math.cos(move) * speed * dt, 40, width - 40);
  unit.y = clamp(unit.y + Math.sin(move) * speed * dt, 40, height - 40);
  unit.combatTarget = cel;
  if (!engaged) { unit.charge = 0; unit.pull = 0; return; }
  // alaplövés: két csőből
  unit.gun -= dt * rage;
  if (unit.gun <= 0 && d < 620) { unit.gun = .55; for (const s of [-.03, .03]) titanFire(unit, aim + s, .18, model.color, 0, cel); }
  // húzás (Csillagfaló)
  if (unit.pull > 0) {
    unit.pull -= dt / (premOn('orbastya_drive') ? .92 : 1);
    const hz = unit.pullCel?.hp > 0 ? unit.pullCel : cel; if (!(hz.boost > 0) && distance(unit, hz) > 170) { const a = bearing(hz, unit); hz.x += Math.cos(a) * 165 * dt; hz.y += Math.sin(a) * 165 * dt; }
    if (unit.pull <= 0) for (let i = 0; i < 18; i++) titanKor(unit, i / 18 * Math.PI * 2, 1.2, '#d7a8ff');
  }
  // különleges támadás: 1,2 mp előre jelez (villogó gyűrű)
  if (unit.charge > 0) {
    unit.charge -= dt;
    if (unit.charge <= 0) {
      if (unit.type === 'ironcolossus') {
        const n = 16 + unit.stage * 4, off = Math.random();
        for (let i = 0; i < n; i++) titanKor(unit, (i + off) / n * Math.PI * 2, 2, '#ffd27a');
        if (unit.stage >= 2) setTimeout(() => { if (unit.hp > 0 && mode === 'play') for (let i = 0; i < n; i++) titanKor(unit, (i + off + .5) / n * Math.PI * 2, 2, '#ffd27a'); }, 450);
      } else if (unit.type === 'ashbringer') {
        const n = 4 + unit.stage * 2;
        for (let i = 0; i < n; i++) titanFire(unit, aim + (i - (n - 1) / 2) * .32, .45, '#ff8a3c', 1.5 + unit.stage * .25, cel);
      } else {
        unit.pull = 2.6; unit.pullCel = cel; cel.shield = Math.max(0, (cel.shield || 0) * .7); if (cel === player) notify(unit.title + ' magához ránt és szívja a pajzsodat! (Hajtómű segít)');
      }
    }
  } else if ((unit.special -= dt * rage) <= 0) { unit.charge = 1.2; unit.special = 7.5; }
}
function drawTitanFx(g) {
  for (const unit of targets) {
    if (!(unit.titan || unit.worldBoss) || unit.hp <= 0) continue;
    const r = 24 * (models[unit.type].size || 1), color = models[unit.type].color;
    g.save(); g.globalCompositeOperation = 'lighter';
    // aura
    g.globalAlpha = .18 + .06 * Math.sin(elapsed * 3); g.fillStyle = color; g.beginPath(); g.arc(unit.x, unit.y, r * 1.5, 0, Math.PI * 2); g.fill();
    if (unit.charge > 0) { // figyelmeztető gyűrű
      const k = 1 - unit.charge / 1.2; g.globalAlpha = .5 + .5 * Math.sin(elapsed * 30); g.strokeStyle = color; g.lineWidth = 4;
      g.beginPath(); g.arc(unit.x, unit.y, r * (1.3 + k * 1.6), 0, Math.PI * 2); g.stroke();
    }
    if (unit.pull > 0) { // örvény a Csillagfaló körül
      g.globalAlpha = .45; g.strokeStyle = '#c99bff'; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const a = elapsed * 4 + i * 1.05; g.beginPath(); g.arc(unit.x, unit.y, r * 2 + i * 22 - (elapsed * 90 % 22), a, a + 1.6); g.stroke(); }
      g.beginPath(); { const hz = unit.pullCel?.hp > 0 ? unit.pullCel : player; g.moveTo(unit.x, unit.y); g.lineTo(hz.x, hz.y); } g.stroke();
    }
    g.restore();
  }
}
// a gyorsgombsáv fölött a titán élet- és pajzscsíkja
// Boss-csík felül, ugyanolyan, mint a világbossé (Sanyi 2026-12-25: „fentre kellene, mindenféle bossnak, mikor támadom”)
let titanBarNode = null, titanKozel = null; // titanKozel: a közeli titán, a titanStep állítja
function bossE(unit) { return !!unit && unit.faction === undefined && !unit.worldBoss && !!(unit.titan || unit.roamBoss || models[unit.type]?.boss || unit.rank >= 4); }
function bossCsik() { // a hudFrame hívja: a támadott boss, különben a közeli titán
  const tamad = selected?.hp > 0 && bossE(selected) && (autoFire || selected.hp < (selected.maxHp || 0) || (selected.shield || 0) < (selected.maxShield || 0)) ? selected : null;
  titanBar(tamad || (titanKozel && targets.includes(titanKozel) ? titanKozel : null));
}
function titanBar(unit) {
  if (!titanBarNode) {
    if (!unit) return;
    titanBarNode = document.createElement('div'); titanBarNode.id = 'titan-bar';
    titanBarNode.innerHTML = '<b></b><div class="wb-hp"><i class="s"></i><i class="h"></i><em></em></div>';
    document.body.append(titanBarNode);
  }
  const n = titanBarNode, nincs = !unit || unit.hp <= 0 || mode !== 'play'; if (n.hidden !== nincs) n.hidden = nincs; if (nincs) return;
  const mp = unit.maxShield || 0, k = unit.scale || 1, max = unit.maxHp || unit.hp;
  ir(n.querySelector('b'), '⚠ ' + (unit.title || models[unit.type].name) + (unit.titan ? ' · ' + ['', 'I.', 'II.', 'III.'][unit.stage] + ' szakasz' : ''));
  stil(n.querySelector('.h'), 'width', (unit.hp / max * 100).toFixed(1) + '%');
  stil(n.querySelector('.s'), 'width', (mp ? (unit.shield || 0) / mp * 100 : 0).toFixed(1) + '%');
  ir(n.querySelector('em'), fmt(Math.ceil((unit.hp + (unit.shield || 0)) * k)) + ' / ' + fmt(Math.round((max + mp) * k)));
  const wb = wbBarNode && !wbBarNode.hidden ? wbBarNode.offsetHeight + 16 : 10; if (n._top !== wb) { n._top = wb; n.style.top = wb + 'px'; } // ha a világboss csíkja is kint van, alá kerül
}
// ===== Világboss: Ősi Leviatán (Sanyi kérése) =====
// Ritkán jelenik meg. Élete óriási (kijelezve 100–300 millió), a sebzése kicsi. Mindenki odarepül és lövi:
// a játékos, a gépi pilóták mindhárom frakcióból, és közben egymást is támadják. A jutalmat a sebzés
// arányában kapja mindenki. Aki meghal, a szokott módon a bázison éled újra, a gyűjtött sebzése megmarad.
let worldBoss = null, wbBarNode = null, wbResultUntil = 0;
const worldBossPot = () => ({credits:Math.round(3000000 * (1 + danger() * .5)), crystals:3000, dust:40, xp:40000, honor:4000});
function worldBossSpawnStep(dt, state) {
  if (worldBoss && !targets.includes(worldBoss)) { worldBoss = null; }
  if (worldBoss?.hp > 0) return;
  if (gateRun || maps[sector].bonus) return;
  state.wbTimer = (state.wbTimer ?? 600 + Math.random() * 600) - dt;
  if (state.wbTimer <= 0) { worldBossSpawn(); state.wbTimer = 1800 + Math.random() * 1200; }
}
function aiBossDps(u) { return u.kit ? u.kit.dps : (u.hit ?? 12) * .45 / 1.5; }
function worldBossSpawn() {
  const spot = maps[sector].bossMap ? {x:width / 2, y:height / 2} : farSpot(900), unit = makeMonster('leviathan', spot.x, spot.y, Math.max(6, sectorLevel()));
  // az élet a jelenlévők sebzéséhez igazodik: kb. 15 perc, ha mindenki lövi
  const pdps = laserDamage(unit) / Math.max(.08, models[hull].cadence) * 2.5;
  const ai = targets.filter(u => u.faction !== undefined && u.hp > 0).slice(0, 30).reduce((s, u) => s + aiBossDps(u), 0);
  const pool = Math.round(Math.max(20000, (pdps + Math.max(ai, pdps * 2)) * 600));
  unit.maxHp = unit.hp = Math.round(pool * .85); unit.maxShield = unit.shield = Math.round(pool * .15);
  unit.scale = Math.round(100e6 + Math.random() * 200e6) / pool; // kijelzett élet: 100–300 millió
  unit.worldBoss = true; unit.title = 'Világboss: ' + models.leviathan.name; unit.rank = 1;
  unit.tally = {}; unit.gun = 2; unit.ring = 10; unit.hurtAt = -99;
  targets.push(unit); worldBoss = unit;
  notify('⚠ VILÁGBOSS: megjelent az ' + models.leviathan.name + '! Mindenki ráindul · a jutalom a sebzés arányában jár');
  return unit;
}
// ===== Boss-térkép: Leviatán-mélység (Sanyi kérése) =====
// Körök: előbb 30 hívő (kis élet, erős lövés, aki a közelükbe ér, azt megtámadják). Ha mind a 30 elesett,
// jön az Ősi Leviatán. Ha ő is elesett, rövid szünet után új kör indul 30 új hívővel.
const bossMinionCount = 30;
function bossMinionSpawn(state) {
  const pdps = laserDamage({type:'leviathanSpawn'}) / Math.max(.08, models[hull].cadence) * 2.5, tank = maxHp() + shieldCapacity();
  for (let i = 0; i < bossMinionCount; i++) {
    // csapatokban a térkép közepe körül
    const group = Math.floor(i / 5), a = group / 6 * Math.PI * 2 + state.round, r = 900 + (group % 2) * 600;
    const x = width / 2 + Math.cos(a) * r + (Math.random() - .5) * 260, y = height / 2 + Math.sin(a) * r * .7 + (Math.random() - .5) * 220;
    const u = makeMonster('leviathanSpawn', clamp(x, 120, width - 120), clamp(y, 120, height - 120), Math.max(6, sectorLevel()));
    u.maxHp = u.hp = Math.round(Math.max(60, pdps * 3)); u.maxShield = u.shield = Math.round(u.maxHp * .3);
    u.hit = Math.max(11, tank * .07); u.unitHit = u.hit * .5; u.rank = 1; u.heavy = false; u.bossMinion = true;
    u.title = 'Leviatán-hívő';
    targets.push(u);
  }
}
function bossMapStep(dt, state) {
  if (!state.phase && aiBossEnter(state)) return; // a nélküled elkezdett kör folytatódik
  if (!state.phase) { state.phase = 'wait'; state.round = 0; state.timer = 3; }
  if (state.phase === 'wait') {
    state.timer -= dt;
    if (state.timer <= 0) { state.round++; state.phase = 'minions'; bossMinionSpawn(state); notify('⚠ ' + state.round + '. kör · ' + bossMinionCount + ' Leviatán-hívő. Ha mind elesett, jön a boss!'); }
  } else if (state.phase === 'minions') {
    const left = targets.filter(u => u.bossMinion && u.hp > 0).length;
    if (!left) { state.phase = 'boss'; worldBossSpawn(); }
    else bossMinionBar(state, left);
  } else if (state.phase === 'boss') {
    if (!(worldBoss?.hp > 0) && !targets.some(u => u.worldBoss && u.hp > 0)) { state.phase = 'wait'; state.timer = 12; notify('A Leviatán elesett · 12 mp múlva új kör: 30 új hívő érkezik'); }
  }
}
function bossMinionBar(state, left) {
  if (!wbBarNode) worldBossBar({hp:0}, true);
  if (mode !== 'play') { wbBarNode.hidden = true; return; }
  wbBarNode.hidden = false;
  const foot = document.querySelector('footer')?.getBoundingClientRect(); if (foot) wbBarNode.style.bottom = Math.round(innerHeight - foot.top + 10) + 'px';
  wbBarNode.querySelector('b').textContent = '⚠ ' + state.round + '. kör · a Leviatán hívei';
  wbBarNode.querySelector('.h').style.width = (left / bossMinionCount * 100) + '%';
  wbBarNode.querySelector('.s').style.width = '0%';
  wbBarNode.querySelector('em').textContent = left + ' / ' + bossMinionCount + ' hívő';
  wbBarNode.querySelector('small').textContent = 'A boss csak akkor jelenik meg, ha mind a ' + bossMinionCount + ' hívő elesett';
  wbBarNode.querySelector('ol').replaceChildren();
}
function worldBossTally(target, damage, byPlayer) {
  const src = byPlayer ? null : damageSource, key = byPlayer ? 'me' : src?.aiId !== undefined ? 'ai' + src.aiId : null;
  if (!key) return;
  const e = target.tally[key] || (target.tally[key] = {dmg:0, me:byPlayer, name:byPlayer ? 'Te · ' + playerCallsign : (src.title || src.name || 'pilóta'), faction:byPlayer ? profile.faction : src.faction});
  e.dmg += Math.min(damage, target.hp + (target.shield || 0));
  target.hurtAt = elapsed;
}
function worldBossStep(unit, dt) {
  const model = models[unit.type];
  // lassan úszik a helye körül
  const t = elapsed * .05 + unit.phase, goal = {x:unit.home.x + Math.cos(t) * 220, y:unit.home.y + Math.sin(t * 1.3) * 160}, a = bearing(unit, goal);
  // Sanyi: ne forogjon összevissza. A célpont közelében nem mozdul, és csak nagyon lassan fordul (a lövés úgyis bárhová megy)
  if (distance(unit, goal) > 12) { unit.x = clamp(unit.x + Math.cos(a) * 26 * dt, 80, width - 80); unit.y = clamp(unit.y + Math.sin(a) * 26 * dt, 80, height - 80);
    const turn = Math.atan2(Math.sin(a - unit.angle), Math.cos(a - unit.angle)); unit.angle += Math.max(-.15 * dt, Math.min(.15 * dt, turn)); }
  const tank = maxHp() + shieldCapacity();
  // akik bántják, azokat lövi; ha épp senki, akkor bárkit a közelében
  const bant = bossTamadok(unit, 760).map(x => x[0]); unit.combatTarget = bant[0] || null;
  const near = bant.length ? bant.filter(u => u !== player) : targets.filter(u => u.faction !== undefined && u.hp > 0 && distance(u, unit) < 760);
  const meIn = bant.length ? bant.includes(player) : player.hp > 0 && !playerCloak && distance(player, unit) < 760;
  // gyenge sebzés: 1,4 mp-enként legfeljebb 3 közeli támadóra lő
  unit.gun -= dt;
  if (unit.gun <= 0) {
    unit.gun = 1.4;
    const pool = near.slice(); if (meIn) pool.push(player);
    for (let i = 0; i < 3 && pool.length; i++) {
      const v = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (v === player) fire(unit, bearing(unit, player), true, player, tank * .02, model.color);
      else fire(unit, bearing(unit, v), false, v, ((v.maxHp || v.hp) + (v.maxShield || 0)) * .02, model.color);
      shots[shots.length - 1].life = 2.2;
    }
  }
  // ritkán lassú lövedékgyűrű, ami elől ki lehet térni
  unit.ring -= dt;
  if (unit.ring <= 0) { unit.ring = 10;
    for (const v of near.slice(0, 6)) { fire(unit, bearing(unit, v) + (Math.random() - .5) * .2, false, v, (v.maxHp + (v.maxShield || 0)) * .03, '#9be8ff'); const s = shots[shots.length - 1]; s.vx *= .55; s.vy *= .55; s.life = 3.5; }
    if (meIn) for (let i = 0; i < 14; i++) { fire(unit, i / 14 * Math.PI * 2 + Math.random() * .2, true, player, tank * .03, '#9be8ff'); const s = shots[shots.length - 1]; s.vx *= .55; s.vy *= .55; s.life = 3.5; } }
  worldBossBar(distance(player, unit) < 1800 || unit.tally.me ? unit : null);
}
function worldBossAi(unit, dt) {
  const boss = worldBoss;
  if (unit.hp < unit.maxHp * .2) return false; // nagyon sérülten a szokott módon viselkedik (visszavonul)
  unit.wbPick = (unit.wbPick ?? 0) - dt;
  if (unit.wbPick <= 0) {
    unit.wbPick = .8 + Math.random() * .7;
    let foe = null;
    if (distance(unit, boss) < 900) { // a boss körül a más frakciók pilótái is célpontok: harc a zsákmányért
      const foes = targets.filter(o => o !== unit && o.faction !== undefined && !o.worldBoss && o.faction !== unit.faction && o.hp > 0 && distance(unit, o) < 300);
      const base = maps[sector].base, safe = base && base.faction === profile.faction && distance(player, base) < baseRange;
      if (player.hp > 0 && !playerCloak && !safe && !isAlly(unit) && distance(unit, player) < 300) foes.push(player);
      if (foes.length && Math.random() < (unit.temperament ?? .4) * .6) foe = foes.sort((p, q) => distance(unit, p) - distance(unit, q))[0];
    }
    unit.wbTarget = foe || boss;
  }
  let tgt = unit.wbTarget;
  if (!tgt || tgt.hp <= 0 || (tgt !== boss && distance(unit, tgt) > 450)) tgt = unit.wbTarget = boss;
  const d = distance(unit, tgt), aim = bearing(unit, tgt), want = tgt === boss ? 250 + (unit.phase * 37 % 130) : 180;
  let move = aim, speed = 125 * foePace * (models[unit.type]?.pace || 1) * (unit.slowed > 0 ? 1 - (unit.slowAmount || .3) : 1);
  if (unit.slowed > 0) unit.slowed -= dt;
  if (unit.blind > 0) unit.blind -= dt;
  if (d < want) { move = aim + Math.PI / 2 * (unit.phase > 3 ? 1 : -1); speed *= .6; }
  unit.angle = aim;
  unit.x = clamp(unit.x + Math.cos(move) * speed * dt, 18, width - 18);
  unit.y = clamp(unit.y + Math.sin(move) * speed * dt, 18, height - 18);
  unit.combatTarget = tgt === boss ? null : tgt;
  unit.cooldown -= dt;
  if (d <= (tgt === boss ? want + 170 : detectionRadius(unit) + 25) && unit.cooldown <= 0) {
    const dmg = tgt === player ? (unit.hit ?? 12) : tgt === boss ? (unit.hit ?? 12) * .45 : (unit.unitHit ?? 1.4);
    if (!(unit.blind > 0 && Math.random() < .4)) fire(unit, aim, tgt === player, tgt, dmg);
    unit.cooldown = enemyCooldown(unit, random(1.1, 1.9));
  }
  return true;
}
function worldBossDefeated(unit) {
  const list = Object.values(unit.tally).sort((a, b) => b.dmg - a.dmg), total = list.reduce((s, e) => s + e.dmg, 0) || 1;
  const me = unit.tally.me?.dmg || 0, share = me / total, pot = worldBossPot();
  bossPayout(unit.tally, unit); // a gépi pilóták is megkapják a részüket
  if (share > 0) {
    titleAdd('levi');
    const g = Math.round(pot.credits * share), c = Math.round(pot.crystals * share), dust = Math.round(pot.dust * share);
    profile.credits += g; profile.crystals += c; profile.dust += dust;
    gainMerit(Math.round(pot.xp * share), Math.round(pot.honor * share));
    if (share >= .05) { placeChest('star', unit.x - 40, unit.y); placeChest('star', unit.x + 40, unit.y + 20); }
    saveProfile();
    notify('🏆 Legyőzték az ' + models.leviathan.name + 't! Részed ' + (share * 100).toFixed(1) + '%: +' + fmt(g) + ' G · +' + fmt(c) + ' ' + crystalName + ' · +' + dust + ' ' + dustName);
  } else notify('Legyőzték az ' + models.leviathan.name + 't · nem sebezted, így nem jár belőle jutalom');
  unit.result = list.slice(0, 5).map(e => ({...e, pct:e.dmg / total * 100})); unit.resultMe = share;
  wbResultUntil = elapsed + 14; worldBossBar(unit, true);
  worldBoss = null;
}
// a gyorsgombsáv fölött: élet (kijelzett, milliós számmal), a saját sebzésed és a legjobb sebzők
function worldBossBar(unit, done = false) {
  if (!wbBarNode) {
    if (!unit) return;
    wbBarNode = document.createElement('div'); wbBarNode.id = 'wb-bar';
    wbBarNode.innerHTML = '<b></b><div class="wb-hp"><i class="s"></i><i class="h"></i><em></em></div><small></small><ol></ol>';
    document.body.append(wbBarNode);
  }
  if (!done && (!unit || unit.hp <= 0) && elapsed > wbResultUntil) { wbBarNode.hidden = true; return; }
  if (!unit || !unit.tally || mode !== 'play') { if (elapsed > wbResultUntil || mode !== 'play') wbBarNode.hidden = true; return; }
  wbBarNode.hidden = false;
  const foot = document.querySelector('footer')?.getBoundingClientRect(); if (foot) wbBarNode.style.bottom = Math.round(innerHeight - foot.top + 10) + 'px';
  const k = unit.scale || 1, total = Object.values(unit.tally).reduce((s, e) => s + e.dmg, 0) || 1, me = unit.tally.me?.dmg || 0;
  const max = (unit.maxHp + unit.maxShield) * k, now = (Math.max(0, unit.hp) + Math.max(0, unit.shield)) * k;
  wbBarNode.querySelector('b').textContent = unit.hp > 0 ? '⚠ ' + unit.title : '🏆 ' + models.leviathan.name + ' legyőzve';
  wbBarNode.querySelector('.h').style.width = (unit.hp / unit.maxHp * 100).toFixed(2) + '%';
  wbBarNode.querySelector('.s').style.width = (unit.shield / unit.maxShield * 100).toFixed(2) + '%';
  wbBarNode.querySelector('em').textContent = fmt(Math.round(now)) + ' / ' + fmt(Math.round(max));
  wbBarNode.querySelector('small').textContent = 'Sebzésed: ' + fmt(Math.round(me * k)) + ' · ' + (me / total * 100).toFixed(1) + '% · várható jutalom: ' + fmt(Math.round(worldBossPot().credits * me / total)) + ' G';
  const rows = unit.result || Object.values(unit.tally).sort((a, b) => b.dmg - a.dmg).slice(0, 5).map(e => ({...e, pct:e.dmg / total * 100}));
  const ol = wbBarNode.querySelector('ol'); ol.replaceChildren();
  for (const r of rows) { const li = document.createElement('li'); li.style.color = r.me ? '#ffe08a' : factions[r.faction]?.color || '#dfefff'; li.textContent = r.name + ' · ' + r.pct.toFixed(1) + '%'; ol.append(li); }
}
// Élet- (zöld) és pajzscsík (kék) egy egység alatt
// kis alakzatjel az életcsík előtt: a drónok formája pöttyökkel, a hajó sárgán, orral felfelé
const badgeArt = new Map();
function formationBadge(x, y, key = profile.formation || 'alap', n = drones().length) {
  if (!n) return; // drón nélkül nincs alakzat, nincs jel
  // kész kép a pillanatnyi méretben; mozgó alakzatnál tizedmásodpercenként újrarajzolva (2026-12-25: pilótánként külön árnyékolva ez vitte a legtöbb időt a tömegben)
  const m = ctx.getTransform(), k0 = Math.round(m.a * 50) / 50, id = key + '|' + n + '|' + k0, now = performance.now(); let e = badgeArt.get(id);
  if (!e || now - e.at > 120) {
    const spots = formationSpots(key, n, 10), sign = spots.map(([a, b]) => a.toFixed(1) + ',' + b.toFixed(1)).join(';');
    if (e && e.sign === sign) e.at = now;
    else {
      const reach = Math.max(10, ...spots.map(([a, b]) => Math.max(Math.abs(a), Math.abs(b)))), k = 9.5 / reach, cv = new OffscreenCanvas(Math.ceil(28 * k0), Math.ceil(28 * k0)), g = cv.getContext('2d');
      g.scale(k0, k0); g.translate(14, 14); g.shadowColor = '#000'; g.shadowBlur = 2; // keret nélkül, csak egy kis árnyék, hogy a háttéren is látsszon
      g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(0, -3.4); g.lineTo(2.3, 2.8); g.lineTo(-2.3, 2.8); g.fill();
      g.fillStyle = '#7fd0ff'; for (const [a, b] of spots) { g.beginPath(); g.arc(b * k, -a * k, 1.4, 0, Math.PI * 2); g.fill(); }
      e?.img.close(); e = {img:cv.transferToImageBitmap(), sign, at:now}; if (badgeArt.size > 60) { for (const o of badgeArt.values()) o.img.close(); badgeArt.clear(); } badgeArt.set(id, e);
    }
  }
  ctx.drawImage(e.img, x - 14, y - 14, 28, 28);
}
// Csíkszínek (Sanyi 2026-12-24, vázlat: docs/gui-vazlatok/csikszinek-vazlat.html, „1 + B”): páncél acélszürke; az élet zöldből fokozatosan pirosba megy, a kifogyott rész sötétszürke
const armorColor = '#a9b7c6', barEmpty = '#262b33';
function hpColor(f) { const t = Math.max(0, Math.min(1, f || 0)); return 'hsl(' + (4 + t * 128).toFixed(1) + ' 100% ' + (62 + t * 6).toFixed(1) + '%)'; }
function unitBars(x, y, hp, maxHp, shield, maxShield, width=46, armor=0, maxArmor=0) {
  // felül kék pajzs, alatta acélszürke páncél (ha van), legalul az élet
  const left = x - width/2, armY = maxShield ? y+4 : y, hpY = armY + (maxArmor ? 4 : 0);
  ctx.fillStyle='#050910cc'; ctx.fillRect(left-1, y-1, width+2, hpY - y + 5);
  if (maxShield) {
    ctx.fillStyle=barEmpty; ctx.fillRect(left, y, width, 3);
    ctx.fillStyle='#5aa8ff'; ctx.fillRect(left, y, width*Math.max(0,Math.min(1,shield/maxShield)), 3);
  }
  if (maxArmor) {
    ctx.fillStyle=barEmpty; ctx.fillRect(left, armY, width, 3);
    ctx.fillStyle=armorColor; ctx.fillRect(left, armY, width*Math.max(0,Math.min(1,armor/maxArmor)), 3);
  }
  ctx.fillStyle=barEmpty; ctx.fillRect(left, hpY, width, 3);
  ctx.fillStyle = hpColor(hp/maxHp);
  ctx.fillRect(left, hpY, width*Math.max(0,Math.min(1,hp/maxHp)), 3);
}
function drawUnitBars(unit) {
  if (unit.hp<=0) return;
  const pilot = unit.faction!==undefined;
  if (!pilot && unit!==selected && !hudSettings.allBars) return;   // szörnynél csak kijelöléskor (beállítható)
  const size = (models[unit.type]?.size || 1) * (unit.rank>1 && !pilot ? (unit.rank===8 ? 1.5 : 1.25) : 1);
  const y = pilot ? unit.y + 44 + plateDrop(unit) : unit.y + 24*size + 6;
  unitBars(unit.x, y, unit.hp, unit.maxHp || unit.hp, unit.shield || 0, unit.maxShield || 0, pilot ? 46 : Math.max(40, 34*size), unit.armor || 0, unit.armorMax || 0);
  if (pilot && unit.gear?.drones.length) formationBadge(unit.x - 37, y + 9, unit.gear.formation, unit.gear.drones.length);
}
// szörny és NPC-hajó neve a csíkok alatt (közel, kijelölve vagy ha téged támad); pötty: piros támad, sárga kereskedő, szürke semleges
function monsterLabel(unit) {
  if (unit.faction !== undefined || unit.hp <= 0) return;
  const name = models[unit.type]?.name; if (!name || (unit.combatTarget !== player && unit !== selected && distance(unit, player) > 460)) return;
  const size = (models[unit.type]?.size || 1) * (unit.rank > 1 ? (unit.rank === 8 ? 1.5 : 1.25) : 1);
  const text = (unit.rank === 8 ? '★ ' : unit.rank > 1 ? '◆ ' : '') + name, y = unit.y + 24 * size + 22;
  // kész képként rajzoljuk ki, mint a pilóták nevét (2026-12-25: fps)
  const w = textWidth('bold 11px system-ui', text), left = unit.x - (w + 16) / 2 - 3, k = ctx.getTransform().a, dot = unit.combatTarget === player ? '#ff454b' : models[unit.type]?.trader ? '#ffd23c' : '#9aa4b4', ink = unit.rank > 1 ? '#ffd9a0' : '#dfe8f4';
  const art = labelImage(['m', text, dot, ink, k.toFixed(3)].join('|'), k, w + 19, 16, c => {
    c.font = 'bold 11px system-ui'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#050910cc'; c.fillRect(0, -8, w + 19, 16);
    c.fillStyle = dot; c.beginPath(); c.arc(7, 0, 3, 0, tau); c.fill(); c.fillStyle = ink; c.fillText(text, 14, 0); return true; });
  labelPut(art, left - 2, y - 10);
}
// a pilóták neve mindig látszik, ha a képernyőn vannak (Sanyi 2026-12-25; előtte csak 460 egységen belül)
function onScreen(u, pad = 120) { return u.x > camera.x - pad && u.y > camera.y - pad && u.x < camera.x + viewWidth / camera.scale + pad && u.y < camera.y + viewHeight / camera.scale + pad; }
// kész névtáblák: csak akkor rajzoljuk újra, ha változott rajta valami (2026-12-25)
const labelArt = new Map();
function labelImage(key, k, wide, high, paint) { // paint(c) igazat ad, ha minden jel betöltődött
  let art = labelArt.get(key); if (art) { labelArt.delete(key); labelArt.set(key, art); return art; }
  const cv = new OffscreenCanvas(Math.ceil((wide + 4) * k), Math.ceil((high + 4) * k)), c = cv.getContext('2d'); c.scale(k, k); c.translate(2, 2 + high / 2);
  const done = paint(c); art = cv.transferToImageBitmap();
  if (done) { labelArt.set(key, art); if (labelArt.size > 300) { const [old] = labelArt; labelArt.delete(old[0]); old[1].close(); } }
  return art;
}
// egész képpontra igazítva rajzolja ki, hogy a szöveg éles maradjon
function labelPut(art, x, y) { const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(art, Math.round(x * m.a + m.e), Math.round(y * m.d + m.f)); ctx.setTransform(m); }
const labelWidths = new Map();
function textWidth(font, text) { const key = font + text; let w = labelWidths.get(key); if (w === undefined) { ctx.save(); ctx.font = font; w = ctx.measureText(text).width; ctx.restore(); if (labelWidths.size > 5000) labelWidths.clear(); labelWidths.set(key, w); } return w; }
function pilotLabel(unit) {
  if (unit.faction===undefined || !onScreen(unit)) return;
  const faction = factions[unit.faction];
  // Egy jel, egy jelentés (Sanyi 2026-12-24): név színe: kék társ, fehér idegen, piros téged támad; kard: pilótával harcol, csákány: szörnyet lő vagy gyűjt
  const foe = unit.combatTarget, attacking = foe && foe.hp > 0 && (foe === player || foe.faction !== undefined);
  const farming = !attacking && (foe?.hp > 0 || unit.loot), p = unit.aiId === undefined ? null : aiRoster[unit.aiId];
  const name = p ? p.name : unit.name, level = p ? String(unit.level) : '', index = p ? (p.honor <= traitorHonor ? -1 : rankIndexOf(aiRankPoints(p))) : unit.rank ? 7 : 3, place = p ? aiC(p).place : 0;
  const parts = [[plateImage('r' + index, () => rankBadge(index)), index > 23 && index < 27 ? 22 : 17]], tail = [];
  const top = !!p && aiTop?.p === p; if (top) tail.push([plateImage('napor', sunBadge), 18]);
  const frak = p && p.honor > traitorHonor ? frakRang(aiRankPoints(p), place) : 0; if (frak) tail.push([plateImage('f' + unit.faction + frak, () => frakBadge(unit.faction, frak)), frak > 2 ? 19 : 17]);
  if (place && frak < 3) tail.push([plateImage('p' + place, () => placeBadge(place)), 14]);
  if (attacking || farming) tail.push([plateImage(attacking ? 'fight' : 'farm', () => actIcons[attacking ? 'fight' : 'farm']), 12]);
  const title = p && aiC(p).title; if (title) tail.push([titlePlate(title), 17]);
  const drop = plateDrop(unit), y = unit.y + 32 + drop, gap = 5;
  const lw = level ? textWidth('bold 10px system-ui', level) + gap : 0, w = textWidth('bold 12px system-ui', name), wide = list => list.reduce((sum, [img, h]) => sum + img.w * h + gap, 0);
  const labelWidth = 18 + wide(parts) + w + lw + wide(tail) + 3, m = ctx.getTransform(), nameColor = foe === player && attacking ? '#ff6b6b' : csapatTag(p) ? '#7dff9a' : isAlly(unit) ? '#6cbcff' : '#eef7ff';
  const art = labelImage([name, level, index, place, frak, top ? 1 : 0, attacking ? 1 : farming ? 2 : 0, title || '', unit.faction, nameColor, m.a.toFixed(3)].join('|'), m.a, labelWidth, 24, ctx => { let x = 3; const y = 0, all = [...parts, ...tail];
  ctx.fillStyle='#050910dd'; ctx.fillRect(x-3,y-9,labelWidth,18);
  ctx.strokeStyle=faction.color; ctx.beginPath(); ctx.arc(x+6,y,6,0,tau); ctx.stroke();
  ctx.textBaseline='middle'; ctx.fillStyle=faction.color; ctx.font='bold 8px system-ui'; ctx.textAlign='center'; ctx.fillText(faction.letter,x+6,y+.5); ctx.textAlign='left'; ctx.textBaseline='middle'; x += 16;
  const draw = list => { for (const [img, h] of list) { if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y - h / 2, img.w * h, h); x += img.w * h + gap; } };
  draw(parts);
  ctx.fillStyle = nameColor; ctx.font='bold 12px system-ui'; ctx.fillText(name,x,y); x += w + gap;
  if (level) { ctx.fillStyle='#9fb4c8'; ctx.font='bold 10px system-ui'; ctx.fillText(level,x,y+.5); x += lw; }
  draw(tail); return all.every(([img]) => img.complete && img.naturalWidth); });
  // egész képpontra igazítva, hogy a szöveg éles maradjon
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(art, Math.round((unit.x - labelWidth / 2 - 2) * m.a + m.e), Math.round((y - 14) * m.d + m.f)); ctx.restore();
  ctx.save(); ctx.textAlign='left'; ctx.textBaseline='middle';
  if (unit === selected) drawTitle(unit.x, unit.y + 65 + drop, title);
  if (unit.combatTarget === player) {
    const markerY = unit.y - Math.max(28, hullReach(unit, -1) + 6);
    polygon([[unit.x - 4, markerY - 5], [unit.x + 4, markerY - 5], [unit.x, markerY]], '#ff454b');
  }
  ctx.restore();
}

// A galaxis pályái (Sanyi 2026-12-25): galaxis-adat.js, amit a docs/terkep/uj_galaxis.py készít. A régi 19 pálya az első 19 helyen maradt, hogy a mentések érvényesek legyenek.
const atlas = window.GALAXIS.palyak;
// Finomítási útmutató: a teljes lánc ábraként, a saját készlettel
// ===== Xenorit (Sanyi 2026-12-20) =====
// Szilánk: a Leviatán-mélységben szabadon lebeg, és ládákban is akad. A bánya-pályák finomítója (Térkohó, finomito.js) palackot csinál belőle:
// palackonként 10 szilánk és 2 óra; a kész palackot kis díjért (2000 G) lehet elvinni. A Boltban drágán, Csillagszívért is kapható, 1–6 palackos rekeszben.
// (Az árak, az idő és az esélyek Claude javaslata, Sanyi még átírhatja.)
const xshardName = 'Xenorit-szilánk', xvialName = 'Xenorit-palack';
const XENO = {perVial:10, hours:2, fee:2000, packs:[[1,5000],[2,9700],[3,14000],[4,18000],[5,21700],[6,25000]]};
const romanN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
function xenoRef() { profile.xref ??= {queue:0, start:0, ready:0}; return profile.xref; }
function xenoSettle() {
  const r = xenoRef(), per = XENO.hours * 3600000;
  if (!r.queue) return r;
  const n = Math.min(r.queue, Math.floor((Date.now() - r.start) / per));
  if (n > 0) { r.ready += n; r.queue -= n; r.start += n * per; }
  return r;
}
function xenoStart(n) {
  if ((profile.xshard || 0) < n * XENO.perVial) return;
  const r = xenoSettle();
  if (!r.queue) r.start = Date.now();
  profile.xshard -= n * XENO.perVial; r.queue += n; saveProfile();
  notify('Xenorit-finomító: ' + n + ' palack finomodik');
}
// Ugrómodul: bármelyik pályára, 1 palackért (a boss-pályára csak kapun át)
function xenoJump(index) {
  if (!jumperOn()) { notify('Ehhez Ugrómodul kell (Bolt › Hajóprocesszorok)'); return false; }
  if (gateRun) { notify('A kapuból csak a végén vagy feladással lehet kijutni (Kapuk fül)'); return false; }
  if (transit) { notify('Ugrás közben nem lehet'); return false; }
  if (index === sector) return false;
  if (maps[index].bossMap) { notify('A boss-pályára csak kapun át lehet'); return false; }
  if (maps[index].kint) return false;
  if (!((profile.xvial || 0) > 0)) { notify('Nincs ' + xvialName + ' (finomító a bánya-pályákon, vagy Bolt)'); return false; }
  const previous = sector;
  sectorStates[previous] = {targets, drops, wave, nextWave, mines};
  sector = index;
  ({targets, drops, wave, nextWave, mines} = sectorStates[sector] ?? {targets:[], drops:[], wave:0, nextWave:1.15, mines:[]});
  if (!sectorStates[sector]) seedSector();
  for (const enemy of targets) if (enemy.combatTarget === player) enemy.combatTarget = null;
  autoFire = false; selected = null; shots = []; player.destination = null;
  const base = maps[sector].base, gate = maps[sector].gates[0];
  if (base) { player.x = base.x; player.y = base.y + 340; } else if (gate) { player.x = gate.x; player.y = gate.y + 160; }
  profile.xvial--; saveProfile();
  centerCamera(); refreshSlots(); hud();
  notify('Xenorit-ugrás · ' + maps[sector].name + ' · maradt ' + profile.xvial + ' palack');
  return true;
}
// ── Csillagtelep: saját termelőállomás, időalapú (offline is termel) ──
const stationModules = [
  {key:'core', name:'Magmodul', kind:'core', info:'A telep központja: a szintje szabja meg, meddig fejleszthetők a többiek (szint × 2).'},
  {key:'solar', name:'Napvitorla', kind:'energy', info:'Energiát termel, minden modul ebből fogyaszt.'},
  {key:'storage', name:'Raktárgyűrű', kind:'storage', info:'Ennyi fér el anyagonként a telepen.'},
  {key:'transport', name:'Szállítókapu', kind:'transport', info:'Egy szállítással ennyit küld a hajó rakományába anyagonként.'},
  {key:'c0', name:'Ferron-gyűjtő', kind:'collector', out:'ore0', rate:24},
  {key:'c1', name:'Nebulit-gyűjtő', kind:'collector', out:'ore1', rate:20},
  {key:'c2', name:'Pyrion-gyűjtő', kind:'collector', out:'ore2', rate:16},
  {key:'r0', name:'Ferrolit-finomító', kind:'refinery', out:'alloy', rate:3, cost:{ore0:4, ore1:2}},
  {key:'r1', name:'Pyronit-finomító', kind:'refinery', out:'glowstone', rate:3, cost:{ore2:4, ore1:2}},
  {key:'r2', name:'Nexalit-finomító', kind:'refinery', out:'hardAlloy', rate:1, cost:{alloy:2, glowstone:2, xenit:1}},
  {key:'xlab', name:'Xyrium-labor', kind:'collector', out:'xenit', rate:.4},
  {key:'dust', name:'Lumenpor-szűrő', kind:'collector', out:'dust', rate:.5},
  {key:'forge', name:'Solarium-kohó', kind:'refinery', out:'starSteel', rate:.25, cost:{hardAlloy:2, dust:3, crystals:50}}
];
const stationStoreKeys = ['ore0','ore1','ore2','xenit','dust','crystals','alloy','glowstone','hardAlloy','starSteel'];
function newStation() {
  const levels = Object.fromEntries(stationModules.map(m=>[m.key,0]));
  Object.assign(levels,{core:1, solar:1, storage:1, transport:1, c0:1});
  return {last:Date.now(), levels, off:{}, store:Object.fromEntries(stationStoreKeys.map(k=>[k,0]))};
}
function stationOf() {
  if (!profile.station) profile.station = newStation();
  const st = profile.station;
  for (const m of stationModules) st.levels[m.key] ??= 0;
  for (const k of stationStoreKeys) st.store[k] ??= 0;
  st.off ??= {};
  return st;
}
const solarOutput = level => level ? 20 + 20*level : 0;
const moduleUse = (m, level) => ['core','energy','storage','transport'].includes(m.kind) || !level ? 0 : 4*level;
const storageCap = level => 150*level;
const transportBatch = level => 60*level;
function stationEnergy(st=stationOf()) {
  const out = solarOutput(st.levels.solar);
  const use = stationModules.reduce((sum,m)=>sum + (st.off[m.key] ? 0 : moduleUse(m, st.levels[m.key])),0);
  return {out, use, ratio: use ? Math.min(1, out/use) : 1};
}
// Időarányos termelés: kis lépésekben, hogy a finomítók a közben gyűjtött ércet is feldolgozzák (legfeljebb 72 óra).
function stationTick(now=Date.now()) {
  const st = stationOf();
  let hours = Math.min(72, Math.max(0, (now - st.last)/3600000));
  st.last = now;
  const cap = storageCap(st.levels.storage), {ratio} = stationEnergy(st);
  while (hours > 0) {
    const h = Math.min(.1, hours); hours -= h;
    for (const m of stationModules) {
      const level = st.levels[m.key];
      if (!level || st.off[m.key] || !m.out) continue;
      let amount = m.rate * level * ratio * h;
      if (m.cost) amount = Math.min(amount, ...Object.entries(m.cost).map(([k,n])=>st.store[k]/n));
      amount = Math.max(0, Math.min(amount, cap - st.store[m.out]));
      if (m.cost) for (const [k,n] of Object.entries(m.cost)) st.store[k] -= amount*n;
      st.store[m.out] += amount;
    }
  }
}
function stationUpgradeCost(level) {
  const next = level + 1;
  return {credits: 3000*next*next, alloy: next>=3 && next<6 ? next-1 : 0, hardAlloy: next>=6 && next<9 ? next-4 : 0, starSteel: next>=9 ? next-7 : 0};
}
function buildStation(content, text, button, rerender) {
  stationTick();
  const st = stationOf(), energy = stationEnergy(st), cap = storageCap(st.levels.storage);
  text(content,'p','A Védőr-rend napvitorláival a telep akkor is gyűjt és finomít, amikor nem vagy játékban (legfeljebb 72 órányit).').className='station-intro';
  text(content, 'p', 'A Xenorit-szilánkot már a finomítóban finomíthatod palackká: a bánya-pályákon (Azúr-öböl, Érctelep, Hamuföld, Csontmező) repülj a finomítóhoz.');
  const bar = document.createElement('div'); bar.className='station-energy'+(energy.ratio<1?' short':'');
  bar.textContent = 'Energia: '+energy.use+' / '+energy.out+(energy.ratio<1 ? ' · energiahiány: a modulok '+Math.round(energy.ratio*100)+'%-on mennek' : ' · elég');
  content.append(bar);
  text(content,'h3','Telepraktár · anyagonként legfeljebb '+cap);
  const grid = cardGrid(content);
  for (const k of stationStoreKeys) itemCard(grid,{icon:k,name:ingredientNames[k],have:Math.floor(st.store[k])+' / '+cap,info:[['A telepen',String(Math.floor(st.store[k]))],['Legfeljebb',String(cap)],['Szállítás',transportBatch(st.levels.transport)+' / alkalom']]});
  const batch = transportBatch(st.levels.transport);
  button('Szállítás a hajóra · anyagonként legfeljebb '+batch,()=>{
    stationTick();
    for (const k of stationStoreKeys) {
      const n = Math.min(batch, Math.floor(st.store[k])); if (!n) continue;
      st.store[k] -= n;
      if (k.startsWith('ore')) profile.minerals[+k[3]] += n; else profile[k] += n;
    }
    saveProfile(); notify('Szállítókapu: anyag a rakományban'); rerender();
  }, !st.levels.transport || stationStoreKeys.every(k=>st.store[k]<1));
  text(content,'p','Beadás a telepre (a Nexalit-finomítónak Xyrium, a Solarium-kohónak Lumenpor és Csillagszív kell):');
  const give = cardGrid(content);
  for (const [k,n] of [['xenit',1],['dust',3],['crystals',50],['alloy',2],['glowstone',2]]) {
    itemCard(give,{icon:k,name:ingredientNames[k]+' ×'+n,have:have(k),info:[['Beadás',n+' db a telepre'],['Mire kell',k==='xenit'||k==='alloy'||k==='glowstone'?'Nexalit-finomító':'Solarium-kohó']],action:'Beadás',disabled:have(k)<n,max:()=>Math.min(have(k)/n,Math.max(1,Math.ceil((cap-st.store[k])/n))),buy:()=>{
      if (have(k)<n) return; take(k,n); st.store[k]+=n; saveProfile(); rerender();
    }});
  }
  text(content,'h3','Modulok');
  const maxLevel = Math.min(10, st.levels.core*2);
  for (const m of stationModules) {
    const level = st.levels[m.key];
    const card = document.createElement('div'); card.className='station-module'+(level?'':' unbuilt')+(st.off[m.key]?' off':'');
    const pic = document.createElement('span'); pic.className='card-pic module-pic'; pic.innerHTML = svgIcon(m.out || {core:'core',energy:'sun',storage:'storage',transport:'gatePart'}[m.kind] || 'cpu'); card.append(pic);
    const head = document.createElement('b'); head.textContent = m.name+(level ? ' · '+level+'. szint' : ' · nincs megépítve'); card.append(head);
    let line = m.info || '';
    if (m.kind==='energy') line += ' Most: '+solarOutput(level)+' energia.';
    if (m.kind==='storage') line += ' Most: '+cap+'.';
    if (m.kind==='transport') line += ' Most: '+batch+'.';
    if (m.out) line = (m.cost ? Object.entries(m.cost).map(([k,n])=>n+' '+ingredientNames[k]).join(' + ')+' → ' : '')+ingredientNames[m.out]+' · '+(m.rate*Math.max(1,level)).toFixed(m.rate<1?1:0)+'/óra'+(level?'':' (1. szinten)')+' · energia: '+4*Math.max(1,level);
    const small = document.createElement('small'); small.textContent=line; card.append(small);
    const actions = document.createElement('div'); actions.className='station-actions'; card.append(actions);
    const cost = stationUpgradeCost(level);
    const costText = Object.entries(cost).filter(([,n])=>n).map(([k,n])=>fmt(n)+' '+(k==='credits'?'G':ingredientNames[k])).join(', ');
    const canPay = Object.entries(cost).every(([k,n])=>!n || (k==='credits' ? profile.credits>=n : have(k)>=n));
    const limit = m.key==='core' ? 5 : maxLevel;
    const up = document.createElement('button');
    up.textContent = level>=limit ? (level>=10||m.key==='core'&&level>=5 ? 'Maximális szint' : 'Magmodul-fejlesztés kell') : (level?'Fejlesztés':'Megépítés')+' · '+costText;
    up.disabled = level>=limit || !canPay;
    up.addEventListener('click',()=>{
      stationTick();
      for (const [k,n] of Object.entries(cost)) if (n) { if (k==='credits') profile.credits-=n; else take(k,n); }
      st.levels[m.key]++; saveProfile(); notify(m.name+' · '+st.levels[m.key]+'. szint'); rerender();
    });
    actions.append(up);
    if (level && moduleUse(m,level)) {
      const toggle = document.createElement('button');
      toggle.textContent = st.off[m.key] ? 'Bekapcsolás' : 'Kikapcsolás';
      toggle.addEventListener('click',()=>{ stationTick(); st.off[m.key]=!st.off[m.key]; saveProfile(); rerender(); });
      actions.append(toggle);
    }
    content.append(card);
  }
  saveProfile();
}

const oreWhere = ['1–2. szektorok', '3–6. szektorok', '7–10. szektorok és a Csillagszív'];
function buildRefineGuide(container) {
  const box=document.createElement('details');
  box.className='refine-guide';
  box.open=!profile.alloy && !profile.glowstone;
  const head=document.createElement('summary'); head.textContent='Finomítási útmutató'; box.append(head);
  const rows=[
    ['Alapércek',[['Ferron','ore0',oreWhere[0]],['Nebulit','ore1',oreWhere[1]],['Pyrion','ore2',oreWhere[2]]],'ore'],
    ['Finomított',[['Ferrolit','alloy','4 Ferron + 2 Nebulit'],['Pyronit','glowstone','4 Pyrion + 2 Nebulit']],'refined'],
    ['Különleges',[[rareOre,'xenit','nehézhajók, ládák'],[dustName,'dust','főellenségek, ládák'],[crystalName,'crystals','pilóták, szintlépés']],'special'],
    ['Fejlett',[['Nexalit','hardAlloy','2 Ferrolit + 2 Pyronit + 1 Xyrium']],'advanced'],
    ['Fejlett erősítőanyag',[['Solarium','starSteel','2 Nexalit + 3 Lumenpor + 1 Csillagszív']],'top']
  ];
  for (const [label,items,kind] of rows) {
    const row=document.createElement('div'); row.className='guide-row';
    const tag=document.createElement('span'); tag.className='guide-label'; tag.textContent=label; row.append(tag);
    for (const [name,key,hint] of items) {
      const chip=document.createElement('span'); chip.className='guide-chip '+kind;
      chip.style.borderColor=materialColors[key]; chip.style.color=materialColors[key];
      const b=document.createElement('b'); b.textContent=name+' · '+have(key);
      const small=document.createElement('small'); small.textContent=hint;
      chip.append(b,small); row.append(chip);
    }
    box.append(row);
  }
  const tip=document.createElement('p'); tip.className='guide-tip';
  tip.textContent='Tipp: az Ferrolit a pajzsot, az Pyronit a lézert fejleszti. A felesleges anyagból lőszert is gyárthatsz.';
  box.append(tip);
  container.append(box);
}

let galaxyBtn0 = null;
function openGalaxy(e) {
  galaxyBtn0 = e?.currentTarget || null;
  if (document.getElementById('galaxy-view')) return;
  const box = document.createElement('div'); box.id = 'galaxy-view'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Galaxistérkép');
  const close = document.createElement('button'); close.type = 'button'; close.className = 'galaxy-close'; close.textContent = '✕ Bezárás'; close.title = 'Bezárás (Esc)';
  const frame = document.createElement('iframe'); frame.src = 'galaxis.html#galaxis'; frame.title = 'Galaxistérkép';
  const shut = () => { box.remove(); removeEventListener('keydown', esc, true); };
  const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
  close.onclick = shut; addEventListener('keydown', esc, true);
  frame.onload = () => { try { frame.contentWindow.addEventListener('keydown', esc, true); } catch {} };
  box.append(frame, close); (galaxyBtn0?.closest('dialog[open]') || document.querySelector('dialog[open]') || document.body).append(box); close.focus();
}

function buildSectorMap(container, text) {
  const panel = document.createElement('section');
  panel.className = 'starmap';
  container.append(panel);
  // Galaxistérkép: a teljes univerzum (4 kvadráns, 40 szektor, a közepén a Csillagszív) saját ablakban
  // a galaxistérkép közvetlenül itt, a fülön látszik; nagyítva teljes képernyőn is megnyitható
  const galaxy = document.createElement('div'); galaxy.className = 'galaxy-embed';
  const galaxyFrame = document.createElement('iframe'); galaxyFrame.src = 'galaxis.html#galaxis'; galaxyFrame.title = 'Galaxistérkép'; galaxyFrame.loading = 'lazy';
  const galaxyBtn = document.createElement('button'); galaxyBtn.type = 'button'; galaxyBtn.className = 'galaxy-full'; galaxyBtn.textContent = '⛶ Teljes képernyő'; galaxyBtn.onclick = openGalaxy;
  const galaxyBar = document.createElement('div'); galaxyBar.className = 'galaxy-bar'; galaxyBar.innerHTML = '<b>Galaxistérkép</b><small>4 kvadráns · 40 szektor · Csillagszív</small>'; galaxyBar.append(galaxyBtn);
  galaxy.append(galaxyFrame); panel.append(galaxyBar, galaxy);
}

// ── Bevezető: a Széthullás krónikája 6 jelenetben (első indításkor, és a kezdőképernyő „Történet” gombjával) ──
// Kép: dist/story/1.jpg … 6.jpg (Codexszel készül, docs/CODEX_BEVEZETO_PROMPT.md); amíg nincs, rajzolt, mozgó háttér.
const storyScenes = [
  {title:'Az Egység Kora', lines:['Réges-régen, amikor a csillagok még egy nyelven beszéltek, a galaxis nem ismert határokat.', 'A közepén égett az Egység Csillaga, az élő nap, amely gondolkodott és álmodott.', 'Fénye összekötött minden világot. Körülötte ült a Csillagtanács, és őrizte a békét.', 'Így telt el tízezer év.']},
  {title:'Az Árulás Éjszakája', lines:['Ám a béke kényelmessé tette a hatalmasokat, a kényelem pedig éhessé.', 'Egy éjszakán a Tanács legerősebbjei flottákat gyűjtöttek, és a csillag szíve ellen indultak.', 'Ott volt Orion Vasakarat, ott volt Mirra, a Gyökéranya, és ott volt Vorax, a Hamukirály.', 'Hogy ki vezette az árulókat, máig senki sem tudja. Mindhárom a másik kettőt vádolja.']},
  {title:'A Széthullás', lines:['De a csillag nem engedte magát birtokolni.', 'Egyetlen vakító pillanatban a szíve ezer meg ezer szilánkra tört, és szétszóródott a galaxisban.', 'A fénnyel együtt az egység is elveszett, és a népek három zászló alá álltak:', 'Astra Flotta, Verdán Szövetség, Karmazsin Kollektíva.']},
  {title:'A Pecsét Kora', lines:['Csak egyvalaki állt a csillag szívénél, és élte túl: Aion, az Utolsó Tanácsos. Teste helyén azóta csak fény van.', 'Ő és a hűségesek esküt tettek: „Nem a tiétek. Nem a miénk. Mindenkié.” Így született a Védőr-rend.', 'A Védőrök összegyűjtötték a szilánkokat, törhetetlen kristályba zárták, és az Örök Pecsét lezárta őket. Ez a Csillagszív.', 'A Pecsétet a Pecsétflotta őrzi a galaxis szélén, az Örökmécses gyomrában. A Pecsétflotta nem támad. A Pecsétflotta nem hátrál.']},
  {title:'A Védőrök esküje', lines:['A Védőrök a régi Napverdét is megőrizték. Ma is csak ők verhetnek Napérmét.', 'Ebben az egyben a háborúzó frakciók még megbíznak.', 'Kapuőreik ott állnak minden ugrókapunál, és minden pilótát átengednek, akármelyik zászló alatt repül.', 'Mert az esküjük így szól: az átkelő mindenkié.']},
  {title:'Most', lines:['A háború nem az elvekről szól. A birtoklásról szól, mindenek felett.', 'Csillagszívekért, Ferronért, Nebulitért és Pyrionért, és minden egyes szektorért harcolnak.', 'A kikötőkben pedig pletyka terjed: az Örökmécses gyomrában ott a csillag szívének legnagyobb, még le nem pecsételt darabja.']},
  {title:'Te', lines:['A csaták mögött mindig ugyanaz a kérdés áll:', 'kié lesz végül a fény?', 'Te is egy darabjáért harcolsz, akár tudod, akár nem.', 'Válaszd ki, kinek a zászlaja alatt repülsz.']}
];
// narrátor: ha van felvett hang (story/N.mp3), azt játssza; különben a böngésző magyar felolvasója olvas soronként
function storyVoice() { return profile.storyVoice !== false; }
function storySpeak(text, done) {
  const synth = window.speechSynthesis; if (!storyVoice() || !synth) { setTimeout(done, 600 + text.length * 34); return; }
  synth.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[„”]/g, '')); u.lang = 'hu-HU'; u.rate = .92; u.pitch = .9;
  const v = synth.getVoices().find(x => /^hu/i.test(x.lang)); if (v) u.voice = v;
  let fired = false; const go = () => { if (!fired) { fired = true; setTimeout(done, 150); } };
  u.onend = go; u.onerror = go; setTimeout(go, 1200 + text.length * 72); synth.speak(u);
}
// forced: új játék első indításakor: a kép elsötétül, a történet nem ugorható át, a végén frakcióválasztás
function playStory(done, forced = false) {
  if (document.getElementById('story')) return;
  const root = document.createElement('div'); root.id = 'story';
  root.innerHTML = '<img alt="" hidden><canvas></canvas><div class="story-shade"></div><div class="story-text"><p class="story-kicker">A Széthullás krónikája</p><h2></h2><div class="story-lines"></div></div><div class="story-bar"><div class="story-dots"></div><button type="button" class="story-voice"></button><button type="button" class="story-skip">Kihagyás</button><button type="button" class="story-next">Tovább ▸</button></div>';
  if (forced) root.classList.add('forced', 'enter');
  document.body.append(root);
  const cv = root.querySelector('canvas'), g = cv.getContext('2d'), img = root.querySelector('img'), lines = root.querySelector('.story-lines'), dots = root.querySelector('.story-dots');
  storyScenes.forEach(() => dots.append(document.createElement('i')));
  let closed = false, scene = -1, shown = 0, timer = 0, raf = 0, t0 = performance.now(), hasImg = false;
  const stars = Array.from({length:260}, () => [Math.random(), Math.random(), Math.random()]);
  const shards = Array.from({length:90}, () => [Math.random() * Math.PI * 2, .2 + Math.random() * .9, Math.random()]);
  let audio = null, recorded = false;
  const voiceBtn = root.querySelector('.story-voice'), voiceLabel = () => { voiceBtn.textContent = storyVoice() ? '🔊 Narrátor' : '🔇 Narrátor'; };
  voiceLabel(); voiceBtn.addEventListener('click', e => { e.stopPropagation(); profile.storyVoice = !storyVoice(); saveProfile(); voiceLabel(); if (!storyVoice()) { speechSynthesis?.cancel(); audio?.pause(); } });
  function finish() { if (closed) return; closed = true; speechSynthesis?.cancel(); audio?.pause(); cancelAnimationFrame(raf); clearTimeout(timer); removeEventListener('keydown', key, true); root.classList.add('out'); setTimeout(() => root.remove(), 500); if (!profile.storySeen) { profile.storySeen = true; saveProfile(); } done?.(); }
  function showLine() {
    if (closed) return;
    const sc = storyScenes[scene]; if (shown >= sc.lines.length) { timer = setTimeout(next, 2200); return; } // szünet két oldal között (rövidítve)
    const p = document.createElement('p'); p.textContent = sc.lines[shown++]; lines.append(p); requestAnimationFrame(() => p.classList.add('in'));
    const at = scene; if (recorded) timer = setTimeout(showLine, 500 + p.textContent.length * 48); else storySpeak(p.textContent, () => { if (at === scene) showLine(); });
  }
  function next() {
    if (closed) return;
    clearTimeout(timer); speechSynthesis?.cancel();
    const sc = storyScenes[scene];
    if (sc && shown < sc.lines.length) { while (shown < sc.lines.length) { const p = document.createElement('p'); p.textContent = sc.lines[shown++]; p.className = 'in'; lines.append(p); } timer = setTimeout(next, 2500); return; }
    if (++scene >= storyScenes.length) { finish(); return; }
    shown = 0; lines.replaceChildren(); root.querySelector('h2').textContent = storyScenes[scene].title; t0 = performance.now();
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i <= scene));
    root.querySelector('.story-next').textContent = scene === storyScenes.length - 1 ? (done ? 'Frakcióválasztás ▸' : 'Vége ▸') : 'Tovább ▸';
    hasImg = false; img.hidden = true; img.onload = () => { hasImg = true; img.hidden = false; img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; img.className = 'kb' + (scene % 3); }; img.onerror = () => { if (img.src.endsWith('.webp')) img.src = 'story/' + (scene + 1) + '.jpg'; }; img.src = 'story/' + (scene + 1) + '.webp'; // előbb webp, aztán jpg
    root.classList.remove('fade'); void root.offsetWidth; root.classList.add('fade');
    audio?.pause(); recorded = false;
    if (storyVoice()) { audio = new Audio('story/' + (scene + 1) + '.mp3'); const at = scene; audio.addEventListener('canplay', () => { if (!closed && at === scene && storyVoice()) { recorded = true; speechSynthesis?.cancel(); audio.play().catch(() => {}); } }, {once:true}); audio.addEventListener('error', () => {}); }
    timer = setTimeout(showLine, 450);
  }
  function key(e) { if (e.key === 'Escape' && forced) { e.preventDefault(); e.stopPropagation(); } else if (['Escape'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); finish(); } else if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); next(); } }
  addEventListener('keydown', key, true);
  root.querySelector('.story-skip').addEventListener('click', e => { e.stopPropagation(); finish(); });
  root.querySelector('.story-next').addEventListener('click', e => { e.stopPropagation(); next(); });
  root.addEventListener('click', () => next());
  // rajzolt, mozgó háttér (amíg nincs kép)
  function draw(now) {
    raf = requestAnimationFrame(draw);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, t = (now - t0) / 1000, cx = W * .62, cy = H * .45, R = Math.min(W, H);
    if (hasImg) { // a kép fölött finoman sodródó por és csillagszikrák
      g.clearRect(0, 0, W, H);
      for (const [x, y, z] of stars) { const px = (x * W + t * (8 + z * 22)) % W, py = (y * H + Math.sin(t * .5 + x * 9) * 6) % H; g.fillStyle = 'rgba(255,240,210,' + (.12 + z * .35) * (.6 + .4 * Math.sin(t * 2 + x * 30)) + ')'; g.beginPath(); g.arc(px, py, .6 + z * 1.6, 0, Math.PI * 2); g.fill(); }
      return; }
    g.fillStyle = '#03060d'; g.fillRect(0, 0, W, H);
    for (const [x, y, z] of stars) { g.fillStyle = 'rgba(220,235,255,' + (.25 + z * .6) + ')'; g.fillRect((x * W + t * z * 6) % W, y * H, z * 1.8, z * 1.8); }
    const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'transparent'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    const ship = (x, y, a, s, col) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#0c1320'; g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, 6); g.lineTo(-4, 0); g.lineTo(-8, -6); g.closePath(); g.fill(); g.stroke(); g.restore(); };
    if (scene === 0) { glow(cx, cy, R * .45, 'rgba(255,210,120,.55)'); glow(cx, cy, R * .13, 'rgba(255,250,220,1)');
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .05; ship(cx + Math.cos(a) * R * .28, cy + Math.sin(a) * R * .2, a + Math.PI / 2, 1.4, '#ffe6a8'); } }
    if (scene === 1) { glow(cx, cy, R * .4, 'rgba(255,170,90,.45)'); glow(cx, cy, R * .12, 'rgba(255,240,200,1)');
      const cols = ['#5aa8ff', '#5dff8a', '#ff4a5a'];
      for (let i = 0; i < 36; i++) { const side = i % 3, a = -2.6 + side * .9 + (i % 7) * .05, d = R * (.75 - ((t * .05 + i * .037) % .5)); const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * .7; ship(x, y, a + Math.PI, 1.1, cols[side]);
        if (i % 4 === 0) { g.strokeStyle = cols[side] + '88'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(cx + Math.cos(a) * R * .12, cy + Math.sin(a) * R * .09); g.stroke(); } } }
    if (scene === 2) { const k = Math.min(1, t / 2.5); glow(cx, cy, R * (.2 + k * .6), 'rgba(255,230,180,' + (.8 - k * .55) + ')');
      for (const [a, sp, z] of shards) { const d = R * k * sp * .8; g.fillStyle = 'rgba(255,240,200,' + (.4 + z * .6) + ')'; g.save(); g.translate(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8); g.rotate(a + t); g.fillRect(-2, -1, 4 + z * 4, 2); g.restore(); }
      if (t > 2) { const f = Math.min(1, (t - 2) / 2); glow(W * .2, H * .3, R * .35, 'rgba(70,140,255,' + .35 * f + ')'); glow(W * .22, H * .8, R * .35, 'rgba(70,255,140,' + .3 * f + ')'); glow(W * .92, H * .85, R * .35, 'rgba(255,60,80,' + .35 * f + ')'); } }
    if (scene === 3) { glow(cx, cy, R * .3, 'rgba(140,220,255,.35)');
      g.save(); g.translate(cx, cy); g.rotate(t * .2); g.strokeStyle = '#bfefff'; g.lineWidth = 2; g.fillStyle = 'rgba(120,200,255,.18)'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * .09, Math.sin(a) * R * .12); } g.closePath(); g.fill(); g.stroke(); g.restore();
      glow(cx, cy, R * .05, 'rgba(255,250,230,1)');
      for (let i = 0; i < 18; i++) ship(W * (.05 + i * .05) + Math.sin(t + i) * 4, H * .86 + (i % 3) * 14, 0, 1.6 + (i % 3) * .3, '#88ffb2'); }
    if (scene === 4) { // ugrókapu és Védőr kapuőr, érmék
      g.save(); g.translate(cx, cy); g.strokeStyle = '#88ffb2'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, R * .16, R * .22, 0, 0, Math.PI * 2); g.stroke();
      const sw = g.createRadialGradient(0, 0, 0, 0, 0, R * .2); sw.addColorStop(0, 'rgba(180,255,220,.6)'); sw.addColorStop(1, 'rgba(40,120,90,.05)'); g.fillStyle = sw; g.beginPath(); g.ellipse(0, 0, R * .15, R * .21, 0, 0, Math.PI * 2); g.fill();
      for (let i = 0; i < 8; i++) { const a = t * .6 + i * .785; g.fillStyle = '#ffd23c'; g.beginPath(); g.arc(Math.cos(a) * R * .3, Math.sin(a) * R * .12 - R * .3, 5, 0, Math.PI * 2); g.fill(); }
      g.restore(); ship(cx - R * .25, cy + R * .1, 0, 3, '#88ffb2'); ship(cx + R * .25, cy + R * .1, Math.PI, 3, '#88ffb2');
      const cols = ['#5aa8ff', '#5dff8a', '#ff4a5a']; for (let i = 0; i < 3; i++) ship(cx - R * .7 + ((t * 40 + i * 120) % (R * .55)), cy + (i - 1) * 26, 0, 1.6, cols[i]); }
    if (scene === 5) { const cols = ['#5aa8ff', '#5dff8a', '#ff4a5a'];
      for (let i = 0; i < 3; i++) glow(W * [.2, .5, .85][i], H * [.35, .8, .3][i], R * .3, cols[i] + '40');
      for (let i = 0; i < 45; i++) { const side = i % 3, sx = W * [.18, .5, .85][side], sy = H * [.35, .78, .3][side], a = Math.atan2(cy - sy, cx - sx); const d = 30 + (i * 13 % 120); ship(sx + Math.cos(a + i) * d, sy + Math.sin(a + i) * d * .6, a, 1.2, cols[side]);
        if (Math.sin(t * 3 + i) > .8) { g.strokeStyle = cols[side]; g.lineWidth = 1; g.beginPath(); g.moveTo(sx + Math.cos(a + i) * d, sy + Math.sin(a + i) * d * .6); g.lineTo(cx + (i % 5) * 12, cy + (i % 4) * 10); g.stroke(); } }
      for (let i = 0; i < 14; i++) { g.fillStyle = ['#a77a5a', '#6fd0c8', '#ff9a5a'][i % 3]; g.beginPath(); g.arc(W * (.3 + (i * .047) % .5), H * (.15 + (i * .071) % .7), 3 + i % 4, 0, Math.PI * 2); g.fill(); } }
    if (scene === 6) { glow(cx, cy, R * .18, 'rgba(255,240,200,' + (.6 + .2 * Math.sin(t * 2)) + ')');
      const cols = ['#5aa8ff', '#5dff8a', '#ff4a5a']; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 3 + t * .1; glow(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3, R * .14, cols[i] + '55'); }
      ship(W * .28 + t * 6, H * .62, -.25, 3, '#8bffe5'); }
  }
  raf = requestAnimationFrame(draw);
  if (forced) { void root.offsetWidth; setTimeout(() => root.classList.remove('enter'), 30); timer = setTimeout(next, 1600); } else next(); // előbb elsötétül a kép
}
// ── Élő vezetőképek: lassú légzés (CSS), izzó, pulzáló szem és frakciónkénti részecskék a kép fölött ──
// A szemek helye a képen (0–1 arányban, 4:3 kép), Orionnál a vizor egy vízszintes csík.
const leaderLive = [
  {eyes:[[.51, .345, .2, .035]], color:'90,180,255', motes:'spark'},   // Orion: kék vizor, kék szikrák
  {eyes:[[.44, .415, .028, .022], [.565, .415, .028, .022]], color:'190,255,90', motes:'pollen'}, // Mirra: zöld szem, arany virágpor
  {eyes:[[.425, .385, .035, .025], [.575, .385, .035, .025]], color:'255,150,40', motes:'ember'}  // Vorax: parázsszem, felszálló parázs
];
// ha van mozgó változat (leaders/<név>.webm vagy .mp4, Codexszel készül), az fut a kép helyén
function leaderVideo(pic, base) {
  const v = document.createElement('video'); v.className = 'fp-photo fp-video'; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
  const exts = ['.webm', '.mp4']; let i = 0;
  v.addEventListener('loadeddata', () => { pic.append(v); pic.classList.add('has-video'); v.play().catch(() => {}); }, {once:true});
  v.addEventListener('error', () => { if (++i < exts.length) v.src = base + exts[i]; });
  v.src = base + exts[0];
}
function leaderFx(pic, index) {
  const live = leaderLive[index], cv = document.createElement('canvas'); cv.className = 'fp-fx'; pic.append(cv);
  const g = cv.getContext('2d'), motes = [];
  const spawn = (W, H, anywhere) => {
    const m = {x:Math.random() * W, y:anywhere ? Math.random() * H : H + 6, r:.6 + Math.random() * 1.8, a:0, life:0, max:3 + Math.random() * 4, ph:Math.random() * 6.3};
    if (live.motes === 'spark') { m.vx = (Math.random() - .5) * 6; m.vy = -6 - Math.random() * 12; }
    if (live.motes === 'pollen') { m.vx = 4 + Math.random() * 8; m.vy = -2 - Math.random() * 6; m.leaf = Math.random() < .25; m.r += m.leaf ? 1.5 : 0; }
    if (live.motes === 'ember') { m.vx = (Math.random() - .5) * 10; m.vy = -14 - Math.random() * 22; }
    motes.push(m);
  };
  let last = performance.now();
  function frame(now) {
    if (!cv.isConnected) return; // a frakcióválasztó bezárult vagy újraépült
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    const W = cv.width = cv.clientWidth, H = cv.height = cv.clientHeight; if (!W) return;
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    // izzó szem: lassú pulzálás, néha egy erősebb felvillanás
    const pulse = .55 + .3 * Math.sin(t * 1.7 + index) + (Math.sin(t * .37 + index * 2) > .97 ? .5 : 0);
    for (const [ex, ey, rx, ry] of live.eyes) {
      const x = ex * W, y = ey * H, R = Math.max(rx * W, ry * H) * 2.2;
      g.save(); g.translate(x, y); g.scale(rx * W / R * 2.2, ry * H / R * 2.2 * (live.eyes.length > 1 ? 1 : 2.4));
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, 'rgba(' + live.color + ',' + (.55 * pulse) + ')'); gr.addColorStop(.35, 'rgba(' + live.color + ',' + (.22 * pulse) + ')'); gr.addColorStop(1, 'rgba(' + live.color + ',0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.restore();
    }
    // részecskék
    const want = live.motes === 'ember' ? 46 : live.motes === 'pollen' ? 34 : 30;
    if (!motes.length) for (let i = 0; i < want; i++) spawn(W, H, true);
    while (motes.length < want) spawn(W, H, false);
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i]; m.life += dt; m.x += (m.vx + Math.sin(t * 1.3 + m.ph) * 4) * dt; m.y += m.vy * dt;
      const fade = Math.min(1, m.life / .8, (m.max - m.life) / 1);
      if (fade <= 0 || m.y < -10) { motes.splice(i, 1); continue; }
      const tw = .6 + .4 * Math.sin(t * 5 + m.ph);
      if (m.leaf) { g.save(); g.translate(m.x, m.y); g.rotate(t * 1.5 + m.ph); g.fillStyle = 'rgba(200,230,90,' + .6 * fade + ')'; g.beginPath(); g.ellipse(0, 0, m.r * 1.6, m.r * .7, 0, 0, Math.PI * 2); g.fill(); g.restore(); continue; }
      const col = live.motes === 'ember' ? (m.r > 1.6 ? '255,190,80' : '255,110,40') : live.motes === 'pollen' ? '255,220,110' : '140,200,255';
      g.fillStyle = 'rgba(' + col + ',' + .85 * fade * tw + ')'; g.beginPath(); g.arc(m.x, m.y, m.r, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(' + col + ',' + .18 * fade * tw + ')'; g.beginPath(); g.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(frame);
}
// ── Frakcióválasztó: vezetők, jelmondat, toborzóbeszéd ──
function openFactionPicker() {
  const dialog = $('faction-picker');
  let chosen = profile.factionChosen ? profile.faction : 0;
  const cards = $('fp-cards'); cards.replaceChildren();
  const canChange = ['intro','over'].includes(mode);
  function pick(index) {
    chosen = index;
    const f = factions[index];
    dialog.style.setProperty('--fc', f.color);
    $('fp-motto').textContent = f.motto;
    $('fp-leader').textContent = f.leader + ', ' + f.title + ' · ' + f.name;
    $('fp-speech').textContent = '„' + f.speech + '”';
    [...cards.children].forEach((card,i)=>card.setAttribute('aria-pressed', String(i===index)));
    const already = profile.factionChosen && profile.faction===index;
    $('fp-join').textContent = already ? 'Ez a frakciód' : 'Csatlakozom: ' + f.name;
    $('fp-join').disabled = already || !canChange;
  }
  factions.forEach((f,index)=>{
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'fp-card'; card.style.setProperty('--fc', f.color);
    card.innerHTML = '<span class="fp-pic">' + leaderPortrait(index) + '</span>';
    if (index < 3) { // festett vezetőkép (dist/leaders/orion|mirra|vorax .webp/.jpg/.png), ha megvan; különben a rajzolt helyőrző marad
      const pic = card.firstChild, img = new Image(), base = 'leaders/' + ['orion', 'mirra', 'vorax'][index], exts = ['.webp', '.jpg', '.png']; let i = 0;
      img.alt = ''; img.className = 'fp-photo'; img.onload = () => { pic.append(img); leaderFx(pic, index); leaderVideo(pic, base); }; img.onerror = () => { if (++i < exts.length) img.src = base + exts[i]; }; img.src = base + exts[0]; }
    const name = document.createElement('b'); name.textContent = f.leader;
    const sub = document.createElement('small'); sub.textContent = f.name;
    card.append(name, sub);
    card.addEventListener('click',()=>pick(index));
    card.addEventListener('mouseenter',()=>pick(index));
    cards.append(card);
  });
  $('fp-note').textContent = canChange ? 'Anyabolygó és saját szektorok a frakcióval járnak. Saját flottád hajói csak válaszul tüzelnek rád.' : 'Frakciót csak bevetés előtt vagy után válthatsz.';
  $('fp-join').onclick = () => {
    if (profile.faction !== chosen) profile.resume = null; // új frakció: a saját anyahajójánál kezd, nem ott, ahol a régivel abbahagyta
    profile.faction = chosen; profile.factionChosen = true; saveProfile();
    dialog.close(); refreshLobby(); $('start').focus();
  };
  pick(chosen);
  keys.clear(); heldBoost=false;
  if (!dialog.open) dialog.showModal();
}
// ── Kezdőoldal: pilótaengedély ──
function refreshLobby() {
  const banner = $('event-banner'), ev = activeEvent();
  if (banner) {
    banner.hidden = !ev;
    if (ev) { banner.style.setProperty('--ev', ev.color); banner.innerHTML = '<b>'+ev.glyph+' Esemény: '+ev.name+'</b> · '+ev.text; }
  }
  const body = $('license-body'); if (!body) return;
  const f = factions[profile.faction], rank = rankInfo();
  body.replaceChildren();
  const row = (label, value, color) => {
    const line = document.createElement('div'); line.className = 'license-row';
    const l = document.createElement('span'); l.textContent = label;
    const v = document.createElement('b'); v.textContent = value; if (color) v.style.color = color;
    line.append(l, v); body.append(line);
  };
  row('Név', playerCallsign);
  row('Frakció', profile.factionChosen ? f.name : 'még nincs kiválasztva', profile.factionChosen ? f.color : '#ffd27a');
  if (profile.factionChosen) row('Vezető', f.leader + ', ' + f.title);
  row('Rang', rank.name);
  body.lastChild.lastChild.insertAdjacentHTML('afterbegin', '<span class="rank-badge">' + rankBadge(rank.index) + '</span>');
  row('Szint', pilotLevel() + '.');
  row('Hajó', models[hull]?.name || '');
  row(coinName, fmt(profile.credits) + ' G', '#ffe08a');
  row(crystalName, fmt(profile.crystals) + ' ' + crystalName, '#ff7fd0');
}

function buildSystems() {
  const dialog=$('systems');
  const content=$('system-content');
  const bar=$('weapon-slots');
  function text(parent,tag,value) {
    const node=document.createElement(tag);node.textContent=value;parent.append(node);return node;
  }
  function button(label,fn,disabled=false) {
    const node=text(content,'button',label);
    node.disabled=disabled;node.addEventListener('click',fn);return node;
  }
  // a régi lapok tartalma is keretes dobozokba kerül, mint a többi panelen (Sanyi 2026-12-25): 1 = egy doboz, 2 = alcímenként egy
  const DOBOZ={rank:2,ladder:2,titles:2,war:2,skills:1,gates:1,station:1,robot:1,pet:1,event:1,chronicle:1};
  function show(tab) {
    if (buyBatch) { batchShow = () => show(tab); return; }
    showLap(tab);
    content.dataset.lap=tab;
    if (!DOBOZ[tab]) return;
    let box=null;
    for (const n of [...content.childNodes]) {
      if (!box || DOBOZ[tab]===2 && (n.tagName==='H3' && !(box.childNodes.length===1 && box.firstChild.tagName==='H3') || tab==='ladder' && n.tagName==='P' && box.lastChild?.tagName==='OL')) { box=document.createElement('section'); box.className='ug-doboz'; content.insertBefore(box,n); }
      box.append(n);
    }
  }
  function showLap(tab) {
    refreshFormationIcons();
    content.replaceChildren();
    $('system-title').textContent={shop:'Bolt',cargo:'Raktár',craft:'Műhely',station:'Csillagtelep',faction:'Frakció',map:'Térképek',rank:'Rang',skills:'Pilótaképzés',equip:'Felszerelés',cauldron:'Csillagüst',gates:'Bónuszkapuk',test:'Teszt',war:'Háború',ladder:'Rangsor',titles:'Címek',robot:'Robotpilóta',pet:'M.I.R.A.',event:'Esemény',chronicle:'Esemény'}[tab];
    // Új panel (Sanyi, 2026-12-20): a régi fülsor helyett fejléc (frakció, cím, szint, pénzek) és a csoporton belüli alfülek; a fülek a bal oldali méhsejt menüből nyílnak
    const subGroups=[], cim=window.ugCim?.('s:'+tab); // a többi lap közös fülsora: ujgui.js (ugFulek)
    if (cim) $('system-title').textContent=cim;
    const grp=subGroups.find(g=>g.some(x=>x[0]===tab)), subs=$('system-subs');
    const fulek=grp?'':window.ugFulek?.('s:'+tab)||'';
    subs.innerHTML=fulek; subs.hidden=!grp&&!fulek;
    if (grp) for (const [key,label] of grp) {
      const t=document.createElement('button'); t.type='button'; t.textContent=label;
      if (key===tab) t.setAttribute('aria-current','page');
      t.addEventListener('click',()=>show(key)); subs.append(t);
    }
    const fac=factions[profile.faction]; dialog.style.setProperty('--fc',fac.color); $('system-fac').textContent=fac.name;
    $('system-money').innerHTML='<span class="chip lvc" title="A pilótád szintje">★ '+pilotLevel()+'. szint</span>'
      +'<span class="chip" title="Napérme"><img src="icons/erme.png" alt="">'+fmt(profile.credits)+'</span>'
      +'<span class="chip" title="'+crystalName+'"><img src="icons/csillagsziv.png" alt="">'+fmt(profile.crystals)+'</span>'
      +'<span class="chip" title="Lidércfény"><img src="items/icons/lidercfeny.png" alt="">'+fmt(profile.wisp||0)+'</span>';
    const hexKey=grp?grp[0][0]:tab;
    document.querySelectorAll('[data-system]').forEach(node=>node.classList.toggle('active-tab', node.dataset.system===hexKey));
    requestAnimationFrame(()=>window.ugFrame?.());
    if (tab === 'map') { buildSectorMap(content, text); return; }
    if (tab === 'gates') { buildGates(content, text, button, () => show('gates')); return; }
    if (tab === 'war') { buildWar(content, text, button, () => show('war')); return; }
    if (tab === 'ladder') { buildLadder(content, text, () => show('ladder')); return; }
    if (tab === 'robot') { buildRobot(content, text, () => show('robot')); return; }
    if (tab === 'titles') { buildTitles(content, text, () => show('titles')); return; }
    if (tab === 'pet') { buildPet(content, text, () => show('pet')); return; }
    if (tab === 'event' || tab === 'chronicle') { // a fő prototípus helyőrzője (Sanyi választása, 2026-12-20): tartalom még nincs
      const e = document.createElement('div'); e.className = 'ug-empty';
      e.innerHTML = 'Ide jön a mostani „Esemény” fül tartalma, ugyanebben a kártyás stílusban.<br><br>Ez a(z) „' + (tab === 'event' ? 'Havi esemény' : 'Krónika') + '” alfül.';
      content.append(e); return;
    }
    if (tab === 'cauldron') { buildCauldron(content, text, button, () => show('cauldron')); return; }
    if (tab === 'equip') { buildEquip(content, text, () => show('equip')); return; }
    if (tab === 'skills') { buildSkillTree(content, text, () => show('skills')); return; }
    // a pénzek és a frakció már a fejlécben vannak
    if (tab==='test') {
      // tesztcsomag: 1 G-ért 10 000 000 G és 10 000 000 Csillagszív, legfeljebb 100-szor
      const used = profile.testPacks || 0, left = 100 - used;
      text(content,'p','Csak teszteléshez, a kiadás előtt kikerül. Még '+left+' alkalommal veheted meg.');
      button(left>0 ? 'Tesztcsomag · 10 000 000 G + 10 000 000 '+crystalName+' · 1 G ('+left+'/100)' : 'Tesztcsomag · elfogyott (100/100)',()=>{
        if ((profile.testPacks||0)>=100 || profile.credits<1) return;
        profile.credits+=10000000-1; profile.crystals+=10000000; profile.testPacks=(profile.testPacks||0)+1; saveProfile(); hud(); notify('Tesztcsomag · +10 000 000 G és +10 000 000 '+crystalName); show(tab);
      },left<=0 || profile.credits<1);
      // az 5 prémium alakzat kipróbálása, amíg a fizetés nincs bekötve (nem kerül a tulajdonodba, eladni sem lehet)
      button(profile.formTest ? 'Prémium alakzatok próbája: BE (kattintásra kikapcsol)' : 'Prémium alakzatok próbája: KI (kattintásra bekapcsol)',()=>{ profile.formTest=!profile.formTest; if (!ownsFormation(profile.formation||'alap')) profile.formation='alap'; saveProfile(); notify(profile.formTest?'Az 5 prémium alakzat kipróbálható: Hangár → Drónok → Alakzat':'A prémium alakzatok próbája kikapcsolva'); show(tab); });
      // pilótaszint ingyen fel/le (Sanyi: teszteléshez), a tapasztalat a szint elejére áll
      { const MAXLV=98, lv=pilotLevel(), set=n=>{ n=Math.max(1,Math.min(MAXLV,n)); profile.experience=levelExperience(n); saveProfile(); hud(); notify('Pilótaszint: '+n+'.'); show(tab); };
        text(content,'h3','Pilótaszint: '+lv+'. / '+MAXLV+' (ingyen)');
        const row=document.createElement('div'); row.className='test-levels'; row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px';
        for (const [label,d] of [['−10',-10],['−1',-1],['+1',1],['+10',10]]) { const b=document.createElement('button'); b.type='button'; b.textContent=label+' szint'; b.disabled=(d<0&&lv<=1)||(d>0&&lv>=MAXLV); b.addEventListener('click',()=>set(lv+d)); row.append(b); }
        for (const n of [1,5,10,16,20,30,40,50,60,70,80,90,98]) { const b=document.createElement('button'); b.type='button'; b.textContent=n+'.'; b.disabled=lv===n; b.addEventListener('click',()=>set(n)); row.append(b); }
        content.append(row); }
      // bossok azonnal, a hajód közelében (Sanyi: teszteléshez)
      { text(content,'h3','Boss hívása most (ingyen)');
        const row=document.createElement('div'); row.className='test-levels'; row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px';
        const near=u=>{ if (!u) return; const a=Math.random()*Math.PI*2, r=u.worldBoss||u.titan?650:450; u.x=clamp(player.x+Math.cos(a)*r,120,width-120); u.y=clamp(player.y+Math.sin(a)*r,120,height-120); if (u.home) u.home={x:u.x,y:u.y}; };
        const ev=activeEvent(), list=[['Ősi Leviatán (világboss)',()=>{ if (worldBoss?.hp>0) { notify('Már kint van az Ősi Leviatán'); return worldBoss; } return worldBossSpawn(); }],['Titán',()=>titanSpawn()],['Szektorboss',()=>spawnRoamer(true)]];
        if (ev && models['ev_'+ev.key+'4']) list.push([models['ev_'+ev.key+'4'].name+' (eseményboss)',()=>{ const sp=farSpot(400), u=makeMonster('ev_'+ev.key+'4',sp.x,sp.y,sectorLevel()); u.roamBoss=true; targets.push(u); return u; }]);
        for (const [label,fn] of list) { const b=document.createElement('button'); b.type='button'; b.textContent=label; b.disabled=mode!=='play'&&mode!=='paused'&&!player;
          b.addEventListener('click',()=>{ if (!player||maps[sector]?.bossMap&&label.startsWith('Ősi')) { notify('Előbb indulj el egy szektorba'); return; } const u=fn(); near(u); if (u) notify('Megjelent a közelben: '+(u.title||models[u.type]?.name||label)); }); row.append(b); }
        content.append(row); }
      // admin hajó: megkapod, és a dizájnja váltható
      const hasAdmin = profile.ships.includes('admin');
      button(hasAdmin ? (hull==='admin' ? 'Admin hajó · ezzel repülsz' : 'Admin hajó · beszállás') : 'Admin hajó felvétele', ()=>{
        if (!profile.ships.includes('admin')) profile.ships.push('admin');
        hull='admin'; profile.hull='admin'; saveProfile(); notify('Admin hajó · sebezhetetlen'); location.reload();
      }, hasAdmin && hull==='admin');
      if (hasAdmin) {
        text(content,'p','Admin dizájn:');
        for (const [key,entry] of Object.entries(adminLooks)) button((((profile.adminLook||'patko')===key) ? '● ' : '')+entry.name, ()=>{ profile.adminLook=key; saveProfile(); portraitHull=null; show(tab); });
      }
    }
    if (tab==='shop') {
      const redraw=()=>{hud();show(tab);};
      text(content,'h3','Lőszer és rakéták');
      let grid=cardGrid(content);
      for (const [action,quantity,price] of market) {
        const item=gear.find(entry=>entry.action===action);
        itemCard(grid,{icon:action,name:item.name,qty:'×'+quantity,price,have:profile.stock[action]||0,info:itemStats(action),disabled:profile.credits<price,buy:()=>{
          if (profile.credits<price) return;
          profile.credits-=price;profile.stock[action]+=quantity;ensureSlot(action);saveProfile();redraw();
        }});
      }
      buildCpuShop(content, text, button, redraw);
      text(content,'h3','Drónok · '+drones().length+' / '+maxDrones);
      text(content,'p','A drónok a hajód körül repülnek. Mindegyikbe lézer, pajzsgenerátor vagy hajtómű tehető (Felszerelés lap). Harcban szintet lépnek (1–10), és nagyobbak, erősebbek, díszesebbek lesznek.').className='skill-tip';
      grid=cardGrid(content);
      for (const type of ['pille','lampas']) { const t=droneTypes[type], price=type==='pille'?t.price:0, crystals=type==='lampas'?lampasPrice():0;
        itemCard(grid,{icon:droneIcon(type),name:t.name+' drón',have:drones().filter(d=>d.type===type).length,price,crystals,info:[['Helyek',t.slots+' (lézer, pajzs vagy hajtómű)'],['Szintek','1–10: tapasztalat 0 / 100 / 200 / 400 / 800 / 1600 / 3200 / 6400 / 12 800 / 25 600'],['Szintenként','+2% a beletett tárgyra, nagyobb drón'],['Korlát','típusonként 10 vehető; egyszerre legfeljebb 8 Pille vagy Lámpás repül veled']],
          disabled:!canAddDrone(type)||profile.credits<price||profile.crystals<crystals,buy:()=>{ if (!canAddDrone(type)||profile.credits<price||profile.crystals<crystals) return; profile.credits-=price; profile.crystals-=crystals; addDrone(type); saveProfile(); notify(t.name+' drón megvéve · a Felszerelés lapon töltheted fel'); redraw(); }});
      }
      for (const [skin,sk] of Object.entries(droneSkins)) { const need=drones().filter(d=>d.skin!==skin).length, cost=need*sk.crystals;
        itemCard(grid,{single:true,icon:droneIcon('lampas',4,skin),name:sk.name,have:drones().filter(d=>d.skin===skin).length+' drónon',crystals:cost||sk.crystals,info:[['Hatás',sk.text],['Ár',fmt(sk.crystals)+' '+crystalName+' drónonként'],['Vétel','az összes drónodra egyszerre']],action:'Minden drónra',
          disabled:!need||profile.crystals<cost,buy:()=>{ if (!need||profile.crystals<cost) return; profile.crystals-=cost; for (const d of drones()) d.skin=skin; saveProfile(); notify(sk.name+' minden drónon'); redraw(); }});
      }
      { const now=activeEvent(), list=seasonalEvents.filter(e=>e===now||(relics()[e.key]||0)>0);
        text(content,'h3',now?'Esemény most: '+now.name+' · '+now.relic+': '+fmt(relics()[now.key]||0):'Események');
        text(content,'p',(now?now.text+' ':'Most nincs esemény. ')+'A szörnyeiből és ládáiból ereklye esik, ezekért kapod az esemény hajóit és drónkinézetét. Az ereklyék az esemény után is megmaradnak.').className='skill-tip';
        if (!now) { const nx=seasonalEvents.map(e=>{ const d=new Date(), y=d.getFullYear(); let t=new Date(y,e.from[0]-1,e.from[1]); if (t<d) t=new Date(y+1,e.from[0]-1,e.from[1]); return [t,e]; }).sort((a,b)=>a[0]-b[0])[0]; text(content,'p','Következő: '+nx[1].name+' · '+nx[0].toLocaleDateString('hu-HU')).className='skill-tip'; }
        grid=cardGrid(content);
        for (const e of list) { const have=relics()[e.key]||0;
          for (const v of ['a','b']) { const type='ev_'+e.key+'_'+v, m=models[type], cost=relicPrices[v], owned=profile.ships.includes(type);
            icons['evs_'+type] ||= '<image href="items/events/'+e.key+(v==='a'?'-small':'-large')+'.png" x="0" y="0" width="24" height="24"/>';
            itemCard(grid,{single:true,icon:'evs_'+type,name:m.name+' · '+(v==='a'?'kis':'nagy')+' hajó',have:owned?'megvan · a Hangárban':fmt(cost)+' '+e.relic,info:[['Esemény',e.name],['Szint',m.level+'.'],['Élet / pajzs',m.hp+' / '+m.shield],['Helyek',shipSlots(type).join(' + ')],['Ár',fmt(cost)+' '+e.relic+' (neked: '+fmt(have)+')']],
              disabled:owned||have<cost,buy:()=>{ if (owned||(relics()[e.key]||0)<cost) return; relics()[e.key]-=cost; profile.ships.push(type); saveProfile(); notify('Új hajó a Hangárban · '+m.name); redraw(); }}); }
          const lk=e.key, look=droneLooks[lk], lo=(profile.ownLooks||[]).includes(lk);
          if (look) { icons['look_'+lk] ||= '<image href="items/drones/look-'+lk+'.png" x="0" y="0" width="24" height="24"/>';
            itemCard(grid,{single:true,icon:'look_'+lk,name:look[0]+' drónkinézet',have:lo?'megvan':fmt(relicPrices.look)+' '+e.relic,info:[['Esemény',e.name],['Hatás','csak kinézet, minden drónodon'],['Ár',fmt(relicPrices.look)+' '+e.relic+' (neked: '+fmt(have)+')']],
              disabled:lo||have<relicPrices.look,buy:()=>{ if (lo||(relics()[e.key]||0)<relicPrices.look) return; relics()[e.key]-=relicPrices.look; (profile.ownLooks||=[]).push(lk); profile.droneLook=lk; if (profile.design) profile.design.drone=''; saveProfile(); notify(look[0]+' minden drónodon'); redraw(); }}); }
        }
      }
      text(content,'h3','Drónkinézetek (csak kinézet, minden drónodra)');
      grid=cardGrid(content);
      { const any=drones().length>0;
        itemCard(grid,{single:true,icon:droneIcon('pille',10),name:'Alap kinézet',have:!profile.droneLook&&!profile.droneEvent&&!profile.design?.drone?'ezt viseled':'',info:[['Hatás','visszaáll a drónok saját, szint szerinti kinézete']],
          disabled:!profile.droneLook&&!profile.droneEvent&&!profile.design?.drone,buy:()=>{ if (profile.design) profile.design.drone=''; profile.droneLook=''; profile.droneEvent=''; saveProfile(); notify('Drónok: alap kinézet'); redraw(); }});
        for (const [key,[name,ev]] of Object.entries(droneLooks)) { const owned=(profile.ownLooks||[]).includes(key), on=profile.droneLook===key&&!profile.design?.drone;
          if (!icons['look_'+key]) icons['look_'+key]='<image href="items/drones/look-'+key+'.png" x="0" y="0" width="24" height="24"/>';
          itemCard(grid,{single:true,icon:'look_'+key,name,have:on?'ezt viseled':owned?'megvan':any?'':'előbb kell egy drón',crystals:owned?undefined:droneLookPrice,info:[['Esemény',ev],['Hatás','csak kinézet, minden drónodon'],['Ár',owned?'megvan, ingyen felveheted':fmt(droneLookPrice)+' '+crystalName]],
            disabled:on||!any||(!owned&&profile.crystals<droneLookPrice),buy:()=>{ if (on||!any) return; if (!owned) { if (profile.crystals<droneLookPrice) return; profile.crystals-=droneLookPrice; (profile.ownLooks||=[]).push(key); }
              profile.droneLook=key; if (profile.design) profile.design.drone=''; saveProfile(); notify(name+' minden drónodon'); redraw(); }}); }
        for (const [key,name] of Object.entries(droneEvents)) { const owned=(profile.ownEvents||[]).includes(key); if (!owned) continue; const on=profile.droneEvent===key&&!profile.droneLook&&!profile.design?.drone;
          if (!icons['ev_'+key]) icons['ev_'+key]='<image href="items/drones/pille-10-'+key+'.png" x="0" y="0" width="24" height="24"/>';
          itemCard(grid,{single:true,icon:'ev_'+key,name:'10. szint · '+name,have:on?'ezt viseled':owned?'megvan':'',crystals:owned?undefined:droneEventPrice,info:[['Kinek','a 10. szintű drónjaidnak'],['Hatás','csak kinézet'],['Ár',owned?'megvan, ingyen felveheted':fmt(droneEventPrice)+' '+crystalName]],
            disabled:on||!any||(!owned&&profile.crystals<droneEventPrice),buy:()=>{ if (on||!any) return; if (!owned) { if (profile.crystals<droneEventPrice) return; profile.crystals-=droneEventPrice; (profile.ownEvents||=[]).push(key); }
              profile.droneEvent=key; profile.droneLook=''; if (profile.design) profile.design.drone=''; saveProfile(); notify('10. szintű drónok: '+name); redraw(); }}); }
      }
      text(content,'h3','Drónalakzatok');
      grid=cardGrid(content);
      for (const [key,f] of Object.entries(droneFormations)) { if (key==='alap'||f.premium) continue; const owned=ownsFormation(key), price=f.price||0, crystals=f.crystals||0;
        itemCard(grid,{single:true,icon:'form_'+key,name:f.name,have:owned?'megvan':f.assembly?'a Műhelyben rakható össze':'',price:f.assembly?undefined:price,crystals:f.assembly?undefined:crystals,info:[['Hatás',f.text],['Használat','a Felszerelés lapon választható, egyszerre egy'],...(f.assembly?[['Honnan','összeszerelés (Műhely)']]:[])],
          disabled:owned||f.assembly||profile.credits<price||profile.crystals<crystals,buy:f.assembly?undefined:()=>{ if (owned||profile.credits<price||profile.crystals<crystals) return; profile.credits-=price; profile.crystals-=crystals; profile.formations={...profile.formations,[key]:true}; saveProfile(); notify(f.name+' alakzat megvéve'); redraw(); }});
      }
      // Sanyi 2026-12-24: összesen 6 rakétavető van (I–VI, színenként egy), a 3 prémium külön a Ft-os lapon
      text(content,'h3','Rakétavetők (a római szám a fokozat)');
      grid=cardGrid(content);
      for (const [level,f] of launcherRow) { const l=launchers[level], name=launcherName(level,f);
        const price=Math.round((l.price||0)*tierPrice[f-1]), crystals=Math.round((l.crystals||0)*tierPrice[f-1]);
        const mine=profile.launcher===level&&launcherTier()===f, spare=(profile.spareLaunchers||[]).some(([a,c])=>a===level&&(c||1)===f), off=mine||profile.credits<price||profile.crystals<crystals;
        itemCard(grid,{single:true,tier:f,icon:'launcher'+level+(f>1?'_f'+f:''),name,price:price||undefined,crystals:crystals||undefined,have:mine?'felszerelve':spare?'tartalékban':'',
          info:[['Fokozat',f+'. · '+tierNames[f-1]],['Egyszerre',l.size+' rakéta'],['Töltés',(level===1?'5':'4')+' mp'],['Rakétasebzés',f>1?'+'+Math.round((tierMult[f-1]-1)*100)+'%':'alap'],['Mit lő','sorozatrakétákat'],['A régi','a tartalékba kerül, eladható 75%-ért'],['Most',profile.launcher?launcherName(profile.launcher,launcherTier()):'nincs']],
          disabled:off,buy:()=>{ if (off) return; profile.credits-=price; profile.crystals-=crystals; swapLauncher(level,f); saveProfile(); notify(name+' felszerelve'); redraw(); }});
      }
      // a tartalék rakétavetők a Raktárban vannak, a Boltban nem (Sanyi 2026-12-25)
      text(content,'h3','Lézerek (a szín a fokozat)');
      grid=cardGrid(content);
      const equipCard=item=>itemCard(grid,{icon:'eq_'+item.key,name:item.name,price:item.price||0,crystals:item.crystals||0,have:profile.items[item.key]||0,info:[['Fokozat',itemTier(item)+'. · '+tierNames[itemTier(item)-1]],...itemStats(item.key)],disabled:profile.credits<(item.price||0)||profile.crystals<(item.crystals||0),buy:()=>{notify(buyEquip(item));redraw();},
        ...(freeItems(item.key)>0?{sell:()=>{notify(sellEquip(item));redraw();},sellText:sellText(item.price,item.crystals)}:{})});
      for (const item of equipItems.filter(e=>e.kind==='laser'&&!e.prem).sort((a,b)=>((a.key==='medlaser'?9:laserTier[a.key])||0)-((b.key==='medlaser'?9:laserTier[b.key])||0))) equipCard(item);
      text(content,'h3','Generátorok (a római szám a fokozat)');
      grid=cardGrid(content);
      for (const item of equipItems.filter(e=>e.kind==='gen'&&!e.prem)) equipCard(item);
      armorShop(content,text,cardGrid,redraw);
      holdShop(content,text,cardGrid,redraw);
      text(content,'h3','Kristálybolt');
      text(content,'p',crystalName+': ritka fizetőeszköz. Ellenfelek lelövéséért, ládákból, szintlépésért és előléptetésért jár.');
      grid=cardGrid(content);
      for (const [item,quantity,price,label] of crystalMarket) {
        const have=item==='xenit'?profile.xenit:item.endsWith('Key')?(profile.keys[item]||0):(profile.stock[item]||0);
        itemCard(grid,{icon:item.endsWith('Key')?'key':item,name:label,qty:'×'+quantity,crystals:price,have,info:itemStats(item),disabled:profile.crystals<price,buy:()=>{
          if (profile.crystals<price) return;
          profile.crystals-=price;
          if (item==='xenit') profile.xenit+=quantity; else if (item.endsWith('Key')) profile.keys[item]=(profile.keys[item]||0)+quantity; else { profile.stock[item]+=quantity; ensureSlot(item); }
          saveProfile();redraw();
        }});
      }
      text(content,'h3','Xenorit-palackok (az Ugrómodul üzemanyaga)');
      grid=cardGrid(content);
      for (const [n,price] of XENO.packs) itemCard(grid,{icon:'xpack'+n,name:'Xenorit-rekesz '+romanN[n],qty:'×'+n,crystals:price,have:profile.xvial||0,info:[['Tartalom',n+' '+xvialName],['Mire jó','1 palack = 1 ugrás az Ugrómodullal'],['Olcsóbban','szilánkból, a bánya-pályák finomítójában']],disabled:profile.crystals<price,buy:()=>{
        if (profile.crystals<price) return; profile.crystals-=price; profile.xvial=(profile.xvial||0)+n; saveProfile(); notify('+'+n+' '+xvialName); redraw();
      }});
    }
    if (tab==='cargo') {
      petUnload();
      text(content,'h3','Ércek · raktér '+cargoLoad()+' / '+cargoCap()+(cargoLoad()>=cargoCap()?' · TELE':''));
      let grid=cardGrid(content);
      profile.minerals.forEach((amount,index)=>{
        const unit=orePrice(index);
        itemCard(grid,{icon:'ore'+index,name:oreNames[index],have:amount,price:Math.round(amount*unit),info:[['Fajta','érc'],['Lelőhely',oreWhere[index]],['Ár darabonként',unit.toFixed(1).replace('.',',')+' G'],['Legfeljebb',orePrices[index]*2+' G (a becsülettel nő)'],['Raktérben',amount+' db']],action:'Összes eladása',single:true,disabled:!amount,buy:()=>{
          profile.credits+=Math.round(profile.minerals[index]*orePrice(index));profile.minerals[index]=0;saveProfile();hud();show(tab);
        }});
      });
      itemCard(grid,{icon:'xenit',name:rareOre,have:profile.xenit,info:[['Fajta','ritka érc'],['Honnan','ellenséges nehézhajókból és ládákból, főleg a Vörös Határban'],['Mire jó','Nexalit finomításához']]});
      itemCard(grid,{icon:'xshard',name:xshardName,have:profile.xshard||0,info:[['Fajta','ritka szilánk'],['Honnan','a Leviatán-mélységben szabadon lebeg, ládákban is akad'],['Mire jó','Finomító a bánya-pályákon: '+XENO.perVial+' szilánk = 1 palack'],['Raktér','nem foglal helyet']]});
      itemCard(grid,{icon:'xvial',name:xvialName,have:profile.xvial||0,info:[['Mire jó','az Ugrómodul üzemanyaga: 1 palack = 1 ugrás bármelyik pályára'],['Honnan','Finomító a bánya-pályákon, Bolt']]});
      itemCard(grid,{icon:'wisp',name:wispName,have:profile.wisp||0,info:[['Mi ez','üvegcsébe zárt szikra egy haldokló csillag szívéből'],['Honnan','mindenhol: szörnyekből, roncsládákból, szabadon lebegve'],['Mire jó','a Csillagüstbe kell'],['Raktér','nem foglal helyet']]});
      text(content,'h3','Finomított anyagok');
      grid=cardGrid(content);
      itemCard(grid,{icon:'dust',name:dustName,have:profile.dust,info:[['Honnan','főellenségekből, nehéz drónokból és a Törmelékövi ládákból'],['Mire jó','Solarium és javító gyártása']]});
      for (const [k,n] of Object.entries(materialNames)) itemCard(grid,{icon:k,name:n,have:profile[k]||0,info:[['Fajta','finomított anyag'],['Készül',refineRecipes.find(r=>r.key===k)?.need||''],['Mire jó',k==='alloy'||k==='glowstone'?'lőszergyártás, I. fokú fejlesztés':k==='hardAlloy'?'II. fokú fejlesztés, Solarium':'III. fokú fejlesztés']]});
      itemCard(grid,{icon:'crystals',name:crystalName,have:profile.crystals,info:[['Fajta','ritka fizetőeszköz'],['Honnan','lelövésekből, ládákból, szintlépésért, előléptetésért']]});
      buildMatsCargo(content, text);
      text(content,'h3','Felvett ládák · '+profile.boxes);
      if (!profile.rewards.length) text(content,'p','Közelíts a borostyánszínű ládákhoz a begyűjtéshez.');
      profile.rewards.forEach(reward=>text(content,'p',reward));
    }
    if (tab==='craft') {
      buildRefineGuide(content);
      text(content,'h3','Finomítás');
      let grid=cardGrid(content);
      for (const r of refineRecipes) recipeCard(grid, r, r.key, ()=>{ profile[r.key]++; }, ()=>show(tab));
      text(content,'h3','Hadianyag-gyártás');
      grid=cardGrid(content);
      for (const r of munitionRecipes) recipeCard(grid, r, r.stockKey, ()=>{ profile.stock[r.stockKey]+=r.yieldAmount; ensureSlot(r.stockKey); refreshSlots?.(); }, ()=>show(tab));
      buildAssembly(content, text, button, () => show(tab));
      // a közös Lézererősítés / Pajzsbővítés helyett darabonkénti fejlesztés van (Műhely › Fejlesztés, Sanyi 2026-12-20)
    }
    if (tab==='station') buildStation(content, text, button, ()=>show(tab));
    if (tab==='rank') {
      const rank=rankInfo(), points=rankPoints(), level=pilotLevel();
      const bar=(value,max)=>{const node=document.createElement('progress');node.max=max;node.value=value;node.className='rank-bar';content.append(node);};
      const title=text(content,'h3',rank.name+' · '+level+'. szint');title.className='rank-title'+(rank.traitor?' traitor':'');
      title.insertAdjacentHTML('afterbegin','<span class="rank-badge big">'+rankBadge(rank.index)+'</span>');
      text(content,'p','Tapasztalat: '+fmt(profile.experience)+' / '+fmt(levelExperience(level+1))+' (következő szint)');
      bar(profile.experience-levelExperience(level),levelExperience(level+1)-levelExperience(level));
      if (rank.traitor) text(content,'p','Áruló vagy: a saját frakciód is rád lő. Szerezz becsületet: ellenséges pilóta +50, nehézhajó +100, szörny +1. '+traitorHonor+' fölé kell jutnod.');
      else if (rank.next) {
        text(content,'p','Rangpont: '+fmt(points)+' / '+fmt(rank.next[1])+' · következő rang: '+rank.next[0]);
        bar(points-ranks[rank.index][1],rank.next[1]-ranks[rank.index][1]);
      } else text(content,'p','Rangpont: '+fmt(points)+' · elérted a legmagasabb rangot.');
      text(content,'p','Becsület: '+fmt(profile.honor)+' · Csatapont: '+fmt(profile.battle||0)+' · Lelőtt ellenséges pilóták: '+profile.pilotKills+' · Lelőtt saját frakcióbeliek: '+profile.allyKills);
      if (aiTop) { const sor=text(content,'p',' '+(aiTop.p?'A galaxis elsője most '+aiTop.p.name+' ('+factions[aiTop.p.faction].name+')':'Te vagy a galaxis elsője')+' · itt vezet: '+aiTop.hol.join(', '));sor.className='napor-sor';sor.insertAdjacentHTML('afterbegin','<span class="rank-badge">'+sunBadge()+'</span>'); }
      text(content,'h3','Ranglétra');
      const ladder=document.createElement('ol');ladder.className='rank-ladder';
      ranks.forEach(([name,need,insignia],i)=>{
        const item=text(ladder,'li','');
        text(item,'span','').innerHTML=rankBadge(i);text(item,'b',name);text(item,'small',fmt(need)+' rangpont');
        if (i===rank.index) {item.className='current';item.setAttribute('aria-current','true');}
      });
      content.append(ladder);
      text(content,'h3','Frakciórangok');
      const frak=ownFrak(), fl=document.createElement('ol');fl.className='rank-ladder';
      frakNevek[profile.faction].forEach((name,i)=>{ const item=text(fl,'li','');
        text(item,'span','').innerHTML=frakBadge(profile.faction,i+1);text(item,'b',name);text(item,'small',i<2?fmt(frakPont[i])+' rangpont':'a frakció elsőjéé, '+fmt(frakPont[0])+' rangponttól');
        if (i+1===frak) {item.className='current';item.setAttribute('aria-current','true');} });
      content.append(fl);
      text(content,'h3','Miből mennyi pont jár?');
      const table=document.createElement('table');table.className='rank-points';
      table.innerHTML='<tr><th>Kit lősz le?</th><th>Tapasztalat</th><th>Becsület</th><th>Csatapont</th></tr>'+[['Szörny','+100','+1','+1'],['Nehéz szörny','+250','+3','+3'],['Főellenség','+250','+3','+25'],['Ellenséges pilóta','+150','+50','+10'],['Ellenséges nehézhajó','+300','+100','+20'],['Semleges Teherhordó','+100','−50','+1'],['Saját társ','0','−200','0']].map(r=>'<tr>'+r.map(c=>'<td'+(c[0]==='−'?' class="minus"':'')+'>'+c+'</td>').join('')+'</tr>').join('');
      content.append(table);
      text(content,'p','Rangpont = tapasztalat ÷ 100 + becsület ÷ 10 + csatapont. Vezérért és ritka ellenfélért több csatapont jár, a készségek és a drónalakzatok növelhetik a pontokat. '+traitorHonor+' becsületnél áruló leszel, és a saját flottád is rád lő. A frakciórang a rendes rangod mellé jár.').className='rank-note';
    }
    if (tab==='faction') {
      text(content,'p','Válassz flottát a bevetéshez. Saját flottád hajói csak válaszul tüzelnek rád. A rakétát vagy a lézert külön kell indítanod, ha egy szövetségesre céloztál.');
      factions.forEach((faction,index)=>{
        const badge=button(faction.letter+' · '+faction.name,()=>{
          profile.faction=index;
          profile.factionChosen=true;
          saveProfile();
          dialog.close();
          $('start').focus();
        }, !['intro','over'].includes(mode) || (profile.factionChosen && profile.faction===index));
        badge.style.borderColor=faction.color;
      });
    }
  }
  paintIcons();
  slotNodes=Array.from({length:22},(_,index)=>{
    const node=text(bar,'button','');
    text(node,'kbd',slotKey(index));text(node,'i','');text(node,'strong','');text(node,'small','');text(node,'span','').className='cd';
    node.addEventListener('click',event=>{
      const action = slotAction(index);
      weaponAction(action);
    });
    return node;
  });
  window.gameShow = show; // a fő prototípus paneljei (proto-adat.js) innen olvassák ki a Bolt és a Raktár valódi kártyáit
  window.gameOpen = tab => {
    show(tab);
    if (!dialog.open) {keys.clear();heldBoost=false;dialog.show();} // nem modális: a méhsejt menü nyitott panel mellett is kattintható
  };
  document.querySelectorAll('[data-system]').forEach(node=>node.addEventListener('click',()=>window.gameOpen(node.dataset.system)));
  $('system-close').addEventListener('click',()=>dialog.close());
  addEventListener('keydown',event=>{ if (event.key==='Escape' && dialog.open) { event.preventDefault(); event.stopImmediatePropagation(); dialog.close(); } },true);
  dialog.addEventListener('close',()=>{document.querySelectorAll('[data-system]').forEach(node=>node.classList.remove('active-tab'));window.ugFrame?.();});
  refreshSlots();
}
