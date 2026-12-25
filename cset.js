// Cset és emojik (Sanyi 2026-12-24). A csatorna dönti el, ki látja:
// Csapat: a melletted repülő társaknak (csapat.js); amit kérsz, azt meg is értik és megcsinálják (cset-esz.js)
// Környék: a térben, a hajó fölötti buborékban jelenik meg, és csak az látja, aki a közelben van; Frakció: csak a csetablakban, a saját frakciónak; Flotta: ha lesz flotta (klán).
// Valódi többi játékos még nincs (szerver kell hozzá): addig a gépi pilóták felelnek, kész mondatokból.
const chatRange = 760, chatMax = 60, chatLength = 120;
const chatChannels = {kornyek:['Környék', 'Üzenet a közelieknek…'], frakcio:['Frakció', 'Üzenet a frakciódnak…'], csapat:['Csapat', 'Üzenet a csapatnak…'], flotta:['Flotta', '']};
const chatEmojis = ['👋', '👍', '👎', '😀', '😂', '😎', '😡', '😭', '😱', '🤔', '❤️', '🔥', '💀', '💥', '⚔️', '🛡️', '🚀', '🎯', '💰', '💎', '🎁', '🏆', '🆘', '🎄'];
const chatLines = {
  szia:['Szia!', 'Helló!', 'Üdv, pilóta!', 'Hali!'], koszi:['Nincs mit!', 'Szívesen!', 'Bármikor.'], segit:['Tarts ki!', 'Menj közelebb az anyahajóhoz!', 'Kapcsold a pajzsra a cellát!'],
  jo:['Szép volt!', 'Ügyes!', 'Így kell ezt!'], hogy:['Megvagyok, gyűjtögetek.', 'Csendes nap a mai.', 'Tele a raktér, nem panaszkodom.'], egyeb:['Vettem.', 'Rendben.', 'Aha.', 'Majd meglátjuk.', 'Igazad lehet.'],
  ellen:['Ez a mi szektorunk!', 'Jobb, ha elfordulsz.', 'Még találkozunk.', 'Nagy a szád, pilóta.'], grat:['Gratulálok a szintlépéshez, {te}!', 'Szép munka, {te}!', '{te}, erősödsz!'],
  kornyek:['Itt jó sok az érc.', 'Vigyázz, szörnyek jönnek.', 'Láttátok a fényládát?', 'Mindjárt tele a rakterem.', 'Ezt a szektort szeretem.'],
  frakcio:['A(z) {hely} szektorban vagyok, ha kell társ.', 'Valaki jön szörnyekre? {hely}.', 'Ma jól megy a gyűjtés.', 'Új lézerre gyűjtök.', 'Boss előtt töltsetek pajzsot!', 'Aki kezdő: a fényládák ingyen vannak.', '{hely}: itt most nyugalom van.']
};
const chatEmojiBack = {'👋':['👋', '😀'], '❤️':['❤️', '😀'], '😡':['😎', '😂'], '😂':['😂', '😀'], '🆘':['🛡️', '😱'], '🎄':['🎄', '🎁'], '👍':['👍'], '🏆':['👍', '🔥'], '😭':['❤️', '👍'], '💀':['😱', '😎'], '⚔️':['⚔️', '💥']};
const chat = {log:{kornyek:[], frakcio:[], csapat:[], flotta:[]}, on:'kornyek', fresh:{}, bubbles:[], sent:0, level:0, jobs:[]};
const chatPick = list => list[Math.floor(Math.random() * list.length)];
const chatOnlyEmoji = text => /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\s){1,14}$/u.test(text);
const chatNear = () => (targets || []).filter(u => u.aiId !== undefined && u.hp > 0 && distance(u, player) < chatRange);
function chatBubble(unit, text) { chat.bubbles = chat.bubbles.filter(b => b.unit !== unit); chat.bubbles.push({unit, text, big:chatOnlyEmoji(text), at:performance.now(), long:chatOnlyEmoji(text) ? 3500 : 3500 + text.length * 60}); }
function chatAdd(channel, name, faction, text, me = false) {
  const list = chat.log[channel], d = new Date(); list.push({name, faction, text, me, time:String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')}); if (list.length > chatMax) list.shift();
  if (channel !== chat.on || $('chat').classList.contains('shut')) { if (!me) chat.fresh[channel] = true; } chatPaint();
}
// ----- küldés -----
function chatSend(text) {
  text = String(text).replace(/\s+/g, ' ').trim().slice(0, chatLength); if (!text || chat.on === 'flotta') return false;
  if (performance.now() - chat.sent < 700) return false; // ne lehessen elárasztani
  if (chat.on === 'kornyek' && (mode !== 'play' || !(player?.hp > 0))) { notify('A Környék csatornán csak repülés közben lehet beszélni'); return false; }
  chat.sent = performance.now(); chatAdd(chat.on, playerCallsign, profile.faction, text, true);
  if (chat.on === 'kornyek') chatBubble(player, text); chatAnswer(chat.on, text); return true;
}
// ----- a gépi pilóták -----
function chatSay(channel, unit, pilot, text) { // környéken a hajó mondja, frakcióban a pilóta
  if (channel === 'kornyek') { if (!(unit?.hp > 0) || !targets.includes(unit) || distance(unit, player) > chatRange) return; chatBubble(unit, text); chatAdd(channel, aiRoster[unit.aiId]?.name || unit.title, unit.faction, text); }
  else chatAdd(channel, pilot.name, pilot.faction, text);
}
function chatLater(run, from = 1, to = 3) { chat.jobs.push({at:performance.now() + (from + Math.random() * (to - from)) * 1000, run}); }
function chatReply(text, friend) {
  if (chatOnlyEmoji(text)) return chatPick(chatEmojiBack[[...Object.keys(chatEmojiBack)].find(e => text.includes(e))] || ['👍', '😀', '👋']);
  const t = ' ' + text.toLowerCase() + ' '; if (!friend && Math.random() < .6) return chatPick(chatLines.ellen);
  if (/szia|hell[oó]|hali|üdv|csá|jó (napot|estét|reggelt)/.test(t)) return chatPick(chatLines.szia);
  if (/kösz/.test(t)) return chatPick(chatLines.koszi); if (/segít|help|támad/.test(t)) return chatPick(chatLines.segit);
  if (/hogy vagy|mizu|mi újság|mi a helyzet/.test(t)) return chatPick(chatLines.hogy); if (/\bgg\b|ügyes|király|szép volt/.test(t)) return chatPick(chatLines.jo);
  return chatPick(chatLines.egyeb);
}
function chatAnswer(channel, text) {
  if (eszValasz(channel, text) || hudSettings.botChat === false) return;
  if (channel === 'kornyek') { const near = chatNear().sort((a, b) => distance(a, player) - distance(b, player)).slice(0, 3); near.forEach((u, i) => { if (!i || Math.random() < .4) chatLater(() => chatSay(channel, u, null, chatReply(text, u.faction === profile.faction)), 1 + i, 2.6 + i); }); }
  else { const mates = (aiRoster || []).filter(p => p.faction === profile.faction); if (mates.length && Math.random() < .8) chatLater(() => chatSay(channel, null, chatPick(mates), chatReply(text, true)), 1.5, 5); }
}
setInterval(() => {
  if (mode !== 'play' || document.hidden || robotCatch || !player) return; const now = performance.now();
  const due = chat.jobs.filter(j => j.at <= now); chat.jobs = chat.jobs.filter(j => j.at > now); for (const j of due) j.run();
  if (hudSettings.botChat === false || !aiRoster) return;
  const mates = aiRoster.filter(p => p.faction === profile.faction), level = pilotLevel();
  if (chat.level && level > chat.level && mates.length) chatLater(() => chatSay('frakcio', null, chatPick(mates), chatPick(chatLines.grat).replace('{te}', playerCallsign))); chat.level = level;
  if (Math.random() < 1 / 50) { const near = chatNear(); if (near.length) { const u = chatPick(near); chatSay('kornyek', u, null, u.combatTarget === player ? chatPick(['😡', '⚔️', '😎', '💥']) : Math.random() < .65 ? chatPick(['👋', '😀', '😎', '💎', '💰', '🚀', '🤔']) : u.faction === profile.faction ? chatPick(chatLines.kornyek) : chatPick(chatLines.ellen)); } }
  if (Math.random() < 1 / 75 && mates.length) { const p = chatPick(mates), place = maps[p.sector]?.name; let line = chatPick(chatLines.frakcio); if (line.includes('{hely}')) line = place ? line.replace('A(z) {hely}', (/^[aáeéiíoóöőuúüű]/i.test(place) ? 'Az ' : 'A ') + place).replace('{hely}', place) : 'Ma jól megy a gyűjtés.'; chatSay('frakcio', null, p, line); }
}, 1000);
// ----- buborékok a hajók fölött (a játéktér rajzolása hívja, játéktéri koordinátában) -----
function chatDraw(g) {
  if (!chat.bubbles.length) return; const now = performance.now(), k = 1 / camera.scale;
  chat.bubbles = chat.bubbles.filter(b => now - b.at < b.long && b.unit.hp > 0 && (b.unit === player || targets.includes(b.unit)));
  for (const b of chat.bubbles) {
    const age = now - b.at, rise = Math.min(1, age / 160); g.save(); g.globalAlpha = Math.min(rise, (b.long - age) / 400);
    g.translate(b.unit.x, b.unit.y - Math.max(30, shieldRadius(b.unit), hullReach(b.unit, -1)) - 10 * k); g.scale(k * (.7 + .3 * rise), k * (.7 + .3 * rise)); g.textAlign = 'center'; g.textBaseline = 'middle';
    const own = b.unit === player, edge = factions[b.unit.faction ?? profile.faction]?.color || '#fff';
    if (!b.lines) { g.font = '600 15px "Segoe UI",system-ui,sans-serif'; b.lines = []; if (b.big) b.lines.push(b.text); else { let line = ''; for (let word of b.text.split(' ')) { while (g.measureText(word).width > 210) { let n = word.length; while (n > 1 && g.measureText(word.slice(0, n)).width > 210) n--; if (line) { b.lines.push(line); line = ''; } b.lines.push(word.slice(0, n)); word = word.slice(n); } const next = line ? line + ' ' + word : word; if (g.measureText(next).width > 210) { b.lines.push(line); line = word; } else line = next; } if (line) b.lines.push(line); } }
    g.font = b.big ? '30px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif' : '600 15px "Segoe UI",system-ui,sans-serif';
    const lh = b.big ? 38 : 20, w = Math.max(...b.lines.map(l => g.measureText(l).width)) + (b.big ? 16 : 22), h = b.lines.length * lh + 10;
    g.beginPath(); g.roundRect(-w / 2, -h - 8, w, h, 8); g.moveTo(-7, -8); g.lineTo(0, 0); g.lineTo(7, -8); g.fillStyle = own ? '#17304df0' : '#0b1626f0'; g.fill();
    g.beginPath(); g.roundRect(-w / 2, -h - 8, w, h, 8); g.lineWidth = 1.5; g.strokeStyle = edge; g.stroke();
    g.fillStyle = '#ffffff'; b.lines.forEach((l, i) => g.fillText(l, 0, -h - 8 + 5 + lh * (i + .5) + (b.big ? 2 : 0))); g.restore();
  }
}
// ----- ablak -----
{
  const n = document.createElement('section'); n.id = 'chat'; n.setAttribute('aria-label', 'Cset');
  n.innerHTML = '<button type="button" class="open" title="Cset (Enter)">💬 <span>Cset</span><i hidden></i></button><div class="box"><nav role="tablist"></nav><div class="log" role="log" aria-live="off" tabindex="0"></div><div class="tray" hidden></div><form><button type="button" class="emo" title="Emojik" aria-label="Emojik" aria-expanded="false">😀</button><input type="text" maxlength="' + chatLength + '" autocomplete="off" aria-label="Üzenet"><button type="submit">Küld</button></form></div>';
  document.querySelector('main').append(n); const input = n.querySelector('input'), tray = n.querySelector('.tray'), emo = n.querySelector('.emo'), nav = n.querySelector('nav');
  for (const [key, [name]] of Object.entries(chatChannels)) { const b = document.createElement('button'); b.type = 'button'; b.dataset.key = key; b.setAttribute('role', 'tab'); b.innerHTML = name + '<i hidden></i>'; b.addEventListener('click', () => { chat.on = key; chatPaint(true); }); nav.append(b); }
  const hide = document.createElement('button'); hide.type = 'button'; hide.className = 'hide'; hide.textContent = '–'; hide.title = 'Cset elrejtése'; hide.setAttribute('aria-label', hide.title); nav.append(hide);
  const shut = v => { n.classList.toggle('shut', v); hudSettings.chatShut = v; saveHudSettings(); chatPaint(true); }, trayOpen = v => { tray.hidden = !v; emo.setAttribute('aria-expanded', v); };
  hide.addEventListener('click', () => shut(true)); n.querySelector('.open').addEventListener('click', () => { shut(false); input.focus(); });
  for (const e of chatEmojis) { const b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.addEventListener('click', () => { if (input.value.trim()) { input.value = (input.value + e).slice(0, chatLength); input.focus(); } else if (chatSend(e)) trayOpen(false); }); tray.append(b); }
  emo.addEventListener('click', () => trayOpen(tray.hidden));
  n.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (!input.value.trim()) { input.blur(); return; } if (chatSend(input.value)) { input.value = ''; trayOpen(false); } });
  input.addEventListener('focus', () => keys.clear()); // írás közben a hajó ne menjen tovább
  for (const type of ['keydown', 'keyup']) n.addEventListener(type, e => { if (type === 'keydown' && e.key === 'Escape') { trayOpen(false); document.activeElement?.blur(); } if (e.target === input || e.key === 'Escape' || e.key === ' ') e.stopPropagation(); });
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || mode !== 'play' || $('systems').open || $('hangar').open || $('defeat') || $('robot-away') || document.activeElement?.closest?.('button,input,select,textarea,a,[role="button"]')) return; e.preventDefault(); if (n.classList.contains('shut')) shut(false); input.focus(); });
  n.classList.toggle('shut', hudSettings.chatShut ?? (innerWidth < 1100 || document.documentElement.classList.contains('telefon')));
}
function chatPaint(all) {
  const n = $('chat'), log = n.querySelector('.log'), list = chat.log[chat.on], open = !n.classList.contains('shut'); if (open) delete chat.fresh[chat.on];
  for (const b of n.querySelectorAll('[data-key]')) { const on = b.dataset.key === chat.on; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.querySelector('i').hidden = !chat.fresh[b.dataset.key]; }
  n.querySelector('.open i').hidden = !Object.keys(chat.fresh).length; if (!open) return;
  const input = n.querySelector('input'), fleet = chat.on === 'flotta'; input.placeholder = chatChannels[chat.on][1]; n.querySelector('form').hidden = fleet; if (fleet) n.querySelector('.tray').hidden = true;
  const stick = all || log.scrollHeight - log.scrollTop - log.clientHeight < 40; log.replaceChildren();
  if (!list.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = fleet ? 'Még nincs flottád. Ha lesz flottarendszer, itt csak a flottatársaid látják, amit írsz.' : chat.on === 'kornyek' ? 'Amit ide írsz, a hajód fölött jelenik meg, és a közelben lévők látják. Kérhetsz is: „gyere a csapatba”, „segíts”, „támadd”, „kövess”.' : chat.on === 'csapat' ? 'Még nincs csapatod. Írd a Környék vagy a Frakció csatornára: „gyere a csapatba”. Itt parancsolhatsz nekik: „támadd”, „védj”, „kövess”, „gyűjts”, „várj”, „gyógyíts”.' : 'Ezt csak a frakciód látja.'; log.append(p); }
  for (const m of list) { const p = document.createElement('p'), t = document.createElement('time'), b = document.createElement('b'); t.textContent = m.time; b.textContent = m.name; b.style.color = factions[m.faction]?.color || '#fff'; if (m.me) p.className = 'me'; if (chatOnlyEmoji(m.text)) p.classList.add('emoji'); const s = document.createElement('span'); s.textContent = m.text; p.append(t, b, s); log.append(p); }
  if (stick) log.scrollTop = log.scrollHeight;
}
addEventListener('load', () => { chatPaint(true); const box = $('set-chat'); box.checked = hudSettings.botChat !== false; box.addEventListener('change', () => { hudSettings.botChat = box.checked; saveHudSettings(); }); });
