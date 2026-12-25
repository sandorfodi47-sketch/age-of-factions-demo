// GENERÁLT: worker/proto_build.py a docs/gui-vazlatok/panel-hud.html-ből (Sanyi fő prototípusa). Ne kézzel szerkeszd:
// a játékadatok a dist/proto-adat.js-ben vannak, a vázlat kódjának cseréi a worker/proto_build.py-ban.
(()=>{
if(!document.getElementById('p')){const m=document.querySelector('main')||document.body;const p=document.createElement('section');p.id='p';m.append(p);const t=document.createElement('div');t.id='ptoast';t.className='toast';document.body.append(t);const l=document.createElement('div');l.id='plb';document.body.append(l)}

const IV=typeof iconVer==='string'?'?v='+iconVer:''
const ROOT=location.pathname.includes('/docs/')?'../../dist/':'',UI=ROOT+'icons/ui/',R=document.documentElement.style
const IK=f=>(window.EMB?EMB['ikon/'+f]:UI+'ikon/'+f+'.png'),AL=k=>(window.EMB?EMB['alap/'+k]:UI+'alap/'+k+'.png')
R.setProperty('--neb','url('+(window.EMB?EMB.neb:ROOT+'nebula.jpg')+')');for(const k of ['normal','aktiv','kijelzo'])R.setProperty('--'+k,'url('+AL(k)+')')
const GROUPS=[['Hajó',[['hangar','Hangár'],['dokk','Szerelődokk'],['raktar','Raktár'],['ercraktar','Ércraktár'],['muhely','Műhely']]],['Kereskedés',[['bolt','Bolt'],['telep','Telep'],['ust','Csillagüst']]],['Világ',[['terkep','Térkép'],['kapuk','Kapuk'],['haboru','Háború']]],['Pilóta',[['rang','Rang'],['seged','M.I.R.A.'],['echo','E.C.H.O.']]],['Történet',[['esemeny','Esemény']]]]
const MENU=GROUPS.flatMap(g=>g[1]),FIRST=new Set(GROUPS.slice(1).map(g=>g[1][0][0]))
// Sanyi (2026-12-20): Térkép, Raktár, Ércraktár: felső fülek, alattuk mindig csak egy rész
const SUB={terkep:['Galaxis','Szektor','Névsor'],raktar:['Felszerelések','Lőszer és rakéták','Egyebek'],ercraktar:['Ércek','Finomított anyagok','Szörnyanyagok','Alkatrészek','Kapu- és térképdarabok'],muhely:['Összeszerelés','Fejlesztés','Szétszedés'],bolt:['Játékbeli','Prémium (Ft)'],dokk:['Hajó','Drónok','Hajókonfiguráció / Drónalakzatok'],seged:['M.I.R.A.','Kinézet'],rang:['Rangom','Képzés','Rangsor'],esemeny:['Havi esemény','Krónika']}
const DOKKI='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g fill="none" stroke="#8ff0ff" stroke-width="2.6" stroke-linecap="round"><circle cx="15" cy="15" r="6"/><path d="M15 5v3M15 22v3M5 15h3M22 15h3M8 8l2 2M20 20l2 2M22 8l-2 2M8 22l2-2"/><path d="M22 24l10 10" stroke-width="4"/><path d="M29 19a6 6 0 0 0 7 7l-3-1-2-2-1-3z" fill="#ffd77a" stroke="#ffd77a" stroke-width="1.5"/></g></svg>')
const ERCI='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 4l10 8-3 14H13L10 12z" fill="#8ff0ff"/><path d="M20 4l-2 22h-5L10 12z" fill="#3aa8c8"/><path d="M8 30h24l-3 6H11z" fill="#ffd77a"/></svg>')
const MON=String(new Date().getMonth()+1).padStart(2,'0'),ICON=f=>f==='dokk'?DOKKI:f==='ercraktar'?ERCI:f==='echo'?(IK(f)||UI+'ikon/echo.png'):f==='esemeny'?(window.EMB?EMB['honap/'+MON]:UI+'honap/'+MON+'.png'):IK(f)
const T=['I','II','III','IV','V','VI']
const ico={rak:'<path d="M20 4l6 10v14h-12V14z" fill="#cfe6ff"/><path d="M14 28l-4 6h8zm12 0l4 6h-8z" fill="#5fe3ff"/><circle cx="20" cy="15" r="3" fill="#0b2540"/>',
 sor:'<rect x="7" y="9" width="26" height="20" rx="3" fill="#cfe6ff"/><g fill="#ffb347"><circle cx="13" cy="15" r="2.5"/><circle cx="20" cy="15" r="2.5"/><circle cx="27" cy="15" r="2.5"/><circle cx="13" cy="23" r="2.5"/><circle cx="20" cy="23" r="2.5"/><circle cx="27" cy="23" r="2.5"/></g>',
 pajzs:'<path d="M20 5l12 5v8c0 8-6 13-12 16C14 31 8 26 8 18v-8z" fill="#5fe3ff"/><path d="M20 10v19c4-2 8-6 8-11v-5z" fill="#1d6f8f"/>',
 bomba:'<circle cx="19" cy="22" r="11" fill="#3a3f4a"/><circle cx="15" cy="18" r="3" fill="#8a93a3"/><path d="M26 12l4-5" stroke="#ffb347" stroke-width="3"/><circle cx="31" cy="6" r="2.5" fill="#ffd77a"/>',
 jav:'<path d="M12 28l10-10m4-8a6 6 0 1 1-6 6" stroke="#4fd27a" stroke-width="4" fill="none" stroke-linecap="round"/>',
 tolt:'<rect x="11" y="8" width="18" height="26" rx="3" fill="#cfe6ff"/><path d="M20 13v14M13 20h14" stroke="#4fd27a" stroke-width="4"/>',
 cpu:'<rect x="10" y="10" width="20" height="20" rx="2" fill="#ffc94a"/><rect x="15" y="15" width="10" height="10" fill="#6b4a0a"/><g stroke="#ffc94a" stroke-width="2"><path d="M14 6v4M20 6v4M26 6v4M14 30v4M20 30v4M26 30v4M6 14h4M6 20h4M6 26h4M30 14h4M30 20h4M30 26h4"/></g>',
 erc:'<path d="M20 5l11 8-4 15H13L9 13z" fill="#8ff0ff"/><path d="M20 5l-3 23h-4L9 13z" fill="#3aa8c8"/>',
 kulcs:'<circle cx="14" cy="20" r="7" fill="none" stroke="#ffd77a" stroke-width="4"/><path d="M21 20h14v5M30 20v4" stroke="#ffd77a" stroke-width="4" fill="none"/>',
 lada:'<rect x="6" y="12" width="28" height="20" rx="2" fill="#b9773a"/><rect x="6" y="12" width="28" height="6" fill="#d99a4a"/><rect x="17" y="16" width="6" height="7" fill="#ffd77a"/>',
 hajto:'<path d="M8 14h16l8 6-8 6H8z" fill="#cfe6ff"/><path d="M8 16l-5 4 5 4" fill="#ffb347"/>',
 veto:'<rect x="6" y="12" width="26" height="16" rx="3" fill="#cfe6ff"/><g fill="#5fe3ff"><circle cx="13" cy="20" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="27" cy="20" r="3"/></g>',
 laser:'<path d="M6 26h22l6-6H12z" fill="#cfe6ff"/><path d="M28 23h8" stroke="#ff5c5c" stroke-width="3"/>'}
const DATA={'bolt/0':[['Lőszer és rakéták',[['Rakéta I ×10','rak',1,10141,500,'Rakéta','Alap rakéta, közepes sebzés.'],['Rakéta II ×10','rak',2,10000,2500,'Rakéta','Erősebb robbanófej, nagyobb sebzés.'],['Sorozatrakéta ×10','sor',3,7985,7500,'Rakéta','Öt rakéta egyszerre, a célpont körül szóródik.'],['Pajzsszívó sorozat I ×10','pajzs',4,9990,10000,'Rakéta','A találat a célpont pajzsából tölt vissza a tiédbe.'],['Bomba ×3','bomba',2,412,750,'Lőszer','Lerakható, időzített robbanás.'],['Javító ×3','jav',2,2914,750,'Lőszer','Azonnal javít a hajótesten.'],['Javító töltet ×100','tolt',3,12500,2500,'Lőszer','A javítódrón töltete.']]],
 ['Hajóprocesszorok',[['Rakétagyorsító','cpu',4,1,0,'Processzor','Gyorsabb rakétaújratöltés.'],['Robotpilóta-processzor','cpu',5,0,1000000,'Processzor','A nagy térképen bárhová kattintasz, a hajó magától odarepül. Örökre a tiéd marad.'],['Automata rakéta','cpu',5,1,0,'Processzor','Magától lő ki rakétát a kijelölt célra.'],['Lőszerpótló','cpu',3,1,0,'Processzor','Elfogyó lőszert magától vesz.'],['Turbóakna I','cpu',6,1,0,'Processzor','Az akna kétszer gyorsabban élesedik.']]]],
 raktar:[['Felszerelések',[['Szikra III','laser',6,2,0,'Lézer','A legerősebb lézer. Szerelődokkban szerelhető be.'],['Szikra II','laser',4,4,0,'Lézer','Erős lézer.'],['Sárkányvető','veto',3,1,0,'Rakétavető','Egyszerre több rakétát lő.'],['Hajtómű III','hajto',3,2,0,'Hajtómű','Gyorsabb hajó.'],['Hajtómű II','hajto',2,1,0,'Hajtómű','Közepes hajtómű.'],['Pajzsgenerátor IV','pajzs',4,3,0,'Pajzs','Nagyobb pajzs.']]],
 ['Lőszer és rakéták',[['Rakéta I','rak',1,10141,0,'Rakéta','Alap rakéta.'],['Rakéta II','rak',2,10000,0,'Rakéta','Erősebb robbanófej.'],['Sorozatrakéta','sor',3,7985,0,'Rakéta','Öt rakéta egyszerre.'],['Bomba','bomba',2,412,0,'Lőszer','Lerakható, időzített robbanás.'],['Javító','jav',2,2914,0,'Lőszer','Azonnal javít a hajótesten.']]],
 ['Egyebek',[['Bosskulcs','kulcs',5,3,0,'Kulcs','Kinyitja a főellenség kapuját.'],['Roncsláda','lada',2,5,0,'Láda','Felvett, még ki nem nyitott láda.']]]],
 ercraktar:[['Ércek',[['Ferron','erc',1,6130,0,'Érc','Alap érc, páncélhoz.'],['Nebulit','erc',2,1271,0,'Érc','Pajzshoz.'],['Pyrion','erc',3,1300,0,'Érc','Lézerhez.'],['Xenit','erc',5,4024,0,'Érc','Ritka, különleges fejlesztésekhez.']]],
 ['Finomított anyagok',[['Ferrolit','erc',2,320,0,'Anyag','Pajzsfejlesztéshez (1–3. szint).'],['Pyronit','erc',2,280,0,'Anyag','Lézerfejlesztéshez (1–3. szint).'],['Nexalit','erc',4,90,0,'Anyag','4–6. szintű fejlesztéshez.'],['Solarium','erc',6,12,0,'Anyag','7–9. szintű fejlesztéshez.']]],
 ['Különleges',[['Lidércfény','erc',4,1324,0,'Különleges','A Csillagüstbe kell. Nem foglal helyet.']]]],
 'hangar/1x':[['Felszerelés',[['Szikra II','laser',4,8,0,'Fegyver','Beépítve: 8 db.'],['Pajzsgenerátor V','pajzs',5,6,0,'Pajzs','Beépítve: 6 db.'],['Szikra III','laser',6,2,0,'Fegyver','Beépítve: 2 db.']]]]}
let SHIPS=[['sail','Viharszárny','Járőr',100,60,238,1,'#8bffe5',0,0,1],['swift','Fecske','Felderítő',76,45,320,1,'#75caff',0,0,1],['forge','Bástya','Nehéz cirkáló',155,95,180,2,'#ffcb83',0,0,1],
 ['hawk','Sólyom','Vadász',130,90,285,1.5,'#9fe8ff',20000,0,2],['rover','Vándor','Többcélú',175,120,250,1.5,'#b6f59a',50000,0,3],['wasp','Darázs','Gyors támadó',145,110,330,2,'#ffe36b',97500,0,4],
 ['maul','Pöröly','Nehéz harci hajó',235,150,205,2.5,'#ff9f6b',142500,0,5],['raven','Hollószárny','Elit vadász',205,185,300,2.5,'#c8a6ff',0,7500,6],['colossus','Kolosszus','Ostromhajó',330,205,195,3,'#ff7f9e',0,15000,7],
 ['titan','Titán','Csatahajó, a flotta zászlóshajója',400,270,240,3.5,'#7dffcf',0,25000,8],['needle2','Nyíl','Villámgyors vadász',253,216,303,3.75,'#7fe9ff',0,20000,8],['guardian','Oltalom','Támogató, gyógyító',421,270,246,2.75,'#8dffb0',0,30000,9,'Javítóköd: visszatölti a páncél felét és a pajzsot']]
 .map(([k,n,r,hp,sh,sp,dm,c,g,cr,lv,ab])=>({ship:1,k,n,r,hp,sh,sp,dm,c,g,cr,lv,ab}))
let OWN=new Set(['sail','swift','forge','hawk','rover','wasp','maul']),FLY='maul',LEVEL=6,PDMAX={},PDinit=0
const shipSvg=c=>`<svg viewBox="0 0 60 40"><path d="M56 20L36 13 30 4 22 6 25 14 8 12 3 20 8 28 25 26 22 34 30 36 36 27z" fill="#14324a" stroke="${c}" stroke-width="1.6"/><path d="M44 20l-10-3v6z" fill="${c}"/><path d="M8 17h-5M8 23h-5" stroke="#ffb347" stroke-width="2"/></svg>`
const bar=(l,v,m,c)=>`<div class="sb"><span>${l}</span><i><b style="width:${Math.round(v/m*100)}%;background:${c}"></b></i><em>${v}</em></div>`
// ===== 2D / 3D nézet (Sanyi 2026-12-20): minden tárgynál kis 2D | 3D kapcsoló; 3D-ben ferde nézetből indul, egérrel forgatható (dupla katt: vissza a ferde nézetre) =====
const M3LOC=true,M3P={ship:'ships3d/',item:'items/glb/',drone:'proto/m3/drone/',premium:'proto/m3/premium/',three:'vendor/three/'}
const M3=(k,f)=>new URL((M3LOC?M3P[k]:'m3/'+k+'/')+(M3LOC?f:f.replace(/\.glb$/,'.json')),location.href).href
let T3=null,G3={}
function three3(){if(T3)return T3;
 return T3=Promise.all([import(M3('three','three.module.js')),import(M3('three','addons/loaders/GLTFLoader.js'))]).then(([T,G])=>({T,L:new G.GLTFLoader()}))}
// kis kapcsoló + kép: key = egyedi név, src = a 3D modell (null: csak 2D), d2 = a 2D kép html-je
// Sanyi (2026-12-24): mindkettő állókép, egyik sem forgatható. 2D = felülnézet, minden jobbra néz; 3D = ferde alapnézet, jobbra fel (a drónok balra le, felénk)
// egyetlen közös kapcsoló van a lap jobb felső sarkában, minden képet egyszerre vált; a választást megjegyzi
let V3ALL=true;try{V3ALL=localStorage.getItem('aof-nezet')!=='2d'}catch{}
const V3DRON=/-drone\.glb|m3\/drone\//
// jobb: ezek a képfájlok felfelé néznek, ezért jobbra fordítjuk őket
const V3UP=/premium\/[a-z0-9-]+\.png|items\/drones\/|items\/events\/[a-z]+-(small|large|drone)\.png/
function v3(key,src,d2,cls=''){const jobb=V3UP.test(d2)||/^mira:/.test(src||'');return `<span class="vv ${cls} ${jobb?'jobb':''} ${src&&V3ALL?'on3':''}" ${src?`data-src="${src}"`:''}><span class="v2d">${d2}</span></span>`}
const v3sw=()=>`<div class="v3g" title="Minden kép egyszerre: felülnézet vagy ferde 3D nézet"><button class="${V3ALL?'':'on'}" data-v3="2">2D</button><button class="${V3ALL?'on':''}" data-v3="3">3D</button></div>`
function v3set(z){V3ALL=z.dataset.v3==='3';try{localStorage.setItem('aof-nezet',V3ALL?'3d':'2d')}catch{}
 document.querySelectorAll('#p .v3g button').forEach(b=>b.classList.toggle('on',(b.dataset.v3==='3')===V3ALL));document.querySelectorAll('#p .vv[data-src]').forEach(v=>v.classList.toggle('on3',V3ALL));v3init()}
// glTF JSON (base64 pufferrel) → GLB bájtok, hogy a betöltő semmit ne kérjen le data: címről
function glbOf(j){let bin=new Uint8Array(0);const b=j.buffers&&j.buffers[0];if(b&&b.uri){const t=atob(b.uri.split(',')[1]);bin=new Uint8Array(t.length);for(let i=0;i<t.length;i++)bin[i]=t.charCodeAt(i);delete b.uri}
 const js=new TextEncoder().encode(JSON.stringify(j)),jl=(js.length+3)&~3,bl=(bin.length+3)&~3,ab=new ArrayBuffer(12+8+jl+(bl?8+bl:0)),dv=new DataView(ab),u8=new Uint8Array(ab)
 dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,ab.byteLength,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);u8.fill(32,20,20+jl);u8.set(js,20)
 if(bl){const o=20+jl;dv.setUint32(o,bl,true);dv.setUint32(o+4,0x004E4942,true);u8.set(bin,o+8)}return ab}
const V3IMG=new Map();let V3IO=null
function v3hiba(cv,e){cv.replaceWith(Object.assign(document.createElement('div'),{className:'v3err',textContent:'3D nem tölthető be'}));console.warn(e)}
function v3show(vv){if(vv.querySelector('.v3c,.v3err'))return;const cv=document.createElement('canvas');cv.className='v3c';cv.dataset.src=vv.dataset.src;vv.append(cv)
 const pr=Math.min(2,devicePixelRatio),w=cv.clientWidth||160,h=cv.clientHeight||120,k=vv.dataset.src+'|'+w+'|'+h,kesz=V3IMG.get(k);cv.width=w*pr;cv.height=h*pr
 if(kesz){cv.getContext('2d').drawImage(kesz,0,0,cv.width,cv.height);return}
 three3().then(({T,L})=>v3view(T,L,cv,w,h,pr,k)).catch(e=>v3hiba(cv,e))}
function v3init(){if(!V3ALL)return;V3IO||=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){V3IO.unobserve(e.target);if(V3ALL)v3show(e.target)}},{rootMargin:'200px'})
 V3IO.disconnect();document.querySelectorAll('.vv.on3').forEach(v=>{if(!v.querySelector('.v3c,.v3err'))V3IO.observe(v)})}
// egyetlen közös WebGL-rajzoló (a böngésző csak ~16-ot enged egyszerre): minden kép egyszer készül el, a saját 2D vásznára
let R3=null
function v3view(T,L,cv,w,h,pr,kulcs){
 if(!R3){const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.setPixelRatio(pr);R3={r}}
 const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x2a3442,2.4));const d=new T.DirectionalLight(0xffffff,2.6);d.position.set(-3,6,4);sc.add(d);const d2=new T.DirectionalLight(0x9fd8ff,1);d2.position.set(4,2,-3);sc.add(d2)
 const cam=new T.PerspectiveCamera(30,w/h,.01,100),piv=new T.Group();sc.add(piv)
 cam.position.set(-1.2,1,.85).normalize().multiplyScalar(3.4);cam.lookAt(0,0,0)
 const g2=cv.getContext('2d')
 const src=cv.dataset.src,ld=u=>G3[u]||(G3[u]=/\.json$/.test(u)?fetch(u).then(r=>r.json()).then(j=>L.parseAsync(glbOf(j),'')):L.loadAsync(u)),mk=src.startsWith('mira:')?src.slice(5):null,md=mk&&MIRAD[mk]
 ;(mk!==null?Promise.all([ld(M3('ship','mira/mira_15.glb')),md?ld(md.p?M3('premium',md.f):M3('ship','mira/'+md.f)):null]).then(([b,dz])=>{const o=b.scene.clone(true);if(md){if(dz)for(const [p,so] of Object.entries(md.m)){const a=dz.scene.getObjectByName(p),t=o.getObjectByName(so);if(a&&t)t.add(a.clone(true))}const done=new Map();o.traverse(m=>{if(!m.isMesh)return;const f=x=>{const c=x&&md.c[x.name];if(!c)return x;if(!done.has(x)){const n=x.clone();n.color?.set(c);if(n.emissive&&/hot|plasma|faction/.test(x.name)){n.emissive.set(c);n.emissiveIntensity=x.name==='faction'?.18:.38}done.set(x,n)}return done.get(x)};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)})}return {scene:o}}):ld(src)).then(g=>{const o=g.scene.clone(true),b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()).length()||1;o.position.sub(c);const k=new T.Group();k.add(o);k.scale.setScalar(1.9/z);/* minden orr balra lefelé néz (Sanyi 2026-12-25) */if(V3DRON.test(src)||/(ships3d|m3\/ship)\/[\w-]+\.(glb|json)|premium\/[\w-]+-(small|large)\.glb/.test(src))k.rotation.y=Math.PI;if(/items\/glb\/(bomba|\w+-akna|akna|raketagyorsito|automata-raketa|loszerpotlo|turboakna-i+|raktarsurito|raketapotlo|villampajzs|szarnyseged-javito|robotpilota-processzor|hatotav-chip|zavaro-impulzus|hazaugro|alcazas|alapcella|(kettos|harmas|negyes)-cella|viharcella|pajzsszivo|szornyolo|vadaszcella|javito-toltet)\.glb/.test(src))k.rotation.y=-Math.PI/2;if(/items\/glb\/(szikra-i+|tuske|vadaszsugar-i+|javito-lezer)\.glb/.test(src)){k.rotation.order='YXZ';k.rotation.x=Math.PI/2;k.rotation.y=-Math.PI/2}if(/items\/glb\/(raketa-i[iv]*|(lassito|vakito|fagyaszto|panceltoro)-raketa)\.glb/.test(src))k.rotation.z=Math.PI/2;piv.add(k)
  const r=R3.r;r.setSize(w,h,false);r.render(sc,cam);g2.clearRect(0,0,cv.width,cv.height);g2.drawImage(r.domElement,0,0,cv.width,cv.height);if(V3IMG.size>400)V3IMG.clear();V3IMG.set(kulcs,cv)
  if(mk===null){delete G3[src];o.traverse(m=>{if(m.isMesh)m.geometry.dispose()})}}).catch(e=>v3hiba(cv,e))
}
// a modellek helye: hajó (ships3d), tárgy (items/glb), drón (Codex Dron40), prémium (m3/premium)
const MIRAD={"tok": {"f": "design_tok.glb", "c": {"faction": "#ff8532", "hot": "#ffccbb", "plasma": "#ffaa88"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "jeg": {"f": "design_jeg.glb", "c": {"faction": "#6aeaff", "hot": "#c4f4ff", "plasma": "#9cefff"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "tojas": {"f": "design_tojas.glb", "c": {"faction": "#ff91bc", "hot": "#ffcfdf", "plasma": "#ffb1cd"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "nap": {"f": "design_nap.glb", "c": {"faction": "#ffc939", "hot": "#ffe5bc", "plasma": "#ffd689"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "arny": {"f": "design_arny.glb", "c": {"faction": "#c58bff", "hot": "#e3ceff", "plasma": "#d4aeff"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "sziv": {"f": "design_sziv.glb", "c": {"faction": "#ff537b", "hot": "#ffc0c9", "plasma": "#ff92a5"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "sakura": {"f": "design_sakura.glb", "c": {"faction": "#ffafdb", "hot": "#ffdaed", "plasma": "#ffc4e4"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "mely": {"f": "design_mely.glb", "c": {"faction": "#42efdb", "hot": "#bdf7ed", "plasma": "#8cf3e4"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "denever": {"f": "design_denever.glb", "c": {"faction": "#ff395e", "hot": "#ffbcc2", "plasma": "#ff8997"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "fenyo": {"f": "design_fenyo.glb", "c": {"faction": "#54e59a", "hot": "#c0f2d3", "plasma": "#92ebb7"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "csillag": {"f": "design_csillag.glb", "c": {"faction": "#8ebcff", "hot": "#cfdfff", "plasma": "#afcdff"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "skarabeusz": {"f": "design_skarabeusz.glb", "c": {"faction": "#ffca62", "hot": "#ffe5c3", "plasma": "#ffd798"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}}, "jade": {"f": "jade-mira.glb", "c": {"faction": "#25ffc0", "hot": "#bcfff0", "plasma": "#25ffc0", "alloy": "#10504b", "steel": "#0e242e", "porcelain": "#47998a", "gold": "#ffc855"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}, "p": 1}, "helix": {"f": "helix-mira.glb", "c": {"faction": "#be60ff", "hot": "#fbd3ff", "plasma": "#be60ff", "alloy": "#493963", "steel": "#1d1938", "porcelain": "#b7a1ed", "gold": "#ff9c45"}, "m": {"badge": "crest", "port": "left", "starboard": "right"}, "p": 1}}
const TG=new Set(["fenykabel", "ferrolit", "ferron", "hajtomu-ii", "hajtomu-iii", "hibrid-processzor", "javito", "kalozarany", "kockakristaly", "lidercfeny", "mikrotranzisztor", "nanohaz", "nanosurito", "nebulit", "nexalit", "nyalkagel", "pajzsgenerator-iv", "pajzsgenerator-v", "plazmaszal", "prizmafoglalat", "prizmako", "pyrion", "pyronit", "raketaveto-ii-1", "roncslada", "roncsvas", "sarkanyveto-1", "solarium", "xyrium"]),TGI=f=>TG.has(f)?(window.EMB&&EMB['tg/'+f]||'proto/targyak/'+f+'.png'+IV):null
const NFX={'Javító I':'javito','Pajzstöltő I':'pajzstolto','Xenit':'xyrium','Sárkányvető':'sarkanyveto-1','Rakétavető II':'raketaveto-ii-1'}
const NF=n=>{n=n.replace(/ ×\d+$/,'');return NFX[n]||ITF[n]||n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ +/g,'-')}
const NOG=new Set([]),NOI=new Set([])
const NIMG=n=>NOI.has(NF(n))?null:TGI(NF(n))||(window.EMB&&EMB['mi/'+NF(n)]||ROOT+'items/icons/'+NF(n)+'.png'+IV),NGLB=n=>NOG.has(NF(n))?null:M3('item',NF(n)+'.glb')
const SHIPIMG=k=>window.EMB&&EMB['ship/'+k]||'proto/katalogus/'+k+'.png',SHIPG=k=>M3('ship',k+'.glb')
const ITG=x=>ITF[x]&&!/^(lemezlada|fejlett-pancel)/.test(ITF[x])?M3('item',ITF[x]+'.glb'):null,DRG=d=>M3('drone',d.t+'-'+String(d.lv).padStart(2,'0')+'.glb')
// Sanyi 2026-12-20: az ár körül keret: piros „pajzs”, ha még nem veheted meg (kevés a szint vagy a pénz; kattintásra felvillan, mint a találatot kapó pajzs), zöld, ha megveheted
const PURSE=()=>typeof MONEY==='function'?MONEY():[210304390,230829276,1324],CANBUY=x=>LEVEL>=x.lv&&(x.g?PURSE()[0]>=x.g:PURSE()[1]>=x.cr)
// a megvásárlás helyén ugyanaz a piros „pajzs”, mint a kártya árán (kattintásra felvillan)
const LOCKB=x=>`<span class="go lockb" title="${LEVEL<x.lv?'A te szinted most '+LEVEL+'.':'Kevés a pénz'}">${LEVEL<x.lv?x.lv+'. szinttől vehető':'Kevés a pénz'}</span>`
// beüzemelni csak a saját anyahajónál vagy a kezdőképernyőn lehet: a gomb ezt előre kiírja
const FREE=()=>!window.PD||!PD.refitOk||PD.refitOk()
function shipCard(x,i){const own=OWN.has(x.k),fly=x.k===FLY,can=CANBUY(x),lock=!own&&!can;return `<div class="card ship ${sel===i?'sel':''} ${lock?'got':''}" data-i="${i}" style="--tc:${x.c}"><span class="tier">${x.lv}. SZINT</span><div class="pic">${v3('sc-'+x.k,SHIPG(x.k),`<img class="shipimg" src="${SHIPIMG(x.k)}" alt="">`)}</div><b>${x.n}</b><span class="have">${x.r}</span>${fly?'<span class="tag fly">● Üzemben</span>':own?(FREE()?'<button class="tag btn" data-a="valt">Beüzemelés</button>':'<span class="tag">A hangárban</span>'):`<span class="price ${can?'ok cbuy':'lock'}" ${can?'data-a="vesz"':''} title="${can?'Kattints ide, és megvetted':LEVEL<x.lv?'Még '+x.lv+'. szint kell':'Kevés a pénz'}">${x.g?'<i></i>'+fmt(x.g):'<i class="pz pzc" title="Csillagszív"></i>'+fmt(x.cr)}</span>`}</div>`}
// a hajó tényleges értékei (Sanyi 2026-12-25): fehér: a hajó magában, zöld +: a felszerelés, erős zöld: a végeredmény; a sáv egyszínű és mindig tele van, sorrendje és színei a játék közbeni csíkokéi (Sanyi)
const HST=x=>window.PD&&PD.stat?PD.stat(x.k):{own:OWN.has(x.k),a:{hp:x.hp,ar:0,ca:x.hp*2,sh:Math.round(x.sh*.3),ab:50,sp:Math.round(x.sp*.65),dm:x.dm*2},v:OWN.has(x.k)?{hp:Math.round(x.hp*1.1),ar:120,ca:x.hp*4,sh:x.sh,ab:88,sp:Math.round(x.sp*.7),dm:x.dm*6.7}:{hp:x.hp,ar:0,ca:x.hp*2,sh:Math.round(x.sh*.3),ab:50,sp:Math.round(x.sp*.65),dm:x.dm*2}}
const nf=v=>(Math.round(v*100)/100).toLocaleString('hu-HU'),hbar=(l,f,c,s,u='')=>{const a=s.a[f],v=s.v[f],d=v-a;return `<div class="sb hb"><span>${l}</span><i><b style="width:${v>0?100:0}%;background:${c}"></b></i><q>${nf(a)+u}</q><small class="${d<0?'kev':''}">${Math.abs(d)<.005?'':(d>0?'+':'−')+nf(Math.abs(d))+u}</small><em>${Math.abs(d)<.005?'':'= '+nf(v)+u}</em></div>`}
const hstats=x=>{const s=HST(x);return `<p class="hbn">${s.own?'a hajó magában <b>+ a felszerelésed</b> <strong>= a mostani érték</strong>':'Csak a hajó, modulok nélkül'}</p>${hbar('Pajzs','sh','#5fb2ff',s)}${hbar('Elnyelés','ab','#8fd0ff',s,'%')}${hbar('Páncél','ar','#a9b7c6',s)}${hbar('Élet','hp','hsl(132 100% 68%)',s)}${hbar('Raktér','ca','#d2a878',s)}${hbar('Sebesség','sp','#ffd23c',s)}${hbar('Lézer/mp','dm','#ff5c5c',s)}`}
function shipDetail(x){const own=OWN.has(x.k),fly=x.k===FLY,lock=!own&&LEVEL<x.lv
 return `<div class="detail" style="--tc:${x.c}"><div class="pic big"><img class="shipimg" src="${SHIPIMG(x.k)}" alt=""></div><h3>${x.n}</h3><p style="text-align:center">${x.r}</p>${hstats(x)}
 <dl><dt>Hajó szintje</dt><dd>${x.lv}.</dd><dt>A te szinted</dt><dd class="myl">${LEVEL}.</dd><dt>Ár</dt><dd>${x.g?fmt(x.g)+' G':x.cr?fmt(x.cr)+' Csillagszív':'kezdő hajó'}</dd></dl>
 <div class="buy">${fly?'<p class="ok">● Üzemben</p>':own?'<button class="go" data-a="valt">Beszállás</button>':!CANBUY(x)?LOCKB(x):'<button class="go" data-a="vesz">Megvásárlás</button>'}</div></div>`}
function hangarShips(){const own=SHIPS.filter(x=>OWN.has(x.k)).sort((a,b)=>(b.k===FLY)-(a.k===FLY)),buy=SHIPS.filter(x=>!OWN.has(x.k));flat=[...own,...buy]
 const x=flat[sel]||own[0],o=OWN.has(x.k),fly=x.k===FLY
 const act=fly?'<span class="tag fly big">● Üzemben</span>':o?(FREE()?'<button class="go" data-a="valt">Beüzemelés</button>':'<button class="go away" data-a="valt">Beüzemelni az anyahajódnál lehet</button>'):!CANBUY(x)?LOCKB(x):'<button class="go" data-a="vesz">Megvásárlás</button>'
 return `<div class="hero" style="--tc:${x.c}"><div class="pic huge">${v3('sh-'+x.k,SHIPG(x.k),`<img class="shipimg" src="${SHIPIMG(x.k)}" alt="">`,'big')}</div><div class="hs"><h2 style="margin:4px 0 2px">${x.n}</h2><p class="have">${x.r} · ${x.lv}. szintű hajó</p>
 ${hstats(x)}</div>
 <div class="hinfo"><dl><dt>Hajó szintje</dt><dd>${x.lv}.</dd><dt>A te szinted</dt><dd class="myl">${LEVEL}.</dd><dt>Helyek</dt><dd>${window.PD?PD.slotText(x.k):Math.round(x.hp/30)+' lézer · '+Math.round(x.sh/25)+' pajzs'}</dd>${x.ab?`<dt>Képesség (Q)</dt><dd>${x.ab}</dd>`:''}<dt>Ár</dt><dd>${x.g?fmt(x.g)+' G':x.cr?fmt(x.cr)+' Csillagszív':'kezdő hajó'}</dd></dl><div class="act">${act}</div></div></div>
 <h2>Megvásárolt hajók · ${own.length}</h2><div class="grid">${own.map((y,i)=>shipCard(y,i)).join('')}</div>
 <h2>Megvehető hajók · ${buy.length}</h2><div class="grid">${buy.map((y,i)=>shipCard(y,own.length+i)).join('')}</div>`}
function hangarGear(){flat=[];const c=CFG[cfg];return `<div class="note">Itt csak áttekinted, mi van a hajódon és a drónjaidon. Szerelni a <b>Szerelődokkban</b> lehet. <button class="go inl" data-go="dokk">Szerelődokk →</button></div>
 <h2>Pöröly · ${cfg+1}. konfig</h2><div class="grid">${Object.entries(SLOTS).map(([k,[l,n]])=>{const f=c[k].filter(Boolean);return `<div class="card" style="--tc:var(--t4)"><b>${l}</b><span class="have">${f.length} / ${n} hely</span><span class="have">${[...new Set(f)].map(x=>x+' ×'+f.filter(y=>y===x).length).join(', ')||'üres'}</span></div>`}).join('')}</div>
 <h2>Drónok · ${DRONES.length}</h2><div class="grid">${DRONES.map(d=>`<div class="card" style="--tc:var(--t3)"><b>${d.n}</b><span class="have">${d.s.filter(Boolean).join(', ')||'üres'}</span></div>`).join('')}</div>`}
let SLOTS={laser:['Lézerek',8],shield:['Pajzsgenerátorok',6],drive:['Hajtóművek',2],cpu:['Processzorok',6],plate:['Páncéllemezek',4],pod:['Rakétavető',1],repair:['Javítórobotok',2],armor:['Páncélmodul',1]}
let ITF={'Szikra II':'szikra-ii','Szikra III':'szikra-iii','Rakétavető II':'raketaveto-ii-1','Sárkányvető':'sarkanyveto-1','Hajtómű II':'hajtomu-ii','Hajtómű III':'hajtomu-iii','Pajzsgenerátor IV':'pajzsgenerator-iv','Pajzsgenerátor V':'pajzsgenerator-v','Rakétagyorsító':'raketagyorsito','Raktársűrítő':'raktarsurito','Villámpajzs':'villampajzs','Páncéllemez III':'lemezlada-3-3db','Páncéllemez IV':'lemezlada-4-3db','Javítórobot II':'javitorobot-ii','Javítórobot III':'javitorobot-iii','Fejlett páncél I':'fejlett-pancel-i'}
const ITI=x=>TGI(ITF[x])||(window.EMB&&EMB['it/'+ITF[x]]?EMB['it/'+ITF[x]]:ROOT+'items/icons/'+ITF[x]+'.png'+IV)
let IT={'Szikra II':['laser',4],'Szikra III':['laser',6],'Rakétavető II':['pod',2],'Sárkányvető':['pod',3],'Hajtómű II':['drive',2],'Hajtómű III':['drive',3],'Pajzsgenerátor V':['shield',5],'Pajzsgenerátor IV':['shield',4],'Rakétagyorsító':['cpu',4],'Raktársűrítő':['cpu',3],'Villámpajzs':['cpu',5],'Páncéllemez III':['plate',3],'Páncéllemez IV':['plate',4],'Javítórobot II':['repair',2],'Javítórobot III':['repair',3],'M.I.R.A.-szerelő I':['repair',1],'Fejlett páncél I':['armor',3]}
let DS='p' // melyik hajó van a dokkban: p = Pöröly (5. szint), m = Mindenség (60. szint)
const F16=(a,n)=>Array.from({length:n},(_,i)=>a[i]??null)
const CFGP=[{laser:['Szikra III','Szikra III','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II'],pod:['Rakétavető II'],drive:[null,null],shield:Array(6).fill('Pajzsgenerátor V'),cpu:F16(['Rakétagyorsító'],6),plate:Array(4).fill('Páncéllemez III'),repair:['Javítórobot II'],armor:[null]},{laser:['Szikra II','Szikra II','Szikra II','Szikra II',null,null,null,null],pod:['Rakétavető II'],drive:['Hajtómű III','Hajtómű III'],shield:Array(6).fill('Pajzsgenerátor V'),cpu:F16(['Raktársűrítő'],6),plate:['Páncéllemez III','Páncéllemez III',null,null],repair:['Javítórobot II'],armor:[null]}]
const CFGM=[{laser:F16(['Szikra III','Szikra III','Szikra III','Szikra III','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II','Szikra II'],16),pod:['Sárkányvető'],drive:F16(['Hajtómű III','Hajtómű III'],4),shield:F16(Array(10).fill('Pajzsgenerátor V'),12),cpu:F16(['Rakétagyorsító','Villámpajzs'],10),plate:F16(Array(6).fill('Páncéllemez IV'),8),repair:['Javítórobot III'],armor:['Fejlett páncél I']},{laser:F16(Array(6).fill('Szikra II'),16),pod:['Rakétavető II'],drive:F16(Array(4).fill('Hajtómű III'),4),shield:F16(Array(12).fill('Pajzsgenerátor V'),12),cpu:F16(['Raktársűrítő'],10),plate:F16(Array(4).fill('Páncéllemez III'),8),repair:['Javítórobot II'],armor:[null]}]
// Sanyi 2026-12-20: a kockák minden hajónál a hajókép alakjára igazítva (a 60×40-es dokkképen; Python számolta ki a kép átlátszóságából)
const SLOTMAP=window.PROTO_SLOTMAP||{"sail":{"laser":[[32.36,16.81],[32.36,23.19],[41.92,20]],"shield":[[22.8,13.63],[22.8,26.37]],"drive":[[16.43,16.81],[16.43,23.19]],"cpu":[[29.17,16.81],[25.99,16.81],[29.17,23.19],[25.99,23.19]],"plate":[[22.8,7.26],[22.8,10.44],[22.8,32.74],[22.8,29.56]],"pod":[[45.104,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"swift":{"laser":[[22.8,16.81],[22.8,23.19],[41.92,20]],"shield":[[16.43,16.81],[16.43,23.19]],"drive":[[13.24,16.81],[13.24,23.19]],"cpu":[[19.62,10.44],[19.62,13.63],[19.62,29.56],[19.62,26.37]],"plate":[[19.62,16.81],[16.43,7.26],[19.62,23.19],[16.43,32.74]],"pod":[[45.104,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"forge":{"laser":[[51.48,13.63],[51.48,16.81],[51.48,26.37],[51.48,23.19],[48.29,20]],"shield":[[45.1,16.81],[41.92,7.26],[45.1,23.19],[41.92,32.74]],"drive":[[6.87,16.81],[6.87,23.19]],"cpu":[[48.29,13.63],[48.29,16.81],[48.29,26.37],[48.29,23.19]],"plate":[[45.1,10.44],[45.1,13.63],[45.1,29.56],[45.1,26.37]],"pod":[[51.476,20]],"repair":[[10.058,20]],"armor":[[29.174,20]],"Q":2.7},"hawk":{"laser":[[25.99,4.07],[25.99,16.81],[25.99,35.93],[25.99,23.19]],"shield":[[22.8,16.81],[19.62,4.07],[22.8,23.19],[19.62,35.93]],"drive":[[19.62,16.81],[19.62,23.19]],"cpu":[[22.8,4.07],[22.8,7.26],[22.8,35.93],[22.8,32.74]],"plate":[[22.8,10.44],[22.8,13.63],[22.8,29.56],[22.8,26.37]],"pod":[[48.29,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"rover":{"laser":[[51.48,13.63],[51.48,16.81],[48.29,10.44],[51.48,26.37],[51.48,23.19],[48.29,29.56]],"shield":[[45.1,16.81],[41.92,13.63],[45.1,23.19],[41.92,26.37],[51.48,20]],"drive":[[10.06,16.81],[10.06,23.19]],"cpu":[[48.29,13.63],[48.29,16.81],[48.29,26.37],[48.29,23.19]],"plate":[[45.1,10.44],[45.1,13.63],[45.1,29.56],[45.1,26.37]],"pod":[[54.662,20]],"repair":[[10.058,20]],"armor":[[32.36,20]],"Q":2.7},"wasp":{"laser":[[22.8,16.81],[19.62,10.44],[22.8,23.19],[19.62,29.56],[48.29,20]],"shield":[[16.43,16.81],[13.24,10.44],[16.43,23.19],[13.24,29.56]],"drive":[[10.06,16.81],[10.06,23.19]],"cpu":[[19.62,13.63],[19.62,16.81],[19.62,26.37],[19.62,23.19]],"plate":[[16.43,10.44],[16.43,13.63],[16.43,29.56],[16.43,26.37]],"pod":[[51.476,20]],"repair":[[6.872,20]],"armor":[[29.174,20]],"Q":2.7},"maul":{"laser":[[48.29,7.26],[48.29,10.44],[48.29,13.63],[48.29,16.81],[48.29,32.74],[48.29,29.56],[48.29,26.37],[48.29,23.19]],"shield":[[41.92,10.44],[41.92,13.63],[41.92,16.81],[41.92,29.56],[41.92,26.37],[41.92,23.19]],"drive":[[13.24,16.81],[13.24,23.19]],"cpu":[[45.1,7.26],[45.1,10.44],[45.1,13.63],[45.1,32.74],[45.1,29.56],[45.1,26.37]],"plate":[[45.1,16.81],[41.92,7.26],[45.1,23.19],[41.92,32.74]],"pod":[[45.104,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"raven":{"laser":[[51.48,13.63],[48.29,13.63],[45.1,13.63],[51.48,26.37],[48.29,26.37],[45.1,26.37],[25.99,20]],"shield":[[29.17,10.44],[29.17,13.63],[29.17,16.81],[29.17,29.56],[29.17,26.37],[29.17,23.19],[22.8,20]],"drive":[[6.87,16.81],[6.87,23.19]],"cpu":[[41.92,13.63],[38.73,13.63],[35.55,13.63],[41.92,26.37],[38.73,26.37],[35.55,26.37]],"plate":[[32.36,10.44],[32.36,13.63],[32.36,29.56],[32.36,26.37]],"pod":[[29.174,20]],"repair":[[10.058,20]],"armor":[[19.616,20]],"Q":2.7},"colossus":{"laser":[[51.48,13.63],[48.29,13.63],[45.1,13.63],[45.1,16.81],[41.92,13.63],[51.48,26.37],[48.29,26.37],[45.1,26.37],[45.1,23.19],[41.92,26.37],[45.1,20]],"shield":[[35.55,16.81],[32.36,7.26],[32.36,10.44],[32.36,13.63],[35.55,23.19],[32.36,32.74],[32.36,29.56],[32.36,26.37]],"drive":[[10.06,16.81],[10.06,23.19]],"cpu":[[41.92,16.81],[38.73,13.63],[38.73,16.81],[41.92,23.19],[38.73,26.37],[38.73,23.19]],"plate":[[35.55,10.44],[35.55,13.63],[35.55,29.56],[35.55,26.37]],"pod":[[48.29,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"titan":{"laser":[[35.55,16.81],[32.36,13.63],[32.36,16.81],[29.17,10.44],[29.17,13.63],[29.17,16.81],[35.55,23.19],[32.36,26.37],[32.36,23.19],[29.17,29.56],[29.17,26.37],[29.17,23.19],[45.1,20]],"shield":[[22.8,13.63],[22.8,16.81],[19.62,7.26],[19.62,10.44],[19.62,13.63],[22.8,26.37],[22.8,23.19],[19.62,32.74],[19.62,29.56],[19.62,26.37],[41.92,20]],"drive":[[10.06,16.81],[10.06,23.19]],"cpu":[[25.99,7.26],[25.99,10.44],[25.99,13.63],[25.99,16.81],[25.99,32.74],[25.99,29.56],[25.99,26.37],[25.99,23.19]],"plate":[[22.8,7.26],[22.8,10.44],[22.8,32.74],[22.8,29.56]],"pod":[[48.29,20]],"repair":[[10.058,20]],"armor":[[29.174,20]],"Q":2.7},"needle2":{"laser":[[28.58,17.99],[26.58,17.99],[24.57,17.99],[22.57,17.99],[28.58,22.01],[26.58,22.01],[24.57,22.01],[22.57,22.01]],"shield":[[16.55,13.98],[16.55,15.99],[16.55,17.99],[14.54,11.98],[16.55,26.02],[16.55,24.01],[16.55,22.01],[14.54,28.02],[46.64,20]],"drive":[[6.52,17.99],[6.52,22.01]],"cpu":[[20.56,17.99],[18.55,13.98],[18.55,15.99],[20.56,22.01],[18.55,26.02],[18.55,24.01]],"plate":[[18.55,17.99],[16.55,11.98],[18.55,22.01],[16.55,28.02]],"pod":[[48.644,20]],"repair":[[6.518,20]],"armor":[[26.578,20]],"Q":1.7},"guardian":{"laser":[[38.73,16.81],[35.55,16.81],[32.36,16.81],[29.17,7.26],[29.17,10.44],[29.17,13.63],[29.17,16.81],[38.73,23.19],[35.55,23.19],[32.36,23.19],[29.17,32.74],[29.17,29.56],[29.17,26.37],[29.17,23.19]],"shield":[[22.8,7.26],[22.8,10.44],[22.8,13.63],[22.8,16.81],[19.62,7.26],[22.8,32.74],[22.8,29.56],[22.8,26.37],[22.8,23.19],[19.62,32.74],[41.92,20]],"drive":[[16.43,16.81],[16.43,23.19]],"cpu":[[25.99,4.07],[25.99,7.26],[25.99,10.44],[25.99,13.63],[25.99,35.93],[25.99,32.74],[25.99,29.56],[25.99,26.37]],"plate":[[25.99,16.81],[22.8,4.07],[25.99,23.19],[22.8,35.93]],"pod":[[45.104,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7},"mindenseg":{"laser":[[45.1,16.81],[41.92,16.81],[38.73,7.26],[38.73,10.44],[38.73,13.63],[38.73,16.81],[35.55,7.26],[35.55,10.44],[45.1,23.19],[41.92,23.19],[38.73,32.74],[38.73,29.56],[38.73,26.37],[38.73,23.19],[35.55,32.74],[35.55,29.56]],"shield":[[25.99,13.63],[25.99,16.81],[22.8,10.44],[22.8,13.63],[22.8,16.81],[19.62,7.26],[25.99,26.37],[25.99,23.19],[22.8,29.56],[22.8,26.37],[22.8,23.19],[19.62,32.74]],"drive":[[13.24,7.26],[13.24,16.81],[13.24,32.74],[13.24,23.19]],"cpu":[[35.55,13.63],[35.55,16.81],[32.36,10.44],[32.36,13.63],[32.36,16.81],[35.55,26.37],[35.55,23.19],[32.36,29.56],[32.36,26.37],[32.36,23.19]],"plate":[[29.17,10.44],[29.17,13.63],[29.17,16.81],[25.99,10.44],[29.17,29.56],[29.17,26.37],[29.17,23.19],[25.99,29.56]],"pod":[[48.29,20]],"repair":[[13.244,20]],"armor":[[29.174,20]],"Q":2.7}}
let DSK=FLY // a dokkban lévő kis hajó
// a javítórobot mellett a M.I.R.A.-szerelőnek is van helye, a farka felől a második a középvonalon (Sanyi 2026-12-25)
for(const m of Object.values(SLOTMAP))if(m.repair.length<2)m.repair.push([+(m.repair[0][0]+m.Q*1.18).toFixed(2),20]);
for(const g of [...CFGP,...CFGM])if(g.repair.length<2)g.repair.push(null);
const CFGS={},DIMGK=k=>window.EMB&&EMB['dk/'+k]||'proto/dokk/'+k+'.png'
// a hajó saját helyszámaihoz igazított konfig (a Pöröly mintájából, levágva vagy üresekkel kiegészítve)
function cfgFor(k){if(k==='maul')return CFGP;if(CFGS[k])return CFGS[k];const m=SLOTMAP[k];return CFGS[k]=CFGP.map(c=>Object.fromEntries(Object.entries(c).map(([t,a])=>[t,Array.from({length:m[t].length},(_,i)=>a[i]??null)])))}
let CFG=CFGP

// M.I.R.A. helyei szintenként (a játék szabálya: flight-systems.js petSlotMax/petSlotCost, 15 szint)
const MIRASLOT={"1":{"Q":3.2,"laser":[[44.66,8.96],[44.66,31.04]],"gen":[[40.98,8.96],[40.98,31.04],[44.66,20]]},"2":{"Q":3.2,"laser":[[44.66,8.96],[44.66,31.04]],"gen":[[40.98,8.96],[40.98,31.04],[37.3,16.32],[37.3,23.68],[48.34,20]]},"3":{"Q":3.2,"laser":[[40.98,12.64],[40.98,27.36],[37.3,20]],"gen":[[37.3,12.64],[37.3,27.36],[33.62,16.32],[33.62,23.68],[33.62,12.64],[33.62,27.36]]},"4":{"Q":3.2,"laser":[[37.3,16.32],[37.3,23.68],[33.62,16.32],[33.62,23.68]],"gen":[[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[26.26,16.32],[26.26,23.68],[37.3,20]]},"5":{"Q":3.2,"laser":[[40.98,16.32],[40.98,23.68],[37.3,16.32],[37.3,23.68],[40.98,20]],"gen":[[33.62,16.32],[33.62,23.68],[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[26.26,16.32],[26.26,23.68],[37.3,20]]},"6":{"Q":3.2,"laser":[[40.98,16.32],[40.98,23.68],[37.3,16.32],[37.3,23.68],[40.98,20]],"gen":[[33.62,16.32],[33.62,23.68],[33.62,12.64],[33.62,27.36],[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[29.94,8.96],[29.94,31.04]]},"7":{"Q":3.2,"laser":[[37.3,16.32],[37.3,23.68],[33.62,16.32],[33.62,23.68],[33.62,12.64],[33.62,27.36]],"gen":[[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[29.94,8.96],[29.94,31.04],[26.26,16.32],[26.26,23.68],[26.26,12.64],[26.26,27.36],[40.98,20]]},"8":{"Q":3.2,"laser":[[37.3,16.32],[37.3,23.68],[33.62,16.32],[33.62,23.68],[33.62,12.64],[33.62,27.36],[40.98,20]],"gen":[[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[26.26,16.32],[26.26,23.68],[26.26,12.64],[26.26,27.36],[22.58,16.32],[22.58,23.68],[22.58,12.64],[22.58,27.36],[37.3,20]]},"9":{"Q":3.2,"laser":[[33.62,16.32],[33.62,23.68],[29.94,16.32],[29.94,23.68],[29.94,12.64],[29.94,27.36],[26.26,16.32],[26.26,23.68]],"gen":[[26.26,12.64],[26.26,27.36],[26.26,8.96],[26.26,31.04],[22.58,16.32],[22.58,23.68],[22.58,8.96],[22.58,31.04],[22.58,5.28],[22.58,34.72],[40.98,20],[37.3,20],[33.62,20],[29.94,20]]},"10":{"Q":2.8,"laser":[[32.7,16.78],[32.7,23.22],[32.7,13.56],[32.7,26.44],[29.48,16.78],[29.48,23.22],[29.48,13.56],[29.48,26.44]],"gen":[[26.26,16.78],[26.26,23.22],[26.26,13.56],[26.26,26.44],[26.26,10.34],[26.26,29.66],[23.04,16.78],[23.04,23.22],[23.04,7.12],[23.04,32.88],[39.14,20],[35.92,20],[32.7,20],[29.48,20],[26.26,20]]},"11":{"Q":2.6,"laser":[[33.39,17.01],[33.39,22.99],[30.4,17.01],[30.4,22.99],[30.4,14.02],[30.4,25.98],[27.41,17.01],[27.41,22.99],[39.37,20]],"gen":[[27.41,14.02],[27.41,25.98],[27.41,11.03],[27.41,28.97],[24.42,17.01],[24.42,22.99],[24.42,14.02],[24.42,25.98],[24.42,11.03],[24.42,28.97],[24.42,8.04],[24.42,31.96],[24.42,5.05],[24.42,34.95],[36.38,20],[33.39,20],[30.4,20]]},"12":{"Q":2.4,"laser":[[30.86,17.24],[30.86,22.76],[30.86,14.48],[30.86,25.52],[28.1,17.24],[28.1,22.76],[28.1,14.48],[28.1,25.52],[28.1,11.72],[28.1,28.28]],"gen":[[25.34,17.24],[25.34,22.76],[25.34,14.48],[25.34,25.52],[25.34,11.72],[25.34,28.28],[25.34,8.96],[25.34,31.04],[25.34,6.2],[25.34,33.8],[22.58,17.24],[22.58,22.76],[22.58,8.96],[22.58,31.04],[22.58,6.2],[22.58,33.8],[19.82,14.48],[19.82,25.52]]},"13":{"Q":2.4,"laser":[[36.38,17.24],[36.38,22.76],[33.62,17.24],[33.62,22.76],[30.86,17.24],[30.86,22.76],[30.86,14.48],[30.86,25.52],[28.1,17.24],[28.1,22.76],[36.38,20]],"gen":[[28.1,14.48],[28.1,25.52],[28.1,11.72],[28.1,28.28],[25.34,17.24],[25.34,22.76],[25.34,14.48],[25.34,25.52],[25.34,11.72],[25.34,28.28],[25.34,8.96],[25.34,31.04],[25.34,6.2],[25.34,33.8],[22.58,17.24],[22.58,22.76],[22.58,8.96],[22.58,31.04],[33.62,20]]},"14":{"Q":2.2,"laser":[[35.92,17.47],[35.92,22.53],[33.39,17.47],[33.39,22.53],[30.86,17.47],[30.86,22.53],[30.86,14.94],[30.86,25.06],[28.33,17.47],[28.33,22.53],[38.45,20]],"gen":[[28.33,14.94],[28.33,25.06],[25.8,17.47],[25.8,22.53],[25.8,14.94],[25.8,25.06],[25.8,12.41],[25.8,27.59],[25.8,9.88],[25.8,30.12],[25.8,7.35],[25.8,32.65],[23.27,17.47],[23.27,22.53],[23.27,9.88],[23.27,30.12],[23.27,7.35],[23.27,32.65],[23.27,4.82],[23.27,35.18],[35.92,20]]},"15":{"Q":2.2,"laser":[[33.39,17.47],[33.39,22.53],[30.86,17.47],[30.86,22.53],[30.86,14.94],[30.86,25.06],[28.33,17.47],[28.33,22.53],[28.33,14.94],[28.33,25.06],[25.8,17.47],[25.8,22.53]],"gen":[[25.8,14.94],[25.8,25.06],[25.8,12.41],[25.8,27.59],[25.8,9.88],[25.8,30.12],[25.8,7.35],[25.8,32.65],[23.27,17.47],[23.27,22.53],[23.27,14.94],[23.27,25.06],[23.27,12.41],[23.27,27.59],[23.27,4.82],[23.27,35.18],[35.92,20],[33.39,20],[30.86,20],[28.33,20],[25.8,20],[23.27,20]]}}
let MLV=6,MOPL=4,MOPG=7 // a vázlatban: a M.I.R.A. szintje és a megvett helyek
const mxL=L=>Math.min(12,1+Math.round(L*11/15)),mxG=L=>Math.min(22,2+Math.round(L*20/15))
const cL=n=>1500+(n-2)*2100,cG=n=>2500+(n-3)*3000
const lvOf=(f,n)=>{for(let l=0;l<=15;l++)if(f(l)>=n)return l;return 15}
const MIK=L=>window.EMB&&EMB['mk/'+L]||'proto/mira/mira_'+String(L).padStart(2,'0')+'.png'
function miraTab(){const m=MIRASLOT[MLV],Q=m.Q,L=mxL(MLV),G=mxG(MLV),ol=Math.min(MOPL,L),og=Math.min(MOPG,G)
 const sq=(p,i,k,open)=>`<g class="sq ${open?'f':'e'} ${open?'':'dim'}" style="--tc:${k==='l'?'#b48cff':'#ff6a78'}"><title>${k==='l'?'Lézer':'Generátor'} ${i+1}. hely${open?'':' (még nincs megvéve)'}</title><rect x="${p[0]-Q/2}" y="${p[1]-Q/2}" width="${Q}" height="${Q}" rx=".45"/>${open?'':`<text x="${p[0]}" y="${p[1]+Q*.28}" style="font-size:${Q*.8}px">+</text>`}</g>`
 const rows=Array.from({length:15},(_,i)=>i+1).map(l=>`<tr class="${l===MLV?'on':''}" data-mlv="${l}"><td>${l}.</td><td>${mxL(l)}</td><td>${mxG(l)}</td><td>${mxL(l)+mxG(l)}</td></tr>`).join('')
 const nextL=L<12?`${L+1}. lézerhely a(z) ${lvOf(mxL,L+1)}. szinten`:'minden lézerhely nyitva',nextG=G<22?`${G+1}. generátorhely a(z) ${lvOf(mxG,G+1)}. szinten`:'minden generátorhely nyitva'
 return `<div class="mira3"><div class="mtop"><label>M.I.R.A. szintje <select class="dsel on" data-chg="mlv">${Array.from({length:15},(_,i)=>`<option ${i+1===MLV?'selected':''} value="${i+1}">${i+1}. szint</option>`).join('')}</select></label>
 <span class="chip">Lézer: <b>${ol} / ${L}</b> megvéve</span><span class="chip">Generátor: <b>${og} / ${G}</b> megvéve</span></div>
 <div class="mbody"><div class="bship mship"><img class="shimg" src="${MIK(MLV)}" alt=""><svg class="sdots" viewBox="0 0 60 40">${m.laser.map((p,i)=>sq(p,i,'l',i<ol)).join('')}${m.gen.map((p,i)=>sq(p,i,'g',i<og)).join('')}</svg></div>
 <div class="mside"><p class="have">A szint csak <b>lehetővé teszi</b> a helyet, a M.I.R.A. fülön meg kell venni. Lila: lézer, piros: generátor; a halvány <b>+</b> még nincs megvéve.</p>
 <div class="mbuy"><button ${ol>=L?'disabled':''} data-clk="mopl">+1 lézerhely · ${ol>=L?'—':cL(ol+1).toLocaleString('hu-HU')+' G'}</button><button ${og>=G?'disabled':''} data-clk="mopg">+1 generátorhely · ${og>=G?'—':cG(og+1).toLocaleString('hu-HU')+' G'}</button></div>
 <p class="have">Következő: ${nextL}; ${nextG}.</p>
 <table class="mtab"><thead><tr><th>Szint</th><th>Lézer</th><th>Gener.</th><th>Össz.</th></tr></thead><tbody>${rows}</tbody></table></div></div></div>`}

let cfg=0;let STASH={'Szikra III':2,'Szikra II':4,'Sárkányvető':1,'Hajtómű III':2,'Hajtómű II':1,'Pajzsgenerátor IV':3,'Villámpajzs':1,'Raktársűrítő':1,'Páncéllemez IV':6,'Javítórobot III':1,'Fejlett páncél I':1}
const DT={pille:['Pille','#d8e6f5'],lampas:['Lámpás','#ffd27a'],dongo:['Dongó','#9dff8a'],mennyko:['Mennykő','#8fd8ff']}
const DRONES0=[['lampas',10,['Szikra III','Szikra III']],['lampas',10,['Szikra III','Szikra II']],['lampas',9,['Szikra II','Szikra II']],['lampas',8,['Szikra II','Pajzsgenerátor V']],['lampas',6,['Pajzsgenerátor V','Pajzsgenerátor V']],['lampas',4,['Szikra II',null]],['pille',5,['Szikra II']],['pille',2,[null]],['dongo',7,['Pajzsgenerátor V',null]],['mennyko',3,[null,null]]].map(([t,lv,s],i,a)=>({t,lv,s,n:DT[t][0]+(a.filter(x=>x[0]===t).length>1?' '+(a.slice(0,i+1).filter(x=>x[0]===t).length):'')}))
const DSLOT={pille:1,lampas:2,dongo:2,mennyko:2},dclone=a=>a.map(d=>({...d,s:[...d.s]}))
let DRONES=dclone(DRONES0),DEMPTY=null // DEMPTY: kijelölt üres drónhely (Sanyi 2026-12-19: ha nincs drónod, mi látszik és hol veszed meg)
let DSPARE=[] // tartalék drónok (a játékból: PD.spares)
let dsel=null,FORM='alap' // kiválasztott drón (null = Mind, csak áttekintés), aktív alakzat
// a játék drónalakzatai és a helyeik (dist/flight-systems.js-ből átvéve, hogy a vázlat ugyanúgy rakja ki a drónokat)
const FORMS=[["alap", "Ív", "nincs hatása"], ["pajzsgyuru", "Pajzsgyűrű", "+10% pajzs, −7,5% lézer"], ["landzsa", "Lándzsahegy", "+20% rakétasebzés, −3% lézer"], ["aknaveto", "Aknavető", "+50% aknasebzés"], ["kettosek", "Kettős ék", "+30% rakétasebzés, −20% pajzs"], ["kristalyracs", "Kristályrács", "a pajzs magától töltődik (1%/mp), −30% páncél"], ["eletkor", "Életkör", "+20% páncél, +20% pajzs, −5% lézer"], ["csillag", "Csillagtüske", "+25% rakétasebzés, 5% esély kitérni a lövés elől, +33% rakéta-újratöltési idő"], ["harapofogo", "Harapófogó", "+3% lézer pilóták ellen, +5% becsület, −5% pajzs"], ["ekszarny", "Ékszárny", "+65% rakétasebzés, −20% páncél"], ["ejlepke", "Éjlepke", "+20% páncél, +10% lézer pilóták ellen, a pajzs lassan fogy (−1%/mp)"], ["ollos", "Ollós", "+20% pajzselnyelés, −15% sebesség"], ["zapor", "Zápor", "+5% lézer szörnyek ellen, +5% tapasztalat, −15% pajzselnyelés"], ["denever", "Denevérraj", "+8% sebzés szörnyek ellen, +8% tapasztalat, −15% sebesség"], ["vedoburok", "Védőburok", "+85% pajzs, −5% sebesség, −25% lézer, +25% rakéta-újratöltési idő"], ["furo", "Fúró", "+20% lézer, −25% pajzs, −5% sebesség"], ["veteran", "Veterán", "+20% becsület, −20% lézer, −20% páncél, −20% pajzs"], ["kupola", "Kupola", "+30% pajzs, pajzs töltődik (0,5%/mp), −25% rakéta-újratöltési idő, −50% lézer, −50% sebesség"], ["forgokerek", "Forgókerék", "+5% sebesség, −20% lézer, a pajzs lassan fogy (−1%/mp); a drónok körbeforognak"], ["beke", "Békekereszt", "pilótákat nem sebzel és nem kapsz becsületet; +5% lézer szörnyek ellen, +5% tapasztalat, +8% páncél"], ["palya", "Pályagyűrű", "+5% lézer, +5% pajzs, −5% sebesség"], ["pillango", "Pillangó", "+10% páncél, +5% tapasztalat, −5% lézer"], ["sarkany", "Sárkány", "+15% rakétasebzés, +5% sebesség, −10% pajzs"], ["harang", "Harang", "+15% pajzs, +5% pajzselnyelés, −10% lézer"], ["hullam", "Hullám", "csak látvány: a drónok hullámzanak, se előny, se hátrány"]]
const PFORM=[["skorpio", "Skorpió", "#7fe08a", "Szörnyekre és bossra", ["+15% sebzés szörnyek ellen", "+15% rakétasebzés", "+15% páncél"], [[1.75, 0.55], [1.55, 1.05], [0.85, 1.25], [-0.2, 1.0], [-1.2, 0], [-1.8, 0]]],
 ["haromtor", "Háromtőr", "#5ad1ff", "Fejlődni, szintet és rangot gyűjteni", ["+10% lézer", "+15% tapasztalat", "+15% becsület"], [[1.9, 0], [1.35, 0.32], [-0.95, 1.62], [-0.37, 1.29], [-0.93, 0.97], [-1.1, 0]]],
 ["raja", "Rája", "#c58bff", "Nagy csatába", ["+15% pajzs", "+10% lézer", "−8% kapott sebzés"], [[1.1, 0.3], [0.6, 0.9], [0.05, 1.4], [-0.5, 1.8], [-1.2, 0], [-1.8, 0]]],
 ["farkasfej", "Farkasfej", "#ff6b6b", "Játékosok ellen", ["+10% lézer", "+20% rakétasebzés", "+7% sebesség"], [[1.6, 1.0], [1.02, 0.5], [0.45, 1.4], [-0.5, 1.05], [-1.5, 0.3]]],
 ["kristalyvirag", "Kristályvirág", "#ffc53d", "Menekülni és üldözni", ["+10% sebesség", "+15% páncél", "+15% pajzs"], [[1.56, 0.9], [0.52, 0.9], [0, 1.8], [-0.52, 0.9], [-1.56, 0.9]]]]
PFORM.forEach(([k,n,c,j,h])=>FORMS.push([k,n,h.join(', ')]))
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
function evenEnds(key, p) {
  if (!roundForms.has(key) || p.length < 4) return p;
  const F = Math.max(...p.map(q => q[0])), B = -Math.min(...p.map(q => q[0])), T = Math.max(F, B);
  return F > 0 && B > 0 ? p.map(([x, y]) => [x * T / (x > 0 ? F : B), y]) : p;
}
function formationSpots(key, n, r, time = 0) { const p=formationSpotsMirror(key,n,r,time);return evenEnds(key,PFORM.some(f=>f[0]===key)?p:compactSpots(p,r)); }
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
  const pf=PFORM.find(f=>f[0]===key);if(pf){const all=pf[5].flatMap(([x,y])=>y?[[x*r,y*r],[x*r,-y*r]]:[[x*r,0]]);return n<10?balancedSpots(all,n):all}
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

const nm=x=>x.replace(/ (\S+)$/,'<br>$1')
let pick=null,choice=null,DV=2,zoom=null,drag=null
const KIND={laser:'Lézer',pod:'Rakétavető',drive:'Hajtómű',shield:'Pajzsgenerátor',cpu:'Processzor',plate:'Páncéllemez',repair:'Javítórobot',armor:'Páncélmodul',drone:'Lézer, pajzs, hajtómű'}
function slotBtn(x,key,on){return x&&ITF[x]?`<button class="slotq ${on?'pk':''}" data-pk="${key}" style="--tc:var(--t${IT[x][1]})"><img src="${ITI(x)}" alt=""><span>${x}</span></button>`:`<button class="slotb ${x?'full':'empty'} ${on?'pk':''}" data-pk="${key}" style="--tc:var(--t${x?IT[x][1]:1})">${x?nm(x):'<i>+</i>'}</button>`}
function side(){if(!pick)return `<aside class="stash"><h2>Választás</h2><p class="have">Kattints bal oldalt egy helyre. Itt csak az oda illő tárgyak jelennek meg a Raktárból.</p></aside>`
 const [a,b,c]=pick.split('.'),isDr=a==='dr',kind=isDr?'drone':a,cur0=isDr?DRONES[+b].s[+c]:CFG[cfg][a][+b]
 const list=Object.entries(STASH).filter(([x,n])=>n>0&&(isDr?['laser','shield','drive'].includes(IT[x][0]):IT[x][0]===kind))
 const title=isDr?DRONES[+b].n+' · '+(+c+1)+'. hely':SLOTS[a][0]+' · '+(+b+1)+'. hely'
 return `<aside class="stash"><h2>${title}</h2>${cur0?`<div class="nowin" style="--tc:var(--t${IT[cur0][1]})"><span class="have">Most benne:</span><b>${cur0}</b><button class="go off" data-un="1">Leszerelés</button></div>`:'<p class="have">Üres hely.</p>'}
 <span class="have">Raktáron · ${KIND[kind]}</span>${list.map(([x,n])=>`<button class="sitem ${choice===x?'ch':''}" data-ch="${x}" style="--tc:var(--t${IT[x][1]})"><b>${ITF[x]?`<img class="sic" src="${ITI(x)}" alt="">`:''}${x}</b><em>×${n}</em></button>`).join('')||'<p class="have">Nincs ilyen szabad tárgy a raktárban.</p>'}
 ${choice?`<button class="go fit" data-fit="1">${cur0?'Csere: ':'Felszerelés: '}${choice}</button>`:''}</aside>`}
// Design-hely (Sanyi, 2026-12-19, 2. változat): a design ott van, ahol a dolog; a hajónál és a drónoknál egy saját „Design” hely, jobbra a megszerzett designok
let DDES=false
function desPanel(m){KS=m;const L=kItems(),a=L[KON[m]]
 return `<aside class="stash rk kdes"><h2>${m?'Drón designok':'Hajó designok'}</h2><div class="kbox" style="--kc:${a?a.c:'#3c5068'}"><small>Aktív design${m?(a&&a.ev?' · a 10. szintű drónjaidon':' · minden drónodon'):''}</small>${a?`<div class="kbig">${v3('ka'+KS,a.g,a.pic,'big')}</div><b>${a.ev?`<img class="evl" src="${IK('esemeny')}" alt="">`:''}${a.n}</b>${m?(()=>{const i=KON[m],n=a.ev?DRONES.filter(d=>d.lv>=10).length:DRONES.length,full=n>=10,b=DBON[DBI(i)],pc=Math.round(n*DBP(i)*10)/10;return `<div class="kbon">Bónusz: <b>+${String(pc).replace('.',',')}% ${b[0]}</b> <span class="kbs">(${n} drón × ${String(DBP(i)).replace('.',',')}%)</span>${full?`<br>Teljes készlet: <b>${b[1]}</b>`:`<br><span class="kbs">Teljes készlet (10 drón): még ${b[1]}</span>`}</div>`})():`<div class="kbon">Bónusz: <b>+${SBP(KON[m])}% ${DBON[SBI(KON[m])][0]}</b></div>`}<button class="kbtn off" data-koff="${m}">Deaktiválás</button>`:`<div class="kslot"><em>+</em></div><b class="dim">nincs aktiválva</b>`}</div>
 <p class="have">${m?'Kattints egy designra: azonnal aktiválódik. 6 bónuszfajta van: a sima és a prémium designok drónonként +1%-ot, az esemény designok +1,1%-ot adnak, 10 drónnál még egy extra jár. Designt a Boltban szerzel.':'Kattints egy designra: azonnal aktiválódik, és bónuszt is ad (esemény +3%, prémium +5%). Designt a Boltban szerzel.'}</p>
 <div class="kgrid">${L.map((x,i)=>(x.prem&&!L[i-1]?.prem?'<h3 class="kh">Prémium designok'+(m&&KS===1?' · minden drónra':'')+'</h3>':'')+(m&&i===0?'<h3 class="kh">Sima designok · minden drónra</h3>':'')+(m&&i===DPLAIN.length?`<h3 class="kh"><img class="evl" src="${IK('esemeny')}" alt="">Esemény designok · csak 10. szintű drónra</h3>`:'')+`<button class="kcard ${i===KON[m]?'sel':''}" data-kact="${m}.${i}" title="${m?'+'+String(DBP(i)).replace('.',',')+'% '+DBON[DBI(i)][0]+' drónonként':'+'+SBP(i)+'% '+DBON[SBI(i)][0]}" style="--kc:${x.c}"><div class="kpic">${v3('kc'+KS+'-'+i,x.g,x.pic)}</div><b>${x.n}</b><small>${m?'+'+DBP(i)+'% '+DBON[DBI(i)][0]+'/drón':'+'+SBP(i)+'% '+DBON[SBI(i)][0]}</small>${x.ev?`<img class="evb" src="${IK('esemeny')}" alt="" title="Esemény design">`:''}${i===KON[m]?'<i>Aktív</i>':''}</button>`).join('')}</div></aside>`}
// Tartalék drónok (Sanyi 2026-12-24): kattintás vagy húzás a hajó melletti drónra = csere; üres helyre = felszerelés
function spareBox(){const how=dsel!==null?'Kattints arra, amelyikre kicseréled, vagy húzd rá a képen egy drónra.':DEMPTY!==null?'Kattints arra, amelyiket felszereled.':'Húzd a képen egy üres helyre, vagy arra a drónra, amelyiket cseréled.'
 return `<div class="dspare" data-dstash="1"><h3>Tartalék drónok · ${DSPARE.length}</h3>${DSPARE.length?`<p class="have">${how}</p><div class="igrid">${DSPARE.map((d,i)=>`<div class="icard dsp1" data-dspare="${i}" style="--tc:${DT[d.t][1]}"><img src="${DIMG(d)}" alt="" draggable="false"><b>${d.n}</b><em>${d.lv}. szint</em></div>`).join('')}</div>`:`<p class="have">Még nincs. Ha a Boltban másik drónt veszel, vagy leszerelsz egyet, ide kerül, és innen cserélheted.</p><button class="go dsgo" data-go="bolt">Boltba</button>`}</div>`}
let ddrag=null
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.dg,[data-dspare],.co'))e.preventDefault()})
document.addEventListener('pointerdown',e=>{if(cur!=='dokk'||sub!==1||e.button>0)return;const s=e.target.closest('[data-dspare]'),g=e.target.closest('.dg[data-dsel],.fl[data-dsel]');if(s)ddrag={s:+s.dataset.dspare,x:e.clientX,y:e.clientY};else if(g&&g.dataset.dsel!=='')ddrag={i:+g.dataset.dsel,x:e.clientX,y:e.clientY}})
const ddTarget=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&(el.closest('.dg,.fl[data-dsel],.fl[data-dempty]')||(el.closest('.stash')&&document.querySelector('[data-dstash]')))}
document.addEventListener('pointermove',e=>{if(!ddrag)return
 if(!ddrag.g){if(Math.hypot(e.clientX-ddrag.x,e.clientY-ddrag.y)<6)return;const d=ddrag.s!==undefined?DSPARE[ddrag.s]:DRONES[ddrag.i];if(!d){ddrag=null;return}const g=document.createElement('div');g.className='pghost';g.style.setProperty('--tc',DT[d.t][1]);const cr=document.querySelector('.dg .dcard'),w=cr?Math.max(44,cr.getBoundingClientRect().width):64;g.style.width=g.style.height=w+'px';g.innerHTML=`<img src="${DIMG(d)}" alt="" style="transform:rotate(90deg);width:${w*.78}px;height:${w*.78}px">`;document.body.appendChild(g);ddrag.g=g;if(ddrag.i!==undefined)document.querySelector(`.dg[data-dsel="${ddrag.i}"]`)?.classList.add('dfrom')}
 document.querySelectorAll('.ddt').forEach(n=>n.classList.remove('ddt'));const t=ddTarget(e);if(t&&t.dataset.dsel!==''&&!(ddrag.s!==undefined&&t.dataset.dstash))t.classList.add('ddt')
 const own=t&&ddrag.i!==undefined&&t.dataset.dsel===String(ddrag.i),r=own?null:t?.querySelector('.dcard')?.getBoundingClientRect();ddrag.g.classList.toggle('snap',!!r);ddrag.g.style.left=(r?r.x+r.width/2:e.clientX)+'px';ddrag.g.style.top=(r?r.y+r.height/2:e.clientY)+'px'})
const ddEnd=keep=>{if(keep!==true)ddrag?.g?.remove();ddrag=null;document.querySelectorAll('.ddt,.dfrom').forEach(n=>n.classList.remove('ddt','dfrom'))}
document.addEventListener('pointercancel',ddEnd)
document.addEventListener('pointerup',e=>{if(!ddrag)return;const d=ddrag,t=d.g&&ddTarget(e),snap=!!(t&&d.g&&d.g.classList.contains('snap'));ddEnd(snap);if(!d.g)return;window.dragJustEnded=Date.now();if(!t||!window.PD){d.g.remove();return}
 if(snap)d.g.classList.add('in')
 setTimeout(()=>{d.g.remove()
 const to=t.dataset.dsel!==undefined&&t.dataset.dsel!==''?+t.dataset.dsel:null
 let r='';if(d.s!==undefined){if(to!==null)r=PD.dswap(to,d.s);else if(t.dataset.dempty!==undefined)r=PD.dmount(d.s,+t.dataset.dempty)}else if(to!==null)r=PD.dmove(d.i,to);else if(t.dataset.dempty!==undefined)r=PD.dplace(d.i,+t.dataset.dempty);else if(t.dataset.dstash)r=PD.dstore(d.i)
 if(r)toast(r);pick=choice=null;if(to===null)dsel=DEMPTY=null;render()},snap?170:0)})
// a Raktárban kattintott (vagy a kijelölt helyen lévő) tárgy leírása (Sanyi 2026-12-24: „nincs info, nem frissül, ha rákattintok”)
let ITD=null
const idesc=x=>ITD?ITD[x]||'':(Object.values(DATA).flat().flatMap(s=>s[1]).find(r=>r[0]===x)||[])[6]||''
function putKey(x,dr){if(dr){if(dsel===null||!DRONES[dsel])return null;const j=DRONES[dsel].s.indexOf(null);return j<0?null:'dr.'+dsel+'.'+j}const k=IT[x][0],i=(CFG[cfg][k]||[]).findIndex(f=>!f);return i<0?null:k+'.'+i}
// a tárgy száma csak erősség; alatta zölddel, mennyit ad valójában egy darab a hajón vagy a kijelölt drónban (Sanyi 2026-12-25)
const GMIN={laser:'+5,4 sebzés/mp',shield:'+38 pajzs',drive:'+1,9 sebesség'}
function igain(x,dr){const g=window.PD&&PD.gainOf?PD.gainOf(x,dr?dsel??0:null):GMIN[IT[x][0]];return g?`<p class="ig">${dr?(dsel==null?'Egy drónban':'Ebben a drónban'):'A hajódon'} egy darab: <b>${g}</b></p>`:''}
function ibox(x,dr,kind){const y=IT[x];if(!y)return '';const n=STASH[x]||0,c=x===choice,free=c&&!pick&&kind?putKey(x,dr):null
 return `<div class="ibox" style="--tc:var(--t${y[1]})">${ITF[x]?`<img src="${ITI(x)}" alt="">`:'<i></i>'}<span><b>${x}</b><small>${KIND[y[0]]} · ${y[1]}. fokozat<br>${c?n+' db a Raktárban':'beszerelve'}</small></span>${idesc(x)?`<p>${idesc(x)}</p>`:''}${igain(x,dr)}${free?`<button class="go" data-put="${free}">Felszerelés</button>`:c&&!pick&&kind?'<p class="have">Nincs üres hely. Cseréhez kattints egy nagy kockára.</p>':''}</div>`}
function rakt(kind,dr){if(!dr&&kind==='design')return desPanel(0);if(dr&&DDES)return desPanel(1)
const it=Object.entries(STASH).filter(([x,n])=>n>0&&IT[x]&&(dr?['laser','shield','drive'].includes(IT[x][0]):IT[x][0]!=='drone'&&(!kind||IT[x][0]===kind)))
 let top=''
 // a kiválasztott drón: neve, szintje és a helyei (ide lehet húzni a felszerelést)
 if(dr&&dsel!==null){const d=DRONES[dsel],c=DT[d.t][1]
  top+=`<div class="dbox" style="--dc:${c}"><div class="dhd"><div class="dhp">${v3('dd-'+dsel,DRG(d),`<img src="${DIMG(d)}" alt="">`)}</div><span><b>${d.n}</b><small>${d.lv}. szint · +${(d.lv-1)*2}% a beletett tárgyakra</small></span></div><div class="dsl">${d.s.map((f,j)=>{const k='dr.'+dsel+'.'+j,tc=f?`var(--t${IT[f][1]})`:'#8a96a3'
   return `<div class="co dsq ${f?'f':'e'} ${pick===k?'sel':''}" style="--tc:${tc}" data-pk="${k}" title="${j+1}. hely${f?': '+f:' (üres)'}"><i>${j+1}.</i>${f?(ITF[f]?`<img src="${ITI(f)}" alt="">`:`<em>${f}</em>`):'<em>+</em>'}</div>`}).join('')}</div><button class="go off dsoff" data-dstore="${dsel}">Drón leszerelése</button></div>`}
 if(dr&&pick&&pick.startsWith('dr.')){const [,b,c2]=pick.split('.'),cur0=DRONES[+b].s[+c2]
  top=`<div class="selbox"><span class="have">${DRONES[+b].n} · ${+c2+1}. hely</span>${cur0?`<div class="nowin" style="--tc:var(--t${IT[cur0][1]})"><b>${ITF[cur0]?`<img class="sic" src="${ITI(cur0)}" alt="">`:''}${cur0}</b><button class="go off" data-un="1">Leszerelés</button></div>`:'<p class="have">Üres hely.</p>'}${choice?`<button class="go fit" data-fit="1">${cur0?'Csere: ':'Felszerelés: '}${choice}</button>`:''}</div>`}
 if(pick&&!pick.startsWith('dr.')){const [a,b]=pick.split('.'),cur0=CFG[cfg][a][+b]
  top=`<div class="selbox"><span class="have">${SLOTS[a][0]} · ${+b+1}. hely</span>${cur0?`<div class="nowin" style="--tc:var(--t${IT[cur0][1]})"><b>${ITF[cur0]?`<img class="sic" src="${ITI(cur0)}" alt="">`:''}${cur0}</b><button class="go off" data-un="1">Leszerelés</button></div>`:'<p class="have">Üres hely.</p>'}${choice?`<button class="go fit" data-fit="1">${cur0?'Csere: ':'Felszerelés: '}${choice}</button>`:''}</div>`}
 const cur1=pick?pickItem():null,ib=choice?ibox(choice,dr,kind):cur1?ibox(cur1,dr,kind):''
 return `<aside class="stash rk ${kind?'':'ov'}"><h2>Raktár${kind?' · '+KIND[kind]:''}</h2>${ib||top?`<div class="rtop">${top}${ib}</div>`:''}<p class="have">${dr&&!kind?'Ez csak áttekintés. Felszereléshez válassz bal oldalt egy drónt.':kind?'Húzd a tárgyat egy nagy kockába, vagy kattints egy nagy kockára, aztán a tárgyra. Ami már bent van, azt is áthúzhatod másik kockába, vagy vissza ide.':'Ez csak áttekintés. Felszereléshez válassz bal oldalt egy fajtát.'}</p>
 <div class="igrid">${it.map(([x,n])=>`<div class="icard ${choice===x?'ch':''}" data-ch="${x}" data-drag="${x}" style="--tc:var(--t${IT[x][1]})">${ITF[x]?`<img src="${ITI(x)}" alt="" draggable="false">`:''}<b>${x}</b><em>×${n}</em></div>`).join('')||'<p class="have">Nincs ilyen szabad tárgy.</p>'}</div>${dr?spareBox():''}</aside>`}

// ===== Kinézet fül (Sanyi, 2026-12-19): Hajó designok · Drón designok · M.I.R.A. designok. Csak külső, az erőn nem változtat. =====
const SHIPLOOKS=[["tok", "Töklámpás", "Halloween", "#ff8532", [[27, 0], [22, 1], [16, 6], [11, 21], [5, 18], [0, 19], [-5, 20], [-11, 24], [-16, 18], [-22, 14], [-27, 5], [-22, -14], [-16, -18], [-11, -24], [-5, -20], [0, -19], [5, -18], [11, -21], [16, -6], [22, -1]]], ["jeg", "Jégszilánk", "Téli ünnep", "#6aeaff", [[27, 0], [22, 16], [16, 8], [11, 10], [5, 10], [0, 7], [-5, 10], [-11, 16], [-16, 19], [-22, 16], [-27, 13], [-22, -16], [-16, -19], [-11, -16], [-5, -10], [0, -7], [5, -10], [11, -10], [16, -8], [22, -16]]], ["tojas", "Húsvét", "Húsvét", "#ff91bc", [[27, 0], [22, 13], [16, 12], [11, 7], [5, 7], [0, 11], [-5, 15], [-11, 17], [-16, 12], [-22, 14], [-27, 6], [-22, -14], [-16, -12], [-11, -17], [-5, -15], [0, -11], [5, -7], [11, -7], [16, -12], [22, -13]]], ["nap", "Napforduló", "Napforduló", "#ffc939", [[27, 0], [22, 11], [16, 10], [11, 24], [5, 24], [0, 17], [-5, 21], [-11, 25], [-16, 27], [-22, 8], [-27, 7], [-22, -8], [-16, -27], [-11, -25], [-5, -21], [0, -17], [5, -24], [11, -24], [16, -10], [22, -11]]], ["arny", "Sötétanyag", "Fogyatkozás", "#c58bff", [[27, 0], [22, 3], [16, 4], [11, 21], [5, 17], [0, 10], [-5, 11], [-11, 12], [-16, 14], [-22, 0], [-27, 0], [-22, 0], [-16, -14], [-11, -12], [-5, -11], [0, -10], [5, -17], [11, -21], [16, -4], [22, -3]]], ["sziv", "Szívek napja", "Szívek napja", "#ff537b", [[27, 0], [22, 3], [16, 4], [11, 8], [5, 21], [0, 22], [-5, 23], [-11, 24], [-16, 28], [-22, 8], [-27, 7], [-22, -8], [-16, -28], [-11, -24], [-5, -23], [0, -22], [5, -21], [11, -8], [16, -4], [22, -3]]], ["sakura", "Cseresznyevirág", "Tavaszünnep", "#ffafdb", [[27, 0], [22, 1], [16, 3], [11, 8], [5, 24], [0, 21], [-5, 27], [-11, 19], [-16, 19], [-22, 11], [-27, 13], [-22, -11], [-16, -19], [-11, -19], [-5, -27], [0, -21], [5, -24], [11, -8], [16, -3], [22, -1]]], ["mely", "Óceánünnep", "Óceánünnep", "#42efdb", [[27, 0], [22, 11], [16, 6], [11, 18], [5, 15], [0, 17], [-5, 20], [-11, 24], [-16, 24], [-22, 0], [-27, 0], [-22, 0], [-16, -24], [-11, -24], [-5, -20], [0, -17], [5, -15], [11, -18], [16, -6], [22, -11]]], ["denever", "Vérhold", "Vérhold", "#ff395e", [[27, 0], [22, 3], [16, 18], [11, 18], [5, 14], [0, 8], [-5, 19], [-11, 20], [-16, 23], [-22, 5], [-27, 6], [-22, -5], [-16, -23], [-11, -20], [-5, -19], [0, -8], [5, -14], [11, -18], [16, -18], [22, -3]]], ["fenyo", "Karácsony", "Karácsony", "#54e59a", [[27, 0], [22, 1], [16, 3], [11, 4], [5, 12], [0, 14], [-5, 19], [-11, 11], [-16, 20], [-22, 23], [-27, 0], [-22, -23], [-16, -20], [-11, -11], [-5, -19], [0, -14], [5, -12], [11, -4], [16, -3], [22, -1]]], ["csillag", "Csillaghullás", "Csillaghullás", "#8ebcff", [[27, 0], [22, 1], [16, 3], [11, 3], [5, 4], [0, 4], [-5, 7], [-11, 23], [-16, 25], [-22, 7], [-27, 6], [-22, -7], [-16, -25], [-11, -23], [-5, -7], [0, -4], [5, -4], [11, -3], [16, -3], [22, -1]]], ["skarabeusz", "Sivatagi napéj", "Sivatagi napéj", "#ffca62", [[27, 0], [22, 3], [16, 17], [11, 9], [5, 13], [0, 20], [-5, 15], [-11, 9], [-16, 7], [-22, 15], [-27, 18], [-22, -15], [-16, -7], [-11, -9], [-5, -15], [0, -20], [5, -13], [11, -9], [16, -17], [22, -3]]]],DLOOK={tok:['Töklámpás','Halloween'], jeg:['Jégszilánk','Téli ünnep'], tojas:['Hímes tojás','Húsvét'], nap:['Napkorona','Napforduló'], arny:['Sötétanyag','Fogyatkozás'], sziv:['Szívzár','Szívek napja'], sakura:['Cseresznyevirág','Tavaszünnep'], mely:['Mélységi medúza','Óceánünnep'], denever:['Vérhold','Halloween'], fenyo:['Csillagfenyő','Karácsony'], csillag:['Üstökös','Csillaghullás'], skarabeusz:['Skarabeusz','Sivatagi napéj']},DEVT={halloween:'Tökös éjszaka (Halloween)',tel:'Jégvirág (Téli ünnep)',husvet:'Tavaszi ébredés (Húsvét)',nap:'Napkoszorú (Napforduló)'}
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

// sima drón designok (nem eseményesek): minden drónra; a vázlatban színszűrővel (a játékban a kép átfestése)
const DPLAIN=[['Vérvörös','#e0102a','sepia(1) saturate(14) hue-rotate(-40deg) brightness(.68) contrast(1.3)'],['Mélykék','#5a9aff','sepia(1) saturate(5) hue-rotate(175deg)'],['Hadúr','#ffd27a','sepia(1) saturate(3) hue-rotate(5deg) brightness(1.1)'],['Árnyszarv','#9aa6b3','grayscale(1) brightness(.6) contrast(1.4)'],['Hírnök','#e8f0ff','grayscale(1) brightness(1.35)'],['Pokolkutya','#ff9a3c','sepia(1) saturate(7) hue-rotate(-20deg)']]
// 6 bónuszfajta (Sanyi, 2026-12-19): a 6 sima design mind mást ad; az esemény designok ugyanezt a 6-ot kapják vegyesen, erősebben (1,1%/drón)
const DBON=[['lézersebzés','+3% lézerpontosság'],['pajzs','+3% páncél'],['páncél','+3% pajzs'],['rakétasebzés','−3% rakéta-újratöltés'],['tapasztalat','−3% képesség-újratöltés'],['sebzés szörnyek ellen','+3% kitérés']]
const DEVN=()=>DPLAIN.length+Object.keys(DLOOK).length,DBI=i=>i<DPLAIN.length?i:i<DEVN()?(i-DPLAIN.length)%6:(i-DEVN()+DPLAIN.length)%6,DBP=i=>i<DPLAIN.length||i>=DEVN()?1:1.1
// hajó designok bónusza (Sanyi, 2026-12-23): ugyanaz a 6 fajta sorban, esemény +3%, prémium +5%
// a prémium hajó designok bónusza sorban körbejár; akinek Sanyi mást kért, az itt van név szerint (sorszám a DBON-ban)
const SBK={'Csillagbálna':1,'Holdolló':3}
const SBI=i=>{if(i<SHIPLOOKS.length)return i%6;const j=i-SHIPLOOKS.length,n=PREM.filter(p=>p[2].some(y=>y[2]==='small'))[j]?.[0];return SBK[n]??j%6},SBP=i=>i<SHIPLOOKS.length?3:5
let KS=0,KSEL=[-1,-1,-1],KON=[-1,-1,-1]
const KIMG=f=>window.EMB&&EMB['dl/'+f]||ROOT+'items/drones/'+f+'.png'
const MIMG={};function miraImg(c,big){const k=c+big;if(MIMG[k])return MIMG[k];const cv=document.createElement('canvas');cv.width=cv.height=big?240:120;const x=cv.getContext('2d');x.translate(cv.width/2,cv.height/2);x.rotate(-Math.PI/2);petShape(x,15,c,cv.width/58);return MIMG[k]=cv.toDataURL()}
// itt csak a megszerzett designok látszanak (a Boltban veszed meg őket), itt csak aktiválod vagy deaktiválod; a vázlatban mind megvan
const MI3C={};let MI3W=0 // MI3C.n: hányszor vártunk a modellre
function MI3(k,L=15){const key=L+'|'+k;if(MI3C[key])return MI3C[key];const s=window.ship3d?.mira?.(L,k);if(s&&s.img){const c=document.createElement('canvas');c.width=s.img.height;c.height=s.img.width;const g=c.getContext('2d');g.translate(c.width/2,c.height/2);g.rotate(-Math.PI/2);g.drawImage(s.img,-s.img.width/2,-s.img.height/2);return MI3C[key]=c.toDataURL()}
 if(!MI3W&&(MI3C.n=(MI3C.n||0)+1)<40)MI3W=setTimeout(()=>{MI3W=0;if(cur==='seged')render()},500);return ''}
window.PROTO_NOG=NOG;window.PROTO_DPLAIN=DPLAIN
// melyik design melyik bónuszt adja (k: a DBON sora, p: % drónonként); a játék ebből számol (designBonusInfo)
const DBC={};window.PROTO_DBONUS=id=>{if(id in DBC)return DBC[id];const i=[...DPLAIN.map(x=>'s:'+x[0]),...Object.keys(DLOOK).map(k=>'e:'+k),...PDR().map(k=>'p:'+k)].indexOf(id);return DBC[id]=i<0?null:{k:DBI(i),p:DBP(i)}}
const SBC={};window.PROTO_SBONUS=id=>{if(id in SBC)return SBC[id];const i=[...SHIPLOOKS.map(x=>x[0]),...PREM.flatMap(p=>p[2].filter(y=>y[2]==='small').map(y=>'p:'+y[0].replace(/-small$/,'')))].indexOf(id);return SBC[id]=i<0?null:{k:SBI(i),p:SBP(i)}}
const DBEST=()=>window.PD&&DRONES.length?DRONES.reduce((a,d)=>d.lv>a.lv?d:a):{t:'lampas',lv:10}
function pdKon(){const s=KS;for(const m of [0,1,2]){KS=m;const id=PD.design(m);KON[m]=id?kItems().findIndex(x=>x.id===id):-1}KS=s}
function pdDesign(m,i){const s=KS;KS=m;const x=i<0?null:kItems()[i];KS=s;toast(PD.setDesign(m,x?x.id:'',x?x.n:''))}
function kItems(){
 // kis (A) és nagy (B) változat: a használt hajó mérete dönt, 1,3-ig kis, fölötte nagy (Pöröly 1,1 → kis, Mindenség 2,4 → nagy)
 if(KS===0){const big=(window.PD?PD.shipSize(DS==='m'?'mindenseg':DSK):DS==='m'?2.4:1.1)>1.3,v=big?'_b':'';return [...SHIPLOOKS.map(([k,n,e,c])=>({id:k,n,e:e+(big?' · nagy változat':' · kis változat'),c,pic:`<img src="${window.EMB&&EMB['kn/'+k+v]||'proto/kinezet/'+k+v+'.png'}">`,g:M3('ship','ev_'+k+(big?'_b':'_a')+'.glb')})),
  ...PREM.filter(p=>p[2].some(y=>y[2]===(big?'large':'small'))).map(([t,c,a])=>{const x=a.find(y=>y[2]===(big?'large':'small'));return {id:'p:'+x[0].replace(/-(small|large)$/,''),n:t,e:'prémium · '+(big?'nagy':'kis')+' változat: '+x[1],c,pic:`<img src="${PIMG(x[0])}">`,prem:1,g:M3('premium',x[0]+'.glb')}})]}
 if(KS===1)return [...DPLAIN.map(([n,c,f])=>({id:'s:'+n,n,e:'minden drónra',c,pic:`<img src="${DIMG(DBEST(),1)}" style="filter:${f}">`,all:'minden drónodra'})),
  ...Object.entries(DLOOK).map(([k,[n,e]])=>({id:'e:'+k,n,e:e+' · csak 10. szint',c:'#cfe6ff',pic:`<img src="${ROOT}items/events/${k}-drone.png">`,g:M3('premium','ev-'+k+'-drone.glb'),all:'a 10. szintű drónjaidra',ev:1})),
  ...PREM.flatMap(([t,c,a])=>a.filter(y=>y[2]==='drone').map(y=>({id:'p:'+y[0],n:t+' · '+y[1],e:'prémium · minden drónra',c,pic:`<img src="${PIMG(y[0])}">`,all:'minden drónodra',prem:1,g:M3('premium',y[0]+'.glb')})))
  ]  // a régi 4 ünnepi burkolat (drónfajtánként külön kép) kivéve, Sanyi 2026-12-19: minden designból egy van, az mind a 4 drónfajtára jó
 return [...SHIPLOOKS.map(([k,n,e,c])=>({id:k,n,e:e,c,pic:`<img src="${MI3(k)||miraImg(c,0)}">`,big:`<img src="${MI3(k)||miraImg(c,1)}">`,g:MIRAD[k]?'mira:'+k:null})),
  ...PREM.flatMap(([t,c,a])=>a.filter(y=>y[2]==='mira').map(y=>({id:y[0].split('-')[0],n:t+' · '+y[1],e:'prémium',c,pic:`<img src="${PIMG(y[0])}">`,prem:1,g:'mira:'+y[0].split('-')[0]}))),
  ...PREM.flatMap(([t,c,a])=>a.filter(y=>y[2]==='mirafull').map(y=>({id:y[0],n:y[1],e:'prémium · teljes M.I.R.A. gép',c,pic:`<img src="${PIMG(y[0])}">`,prem:1,g:M3('premium',y[0]+'.glb')})))]
}
// a használatban lévő hajó / drón / M.I.R.A. a saját kinézetével (nem design)
const KBASE=()=>KS===0?{t:'Használatban lévő hajó',n:'Mindenség',pic:`<img src="${window.EMB&&EMB['kep/mindenseg']||'proto/mindenseg-felul.png'}">`,g:SHIPG('mindenseg')}
 :KS===1?{t:'Használatban lévő drón',n:'Lámpás · 10. szint',pic:`<img src="${DIMG({t:'lampas',lv:10})}">`,g:DRG({t:'lampas',lv:10})}
 :{t:'Használatban lévő M.I.R.A.',n:'15. szint',pic:`<img src="${MI3('')||miraImg('#7dffd0',1)}">`,g:'mira:'}
function kinezet(){const L=kItems(),b=KBASE(),a=L[KON[KS]],s=L[KSEL[KS]],on=KON[KS]===KSEL[KS]
 return `<div class="kn">${KS===2?'':`<div class="kseg">${['Hajó designok','Drón designok'].map((t,i)=>`<button data-ks="${i}" class="${i===KS?'on':''}">${t}</button>`).join('')}</div>`}
 <div class="kbody"><div class="kprev">
  <div class="kbox"><small>${b.t}</small><div class="kbig">${v3('kb'+KS,b.g,b.pic,'big')}</div><b>${b.n}</b></div>
  <div class="kbox" style="--kc:${a?a.c:'#3c5068'}"><small>Aktív design</small>${a?`<div class="kbig">${v3('ka'+KS,a.g,a.big||a.pic,'big')}</div><b>${a.n}</b>`:`<div class="kslot"><em>+</em></div><b class="dim">nincs aktiválva</b>`}</div>
  ${s?`<div class="ksel">Kijelölve: <b>${s.n}</b></div><button class="kbtn ${on?'off':''}" data-kon="1">${on?'Deaktiválás':'Aktiválás'}</button>`:`<div class="ksel">Kattints egy designra jobb oldalt.</div>${a?`<button class="kbtn off" data-koff="${KS}">Deaktiválás</button>`:''}`}
  <p class="have">Csak külső: a többiek is ezt látják, az erőn nem változtat. Designt a Boltban szerzel, itt csak aktiválod.</p></div>
 <div class="kgrid">${L.map((x,i)=>(i===0&&!x.prem?'<h3 class="kh">Sima designok</h3>':'')+(x.prem&&!L[i-1]?.prem?'<h3 class="kh">Prémium designok</h3>':'')+`<button class="kcard ${i===KSEL[KS]?'sel':''}" data-ki="${i}" style="--kc:${x.c}"><div class="kpic">${v3('kc'+KS+'-'+i,x.g,x.pic)}</div><b>${x.n}</b><small>${x.e}</small>${i===KON[KS]?'<i>Aktív</i>':''}</button>`).join('')}</div></div></div>`}
function dokk(){flat=[];
 if(sub===1)return droneDock()
 if(sub===2)return konfokLap()
 const c=CFG[cfg],x=DS==='m'?{n:'Mindenség',r:'Óriás anyahajó',lv:(typeof models!=='undefined'&&models.mindenseg?.level)||98,c:'#ffcb83'}:SHIPS.find(y=>y.k===DSK)
 // a modulok helye a hajórajzon (60×40-es rajz koordinátái)
 const T=a=>a.flatMap(([x,y])=>[[x,y],[x,40-y]]) // tükörpárok: felső és alsó oldal
 const MPM={laser:T([[33.2,7],[36,7],[38.8,7],[41.6,7],[32.8,10],[35.6,10],[38.4,10],[41.2,10]]),shield:T([[15.2,4],[18,4],[20.8,4],[13.6,12],[16.4,12],[19.2,12]]),drive:T([[13.2,15.2],[18,15.2]]),cpu:T([[42.4,16.8],[45.6,16.8]]),plate:T([[21.6,9.4],[24.4,9.4],[27.2,9.4],[30,9.4]]),pod:[[40,20]],repair:[[15.2,20]],armor:[[28.8,20]]}
 const SMk=SLOTMAP[DS==='m'?'mindenseg':DSK],MP=Object.fromEntries(Object.entries(SMk).filter(([t])=>t!=='Q'))
 const avg=k=>[MP[k].reduce((a,p)=>a+p[0],0)/MP[k].length,MP[k].reduce((a,p)=>a+p[1],0)/MP[k].length]
 const HOT={laser:[33,3],plate:[42,9],cpu:[51,13.5],pod:[55,24],armor:[45,31],shield:[24,37],repair:[9,31],drive:[2.5,20]}
 const cnt=k=>c[k].filter(Boolean).length+' / '+c[k].length
 const cfgs=`<div class="cfgs">${KFL().some(k=>k.on)?'':'<span class="cfgb on"><button class="on" data-s="2">Minden levéve · válassz konfigot</button></span>'}<span class="shnev" title="Ezzel a hajóval repülsz. Hajót a Hangár Hajók lapján válthatsz."><b>${x.n}</b> ${x.lv}. szint</span><span class="have">${window.PD&&!PD.refitOk()?'<b class="nore">Most nem tudsz szerelni: repülj a saját anyahajód zöld körébe, ott leszedheted és felrakhatod a tárgyakat és a drónokat.</b>':'Válassz bal oldalt egy fajtát: a hajón lévő kis kockák csak mutatják a helyeket, a nagy kockákra kattinthatsz, vagy beléjük húzhatod a tárgyat a Raktárból.'}</span></div>`
 const QS=SMk.Q,QB=SMk.Q*2 // a kocka mérete a 60×40-es rajzon; a rákattintott hely dupla akkora, újabb kattintásra visszamegy
 const shipDots=(act)=>Object.entries(MP).flatMap(([k,ps])=>ps.map((p,i)=>[k,p,i])).sort((a,b)=>(pick===a[0]+'.'+a[2])-(pick===b[0]+'.'+b[2])).map(([k,p,i])=>{const on=k===act,Q=QS,sel=pick===k+'.'+i,f=c[k][i],tc=f?`var(--t${IT[f][1]})`:'#8a96a3',tip=`<title>${SLOTS[k][0]} ${i+1}. hely${f?': '+f:' (üres)'}</title>`
  return `<g class="sq ${act&&!on?'dim':''} ${sel?'sel':''} ${f?'f':'e'}" style="--tc:${tc}" data-pk="${k}.${i}">${tip}<rect x="${p[0]-Q/2}" y="${p[1]-Q/2}" width="${Q}" height="${Q}" rx=".45"/>${f?`<image href="${ITI(f)}" x="${p[0]-Q/2+.25}" y="${p[1]-Q/2+.25}" width="${Q-.5}" height="${Q-.5}"/>`:`<text x="${p[0]}" y="${p[1]+Q*.28}" style="font-size:${Q*.8}px">+</text>`}</g>`}).join('')+callouts(act)
 function callouts(k){if(!k)return ''
  const ps=MP[k].map((p,i)=>({p,i,f:c[k][i]})),fan=arr=>{const cx=arr.reduce((a,o)=>a+o.p[0],0)/arr.length;return arr.sort((a,b)=>(a.p[0]-cx)/(Math.abs(a.p[1]-20)+6)-(b.p[0]-cx)/(Math.abs(b.p[1]-20)+6))},top=fan(ps.filter(o=>o.p[1]<=20)),bot=fan(ps.filter(o=>o.p[1]>20)),G=7.4,RB=Math.min(3,52/Math.max(1,top.length,bot.length)/2-.12)
  const row=(arr,y)=>{const g=Math.min(G,52/arr.length),hw=(arr.length-1)/2*g,mx=Math.max(4+hw,Math.min(56-hw,arr.reduce((a,o)=>a+o.p[0],0)/arr.length));return arr.map((o,j)=>{const bx=mx+(j-(arr.length-1)/2)*g,tc=o.f?`var(--t${IT[o.f][1]})`:'#8a96a3',sel=pick===k+'.'+o.i
   return `<g class="co ${o.f?'f':'e'} ${sel?'sel':''}" style="--tc:${tc};--d:${j*.06}s" data-pk="${k}.${o.i}"><title>${SLOTS[k][0]} ${o.i+1}. hely${o.f?': '+o.f:' (üres)'}</title><line x1="${o.p[0]}" y1="${o.p[1]}" x2="${bx}" y2="${y+(y<0?RB:-RB)}" pathLength="1"/><rect x="${bx-RB}" y="${y-RB}" width="${RB*2}" height="${RB*2}" rx=".6"/>${o.f?`<image href="${ITI(o.f)}" x="${bx-RB*.72}" y="${y-RB*.72}" width="${RB*1.44}" height="${RB*1.44}"/>`:`<text x="${bx}" y="${y+1.1}">+</text>`}<text class="cn" x="${bx}" y="${y+(y<0?-RB-.8:RB+2)}">${o.i+1}.</text></g>`}).join('')}
  return row(top,-3.6)+row(bot,43.6)}
 // A+B keverék: bal oldalt fajtalista, középen a hajó minden helye kockában, jobbra a Raktár
 const F=drag?drag.kind:zoom==='design'?null:zoom
 // Sanyi (2026-12-25): egy gombbal mind fel vagy le, a bal oldalt kiválasztott fajtából (Mind: az egész hajó); mindig ugyanott áll
 const AK=zoom==='design'?[]:zoom?[zoom]:Object.keys(SLOTS),canUp=AK.some(k=>c[k].includes(null)&&Object.keys(STASH).some(n=>STASH[n]>0&&IT[n]?.[0]===k)),canDn=AK.some(k=>c[k].some(Boolean)),AN=zoom&&zoom!=='design'?SLOTS[zoom][0]:'Az egész hajó'
 const MST=CFST(cfg),allBtn=`<div class="fall"><button data-all="fel" ${canUp?'':'disabled'} title="${AN}: az üres helyekre a legerősebb szabad tárgyak kerülnek a Raktárból">Mind fel</button><button data-all="le" ${canDn?'':'disabled'} title="${AN}: minden visszakerül a Raktárba">Mind le</button><button class="ment ${MST==='ok'?'ok':'kell'}" data-ment ${MST==='ok'?'disabled':''} title="Elmenti a hajó teljes összeállítását ebbe a konfigba, váltáskor magától visszakerül">${MST==='ok'?'Elmentve ✓':'Mentés'}</button></div>`
 const flist=`<div class="flist"><div class="fgrp"><span class="fgh">Felszerelés</span>${allBtn}<button class="fl ${!zoom?'on':''}" data-zoom="">Mind<b>${Object.keys(SLOTS).reduce((a,k)=>a+c[k].filter(Boolean).length,0)} / ${Object.keys(SLOTS).reduce((a,k)=>a+c[k].length,0)}</b></button>${Object.keys(SLOTS).map(k=>`<button class="fl ${zoom===k?'on':''}" data-zoom="${k}">${SLOTS[k][0]}<b>${cnt(k)}</b></button>`).join('')}</div><div class="fgrp"><span class="fgh">Kinézet</span><button class="fl fdes ${zoom==='design'?'on':''}" data-zoom="design">Design<b>${KON[0]<0?'0':'1'} / 1</b></button></div></div>`
 return cfgs+`<div class="dock dk3">${flist}<div class="bay" style="--tc:${x.c}"><div class="bship"><img class="shimg" src="${DIMGK(DS==='m'?'mindenseg':x.k)}" alt=""><svg class="sdots" viewBox="0 0 60 40">${shipDots(F)}</svg></div>
  ${F&&c[F]&&c[F].length>5?'':`<div class="pname"><b>${x.n}</b><span class="have">${x.r} · ${x.lv}. szint</span></div>`}</div>${rakt(zoom)}</div>`}
// Drónok fül: bal oldalt a drónlista, középen a hajó kicsiben és körülötte ívben a drónok, jobbra a Raktár (csak lézer és pajzsgenerátor)
const PDR=()=>PREM.flatMap(([t,c,a])=>a.filter(y=>y[2]==='drone').map(y=>y[0]))
const DIMG=(d,plain)=>{if(!plain&&KON[1]>=DEVN())return PIMG(PDR()[KON[1]-DEVN()]);if(!plain&&KON[1]>=DPLAIN.length&&d.lv>=10){const L=Object.keys(DLOOK),k=KON[1]-DPLAIN.length;return KIMG('look-'+L[k])}const f=d.t+'-'+String(d.lv).padStart(2,'0');return window.EMB&&EMB['dr/'+f]||ROOT+'items/drones/'+f+'.png'}
// a játék valódi sugara (alap hajó, 60%-os távolság: (30·1+16)·0,6) és a hajó fél hossza ugyanebben a mértékben (kb. 22 egység → 8 a 10-es skálán)
const GR=27.6,SHIPR=8
const HXP=(x,y,r)=>[0,1,2,3,4,5].map(k=>{const a=Math.PI/3*k+Math.PI/6;return (x+r*Math.cos(a)).toFixed(2)+','+(y+r*Math.sin(a)).toFixed(2)}).join(' ') // kis hatszög (a drónok jele az alakzat-kártyákon)
function droneDock(){const x=SHIPS.find(y=>y.k===DSK),N=DRONES.length
 const sp=formationSpots(FORM,10,GR,0).map(([a,b])=>[a*10/GR,b*10/GR]),mx=Math.max(...sp.map(p=>Math.abs(p[0])),10),my=Math.max(...sp.map(p=>Math.abs(p[1])),10),sc=Math.min(25/mx,15.5/my)
 const pos=sp.map(([gx,gy])=>[30+gx*sc,20+gy*sc]),shipK=(SHIPR*sc)/26.5
 let dmin=99;pos.forEach((a,i)=>pos.forEach((b,j)=>{if(i<j)dmin=Math.min(dmin,Math.hypot(a[0]-b[0],a[1]-b[1]))}))
 // a drónkeret akkora, amekkora csak lehet: két szomszédos keret ne érjen össze (négyzeteknél a nagyobbik tengelyirányú távolság számít)
 let cheb=99;pos.forEach((a,i)=>pos.forEach((b,j)=>{if(i<j)cheb=Math.min(cheb,Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])))}))
 const Z=Math.min(cheb*.5*.86,4.2)/2.6,SQ=2.3*Z
 const all=DRONES.reduce((a,d)=>a+d.s.filter(Boolean).length,0),tot=DRONES.reduce((a,d)=>a+d.s.length,0)
 const flist=`<div class="flist"><div class="fgrp"><span class="fgh">Drónok</span><button class="fl ${dsel===null&&!DDES?'on':''}" data-dsel="">Mind<b>${all} / ${tot}</b></button>${DRONES.map((d,i)=>`<button class="fl ${dsel===i?'on':''}" data-dsel="${i}"><span>${d.n}<small class="dlv">${d.lv}. szint</small></span><b>${d.uj?'<i class="duj">Új</i>':''}${d.s.filter(Boolean).length} / ${d.s.length}</b></button>`).join('')}${N<10?`<button class="fl fle ${DEMPTY!==null?'on':''}" data-dempty="${[0,1,2,3,4,5,6,7,8,9].find(h=>!DRONES.some((d,j)=>(d.p??j)===h))}"><span>+ Üres drónhely</span><b>${10-N} db</b></button>`:''}</div><div class="fgrp"><span class="fgh">Kinézet</span><button class="fl fdes ${DDES?'on':''}" data-ddes="1">Drón design<b>${KON[1]<0?'0':'1'} / 1</b></button></div></div>`
 // a drón a saját keretében áll a pötty helyén (vonal és felirat nélkül), fölötte helyenként egy kis pötty a beletett tárgy fokozatszínével (üres hely: halvány karika); a helyei és a leírása jobb oldalt jönnek fel, ha rákattintasz
 const IM=5.2*Z,CX=30,CY=20,SW=27*shipK+.4,SH=16*shipK+.4,HB=IM*.5
 // ha egy keret a hajó körvonalába lógna, kisebbre vesszük (a hajó sokszögén belüli pontokat nézzük)
 const SP=[[56,20],[36,13],[30,4],[22,6],[25,14],[8,12],[3,20],[8,28],[25,26],[22,34],[30,36],[36,27]].map(([a,b])=>[CX+(a-30)*shipK,CY+(b-20)*shipK])
 const inShip=(x,y)=>{let c=false;for(let i=0,j=SP.length-1;i<SP.length;j=i++){const [xi,yi]=SP[i],[xj,yj]=SP[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
 let hb=HB;for(let k=0;k<12;k++){const hit=pos.some(([x,y])=>{for(let u=-1;u<=1.001;u+=.25)for(let v=-1;v<=1.001;v+=.25)if((Math.abs(u)===1||Math.abs(v)===1)&&inShip(x+u*hb,y+v*hb))return true;return false});if(!hit)break;hb*=.9}
 const lab=pos.map(([x,y],h)=>{const k=DRONES.findIndex((d,j)=>(d.p??j)===h);return [x,y,k,k<0?h:k]}).map(([x,y,k,i])=>({d:DRONES[k],i,x,y,cr:{x0:x-hb,x1:x+hb,y0:y-hb,y1:y+hb}}))
  // a hajóval együtt az egész kép közepét tesszük a dokk közepére, és akkorára nagyítjuk, amekkora befér
 let bx0=CX-SW,bx1=CX+SW,by0=CY-SH,by1=CY+SH;lab.forEach(o=>{const r=o.cr;bx0=Math.min(bx0,r.x0);bx1=Math.max(bx1,r.x1);by0=Math.min(by0,r.y0);by1=Math.max(by1,r.y1)})
 const MX=(bx0+bx1)/2,MY=(by0+by1)/2
 // a rajzlap a dokk pontos méretét kapja (a hajó képe ugyanígy igazodik), így a kép mindkét irányban kitöltheti a helyet
 const BA=window.BAYA||1.5,VW=BA>=1.5?40*BA:60,VH=BA>=1.5?40:60/BA
 const FK=Math.min(3,VW*.95/(bx1-bx0),VH*.93/(by1-by0)),T=(x,y)=>[30+(x-MX)*FK,20+(y-MY)*FK]
 setTimeout(()=>{const b=document.querySelector('.dk3>.bay');if(b&&b.clientHeight){const a=b.clientWidth/b.clientHeight;if(Math.abs(a-(window.BAYA||0))>.01){window.BAYA=a;render()}}})
 const body=`<g transform="translate(30 20) scale(${FK}) translate(${-MX} ${-MY})">`+lab.map(o=>{const {d,i,x,y,cr}=o;if(!d)return `<g class="dg dge ${DEMPTY===i?'on':''}" data-dempty="${i}"><title>Üres drónhely · kattints, és megmutatja, hol szerzel ide drónt</title><rect class="dcard" x="${cr.x0}" y="${cr.y0}" width="${cr.x1-cr.x0}" height="${cr.y1-cr.y0}" rx="${.9*Z}"/><text x="${x}" y="${y+hb*.35}" font-size="${hb*1.1}">+</text></g>`;const on=dsel===i,dim=(dsel!==null||DEMPTY!==null)&&!on,full=d.s.filter(Boolean).length
  return `<g class="dg ${on?'on':''} ${dim?'dim':''}" style="--dc:${DT[d.t][1]}" data-dsel="${i}"><title>${d.n} · ${d.lv}. szint · ${full} / ${d.s.length} hely</title><rect class="dcard" x="${cr.x0}" y="${cr.y0}" width="${cr.x1-cr.x0}" height="${cr.y1-cr.y0}" rx="${.9*Z}"/>${d.s.map((f,j)=>{const g=hb*.56,px=x+(j-(d.s.length-1)/2)*g,py=y-hb*.56,r=hb*.2;return f?`<circle class="dpt" cx="${px}" cy="${py}" r="${r}" style="fill:var(--t${IT[f][1]})"/>`:`<circle class="dpt e" cx="${px}" cy="${py}" r="${r*.85}"/>`}).join('')}<image class="dimg" href="${DIMG(d)}" style="${KON[1]>=0&&KON[1]<DPLAIN.length?'filter:'+DPLAIN[KON[1]][2]:''}" x="${x-hb*.62}" y="${y+hb*.24-hb*.62}" width="${hb*1.24}" height="${hb*1.24}" transform="rotate(90 ${x} ${y+hb*.24})"/>${KON[1]>=DPLAIN.length&&KON[1]<DEVN()&&d.lv>=10?`<g class="evm"><title>Esemény design</title><circle cx="${x}" cy="${cr.y1}" r="${hb*.34}"/><image href="${IK('esemeny')}" x="${x-hb*.34}" y="${cr.y1-hb*.34}" width="${hb*.68}" height="${hb*.68}"/></g>`:''}</g>`}).join('')+'</g>'
 let co=''
 const d=dsel!==null?DRONES[dsel]:null
 const fo=FORMS.find(f=>f[0]===FORM)

 return `<div class="cfgs"><span class="dinfo"><b>${d?d.n:'Drónok · '+N+' / 10'}</b> ${d?d.lv+'. szint · '+d.s.length+' hely · +'+(d.lv-1)*2+'% a beletett tárgyakra':fo[1]+': '+fo[2]+' · legfeljebb 8 Pille vagy Lámpás, 1 Dongó, 1 Mennykő'}</span><span class="have">${window.PD&&!PD.refitOk()?'<b class="nore">Most nem tudsz szerelni: repülj a saját anyahajód zöld körébe, ott leszedheted és felrakhatod a tárgyakat és a drónokat.</b>':'Kattints egy drónra (bal oldalt vagy a képen): jobb oldalt feljönnek a helyei, ezekbe húzhatod a lézert, a pajzsgenerátort vagy a hajtóművet a Raktárból. A drónokat is húzhatod: üres helyre vagy egymásra.'}</span></div><div class="dock dk3">${flist}<div class="bay" style="--tc:${x.c}"><div class="bship dr" style="--sk:${shipK*FK};--tx:${(CX-MX)*FK/VW*100}%;--ty:${(CY-MY)*FK/VH*100}%"><img class="shimg" src="${DIMGK(DS==='m'?'mindenseg':x.k)}" alt=""><svg class="sdots" viewBox="${30-VW/2} ${20-VH/2} ${VW} ${VH}">${body}${co}</svg></div></div>${DEMPTY!==null?emptyPanel():rakt(d?'drone':null,true)}</div>`}
// üres drónhely: honnan szerzel ide drónt (Pille, Lámpás: Bolt; Dongó, Mennykő: Műhely, összeszerelés), a keretek szerint
const dcnt=t=>DRONES.filter(d=>d.t===t).length,PILLEAR=[50000,75000,110000,170000,250000,380000,570000,850000],LAMPASAR=[7500,11000,17000,25000,38000,57000,85000,128000],pilleAr=()=>PILLEAR[Math.min(7,dcnt('pille'))],lampasAr=()=>LAMPASAR[Math.min(7,dcnt('lampas'))] // Sanyi (2026-12-19): darabonként kb. másfélszeresére drágul (hosszú távú játék)
function dronOk(t){if(window.PD)return PD.droneWhy(t);const lp=dcnt('pille')+dcnt('lampas');if(DRONES.length>=10)return 'megvan a 10 drón';if((t==='pille'||t==='lampas')&&lp>=8)return 'megvan a 8 Pille vagy Lámpás';if((t==='dongo'||t==='mennyko')&&dcnt(t)>=1)return 'már van '+DT[t][0]+'d';return ''}
function DPAY(t){if(window.PD)return PD.droneAfford(t);return t==='pille'?PURSE()[0]>=pilleAr():t==='lampas'?PURSE()[1]>=lampasAr():true}
function dronAr(t){if(window.PD)return PD.dronePrice(t);return t==='pille'?fmt(pilleAr())+' G':t==='lampas'?fmt(lampasAr())+' Csillagszív':'alkatrészekből'}
function emptyPanel(){const row=t=>{const no=dronOk(t),shop=t==='pille'||t==='lampas'
 return `<div class="dbuy ${no?'dno':''}" style="--dc:${DT[t][1]}"><img src="${DIMG({t,lv:1},1)}" alt=""><span><b>${DT[t][0]}<i>${DSLOT[t]} hely</i></b><small>${shop?'Bolt':'Műhely · összeszerelés'}</small><small class="dar">${no||dronAr(t)}</small></span></div>`}
 return `<aside class="stash rk"><h2>Üres drónhely</h2><p class="have">Ez a hely még üres (${DRONES.length} / 10 drón). Új drónt a <b>Boltban</b> vásárolhatsz, a Dongót és a Mennykőt a <b>Műhelyben</b> szerelheted össze alkatrészekből. A megszerzett drón 1. szinten, üres helyekkel kerül ide.</p><div class="dkh">Elérhető drónok</div>${['pille','lampas','dongo','mennyko'].map(row).join('')}<div class="dgo"><button class="go" data-go="bolt">Boltba</button><button class="go" data-go="muhely">Műhelybe</button></div><p class="have">Legfeljebb 10 drón: 8 Pille vagy Lámpás, 1 Dongó, 1 Mennykő.</p>${spareBox()}</aside>`}
// Bolt · Játékbeli: Drónok rész (Pille, Lámpás itt vehető; Dongó, Mennykő a Műhelyben)
function boltDrones(){return `<h2>Drónok</h2><div class="dshop">${['pille','lampas','dongo','mennyko'].map(t=>{const no=dronOk(t),shop=t==='pille'||t==='lampas'
 const dl=shop&&!no&&!DPAY(t)
 return `<div class="dsc${dl?' got':''}" style="--dc:${DT[t][1]}"><div class="dsp">${v3('bd-'+t,DRG({t,lv:1}),`<img src="${DIMG({t,lv:1},1)}" alt="">`)}</div><b>${DT[t][0]}</b><small>${DSLOT[t]} hely · van: ${dcnt(t)+DSPARE.filter(d=>d.t===t).length} / ${shop?10:1}${shop?'<br>fent: '+dcnt(t)+' · tartalék: '+DSPARE.filter(d=>d.t===t).length:''}</small><span class="dpr${shop&&!no?(dl?' price lock':' price ok cbuy'):''}" ${shop&&!no&&!dl?`data-buydr="${t}" title="Kattints ide, és megvetted"`:''}>${dronAr(t)}</span>${no?`<em>${no}</em>`:dl?`<span class="go lockb" title="Kevés a pénz">Kevés a pénz</span>`:shop?`<button class="go" data-buydr="${t}">Megveszem</button>`:`<button class="go" data-go="muhely">Összeszerelés a Műhelyben</button>`}</div>`}).join('')}</div>`}
function buyDrone(t){if(window.PD){toast(PD.buyDrone(t));return}if(dronOk(t))return toast(dronOk(t));const k=dcnt(t)+1;if(k===2){const f=DRONES.find(d=>d.t===t);if(f)f.n=DT[t][0]+' 1'}DRONES.push({t,lv:1,s:Array(DSLOT[t]).fill(null),n:DT[t][0]+(k>1?' '+k:''),uj:1});toast('Megvetted: '+DRONES.at(-1).n+' · a Szerelődokk → Drónok fülön szereled fel')}
// a vázlat kitalált adatai helyett a játék valódi adatai (dist/proto-adat.js)
function pdSync(){SHIPS=PD.ships();OWN=new Set(SHIPS.filter(x=>PD.owns(x.k)).map(x=>x.k));FLY=PD.fly();LEVEL=PD.level();PDMAX=PD.max()
 if(cur==='dokk'&&sub===1){DRONES=PD.droneList();DSPARE=PD.spares();FORM=PD.form();DSK=FLY==='mindenseg'?[...OWN][0]:FLY;DS=FLY==='mindenseg'?'m':'p';const d=PD.dock(FLY,PD.cfg());STASH=d.STASH;IT=d.IT;ITF=d.ITF;ITD=d.ITD}
 if(cur==='bolt'){DRONES=PD.droneList();DSPARE=PD.spares();if(sub===0)DATA['bolt/0']=PD.harvest('shop',h=>/^Drónok/.test(h))}
 if(cur==='raktar')DATA.raktar=PD.raktar()
 if(cur==='muhely'&&sub===1){const u=PD.upPieces();IT=u.IT;ITF=u.ITF;PCS.length=0;PCS.push(...u.P);for(const k in UPL)delete UPL[k];Object.assign(UPL,u.UPL);Object.assign(MAT,u.M);Object.assign(MHAVE,u.H);if(USEL>=PCS.length)USEL=0}
 if(cur==='muhely'&&sub===0){const L=PD.recipes();RCP.length=0;RCP.push(...L);const [M,H]=PD.mats(L);Object.assign(MAT,M);for(const k in MHAVE)delete MHAVE[k];Object.assign(MHAVE,H);if(MSEL>=RCP.length)MSEL=0;if(MF!=='Mind'&&!RCP.some(r=>r[0]===MF))MF='Mind'}
 if(cur==='ercraktar')DATA.ercraktar=PD.harvest('cargo')
 if(cur==='dokk'&&sub===0){DS=FLY==='mindenseg'?'m':'p';if(FLY!=='mindenseg')DSK=FLY;if(PDinit!==FLY){cfg=PD.cfg();pick=choice=null;PDinit=FLY}
  const d=PD.dock(DS==='m'?'mindenseg':DSK,cfg);CFG=Array.from({length:10},(_,i)=>i===cfg?d.c:{});STASH=d.STASH;IT=d.IT;ITF=d.ITF;ITD=d.ITD;SLOTS=d.SLOTS}}
const fmt=n=>Math.floor(n).toLocaleString('hu-HU'),MONEY=()=>window.PD?PD.money():[210304390,230829276,1324],label=f=>MENU.find(x=>x[0]===f)[1]
let cur=null,sel=-1,filt='Mind',flat=[],sub=0,BM='v' // a Bolt két oldala: v = vétel, e = eladás
const ELAD=()=>window.PD?PD.eladhato():(DATA.raktar||[]).slice(0,1)
let menu=document.getElementById('ug-menu')||document.createElement('nav');const P=document.getElementById('p')
// Sanyi (2026-12-20): mindenhol, ahol ár van, mint a Hangárban: zöld keret, ha megveheted, piros pajzs, ha nem (kattintásra felvillan)
const PAY=(p,c)=>!p||PURSE()[c==='c'?1:0]>=p,PLK=x=>cur==='bolt'&&BM==='e'?' ok':cur==='bolt'&&x[4]?(PAY(x[4],x.cur)?' ok':' lock'):''
// a zöld ár maga a vétel gomb (Sanyi 2026-12-24); ami megvan, azon ár helyett pipa
const CHAVE=x=>cur==='bolt'&&/^(megvan|ezt viseled)/.test(x.hv||''),CBUY=x=>cur==='bolt'&&!!x.run&&!x.dis&&PLK(x)===' ok'&&!CHAVE(x)
const LBROWS=d=>{const r=[],s=[];for(const q of String(d||'').split(' · ')){const m=/^([^:]{2,28}): (.+)$/.exec(q);if(m)r.push(m);else if(q)s.push(q)}return (s.length?`<p>${s.join(' · ')}</p>`:'')+(r.length?`<dl>${r.map(m=>`<dt>${m[1]}</dt><dd>${m[2]}</dd>`).join('')}</dl>`:'')}
function card(x,i){if(x.ship)return shipCard(x,i);const [n,ic,t,have,p]=x,mv=CHAVE(x)||!p&&!x.hv&&cur==='bolt',got=mv&&cur==='bolt',nem=!mv&&PLK(x)===' lock';return `<div class="card ${nem?'nem':got?'got':''} ${sel===i?'sel':''}" data-i="${i}" style="--tc:var(--t${x.col||t})">${x.nt?"":`<span class="tier">${T[t-1]}</span>`}<button class="ib" data-ib="${i}" title="Megnézem">i</button><div class="slot">${v3('cd-'+n,x.g||null,(x.img||!x.svg&&NIMG(n))?`<img class="iimg" src="${x.img||NIMG(n)}" alt="">`:x.svg?x.svg:`<svg viewBox="0 0 40 40">${ico[ic]}</svg>`)}</div><b>${n}</b><span class="have">${CHAVE(x)?'':x.hv||(!p&&cur==='bolt'?'megvan':x.single&&!have?'még nincs meg':'Van: '+fmt(have))}</span>${CHAVE(x)?`<span class="cvan">✓ ${/^ezt/.test(x.hv)?'Ezt viseled':'Megvan'}</span>`:!p||(!x[4]&&cur==='bolt')?'':`<span class="price${x.run&&x.dis&&PLK(x)===' ok'?'':PLK(x)}${CBUY(x)?' cbuy':''}" ${CBUY(x)?`data-cbuy="${i}"`:''} title="${PLK(x)===' lock'?'Kevés a pénz':CBUY(x)?'Kattints ide, és megvetted':x.dis?'Most nem vehető meg':'Ára'}"><i class="${x.cur==='c'?'pz pzc':''}"></i>${fmt(p)}</span>`}</div>`}
// E.C.H.O. (Sanyi 2026-12-24): tíz felfogadható társ; az adatok és a szabályok a dist/echo.js-ben
function echoPanel(){flat=[];if(!window.ECHO)return '<div class="empty">Az E.C.H.O. társai a játékban láthatók.</div>'
 const on=ECHO.active();return `<div class="echn"><div>${on?`Most veled tart: <b>${on.name}</b> · ${ECHO.perkText(on)}`:'Még senki sem tart veled.'}</div><span>Egyszer fizeted ki, és örökre a tiéd. Egyszerre egy társ jön veled, az anyahajódnál cserélheted.</span></div>${[0,1].map(pr=>`${pr?'<h2 class="echp">Prémium társak · három bónusz</h2>':''}<div class="echg">${ECHO.list.filter(e=>!!e.prem===!!pr).map(e=>{const own=ECHO.owns(e.id),me=on===e,can=ECHO.afford(e)
 return `<div class="ech ${me?'me':''} ${own?'own':''} ${e.prem?'prem1':''}" style="--ec:${e.color}"><h3>${e.name}</h3><img src="${ROOT}echo/${e.id}.webp" alt="${e.name}: ${e.text}" title="${e.text}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'echk',textContent:'A kép készül'}))"><div class="echb" title="${e.tip||''}">${e.perks.map(([,p,l],k)=>`<${k?'span':'b'}>+${p}% ${l}</${k?'span':'b'}>`).join('')}</div>${me?'<span class="echt">✓ Veled tart</span>':own?`<button class="go" data-echo="pick.${e.id}">Velem jön</button>`:`<span class="price ${can?'ok':'lock'}"><i class="${e.crystals?'pz pzc':''}"></i>${fmt(e.price||e.crystals)}</span>${can?`<button class="go" data-echo="hire.${e.id}">Felfogadom</button>`:'<span class="go lockb">Kevés a pénz</span>'}`}</div>`}).join('')}</div>`).join('')}`}
function content(){if(cur==='finomito'){flat=[];return window.FIN?FIN.html(sub):''}if(cur==='piac'){flat=[];return window.FP?FP.html(sub):''}if(cur==='echo')return echoPanel();if(cur==='dokk')return dokk();if(cur==='muhely'){flat=[];return muhely()}if(cur==='bolt'&&sub===1){flat=[];return premium()}if(cur==='seged'&&sub===0){flat=[];return miraTab()}if(cur==='seged'&&sub===1){flat=[];KS=2;return kinezet()}if(cur==='hangar')return hangarShips();if(cur==='terkep'){flat=[];return gmap()}
const key=cur+(SUB[cur]?'/'+sub:''),data=TABD()||cur==='bolt'&&BM==='e'&&ELAD()||DATA[key]||(SUB[cur]?null:DATA[cur]);flat=[];if(data&&!data.length&&cur!=='bolt')return `<div class="empty">Ebben a részben most nincs semmi.</div>`;if(!data)return `<div class="empty">Ide jön a mostani „${label(cur)}” fül tartalma, ugyanebben a kártyás stílusban.${SUB[cur]?'<br><br>Ez a(z) „'+SUB[cur][sub]+'” alfül.':''}</div>`
 const cats=['Mind',...new Set(data.flatMap(s=>s[1].map(x=>x[5])))],EL=cur==='bolt'&&BM==='e';if(EL&&!cats.includes(filt))filt='Mind'
 const secs=()=>data.map(([h,a])=>{h=TABH(h);const cs=a.filter(x=>filt==='Mind'||x[5]===filt);if(!cs.length)return'';return `${h?`<h2>${h}</h2>`:''}<div class="grid">${cs.map(x=>{flat.push(x);return card(x,flat.length-1)}).join('')}</div>`}).join('')
 // Sanyi (2026-12-20): a Bolt Játékbeli fülén a szűrőgombok helyett bal oldali fajtalista, mint a Szerelődokkban
 if(cur==='bolt'){const L=EL?cats:['Mind','Drón',...cats.slice(1).filter(c=>c!=='Drón')],n=c=>data.reduce((a,s)=>a+s[1].filter(x=>c==='Mind'||x[5]===c).length,0)+(!EL&&(c==='Mind'||c==='Drón')?4:0)
  return `<div class="bshop"><div class="flist"><div class="fgrp"><span class="fgh">Bolt</span><div class="fall"><button class="${EL?'':'on'}" data-bm="v">Vétel</button><button class="${EL?'on':''}" data-bm="e">Eladás</button></div>${L.map(c=>`<button class="fl ${c===filt?'on':''}" data-bf="${c}">${c}<b>${n(c)}</b></button>`).join('')}</div></div><div class="bgrid">${!EL&&(filt==='Mind'||filt==='Drón')?boltDrones():''}${secs()||(EL?'<div class="empty">Most nincs eladható tárgyad. Ami fel van szerelve, azt előbb vedd le a Szerelődokkban.</div>':'')}</div></div>`}
 return (['raktar','ercraktar'].includes(cur)?'':`<div class="filters">${cats.map(c=>`<span class="${c===filt?'on':''}">${c}</span>`).join('')}</div>`)+secs()}
// fülre bontott panel: a fül neve a szakasz neve (a „ · ” utáni rész, pl. a raktér telítettsége, megmarad fejlécnek)
function TABD(){if(cur!=='raktar'&&cur!=='ercraktar')return null;const h=SUB[cur][sub];return (DATA[cur]||[]).filter(s=>s[0].split(' · ')[0]===h)}
function TABH(h){return TABD()?h.split(' · ').slice(1).join(' · '):h}
// Térkép: csak maga a galaxistérkép, a fülek váltják a nézetét (Galaxis, Szektor, Névsor)
function gmap(){return `<div class="gmap"><iframe src="galaxis.html?panel#${['galaxis','szektor-A','nevsor'][sub]}" title="Galaxistérkép"></iframe></div>`}
addEventListener('message',e=>{const h=e.data&&e.data.galaxisNezet;if(cur!=='terkep'||!h)return;const n=h==='nevsor'?2:h==='galaxis'?0:1;if(n===sub)return;sub=n;P.querySelectorAll('.subs span').forEach((b,i)=>b.classList.toggle('on',i===n))})
// a játék műveletei a részletező alján: vétel (darabszámmal), egyszeri művelet, eladás
function PDBUY(x){if(cur==='bolt'&&BM==='v'&&!x.run)return '';const el=x.sell&&!(cur==='bolt'&&BM==='v'),q=x.run&&!x.single||el?`<div class="qty"><button data-d="-1">−</button><input value="1"><button data-d="1">+</button></div>`:''
 return `<div class="buy">${x.run?q+`<button class="go${x.dis?' dis':''}">${x.act||'Vétel'}</button>`:''}${el?`${x.run?'':q}<button class="go off" data-sell="1">Eladás</button>`:''}</div>`}
function detail(){const x=flat[sel];if(cur==='terkep')return '';if(cur==='muhely'||(cur==='bolt'&&sub===1))return '';if(cur==='hangar'||cur==='dokk'||cur==='seged'||cur==='echo'||cur==='piac'||cur==='finomito')return '';if(!x)return '<div class="detail"><p class="have" style="text-align:center;margin-top:40%">Kattints egy kártyára, és itt látod a részleteit.</p></div>';if(x.ship)return shipDetail(x);const [n,ic,t,have,p,k,d]=x
 return `<div class="detail" style="--tc:var(--t${x.col||t})"><div class="slot big3">${v3('dt-'+n,x.img||x.svg?x.glb||null:NGLB(n),(x.img||!x.svg&&NIMG(n))?`<img class="iimg" src="${x.img||NIMG(n)}" alt="">`:x.svg?x.svg:`<svg viewBox="0 0 40 40">${ico[ic]}</svg>`,'big')}</div><h3>${n}</h3><p>${d}</p><dl>${x.nt?"":`<dt>Fokozat</dt><dd style="color:var(--t${x.col||t})">${T[t-1]}</dd>`}<dt>Fajta</dt><dd>${k}</dd><dt>Van</dt><dd>${x.hv||(x.single&&!have?"nincs":fmt(have))}</dd>${p?`<dt>${cur==='bolt'&&BM==='e'?'Eladási ár':'Ár'}</dt><dd class="price" style="justify-content:flex-end"><i class="${x.cur==='c'?'pz pzc':''}"></i>${fmt(p)}</dd>`:''}</dl>${CHAVE(x)&&(x.dis||!x.run)?'<p class="cvan" style="text-align:center">✓ Megvan</p>':x.alt?`<div class="buy altb">${x.alt.map((a,j)=>`<button class="go${a.ok?'':' lockb'}" ${a.cur==='ft'?`data-prem="${n}" data-ftl="${a.id}:1"`:a.ok?`data-alt="${j}"`:'title="Kevés a pénz"'}>${a.cur==='ft'?fmt(a.ar)+'\u00a0Ft':`<i class="pz ${a.cur==='c'?'pzc':'pzn'}"></i>${fmt(a.ar)}`}</button>`).join('<small>vagy</small>')}</div>`:PLK(x)===' lock'?`<div class="buy"><span class="go lockb" title="Kevés a pénz">Kevés a pénz</span></div>`:x.run||x.sell?PDBUY(x):p?`<div class="buy"><div class="qty"><button data-d="-1">−</button><input value="1"><button data-d="1">+</button></div><button class="go">Vétel</button></div>`:'<p style="text-align:center;color:var(--t2)">Megvan ✓</p>'}</div>`}
// Húzd és ejtsd: Raktár-kártyáról a hajó kockájára vagy egy helykártyára
let dragStart=null,ghost=null
// hová került: pk = kocka, di = drón a képen (az első üres helyére)
function dropItem(d,pk,di){if(!window.PD){if(pk&&!d.from)fitTo(pk,d.x);return}
 const F=d.from?.split('.'),P=pk?.split('.');let r=''
 if(P&&!F)return fitTo(pk,d.x)
 if(P)r=P[0]==='dr'?PD.dcarry(+F[1],+F[2],+P[1],+P[2]):PD.moveFit(DS==='m'?'mindenseg':DSK,cfg,P[0],+F[1],+P[1])
 else if(F)r=PD.dcarry(+F[1],+F[2],+di)
 else{const j=DRONES[+di].s.indexOf(null);if(j<0)r='Ez a drón már tele van';else return fitTo('dr.'+di+'.'+j,d.x)}
 if(r)toast(r)}
function fitTo(key,x){const [a,b,c2]=key.split('.');if(a==='dr'&&window.PD){toast(PD.dfit(+b,+c2,x));return}if(a!=='dr'&&window.PD){if(!IT[x]||IT[x][0]!==a){toast('Ide nem illik: '+x);return}toast(PD.fit(DS==='m'?'mindenseg':DSK,cfg,a,+b,x));return}if(a==='dr'){if(!IT[x]||!['laser','shield','drive'].includes(IT[x][0])){toast('Drónba lézer, pajzsgenerátor vagy hajtómű illik');return}DRONES[+b].s[+c2]=x;STASH[x]--;toast('Felszerelve: '+x);return}
 if(!IT[x]||IT[x][0]!==a){toast('Ide nem illik: '+x);return}
 const old=CFG[cfg][a][+b];if(old===x)return;if(old)STASH[old]=(STASH[old]||0)+1;CFG[cfg][a][+b]=x;STASH[x]--;toast((old?'Csere: '+old+' → ':'Felszerelve: ')+x)}
const pickItem=()=>pkItem(pick)
const pkItem=k=>{const [a,b,c]=k.split('.');return a==='dr'?DRONES[+b]?.s[+c]:CFG[cfg]?.[a]?.[+b]}
const dropBox=e=>{const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.co[data-pk],.dg[data-dsel]');if(!el||!drag)return null;if(el.dataset.pk)return el.dataset.pk===drag.from?null:el;return drag.from&&drag.from.split('.')[1]===el.dataset.dsel?null:el}
document.addEventListener('pointerdown',e=>{const f=e.target.closest('.co.f[data-pk]');if(f&&e.button<=0&&cur==='dokk'){const x=pkItem(f.dataset.pk);if(x&&IT[x])dragStart={x,from:f.dataset.pk,px:e.clientX,py:e.clientY};return}
 const c=e.target.closest('[data-drag]');if(!c||e.button>0)return;if(cur==='dokk'&&sub===1?dsel===null:!zoom)return toast(sub===1?'A „Mind” csak áttekintés: válassz bal oldalt egy drónt':'A „Mind” csak áttekintés: válassz bal oldalt egy fajtát');dragStart={x:c.dataset.drag,px:e.clientX,py:e.clientY}})
document.addEventListener('pointermove',e=>{if(!dragStart)return
 if(!drag){if(Math.hypot(e.clientX-dragStart.px,e.clientY-dragStart.py)<6)return
  drag={x:dragStart.x,from:dragStart.from,kind:IT[dragStart.x][0]};choice=null;if(drag.from)pick=null;render();if(drag.from)document.querySelectorAll('.co').forEach(c=>{c.classList.add('still');if(c.dataset.pk===drag.from)c.classList.add('cfrom')})
  ghost=document.createElement('div');ghost.className='pghost';ghost.style.setProperty('--tc',`var(--t${IT[drag.x][1]})`);ghost.innerHTML=ITF[drag.x]?`<img src="${ITI(drag.x)}" alt="">`:drag.x;document.body.appendChild(ghost);const cr=document.querySelector('.co rect');if(cr){const w=cr.getBoundingClientRect().width,u=w/6;ghost.style.width=ghost.style.height=w+'px';ghost.style.borderRadius=.6*u+'px';ghost.style.borderWidth=Math.max(1.5,.4*u)+'px';ghost.querySelector('img')?.style.setProperty('width',w*.72+'px');ghost.querySelector('img')?.style.setProperty('height',w*.72+'px')}}
 document.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))
 const el=dropBox(e);if(el)el.classList.add(el.dataset.pk?'drop':'ddt');document.querySelectorAll('.ddt').forEach(n=>n!==el&&n.classList.remove('ddt'))
 const r=el&&(el.querySelector('rect')||el).getBoundingClientRect()
 ghost.classList.toggle('snap',!!r);ghost.style.left=(r?r.x+r.width/2:e.clientX)+'px';ghost.style.top=(r?r.y+r.height/2:e.clientY)+'px'})
document.addEventListener('pointerup',e=>{if(!drag){dragStart=null;return}
 const el=dropBox(e),out=document.elementFromPoint(e.clientX,e.clientY)?.closest('.stash'),d=drag,g=ghost;ghost=null
 drag=null;dragStart=null;window.dragJustEnded=Date.now()
 if(el){const pk=el.dataset.pk,di=el.dataset.dsel;g.classList.add('in');setTimeout(()=>{g.remove();dropItem(d,pk,di);pick=null;render();document.querySelectorAll('.co').forEach(c=>c.classList.add(c.dataset.pk===pk?'pop':'still'))},170);return}
 g?.remove();if(d.from&&out&&window.PD){const [a,b,c]=d.from.split('.'),r=a==='dr'?PD.dunfit(+b,+c):PD.unfit(DS==='m'?'mindenseg':DSK,cfg,a,+b);if(r)toast(r)}pick=null;render()})
document.addEventListener('pointercancel',()=>{if(!drag&&!dragStart)return;ghost?.remove();ghost=drag=dragStart=null;render()})
const SCR='.content,.bgrid,.flist,.kgrid,.mlist,.fgrid,.rk,.mside',RSIG=()=>[...P.querySelectorAll('h1,.subs .on,.filters .on,.flist>.on')].map(e=>e.textContent).join('|')
function render(){const s0=RSIG(),y=[...P.querySelectorAll(SCR)].map(e=>[e.className.split(' ')[0],e.scrollTop]);render0();if(!cur||RSIG()!==s0)return
 const n={};for(const [k,t] of y){n[k]=(n[k]??-1)+1;if(t){const e=P.querySelectorAll('.'+k)[n[k]];if(e)e.scrollTop=t}}}
function render0(){menu=document.getElementById('ug-menu')||menu
 if(window.PD){pdSync();pdKon()}
 menu.querySelectorAll('.mh').forEach(b=>{b.classList.toggle('on',(b.dataset.m||b.dataset.f).split(' ').includes(cur));b.style.transform=''})
 document.body.classList.toggle('p-open',!!cur);document.body.classList.toggle('ug-open',!!cur);P.classList.toggle('fp',cur==='piac'||cur==='finomito');P.classList.toggle('fin',cur==='finomito');if(!cur)return
 const rkey=[cur,sub,zoom,dsel].join(),rtop=rkey===render.k?P.querySelector('.rk')?.scrollTop||0:0;render.k=rkey
 let dt="";const c=content();setTimeout(v3init)
 const fr0=P.querySelector('.frame');P.innerHTML=`<svg class="frame"></svg><div class="head"><div><small>${cur==='piac'&&window.FP?FP.cim():cur==='finomito'&&window.FIN?FIN.cim():FAC[fi].n}</small><h1>${window.ugCim?.('p:'+cur)||label(cur)}</h1></div>
 <div class="money"><span class="chip lvc" title="A pilótád szintje">★ ${LEVEL}. szint</span><span class="chip"><i class="pz pzn" title="Napérme"></i>${fmt(MONEY()[0])}</span><span class="chip"><i class="pz pzc" title="Csillagszív"></i>${fmt(MONEY()[1])}</span><span class="chip"><i class="pz pzl" title="Lidércfény"></i>${fmt(MONEY()[2])}</span></div><button class="x" title="Bezárás (Esc)">✕</button></div>
 ${window.ugFulek?ugFulek('p:'+cur,sub):SUB[cur]?`<div class="subs">${SUB[cur].map((t,i)=>`<span data-s="${i}" class="${i===sub?'on':''}">${t}</span>`).join('')}</div>`:''}${/class="vv[^>]*data-src/.test(c+(dt=detail()))?v3sw():""}<div class="body"><div class="content">${c}</div>${dt}</div>`
 if(fr0)P.querySelector('.frame').replaceWith(fr0) // a keret nem tűnik el újrarajzoláskor
 if(rtop){const rk=P.querySelector('.rk');if(rk)rk.scrollTop=rtop}
 requestAnimationFrame(place)}
// a kiválasztott méhsejt kicsúszik a panel bal szélére, a keret köré hajlik
// a panel rögzített bal széléhez igazít (nyitáskor a beúszás miatt a mért hely még mozog)
const HEXA={w:256,h:256,a:109.5,s:64,r:127}
function place(){if(!cur)return
 // a méhsejt helyét eltolás nélkül, a menüből számoljuk (mozgás közben mérve különben ugrálna)
 const b=menu.querySelector('.mh.on'),pr=P.getBoundingClientRect(),mr=menu.getBoundingClientRect();b.style.transform='';const br={left:mr.left+b.offsetLeft,top:mr.top+b.offsetTop,width:b.offsetWidth,height:b.offsetHeight}
 const hw=br.width/2,cx=(parseFloat(getComputedStyle(P).left)||pr.left)+1,dx=cx-(br.left+hw);b.style.transform=`translateX(${dx}px) scale(1.12)`
 keret(pr,br.top+br.height/2-pr.top,br.width,br.height,getComputedStyle(P))}
// Egyetlen közös keret és háttér (Sanyi 2026-12-25): ablakváltáskor ez marad, csak a tartalom cserélődik. A játékban a #ug-keret, a régebbi lapok is ezt használják
// a keret párhuzamosan fut a hatszög rajzának oldalaival, mindhárom oldalon GAP hézaggal; HEXA a hatszög fél szélessége, válla és csúcsa a rajzában
function keret(pr,cy,bw,bh,cs,el){
 const w=pr.width,h=pr.height,c=24,GAP=9,k=Math.min(bw/HEXA.w,bh/HEXA.h)*1.12,ha=HEXA.a*k,hs=HEXA.s*k,hr=HEXA.r*k,hm=(hr-hs)/ha,hq=Math.hypot(1,hm)
 const pts=(o,e)=>{const t=[[c,o],[w-c,o],[w-o,c],[w-o,h-c],[w-c,h-o],[c,h-o],[o,h-c]],d=GAP-e,x0=1,xl=x0-ha-d,Y=x=>hr+d*hq+hm*(x-x0),ye=Y(o),yl=Y(xl)
  if(bw&&cy+ye<h-c&&cy-ye>c)t.push([o,cy+ye],[xl,cy+yl],[xl,cy-yl],[o,cy-ye])
  t.push([o,c]);return t.map(q=>q.join(',')).join(' ')}
 const K=document.getElementById('ug-keret'),F=el||K||P.querySelector('.frame')
 F.style.setProperty('--fc',cs.getPropertyValue('--fc'))
 if(F===K&&K.nextElementSibling!==P)P.before(K) // közvetlenül a panel alatt, hogy a chat ne kerüljön fölé
 if(F===K)Object.assign(K.style,{left:pr.left+'px',top:pr.top+'px',width:w+'px',height:h+'px'})
 F.innerHTML=`<polygon points="${pts(1,0)}" style="fill:color-mix(in srgb,var(--fc) 6%,#262a30);opacity:.93"/><polygon points="${pts(1,0)}" fill="none" stroke="#e9eef3" stroke-opacity=".9" stroke-width="2" style="filter:drop-shadow(0 0 5px var(--fc))"/><polygon points="${pts(6,5)}" fill="none" style="stroke:var(--fc)" stroke-opacity=".75" stroke-width="1.2"/>`}
window.keretRajz=keret
addEventListener('resize',place)
// Sanyi (2026-12-19): külön Prémium rész, valódi pénzért (Ft) vehető kinézetek (Codex-modellek). Csak kinézet, erőt nem ad; az ár még nincs megadva
const PREM=[["Ónix", "#fd2762", [["onyx-small", "Szilánk", "small"], ["onyx-large", "Vérkorona", "large"], ["onyx-drone", "Skorpió", "drone"]]], ["Azúr", "#158cff", [["azur-small", "Sirály", "small"], ["azur-large", "Horizont", "large"], ["azur-drone", "Szonár", "drone"]]], ["Jáde", "#25ffc0", [["jade-small", "Tőr", "small"], ["jade-large", "Császár", "large"], ["jade-mira", "Aranytoll", "mira"]]], ["Hélix", "#be60ff", [["helix-small", "Pulzus", "small"], ["helix-large", "Kvazár", "large"], ["helix-mira", "Geóda", "mira"]]], ["Néreida", "#11ebd8", [["nereida-small", "Áramsikló", "small"], ["nereida-large", "Mélységőrző", "large"]]], ["Graviton", "#ff9228", [["gravity-small", "Szilányszárny", "small"], ["gravity-large", "Szakadékőr", "large"]]], ["Eklipszis", "#ffe28c", [["eclipse-small", "Él", "small"], ["eclipse-large", "Eseményhorizont", "large"]]], ["Kráken", "#bd7cff", [["kraken-small", "Tintanyíl", "small"], ["kraken-large", "Mélységúr", "large"]]], ["Vérvonal", "#ff5836", [["vervonal-small", "Pengefog", "small"], ["vervonal-large", "Ősanya", "large"]]], ["Csillagbálna", "#4ac8ff", [["csillagbalna-small", "Kisbálna", "small"], ["csillagbalna-large", "Ősbálna", "large"]]], ["Méregkarom", "#1fe09a", [["meregkarom-small", "Méregtüske", "small"], ["meregkarom-large", "Méregkirály", "large"]]], ["Ikervihar", "#f09a24", [["ikervihar-small", "Ikernyíl", "small"], ["ikervihar-large", "Viharágyú", "large"]]], ["Viharcsőr", "#5a9aff", [["viharcsor-small", "Csőrvágó", "small"], ["viharcsor-large", "Viharmadár", "large"]]], ["Holdolló", "#c4d0ff", [["holdollo-small", "Holdmetsző", "small"], ["holdollo-large", "Holdkirály", "large"]]], ["Viharkorong", "#3f8cff", [["viharkorong-small", "Szélgyűrű", "small"], ["viharkorong-large", "Orkánkorong", "large"]]], ["Kobalt", "#219aff", [["azur2-drone", "Villásfelderítő", "drone"]]], ["Bronz", "#ffa326", [["bronz-drone", "Bástya", "drone"]]], ["Ostromőr", "#ff7474", [["ostromor", "Ostromőr", "mirafull"]]], ["Szitakötő", "#57ffcf", [["szitakoto", "Szitakötő", "mirafull"]]], ["Ikermag", "#ff971a", [["ikermag", "Ikermag", "mirafull"]]]],PTYPE={small:'Kis hajó',large:'Nagy hajó',drone:'Drón',mira:'M.I.R.A.',mirafull:'Teljes M.I.R.A. gép'}
// Sanyi (2026-12-24): forintos prémium felszerelések (Codex, docs/PremiumMuhely): [család, szín, [[id, név, fajta, tervezett érték]]]
const PFEL=[["Izzókorona", "#ffa44a", [["napvihar_laser", "Koronalándzsa", "Lézerágyú", "180 sebzés · NPC ellen +12%"], ["napvihar_pod", "Lángzápor", "Rakétavető", "5 cső · +12% rakétasebzés"], ["napvihar_shield", "Hőburok", "Pajzsgenerátor", "18 500 pajzs · 90% elnyelés"], ["napvihar_drive", "Fellobbanás", "Hajtómű-generátor", "+10 sebesség · gyorsítás +4%"], ["napvihar_cpu", "Tűzvezető", "Processzor", "Rakéták töltési ideje −8%"], ["napvihar_repair", "Kohász", "Javítórobot", "95 mp · javítás után 3% pajzs"], ["napvihar_plate", "Salakpajzs", "Páncéllemez", "190 pont · rakétasebzés −1%"], ["napvihar_armor", "Hőelvezető", "Páncélmodul", "2,5% védelem · páncéllal +3% lézersebzés"]]], ["Őrbástya", "#7db8ff", [["orbastya_laser", "Ostromágyú", "Lézerágyú", "165 sebzés · pajzs ellen +12%"], ["orbastya_pod", "Bástyasor", "Rakétavető", "5 cső · +20% pajzskapacitás"], ["orbastya_shield", "Citadella", "Pajzsgenerátor", "22 000 pajzs · 90% elnyelés"], ["orbastya_drive", "Ellensúly", "Hajtómű-generátor", "+9 sebesség · a titánok vonzása 8%-kal rövidebb"], ["orbastya_cpu", "Strázsa", "Processzor", "Pajzs újratöltési késése −1 mp"], ["orbastya_repair", "Vasmester", "Javítórobot", "85 mp · javítás után 2% páncél"], ["orbastya_plate", "Rétegvért", "Páncéllemez", "220 páncélpont"], ["orbastya_armor", "Vármag", "Páncélmodul", "3,5% védelem, amíg van páncél"]]], ["Sarki fény", "#5ff0b8", [["sarkifeny_laser", "Fényvilla", "Lézerágyú", "170 sebzés · +6% hatótáv"], ["sarkifeny_pod", "Csillagraj", "Rakétavető", "3 cső · újratöltési idő −15%"], ["sarkifeny_shield", "Fátyol", "Pajzsgenerátor", "19 000 pajzs · 88% elnyelés · +12% visszatöltés"], ["sarkifeny_drive", "Siklófény", "Hajtómű-generátor", "+11 sebesség"], ["sarkifeny_cpu", "Iránytű", "Processzor", "Ugrómodul · kapuugrás 10%-kal rövidebb"], ["sarkifeny_repair", "Suhanó", "Javítórobot", "90 mp · indulási késés −1 mp"], ["sarkifeny_plate", "Hártyavért", "Páncéllemez", "200 pont · sugárzás −2%"], ["sarkifeny_armor", "Fázisváltó", "Páncélmodul", "2% védelem · páncéllal +2% sebesség"]]]]
// forintárak [olcsó, közepes, drága]; PAR választ (Sanyi 2026-12-24: „nézzük a drágát”)
const PAR=2,PFT={'Lézerágyú':[299,499,990],'Rakétavető':[399,699,1290],'Pajzsgenerátor':[299,499,990],'Hajtómű-generátor':[249,399,790],'Processzor':[499,890,1490],'Javítórobot':[699,1190,1990],'Páncéllemez':[149,249,490],'Páncélmodul':[249,449,890],keszlet:[2290,3890,6990],ship:[990,1790,2990],drone:[590,990,1790],mira:[390,690,1190],mirafull:[1190,1990,3490]},PAN=k=>PFT[k]?fmt(PFT[k][PAR])+'\u00a0Ft':'—\u00a0Ft'
// a prémium vetők saját rakétája: a vetővel együtt jár, külön nem kapható
const PROK={'Izzókorona':['napvihar_rocket','Lángzápor rakéta'],'Őrbástya':['orbastya_rocket','Bástyasor rakéta'],'Sarki fény':['sarkifeny_rocket','Csillagraj rakéta']}
// Sanyi (2026-12-25): egy vétel 1 darab, de vannak csomagok is, x darab ebből-abból, egy kicsit olcsóbban: [név, mire jó, kedvezmény %, {fajta: darab}]
// Konfigok fül (Sanyi 2026-12-25): saját név és jel, mint a gyorssáv jelei; a játék konfiglistája is innen rajzolja (window.konfJel). [név, szín, 24×24-es rajz]
const KFJ={
 kard:['Harc','#ff6a5e','<g fill="#ff6a5e" stroke="none"><path d="M2.5 2l3.8.8L17.6 14.1l-2.5 2.5L3.3 5.8z"/><path d="M21.5 2l-3.8.8L6.4 14.1l2.5 2.5L20.7 5.8z"/></g><path d="M12.8 18.8l6-6M11.200 18.8l-6-6M17 17l4 4M7 17l-4 4" stroke-width="2.2"/>'],
 szorny:['Szörny','#7dff8a','<g transform="scale(1.5)" stroke="none"><path fill="#7dff8a" d="M2.6 .9 5.2 3.7Q8 2.8 10.8 3.7L13.4 .9 14.4 6.6Q14.8 11.6 11.8 14L10.2 12.4 8.8 14.8H7.2L5.8 12.4 4.2 14Q1.2 11.6 1.6 6.6Z"/><path fill="#04101a" d="M3.8 6.2 7 7.9Q6.4 10 4.8 9.4 3.6 8.6 3.8 6.2ZM12.2 6.2 9 7.9Q9.6 10 11.2 9.4 12.4 8.6 12.2 6.2Z"/></g>'],
 celpont:['Vadász','#ff8fa8','<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'],
 pajzs:['Védelem','#5fb2ff','<path d="M12 2.5l8 2.8v6c0 5-3.5 8.3-8 10.2-4.5-1.9-8-5.2-8-10.2v-6z" fill="#5fb2ff44"/>'],
 menekul:['Menekülés','#ffb03a','<path d="M10 3H4v18h6"/><path d="M9.5 12H21M16.5 7l5 5-5 5" stroke-width="2.4"/>'],
 futas:['Futás','#c08cff','<path d="M4 4.5l7.5 7.5L4 19.5M12.5 4.5L20 12l-7.5 7.5" stroke-width="3"/>'],
 csakany:['Bányászat','#6fd0ff','<path d="M3 9.5C7.5 3 16.5 3 21 9.5 16 7.3 8 7.3 3 9.5z" fill="#6fd0ff66"/><path d="M12 8v13.5" stroke-width="2.6"/>'],
 lada:['Gyűjtés','#ffcf4a','<path d="M3 9l3-5h12l3 5v11H3z" fill="#ffcf4a33"/><path d="M3 10h18M12 8v5"/>'],
 koponya:['Boss','#f2f5f8','<path d="M12 2.5c-5.3 0-8.5 3.5-8.5 8 0 3 1.5 5 3.5 6v4.5h10v-4.5c2-1 3.5-3 3.5-6 0-4.5-3.2-8-8.5-8z" fill="#f2f5f833"/><circle cx="8.5" cy="11" r="1.9" fill="currentColor"/><circle cx="15.5" cy="11" r="1.9" fill="currentColor"/><path d="M10.5 18v3M13.5 18v3"/>'],
 kapu:['Kapu','#5ff6f0','<ellipse cx="12" cy="12" rx="8" ry="9.5"/><ellipse cx="12" cy="12" rx="4" ry="5.5" fill="#5ff6f055"/>'],
 raketa:['Rakéta','#ff9a3c','<path d="M12 2c3.5 3 4.5 6.5 4.5 10v5h-9v-5c0-3.5 1-7 4.5-10z" fill="#ff9a3c33"/><path d="M7.5 12L4 16v4l3.5-3M16.5 12l3.5 4v4l-3.5-3M12 19v3"/>'],
 villam:['Gyors','#ffe14a','<path d="M13.5 2L5 13.5h6L9.5 22 19 10h-6z" fill="#ffe14a55"/>'],
 javit:['Segítő','#4dff88','<path d="M12 3.5v17M3.5 12h17" stroke-width="5"/>'],
 csapat:['Csapat','#8fd0ff','<circle cx="8.5" cy="8" r="3.5" fill="#8fd0ff55"/><path d="M2 20c0-4.5 2.5-6.5 6.5-6.5S15 15.5 15 20M15.5 4.8a3.5 3.5 0 010 6.4M17.5 13.8c3 .7 4.5 2.7 4.5 6.2"/>'],
 korona:['Verseny','#ffd23c','<path d="M3 19V7l5 4.5L12 4l4 7.5L21 7v12z" fill="#ffd23c44"/>'],
 csillag:['Kedvenc','#ff8ad8','<path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7-4.9-4.6 6.6-.8z" fill="#ff8ad844"/>']}
const kjel=(k,n)=>KFJ[k]?`<svg class="kj" viewBox="0 0 24 24" style="color:${KFJ[k][1]};stroke:${KFJ[k][1]}">${KFJ[k][2]}</svg>`:`<span class="knr">${n||'–'}</span>`,kesc=s=>String(s??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
window.konfJel=kjel;window.configButtons?.()
// a konfigok adatai: a játékban a PD adja, itt a vázlat minta-konfigjai: {i, nev, jel, on, st, van: ezen a hajón van benne valami, db: [[fajta, darab]]}
const KFN=[{nev:'Harc',jel:'kard'},{nev:'Bányászat',jel:'csakany'}],KFL=()=>window.PD?PD.konfok():CFG.map((c,i)=>({i,...KFN[i],on:i===cfg,st:CFST(i),van:true,db:[['Lézer',c.laser.filter(Boolean).length],['Pajzs',c.shield.filter(Boolean).length],['Hajtómű',c.drive.filter(Boolean).length],['Processzor',c.cpu.filter(Boolean).length]]}))
let KFV=null,KFA=false,KFT=false // a szerkesztett konfig sorszáma; törlés megerősítése
const alakzatok=()=>FORMS.map(([k,n,t])=>{const lack=window.PD&&PD.formLack?PD.formLack(k):'';const pf=PFORM.find(f=>f[0]===k);return `<button class="fcard ${pf?'prem5':''} ${k===FORM?'on':''} ${lack?'nem':'van'}" ${pf?`style="--c:${pf[2]}"`:''} data-form="${k}"><i class="fvan" title="${lack?'Még nincs meg':k===FORM?'Ez az aktív alakzat':'Megvan'}">${k===FORM?'<u>Aktív</u>':''}<svg viewBox="0 0 40 44"><path class="hk" d="M20 2L37 12V32L20 42L3 32V12z"/><path class="hb" d="M20 6.5L33 14.2V29.8L20 37.5L7 29.8V14.2z"/><path class="hf" d="M20 6.5L33 14.2V19Q20 24 7 19V14.2z"/><path class="hj" d="${lack?'M14 16L26 28M26 16L14 28':'M12.5 22.5L18 28.5L28 16'}"/></svg></i>${window.PD&&PD.formSvg?PD.formSvg(k):`<svg viewBox="-24 -34 48 68"><g transform="rotate(-90)">${formationSpots(k,10,GR,0).map(([a,b])=>`<polygon points="${HXP(a*10/GR,b*10/GR,2.4)}"/>`).join('')}<path d="M7 0L-5 -4.5L-3 0L-5 4.5z"/></g></svg>`}<b>${n}</b>${pf?'<em class="pbdg">PRÉMIUM</em>':''}<span>${t}</span>${lack?`<em class="fhol">${lack}</em>`:''}</button>`}).join('')
function konfokLap(){if(window.PD)FORM=PD.form();const L=KFL();if(!L.some(k=>k.i===KFV))KFV=(L.find(k=>k.on)||L[0])?.i??null;const s=L.find(k=>k.i===KFV)
 const sw=`<div class="kfsw"><button class="${KFA?'':'on'}" data-kfa="0">Konfigok</button><button class="${KFA?'on':''}" data-kfa="1">Alakzat: <b>${FORMS.find(f=>f[0]===FORM)[1]}</b></button><span class="have">${KFA?'Kattints egy alakzatra, és a drónjaid azonnal átállnak.':'Mindegyik konfig a mostani hajód teljes felszerelését őrzi. Szerelni a Szerelődokkban lehet.'}</span></div>`
 if(KFA)return sw+`<div class="fgrid kfa">${alakzatok()}</div>`
 return sw+`<div class="kfl"><div class="kfg">${L.map(k=>`<div class="kfc ${k.i===KFV?'sel':''}" data-kfv="${k.i}" style="--kc:${KFJ[k.jel]?.[1]||'#8fa3b5'}"><div class="kff">${kjel(k.jel,k.i+1)}<div><b>${kesc(k.nev||k.i+1+'. konfig')}</b><small>${k.i+1}. konfig · ${k.st==='ok'?'elmentve':k.st==='mod'?'változott a mentés óta':'nincs elmentve'}</small></div></div>${k.van?`<div class="kft">${k.db.map(([n,d])=>`<span>${n}<b>${d}</b></span>`).join('')}</div>`:'<div class="kfu">Ezen a hajón még üres.</div>'}${k.on?'<div class="itt">✓ Ezzel repülsz</div>':`<button class="go" data-kfgo="${k.i}">Felveszem</button>`}</div>`).join('')}${L.length<10?'<button class="kfc kfuj" data-kfuj="1"><em>+</em>Új konfig<small>a mostani felszerelésed másolata, utána átszerelheted</small></button>':''}</div>
 ${s?`<div class="kfp" style="--kc:${KFJ[s.jel]?.[1]||'#8fa3b5'}"><h2>${s.i+1}. konfig</h2><label>Neve<input data-kfn="${s.i}" maxlength="20" value="${kesc(s.nev)}" placeholder="${s.i+1}. konfig" autocomplete="off"></label><div class="kfo">${Object.entries(KFJ).slice(0,10).map(([k,j])=>`<button data-kfo="${k}" class="${s.nev===j[0]?'on':''}">${kjel(k)}${j[0]}</button>`).join('')}</div><label>Jele</label><div class="kfi">${Object.entries(KFJ).map(([k,j])=>`<button data-kfi="${k}" class="${s.jel===k?'on':''}" title="${j[0]}" aria-label="${j[0]}">${kjel(k)}</button>`).join('')}</div>${s.on?`<button class="go" data-s="0">Szerelem a dokkban</button>`:''}<button class="kfd" data-kfd="${s.i}" ${s.on?'disabled':''} title="${s.on?'Ezzel repülsz: előbb vegyél fel egy másikat':'A tárgyaid megmaradnak a Raktárban'}">${KFT?'Biztosan törlöd? Kattints még egyszer':'Konfig törlése'}</button></div>`:''}</div>`}
const kfIr=(i,x)=>window.PD?PD.konfIr(i,x):Object.assign(KFN[i]||=({}),x)
document.addEventListener('keydown',e=>{if(e.target?.dataset?.kfn===undefined||e.key==='Escape')return;e.stopImmediatePropagation();if(e.key==='Enter')e.target.blur()},true)
document.addEventListener('change',e=>{const i=e.target?.dataset?.kfn;if(i===undefined)return;kfIr(+i,{nev:e.target.value.trim()});setTimeout(()=>{if(cur==='dokk'&&sub===2)render()},150)},true)
function konfKatt(t){const g=a=>{const z=t.closest('[data-'+a+']');return z&&!z.disabled?z.dataset[a]:null};let v
 if((v=g('kfd'))!==null){if(KFT){if(window.PD)PD.konfTorol(+v);else CFG.splice(+v,1),KFN.splice(+v,1);KFT=false;toast((+v+1)+'. konfig törölve')}else KFT=true;return true}
 KFT=false
 if((v=g('kfa'))!==null){KFA=v==='1';return true}
 if((v=g('kfgo'))!==null){KFV=+v;if(window.PD){PD.pickCfg(+v);cfg=PD.cfg()}else cfg=+v;return true}
 if(g('kfuj')){if(window.PD){KFV=PD.konfUj();cfg=PD.cfg()}else{KFV=CFG.push(JSON.parse(JSON.stringify(CFG[cfg])))-1;KFN[KFV]={}}return true}
 if((v=g('kfo'))!==null){kfIr(KFV,{nev:KFJ[v][0],jel:v});return true}
 if((v=g('kfi'))!==null){kfIr(KFV,{jel:KFL().find(k=>k.i===KFV)?.jel===v?'':v});return true}
 if((v=g('kfv'))!==null){KFV=+v;return true}}
const MENT=[],CFST=i=>window.PD?PD.confSt(i):!MENT[i]?'ures':MENT[i]===JSON.stringify(CFG[i])?'ok':'mod' // a konfigok mentése
const PCS2=[['Vadász csomag','tűzerő',6,{laser:3,pod:1}],['Védő csomag','pajzs és páncél',6,{shield:3,armor:1,plate:3}],['Utazó csomag','sebesség',6,{drive:2,cpu:1}],['Szerelő csomag','javítás és lemezek',6,{repair:1,plate:6}],['Kis hajó csomag','egy kis hajó felszerelése',8,{laser:5,shield:5,drive:2}],['Nagy hajó csomag','egy nagy hajó felszerelése',10,{laser:15,shield:15,drive:6,pod:1,cpu:1,repair:1,armor:1,plate:9}]]
const pcsom=(t,c,a)=>PCS2.map(([n,jo,k,db])=>{const L=Object.entries(db).map(([f,d])=>[a.find(x=>x[0].endsWith('_'+f)),d]),kul=L.reduce((s,[x,d])=>s+PFT[x[2]][PAR]*d,0),ar=Math.floor(kul*(100-k)/10000)*100+90
 return `<div class="pcard pcs" style="--pc:${c}"><h3>${n}</h3><small class="pinf">${jo}</small><div class="pcl">${L.map(([x,d])=>`<span><img src="${PIMG(x[0])}" alt=""><b>${d}×</b> ${x[1]}</span>`).join('')}</div><div class="pbuy"><s>${fmt(kul)}\u00a0Ft</s><span class="pft">${fmt(ar)}\u00a0Ft</span><button data-prem="${t} · ${n}" data-ftl="${L.map(([x,d])=>x[0]+':'+d).join()}">Megveszem</button></div></div>`}).join('')
const PIMG=id=>window.EMB&&EMB['pr/'+id]||'proto/premium/'+id+'.png'
// Sanyi (2026-12-19): egy hajó design csomag = a kis és a nagy hajó változata együtt (megveszed, mindkettő a tiéd; a nagyot akkor teheted fel, amikor nagy hajód lesz). A drón és a M.I.R.A. designok külön csomagok, nem tartoznak a hajó designhoz
// Sanyi (2026-12-25): 5 prémium drónalakzat, egy az egyben a premium-alakzatok.html szerint
const PFIC=p=>`<svg viewBox="0 0 24 24"><path d="M12 9.3l1.6 5.4h-3.2z" fill="#ffe08a"/>${p.flatMap(([x,y])=>y?[[x,y],[x,-y]]:[[x,0]]).map(([x,y])=>`<circle cx="${(12+y*4.9).toFixed(1)}" cy="${(12-x*4.9).toFixed(1)}" r="1.25" fill="#7fd0ff"/>`).join('')}</svg>`
const pforms=()=>`<h2>Prémium drónalakzatok</h2><p class="have">Mind egyforma erős, csak másra jó. Az árak próbaárak, a fizetés még nincs bekötve.</p><div class="pform">${PFORM.map(([k,n,c,jo,h,p])=>`<div class="pfc" style="--c:${c}"><img src="${'proto/premium/alakzat-'+k+'.jpg'}" alt=""><div class="pfh">${PFIC(p)}<div><h3>${n}<em class="pbdg">PRÉMIUM</em></h3><small>${jo}</small></div></div><ul>${h.map(t=>`<li>${t}</li>`).join('')}</ul>${window.PD&&!PD.formLack(k)?'<button class="meg" disabled>Megvan</button>':`<button data-prem="${n} alakzat" data-ftl="${k}">1 790 Ft</button>`}</div>`).join('')}</div>`
function premium(){const P=(id,cls='')=>v3('pr-'+id,/mira$/.test(id)?'mira:'+id.split('-')[0]:M3('premium',id+'.glb'),`<img class="ppic${cls}" src="${PIMG(id)}" alt="">`,cls.trim()),all=PREM.flatMap(([t,c,a])=>a.map(x=>[t,c,...x])),buy=(n,k,l='')=>`<div class="pbuy"><span class="pft">${PAN(k)}</span><button data-prem="${n}" data-ftl="${l}">Megveszem</button></div>`
 const one=ty=>all.filter(x=>x[4]===ty).map(([t,c,id,n])=>`<div class="pcard pone" style="--pc:${c}"><span class="pty">${t}</span>${P(id,' pbig')}<b>${n}</b>${buy(t+' · '+n,ty)}</div>`).join('')
 return `<div class="prem">${window.robotPremium?robotPremium():""}<h2>Prémium felszerelések</h2><p class="have">Három készlet valódi pénzért (Ft), egy vétel 1 darab. Vannak csomagok is több darabbal, egy kicsit olcsóbban. Ezek erőt is adnak. ${typeof ftLocal!=='undefined'&&ftLocal?'<b>A saját gépeden a Megveszem gomb ingyen adja.</b>':'Az árak próbaárak, a fizetés még nincs bekötve.'}</p>${PFEL.map(([t,c,a])=>`<div class="pfamr" style="--pc:${c}"><h3 class="pfam">${t}</h3><span>Teljes készlet, mindből 1 darab · külön-külön ${fmt(a.reduce((s,x)=>s+PFT[x[2]][PAR],0))}\u00a0Ft</span>${buy(t+' teljes készlet','keszlet',a.map(x=>x[0]+':1').join())}</div><div class="pgrid">${pcsom(t,c,a)}</div><div class="pgrid psm">${a.map(([id,n,ty,tx])=>`<div class="pcard pone" style="--pc:${c}"><span class="pty">${ty}</span>${P(id,' pbig')}<b>${n}</b><small class="pinf">${tx}${window.PD?`<br><em class="pvan">Van: ${PD.ftHave(id)}</em>`:''}</small>${buy(t+' · '+n,ty,id+':1')}</div>${ty==='Rakétavető'?`<div class="pcard pone" style="--pc:${c}"><span class="pty">Rakéta</span>${P(PROK[t][0],' pbig')}<b>${PROK[t][1]}</b><small class="pinf">a ${n} rakétavetővel együtt jár</small></div>`:''}`).join('')}</div>`).join('')}
 ${pforms()}<h2>Prémium kinézetek</h2><p class="have">Valódi pénzért (Ft) vehető kinézetek, mind külön csomag. <b>Csak kinézet</b>: erőt nem ad. Az árak próbaárak.</p>
 <h2>Hajó designok</h2><p class="have">Egy csomagban a kis és a nagy hajó változata is benne van. A kicsit a kis hajóidra teheted fel, a nagyot akkor, amikor a szinted elég és megvan a nagy hajód.</p><div class="pgrid">${PREM.filter(([t,c,a])=>a.some(x=>x[2]==='small')).map(([t,c,a])=>{const g=ty=>a.find(x=>x[2]===ty),sm=g('small'),lg=g('large')
  return `<div class="pcard" style="--pc:${c}"><h3>${t}</h3><div class="pin"><div class="pit"><span class="pty">Kis hajóra</span>${P(sm[0])}<b>${sm[1]}</b></div><div class="pit"><span class="pty">Nagy hajóra</span>${P(lg[0],' pbig')}<b>${lg[1]}</b><small>a nagy hajóddal használható</small></div></div>${buy(t+' hajó design','ship')}</div>`}).join('')}</div>
 <h2>Drón designok</h2><div class="pgrid psm">${one('drone')}</div><h2>M.I.R.A. designok</h2><p class="have"><b>Csak design, a gép nincs benne.</b> Előbb kell egy M.I.R.A., amit G-ért vehetsz meg a Társak → M.I.R.A. lapon; erre kerülnek a díszek és a színek, az alakja marad.</p><div class="pgrid psm">${one('mira')}</div><h2>Teljes M.I.R.A. designok</h2><p class="have"><b>Ez is csak design, a gép nincs benne.</b> A meglévő M.I.R.A.-d egészen új testet kap; a szintje és az ereje ugyanaz marad.</p><div class="pgrid psm">${one('mirafull')}</div></div>`}
// ===== Műhely (Sanyi 2026-12-19): Összeszerelés csak arra, ami nem vehető (drónok, drónalakzat); ami a Boltban vehető (lézer, generátor, páncél, rakétavető), azt itt fejleszted =====
const MAT={cable:['Fénykábel','fenykabel','alkatrész · ládák, kapuk'],nanocase:['Nanoház','nanohaz','alkatrész · ládák, kapuk'],socket:['Prizmafoglalat','prizmafoglalat','alkatrész · ládák, kapuk'],condenser:['Nanosűrítő','nanosurito','alkatrész · ládák, kapuk'],hybrid:['Hibrid processzor','hibrid-processzor','alkatrész · ládák, kapuk'],transistor:['Mikrotranzisztor','mikrotranzisztor','alkatrész · ládák, kapuk'],
 gel:['Nyálkagél','nyalkagel','szörnyanyag'],prism:['Prizmakő','prizmako','szörnyanyag'],plasma:['Plazmaszál','plazmaszal','szörnyanyag'],scrapIron:['Roncsvas','roncsvas','szörnyanyag'],cube:['Kockakristály','kockakristaly','szörnyanyag'],gold:['Kalózarany','kalozarany','szörnyanyag'],alloy:['Ferrolit','ferrolit','finomított érc · Ércraktár'],glowstone:['Pyronit','pyronit','finomított érc · Ércraktár'],hardAlloy:['Nexalit','nexalit','finomított érc · Ércraktár'],starSteel:['Solarium','solarium','finomított érc · Ércraktár']}
const MHAVE={cable:2,nanocase:1,socket:3,condenser:1,hybrid:1,transistor:2,gel:140,prism:55,plasma:90,scrapIron:400,cube:60,gold:20,alloy:46,glowstone:30,hardAlloy:14,starSteel:5}
const RCP=[['Drónok','Dongó drón','dr:dongo',{cable:3,socket:2,condenser:1,gel:80},100000,'2 hely (lézer, pajzsgenerátor vagy hajtómű). Legfeljebb 1 lehet.','dongo'],
 ['Drónok','Mennykő drón','dr:mennyko',{hybrid:2,transistor:2,cube:120,plasma:60},150000,'2 hely (lézer, pajzsgenerátor vagy hajtómű). Legfeljebb 1 lehet.','mennyko'],
 ['Alakzat','Aknavető alakzat','form:aknaveto',{scrapIron:120,gold:30,socket:1},250000,'Drónalakzat, nem drón: így állnak a drónjaid a hajó körül. Hatása: +50% aknasebzés. Egyszer kell összeszerelni, utána a Szerelődokk → Drónok fülön, az Alakzat gombbal választod.']]
let MSEL=0,MF='Mind'
const MICO=f=>TGI(f)||window.EMB&&EMB['mi/'+f]||ROOT+'items/icons/'+f+'.png'+IV,FIMG=k=>'data:image/svg+xml,'+encodeURIComponent(window.PD&&PD.formSvg?PD.formSvg(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/(width|height)="100%"/g,'$1="96"'):`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -34 48 68"><g transform="rotate(-90)"><g fill="#16212e" stroke="#8ff0ff" stroke-width="1">${formationSpots(k,10,GR,0).map(([a,b])=>`<polygon points="${HXP(a*10/GR,b*10/GR,2.6)}"/>`).join('')}</g><path d="M8 0L-6 -5L-3.5 0L-6 5z" fill="#ffd27a"/></g></svg>`),RIMG=r=>r[2].startsWith('form:')?FIMG(r[2].slice(5)):r[2].startsWith('dr:')?DIMG({t:r[2].slice(3),lv:1},1):MICO(r[2])
function rNo(r){if(r.why!==undefined)return r.why;return r[6]?dronOk(r[6]):''}
function rOk(r){if(r.okv!==undefined)return r.okv;return !rNo(r)&&Object.entries(r[3]).every(([k,n])=>MHAVE[k]>=n)}
function muhely(){if(sub===1)return fejl();if(sub===2)return `<div class="empty">Szétszedés: a fölösleges tárgyakból alkatrész és anyag lesz vissza.<br><br>Ezt a fület a következő lépésben rajzolom meg.</div>`
 const cats=['Mind',...new Set(RCP.map(r=>r[0]))],L=RCP.map((r,i)=>[r,i]).filter(([r])=>MF==='Mind'||r[0]===MF),r=RCP[MSEL],no=rNo(r),ok=rOk(r)
 return `<div class="filters">${cats.map(c=>`<span class="${c===MF?'on':''}" data-mf="${c}">${c}</span>`).join('')}</div><div class="mh2"><div class="mlist">${L.map(([x,i])=>`<button class="mrow ${i===MSEL?'on':''} ${rOk(x)?'ok':''}" data-msel="${i}"><img src="${RIMG(x)}" alt="" class="${x[6]?'rot':''}"><span><b>${x[1]}</b><small>${x[0]}</small></span><i>${rOk(x)?'kész':rNo(x)?'–':''}</i></button>`).join('')}</div>
 <div class="mdet"><div class="mtop"><div class="mpic">${v3('mh-'+MSEL,r[6]?DRG({t:r[6],lv:1}):null,`<img src="${RIMG(r)}" alt="" class="${r[6]?'rot':''}">`)}</div><div><h3>${r[1]}</h3><p>${r[5]}</p></div></div><div class="mkh">Hozzávalók</div><div class="mneed">${Object.entries(r[3]).map(([k,n])=>{const h=MHAVE[k]||0,g=h>=n
  return `<div class="mn ${g?'g':'b'}"><img src="${MICO(MAT[k][1])}" alt=""><span><b>${MAT[k][0]}</b><small>${MAT[k][2]}</small></span><em>${fmt(h)} / ${fmt(n)}</em><div class="mbar"><i style="width:${Math.min(100,h/n*100)}%"></i></div></div>`}).join('')}</div>
  <div class="mfoot"><span>${r[4]?`Költség: <b class="mg">${fmt(r[4])} G</b>`:'Nem kell hozzá G'}</span>${no?`<em class="mno">${no}</em>`:`<button class="go ${ok?'':'dis'}" data-mbuild="${MSEL}">${ok?'Összeszerelés':'Hiányzik hozzávaló'}</button>`}</div>
  <p class="have">Az alkatrészek ládákból és kapukból jönnek, a szörnyanyagokat a szörnyek ejtik. ${r[6]?'Az elkészült drón 1. szinten, üres helyekkel kerül a Szerelődokkba.':''}</p></div></div>`}
// Fejlesztés: darabonként, 1–16. fok, fokonként +1% (lézer: sebzés, generátor: pajzs, páncél: védelem, rakétavető: rakétasebzés)
// ár (javaslat): 1–4. fok Pyronit (lézer, rakétavető) vagy Ferrolit, 5–8. Nexalit, 9–16. Solarium, mellé G
const UPK={laser:['Lézerek','sebzés','glowstone'],pod:['Rakétavetők','rakétasebzés','glowstone'],shield:['Generátorok','pajzs','alloy'],plate:['Páncél','védelem','alloy'],armor:['Páncél','védelem','alloy']},UMAX=16
const UPL={},PCS=Object.entries(STASH).filter(([n])=>UPK[IT[n]?.[0]]).flatMap(([n,c])=>Array.from({length:c},(_,i)=>{const k=n+'#'+(i+1);UPL[k]=(n.length*3+i*5)%13;return {n,k,i:i+1,c}}))
let USEL=0,UF='Mind'
const upCost=(kind,lv)=>{const f=lv+1;if(f>UMAX)return null;const m=f<=4?UPK[kind][2]:f<=8?'hardAlloy':'starSteel',a=f<=4?f*3:f<=8?(f-4)*2:f-8;return {m,a,g:f*25000}}
function fejl(){if(!PCS.length)return `<div class="empty">Nincs fejleszthető tárgyad: lézer, pajzsgenerátor, rakétavető vagy páncélmodul.</div>`;const cats=['Mind',...new Set(PCS.map(p=>UPK[IT[p.n][0]][0]))],L=PCS.map((p,i)=>[p,i]).filter(([p])=>UF==='Mind'||UPK[IT[p.n][0]][0]===UF),p=PCS[USEL],kind=IT[p.n][0],lv=UPL[p.k],c=upCost(kind,lv),eff=UPK[kind][1],ok=c&&MHAVE[c.m]>=c.a
 return `<div class="filters">${cats.map(x=>`<span class="${x===UF?'on':''}" data-uf="${x}">${x}</span>`).join('')}</div><div class="mh2"><div class="mlist">${L.map(([x,i])=>`<button class="mrow ${i===USEL?'on':''}" data-usel="${i}"><img src="${ITI(x.n)}" alt=""><span><b>${x.n}${x.c>1?' · '+x.i+'.':''}</b><small>${UPL[x.k]} / ${UMAX}. fok · +${UPL[x.k]}% ${UPK[IT[x.n][0]][1]}</small></span><i>${UPL[x.k]>=UMAX?'max':''}</i></button>`).join('')}</div>
 <div class="mdet" style="--tc:var(--t${IT[p.n][1]})"><div class="mtop"><div class="mpic">${v3('up-'+p.n,ITG(p.n),`<img src="${ITI(p.n)}" alt="">`)}</div><div><h3>${p.n}${p.c>1?' · '+p.i+'. darab':''}</h3><p>Minden fok +1% ${eff}, legfeljebb ${UMAX}. fokig. A fejlesztés ezen a darabon marad, akkor is, ha átteszed másik hajóra vagy drónba.</p></div></div>
  <div class="upips">${Array.from({length:UMAX},(_,j)=>`<i class="${j<lv?'on':''} ${j===lv?'nx':''} ${j<4?'t1':j<8?'t2':'t3'}"></i>`).join('')}</div>
  <div class="unow"><span>Most<b>+${lv}% ${eff}</b></span>${c?`<span class="uar">→</span><span>Következő fok<b class="ug">+${lv+1}% ${eff}</b></span>`:'<span><b class="ug">Elérte a legmagasabb fokot</b></span>'}</div>
  ${c?`<div class="mkh">A ${lv+1}. fok ára</div><div class="mneed">${(()=>{const h=MHAVE[c.m],g=h>=c.a;return `<div class="mn ${g?'g':'b'}"><img src="${MICO(MAT[c.m][1])}" alt=""><span><b>${MAT[c.m][0]}</b><small>${MAT[c.m][2]}</small></span><em>${fmt(h)} / ${fmt(c.a)}</em><div class="mbar"><i style="width:${Math.min(100,h/c.a*100)}%"></i></div></div>`})()}</div>
  <div class="mfoot"><span>Költség: <b class="mg">${fmt(c.g)} G</b></span><button class="go ${ok?'':'dis'}" data-uup="${USEL}">${ok?'Fejlesztés':'Kevés az anyag'}</button></div>`:''}
  <p class="have">1–4. fok: ${kind==='laser'||kind==='pod'?'Pyronit':'Ferrolit'} · 5–8. fok: Nexalit · 9–16. fok: Solarium. A finomított ércet az Ércraktárban készíted.</p></div></div>`}
function uUp(i){if(window.PD){toast(PD.upgrade(PCS[i],IT[PCS[i].n][0]));return}const p=PCS[i],c=upCost(IT[p.n][0],UPL[p.k]);if(!c)return;if(MHAVE[c.m]<c.a)return toast('Kevés a '+MAT[c.m][0]+': '+c.a+' kell, '+MHAVE[c.m]+' van');MHAVE[c.m]-=c.a;UPL[p.k]++;toast(p.n+' · '+UPL[p.k]+'. fok · +'+UPL[p.k]+'% '+UPK[IT[p.n][0]][1])}
function mBuild(i){if(window.PD){toast(PD.mbuild(RCP[i]));return}const r=RCP[i];if(!rOk(r))return toast(rNo(r)||'Még hiányzik valami: '+Object.entries(r[3]).filter(([k,n])=>MHAVE[k]<n).map(([k,n])=>MAT[k][0]+' '+(n-MHAVE[k])).join(', '));for(const [k,n] of Object.entries(r[3]))MHAVE[k]-=n
 if(r[6]){DRONES.push({t:r[6],lv:1,s:Array(DSLOT[r[6]]).fill(null),n:DT[r[6]][0],uj:1});return toast(r[1]+' elkészült · a Szerelődokk → Drónok fülön szereled fel')}toast(r[1]+' elkészült · a Raktárba került')}
function toast(t){const e=document.getElementById('ptoast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),Math.max(1800,t.length*65))}
const FAC=[{n:'Astra Flotta',l:'A',c:'#71baff'},{n:'Verdán Szövetség',l:'V',c:'#80e9a1'},{n:'Karmazsin Kollektíva',l:'K',c:'#ff746e'},{n:'Obszidián Rend',l:'O',c:'#c9a2ff'}];let fi=0
function setFac(i){fi=i;P.style.setProperty('--fc',FAC[i].c)}
document.addEventListener('click',e=>{if(Date.now()-(window.dragJustEnded||0)<350)return;let t=e.target;if(!t.closest('#p,#plb'))return
 {const z=t.closest('[data-echo]');if(z&&window.ECHO){const [a,id]=z.dataset.echo.split('.'),y=P.querySelector('.content')?.scrollTop||0;toast(ECHO[a](id));render();const c=P.querySelector('.content');if(c)c.scrollTop=y;return}}
 {const z=t.closest('[data-v3]');if(z)return v3set(z)}
 {const f=t.closest('[data-fac]');
 if(t.closest('[data-ddes]')){DDES=true;dsel=null;pick=null;choice=null;return render()}
 if(t.closest('[data-kact]')){const [m,i]=t.closest('[data-kact]').dataset.kact.split('.').map(Number);if(window.PD)pdDesign(m,i);KON[m]=i;return render()}
 if(t.closest('[data-koff]')){const m=+t.closest('[data-koff]').dataset.koff;if(window.PD)pdDesign(m,-1);KON[m]=-1;return render()}
 if(t.closest('[data-ks]')){KS=+t.closest('[data-ks]').dataset.ks;return render()}
 {const z=t.closest('[data-ki]');if(z){KSEL[KS]=KSEL[KS]===+z.dataset.ki?-1:+z.dataset.ki;return render()}} // még egy kattintás: a kijelölés megszűnik
 if(t.closest('[data-kon]')){if(window.PD)pdDesign(KS,KON[KS]===KSEL[KS]?-1:KSEL[KS]);KON[KS]=KON[KS]===KSEL[KS]?-1:KSEL[KS];return render()}
if(f){setFac(+f.dataset.fac);return}}
 {const g=t.closest('[data-bgm]');if(g){const D=document.documentElement.style,V=g.dataset.bgm==='1'?['#262a30','#2d3239','#353b43','#414852','#5c646e','#858d97']:['#0b0e13','#0f1319','#141a22','#18202a','#4a525c','#6a737e'];['--n0','--n1','--n2','--n3','--nb','--nb2'].forEach((n,i)=>D.setProperty(n,V[i]));document.querySelectorAll('[data-bgm]').forEach(b=>b.classList.toggle('on',b===g));if(cur)render();return}}
 {const k=t.closest('[data-k]');if(k){document.documentElement.style.setProperty('--k',k.dataset.k);document.documentElement.style.setProperty('--kb',k.dataset.k==='1'?1:0);document.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b===k));if(cur)render();return}}
 const m=t.closest('#menu .mh');if(m){cur=cur===m.dataset.f?null:m.dataset.f;sel=-1;sub=0;pick=choice=null;zoom=null;filt='Mind';BM='v';KSEL=[-1,-1,-1];return render()}
 const ib=t.closest('[data-ib]');if(ib){const x=flat[+ib.dataset.ib];const [n,ic,tt,have,pp,k,d]=x;document.getElementById('plb').innerHTML=`<div class="lbx" style="--tc:var(--t${x.col||tt})"><button class="x lbc" title="Bezárás (Esc)" aria-label="Bezárás">✕</button><div class="slot huge">${x.img?`<img class="iimg${V3UP.test(x.img)?" jobb":""}" src="${x.img}" alt="">`:x.svg||`<svg viewBox="0 0 40 40">${ico[ic]}</svg>`}</div><span class="tier" style="position:static">${x.nt?"":T[tt-1]+". fokozat · "}${k}</span><h3>${n}</h3><p class="have">Van: <b>${fmt(have)}</b></p>${LBROWS(d)}</div>`;document.getElementById('plb').classList.add('on');return}
 if(t.closest('#plb')){if(!t.closest('.lbc')&&t.closest('.lbx'))return;document.getElementById('plb').classList.remove('on');return}
 if(t.dataset.go){cur=t.dataset.go;sub=0;pick=choice=null;return render()}
 {const z=t.closest('[data-form]');if(z&&window.PD){toast(PD.setForm(z.dataset.form));return render()}if(z){FORM=z.dataset.form;toast('Alakzat: '+FORMS.find(f=>f[0]===FORM)[1]);return render()}}
 {const z=t.closest('[data-msel]');if(z){MSEL=+z.dataset.msel;return render()}}
 {const z=t.closest('[data-mf]');if(z&&cur==='muhely'){MF=z.dataset.mf;return render()}}
 {const z=t.closest('[data-usel]');if(z){USEL=+z.dataset.usel;return render()}}
 {const z=t.closest('[data-uf]');if(z){UF=z.dataset.uf;return render()}}
 {const z=t.closest('[data-uup]');if(z){uUp(+z.dataset.uup);return render()}}
 {const z=t.closest('[data-mbuild]');if(z){mBuild(+z.dataset.mbuild);return render()}}
 {const z=t.closest('[data-alt]');if(z){const x=flat[sel],a=x&&x.alt&&x.alt[+z.dataset.alt];if(a&&a.run){a.run();toast('Megvetted: '+x[0])}return render()}}
 {const z=t.closest('[data-cbuy]');if(z&&window.PD){const i=+z.dataset.cbuy,r=PD.quickBuy(flat[i]);sel=i;render();if(r){toast(r);document.querySelector(`#p .card[data-i="${i}"]`)?.classList.add('vett')}return}}
 {const z=t.closest('[data-buydr]');if(z){buyDrone(z.dataset.buydr);return render()}}
 {const z=t.closest('[data-dstore]');if(z&&window.PD){const r=PD.dstore(+z.dataset.dstore);if(r)toast(r);dsel=null;pick=choice=null;return render()}}
 {const z=t.closest('[data-dspare]');if(z&&window.PD){const s=+z.dataset.dspare,r=dsel!==null?PD.dswap(dsel,s):DEMPTY!==null||DRONES.length<10&&!DRONES.length?PD.dmount(s,DEMPTY??0):'Előbb kattints a cserélendő drónra, vagy húzd rá ezt a képen';if(r)toast(r);DEMPTY=null;pick=choice=null;return render()}}
 {const z=t.closest('[data-dempty]');if(z){DDES=false;dsel=null;DEMPTY=+z.dataset.dempty;pick=choice=null;return render()}}
 {const z=t.closest('[data-own]');if(z){DRONES=dclone(DRONES0.slice(0,+z.dataset.own));dsel=DEMPTY=null;pick=choice=null;return render()}}
 {const z=t.closest('[data-dsel]');if(z){DDES=false;DEMPTY=null;dsel=z.dataset.dsel===''?null:+z.dataset.dsel;if(pick&&pick.startsWith('dr.')&&+pick.split('.')[1]!==dsel)pick=null;choice=null;return render()}}
 {const z=t.closest('[data-mlv]');if(z){MLV=+z.dataset.mlv;return render()}}
 if(t.dataset.all){const up=t.dataset.all==='fel',ks=zoom?[zoom]:Object.keys(SLOTS);pick=choice=null
  if(window.PD){toast(PD.fitAll(DS==='m'?'mindenseg':DSK,cfg,ks,up));return render()}
  let n=0;for(const k of ks)CFG[cfg][k].forEach((f,i,A)=>{if(up){if(f)return;const x=Object.keys(STASH).filter(y=>STASH[y]>0&&IT[y]?.[0]===k).sort((a,b)=>IT[b][1]-IT[a][1])[0];if(x){A[i]=x;STASH[x]--;n++}}else if(f){STASH[f]=(STASH[f]||0)+1;A[i]=null;n++}})
  toast(n+' hely '+(up?'feltöltve':'kiürítve'));return render()}
 if(cur==='dokk'&&sub===2&&konfKatt(t))return render()
 {const z=t.closest('[data-zoom]');if(z){zoom=z.dataset.zoom||null;if(pick&&pick.split('.')[0]!==zoom)pick=null;choice=null;return render()}}
 if(t.dataset.dv){DV=+t.dataset.dv;return render()}
 {const z=t.closest('[data-cment],[data-ment]');if(z){const i=z.dataset.cment;if(i===undefined||+i===cfg){toast(window.PD?PD.confSave():(MENT[cfg]=JSON.stringify(CFG[cfg]),(cfg+1)+'. konfig elmentve'));return render()}t=z.previousElementSibling}}
 if(t.dataset.cfg){cfg=+t.dataset.cfg;if(window.PD){PD.pickCfg(cfg);cfg=PD.cfg()}pick=choice=null;return render()}
 const pk=t.closest('[data-pk]');if(pk){pick=pick===pk.dataset.pk?null:pk.dataset.pk;if(pick&&!pick.startsWith('dr.'))zoom=pick.split('.')[0];if(pick&&pick.startsWith('dr.'))dsel=+pick.split('.')[1];const pa=pick?.split('.')[0],cy=choice&&IT[choice]?.[0];if(!(pick&&cy&&(pa===cy||pa==='dr'&&['laser','shield','drive'].includes(cy))))choice=null;return render()}
 const put=t.closest('[data-put]');if(put){fitTo(put.dataset.put,choice);pick=choice=null;return render()}
 const ch=t.closest('[data-ch]');if(ch){choice=choice===ch.dataset.ch?null:ch.dataset.ch;return render()}
 if((t.dataset.un||t.dataset.fit)&&window.PD&&pick&&pick.startsWith('dr.')){const [,b,c]=pick.split('.'),r=t.dataset.fit?PD.dfit(+b,+c,choice):PD.dunfit(+b,+c);if(r)toast(r);pick=choice=null;return render()}
 if((t.dataset.un||t.dataset.fit)&&window.PD&&pick&&!pick.startsWith('dr.')){const [a,b]=pick.split('.'),r=t.dataset.fit?PD.fit(DS==='m'?'mindenseg':DSK,cfg,a,+b,choice):PD.unfit(DS==='m'?'mindenseg':DSK,cfg,a,+b);if(r)toast(r);pick=choice=null;return render()}
 if(t.dataset.un||t.dataset.fit){const [a,b,c]=pick.split('.'),get=()=>a==='dr'?DRONES[+b].s[+c]:CFG[cfg][a][+b],set=v=>{if(a==='dr')DRONES[+b].s[+c]=v;else CFG[cfg][a][+b]=v}
  const old=get();if(old)STASH[old]=(STASH[old]||0)+1
  if(t.dataset.fit){set(choice);STASH[choice]--;toast((old?'Csere: '+old+' → ':'Felszerelve: ')+choice)}else{set(null);toast('Leszerelve: '+old)}
  pick=choice=null;return render()}
 if(pick&&!t.closest('.stash,.flist,.sq')&&!t.dataset.s){pick=choice=null;return render()}
 if(t.dataset.s){sub=+t.dataset.s;pick=choice=null;zoom=null;dsel=null;sel=-1;filt='Mind';return render()}
 if(t.closest('.qset'))return toast('Gyorssáv beállítása – innen nyílik, nem a menüből')
 if(t.closest('.qskill'))return toast('Gravitációs horgony (Q): a célpont 3 mp-re megdermed, utána a hajód lőtávon belül követi · 30 mp újratöltés')
 if(t.closest('.qpage')){const b=t.closest('.qpage');b.textContent=b.textContent==='1/2'?'2/2':'1/2';return toast('Gyorssáv: '+b.textContent[0]+'. lap')}
 if(t.closest('.qcam'))return toast('Kamera a hajóra')
 if(t.closest('.qcfg')){const b=t.closest('.qcfg');b.textContent=b.textContent[0]==='1'?'2 ▾':'1 ▾';return toast('Konfiguráció: '+b.textContent[0])}
 if(t.closest('.gear'))return toast('Beállítások · ide kerül a Teszt is (kiadás előtt kikerül)')
 if(t.closest('.x')){cur=null;return render()}
 if(t.matches('.filters span')){filt=t.textContent;sel=-1;return render()}
 {const z=t.closest('.go.lockb');if(z){z.classList.remove('hit');void z.offsetWidth;z.classList.add('hit');return}}
 if(t.dataset.d){const i=t.parentNode.querySelector('input');i.value=Math.max(1,(+i.value||1)+(+t.dataset.d));return}
 if(t.dataset.a){const c=t.closest('.card'),x=c?flat[+c.dataset.i]:flat[sel];if(window.PD&&x&&x.ship){const r=PD.shipAct(t.dataset.a,x);if(r)toast(r);render();const j=flat.findIndex(y=>y&&y.ship&&y.k===x.k);if(j>=0&&j!==sel){sel=j;render()}return}return toast(t.dataset.a==='valt'?'Beüzemelve: '+x.n:'Megvetted: '+x.n)}
 if(t.dataset.sell&&window.PD&&flat[sel]&&flat[sel].sell){const x=flat[sel],q=+(t.closest('.detail')?.querySelector('.qty input')?.value||1);PD.sellCard(x,q);render();if(flat[sel]?.[0]!==x[0]){sel=-1;render()}return}
 if(t.matches('.go')&&!t.dataset.prem&&window.PD&&flat[sel]&&flat[sel].run){const q=+(t.closest('.detail')?.querySelector('.qty input')?.value||1);PD.runCard(flat[sel],q);return render()}
 if(t.matches('.go')&&!t.dataset.prem){return toast('Megvetted: '+t.closest('.detail').querySelector('input').value+' × '+flat[sel][0])}
 if(t.dataset.prem){toast(PD.ftBuy(t.dataset.ftl||'',t.dataset.prem));return render()};
 {const d=t.closest('.dsc'),dq=d&&d.querySelector('.price.lock');if(dq){dq.classList.remove('hit');void dq.offsetWidth;dq.classList.add('hit')}}
 {const z=t.closest('.card');if(z&&z.querySelector('.price.lock')){const i=z.dataset.i;setTimeout(()=>{const q=document.querySelector('.card[data-i="'+i+'"] .price.lock');if(q){q.classList.remove('hit');void q.offsetWidth;q.classList.add('hit')}},0)}}
  {const z=t.closest('[data-bm]');if(z){BM=z.dataset.bm;filt='Mind';sel=-1;return render()}}
  {const z=t.closest('[data-bf]');if(z){filt=z.dataset.bf;sel=-1;return render()}}
 const c=t.closest('.card');if(c){sel=+c.dataset.i;render();if(c.classList.contains('ship')){const h=document.querySelector('#p .hero');if(h&&getComputedStyle(h).position!=='sticky')setTimeout(()=>document.querySelector('#p .hero')?.scrollIntoView({block:'start'}),60)}return}
 if(KSEL[KS]>=0&&document.querySelector('.kn')&&!t.closest('.kprev')){KSEL[KS]=-1;render()} // máshova kattintva megszűnik a design kijelölése
 if(sel>=0&&!(cur==='hangar'&&sub===0)&&!t.closest('.detail,.hero,.hinfo')){sel=-1;render()}})
addEventListener('keydown',e=>{const lb=document.getElementById('plb');if(e.key==='Escape'&&lb.classList.contains('on')){lb.classList.remove('on');return}if(e.key==='Escape'&&cur){cur=null;render()}})
const h=location.hash.slice(1);if(MENU.some(x=>x[0]===h)){cur=h;render()}
addEventListener('resize',()=>{if(cur==='dokk'&&sub===1){window.BAYA=0;render()}})

document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.chg)return;if(t.dataset.chg==='mlv')MLV=+t.value;render()})
document.addEventListener('click',e=>{const t=e.target.closest('[data-clk]');if(!t)return;if(t.dataset.clk==='mopg')MOPG++;if(t.dataset.clk==='mopl')MOPL++;render()},true)
window.proto={open(f,s=0){PDinit=0;if(typeof profile!=='undefined')setFac(profile.faction|0);cur=f;sel=-1;sub=s;pick=choice=null;zoom=null;filt='Mind';BM='v';KSEL=[-1,-1,-1];render()},close(){cur=null;render()},get cur(){return cur},render}
})();
