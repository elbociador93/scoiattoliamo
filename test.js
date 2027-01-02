// Prove automatiche: npm test
const assert = require('assert'), T = require('./public/giochi.js'), B = require('./public/tabellone.js');
const DT = 1 / 60, gente = n => Array.from({ length: n }, (_, i) => ({ id: 'g' + i, nome: 'G' + i, cappello: 'niente', colore: i }));
for (const id of Object.keys(T.GIOCHI)) for (let n = 2; n <= 10; n++) for (let k = 0; k < 12; k++) {
  if(!T.disponibili(n).includes(id))continue;
  const g = gente(n), S = T.GIOCHI[id].squadre, sq = S && T.squadre(g);
  if (S) { assert(Math.abs(sq[0].length - sq[1].length) <= 1); assert.equal(sq[0].length + sq[1].length, n); }
  const G = T.crea(id, g, sq, k % 2); if (S) assert.equal(sq[0].length, sq[1].length, 'squadre sempre pari');
  let t = 0; const giu = {}; while (!G.finito && t < 900) { for (const p of g) if (Math.random() < .06) { giu[p.id] = !giu[p.id]; giu[p.id] ? G.giu(p.id) : G.su(p.id); } G.passo(DT); G.eventi.length = 0; t += DT; for (const o of G.om.values()) assert(!Number.isNaN(o.x === undefined ? o.alt : o.x)); }
  assert(G.finito, `${id} con ${n} deve finire`); const c = G.classifica(); assert.deepEqual(c.flat().sort(), g.map(p => p.id).sort(), id); const s = T.ghiande(c, S); for (const p of g) assert(s[p.id] >= 0 && s[p.id] <= 4); if (c.length > 1) assert(c[0].every(x => s[x] === (S ? 3 : 4)));
}
// Nessuno tocca niente: i giochi finiscono lo stesso.
for (const id of Object.keys(T.GIOCHI)) { const g = gente(T.GIOCHI[id].pari ? 4 : 5), G = T.crea(id, g, T.squadre(g)); let t = 0; while (!G.finito && t < 900) { G.passo(DT); t += DT; } assert(G.finito, id + ' da fermi'); }
{ // Orso: chi si muove da sveglio scappa, chi sta fermo no.
  const g = gente(2), G = T.crea('orso', g); G.stato = 'sveglio'; G.su0 = 0; G.f = 5; for (const o of G.om.values()) o.x = 400; G.giu('g0'); for (let i = 0; i < 40; i++) G.passo(DT); assert(G.om.get('g0').x < 400); assert.equal(G.om.get('g1').x, 400); }
assert.equal(Object.keys(T.GIOCHI).length,26);
for(let n=2;n<=10;n++){
 const g=gente(n);
 assert.equal(T.disponibili(n).length,26-2*(n%2));
 for(const id of ['miniera','volley','calcio']){
   const si=id==='miniera'||n%2===0;assert.equal(T.disponibili(n).includes(id),si);
   if(!si)assert.throws(()=>T.crea(id,g,T.squadre(g)),RangeError);
 }
 if(n>6&&n%2)assert.deepEqual(T.selezione(n,['calcio','volley']),T.disponibili(n));
 const L=T.crea('lancio',g,null,0,true);
 for(let i=0;i<30000&&!L.finito;i++){
   const pid=L.chi;
   if(pid&&L.fase==='pronti'){
     const altro=g.find(p=>p.id!==pid);
     L.giu(altro.id);assert.equal(L.fase,'pronti');L.giu(pid)
   }else if(L.fase==='carica'&&L.f>.86)L.su(pid);
   L.passo(DT);
 }
 assert(L.finito);assert.equal(L.turno,2);
 for(const o of L.om.values()){assert.equal(o.punti.length,2);assert.equal(o.tot,o.punti[0]+o.punti[1])}
}
{ // Puzzetta: un tasto solo, sul tronco dopo la tregua iniziale.
  const puzza = G => G.eventi.some(e => e[0] === 'puzza'), g = gente(2), C = T.crea('calcio', g, [[g[0]], [g[1]]]); for (let i = 0; i < 200; i++) C.passo(DT); C.eventi = []; C.giu('g0'); C.passo(DT); assert(puzza(C));
  const G = T.crea('tronco', gente(2)); G.passo(DT); G.giu('g0'); G.passo(DT); assert(!puzza(G)); for (let i = 0; i < 200; i++) G.passo(DT); G.giu('g0'); G.passo(DT); assert(puzza(G)); }
{ // Calcio: la rotella muove, la puzzetta tira più lontano della corsa, il campo cresce fino a 10.
  let prima = 0; for (let n = 2; n <= 10; n += 2) { const g = gente(n), sq = [g.filter((_, i) => i % 2), g.filter((_, i) => !(i % 2))], G = T.crea('calcio', g, sq); const w = G.x1 - G.x0; assert(w >= prima); prima = w; for (const o of G.om.values()) assert(o.x > G.x0 && o.x < G.x1 && o.y > G.y0 && o.y < G.y1); }
  const tiro = p => { const g = gente(2), G = T.crea('calcio', g, [[g[0]], [g[1]]]), o = G.om.get('g0'); Object.assign(G.om.get('g1'), { x: 640, y: G.y0 + 40 }); Object.assign(o, { x: 330, y: 540, aria: 1 }); Object.assign(G.palla, { x: 390, y: 540, vx: 0, vy: 0 }); G.leva('g0', 1, 0); if (p) G.giu('g0'); G.passo(DT); if (p) G.leva('g0', 0, 0); for (let i = 0; i < 40; i++) G.passo(DT); return G.palla.x - 390; };
  assert(tiro(true) > tiro(false) * 1.15, 'tiro ' + tiro(true) + ' corsa ' + tiro(false)); }
// Ruba la ghianda: fino a 5 una ghianda sola; campo e rami crescono; nessuno parte dentro un ramo verticale.
{ let larg = 0, rami = 0; for (let n = 2; n <= 5; n++) { const G = T.crea('ruba', gente(n)); assert.equal(G.ori.length, 1); assert(G.X >= larg); assert(G.rami.length >= rami); larg = G.X; rami = G.rami.length;
  for (const [x, , w] of G.rami) assert(Math.abs(x) + w < G.X, 'ramo fuori campo'); for (const [x, y] of G.pali) { assert(Math.abs(x) < G.X); if (y) assert(G.rami.some(r => r[1] === y && Math.abs(r[0] - x) < r[2])); } for (const r of G.ori) assert(G.rami.some(q => q[1] === 7.6 && Math.abs(q[0] - r.x) < .01));
  for (const o of G.om.values()) assert(Math.abs(o.x) < G.X - .4 && G.pali.every(([x, y]) => y || Math.abs(o.x - x) > .5)); } }
{ // Biscotti: il verde parte largo, si stringe ogni 10 punti e resta possibile. Il bersaglio sta sempre prima del bruciato.
  const V = T.verdeForno; assert(V(0) > .16 && V(9) === V(0) && V(10) < V(9) && V(20) < V(10) && V(400) === .05);
  const G = T.crea('forno', gente(2)), o = G.om.get('g0'); G.passo(DT); let largo = o.verde; for (let i = 0; !G.finito && i < 4000; i++) { if (!o.down && !o.lock) G.giu('g0'); if (o.down && Math.abs(o.val - o.target) < o.verde * .6) G.su('g0'); G.passo(DT); assert(o.verde <= largo && o.target + o.verde < .96 && o.target - o.verde > .1); largo = o.verde; } assert(o.pts >= 40 && largo < .1, 'biscotti ' + o.pts); }
for (const n of [2, 5, 10]) for (const m of [0, 1]) { // Lucciole: numeri diversi nel turno, totale e punti possibili uguali per tutti.
  const G = T.crea('memoria', gente(n), null, m, true), O = [...G.om.values()], visti = new Map(O.map(o => [o, 0])), acc = new Map(); let turni = -1, diversi = 0;
  while (!G.finito) { G.passo(DT); if (G.turno !== turni) { turni = G.turno; if (new Set(O.map(o => o.n)).size > 1) diversi++; } for (const o of O) { const a = G.acceso(o); if (a && !acc.get(o)) visti.set(o, visti.get(o) + 1); acc.set(o, a); if (G.fase === 'ripeti' && o.tocchi < o.n) G.giu(o.p.id); } }
  assert.equal(new Set(O.map(o => o.tot)).size, 1, 'stesso totale'); assert.equal(diversi, 5); for (const o of O) { assert.equal(o.pts, 25); assert.equal(visti.get(o), o.tot, 'ogni lampo si vede staccato'); } }
for (const m of [0, 1]) for (let k = 0; k < 30; k++) { // Raccolto: accelera, e gli oggetti sono sempre mescolati.
  const G = T.crea('raccolta', gente(2), null, m), a = G.om.get('g0'), ini = []; let u = -1; while (!G.finito) { G.passo(DT); if (G.turn !== u) { u = G.turn; ini.push(G.t); } if (!G.ape && Math.abs(G.phase - 1.56) < .1) { G.giu('g0'); G.su('g0'); } }
  const c = G.cesto; assert(c.length >= 25 && c.includes('ape') && c.includes('oro')); assert(ini[1] - ini[0] > (ini.at(-1) - ini.at(-2)) * 1.3); for (let i = 1; i < c.length; i++) { if (c[i] === 'oro') assert(c[i - 1] !== 'oro'); if (i > 2) assert(new Set(c.slice(i - 3, i + 1)).size > 1); if (i > 1 && c[i] === 'ape') assert(c[i - 1] !== 'ape' || c[i - 2] !== 'ape'); }
  assert.equal(a.pts, c.slice(0, G.turn + 1).reduce((s, x, i) => s + (i === G.turn && !a.used ? 0 : x === 'oro' ? 5 : x === 'ghianda' ? 2 : 0), 0)); }
{ // Chi esce durante una prova a eliminazione è fuori, e se resta uno solo la prova finisce.
  for (const id of ['tronco', 'alveare', 'tamburo']) { const G = T.crea(id, gente(3)); for (let i = 0; i < 90; i++) G.passo(DT); const o = G.porta || G.om.get('g1'); o.vite && (o.vite = 3); G.esce(o.p.id); G.passo(DT); assert(!o.vivo && !G.finito && G.porta !== o, id); const altro = [...G.om.values()].find(q => q.vivo && q !== o); G.esce(altro.p.id); G.passo(DT); assert(G.finito, id + ' finisce'); assert.equal(G.classifica()[0].length, 1); assert(![o.p.id, altro.p.id].includes(G.classifica()[0][0])); } }
{ // Alveare: rotella per correre, passaggio automatico al tocco, puzzetta come scatto con ricarica.
  const corsa = p => { const G = T.crea('alveare', gente(3)), o = G.om.get('g0'); o.x = -200; o.y = 0; o.aria = 1; G.leva('g0', 1, 0); if (p) G.giu('g0'); for (let i = 0; i < 27; i++) G.passo(DT); return o.x + 200; }; assert(corsa(true) > corsa(false) * 1.8);
  const F = T.crea('alveare', gente(3)), f = F.om.get('g0'); Object.assign(f, { x: -200, y: 0, a: 0, aria: 1 }); F.giu('g0'); for (let i = 0; i < 40; i++) F.passo(DT); assert(f.x > 0, 'scatto da fermo'); const x = f.x; for (let i = 0; i < 20; i++) F.passo(DT); assert(Math.abs(f.x - x) < 3 && !f.tieni); F.giu('g0'); F.passo(DT); assert(!f.scatto, 'serve la ricarica');
  const G = T.crea('alveare', gente(2)); while (!G.porta) G.passo(DT); for (let i = 0; i < 40; i++) G.passo(DT); const p = G.porta, q = [...G.om.values()].find(o => o !== p); Object.assign(p, { x: -120, y: 0 }); Object.assign(q, { x: 0, y: 0 }); G.leva(p.p.id, 1, 0); for (let i = 0; i < 30 && G.porta === p; i++) G.passo(DT); assert.equal(G.porta, q, 'passa da solo'); }
// Giochi di ritmo: chi suona a tempo fa il massimo, uguale per tutti; chi sbaglia o batte a caso no.
for (const m of [0, 1]) { for (let k = 0; k < 6; k++) {
  const G = T.crea('banda', gente(3), null, m), [a, b, c] = [...G.om.values()]; G.passo(DT); let max = 0; const due = new Map();
  while (!G.finito) { const v = G.bps(G.t); for (const o of [a, b]) { if (o.doppio && !due.get(o)) { due.set(o, 1); G.giu(o.p.id); G.su(o.p.id); continue; } if (!o.doppio) due.delete(o); const q = G.note.find(q => !o.fatte.has(q) && q.t !== 'a' && (G.b - q.b) / v > .03); if (q && !o.lungo) { G.giu(o.p.id); if (q.t !== 'l') G.su(o.p.id); } } if (Math.floor(G.t / .19) !== c.z) { c.z = Math.floor(G.t / .19); G.giu('g2'); G.su('g2'); } G.passo(DT); assert(!(b.dato < 0), b.voto); }
  assert.equal(a.pts, b.pts); assert(a.pts > 200 && c.pts < a.pts * .3, 'a caso ' + c.pts + ' contro ' + a.pts); assert(G.t > 34 && G.t < 46, 'banda ' + G.t); assert(new Set(G.note.map(n => n.t)).size >= 3);
  for (let i = 1; i < G.note.length; i++) { const p = G.note[i - 1], q = G.note[i]; assert(q.b >= p.b + p.l + .49, 'note sovrapposte'); } }
 { const G = T.crea('eco', gente(3), null, m), O = [...G.om.values()]; while (!G.finito) { if (G.fase === 'ripeti') for (const o of O.slice(0, 2)) { const i = G.colpi.findIndex((x, i) => !o.presi.has(i)); if (i >= 0 && G.f >= G.colpi[i] * G.ott + .03) G.giu(o.p.id); } if (Math.random() < .1) G.giu('g2'); G.passo(DT); } assert.equal(O[0].pts, (3 + 3 + 4 + 5 + 6) * 3 + 15); assert.equal(O[0].pts, O[1].pts); assert(O[2].pts < O[0].pts * .5); assert(G.t < 64, 'eco ' + G.t); }
 { const G = T.crea('tamburo', gente(3), null, m), O = [...G.om.values()], [a, b] = O; while (!G.finito) { const k = G.battiti.findIndex((x, i) => !a.fatti.has(i) && !x.pausa && G.t >= x.t + .03 && G.t < x.t + .08); if (k >= 0) G.giu('g0'); if (Math.random() < .03) G.giu('g1'); G.passo(DT); } assert(a.vivo && a.vite === 3, 'a tempo non si perde'); assert(!b.vivo && !O[2].vivo); assert.deepEqual(G.classifica()[0], ['g0']); assert(G.battiti.every((x, i) => !i || !(x.pausa && G.battiti[i - 1].pausa))); } }
{ // Canestro e pignatte: punti, tamburo, puzzette, cadute e due partite separate da 7 in su.
  const C = T.crea('canestro', gente(2)), o = C.om.get('g0'), c = C.ceste[0]; Object.assign(o, { st: 'vola', x: c.x, y: c.y + .05, vx: 0, vy: -6, noce: true, doppio: 2 }); C.passo(DT); assert.equal(o.pts, 4); for (let i = 0; i < 40; i++) C.passo(DT); assert.equal(o.st, 'mira'); assert.deepEqual([o.x, o.y], o.casa, 'dopo il canestro si riparte');
  Object.assign(o, { st: 'vola', x: c.x, y: c.y - .4, vy: 8, vx: 0, gas: 1 }); C.passo(DT); assert.equal(o.pts, 4, 'da sotto non vale');
  Object.assign(o, { st: 'vola', x: 6.2, y: 0, vx: 0, vy: -3, noce: false }); for (let i = 0; i < 60; i++) C.passo(DT); assert.deepEqual([o.x, o.y], o.casa, 'chi cade riparte da casa');
  Object.assign(o, { st: 'vola', x: -8, y: 5, vx: 0, vy: -3, gas: 1 }); for (let i = 0; i < 9; i++) { C.giu('g0'); C.su('g0'); for (let k = 0; k < 12; k++) C.passo(DT); } assert(o.st === 'vola' && o.gas === 1, 'puzzette infinite in volo');
  for (const q of [0, 1]) { const D = T.crea('canestro', gente(2)), a = D.om.get('g0'), t = D.tamburi[q]; Object.assign(a, { st: 'vola', x: t.x, y: 1.15, vx: 0, vy: -4 }); for (let i = 0; i < 150 && !a.pts; i++) D.passo(DT); assert(a.pts >= 2, 'il tamburo lancia nel canestro ' + q); }
  const P = T.crea('pignatte', gente(2)), p = P.om.get('g0'), b = P.bers[0]; Object.assign(p, { st: 'vola', x: 3.2, y: 1.15, vx: 0, vy: -4, gas: 0 }); P.passo(DT); assert(p.doppio > 2.9); p.pts = 0; for (const q of P.bers) q.viva = q === b; Object.assign(b, { tipo: 'pignatta', nata: -9 }); Object.assign(p, { st: 'vola', x: P.bx(b), y: b.y - .7, vx: 0, vy: 0 }); P.passo(DT); assert.equal(p.pts, 2); for (let i = 0; i < 185; i++) P.passo(DT); assert.equal(p.doppio, 0);
  for (const id of ['canestro']) for (let n = 2; n <= 10; n++) { const G = T.crea(id, gente(n), null, 0, true); assert.equal(G.gruppi, n > 6 ? 2 : 1); if (n > 6) { assert(Math.abs(G.quanti(0) - G.quanti(1)) <= 1); assert(G.quanti(0) <= 5); } for (const o of G.om.values()) assert(G.piani.some(([a, z, y]) => y === o.y && o.x > a && o.x < z), 'parte su un piano'); assert.equal(new Set([...G.om.values()].map(o => o.gr + ':' + o.x)).size, n); assert.equal(G.classifica().flat().length, n); }
  const G = T.crea('pignatte', gente(8), null, 0, true), O = [...G.om.values()], q = G.bers.find(b => b.gr === 0), z = O.find(o => o.gr === 1); for (const b of G.bers) if (b !== q) { b.viva = false; b.rotta = 99; } q.nata = -9; Object.assign(z, { st: 'vola', x: G.bx(q), y: q.y - .7, vx: 0, vy: 0 }); G.passo(DT); assert(q.viva && !z.pts, 'i due campi non si toccano'); }
{ // Centrascoiattolo: punti per distanza dal centro, pioli, tamburo, soffi, due campi.
  const nuovo = n => { const G = T.crea('centra', gente(n), null, 0, true); G.passo(DT); return [G, G.om.get('g0')]; };
  for (const [e, n] of [[.3, 5], [1.9, 3], [3.6, 1]]) { const [G, o] = nuovo(2); Object.assign(o, { st: 'vola', x: 5, y: G.mira.y - .75 + e, vx: 14, vy: 0 }); G.soffia = () => false; for (let i = 0; i < 60 && o.st === 'vola'; i++) { o.vy = 0; o.y = G.mira.y - .75 + e; G.passo(DT); } assert.equal(o.st, 'preso'); assert.equal(o.pts, n, 'a ' + e); for (let i = 0; i < 70; i++) G.passo(DT); assert.deepEqual([o.x, o.y], o.casa); }
  { const [G, o] = nuovo(2), z = G.om.get('g1'), q = G.pioli[3]; Object.assign(o, { st: 'vola', x: q.x, y: q.y - 1, vx: 0, vy: -1 }); G.passo(DT); G.passo(DT); assert(!q.chi && o.st === 'vola', 'non si aggancia da solo'); assert.equal(T.comando('centra', G, 'g0').testo, 'Aggrappati!'); G.giu('g0'); G.su('g0'); G.passo(DT); assert(q.chi === o && o.st === 'mira', 'col tocco si aggrappa e torna a mirare'); Object.assign(z, { st: 'vola', x: q.x, y: q.y - 1, vx: 0, vy: -1 }); G.giu('g1'); G.passo(DT); assert(q.chi === o && z.st === 'vola', 'uno per piolo'); G.giu('g0'); for (let i = 0; i < 40; i++) G.passo(DT); G.su('g0'); G.passo(DT); G.passo(DT); assert(o.st === 'vola' && !q.chi, 'dal piolo si riparte'); }
  { const [G, o] = nuovo(2), q = G.pioli[0]; Object.assign(o, { st: 'vola', x: q.x, y: q.y - 1, vx: 0, vy: -1 }); G.giu('g0'); G.su('g0'); assert(q.chi === o); for (let i = 0; i < 400; i++) G.passo(DT); assert(!q.chi, 'dopo un po’ si molla'); }
  { const [G, o] = nuovo(2); Object.assign(o, { st: 'vola', x: 3.1, y: 1.15, vx: 0, vy: -4 }); for (let i = 0; i < 160 && !o.pts; i++) G.passo(DT); assert(o.pts >= 2 && o.pts % 2 === 0, 'il tamburo lancia sul bersaglio e raddoppia'); }
  for (let n = 2; n <= 10; n++) { const [G] = nuovo(n); assert.equal(G.gruppi, n > 6 ? 2 : 1); assert.equal(new Set([...G.om.values()].map(o => o.gr + ':' + o.x)).size, n); for (const o of G.om.values()) assert(o.x > -12.6 && o.x < -5); } }
// Miniera dorata: il limite vale anche per la prova e per la modalità veloce.
{
  const formati = {2:[2],3:[3],4:[4],5:[3,2],6:[3,3],7:[4,3],8:[4,4],9:[3,3,3],10:[4,3,3]};
  for (let n=2; n<=10; n++) for (const variante of [0,1]) {
    const g=gente(n), G=T.crea('miniera',g,null,variante), campi=G.campi||[G];
    assert.deepStrictEqual(campi.map(q=>q.g.length),formati[n]);
    assert.deepStrictEqual(campi.flatMap(q=>q.g.map(p=>p.id)).sort(),g.map(p=>p.id).sort());
    assert(campi.every(q=>q.variante===variante && q.g.length<=4));
    for (const q of campi) assert.deepStrictEqual(q.cose,campi[0].cose);
    if (!G.campi) continue;
    const attivi=new Set();
    for(let f=0;!G.finito && f<15000;f++){
      if(G.stato==='gioca'&&!attivi.has(G.n)){
        attivi.add(G.n);
        for(const p of g){
          const o=G.om.get(p.id), gioca=G.campo.om.has(p.id);
          const prima=o.salti, cmd=T.comando('miniera',G,p.id);
          assert.equal(cmd.testo,gioca?'Salta':G.campi.indexOf(G.suo(p.id))>G.n?'Aspetta':'Fatto!');
          G.giu(p.id); G.su(p.id);
          assert.equal(o.salti,gioca?1:prima);
        }
      }
      G.passo(DT); G.eventi.length=0;
    }
    assert(G.finito); assert.equal(attivi.size,formati[n].length);
    assert.deepStrictEqual(G.classifica().flat().sort(),g.map(p=>p.id).sort());
    const ultimo=campi[campi.length-1].g[0].id;
    G.om.get(ultimo).arrivo=1;
    assert.deepStrictEqual(G.classifica()[0],[ultimo],'può vincere anche chi corre per ultimo');
  }
}
{ // Pesca: chi tira prima prende di più, sulla finta si perde un punto, il pesce d'oro raddoppia.
  let oro = 0, prove = 0; for (let k = 0; k < 12; k++) { const g = gente(4), G = T.crea('pesca', g); for (const p of g) G.om.get(p.id).pts = 50; let u = -1, prima, visto; while (!G.finito) { G.passo(DT); if (G.turn !== u) { u = G.turn; visto = false; prima = g.map(p => G.om.get(p.id).pts); for (const p of g) { G.su(p.id); } prima = g.map(p => G.om.get(p.id).pts); for (const p of g) { G.om.get(p.id).used = false; G.giu(p.id); } if (G.pesceOro) oro++; } const x = G.phase - G.signal; if (G.phase > .7) G.su('g3'); if (x > .05) G.su('g0'); if (x > .15) G.su('g1'); if (x > .25) G.su('g2'); if (x > .3 && !visto) { visto = true; prove++; const m = G.pesceOro ? 2 : 1; assert.deepEqual(g.map((p, i) => G.om.get(p.id).pts - prima[i]), [5 * m, 4 * m, 3 * m, -1]); } } } assert(oro > 5 && prove > 60, 'pesci d’oro ' + oro + ' prove ' + prove); }
{ // In tanti: turni successivi o due partite insieme, e una classifica sola.
  const uno = ['alveare', 'pesca', 'forno', 'memoria', 'banda', 'eco', 'tamburo', 'raccolta', 'lampi', 'orso', 'centra', 'pignatte', 'canestro', 'razzo', 'sprint', 'mira', 'equilibrio'], a6 = [...uno, 'lancio'];
  for (const id of Object.keys(T.GIOCHI)) for (let n = 2; n <= 10; n++) { if (!T.disponibili(n).includes(id)) continue; const g = gente(n), G = T.crea(id, g, T.squadre(g)), lim = id === 'miniera' ? 4 : a6.includes(id) ? 6 : ['ruba', 'bowling'].includes(id) ? 5 : 99; assert.equal(!!G.campi, n > lim, id + n); if (!G.campi) continue; assert.equal(!!G.coppia, ['bowling', 'lancio'].includes(id)); assert.equal(G.om.size, n); assert(Math.abs(G.campi[0].om.size - G.campi[1].om.size) <= 1 && G.campi[0].om.size <= 5); }
  const G = T.crea('pesca', gente(8)), A = [...G.campi[0].om.keys()][0], B = [...G.campi[1].om.keys()][0]; G.passo(DT); assert.equal(T.comando('pesca', G, A).stato, 'attesa'); while (G.stato !== 'gioca') G.passo(DT); assert.equal(T.comando('pesca', G, B).testo, 'Aspetta'); G.giu(B); G.giu(A); assert(G.campi[0].om.get(A).down && !G.campi[1].om.get(B).down); while (G.n < 1 || G.stato !== 'gioca') G.passo(DT); assert.equal(T.comando('pesca', G, A).testo, 'Fatto!'); G.giu(B); assert(G.campi[1].om.get(B).down); while (!G.finito) G.passo(DT); G.om.get(A).pts = 99; G.om.get(B).pts = 98; assert.deepEqual(G.classifica().slice(0, 2), [[A], [B]]);
  const E = T.crea('alveare', gente(9)); while (!E.finito) E.passo(DT); assert.equal(E.classifica()[0].length, 2, 'un vincitore per turno'); assert.equal(E.classifica().flat().length, 9);
  const W = T.crea('bowling', gente(8)), c = W.chi.split(','); assert.equal(c.length, 2); assert.equal(W.campi[0].turni, 3); for (let i = 0; i < 40; i++) W.passo(DT); for (const id of c) { assert.equal(T.comando('bowling', W, id).testo, 'Mira'); W.giu(id); } assert(W.campi.every(q => q.fase === 'carica'), 'si tira insieme'); }
{ const M1 = T.crea('mira', gente(2)), o = [...M1.om.values()][0]; let giri = [0, 0], p = o.val, su = 1; for (let i = 0; i < 1500; i++) { M1.passo(DT); const s = Math.sign(o.val - p); if (s && s !== su) { giri[M1.t < 8 ? 0 : 1]++; su = s; } p = o.val; assert(o.val >= 0 && o.val <= 1); } assert(giri[0] / 8 < giri[1] / 17 * .9, 'il mirino parte più lento'); }
// Tabellone: scudi, dadi, duelli e carte
{ const c = B.caselle('medio'); assert(c.filter(x => x === 'scudo').length >= 1 && c.filter(x => x === 'imprevisto').length >= 1 && c.every((x, i) => !i || !x || x !== c[i - 1]));
  const st = (a, b, tipo) => { const s = B.nuovo('medio', ['a', 'b', 'c']); s.c = s.c.map((x, i) => i === 26 ? 'fine' : ''); s.pos = { a, b, c: 0 }; s.c[a] = tipo; return s; }; let s = st(10, 5, 'scudo'); B.speciale(s, 'a', 10); assert(B.riparo(s, 'a')); s.c[5] = 'dispetto'; let e = B.speciale(s, 'b', 5); assert.equal(s.pos.a, 10); assert.deepEqual(e.parati, ['a']); e = B.carta(s, 'b', { id: 'b' }, 'temporale'); assert.equal(s.pos.a, 10); e = B.carta(s, 'b', { id: 'b' }, 'ladro'); assert.equal(s.pos.a, 10); assert.equal(s.pos.b, 5);
  s.c[5] = 'scambio'; B.speciale(s, 'b', 5); assert.equal(s.pos.a, 10); B.avanza(s, {}); assert(B.riparo(s, 'a'), 'vale nel turno dopo'); B.avanza(s, {}); assert(!B.riparo(s, 'a')); e = B.carta(s, 'b', { id: 'b' }, 'temporale'); assert.equal(s.pos.a, 7);
  s = st(10, 8, 'moneta'); B.speciale(s, 'a', 10, ['testa']); assert.equal(s.pos.a, 13); s = st(10, 8, 'moneta'); B.speciale(s, 'a', 10, ['croce']); assert.equal(s.pos.a, 8); s = st(10, 8, 'duello'); B.speciale(s, 'a', 10, [1, 4, 'b']); assert.deepEqual([s.pos.a, s.pos.b], [8, 10]); s = st(10, 8, ''); B.recupero(s, 'c', 'puzzetta'); assert.deepEqual([s.pos.c, s.pos.a], [2, 8]); B.recupero(s, 'c', 'stella'); assert.equal(s.pos.c, 7);
  for (const k in B.CARTE) for (let i = 0; i < 40; i++) { const q = st(4 + i % 9, 1 + i % 13, ''); if (i % 3 === 0) B.scudo(q, 'a'); const p = q.pos.a, dav = Object.values(q.pos).some(v => v > p); if ((k === 'ladro' || k === 'ponte') && !dav) continue; B.carta(q, 'a', { id: 'a' }, k); if (i % 3 === 0) assert(q.pos.a >= p, k + ' con lo scudo non si arretra'); } }
// Punti per posto e chi tira il dado
{ for (let n = 2; n <= 10; n++) { const v = T.PUNTI[n], r = T.ghiande(gente(n).map(p => [p.id]), false); assert.equal(v.length, n); assert.deepEqual(Object.values(r), v); assert(v.every((x, i) => !i || x <= v[i - 1])); }
  assert.deepEqual(T.PUNTI[4], [4, 3, 2, 1]); assert.deepEqual(T.PUNTI[10], [4, 3, 3, 2, 2, 1, 1, 1, 0, 0]); assert.deepEqual(T.ghiande([['a', 'b'], ['c'], ['d']], false), { a: 4, b: 4, c: 3, d: 2 }); assert.deepEqual(T.ghiande([['a', 'b'], ['c', 'd']], true), { a: 3, b: 3, c: 1, d: 1 }); assert.deepEqual(T.ghiande([['a', 'b', 'c', 'd']], true), { a: 2, b: 2, c: 2, d: 2 });
  for (let k = 0; k < 300; k++) { const n = 2 + k % 9, st = B.nuovo('medio', gente(n).map(p => p.id)), ids = Object.keys(st.pos); ids.forEach(i => { st.pos[i] = Math.floor(Math.random() * 20); }); const u = B.ultimi(st), altri = ids.filter(i => !u.includes(i)); assert.equal(u.length, n > 6 ? 2 : 1); assert(u.every(i => altri.every(q => st.pos[i] <= st.pos[q])), 'tira chi è in fondo'); assert.equal(B.classifica(st)[0].posto, 1); } }
// Durata
for (const l of ['corto', 'medio', 'lungo']) { const c = B.caselle(l); assert.equal(c[0], ''); assert.equal(c[c.length - 1], 'fine'); }
{ let turni = [], x; for (const l of ['corto', 'medio', 'lungo']) for (let k = 0; k < 200; k++) { const n = 2 + k % 9, st = B.nuovo(l, gente(n).map(p => p.id)); for (x = 0; !st.vincitori && x < 200; x++) { const s = T.ghiande(T.mesc(Object.keys(st.pos)).map(i => [i]), false); B.avanza(st, s); if (!st.vincitori) for (const id of Object.keys(st.pos)) B.speciale(st, id, st.pos[id]); if (!st.vincitori) for (const id of B.ultimi(st)) B.recupero(st, id, B.FACCE[Math.floor(Math.random() * 6)]); B.controlla(st); for (const i in st.pos) assert(st.pos[i] >= 0 && st.pos[i] <= B.fine(st)); } assert(st.vincitori && st.vincitori.length >= 1); turni.push([l, x]); }
  for (const l of ['corto', 'medio', 'lungo']) { const a = turni.filter(t => t[0] === l).map(t => t[1]); console.log(`Tabellone ${l}: in media ${(a.reduce((p, q) => p + q) / a.length).toFixed(1)} minigiochi`); } }
{ // Stanze: massimo 10, rientro con lo stesso posto, abiti controllati.
  const S = require('./stanze'), finto = () => { const w = { out: [], send(o) { this.out.push(o); }, close() { this.chiuso = 1; this.onclose(); }, onclose() {} }; S.apri(w); return w; }, tv = finto(); tv.onmessage({ t: 'tv' }); const st = tv.out[0]; assert.equal(st.t, 'stanza');
  const f = Array.from({ length: 11 }, (_, i) => { const w = finto(); w.onmessage({ t: 'entra', code: st.code.toLowerCase(), nome: ' <b>G' + i + '</b> ' }); return w; }); assert.equal(f[9].out[0].t, 'dentro'); assert(!/[<>]/.test(f[0].out[0].io.nome)); assert.equal(f[10].out[0].t, 'err'); assert.equal(new Set(f.slice(0, 10).map(w => w.out[0].io.colore)).size, 10);
  f[1].onmessage({ t: 'aspetto', foto: 'x', cappello: 'drago', abito: 'pigiama', genere: 'x' }); assert(f[1].out.at(-1).io.cappello !== 'drago' && f[1].out.at(-1).io.abito !== 'pigiama' && 'mf'.includes(f[1].out.at(-1).io.genere) && !('foto' in f[1].out.at(-1).io)); f[1].onmessage({ t: 'aspetto', cappello: 'fungo', abito: 'gala', genere: 'f' }); assert.equal(f[1].out.at(-1).io.cappello, 'fungo'); assert.equal(f[1].out.at(-1).io.abito, 'gala');
  const d = f[1].out[0]; f[1].close(); assert.equal(tv.out.at(-1).g.on, false); const w = finto(); w.onmessage({ t: 'entra', code: st.code, token: d.token }); assert.equal(w.out[0].id, d.id); assert.equal(w.out[0].io.abito, 'gala'); w.onmessage({ t: 'b', d: 1 }); assert.deepEqual(tv.out.at(-1), { t: 'b', id: d.id, d: 1 }); w.onmessage({ t: 'j', x: 5, y: 'x' }); assert.deepEqual(tv.out.at(-1), { t: 'j', id: d.id, x: 1, y: 0 });
  const ladro = finto(); ladro.onmessage({ t: 'tv', code: st.code, key: 'x' }); assert.notEqual(ladro.out[0].code, st.code); tv.close(); S.pulisci(Date.now() + 700000); assert(!S.R.has(st.code)); }
// Sfide: durata automatica e ghiande uguali a pari merito.
{ assert.deepEqual(Object.keys(T.SFIDE).filter(m => T.SFIDE[m].prove), ['tabellone', 'sprint', 'maratona']); for (let n = 2; n < 11; n++) { assert(T.minuti('sprint', n) < T.minuti('maratona', n)); assert(T.minuti('scelta', n, 15) > T.minuti('scelta', n, 1)); assert(T.disponibili(n).length >= T.SFIDE.maratona.prove); } assert.equal(T.minuti('scelta', 4, 0), 0); assert.deepEqual(T.posti([['a', 'b'], ['c', 'd'], ['e'], ['f']]), { a: 1, b: 1, c: 2, d: 2, e: 3, f: 4 }); }
for (const f of require('fs').readdirSync(__dirname + '/public').filter(f => f.endsWith('.js'))) new (require('vm').Script)(require('fs').readFileSync(__dirname + '/public/' + f, 'utf8'), { filename: f });

// Controlli delle finestre di contatto, cambio e rilascio
for(const modo of [0,1]){
 const g=gente(10);
 const r=T.crea('raccolta',g,null,modo,true);
 r.rand=()=>.8;while(r.phase<1.53)r.passo(DT);
 r.giu('g0');assert.equal(r.om.get('g0').pts,2);
 for(const n of [2,4,6,8,10]){ // Volley: la ghianda resta in campo, passa sopra la rete e segna solo a terra
   const z=g.slice(0,n),v=T.crea('volley',z,T.squadre(z),modo);assert.equal(v.palle.length,n>=8?2:1);let prima=0,tocchi=0;const px=[];
   while(!v.finito){
     for(const o of v.om.values()){const b=v.palle.find(b=>b.viva&&(b.tx<0)===(o.s===0));if(b){const dx=b.tx-o.x,dz=b.tz-o.z,m=Math.hypot(dx,dz)||1;v.leva(o.p.id,m<.3?0:dx/m,m<.3?0:dz/m);if(b.y<2.5&&Math.hypot(b.x-o.x,b.z-o.z)<2&&Math.random()<.12){v.leva(o.p.id,Math.cos(Math.random()*7),Math.sin(Math.random()*7));v.giu(o.p.id);tocchi++}}if(o.quando&&Math.random()<.1)v.giu(o.p.id)}
     v.passo(DT);
     for(const b of v.palle){if(b.viva){assert(Math.abs(b.x)<v.X&&Math.abs(b.z)<v.Z,'palla in campo');if(px[b.i]*b.x<0&&b.scambi)assert(b.y>v.alta+.4,'sopra la rete '+b.y)}px[b.i]=b.viva?b.x:0}
     for(const o of v.om.values())assert(o.s?o.x>0:o.x<0,'ognuno nel suo campo');
     const tot=v.gol[0]+v.gol[1];if(tot>prima){assert(v.palle.some(b=>!b.viva&&b.y===.45),'punto solo a terra');prima=tot}
   }assert(tocchi>5);
 }
 // Volley: solo a cerchio chiuso; un tiro giusto va sempre di là, da ogni punto e con ogni direzione; il secondo tocco lo velocizza.
 { const z=g.slice(0,2),tiro=(x,zz,a,arrivo,due)=>{const v=T.crea('volley',z,[[z[0]],[z[1]]],modo);while(!v.palle[0].viva)v.passo(DT);const o=v.om.get('g0'),b=v.palle[0];Object.assign(o,{x,z:zz,tieni:a!==null,a:a||0});Object.assign(b,{x,z:zz,y:1.5,vx:0,vy:-4,vz:0,tx:x,tz:zz,arrivo});v.giu('g0');o.tieni=false;let t=0;const tx=b.tx;if(b.da!==o)return null;while(b.viva&&t<6){if(due&&t>.12){due=false;v.giu('g0');assert.equal(b.tx,tx)}const p=b.x;v.passo(DT);t+=DT;if(p<0&&b.x>=0)assert(b.y>v.alta+.4,'sopra la rete')}assert(b.x>0&&v.gol[0]===1,'cade di là');return t};
  // Ogni colpo cambia direzione: mai addosso a chi aspetta, ma ci si arriva di corsa in tempo.
  for(const n of [2,4,6,10])for(let i=0;i<60;i++){const w=g.slice(0,n),v=T.crea('volley',w,T.squadre(w),modo);while(!v.palle[0].viva)v.passo(DT);const o=v.om.get(v.sq[0][0].id),b=v.palle[0],zona=[];for(let c=0;c<4;c++){for(const q of v.om.values()){q.tieni=false;if(q!==o)q.x=(q.s?1:-1)*(1+Math.random()*(v.X-1.6)),q.z=(Math.random()*2-1)*(v.Z-.5)}Object.assign(o,{x:-3,z:0,fermo:0,ultima:null,tieni:i%2>0,a:i});Object.assign(b,{viva:true,x:-3,z:0,y:1.5,tx:-3,tz:0,arrivo:.2});v.colpo(o);const A=[...v.om.values()].filter(q=>q.s===1),d=Math.min(...A.map(q=>Math.hypot(q.x-b.tx,q.z-b.tz)));assert(b.tx>0);if(n<=4){assert(d>=2.15,`addosso ${n} ${d}`);assert(d-2.15<=v.corsa*(b.arrivo-v.finestra/2),`troppo lontana ${n} ${d}`)}zona.push([b.tx,b.tz])}for(let c=1;c<4;c++)assert(Math.hypot(zona[c][0]-zona[c-1][0],zona[c][1]-zona[c-1][1])>1,'cambia direzione')}
  let piu=0;for(const x of [-9,-6,-3,-1])for(const zz of [-3,0,3])for(const a of [null,0,1.5,3.1,-1.5]){const vero=Math.random;Math.random=()=>.37;let uno,due;try{uno=tiro(x,zz,a,.2);due=tiro(x,zz,a,.2,true)}finally{Math.random=vero}assert(uno&&due<uno-.1,`più veloce ${uno} ${due}`);piu=Math.max(piu,uno)}assert(piu<3.2);assert.equal(tiro(-6,0,0,.9),null,'troppo presto'); }
 const l=T.crea('lancio',g,null,modo,true),id=l.chi;l.giu(id);
 for(let i=0;i<50;i++)l.passo(DT);
 l.su(id);
 for(let j=0;j<4;j++){
   Object.assign(l.v,{y:1.04,vy:-9});
   const vx=l.v.vx,cmd=T.comando('lancio',l,id);
   assert.equal(cmd.stato,'via');assert(cmd.sub.includes((100-j*25)+'%'));
   l.giu(id);l.giu(id);l.su(id);
   assert.equal(l.v.spinte,j+1);assert.equal(l.rimaste,3-j);
   assert(Math.abs(l.v.vx-vx-(4-j))<1e-8);
   assert(Math.abs(l.v.vy-7.6*(1-j/4))<1e-8);
   l.passo(DT);assert(l.v.y>1.04&&l.v.vy>0);
 }
 assert.equal(T.comando('lancio',l,id).stato,'attesa');
 const prima={...l.v};
 for(let j=0;j<30;j++){l.giu(id);l.su(id)}
 assert.deepEqual(l.v,prima);assert.equal(l.eventi.filter(e=>e[0]==='puzza').length,4);
 Object.assign(l.v,{x:10.8,y:1.72,vx:12,vy:-9});l.passo(DT);
 assert(l.v.vy>9);assert.equal(l.v.salti,1);assert.equal(l.rimaste,0);
 Object.assign(l.v,{x:499.99,y:2,vy:1});l.passo(DT);
 assert(l.v.x>500&&l.fase==='vola');
 while(l.fase==='vola'&&l.f<10)l.passo(DT);
 assert.equal(l.fase,'fermo');assert.equal(l.v.y,0);
 l.prossimo();assert.equal(l.rimaste,4);
}
// Turni finiti anche se si continua a premere, segnali validi per tutte le prove.
for(const n of [2,3,6,7,10])for(const livello of [0,1]){
 const g=gente(n);
 for(const id of T.disponibili(n)){
  const G=T.crea(id,g,T.squadre(g),livello);
  for(let i=0;!G.finito&&i<30000;i++){
   if(i%11===0)for(const p of g){
    const a=T.comando(id,G,p.id);
    assert(a.testo&&a.sub,id);
    if(id==='lancio'&&!String(G.chi).split(',').includes(p.id))assert.equal(a.stato,'attesa');
    if(a.stato!=='attesa')G.giu(p.id);
   }
   if(i%11===5)for(const p of g)G.su(p.id);
   G.passo(DT);G.eventi.length=0;
  }
  assert(G.finito,id);
  if(id==='lancio')for(const o of G.om.values()){
    assert.equal(o.punti.length,2);assert(o.punti.every(pt=>Number.isFinite(pt)&&pt>0));
  }
 }
}
// Lancio: tutti i funghi, in tutti e due i turni, fanno rimbalzare da ogni punto di contatto.
{ let prove=0;for(const turno of [1,2]){const G=T.crea('lancio',gente(2),null,0,true),id=G.chi;if(turno===2)G.apriTurno();const chi=G.chi;G.giu(chi);G.passo(DT);G.su(chi);const F=G.pista.filter(q=>q.t==='fungo');assert.equal(F.length,24);
  for(const q of F)for(const dx of [-2,-1.6,-.8,0,.8,1.6,1.9])for(const [y,vy] of [[1.7,-12],[1.2,-6],[.5,-9],[.4,2]])for(const vx of [3,9,18]){G.fase='vola';for(const z of G.pista)z.urto=-10;Object.assign(G.v,{x:q.x+dx-vx*DT,y,vy,vx});const n=G.v.salti;G.passo(DT);assert.equal(G.v.salti,n+1,`fungo a ${q.x} m, contatto ${dx}, quota ${y}`);assert(G.v.vy>6.5);for(let i=0;i<12;i++)G.passo(DT);assert.equal(G.v.salti,n+1,'un contatto, un rimbalzo');G.v.rotola=false;prove++}}
  console.log('Lancio: '+prove+' contatti con i funghi, tutti rimbalzano'); }
// Ognuno sul suo dispositivo: chi guida e due ospiti con ritardi diversi arrivano sempre allo stesso risultato, e chi rientra lo ricostruisce.
{ globalThis.GIOCHI = T; const Z = require('./public/sinc.js'), M = Z.mate; for (let i = -300; i < 300; i++) for (const [a, b] of [[M.sin(i / 7), Math.sin(i / 7)], [M.cos(i / 7), Math.cos(i / 7)], [M.exp(i / 40), Math.exp(i / 40)], [M.atan2(i, 37 - i), Math.atan2(i, 37 - i)]]) assert(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)));
  let partite = 0; for (const [z, id] of Object.keys(T.GIOCHI).entries()) for (const n of [z % 2 ? 10 : 2]) { const D = T.GIOCHI[id], ids = gente(n).map(p => p.id), sq = D.squadre ? T.squadre(gente(n)).map(q => q.map(p => p.id)) : null, r = { id, g: ids, sq, liv: n % 4 ? 1 : 0, seme: partite * 977 + 5 }, mk = c => { const P = gente(n); return new Z.Sinc(Z.cucina(r, i => P.find(p => p.id === i)), c, .5); }, A = mk(true), O = [mk(false), mk(false)], rit = [5, 14], posta = []; let nn = 0, dopo = 0;
    for (let k = 0; k < 20000 && dopo < 70; k++) {
      if (A.k > 0 && !A.G.finito && k % 3 === 0) { const j = Math.floor(Math.random() * n), i = ids[j], a = Math.random(), e = { i, n: ++nn, k: A.k, a: A.G.leva && a < .4 ? 'j' : a < .7 ? 'g' : 's' }; if (e.a === 'j') { e.x = Math.round(Math.random() * 200 - 100) / 100; e.y = Math.round(Math.random() * 200 - 100) / 100; } if (D.doppio) e.l = a < .55 ? 1 : -1;
        const w = O[j % 3 - 1], tutti = q => O.forEach((o, z) => posta.push([k + rit[z], () => o.conferma(q)])); if (!w) tutti(A.accetta(e)); else { e.k = w.k; w.metti({ ...e }); posta.push([k + rit[j % 3 - 1], () => tutti(A.accetta(e))]); } }
      posta.sort((a, b) => a[0] - b[0]); while (posta.length && posta[0][0] <= k) posta.shift()[1](); A.avanza(1); for (const o of O) o.avanza(1); if (A.G.finito) dopo++; }
    const k = Math.floor((A.k - 9) / 3) * 3, cl = o => JSON.stringify(o.G.classifica()), R = mk(false); for (const e of A.log) R.metti({ ...e }); R.avanza(A.k - R.k); assert(A.G.finito, id); for (const o of [...O, R]) { assert.equal(cl(o), cl(A), id + ' ' + n); assert.equal(o.firma(k), A.firma(k), id + ' ' + n); } partite++; }
  console.log('Dispositivi: ' + partite + ' partite identiche su 4 dispositivi'); }
// ---- I sette giochi nuovi
{ const g=gente(3),G=T.crea('bowling',g);while(G.fase==='pronti'&&G.f<.3)G.passo(DT);const id=G.chi;G.giu(g.find(p=>p.id!==id).id);assert.equal(G.fase,'pronti');G.giu(id);G.passo(DT);G.su(id);assert.equal(G.fase,'rotola');
  assert(T.comando('bowling',G,id).doppio);assert(!T.comando('bowling',G,g.find(p=>p.id!==id).id).doppio);G.giu(id);assert.equal(G.gas,1,'senza lato non parte');const v=G.palla.vx;G.giu(id,1);assert(G.palla.vx>v+1);const w=G.palla.vx;G.giu(id,-1);assert.equal(G.palla.vx,w,'una sola puzzetta');assert(!T.comando('bowling',G,id).doppio); }
{ let strike=0,tot=0,canali=0;for(let k=0;k<400;k++){const G=T.crea('bowling',gente(2)),id=G.chi;G.fase='carica';G.p=.6;G.ang=0;G.curva=0;G.premuto=true;G.palla.x=(k%20-9.5)*.05;G.tira();while(G.fase==='rotola')G.passo(DT);tot+=G.presi;if(G.presi===10)strike++}console.log('Bowling: tiro dritto, media '+(tot/400).toFixed(1)+' birilli, strike '+Math.round(strike/4)+'%');assert(tot/400>4&&strike<300); }
{ const g=gente(2),G=T.crea('ruba',g),[a,b]=[...G.om.values()];Object.assign(a,{x:0,y:7.6,dir:1});G.passo(DT);assert.equal(a.oro,0);Object.assign(b,{x:a.x+.5,y:a.y,dir:-1});G.passo(DT);assert.equal(b.oro,-1,'appena presa non si ruba');assert.equal(a.dir,-1);assert.equal(b.dir,1,'chi si scontra torna indietro');a.scudo=a.giro=b.giro=0;Object.assign(b,{x:a.x+.4,y:a.y,dir:-1});G.passo(DT);assert.equal(b.oro,0);assert.equal(a.oro,-1);assert(b.pts>=0); }
{ const G=T.crea('alveare',gente(4));while(!G.porta)G.passo(DT);const p=G.porta;for(let i=0;i<30;i++)G.passo(DT);const altro=[...G.om.values()].find(o=>o!==G.porta),ora=G.porta;Object.assign(altro,{x:ora.x+20,y:ora.y});G.passo(DT);assert.equal(G.porta,altro); }
{ const G=T.crea('ruba',gente(2)),o=G.om.get('g0');G.om.get('g1').x=-9;Object.assign(o,{x:3.9,y:4.9,vy:0,dir:1,salti:0});for(let i=0;i<40;i++)G.passo(DT);assert.equal(o.dir,-1,'il ramo verticale rimanda indietro');assert(o.y>4.8);
  Object.assign(o,{x:2.6,y:4.9,vy:0,dir:1,salti:0});G.passo(DT);G.giu('g0');for(let i=0;i<70;i++)G.passo(DT);assert(o.x>4.6&&o.y<4.9,'saltandolo si scende'); }
{ // Tronco: la rotella muove, il tasto fa la puzzetta; da soli non si cade, spinti sì.
  const G=T.crea('tronco',gente(2)),[a,b]=[...G.om.values()];Object.assign(a,{x:0,y:0});Object.assign(b,{x:90,y:0});G.leva(a.p.id,0,-1);for(let i=0;i<20;i++)G.passo(DT);assert(a.y<-50&&Math.abs(a.x)<5);G.leva(a.p.id,0,0);const y=a.y;for(let i=0;i<20;i++)G.passo(DT);assert(Math.abs(a.y-y)<1,'rotella ferma, scoiattolo fermo');
  G.leva(a.p.id,1,0);for(let i=0;i<200;i++)G.passo(DT);assert(a.vivo,'da solo non cade');G.leva(a.p.id,0,0);Object.assign(a,{x:G.R-100,y:0,kx:0,ky:0,aria:1});Object.assign(b,{x:G.R-30,y:0,kx:0,ky:0});G.giu(a.p.id);for(let i=0;i<60;i++)G.passo(DT);assert(!b.vivo&&a.vivo,'la puzzetta butta giù');assert(T.GIOCHI.tronco.leva); }
for(const v of [0,1])for(const n of [2,10]){ // Cardio: chi non salta mai ruzzola, non prende ghiande in quel secondo, ma arriva lo stesso.
  const G=T.crea('cardio',gente(n),null,v,true);let giri=0;while(!G.finito){const O=[...G.om.values()],p=O.map(o=>o.pts),m=O.map(o=>o.male);G.passo(DT);O.forEach((o,i)=>{if(m[i]>DT){assert.equal(o.pts,p[i]);giri++}});assert(G.t<53)}
  for(const o of G.om.values())assert(o.arrivo>=47.9&&o.pts<100);assert(giri>200); }
{ // Corsa e miniera: chi salta al momento giusto prende tutto e non inciampa mai.
  for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('cardio',gente(2),null,v),o=G.om.get('g0');let urti=0;while(!G.finito){const q=G.cose.find(q=>q.t!=='ghianda'&&q.d-G.S>o.x-.6);if(q){const s=(q.d-G.S-o.x)/G.vel;if(q.t==='basso'?s<.36&&!o.salti:(s<.62&&!o.salti)||(o.salti===1&&o.vy<1&&s<.4))G.giu('g0')}const m=o.male;G.passo(DT);if(o.male>m)urti++}assert.equal(urti,0,'corsa superabile');assert(o.arrivo>47&&G.t>=48&&G.t<52,'al traguardo dopo 48 secondi');assert(o.pts>40)}
  for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('miniera',gente(2),null,v),o=G.om.get('g0');let urti=0;while(!G.finito){const q=G.cose.find(q=>q.t!=='ghianda'&&q.d-o.S>-.8);if(q){const s=(q.d-o.S)/o.v;if(q.t==='basso'?s<.37&&!o.salti:(s<.6&&!o.salti)||(o.salti===1&&o.vy<1.5&&s<.4))G.giu('g0')}const m=o.male;G.passo(DT);if(o.male>m)urti++}assert.equal(urti,0,'miniera superabile');assert.equal(G.classifica()[0][0],'g0')} }
for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('slalom',gente(2),null,v),o=G.om.get('g0');let prese=0,morsi=0;while(!G.finito){const q=G.cose.find(q=>q.t==='ghianda'&&q.d-G.S>-.6);if(q)(q.l>0?G.giu('g0'):G.su('g0'));const p=o.pts;G.passo(DT);if(o.pts>p)prese++;if(o.pts<p)morsi++}assert.equal(morsi,0);assert(prese>28,'slalom superabile '+prese)}
for(const id of ['bowling','ruba','pignatte','canestro','alveare','cardio','centra','miniera','tronco','slalom'])for(const n of id==='miniera'?[2,6,10]:[2,10]){let s=0;for(let q=0;q<6;q++){const g=gente(n),G=T.crea(id,g);let t=0,k=0;while(!G.finito){if(++k%6===0)for(const p of g){const c=T.comando(id,G,p.id);if(Math.random()<.25)G.giu(p.id,c.doppio?1:undefined);else if(Math.random()<.3)G.su(p.id)}G.passo(DT);G.eventi.length=0;t+=DT}s+=t}console.log(`${id} in ${n}: ${Math.round(s/6)} secondi`)}
console.log('26 prove completate, limiti e lanci verificati.');
