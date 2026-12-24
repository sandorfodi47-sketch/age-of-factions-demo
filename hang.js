// Játékhangok (Sanyi 2026-12-24): felvett hangok a hangok/ mappából (hangok/lista.js), választani a hangvalaszto.html lapon lehet.
// Amíg egy fájl nem töltődött be, a lenti, böngésző által előállított hang szól helyette.
// snd('lezer', egység): a név a soundBank egyik hangja; ha egységet is kap, a távoli halkabb, és balról vagy jobbról szól.
const sndNoise = new WeakMap();
function sndNoiseOf(ctx) { let b = sndNoise.get(ctx); if (!b) { b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; sndNoise.set(ctx, b); } return b; }
// egy hangszín: hullám, kezdő és záró frekvencia, hossz, hangerő, késés
function sndTone(c, wave, from, to, len, vol, at = 0, attack = .004) {
  const o = c.ctx.createOscillator(), g = c.ctx.createGain(), t = c.t + at; o.type = wave;
  o.frequency.setValueAtTime(from * c.pitch, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to * c.pitch), t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(len, attack + .01));
  o.connect(g).connect(c.out); o.start(t); o.stop(t + len + .03);
}
// zaj: szűrő fajtája, kezdő és záró frekvencia, élesség
function sndHiss(c, filter, from, to, q, len, vol, at = 0, attack = .004) {
  const s = c.ctx.createBufferSource(), f = c.ctx.createBiquadFilter(), g = c.ctx.createGain(), t = c.t + at; s.buffer = sndNoiseOf(c.ctx); s.loop = true; f.type = filter; f.Q.value = q;
  f.frequency.setValueAtTime(from * c.pitch, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, to * c.pitch), t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(len, attack + .01));
  s.connect(f).connect(g).connect(c.out); s.start(t, Math.random() * .5); s.stop(t + len + .03);
}
const sndNotes = (c, wave, notes, step, len, vol) => notes.forEach((n, i) => sndTone(c, wave, n, n, len, vol, i * step));
// név: [legrövidebb szünet két ugyanilyen közt (mp), hangmagasság-szórás, hang]
const soundBank = {
  // fegyverek
  lezer:[.05, .05, c => { sndTone(c, 'sawtooth', 1500, 260, .13, .16); sndTone(c, 'square', 760, 160, .09, .07); }],
  gyogy:[.08, .03, c => { sndTone(c, 'sine', 520, 1040, .22, .2); }],
  raketa:[.09, .08, c => { sndHiss(c, 'bandpass', 500, 2400, .8, .45, .4, 0, .03); sndTone(c, 'sawtooth', 170, 60, .3, .13); }],
  akna:[.1, .04, c => { sndTone(c, 'sine', 330, 160, .14, .3); sndTone(c, 'square', 1200, 1200, .04, .05, .12); }],
  // találatok
  pajzs:[.06, .08, c => { sndTone(c, 'sine', 1250, 620, .2, .2); sndTone(c, 'sine', 1880, 930, .15, .09); sndHiss(c, 'highpass', 3500, 5000, .7, .08, .07); }],
  pancel:[.06, .1, c => { sndTone(c, 'square', 410, 330, .1, .1); sndTone(c, 'triangle', 1130, 1040, .22, .16); sndTone(c, 'triangle', 1740, 1660, .14, .08); sndHiss(c, 'bandpass', 2600, 900, 2, .06, .28); }],
  test:[.06, .1, c => { sndTone(c, 'sine', 170, 55, .2, .5); sndHiss(c, 'lowpass', 1300, 250, .7, .17, .4); }],
  pajzsle:[1.5, 0, c => { sndTone(c, 'sawtooth', 900, 90, .55, .15); sndHiss(c, 'highpass', 5000, 900, .7, .4, .13); }],
  veszely:[3.5, 0, c => { for (let i = 0; i < 3; i++) sndTone(c, 'square', 660, 520, .13, .1, i * .2); }],
  // robbanások
  robban:[.07, .15, c => { sndHiss(c, 'lowpass', 2200, 90, .7, .55, .7); sndTone(c, 'sine', 140, 34, .4, .5); }],
  nagyrobban:[.15, .08, c => { sndHiss(c, 'lowpass', 3000, 50, .7, 1.3, .8); sndTone(c, 'sine', 110, 24, .95, .65); sndHiss(c, 'bandpass', 900, 200, 1, .5, .3, .16); }],
  felszall:[.2, .1, c => sndTone(c, 'sine', 500, 1700, .8, .06)],
  tuzijatek:[.2, .15, c => { sndTone(c, 'sine', 500, 1700, .4, .1); for (let i = 0; i < 5; i++) sndHiss(c, 'highpass', 3000, 5000, 1, .08, .18, .42 + i * .07); }],
  // begyűjtés
  erc:[.06, .06, c => { sndTone(c, 'triangle', 700, 700, .07, .2); sndTone(c, 'triangle', 1050, 1050, .13, .2, .055); }],
  liderc:[.06, .08, c => { sndTone(c, 'sine', 900, 1500, .28, .17, 0, .03); sndTone(c, 'sine', 1350, 2250, .24, .07, .05, .03); }],
  lada:[.12, .02, c => { sndHiss(c, 'bandpass', 700, 1500, 1.2, .1, .2); sndNotes(c, 'triangle', [523, 659, 784, 1047], .065, .2, .18); }],
  kincs:[.2, 0, c => { sndNotes(c, 'triangle', [523, 659, 784, 1047, 1319, 1568], .085, .34, .18); sndHiss(c, 'highpass', 6000, 9000, .7, .6, .05, .2, .1); }],
  // hajó
  javit:[.3, .03, c => { sndTone(c, 'sine', 420, 840, .3, .2); sndTone(c, 'sine', 630, 1260, .32, .13, .12); }],
  hajtomu:[.5, .04, c => { sndHiss(c, 'bandpass', 250, 1300, .7, .7, .4, 0, .1); sndTone(c, 'sawtooth', 65, 150, .6, .11, 0, .08); }],
  kepesseg:[.3, .02, c => { sndTone(c, 'sawtooth', 220, 880, .3, .1); sndTone(c, 'sine', 440, 1320, .4, .2, .05); }],
  impulzus:[.3, 0, c => { sndTone(c, 'sine', 1700, 45, .65, .32); sndHiss(c, 'bandpass', 3500, 300, 3, .5, .28); }],
  kapu:[1, 0, c => { sndTone(c, 'sine', 90, 420, 2.7, .2, 0, .5); sndTone(c, 'triangle', 135, 640, 2.7, .1, 0, .7); sndHiss(c, 'bandpass', 250, 2300, 2, 2.7, .2, 0, 1); }],
  ugras:[1, 0, c => { sndHiss(c, 'lowpass', 6500, 90, .7, 1, .55); sndTone(c, 'sine', 800, 55, .8, .32); }],
  vereseg:[1, 0, c => { soundBank.nagyrobban[2](c); [392, 330, 262, 196].forEach((n, i) => sndTone(c, 'triangle', n, n * .97, .42, .16, .45 + i * .24)); }],
  // haladás, felület
  szint:[.5, 0, c => { sndNotes(c, 'triangle', [523, 659, 784], .1, .22, .18); [1047, 1319, 1568].forEach(n => sndTone(c, 'triangle', n, n, .75, .12, .3, .02)); }],
  katt:[.04, .02, c => { sndTone(c, 'sine', 950, 700, .035, .11); }]
};
// szörnyek támadásai (Sanyi 2026-12-25): minden fajtának állandó hangja van
Object.assign(soundBank, {
  kopes:[.08, .1, c => { sndHiss(c, 'lowpass', 1400, 300, 1.4, .13, .3); sndTone(c, 'sine', 300, 95, .17, .26); }],
  hanghullam:[.12, .05, c => { sndTone(c, 'sine', 190, 330, .34, .24, 0, .04); sndTone(c, 'sine', 285, 480, .3, .11, .03, .04); }],
  szilank:[.08, .08, c => { sndTone(c, 'triangle', 2100, 1250, .13, .13); sndHiss(c, 'highpass', 5000, 7000, .8, .08, .1); }],
  golyo:[.08, .06, c => { sndTone(c, 'square', 210, 520, .13, .08); sndTone(c, 'sine', 620, 240, .2, .17, .04); }],
  tuz:[.08, .08, c => { sndHiss(c, 'bandpass', 900, 260, .8, .28, .38, 0, .02); sndTone(c, 'sine', 150, 70, .2, .18); }]
});
for (const n of ['lezer1', 'lezer2', 'lezer3', 'lezer4', 'lezer6', 'szivo', 'pvp', 'szorny']) soundBank[n] = [.05, .02, soundBank.lezer[2]]; // cellánként külön hang (Sanyi: az 1–4. lézerhang)
const sound = {ctx:null, out:null, last:{}, voices:0, samples:{}};
function sndLoadAll() { for (const name of Object.keys(soundFiles)) { const file = soundPicked(name); soundLoad(sound.ctx, file).then(x => { if (soundPicked(name) === file) sound.samples[name] = x; }).catch(e => console.warn('Hang', file, e)); } }
addEventListener('storage', e => { if (e.key === 'aof-hangok' && sound.ctx) sndLoadAll(); }); // a választólapon tett változás rögtön él
const sndVolume = () => hudSettings.sound === false ? 0 : (hudSettings.volume ?? 60) / 100;
function sndSetVolume() { if (sound.out) sound.out.gain.setTargetAtTime(1.8 * sndVolume() ** 1.5, sound.ctx.currentTime, .02); }
function sndWake() { // a böngésző csak kattintás vagy billentyű után enged hangot
  if (!sound.ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return;
    sound.ctx = new Audio(); const limit = sound.ctx.createDynamicsCompressor(); limit.threshold.value = -16; limit.ratio.value = 6; limit.attack.value = .002; limit.release.value = .15;
    sound.out = sound.ctx.createGain(); sound.out.gain.value = 1.8 * sndVolume() ** 1.5; sound.out.connect(limit).connect(sound.ctx.destination); sndLoadAll();
  }
  if (sound.ctx.state === 'suspended') sound.ctx.resume().catch(() => {});
}
for (const type of ['pointerdown', 'keydown']) addEventListener(type, sndWake, {capture:true, passive:true});
function snd(name, unit, pitch = 1, volume = 1) {
  const s = soundBank[name], ctx = sound.ctx; if (!s || !ctx || ctx.state !== 'running' || document.hidden || robotCatch || !sndVolume()) return;
  const now = ctx.currentTime; const own = !unit || unit === player, key = own ? name : name + '*'; if (now - (sound.last[key] ?? -9) < (own ? s[0] : Math.max(.07, s[0])) || sound.voices >= (own ? 28 : 18)) return; // mások hangja nem nyomja el a tiédet
  let pan = 0, far = 1;
  if (unit && unit !== player && player) { const d = Math.hypot(unit.x - player.x, unit.y - player.y); far = Math.max(0, 1 - d / 950) ** 1.6; if (far < .02) return; pan = clamp((unit.x - player.x) / 700, -.8, .8); }
  sound.last[key] = now; sound.voices++; setTimeout(() => sound.voices--, 700);
  const g = ctx.createGain(); g.gain.value = far * volume; let out = g;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(sound.out);
  setTimeout(() => out.disconnect(), 4000);
  const high = pitch * (1 + (Math.random() * 2 - 1) * s[1]);
  if (sound.samples[name]) soundPlay(ctx, g, name, sound.samples[name], high); else s[2]({ctx, out:g, t:now + .002, pitch:high});
}
// Hajtómű menet közben (Sanyi 2026-12-24): lágy, folyamatos hang, amíg a hajó halad; megálláskor elhalkul
const engine = {sample:null, src:null, gain:null, x:0, y:0, at:0, speed:0};
function engineLoop(ctx, b) { // varratmentes ismétlés: a vége átúszik az elejébe
  const mix = Math.floor(b.sampleRate * .5), from = Math.floor(b.sampleRate * .05), n = b.length - mix - from * 2; if (n < mix) return b;
  const o = ctx.createBuffer(b.numberOfChannels, n, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c), w = o.getChannelData(c); for (let i = 0; i < n; i++) { const k = i < mix ? i / mix : 1; w[i] = d[from + i] * Math.sin(k * Math.PI / 2) + (k < 1 ? d[from + n + i] * Math.cos(k * Math.PI / 2) : 0); } }
  return o;
}
function sndEngine(now) { // képkockánként; a hajó tényleges elmozdulásából számol, így szünetben és nyitott ablaknál is elhallgat
  const ctx = sound.ctx; if (!ctx || ctx.state !== 'running') return;
  const dt = (now - engine.at) / 1000; if (dt < .012) return; engine.at = now;
  const step = player ? Math.hypot(player.x - engine.x, player.y - engine.y) : 0; if (player) { engine.x = player.x; engine.y = player.y; }
  const speed = step < 200 && dt < 1.5 ? step / dt : 0; engine.speed += (speed - engine.speed) * Math.min(1, dt * 9); // kapuugrás nem számít haladásnak
  const s = sound.samples.motor; if (!s) return;
  if (engine.sample !== s) { // első indulás, vagy másik hang a választólapról
    if (engine.src) { engine.gain.gain.setTargetAtTime(0, ctx.currentTime, .05); engine.src.stop(ctx.currentTime + .4); }
    engine.sample = s; engine.src = ctx.createBufferSource(); engine.gain = ctx.createGain(); engine.gain.gain.value = 0; engine.src.buffer = engineLoop(ctx, s.buffer); engine.src.loop = true; engine.src.connect(engine.gain).connect(sound.out); engine.src.start();
  }
  const go = mode === 'play' && !robotCatch && player?.hp > 0 && engine.speed > 14, t = ctx.currentTime;
  engine.gain.gain.setTargetAtTime(go ? s.gain * soundFiles.motor.ero * soundLevel('motor') : 0, t, go ? .22 : .16);
  engine.src.playbackRate.setTargetAtTime(.88 + .2 * Math.min(1, engine.speed / 320), t, .25); // gyorsabban kicsit magasabb
}
document.addEventListener('visibilitychange', () => { if (document.hidden && engine.gain) engine.gain.gain.setTargetAtTime(0, sound.ctx.currentTime, .1); });
// Hány mp-re van a hang elejétől a legnagyobb durranás: a tűzijáték villanása ehhez igazodik
function sndPeak(name) {
  const s = sound.samples[name]; if (!s) return 0; if (s.peak !== undefined) return s.peak;
  const d = s.buffer.getChannelData(0), n = Math.round(s.buffer.sampleRate * .05); let best = 0, at = 0;
  for (let i = Math.round(s.start * s.buffer.sampleRate); i < d.length; i += n) { let e = 0; for (let j = i; j < Math.min(d.length, i + n); j++) e += d[j] * d[j]; if (e > best) { best = e; at = i; } }
  return s.peak = Math.max(0, at / s.buffer.sampleRate - s.start);
}
const sndAmmo = {laser:['lezer1'], pulse:['lezer2'], x3:['lezer3'], x4:['lezer4'], x6:['lezer6'], ion:['szivo'], pvp:['pvp'], xa:['szorny']}; // cella: melyik lézerhang, milyen magasságon
function sndLaser(ammo) { const [n, pitch] = sndAmmo[ammo] || ['lezer1']; snd(n, null, pitch); }
function sndPickup(d) { snd(d.chest || d.event ? 'kincs' : d.bonus || d.box || d.hunter ? 'lada' : d.wisp ? 'liderc' : 'lada', d); }
function sndFoeHit(u, mine, damage) { if (damage < .5) return; /* a folyamatos égetés ne kattogjon */ const on = shieldUp(u) ? 'pajzs' : u.armor > 0 ? 'pancel' : ''; if (on) snd(on, u, 1.15, mine ? .55 : .3); } // a hajótestnél elég a lézer hangja (Sanyi)
document.addEventListener('click', e => { if (e.target.closest?.('button,select,[role="button"],[role="tab"]')) snd('katt'); });
addEventListener('load', () => { // Beállítások: némítás és hangerő
  const box = $('set-sound'), bar = $('set-volume'); box.checked = hudSettings.sound !== false; bar.value = hudSettings.volume ?? 60;
  box.addEventListener('change', () => { hudSettings.sound = box.checked; saveHudSettings(); sndSetVolume(); snd('lada'); });
  bar.addEventListener('input', () => { hudSettings.volume = +bar.value; if (+bar.value) { hudSettings.sound = true; box.checked = true; } saveHudSettings(); sndSetVolume(); snd('lada'); });
});
