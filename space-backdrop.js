'use strict';
// Age of Factions – 3D-s űrháttér (WebGL).
// Rétegek hátulról előre: köd (kép + számolt felhők) → csillagok → fekete lyuk
// (a mögötte lévő eget elgörbíti) → forgó 3D-s bolygók légkörrel és gyűrűvel → kődarabok.
// A harc a 2D-s #field vásznon zajlik, ez a réteg csak mögötte rajzol.
(function () {
  const STAR_COUNT = 1400;
  const ROCK_COUNT = 150;
  const LIGHT = normalize([-0.55, 0.45, 0.7]);

  // Szektoronként: ködszínek, kődarabok színe, bolygók, fekete lyuk.
  // x, y: a képernyő közepéhez mért hely (a nézet szélességének/magasságának arányában),
  // r: sugár a rövidebb képoldal arányában, p: mélység (kisebb = messzebb, lassabban mozdul).
  const SECTORS = [
    { // Hajnal – kék, óceános bolygó és kis hold
      neb: ['#1b5c8c', '#2a6f9e', '#2c8f8a'], tint: '#9fd8ff', rock: '#7d8796',
      planets: [
        {type: 0, x: -.30, y: .26, r: .30, p: .10, tilt: .35, speed: .025, a: '#0e3a6e', b: '#3f7d4c', c: '#c2a978', atmo: '#76c8ff', seed: 1.3},
        {type: 2, x: .36, y: -.30, r: .055, p: .14, tilt: .1, speed: .04, a: '#5f5a56', b: '#b2aca4', c: '#000000', atmo: '#9fb3c8', seed: 7.1}
      ]
    },
    { // Törmeléköv – lila, gyűrűs gázóriás
      neb: ['#6a2a8f', '#7d3fa8', '#b03f8a'], tint: '#e0b8ff', rock: '#8a7c8e',
      planets: [
        {type: 1, x: .30, y: .22, r: .22, p: .10, tilt: -.25, speed: .03, a: '#c79a6b', b: '#6d4a7e', c: '#efdcb8', atmo: '#d7a8ff', seed: 3.3,
          ring: {inner: 1.35, outer: 2.3, n: normalize([.18, .93, .33]), col: '#d9c7b2'}}
      ]
    },
    { // Vörös Határ – vörös, fekete lyuk és izzó, láva bolygó
      neb: ['#8a1f2f', '#a33a2a', '#5a1f6a'], tint: '#ffc2a8', rock: '#8e7670',
      blackHole: {x: .27, y: -.16, r: .06, p: .06},
      planets: [
        {type: 2, x: -.34, y: .30, r: .19, p: .11, tilt: .2, speed: .02, a: '#6e2a1a', b: '#b5582e', c: '#ff7a2a', atmo: '#ff8a5a', seed: 5.5}
      ]
    },
    { // Zöld frakció – smaragd köd, dzsungelbolygó
      neb: ['#1f6a4a', '#2f7a3a', '#3a8f6a'], tint: '#b8ffd0', rock: '#7d8f80',
      planets: [
        {type: 0, x: .32, y: .26, r: .26, p: .10, tilt: -.3, speed: .022, a: '#1e4a2a', b: '#4a8a3a', c: '#9ac878', atmo: '#8affb0', seed: 2.2},
        {type: 2, x: -.36, y: -.28, r: .05, p: .14, tilt: .1, speed: .04, a: '#4a5a4e', b: '#9aa89c', c: '#000000', atmo: '#a8c8b0', seed: 8.4}
      ]
    },
    { // Kalózfészek – rozsdabarna, kopár bolygó
      neb: ['#4a3a2a', '#6a4a2a', '#3a2a1f'], tint: '#ffd8a8', rock: '#8e8070',
      planets: [
        {type: 2, x: -.3, y: .28, r: .2, p: .1, tilt: .15, speed: .02, a: '#3a2a1f', b: '#7a5a3a', c: '#c89a5a', atmo: '#d8a868', seed: 6.6}
      ]
    },
    { // Ősköd – mélylila, gyűrűs óriás és fekete lyuk
      neb: ['#3a1f5a', '#2a1f4a', '#5a2a7a'], tint: '#d8c0ff', rock: '#7a7090',
      blackHole: {x: -.28, y: -.2, r: .07, p: .06},
      planets: [
        {type: 1, x: .3, y: .25, r: .2, p: .1, tilt: .3, speed: .03, a: '#4a3a6a', b: '#2a2050', c: '#b8a8e8', atmo: '#c8a8ff', seed: 9.1,
          ring: {inner: 1.4, outer: 2.2, n: normalize([.2, .9, .35]), col: '#b8a8d8'}}
      ]
    },
    // ===== Saját naprendszer minden szektornak (Sanyi kérése: mind más, ne ismétlődjön) =====
    { // 6 Azúr-öböl – jégvilág: fehér-kék jégpáncélos bolygó félig a kép szélén, cián köd
      seed: 1.7, neb: ['#1a6aa8', '#3aa8d8', '#8ae8ff'], tint: '#c8f4ff', rock: '#8aa0b8',
      planets: [
        {type: 0, x: -.40, y: -.30, r: .36, p: .09, tilt: -.2, speed: .015, a: '#7ab8d8', b: '#eef8ff', c: '#ffffff', atmo: '#c8f4ff', seed: 4.2},
        {type: 2, x: .34, y: .30, r: .06, p: .14, tilt: .1, speed: .05, a: '#4a5a6e', b: '#9ab0c8', c: '#000000', atmo: '#b8d0e8', seed: 2.6}
      ]
    },
    { // 7 Fellegvár – halványkék, gyűrűs gázóriás, felhőváros-hangulat
      seed: 3.1, neb: ['#243f73', '#3a5a9a', '#7a8ac8'], tint: '#d0dcff', rock: '#808aa0',
      planets: [
        {type: 1, x: -.30, y: .22, r: .21, p: .10, tilt: .3, speed: .03, a: '#9ab8e8', b: '#5a78b8', c: '#eef4ff', atmo: '#b8d0ff', seed: 5.4,
          ring: {inner: 1.4, outer: 2.1, n: normalize([-.15, .95, .28]), col: '#c8d4f0'}},
        {type: 2, x: .36, y: -.30, r: .05, p: .14, tilt: .1, speed: .05, a: '#5a6070', b: '#a8b0c0', c: '#000000', atmo: '#c0c8d8', seed: 3.9}
      ]
    },
    { // 8 Őrláng – lángoló köd, izzó lávabolygó és közeli holdja
      seed: 5.3, neb: ['#3a4aa8', '#e8702a', '#ffb050'], tint: '#ffe0c0', rock: '#8a8090',
      planets: [
        {type: 2, x: .30, y: -.24, r: .16, p: .11, tilt: .25, speed: .02, a: '#2a1a1a', b: '#6a2a1a', c: '#ffb43a', atmo: '#ffb070', seed: 7.7},
        {type: 2, x: .44, y: -.08, r: .045, p: .13, tilt: .1, speed: .05, a: '#3a3a4a', b: '#8a8aa0', c: '#ff8a3a', atmo: '#c0a8a0', seed: 1.1}
      ]
    },
    { // 9 Csillagcitadella – fényes kék köd, aranygyűrűs óriás balra fent, kék lakott bolygó
      seed: 7.9, neb: ['#2a5ad8', '#4a8aff', '#d8e0ff'], tint: '#ffffff', rock: '#8a90a8',
      planets: [
        {type: 1, x: -.30, y: -.22, r: .18, p: .10, tilt: -.3, speed: .03, a: '#e8c878', b: '#9a7a3a', c: '#fff0c8', atmo: '#ffe0a0', seed: 6.1,
          ring: {inner: 1.35, outer: 2.4, n: normalize([-.22, .9, .38]), col: '#f0d8a8'}},
        {type: 0, x: .36, y: .28, r: .09, p: .13, tilt: .2, speed: .03, a: '#0e3a7a', b: '#3a7a5a', c: '#d8c8a0', atmo: '#88c8ff', seed: 8.8}
      ]
    },
    { // 10 Érctelep – olajzöld köd, kopár, érces bányászbolygó két holddal
      seed: 2.3, neb: ['#2a6a3a', '#5a7a2a', '#8a8a3a'], tint: '#e8ffc0', rock: '#8a8a70',
      planets: [
        {type: 2, x: -.28, y: .26, r: .22, p: .10, tilt: .2, speed: .018, a: '#3a3a22', b: '#8a7a4a', c: '#e8c858', atmo: '#c8d888', seed: 3.3},
        {type: 2, x: .30, y: -.30, r: .045, p: .15, tilt: .1, speed: .05, a: '#4a4a3a', b: '#9a9a80', c: '#000000', atmo: '#c0c0a0', seed: 9.9},
        {type: 2, x: .40, y: -.12, r: .03, p: .16, tilt: .1, speed: .06, a: '#5a5040', b: '#a89a80', c: '#000000', atmo: '#c8b8a0', seed: 4.4}
      ]
    },
    { // 11 Gyökérmély – óriási, közeli mocsárbolygó tölti ki a kép jobb oldalát
      seed: 4.6, neb: ['#1f5a3a', '#2a8a6a', '#5ad8a8'], tint: '#b0ffd8', rock: '#708a78',
      planets: [
        {type: 0, x: .50, y: .08, r: .46, p: .08, tilt: -.25, speed: .01, a: '#0a3a30', b: '#3a5a1a', c: '#8aa83a', atmo: '#7affc8', seed: 2.8}
      ]
    },
    { // 12 Zöld Perem – sárgászöld mérges köd, citromzöld sávos óriás és savas hold
      seed: 6.8, neb: ['#6a8a1a', '#a8c82a', '#3a6a2a'], tint: '#f0ffb0', rock: '#8a9a70',
      planets: [
        {type: 1, x: -.10, y: -.26, r: .17, p: .10, tilt: .2, speed: .035, a: '#d8e84a', b: '#5a7a1a', c: '#f8ffc8', atmo: '#e8ff7a', seed: 1.9},
        {type: 2, x: .36, y: .30, r: .07, p: .14, tilt: .1, speed: .05, a: '#3a4a1a', b: '#8aa83a', c: '#d8ff3a', atmo: '#c8ff6a', seed: 5.8}
      ]
    },
    { // 13 Smaragdkorona – smaragd köd, széles gyűrűs óriás középen balra
      seed: 8.4, neb: ['#1f8a4a', '#3ac88a', '#a8ffe0'], tint: '#c8fff0', rock: '#7a9a8a',
      planets: [
        {type: 1, x: -.24, y: .06, r: .17, p: .10, tilt: .35, speed: .03, a: '#2a8a5a', b: '#0e4a3a', c: '#a8f8d8', atmo: '#8affd8', seed: 7.2,
          ring: {inner: 1.3, outer: 2.6, n: normalize([.1, .92, .4]), col: '#b8f0d8'}},
        {type: 0, x: .36, y: -.28, r: .07, p: .13, tilt: .1, speed: .03, a: '#0a4a5a', b: '#2a7a4a', c: '#b8d898', atmo: '#9affe0', seed: 3.6}
      ]
    },
    { // 14 Hamuföld – poros sivatagi aranybolygó jobbra fent, hamuszürke-narancs köd
      seed: 1.2, neb: ['#8a5a3a', '#6a4a3a', '#c8783a'], tint: '#ffe8c8', rock: '#8a7a74',
      planets: [
        {type: 2, x: .32, y: -.26, r: .24, p: .10, tilt: .15, speed: .016, a: '#7a5a2a', b: '#d8b878', c: '#ff8a3a', atmo: '#e8c890', seed: 8.1}
      ]
    },
    { // 15 Vérhold – bíbor köd, nagy vörös hold egy sötét gázóriás előtt
      seed: 3.8, neb: ['#6e1f30', '#8a2a4a', '#3a1f3a'], tint: '#ffb8c8', rock: '#8a7078',
      planets: [
        {type: 1, x: .34, y: .30, r: .18, p: .09, tilt: -.2, speed: .025, a: '#4a2a4a', b: '#1e1028', c: '#8a4a6a', atmo: '#c87aa8', seed: 2.2},
        {type: 2, x: -.30, y: -.24, r: .15, p: .12, tilt: .1, speed: .03, a: '#5a1a1a', b: '#a83a3a', c: '#ff5a4a', atmo: '#ff7a7a', seed: 6.4}
      ]
    },
    { // 16 Parázsöv – izzó tűzköd, nagy, repedezett lávavilág középen fent
      seed: 5.9, neb: ['#c83a1a', '#ff7a2a', '#ffc04a'], tint: '#fff0c0', rock: '#8e7a6a',
      planets: [
        {type: 2, x: .05, y: -.30, r: .22, p: .10, tilt: .2, speed: .02, a: '#2a0a06', b: '#6a1a0a', c: '#ffd040', atmo: '#ffa060', seed: 4.9},
        {type: 2, x: -.38, y: .30, r: .045, p: .15, tilt: .1, speed: .05, a: '#4a3a30', b: '#9a8070', c: '#ff8a3a', atmo: '#d8a080', seed: 1.4}
      ]
    },
    { // 17 Lángtrón – narancs gyűrűs óriás és egy kis fekete lyuk
      seed: 7.1, neb: ['#8a2a1f', '#b8501f', '#5a1f1f'], tint: '#ffd0a0', rock: '#907870',
      blackHole: {x: -.30, y: -.20, r: .045, p: .06},
      planets: [
        {type: 1, x: .30, y: .26, r: .22, p: .10, tilt: .25, speed: .03, a: '#e8883a', b: '#8a3a1a', c: '#ffd8a8', atmo: '#ffb070', seed: 9.4,
          ring: {inner: 1.35, outer: 2.2, n: normalize([.25, .9, .35]), col: '#f0c890'}}
      ]
    },
    { // 18 Leviatán-mélység – sötét tengerkék mélység, óriás fekete lyuk és jégóriás
      seed: 9.6, neb: ['#0f4a6a', '#0a2a4a', '#1f8a9a'], tint: '#9ff0ff', rock: '#6a8a98',
      blackHole: {x: .25, y: -.18, r: .09, p: .05},
      planets: [
        {type: 1, x: -.30, y: .28, r: .20, p: .10, tilt: -.3, speed: .025, a: '#5ac8d8', b: '#1a5a7a', c: '#c8f8ff', atmo: '#8ae8ff', seed: 5.1}
      ]
    }
  ];

  // Szektoronként más fő látványelem (és ahol így szebb, kevesebb bolygó)
  const FX = {
    0: [{type: 5, x: .1, y: -.1, size: .9, rot: -.5, c1: '#3a6ab8', c2: '#c8d8ff', p: .02, seed: 1.3, power: .9}],
    1: [{type: 2, x: -.22, y: -.12, size: .5, c1: '#b03fa8', c2: '#ff7ab8', p: .03, seed: 2.2, power: .75}],
    2: [{type: 2, x: -.05, y: .1, size: .6, c1: '#c82a2a', c2: '#ff8a4a', p: .03, seed: 4.7, power: .9}],
    3: [{type: 1, x: -.22, y: -.18, size: .42, rot: .5, tilt: .5, c1: '#5ad8a8', c2: '#fff0c8', p: .02, seed: 3.3}],
    4: [{type: 2, x: .2, y: -.1, size: .6, c1: '#8a4a1a', c2: '#ffb060', p: .03, seed: 6.1, power: .7}, {type: 4, x: -.3, y: -.25, size: .16, c1: '#ffd8a0', c2: '#ffe8c0', p: .03, seed: 2.9}],
    5: [{type: 1, x: .05, y: -.05, size: .6, rot: .2, tilt: .85, c1: '#9a6aff', c2: '#ffd8ff', p: .02, seed: 8.8}],
    6: [{type: 3, x: .25, y: .12, size: .26, rot: .3, c1: '#5ad8ff', c2: '#2a6aff', p: .03, seed: 5.5}],
    7: [{type: 4, x: .22, y: -.12, size: .3, c1: '#6a9aff', c2: '#c8dcff', p: .03, seed: 1.9}],
    8: [{type: 2, x: .05, y: -.08, size: .5, c1: '#e8702a', c2: '#3ac8d8', p: .03, seed: 7.4, power: .6}],
    9: [{type: 1, x: .12, y: .0, size: .6, rot: -.55, tilt: .28, c1: '#8ab8ff', c2: '#fff0d8', p: .02, seed: 4.4}],
    10: [{type: 5, x: .0, y: .05, size: .8, rot: .45, c1: '#a89a3a', c2: '#f0e0a0', p: .02, seed: 9.2, power: .55}],
    11: [{type: 2, x: -.25, y: -.1, size: .55, c1: '#1aa88a', c2: '#8affd8', p: .03, seed: 2.6}],
    12: [{type: 3, x: -.05, y: -.05, size: .32, rot: -.4, c1: '#b8ff3a', c2: '#3affd8', p: .03, seed: 3.8}],
    13: [{type: 1, x: .2, y: -.1, size: .5, rot: .8, tilt: .4, c1: '#3ae8a8', c2: '#e8fff0', p: .02, seed: 6.6}],
    14: [{type: 5, x: -.1, y: .1, size: .85, rot: -.25, c1: '#8a6a4a', c2: '#e8c8a0', p: .02, seed: 5.1, power: .85}],
    15: [{type: 3, x: .08, y: -.12, size: .3, rot: .6, c1: '#ff4a6a', c2: '#5a8aff', p: .03, seed: 7.7}],
    16: [{type: 2, x: .12, y: .05, size: .5, c1: '#ff5a1a', c2: '#ffd040', p: .03, seed: 1.1, power: .6}],
    17: [{type: 4, x: -.05, y: .15, size: .3, c1: '#ffb84a', c2: '#fff0c0', p: .03, seed: 8.3}],
    18: [{type: 6, x: .12, y: -.02, size: .55, rot: -.45, tilt: .42, c1: '#ff8a2a', c2: '#3a9ac8', p: .02, seed: 4.2}]
  };
  SECTORS.forEach((s, i) => { s.fx = FX[i] || []; });
  // ahol a mélyűri látvány a főszereplő, ott kevesebb vagy kisebb bolygó van
  SECTORS[8].planets = SECTORS[8].planets.slice(1);
  SECTORS[12].planets = SECTORS[12].planets.slice(1);
  SECTORS[16].planets = SECTORS[16].planets.slice(1);
  SECTORS[18].planets = []; delete SECTORS[18].blackHole;
  SECTORS[5].planets = []; SECTORS[7].planets = SECTORS[7].planets.slice(0, 1);

  // Az új galaxis többi bolygója (2026-12-25): a szektor hátterében maga a bolygó látszik, a fajtája szerint; a köd a terület színeiből, a látványelem a kész készletből
  const PLANETS = {'óceán':[0, '#0e3a6e', '#3f7d4c', '#c2a978', '#76c8ff'], 'jég':[2, '#4a6a86', '#dff2ff', '#8ac8e8', '#bfe9ff'], 'sivatag':[2, '#7a5a2a', '#d8b878', '#8a5a2a', '#e8c890'], 'láva':[2, '#2a0a06', '#6a1a0a', '#ff9a30', '#ff8a5a'],
    'gázóriás':[1, '#c79a6b', '#6d4a7e', '#efdcb8', '#d7a8ff'], 'erdő':[0, '#1e4a2a', '#4a8a3a', '#9ac878', '#8affb0'], 'kristály':[2, '#1a5a6a', '#7ae8e0', '#d8fff8', '#8ffff0'], 'szikla':[2, '#4a443c', '#a9a39a', '#5a544c', '#c8c0b0'],
    'mocsár':[0, '#2a3a1a', '#6a7a2a', '#a8b85a', '#c8e88a'], 'roncs':[2, '#2a2c34', '#7a7e8a', '#c87a3a', '#8b98b0'], 'hold':[2, '#5f5a56', '#c8c4bc', '#000000', '#b8c8d8'], 'szentély':[2, '#5a4210', '#e8c868', '#fff0b0', '#ffe9a8']};
  const LANDS = [
    {neb:[['#1b5c8c', '#2a6f9e', '#2c8f8a'], ['#243f8a', '#3a5ab8', '#5a4aa8'], ['#1f4f9a', '#4a8ad8', '#8ac8ff']], tint:'#9fd8ff', rock:'#7d8796', fx:[0, 6, 7, 9]},
    {neb:[['#1f6a4a', '#2f7a3a', '#3a8f6a'], ['#3a6a1f', '#6a8a2a', '#2a8f6a'], ['#0f5a5a', '#1f8a6a', '#8ac85a']], tint:'#b8ffd0', rock:'#7d8f80', fx:[3, 11, 12, 13]},
    {neb:[['#8a1f2f', '#a33a2a', '#5a1f3a'], ['#8a2a1f', '#b8501f', '#5a1f1f'], ['#a83a1a', '#d8682a', '#e8a840']], tint:'#ffc2a8', rock:'#8e7670', fx:[2, 14, 15, 16, 17]},
    {neb:[['#4a2a8f', '#6d3fa8', '#8f3fb0'], ['#3a1f5a', '#5a2a8a', '#2a3a8a'], ['#5a1f7a', '#9a4ac8', '#c87ae8']], tint:'#dcc0ff', rock:'#857a94', fx:[1, 5, 7]},
    {neb:[['#8a6a1f', '#c8902a', '#5a3a7a']], tint:'#fff0c0', rock:'#a89868', fx:[9, 17, 5]}];
  (window.GALAXIS?.palyak || []).forEach((m, i) => {
    if (i < 19) return;
    let r = (i * 7919 + 13) % 2147483647; const rnd = () => (r = r * 48271 % 2147483647) / 2147483647; rnd(); rnd();
    const L = LANDS[m.quad], side = i % 2 ? 1 : -1, up = rnd() < .5 ? 1 : -1, P = PLANETS[m.kind], big = .15 + rnd() * .13, planets = [];
    if (P) { const p = {type:P[0], x:side * (.24 + rnd() * .12), y:up * (.2 + rnd() * .1), r:big, p:.10, tilt:rnd() * .7 - .35, speed:.018 + rnd() * .014, a:P[1], b:P[2], c:P[3], atmo:P[4], seed:1 + rnd() * 8.5};
      if (P[0] === 1) p.ring = {inner:1.35, outer:2.2, n:normalize([.18 + rnd() * .1, .92, .33]), col:'#d9c7b2'}; planets.push(p); }
    if (rnd() < .45) planets.push({type:2, x:-side * (.3 + rnd() * .1), y:-up * (.22 + rnd() * .1), r:.04 + rnd() * .02, p:.14, tilt:.1, speed:.04, a:'#5f5a56', b:'#b2aca4', c:'#000000', atmo:'#9fb3c8', seed:1 + rnd() * 8});
    const fx = (FX[L.fx[i % L.fx.length]] || []).slice(0, 1).map(f => ({...f, x:-side * (.05 + rnd() * .18), y:-up * (.04 + rnd() * .14), rot:(f.rot || 0) + rnd() * 1.4 - .7, seed:1 + rnd() * 8, size:f.size * (.85 + rnd() * .3)}));
    if (m.quad === 3) fx.forEach(f => { f.c1 = '#8a4aff'; f.c2 = '#ffd0ff'; }); if (m.quad === 4) fx.forEach(f => { f.c1 = '#ffb83a'; f.c2 = '#fff6d0'; });
    if (m.kind === 'trón') { fx.length = 0; fx.push({type:1, x:0, y:-.04, size:.75, rot:.2, tilt:.6, c1:'#ffb83a', c2:'#fffbe0', p:.02, seed:4.2}); }
    SECTORS[i] = {seed:rnd() * 10, neb:L.neb[Math.floor(rnd() * L.neb.length)], tint:L.tint, rock:L.rock, planets, fx};
  });

  function normalize(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function rgb(hex) { const n = parseInt(hex.slice(1, 7), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }

  const NOISE = `
float hash1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
`;

  const QUAD_VS = `attribute vec2 aCorner;void main(){gl_Position=vec4(aCorner,0.,1.);}`;

  // Legmélyebb réteg: köd. A kép mellé számolt, lassan sodródó felhők kerülnek.
  const SKY_FS = `precision highp float;
uniform vec2 uRes;uniform vec2 uCam;uniform float uTime;uniform sampler2D uNeb;uniform float uNebReady;uniform float uNebAspect;
uniform vec3 uC1,uC2,uC3;uniform float uSkySeed;
uniform vec4 uFa[3];uniform vec4 uFb[3];uniform vec3 uFc1[3];uniform vec3 uFc2[3];
${NOISE}
// Mélyűri látványelemek (Sanyi kérése: ne csak bolygógömbök legyenek)
// A: típus, x, y (képpont), méret (képpont) · B: forgatás, mag, dőlés, erősség
// 1 spirálgalaxis · 2 gomolygó csillagköd · 3 „szem”-köd (gyűrűs köd) · 4 csillaghalmaz · 5 Tejút-sáv · 6 örvénylő fekete lyuk sugarakkal
vec4 feat(vec2 px,vec4 A,vec4 B,vec3 C1,vec3 C2){
  float T=A.x;if(T<.5)return vec4(0.);
  vec2 d=px-A.yz;float cs=cos(B.x),sn=sin(B.x);vec2 q=vec2(cs*d.x+sn*d.y,-sn*d.x+cs*d.y)/A.w;vec2 p=q;
  float sd=B.y;vec3 col=vec3(0.);float occ=0.;
  if(T<1.5){
    p.y/=max(.15,B.z);float r=length(p);if(r>1.8)return vec4(0.);
    float a=atan(p.y,p.x);float arm=.5+.5*sin(2.*a-log(r+.03)*5.5+sd);
    float n=fbm2(p*5.+sd);float disk=exp(-r*2.4);
    float arms=pow(arm,2.5)*disk*(.45+n);
    col=C1*arms*1.8+mix(C2,vec3(1.,.95,.85),.45)*(exp(-r*r*70.)*2.2+exp(-r*6.)*.55);
    vec2 f=fract(p*70.)-.5;col+=vec3(1.)*step(.975,hash1(floor(p*70.)+sd))*exp(-dot(f,f)*40.)*arms*3.;
    occ=smoothstep(.55,.8,fbm2(p*9.+sd*2.))*disk*.8*smoothstep(.06,.3,r);
  }else if(T<2.5){
    float r=length(p);if(r>2.2)return vec4(0.);
    float n=fbm2(p*1.7+sd),n2=fbm2(p*3.4-sd*1.3),n3=fbm2(p*7.+sd*.7);
    float m=exp(-r*r*.9);
    col=(C1*smoothstep(.3,.8,n)*1.5+C2*smoothstep(.45,.85,n2)*1.8+mix(C1,C2,.5)*pow(n3,3.)*2.)*m;
    col+=mix(C2,vec3(1.),.6)*exp(-r*r*14.)*.7;
    vec2 f=fract(p*60.)-.5;col+=vec3(1.)*step(.985,hash1(floor(p*60.)+sd))*exp(-dot(f,f)*30.)*m*2.5;
    occ=smoothstep(.55,.78,fbm2(p*4.5+sd*3.))*m*.8;
  }else if(T<3.5){
    p.y*=1.12;float r=length(p);if(r>1.6)return vec4(0.);
    float n=fbm2(p*6.+sd),ang=atan(p.y,p.x);
    float ring=exp(-pow((r-.55)/.2,2.))*(.45+n*1.3);
    float rays=.5+.5*sin(ang*46.+n*7.);
    float outer=exp(-pow((r-.88)/.13,2.))*(.35+n);
    col=C1*ring*1.7*(.65+.6*rays)+C2*exp(-r*r*6.)*1.+mix(C1,vec3(1.,.3,.22),.65)*outer*.9;
    col+=vec3(1.)*exp(-r*r*1400.)*3.;
  }else if(T<4.5){
    float r=length(p);if(r>1.8)return vec4(0.);
    float g=exp(-r*r*2.2);col=C1*g*.55+C1*exp(-r*r*14.)*.5;
    for(int k=0;k<3;k++){float sc=k==0?14.:k==1?30.:60.;vec2 cell=floor(p*sc);float h=hash1(cell+sd+float(k)*7.);
      vec2 jit=vec2(hash1(cell+sd+3.1),hash1(cell+sd+8.7))-.5;vec2 f=(fract(p*sc)-.5-jit*.7)*A.w/sc;
      float sz=k==0?2.2:k==1?1.4:.9;
      col+=mix(C2,vec3(1.),h*.6)*step(1.-(k==0?.35:.22)*g,h)*exp(-dot(f,f)/(sz*sz))*(k==0?2.:1.1);}
  }else if(T<5.5){
    float dd=p.y;float band=exp(-dd*dd*4.);if(band<.003)return vec4(0.);
    float n=fbm2(p*vec2(1.6,5.)+sd);
    col=mix(C1,C2,n)*band*(.3+n*1.1);
    vec2 f=fract(p*130.)-.5;col+=vec3(1.)*step(.955,hash1(floor(p*130.)+sd))*exp(-dot(f,f)*20.)*band*1.4;
    occ=smoothstep(.45,.72,fbm2(p*vec2(4.,14.)+sd*2.))*exp(-dd*dd*30.)*.85;
  }else{
    // örvénylő korong: belül forró narancs, kifelé kék; középen az eseményhorizont; két sugár
    vec2 t=p;t.y/=max(.2,B.z);float r=length(t);float a=atan(t.y,t.x);
    float jet=exp(-pow(q.x/(.025+abs(q.y)*.06),2.))*exp(-abs(q.y)*.9)*smoothstep(.15,.3,abs(q.y));
    col+=mix(C1,vec3(1.,.97,.9),.6)*jet*1.6;
    if(r<1.9){
      float sw=fbm2(vec2(a*2.5+r*7.-uTime*.12,r*5.)+sd),sw2=fbm2(vec2(a*6.-r*12.+uTime*.2,r*9.)+sd*1.7);
      float disk=smoothstep(.17,.26,r)*exp(-pow(max(0.,r-.28)*1.5,2.));
      vec3 c=mix(vec3(1.,.96,.82),C1,smoothstep(.22,.6,r));c=mix(c,C2,smoothstep(.55,1.25,r));
      col+=c*disk*(.45+sw*1.1+sw2*.5)*1.7;
      float rr=length(q);float hole=smoothstep(.17,.15,rr);
      float front=step(0.,t.y)*smoothstep(.17,.3,r);
      col=mix(col,col*front,hole);occ=max(occ,hole*(1.-front*.9));
      col+=vec3(1.,.9,.75)*exp(-pow((rr-.165)/.012,2.))*.8;
      // görbült fény: a korong túloldala ívben átível a lyuk fölött (fénygyűrű)
      float lens=exp(-pow((rr-.215)/.04,2.))*(.55+fbm2(vec2(atan(q.y,q.x)*8.,rr*30.)+sd)*.9);
      col+=mix(vec3(1.,.93,.8),C1,.35)*lens*1.3*(1.-hole);
    }
  }
  return vec4(col*B.w,occ);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=px/uRes;
  float va=uRes.x/uRes.y;vec2 t=uv-.5;
  if(va>uNebAspect)t.y*=uNebAspect/va;else t.x*=va/uNebAspect;
  t=t*.86+.5+uCam*.03/uRes;
  // szektoronként más rész és tükrözés a ködképből
  if(uSkySeed>0.){float k=fract(uSkySeed*.37);t=(t-.5)*(.72+.2*fract(uSkySeed*.91))+.5+vec2(cos(uSkySeed*2.1),sin(uSkySeed*1.7))*.12;if(k>.5)t.x=1.-t.x;if(fract(uSkySeed*.53)>.5)t.y=1.-t.y;}
  vec3 col=vec3(.012,.016,.04);
  if(uNebReady>.5){vec3 n=texture2D(uNeb,vec2(t.x,1.-t.y)).rgb;float l=dot(n,vec3(.3,.5,.2));col+=mix(n,l*uC2*2.,.55)*.6;}
  vec2 q=(px+uCam*.06)/min(uRes.x,uRes.y)*1.6+vec2(uSkySeed*3.7,uSkySeed*2.3);
  float n1=fbm2(q+vec2(uTime*.006,0.));
  float n2=fbm2(q*1.7-vec2(0.,uTime*.004)+5.2);
  col+=uC1*smoothstep(.35,.85,n1)*.5+uC3*smoothstep(.45,.9,n2)*.4;
  col*=.7+.4*smoothstep(.2,.7,fbm2(q*2.3+11.));
  for(int i=0;i<3;i++){vec4 f=feat(px,uFa[i],uFb[i],uFc1[i],uFc2[i]);col=col*(1.-f.a)+f.rgb;}
  gl_FragColor=vec4(col,1.);
}`;

  const STAR_VS = `attribute vec2 aBase;attribute vec4 aInfo;
uniform vec2 uRes;uniform vec2 uCam;uniform float uTime;uniform float uDpr;
varying float vA;varying float vS;
void main(){
  vec2 span=uRes*1.1;
  vec2 p=mod(aBase*span-uCam*aInfo.y,span)-uRes*.05;
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
  vA=aInfo.w*(.65+.35*sin(uTime*(.8+aInfo.z*2.)+aInfo.z*40.));
  vS=aInfo.x;gl_PointSize=aInfo.x*uDpr;
}`;
  const STAR_FS = `precision mediump float;varying float vA;varying float vS;uniform vec3 uTint;
void main(){
  vec2 c=gl_PointCoord*2.-1.;float r=length(c);
  float a=exp(-r*r*7.);
  if(vS>4.)a+=(exp(-abs(c.x)*16.)+exp(-abs(c.y)*16.))*exp(-r*2.5)*.7;
  a*=vA;if(a<.01)discard;
  gl_FragColor=vec4(mix(vec3(1.),uTint,.3)*a,a);
}`;

  // A kész eget kirakja a képernyőre; ha van fekete lyuk, a mögötte lévő eget meggörbíti,
  // és köré rajzolja az izzó, örvénylő korongot.
  const COMPOSE_FS = `precision highp float;
uniform sampler2D uSky;uniform vec2 uRes;uniform vec3 uBH;uniform float uTime;
${NOISE}
vec3 sky(vec2 px){return texture2D(uSky,vec2(px.x/uRes.x,1.-px.y/uRes.y)).rgb;}
vec3 diskColor(float heat){return mix(vec3(.85,.22,.06),vec3(1.,.86,.6),heat);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  if(uBH.z<=0.){gl_FragColor=vec4(sky(px),1.);return;}
  vec2 d=(px-uBH.xy)/uBH.z;float r=max(length(d),.001);
  vec3 col=sky(uBH.xy+d*(1.-2.6/(r*r))*uBH.z);
  col*=smoothstep(.96,1.06,r);
  vec2 sw=d;float rot=uTime*.9/max(r,.8);
  sw=vec2(cos(rot)*sw.x-sin(rot)*sw.y,sin(rot)*sw.x+cos(rot)*sw.y);
  float flick=.6+.8*fbm2(sw*2.2+vec2(0.,uTime*.2));
  float halo=exp(-pow((r-1.14)/.08,2.))*flick;
  col+=diskColor(.85)*halo*1.4;
  float arc=exp(-pow((r-1.34)/.14,2.))*smoothstep(.15,-.6,d.y/r)*(.4+.8*flick);
  col+=diskColor(.7)*arc*.85;
  col+=vec3(1.,.45,.18)*exp(-(r-1.)*1.3)*.12*step(1.,r);
  vec2 dp=vec2(d.x,d.y/.22);float rd=length(dp);
  float mask=smoothstep(1.45,1.9,rd)*smoothstep(5.,3.1,rd);
  if(d.y<0.&&r<1.08)mask=0.;
  float spin=uTime*1.6/rd+rd*1.4;
  vec2 dq=vec2(cos(spin)*dp.x-sin(spin)*dp.y,sin(spin)*dp.x+cos(spin)*dp.y);
  float n=fbm2(dq*1.4+rd);
  float heat=smoothstep(5.,1.6,rd);
  float doppler=1.+.5*(-dp.x/rd);
  col+=diskColor(heat)*mask*(.35+1.2*n)*doppler*1.2;
  gl_FragColor=vec4(col,1.);
}`;

  // Bolygó: gömb, a felszín lassan körbefordul, a fényes és árnyékos oldalt a shader számolja.
  // A légkör kicsit nagyobb áttetsző burok, a gyűrű lapos korong, nem forog.
  const PLANET_VS = `attribute vec2 aCorner;uniform vec2 uRes;uniform vec2 uCenter;uniform float uRadius;uniform float uExtent;varying vec2 vL;
void main(){vL=aCorner*uExtent;vec2 p=uCenter+vec2(vL.x,-vL.y)*uRadius;gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);}`;
  const PLANET_FS = `precision highp float;
varying vec2 vL;
uniform float uTime,uRot,uTilt,uType,uSeed,uRingIn,uRingOut;
uniform vec3 uColA,uColB,uColC,uAtmo,uLight,uRingN,uRingCol;
${NOISE}
vec3 surface(vec3 q,float lit){
  vec3 col;
  if(uType<.5){
    float h=fbm3(q*2.2+uSeed);
    float land=smoothstep(.49,.53,h);
    vec3 ground=mix(uColB,uColC,smoothstep(.45,.7,fbm3(q*5.+uSeed*2.)));
    col=mix(uColA*(.8+.4*h),ground,land);
    float ice=smoothstep(.78,.9,abs(q.y));col=mix(col,vec3(.92,.96,1.),ice);
    float cloud=smoothstep(.5,.75,fbm3(q*3.1+vec3(uTime*.012,0.,uSeed)));
    col=mix(col,vec3(1.),cloud*.75);
    col+=vec3(1.,.72,.38)*land*(1.-cloud)*step(.86,noise3(q*38.))*smoothstep(.05,-.25,lit)*.9;
  }else if(uType<1.5){
    float warp=fbm3(q*3.+uSeed)*3.5;
    float bands=sin(q.y*13.+warp);
    col=mix(uColA,uColB,.5+.5*bands);
    col=mix(col,uColC,smoothstep(.55,.8,fbm3(q*vec3(2.,7.,2.)+uSeed)));
  }else{
    float h=fbm3(q*3.5+uSeed);
    col=mix(uColA,uColB,smoothstep(.3,.75,h))*(.75+.35*fbm3(q*11.+uSeed));
    col+=uColC*smoothstep(.62,.72,fbm3(q*6.+uSeed*3.))*smoothstep(.25,-.2,lit)*1.4;
  }
  return col;
}
void main(){
  vec2 p=vL;float r2=dot(p,p);float rl=sqrt(r2);
  vec3 col=vec3(0.);float a=0.;
  float zs=r2<1.?sqrt(1.-r2):-10.;
  float ringA=0.;vec3 ringC=vec3(0.);float zr=-10.;
  if(uRingOut>0.){
    zr=-(p.x*uRingN.x+p.y*uRingN.y)/uRingN.z;
    vec3 rp=vec3(p,zr);float rr=length(rp);
    if(rr>uRingIn&&rr<uRingOut){
      float t=(rr-uRingIn)/(uRingOut-uRingIn);
      float bands=.55+.45*sin(rr*38.+sin(rr*11.)*2.);
      ringA=smoothstep(0.,.05,t)*smoothstep(1.,.88,t)*(.3+.55*bands)*(1.-.6*step(.55,t)*step(t,.6));
      float b=dot(rp,uLight);float c=dot(rp,rp)-1.;
      float shade=(b<0.&&b*b-c>0.)?.22:1.;
      ringC=uRingCol*(.55+.6*bands)*shade;
    }
  }
  if(r2>=1.){
    vec2 dir=p/rl;
    float side=.25+.75*max(dot(vec3(dir,0.),uLight)+.2,0.);
    a=exp(-(rl-1.)*16.)*side*.85;col=uAtmo;
    if(ringA>0.){col=mix(col,ringC,ringA/max(ringA+a*(1.-ringA),.001));a=ringA+a*(1.-ringA);}
  }else{
    vec3 n=vec3(p,zs);
    float lit=dot(n,uLight);
    float ct=cos(uTilt),st=sin(uTilt);
    vec3 q=vec3(ct*n.x-st*n.y,st*n.x+ct*n.y,n.z);
    float cr=cos(uRot),sr=sin(uRot);
    q=vec3(cr*q.x+sr*q.z,q.y,-sr*q.x+cr*q.z);
    vec3 s=surface(q,lit);
    float day=clamp(lit*1.15+.05,0.,1.);
    vec3 shaded=s*(day*1.1+.035);
    shaded+=s*vec3(1.,.55,.3)*exp(-pow(lit/.18,2.))*.25;
    float fres=pow(1.-zs,2.5);
    shaded=mix(shaded,uAtmo*(day+.08),fres*.75);
    col=shaded;a=1.;
    if(ringA>0.&&zr>zs)col=mix(col,ringC,ringA);
  }
  gl_FragColor=vec4(col*a,a);
}`;

  // Kődarabok: szabálytalan, forgó kis kövek, a csillagoknál közelebb.
  const ROCK_VS = `attribute vec2 aBase;attribute vec4 aInfo;
uniform vec2 uRes;uniform vec2 uCam;uniform float uTime;uniform float uDpr;
varying float vSeed;varying float vRot;
void main(){
  vec2 span=uRes*1.2;
  vec2 drift=vec2(uTime*(6.+aInfo.w*10.),uTime*(aInfo.w-.5)*4.)*uDpr;
  vec2 p=mod(aBase*span-uCam*aInfo.y+drift,span)-uRes*.1;
  gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.);
  vSeed=aInfo.w;vRot=uTime*aInfo.z+aInfo.w*6.283;
  gl_PointSize=aInfo.x*uDpr;
}`;
  const ROCK_FS = `precision mediump float;
varying float vSeed;varying float vRot;uniform vec3 uRockCol;uniform vec3 uLight;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 c=gl_PointCoord*2.-1.;c.y=-c.y;
  float cr=cos(vRot),sr=sin(vRot);vec2 l=vec2(cr*c.x-sr*c.y,sr*c.x+cr*c.y);
  float ang=atan(l.y,l.x);
  float rr=.72+.12*sin(ang*3.+vSeed*7.)+.08*sin(ang*5.+vSeed*13.)+.05*sin(ang*9.+vSeed*3.);
  float r=length(c);if(r>rr)discard;
  vec3 n=normalize(vec3(c/rr,sqrt(max(0.,1.-r*r/(rr*rr)))+.25));
  float lit=max(dot(n,uLight),0.)*.95+.1;
  float tex=.78+.3*h(floor(l*4.+vSeed*10.));
  float edge=smoothstep(rr,rr-.1,r);
  vec3 col=uRockCol*lit*tex;
  gl_FragColor=vec4(col*edge,edge);
}`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function makeProgram(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = new Proxy({}, {get: (cache, name) => name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(p, name))});
    return {p, u, a: name => gl.getAttribLocation(p, name)};
  }

  function pointCloud(gl, count, make) {
    const base = new Float32Array(count * 2), info = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const [bx, by, i0, i1, i2, i3] = make(i);
      base.set([bx, by], i * 2); info.set([i0, i1, i2, i3], i * 4);
    }
    const bBase = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bBase); gl.bufferData(gl.ARRAY_BUFFER, base, gl.STATIC_DRAW);
    const bInfo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bInfo); gl.bufferData(gl.ARRAY_BUFFER, info, gl.STATIC_DRAW);
    return {bBase, bInfo, count};
  }

  function init(canvas) {
    if (!canvas) return null;
    let gl;
    try {
      gl = canvas.getContext('webgl', {alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance'});
      if (!gl) return null;
      const progs = {
        sky: makeProgram(gl, QUAD_VS, SKY_FS),
        star: makeProgram(gl, STAR_VS, STAR_FS),
        compose: makeProgram(gl, QUAD_VS, COMPOSE_FS),
        planet: makeProgram(gl, PLANET_VS, PLANET_FS),
        rock: makeProgram(gl, ROCK_VS, ROCK_FS)
      };
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      const stars = pointCloud(gl, STAR_COUNT, () => {
        const layer = Math.random();
        const size = 1.4 + Math.pow(Math.random(), 7) * 6.5;
        return [Math.random(), Math.random(), size, .02 + layer * .16, Math.random(), .35 + Math.random() * .65];
      });
      const rocks = pointCloud(gl, ROCK_COUNT, () => {
        const near = Math.random();
        return [Math.random(), Math.random(), 3 + Math.pow(near, 2.5) * 13, .25 + near * .4, (Math.random() - .5) * 1.4, Math.random()];
      });

      const nebula = gl.createTexture();
      let nebulaReady = false, nebulaAspect = 16 / 9;
      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, nebula);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        setTexParams(gl);
        nebulaAspect = img.width / img.height; nebulaReady = true;
      };
      img.src = 'nebula.jpg';

      const skyTex = gl.createTexture(), fbo = gl.createFramebuffer();
      let fbW = 0, fbH = 0;
      const start = performance.now();

      function bindQuad(prog) {
        const loc = prog.a('aCorner');
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      }
      function bindCloud(prog, cloud) {
        const lb = prog.a('aBase'), li = prog.a('aInfo');
        gl.bindBuffer(gl.ARRAY_BUFFER, cloud.bBase); gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, cloud.bInfo); gl.enableVertexAttribArray(li); gl.vertexAttribPointer(li, 4, gl.FLOAT, false, 0, 0);
      }
      function unbindAttribs() { for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); }

      function render(o) {
        const base = Math.min(o.coarse ? 1.25 : 1.5, window.devicePixelRatio || 1), dpr = typeof perfScale === 'function' ? perfScale(base, o.h) : base;
        const W = Math.max(1, Math.round(o.w * dpr)), H = Math.max(1, Math.round(o.h * dpr));
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
        if (fbW !== W || fbH !== H) {
          gl.bindTexture(gl.TEXTURE_2D, skyTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          setTexParams(gl);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, skyTex, 0);
          fbW = W; fbH = H;
        }
        const time = (performance.now() - start) / 1000;
        const s = SECTORS[o.sector] || SECTORS[0];
        const cam = [(o.camX - o.worldW / 2) * o.scale * dpr, (o.camY - o.worldH / 2) * o.scale * dpr];
        const minSide = Math.min(W, H);
        const place = obj => [W / 2 + obj.x * W - cam[0] * obj.p, H / 2 + obj.y * H - cam[1] * obj.p];

        // 1. Ég a háttértárba: köd + csillagok
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.BLEND);
        let pr = progs.sky; gl.useProgram(pr.p); bindQuad(pr);
        gl.uniform2f(pr.u.uRes, W, H); gl.uniform2f(pr.u.uCam, cam[0], cam[1]); gl.uniform1f(pr.u.uTime, time);
        gl.uniform1f(pr.u.uNebReady, nebulaReady ? 1 : 0); gl.uniform1f(pr.u.uNebAspect, nebulaAspect);
        gl.uniform1f(pr.u.uSkySeed, s.seed || 0);
        { const fa = new Float32Array(12), fb = new Float32Array(12), f1 = new Float32Array(9), f2 = new Float32Array(9);
          (s.fx || []).slice(0, 3).forEach((f, i) => { const [x, y] = place(f); fa.set([f.type, x, y, f.size * minSide], i * 4); fb.set([f.rot || 0, f.seed || i * 3.1, f.tilt ?? 1, f.power ?? 1], i * 4); f1.set(rgb(f.c1), i * 3); f2.set(rgb(f.c2), i * 3); });
          gl.uniform4fv(pr.u.uFa, fa); gl.uniform4fv(pr.u.uFb, fb); gl.uniform3fv(pr.u.uFc1, f1); gl.uniform3fv(pr.u.uFc2, f2); }
        gl.uniform3fv(pr.u.uC1, rgb(s.neb[0])); gl.uniform3fv(pr.u.uC2, rgb(s.neb[1])); gl.uniform3fv(pr.u.uC3, rgb(s.neb[2]));
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, nebula); gl.uniform1i(pr.u.uNeb, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        unbindAttribs();

        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        pr = progs.star; gl.useProgram(pr.p); bindCloud(pr, stars);
        gl.uniform2f(pr.u.uRes, W, H); gl.uniform2f(pr.u.uCam, cam[0], cam[1]); gl.uniform1f(pr.u.uTime, time);
        gl.uniform1f(pr.u.uDpr, dpr); gl.uniform3fv(pr.u.uTint, rgb(s.tint));
        gl.drawArrays(gl.POINTS, 0, stars.count);
        unbindAttribs();

        // 2. Képernyőre, fekete lyukkal együtt
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.BLEND);
        pr = progs.compose; gl.useProgram(pr.p); bindQuad(pr);
        gl.uniform2f(pr.u.uRes, W, H); gl.uniform1f(pr.u.uTime, time);
        if (s.blackHole) { const [bx, by] = place(s.blackHole); gl.uniform3f(pr.u.uBH, bx, by, s.blackHole.r * minSide); }
        else gl.uniform3f(pr.u.uBH, 0, 0, 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, skyTex); gl.uniform1i(pr.u.uSky, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        unbindAttribs();

        // 3. Bolygók
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        pr = progs.planet; gl.useProgram(pr.p); bindQuad(pr);
        gl.uniform2f(pr.u.uRes, W, H); gl.uniform1f(pr.u.uTime, time); gl.uniform3fv(pr.u.uLight, LIGHT);
        for (const pl of s.planets) {
          // Sanyi 2026-12-20: élőbb háttér: a bolygók lassan sodródnak a helyük körül
          const [px0, py0] = place(pl), px = px0 + Math.sin(time * .045 + pl.seed) * W * .018, py = py0 + Math.cos(time * .037 + pl.seed * 1.7) * H * .014;
          gl.uniform2f(pr.u.uCenter, px, py); gl.uniform1f(pr.u.uRadius, pl.r * minSide);
          gl.uniform1f(pr.u.uExtent, pl.ring ? pl.ring.outer + .05 : 1.3);
          gl.uniform1f(pr.u.uRot, time * pl.speed * 2.6); // gyorsabban forognak gl.uniform1f(pr.u.uTilt, pl.tilt);
          gl.uniform1f(pr.u.uType, pl.type); gl.uniform1f(pr.u.uSeed, pl.seed);
          gl.uniform3fv(pr.u.uColA, rgb(pl.a)); gl.uniform3fv(pr.u.uColB, rgb(pl.b)); gl.uniform3fv(pr.u.uColC, rgb(pl.c));
          gl.uniform3fv(pr.u.uAtmo, rgb(pl.atmo));
          if (pl.ring) {
            gl.uniform1f(pr.u.uRingIn, pl.ring.inner); gl.uniform1f(pr.u.uRingOut, pl.ring.outer);
            gl.uniform3fv(pr.u.uRingN, pl.ring.n); gl.uniform3fv(pr.u.uRingCol, rgb(pl.ring.col));
          } else { gl.uniform1f(pr.u.uRingOut, 0); gl.uniform3f(pr.u.uRingN, 0, 0, 1); }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        unbindAttribs();

        // 4. Kődarabok
        pr = progs.rock; gl.useProgram(pr.p); bindCloud(pr, rocks);
        gl.uniform2f(pr.u.uRes, W, H); gl.uniform2f(pr.u.uCam, cam[0], cam[1]); gl.uniform1f(pr.u.uTime, time);
        gl.uniform1f(pr.u.uDpr, dpr); gl.uniform3fv(pr.u.uRockCol, rgb(s.rock)); gl.uniform3fv(pr.u.uLight, LIGHT);
        gl.drawArrays(gl.POINTS, 0, rocks.count);
        unbindAttribs();
      }

      render({w: canvas.clientWidth || 1, h: canvas.clientHeight || 1, camX: 0, camY: 0, worldW: 0, worldH: 0, scale: 1, sector: 0});
      const err = gl.getError();
      if (err && err !== gl.CONTEXT_LOST_WEBGL) throw new Error('WebGL hiba: ' + err);
      return {render};
    } catch (error) {
      console.warn('3D háttér nem indult, marad a régi:', error);
      return null;
    }
  }

  function setTexParams(gl) {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  window.SpaceBackdrop = {init, tint: i => (SECTORS[i] || SECTORS[0]).tint};
})();
