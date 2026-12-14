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
    }
  ];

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
uniform vec3 uC1,uC2,uC3;
${NOISE}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=px/uRes;
  float va=uRes.x/uRes.y;vec2 t=uv-.5;
  if(va>uNebAspect)t.y*=uNebAspect/va;else t.x*=va/uNebAspect;
  t=t*.86+.5+uCam*.03/uRes;
  vec3 col=vec3(.012,.016,.04);
  if(uNebReady>.5){vec3 n=texture2D(uNeb,vec2(t.x,1.-t.y)).rgb;float l=dot(n,vec3(.3,.5,.2));col+=mix(n,l*uC2*2.,.55)*.6;}
  vec2 q=(px+uCam*.06)/min(uRes.x,uRes.y)*1.6;
  float n1=fbm2(q+vec2(uTime*.006,0.));
  float n2=fbm2(q*1.7-vec2(0.,uTime*.004)+5.2);
  col+=uC1*smoothstep(.35,.85,n1)*.5+uC3*smoothstep(.45,.9,n2)*.4;
  col*=.7+.4*smoothstep(.2,.7,fbm2(q*2.3+11.));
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
        const dpr = Math.min(o.coarse ? 1.25 : 1.5, window.devicePixelRatio || 1);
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
          const [px, py] = place(pl);
          gl.uniform2f(pr.u.uCenter, px, py); gl.uniform1f(pr.u.uRadius, pl.r * minSide);
          gl.uniform1f(pr.u.uExtent, pl.ring ? pl.ring.outer + .05 : 1.3);
          gl.uniform1f(pr.u.uRot, time * pl.speed); gl.uniform1f(pr.u.uTilt, pl.tilt);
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

  window.SpaceBackdrop = {init};
})();
