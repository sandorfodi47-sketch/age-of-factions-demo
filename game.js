'use strict';

const $ = id => document.getElementById(id);
const field = $('field');
const ctx = field.getContext('2d');
let radar = $('radar').getContext('2d'); // rajzoláskor rövid időre a nagy térképé (nagyTerkepRajz)
const tau = Math.PI * 2;
// A szektorok a régi méret négyszeresei (1800×1150 → 7200×4600)
const width = 7200;
const height = 4600;
const keys = new Set();
const portraitPhone = matchMedia('(orientation: portrait) and (any-pointer: coarse)');
const jumpRadius = 108;
// Minden pálya egy bolygó a galaxison (galaxis-adat.js). Egy kapcsolat = egy ugrókapu mindkét oldalon, abban az irányban, amerre a térképen a szomszéd van.
// ter: 0 Viharperem, 1 Zöldsodrás, 2 Parázsív, 3 Ametisztmély (Obszidián Rend), 4 Csillagszív
const maps = atlas.map(e => ({name:e.name, bossMap:!!e.boss, kint:!!e.kint, tint:e.color + '40', danger:e.danger, mineral:e.danger <= 1 ? 0 : e.danger <= 3 ? 1 : 2, look:e.look, faction:e.faction,
  ter:e.quad, szek:e.sz, lv:e.lv, hot:e.quad === 2, gates:(e.kapuk || []).map(([to, x, y]) => ({x, y, to})),
  szerep:e.szerep || '',
  base:e.home ? {x:3400, y:1000, faction:e.faction, aims:[], cool:0} : null}));
function danger() { return maps[sector]?.danger ?? 0; }
function homeSector() { const index = maps.findIndex(map => map.base && map.faction === profile.faction); return index >= 0 ? index : 0; }
const models = {
  sail: {name:'Viharszárny', role:'Járőr', hp:100, shield:60, speed:238, cadence:.145, damage:1, color:'#8bffe5',
    shape:[[24,0],[8,6],[-8,18],[-20,15],[-13,4],[-17,0],[-13,-4],[-20,-15],[-8,-18],[8,-6]]},
  swift: {name:'Fecske', role:'Felderítő', hp:76, shield:45, speed:320, cadence:.13, damage:1, color:'#75caff',
    shape:[[27,0],[3,5],[-5,12],[-21,20],[-13,8],[-19,5],[-11,0],[-19,-5],[-13,-8],[-21,-20],[-5,-12],[3,-5]]},
  forge: {name:'Bástya', role:'Nehéz cirkáló', hp:155, shield:95, speed:180, cadence:.25, damage:2, color:'#ffcb83',
    shape:[[21,0],[25,7],[12,17],[-14,17],[-23,13],[-23,5],[-15,0],[-23,-5],[-23,-13],[-14,-17],[12,-17],[25,-7]]},
  // Megvásárolható hajók a Hangárban, a hajólétra csúcsán a Titán
  hawk: {name:'Sólyom', role:'Vadász', hp:130, shield:90, speed:285, cadence:.14, damage:1.5, color:'#9fe8ff', price:20000, level:2, canopy:'slim', parts:[[[[-2,16],[10,16],[10,19],[-2,19]],'a'],[[[-2,-16],[10,-16],[10,-19],[-2,-19]],'a']],
    shape:[[26,0],[14,3],[4,4],[-4,18],[-10,20],[-8,5],[-18,4],[-16,0],[-18,-4],[-8,-5],[-10,-20],[-4,-18],[4,-4],[14,-3]]},
  rover: {name:'Vándor', role:'Többcélú', hp:175, shield:120, speed:250, cadence:.15, damage:1.5, color:'#b6f59a', price:50000, level:3, canopy:'slim',
    shape:[[32,0],[16,3],[2,5],[-10,16],[-16,16],[-12,5],[-22,4],[-20,0],[-22,-4],[-12,-5],[-16,-16],[-10,-16],[2,-5],[16,-3]]},
  wasp: {name:'Darázs', role:'Gyors támadó', hp:145, shield:110, speed:330, cadence:.12, damage:2, color:'#ffe36b', price:97500, level:4, canopy:'slim', parts:[[[[-18,3],[-26,3],[-26,-3],[-18,-3]],'a']],
    shape:[[30,0],[20,4],[-6,6],[-10,12],[-18,12],[-16,6],[-24,5],[-24,-5],[-16,-6],[-18,-12],[-10,-12],[-6,-6],[20,-4]]},
  maul: {name:'Pöröly', role:'Nehéz harci hajó', hp:235, shield:150, speed:205, cadence:.2, damage:2.5, color:'#ff9f6b', price:142500, level:5, size:1.1, canopy:'slim', parts:[[[[2,14],[-16,15],[-16,19],[2,18]],'a'],[[[2,-14],[-16,-15],[-16,-19],[2,-18]],'a']],
    shape:[[22,-6],[24,0],[22,6],[10,8],[6,18],[-16,20],[-22,14],[-14,8],[-22,4],[-22,-4],[-14,-8],[-22,-14],[-16,-20],[6,-18],[10,-8]]},
  raven: {name:'Hollószárny', role:'Elit vadász', hp:205, shield:185, speed:300, cadence:.13, damage:2.5, color:'#c8a6ff', price:0, crystals:7500, level:6, size:1.1, canopy:'slim',
    shape:[[28,0],[12,6],[6,6],[0,14],[-8,14],[-6,6],[-20,8],[-16,0],[-20,-8],[-6,-6],[-8,-14],[0,-14],[6,-6],[12,-6]]},
  colossus: {name:'Kolosszus', role:'Ostromhajó', hp:330, shield:205, speed:195, cadence:.19, damage:3, color:'#ff7f9e', price:0, crystals:15000, level:7, size:1.25, canopy:'slim', parts:[[[[26,-8],[14,-8],[14,-6],[26,-6]],'a'],[[[26,8],[14,8],[14,6],[26,6]],'a']],
    shape:[[28,-7],[12,-4],[12,4],[28,7],[24,10],[4,10],[-2,20],[-12,20],[-10,9],[-22,6],[-22,-6],[-10,-9],[-12,-20],[-2,-20],[4,-10],[24,-10]]},
  titan: {name:'Titán', role:'Csatahajó, a flotta zászlóshajója', hp:400, shield:270, speed:240, cadence:.15, damage:3.5, color:'#7dffcf', price:0, crystals:25000, level:8, size:1.4, canopy:'slim', parts:[[[[12,20],[4,14],[6,12],[14,18]],'a'],[[[12,-20],[4,-14],[6,-12],[14,-18]],'a']],
    shape:[[30,0],[18,4],[8,6],[16,20],[10,26],[-6,14],[-14,10],[-26,12],[-22,0],[-26,-12],[-14,-10],[-6,-14],[10,-26],[16,-20],[8,-6],[18,-4]]},
  // Különleges hajók (DarkOrbit-minta: darkorbitwiki.com/ships, saját nevekkel). Q: képesség
  needle2: {name:'Nyíl', role:'Villámgyors vadász', hp:253, shield:216, speed:303, cadence:0.12, damage:3.75, color:'#7fe9ff', price:0, crystals:20000, level:8, size:1.05, canopy:'slim', parts:[[[[-8,8],[-18,8],[-18,12],[-8,12]],'a'],[[[-8,-8],[-18,-8],[-18,-12],[-8,-12]],'a']],
    shape:[[34,0],[10,3],[-6,4],[-10,10],[-18,10],[-16,4],[-24,3],[-24,-3],[-16,-4],[-18,-10],[-10,-10],[-6,-4],[10,-3]]},
  guardian: {name:'Oltalom', role:'Támogató, gyógyító', hp:421, shield:270, speed:246, cadence:0.15, damage:2.75, color:'#8dffb0', price:0, crystals:30000, level:9, size:1.25, ability:{name:'Javítóköd', desc:'Visszatölti a páncél felét és a pajzsot', kind:'repair', value:0.5, time:0, cool:30}, canopy:'slim', parts:[[[[-2,20],[-8,22],[-10,12],[-6,12]],'a'],[[[-2,-20],[-8,-22],[-10,-12],[-6,-12]],'a']],
    shape:[[28,0],[14,3],[0,4],[-4,10],[-2,22],[-10,24],[-14,10],[-22,5],[-20,0],[-22,-5],[-14,-10],[-10,-24],[-2,-22],[-4,-10],[0,-4],[14,-3]]},
  wall: {name:'Pajzsfal', role:'Erődhajó', hp:730, shield:360, speed:197, cadence:0.2, damage:2.25, color:'#9fb4ff', price:0, crystals:40000, level:11, size:1.5, ability:{name:'Megerősítés', desc:'8 mp-ig 80%-kal kevesebb sebzés, de lassabb', kind:'fortify', value:0.8, time:8, cool:40}, canopy:'slim', parts:[[[[10,-6],[18,-6],[18,6],[10,6]],'a']],
    shape:[[22,-10],[26,-4],[26,4],[22,10],[14,12],[16,20],[4,18],[-4,24],[-16,20],[-24,12],[-20,0],[-24,-12],[-16,-20],[-4,-24],[4,-18],[16,-20],[14,-12]]},
  shade: {name:'Árnyék', role:'Lopakodó felderítő', hp:225, shield:216, speed:303, cadence:0.13, damage:1.75, color:'#b9a3ff', price:0, crystals:30000, level:9, size:1.05, ability:{name:'Álcázás', desc:'6 mp-ig a lövések átsuhannak rajtad', kind:'cloak', value:1, time:6, cool:35}, canopy:'slim',
    shape:[[36,0],[12,2],[-2,3],[-12,14],[-16,14],[-12,3],[-22,2],[-22,-2],[-12,-3],[-16,-14],[-12,-14],[-2,-3],[12,-2]]},
  fury: {name:'Őrjöngő', role:'Közelharci romboló', hp:562, shield:288, speed:238, cadence:0.15, damage:1.75, color:'#ff6f5f', price:0, crystals:35000, level:10, size:1.3, ability:{name:'Tombolás', desc:'8 mp-ig 60%-kal erősebb lézer', kind:'rage', value:0.6, time:8, cool:30}, canopy:'slim', parts:[[[[8,8],[-10,14],[-12,11],[6,6]],'a'],[[[8,-8],[-10,-14],[-12,-11],[6,-6]],'a']],
    shape:[[26,0],[14,10],[0,16],[-16,18],[-24,10],[-20,0],[-24,-10],[-16,-18],[0,-16],[14,-10]]},
  fang: {name:'Méregfog', role:'Sorvasztó vadász', hp:400, shield:270, speed:246, cadence:0.15, damage:3.5, color:'#a7ff5a', price:0, crystals:45000, level:12, size:1.3, ability:{name:'Méregfelhő', desc:'A kijelölt célpont 6 mp-ig folyamatosan sérül', kind:'burn', value:2, time:6, cool:25}, canopy:'slim', parts:[[[[20,19],[10,20],[12,16]],'a'],[[[20,-19],[10,-20],[12,-16]],'a']],
    shape:[[24,0],[10,4],[14,14],[22,20],[8,22],[-6,10],[-20,8],[-14,0],[-20,-8],[-6,-10],[8,-22],[22,-20],[14,-14],[10,-4]]},
  anchor: {name:'Horgony', role:'Gravitációs csatahajó', hp:449, shield:288, speed:246, cadence:0.15, damage:3.5, color:'#5fd0ff', price:0, crystals:45000, level:12, size:1.35, ability:{name:'Gravitációs horgony', desc:'3 mp dermesztés, utána a hajód követi', kind:'freeze', value:1, time:3, cool:30}, canopy:'slim', parts:[[[[-4,11],[-22,11],[-22,14],[-4,14]],'a'],[[[-4,-11],[-22,-11],[-22,-14],[-4,-14]],'a']],
    shape:[[28,0],[14,4],[4,6],[6,12],[-4,16],[-24,14],[-22,8],[-14,6],[-20,0],[-14,-6],[-22,-8],[-24,-14],[-4,-16],[6,-12],[4,-6],[14,-4]]},
  spinner: {name:'Pörgető', role:'Gyorstüzelő ágyúhajó', hp:404, shield:270, speed:180, cadence:0.15, damage:3.25, color:'#ffb347', price:0, crystals:40000, level:11, size:1.35, ability:{name:'Sortűz', desc:'6 mp-ig kétszer olyan gyorsan lő', kind:'rapid', value:0.5, time:6, cool:30}, canopy:'slim', parts:[[[[8,14],[26,15],[26,17],[8,17]],'a'],[[[8,-14],[26,-15],[26,-17],[8,-17]],'a']],
    shape:[[24,-6],[28,-4],[28,4],[24,6],[14,8],[10,18],[-8,20],[-20,14],[-24,6],[-18,0],[-24,-6],[-20,-14],[-8,-20],[10,-18],[14,-8]]},
  gale: {name:'Szélvész', role:'Gyors portyázó', hp:281, shield:288, speed:246, cadence:0.13, damage:3, color:'#c2fff1', price:0, crystals:35000, level:10, size:1.15, ability:{name:'Hátszél', desc:'6 mp-ig 80%-kal gyorsabb', kind:'haste', value:0.8, time:6, cool:25}, canopy:'slim',
    shape:[[34,0],[14,2],[0,3],[-14,26],[-18,26],[-10,3],[-22,2],[-22,-2],[-10,-3],[-18,-26],[-14,-26],[0,-3],[14,-2]]},
  forgefire: {name:'Napkohó', role:'Tűzvihar-hajó', hp:424, shield:270, speed:246, cadence:0.15, damage:3.5, color:'#ffd23c', price:0, crystals:50000, level:13, size:1.35, ability:{name:'Napkitörés', desc:'Lángkör: minden közeli ellenfél nagyot sérül', kind:'nova', value:12, time:0, cool:30}, canopy:'slim', parts:[[[[4,5],[-12,20],[-15,19],[-2,4]],'a'],[[[4,-5],[-12,-20],[-15,-19],[-2,-4]],'a']],
    shape:[[30,0],[8,6],[-14,24],[-20,22],[-16,8],[-22,0],[-16,-8],[-20,-22],[-14,-24],[8,-6]]},
  prism: {name:'Prizma', role:'Pajzsmester', hp:400, shield:320, speed:246, cadence:0.15, damage:3.5, color:'#f2e8ff', price:0, crystals:50000, level:13, size:1.35, ability:{name:'Prizmapajzs', desc:'Teli pajzs és 6 mp-ig fele sebzés', kind:'barrier', value:0.5, time:6, cool:35}, canopy:'slim', parts:[[[[30,5],[16,5],[16,7],[30,7]],'a'],[[[30,-5],[16,-5],[16,-7],[30,-7]],'a']],
    shape:[[30,-6],[32,-4],[14,-3],[14,3],[32,4],[30,6],[16,8],[4,10],[-6,22],[-14,22],[-12,8],[-24,5],[-24,-5],[-12,-8],[-14,-22],[-6,-22],[4,-10],[16,-8]]},
  glutton: {name:'Falánk', role:'Elnyelő csatahajó', hp:337, shield:270, speed:230, cadence:0.15, damage:3.5, color:'#ff7fd0', price:0, crystals:50000, level:13, size:1.35, ability:{name:'Elnyelés', desc:'4 mp-ig a találatok gyógyítanak', kind:'absorb', value:1, time:4, cool:40}, canopy:'slim',
    shape:[[26,0],[12,6],[4,8],[-6,22],[-12,20],[-10,10],[-22,8],[-18,0],[-22,-8],[-10,-10],[-12,-20],[-6,-22],[4,-8],[12,-6]]},
  storm: {name:'Villám', role:'Villámláncos hajó', hp:337, shield:270, speed:271, cadence:0.15, damage:3.25, color:'#7fb6ff', price:0, crystals:55000, level:14, size:1.35, ability:{name:'Villámlánc', desc:'A három legközelebbi ellenfelet villám sújtja', kind:'chain', value:10, time:0, cool:25}, canopy:'slim', ring:[-3,0,6,22],
    shape:[[28,0],[12,4],[-4,6],[-14,10],[-22,8],[-18,0],[-22,-8],[-14,-10],[-4,-6],[12,-4]]},
  harpoon: {name:'Szigony', role:'Mesterlövész', hp:434, shield:252, speed:254, cadence:0.15, damage:3.5, color:'#ffe08a', price:0, crystals:55000, level:14, size:1.35, ability:{name:'Töltött lövés', desc:'A következő lövés ötszörös sebzés', kind:'charge', value:5, time:10, cool:20}, canopy:'slim',
    shape:[[24,0],[12,4],[14,12],[4,24],[-4,22],[-2,10],[-14,6],[-18,0],[-14,-6],[-2,-10],[-4,-22],[4,-24],[14,-12],[12,-4]]},
  admin: {name:'Admin hajó', role:'Csak a fejlesztőé · sebezhetetlen', admin:true, hp:99999, shield:99999, speed:420, cadence:0.1, damage:60, color:'#ffe14d', price:0, crystals:0, level:1, size:2.4, ability:{name:'Napkitörés', desc:'Lángkör: minden közeli ellenfél 500 sebzést kap', kind:'nova', value:500, time:0, cool:3}, shape:[[34,0],[10,28],[-34,20],[-6,0],[-34,-20],[10,-28]]},
  breaker: {name:'Pajzstörő', role:'Pajzsromboló', hp:400, shield:270, speed:246, cadence:0.15, damage:3.5, color:'#8fd8ff', price:0, crystals:60000, level:15, size:1.4, ability:{name:'Gyengítés', desc:'A kijelölt célpont 8 mp-ig dupla sebzést kap', kind:'mark', value:2, time:8, cool:30}, canopy:'slim',
    shape:[[26,0],[14,3],[20,16],[14,20],[2,6],[-10,6],[-22,20],[-26,16],[-16,3],[-22,0],[-16,-3],[-26,-16],[-22,-20],[-10,-6],[2,-6],[14,-20],[20,-16],[14,-3]]},
  // 16–60. szint: csatahajók, hordozók, szuperhordozók, csillaghordozók (saját tervek)
  vasokol: {name:"Vasököl", role:"Csatahajó, ököl orral", shipClass:"Csatahajó", hp:458, shield:304, speed:248, cadence:0.15, damage:3.59, color:'#ffb36b', price:0, crystals:64000, level:16, size:1.45, ability:{name:"Tombolás", desc:"8 mp-ig 61%-kal erősebb lézer", kind:'rage', value:0.61, time:8, cool:30},
    shape:[[26, 0], [28, 6], [24, 12], [12, 14], [8, 20], [-6, 22], [-18, 18], [-26, 10], [-22, 4], [-26, 0], [-22, -4], [-26, -10], [-18, -18], [-6, -22], [8, -20], [12, -14], [24, -12], [28, -6]]},
  dorgo2: {name:"Dübörgő", role:"Csatahajó, hármas ágyú", shipClass:"Csatahajó", hp:496, shield:328, speed:247, cadence:0.15, damage:3.68, color:'#9fd0ff', price:0, crystals:69000, level:17, size:1.45, ability:{name:"Megerősítés", desc:"8 mp-ig 80%-kal kevesebb sebzés, de lassabb", kind:'fortify', value:0.8, time:8, cool:40},
    shape:[[32, 0], [32, 2], [22, 2], [20, 6], [30, 7], [30, 9], [18, 10], [12, 16], [-10, 18], [-22, 14], [-26, 6], [-24, 0], [-26, -6], [-22, -14], [-10, -18], [12, -16], [18, -10], [30, -9], [30, -7], [20, -6], [22, -2], [32, -2]]},
  karmos: {name:"Karmos", role:"Csatahajó, előrenyúló karmok", shipClass:"Csatahajó", hp:534, shield:352, speed:245, cadence:0.15, damage:3.77, color:'#ff8f8f', price:0, crystals:74000, level:18, size:1.5, ability:{name:"Prizmapajzs", desc:"Teli pajzs és 6 mp-ig 52%-kal kevesebb sebzés", kind:'barrier', value:0.52, time:6, cool:35},
    shape:[[24, 0], [16, 4], [18, 10], [30, 14], [26, 18], [12, 18], [4, 14], [-10, 16], [-22, 12], [-20, 4], [-24, 0], [-20, -4], [-22, -12], [-10, -16], [4, -14], [12, -18], [26, -18], [30, -14], [18, -10], [16, -4]]},
  hasito: {name:"Hasító", role:"Csatahajó, penge orr", shipClass:"Csatahajó", hp:572, shield:376, speed:244, cadence:0.15, damage:3.86, color:'#c9f27a', price:0, crystals:79000, level:19, size:1.5, ability:{name:"Sortűz", desc:"6 mp-ig kétszer olyan gyorsan lő", kind:'rapid', value:0.5, time:6, cool:30},
    shape:[[34, 0], [20, 5], [8, 10], [-4, 20], [-12, 22], [-14, 14], [-22, 10], [-24, 4], [-22, 0], [-24, -4], [-22, -10], [-14, -14], [-12, -22], [-4, -20], [8, -10], [20, -5]]},
  ostrom: {name:"Ostromtorony", role:"Csatahajó, középső lövegtorony", shipClass:"Csatahajó", hp:610, shield:400, speed:242, cadence:0.15, damage:3.95, color:'#ffd36b', price:0, crystals:84000, level:20, size:1.5, ability:{name:"Napkitörés", desc:"Lángkör: minden közeli ellenfél 16 sebzést kap", kind:'nova', value:16, time:0, cool:30},
    shape:[[28, 0], [26, 8], [16, 12], [8, 18], [-10, 18], [-20, 14], [-26, 8], [-24, 0], [-26, -8], [-20, -14], [-10, -18], [8, -18], [16, -12], [26, -8]]},
  vashegy: {name:"Vashegy", role:"Csatahajó, réteges páncél", shipClass:"Csatahajó", hp:648, shield:424, speed:240, cadence:0.15, damage:4.04, color:'#b7c3d6', price:0, crystals:90000, level:21, size:1.55, ability:{name:"Villámlánc", desc:"A három legközelebbi ellenfelet 14 sebzésű villám sújtja", kind:'chain', value:14, time:0, cool:25},
    shape:[[22, 0], [24, 10], [16, 18], [2, 24], [-14, 24], [-24, 16], [-28, 6], [-26, 0], [-28, -6], [-24, -16], [-14, -24], [2, -24], [16, -18], [24, -10]]},
  penge: {name:"Pengeszárny", role:"Csatahajó, előrecsapott szárnyak", shipClass:"Csatahajó", hp:686, shield:448, speed:239, cadence:0.15, damage:4.13, color:'#7fe0ff', price:0, crystals:96000, level:22, size:1.55, ability:{name:"Méregfelhő", desc:"A kijelölt célpont 6 mp-ig másodpercenként 2.9 sebzést kap", kind:'burn', value:2.9, time:6, cool:25},
    shape:[[30, 0], [18, 4], [6, 6], [14, 18], [24, 26], [16, 27], [0, 16], [-12, 12], [-24, 8], [-22, 0], [-24, -8], [-12, -12], [0, -16], [16, -27], [24, -26], [14, -18], [6, -6], [18, -4]]},
  mennydorges: {name:"Mennydörgés", role:"Csatahajó, hengeres oldalágyúk", shipClass:"Csatahajó", hp:724, shield:472, speed:237, cadence:0.15, damage:4.22, color:'#ffa04d', price:0, crystals:103000, level:23, size:1.55, ability:{name:"Gyengítés", desc:"A kijelölt célpont 8 mp-ig dupla sebzést kap", kind:'mark', value:2, time:8, cool:30},
    shape:[[28, 0], [20, 6], [18, 10], [22, 12], [22, 20], [-14, 20], [-14, 12], [-22, 10], [-26, 4], [-24, 0], [-26, -4], [-22, -10], [-14, -12], [-14, -20], [22, -20], [22, -12], [18, -10], [20, -6]]},
  vihartoro: {name:"Vihartörő", role:"Csatahajó, kettős uszony", shipClass:"Csatahajó", hp:762, shield:496, speed:236, cadence:0.15, damage:4.31, color:'#8fb8ff', price:0, crystals:110000, level:24, size:1.6, ability:{name:"Töltött lövés", desc:"A következő lövés ötszörös sebzés", kind:'charge', value:5, time:10, cool:20},
    shape:[[34, 0], [24, 3], [14, 4], [10, 12], [2, 12], [-2, 6], [-10, 8], [-16, 18], [-24, 18], [-20, 8], [-26, 4], [-24, 0], [-26, -4], [-20, -8], [-24, -18], [-16, -18], [-10, -8], [-2, -6], [2, -12], [10, -12], [14, -4], [24, -3]]},
  acelvihar: {name:"Acélvihar", role:"Csatahajó, X-alakú karok", shipClass:"Csatahajó", hp:800, shield:520, speed:234, cadence:0.15, damage:4.4, color:'#d0e4ff', price:0, crystals:118000, level:25, size:1.6, ability:{name:"Gravitációs horgony", desc:"3 mp dermesztés, utána a hajód követi", kind:'freeze', value:1, time:3, cool:30},
    shape:[[26, 0], [14, 4], [24, 16], [18, 20], [6, 10], [-6, 10], [-18, 22], [-24, 18], [-14, 4], [-24, 2], [-24, 0], [-24, -2], [-14, -4], [-24, -18], [-18, -22], [-6, -10], [6, -10], [18, -20], [24, -16], [14, -4]]},
  bosszu: {name:"Bosszúálló", role:"Csatahajó, koronás orr", shipClass:"Csatahajó", hp:838, shield:544, speed:232, cadence:0.15, damage:4.49, color:'#ff6f8f', price:0, crystals:126000, level:26, size:1.6, ability:{name:"Elnyelés", desc:"4 mp-ig a találatok gyógyítanak", kind:'absorb', value:1, time:4, cool:40},
    shape:[[30, 0], [24, 4], [30, 8], [22, 10], [28, 15], [16, 16], [10, 20], [-8, 20], [-22, 14], [-26, 6], [-24, 0], [-26, -6], [-22, -14], [-8, -20], [10, -20], [16, -16], [28, -15], [22, -10], [30, -8], [24, -4]]},
  kaptarhajo: {name:"Kaptárhajó", role:"Hordozó, hosszú leszállófedélzet", shipClass:"Hordozó", hp:876, shield:568, speed:231, cadence:0.15, damage:4.58, color:'#9dffcf', price:0, crystals:135000, level:27, size:1.65, ability:{name:"Javítóköd", desc:"Visszatölti a páncél felét és a pajzsot", kind:'repair', value:0.5, time:0, cool:30},
    shape:[[30, 0], [26, 8], [12, 10], [10, 16], [-16, 16], [-18, 10], [-26, 8], [-28, 0], [-26, -8], [-18, -10], [-16, -16], [10, -16], [12, -10], [26, -8]]},
  rajvezer: {name:"Rajvezér", role:"Hordozó, oldalsó indítókarok", shipClass:"Hordozó", hp:914, shield:592, speed:229, cadence:0.15, damage:4.67, color:'#ffcf7f', price:0, crystals:145000, level:28, size:1.65, ability:{name:"Hátszél", desc:"6 mp-ig 80%-kal gyorsabb", kind:'haste', value:0.8, time:6, cool:25},
    shape:[[30, 0], [16, 6], [10, 18], [18, 22], [14, 26], [-2, 24], [-12, 16], [-24, 12], [-28, 4], [-26, 0], [-28, -4], [-24, -12], [-12, -16], [-2, -24], [14, -26], [18, -22], [10, -18], [16, -6]]},
  feszek: {name:"Fészek", role:"Hordozó, kerek dokkgyűrű", shipClass:"Hordozó", hp:952, shield:616, speed:228, cadence:0.15, damage:4.76, color:'#7fd7ff', price:0, crystals:155000, level:29, size:1.65, ability:{name:"Álcázás", desc:"6 mp-ig a lövések átsuhannak rajtad", kind:'cloak', value:1, time:6, cool:35},
    shape:[[30, 0], [22, 4], [14, 6], [10, 14], [0, 18], [-10, 16], [-16, 10], [-26, 6], [-26, 0], [-26, -6], [-16, -10], [-10, -16], [0, -18], [10, -14], [14, -6], [22, -4]]},
  csillagfeszek: {name:"Csillagfészek", role:"Hordozó, ikertestű", shipClass:"Hordozó", hp:990, shield:640, speed:226, cadence:0.15, damage:4.85, color:'#c7a6ff', price:0, crystals:166000, level:30, size:1.7, ability:{name:"Tombolás", desc:"8 mp-ig 75%-kal erősebb lézer", kind:'rage', value:0.75, time:8, cool:30},
    shape:[[14, 0], [16, 4], [32, 6], [32, 12], [20, 14], [-20, 14], [-26, 12], [-26, 4], [-10, 3], [-10, 0], [-10, -3], [-26, -4], [-26, -12], [-20, -14], [20, -14], [32, -12], [32, -6], [16, -4]]},
  gyujto: {name:"Gyűjtő", role:"Hordozó, széles merítőorr", shipClass:"Hordozó", hp:1028, shield:664, speed:224, cadence:0.15, damage:4.94, color:'#a6ff8f', price:0, crystals:177000, level:31, size:1.7, ability:{name:"Megerősítés", desc:"8 mp-ig 83%-kal kevesebb sebzés, de lassabb", kind:'fortify', value:0.83, time:8, cool:40},
    shape:[[18, 0], [28, 10], [26, 16], [12, 16], [6, 20], [-14, 20], [-24, 12], [-26, 4], [-24, 0], [-26, -4], [-24, -12], [-14, -20], [6, -20], [12, -16], [26, -16], [28, -10]]},
  pasztor: {name:"Pásztor", role:"Hordozó, sarló szárnyak", shipClass:"Hordozó", hp:1066, shield:688, speed:223, cadence:0.15, damage:5.03, color:'#ffe08a', price:0, crystals:190000, level:32, size:1.7, ability:{name:"Prizmapajzs", desc:"Teli pajzs és 6 mp-ig 60%-kal kevesebb sebzés", kind:'barrier', value:0.6, time:6, cool:35},
    shape:[[32, 0], [20, 4], [6, 8], [-2, 18], [-16, 26], [-20, 22], [-12, 12], [-26, 6], [-26, 0], [-26, -6], [-12, -12], [-20, -22], [-16, -26], [-2, -18], [6, -8], [20, -4]]},
  ortorony: {name:"Őrtorony", role:"Hordozó, lövegtornyok sora", shipClass:"Hordozó", hp:1104, shield:712, speed:221, cadence:0.15, damage:5.12, color:'#8fffe8', price:0, crystals:203000, level:33, size:1.75, ability:{name:"Sortűz", desc:"6 mp-ig kétszer olyan gyorsan lő", kind:'rapid', value:0.5, time:6, cool:30},
    shape:[[28, 0], [24, 6], [16, 8], [16, 14], [-20, 14], [-22, 8], [-28, 6], [-28, 0], [-28, -6], [-22, -8], [-20, -14], [16, -14], [16, -8], [24, -6]]},
  kristalykaptar: {name:"Kristálykaptár", role:"Különleges hordozó, élő kristály", shipClass:"Hordozó", hp:1142, shield:736, speed:220, cadence:0.15, damage:5.21, color:'#ff6fe0', price:0, crystals:217000, level:34, size:1.75, ability:{name:"Napkitörés", desc:"Lángkör: minden közeli ellenfél 27 sebzést kap", kind:'nova', value:27, time:0, cool:30},
    shape:[[24, 0], [26, 6], [18, 8], [22, 16], [12, 16], [10, 24], [2, 18], [-6, 24], [-10, 16], [-20, 18], [-16, 8], [-26, 6], [-22, 0], [-26, -6], [-16, -8], [-20, -18], [-10, -16], [-6, -24], [2, -18], [10, -24], [12, -16], [22, -16], [18, -8], [26, -6]]},
  egbolt: {name:"Égbolt", role:"Szuperhordozó, repülő szárny", shipClass:"Szuperhordozó", hp:1180, shield:760, speed:218, cadence:0.15, damage:5.3, color:'#9fd8ff', price:0, crystals:232000, level:35, size:1.85, ability:{name:"Villámlánc", desc:"A három legközelebbi ellenfelet 23 sebzésű villám sújtja", kind:'chain', value:23, time:0, cool:25},
    shape:[[34, 0], [20, 6], [0, 14], [-14, 28], [-22, 28], [-18, 14], [-28, 8], [-28, 0], [-28, -8], [-18, -14], [-22, -28], [-14, -28], [0, -14], [20, -6]]},
  viharkiraly: {name:"Viharkirály", role:"Szuperhordozó, tüskés korona", shipClass:"Szuperhordozó", hp:1256, shield:808, speed:215, cadence:0.15, damage:5.48, color:'#b8a0ff', price:0, crystals:266000, level:37, size:1.85, ability:{name:"Méregfelhő", desc:"A kijelölt célpont 6 mp-ig másodpercenként 4.9 sebzést kap", kind:'burn', value:4.9, time:6, cool:25},
    shape:[[36, 0], [22, 4], [12, 6], [8, 14], [0, 16], [-10, 26], [-14, 18], [-20, 26], [-24, 16], [-28, 8], [-26, 0], [-28, -8], [-24, -16], [-20, -26], [-14, -18], [-10, -26], [0, -16], [8, -14], [12, -6], [22, -4]]},
  fellegvar: {name:"Fellegvár", role:"Szuperhordozó, tornyos erőd", shipClass:"Szuperhordozó", hp:1332, shield:856, speed:212, cadence:0.15, damage:5.66, color:'#d8c38a', price:0, crystals:304000, level:39, size:1.9, ability:{name:"Gyengítés", desc:"A kijelölt célpont 8 mp-ig dupla sebzést kap", kind:'mark', value:2, time:8, cool:30},
    shape:[[28, 0], [28, 6], [22, 8], [22, 16], [26, 18], [26, 24], [14, 24], [10, 20], [-14, 20], [-18, 24], [-28, 24], [-28, 16], [-24, 12], [-28, 6], [-26, 0], [-28, -6], [-24, -12], [-28, -16], [-28, -24], [-18, -24], [-14, -20], [10, -20], [14, -24], [26, -24], [26, -18], [22, -16], [22, -8], [28, -6]]},
  csillagtron: {name:"Csillagtrón", role:"Szuperhordozó, csillag alakú", shipClass:"Szuperhordozó", hp:1408, shield:904, speed:208, cadence:0.15, damage:5.84, color:'#fff09a', price:0, crystals:348000, level:41, size:1.9, ability:{name:"Töltött lövés", desc:"A következő lövés ötszörös sebzés", kind:'charge', value:5, time:10, cool:20},
    shape:[[36, 0], [14, 6], [18, 24], [6, 12], [-6, 14], [-16, 26], [-14, 10], [-28, 6], [-26, 0], [-28, -6], [-14, -10], [-16, -26], [-6, -14], [6, -12], [18, -24], [14, -6]]},
  melysegura: {name:"Mélység Ura", role:"Szuperhordozó, sötét manta", shipClass:"Szuperhordozó", hp:1446, shield:928, speed:207, cadence:0.15, damage:5.93, color:'#6f9fff', price:0, crystals:373000, level:42, size:1.95, ability:{name:"Gravitációs horgony", desc:"3 mp dermesztés, utána a hajód követi", kind:'freeze', value:1, time:3, cool:30},
    shape:[[26, 0], [22, 8], [10, 12], [2, 26], [-8, 28], [-14, 20], [-18, 12], [-28, 6], [-28, 0], [-28, -6], [-18, -12], [-14, -20], [-8, -28], [2, -26], [10, -12], [22, -8]]},
  hajnalcsillag: {name:"Hajnalcsillag", role:"Szuperhordozó, fénygyűrűs orr", shipClass:"Szuperhordozó", hp:1484, shield:952, speed:205, cadence:0.15, damage:6.02, color:'#ffc8e0', price:0, crystals:399000, level:43, size:1.95, ability:{name:"Elnyelés", desc:"4 mp-ig a találatok gyógyítanak", kind:'absorb', value:1, time:4, cool:40},
    shape:[[34, 0], [26, 4], [14, 6], [6, 14], [-8, 16], [-20, 12], [-28, 6], [-26, 0], [-28, -6], [-20, -12], [-8, -16], [6, -14], [14, -6], [26, -4]]},
  dicsoseg: {name:"Dicsőség", role:"Szuperhordozó, sasszárnyú", shipClass:"Szuperhordozó", hp:1522, shield:976, speed:204, cadence:0.15, damage:6.11, color:'#ffd75a', price:0, crystals:427000, level:44, size:2.0, ability:{name:"Javítóköd", desc:"Visszatölti a páncél felét és a pajzsot", kind:'repair', value:0.5, time:0, cool:30},
    shape:[[32, 0], [22, 4], [14, 6], [18, 12], [10, 22], [0, 30], [-6, 26], [-4, 16], [-14, 12], [-24, 14], [-28, 8], [-26, 0], [-28, -8], [-24, -14], [-14, -12], [-4, -16], [-6, -26], [0, -30], [10, -22], [18, -12], [14, -6], [22, -4]]},
  napkiraly: {name:"Napkirály", role:"Csillaghordozó, napkorong mag", shipClass:"Csillaghordozó", hp:1560, shield:1000, speed:202, cadence:0.15, damage:6.2, color:'#ffcf3f', price:0, crystals:457000, level:45, size:2.05, ability:{name:"Hátszél", desc:"6 mp-ig 80%-kal gyorsabb", kind:'haste', value:0.8, time:6, cool:25},
    shape:[[34, 0], [20, 4], [16, 14], [8, 20], [-4, 22], [-16, 18], [-24, 10], [-28, 4], [-26, 0], [-28, -4], [-24, -10], [-16, -18], [-4, -22], [8, -20], [16, -14], [20, -4]]},
  oroklang: {name:"Örökláng", role:"Csillaghordozó, lángszárnyak", shipClass:"Csillaghordozó", hp:1636, shield:1048, speed:199, cadence:0.15, damage:6.38, color:'#ff8a3c', price:0, crystals:523000, level:47, size:2.05, ability:{name:"Álcázás", desc:"6 mp-ig a lövések átsuhannak rajtad", kind:'cloak', value:1, time:6, cool:35},
    shape:[[30, 0], [18, 6], [8, 10], [-2, 16], [-12, 26], [-16, 16], [-22, 22], [-24, 12], [-30, 8], [-28, 0], [-30, -8], [-24, -12], [-22, -22], [-16, -16], [-12, -26], [-2, -16], [8, -10], [18, -6]]},
  galaxistoro: {name:"Galaxistörő", role:"Csillaghordozó, két óriás ágyú", shipClass:"Csillaghordozó", hp:1712, shield:1096, speed:196, cadence:0.15, damage:6.56, color:'#ff6f6f', price:0, crystals:599000, level:49, size:2.1, ability:{name:"Tombolás", desc:"8 mp-ig 94%-kal erősebb lézer", kind:'rage', value:0.94, time:8, cool:30},
    shape:[[8, 0], [12, 4], [36, 6], [36, 12], [20, 14], [14, 20], [-12, 22], [-22, 16], [-28, 8], [-26, 0], [-28, -8], [-22, -16], [-12, -22], [14, -20], [20, -14], [36, -12], [36, -6], [12, -4]]},
  csillagkoho: {name:"Csillagkohó", role:"Csillaghordozó, izzó kohórács", shipClass:"Csillaghordozó", hp:1750, shield:1120, speed:194, cadence:0.15, damage:6.65, color:'#ffb03c', price:0, crystals:641000, level:50, size:2.1, ability:{name:"Megerősítés", desc:"8 mp-ig 87%-kal kevesebb sebzés, de lassabb", kind:'fortify', value:0.87, time:8, cool:40},
    shape:[[28, 0], [28, 8], [20, 14], [8, 18], [-14, 18], [-24, 14], [-28, 6], [-26, 0], [-28, -6], [-24, -14], [-14, -18], [8, -18], [20, -14], [28, -8]]},
  vilagveg: {name:"Világvég", role:"Csillaghordozó, sötét rettegő", shipClass:"Csillaghordozó", hp:1788, shield:1144, speed:192, cadence:0.15, damage:6.74, color:'#c06fff', price:0, crystals:685000, level:51, size:2.15, ability:{name:"Prizmapajzs", desc:"Teli pajzs és 6 mp-ig 72%-kal kevesebb sebzés", kind:'barrier', value:0.72, time:6, cool:35},
    shape:[[38, 0], [24, 6], [20, 14], [8, 16], [2, 26], [-10, 26], [-14, 16], [-26, 14], [-30, 6], [-28, 0], [-30, -6], [-26, -14], [-14, -16], [-10, -26], [2, -26], [8, -16], [20, -14], [24, -6]]},
  egipallos: {name:"Égi Pallos", role:"Csillaghordozó, kard alakú", shipClass:"Csillaghordozó", hp:1826, shield:1168, speed:191, cadence:0.15, damage:6.83, color:'#e0f0ff', price:0, crystals:733000, level:52, size:2.15, ability:{name:"Sortűz", desc:"6 mp-ig kétszer olyan gyorsan lő", kind:'rapid', value:0.5, time:6, cool:30},
    shape:[[40, 0], [14, 3], [12, 18], [6, 18], [4, 4], [-20, 5], [-24, 10], [-30, 10], [-30, 0], [-30, -10], [-24, -10], [-20, -5], [4, -4], [6, -18], [12, -18], [14, -3]]},
  ezustsarkany: {name:"Ezüstsárkány", role:"Csillaghordozó, sárkányszárnyak", shipClass:"Csillaghordozó", hp:1864, shield:1192, speed:189, cadence:0.15, damage:6.92, color:'#d6e2ee', price:0, crystals:785000, level:53, size:2.2, ability:{name:"Napkitörés", desc:"Lángkör: minden közeli ellenfél 42 sebzést kap", kind:'nova', value:42, time:0, cool:30},
    shape:[[34, 0], [24, 5], [16, 6], [14, 14], [22, 24], [10, 28], [2, 16], [-10, 12], [-22, 10], [-34, 3], [-30, 0], [-34, -3], [-22, -10], [-10, -12], [2, -16], [10, -28], [22, -24], [14, -14], [16, -6], [24, -5]]},
  ejkiralyno: {name:"Éjkirálynő", role:"Csillaghordozó, félhold", shipClass:"Csillaghordozó", hp:1902, shield:1216, speed:188, cadence:0.15, damage:7.01, color:'#a88bff', price:0, crystals:840000, level:54, size:2.2, ability:{name:"Villámlánc", desc:"A három legközelebbi ellenfelet 36 sebzésű villám sújtja", kind:'chain', value:36, time:0, cool:25},
    shape:[[30, 0], [22, 4], [10, 8], [18, 20], [30, 26], [16, 28], [2, 18], [-12, 14], [-24, 8], [-28, 0], [-24, -8], [-12, -14], [2, -18], [16, -28], [30, -26], [18, -20], [10, -8], [22, -4]]},
  vegtelen: {name:"Végtelen", role:"Csillaghordozó, ikergyűrű", shipClass:"Csillaghordozó", hp:1940, shield:1240, speed:186, cadence:0.15, damage:7.1, color:'#6fffe0', price:0, crystals:898000, level:55, size:2.25, ability:{name:"Méregfelhő", desc:"A kijelölt célpont 6 mp-ig másodpercenként 7.3 sebzést kap", kind:'burn', value:7.3, time:6, cool:25},
    shape:[[30, 0], [26, 6], [14, 8], [4, 12], [-8, 12], [-18, 8], [-28, 6], [-28, 0], [-28, -6], [-18, -8], [-8, -12], [4, -12], [14, -8], [26, -6]]},
  aranysas: {name:"Aranysas", role:"Csillaghordozó, széles sasszárny", shipClass:"Csillaghordozó", hp:1978, shield:1264, speed:184, cadence:0.15, damage:7.19, color:'#ffcc4d', price:0, crystals:961000, level:56, size:2.25, ability:{name:"Gyengítés", desc:"A kijelölt célpont 8 mp-ig dupla sebzést kap", kind:'mark', value:2, time:8, cool:30},
    shape:[[32, 0], [20, 5], [8, 8], [0, 22], [-8, 30], [-14, 26], [-12, 14], [-24, 10], [-30, 4], [-28, 0], [-30, -4], [-24, -10], [-12, -14], [-14, -26], [-8, -30], [0, -22], [8, -8], [20, -5]]},
  osfeny: {name:"Ősfény", role:"Csillaghordozó, sugárzó kristály", shipClass:"Csillaghordozó", hp:2054, shield:1312, speed:181, cadence:0.15, damage:7.37, color:'#f4f0ff', price:0, crystals:1101000, level:58, size:2.3, ability:{name:"Töltött lövés", desc:"A következő lövés ötszörös sebzés", kind:'charge', value:5, time:10, cool:20},
    shape:[[36, 0], [18, 8], [22, 20], [8, 14], [0, 28], [-8, 14], [-22, 20], [-18, 8], [-32, 4], [-30, 0], [-32, -4], [-18, -8], [-22, -20], [-8, -14], [0, -28], [8, -14], [22, -20], [18, -8]]},
  mindenseg: {name:"Mindenség", role:"Csillaghordozó, a galaxis csúcsa", shipClass:"Csillaghordozó", hp:2130, shield:1360, speed:178, cadence:0.15, damage:7.55, color:'#ffffff', price:0, crystals:1260000, level:60, size:2.4, ability:{name:"Gravitációs horgony", desc:"3 mp dermesztés, utána a hajód követi", kind:'freeze', value:1, time:3, cool:30},
    shape:[[38, 0], [30, 4], [30, 10], [20, 12], [24, 22], [12, 30], [2, 22], [-10, 22], [-20, 30], [-30, 24], [-26, 12], [-34, 6], [-32, 0], [-34, -6], [-26, -12], [-30, -24], [-20, -30], [-10, -22], [2, -22], [12, -30], [24, -22], [20, -12], [30, -10], [30, -4]]},
  needle: {name:'Tűdrón', role:'Üldöző', color:'#ff8b68', shape:[[20,0],[2,9],[-8,15],[-15,9],[-8,0],[-15,-9],[-8,-15],[2,-9]]},
  ram: {name:'Dörgő', role:'Nehéz drón', color:'#ff786f', shape:[[25,0],[12,15],[-5,20],[-19,13],[-15,0],[-19,-13],[-5,-20],[12,-15]]},
  lance: {name:'Lándzsa', role:'Távolsági drón', color:'#e5a1ff', shape:[[29,0],[11,4],[4,13],[-18,19],[-10,7],[-24,0],[-10,-7],[-18,-19],[4,-13],[11,-4]]},
  // Lények és kalózok (DarkOrbit-minta: darkorbitwiki.com/aliens, saját nevekkel). creature: lényrajz (blob, crystal, beast, cube)
  slime: {name:'Zöld Nyálka', role:'Lassú nyálkalény', color:'#7dff6b', creature:'blob', pace:.8, tough:1, reward:1, size:.9},
  blot: {name:'Páncélpaca', role:'Kemény héjú paca', color:'#ffb84d', creature:'blob', pace:.7, tough:3, reward:1, size:1.05},
  swampbeast: {name:'Mocsárdög', role:'Nehéz, lassú dög', color:'#8fae4a', creature:'beast', heavy:true, pace:.55, tough:6, reward:1, size:1.35},
  leech: {name:'Szívóka', role:'Pajzsszívó óriáspaca', color:'#c06bff', creature:'blob', heavy:true, pace:.6, tough:9, reward:1, size:1.45},
  capa: {name:'Páncélcápa', role:'Páncélozott űrragadozó', color:'#ff8a2a', creature:'beast', pace:1.15, tough:4, reward:1, size:1.3},
  whalet: {name:'Bálnafióka', role:'Az űrbálna kicsinye', color:'#6bc8ff', creature:'beast', pace:.9, tough:4, reward:1, size:1},
  spacewhale: {name:'Űrbálna', role:'Hatalmas vándordög', color:'#4f9dff', creature:'beast', heavy:true, boss:true, pace:.45, tough:14, reward:1, size:2.1},
  slimequeen: {name:'Nyálkakirálynő', role:'A nyálkák anyja', color:'#4dff88', creature:'blob', heavy:true, boss:true, pace:.4, tough:18, reward:1, size:2.2},
  crystalspider: {name:'Kristálypók', role:'Éles kristálylény', color:'#8fe8ff', creature:'crystal', pace:1.15, tough:4, reward:1, size:.95},
  crystalmother: {name:'Kristályanya', role:'Óriás kristálylény', color:'#c8f4ff', creature:'crystal', heavy:true, boss:true, pace:.4, tough:22, reward:1, size:2.1},
  hivewarden: {name:'Kaptárőr', role:'A Kockakaptár védője', color:'#ffd23c', creature:'cube', pace:1, tough:5, reward:1, size:.9},
  cubehive: {name:'Kockakaptár', role:'Ritka, óriás kaptár', color:'#ffe08a', creature:'cube', heavy:true, boss:true, pace:.2, tough:40, reward:1, size:2.4},
  marauder: {name:'Martalóc', role:'Kalóz vadász', color:'#ff5a8a', pace:1.2, tough:5, reward:1,
    shape:[[26,0],[10,5],[2,14],[-14,16],[-10,5],[-20,0],[-10,-5],[-14,-16],[2,-14],[10,-5]]},
  raider: {name:'Portyázó', role:'Kalóz rajtaütő', color:'#ff3d6b', sniper:true, pace:1.1, tough:7, reward:1, size:1.1,
    shape:[[30,0],[12,4],[4,12],[-18,18],[-12,6],[-24,0],[-12,-6],[-18,-18],[4,-12],[12,-4]]},
  plunderer: {name:'Fosztogató', role:'Kalóz cirkáló', color:'#d6335a', heavy:true, pace:.85, tough:9, reward:1, size:1.3,
    shape:[[24,-10],[28,0],[24,10],[8,16],[-16,16],[-24,6],[-24,-6],[-16,-16],[8,-16]]},
  annihilator: {name:'Megsemmisítő', role:'Kalóz csatahajó', color:'#ff2d4a', heavy:true, pace:.7, tough:12, reward:1, size:1.55,
    shape:[[28,0],[20,10],[4,14],[-2,24],[-18,20],[-26,8],[-20,0],[-26,-8],[-18,-20],[-2,-24],[4,-14],[20,-10]]},
  warlord: {name:'Kalóz Hadúr', role:'A Kalózfészek ura', color:'#ff7a2d', heavy:true, boss:true, pace:.6, tough:20, reward:1, size:1.9,
    shape:[[30,0],[22,12],[8,14],[2,26],[-16,26],[-20,12],[-30,10],[-24,0],[-30,-10],[-20,-12],[-16,-26],[2,-26],[8,-14],[22,-12]]},
  // Új ellenfelek (részletes rajz a ship-looks.js-ben): kalózok, zsoldosok, semleges teherhordó, Hamupók
  ollos: {name:'Ollós', role:'Kalóz vadász, két karommal', color:'#ff4a7a', pace:1.3, tough:4, reward:1, size:1.05},
  villa: {name:'Villa', role:'Kalóz távolsági fregatt', color:'#ff6a4a', sniper:true, pace:1.05, tough:6, reward:1, size:1.2},
  porolyfej: {name:'Pörölyfej', role:'Kalóz romboló', color:'#ff3d5a', heavy:true, pace:.8, tough:10, reward:1, size:1.45},
  erod: {name:'Erőd', role:'Kalóz csatahajó, sok löveggel', color:'#ff8a3a', heavy:true, pace:.6, tough:14, reward:1, size:1.65},
  gyurus: {name:'Gyűrűs Zsarnok', role:'Kalóz főhajó, gyűrűvel', color:'#ff2d6a', heavy:true, boss:true, pace:.5, tough:24, reward:1, size:2},
  korona: {name:'Fekete Korona', role:'A kalózok anyahajója', color:'#e0304a', heavy:true, boss:true, pace:.45, tough:30, reward:1, size:2.3},
  ikermotor: {name:'Ikermotor', role:'Zsoldos vadász', color:'#5ab8ff', pace:1.35, tough:5, reward:1, size:1},
  jegpenge: {name:'Jégpenge', role:'Zsoldos elfogó', color:'#8ae8ff', sniper:true, pace:1.4, tough:7, reward:1, size:1.05},
  teherhordo: {name:'Teherhordó', role:'Semleges kereskedő · nem támad', color:'#e8c060', trader:true, pace:.7, tough:6, reward:1, size:1.3},
  hamupok: {name:'Hamupók', role:'Gépi pók vörös szenzorszemmel', color:'#ff5a2a', creature:'spider', heavy:true, pace:1, tough:6, reward:1, size:1.3, hot:true},
  // További ellenfelek, szektoronként más-más összetételben (pace: sebességszorzó, tough: plusz élet, reward: érmeszorzó)
  gnat: {name:'Szúnyog', role:'Gyors rajdrón', color:'#ffb36b', pace:1.45, tough:-1, reward:.7, size:.8,
    shape:[[18,0],[4,5],[-4,13],[-10,5],[-6,0],[-10,-5],[-4,-13],[4,-5]]},
  scrap: {name:'Roncsfaló', role:'Páncélos gyűjtő', color:'#c9a27a', heavy:true, pace:.75, tough:3, reward:1.3, size:1.15,
    shape:[[20,-10],[24,0],[20,10],[6,18],[-14,18],[-22,8],[-22,-8],[-14,-18],[6,-18]]},
  hive: {name:'Rajanya', role:'Nehéz anyahajó', color:'#d46bff', heavy:true, boss:true, pace:.6, tough:7, reward:2.2, size:1.45,
    shape:[[24,0],[16,14],[0,20],[-16,16],[-24,6],[-18,0],[-24,-6],[-16,-16],[0,-20],[16,-14]]},
  ember: {name:'Izzó', role:'Gyors vadászdrón', color:'#ff6b4a', pace:1.3, tough:1, reward:1.1,
    shape:[[26,0],[8,6],[0,16],[-10,8],[-20,10],[-14,0],[-20,-10],[-10,-8],[0,-16],[8,-6]]},
  wraith: {name:'Kísértet', role:'Lopakodó mesterlövész', color:'#9fb7ff', sniper:true, pace:1.1, tough:1, reward:1.4,
    shape:[[30,0],[6,3],[-6,16],[-14,14],[-8,3],[-22,0],[-8,-3],[-14,-14],[-6,-16],[6,-3]]},
  ravager: {name:'Pusztító', role:'Szektorúr, ritka főellenség', color:'#ff4a6b', heavy:true, boss:true, pace:.7, tough:14, reward:4, size:1.75,
    shape:[[28,0],[20,12],[6,14],[0,24],[-14,22],[-18,10],[-28,8],[-22,0],[-28,-8],[-18,-10],[-14,-22],[0,-24],[6,-14],[20,-12]]},
  // Titánok: ritka, nagyon nehéz főellenségek, 4-5 perces csata (flight-systems.js: titanStep)
  leviathanSpawn: {name:'Leviatán-hívő', role:'A Leviatán híve · kis élet, erős lövés', color:'#5ad1ff', creature:true, pace:1.05, tough:2, reward:1, size:.9,
    shape:[[20,0],[10,6],[2,12],[-6,7],[-16,10],[-12,0],[-16,-10],[-6,-7],[2,-12],[10,-6]]},
  leviathan: {name:'Ősi Leviatán', role:'Világboss · hatalmas élet, gyenge sebzés, óriási jutalom', color:'#5ad1ff', heavy:true, boss:true, pace:.3, tough:30, reward:0, size:3.4,
    shape:[[48,0],[38,9],[24,13],[12,28],[0,21],[-12,17],[-22,33],[-32,16],[-46,10],[-58,0],[-46,-10],[-32,-16],[-22,-33],[-12,-17],[0,-21],[12,-28],[24,-13],[38,-9]]},
  ironcolossus: {name:'Vasóriás', role:'Titán · mozgó erőd, lövedékgyűrűk', color:'#ffb347', heavy:true, boss:true, titan:true, pace:.55, tough:30, reward:6, size:2.8,
    shape:[[34,0],[26,14],[14,16],[10,30],[-12,32],[-18,20],[-34,18],[-30,0],[-34,-18],[-18,-20],[-12,-32],[10,-30],[14,-16],[26,-14]]},
  ashbringer: {name:'Hamuhozó', role:'Titán · követő rakétazápor', color:'#ff5a3c', heavy:true, boss:true, titan:true, pace:.7, tough:30, reward:6, size:2.6,
    shape:[[38,0],[18,8],[6,26],[-6,34],[-14,20],[-30,22],[-22,6],[-34,0],[-22,-6],[-30,-22],[-14,-20],[-6,-34],[6,-26],[18,-8]]},
  stareater: {name:'Csillagfaló', role:'Titán · magához húz, pajzsot szív', color:'#b77bff', heavy:true, boss:true, titan:true, pace:.5, tough:30, reward:6, size:2.7,
    shape:[[36,10],[22,6],[24,20],[10,30],[-10,30],[-24,22],[-32,8],[-32,-8],[-24,-22],[-10,-30],[10,-30],[24,-20],[22,-6],[36,-10]]},
  guard: {name:'Védőr', role:'Kapuőrző rend, semleges', color:'#88ffb2', shape:[[23,0],[10,12],[-1,17],[-18,18],[-12,8],[-19,0],[-12,-8],[-18,-18],[-1,-17],[10,-12]]}
};
let hull = models[profile.hull] && profile.ships.includes(profile.hull) ? profile.hull : 'szikra', sector = 0, sectorStates = [], transit = null, guardCooldown = 0;
const galleryView = new URLSearchParams(location.search).has('hangar');
const camera = {x: 0, y: 0, scale: 1, centerX: 0, centerY: 0, follow: true};
const bg = new Image();
bg.src = 'nebula.jpg';
// 3D-s háttér; ha a böngésző nem tudja, vagy a címben ?bg=2d áll, marad a régi lapos háttér
const backdrop = new URLSearchParams(location.search).get('bg') === '2d' ? null : window.SpaceBackdrop?.init($('backdrop'));
if (!backdrop) $('backdrop')?.remove();
const random = (min, max) => min + Math.random() * (max - min);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const stars = Array.from({length: 260}, () => [Math.random(), Math.random(), random(.4, 1.65), random(.2, .8)]);
const rocks = Array.from({length: 340}, () => ({
  x: random(40, width - 40), y: random(40, height - 40), r: random(8, 39),
  angle: random(0, tau), spin: random(-.15, .15), facets: Array.from({length: 9}, () => random(.72, 1.08))
})).filter(rock => distance(rock, {x: width / 2, y: height / 2}) > 160);

let mode = 'intro';
Object.defineProperty(models, 'mira', {value:{name:'M.I.R.A.', size:.75, role:'Kísérőhajó'}, enumerable:false}); // nem hajótípus: a listákban nem jelenik meg
let viewWidth, viewHeight, player, targets, shots, drops, sparks, wave, score, ore, nextWave, selected, elapsed;
let heldBoost = false;

function reset() {
  // Sanyi: minden maradjon meg. Ahol abbahagytad (szektor, hely, élet), ott folytatod; vereség után az anyahajónál
  // másik frakció anyabázisán soha nem folytatod (frakcióváltás után a saját bázisodnál kezdesz)
  const rsMap = profile.resume && maps[profile.resume.sector];
  const rs = rsMap && !rsMap.bossMap && !rsMap.kint && !(rsMap.base && rsMap.faction !== profile.faction) ? profile.resume : null;
  sector = rs ? rs.sector : homeSector(); sectorStates = []; transit = null; guardCooldown = 0; pet.on = false;
  skill = {time:0, cool:0, kind:null, charge:false};
  player = {type:hull, x: maps[sector].base?.x ?? width / 2, y: maps[sector].base ? maps[sector].base.y + 340 : height / 2, angle: -0.5, hp: maxHp(), shield: models[hull].shield, delay: 0, cooldown: 0, boost: 0, flash: 0, destination: null};
  if (rs) { player.x = clamp(rs.x, 60, width - 60); player.y = clamp(rs.y, 60, height - 60); player.hp = Math.max(1, Math.min(maxHp(), rs.hp ?? maxHp())); player.shield = Math.max(0, Math.min(models[hull].shield, rs.shield ?? 0)); }
  centerCamera();
  targets = []; shots = []; drops = []; sparks = [];
  rocketGhosts = []; fireballs = []; repairFx.until = 0; repairFx.floats = []; // új játéknál a régi füstcsík/robbanás ne ragadjon a képen (az idő nulláról indul)
  wave = 0; score = 0; ore = 0; nextWave = .9; selected = null; elapsed = 0;
  autoFire=false;laserMode='laser';weaponDelay=0;rocketDelay=0;laserMag=laserMagSize;laserReload=0;rocketMag=rocketMagSize;mines=[];rocketReady={};playerCloak=false;gateRun=null;gateHud();
  seedSector();hud();updateGatePanel();refreshSlots();
}

// A felső pénzkijelző. A saveProfile is hívja, így minden vásárlás után azonnal csökken, nyitott ablaknál is
// csak akkor nyúl a laphoz, ha tényleg változott az érték: a feleslegesen újraírt feliratok képkockánként 2-3 ms-ba kerültek (2026-12-25)
let hudIdo = -999;
function ir(el, t) { t = String(t); if (el.textContent !== t) el.textContent = t; }
function allit(el, k, v) { if (el['_v_' + k] !== v) { el['_v_' + k] = v; el[k] = v; } }
function stil(el, k, v) { if (el['_s_' + k] !== v) { el['_s_' + k] = v; el.style[k] = v; } }
function moneyHud() {
  ir($('hud-credits'), fmt(profile.credits));
  ir($('hud-crystals'), fmt(profile.crystals || 0));
  ir($('hud-wisp'), fmt(profile.wisp || 0));
  window.ugMoney?.(); // a nyitott ablak fejléce is
}
// a galaxistérkép (galaxis.html, beágyazva) innen tudja, hol vagy; a boss-pálya a saját anyaszektorodhoz számít (onnan nyílik)
const mapSector = i => GALAXIS.szektorok[maps[i]?.szek ?? maps[homeSector()].szek];
window.galaxisHol = () => ({szektor:mapSector(sector).kod, palya:maps[sector].name});
// ugrás a térképablakból: Ugrómodul + 1 Xenorit-palack
window.galaxisUgras = {mehet:i => !!maps[i] && i !== sector && !maps[i].bossMap && !maps[i].kint, modul:() => jumperOn(), palack:() => profile.xvial || 0, ugrik:i => { if (!xenoJump(i)) return false; $('systems')?.close?.(); return true; }};
function hud() {
  configButtons();
  ir($('sector'), maps[sector].name);
  // Hol vagy: terület › szektor (szint) › bolygó
  { const w = $('hud-where'), m = maps[sector], z = mapSector(sector), t = m.name + '|' + m.szek; if (w && w.dataset.t !== t) { w.dataset.t = t; w.innerHTML = '<span class="wa-top"></span><span class="wa-map"><i>📍</i><b></b></span>';
    const top = w.querySelector('.wa-top'); if (m.bonus) top.textContent = 'Bónuszkapu'; else if (m.bossMap) top.textContent = 'Boss-pálya'; else { top.append(GALAXIS.teruletek[z.ter].nev); if (z.ter < 4) { const e = document.createElement('em'); e.textContent = '›'; top.append(e, z.nev + ' · ' + z.lv + '. szint'); } }
    w.querySelector('b').textContent = m.name; w.classList.toggle('hosszu', top.textContent.length > 34); } }
  const rank = rankInfo(), level = pilotLevel();
  const pilotLine = playerCallsign + ' · ' + rank.name;
  if ($('pilot-name').textContent !== pilotLine) {
    ir($('pilot-name'), pilotLine);
    $('hud-rank').innerHTML = rankBadge(rank.index); $('hud-rank').title = rank.name;
  }
  const faction = factions[profile.faction], badge = $('hud-faction');
  if (badge.textContent !== faction.letter) { badge.textContent = faction.letter; badge.style.color = faction.color; badge.style.borderColor = faction.color; badge.title = faction.name; }
  const low = levelExperience(level), high = levelExperience(level + 1);
  stil($('xp-fill'), 'width', Math.max(0, Math.min(100, (profile.experience - low) / (high - low) * 100)) + '%');
  const xpText = level + '. szint · ' + fmt(profile.experience - low) + ' / ' + fmt(high - low) + ' TP';
  if ($('xp-text').textContent !== xpText) ir($('xp-text'), xpText);
  ir($('honor'), fmt(profile.honor));
  moneyHud();
  allit($('hp'), 'max', maxHp());
  allit($('shield'), 'max', shieldCapacity());
  for (const name of ['hp', 'shield']) {
    allit($(name), 'value', player[name]);
    ir($(name + 'Value'), Math.ceil(player[name]) + ' / ' + Math.round($(name).max));
  }
  hudFrame();
}

// Hajópanel, célpontpanel, töltődés, koordináták
const shipPortrait = $('ship-portrait').getContext('2d'), targetPortrait = $('target-portrait').getContext('2d');
let portraitHull = null;
function drawPortrait(surface, unit, hostile) {
  const model = models[unit.type], zoom = 1.05 / (model.size || 1);
  surface.setTransform(1, 0, 0, 1, 0, 0); surface.clearRect(0, 0, 96, 64);
  surface.setTransform(zoom, 0, 0, zoom, 0, 0);
  ship({type:unit.type, x:50 / zoom, y:32 / zoom, angle:-.3, phase:unit.phase || 0}, hostile, surface);
  surface.setTransform(1, 0, 0, 1, 0, 0);
}
function drawMiraPortrait(surface, m) {
  surface.setTransform(1, 0, 0, 1, 0, 0); surface.clearRect(0, 0, 96, 64); surface.setTransform(1.5, 0, 0, 1.5, 0, 0);
  drawPetBody(surface, {x:32, y:21, angle:-.3, v:0, shield:0, flash:0}, m.level, '', m.show, 1, 1, false); surface.setTransform(1, 0, 0, 1, 0, 0);
}
function hudFrame() {
  if (!player) return;
  if (portraitHull !== hull) { portraitHull = hull; drawPortrait(shipPortrait, {type:hull}, false); ir($('ship-name'), models[hull].name); }
  const speed = Math.round(shipSpeed() * skillSpeed() * (player.boost > 4.35 ? boostMult() : 1));
  ir($('speed-value'), speed + ' seb.');
  const b = player.boost;
  const load = cargoLoad(), cap = cargoCap(); ir($('cargo-state'), 'Raktér ' + load + '/' + cap); allit($('cargo-state'), 'className', load >= cap ? 'full' : '');
  ir($('boost-state'), b > 4.35 ? 'Hajtómű: AKTÍV' : b > 0 ? 'Hajtómű: ' + Math.ceil(b) + ' mp' : 'Hajtómű: kész');
  const t = selected?.hp > 0 ? selected : null, panel = $('target-panel');
  panel.hidden = !t || mode !== 'play';
  if (!panel.hidden) {
    if (performance.now() - (panel.helyAt || -999) > 250) { panel.helyAt = performance.now(); // bal felső sarok, a pilótakártya alatt; elég negyed másodpercenként mérni (fps)
      const head = document.querySelector('header')?.getBoundingClientRect(), card = document.querySelector('.pilot-card')?.getBoundingClientRect();
      if (head && card) { const pad = card.left - head.left; panel.style.top = Math.round(head.bottom + 8) + 'px'; panel.style.left = Math.round(head.left) + 'px'; panel.style.width = Math.round(Math.max(240, card.right - head.left + pad)) + 'px'; } } // a felső sáv keretének bal széléhez igazítva, a pilótakártyáig érve
    const pilot = t.faction !== undefined, model = models[t.type];
    if (t.isMira) drawMiraPortrait(targetPortrait, t); else drawPortrait(targetPortrait, t, !pilot);
    const ally = pilot && isAlly(t);
    ir($('target-name'), pilot ? t.name : (t.title || model.name));
    stil($('target-name'), 'color', ally ? '#8dffb0' : '#ffb09a');
    ir($('target-sub'), (pilot ? factions[t.faction].name + (t.isMira ? ' · ' + (t.owner.title || t.owner.name) + ' M.I.R.A.-ja, ' + t.level + '. szint' : ally ? ' · szövetséges' : ' · ellenséges pilóta') : (model.role || '') + (model.boss ? ' · főellenség' : '')) + ' · ' + Math.round(distance(player, t)) + ' m' + aiGearText(t));
    const maxHp = t.maxHp || t.hp, maxShield = t.maxShield || 0;
    stil($('target-hp'), 'width', (t.hp / maxHp * 100) + '%'); stil($('target-hp'), 'background', hpColor(t.hp / maxHp));
    const k = t.scale || 1, num = v => k > 1 ? fmt(Math.round(v * k)) : Math.ceil(v); // világboss: milliós kijelzés
    ir($('target-hp-text'), num(t.hp) + ' / ' + num(maxHp));
    $('target-shield-bar').hidden = !maxShield;
    $('target-armor-bar').hidden = !t.armorMax;
    if (t.armorMax) { stil($('target-armor'), 'width', (t.armor / t.armorMax * 100) + '%'); ir($('target-armor-text'), Math.ceil(t.armor) + ' / ' + t.armorMax); }
    if (maxShield) { stil($('target-shield'), 'width', ((t.shield || 0) / maxShield * 100) + '%'); ir($('target-shield-text'), num(t.shield || 0) + ' / ' + num(maxShield)); }
  }
  bossCsik();
  slotCooldowns();
  const hol = u => 'X ' + Math.round(u.x / 10) + ' · Y ' + Math.round(u.y / 10), cel = terkepJelMost(), rc = $('radar-coords'), sor = hol(player) + (cel ? '>' + hol(cel) + cel.ok : '');
  if (rc.dataset.sor !== sor) { rc.dataset.sor = sor; rc.classList.toggle('auto', !!cel); rc.classList.toggle('nem', !!cel && !cel.ok); if (cel) rc.innerHTML = hol(player) + robotFej + '<b>' + hol(cel) + '</b>'; else rc.textContent = hol(player); }
}

function setMode(state) {
  mode = state;
  if (state !== 'play' && typeof wbBarNode !== 'undefined' && wbBarNode) wbBarNode.hidden = true; if (state !== 'play' && typeof titanBarNode !== 'undefined' && titanBarNode) titanBarNode.hidden = true; // szünetben a világboss-sáv ne takarja a menüt
  $('overlay').hidden = state === 'play';
  if (state !== 'play') window.refreshLobby?.();
  $('pause').disabled = state !== 'play';
  keys.clear();
  heldBoost = false;
  if (state === 'play') { $('start').blur(); return; }
  if (state === 'over') { transit = null; updateGatePanel(); }
  $('kicker').textContent = state === 'over' ? 'KÜLDETÉS VÉGE' : 'PILÓTAKÖZPONT';
  $('heading').textContent = state === 'over' ? 'Hajó elveszett' : 'Szünet';
  $('description').textContent = state === 'over'
    ? `${wave}. hullám · ${score} pont · ${ore} egység érc`
    : 'A játék folytatásához térj vissza a szektorba.';
  $('start').firstChild.textContent = state === 'over' ? 'Új bevetés ' : 'Folytatás ';
  $('start').focus();
}

// Szektoronkénti ellenfélkínálat: [típus, súly, hányadik hullámtól]
// [típus, súly, hányadik hullámtól]. A főellenségek (boss) minden 5. hullámban jönnek.
for (const k of ['ollos','villa','porolyfej','gyurus','erod','korona','ikermotor','jegpenge','teherhordo']) models[k].shape = lookHull(shipLooks[k]);
// Sanyi 2026-12-16: 9 új játékoshajó (Codex NOVA 09), G-ért a Hangárban, a 3–11. szint között
Object.assign(models, {
  nova_rozsdafark: {name:'Rozsdafark', role:'NOVA · Könnyű vadász', hp:160, shield:115, speed:310, cadence:0.13, damage:1.5, color:'#ff8050', price:60000, level:3, size:0.95, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_rozsdafark)},
  nova_sarlo: {name:'Sarló', role:'NOVA · Felderítő', hp:150, shield:120, speed:335, cadence:0.13, damage:1.75, color:'#36dabb', price:90000, level:4, size:1, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_sarlo)},
  nova_deltaszel: {name:'Deltaszél', role:'NOVA · Elfogó', hp:200, shield:150, speed:320, cadence:0.12, damage:2.25, color:'#ff526b', price:150000, level:5, size:1.05, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_deltaszel)},
  nova_esthajnal: {name:'Esthajnal', role:'NOVA · Futár', hp:230, shield:190, speed:340, cadence:0.13, damage:2, color:'#ba89ff', price:220000, level:6, size:1.05, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_esthajnal)},
  nova_albatrosz: {name:'Albatrosz', role:'NOVA · Kísérőhajó', hp:300, shield:220, speed:270, cadence:0.14, damage:2.75, color:'#58adff', price:320000, level:7, size:1.15, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_albatrosz)},
  nova_napsolyom: {name:'Napsólyom', role:'NOVA · Távolsági járőr', hp:320, shield:240, speed:290, cadence:0.14, damage:3, color:'#ffb334', price:450000, level:8, size:1.15, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_napsolyom)},
  nova_jegvilla: {name:'Jégvilla', role:'NOVA · Határjárőr', hp:380, shield:270, speed:270, cadence:0.15, damage:3.25, color:'#59e1ff', price:600000, level:9, size:1.25, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_jegvilla)},
  nova_smaragdiv: {name:'Smaragdív', role:'NOVA · Őrhajó', hp:520, shield:330, speed:230, cadence:0.16, damage:3, color:'#57e3a9', price:800000, level:10, size:1.35, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_smaragdiv)},
  nova_aranykarom: {name:'Aranykarom', role:'NOVA · Nehéz cirkáló', hp:600, shield:360, speed:215, cadence:0.18, damage:3.5, color:'#ffca34', price:1000000, level:11, size:1.4, canopy:'slim', nova:true, shape:lookHull(shipLooks.nova_aranykarom)},
});
// Codex Esemenyek-12-V2 (2026-12-16): 12 évszakos esemény saját hajókkal (A kicsi, B nagy, ereklyékért a Boltban) és 4 szörnnyel (Kicsi, Nagy, Óriás, Boss)
Object.assign(models,{
  ev_tok_a: {name:"T\u00f6kl\u00e1mp\u00e1s A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ff8532', price:0, level:10, size:1.15, canopy:'slim', eventShip:'tok', shape:[[27, 0], [22, 1], [16, 6], [11, 21], [5, 18], [0, 19], [-5, 20], [-11, 24], [-16, 18], [-22, 14], [-27, 5], [-22, -14], [-16, -18], [-11, -24], [-5, -20], [0, -19], [5, -18], [11, -21], [16, -6], [22, -1]]},
  ev_tok_b: {name:"T\u00f6kl\u00e1mp\u00e1s B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ff8532', price:0, level:16, size:1.45, canopy:'slim', eventShip:'tok', shape:[[27, 0], [22, 20], [16, 18], [11, 29], [5, 29], [0, 26], [-5, 27], [-11, 31], [-16, 21], [-22, 24], [-27, 15], [-22, -24], [-16, -21], [-11, -31], [-5, -27], [0, -26], [5, -29], [11, -29], [16, -18], [22, -20]]},
  ev_tok1: {name:"T\u00f6kfal\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 Kicsi", color:'#ff8532', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'tok', eventRank:1},
  ev_tok2: {name:"T\u00f6kfal\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 Nagy", color:'#ff8532', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'tok', eventRank:2},
  ev_tok3: {name:"T\u00f6kfal\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 \u00d3ri\u00e1s", color:'#ff8532', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'tok', eventRank:3},
  ev_tok4: {name:"Az Indakir\u00e1ly", role:"Esem\u00e9nysz\u00f6rny \u00b7 T\u00f6kl\u00e1mp\u00e1s \u00b7 Boss", color:'#ff8532', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'tok', eventRank:4},
  ev_jeg_a: {name:"J\u00e9gszil\u00e1nk A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 J\u00e9gszil\u00e1nk \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#6aeaff', price:0, level:10, size:1.15, canopy:'slim', eventShip:'jeg', shape:[[27, 0], [22, 16], [16, 8], [11, 10], [5, 10], [0, 7], [-5, 10], [-11, 16], [-16, 19], [-22, 16], [-27, 13], [-22, -16], [-16, -19], [-11, -16], [-5, -10], [0, -7], [5, -10], [11, -10], [16, -8], [22, -16]]},
  ev_jeg_b: {name:"J\u00e9gszil\u00e1nk B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 J\u00e9gszil\u00e1nk \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#6aeaff', price:0, level:16, size:1.45, canopy:'slim', eventShip:'jeg', shape:[[27, 0], [22, 24], [16, 21], [11, 12], [5, 19], [0, 14], [-5, 25], [-11, 29], [-16, 25], [-22, 20], [-27, 6], [-22, -20], [-16, -25], [-11, -29], [-5, -25], [0, -14], [5, -19], [11, -12], [16, -21], [22, -24]]},
  ev_jeg1: {name:"D\u00e9rfal\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 J\u00e9gszil\u00e1nk \u00b7 Kicsi", color:'#6aeaff', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'jeg', eventRank:1},
  ev_jeg2: {name:"D\u00e9rfal\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 J\u00e9gszil\u00e1nk \u00b7 Nagy", color:'#6aeaff', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'jeg', eventRank:2},
  ev_jeg3: {name:"D\u00e9rfal\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 J\u00e9gszil\u00e1nk \u00b7 \u00d3ri\u00e1s", color:'#6aeaff', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'jeg', eventRank:3},
  ev_jeg4: {name:"A D\u00e9rtr\u00f3n \u0151re", role:"Esem\u00e9nysz\u00f6rny \u00b7 J\u00e9gszil\u00e1nk \u00b7 Boss", color:'#6aeaff', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'jeg', eventRank:4},
  ev_tojas_a: {name:"H\u00fasv\u00e9t A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 H\u00fasv\u00e9t \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ff91bc', price:0, level:10, size:1.15, canopy:'slim', eventShip:'tojas', shape:[[27, 0], [22, 13], [16, 12], [11, 7], [5, 7], [0, 11], [-5, 15], [-11, 17], [-16, 12], [-22, 14], [-27, 6], [-22, -14], [-16, -12], [-11, -17], [-5, -15], [0, -11], [5, -7], [11, -7], [16, -12], [22, -13]]},
  ev_tojas_b: {name:"H\u00fasv\u00e9t B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 H\u00fasv\u00e9t \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ff91bc', price:0, level:16, size:1.45, canopy:'slim', eventShip:'tojas', shape:[[27, 0], [22, 10], [16, 27], [11, 24], [5, 32], [0, 27], [-5, 15], [-11, 28], [-16, 21], [-22, 21], [-27, 7], [-22, -21], [-16, -21], [-11, -28], [-5, -15], [0, -27], [5, -32], [11, -24], [16, -27], [22, -10]]},
  ev_tojas1: {name:"H\u00e9jmar\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 H\u00fasv\u00e9t \u00b7 Kicsi", color:'#ff91bc', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'tojas', eventRank:1},
  ev_tojas2: {name:"H\u00e9jmar\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 H\u00fasv\u00e9t \u00b7 Nagy", color:'#ff91bc', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'tojas', eventRank:2},
  ev_tojas3: {name:"H\u00e9jmar\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 H\u00fasv\u00e9t \u00b7 \u00d3ri\u00e1s", color:'#ff91bc', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'tojas', eventRank:3},
  ev_tojas4: {name:"A Toj\u00e1sh\u00e9jfal\u00f3", role:"Esem\u00e9nysz\u00f6rny \u00b7 H\u00fasv\u00e9t \u00b7 Boss", color:'#ff91bc', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'tojas', eventRank:4},
  ev_nap_a: {name:"Napfordul\u00f3 A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Napfordul\u00f3 \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ffc939', price:0, level:10, size:1.15, canopy:'slim', eventShip:'nap', shape:[[27, 0], [22, 11], [16, 10], [11, 24], [5, 24], [0, 17], [-5, 21], [-11, 25], [-16, 27], [-22, 8], [-27, 7], [-22, -8], [-16, -27], [-11, -25], [-5, -21], [0, -17], [5, -24], [11, -24], [16, -10], [22, -11]]},
  ev_nap_b: {name:"Napfordul\u00f3 B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Napfordul\u00f3 \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ffc939', price:0, level:16, size:1.45, canopy:'slim', eventShip:'nap', shape:[[27, 0], [22, 15], [16, 31], [11, 27], [5, 21], [0, 25], [-5, 31], [-11, 14], [-16, 17], [-22, 19], [-27, 0], [-22, -19], [-16, -17], [-11, -14], [-5, -31], [0, -25], [5, -21], [11, -27], [16, -31], [22, -15]]},
  ev_nap1: {name:"Napfal\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Napfordul\u00f3 \u00b7 Kicsi", color:'#ffc939', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'nap', eventRank:1},
  ev_nap2: {name:"Napfal\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Napfordul\u00f3 \u00b7 Nagy", color:'#ffc939', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'nap', eventRank:2},
  ev_nap3: {name:"Napfal\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Napfordul\u00f3 \u00b7 \u00d3ri\u00e1s", color:'#ffc939', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'nap', eventRank:3},
  ev_nap4: {name:"A Naprabl\u00f3", role:"Esem\u00e9nysz\u00f6rny \u00b7 Napfordul\u00f3 \u00b7 Boss", color:'#ffc939', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'nap', eventRank:4},
  ev_arny_a: {name:"S\u00f6t\u00e9tanyag A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 S\u00f6t\u00e9tanyag \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#c58bff', price:0, level:10, size:1.15, canopy:'slim', eventShip:'arny', shape:[[27, 0], [22, 3], [16, 4], [11, 21], [5, 17], [0, 10], [-5, 11], [-11, 12], [-16, 14], [-22, 0], [-27, 0], [-22, 0], [-16, -14], [-11, -12], [-5, -11], [0, -10], [5, -17], [11, -21], [16, -4], [22, -3]]},
  ev_arny_b: {name:"S\u00f6t\u00e9tanyag B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 S\u00f6t\u00e9tanyag \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#c58bff', price:0, level:16, size:1.45, canopy:'slim', eventShip:'arny', shape:[[27, 0], [22, 10], [16, 27], [11, 23], [5, 30], [0, 30], [-5, 18], [-11, 13], [-16, 7], [-22, 19], [-27, 22], [-22, -19], [-16, -7], [-11, -13], [-5, -18], [0, -30], [5, -30], [11, -23], [16, -27], [22, -10]]},
  ev_arny1: {name:"\u00dcregj\u00e1r\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 S\u00f6t\u00e9tanyag \u00b7 Kicsi", color:'#c58bff', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'arny', eventRank:1},
  ev_arny2: {name:"\u00dcregj\u00e1r\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 S\u00f6t\u00e9tanyag \u00b7 Nagy", color:'#c58bff', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'arny', eventRank:2},
  ev_arny3: {name:"\u00dcregj\u00e1r\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 S\u00f6t\u00e9tanyag \u00b7 \u00d3ri\u00e1s", color:'#c58bff', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'arny', eventRank:3},
  ev_arny4: {name:"Az Esem\u00e9nyhorizont", role:"Esem\u00e9nysz\u00f6rny \u00b7 S\u00f6t\u00e9tanyag \u00b7 Boss", color:'#c58bff', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'arny', eventRank:4},
  ev_sziv_a: {name:"Sz\u00edvek napja A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Sz\u00edvek napja \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ff537b', price:0, level:10, size:1.15, canopy:'slim', eventShip:'sziv', shape:[[27, 0], [22, 3], [16, 4], [11, 8], [5, 21], [0, 22], [-5, 23], [-11, 24], [-16, 28], [-22, 8], [-27, 7], [-22, -8], [-16, -28], [-11, -24], [-5, -23], [0, -22], [5, -21], [11, -8], [16, -4], [22, -3]]},
  ev_sziv_b: {name:"Sz\u00edvek napja B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Sz\u00edvek napja \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ff537b', price:0, level:16, size:1.45, canopy:'slim', eventShip:'sziv', shape:[[27, 0], [22, 7], [16, 6], [11, 20], [5, 18], [0, 28], [-5, 20], [-11, 25], [-16, 29], [-22, 18], [-27, 20], [-22, -18], [-16, -29], [-11, -25], [-5, -20], [0, -28], [5, -18], [11, -20], [16, -6], [22, -7]]},
  ev_sziv1: {name:"Sz\u00edvrabl\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sz\u00edvek napja \u00b7 Kicsi", color:'#ff537b', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'sziv', eventRank:1},
  ev_sziv2: {name:"Sz\u00edvrabl\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sz\u00edvek napja \u00b7 Nagy", color:'#ff537b', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'sziv', eventRank:2},
  ev_sziv3: {name:"Sz\u00edvrabl\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sz\u00edvek napja \u00b7 \u00d3ri\u00e1s", color:'#ff537b', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'sziv', eventRank:3},
  ev_sziv4: {name:"A B\u00edbor Herceg", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sz\u00edvek napja \u00b7 Boss", color:'#ff537b', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'sziv', eventRank:4},
  ev_sakura_a: {name:"Cseresznyevir\u00e1g A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Cseresznyevir\u00e1g \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ffafdb', price:0, level:10, size:1.15, canopy:'slim', eventShip:'sakura', shape:[[27, 0], [22, 1], [16, 3], [11, 8], [5, 24], [0, 21], [-5, 27], [-11, 19], [-16, 19], [-22, 11], [-27, 13], [-22, -11], [-16, -19], [-11, -19], [-5, -27], [0, -21], [5, -24], [11, -8], [16, -3], [22, -1]]},
  ev_sakura_b: {name:"Cseresznyevir\u00e1g B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Cseresznyevir\u00e1g \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ffafdb', price:0, level:16, size:1.45, canopy:'slim', eventShip:'sakura', shape:[[27, 0], [22, 9], [16, 23], [11, 20], [5, 29], [0, 23], [-5, 19], [-11, 27], [-16, 15], [-22, 17], [-27, 0], [-22, -17], [-16, -15], [-11, -27], [-5, -19], [0, -23], [5, -29], [11, -20], [16, -23], [22, -9]]},
  ev_sakura1: {name:"Sziromkir\u00e1lyn\u0151 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Cseresznyevir\u00e1g \u00b7 Kicsi", color:'#ffafdb', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'sakura', eventRank:1},
  ev_sakura2: {name:"Sziromkir\u00e1lyn\u0151 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Cseresznyevir\u00e1g \u00b7 Nagy", color:'#ffafdb', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'sakura', eventRank:2},
  ev_sakura3: {name:"Sziromkir\u00e1lyn\u0151 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Cseresznyevir\u00e1g \u00b7 \u00d3ri\u00e1s", color:'#ffafdb', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'sakura', eventRank:3},
  ev_sakura4: {name:"Az Ezer Szirom \u00darn\u0151je", role:"Esem\u00e9nysz\u00f6rny \u00b7 Cseresznyevir\u00e1g \u00b7 Boss", color:'#ffafdb', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'sakura', eventRank:4},
  ev_mely_a: {name:"\u00d3ce\u00e1n\u00fcnnep A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#42efdb', price:0, level:10, size:1.15, canopy:'slim', eventShip:'mely', shape:[[27, 0], [22, 11], [16, 6], [11, 18], [5, 15], [0, 17], [-5, 20], [-11, 24], [-16, 24], [-22, 0], [-27, 0], [-22, 0], [-16, -24], [-11, -24], [-5, -20], [0, -17], [5, -15], [11, -18], [16, -6], [22, -11]]},
  ev_mely_b: {name:"\u00d3ce\u00e1n\u00fcnnep B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#42efdb', price:0, level:16, size:1.45, canopy:'slim', eventShip:'mely', shape:[[27, 0], [22, 4], [16, 12], [11, 33], [5, 33], [0, 27], [-5, 30], [-11, 35], [-16, 8], [-22, 0], [-27, 0], [-22, 0], [-16, -8], [-11, -35], [-5, -30], [0, -27], [5, -33], [11, -33], [16, -12], [22, -4]]},
  ev_mely1: {name:"\u00c1roklak\u00f3 \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 Kicsi", color:'#42efdb', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'mely', eventRank:1},
  ev_mely2: {name:"\u00c1roklak\u00f3 \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 Nagy", color:'#42efdb', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'mely', eventRank:2},
  ev_mely3: {name:"\u00c1roklak\u00f3 \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 \u00d3ri\u00e1s", color:'#42efdb', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'mely', eventRank:3},
  ev_mely4: {name:"A M\u00e9lys\u00e9g Torkolata", role:"Esem\u00e9nysz\u00f6rny \u00b7 \u00d3ce\u00e1n\u00fcnnep \u00b7 Boss", color:'#42efdb', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'mely', eventRank:4},
  ev_denever_a: {name:"V\u00e9rhold A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 V\u00e9rhold \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ff395e', price:0, level:10, size:1.15, canopy:'slim', eventShip:'denever', shape:[[27, 0], [22, 3], [16, 18], [11, 18], [5, 14], [0, 8], [-5, 19], [-11, 20], [-16, 23], [-22, 5], [-27, 6], [-22, -5], [-16, -23], [-11, -20], [-5, -19], [0, -8], [5, -14], [11, -18], [16, -18], [22, -3]]},
  ev_denever_b: {name:"V\u00e9rhold B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 V\u00e9rhold \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ff395e', price:0, level:16, size:1.45, canopy:'slim', eventShip:'denever', shape:[[27, 0], [22, 23], [16, 31], [11, 37], [5, 31], [0, 27], [-5, 27], [-11, 35], [-16, 15], [-22, 8], [-27, 0], [-22, -8], [-16, -15], [-11, -35], [-5, -27], [0, -27], [5, -31], [11, -37], [16, -31], [22, -23]]},
  ev_denever1: {name:"V\u00e9rsz\u00e1rny \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 V\u00e9rhold \u00b7 Kicsi", color:'#ff395e', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'denever', eventRank:1},
  ev_denever2: {name:"V\u00e9rsz\u00e1rny \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 V\u00e9rhold \u00b7 Nagy", color:'#ff395e', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'denever', eventRank:2},
  ev_denever3: {name:"V\u00e9rsz\u00e1rny \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 V\u00e9rhold \u00b7 \u00d3ri\u00e1s", color:'#ff395e', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'denever', eventRank:3},
  ev_denever4: {name:"A V\u00e9rhold Gr\u00f3fja", role:"Esem\u00e9nysz\u00f6rny \u00b7 V\u00e9rhold \u00b7 Boss", color:'#ff395e', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'denever', eventRank:4},
  ev_fenyo_a: {name:"Kar\u00e1csony A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Kar\u00e1csony \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#54e59a', price:0, level:10, size:1.15, canopy:'slim', eventShip:'fenyo', shape:[[27, 0], [22, 1], [16, 3], [11, 4], [5, 12], [0, 14], [-5, 19], [-11, 11], [-16, 20], [-22, 23], [-27, 0], [-22, -23], [-16, -20], [-11, -11], [-5, -19], [0, -14], [5, -12], [11, -4], [16, -3], [22, -1]]},
  ev_fenyo_b: {name:"Kar\u00e1csony B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Kar\u00e1csony \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#54e59a', price:0, level:16, size:1.45, canopy:'slim', eventShip:'fenyo', shape:[[27, 0], [22, 5], [16, 13], [11, 26], [5, 26], [0, 15], [-5, 30], [-11, 23], [-16, 20], [-22, 23], [-27, 0], [-22, -23], [-16, -20], [-11, -23], [-5, -30], [0, -15], [5, -26], [11, -26], [16, -13], [22, -5]]},
  ev_fenyo1: {name:"Fagyagancs \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Kar\u00e1csony \u00b7 Kicsi", color:'#54e59a', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'fenyo', eventRank:1},
  ev_fenyo2: {name:"Fagyagancs \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Kar\u00e1csony \u00b7 Nagy", color:'#54e59a', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'fenyo', eventRank:2},
  ev_fenyo3: {name:"Fagyagancs \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Kar\u00e1csony \u00b7 \u00d3ri\u00e1s", color:'#54e59a', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'fenyo', eventRank:3},
  ev_fenyo4: {name:"A Fagyerd\u0151 Ura", role:"Esem\u00e9nysz\u00f6rny \u00b7 Kar\u00e1csony \u00b7 Boss", color:'#54e59a', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'fenyo', eventRank:4},
  ev_csillag_a: {name:"Csillaghull\u00e1s A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Csillaghull\u00e1s \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#8ebcff', price:0, level:10, size:1.15, canopy:'slim', eventShip:'csillag', shape:[[27, 0], [22, 1], [16, 3], [11, 3], [5, 4], [0, 4], [-5, 7], [-11, 23], [-16, 25], [-22, 7], [-27, 6], [-22, -7], [-16, -25], [-11, -23], [-5, -7], [0, -4], [5, -4], [11, -3], [16, -3], [22, -1]]},
  ev_csillag_b: {name:"Csillaghull\u00e1s B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Csillaghull\u00e1s \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#8ebcff', price:0, level:16, size:1.45, canopy:'slim', eventShip:'csillag', shape:[[27, 0], [22, 4], [16, 4], [11, 6], [5, 24], [0, 21], [-5, 13], [-11, 13], [-16, 16], [-22, 19], [-27, 0], [-22, -19], [-16, -16], [-11, -13], [-5, -13], [0, -21], [5, -24], [11, -6], [16, -4], [22, -4]]},
  ev_csillag1: {name:"Csillagr\u00e1ja \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Csillaghull\u00e1s \u00b7 Kicsi", color:'#8ebcff', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'csillag', eventRank:1},
  ev_csillag2: {name:"Csillagr\u00e1ja \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Csillaghull\u00e1s \u00b7 Nagy", color:'#8ebcff', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'csillag', eventRank:2},
  ev_csillag3: {name:"Csillagr\u00e1ja \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Csillaghull\u00e1s \u00b7 \u00d3ri\u00e1s", color:'#8ebcff', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'csillag', eventRank:3},
  ev_csillag4: {name:"A K\u00f3bor Csillag", role:"Esem\u00e9nysz\u00f6rny \u00b7 Csillaghull\u00e1s \u00b7 Boss", color:'#8ebcff', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'csillag', eventRank:4},
  ev_skarabeusz_a: {name:"Sivatagi nap\u00e9j A", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Sivatagi nap\u00e9j \u00b7 kis haj\u00f3", hp:420, shield:300, speed:285, cadence:0.14, damage:3.2, color:'#ffca62', price:0, level:10, size:1.15, canopy:'slim', eventShip:'skarabeusz', shape:[[27, 0], [22, 3], [16, 17], [11, 9], [5, 13], [0, 20], [-5, 15], [-11, 9], [-16, 7], [-22, 15], [-27, 18], [-22, -15], [-16, -7], [-11, -9], [-5, -15], [0, -20], [5, -13], [11, -9], [16, -17], [22, -3]]},
  ev_skarabeusz_b: {name:"Sivatagi nap\u00e9j B", role:"Esem\u00e9nyhaj\u00f3 \u00b7 Sivatagi nap\u00e9j \u00b7 nagy haj\u00f3", hp:560, shield:380, speed:250, cadence:0.15, damage:3.7, color:'#ffca62', price:0, level:16, size:1.45, canopy:'slim', eventShip:'skarabeusz', shape:[[27, 0], [22, 10], [16, 24], [11, 12], [5, 14], [0, 29], [-5, 21], [-11, 26], [-16, 31], [-22, 15], [-27, 14], [-22, -15], [-16, -31], [-11, -26], [-5, -21], [0, -29], [5, -14], [11, -12], [16, -24], [22, -10]]},
  ev_skarabeusz1: {name:"S\u00edrok \u0151re \u00b7 Kicsi", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sivatagi nap\u00e9j \u00b7 Kicsi", color:'#ffca62', creature:'beast', pace:1.05, tough:3, reward:1, size:0.9, eventBeast:'skarabeusz', eventRank:1},
  ev_skarabeusz2: {name:"S\u00edrok \u0151re \u00b7 Nagy", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sivatagi nap\u00e9j \u00b7 Nagy", color:'#ffca62', creature:'beast', heavy:true, pace:0.9, tough:6, reward:1, size:1.3, eventBeast:'skarabeusz', eventRank:2},
  ev_skarabeusz3: {name:"S\u00edrok \u0151re \u00b7 \u00d3ri\u00e1s", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sivatagi nap\u00e9j \u00b7 \u00d3ri\u00e1s", color:'#ffca62', creature:'beast', heavy:true, pace:0.7, tough:12, reward:1, size:1.8, eventBeast:'skarabeusz', eventRank:3},
  ev_skarabeusz4: {name:"A F\u00e1ra\u00f3 \u00c1tka", role:"Esem\u00e9nysz\u00f6rny \u00b7 Sivatagi nap\u00e9j \u00b7 Boss", color:'#ffca62', creature:'beast', heavy:true, boss:true, pace:0.45, tough:30, reward:1, size:2.4, eventBeast:'skarabeusz', eventRank:4}
});
// Codex Uj-hajok-26 (2026-12-16): 26 új játékoshajó G-ért a Hangárban, a 2–26. szint között
Object.assign(models,{
  // 0. szint: Szikra, a kezdőhajó (Codex, docs/Szikra-0, Sanyi 2026-12-20): ezzel kezd minden játékos, nem kell megvenni
  szikra: {name:'Szikra', role:'Kezdőhajó', hp:80, shield:45, speed:238, cadence:.15, damage:.8, color:'#ff6b5e', price:0, level:0, size:.74, canopy:'slim', uj:true, shape:[[27, 0], [22, 7], [16, 10], [11, 11], [5, 16], [0, 13], [-5, 16], [-11, 21], [-16, 25], [-22, 8], [-27, 0], [-22, -8], [-16, -24], [-11, -21], [-5, -16], [0, -13], [5, -16], [11, -11], [16, -10], [22, -7]]},
  uj_smaragdsiklo: {name:"Smaragdsikl\u00f3", role:"\u00daj \u00b7 Smaragd \u00b7 T\u00e1vols\u00e1gi felder\u00edt\u0151", hp:342, shield:240, speed:282, cadence:0.14, damage:2.56, color:'#299660', price:288000, level:6, size:1.21, canopy:'slim', uj:true, shape:[[27, 0], [22, 2], [16, 1], [11, 5], [5, 5], [0, 6], [-5, 11], [-11, 17], [-16, 17], [-22, 19], [-27, 12], [-22, -19], [-16, -17], [-11, -17], [-5, -11], [0, -6], [5, -5], [11, -5], [16, -1], [22, -2]]},
  uj_hangyaleso: {name:"Hangyales\u0151", role:"\u00daj \u00b7 Smaragd \u00b7 P\u00e1nc\u00e9lozott sz\u00e1ll\u00edt\u00f3", hp:470, shield:280, speed:276, cadence:0.14, damage:2.88, color:'#299660', price:512000, level:8, size:1.25, canopy:'slim', uj:true, shape:[[27, 0], [22, 5], [16, 7], [11, 13], [5, 13], [0, 15], [-5, 15], [-11, 13], [-16, 15], [-22, 15], [-27, 15], [-22, -15], [-16, -15], [-11, -13], [-5, -15], [0, -15], [5, -13], [11, -13], [16, -7], [22, -5]]},
  uj_saska: {name:"S\u00e1ska", role:"\u00daj \u00b7 Smaragd \u00b7 Gyors j\u00e1r\u0151r", hp:278, shield:200, speed:328, cadence:0.14, damage:2.24, color:'#299660', price:128000, level:4, size:1.15, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 2], [11, 5], [5, 6], [0, 8], [-5, 11], [-11, 14], [-16, 12], [-22, 14], [-27, 13], [-22, -14], [-16, -12], [-11, -14], [-5, -11], [0, -8], [5, -6], [11, -5], [16, -2], [22, -3]]},
  uj_ormanyos: {name:"Orm\u00e1nyos", role:"\u00daj \u00b7 Smaragd \u00b7 Kutat\u00f3haj\u00f3", hp:246, shield:180, speed:291, cadence:0.14, damage:2.08, color:'#299660', price:72000, level:3, size:1.1, canopy:'slim', uj:true, shape:[[27, 0], [22, 2], [16, 0], [11, 5], [5, 5], [0, 5], [-5, 10], [-11, 11], [-16, 9], [-22, 11], [-27, 11], [-22, -11], [-16, -9], [-11, -11], [-5, -10], [0, -5], [5, -5], [11, -5], [16, 0], [22, -2]]},
  uj_imakarom: {name:"Imakarom", role:"\u00daj \u00b7 Smaragd \u00b7 Exped\u00edci\u00f3s haj\u00f3", hp:470, shield:320, speed:270, cadence:0.14, damage:3.2, color:'#299660', price:800000, level:10, size:1.34, canopy:'slim', uj:true, shape:[[27, 0], [22, 5], [16, 6], [11, 8], [5, 5], [0, 8], [-5, 4], [-11, 10], [-16, 10], [-22, 12], [-27, 10], [-22, -12], [-16, -10], [-11, -10], [-5, -4], [0, -8], [5, -5], [11, -8], [16, -6], [22, -5]]},
  uj_zummogo: {name:"Z\u00fcmm\u00f6g\u0151", role:"\u00daj \u00b7 Smaragd \u00b7 Fut\u00e1r", hp:214, shield:160, speed:334, cadence:0.14, damage:1.92, color:'#299660', price:32000, level:2, size:1.08, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 6], [11, 7], [5, 9], [0, 9], [-5, 3], [-11, 33], [-16, 10], [-22, 10], [-27, 5], [-22, -10], [-16, -10], [-11, -33], [-5, -3], [0, -9], [5, -9], [11, -7], [16, -6], [22, -3]]},
  uj_lombszarny: {name:"Lombsz\u00e1rny", role:"\u00daj \u00b7 Smaragd \u00b7 J\u00e1r\u0151r", hp:310, shield:220, speed:285, cadence:0.14, damage:2.4, color:'#299660', price:200000, level:5, size:1.15, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 0], [11, 7], [5, 7], [0, 9], [-5, 12], [-11, 38], [-16, 36], [-22, 36], [-27, 12], [-22, -36], [-16, -36], [-11, -38], [-5, -12], [0, -9], [5, -7], [11, -7], [16, 0], [22, -3]]},
  uj_ikervilla: {name:"Ikervilla", role:"\u00daj \u00b7 Smaragd \u00b7 K\u00eds\u00e9r\u0151", hp:374, shield:260, speed:279, cadence:0.14, damage:2.72, color:'#299660', price:392000, level:7, size:1.2, canopy:'slim', uj:true, shape:[[27, 0], [22, 2], [16, 14], [11, 15], [5, 16], [0, 16], [-5, 29], [-11, 34], [-16, 16], [-22, 16], [-27, 16], [-22, -16], [-16, -16], [-11, -34], [-5, -29], [0, -16], [5, -16], [11, -15], [16, -14], [22, -2]]},
  uj_ikerhordo: {name:"Ikerhord\u00f3", role:"\u00daj \u00b7 Tehersz\u00e1ll\u00edt\u00f3 \u00b7 Kett\u0151s tart\u00e1ly", hp:510, shield:300, speed:223, cadence:0.14, damage:3.04, color:'#e7aa32', price:648000, level:9, size:1.31, canopy:'slim', uj:true, shape:[[27, 0], [22, 5], [16, 14], [11, 18], [5, 18], [0, 7], [-5, 13], [-11, 18], [-16, 18], [-22, 12], [-27, 11], [-22, -12], [-16, -18], [-11, -18], [-5, -13], [0, -7], [5, -18], [11, -18], [16, -14], [22, -5]]},
  uj_voros_tartalyos: {name:"Ezüstkapszula", role:"\u00daj \u00b7 Tehersz\u00e1ll\u00edt\u00f3 \u00b7 Egyes tart\u00e1ly", hp:390, shield:240, speed:232, cadence:0.14, damage:2.56, color:'#d73638', price:288000, level:6, size:1.23, canopy:'slim', uj:true, shape:[[27, 0], [22, 5], [16, 12], [11, 13], [5, 13], [0, 11], [-5, 6], [-11, 7], [-16, 10], [-22, 9], [-27, 4], [-22, -9], [-16, -10], [-11, -7], [-5, -6], [0, -11], [5, -13], [11, -13], [16, -12], [22, -5]]},
  uj_rezsolyom: {name:"R\u00e9zs\u00f3lyom", role:"\u00daj \u00b7 Borosty\u00e1n \u00b7 K\u00eds\u00e9r\u0151", hp:566, shield:380, speed:261, cadence:0.14, damage:3.68, color:'#e7aa32', price:1352000, level:13, size:1.18, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 6], [11, 6], [5, 7], [0, 28], [-5, 29], [-11, 32], [-16, 10], [-22, 13], [-27, 12], [-22, -13], [-16, -10], [-11, -32], [-5, -29], [0, -28], [5, -7], [11, -6], [16, -6], [22, -3]]},
  uj_homoki_futar: {name:"Homoki fut\u00e1r", role:"\u00daj \u00b7 Borosty\u00e1n \u00b7 Fut\u00e1r", hp:502, shield:340, speed:307, cadence:0.14, damage:3.36, color:'#e7aa32', price:968000, level:11, size:1.11, canopy:'slim', uj:true, shape:[[27, 0], [22, 9], [16, 7], [11, 11], [5, 24], [0, 24], [-5, 19], [-11, 23], [-16, 24], [-22, 19], [-27, 19], [-22, -19], [-16, -24], [-11, -23], [-5, -19], [0, -24], [5, -24], [11, -11], [16, -7], [22, -9]]},
  uj_aranyollo: {name:"Aranyoll\u00f3", role:"\u00daj \u00b7 Borosty\u00e1n \u00b7 Elfog\u00f3", hp:534, shield:360, speed:264, cadence:0.14, damage:3.52, color:'#e7aa32', price:1152000, level:12, size:1.17, canopy:'slim', uj:true, shape:[[27, 0], [22, 0], [16, 23], [11, 23], [5, 21], [0, 18], [-5, 12], [-11, 13], [-16, 19], [-22, 19], [-27, 12], [-22, -19], [-16, -19], [-11, -13], [-5, -12], [0, -18], [5, -21], [11, -23], [16, -23], [22, 0]]},
  uj_pajzskorong: {name:"Pajzskorong", role:"\u00daj \u00b7 Borosty\u00e1n \u00b7 \u0150rhaj\u00f3", hp:598, shield:400, speed:258, cadence:0.14, damage:3.84, color:'#e7aa32', price:1568000, level:14, size:1.21, canopy:'slim', uj:true, shape:[[27, 0], [22, 21], [16, 21], [11, 29], [5, 29], [0, 23], [-5, 25], [-11, 27], [-16, 16], [-22, 16], [-27, 12], [-22, -16], [-16, -16], [-11, -27], [-5, -25], [0, -23], [5, -29], [11, -29], [16, -21], [22, -21]]},
  uj_ordarda: {name:"\u0150rd\u00e1rda", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:886, shield:580, speed:231, cadence:0.14, damage:5.28, color:'#31cbb7', price:4232000, level:23, size:1.27, canopy:'slim', uj:true, shape:[[27, 0], [22, 2], [16, 1], [11, 11], [5, 12], [0, 13], [-5, 27], [-11, 27], [-16, 27], [-22, 14], [-27, 14], [-22, -14], [-16, -27], [-11, -27], [-5, -27], [0, -13], [5, -12], [11, -11], [16, -1], [22, -2]]},
  uj_viharkarom: {name:"Viharkarom", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:822, shield:540, speed:237, cadence:0.14, damage:4.96, color:'#e8a54e', price:3528000, level:21, size:1.25, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 4], [11, 10], [5, 29], [0, 26], [-5, 24], [-11, 27], [-16, 17], [-22, 11], [-27, 7], [-22, -11], [-16, -17], [-11, -27], [-5, -24], [0, -26], [5, -29], [11, -10], [16, -4], [22, -3]]},
  uj_hattyu: {name:"Hatty\u00fa", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:918, shield:600, speed:228, cadence:0.14, damage:5.44, color:'#c38aff', price:4608000, level:24, size:1.26, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 5], [11, 6], [5, 9], [0, 36], [-5, 36], [-11, 9], [-16, 34], [-22, 34], [-27, 12], [-22, -34], [-16, -34], [-11, -9], [-5, -36], [0, -36], [5, -9], [11, -6], [16, -5], [22, -3]]},
  uj_ikerpajzs: {name:"Ikerpajzs", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:790, shield:520, speed:240, cadence:0.14, damage:4.8, color:'#69cdff', price:3200000, level:20, size:1.23, canopy:'slim', uj:true, shape:[[27, 0], [22, 0], [16, 0], [11, 11], [5, 14], [0, 11], [-5, 12], [-11, 34], [-16, 25], [-22, 28], [-27, 12], [-22, -28], [-16, -25], [-11, -34], [-5, -12], [0, -11], [5, -14], [11, -11], [16, 0], [22, 0]]},
  uj_szarvasbogar: {name:"Szarvasbog\u00e1r", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:982, shield:640, speed:222, cadence:0.14, damage:5.76, color:'#4ea9f5', price:5408000, level:26, size:1.32, canopy:'slim', uj:true, shape:[[27, 0], [22, 9], [16, 15], [11, 15], [5, 13], [0, 28], [-5, 25], [-11, 20], [-16, 20], [-22, 11], [-27, 8], [-22, -11], [-16, -20], [-11, -20], [-5, -25], [0, -28], [5, -13], [11, -15], [16, -15], [22, -9]]},
  uj_szitakoto: {name:"Szitak\u00f6t\u0151", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:662, shield:440, speed:252, cadence:0.14, damage:4.16, color:'#fe704e', price:2048000, level:16, size:1.18, canopy:'slim', uj:true, shape:[[27, 0], [22, 26], [16, 27], [11, 14], [5, 14], [0, 10], [-5, 10], [-11, 27], [-16, 23], [-22, 10], [-27, 9], [-22, -10], [-16, -23], [-11, -27], [-5, -10], [0, -10], [5, -14], [11, -14], [16, -27], [22, -26]]},
  uj_forgoszel: {name:"Forg\u00f3sz\u00e9l", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:726, shield:480, speed:246, cadence:0.14, damage:4.48, color:'#31cbb7', price:2592000, level:18, size:1.21, canopy:'slim', uj:true, shape:[[27, 0], [22, 19], [16, 19], [11, 7], [5, 6], [0, 28], [-5, 28], [-11, 27], [-16, 28], [-22, 27], [-27, 24], [-22, -27], [-16, -28], [-11, -27], [-5, -28], [0, -28], [5, -6], [11, -7], [16, -19], [22, -19]]},
  uj_holdkapu: {name:"Holdkapu", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:854, shield:560, speed:234, cadence:0.14, damage:5.12, color:'#e8a54e', price:3872000, level:22, size:1.25, canopy:'slim', uj:true, shape:[[27, 0], [22, 14], [16, 14], [11, 13], [5, 29], [0, 26], [-5, 31], [-11, 31], [-16, 10], [-22, 11], [-27, 11], [-22, -11], [-16, -10], [-11, -31], [-5, -31], [0, -26], [5, -29], [11, -13], [16, -14], [22, -14]]},
  uj_hosiraly: {name:"H\u00f3sir\u00e1ly", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:630, shield:420, speed:255, cadence:0.14, damage:4.0, color:'#c38aff', price:1800000, level:15, size:1.15, canopy:'slim', uj:true, shape:[[27, 0], [22, 6], [16, 5], [11, 27], [5, 8], [0, 26], [-5, 29], [-11, 20], [-16, 24], [-22, 27], [-27, 19], [-22, -27], [-16, -24], [-11, -20], [-5, -29], [0, -26], [5, -8], [11, -27], [16, -5], [22, -6]]},
  uj_gyuruszarny: {name:"Gy\u0171r\u0171sz\u00e1rny", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:950, shield:620, speed:225, cadence:0.14, damage:5.6, color:'#69cdff', price:5000000, level:25, size:1.29, canopy:'slim', uj:true, shape:[[27, 0], [22, 3], [16, 27], [11, 27], [5, 27], [0, 31], [-5, 23], [-11, 23], [-16, 25], [-22, 25], [-27, 17], [-22, -25], [-16, -25], [-11, -23], [-5, -23], [0, -31], [5, -27], [11, -27], [16, -27], [22, -3]]},
  uj_torlevel: {name:"T\u0151rlev\u00e9l", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:694, shield:460, speed:249, cadence:0.14, damage:4.32, color:'#4ea9f5', price:2312000, level:17, size:1.18, canopy:'slim', uj:true, shape:[[27, 0], [22, 10], [16, 10], [11, 23], [5, 19], [0, 13], [-5, 10], [-11, 17], [-16, 23], [-22, 25], [-27, 25], [-22, -25], [-16, -23], [-11, -17], [-5, -10], [0, -13], [5, -19], [11, -23], [16, -10], [22, -10]]},
  uj_haromszel: {name:"H\u00e1romsz\u00e9l", role:"\u00daj \u00b7 \u00c9gi m\u0171hely \u00b7 K\u00eds\u00e9rleti haj\u00f3", hp:758, shield:500, speed:243, cadence:0.14, damage:4.64, color:'#fe704e', price:2888000, level:19, size:1.23, canopy:'slim', uj:true, shape:[[27, 0], [22, 2], [16, 19], [11, 20], [5, 26], [0, 30], [-5, 4], [-11, 17], [-16, 20], [-22, 6], [-27, 12], [-22, -6], [-16, -20], [-11, -17], [-5, -4], [0, -30], [5, -26], [11, -20], [16, -19], [22, -2]]}
});
// ===== Hajószintek (TERV 5/l, Sanyi 2026-12-19/20): minden hajónak saját szintje van, egy szinten csak egy hajó.
// A sorrendet a méret adja (blender/sorrend/sorrend3d.json, docs/hajo-sorrend.md): 1. a legkisebb, 98. a legnagyobb. Az eseményhajók csak kinézetek.
const shipLevelOrder = ["sail", "hawk", "forge", "nova_rozsdafark", "rover", "nova_sarlo", "maul", "swift", "wasp", "nova_deltaszel", "nova_esthajnal", "fang", "raven", "uj_zummogo", "uj_ormanyos", "uj_homoki_futar", "shade", "uj_saska", "uj_lombszarny", "nova_albatrosz", "nova_napsolyom", "uj_hosiraly", "guardian", "needle2", "uj_aranyollo", "uj_rezsolyom", "uj_szitakoto", "uj_torlevel", "gale", "uj_ikervilla", "glutton", "fury", "uj_smaragdsiklo", "uj_pajzskorong", "uj_forgoszel", "uj_voros_tartalyos", "uj_haromszel", "uj_ikerpajzs", "uj_hangyaleso", "nova_jegvilla", "storm", "uj_viharkarom", "uj_holdkapu", "uj_hattyu", "uj_ordarda", "uj_gyuruszarny", "colossus", "spinner", "anchor", "forgefire", "uj_ikerhordo", "uj_szarvasbogar", "uj_imakarom", "harpoon", "wall", "nova_aranykarom", "breaker", "prism", "vasokol", "acelvihar", "vashegy", "karmos", "ostrom", "penge", "mennydorges", "dorgo2", "titan", "hasito", "bosszu", "gyujto", "feszek", "kaptarhajo", "rajvezer", "vihartoro", "ortorony", "csillagfeszek", "pasztor", "kristalykaptar", "melysegura", "fellegvar", "egbolt", "csillagkoho", "viharkiraly", "dicsoseg", "hajnalcsillag", "csillagtron", "oroklang", "napkiraly", "ejkiralyno", "vegtelen", "galaxistoro", "aranysas", "vilagveg", "egipallos", "nova_smaragdiv", "ezustsarkany", "osfeny", "mindenseg"];
shipLevelOrder.forEach((k, i) => { if (models[k]) models[k].level = i + 1; });
// Árak a szint szerint (Sanyi 2026-12-20): minden hajó a saját pénznemében marad (G vagy Csillagszív), és az ár szintenként
// egyenletesen nő: G 10 000 (1.) → 8 000 000 (98.), Csillagszív 5 000 (1.) → 1 260 000 (98.). A régi kezdőhajók (Viharszárny, Bástya, Fecske) G-sek.
{
  const nice = v => { const e = v < 100000 ? 100 : 10 ** (Math.floor(Math.log10(v)) - 2); return Math.round(v / e) * e; };
  const curve = (a, b, lv) => nice(a * (b / a) ** ((lv - 1) / 97));
  shipLevelOrder.forEach((k, i) => { const m = models[k]; if (!m) return;
    if (m.crystals && !m.price) m.crystals = curve(5000, 1260000, i + 1); else { m.price = curve(10000, 8000000, i + 1); m.crystals = 0; } });
}
// az új (Uj-hajok-26) és az eseményhajók is kapnak kinézet-bejegyzést, így mindenhol (Hangár, repülés, hajtóműláng) a 3D modell látszik
for (const [k, m] of Object.entries(models)) if ((m.uj || m.eventShip) && !shipLooks[k] && m.shape) {
  const top = m.shape.slice(0, m.shape.findIndex(([x], i) => i > 0 && x === Math.min(...m.shape.map(p => p[0]))) + 1).map(([x, y]) => [x, Math.max(0, y)]);
  top[top.length - 1] = [top[top.length - 1][0], 0];
  shipLooks[k] = {hull:top, plates:[], lines:[], lights:[], engines:[[top[top.length - 1][0], 3]], canopy:[8, 0, 6, 2]};
}
// a NOVA- és eseményhajók a hull beállítása után kerülnek a models-be: ha ilyennel repültél, újratöltéskor is az maradjon
if (hull === 'szikra' && profile.hull && models[profile.hull] && profile.ships.includes(profile.hull)) hull = profile.hull;
const enemyRoster = [
  [['needle',5,1],['gnat',4,1],['slime',4,1],['ram',2,2],['blot',2,3],['scrap',1,4],['swampbeast',1,6],['hive',1,5],['slimequeen',1,10],['teherhordo',2,1],['ollos',2,3],['hamupok',3,1]],
  [['needle',3,1],['lance',3,1],['slime',2,1],['blot',3,1],['crystalspider',3,2],['whalet',2,3],['capa',2,1],['scrap',2,2],['ram',2,2],['marauder',2,4],['swampbeast',1,5],
   ['hive',1,5],['spacewhale',1,10],['crystalmother',1,15],['teherhordo',2,1],['ollos',3,1],['villa',2,2],['ikermotor',2,2],['porolyfej',1,5],['hamupok',3,1]],
  [['lance',3,1],['ember',4,1],['wraith',2,1],['marauder',3,1],['raider',2,3],['leech',2,4],['swampbeast',2,2],['hivewarden',2,6],['plunderer',1,6],['annihilator',1,9],
   ['ravager',1,5],['slimequeen',1,10],['warlord',1,15],['cubehive',1,20],['teherhordo',1,1],['villa',3,1],['jegpenge',2,1],['ikermotor',2,1],['porolyfej',2,3],['erod',1,6],['gyurus',1,15],['hamupok',3,1]],
  // Kalózfészek: szinte csak kalózok
  [['marauder',5,1],['raider',4,1],['plunderer',2,3],['annihilator',1,6],['ember',2,2],['warlord',1,10],['ollos',4,1],['villa',3,1],['porolyfej',2,3],['erod',1,6],['korona',1,20],['gyurus',1,12]]
];
// Az új szörnyek (szornyek.js: newMonsters) a fajták közé
for (const [k, name, role, color, creature, kind, pace, tough, len] of newMonsters) models[k] = {name, role, color, creature, heavy:kind !== 'k', boss:kind === 'b', pace, tough, reward:1, size:+(len / 57).toFixed(2)};
// a pálya összes ellenfele: a veszélyszint közös listája és a terület saját szörnyei (azokból több van)
function rosterOf(map) {
  const base = enemyRoster[rosterIndex()]; if (map.bossMap || !map.lv) return base;
  const szint = map.szek % 10 + 1;
  return base.concat(newMonsters.filter(r => r[9] === map.ter && szint >= r[10] && szint <= r[11]).map(r => [r[0], r[5] === 'k' ? 6 : r[5] === 'n' ? 3 : 1, 1]));
}
function hotOk(type) { return !models[type]?.hot || !!maps[sector]?.hot; } // tüzes lények: a Parázsív pályáin
function rosterIndex() { const map = maps[sector]; return map.name === 'Kalózfészek' ? 3 : map.danger <= 1 ? 0 : map.danger <= 3 ? 1 : 2; }
function pickEnemy(i) {
  if (i === 0 && wave >= 5 && wave % 5 === 0) {
    const bosses = rosterOf(maps[sector]).filter(([type, , from]) => from <= wave && models[type].boss).map(([type]) => type);
    const boss = bosses[Math.floor(random(0, bosses.length))] || bosses[0];
    if (boss) return eventBeast(true) || boss;
  }
  { const e = eventBeast(false); if (e) return e; }
  const pool = rosterOf(maps[sector]).filter(([type, , from]) => from <= wave && !models[type].boss && hotOk(type));
  let roll = random(0, pool.reduce((sum, [, weight]) => sum + weight, 0));
  for (const [type, weight] of pool) if ((roll -= weight) <= 0) return type;
  return pool[0][0];
}

function spawnWave() {
  wave++;
  // a hullámok a játékos körül jelennek meg (a nagy térképen), de nem az anyahajó védett zónájában
  const base = maps[sector].base;
  const centre = base && distance(player, base) < 1300 ? {x: base.x + Math.cos(random(0, tau)) * 1400, y: base.y + Math.sin(random(0, tau)) * 1100} : player;
  for (let i = 0; i < Math.min(3 + wave + danger(), 22); i++) {
    const angle = random(0, tau);
    const radius = random(470, 650);
    const type = pickEnemy(i);
    const x=clamp(centre.x+Math.cos(angle)*radius,45,width-45), y=clamp(centre.y+Math.sin(angle)*radius,45,height-45);
    targets.push(makeMonster(type, x, y, wave, angle));
  }
}

// Egy szörny vagy kalóz. A level a hullám (bónuszkapu) vagy a szektor szintje (nyílt térkép).
// zsákmány színe a radaron: ugyanaz, mint a térképen (a Lidércfény lila)
function dropColor(drop) {
  if (drop.wisp) return '#c79bff';
  if (drop.xshard) return '#ffd23c';
  if (drop.event) return seasonalEvents.find(e => e.key === drop.event)?.color || '#ff7ad9';
  if (drop.chest) return chestKinds[drop.chest].color;
  if (drop.bonus) return '#7cc4ff';
  if (drop.box) return '#ffcb79';
  if (drop.hunter) return '#ff5a6a';
  return drop.xenit ? materialColors.xenit : materialColors['ore' + (drop.mineral ?? 0)] || '#85ffc4';
}
function makeMonster(type, x, y, level, phase = random(0, tau)) {
  const model = models[type];
  const heavy = Boolean(model.heavy), sniper = Boolean(model.sniper);
  // Vezér (×4 élet és jutalom) és Óriás (×8) változat
  const roll = random(0, 1), rank = model.boss ? 1 : level >= 6 && roll < .05 ? 8 : level >= 2 && roll < .16 ? 4 : 1;
  // erősség széthúzva: a legkisebb drón 1-2 lövés, a főellenség hosszú harc
  const tough = model.tough || 0, zone = 1 + danger() * .35 + level / 40;
  const baseHp = Math.max(3, Math.round(((heavy ? 12 : 4) + tough * 3) * zone * (model.boss ? 4 : 1) * 1.5)); // másfélszer szívósabbak
  // pajzs: lényeknek kevesebb, kalózoknak és drónoknak több
  const shieldShare = model.creature ? .4 : .6;
  // sebzés lövésenként: Szúnyog 2-3, átlagos 6-10, nehéz 16+, főellenség 30+; mesterlövész másfélszeres
  const hit = Math.max(2, Math.round((model.boss ? 30 : heavy ? 16 : 4 + tough * 1.2) * (1 + danger() * .15) * Math.sqrt(rank) * (sniper ? 1.5 : 1) * 1.35)); // keményebben ütnek
  return {
    x,y,home:{x,y},phase, rank, title: (rank === 8 ? 'Óriás ' : rank === 4 ? 'Vezér ' : '') + model.name,
    hp: baseHp * rank, maxHp: baseHp * rank, shield: Math.round(baseHp * rank * shieldShare), maxShield: Math.round(baseHp * rank * shieldShare), type, heavy: heavy || rank > 1, sniper, hit, unitHit: hit * .5, angle: phase, cooldown: random(.4, 2),
  };
}

function fire(source, angle, hostile, target, damage, color, voice) {
  const wild = !hostile && source !== player && source.type && source.faction === undefined && target?.aiId !== undefined; // szörny a gépi pilótára: ugyanaz a lassú, kikerülhető lövés, mint rád
  const speed = hostile || wild ? (source.sniper ? 380 : 290) : 780;
  shots.push({
    x: source.x + Math.cos(angle) * 18, y: source.y + Math.sin(angle) * 18,
    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, hostile, attacker: hostile ? source : null, from: source, target, damage, color, credit:source===player, wild, life: hostile || wild ? 2 : 1
  });
  if (source !== player) snd(voice || 'lezer1', source, 1, hostile ? .9 : .5); // mindenki a cellája hangján lő; akinek nincs cellája (szörny), az egyesén // hangok: hang.js
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = random(0, tau);
    const speed = random(25, 200);
    sparks.push({x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color, life: random(.16, .6)});
  }
}

// ===== Látványeffektek: hajtóműcsóva, becsapódási szikrák, hatszöges pajzsburok =====
function glowSpark(x, y, vx, vy, color, life, size, drag = 2.5, force = false) { if (sparks.length < 900 || (force && sparks.length < 1300)) sparks.push({x, y, vx, vy, color, life, max:life, size, glow:true, drag}); }
// becsapódás: fehér villanás, a lövés irányával szemben szétfröccsenő szikrák; pajzsos célnál a burok felvillan
function shieldRadius(unit) { const model = models[unit.type] || {}; return 30 * (model.size || 1) * (unit.faction === undefined && unit.rank >= 4 ? 1.3 : 1) + (model.creature ? 6 : 0); }
// a pajzs csak akkor fogja meg a lövést, ha látható is: legalább a teljes 3%-a (a visszatöltés első morzsája még nem burok)
function shieldUp(unit) { const max = unit === player ? shieldCapacity() : (unit.maxShield || 0); return (unit.shield || 0) >= Math.max(1, max * .03); }
function impact(shot, unit) {
  const a = Math.atan2(-shot.vy, -shot.vx), color = shot.color ?? (shot.hostile ? '#ff9878' : '#9bd7ff');
  let x = shot.x, y = shot.y;
  // ha van pajzs, a lövés a burok szélén akad meg
  if (unit && shieldUp(unit)) {
    unit.shieldHitAt = elapsed; unit.shieldAngle = Math.atan2(-shot.vy, -shot.vx);
    const r = shieldRadius(unit); x = unit.x + Math.cos(unit.shieldAngle) * r; y = unit.y + Math.sin(unit.shieldAngle) * r;
  }
  glowSpark(x, y, 0, 0, '#ffffff', .14, 11, 0);
  for (let i = 0; i < 7; i++) { const d = a + random(-1.1, 1.1), v = random(80, 260); glowSpark(x, y, Math.cos(d) * v, Math.sin(d) * v, i % 3 ? color : '#fff3c4', random(.15, .4), random(1.5, 3)); }
}
const hexCos = [0, 1, 2, 3, 4, 5].map(k => Math.cos(Math.PI / 6 + k * Math.PI / 3)), hexSin = [0, 1, 2, 3, 4, 5].map(k => Math.sin(Math.PI / 6 + k * Math.PI / 3));
const sparkArt = {}; // izzó szikra képe színenként, egyszer elkészítve
function sparkImage(color) {
  if (sparkArt[color]) return sparkArt[color];
  const c = new OffscreenCanvas(48, 48), k = c.getContext('2d'), g = k.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.3, color); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(0, 0, 48, 48); return sparkArt[color] = c.transferToImageBitmap();
}
const laserArt = new Map(); // kész lézersugár színenként és hosszanként: az izzás (shadowBlur) lövésenként újraszámolva drága volt
function laserImage(color, w, blur, len, k) {
  const key = color + '|' + w + '|' + blur + '|' + len + '|' + k.toFixed(3); let art = laserArt.get(key); if (art) return art;
  if (laserArt.size > 200) laserArt.clear();
  const pad = blur * 1.6 + w * k, cv = new OffscreenCanvas(Math.ceil(len * k + pad * 2), Math.ceil(pad * 2)), c = cv.getContext('2d');
  c.translate(pad, cv.height / 2); c.scale(k, k); c.lineCap = 'round'; c.strokeStyle = color; c.lineWidth = w; c.shadowColor = color; c.shadowBlur = blur;
  const line = (a, b) => { c.beginPath(); c.moveTo(len * a, 0); c.lineTo(len * b, 0); c.stroke(); };
  c.globalAlpha = .45; line(0, .5); c.globalAlpha = 1; line(.3, 1);
  c.shadowBlur = 0; c.shadowColor = 'transparent'; c.strokeStyle = '#ffffff'; c.globalAlpha = .5; c.lineWidth = w * .36; line(.4, .94);
  art = {img:cv.transferToImageBitmap(), x:-len - pad / k, w:cv.width / k, h:cv.height / k}; laserArt.set(key, art); return art;
}
// Kimaxolt Pajzstechnika jele (Sanyi 2026-12-25, a képe alapján): áttetsző pajzsgömb hatszögű üveglapkákból.
// A lapkák foltokban tűnnek fel és halványulnak el, a gömb széle felé erősebbek; a perem is csak foltokban fénylik
let gombLapok = null;
// a gömb színei Sanyi képe szerint (2026-12-25): középen kék, a szélén türkiz, lent lilás-rózsaszín; lapkánként kicsit más
function pajzsSzin(x, y, n = .5) {
  const kev = (a, b, k) => a.map((v, j) => v + (b[j] - v) * k), le = Math.max(0, Math.min(1, (y - .1 + (n - .5) * .35) / .75)), szel = Math.min(1, Math.hypot(x, y)) ** 4;
  return kev(kev([60, 105, 255], [50, 215, 255], Math.min(1, szel * .85 + n * .3)), n > .6 ? [255, 175, 245] : [185, 120, 255], le).map(Math.round).join(',');
}
function pajzsLapok() { // hatszögrács egységnyi gömbre feszítve: a széle felé sűrűsödik, ettől gömbölyű
  if (gombLapok) return gombLapok;
  const h = .2, w = h * Math.sqrt(3), max = Math.PI / 2;
  const pont = (x, y) => { const d = Math.hypot(x, y), k = d ? Math.sin(Math.min(d, max)) / d : 1; return [x * k, y * k]; };
  gombLapok = [];
  for (let row = -7; row <= 7; row++) for (let col = -7; col <= 7; col++) {
    const cx = col * w + (row & 1) * w / 2, cy = row * h * 1.5, d = Math.hypot(cx, cy);
    if (d > max + .1) continue;
    const path = new Path2D(), n = Math.abs(Math.sin(row * 12.9 + col * 78.2) * 43758.5) % 1;
    for (let k = 0; k < 6; k++) path[k ? 'lineTo' : 'moveTo'](...pont(cx + hexCos[k] * h * .97, cy + hexSin[k] * h * .97));
    path.closePath();
    const [x, y] = pont(cx, cy); gombLapok.push({path, x, y, n, szel:Math.min(1, d / max) ** 3, szin:pajzsSzin(x, y, n)});
  }
  return gombLapok;
}
// vándorló foltok: 0 = nem látszik, 1 = teljes fény; pár tizedmásodperc alatt máshol derengenek fel
function pajzsFolt(x, y, t) {
  const v = Math.sin(x * 3.6 + t * 2.3) + Math.sin(y * 4.1 - t * 1.9 + 1.7) + Math.sin((x + y) * 3 + t * 1.5 + 4) + Math.sin((x - y) * 4.4 - t * 1.3);
  const k = Math.max(0, Math.min(1, (v + .1) / 2.3)); return k * k * (3 - 2 * k);
}
const peremSzin = [];
function pajzsGomb(unit) {
  const r = shieldRadius(unit) * (1.04 + Math.max(0, (models[unit.type]?.size || 1) - 1.8) * .32), t = elapsed;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(unit.x, unit.y); ctx.scale(r, r);
  for (const l of pajzsLapok()) {
    const a = pajzsFolt(l.x, l.y, t) * (.11 + l.n * .12 + l.szel * .32) * (.8 + Math.sin(t * 3 + l.n * 40) * .2);
    if (a > .006) { ctx.fillStyle = `rgba(${l.szin},${a.toFixed(3)})`; ctx.fill(l.path); }
  }
  // perem: nincs végig látszó kör, csak lágy fény a foltoknál (széles halvány + vékony erősebb ív)
  for (let k = 0; k < 48; k++) {
    const q = (k + .5) / 48 * tau, a = pajzsFolt(Math.cos(q), Math.sin(q), t); if (a < .03) continue; const szin = peremSzin[k] ||= pajzsSzin(Math.cos(q), Math.sin(q));
    ctx.beginPath(); ctx.arc(0, 0, .97, k / 48 * tau, (k + 1) / 48 * tau);
    ctx.lineWidth = .06; ctx.strokeStyle = `rgba(${szin},${(a * .17).toFixed(3)})`; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 1, k / 48 * tau, (k + 1) / 48 * tau);
    ctx.lineWidth = .8 / r; ctx.strokeStyle = `rgba(${szin},${(a * .42).toFixed(3)})`; ctx.stroke();
  }
  ctx.restore();
}
// a találat színe a megmaradt pajzsból (Sanyi 2026-12-25): tele pajzsnál halvány lilás-zöldes-kék lapkák, ahogy fogy: sárgás, narancsos, a végén piros
const talalatSzinek = [[0, [255,70,60]], [.2, [255,105,60]], [.45, [255,165,70]], [.7, [255,220,120]], [1, [165,225,255]]];
const talalatLapok = [[160,235,255], [200,150,255], [130,255,190]]; // tele pajzsnál lapkánként más
function talalatSzin(q) { let i = 1; while (i < 4 && q > talalatSzinek[i][0]) i++; const [a, A] = talalatSzinek[i - 1], [b, B] = talalatSzinek[i], k = Math.max(0, Math.min(1, (q - a) / (b - a))); return A.map((v, j) => Math.round(v + (B[j] - v) * k)); }
// a gömb hatszögrácsának élei (1 sugarú gömbre), hogy a repedés vonalai a szélükön elágazva halványuljanak el
let talalatElek = null;
function talalatRacs() {
  if (talalatElek) return talalatElek; talalatElek = [];
  const h = .23, w = h * Math.sqrt(3), volt = new Set(), pont = (x, y) => { const d = Math.hypot(x, y), k = d ? Math.sin(Math.min(d, Math.PI / 2)) / d : 1; return [x * k, y * k]; };
  for (let row = -6; row <= 6; row++) for (let col = -6; col <= 6; col++) {
    const cx = col * w + (row & 1) * w / 2, cy = row * h * 1.5; if (Math.hypot(cx, cy) > 1.75) continue;
    for (let k = 0; k < 6; k++) {
      const a = [cx + hexCos[k] * h, cy + hexSin[k] * h], b = [cx + hexCos[(k + 1) % 6] * h, cy + hexSin[(k + 1) % 6] * h], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, id = Math.round(mx * 50) + ',' + Math.round(my * 50);
      if (volt.has(id)) continue; volt.add(id);
      // az élek félbevágva, így a vonal közben is tud halványulni
      for (const [u, v] of [[a, [mx, my]], [[mx, my], b]]) { const A = pont(...u), B = pont(...v); talalatElek.push([...A, ...B, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, volt.size % 3]); }
    }
  }
  return talalatElek;
}
// találat a pajzson (Sanyi képe, 2026-12-25): izzó hatszögvonalak a gömb felületén, középen világosabb, kifelé vörösebb
function hexShield(unit) {
  if (!onScreen(unit, 200)) return;
  const age = elapsed - (unit.shieldHitAt ?? -9); if (age > .5) return;
  const r = shieldRadius(unit), fade = 1 - age / .5, hx = Math.cos(unit.shieldAngle) * .6, hy = Math.sin(unit.shieldAngle) * .6, spot = .62, utak = [];
  const max = unit === player ? shieldCapacity() : unit.maxShield || 0, q = max > 0 ? Math.max(0, Math.min(1, (unit.shield || 0) / max)) : 0, tele = Math.max(0, (q - .7) / .3);
  for (const [ax, ay, bx, by, mx, my, n] of talalatRacs()) {
    const k = 1 - Math.hypot(mx - hx, my - hy) / spot; if (k <= .04) continue;
    const ut = utak[Math.ceil(k * 6) * 3 + (tele ? n : 0)] ||= new Path2D(); ut.moveTo(ax, ay); ut.lineTo(bx, by);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(unit.x, unit.y); ctx.scale(r, r); ctx.lineCap = 'round';
  const vastag = Math.max(1.1, r / 34) / r;
  utak.forEach((ut, i) => {
    const k = Math.floor(i / 3) / 6, alap = talalatSzin(tele ? q : Math.max(0, Math.min(.72, q - .12 + k * .4))), c = talalatLapok[i % 3].map((v, j) => Math.round(alap[j] + (v - alap[j]) * tele)).join(','), a = Math.min(1, k * 1.5) * fade;
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${c},${(a * .2).toFixed(3)})`; ctx.lineWidth = vastag * 4; ctx.stroke(ut);
    ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(${c},${(a * .8).toFixed(3)})`; ctx.lineWidth = vastag; ctx.stroke(ut); // világos hajón se fehéredjen ki
  });
  ctx.restore();
}
// hajtóműcsóva: a fúvókáknál izzó mag, mögötte szétszálló, fakuló kék szikrák
// A rajzolt 3D modell fájlja: a saját hajódon az aktív hajó design (Szerelődokk › Design), másnál a hajó saját modellje
// látszanak-e a páncéllemezek a hajón (Sanyi 2026-12-24: ha van páncél, látszódjon): felszerelt, még el nem fogyott lemeztől vagy páncélmodultól
function armorShown(unit) {
  if (unit === player) return typeof shipArmor === 'function' && (shipArmor(unit.type).mod > 0 || armorPoints(unit.type) > 0);
  return unit.armor > 0;
}
// Sanyi 2026-12-25: döntött nézet (Beállítások › Nézet). A pálya síkja és a kattintás nem változik, csak a hajók és szörnyek képe dől a fix kamera felé.
const viewAngles = [0, 18, 31, 41]; // felülről, enyhén, közepesen és erősen döntve; alapból a legerősebb
function viewTilt() { return hudSettings.ships3d === false || !window.ship3d?.tiltSprite ? 0 : (viewAngles.includes(hudSettings.nezet) ? hudSettings.nezet : 41) * Math.PI / 180; }
// döntött kép kirajzolása: élő cella, a 48 irány egyike, vagy amíg egyik sincs kész, a felülnézeti kép összenyomva. dx: a kép közepe a hajó tengelyén
function drawTilted(unit, file, hide, hostile, tilt, va, len, dx, roll, t, sp) {
  const view = {tilt, yaw:va}, ky = Math.cos(tilt), p = liveUnits.has(unit) && window.ship3d.liveCell(unit, file, hide, roll, t, hostile, view) || window.ship3d.tiltSprite(file, hide, view, hostile);
  ctx.save(); ctx.translate(unit.x, unit.y);
  if (p) { const w = p.span * len; if (unit.faction === undefined) unit.celKep = {p, w, at:performance.now()}; ctx.drawImage(p.img, p.sx, p.sy, p.s, p.s, Math.cos(va) * dx - w / 2, Math.sin(va) * dx * ky - w / 2, w, w); }
  else { const w = sp.span * len; ctx.scale(1, ky); ctx.rotate(va); ctx.drawImage(hostile ? sp.hostile : sp.img, dx - w / 2, -w / 2, w, w); }
  ctx.restore();
}
function shipFile(unit) {
  if (unit.type === 'admin') return 'admin_' + ((typeof profile !== 'undefined' && adminLooks[profile.adminLook]) ? profile.adminLook : 'patko');
  const id = unit === player && typeof profile !== 'undefined' && profile.design?.ship; if (!id) return unit.type;
  const big = (models[unit.type]?.size || 1) > 1.3; // 1,3-ig kis, fölötte nagy változat
  return id.startsWith('p:') ? '../proto/m3/premium/' + id.slice(2) + (big ? '-large' : '-small') : 'ev_' + id + (big ? '_b' : '_a');
}
// a design ugyanakkora helyet foglal el, mint az eredeti hajó
function designFit(unit, sp) {
  if (unit !== player || shipFile(unit) === unit.type || unit.type === 'admin') return 1;
  const own = window.ship3d.sprite(unit.type, ''); return own ? own.span / sp.span : 1;
}
// meddig ér a hajó képe lefelé (side = 1) vagy felfelé (side = -1) a közepétől, a pillanatnyi fordulásával; finoman követi, hogy a név ne ugráljon
function hullReach(unit, side = 1) {
  const kesz = side > 0 ? unit.reachDown : unit.reachUp; if (kesz !== undefined && performance.now() - (side > 0 ? unit.reachDownAt : unit.reachUpAt) < 2) return kesz; // egy képkockán belül elég egyszer (a név és a csík is kéri)
  const model = models[unit.type], look = shipLooks[unit.type], sp = look && window.ship3d && hudSettings.ships3d !== false && window.ship3d.sprite(shipFile(unit), '');
  if (!sp) return 22;
  const variant = unit.faction === undefined ? (unit.rank === 8 ? 1.5 : unit.rank === 4 ? 1.25 : 1) : 1, k = (model.size || 1) * variant, va = unit.viewAngle ?? unit.angle;
  const [x0, x1] = lookEnds(look), dir = Math.atan2(side * Math.cos(va), side * Math.sin(va));
  const at = ((dir / tau * 48) % 48 + 48) % 48, i = Math.floor(at), pts = window.ship3d.outline(sp), reach = pts[i] + (pts[(i + 1) % 48] - pts[i]) * (at - i);
  const tilt = viewTilt(), goal = ((reach * (x1 - x0) * designFit(unit, sp) + side * Math.sin(va) * (x0 + x1) / 2) * Math.cos(tilt) + (sp.tall || 0) * (x1 - x0) * designFit(unit, sp) / 2 * Math.sin(tilt)) * k, key = side > 0 ? 'reachDown' : 'reachUp';
  const now = performance.now(), dt = Math.min(.1, (now - (unit[key + 'At'] ?? 0)) / 1000); unit[key + 'At'] = now;
  return unit[key] = unit[key] === undefined || dt >= .1 ? goal : unit[key] + (goal - unit[key]) * (1 - Math.exp(-dt * 7));
}
// ennyivel kerül lejjebb a név és a csík, hogy ne lógjon a hajóra (kis hajónál 0, marad a megszokott helyén)
// a név és a csíkok a hajó és a legtávolabbi drón alá kerülnek, hogy egyik se takarja a másikat (Sanyi 2026-12-25)
const plateDrop = unit => Math.max(0, hullReach(unit) + 4 - 22, performance.now() - (unit.dronAt || -1e9) < 500 ? unit.dronReach - 22 : 0);
// a hajó valódi körvonala (designnal együtt) a saját rendszerében: 48 irányban meddig ér, és hol a közepe; a drónok ehhez igazodnak
function hullShape(unit) {
  const look = shipLooks[unit.type], sp = look && window.ship3d && hudSettings.ships3d !== false && window.ship3d.sprite(shipFile(unit), ''); if (!look) return null;
  if (!sp) { const k = models[unit.type].size || 1, q = lookHull(look); return {h:Array.from({length:48}, (_, i) => Math.max(...q.map(([x, y]) => x * Math.cos(i * Math.PI / 24) + y * Math.sin(i * Math.PI / 24))) * k), cx:0}; } // amíg a 3D kép nincs kész: a 2D rajz
  if (unit.hullOf === sp && unit.hullType === unit.type) return unit.hullIs;
  const k = models[unit.type].size || 1, [x0, x1] = lookEnds(look), len = (x1 - x0) * designFit(unit, sp) * k, h = window.ship3d.outline(sp).map(r => r * len);
  unit.hullOf = sp; unit.hullType = unit.type; return unit.hullIs = {h, cx:(x0 + x1) / 2 * k};
}
// a fúvókák helye a hajó saját rendszerében (3D hajónál a modell valódi hajtóműveiből)
function enginePoints(unit) {
  const look = shipLooks[unit.type]; let pts = look ? lookEngines(look) : [[-15, -8], [-15, 8]];
  if (look && window.ship3d && hudSettings.ships3d !== false) {
    const sp = window.ship3d.sprite(shipFile(unit), '');
    if (sp?.engines?.length) { const [x0, x1] = lookEnds(look), len = (x1 - x0) * designFit(unit, sp); pts = sp.engines.map(([a, b, h = 0]) => [(x0 + x1) / 2 + a * len, b * len, h * len]); }
  }
  return pts;
}
const flameLen = 4.6, flameWide = 1.8; // Sanyi 2026-12-24: „icipicit kisebb láng” (előtte 6.8 és 2.3)
// a lángnyelv kész képe színenként (2026-12-25: sok hajónál a külön színátmenet lassú volt), jobbra mutat
const flameArts = {};
function flameArt(accent) {
  if (flameArts[accent]) return flameArts[accent];
  const cv = new OffscreenCanvas(96, 48), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 96, 0);
  g.addColorStop(0, '#ffffffee'); g.addColorStop(.35, accent + 'cc'); g.addColorStop(1, accent + '00'); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(43, 2.4, 96, 24); c.quadraticCurveTo(43, 45.6, 0, 48); c.closePath(); c.fill();
  return flameArts[accent] = cv.transferToImageBitmap();
}
function exhaust(unit, accent, level, k, hostile) {
  // a képen kívüli hajók nem gyártanak szikrát (különben elfogy a keret, és a saját hajód lángja nem fér be)
  const cs = camera.scale || 1, cx = camera.centerX ?? player.x, cy = camera.centerY ?? player.y;
  if (unit !== player && (Math.abs(unit.x - cx) > innerWidth / cs * .6 + 120 || Math.abs(unit.y - cy) > innerHeight / cs * .6 + 120)) return;
  // a láng a rajzolt (finoman forduló) irányt követi, nem az azonnalit: kanyarban így nem szakad le a fúvókáról
  const va = unit.viewAngle ?? unit.angle, c = Math.cos(va), s = Math.sin(va), pts = enginePoints(unit), tilt = viewTilt(), ky = Math.cos(tilt), kz = Math.sin(tilt);
  // Sanyi 2026-12-20: mindenkinek ugyanekkora (kicsi) lángja van, a sebességtől függetlenül (a teljes gáz lángja túl nagy volt)
  level = .4;
  // Sanyi (2026-12-19): ugyanez a láng, csak kicsiben: rövid szikracsóva
  const seen = Math.hypot(c, s * ky), bx = -c / seen, by = -s * ky / seen, art = flameArt(accent), M = ctx.getTransform(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [ex, ey, ez = 0] of pts) {
    const nx = unit.x + c * ex * k - s * ey * k, ny = unit.y + (s * ex * k + c * ey * k) * ky - ez * k * kz;
    for (let n = Math.random() < .25 + level * 1.2 ? 1 + (level > .5) : 0; n > 0; n--) {
      const sp = random(60, 140) * (.5 + level) * .25, d = va + Math.PI + random(-.18, .18);
      glowSpark(nx, ny, Math.cos(d) * sp + (unit.x - (unit.prevX ?? unit.x)) * 20, Math.sin(d) * sp * ky + (unit.y - (unit.prevY ?? unit.y)) * 20, Math.random() < .3 ? '#ffffff' : accent, random(.18, .42) * (.6 + level) * .22, random(1.6, 3.4) * k * .42, 3, unit === player);
    }
    // kerek izzás helyett kis, hegyes lángnyelv fúvókánként (Sanyi mintája, 2026-12-19): a kerek foltok egy nagy felhővé olvadtak
    const fl = flameLen * k * (.85 + Math.random() * .3) * seen, fw = flameWide * k;
    ctx.setTransform(M.a * bx + M.c * by, M.b * bx + M.d * by, -M.a * by + M.c * bx, -M.b * by + M.d * bx, M.a * nx + M.c * ny + M.e, M.b * nx + M.d * ny + M.f);
    ctx.drawImage(art, 0, -fw, fl, fw * 2);
  }
  ctx.restore();
}

function nearbyGate() {
  return maps[sector].gates.find(gate => distance(gate, player) <= jumpRadius);
}

function gateGuards(gate) {
  const orok = kapuOrok(gate); if (orok) return orok; // az anyaszektorokban Őrállás (palya-elet.js)
  return [-1, 1].map(side => ({type:'guard', x: gate.x + side * 72, y: gate.y + side * 31, angle: side * .43}));
}

// Sanyi 2026-12-25: nincs kapupanel; T-re (vagy dupla kattintásra a kapun) indul az ugrás, a kapu körül körbefutó ív mutatja a 3 mp-et, még egy T megszakítja
function updateGatePanel() { $('gate-panel').hidden = true; }
function cancelJump() { transit = null; shots = shots.filter(shot => !shot.guard); }
function jumpKey() { if (transit) cancelJump(); else if (nearbyGate()) startJump(); else notify('Nincs a közelben kapu'); }

function finishJump() {
  // a boss-térkép kapuja a teleportáláskor nézi meg a Bosskulcsot (és ott von le egyet)
  if (maps[transit.gate.to].bossMap && !((profile.keys.bossKey || 0) > 0)) { notify('Nincs Bosskulcsod · az ugrás megszakadt'); transit = null; return; }
  const previous = sector;
  aiLeaveSector();
  sectorStates[previous] = {targets, drops, wave, nextWave, mines};
  sector = transit.gate.to; snd('ugras');
  if (maps[sector].bossMap) { profile.keys.bossKey = Math.max(0, (profile.keys.bossKey || 0) - 1); saveProfile(); notify('Leviatán-mélység · elhasználtál 1 Bosskulcsot. Előbb a 30 hívőt kell legyőzni, csak utánuk jön a boss'); }
  const arrival = maps[sector].gates.find(gate => gate.to === previous);
  ({targets, drops, wave, nextWave, mines} = sectorStates[sector] ?? {targets:[],drops:[],wave:0,nextWave:1.15,mines:[]});
  if (!sectorStates[sector]) seedSector();
  for(const enemy of targets) if(enemy.combatTarget===player) enemy.combatTarget=null;
  autoFire=false;refreshSlots();
  player.x = arrival.x; player.y = arrival.y;
  centerCamera();
  player.destination = null;
  selected = null; transit = null; shots = []; sparks = [];
}

function startJump() {
  const gate = nearbyGate();
  if (mode !== 'play' || portraitPhone.matches || !gate || transit) return;
  if (maps[gate.to].bossMap && !((profile.keys.bossKey || 0) > 0)) { notify('A ' + maps[gate.to].name + ' kapujához Bosskulcs kell (Kristálybolt, 2500 ' + crystalName + ')'); return; }
  player.destination = null;
  guardCooldown = 0;
  for (const enemy of targets) enemy.attacker = false;
  transit = {gate, left:3}; snd('kapu');
  updateGatePanel();
}

function update(dt) {
  bombFxStep(dt);
  elapsed += dt;
  panCamera(dt);
  weaponDelay=Math.max(0,weaponDelay-dt);rocketDelay=Math.max(0,rocketDelay-dt);busTimeout=Math.max(0,busTimeout-dt);
  // hullámok csak a bónuszkapukban; a nyílt térképen állandó, újraéledő népesség él (MMO)
  if (gateRun) {
    if (!targets.some(unit=>unit.hp>0 && unit.faction===undefined)) {
      nextWave -= dt;
      if (nextWave <= 0) { spawnWave(); nextWave = 3.2; }
    }
  } else populationStep(dt);
  petStep(dt);
  robotStep(dt); // robotpilóta: robot.js
  const p = player;
  let dx = Number(keys.has('arrowright')) - Number(keys.has('arrowleft'));
  let dy = Number(keys.has('arrowdown')) - Number(keys.has('arrowup'));
  if (dx || dy) p.destination = null;
  if (dx || dy || p.destination || transit) anchorOff(); // aki maga kormányoz, azt a horgony elengedi
  if (p.destination) {
    dx = p.destination.x - p.x;
    dy = p.destination.y - p.y;
    if (Math.hypot(dx, dy) < .01) { p.destination = null; dx = dy = 0; }
  }
  p.boost = Math.max(0, p.boost - dt);
  if (!p.boost && (heldBoost || keys.has('shift'))) p.boost = 5;
  if (transit) { dx = dy = 0; p.destination = null; }
  const pull = anchorPull(p); // Gravitációs horgony: a célpont után, lőtávon belülre
  if (pull) { dx = pull.x; dy = pull.y; }
  const speed = shipSpeed() * (p.boost > 4.35 ? boostMult() : 1) * skillSpeed(), ox = p.x, oy = p.y; p.vmax = speed;
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    const step = p.destination || pull ? Math.min(speed * dt, length) : speed * dt;
    p.x = clamp(p.x + dx / length * step, -outerLimit, width + outerLimit);
    p.y = clamp(p.y + dy / length * step, -outerLimit, height + outerLimit);
    p.angle = Math.atan2(dy, dx);
  }
  if (dt > 0) p.vnow = Math.min(speed, Math.hypot(p.x - ox, p.y - oy) / dt); // a sebességkijelzőnek
  const firing = !transit && autoFire;
  // Javító töltettel csak csapattársra, mással csak ellenfélre lő
  miraKijelolt();
  const lock = selected?.hp > 0 && distance(p, selected) <= laserRange() && (laserMode === 'heal' ? isAlly(selected) : !isAlly(selected)) ? selected : null;
  if (lock) p.angle = bearing(p, lock);
  p.cooldown -= dt;
  // tár: 12 lövés gyorsabb ütemben, aztán 1,5 mp újratöltés (a lövésenkénti sebzés úgy nő, hogy az összsebzés ugyanannyi maradjon)
  if (laserReload > 0) { laserReload -= dt; if (laserReload <= 0) { laserReload = 0; laserMag = laserMagSize; } }
  if (firing && lock && p.cooldown <= 0 && laserReload <= 0) {
    laserShot(lock);
    p.cooldown = models[hull].cadence * laserBurstPace * (skillActive('rapid') ? .5 : 1);
    if (--laserMag <= 0) laserReload = laserReloadTime;
  }
  p.flash = Math.max(0, p.flash - dt);
  skillStep(dt);
  p.delay -= dt;
  if (p.delay <= 0) p.shield = Math.min(shieldCapacity(), p.shield + 13 * (premOn('sarkifeny_shield') ? 1.12 : 1) * dt);

  for (const enemy of targets) if(enemy.hp>0) { if (enemy.frozen>0 && !enemy.titan) { enemy.frozen-=dt; continue; } pilotStep(enemy,dt); }
  baseStep(dt);
  piacStep(dt);
  cpuStep(dt);
  gateStep(dt);
  radiationStep(dt);
  mines=mines.filter(mine=>{
    mine.life-=dt;
    if(mine.life<=0)return false;
    if(mine.life>17.35)return true;
    const contact=targets.find(unit=>unit.hp>0 && !isAlly(unit) && distance(unit,mine)<43*(1+skillBonus('explosive')));
    if(!contact)return true;
    mineBlast(mine);return false;
  });

  if (transit) {
    guardCooldown -= dt;
    const attacker = targets.find(enemy => enemy.attacker && enemy.hp > 0);
    if (attacker && guardCooldown <= 0) {
      for (const guard of gateGuards(transit.gate)) {
        const angle = bearing(guard, attacker);
        shots.push({x:guard.x,y:guard.y,vx:Math.cos(angle)*950,vy:Math.sin(angle)*950,
          target:attacker,life:1.2,hostile:false,guard:true});
      }
      guardCooldown = .37;
    }
  }

  for (const shot of shots) {
    if (shot.rocket && !(shot.target?.hp > 0)) { rocketOrphan(shot); if (shot.life <= 0) continue; }
    if (shot.rocket && shot.target?.hp > 0) rocketSteer(shot, dt);
    else if (shot.seek && (shot.hostile || shot.wild)) { // titán követő rakétája: lassan fordul, kitérhető
      const kit = shot.hostile ? p : shot.target, cur = Math.atan2(shot.vy, shot.vx), d = Math.atan2(Math.sin(bearing(shot, kit) - cur), Math.cos(bearing(shot, kit) - cur));
      const a = cur + clamp(d, -shot.seek * dt, shot.seek * dt), sp = Math.hypot(shot.vx, shot.vy);
      shot.vx = Math.cos(a) * sp; shot.vy = Math.sin(a) * sp;
      if (Math.random() < .5) glowSpark(shot.x, shot.y, -shot.vx * .1, -shot.vy * .1, '#ff8a3c', .35, 2, 3);
    }
    else if ((!shot.hostile && !shot.wild || shot.aimed) && shot.target?.hp > 0 && !(shot.prey && shot.target === player && (playerCloak || skillActive('cloak')))) {
      const angle = bearing(shot, shot.target);
      const speed = Math.hypot(shot.vx, shot.vy);
      shot.vx = Math.cos(angle) * speed;
      shot.vy = Math.sin(angle) * speed;
    }
    shot.x += shot.vx * dt;
    shot.y += shot.vy * dt;
    shot.life -= dt;
    if (shot.hostile && petHitTest(shot)) continue; // a Szárnysegédet is eltalálhatják
    if (shot.hostile && distance(shot, p) < (shieldUp(p) ? shieldRadius(p) : 17) && !skillActive('cloak') && !playerCloak) {
      if (p.invuln > elapsed) { shot.life = 0; burst(shot.x, shot.y, '#ffd23c', 5); continue; } // Teljes helyreállítás után 5 mp sebezhetetlen
      if (skillActive('absorb')) { shot.life = 0; p.hp = Math.min(maxHp(), p.hp + shot.damage); burst(shot.x, shot.y, '#ff7fd0', 8); continue; }
      if (Math.random() < skillBonus('evade1') + skillBonus('evade2')) { shot.life = 0; burst(shot.x, shot.y, '#6fb8ff', 6); continue; }
      shot.damage *= skillShield();
      if (p.shield > 0) shot.damage *= 1 - skillBonus('shieldMech');
      impact(shot, p); if (shot.rocket) rocketHit(p, shot);
      shot.life = 0; p.delay = cpuOn('orbastya_cpu') ? 2.3 : 3.3; if (shot.rocket && plateOn(6)) shot.damage *= .99; p.flash = .25;
      if (transit && shot.attacker?.hp > 0) shot.attacker.attacker = true;
      if (models[hull].admin) shot.damage = 0; // az admin hajó sebezhetetlen
      if (formation().evade && Math.random() < formation().evade) { shot.damage = 0; burst(p.x, p.y, '#bfe8ff', 4); } // alakzat: kitérés
      shot.damage *= (1 - armorReduce()) * formation().taken; // alakzat: kevesebb kapott sebzés; páncélmodul: %-os sebzéscsökkentés, amíg van páncél
      // Pajzsszívó cella vagy sorozat gépi pilótától: a pajzsodat szívja át magához
      if ((shot.drain || shot.leech) && p.shield > 0 && shot.damage > 0) { const taken = Math.min(p.shield, shot.leech || shot.damage); p.shield -= taken; if (shot.attacker) drainTo(shot.attacker, taken); if (shot.drain) shot.damage = 0; }
      const absorbed = Math.min(p.shield, shot.damage * shieldAbsorb());
      const through = shot.damage - absorbed, wounded = armorHit(through); // pajzs → páncél → élet
      p.shield -= absorbed; p.hp = Math.max(0, p.hp - wounded);
      snd(absorbed > 0 ? 'pajzs' : wounded < through ? 'pancel' : 'test');
      if (absorbed > 0 && p.shield < 1) snd('pajzsle'); if (wounded > 0 && p.hp > 0 && p.hp < maxHp() * .25) snd('veszely');
      p.hitAt = elapsed; p.lastHitBy = shot.attacker || p.lastHitBy; piacBun(shot.attacker, p);
      if (!p.hp && shot.attacker?.aiId !== undefined) aiCreditPlayerKill(shot.attacker);
      burst(shot.x, shot.y, absorbed ? '#8bbfff' : '#ff766f', 8);
    }
    if (shot.mindenki && shot.life > 0) titanKorTalal(shot); // a titán lövedékgyűrűje a gépi pilótákat is eltalálja
    if (!shot.hostile && shot.target?.hp > 0) {
      const hit = shot.target;
      if (hit.isMira) { if (!miraEl(hit)) shot.life = 0; else aiMiraHit(shot, hit.owner); continue; }
      if (hit.mira && aiMiraHit(shot, hit)) continue;
      if (distance(hit, shot) >= (shieldUp(hit) ? shieldRadius(hit) : (hit.heavy ? 24 : 17) * (models[hit.type]?.size || 1))) continue;
      if (shot.heal) { shot.life = 0; healHit(hit, shot.heal); continue; } // gyógyító lövés: nem sebez
      shot.life = 0; impact(shot, hit);
      if (shot.rocket) rocketHit(hit, shot);
      if (shot.pierce) { const kept = hit.shield || 0; hit.shield = 0; damageUnit(hit, shot.damage, true, true); if (hit.hp > 0) hit.shield = kept; continue; }
      if (shot.leech && hit.shield > 0) { const taken = Math.min(hit.shield, shot.leech); drainTo(shot.from, taken); hit.shield -= taken; burst(hit.x, hit.y, '#5ff6f0', 6); }
      if (shot.drain) { const taken = Math.min(hit.shield || 0, shot.damage); drainTo(shot.from, taken); hit.shield -= taken; bossHarag(hit, shot.credit ? player : shot.from, taken); if (shot.from?.aiId !== undefined) { hit.hitAt = elapsed; if (hit.aiId !== undefined) hit.hurtBy = shot.from; } burst(hit.x, hit.y, '#5ff6f0', 6); continue; }
      damageSource = shot.from || null; damageUnit(hit,shot.damage ?? 1,shot.credit || shot.guard,shot.credit); damageSource = null;
    }
  }
  targets = targets.filter(enemy => enemy.hp > 0);
  shots = shots.filter(shot => shot.life > 0);
  if (!maps[sector].bossMap && drops.filter(drop => drop.bonus).length < 40 && Math.random() < dt / 2 * (1 + targets.filter(u => u.aiId !== undefined).length * .15)) scatterBonusBoxes(1); // több pilótára több láda jut
  if (!gateRun && !maps[sector].bossMap && drops.filter(drop => drop.wisp).length < 18 && Math.random() < dt / 3) scatterWisps(1);
  // Xenorit-szilánk: a Leviatán-mélységben szabadon lebeg (legfeljebb 8 egyszerre)
  if (!gateRun && maps[sector].bossMap && drops.filter(drop => drop.xshard).length < 8 && Math.random() < dt / 6) drops.push({...freeSpot(120), xshard:1, phase:Math.random() * 6});
  drops = drops.filter(drop => {
    if (distance(drop, p) > 32) { drop.warned = false; return true; }
    if (drop.chest && !canOpenChest(drop)) {
      if (!drop.warned) { notify(chestKinds[drop.chest].name + ' · ' + chestKinds[drop.chest].keyName + ' kell hozzá (Kristálybolt)'); drop.warned = true; }
      return true;
    }
    if (collectPickup(drop)) return true;
    burst(drop.x, drop.y, '#7bffb5', 8); sndPickup(drop);
    return false;
  });
  for (const spark of sparks) {
    spark.x += spark.vx * dt; spark.y += spark.vy * dt; spark.life -= dt;
    if (spark.drag) { const f = Math.max(0, 1 - spark.drag * dt); spark.vx *= f; spark.vy *= f; }
  }
  sparks = sparks.filter(spark => spark.life > 0);
  novaStep(dt);
  $('alert').textContent=busTimeout ? lastBusMessage : '';
  if (transit && p.hp > 0) {
    transit.left -= dt / (cpuOn('sarkifeny_cpu') ? .9 : 1);
    if (transit.left <= .000001) finishJump();
  }
  updateGatePanel();
  { const most = performance.now(); if (most - hudIdo >= 30 || !p.hp) { hudIdo = most; hud(); } } // a feliratoknak másodpercenként 30 is elég
  if (!p.hp) { if (gateRun) setMode('over'); else openDefeat(); } // vereség: kis panel a játékon belül, javítással
}

function polygon(points, color, outline, surface = ctx) {
  surface.beginPath();
  points.forEach(([x, y], i) => i ? surface.lineTo(x, y) : surface.moveTo(x, y));
  surface.closePath();
  surface.fillStyle = color; surface.fill();
  if (outline) { surface.strokeStyle = outline; surface.stroke(); }
}

function ring(x, y, radius, color) {
  ctx.beginPath(); ctx.arc(x, y, radius, 0, tau);
  ctx.strokeStyle = color; ctx.stroke();
}

// Lények rajza: lüktető, nem hajó alakú test (nyálka, paca, dög, kristály, kocka)
function creature(unit, model, surface = ctx) {
  const t = elapsed * 3 + (unit.phase || 0), r = 15;
  const style = model.creature, color = model.color;
  surface.save();
  surface.translate(unit.x, unit.y);
  const scale = (model.size || 1) * (unit.rank === 8 ? 1.5 : unit.rank === 4 ? 1.25 : 1);
  surface.scale(scale, scale);
  surface.rotate(unit.angle);
  if (style === 'spider') {
    // Hamupók: gépi pók. Szögletes, csuklós fémlábak dugattyúval, hatszögletű páncéltest szegecsekkel, vörös szenzorszem
    surface.lineCap = 'butt'; surface.lineJoin = 'miter';
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? 1 : -1, k = i % 4, step = Math.sin(t * 2.2 + k * 1.6 + (side > 0 ? 0 : Math.PI));
      const ax = r * (.7 - k * .45), ay = side * r * .55;
      const a = side * Math.PI / 2 + (k - 1.5) * .5 * side + step * .12, kx = ax + Math.cos(a - side * .5) * r * 1.1, ky = ay + Math.sin(a - side * .5) * r * 1.1;
      const fx = kx + Math.cos(a + side * .35) * r * 1.2, fy = ky + Math.sin(a + side * .35) * r * 1.2 + side * Math.max(0, step) * 1.5;
      for (const [w, col] of [[4.4, '#161a22'], [2.4, '#7a8494']]) { surface.beginPath(); surface.moveTo(ax, ay); surface.lineTo(kx, ky); surface.lineTo(fx, fy); surface.strokeStyle = col; surface.lineWidth = w; surface.stroke(); }
      // dugattyú a combon
      surface.beginPath(); surface.moveTo(ax + (kx - ax) * .25, ay + (ky - ay) * .25 + side * 1.6); surface.lineTo(ax + (kx - ax) * .8, ay + (ky - ay) * .8 + side * 1.6); surface.strokeStyle = '#b8c0cc'; surface.lineWidth = .8; surface.stroke();
      // csukló és talp
      surface.fillStyle = '#3a404c'; surface.beginPath(); surface.arc(kx, ky, 2.2, 0, tau); surface.fill();
      surface.fillStyle = color; surface.beginPath(); surface.arc(kx, ky, .9, 0, tau); surface.fill();
      surface.fillStyle = '#c8d0dc'; surface.beginPath(); surface.moveTo(fx, fy - 1.4); surface.lineTo(fx + 2.2, fy); surface.lineTo(fx, fy + 1.4); surface.closePath(); surface.fill();
    }
    // páncéltest: hatszög, rajta panelvonalak és szegecsek
    const hex = k => Array.from({length: 6}, (_, n) => { const a = n / 6 * tau; return [Math.cos(a) * r * 1.25 * k - 2, Math.sin(a) * r * 1.0 * k]; });
    const shell = surface.createLinearGradient(-r, -r, r, r); shell.addColorStop(0, '#5a6272'); shell.addColorStop(.5, '#2e3440'); shell.addColorStop(1, '#161a22');
    surface.beginPath(); hex(1).forEach(([x, y], n) => n ? surface.lineTo(x, y) : surface.moveTo(x, y)); surface.closePath();
    surface.fillStyle = shell; surface.fill(); surface.strokeStyle = '#9aa4b4'; surface.lineWidth = 1.3; surface.stroke();
    surface.beginPath(); hex(.62).forEach(([x, y], n) => n ? surface.lineTo(x, y) : surface.moveTo(x, y)); surface.closePath(); surface.strokeStyle = color + '99'; surface.lineWidth = .8; surface.stroke();
    surface.beginPath(); surface.moveTo(-r * 1.2, 0); surface.lineTo(-r * .2, 0); surface.strokeStyle = '#161a22'; surface.lineWidth = 1; surface.stroke();
    surface.fillStyle = '#c8d0dc'; for (const [x, y] of hex(.85)) { surface.beginPath(); surface.arc(x, y, .9, 0, tau); surface.fill(); }
    // hátsó hűtőrács izzással
    surface.fillStyle = color; surface.globalAlpha = .55 + Math.sin(t * 3) * .2; for (const y of [-3, 0, 3]) surface.fillRect(-r * 1.15, y - .6, r * .45, 1.2); surface.globalAlpha = 1;
    // szenzorfej és vörös lencse
    surface.fillStyle = '#20252e'; surface.strokeStyle = '#9aa4b4'; surface.lineWidth = 1;
    surface.beginPath(); surface.moveTo(r * .55, -r * .5); surface.lineTo(r * 1.25, -r * .32); surface.lineTo(r * 1.25, r * .32); surface.lineTo(r * .55, r * .5); surface.closePath(); surface.fill(); surface.stroke();
    const pulse = .75 + Math.sin(t * 1.7) * .25, eye = surface.createRadialGradient(r * .95, 0, 0, r * .95, 0, r * .55);
    eye.addColorStop(0, '#fff0c0'); eye.addColorStop(.3, '#ff3a2a'); eye.addColorStop(1, '#ff3a2a00');
    surface.globalAlpha = pulse; surface.fillStyle = eye; surface.beginPath(); surface.arc(r * .95, 0, r * .55, 0, tau); surface.fill(); surface.globalAlpha = 1;
    surface.strokeStyle = '#ff6a4a'; surface.lineWidth = .7; surface.beginPath(); surface.arc(r * .95, 0, r * .26, 0, tau); surface.stroke();
    surface.restore(); return;
  }
  const body = surface.createRadialGradient(-4, -4, 2, 0, 0, r * 1.4);
  body.addColorStop(0, '#ffffffcc'); body.addColorStop(.25, color); body.addColorStop(1, '#0b1020');
  surface.fillStyle = body; surface.strokeStyle = color; surface.lineWidth = 1.5;
  surface.beginPath();
  if (style === 'crystal') {
    for (let i = 0; i < 8; i++) { const a = i / 8 * tau, k = i % 2 ? .55 : 1.25 + Math.sin(t + i) * .08; surface.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }
  } else if (style === 'cube') {
    const k = r * (1 + Math.sin(t) * .05); surface.rect(-k, -k, k * 2, k * 2);
  } else {
    const n = 18, beast = style === 'beast';
    for (let i = 0; i <= n; i++) {
      const a = i / n * tau;
      const wob = 1 + Math.sin(a * 3 + t) * (beast ? .06 : .13) + Math.sin(a * 5 - t * 1.3) * .05;
      surface.lineTo(Math.cos(a) * r * wob * (beast ? 1.35 : 1), Math.sin(a) * r * wob * (beast ? .85 : 1));
    }
  }
  surface.closePath(); surface.fill(); surface.stroke();
  if (style === 'beast') for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
    surface.beginPath(); surface.moveTo(-r * .6 + j * 6, side * r * .7);
    surface.quadraticCurveTo(-r * .9 + j * 6, side * (r * 1.3 + Math.sin(t + j) * 4), -r * 1.4 + j * 6, side * (r * 1.1));
    surface.stroke();
  }
  if (style === 'cube') { surface.strokeStyle = '#0b1020'; surface.strokeRect(-r * .55, -r * .55, r * 1.1, r * 1.1); }
  surface.fillStyle = '#0b1020';
  for (const side of [-1, 1]) { surface.beginPath(); surface.arc(r * .45, side * r * .3, 2.6, 0, tau); surface.fill(); }
  surface.fillStyle = '#fff';
  for (const side of [-1, 1]) { surface.beginPath(); surface.arc(r * .5, side * r * .3, 1, 0, tau); surface.fill(); }
  surface.restore();
}

// Codex NPC-32 3D (V4): a 32 szörny/kalóz/NPC felülnézetből, a régi 2D rajz hosszára méretezve (a hossz a régi rajzról mérve)
const npcLen3d = {"needle":36,"ram":45,"lance":53,"slime":31,"blot":35,"swampbeast":59,"leech":49,"whalet":43,"capa":74,"spacewhale":91,"slimequeen":75,"crystalspider":36,"crystalmother":82,"hivewarden":29,"cubehive":75,"marauder":47,"raider":61,"plunderer":68,"annihilator":84,"warlord":116,"hamupok":82,"gnat":25,"scrap":53,"hive":71,"ember":47,"wraith":51,"ravager":100,"leviathanSpawn":31,"leviathan":365,"ironcolossus":193,"ashbringer":192,"stareater":186,"guard":43};
Object.assign(npcLen3d,{"ev_tok1": 31, "ev_tok2": 58, "ev_tok3": 87, "ev_tok4": 134, "ev_jeg1": 31, "ev_jeg2": 58, "ev_jeg3": 87, "ev_jeg4": 134, "ev_tojas1": 31, "ev_tojas2": 58, "ev_tojas3": 87, "ev_tojas4": 134, "ev_nap1": 31, "ev_nap2": 58, "ev_nap3": 87, "ev_nap4": 134, "ev_arny1": 31, "ev_arny2": 58, "ev_arny3": 87, "ev_arny4": 134, "ev_sziv1": 31, "ev_sziv2": 58, "ev_sziv3": 87, "ev_sziv4": 134, "ev_sakura1": 31, "ev_sakura2": 58, "ev_sakura3": 87, "ev_sakura4": 134, "ev_mely1": 31, "ev_mely2": 58, "ev_mely3": 87, "ev_mely4": 134, "ev_denever1": 31, "ev_denever2": 58, "ev_denever3": 87, "ev_denever4": 134, "ev_fenyo1": 31, "ev_fenyo2": 58, "ev_fenyo3": 87, "ev_fenyo4": 134, "ev_csillag1": 31, "ev_csillag2": 58, "ev_csillag3": 87, "ev_csillag4": 134, "ev_skarabeusz1": 31, "ev_skarabeusz2": 58, "ev_skarabeusz3": 87, "ev_skarabeusz4": 134});
for (const r of newMonsters) npcLen3d[r[0]] = r[8];
function npc3d(unit, model, surface) {
  if (!npcLen3d[unit.type] || !window.ship3d || hudSettings.ships3d === false) return false;
  const file = 'npc_' + unit.type, sp = window.ship3d.sprite(file, ''); if (!sp) return false;
  let va = unit.angle;
  if (surface === ctx) { if (unit.viewAngle === undefined) unit.viewAngle = unit.angle; let dv = unit.angle - unit.viewAngle; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); unit.viewAngle += dv * .2; va = unit.viewAngle;
    let d = unit.prevAngle === undefined ? 0 : va - unit.prevAngle; d = Math.atan2(Math.sin(d), Math.cos(d)); unit.prevAngle = va; unit.bank = Math.max(-1, Math.min(1, (unit.bank || 0) * .94 + d * 2.2)); }
  const variant = unit.faction === undefined ? (unit.rank === 8 ? 1.5 : unit.rank === 4 ? 1.25 : 1) : 1, len = npcLen3d[unit.type] * variant, tilt = surface === ctx ? viewTilt() : 0;
  if (tilt) { drawTilted(unit, file, '', false, tilt, va, len, 0, (unit.bank || 0) * 26, elapsed + (unit.phase || 0) * 1.7, sp); return true; }
  surface.save(); surface.translate(unit.x, unit.y); surface.rotate(va);
  const t = elapsed + (unit.phase || 0) * 1.7, lv = surface === ctx && liveUnits.has(unit) && window.ship3d.liveCell(unit, file, '', (unit.bank || 0) * 26, t, false);
  const img = lv ? lv.img : sp.img, w = (lv ? lv.span : sp.span) * len;
  if (lv) surface.drawImage(img, lv.sx, lv.sy, lv.s, lv.s, -w / 2, -w / 2, w, w); else surface.drawImage(img, -w / 2, -w / 2, w, w); surface.restore(); return true;
}
function ship(unit, hostile, surface = ctx) {
  const model = models[unit.type];
  if (npc3d(unit, model, surface)) return;
  if (model.creature) return creature(unit, model, surface);
  // a látott irány simán követi a valódit (a játék egy pillanat alatt fordít, ettől volt darabos); csak élő rajzolásnál
  let va = unit.angle;
  if (surface === ctx) { if (unit.viewAngle === undefined) unit.viewAngle = unit.angle; let dv = unit.angle - unit.viewAngle; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); unit.viewAngle += dv * .2; va = unit.viewAngle; }
  surface.save();
  surface.translate(unit.x, unit.y); surface.rotate(va);
  const variant = unit.faction === undefined ? (unit.rank === 8 ? 1.5 : unit.rank === 4 ? 1.25 : 1) : 1;
  if (model.size || variant > 1) { const k = (model.size || 1) * variant; surface.scale(k, k); }
  const accent = model.color;
  // hajtóműláng csak mozgás közben, finoman ki-be halványodik
  const moved = Math.hypot(unit.x - (unit.lastX ?? unit.x), unit.y - (unit.lastY ?? unit.y));
  unit.lastX = unit.x; unit.lastY = unit.y;
  // a láng hossza a valódi sebességhez igazodik: lassú járőrözésnél csak apró, pislákoló láng
  const pace = Math.min(1, moved * 60 / 150); // a lassított tempóhoz mérve (shipPace), hogy teljes gáznál teljes láng legyen
  unit.thrustLevel = (unit.thrustLevel ?? 0) * .85 + (moved > .15 ? pace * .15 : 0);
  if (surface === ctx && unit.thrustLevel > .03) { surface.restore(); exhaust(unit, accent, unit.thrustLevel, (model.size || 1) * variant, hostile); surface.save(); surface.translate(unit.x, unit.y); surface.rotate(va); if (model.size || variant > 1) { const k = (model.size || 1) * variant; surface.scale(k, k); } }
  // Sanyi 2026-12-16: a háromszög alakú lángcsóva nem kell, csak a szikrás kiáramlás marad
  if (false && unit.thrustLevel > .03) {
    const thrust = (hostile ? 11 : unit.boost > 4.35 ? 63 : 27) * unit.thrustLevel;
    const glow = surface.createLinearGradient(-thrust - 10, 0, -10, 0);
    glow.addColorStop(0, 'transparent'); glow.addColorStop(1, accent);
    const look = shipLooks[unit.type];
    for (const [ex, ey] of look ? lookEngines(look) : [[-13, -8], [-13, 8]]) {
      const tip = ex + 3 - thrust - Math.sin(elapsed * 31 + ey) * 5 * unit.thrustLevel - (unit.thrustLevel < .35 ? Math.random() * 2.5 : 0);
      const g = surface.createLinearGradient(tip, 0, ex, 0); g.addColorStop(0, 'transparent'); g.addColorStop(1, accent);
      polygon([[ex, ey - 2.6], [tip, ey], [ex, ey + 2.6]], g, undefined, surface);
    }
  }
  // 3D hajó (ship3d.js, Codex V14): a felülnézeti képet a 2D rajz hosszára méretezi; ha még nincs kész, marad a régi rajz
  if (shipLooks[unit.type] && window.ship3d && hudSettings.ships3d !== false) {
    // a saját hajódon a Felszerelés lapon beállított kinézet (mi látszódjon)
    let hide = unit === player && typeof profile !== 'undefined' && profile.shipLook ? ['laser', 'pod', 'drive', 'shield'].filter(k => profile.shipLook[k] === false).join(',') : '';
    if (armorShown(unit)) hide += (hide ? ',' : '') + 'acel';
    const sp = window.ship3d.sprite(shipFile(unit), hide);
    if (sp) { const [x0, x1] = lookEnds(shipLooks[unit.type]), len = (x1 - x0) * designFit(unit, sp);
      // Sanyi: kanyarban kicsit bedől, egyenesen finoman billeg és lebeg (nem merev felülnézet)
      // fordulás (akár hirtelen is) bedönti, aztán kb. 1 mp alatt visszaáll
      let d = 0;
      if (unit.prevAngle !== undefined) { d = va - unit.prevAngle; d = Math.atan2(Math.sin(d), Math.cos(d)); }
      unit.prevAngle = va;
      unit.bank = Math.max(-1, Math.min(1, (unit.bank || 0) * .94 + d * 2.2));
      const t = elapsed + (unit.phase || 0) * 1.7, tilt = surface === ctx ? viewTilt() : 0;
      if (tilt) { surface.restore(); const k = (model.size || 1) * variant; drawTilted(unit, shipFile(unit), hide, hostile, tilt, va, len * k, (x0 + x1) / 2 * k, unit.bank * 26, t, sp); return; }
      // élőben, a Codex saját lebegő animációjával (mint a Hajótárban); ha túl sok hajó van a képen, a többi a kész képet kapja
      const lv = surface === ctx && liveUnits.has(unit) && window.ship3d.liveCell(unit, shipFile(unit), hide, unit.bank * 26, t, hostile);
      if (lv) { const w = lv.span * len; surface.drawImage(lv.img, lv.sx, lv.sy, lv.s, lv.s, (x0 + x1) / 2 - w / 2, -w / 2, w, w); surface.restore(); return; }
      const deg = unit.bank * 26 + Math.sin(t * 1.3) * 4 + Math.sin(t * .7) * 2;
      // két szomszédos dőlésképet átúsztat, így nem ugrál
      const rolls = window.ship3d.ROLLS, dc = Math.max(rolls[0], Math.min(rolls[rolls.length - 1], deg)); let fi = 0; while (fi < rolls.length - 2 && rolls[fi + 1] <= dc) fi++;
      const mix = (dc - rolls[fi]) / (rolls[fi + 1] - rolls[fi]), set = hostile ? sp.red : sp.frames;
      const bob = 1 + Math.sin(t * 1.1) * .018, w = sp.span * len * bob, dx = (x0 + x1) / 2 - w / 2, dy = -w / 2 + Math.sin(t * .9) * .6;
      surface.drawImage(set[fi], dx, dy, w, w);
      if (mix > .02) { const ga = surface.globalAlpha; surface.globalAlpha = ga * mix; surface.drawImage(set[fi + 1], dx, dy, w, w); surface.globalAlpha = ga; }
      surface.restore(); return; }
  }
  if (shipLooks[unit.type]) { drawLook(surface, shipLooks[unit.type], accent, hostile); surface.restore(); return; }
  polygon(model.shape, hostile ? '#492434' : '#294862', accent, surface);
  for (const [points, tone] of model.parts || []) polygon(points, tone === 'a' ? accent : '#b6d6e5', undefined, surface);
  if (model.ring) { const [rx, ry, w, h] = model.ring; surface.lineWidth = 3; surface.strokeStyle = accent; surface.beginPath(); surface.ellipse(rx, ry, w, h, 0, 0, tau); surface.stroke(); surface.lineWidth = 1; }
  if (model.canopy === 'slim') {
    polygon([[16,0],[6,2.6],[-6,2.4],[-9,0],[-6,-2.4],[6,-2.6]], hostile ? '#bc615f' : '#b6d6e5', undefined, surface);
    polygon([[12,0],[5,1.4],[1,0],[5,-1.4]], accent, undefined, surface);
  } else {
    polygon([[20,0],[1,3],[-12,12],[-9,3],[-14,0],[-9,-3],[-12,-12],[1,-3]], hostile ? '#bc615f' : '#b6d6e5', undefined, surface);
    polygon([[14,0],[1,3],[-5,0],[1,-3]], accent, undefined, surface);
  }
  surface.restore();
}

// Ugrókapu (Sanyi 2026-12-25): a tervezett arany gyűrűkapu (docs/Ugrokapu) két kész képből: álló gyűrű és forgó örvény. Az örvény színe a célpálya frakciója.
const gateArt = {};
function gateImage(name) { return gateArt[name] ??= Object.assign(new Image(), {src:'icons/kapu/' + name + '.webp'}); }
function gateTint(gate) { const to = maps[gate.to]; if (to.bossMap) return 'lila'; const f = to.base?.faction ?? to.faction; return ['kek', 'zold', 'piros', 'lila'][f ?? to.ter] || 'turkiz'; }
// az ugrás 3 másodperce: körbefutó ív (a kapu körül neked, a hajó körül a többieknek)
function jumpArc(x, y, r, part, color = '#ffffff', wide = 5) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = wide; ctx.strokeStyle = '#0a1a2499'; ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.stroke();
  ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.max(.02, Math.min(1, part)) * tau); ctx.stroke(); ctx.restore();
}
// Kattintható gomb a kapu alatt (mindig ugyanakkora a képernyőn): „Ugrás · T", ugrás közben visszaszámlálás és megszakítás
function jumpButton() {
  const gate = transit?.gate ?? (mode === 'play' ? nearbyGate() : null); if (!gate) return null;
  const w = 176, h = 38, x = (gate.x - camera.x) * camera.scale, y = Math.min((gate.y + jumpRadius - camera.y) * camera.scale + 32, viewHeight - 225); // a gyorssáv és a kategóriasor fölött marad
  return {x:x - w / 2, y:y - h / 2, w, h};
}
function overJumpButton(event) {
  const b = jumpButton(); if (!b) return false;
  const box = field.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
function drawJumpButton() {
  const b = jumpButton(); if (!b) return;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, c = 11;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(b.x + c, b.y); ctx.lineTo(b.x + b.w - c, b.y); ctx.lineTo(b.x + b.w, cy); ctx.lineTo(b.x + b.w - c, b.y + b.h); ctx.lineTo(b.x + c, b.y + b.h); ctx.lineTo(b.x, cy); ctx.closePath();
  ctx.fillStyle = field.jumpHover ? '#1d4a55f2' : '#0d2029e6'; ctx.fill();
  if (transit) { ctx.save(); ctx.clip(); ctx.fillStyle = '#3fe0c455'; ctx.fillRect(b.x, b.y, b.w * Math.min(1, (3 - transit.left) / 3), b.h); ctx.restore(); }
  ctx.strokeStyle = field.jumpHover ? '#d8fff6' : '#77ffd1'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f0fffb'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(transit ? Math.ceil(transit.left) + ' mp · Mégse (T)' : 'Ugrás (T)', cx, cy + 1);
  ctx.restore();
}
function drawGate(gate) {
  if (!onScreen(gate, jumpRadius + 40)) return; // a képen kívüli kaput nem rajzoljuk
  const active = transit?.gate === gate, inRange = distance(gate, player) <= jumpRadius, R = 62, k = R / 160;
  ctx.setLineDash([5, 6]); ring(gate.x, gate.y, jumpRadius, inRange ? '#81ffd6a9' : '#81ffd645'); ctx.setLineDash([]);
  const frame = gateImage('gyuru'), swirl = gateImage('orveny-' + gateTint(gate));
  gate.spin = (gate.spin || 0) + Math.min(.05, Math.max(0, elapsed - (gate.spinAt ?? elapsed))) * (active ? 5 : .6); gate.spinAt = elapsed;
  ctx.save(); ctx.translate(gate.x, gate.y);
  if (swirl.naturalWidth) { ctx.save(); ctx.rotate(gate.spin); ctx.globalAlpha = active ? 1 : .85; ctx.drawImage(swirl, -128 * k, -128 * k, 256 * k, 256 * k); ctx.restore(); }
  if (frame.naturalWidth) ctx.drawImage(frame, -256 * k, -256 * k, 512 * k, 512 * k);
  ctx.restore();
  if (active) jumpArc(gate.x, gate.y, jumpRadius, (3 - transit.left) / 3);
  for (const guard of gateGuards(gate)) {
    const attacker = active && targets.find(enemy => enemy.attacker);
    if (attacker) guard.angle = bearing(guard, attacker);
    if (!szerep()) ship(guard, false); // az Őrállást az epulet3d.js rajzolja
  }
  ctx.fillStyle = '#dcfff5';
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px system-ui';
  ctx.fillText(maps[gate.to].name + (maps[gate.to].bossMap ? ' · Bosskulcs' : ''), gate.x, gate.y - R - 52);
}

const galleryPortraits = [];
// Sanyi: a Hangárban is a 3D modellek látszódjanak. Ha nyitva a Hangár, másodpercenként újrarajzolja, amelyik modell közben betöltődött
setInterval(() => {
  if (!$('hangar')?.open || !window.ship3d || hudSettings.ships3d === false) return;
  for (const p of galleryPortraits) { if (p.done) continue; const file = p.type === 'admin' ? 'admin_' + ((typeof profile !== 'undefined' && adminLooks[profile.adminLook]) ? profile.adminLook : 'patko') : p.type;
    const sp = window.ship3d.sprite(file, ''); if (!sp) continue;
    // a széles (nagy szárnyú) 3D hajók is férjenek bele a kártya képébe (236×106)
    const xs = lookHull(shipLooks[p.type]).map(q => q[0]), w = sp.span * (Math.max(...xs) - Math.min(...xs)) * (models[p.type].size || 1), z = Math.min(p.zoom, 135 / w);
    p.surface.setTransform(1, 0, 0, 1, 0, 0); p.surface.clearRect(0, 0, p.surface.canvas.width, p.surface.canvas.height); p.surface.scale(z, z);
    ship({type:p.type, x:118 / z, y:53 / z, angle:-.21}, p.hostile, p.surface); p.done = true; }
}, 1000);
function buildGallery() {
  const dialog = $('hangar');
  const cards = [];
  for (const [type, model] of Object.entries(models)) {
    if ((model.admin || model.eventShip) && !profile.ships.includes(type)) continue;
    if (model.eventBeast) continue; // csak akkor látszik, ha megkaptad
    const card = document.createElement(model.hp ? 'button' : 'article');
    card.className = 'ship-card';
    const portrait = document.createElement('canvas');
    portrait.width = 236; portrait.height = 106;
    portrait.setAttribute('aria-hidden', 'true');
    const surface = portrait.getContext('2d');
    const zoom = 2.6 / (model.size || 1);
    surface.scale(zoom, zoom);
    ship({type, x:49 * 2.6 / zoom, y:21 * 2.6 / zoom, angle:-.21}, !model.hp && type !== 'guard', surface);
    // amíg a 3D modell nem töltődött be, a régi rajz látszik; a Hangár nyitásakor újrarajzolja 3D-re
    if (shipLooks[type] && model.hp) galleryPortraits.push({type, surface, zoom, hostile:!model.hp && type !== 'guard', done:false});
    const name = document.createElement('b');
    name.textContent = model.name;
    const role = document.createElement('span');
    role.textContent = model.role;
    card.append(portrait, name, role);
    if (model.hp) {
      const stats = document.createElement('span');
      stats.textContent = model.hp + ' páncél · ' + model.shield + ' pajzs · ' + model.speed + ' seb. · ' + model.damage + '× lézer' + (model.ability ? ' · Q: ' + model.ability.name + ' (' + model.ability.desc + ')' : '');
      const offer = document.createElement('small');
      offer.className = 'ship-offer';
      // Megvásárlás gomb a kártya alján: piros, amíg nem veheted meg (szint vagy pénz hiányzik), zöld, ha megveheted
      const buy = document.createElement('span'); buy.className = 'ship-buy'; buy.textContent = 'Megvásárlás';
      card.append(stats, offer, buy);
      const missing = () => {
        if (pilotLevel() < model.level) return 'Még ' + model.level + '. szint kell (most ' + pilotLevel() + '.)';
        const g = Math.max(0, (model.price || 0) - profile.credits), c = Math.max(0, (model.crystals || 0) - profile.crystals);
        return g || c ? 'Hiányzik: ' + [g ? fmt(g) + ' G' : '', c ? fmt(c) + ' ' + crystalName : ''].filter(Boolean).join(' + ') : '';
      };
      const mark = () => {
        const owned = profile.ships.includes(type);
        card.setAttribute('aria-pressed', String(hull === type));
        card.classList.toggle('locked', !owned);
        card.dataset.why = '';
        offer.textContent = owned ? (hull === type ? 'Ezzel repülsz' : 'Saját hajó · kiválasztás')
          : 'Ár: ' + [model.price ? fmt(model.price) + ' G' : '', model.crystals ? fmt(model.crystals) + ' ' + crystalName : ''].filter(Boolean).join(' + ') + ' · ' + model.level + '. szinttől';
        buy.hidden = owned; buy.classList.toggle('ok', !owned && !missing());
        buy.title = owned ? '' : missing() || 'Megveheted: kattints a vásárláshoz';
      };
      cards.push(mark);
      card.addEventListener('click', event => {
        if (!profile.ships.includes(type)) {
          // vásárolni csak a zöld gombbal lehet; máshová kattintva kiírja, mi hiányzik, újra kattintva visszaáll az árra,
          // és ha egy másik kártyára kattintasz, az előző is visszaáll
          const why = missing();
          if (why || !event.target.closest('.ship-buy')) {
            const showing = card.dataset.why === '1';
            cards.forEach(update => update());
            if (!showing) { offer.textContent = why || 'Megveheted: nyomd meg a zöld Megvásárlás gombot'; card.dataset.why = '1'; }
            return;
          }
          profile.credits -= model.price; profile.crystals -= model.crystals || 0;
          profile.ships.push(type);
          notify('Új hajó a hangárban · ' + model.name);
        }
        if (type !== hull) leaveGear(cfgNo(), hull); // ha a konfiguráció mentése ki van kapcsolva, a régi hajóról lekerül
        const valt = type !== hull; hull = type; profile.hull = type; if (valt) confLoad(); saveProfile();
        if (mode === 'intro' || mode === 'over') reset();
        else if (player) { player.type = type; player.hp = maxHp(); player.shield = shieldCapacity(); refreshSlots?.(); hud(); notify('Most ezzel repülsz: ' + model.name + ' · ' + configName(cfgNo()) + ': ' + gearSummary(cfgNo())); }
        cards.forEach(updateCard => updateCard());
        dialog.close();
      });
    }
    $('gallery').append(card);
  }
  cards.forEach(mark => mark());
  $('open-hangar').addEventListener('click', () => {
    // repülés közben a saját anyahajó zöld körében is lehet hajót váltani
    const free = mode === 'intro' || mode === 'over' || canRefit();
    for (const card of $('gallery').querySelectorAll('button')) card.disabled = !free;
    let tip = $('hangar-tip');
    if (!tip) { tip = document.createElement('p'); tip.id = 'hangar-tip'; tip.className = 'skill-tip'; $('gallery').before(tip); }
    tip.textContent = free ? '' : 'Hajót váltani a saját anyahajód zöld körén belül vagy a kezdőképernyőn lehet.';
    tip.hidden = free;
    cards.forEach(mark => mark());
    if (document.body.classList.contains('ujgui')) { if (!dialog.open) dialog.show(); } else dialog.showModal();
  });
  $('close-hangar').addEventListener('click', () => dialog.close());
  addEventListener('keydown', event => { if (event.key === 'Escape' && dialog.open && !dialog.matches(':modal')) { event.preventDefault(); event.stopImmediatePropagation(); dialog.close(); } }, true);
  if (galleryView && !portraitPhone.matches) dialog.showModal();
}

function drawRock(rock) {
  ctx.save(); ctx.translate(rock.x, rock.y); ctx.rotate(rock.angle + elapsed * rock.spin);
  const vertices = rock.facets.map((size, i) => {
    const angle = i * tau / rock.facets.length;
    return [Math.cos(angle) * rock.r * size, Math.sin(angle) * rock.r * size * .82];
  });
  polygon(vertices, '#282944', '#363553');
  vertices.forEach((point, i) => polygon([[-rock.r * .24, -rock.r * .19], point, vertices[(i + 1) % vertices.length]],
    ['#41405a', '#33314b', '#24253b', '#292a43', '#36324c', '#57445c', '#51435c', '#60516b', '#4b415d'][i]));
  ctx.restore();
}

function centerCamera() {
  camera.follow = true;
  camera.centerX = player.x;
  camera.centerY = player.y;
  for (const key of ['w', 'a', 's', 'd']) keys.delete(key);
  $('center-camera').setAttribute('aria-pressed', 'true');
}

function panCamera(dt) {
  const x = Number(keys.has('d')) - Number(keys.has('a'));
  const y = Number(keys.has('s')) - Number(keys.has('w'));
  if (!x && !y) return;
  if (camera.follow) {
    camera.centerX = player.x;
    camera.centerY = player.y;
    camera.follow = false;
    $('center-camera').setAttribute('aria-pressed', 'false');
  }
  const step = 510 * dt / (camera.scale * Math.hypot(x, y));
  camera.centerX = clamp(camera.centerX + x * step, 0, width);
  camera.centerY = clamp(camera.centerY + y * step, 0, height);
}

const ownPilotLabel = $('own-pilot-label');
const ownFaction = $('own-faction');
const ownRank = $('own-rank');

function renderOwnPilot() {
  const x = (player.x - camera.x) * camera.scale;
  const y = (player.y - camera.y) * camera.scale;
  ownPilotLabel.hidden = mode !== 'play' || !player.hp || x < 0 || x > viewWidth || y < 0 || y > viewHeight;
  if (ownPilotLabel.hidden) return;
  ownPilotLabel.style.transform = 'translate(' + x + 'px,' + (y + (22 + plateDrop(player)) * camera.scale + 5) + 'px) translateX(-50%)';

  const faction = factions[profile.faction];
  if (ownFaction.textContent !== faction.letter) {
    ownFaction.textContent = faction.letter;
    ownFaction.style.color = faction.color;
    ownFaction.title = faction.name;
    ownFaction.setAttribute('aria-label', faction.name);
  }
  const rank = rankInfo();
  if (ownRank.title !== rank.name) {
    ownRank.title = rank.name;
    ownRank.setAttribute('aria-label', rank.name);
    ownRank.innerHTML = rankBadge(rank.index);
  }
  const level = String(pilotLevel()); if ($('own-level').textContent !== level) $('own-level').textContent = level;
  const nap = $('own-top'), en = !!aiTop && !aiTop.p; if (nap.dataset.n !== String(en)) { nap.dataset.n = en; nap.innerHTML = en ? sunBadge() : ''; nap.title = en ? 'Te vagy a galaxis elsője' : ''; }
  const place = $('own-place'), frak = ownFrak(), pk = profile.faction + '|' + frak + '|' + aiMyPlace; if (place.dataset.n !== pk) { place.dataset.n = pk; place.innerHTML = (frak ? frakBadge(profile.faction, frak) : '') + (frak < 3 ? placeBadge(aiMyPlace) : ''); place.title = (frak ? frakNevek[profile.faction][frak - 1] + (aiMyPlace ? ' · ' : '') : '') + (!aiMyPlace ? '' : 'A frakciód ' + aiMyPlace + '. helyezettje'); }
  const title = titleInfo(profile.title), cim = $('own-title'), key = title ? title.text : ''; if (cim.title !== key) { cim.title = key; cim.innerHTML = title ? titleIcon(title.tier, title.sym, title.num) : ''; }
}

let liveUnits = new Set(), liveMax = 14; // tömegben 6: a többi kész képből (LOD), 2026-12-25
function render() {
  const w = viewWidth, h = viewHeight;
  const scale = clamp(Math.min(w / 860, h / 560), .65, 1.55) / (hudSettings.zoom || 1);
  const sceneWidth = w / scale, sceneHeight = h / scale;
  camera.scale = scale;
  if (camera.follow) {
    camera.centerX = player.x;
    camera.centerY = player.y;
  }
  camera.x = camera.centerX - sceneWidth / 2;
  camera.y = camera.centerY - sceneHeight / 2;
  renderOwnPilot();

  if (backdrop) {
    ctx.clearRect(0, 0, w, h);
    backdrop.render({w, h, camX: camera.centerX, camY: camera.centerY, worldW: width, worldH: height, scale, sector: maps[sector].look, coarse: matchMedia('(pointer: coarse)').matches});
    window.HatterElet?.draw(ctx, {w, h, camX: camera.centerX, camY: camera.centerY, worldW: width, worldH: height, scale, sector: maps[sector].look}); // gépesített halrajok a háttérben
  } else {
  ctx.fillStyle = '#08091a'; ctx.fillRect(0, 0, w, h);
  if (bg.complete && bg.naturalWidth) {
    const factor = Math.max((w + 95) / bg.width, (h + 95) / bg.height);
    const bw = bg.width * factor, bh = bg.height * factor;
    ctx.drawImage(bg, (w - bw) / 2 - (camera.centerX / width - .5) * 80, (h - bh) / 2 - (camera.centerY / height - .5) * 80, bw, bh);
    ctx.fillStyle = '#05081836'; ctx.fillRect(0, 0, w, h);
  } else {
    for (const [x, y, color] of [[.85, .44, '#6d245f'], [.24, .12, '#184852'], [.54, .72, '#412671']]) {
      const nebula = ctx.createRadialGradient(w*x, h*y, 0, w*x, h*y, Math.max(w,h)*.42);
      nebula.addColorStop(0, color); nebula.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula; ctx.fillRect(0, 0, w, h);
    }
  }
  ctx.fillStyle = maps[sector].tint; ctx.fillRect(0, 0, w, h);
  for (const [x, y, size, alpha] of stars) {
    const sx = ((x * w - camera.x * .09) % w + w) % w;
    const sy = ((y * h - camera.y * .09) % h + h) % h;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#bcdcf9'; ctx.fillRect(sx, sy, size, size);
  }
  ctx.globalAlpha = 1;
  }

  ctx.save(); ctx.scale(scale, scale); ctx.translate(-camera.x, -camera.y);
  ctx.strokeStyle = '#75fff258'; ctx.setLineDash([6, 12]); ctx.strokeRect(1, 1, width - 2, height - 2); ctx.setLineDash([]);
  // a határon túl: sugárzó, vöröses sáv, kifelé egyre sűrűbb
  for (let k = 1; k <= 4; k++) { const e = outerLimit * k / 4; ctx.fillStyle = 'rgba(255,40,40,.07)'; ctx.fillRect(-e, -e, width + 2 * e, e); ctx.fillRect(-e, height, width + 2 * e, e); ctx.fillRect(-e, 0, e, height); ctx.fillRect(width, 0, e, height); }
  ctx.strokeStyle = '#ff5a4a88'; ctx.lineWidth = 3; ctx.strokeRect(-outerLimit, -outerLimit, width + outerLimit * 2, height + outerLimit * 2); ctx.lineWidth = 1;
  const viewLeft = camera.x - 80, viewTop = camera.y - 80, viewRight = camera.x + viewWidth / camera.scale + 80, viewBottom = camera.y + viewHeight / camera.scale + 80;
  // Sanyi: remegtek a hajók. Élő 3D animáció csak a képen látható hajóknak jár, és aki egyszer megkapta, megtartja
  // (különben képkockánként váltogattak az élő és a kész kép között). A saját hajód mindig élő.
  { const on = u => u.hp > 0 && u.x > viewLeft - 120 && u.x < viewRight + 120 && u.y > viewTop - 120 && u.y < viewBottom + 120;
    let n = 0; for (const u of targets) if (on(u)) n++; if (n > 22) liveMax = 6; else if (n < 16) liveMax = 14; // két határ, hogy ne váltogasson
    const keep = new Set([player]); if (selected && selected.hp > 0 && targets.includes(selected) && on(selected)) keep.add(selected);
    for (const u of liveUnits) if (u !== player && targets.includes(u) && on(u) && keep.size < liveMax) keep.add(u);
    for (const u of targets) { if (keep.size >= liveMax) break; if (!keep.has(u) && on(u)) keep.add(u); }
    liveUnits = keep; }
  rocks.forEach((rock, index) => {
    const moved = sector === 0 ? rock : {...rock, x:(rock.x + 169 * sector + index * 23) % width, y:(rock.y + 261 * sector) % height};
    if (moved.x < viewLeft || moved.x > viewRight || moved.y < viewTop || moved.y > viewBottom) return;
    if (maps[sector].base && distance(moved, maps[sector].base) < 620) return;
    drawRock(moved);
  });
  maps[sector].gates.forEach(drawGate);
  palyaRajz();
  if (maps[sector].base && onScreen(maps[sector].base, baseRange + 60)) { const b = maps[sector].base; drawBaseRings(b); ctx.save(); ctx.translate(b.x, b.y); ctx.scale(bazisMeret, bazisMeret); ctx.translate(-b.x, -b.y); drawMothership(b); ctx.restore(); }
  // zsákmányok a közös rajzolóval (ship-looks.js · drawLoot): üvegcse, ércek, ládák, eseményládák
  const eventLoot = {winter:'jeg', valentine:'sziv', spring:'tojas', summer:'nap', harvest:'tok'};
  const lootList = [];
  for (const drop of drops) {
    if (drop.x < viewLeft || drop.x > viewRight || drop.y < viewTop || drop.y > viewBottom) continue;
    if (drop.event && !(window.loot3d && hudSettings.loot3d !== false) && eventCrateImg(drop.event)) { const im = eventCrateImg(drop.event), w = 46 + Math.sin(elapsed * 2 + drop.x) * 2; ctx.save(); ctx.translate(drop.x, drop.y + Math.sin(elapsed * 1.6 + drop.y) * 3); ctx.shadowColor = seasonalEvents.find(e => e.key === drop.event)?.color || '#fff'; ctx.shadowBlur = 16; ctx.drawImage(im, -w / 2, -w / 2, w, w); ctx.restore(); continue; }
    const id = drop.event ? 'ev_' + drop.event : drop.chest ? (drop.chest === 'star' ? 'csillag' : 'kaloz') : drop.bonus ? 'feny' : drop.wisp ? 'lidercfeny' : drop.xshard ? 'xenorit'
      : drop.box ? 'roncs' : drop.hunter ? 'vadasz' : drop.xenit ? 'xyrium' : ['ferron', 'nebulit', 'pyrion'][drop.mineral ?? 0] || 'ferron';
    const size = drop.wisp ? 26 : drop.event || drop.chest || drop.bonus || drop.box || drop.hunter ? 29 : drop.xenit ? 23 : 20;
    lootList.push({drop, id, x:drop.x, y:drop.y, size});
  }
  // a lerakott aknák és a bomba is 3D (a színes gyűrű alatta marad, hogy látszódjon a fajtája)
  for (const mine of mines) lootList.push({drop:mine, id:'m_' + (mine.kind || 'mine'), x:mine.x, y:mine.y, size:30});
  for (const b of bombFx) lootList.push({drop:b, id:'m_bomb', x:b.x, y:b.y, size:24 + (0.7 - b.life) * 30});
  // igazi 3D modellek (loot3d.js), ami még nincs betöltve, az a régi rajzzal
  const drawn3d = window.loot3d && hudSettings.loot3d !== false ? window.loot3d.draw(ctx, lootList, {x:camera.x, y:camera.y, w:viewWidth / camera.scale, h:viewHeight / camera.scale, pw:viewWidth, ph:viewHeight}) : null;
  for (const e of lootList) if (!drawn3d?.has(e.drop) && !/^m_/.test(e.id) && !(e.drop.event && eventCrateImg(e.drop.event))) drawLoot(ctx, e.id, e.x, e.y, e.size, elapsed + (e.drop.phase ?? (e.x + e.y) * .01));
  for(const mine of mines) { const c=mineTypes[mine.kind||'mine'].color; ring(mine.x,mine.y,8,c); ring(mine.x,mine.y,3+Math.abs(Math.sin(elapsed*4))*3,c); }
  if (player.destination) ring(player.destination.x, player.destination.y, 10, '#8bffe5aa');
  rajElokeszit(targets.filter(u => u.aiId !== undefined && u.hp > 0 && u.gear?.drones.length && u.x > viewLeft - 120 && u.x < viewRight + 120 && u.y > viewTop - 120 && u.y < viewBottom + 120));
  for (const enemy of targets) {
    if (enemy !== selected && !onScreen(enemy, 260 + 160 * (models[enemy.type]?.size || 1))) continue; // a képen kívül semmi nem látszana belőle
    const near = enemy.gear && enemy.x > viewLeft - 120 && enemy.x < viewRight + 120 && enemy.y > viewTop - 120 && enemy.y < viewBottom + 120;
    if (near) drawAiDrones(enemy, ctx);
    ship(enemy, enemy.faction===undefined);
    if (near) drawAiMira(enemy, ctx);
    if (enemy.jump > 0 && enemy.aiId !== undefined) jumpArc(enemy.x, enemy.y, 34, (3 - enemy.jump) / 3, factions[enemy.faction].color, 3); // ugrani készül
    pilotLabel(enemy); monsterLabel(enemy);
    drawUnitBars(enemy);
    if (selected === enemy) ring(enemy.x, enemy.y, 28, '#5dff9a'); // a kijelölt célpont köre is zöld
    hexShield(enemy); pajzsJel(enemy);
  }
  const sceneK = ctx.getTransform().a;
  for (const shot of shots) {
    if (!onScreen(shot, shot.rocket ? 500 : 90)) continue;
    if (shot.rocket) { drawRocketTrail(ctx, shot); continue; }
    if (shot.style) { drawMonsterShot(ctx, shot); continue; }
    ctx.strokeStyle = shot.color ?? (shot.hostile ? '#ff9878' : shot.guard ? '#a7ffa9' : '#9bd7ff');
    ctx.lineWidth = shot.ammo === 'x6' ? 6 : shot.hostile && !shot.ammo ? 2 : 3;
    if (shot.ammo === 'ion') {
      ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10;
      const a = Math.atan2(shot.vy, shot.vx);
      for (const back of [0, .016]) { ctx.beginPath(); ctx.ellipse(shot.x - shot.vx * back, shot.y - shot.vy * back, 3, 8, a, 0, tau); ctx.stroke(); }
      ctx.shadowBlur = 0; continue;
    }
    // lézersugár (Sanyi 2026-12-24: „miért van fehér pötty az elején?”): végig a cella színe, hátul elhalványul, középen világosabb csík; pötty nincs
    const len = Math.max(1, Math.round(Math.hypot(shot.vx, shot.vy) * (shot.ammo === 'x6' ? .038 : .026))), art = laserImage(ctx.strokeStyle, ctx.lineWidth, shot.ammo === 'x6' ? 18 : 10, len, sceneK);
    ctx.save(); ctx.translate(shot.x, shot.y); ctx.rotate(Math.atan2(shot.vy, shot.vx)); ctx.drawImage(art.img, art.x, -art.h / 2, art.w, art.h); ctx.restore();
  }
  ctx.shadowBlur = 0; ctx.lineWidth = 1;
  if (player.hp) {
    anchorDraw(ctx);
    if (playerCloak) ctx.globalAlpha = .35;
    drawDrones(player, ctx);
    ship(player, false);
    drawPet(ctx);
    ctx.globalAlpha = 1;
    drawRepairDrone(ctx);
    if (skillMaxed('shieldTech') && player.shield > 0) pajzsGomb(player);
    pajzsJel(player);
    hexShield(player);
    if (player.flash) ring(player.x, player.y, 24 + (1 - player.flash * 4) * 8, player.shield ? '#86c9ff' : '#ff876c');
    const barY = player.y + 22 + plateDrop(player) + 34 / camera.scale;
    unitBars(player.x, barY, player.hp, maxHp(), player.shield, shieldCapacity(), 50, armorPoints(), platesOn() ? armorMax() : 0);
    formationBadge(player.x - 39, barY + 6); // alakzatjel a csík előtt

  }
  novaDraw(ctx);
  drawFireballs(ctx);
  drawTitanFx(ctx);
  drawRangeChip(ctx);
  ctx.globalCompositeOperation = 'lighter';
  for (const spark of sparks) {
    if (!spark.glow || !onScreen(spark, 60)) continue;
    const t = spark.life / spark.max, r = spark.size * (.4 + t * .6);
    ctx.globalAlpha = Math.min(1, t * 1.6);
    ctx.drawImage(sparkImage(spark.color), spark.x - r * 2.2, spark.y - r * 2.2, r * 4.4, r * 4.4);
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const spark of sparks) {
    if (spark.glow) continue;
    ctx.globalAlpha = Math.min(1, spark.life * 3);
    ctx.fillStyle = spark.color; ctx.fillRect(spark.x, spark.y, 3, 3);
  }
  ctx.globalAlpha = 1;
  window.chatDraw?.(ctx); // szövegbuborékok, emojik: cset.js
  ctx.restore();
  drawJumpButton(); window.FP?.gombRajz();
  window.ship3d?.liveFlush?.(); // az élő hajók közös képe a következő képkockához

  { const most = performance.now(); if (most - radarIdo >= (targets.length > 25 ? 48 : 30)) { radarIdo = most; radarRajz(); } } nagyTerkepRajz(); // a radar másodpercenként 20–33-szor elég (tömegben 3-4 ms volt képkockánként)
}
// kattintás a nagy térképen: kijelöli a célt (zöld: mehet, piros: nincs meg hozzá a processzor), az Indulás gombra a robotpilóta odaviszi a hajót
// (Sanyi 2026-12-25); kapura, épületre közel kattintva pontosan arra áll.
// Bármelyik mozgásbillentyű vagy a pályára kattintás visszaveszi a kormányt.
const robotFej = '<svg viewBox="0 0 40 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-label="robotpilóta ide megy"><rect x="3" y="6" width="15" height="11" rx="3"/><path d="M10.5 6V2.6M1 10v3M20 10v3M8 14.2h5M25 11.5h12M32.5 7l4.5 4.5-4.5 4.5"/><circle cx="7.7" cy="10.3" r="1.1" fill="currentColor"/><circle cx="13.3" cy="10.3" r="1.1" fill="currentColor"/></svg>';
let terkepJel = null; // a kijelölt, még el nem indított cél
function terkepJelMost() { // ami most látszik: a kijelölt cél, vagy ahová épp repül
  if (terkepJel && (terkepJel.sector !== sector || !(player.hp > 0))) terkepJel = null;
  if (terkepJel) return {...terkepJel, ok:!!cpuOn('autopilot'), megy:false};
  return player.destination?.auto && player.hp > 0 ? {...player.destination, ok:true, megy:true} : null;
}
function terkepIndul() { // az Indulás / Megállás gomb
  const c = terkepJelMost(); if (!c || mode !== 'play' || transit) return;
  if (c.megy) { player.destination = null; return; }
  if (!c.ok) { notify(profile.cpu?.autopilot ? 'A Robotpilóta-processzor nincs a hajón: tedd be a Szerelődokkban' : 'Ehhez Robotpilóta-processzor kell (Bolt › Processzor)'); return; }
  player.destination = {x:c.x, y:c.y, auto:true}; terkepJel = null;
}
function terkepCel(event) {
  if (mode !== 'play' || !nagyTerkep || !(player.hp > 0) || transit) return;
  const b = nagyTerkep.getBoundingClientRect(), o = 3 * 1.9, sx = (b.width - 2 * o) / width, sy = (b.height - 2 * o) / height, px = event.clientX - b.left, py = event.clientY - b.top;
  const helyek = [...maps[sector].gates, ...Object.values(palyaHely[szerep()] || {}), ...(maps[sector].base ? [maps[sector].base] : [])];
  const kozel = helyek.map(u => [u, Math.hypot(o + u.x * sx - px, o + u.y * sy - py)]).filter(v => v[1] < 14).sort((a, c) => a[1] - c[1])[0]?.[0];
  const p = kozel || {x:(px - o) / sx, y:(py - o) / sy};
  terkepJel = {x:clamp(p.x, 0, width), y:clamp(p.y, 0, height), sector};
}
// a nagyító gomb térképe (Sanyi 2026-12-25): ugyanaz a rajz és ugyanakkora jelek, mint a kerek radaron, de az egész pálya látszik, a kapuk és épületek nevével
let nagyTerkep = null, nagyTerkepIdo = 0, radarIdo = 0; // a vászna, ha nyitva van (ujgui.js)
function nagyTerkepRajz() {
  if (!nagyTerkep || mode === 'menu') return; const most = performance.now(); if (most - nagyTerkepIdo < 40) return; nagyTerkepIdo = most;
  const cw = nagyTerkep.clientWidth, ch = nagyTerkep.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (!cw) return;
  if (nagyTerkep.width !== Math.round(cw * dpr)) { nagyTerkep.width = Math.round(cw * dpr); nagyTerkep.height = Math.round(ch * dpr); }
  const kicsi = radar; radar = nagyTerkep.getContext('2d');
  try { radarRajz({s:1.9 * dpr, w:cw / 1.9, h:ch / 1.9}); } finally { radar = kicsi; }
}
function radarRajz(nagy) {
  { // kerek radar (új felület): a 160×100-as térképet a kör közepére méretezi
    const rw = radar.canvas.width, rh = radar.canvas.height; radar.setTransform(1, 0, 0, 1, 0, 0); radar.clearRect(0, 0, rw, rh);
    var roundRadar = nagy || rw === rh && rw !== 160;
    if (nagy) radar.setTransform(nagy.s, 0, 0, nagy.s, 0, 0); else
    if (roundRadar) {
      // Sanyi: az egész kör a radar, nincs benne a régi téglalap keret. A hajó van középen, a kör átmérője a térkép magasságát fedi
      const s = rw / 100, px = 3 + player.x / width * 154, py = 3 + player.y / height * 94;
      radar.beginPath(); radar.arc(rw / 2, rh / 2, rw / 2, 0, tau); radar.clip();
      radar.setTransform(s, 0, 0, s, rw / 2 - px * s, rh / 2 - py * s);
    } }
  radar.strokeStyle = '#9dcfff24';
  if (!roundRadar) radar.strokeRect(2, 2, 156, 96);
  if (nagy) radar.lineWidth = .5;
  const MX = nagy ? nagy.w - 6 : 154, MY = nagy ? nagy.h - 6 : 94;
  radar.strokeRect(camera.x / width * MX + 3, camera.y / height * MY + 3, viewWidth / camera.scale / width * MX, viewHeight / camera.scale / height * MY);
  // Sanyi radarjelei (vázlat: docs/gui-vazlatok/radar-jelek-terv.png)
  const RX = u => 3 + u.x / width * MX, RY = u => 3 + u.y / height * MY;
  const rTri = (u, r, c, ang) => { const x = RX(u), y = RY(u); radar.beginPath();
    for (const [a, k] of [[0, 1], [2.44, .75], [3.84, .75]]) radar.lineTo(x + Math.cos(ang + a) * r * k, y + Math.sin(ang + a) * r * k);
    radar.closePath(); radar.fillStyle = c; radar.fill(); radar.lineWidth = .35; radar.strokeStyle = '#000'; radar.stroke(); };
  const rDot = (u, r, c) => { radar.fillStyle = c; radar.beginPath(); radar.arc(RX(u), RY(u), r, 0, tau); radar.fill(); };
  const rX = (u, r, c) => { const x = RX(u), y = RY(u); radar.strokeStyle = c; radar.lineWidth = .7; radar.beginPath(); radar.moveTo(x - r, y - r); radar.lineTo(x + r, y + r); radar.moveTo(x - r, y + r); radar.lineTo(x + r, y - r); radar.stroke(); };
  const rPlus = (u, r, c) => { const x = RX(u), y = RY(u); radar.strokeStyle = c; radar.lineWidth = .7; radar.beginPath(); radar.moveTo(x - r, y); radar.lineTo(x + r, y); radar.moveTo(x, y - r); radar.lineTo(x, y + r); radar.stroke(); };
  const rStar = (u, r, c) => { const x = RX(u), y = RY(u); radar.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; radar.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    radar.closePath(); radar.fillStyle = c; radar.fill(); };
  for (const d of drops) {
    if (d.wisp) rPlus(d, 1.5, '#c79bff');                       // Lidércfény: lila kereszt
    else if (d.event) { radar.fillStyle = '#fff200'; radar.fillRect(RX(d) - 1.3, RY(d) - 1.3, 2.6, 2.6); } // eseménydoboz: citromsárga kocka
    else if (d.chest) rStar(d, 2, '#ffd23c');                   // láda: sárga csillag
    else if (d.box || d.bonus || d.hunter) rX(d, 1.2, '#ff5a6a'); // bármilyen zsákmány: piros X
    else rDot(d, .8, '#9fb6cc');                                // bármilyen lebegő érc: szürkéskék pötty
  }
  for (const g of maps[sector].gates) { radar.strokeStyle = '#6dffe0'; radar.lineWidth = .8; radar.beginPath(); radar.arc(RX(g), RY(g), 2.6, 0, tau); radar.stroke(); }
  const base = maps[sector].base;
  palyaRadar(RX, RY);
  if (base) { const c = factions[base.faction].color, x = RX(base), y = RY(base); radar.strokeStyle = c; radar.lineWidth = .8; radar.strokeRect(x - 2.6, y - 2.6, 5.2, 5.2); radar.fillStyle = c; radar.fillRect(x - 1, y - 1, 2, 2); }
  for (const unit of targets) {
    if (!(unit.hp > 0)) continue;
    if (unit.worldBoss || models[unit.type]?.boss) { // boss: nagy piros kör fehér szegéllyel, villog
      if (Math.sin(elapsed * 6) > -.3) { rDot(unit, 2.8, '#ff2a5a'); radar.strokeStyle = '#fff'; radar.lineWidth = .5; radar.stroke(); }
    } else if (factions[unit.faction]) rTri(unit, 4.6, unit.faction === profile.faction ? '#4aa8ff' : '#ff4a4a', unit.angle || 0); // pilóták: kék szövetséges, piros ellenség
    else rDot(unit, 1.2, '#ffa040');                            // kalóz, lény, drón: narancs kör
  }
  // M.I.R.A.-k: a gazda színével, kis kétágú M.I.R.A.-alak (Sanyi választása, 2026-12-25). A hajó mellett repül, ezért a jele legalább annyira
  // kijjebb kerül, hogy a hajó nagyobb jele ne takarja el
  const rMira = (m, owner, c) => { const ox = RX(owner), oy = RY(owner); let x = RX(m), y = RY(m), far = Math.hypot(x - ox, y - oy);
    if (far < 6) { const a = far > .01 ? Math.atan2(y - oy, x - ox) : Math.PI; x = ox + Math.cos(a) * 6; y = oy + Math.sin(a) * 6; }
    radar.save(); radar.translate(x, y); radar.rotate(m.angle || 0); radar.scale(.9, .9); radar.fillStyle = c; radar.strokeStyle = '#000'; radar.lineWidth = .3;
    radar.beginPath(); radar.moveTo(2.9, -1.25); radar.lineTo(.5, -1.65); radar.arc(0, 0, 1.65, -1.2, 1.2, true); radar.lineTo(2.9, 1.25); radar.lineTo(1.1, .55); radar.lineTo(1.1, -.55); radar.closePath(); radar.fill(); radar.stroke();
    radar.beginPath(); radar.arc(0, 0, .65, 0, tau); radar.fillStyle = '#04161a'; radar.fill(); radar.restore(); };
  for (const unit of targets) if (unit.hp > 0 && unit.mira && !(unit.mira.down > 0) && factions[unit.faction]) rMira(unit.mira, unit, unit.faction === profile.faction ? '#4aa8ff' : '#ff4a4a');
  if (pet.on) rMira(pet, player, '#4dff88');
  const cel = terkepJelMost(), celSzin = cel?.ok ? '#4dff88' : '#ff6a6a'; // a térképen kijelölt cél: szaggatott út és célkereszt
  if (cel) { const x = RX(cel), y = RY(cel); radar.save(); radar.strokeStyle = celSzin; radar.lineWidth = .7; radar.globalAlpha = .7; radar.setLineDash([3, 2.4]); radar.beginPath(); radar.moveTo(RX(player), RY(player)); radar.lineTo(x, y); radar.stroke();
    radar.setLineDash([]); radar.globalAlpha = 1; radar.lineWidth = .9; radar.beginPath(); radar.arc(x, y, 3.4, 0, tau); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { radar.moveTo(x + a * 2, y + c * 2); radar.lineTo(x + a * 5, y + c * 5); } radar.stroke(); radar.restore(); }
  if (player.hp > 0) rTri(player, 5.2, '#4dff88', player.angle || 0); // te: zöld nyíl
  if (nagy) { // feliratok: a jel alatt, vagy fölötte, ha alul nem fér el (képpontban írjuk, különben a kis betűk szétcsúsznak)
    radar.setTransform(1, 0, 0, 1, 0, 0); radar.font = '600 ' + 6.4 * nagy.s + 'px system-ui'; radar.letterSpacing = '0px'; radar.textBaseline = 'middle'; radar.textAlign = 'center'; radar.lineJoin = 'round';
    const nev = (u, t, c, r) => { const f = radar.measureText(t).width / 2 / nagy.s + 2, y = RY(u); const x = Math.max(f, Math.min(nagy.w - f, RX(u))), yy = y + r + 5 > nagy.h - 3 ? y - r - 4 : y + r + 4.5;
      radar.strokeStyle = '#04101a'; radar.lineWidth = 1.6 * nagy.s; radar.strokeText(t, x * nagy.s, yy * nagy.s); radar.fillStyle = c; radar.fillText(t, x * nagy.s, yy * nagy.s); };
    for (const g of maps[sector].gates) if (maps[g.to]) nev(g, maps[g.to].name, '#8dffe8', 2.8);
    palyaNevLista(nev); if (base) nev(base, 'Anyahajó', '#ffffff', 3);
  }
}

function resize() {
  viewWidth = field.clientWidth; viewHeight = field.clientHeight;
  const dpr = perfScale(Math.min(2, window.devicePixelRatio || 1), viewHeight);
  field.width = Math.round(viewWidth * dpr); field.height = Math.round(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Mire kattintott? (Sanyi 2026-12-26: „alig bírok rákattintani a szörnyekre, ha kicsik, ha nagyok”)
// A teljes látható test számít, a kicsiknél legalább 40 képpont (érintőn 54); a névtábla és a csíkok is. Ha több is ott van, az nyer, amelyiknek a közepéhez arányosan közelebb vagy; az ellenfél megelőzi a társat
function celMeret(unit) { const v = unit.faction === undefined ? (unit.rank === 8 ? 1.5 : unit.rank === 4 ? 1.25 : 1) : 1, m = models[unit.type] || {}; return Math.max(npcLen3d[unit.type] ? npcLen3d[unit.type] * v * .56 : 0, 24 * (m.size || 1) * v) + 6; }
// a nagyoknál csak maga a test számít (Sanyi 2026-12-26: „a nagynál túl nagy”): a képük körvonala, a mellette lévő üres hely repülésre marad
const celMaszkok = {};
function celMaszk(type) {
  if (celMaszkok[type] !== undefined) return celMaszkok[type]; const sp = window.ship3d?.sprite('npc_' + type, ''); if (!sp) return null;
  const n = 96, cv = new OffscreenCanvas(n, n), c = cv.getContext('2d', {willReadFrequently:true}); c.drawImage(sp.img, 0, 0, n, n); const d = c.getImageData(0, 0, n, n).data, bit = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) bit[i] = d[i * 4 + 3] > 40 ? 1 : 0; return celMaszkok[type] = {n, bit, span:sp.span};
}
// amit éppen a képernyőn látsz belőle (a teste mozog, kígyózik): a kirajzolt képéből, legfeljebb negyed másodpercenként újraolvasva
const celOlvas = new OffscreenCanvas(96, 96).getContext('2d', {willReadFrequently:false});
function celElo(u) {
  const K = u.celKep, most = performance.now(); if (!K || most - K.at > 200) return null; if (u.celBit && most - u.celBit.at < 250) return u.celBit;
  const n = 96; celOlvas.clearRect(0, 0, n, n); celOlvas.drawImage(K.p.img, K.p.sx, K.p.sy, K.p.s, K.p.s, 0, 0, n, n); const d = celOlvas.getImageData(0, 0, n, n).data, bit = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) bit[i] = d[i * 4 + 3] > 40 ? 1 : 0; return u.celBit = {n, bit, w:K.w, at:most};
}
function celTesten(u, dx, dy, tur) { // tur: ennyivel mellé is jó
  const E = celElo(u);
  if (E) { for (let i = 0; i < 9; i++) { const q = i * Math.PI / 4, x = Math.floor(((dx + (i < 8 ? Math.cos(q) * tur : 0)) / E.w + .5) * E.n), y = Math.floor(((dy + (i < 8 ? Math.sin(q) * tur : 0)) / E.w + .5) * E.n); if (x >= 0 && y >= 0 && x < E.n && y < E.n && E.bit[y * E.n + x]) return true; } return false; }
  const m = celMaszk(u.type); if (!m) return Math.hypot(dx, dy) < celMeret(u) * .6; // amíg a képe tölt
  const w = m.span * npcLen3d[u.type] * (u.rank === 8 ? 1.5 : u.rank === 4 ? 1.25 : 1), a = u.viewAngle ?? u.angle, C = Math.cos(a), S = Math.sin(a), ky = Math.cos(viewTilt());
  for (let i = 0; i < 9; i++) { const q = i * Math.PI / 4, X = dx + (i < 8 ? Math.cos(q) * tur : 0), Y = (dy + (i < 8 ? Math.sin(q) * tur : 0)) / ky, x = Math.floor(((X * C + Y * S) / w + .5) * m.n), y = Math.floor(((Y * C - X * S) / w + .5) * m.n); if (x >= 0 && y >= 0 && x < m.n && y < m.n && m.bit[y * m.n + x]) return true; }
  return false;
}
function celAlatt(world, ujj) {
  const k = 1 / camera.scale, min = (ujj ? 54 : 40) * k; let jo = null, pont = 1;
  const probal = (u, r, alja) => {
    const dx = world.x - u.x, dy = world.y - u.y; let p = Math.hypot(dx, dy) / r;
    if (p <= 1 && r > min && u.faction === undefined && npcLen3d[u.type] && !celTesten(u, dx, dy, (ujj ? 18 : 11) * k)) p = 2;
    if (p > 1 && alja && dy > alja - 28 && dy < alja && Math.abs(dx) < 52) p = .97; // névtábla, csíkok
    if (p <= 1) { if (u.isMira) p = .25 + p * .75; if (isAlly(u.isMira ? u.owner : u)) p = 1 + p; if (!jo || p < pont) { jo = u; pont = p; } }
  };
  for (const u of targets) if (u.hp > 0 && Math.abs(u.x - world.x) < 400 && Math.abs(u.y - world.y) < 400) {
    const m = celMeret(u), pilot = u.faction !== undefined; probal(u, Math.max(m, min), pilot ? 58 + plateDrop(u) : u === selected || distance(u, player) <= 460 ? 24 * (models[u.type]?.size || 1) * (u.rank === 8 ? 1.5 : u.rank > 1 ? 1.25 : 1) + 32 : 0);
  }
  for (const m of miraKozel(world, (ujj ? 38 : 28) * k)) probal(m, (ujj ? 38 : 28) * k, 0);
  return jo;
}
field.addEventListener('pointerdown', event => {
  if (mode !== 'play' || portraitPhone.matches || event.button !== 0) return;
  const box = field.getBoundingClientRect();
  const world = {x: camera.x + (event.clientX - box.left) / camera.scale, y: camera.y + (event.clientY - box.top) / camera.scale};
  if (overJumpButton(event)) { jumpKey(); return; }
  if (window.FP?.folotte(event)) { FP.nyit(); return; }
  if (transit) return;
  let clicked = celAlatt(world, event.pointerType === 'touch');
  // a dupla kattintás második fele akkor is ráér, ha a célpont közben arrébb ment
  if (!clicked && selected?.hp > 0 && performance.now() - (field.lastTargetClick || 0) < 400 && distance(selected, world) < celMeret(selected) + 90 / camera.scale) clicked = selected;
  if (clicked) {
    if (clicked!==selected && isAlly(clicked)) { autoFire=false;refreshSlots(); }
    // dupla kattintás ugyanarra a célra: kijelöli és rögtön támad (mint az 1-es Tűz)
    const dbl = clicked === selected && performance.now() - (field.lastTargetClick || 0) < 400;
    selected = clicked; field.lastTargetClick = performance.now();
    if (dbl && !isAlly(clicked)) startFire();
    return;
  }
  const gate = nearbyGate(), twice = performance.now() - (field.lastGateClick || 0) < 400; if (gate && distance(gate, world) < 70) { field.lastGateClick = performance.now(); if (twice) { startJump(); return; } }
  player.destination = {x:clamp(world.x,-outerLimit,width+outerLimit), y:clamp(world.y,-outerLimit,height+outerLimit)};
  if (event.pointerType === 'touch') field.ujj = {id:event.pointerId, x:event.clientX, y:event.clientY};
});
// érintőn: lent tartott ujjal a hajó az ujjad után megy
field.addEventListener('pointermove', event => { if (field.ujj?.id === event.pointerId) { field.ujj.x = event.clientX; field.ujj.y = event.clientY; } });
for (const nev of ['pointerup', 'pointercancel']) window.addEventListener(nev, event => { if (field.ujj?.id === event.pointerId) field.ujj = null; });
setInterval(() => {
  const u = field.ujj; if (!u || mode !== 'play' || transit) return; const box = field.getBoundingClientRect();
  player.destination = {x:clamp(camera.x + (u.x - box.left) / camera.scale,-outerLimit,width+outerLimit), y:clamp(camera.y + (u.y - box.top) / camera.scale,-outerLimit,height+outerLimit)};
}, 80);

field.addEventListener('pointermove', event => { const on = overJumpButton(event); const piac = !on && !!window.FP?.folotte(event); if (on !== Boolean(field.jumpHover) || piac !== Boolean(field.piacHover)) { field.jumpHover = on; field.piacHover = piac; }
  let cel = false; if (!on && !piac && mode === 'play' && event.pointerType !== 'touch') { const b = field.getBoundingClientRect(); cel = !!celAlatt({x:camera.x + (event.clientX - b.left) / camera.scale, y:camera.y + (event.clientY - b.top) / camera.scale}); }
  const k = on || piac || cel ? 'pointer' : ''; if (field._k !== k) { field._k = k; field.style.cursor = k; } }); // célpont fölött kéz mutatja, hogy kattintható

window.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if ($('systems').open || $('hangar').open) return;
  if (mode==='play' && !event.repeat && key==='q') { event.preventDefault(); useSkill(); return; }
  if (mode==='play' && !event.repeat && key==='r') { event.preventDefault(); weaponAction('rocketFire'); return; }
  if (mode==='play' && !event.repeat && key==='t' && !event.ctrlKey && !event.altKey && !event.metaKey) { event.preventDefault(); jumpKey(); return; }
  if (mode==='play' && !event.repeat && key==='f' && !event.ctrlKey && !event.altKey && !event.metaKey && window.FP?.nyit()) { event.preventDefault(); return; } // Feketepiac
  if (mode==='play' && !event.repeat && key==='e') { event.preventDefault(); petToggle(); return; }
  if (mode==='play' && !event.repeat && (/^[0-9]$/.test(key) || key===' ')) {
    event.preventDefault();weaponAction(key===' ' ? 'fire' : slotAction((Number(key)+9)%10));return;
  }
  // alsó gyorssáv-sor: F1–F10 (Ctrl+F5 továbbra is újratölt)
  if (mode==='play' && !event.ctrlKey && !event.altKey && !event.metaKey && /^f([1-9]|10)$/.test(key)) {
    event.preventDefault(); if (!event.repeat) weaponAction(slotAction(9 + Number(key.slice(1)))); return;
  }
  if (key === 'escape' && !event.repeat) {
    if (mode === 'play') setMode('pause');
    else if (mode === 'pause') setMode('play');
  }
  if (mode === 'play' && ['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','shift'].includes(key)) {
    if (key === ' ' && document.activeElement?.tagName === 'BUTTON') return;
    event.preventDefault(); keys.add(key);
  }
});
window.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => { if (mode === 'play' && !robotOn()) setMode('pause'); }); // a robotpilóta másik ablak mellett is dolgozik
window.addEventListener('resize', resize);
$('pause').addEventListener('click', () => setMode('pause'));
$('center-camera').addEventListener('click', centerCamera);
$('skill').addEventListener('click', () => useSkill());
$('menu-hangar').addEventListener('click', () => $('open-hangar').click());
$('settings-btn').addEventListener('click', () => { $('settings-panel').hidden = !$('settings-panel').hidden; });
$('target-close').addEventListener('click', event => { selected = null; autoFire = false; refreshSlots(); hud(); event.currentTarget.blur(); }); // kijelölés megszüntetése (Sanyi 2026-12-26)
$('settings-close').addEventListener('click', () => { $('settings-panel').hidden = true; });
{ // a hajók és szörnyek nézete (Sanyi 2026-12-25)
  const pick = $('set-nezet'); pick.value = viewAngles.includes(hudSettings.nezet) ? hudSettings.nezet : 41;
  pick.addEventListener('change', () => { hudSettings.nezet = +pick.value; saveHudSettings(); });
}
// drónok távolsága (Sanyi 2026-12-24): bal szélen az eredeti hely, jobbra húzva legfeljebb kétszer olyan messze
{
  const bar = $('set-dronefar'), show = () => { $('set-dronefar-text').textContent = +bar.value ? '+' + bar.value + '%' : 'eredeti'; };
  bar.value = hudSettings.droneFar || 0; show();
  bar.addEventListener('input', () => { hudSettings.droneFar = +bar.value; show(); saveHudSettings(); });
}
// próbagombok (Sanyi 2026-12-24): szint fel és le (1–98), G és Csillagszív
document.querySelector('#settings-panel .set-grid').addEventListener('click', event => {
  const b = event.target.closest('button'); if (!b) return;
  if (b.dataset.lv) { const n = Math.max(1, Math.min(98, pilotLevel() + +b.dataset.lv)); profile.experience = levelExperience(n); notify('Pilótaszint: ' + n); }
  if (b.dataset.g) { profile.credits += +b.dataset.g; notify('+' + fmt(+b.dataset.g) + ' G'); }
  if (b.dataset.c) { profile.crystals += +b.dataset.c; notify('+' + fmt(+b.dataset.c) + ' ' + crystalName); }
  saveProfile(); hud(); if (window.proto?.cur) window.proto.render();
});
// „Mindent elölről” (Sanyi 2026-12-24): te és a gépi pilóták is nulláról indultok. Az előző játék félrekerül, egyszer visszahozható.
{
  const keys = () => [profileKey, aiStoreKey()], old = '-elozo', put = (k, v) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  let job = null;
  const ask = (title, body, yes, danger, run) => { $('reset-title').textContent = title; $('reset-text').textContent = body; $('reset-yes').textContent = yes; $('reset-yes').classList.toggle('danger', danger); job = run; $('reset-dialog').showModal(); $('reset-no').focus(); };
  const swap = make => {
    autoSave(); saveProfile(); aiSave();
    const now = keys().map(k => localStorage.getItem(k)), next = make();
    try { keys().forEach((k, i) => put(k + old, now[i])); } // előbb a félretétel; ha nem fér el, semmi nem törlődik
    catch { notify('Nem sikerült félretenni a mostani játékot, ezért nem nulláztam'); return; }
    saveLock = true; keys().forEach((k, i) => put(k, next[i])); sessionStorage.removeItem('elo-vissza'); location.reload();
  };
  $('set-undo').hidden = !localStorage.getItem(profileKey + old);
  $('set-reset').addEventListener('click', () => ask('Mindent elölről?', 'Te és mind a 200 gépi pilóta nulláról indultok: pénz, szint, hajók, felszerelés, rang és ranglista is. A mostani játékod félrekerül, és itt a Beállításokban visszahozhatod.', 'Igen, elölről', true, () => swap(() => [null, null])));
  $('set-undo').addEventListener('click', () => ask('Visszahozod az előző játékot?', 'Az előző játékod jön vissza a gépi pilótákkal együtt. A mostani kerül félre a helyére, így később vissza is válthatsz.', 'Igen, hozd vissza', false, () => swap(() => keys().map(k => localStorage.getItem(k + old)))));
  // mentés fájlba és vissza (Sanyi 2026-12-24): másik gépre vagy böngészőbe is átvihető
  $('set-export').addEventListener('click', () => {
    autoSave(); saveProfile(); aiSave();
    const [me, ai] = keys().map(k => localStorage.getItem(k)); if (!me) { notify('Még nincs mit letölteni'); return; }
    const d = new Date(), two = n => String(n).padStart(2, '0'), a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({jatek:'age-of-factions', v:1, mikor:d.toISOString(), pilota:JSON.parse(me), gepi:ai ? JSON.parse(ai) : null})], {type:'application/json'}));
    a.download = 'age-of-factions-mentes-' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '_' + two(d.getHours()) + two(d.getMinutes()) + '.json';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); notify('Mentés letöltve: ' + a.download);
  });
  $('set-import').addEventListener('click', () => { $('set-file').value = ''; $('set-file').click(); });
  $('set-file').addEventListener('change', async () => {
    const file = $('set-file').files[0]; if (!file) return;
    let data = null; try { data = JSON.parse(await file.text()); } catch {}
    const p = data?.pilota;
    if (data?.jatek !== 'age-of-factions' || !p || typeof p !== 'object' || !Array.isArray(p.ships) || !Number.isFinite(p.credits)) { notify('Ez a fájl nem Age of Factions mentés, nem változott semmi'); return; }
    const when = new Date(data.mikor), day = isNaN(when) ? '' : ' (' + when.toLocaleString('hu-HU', {dateStyle:'medium', timeStyle:'short'}) + ')';
    ask('Betöltöd ezt a mentést?', 'A fájlban lévő pilóta' + day + ': ' + fmt(p.credits) + ' G, ' + fmt(p.crystals || 0) + ' ' + crystalName + ', ' + p.ships.length + ' hajó. A mostani játékod félrekerül, és az „Előző játék visszahozása” gombbal visszahozhatod.', 'Igen, töltsd be', false, () => swap(() => [JSON.stringify(p), data.gepi ? JSON.stringify(data.gepi) : null]));
  });
  $('reset-no').addEventListener('click', () => $('reset-dialog').close());
  $('reset-yes').addEventListener('click', () => { $('reset-dialog').close(); job?.(); });
}
$('set-allbars').checked = hudSettings.allBars;
$('set-log').checked = hudSettings.log;
$('set-allbars').addEventListener('change', event => { hudSettings.allBars = event.target.checked; saveHudSettings(); });
$('set-log').addEventListener('change', event => { hudSettings.log = event.target.checked; saveHudSettings(); });
$('set-fullscreen').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); });
$('jump').addEventListener('click', startJump);
$('cancel-jump').addEventListener('click', cancelJump);
portraitPhone.addEventListener('change', () => {
  if (portraitPhone.matches && $('hangar').open) $('hangar').close();
  if (portraitPhone.matches && $('systems').open) $('systems').close();
  if (!portraitPhone.matches && galleryView && mode === 'intro' && !$('hangar').open) $('hangar').showModal();
  keys.clear(); heldBoost = false;
});
$('start').addEventListener('click', () => {
  if (portraitPhone.matches) return;
  if (mode !== 'pause' && !profile.factionChosen) { if (!profile.storySeen) { playStory(openFactionPicker, true); return; } openFactionPicker(); return; } // első indításkor előbb a bevezető
  if (mode !== 'pause') reset();
  setMode('play');
});
// önműködő mentés: 10 mp-enként és a lap elhagyásakor/bezárásakor (a hely és az élet is)
function autoSave() { if (typeof player === 'undefined' || !player) return; if (mode !== 'defeat' && player.hp > 0) profile.resume = {sector, x:Math.round(player.x), y:Math.round(player.y), hp:Math.round(player.hp), shield:Math.round(player.shield || 0)}; if (pet.on && profile.pet) { profile.pet.hp = pet.hp; profile.pet.armorHp = pet.armor; } saveProfile(); }
setInterval(() => { if (mode === 'play') autoSave(); }, 10000);
addEventListener('pagehide', autoSave);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autoSave(); });
reset();resize();buildGallery();buildSystems();
$('choose-faction').addEventListener('click', openFactionPicker);
{ const b = document.createElement('button'); b.type = 'button'; b.id = 'story-btn'; b.textContent = 'Történet'; b.addEventListener('click', () => playStory()); $('choose-faction').after(b); }
$('fp-cancel').addEventListener('click', () => $('faction-picker').close());
refreshLobby();
$('pilot-name').textContent=playerCallsign;
$('own-callsign').textContent=playerCallsign;
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); // legelöl: ha egy képkockában hiba van, a játék akkor sem áll meg
  if (!perfTick(now)) return; // FPS-korlát: ez a kocka kimarad
  const dt = Math.min(.035, (now - last) / 1000);
  last = now;
  window.sndEngine?.(now);
  if (robotCatch) return; // a robotpilóta a kimaradt időt pótolja (robot.js)
  if (mode === 'play' && !portraitPhone.matches && !$('systems').open) update(dt);
  render();
}
requestAnimationFrame(frame);


// Forgó 3D doboz: w széles, h magas, d mély; fények szerint árnyalt lapok, keret a színnel
// Minden láda egyforma kis kocka: könnyedén lebeg, lassan forog, a saját színében fénylik
function crateCube(drop, spin, base, edge) {
  const x = drop.x + Math.sin(elapsed * .9 + drop.y * .05) * 3, y = drop.y + Math.sin(elapsed * 1.7 + drop.x * .05) * 4;
  const halo = ctx.createRadialGradient(x, y, 2, x, y, 17);
  halo.addColorStop(0, edge + '55'); halo.addColorStop(1, edge + '00');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, 17, 0, tau); ctx.fill();
  box3d(x, y, 12, 12, 12, spin * 1.3, base, edge);
  return {x, y};
}
function box3d(cx, cy, w, h, d, yaw, base, edge, glyph, band) {
  const tilt = .55, cosY = Math.cos(yaw), sinY = Math.sin(yaw), cosT = Math.cos(tilt), sinT = Math.sin(tilt);
  const pts = [];
  for (const [x, y, z] of [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]) {
    const X = x * w / 2, Y = y * h / 2, Z = z * d / 2;
    const rx = X * cosY + Z * sinY, rz = -X * sinY + Z * cosY;
    const ry = Y * cosT - rz * sinT, rz2 = Y * sinT + rz * cosT;
    pts.push([cx + rx, cy + ry, rz2]);
  }
  const faces = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]];
  const shades = [.75, .75, 1.25, .55, .9, .9];
  const list = faces.map((f, i) => {
    const [a, b, c] = f.map(k => pts[k]);
    const cross = (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]);
    return {f, i, z: f.reduce((t, k) => t + pts[k][2], 0) / 4, cross};
  }).sort((p, q) => p.z - q.z);
  ctx.save();
  ctx.shadowColor = edge; ctx.shadowBlur = 12;
  ctx.lineJoin = 'round'; ctx.lineWidth = 1.6; ctx.strokeStyle = edge;
  for (const {f, i} of list) {
    ctx.beginPath(); f.forEach((k, n) => n ? ctx.lineTo(pts[k][0], pts[k][1]) : ctx.moveTo(pts[k][0], pts[k][1])); ctx.closePath();
    ctx.globalAlpha = 1; ctx.fillStyle = base; ctx.fill();
    ctx.globalAlpha = Math.max(0, shades[i] - .55) * .5; ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.globalAlpha = 1; ctx.stroke();
    if (band) {
      // a láda közepén körbefutó színes pánt
      const m = (p, q) => [(pts[p][0]+pts[q][0])/2, (pts[p][1]+pts[q][1])/2];
      const [a, b, c, e] = f;
      ctx.beginPath(); const s1 = m(a,b), s2 = m(e,c); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineWidth = 2.6; ctx.stroke(); ctx.lineWidth = 1.6;
    }
  }
  ctx.shadowBlur = 0;
  if (glyph) {
    const top = list[list.length - 1].f, gx = top.reduce((t, k) => t + pts[k][0], 0) / 4, gy = top.reduce((t, k) => t + pts[k][1], 0) / 4;
    ctx.fillStyle = edge; ctx.font = '12px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(glyph, gx, gy + 1);
  }
  ctx.restore();
}

// ===== Frakciók anyahajói: egy-egy óriási bázis a három kezdőterület közepén =====
// Saját anyahajó: védett zóna (gyors pajzs- és páncéltöltés), a lövegtornyok lelövik a szörnyeket és az ellenséges pilótákat.
// Idegen anyahajó: a tornyai rád is lőnek, ha a közelébe repülsz.
// baseZone: belső, piros kör: ezen belül a lövegek az NPC-ket és a szörnyeket lövik
// baseRange: külső, zöld kör: ezen belül minden ellenséges játékost lőnek; a saját játékosnak ez a védett zóna (javítás, pajzstöltés, átszerelés)
const baseZone = 700, baseRange = 950;
function baseTurrets(base) {
  const kind = base.faction;
  let spots;
  if (kind === 0) spots = [[120, -55], [120, 55], [-250, -170], [-250, 170], [-60, -60], [-60, 60], [350, 0]];
  else if (kind === 1) { const spin = elapsed * .05; spots = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i / 6 * tau + .5 + spin) * 300, Math.sin(i / 6 * tau + .5 + spin) * 300]); spots.push([300, 0]); }
  else if (kind === 3) spots = [[74, 227], [221, 76], [210, -103], [131, -194], [16, -233], [-154, -177], [-239, 17]]; // Félgyűrűs bástya: a gyűrű foglalatai
  else spots = [[300, -80], [300, 80], [0, -170], [0, 170], [-280, -260], [-280, 260], [150, 0]];
  return spots.map(([dx, dy]) => ({x:base.x + dx, y:base.y + dy}));
}
function baseStep(dt) {
  if (player?.hp > 0 && formation().regen) player.shield = Math.max(0, Math.min(shieldCapacity(), player.shield + shieldCapacity() * formation().regen * dt));
  const base = maps[sector].base;
  if (!base || !player) return;
  const own = base.faction === profile.faction, near = distance(player, base);
  if (own && player.hp > 0 && near < baseRange) {
    player.shield = Math.min(shieldCapacity(), player.shield + 45 * dt);
    player.hp = Math.min(maxHp(), player.hp + 12 * dt);
    if (!base.welcomed) { notify(factions[base.faction].name + ' anyahajója · védett zóna: javítás és pajzstöltés'); base.welcomed = true; }
  } else if (near > baseRange + 200) base.welcomed = false;
  if (!own && player.hp > 0 && near < baseRange && !base.warned) { notify('Idegen anyahajó! A zöld körön belül a lövegei rád lőnek'); base.warned = true; }
  if (near > baseRange + 200) base.warned = false;
  base.cool -= dt;
  if (base.cool > 0) return;
  base.cool = .6;
  // piros kör: minden idegen; zöld kör: a játékosok, vagyis te és a gépi pilóták is (Sanyi 2026-12-25: a társaidat is lőjék). A világbosst nem lövik
  const foes = targets.filter(unit => unit.hp > 0 && !unit.worldBoss && unit.faction !== base.faction && distance(unit, base) < (unit.aiId !== undefined ? baseRange : baseZone));
  if (!own && player.hp > 0 && near < baseRange && !skillActive('cloak') && !playerCloak) foes.push(player);
  const color = factions[base.faction].color;
  const m3 = window.ship3d?.mothership?.(base.faction);
  baseTurrets(base).forEach((turret, k) => {
    if (m3) { const [ox, oy] = mothershipTurretOffset(base, k, turret, m3); turret = {x:base.x + ox, y:base.y + oy}; }
    turret = {x:base.x + (turret.x - base.x) * bazisMeret, y:base.y + (turret.y - base.y) * bazisMeret}; // a lövés a 3D képen látszó toronyból indul
    const foe = foes[k % Math.max(1, foes.length)];
    if (foe && foe !== player) {
      const angle = bearing(turret, foe); base.aims[k] = angle; (base.fired ||= [])[k] = elapsed;
      shots.push({x:turret.x, y:turret.y, vx:Math.cos(angle) * 950, vy:Math.sin(angle) * 950, target:foe, life:1.4, hostile:false, damage:distance(foe, base) < baseZone ? Math.max(8, Math.round((foe.maxHp + (foe.maxShield || 0)) * .08)) : 3, color}); // a zöld körben a pilóta ugyanannyit kap, mint te
    } else if (foe) {
      const angle = bearing(turret, player); base.aims[k] = angle; (base.fired ||= [])[k] = elapsed;
      shots.push({x:turret.x, y:turret.y, vx:Math.cos(angle) * 620, vy:Math.sin(angle) * 620, hostile:true, attacker:null, damage:3, life:2.2, color:'#ff6a5a'});
    }
  });
}
// a torony helye a ferde 3D képen (a bázishoz képest)
function mothershipTurretOffset(base, k, turret, m) {
  const P = window.ship3d.msProj, ex = P(1, 0, 0), ey = P(0, 1, 0), ez = P(0, 0, 1);
  const h = m.heights[Math.min(k, m.heights.length - 1)] ?? 8; // a Verdán gyűrűtornyai a test alatti gyűrűn ülnek (a modell szerint)
  const dx = turret.x - base.x, dy = turret.y - base.y;
  return [dx * ex[0] + h * ey[0] + dy * ez[0], dx * ex[1] + h * ey[1] + dy * ez[1]];
}
function drawMothership3d(base, m, color) {
  // a drawMothership már a bázis közepére tolta a rajzot (ctx.save után); a végén itt állítjuk vissza
  const P = window.ship3d.msProj, ex = P(1, 0, 0), ey = P(0, 1, 0), ez = P(0, 0, 1);
  const proj = (dx, h, dy) => [dx * ex[0] + h * ey[0] + dy * ez[0], dx * ex[1] + h * ey[1] + dy * ez[1]];
  const fl = Math.hypot(ex[0], ex[1]), bx = -ex[0] / fl, by = -ex[1] / fl; // a láng a hajó hátra irányába (a ferde képen balra le)
  for (const [x, y] of m.engines) { // hajtóműláng a fúvókák mögött
    const l = 90 * (.85 + Math.sin(elapsed * 9 + y) * .1 + Math.random() * .08), g = ctx.createLinearGradient(x + bx * l, y + by * l, x, y);
    g.addColorStop(0, 'transparent'); g.addColorStop(1, color);
    ctx.globalAlpha = .65 + Math.sin(elapsed * 11 + y) * .2; ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - by * 14, y + bx * 14); ctx.lineTo(x + bx * l, y + by * l); ctx.lineTo(x + by * 14, y - bx * 14); ctx.fill(); ctx.globalAlpha = 1;
  }
  // Verdán: a gyűrű derékmagasságban öleli a testet és lassan forog; a felülnézeti képet a ferde vetület mátrixával torzítjuk.
  // A hátsó fele a test mögött van (előbb rajzoljuk), az elülső fele előtte (a test után).
  const ringHalf = back => {
    const r = m.ring.shot, [hx, hy] = proj(0, m.ring.h, 0), a = elapsed * .05, c = Math.cos(a), s = Math.sin(a);
    ctx.save(); ctx.beginPath(); ctx.rect(-4000, back ? hy - 4000 : hy, 8000, 4000); ctx.clip();
    ctx.transform(ex[0], ex[1], ez[0], ez[1], hx, hy); ctx.transform(c, s, -s, c, 0, 0);
    ctx.drawImage(r.img, -r.ox, -r.oy, r.w, r.h); ctx.restore();
  };
  const b = m.body;
  // a test gyűrűsík alatti része (tartóoszlop, hajtóművek) → rá a forgó gyűrű és tornyai → a test felső része
  if (m.ring && m.ring.under) {
    ctx.drawImage(m.ring.under, -b.ox, -b.oy, b.w, b.h);
    ringHalf(true); ringHalf(false);
    ctx.save(); ctx.translate(-base.x, -base.y); drawMsTurrets(base, m, true); ctx.restore();
    ctx.drawImage(m.ring.over, -b.ox, -b.oy, b.w, b.h);
  } else {
    if (m.ring) { ringHalf(true); ringHalf(false); ctx.save(); ctx.translate(-base.x, -base.y); drawMsTurrets(base, m, true); ctx.restore(); }
    ctx.drawImage(b.img, -b.ox, -b.oy, b.w, b.h);
  }
  ctx.restore();
  drawMsTurrets(base, m, false);
  ctx.save();
  ctx.fillStyle = '#eef7ff'; ctx.font = 'bold 25px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(factions[base.faction].name + ' · anyahajó', base.x, base.y - 370);
  ctx.restore();
}
// low: csak a test alatti (Verdán-gyűrű) tornyok, a test előtt rajzolva; különben a többi
function drawMsTurrets(base, m, low) {
  const N = m.turret.length;
  // hátulról előre rajzoljuk, hogy a közelebbi torony takarja a távolabbit
  const list = baseTurrets(base).map((turret, k) => ({turret, k})).filter(({k}) => ((m.heights[Math.min(k, m.heights.length - 1)] ?? 8) < 0) === low);
  list.sort((p, q) => p.turret.y - q.turret.y);
  for (const {turret, k} of list) {
    const [px, py] = mothershipTurretOffset(base, k, turret, m);
    const aim = base.aims[k] ?? 0, f = m.turret[((Math.round(aim / tau * N) % N) + N) % N];
    const since = elapsed - (base.fired?.[k] ?? -9), kick = since >= 0 && since < .12 ? (1 - since / .12) * 4 : 0;
    const kx = -Math.cos(aim) * kick, ky = -Math.sin(aim) * kick * .7;
    ctx.drawImage(f.img, base.x + px - f.ox + kx, base.y + py - f.oy + ky, f.w, f.h);
    if (since < .08) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(base.x + px + f.muzzle[0], base.y + py + f.muzzle[1], 7, 0, tau); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  }
}
function drawBaseRings(base) {
  ctx.save();
  ctx.translate(base.x, base.y);
  // védett zóna határa
  // külső zöld kör: védett zóna; belső piros kör: a lövegek tűztávja
  ctx.lineWidth = 3; ctx.setLineDash([18, 22]);
  ctx.strokeStyle = '#5dff7a80'; ctx.beginPath(); ctx.arc(0, 0, baseRange, 0, tau); ctx.stroke();
  ctx.strokeStyle = '#ff4a4a90'; ctx.beginPath(); ctx.arc(0, 0, baseZone, 0, tau); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}
function drawMothership(base) {
  const color = factions[base.faction].color;
  ctx.save();
  ctx.translate(base.x, base.y);
  // ===== Három különböző anyahajó (Sanyi jóváhagyott vázlatai) =====
  // 0: Astra – Nyílhajó, 1: Verdán – Gyűrűhajó, 2: Karmazsin – Villahajó
  const kind = base.faction % 3;
  // 3D modell (Codex, ships3d/anyahajo): ha már kész a képe, azt rajzoljuk; addig a régi rajz
  const m3 = window.ship3d?.mothership?.(base.faction);
  if (m3) { drawMothership3d(base, m3, color); return; }
  const plate = (pts, top, bottom, edge, width = 3) => {
    const ys = pts.map(p => p[1]), g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    if (edge) { ctx.save(); ctx.strokeStyle = edge; ctx.lineWidth = width; ctx.shadowColor = edge; ctx.shadowBlur = 14; ctx.stroke(); ctx.restore(); }
  };
  const mirror = pts => pts.concat(pts.slice().reverse().map(([x, y]) => [x, -y]));
  const seam = (x1, y1, x2, y2, c = '#0a0f18', w = 2) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const flame = (x, y, len, h) => {
    const l = len * (.85 + Math.sin(elapsed * 9 + y) * .1 + Math.random() * .08), g = ctx.createLinearGradient(x - l, 0, x, 0);
    g.addColorStop(0, 'transparent'); g.addColorStop(1, color);
    ctx.globalAlpha = .65 + Math.sin(elapsed * 11 + y) * .2; ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - l, y); ctx.lineTo(x, y + h); ctx.fill(); ctx.globalAlpha = 1;
  };
  const core = (x, y, r) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = .75 + Math.sin(elapsed * 2.4) * .25; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.fill(); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(elapsed * .6); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * .6, 0, tau); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.rotate(tau / 6); ctx.fillStyle = color; ctx.fillRect(r * .66, -3, r * .2, 6); }
    ctx.restore();
  };
  const windows = (x0, x1, y) => { ctx.fillStyle = '#dff6ff'; for (let x = x0, i = 0; x < x1; x += 46, i++) { ctx.globalAlpha = .45 + (i * 7 % 5) / 10; ctx.fillRect(x, y - 2, 13, 4); ctx.fillRect(x, -y - 2, 13, 4); } ctx.globalAlpha = 1; };
  const navLights = (x, y) => {
    ctx.fillStyle = Math.sin(elapsed * 3) > .3 ? '#ff4a4a' : '#40141a'; ctx.beginPath(); ctx.arc(x, -y, 7, 0, tau); ctx.fill();
    ctx.fillStyle = Math.sin(elapsed * 3) > .3 ? '#5dff7a' : '#143a1c'; ctx.beginPath(); ctx.arc(x, y, 7, 0, tau); ctx.fill();
  };
  const mark = (x, y) => { ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fillStyle = color; ctx.font = 'bold 58px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(factions[base.faction].letter, x, y); ctx.restore(); };
  if (kind === 0) {
    // Astra – Nyílhajó: hosszú, karcsú törzs, két nagy hátracsapott szárny
    for (const y of [-90, -30, 30, 90]) flame(-470, y, 90, 16);
    for (const side of [-1, 1]) {
      plate([[-380, side * 60], [60, side * 60], [-200, side * 300], [-330, side * 310], [-420, side * 150]], side < 0 ? '#1d283b' : '#141b28', side < 0 ? '#141b28' : '#1d283b', color);
      plate([[-340, side * 90], [0, side * 80], [-210, side * 270], [-310, side * 275]], '#2a3a55', '#1b2638', null);
      for (let i = 0; i < 4; i++) seam(-300 + i * 70, side * 100, -300 + i * 40, side * 260);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = color; ctx.globalAlpha = .3 + (Math.sin(elapsed * 3 - i * .7) + 1) / 2 * .7; ctx.fillRect(-320 + i * 45, side * 290 - 3, 30, 6); ctx.globalAlpha = 1; }
    }
    plate(mirror([[560, 0], [420, -40], [100, -70], [-300, -80], [-470, -120]]), '#2c3c58', '#1a2436', color, 4);
    plate(mirror([[480, 0], [380, -24], [-380, -34]]), '#4b6189', '#2f3f5d', null);
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 10; seam(-380, -34, 380, -24, color); seam(-380, 34, 380, 24, color); ctx.restore();
    for (let x = -340; x < 360; x += 70) { seam(x, -70, x + 12, -36); seam(x, 70, x + 12, 36); }
    windows(-320, 360, 52);
    core(-120, 0, 55);
    plate(mirror([[310, 0], [240, -28], [150, -28]]), '#dff6ff', color, null);
    navLights(-330, 300); mark(-330, 0);
    ctx.fillStyle = Math.sin(elapsed * 4) > 0 ? color : '#ffffff'; ctx.beginPath(); ctx.arc(560, 0, 7, 0, tau); ctx.fill();
  } else if (kind === 1) {
    // Verdán – Gyűrűhajó: kerek mag, körülötte lassan forgó gyűrű a hangárakkal és lövegekkel
    for (const y of [-60, 0, 60]) flame(-330, y, 80, 16);
    const spin = elapsed * .05;
    ctx.lineWidth = 70; ctx.strokeStyle = '#1d2b2a'; ctx.beginPath(); ctx.arc(0, 0, 300, 0, tau); ctx.stroke();
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(0, 0, 336, 0, tau); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 264, 0, tau); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 12; i++) {
      ctx.save(); ctx.rotate(i / 12 * tau + spin);
      ctx.fillStyle = '#0c121d'; ctx.fillRect(282, -14, 36, 28);
      ctx.fillStyle = color; ctx.globalAlpha = .3 + (Math.sin(elapsed * 3 - i * .7) + 1) / 2 * .7; ctx.fillRect(296, -4, 8, 8); ctx.globalAlpha = 1;
      ctx.restore();
    }
    for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i / 4 * tau + tau / 8 + spin); plate([[60, -26], [270, -18], [270, 18], [60, 26]], '#2a3a40', '#1a2628', null); ctx.restore(); }
    plate(mirror([[380, 0], [300, -60], [180, -150], [0, -200], [-180, -160], [-320, -70]]), '#2c4846', '#182a2a', color, 4);
    plate(mirror([[300, 0], [200, -80], [0, -120], [-200, -80]]), '#3f6a5e', '#24403a', null);
    for (let a = 0; a < 8; a++) { const r1 = 130, r2 = 185, t = a / 8 * tau; seam(Math.cos(t) * r1, Math.sin(t) * r1 * .8, Math.cos(t) * r2, Math.sin(t) * r2 * .8); }
    core(0, 0, 90);
    plate(mirror([[370, 0], [320, -30], [260, -30]]), '#dff6ff', color, null);
    navLights(-150, 175); mark(-200, 0);
    ctx.fillStyle = Math.sin(elapsed * 4) > 0 ? color : '#ffffff'; ctx.beginPath(); ctx.arc(380, 0, 7, 0, tau); ctx.fill();
  } else {
    // Karmazsin – Ék: óriás nyílhegy, a hátsó éleken tüskék sora
    for (const y of [-150, -50, 50, 150]) flame(-400, y, 90, 18);
    plate(mirror([[560, 0], [200, -120], [-400, -320], [-400, -100]]), '#3b2a30', '#22171b', color, 4);
    plate(mirror([[460, 0], [160, -80], [-340, -230], [-340, -60]]), '#5a3a42', '#38252a', null);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) plate([[-360 + i * 90, side * (300 - i * 45)], [-330 + i * 90, side * (350 - i * 55)], [-300 + i * 90, side * (270 - i * 45)]], color, '#7a2a22', null);
      for (let i = 0; i < 5; i++) seam(-300 + i * 120, side * 40, -300 + i * 120, side * (220 - i * 40));
      for (let i = 0; i < 4; i++) { ctx.fillStyle = color; ctx.globalAlpha = .3 + (Math.sin(elapsed * 3 - i * .7) + 1) / 2 * .7; ctx.fillRect(-330 + i * 70, side * (200 - i * 20) - 3, 36, 6); ctx.globalAlpha = 1; }
    }
    ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 10; seam(-340, 0, 500, 0, color); ctx.restore();
    core(-120, 0, 60);
    plate(mirror([[330, 0], [270, -24], [200, -24]]), '#ffd0c8', color, null);
    navLights(-390, 300); mark(-280, 0);
    ctx.fillStyle = Math.sin(elapsed * 4) > 0 ? color : '#ffffff'; ctx.beginPath(); ctx.arc(560, 0, 7, 0, tau); ctx.fill();
  }
  ctx.restore();
  baseTurrets(base).forEach((turret, k) => {
    ctx.save(); ctx.translate(turret.x, turret.y);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * tau + tau / 12; ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); } ctx.closePath();
    ctx.fillStyle = '#1b2538'; ctx.fill(); ctx.strokeStyle = color + '99'; ctx.lineWidth = 2; ctx.stroke();
    const since = elapsed - (base.fired?.[k] ?? -9), kick = since >= 0 && since < .12 ? (1 - since / .12) * 6 : 0; // új játéknál (elapsed újraindul) a régi lövésidő ne tolja ki a csöveket
    ctx.rotate(base.aims[k] ?? 0);
    for (const d of [-5, 5]) { ctx.fillStyle = '#5b6f8e'; ctx.fillRect(6 - kick, d - 2.5, 30, 5); ctx.fillStyle = color; ctx.fillRect(32 - kick, d - 2.5, 5, 5); }
    const head = ctx.createLinearGradient(-14, -14, 14, 14); head.addColorStop(0, '#4d6287'); head.addColorStop(1, '#223048');
    ctx.fillStyle = head; ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(-10, -15); ctx.lineTo(-16, 0); ctx.lineTo(-10, 15); ctx.lineTo(16, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = color; ctx.globalAlpha = .7 + Math.sin(elapsed * 5 + k) * .3; ctx.beginPath(); ctx.arc(-2, 0, 4, 0, tau); ctx.fill(); ctx.globalAlpha = 1;
    if (since < .08) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#fff3c0'; for (const d of [-5, 5]) { ctx.beginPath(); ctx.arc(40, d, 6, 0, tau); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  });
  ctx.save();
  ctx.fillStyle = '#eef7ff'; ctx.font = 'bold 25px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(factions[base.faction].name + ' · anyahajó', base.x, base.y - 370);
  ctx.restore();
}
