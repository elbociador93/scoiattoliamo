// Prove automatiche: npm test
const assert = require('assert'), T = require('./public/giochi.js'), B = require('./public/tabellone.js');
const DT = 1 / 60, gente = n => Array.from({ length: n }, (_, i) => ({ id: 'g' + i, nome: 'G' + i, cappello: 'niente', colore: i }));
for (const id of Object.keys(T.GIOCHI)) for (let n = 2; n <= 10; n++) for (let k = 0; k < 12; k++) {
  if(!T.disponibili(n).includes(id))continue;
  const g = gente(n), S = T.GIOCHI[id].squadre, sq = S && T.squadre(g);
  if (S) { assert(Math.abs(sq[0].length - sq[1].length) <= 1); assert.equal(sq[0].length + sq[1].length, n); }
  const G = T.crea(id, g, sq, k % 2); if (S) assert.equal([...G.om.values()].filter(o => o.gigante).length, n>6?0:n % 2, 'un gigante solo se dispari');
  let t = 0; const giu = {}; while (!G.finito && t < 900) { for (const p of g) if (Math.random() < .06) { giu[p.id] = !giu[p.id]; giu[p.id] ? G.giu(p.id) : G.su(p.id); } G.passo(DT); G.eventi.length = 0; t += DT; for (const o of G.om.values()) assert(!Number.isNaN(o.x === undefined ? o.alt : o.x)); }
  assert(G.finito, `${id} con ${n} deve finire`); const c = G.classifica(); assert.deepEqual(c.flat().sort(), g.map(p => p.id).sort(), id); const s = T.ghiande(c, S); for (const p of g) assert(s[p.id] >= 1 && s[p.id] <= 3); if (c.length > 1) assert(c[0].every(x => s[x] === 3));
}
// Nessuno tocca niente: i giochi finiscono lo stesso.
for (const id of Object.keys(T.GIOCHI)) { const g = gente(5), G = T.crea(id, g, T.squadre(g)); let t = 0; while (!G.finito && t < 900) { G.passo(DT); t += DT; } assert(G.finito, id + ' da fermi'); }
{ // Orso: chi si muove da sveglio scappa, chi sta fermo no.
  const g = gente(2), G = T.crea('orso', g); G.stato = 'sveglio'; G.su0 = 0; G.f = 5; for (const o of G.om.values()) o.x = 400; G.giu('g0'); for (let i = 0; i < 40; i++) G.passo(DT); assert(G.om.get('g0').x < 400); assert.equal(G.om.get('g1').x, 400); }
assert.equal(Object.keys(T.GIOCHI).length,25);
for(let n=2;n<=10;n++){
 const g=gente(n);
 assert.equal(T.disponibili(n).length,n>6?22:25);
 for(const id of ['calcio','volley']){
   assert.equal(T.disponibili(n).includes(id),n<=6);
   if(n>6)assert.throws(()=>T.crea(id,g,T.squadre(g)),RangeError);
 }
 if(n>6)assert.deepEqual(T.selezione(n,['calcio','volley']),T.disponibili(n));
 const L=T.crea('lancio',g);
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
{ // Puzzetta: due tocchi veloci nel calcio; un tasto solo sul tronco, dopo la tregua iniziale.
  const puzza = G => G.eventi.some(e => e[0] === 'puzza'), g = gente(2), C = T.crea('calcio', g, [[g[0]], [g[1]]]); for (let i = 0; i < 200; i++) C.passo(DT); C.eventi = []; C.giu('g0'); C.passo(DT); C.su('g0'); C.passo(DT); C.giu('g0'); C.passo(DT); assert(puzza(C));
  const G = T.crea('tronco', gente(2)); G.passo(DT); G.giu('g0'); G.passo(DT); assert(!puzza(G)); for (let i = 0; i < 200; i++) G.passo(DT); G.giu('g0'); G.passo(DT); assert(puzza(G)); }
// Tabellone
for (const l of ['corto', 'medio', 'lungo']) { const c = B.caselle(l); assert.equal(c[0], ''); assert.equal(c[c.length - 1], 'fine'); }
{ let turni = [], x; for (const l of ['corto', 'medio', 'lungo']) for (let k = 0; k < 200; k++) { const n = 2 + k % 9, st = B.nuovo(l, gente(n).map(p => p.id)); for (x = 0; !st.vincitori && x < 200; x++) { const s = T.ghiande(T.mesc(Object.keys(st.pos)).map(i => [i]), false); B.avanza(st, s); if (!st.vincitori) for (const id of Object.keys(st.pos)) B.speciale(st, id, st.pos[id]); if (!st.vincitori) for (const id of B.ultimi(st)) B.muovi(st, id, 1 + Math.floor(Math.random() * 4)); B.controlla(st); } assert(st.vincitori && st.vincitori.length >= 1); turni.push([l, x]); }
  for (const l of ['corto', 'medio', 'lungo']) { const a = turni.filter(t => t[0] === l).map(t => t[1]); console.log(`Tabellone ${l}: in media ${(a.reduce((p, q) => p + q) / a.length).toFixed(1)} minigiochi`); } }
{ // Stanze: massimo 10, rientro con lo stesso posto, foto controllate.
  const S = require('./stanze'), finto = () => { const w = { out: [], send(o) { this.out.push(o); }, close() { this.chiuso = 1; this.onclose(); }, onclose() {} }; S.apri(w); return w; }, tv = finto(); tv.onmessage({ t: 'tv' }); const st = tv.out[0]; assert.equal(st.t, 'stanza');
  const f = Array.from({ length: 11 }, (_, i) => { const w = finto(); w.onmessage({ t: 'entra', code: st.code.toLowerCase(), nome: ' <b>G' + i + '</b> ' }); return w; }); assert.equal(f[9].out[0].t, 'dentro'); assert(!/[<>]/.test(f[0].out[0].io.nome)); assert.equal(f[10].out[0].t, 'err'); assert.equal(new Set(f.slice(0, 10).map(w => w.out[0].io.colore)).size, 10);
  f[1].onmessage({ t: 'aspetto', foto: 'data:image/svg+xml;base64,AAAA', cappello: 'drago' }); assert.equal(f[1].out.at(-1).io.foto, null); f[1].onmessage({ t: 'aspetto', foto: 'data:image/jpeg;base64,AAAA', cappello: 'fungo' }); assert.equal(f[1].out.at(-1).io.cappello, 'fungo'); assert(f[1].out.at(-1).io.foto);
  const d = f[1].out[0]; f[1].close(); assert.equal(tv.out.at(-1).g.on, false); const w = finto(); w.onmessage({ t: 'entra', code: st.code, token: d.token }); assert.equal(w.out[0].id, d.id); assert(w.out[0].io.foto); w.onmessage({ t: 'b', d: 1 }); assert.deepEqual(tv.out.at(-1), { t: 'b', id: d.id, d: 1 }); w.onmessage({ t: 'j', x: 5, y: 'x' }); assert.deepEqual(tv.out.at(-1), { t: 'j', id: d.id, x: 1, y: 0 });
  const ladro = finto(); ladro.onmessage({ t: 'tv', code: st.code, key: 'x' }); assert.notEqual(ladro.out[0].code, st.code); tv.close(); S.pulisci(Date.now() + 700000); assert(!S.R.has(st.code)); }
for (const f of require('fs').readdirSync(__dirname + '/public').filter(f => f.endsWith('.js'))) new (require('vm').Script)(require('fs').readFileSync(__dirname + '/public/' + f, 'utf8'), { filename: f });

// Controlli delle finestre di contatto, cambio e rilascio
for(const modo of [0,1]){
 const g=gente(10);
 const r=T.crea('raccolta',g,null,modo);
 r.rand=()=>.8;while(r.phase<1.53)r.passo(DT);
 r.giu('g0');assert.equal(r.om.get('g0').pts,2);
 const small=g.slice(0,6),v=T.crea('volley',small,T.squadre(small),modo);
 for(let i=0;i<60*45;i++){
   if(!v.ferma&&v.volo-v.f<.34)v.giu(v.dest.p.id);
   v.passo(DT);assert.equal(v.om.get(v.dest.p.id),v.dest);
 }
 assert(v.scambi>15);assert.deepEqual(v.gol,[0,0]);
 const l=T.crea('lancio',g,null,modo),id=l.chi;l.giu(id);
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
 Object.assign(l.v,{x:299.99,y:2,vy:1});l.passo(DT);
 assert(l.v.x>300&&l.fase==='vola');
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
    if(id==='lancio'&&p.id!==G.chi)assert.equal(a.stato,'attesa');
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
// ---- I sette giochi nuovi
{ const g=gente(3),G=T.crea('bowling',g);while(G.fase==='pronti'&&G.f<.3)G.passo(DT);const id=G.chi;G.giu(g.find(p=>p.id!==id).id);assert.equal(G.fase,'pronti');G.giu(id);G.passo(DT);G.su(id);assert.equal(G.fase,'rotola');
  assert(T.comando('bowling',G,id).doppio);assert(!T.comando('bowling',G,g.find(p=>p.id!==id).id).doppio);G.giu(id);assert.equal(G.gas,1,'senza lato non parte');const v=G.palla.vx;G.giu(id,1);assert(G.palla.vx>v+1);const w=G.palla.vx;G.giu(id,-1);assert.equal(G.palla.vx,w,'una sola puzzetta');assert(!T.comando('bowling',G,id).doppio); }
{ let strike=0,tot=0,canali=0;for(let k=0;k<400;k++){const G=T.crea('bowling',gente(2)),id=G.chi;G.fase='carica';G.p=.6;G.ang=0;G.curva=0;G.premuto=true;G.palla.x=(k%20-9.5)*.05;G.tira();while(G.fase==='rotola')G.passo(DT);tot+=G.presi;if(G.presi===10)strike++}console.log('Bowling: tiro dritto, media '+(tot/400).toFixed(1)+' birilli, strike '+Math.round(strike/4)+'%');assert(tot/400>4&&strike<300); }
{ const g=gente(2),G=T.crea('ruba',g),[a,b]=[...G.om.values()];Object.assign(a,{x:0,y:7.6,dir:1});G.passo(DT);assert.equal(a.oro,0);Object.assign(b,{x:a.x+.5,y:a.y,dir:-1});G.passo(DT);assert.equal(b.oro,-1,'appena presa non si ruba');assert.equal(a.dir,-1);assert.equal(b.dir,1,'chi si scontra torna indietro');a.scudo=a.giro=b.giro=0;Object.assign(b,{x:a.x+.4,y:a.y,dir:-1});G.passo(DT);assert.equal(b.oro,0);assert.equal(a.oro,-1);assert(b.pts>=0); }
{ const G=T.crea('canestro',gente(2)),o=G.om.get('g0'),c=G.ceste[0];Object.assign(o,{st:'vola',x:c.x,y:c.y+.05,vx:0,vy:-6,noce:true,doppio:2});G.passo(DT);assert.equal(o.pts,4);Object.assign(o,{st:'vola',x:c.x,y:c.y-.05,vy:8});G.passo(DT);assert.equal(o.pts,4,'da sotto non vale'); }
{ const G=T.crea('alveare',gente(4));while(!G.porta)G.passo(DT);const p=G.porta;for(let i=0;i<30;i++)G.passo(DT);const altro=[...G.om.values()].find(o=>o!==G.porta),ora=G.porta;Object.assign(altro,{x:ora.x+20,y:ora.y});G.passo(DT);assert.equal(G.porta,altro); }
{ const G=T.crea('centra',gente(2)),o=G.om.get('g0');Object.assign(o,{st:'vola',x:G.centro,y:.01,vx:0,vy:-3});G.passo(DT);assert.equal(o.pts,3); }
{ const G=T.crea('ruba',gente(2)),o=G.om.get('g0');G.om.get('g1').x=-9;Object.assign(o,{x:3.9,y:4.9,vy:0,dir:1,salti:0});for(let i=0;i<40;i++)G.passo(DT);assert.equal(o.dir,-1,'il ramo verticale rimanda indietro');assert(o.y>4.8);
  Object.assign(o,{x:2.6,y:4.9,vy:0,dir:1,salti:0});G.passo(DT);G.giu('g0');for(let i=0;i<70;i++)G.passo(DT);assert(o.x>4.6&&o.y<4.9,'saltandolo si scende'); }
{ const G=T.crea('pignatte',gente(2)),o=G.om.get('g0'),b=G.bers[0];Object.assign(o,{st:'vola',x:9.4,y:1.15,vx:0,vy:-4,gas:0});G.passo(DT);assert(o.doppio>2.9);for(let i=0;i<60;i++)G.passo(DT);const pt=o.pts;for(const q of G.bers)q.viva=q===b;Object.assign(b,{tipo:'pignatta',nata:-9});Object.assign(o,{st:'vola',x:G.bx(b),y:b.y-.7,vx:0,vy:0});G.passo(DT);assert.equal(o.pts,pt+2);for(let i=0;i<180;i++)G.passo(DT);assert.equal(o.doppio,0); }
{ const G=T.crea('canestro',gente(2)),o=G.om.get('g0');Object.assign(o,{st:'vola',x:-8,y:3,vx:0,vy:-3,gas:1});for(let i=0;i<9;i++){G.giu('g0');G.su('g0');for(let k=0;k<12;k++)G.passo(DT)}assert(o.st==='vola'&&o.gas===1,'puzzette infinite in volo'); }
{ // Tronco: la rotella muove, il tasto fa la puzzetta; da soli non si cade, spinti sì.
  const G=T.crea('tronco',gente(2)),[a,b]=[...G.om.values()];Object.assign(a,{x:0,y:0});Object.assign(b,{x:90,y:0});G.leva(a.p.id,0,-1);for(let i=0;i<20;i++)G.passo(DT);assert(a.y<-50&&Math.abs(a.x)<5);G.leva(a.p.id,0,0);const y=a.y;for(let i=0;i<20;i++)G.passo(DT);assert(Math.abs(a.y-y)<1,'rotella ferma, scoiattolo fermo');
  G.leva(a.p.id,1,0);for(let i=0;i<200;i++)G.passo(DT);assert(a.vivo,'da solo non cade');G.leva(a.p.id,0,0);Object.assign(a,{x:G.R-100,y:0,kx:0,ky:0,aria:1});Object.assign(b,{x:G.R-30,y:0,kx:0,ky:0});G.giu(a.p.id);for(let i=0;i<60;i++)G.passo(DT);assert(!b.vivo&&a.vivo,'la puzzetta butta giù');assert(T.GIOCHI.tronco.leva); }
{ // Corsa e miniera: chi salta al momento giusto prende tutto e non inciampa mai.
  for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('cardio',gente(2),null,v),o=G.om.get('g0');let urti=0;while(!G.finito){const q=G.cose.find(q=>q.t!=='ghianda'&&q.d-G.S>o.x-.6);if(q){const s=(q.d-G.S-o.x)/G.vel;if(q.t==='basso'?s<.36&&!o.salti:(s<.62&&!o.salti)||(o.salti===1&&o.vy<1&&s<.4))G.giu('g0')}const m=o.male;G.passo(DT);if(o.male>m)urti++}assert.equal(urti,0,'corsa superabile');assert(o.pts>40)}
  for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('miniera',gente(2),null,v),o=G.om.get('g0');let urti=0;while(!G.finito){const q=G.cose.find(q=>q.t!=='ghianda'&&q.d-o.S>-.8);if(q){const s=(q.d-o.S)/o.v;if(q.t==='basso'?s<.37&&!o.salti:(s<.6&&!o.salti)||(o.salti===1&&o.vy<1.5&&s<.4))G.giu('g0')}const m=o.male;G.passo(DT);if(o.male>m)urti++}assert.equal(urti,0,'miniera superabile');assert.equal(G.classifica()[0][0],'g0')} }
for(const v of [0,1])for(let k=0;k<20;k++){const G=T.crea('slalom',gente(2),null,v),o=G.om.get('g0');let prese=0,morsi=0;while(!G.finito){const q=G.cose.find(q=>q.t==='ghianda'&&q.d-G.S>-.6);if(q)(q.l>0?G.giu('g0'):G.su('g0'));const p=o.pts;G.passo(DT);if(o.pts>p)prese++;if(o.pts<p)morsi++}assert.equal(morsi,0);assert(prese>28,'slalom superabile '+prese)}
{ let s=0;for(let k=0;k<300;k++){const G=T.crea('centra',gente(2));assert(G.oro&&G.oro.d<1,'ghianda raggiungibile');s=Math.max(s,G.oro.d)}}
for(const id of ['bowling','ruba','pignatte','canestro','alveare','cardio','centra','miniera','tronco','slalom'])for(const n of id==='miniera'?[2,6]:[2,10]){let s=0;for(let q=0;q<6;q++){const g=gente(n),G=T.crea(id,g);let t=0,k=0;while(!G.finito){if(++k%6===0)for(const p of g){const c=T.comando(id,G,p.id);if(Math.random()<.25)G.giu(p.id,c.doppio?1:undefined);else if(Math.random()<.3)G.su(p.id)}G.passo(DT);G.eventi.length=0;t+=DT}s+=t}console.log(`${id} in ${n}: ${Math.round(s/6)} secondi`)}
console.log('25 prove completate, limiti e lanci verificati.');
