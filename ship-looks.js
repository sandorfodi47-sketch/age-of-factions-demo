// ===== Saját hajókinézetek: részletes körvonal, páncéllapok, panelvonalak, izzó pontok =====
// Koordináták: az orr +x felé néz, a hajó az x tengelyre szimmetrikus.
// hull: a felső (+y) fél körvonala az orrtól a farig; a másik felét tükrözve rajzoljuk.
// plates: [pontok, árnyalat ('d' sötét, 'l' világos, 'a' kiemelő), tükrözve?]
// lines: [x1,y1,x2,y2] panelvonalak (tükrözve); lights: [x,y,r] izzó pontok; engines: [x,y] fúvókák.
const shipLooks = {
  swift: {hull:[[34,0],[22,2],[12,3.5],[4,4],[0,7],[-6,16],[-10,22],[-16,22],[-14,14],[-12,7],[-18,6],[-22,3],[-20,0]],
    plates:[[[[34,0],[22,2],[22,0]],'l'],[[[-2,8],[-8,17],[-12,20],[-13,14],[-9,8]],'d'],[[[-7,16],[-11,21],[-14,21],[-12,16]],'a']],
    lines:[[10,2,-14,2]], lights:[[-6,0,2.6]], engines:[[-20,2.5]], canopy:[16,0,8,2.2]},
  sail: {hull:[[26,0],[14,3],[6,5],[0,6],[-4,16],[-8,20],[-14,20],[-16,17],[-12,8],[-18,6],[-21,3],[-19,0]],
    plates:[[[[-1,7],[-5,15],[-12,15],[-10,8]],'d'],[[[-5,16.5],[-15,16.5],[-15,19.5],[-7,19.5]],'l'],[[[-1,7],[-3,11],[-6,11],[-5,7]],'a']],
    lines:[[10,3.5,-14,4]], lights:[[-8,0,2.8]], engines:[[-19,2],[-16,18]], canopy:[14,0,9,2.4]},
  forge: {hull:[[24,0],[27,5],[20,11],[10,16],[-8,18],[-18,16],[-24,11],[-22,5],[-17,3],[-21,0]],
    plates:[[[[24,1],[26,5],[19,10],[12,10],[16,1]],'l'],[[[10,13],[-8,15],[-16,13],[-14,9],[6,10]],'d'],[[[-18,15],[-23,11],[-21,8],[-16,11]],'a']],
    lines:[[16,1.5,-14,1.5],[8,11,-12,12]], lights:[[-4,0,3.2]], engines:[[-21,4],[-20,10]], canopy:[14,0,8,3]},
  hawk: {hull:[[30,0],[18,3],[6,4],[0,6],[-2,15],[12,16],[12,18.5],[-8,20],[-12,12],[-10,5],[-20,4],[-18,0]],
    plates:[[[[-1,7],[-2,14],[-9,17],[-10,10]],'d'],[[[12,16],[2,16],[2,18.6],[12,18.5]],'l'],[[[-3,9],[-8,16],[-10,15],[-6,9]],'a']],
    lines:[[14,2,-14,2.5]], lights:[[-6,0,2.4],[12,17.2,1.1]], engines:[[-18,2.5]], canopy:[18,0,9,2]},
  rover: {hull:[[32,0],[30,6],[26,12],[20,15],[18,10],[10,5],[-2,6],[-8,14],[-14,14],[-12,6],[-22,4],[-20,0]],
    plates:[[[[30,2],[29,6],[25,11],[21,12],[22,7],[26,2]],'l'],[[[-3,7],[-8,12],[-12,12],[-10,7]],'d'],[[[20,13],[19,10],[16,8],[17,11]],'a']],
    lines:[[10,2,-18,2]], lights:[[0,0,2.6],[22,9,1.4]], engines:[[-20,2.5],[-13,11]], canopy:[16,0,7,2]},
  wasp: {hull:[[30,0],[20,4],[8,4],[2,3],[-4,6],[-8,12],[-16,12],[-14,7],[-20,7],[-26,4],[-26,0]],
    plates:[[[[30,0],[22,3],[14,3],[14,0]],'l'],[[[-4,6],[-14,7],[-22,6],[-24,1],[-6,1]],'d'],[[[-8,12],[-16,12],[-14,9],[-9,9]],'a']],
    lines:[[-6,3,-22,3]], lights:[[-14,0,3]], engines:[[-26,2.5]], canopy:[16,0,8,2]},
  maul: {hull:[[24,0],[26,8],[24,20],[14,22],[12,10],[4,8],[-8,10],[-14,18],[-22,16],[-18,8],[-24,4],[-22,0]],
    plates:[[[[24,2],[25,8],[23,18],[16,20],[14,10],[18,2]],'l'],[[[23,18],[16,20],[16,17],[22,15]],'a'],[[[2,9],[-8,11],[-12,16],[-18,14],[-14,9]],'d']],
    lines:[[12,4,-18,4]], lights:[[18,14,1.6],[-6,0,3]], engines:[[-22,3],[-20,14]], canopy:[10,0,7,2.6]},
  raven: {hull:[[6,0],[12,3],[32,4],[33,7],[24,10],[8,11],[0,15],[-8,17],[-12,10],[-20,7],[-18,0]],
    plates:[[[[30,5],[14,5],[12,9],[24,9]],'l'],[[[0,14],[-7,16],[-9,12],[-2,12]],'a'],[[[6,1],[-12,1],[-12,8],[4,9]],'d']],
    lines:[[28,6.5,8,7]], lights:[[-6,0,2.6],[32,5.5,1]], engines:[[-19,3]], canopy:[4,0,7,2]},
  colossus: {hull:[[8,0],[12,3],[30,5],[30,9],[16,10],[10,13],[6,20],[-10,21],[-14,14],[-24,12],[-26,5],[-22,0]],
    plates:[[[[30,5],[14,5],[14,9],[30,9]],'l'],[[[8,12],[4,19],[-8,19],[-10,13]],'d'],[[[-14,14],[-24,12],[-25,8],[-16,9]],'a']],
    lines:[[28,7,16,7],[0,4,-20,4]], lights:[[-2,16,1.8],[-6,0,3.4],[30,7,1.2]], engines:[[-25,3],[-24,9]], canopy:[10,0,6,2.4]},
  titan: {hull:[[34,0],[28,4],[18,5],[16,14],[22,22],[14,26],[6,18],[-2,14],[-10,12],[-16,20],[-26,18],[-22,8],[-28,5],[-26,0]],
    plates:[[[[34,0],[28,4],[18,5],[18,0]],'l'],[[[16,14],[22,22],[14,24],[8,17]],'l'],[[[14,24],[7,18],[9,17],[16,23]],'a'],[[[16,6],[-2,12],[-10,10],[-20,8],[-20,1],[16,1]],'d'],[[[-12,13],[-16,19],[-25,17],[-21,11]],'d']],
    lines:[[30,1.5,-24,1.5],[10,8,-16,10]], lights:[[4,0,3.6],[18,20,1.6],[-20,15,1.6]], engines:[[-27,3],[-25,13]], canopy:[24,0,8,2.4]}
};
const lookMirror = points => points.map(([x, y]) => [x, -y]);
function lookHull(look) { return look.full ??= [...look.hull, ...lookMirror(look.hull).reverse().slice(1, -1)]; }
function lookPath(surface, points) { surface.beginPath(); points.forEach(([x, y], i) => i ? surface.lineTo(x, y) : surface.moveTo(x, y)); surface.closePath(); }
// a hajó rajza a saját kinézettel: test, páncéllapok, panelvonalak, pilótafülke, izzó pontok
function drawLook(surface, look, accent, hostile) {
  const base = hostile ? '#492434' : '#294862', dark = hostile ? '#24101a' : '#122236', light = hostile ? '#7a4656' : '#4c7d9f';
  lookPath(surface, lookHull(look)); surface.fillStyle = base; surface.fill();
  for (const [points, tone] of look.plates || []) for (const pts of [points, lookMirror(points)]) {
    lookPath(surface, pts);
    surface.fillStyle = tone === 'a' ? accent : tone === 'l' ? light : dark; surface.globalAlpha = tone === 'a' ? .75 : 1; surface.fill(); surface.globalAlpha = 1;
    surface.lineWidth = .6; surface.strokeStyle = accent + '66'; surface.stroke();
  }
  surface.lineWidth = .7; surface.strokeStyle = accent + '70'; surface.beginPath();
  for (const [x1, y1, x2, y2] of look.lines || []) { surface.moveTo(x1, y1); surface.lineTo(x2, y2); surface.moveTo(x1, -y1); surface.lineTo(x2, -y2); }
  surface.stroke();
  lookPath(surface, lookHull(look)); surface.lineWidth = 1.2; surface.strokeStyle = accent; surface.stroke(); surface.lineWidth = 1;
  if (look.canopy) { const [cx, cy, len, w] = look.canopy; lookPath(surface, [[cx + len / 2, cy], [cx, cy + w], [cx - len / 2, cy + w * .8], [cx - len / 2 - 2, cy], [cx - len / 2, cy - w * .8], [cx, cy - w]]); surface.fillStyle = hostile ? '#bc615f' : '#b6d6e5'; surface.fill(); }
  for (const [x, y, r] of look.lights || []) for (const ly of y ? [y, -y] : [0]) {
    const g = surface.createRadialGradient(x, ly, 0, x, ly, r * 2.2); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, accent); g.addColorStop(1, accent + '00');
    surface.fillStyle = g; surface.beginPath(); surface.arc(x, ly, r * 2.2, 0, Math.PI * 2); surface.fill();
  }
}
function lookEngines(look) { return look.engines.flatMap(([x, y]) => y ? [[x, y], [x, -y]] : [[x, 0]]); }
