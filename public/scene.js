// Come si vedono i minigiochi, il tabellone, l'ingresso e il podio.
(function (W) {
const M = W.MONDO, S = W.SCOIATTOLO, TAU = Math.PI * 2; if (!M) return; const T = M.T, P = M.piatto, C = p => S.COLORI[p.colore], SQ = ['#e8433a', '#2f7be0'], { mat, mesh, palla, tornio } = S;
const verso = a => Math.atan2(Math.cos(a), Math.sin(a)); // dall'angolo sul campo al lato in cui guarda
const base = (g, o = {}) => { M.prato(g, o.prato, o.y || 0); M.colline(g, o.cz || -36); M.nuvole(g, o.ny || 14, o.nz || -40); };
function legno(g, x, y, z, sx, sy, sz, col = '#a8713f') { const o = mesh(new T.BoxGeometry(1, 1, 1), mat(col), x, y, z, sx, sy, sz); o.receiveShadow = true; g.add(o); return o; }
function omino(G, o, y, maglia) { if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); M.scoiattolo(o.p, { x: o.x / 50, y, z: o.z3, s: o.r / 27 * .78, ang: o.guarda, t: G.t + o.p.colore, corre: o.tieni, um: o.urto > .1 ? 'ko' : '', colore: maglia }); }
// Quattro settori animati indipendenti, una sola mesh per settore.
function tribune(g) {
  g.userData.tifo=[];
  const geom=new T.SphereGeometry(1,10,7), materiale=mat('#ffffff');
  for(let i=0;i<4;i++){
    const lato=i<2?0:1, x0=[-9,-4,4,9][i];
    legno(g,x0,.29,-7,4.95,.58,1.95,'#804525');
    legno(g,x0,.7,-7.55,4.95,.64,.98,'#a96230');
    legno(g,x0,.42,-6,4.92,.36,.15,SQ[lato]);
    const folla=new T.InstancedMesh(geom,materiale,16*9);
    const o=new T.Object3D(), tinta=new T.Color();
    let j=0;
    for(let k=0;k<16;k++){
      const x=x0+(k%8-3.5)*.599, z=k<8?-6.53:-7.48, y=(k<8?.81:1.26)+.04*Math.sin(33*k);
      const pelo=['#b85c26','#843820','#e7862c','#c97646'][(i+k)%4];
      function parte(a,b,c,h,u,v,col){
        o.position.set(x+a,y+b,z+c);o.scale.set(h,u,v);o.updateMatrix();
        folla.setMatrixAt(j,o.matrix);folla.setColorAt(j++,tinta.set(col));
      }
      parte(0,0,0,.224,.28,.19,SQ[lato]);parte(0,.29,0,.26,.23,.22,pelo);
      parte(0,.23,.18,.15,.09,.08,'#ffe7bb');
      for(const d of [-1,1]){
        parte(d*.16,.47,0,.075,.132,.075,pelo);
        parte(d*.09,.346,.2,.04,.05,.038,'#311620');
        parte(d*.23,.12,.02,.057,.14,.08,pelo);
      }
    }
    g.add(folla);g.userData.tifo.push(folla);
    const bandiera=mesh(new T.ConeGeometry(.235,.64,3),mat(SQ[lato]),x0,2.52,-8);
    bandiera.rotation.z=-Math.PI/2;
    legno(g,x0-.29,1.59,-8,.048,2.37,.048,'#fff0c4');g.add(bandiera);
  }
}
function festa(G){
  M.gruppo.userData.tifo.forEach((f,i)=>{
    const gol=G.ferma>0&&G.ultimo===(i>>1);
    f.position.y=(gol ? .45 : .055)*Math.max(0,Math.sin(G.t*(gol?12:5)+i*1.7));
    f.updateMatrix();
  });
  if(G.ferma<=0)return;
  const c=M.c, t=1.8-G.ferma, R=M.seme(11);
  c.save();c.globalAlpha=Math.min(1,G.ferma*2.7);
  for(let i=0;i<128;i++){
    const d=i%2?1:-1, u=t-R()*.22;
    const px=640+d*(620-u*(120+R()*530)), py=550-u*(600+R()*580)+515*u*u;
    if(u<0)continue;
    c.save();c.translate(px,py);c.rotate(i+u*8);
    c.fillStyle=[SQ[G.ultimo],'#ffcd31','#fff6cf'][i%3];
    c.fillRect(-6,-3,13,7*Math.cos(u*11+i));c.restore();
  }
  c.restore();
}

// Le targhette cercano uno spazio libero attorno ai piedi, lontano dalla ghianda.
function nomiLiberi(items,ball){
 const busy=items.map(({x,z,size})=>{const [a,b]=M.punto(x,0,z);return [a,b-size*39,size*33,size*41]});
 if(ball)busy.push([ball[0],ball[1],43,43]);
 for(const {o,x,z,col} of items){
   const [a,b]=M.punto(x,0,z),c=M.c;c.font='800 16px Grandstander';
   const fits=(x,y,w)=>x>w+8&&x<1272-w&&y>111&&y<697&&!busy.some(([u,v,r,h])=>Math.abs(u-x)<w+r+3&&Math.abs(v-y)<h+14);
   for(const name of [o.p.nome,o.p.nome.slice(0,3)]){
     c.font='800 16px Grandstander';const w=c.measureText(name).width/2+12;
     const spot=[[0,21],[0,51],[w+26,15],[-w-26,15],[w+38,-19],[-w-38,-19],[0,-110]].find(([i,j])=>fits(a+i,b+j,w));
     if(!spot)continue;
     const [i,j]=spot;if(i||j>30){c.beginPath();c.moveTo(a,b+3);c.lineTo(a+i,b+j);c.lineWidth=2;c.strokeStyle=col;c.stroke()}
     P.etichetta(a+i,b+j,name,col,16);busy.push([a+i,b+j,w,14]);break;
   }
 }
}
const GIOCO = {
  calcio: {
    scena(g) { base(g, { cz: -40 }); tribune(g); const t = M.tela(1120, 494, (x, w, h) => { for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#419957' : '#56ad58'; x.fillRect(i * 112, 0, 112, h); }
      const rand=M.seme(47);
      for(let j=0;j<18000;j++){x.fillStyle=j%2?'#ffffff14':'#00322214';x.fillRect(rand()*w,rand()*h,2,4);}
      for(const a of [0,w])for(const b of [0,h]){x.strokeStyle='#ffffff';x.lineWidth=5;x.beginPath();x.arc(a,b,36,0,7);x.stroke();}
       x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(4, 4, w - 8, h - 8); x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 84, 0, 7); x.stroke(); x.strokeRect(-4, h / 2 - 130, 124, 260); x.strokeRect(w - 120, h / 2 - 130, 124, 260); });
      const f = new T.Mesh(new T.PlaneGeometry(22.4, 9.88), new T.MeshStandardMaterial({ map: t, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.y = .02; f.receiveShadow = true; g.add(f);
      const tr = new T.CylinderGeometry(.17, .17, 1, 10), m = mat('#9a6336'), k = mat('#e8c08a'); for (let i = 0; i < 8; i++) for (const z of [-5.25, 5.25]) { const o = mesh(tr, m, -9.8 + i * 2.8, .17, z, 1, 2.7, 1); o.rotation.z = Math.PI / 2; g.add(o, palla(k, -11.2 + i * 2.8, .2, z, .22, .22, .22)); } for (const x of [-11.45, 11.45]) for (const z of [-3.6, 3.6]) { const o = mesh(tr, m, x, .17, z, 1, 3, 1); o.rotation.x = Math.PI / 2; g.add(o); }
      const rete = M.tela(128, 128, (x) => { x.clearRect(0, 0, 128, 128); x.strokeStyle = '#fff'; x.lineWidth = 7; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } }); rete.wrapS = rete.wrapT = T.RepeatWrapping; rete.repeat.set(3, 2); const mr = new T.MeshStandardMaterial({ map: rete, transparent: true, alphaTest: .3, side: T.DoubleSide });
      [[-1, 0], [1, 1]].forEach(([s, i]) => { const c = mat(SQ[i]), X = s * 11.2; for (const z of [-1.95, 1.95]) { g.add(mesh(new T.CylinderGeometry(.13, .13, 2, 14), c, X, 1, z)); } const o = mesh(new T.CylinderGeometry(.13, .13, 4.1, 14), c, X, 2, 0); o.rotation.x = Math.PI / 2; g.add(o); const r1 = new T.Mesh(new T.PlaneGeometry(3.9, 2.2), mr); r1.position.set(X + s * 1.1, 1, 0); r1.rotation.y = Math.PI / 2; const r2 = new T.Mesh(new T.PlaneGeometry(1.1, 3.9), mr); r2.position.set(X + s * .55, 2, 0); r2.rotation.x = Math.PI / 2; g.add(r1, r2); for (const z of [-1.95, 1.95]) { const q = new T.Mesh(new T.PlaneGeometry(1.1, 2), mr); q.position.set(X + s * .55, 1, z); g.add(q); } });
      M.foresta(g, [...M.siepe(-9.5, -24, 24, 2.7, 1.05, 2), ...M.siepe(-16, -30, 30, 3.2, 1.4, 5), [-16, -2, .9], [16.5, -3, .95], [-17, 4, .8], [17.5, 3.5, .8]]); M.foglie(g, 260, 46, 26, .03, 11.6);  M.fungo(g, 13.8, 5.6, .8); M.sasso(g, -13.6, 5.4, .8); },
    cam: [[0, 18.6, 14.5], [0, 0, -.4], 40],
    disegna(G, dt) { const b = G.palla, U = 50 * G.K, z = y => (y - 395) / U, x = v => (v - 640) / U, O = [...G.om.values()]; for (const o of O) { const X = x(o.x), Z = z(o.y); if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); const s = o.r / 27 * .82 / G.K; if (o.tieni) M.freccia(X, 0, Z, o.a, SQ[o.s], true, o.r / 27 / G.K); M.anello(X, 0, Z, o.r / U * 1.35, SQ[o.s], o.aria); M.scoiattolo(o.p, { x: X, z: Z, s, ang: o.guarda, t: G.t + o.p.colore, corre: o.tieni, um: o.urto > .1 ? 'ko' : G.ferma > 0 && G.ultimo === o.s ? 'felice' : G.ferma>0?'ko':'', colore: SQ[o.s] }); }
       festa(G); M.pallone(x(b.x), b.r / U, z(b.y), b.r / U * 1.05, b.vx / U, b.vy / U, G.ferma>0 ? 0 : dt); for (const n of G.nubi) M.nube(x(n.x), .4, z(n.y + 20), n.r / U, n.v); const ball=M.punto(x(b.x),b.r/U,z(b.y));bordo(M.c,...ball,32/G.K,'#fff5b9',3);nomiLiberi(O.map(o=>({o,x:x(o.x),z:z(o.y),size:o.r/27/G.K,col:SQ[o.s]})),ball); P.punteggio(G.gol, G.oro ? 'GOL D’ORO' : null, G.dur, SQ); if (G.ferma > 0) P.grido('GOOOL!', SQ[G.ultimo], 1.8 - G.ferma); },
  },
  tronco: {
    scena(g) { base(g, { y: -11, cz: -40, ny: 6 }); const c = M.ceppo(1, 11, 64); c.position.y = -5.5; c.userData.vivo = 1; g.userData.c = c; g.add(c); const R = M.seme(3), a = []; for (let i = 0; i < 46; i++) { const w = i / 46 * TAU, q = 15 + R() * 13; if (Math.sin(w) < .55) a.push([Math.cos(w) * q * 1.2, Math.sin(w) * q - 3, 1.5 + R() * .9, -11]); } M.foresta(g, a, 9); M.foglie(g, 200, 50, 36, -10.9); },
    cam: [[0, 19.8, 13.4], [0, -.25, .6], 43],
    disegna(G, dt) { const R = G.R / 50, c = M.gruppo.userData.c, O = [...G.om.values()]; c.scale.set(R + .12, 1, R + .12); for (const o of O) { const X = o.x / 50, Z = o.y / 50; if (o.vivo) { if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); if (o.tieni) M.freccia(X, 0, Z, o.a, C(o.p), true, o.r / 27); M.anello(X, 0, Z, o.r / 50 * 1.35, C(o.p), o.aria); M.scoiattolo(o.p, { x: X, z: Z, s: o.r / 27 * 1, ang: o.guarda, t: G.t + o.p.colore, corre: o.tieni, um: o.urto > .1 ? 'ko' : G.finito ? 'felice' : '' }); } else if (o.cade < 1.5) { const k = 1 + o.cade * .22; M.scoiattolo(o.p, { x: X * k, z: Z * k, y: 2.2 * o.cade - 13 * o.cade ** 2, s: 1, ang: o.guarda || 0, t: G.t, um: 'urlo', rx: o.cade * 5 }); } }
      for (const n of G.nubi) M.nube(n.x / 50, .4, n.y / 50, n.r / 50, n.v); nomiLiberi(O.filter(o=>o.vivo).map(o=>({o,x:o.x/50,z:o.y/50,size:o.r/27,col:C(o.p)}))); P.orologio(G.dur); },
  },
  lancio: {
    scena(g) { base(g, { cz: -40, ny: 11 }); g.userData.prato = g.children[0].material.map; const w = g.userData.scorre = new T.Group(); g.add(w); const a = [], R = M.seme(31); for (let i = 0; i < 15; i++) a.push([i * 2.667 + (R() - .5), -6.5 - R() * 3, .95 + R() * .4]); for (let i = 0; i < 12; i++) a.push([i * 3.333 + (R() - .5), -13 - R() * 4, 1.4 + R() * .5]); const P2 = []; for (const k of [-1, 0, 1]) for (const [x, z, s] of a) P2.push([x + k * 40, z, s]); M.foresta(w, P2, 14); for (const k of [-1, 0, 1]) for (const [x, z, s, c] of [[4, -3.6, .7], [17, -4, 1], [28, -3.4, .6, '#e58a2b']]) M.fungo(w, x + k * 40, z, s, c);
      // Il sottobosco scorre con la pista. Le due file di alberi restano sul fondo.
      for(const k of [-1,0,1]){
        const tratto=new T.Group();tratto.position.x=40*k+20;w.add(tratto);
        M.foglie(tratto,165,40,6,.055);
        for(const [x,z,r] of [[-16,-3,.56],[-6,-4,.8],[-5,-3,.38],[8,-3.3,.52],[15,-4,.77]])M.sasso(tratto,x,z,r);
      }
      const pi = g.userData.pista = new T.Mesh(new T.PlaneGeometry(90, 3), mat('#dcb679')); pi.rotation.x = -Math.PI / 2; pi.position.y = .02; pi.receiveShadow = true; g.add(pi); const le = g.userData.leva = new T.Group(); le.userData.vivo = 1; const ce = M.ceppo(.9, 1); ce.position.y = .5; ce.userData.vivo = 1; le.add(ce); g.add(le); },
    cam: [[4, 5.2, 19], [4, 4.6, 0], 40],
    disegna(G, dt, R) {
      const u = M.gruppo.userData, v = G.v, vola = G.fase === 'vola' || G.fase === 'fermo', o = G.ora, cx = Math.max(0, v.x - 1), X = x => x - cx; u.scorre.position.x = -(cx % 40); u.scorre.updateMatrix(); u.prato.offset.x = cx * 14 / 220 % 1; u.leva.position.x = X(0); u.leva.visible = cx < 25; u.leva.updateMatrix(); const pc = v.p * (G.fase === 'carica' ? 1 : 0);
      if (R) M.camera([12.6, 6.5, 30], [12.8, 5.6, 0], 24.8); else M.camera([6.6 + (vola ? Math.min(1, G.f) * .6 : 0), 7.3, 26], [6.8, 7.2, 0], 41); // più lontano e spostato avanti: si vede cosa arriva
      if (cx < 25) M.fungone(X(0), 1, 0, .95, 1 - pc * .45);
      for (const q of G.pista) { const x = X(q.x); if (x < -17 || x > (R ? 40 : 26)) continue; if (q.t === 'tronco') M.palo(x, q.h, q.r); if (q.t === 'fungo') M.fungone(x, 0, 0, 1.65, 1-.34*Math.exp(-8*(G.t-q.urto))*Math.cos(24*(G.t-q.urto))); if (q.t === 'ape') M.ape(x, q.y + Math.sin(G.t * 2 + q.f) * .8, 0, G.t); if (q.t === 'cerchio') M.cerchio(x, q.y, 0, G.t); if (q.t === 'ghianda' && !q.preso) M.ghianda(x, q.y, 0, .74, G.t * 2.5 + q.x, true); }
      const c = M.c;
      if(v.boost>0&&G.fase==='vola'){
        const [ax,ay]=M.punto(X(v.x),v.y+.85,0);c.save();c.globalAlpha=v.boost/.27;
        for(let j=0;j<1+4*v.forza;j++){box(c,ax-80-j*12,ay+(j-2)*12,(40+j*10)*v.forza,5,3,j%2?'#ffd645':'#fff8c6')}
        c.restore();
      }
      for (let m = Math.max(50, Math.ceil((cx - 14) / 50) * 50); m < cx + (R ? 36 : 24); m += 50) { const q = M.punto(X(m), .1, 2.1); P.etichetta(q[0], q[1], m + ' m', '#fff', 20); }
      if (o) { const y = G.fase === 'pronti' || G.fase === 'carica' ? 1.72 - pc * .33 : v.y; M.scoiattolo(o.p, { x: X(v.x), y, z: 0, s: 1.15, ang: Math.PI / 2 - (vola && G.fase !== 'fermo' ? .25 : .75), rx: G.fase === 'vola' && !v.fermo ? v.male > 0 ? G.t * 14 : .85 - Math.max(-.5, Math.min(.5, v.vy * .07)) : 0, t: G.t, gonfio: pc * .7, um: v.male > 0 ? 'ko' : G.fase === 'carica' ? 'sforzo' : G.fase === 'fermo' || v.bene > 0 ? 'felice' : '' }); if(!vola)M.nome(o.p,X(v.x),y+2.55,0,-12,18); }
      for (const n of G.nubi) M.nube(X(n.x), n.y, 0, n.r, n.v);
      if (R) return hudLancio(G, R, vola);
      // La classifica lascia spazio alla traiettoria durante il volo.
      const L1 = G.ordine, h = Math.min(38, 400 / L1.length); c.font = '800 19px Grandstander'; if(!vola&&G.fase!=='classifica')L1.forEach((q, i) => { const y = 118 + i * h, tocca = q === o; c.fillStyle = tocca ? '#fff4d9' : 'rgba(58,33,24,.78)'; c.beginPath(); c.roundRect(16, y - h / 2 + 2, 232, h - 4, 11); c.fill(); c.fillStyle = C(q.p); c.beginPath(); c.arc(34, y, 8, 0, 7); c.fill(); c.font = `800 ${h > 34 ? 19 : 17}px Grandstander`; c.textBaseline = 'middle'; c.fillStyle = tocca ? M.INK : '#fff'; c.textAlign = 'left'; c.fillText(`${i + 1}. ${q.p.nome}`, 50, y + 1,130); c.textAlign = 'right'; c.fillText(q.tot, 238, y + 1); });
      if (G.fase !== 'classifica') P.cartello(`Turno ${G.turno} di 2`);
      if(G.fase==='pronti')P.etichetta(700,255,'Tieni premuto entro '+Math.ceil(7-G.f)+' s','#154737',23);
      if (G.fase === 'pronti') P.testo('Tocca a ' + o.p.nome + '!', 700, 190, 54, C(o.p) === '#3d4a6b' ? '#fff4d9' : C(o.p));
      if (G.fase === 'carica') { c.fillStyle = M.INK; c.beginPath(); c.roundRect(480, 158, 440, 50, 18); c.fill(); c.fillStyle = v.p > .85 ? '#2ea55a' : v.p > .5 ? '#ffc62e' : '#e8433a'; c.beginPath(); c.roundRect(488, 166, Math.max(20, 424 * v.p), 34, 12); c.fill(); }
      if (vola) { P.etichetta(160,54,o.p.nome,C(o.p),23);
        box(c,160,119,252,76,22,'#142d35ef');
        scrivi(c,G.rimaste?'Spinte '+G.rimaste+'/4':'Spinte finite',107,116,21,'#fff5cd',124);
        for(let j=0;j<4;j++){
          const h=37-8*j;
          box(c,187+24*j,136-h/2,18,h,5,j<v.spinte?'#486064':j===v.spinte?'#ffcd49':'#93e4ad');
        }
        if(v.salti)P.etichetta(160,182,'Rimbalzi '+v.salti,'#15644b',20);
        P.testo(Math.round(v.x) + ' m', 1250, 66, 46, '#fff4d9', 'right'); const g = v.gh; P.testo(g + (g === 1 ? ' ghianda' : ' ghiande'), 1250, 116, 26, '#ffc62e', 'right');  }
      if (G.fase === 'fermo') { P.testo(v.tot + ' punti', 740, 152, 49, '#ffc62e'); P.testo(`${v.metri} metri + ${v.gh} ${v.gh === 1 ? 'ghianda' : 'ghiande'}`, 740, 205, 24, '#fff'); }
      if (G.fase === 'classifica') { P.velo(.45); P.cartello(G.turno < 2 ? `Classifica dopo il turno ${G.turno}` : 'Classifica finale'); const n = L1.length, hh = Math.min(62, 520 / n); L1.forEach((q, i) => { const y = 150 + i * hh; c.fillStyle = i ? '#fff4d9' : '#ffc62e'; c.beginPath(); c.roundRect(330, y - hh / 2 + 3, 620, hh - 6, 15); c.fill(); c.lineWidth = 4; c.strokeStyle = M.INK; c.stroke(); c.fillStyle = C(q.p); c.beginPath(); c.arc(364, y, 13, 0, 7); c.fill(); c.stroke(); c.fillStyle = M.INK; c.textBaseline = 'middle'; c.font = `${Math.min(26, hh * .5)}px Chango`; c.textAlign = 'left'; c.fillText(`${i + 1}. ${q.p.nome}`, 392, y + 1,310); c.textAlign = 'right'; c.fillText(q.tot, 930, y + 1); c.font = '800 18px Grandstander'; c.fillText(q.punti.join(' + '), 820, y + 1); }); if (G.turno < 2) P.testo(`Riparte ${L1[0].p.nome}`, 640, 688, 28, '#fff4d9'); }
    },
  },
  orso: {
    scena(g) { base(g, { cz: -38 }); const t = M.tela(1024, 640, (x, w, h) => { x.fillStyle = '#e3bf82'; x.fillRect(0, 0, w, h); const R = M.seme(2); for (let i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(160,110,55,.22)' : 'rgba(255,235,190,.35)'; x.beginPath(); x.ellipse(R() * w, R() * h, 4 + R() * 14, 2 + R() * 5, 0, 0, 7); x.fill(); } }); const f = new T.Mesh(new T.PlaneGeometry(26, 11.5), new T.MeshStandardMaterial({ map: t, roughness: 1 })); f.rotation.x = -Math.PI / 2; f.position.set(0, .015, .4); f.receiveShadow = true; g.add(f); const li = new T.Mesh(new T.PlaneGeometry(.2, 11.5), new T.MeshStandardMaterial({ color: '#fff' })); li.rotation.x = -Math.PI / 2; li.position.set(-9.3, .03, .4); g.add(li);
      const k = M.tela(64, 736, x => { for (let i = 0; i < 46; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e8433a' : '#fff4d9'; x.fillRect(j * 16, i * 16, 16, 16); } }), q = new T.Mesh(new T.PlaneGeometry(.9, 11.5), new T.MeshStandardMaterial({ map: k })); q.rotation.x = -Math.PI / 2; q.position.set(6, .03, .4); g.add(q);
      const gr = mat('#8d8a7c'); for (const [x, y, z, a, b, c] of [[11.8, 1.6, -5, 3, 3, 2.4], [14, 3, -2, 2.6, 4.4, 3.4], [13.8, 2.4, 3, 2.4, 3.2, 3], [9.4, 1, -6.4, 2, 1.7, 1.4]]) { const o = mesh(new T.DodecahedronGeometry(1, 1), gr, x, y, z, a, b, c); g.add(o); } M.foresta(g, [...M.siepe(-8.5, -24, 24, 2.7, 1.05, 6), ...M.siepe(-15, -30, 30, 3.2, 1.45, 3)]); M.foglie(g, 220, 44, 24, .04, 12.8); M.fungo(g, -8, -6.5, 1); M.fungo(g, 1, -6.8, .8, '#e58a2b'); M.sasso(g, -3, -6.7, .7); },
    cam: [[0, 17.6, 12.9], [.5, .15, .55], 41],
    disegna(G, dt) { const n = G.g.length, w = Math.min(1.7, 10.5 / n), s = n > 6 ? .66 : .91, O = [...G.om.values()], X = o => -9 + o.x * 15 / G.META + (o.arrivo ? .8 : 0), Z = o => .5 + (o.i - (n - 1) / 2) * w; M.orso(10.65, .3, G.stato, G.t); for (const o of O) M.scoiattolo(o.p, { x: X(o), z: Z(o), s, ang: o.via > 0 ? -Math.PI / 2 : o.tieni || o.x > 0 ? 1.2 : .7, t: G.t * (o.via > 0 ? 1.4 : .8) + o.i, corre: o.via > 0 || (o.tieni && !o.arrivo && !G.finito), um: o.via > 0 ? 'urlo' : o.arrivo ? 'felice' : '' }); for (const q of G.nubi) M.nube(-9 + q.x * 15 / G.META, .4, Z(q.o), q.r / 80, q.v);
      nomiLiberi(O.map(o=>({o,x:X(o),z:Z(o),size:s,col:C(o.p)}))); P.orologio(G.dur); const st = G.stato; P.cartello(st === 'sveglio' ? 'FERMI!' : st === 'muove' ? 'Si muove…' : 'Dorme', st === 'sveglio' ? '#e8433a' : st === 'muove' ? '#ffc62e' : '#2ea55a'); if (st === 'dorme') for (let i = 0; i < 3; i++) { const v = (G.t * .4 + i / 3) % 1, q = M.punto(7.6 - v * .8, 3.2 + v * 2.4, 0); M.c.globalAlpha = 1 - v; P.testo('Z', q[0], q[1], 24 + v * 26, '#fff'); M.c.globalAlpha = 1; } },
  },
};
GIOCO.volley={
 cam:[[0,12.3,15.4],[0,.35,.35],41],
 scena(g){
   base(g);M.foresta(g,M.siepe(-10,-23,23,3,1.26));tribune(g);
   legno(g,0,0,0,20,.08,10,'#edb974');
   for(const z of [-5,5]){
     legno(g,0,.07,z,20,.05,.1,'#fff4d9');legno(g,0,1.2,z,.42,2.4,.42,'#763c1e');
   }
   for(const x of [-10,10])legno(g,x,.07,0,.1,.05,10,'#fff4d9');
   for(let z=-5;z<=5;z+=.5)legno(g,0,1.32,z,.033,1.55,.033,'#38241c');
   for(let i=0;i<4;i++)legno(g,0,.55+i*.39,0,.054,.042,10,'#fff4d9');
   legno(g,0,2.12,0,.34,.2,10.2,'#fff8e6');legno(g,0,.02,0,.16,.14,10,'#fff4d9'); // fascia larga: la rete si vede anche dall'alto
 },
 disegna(G,dt){
   const k=1/G.K,u=v=>v*k,V=G.palle.filter(b=>b.viva);
   for(const b of G.palle)if(b.viva||b.attesa>.9&&b.scambi!==undefined){
     M.pallone(u(b.x),u(b.y),u(b.z),.6*k,b.viva?b.vx*k:0,b.viva?b.vz*k:0,b.viva?dt:0);
     if(b.viva){const q=Math.max(0,Math.min(1,b.arrivo/1.8));M.anello(u(b.tx),.06,u(b.tz),(.75+q*1.3)*k,'#ffed51',1);M.anello(u(b.tx),.06,u(b.tz),.7*k,b.tx<0?SQ[0]:SQ[1],1);M.anello(u(b.x),.05,u(b.z),.4*k,'#704221',1)}
   }
   for(const o of G.om.values()){
     const x=u(o.x),z=u(o.z),y=Math.sin(o.salto*Math.PI/.5)*.8*k;if(o.tieni)o.guarda=verso(o.a);else o.guarda=o.s?-.96:.96;
     M.anello(x,.06,z,.78*k,SQ[o.s],1);
     M.scoiattolo(o.p,{x,z,y:.08+y,ang:o.guarda,t:G.t+o.p.colore,s:.95*k,corre:o.tieni&&!o.salto,um:o.salto||G.t-(G.festa??-9)<1.2&&G.ultimo===o.s?'felice':G.t-(G.festa??-9)<1.2?'ko':'',colore:SQ[o.s]});
   }
   for(const n of G.nubi)M.nube(u(n.x),u(n.y),u(n.z),n.r*k,n.v);
   const palle=V.map(b=>M.punto(u(b.x),u(b.y),u(b.z)));for(const q of palle)bordo(M.c,...q,30*k,'#fff5b9',3);
   nomiLiberi([...G.om.values()].map(o=>({o,x:u(o.x),z:u(o.z),size:.95*k,col:SQ[o.s]})),palle[0]||[-99,-99]);
   for(const q of G.pezzi){const v=(G.t-q.t)/.9,[a,b]=M.punto(u(q.x),u(q.y),u(q.z));M.c.globalAlpha=1-v*v;P.testo(q.testo,a,b-v*50,34,'#ffe14d');M.c.globalAlpha=1}
   P.punteggio(G.gol,null,G.dur,SQ);
   if(G.t-(G.festa??-9)<1.2)P.etichetta(640,128,G.ultimo?'Punto ai Blu!':'Punto ai Rossi!',SQ[G.ultimo],28);
 }
};
const coloriPiste={pesca:['#3789ae','#42adc2'],slalom:['#3284b7','#5bbbd7'],miniera:['#7c6373','#966f69'],forno:['#c98050','#e4a462'],razzo:['#6d8bc5','#92bad9'],memoria:['#383e6d','#4e5984'],ritmo:['#774886','#946499'],sprint:['#b76040','#cb7350']};
// Spazio riservato ai segnali, sopra le corsie. I nomi e i punti restano sotto.
function box(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()}
function scrivi(c,msg,x,y,size,color,width){c.font='900 '+size+'px Grandstander';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(String(msg),x,y,width)}
function bordo(c,x,y,r,col,lw=4,end=1){c.beginPath();c.arc(x,y,r,-Math.PI/2,TAU*end-Math.PI/2);c.strokeStyle=col;c.lineWidth=lw;c.stroke()}
function indicatore(c,x,y,w,v,target,range,heat=false){
 box(c,x,y,w+12,32,14,'#102d35');box(c,x,y,w,18,8,'#517079');
 const l=x-w/2,a=Math.max(0,target-range),b=Math.min(1,target+range);
 box(c,l+(a+b)*w/2,y,(b-a)*w,18,4,heat?'#ff634a':'#7ef88c');
 const px=l+Math.min(1,Math.max(0,v))*w;
 box(c,px,y,10,30,4,'#10212c');box(c,px,y,6,26,3,'#fff6ca');
}
function segnale(c,x,y,w,id,G,o){
 const f=G.phase,t=G.t,k=GIOCHI.comando(id,G,o.p.id),verde='#8effac',oro='#ffdc78',rosso='#ff9679';
 const color=k.stato==='via'?verde:k.stato==='stop'?rosso:oro;
 const r=Math.min(w*.38,47),wide=w-26;
 if(id==='mira'){
   const l=x-wide/2;
   box(c,x,y,wide+8,12,6,'#446670');const b=l+wide*o.target;
   for(const [d,a] of [[1,'#ff815e'],[.7,'#fff9d6'],[.39,'#ed4c39']])P.disco(b,y,r*.73*d,r*.73*d,a);
   const px=l+wide*o.val;box(c,px,y,6,68,3,'#fff');bordo(c,px,y,9,'#173e41',4);
 }else if(id==='memoria'){
   const flash=f<3.5&&f<G.numero*.54&&f%.54<.28;
   if(f<3.5){for(const s of [-1,1])P.disco(x+s*12,y-11,10,7,flash?'#defced':'#526679');P.disco(x,y,flash?14:7,flash?18:9,flash?'#fff979':'#65757a');if(flash)bordo(c,x,y,27,'#fdf99c',3)}
   else scrivi(c,o.tries,x,y,42,verde,w-10);
 }else if(id==='lampi'||id==='pesca'){
   const go=f>=G.signal&&(id==='lampi'||f<G.signal+(G.variante?.41:.63));
   const lit=o.used?'#638185':go?verde:id==='pesca'&&f>.55&&f<.85?oro:rosso;
   bordo(c,x,y,r*.82,lit,3);P.disco(x,y,r*.64,r*.64,lit);
   scrivi(c,o.used?'·':go?'!':id==='pesca'?'~':'…',x,y,30,'#133331',w-10);
 }else if(id==='slalom'){
   const s=G.side;
   c.save();c.translate(x,y);c.scale(s,1);c.beginPath();c.moveTo(-25,0);c.lineTo(24,0);c.moveTo(5,-18);c.lineTo(24,0);c.lineTo(5,18);c.strokeStyle=oro;c.lineWidth=9;c.lineJoin='round';c.lineCap='round';c.stroke();c.restore();
   indicatore(c,x,y+44,wide,(o.dir+1)/2,s>0?.87:.13,.14);
 }else if(id==='raccolta'){
   const danger=id==='raccolta'&&G.ape;
   scrivi(c,danger?'APE':o.used||o.judged?'·':k.stato==='via'?k.testo:'Pronti',x,y-13,22,danger?rosso:color,w-10);
   indicatore(c,x,y+23,wide,f/2,.78,.15,danger);
 }else{
   const heat=id==='sprint',size={forno:.105,miniera:.045,razzo:.145,equilibrio:.18}[id];
   const name={sprint:o.lock?'STOP':'Calore',forno:'Cottura',miniera:'Cristallo',equilibrio:'Centro',razzo:'Quota'}[id];
   scrivi(c,name,x,y-19,19,color,w-10);
   indicatore(c,x,y+15,wide,o.val,heat?.9:o.target,heat?.1:size,heat);
 }
}
const pista={
 cam:[[0,15,15],[0,.3,0],39],
 scena(g){
   base(g);M.foresta(g,M.siepe(-10,-26,26,2.7,1.4));
   g.userData.lanes=Array.from({length:10},()=>legno(g,0,0,0,1,.08,12));
   g.userData.beams=Array.from({length:10},()=>legno(g,0,.19,2.7,1,.32,.26,'#79441d'));
   for(const x of [-11.5,11.5])for(let i=-5;i<=5;i+=2)M.fungo(g,x,i,.7);
 },
 disegna(G){
   const c=M.c,id=G.id,f=G.phase,t=G.t,n=G.g.length,u=M.gruppo.userData;
   const gap=Math.min(5.5,21.4/n),place=i=>(i-(n-1)/2)*gap,scale=n>7?.84:n>5?.97:1.19;
   const width=Math.min(235,M.punto(gap,0,2.7)[0]-640-9);
   if(u.current!==id+n){
     u.current=id+n;const palette=coloriPiste[id]||['#53935a','#64a457'];
     u.lanes.forEach((lane,i)=>{
       lane.visible=i<n;lane.material.color.set(palette[i%2]);lane.position.x=place(i);lane.scale.x=gap-.055;lane.updateMatrix();
       const beam=u.beams[i];beam.visible=id==='equilibrio'&&i<n;beam.position.x=place(i);beam.scale.x=gap-.1;beam.updateMatrix();
     });
   }
   const via=f>=G.signal;
   let label=({raccolta:G.ape?'Ape! Non toccare':G.tipo==='oro'?'Ghianda d’oro: +5!':'Prendi nel verde',razzo:'Resta nella fascia verde',sprint:'Corri senza surriscaldarti',mira:'Centra il bersaglio',memoria:f<3.5?'Conta i lampi':'Ripeti i lampi!',pesca:via&&f<G.signal+(G.variante?.41:.63)?'TIRA!':via?'Aspetta':'Tieni la lenza',equilibrio:'Resta al centro',forno:'Lascia nel verde',miniera:'Fermati nel verde',lampi:via?'VIA!':'Aspetta…',slalom:G.side>0?'Tieni per andare a destra':'Lascia per andare a sinistra'})[id];
   box(c,640,52,705,72,29,'#142d35ee');scrivi(c,label,640,55,36,id==='raccolta'&&G.ape?'#ffa28a':label.endsWith('!')?'#8affaa':'#fff3ca',660);
   P.orologio(G.dur);
   if(id==='memoria'){
     box(c,135,52,215,48,20,'#142d35ee');scrivi(c,'Serie '+(G.turn+1)+' / 5',135,54,23,'#fff2c5',195);
     if(f<3.5){box(c,640,177,154,132,44,'#122333');segnale(c,640,177,144,id,G,{p:G.g[0]})}
   }
   for(const o of G.om.values()){
     const x=place(o.i),cx=M.punto(x,0,2.7)[0],dx=x+o.dir*gap*.246;
     let z=2.7,h=o.h,run=false;
     if(id==='sprint'){z=3.32-3.1*(1-Math.exp(-o.pts/82));run=o.v>.5}
     if(id==='raccolta'&&!o.used){
       // Gli oggetti entrano sotto gli indicatori e arrivano sul cerchio al segnale.
       const zz=z+(f-1.56)*2.36;
       M.anello(x,.07,z,Math.min(.46*gap,1.25),G.ape?'#ff634d':G.tipo==='oro'?'#ffe14d':'#8aff99',1);
       if(G.ape)M.ape(x,.88,zz,t);else if(G.tipo==='oro')M.ghianda(x,.95+Math.sin(t*9)*.12,zz,1.15,t*4,true);else M.chicco(x,.88,zz,Math.min(1.05,gap*.36),t*3);
     }
     if(id==='slalom'){
       const mx=x+G.side*gap*.246,mz=z+(f-2)*3.18;
       M.anello(mx,.07,mz,gap*.22,'#fff8cb',1);M.ghianda(mx,.43,mz,.49,t,true);
     }
     if(id==='equilibrio')h=.33;
     if(id==='pesca'){
       M.anello(x,.08,-1.45,.78+.1*Math.sin(t*7),o.down?'#ffe637':'#68e6ff',1);
       const q=M.punto(x,.35,-1.45),go=via&&f<G.signal+(G.variante?.41:.63);
       if(o.down){let a=M.punto(x,.9,z-1.1);c.beginPath();c.moveTo(...a);c.lineTo(...q);c.strokeStyle='#f8ffe7';c.lineWidth=2;c.stroke();P.disco(q[0],q[1]+Math.sin(t*8)*3,7,9,go?'#78ff9b':'#ff623f')}
       if(go&&!o.used){P.disco(q[0]-14,q[1]-15,17,10,'#ffc156');P.disco(q[0]-6,q[1]-17,3,3,'#222');P.disco(q[0]-31,q[1]-15,5,11,'#ff9340')}
     }
     if(id==='forno'||id==='miniera'){
       const [px,py]=M.punto(x,0,-1.85);
       if(id==='forno'){
         P.disco(px,py,33,23,'#64311f');P.disco(px,py-4,31,20,o.val>.9?'#98542d':'#f4af53');
         for(let j=0;j<5;j++)P.disco(px+18*Math.cos(j*2.51),py-4+11*Math.sin(j*2.51),4,3,'#673622');
       }else{
         c.beginPath();c.moveTo(px,py-28);c.lineTo(px+21,py-6);c.lineTo(px,py+23);c.lineTo(px-21,py-6);c.closePath();c.fillStyle='#78f4f2';c.fill();c.strokeStyle='#124d67';c.lineWidth=4;c.stroke();P.disco(px-4,py-9,4,8,'#ecffff');
       }
     }
     if(id==='lampi'&&via&&!o.used)M.ghianda(x,1,-1.9,.8,t,true);
     M.anello(dx,h+.06,z,.69*scale,C(o.p),1);
     M.scoiattolo(o.p,{x:dx,z,y:h+.05,s:scale,ang:run?Math.PI:id==='raccolta'?2.45:0,rz:id==='equilibrio'?(.5-o.val)*1.6:0,t:t+o.i,corre:run,um:o.flash>0?'felice':o.flash<0?'ko':''});
     if(id!=='memoria'||f>=3.5){
       box(c,cx,176,width,124,21,'#102b36ee');box(c,cx,120,width*.6,6,3,C(o.p));
       segnale(c,cx,175,width,id,G,o);
     }
     const color=o.flash<0?'#893335':o.flash>0?'#176945':'#102e38';
     box(c,cx,634,width,114,21,color);box(c,cx,583,width*.68,8,4,C(o.p));
     scrivi(c,o.p.nome,cx,614,n>7?18:24,'#fff8da',width-12);
     scrivi(c,Math.round(o.pts)+' pt',cx,655,24,'#ffe178',width-12);
   }
 }
};
for(const id of ['raccolta','razzo','sprint','mira','equilibrio','lampi'])GIOCO[id]=pista;

// ---- Sette giochi nuovi
const LATO = [[0, 5.6, 22], [0, 4.75, 0], 40];
const scenaLato = extra => g => { base(g, { ny: 12 }); M.foresta(g, [...M.siepe(-7.5, -26, 26, 2.7, 1.15, 41), ...M.siepe(-14, -32, 32, 3.3, 1.6, 43)]); M.foglie(g, 220, 40, 14); const s = legno(g, 0, .012, 0, 24, .02, 4.4, '#dcb679'); s.castShadow = false; for (const [x, z, q, k] of [[-11.6, -3, 1], [11.4, -3.4, 1.2, '#e58a2b'], [-4, -4.4, .7], [6, -4.6, .8]]) M.fungo(g, x, z, q, k); extra && extra(g); };
const fila3 = i => (i % 5 - 2) * .3;
function tabella(G, val) { // punti in basso, uguali per tutti i giochi nuovi
  const c = M.c, O = [...G.om.values()].sort((a, b) => a.p.colore - b.p.colore), n = O.length, w = Math.min(190, 1240 / n); O.forEach((o, i) => { const x = 640 + (i - (n - 1) / 2) * w, v = val(o); box(c, x, 688, w - 8, 48, 15, o.vivo === false ? '#4a4f55ee' : '#102e38ee'); box(c, x, 667, (w - 8) * .7, 5, 2, C(o.p)); scrivi(c, o.p.nome, x - 18, 692, n > 7 ? 16 : 20, '#fff8da', w - 62); scrivi(c, v, x + w / 2 - 30, 692, 22, '#ffe178', 44); }); }
const voci = (G, X = q => q.x) => { for (const q of G.pezzi) { const v = (G.t - q.t) / .9, [a, b] = M.punto(X(q), q.y, 0); M.c.globalAlpha = 1 - v * v; P.testo(q.testo, a, b - v * 50, 40, q.testo[0] === '−' || q.testo[0] === '-' ? '#ff8f77' : '#ffe14d'); M.c.globalAlpha = 1; } };
GIOCO.ruba = { cam: LATO, scena: scenaLato(g => { // due grossi tronchi segnano la fine del campo
  const s = legno(g, 0, .02, 0, 27.6, .03, 4.4, '#dcb679'); s.castShadow = false;
  for (const d of [-1, 1]) { const X = d * 13.45; g.add(mesh(new T.CylinderGeometry(.5, .62, 13, 18), mat('#7d4b2c'), X, 6.4, 0)); for (let y = 1.2; y < 12; y += 2.1) { const a = mesh(new T.CylinderGeometry(.6, .62, .42, 18), mat(y % 4.2 < 2.1 ? '#e8433a' : '#fff1cf'), X, y, 0); g.add(a); } } }), disegna(G) {
  const k = 1 / G.K, O = [...G.om.values()], u = v => v * k; for (const [x, y, w] of G.rami) M.ramo(u(x), u(y), u(w));
  for (const [x, y, h] of G.pali) { const X = u(x), Y = u(y), H = u(y + h), d = Math.sign(x) || 1; M.corda(X, Y - (y ? .3 : 0), 0, X, H, 0, .26 * k, '#b5672f'); M.corda(X, H - .35 * k, .05, X + d * .5 * k, H + .25 * k, .05, .1 * k, '#8a4a22'); M.anello(X, Y, 0, .6 * k, '#ffc62e', 1); }
  for (const o of O) { const z = fila3(o.i), d = o.oro >= 0; M.scoiattolo(o.p, { x: u(o.x), y: u(o.y), z, s: .92 * k, ang: o.dir * 1.25, t: G.t + o.i, corre: o.terra && !o.fermo, um: o.fermo ? 'ko' : d ? 'felice' : '' }); }
  for (const r of G.ori) { const x = u(r.x), y = u(r.chi ? r.y + 2.35 : r.y + .9 + Math.sin(G.t * 4) * .12), [a, b] = M.punto(x, y, .4), l = (48 + Math.sin(G.t * 7) * 6) * k; M.c.save(); M.c.globalAlpha = .38; P.disco(a, b, l, l, '#fff3a0'); M.c.restore(); M.ghianda(x, y, .4, .72 * k, G.t * 3, true); }
  for (const o of O) M.nome(o.p, u(o.x), u(o.y), fila3(o.i), 14, O.length > 7 ? 14 : 15); P.orologio(G.dur); const c = G.ori.map(r => r.chi).filter(Boolean).map(o => o.p.nome), n = G.ori.length; P.cartello(c.length > 2 ? 'Rubate le ghiande d’oro!' : c.length ? c.join(' e ') + (c.length > 1 ? ' scappano!' : ' scappa!') : n > 1 ? `Prendi una delle ${n} ghiande d’oro!` : 'Prendi la ghianda d’oro!'); tabella(G, o => Math.round(o.pts)); } };
// ---- Pignatte e canestro: due ambientazioni notturne. Da 7 giocatori in su due campi uguali, uno sopra l'altro sullo schermo.
const LG = 70, cielo = (stelle, ...c) => M.tela(1024, 576, (x, a, b) => { const q = x.createLinearGradient(0, 0, 0, b); c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k)); x.fillStyle = q; x.fillRect(0, 0, a, b); const R = M.seme(5); for (let i = 0; i < stelle; i++) { x.fillStyle = `rgba(255,245,255,${.2 + R() * .7})`; x.beginPath(); x.arc(R() * a, R() * b * .75, .6 + R() * 1.5, 0, 7); x.fill(); } });
let tBagliore; const bagliore = (g, x, y, z, s, col, op = .8) => { tBagliore = tBagliore || M.tela(128, 128, (c) => { c.clearRect(0, 0, 128, 128); const q = c.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }); const o = new T.Sprite(new T.SpriteMaterial({ map: tBagliore, color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); o.position.set(x, y, z); o.scale.setScalar(s); o.userData.vivo = 1; g.add(o); return o; };
const lanterna = (g, x, y, z, s = 1) => { g.add(palla(new T.MeshBasicMaterial({ color: '#ffe9a0' }), x, y, z, .2 * s, .28 * s, .2 * s), mesh(new T.ConeGeometry(.3 * s, .22 * s, 10), mat('#6b3f22'), x, y + .34 * s, z), mesh(new T.CylinderGeometry(.16 * s, .2 * s, .1 * s, 10), mat('#6b3f22'), x, y - .3 * s, z)); return bagliore(g, x, y, z + .2, 3.1 * s, '#ffb24a', .75); };
// Un muro di pietre: tutte le pietre in una sola mesh, così non pesa.
function pietre(g, x0, x1, alto, basso, z, sp, col, seme) { const R = M.seme(seme), righe = Math.ceil((alto - basso) / .92), L = []; for (let r = 0; r < righe; r++) { let x = x0 - (r % 2) * .5; while (x < x1 - .15) { const w = Math.min(1.1 + R() * .9, x1 - x), a = Math.max(x, x0); L.push([(a + x + w) / 2, alto - .46 - r * .92, z + (R() - .5) * .14, x + w - a - .05, .87, sp * (.94 + R() * .1)]); x += w; } }
  const o = new T.Object3D(), q = new T.Color(), c = new T.Color(col), m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat('#ffffff', { flatShading: true }), L.length); L.forEach(([a, b, d, w, h, p], i) => { o.position.set(a, b, d); o.scale.set(w, h, p); o.rotation.set(0, (R() - .5) * .05, (R() - .5) * .025); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.copy(c).offsetHSL(0, 0, (R() - .5) * .09)); }); m.castShadow = m.receiveShadow = true; g.add(m); }
const colonna = (g, x, z, y0, y1, r0, col) => { const m = mat(col, { flatShading: true }), h = y1 - y0; for (let i = 0; i < 4; i++) { const o = mesh(new T.CylinderGeometry(r0 * (.97 - i * .02), r0 * (1.02 - i * .02), h / 4 - .06, 14), m, x + (i % 2 ? .06 : -.04), y0 + h * (i + .5) / 4, z); g.add(o); } legno(g, x, y0 + .3, z, r0 * 3, .7, r0 * 3, col); legno(g, x, y1 - .2, z, r0 * 2.9, .5, r0 * 2.9, col); };
const tappeto = (g, x0, x1, y, z, p) => { const w = x1 - x0, t = M.tela(512, 128, (x, a, b) => { x.fillStyle = '#c4472f'; x.fillRect(0, 0, a, b); x.fillStyle = '#f0b545'; x.fillRect(0, 16, a, 12); x.fillRect(0, b - 28, a, 12); x.fillStyle = '#fff0cf'; for (let i = 0; i < 9; i++) { x.save(); x.translate(30 + i * 57, 64); x.rotate(i % 2 ? .5 : -.5); x.beginPath(); x.ellipse(0, 0, 9, 21, 0, 0, 7); x.fill(); x.restore(); } }), o = mesh(new T.BoxGeometry(w, .07, p), new T.MeshStandardMaterial({ map: t, roughness: .95 }), (x0 + x1) / 2, y + .035, z); o.receiveShadow = true; g.add(o); };
// Telecamera di un campo; con due campi ogni striscia ha la sua.
const VF = (G, gr) => G.due ? { x: 0, y: gr ? 364 : 0, w: 1280, h: 356, p: [gr * LG, 5.1, 30], l: [gr * LG, 4.2, 0], f: 22.5 } : { x: 0, y: 0, w: 1280, h: 720, p: [0, 5.4, 22.6], l: [0, 4.35, 0], f: 40 };
function campoFionda(G, titolo, vista = VF) { const V = Array.from({ length: G.gruppi }, (_, k) => vista(G, k)), c = M.c, O = [...G.om.values()], due = G.due; if (due) M.viste = V; else M.camera(V[0].p, V[0].l, V[0].f); const u = M.gruppo.userData; if (u.campi) u.campi[1].visible = due;
  const pt = (gr, x, y, z = 0) => proietta(V[gr], x + gr * LG, y, z), dentro = (gr, y) => y > V[gr].y + 8 && y < V[gr].y + V[gr].h - 4;
  for (let gr = 0; gr < G.gruppi; gr++) for (const q of G.tamburi) M.tamburo(q.x + gr * LG, .1, .98, Math.max(0, 1 - (G.t - (q.colpo && q.colpo[gr] !== undefined ? q.colpo[gr] : -9)) / .25));
  for (const o of O) { const X = o.x + o.gr * LG, vola = o.st === 'vola' || o.st === 'preso', d = Math.cos(o.a) < 0 ? -1 : 1, z = o.st === 'preso' ? .25 + (o.j % 3 - 1) * .5 : .25 - (o.j % 3) * .3; if (o.torna && o.torna < .12) continue; M.scoiattolo(o.p, { x: X, y: o.y + .06, z, s: .92, ang: vola ? (o.vx < 0 ? -1.2 : 1.2) : d * .6, rx: o.st === 'preso' ? .12 : vola ? .5 : 0, t: G.t + o.i, gonfio: o.st === 'carica' ? o.forza * .8 : 0, um: o.male ? 'ko' : o.st === 'preso' ? o.valore > 1 ? 'felice' : '' : o.st === 'carica' ? 'sforzo' : vola ? 'felice' : o.piolo ? 'urlo' : '' }); if (o.noce) M.chicco(X, o.y + 2.05, z, .75, G.t * 3, true); }
  // Frecce piccole, del colore di ognuno
  for (const o of O) { const col = C(o.p), f = o.st === 'carica' ? o.forza : 0, e = due ? .72 : .92; if ((o.st === 'mira' || o.st === 'carica') && !o.male) { if (f || o.st === 'carica') { const v = 6.5 + 11.5 * o.forza; for (let i = 1; i < 12; i++) { const t = i * .11, y = o.y + Math.sin(o.a) * v * t - 7.5 * t * t, [a, b] = pt(o.gr, o.x + Math.cos(o.a) * v * t, y + .7); if (!dentro(o.gr, b)) continue; P.disco(a, b, (6.5 - i * .3) * e, (6.5 - i * .3) * e, '#1d1420'); P.disco(a, b, (4.6 - i * .25) * e, (4.6 - i * .25) * e, col); } }
      const [a, b] = pt(o.gr, o.x, o.y + 1), l = (46 + f * 34) * e; c.save(); c.translate(a, b); c.rotate(-o.a); c.lineJoin = 'round'; c.beginPath(); c.moveTo(30 * e, -5 * e); c.lineTo(l, -5 * e); c.lineTo(l, -14 * e); c.lineTo(l + 23 * e, 0); c.lineTo(l, 14 * e); c.lineTo(l, 5 * e); c.lineTo(30 * e, 5 * e); c.closePath(); c.lineWidth = 7 * e; c.strokeStyle = '#1d1420'; c.stroke(); c.lineWidth = 2.5; c.fillStyle = col; c.fill(); c.strokeStyle = '#fff8e6'; c.stroke(); c.restore(); }
    if (o.doppio) { const [a, b] = pt(o.gr, o.x, o.y + 2.7); if (dentro(o.gr, b)) { bordo(c, a, b, 22 * e, '#ffe14d', 5, o.doppio / 3); P.testo('×2', a, b, 23 * e, '#ffe14d'); } } }
  for (const n of G.nubi) M.nube(n.x + (n.gr || 0) * LG, n.y, .3, n.r, n.v);
  // Nomi: chi sta fermo vicino a un altro scende di una riga
  const messi = []; for (const o of [...O].sort((a, b) => a.x - b.x)) { if (o.torna && o.torna < .12) continue; let [a, b] = pt(o.gr, o.x, o.y); const z = due ? 15 : 17, w = o.p.nome.length * z * .6 + (due ? 46 : 18); b += z * .95; while (messi.some(q => Math.abs(q[0] - a) < (q[2] + w) / 2 && Math.abs(q[1] - b) < z + 6)) b += z + 7; b = Math.max(V[o.gr].y + 16, Math.min(V[o.gr].y + V[o.gr].h - 14, b)); messi.push([a, b, w]); P.etichetta(a, b, due ? o.p.nome + '  ' + o.pts : o.p.nome, C(o.p), z); }
  for (const q of G.pezzi) { const v = (G.t - q.t) / .9, [a, b] = pt(q.gr, q.x, q.y); c.globalAlpha = 1 - v * v; P.testo(q.testo, a, Math.max(V[q.gr].y + 24, b - v * 40), due ? 32 : 40, q.testo[0] === '-' ? '#ff8f77' : '#ffe14d'); c.globalAlpha = 1; }
  if (due) { c.fillStyle = '#fff4d9'; c.fillRect(0, 356, 1280, 8); P.etichetta(640, 360, titolo, '#5b341f', 21); } else { P.cartello(titolo); tabella(G, o => o.pts); } P.orologio(G.dur); return pt; }
const doppioCampo = (g, crea) => { const campi = [0, 1].map(k => { const q = new T.Group(); q.position.x = k * LG; crea(q, k); g.add(q); return q; }); g.userData.campi = campi; };
GIOCO.canestro = { cam: [[0, 5.4, 22.6], [0, 4.35, 0], 40], scena(g) { g.userData.clima = [cielo(60, '#0d3b46', '#1c6a70', '#3aa08a', '#1f6d5f'), new T.Fog('#1f6f70', 27, 62)]; g.userData.luce = ['#bfeef0', '#3b5b4c', 1.55, '#ffd59a', 2.1]; g.userData.luci = [];
  doppioCampo(g, (q, k) => { const P1 = '#7f8f96', P2 = '#3f7278'; pietre(q, -27, -8.2, 3, -4, -.2, 3.4, P1, 11); pietre(q, -6.6, 4.5, 0, -1.9, -.2, 3.4, P1, 13); pietre(q, 9.5, 27, .3, -4, -.2, 3.4, P1, 17); tappeto(q, -16, -8.3, 3, 0, 1.9); tappeto(q, -6.4, .2, 0, 0, 1.9);
    for (const x of [-5.6, -1, 3.5]) pietre(q, x - .8, x + .8, -1.9, -5, -.3, 2.2, '#5f7077', 23 + x); colonna(q, 11.3, -1.5, .3, 13, .85, '#9a8a80'); colonna(q, -13.4, -6, -3, 14, 1.1, P2); colonna(q, -3.8, -8, -3, 15, 1, P2); colonna(q, 5.4, -8.5, -3, 15, 1, P2);
    for (const [a, b] of [[-3.8, 5.4], [-13.4, -3.8]]) { const o = mesh(new T.TorusGeometry((b - a) / 2, .55, 8, 24, Math.PI), mat(P2, { flatShading: true }), (a + b) / 2, 10.2, -8.2); q.add(o); }
    M.foresta(q, [[-9, -14, 1.5], [0, -16, 1.7], [9.5, -14, 1.6], [16, -11, 1.4], [-17, -12, 1.5], [-24, -9, 1.7], [23, -8, 1.6]]); colonna(q, -20.5, -5, -3, 14, 1.1, P2); colonna(q, 18.6, -5, -3, 14, 1.1, P2); lanterna(q, -20.5, 6, -3.8, 1.2); lanterna(q, 18.6, 4.4, -3.8, 1.2);
    // lampadario di lanterne
    const mo = mat('#4d3322'); q.add(mesh(new T.CylinderGeometry(.05, .05, 5, 6), mo, -1.2, 11.4, -.9)); const an = mesh(new T.TorusGeometry(1.35, .1, 8, 26), mo, -1.2, 8.9, -.9); an.rotation.x = Math.PI / 2; q.add(an); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3; g.userData.luci.push(lanterna(q, -1.2 + Math.cos(a) * 1.35, 9.35, -.9 + Math.sin(a) * 1.35, .85)); }
    for (const [x, y, z, s] of [[-7.4, .7, -1.2, 1.1], [5.2, 1, -2.4, 1.1], [12.6, 4.2, .4, 1.15], [-13.2, 5.4, -.9, 1.1], [-3.8, 4.4, -6.6, 1.3], [5.4, 5.4, -7, 1.3]]) g.userData.luci.push(lanterna(q, x, y, z, s)); for (const [x, y, z] of [[-7.4, .2, -1.2], [5.2, .5, -2.4]]) pietre(q, x - .5, x + .5, y, -4, z, 1, '#5f7077', 41 + x);
    for (const x of [-7.4, 6.8]) bagliore(q, x, -2.6, -1, 8, '#38e0a0', .5); M.fungo(q, 13.6, .6, .8, '#4fd1c5'); }); }, disegna(G) {
  M.gruppo.userData.luci.forEach((o, i) => { o.material.opacity = .62 + Math.sin(G.t * 9 + i * 2.1) * .07 + Math.sin(G.t * 23 + i) * .05; }); for (const c of G.ceste) { const X = c.x + c.gr * LG; M.cesta(X, c.y + .75, c.t === undefined ? 9 : G.t - c.t, 1.32); M.corda(X, c.y + 2.6, -1.5, 11.3 + c.gr * LG, c.y + 2.6, -1.5, .16, '#6b4326'); M.corda(X, c.y + 1.5, -1.5, 11.3 + c.gr * LG, c.y + 1.5, -1.5, .16, '#6b4326'); } for (const n of G.noci) if (n.via <= 0) M.chicco(n.x + n.gr * LG, n.y + .5 + Math.sin(G.t * 3 + n.i) * .12, 0, .95, G.t, true);
  const pt = campoFionda(G, 'Entra nel canestro!'); for (const n of G.noci) if (n.via <= 0) { const [a, b] = pt(n.gr, n.x, n.y + 1.4); P.testo('×2', a, b, G.due ? 16 : 20, '#ffe14d'); } } };
GIOCO.pignatte = { cam: [[0, 5.4, 22.6], [0, 4.35, 0], 40], scena(g) { g.userData.soffi = []; M.colline(g, -44); M.nuvole(g, 13, -42); M.nuvole(g, 12, -40); const roccia = mat('#8d7f6b', { flatShading: true }), terra = mat('#9a6a3f', { flatShading: true }), erba = mat('#8fc04a'), corteccia = new T.MeshStandardMaterial({ map: M.corteccia(), roughness: 1 }), sasso = new T.DodecahedronGeometry(1, 1);
  const acqua = M.tela(256, 256, (x, a, b) => { x.fillStyle = '#3f9fc4'; x.fillRect(0, 0, a, b); const R = M.seme(9); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const u = R() * 210, v = R() * 250; x.beginPath(); x.moveTo(u, v); x.quadraticCurveTo(u + 11, v - 7, u + 22, v); x.quadraticCurveTo(u + 33, v + 7, u + 44, v); x.stroke(); } }); acqua.wrapS = acqua.wrapT = T.RepeatWrapping; acqua.repeat.set(16, 2.4); g.userData.acqua = acqua;
  doppioCampo(g, (q, k) => { const R = M.seme(61);
    // riva sul fondo con gli alberi, ruscello davanti
    const riva = legno(q, 0, -2.2, -13, 72, 2.6, 16, '#8dbb48'); riva.castShadow = false; const w = new T.Mesh(new T.PlaneGeometry(72, 12), new T.MeshStandardMaterial({ map: acqua, roughness: .35 })); w.rotation.x = -Math.PI / 2; w.position.set(0, -2.7, .5); w.receiveShadow = true; q.add(w); for (let i = 0; i < 34; i++) { const o = mesh(sasso, roccia, -34 + i * 2.05 + R(), -2.3 + R() * .3, -4.9 + R() * .6, .6 + R() * .6, .4 + R() * .5, .6); o.rotation.y = R() * 6; q.add(o); }
    const F = new T.Group(); F.position.y = -.9; M.foresta(F, [...M.siepe(-9.5, -33, 33, 2.8, 1.35, 41), ...M.siepe(-16, -34, 34, 3.4, 1.8, 43), [-17.5, -6.4, 1.2], [16.8, -6.6, 1.25], [-23, -6.2, 1.1], [23.5, -6.4, 1.2]]); M.fungo(F, -14.4, -5.9, 1); M.fungo(F, 6.2, -6.4, .8, '#e58a2b'); M.fungo(F, -3, -6.2, .7); q.add(F);
    // ceppo a sinistra
    const ce = mesh(new T.CylinderGeometry(1, 1.08, 6, 30), [corteccia, new T.MeshStandardMaterial({ map: M.cerchi('#e8c08a', 9) }), corteccia], -10.3, -.8, -.2, 2.1, 1, 1.9); ce.receiveShadow = true; q.add(ce); for (const a of [.3, 1.2, 2, 2.8]) q.add(mesh(sasso, corteccia, -10.3 + Math.cos(a) * 2.2, -2.7, -.2 + Math.sin(a) * 2, .9, .6, .8));
    // collinetta al centro
    q.add(mesh(sasso, terra, -.5, -1.5, -.3, 5.2, 1.45, 2.1), mesh(sasso, roccia, -3.4, -2.3, .5, 1.6, .9, 1.2), mesh(sasso, roccia, 2.8, -2.4, .4, 1.8, .8, 1.3)); const pr = mesh(new T.CylinderGeometry(1, .97, .34, 34), erba, -.5, -.16, -.1, 5.1, 1, 2); pr.receiveShadow = true; q.add(pr); for (let i = 0; i < 22; i++) { const a = i * .29, o = mesh(new T.ConeGeometry(.1, .42, 5), mat(i % 3 ? '#6fa23a' : '#a9cf58'), -.5 + Math.cos(a) * 4.8, .06, -.1 + Math.sin(a) * 1.85); q.add(o); }
    // fungo gigante a destra
    q.add(mesh(new T.CylinderGeometry(.6, .95, 5.4, 16), mat('#f3e3c6'), 9.6, -.3, -.3)); q.add(mesh(new T.SphereGeometry(1, 30, 14, 0, TAU, 0, Math.PI / 2), mat('#dc3b30'), 9.6, 1.8, -.2, 2.6, .78, 2)); const pi = mesh(new T.CylinderGeometry(1, 1, .16, 28), mat('#ee6a55'), 9.6, 2.52, -.2, 1.95, 1, 1.5); pi.receiveShadow = true; q.add(pi); for (const [x, z] of [[-1.9, .5], [1.8, .7], [-.9, 1.5], [1, 1.5]]) q.add(palla(mat('#fff6e4'), 9.6 + x * .95, 2.15, -.2 + z, .27, .15, .2));
    // il grande ramo da cui pendono le pignatte, con il suo tronco
    const tr = mesh(new T.CylinderGeometry(1.1, 1.7, 18, 18), corteccia, 15.6, 5, -3.2); q.add(tr); const ra = mesh(new T.CylinderGeometry(.34, .85, 31, 16), corteccia, .4, 10.75, -1); ra.rotation.z = Math.PI / 2; q.add(ra); const FO = ['#d9772b', '#c8452f', '#e0a22e', '#9aa83a']; for (let i = 0; i < 26; i++) { const x = -15 + i * 1.22, o = mesh(new T.IcosahedronGeometry(1, 2), mat(FO[i % 4]), x, 11.5 + R() * .7, -1.7 - R() * .8, .95 + R() * .6, .7 + R() * .4, .9); q.add(o); } for (let i = 0; i < 9; i++) q.add(mesh(new T.IcosahedronGeometry(1, 2), mat(FO[(i * 3) % 4]), 13.2 + R() * 5, 10 + R() * 3.4, -3 + R() * 1.6, 1.7, 1.4, 1.5));
    for (const x of [-6.85, 5.85]) { const o = new T.Mesh(new T.CylinderGeometry(1.0, .4, 8.6, 18, 1, true), new T.MeshBasicMaterial({ color: '#e9fbff', map: M.tela(64, 128, (c, a, b) => { c.clearRect(0, 0, a, b); const v = c.createLinearGradient(0, 0, 0, b); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.4, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = v; for (let i = 0; i < 7; i++) c.fillRect(i * 9 + 1, 0, 4 + i % 3 * 2, b); }), transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide })); o.position.set(x, 1.4, 0); o.userData.vivo = 1; q.add(o); g.userData.soffi.push(o); for (let i = 0; i < 6; i++) q.add(mesh(sasso, roccia, x + Math.cos(i * 1.05) * .95, -2.65, Math.sin(i * 1.05) * .8, .42, .34, .4)); } }); }, disegna(G) {
  M.gruppo.userData.soffi.forEach((o, i) => { const su = G.soffia(G.soffi[i % 2]); o.material.opacity += ((su ? .72 + Math.sin(G.t * 20) * .08 : .04) - o.material.opacity) * .2; o.rotation.y = G.t * 3; o.scale.set(1 + Math.sin(G.t * 11) * .06, 1, 1); });
  M.gruppo.userData.acqua.offset.x = -G.t * .05; for (let gr = 0; gr < G.gruppi; gr++) for (const q of G.soffi) if (G.soffia(q)) for (let i = 0; i < 7; i++) { const v = (G.t * 1.2 + i / 7) % 1, l = Math.sin(i * 2.4) * (.3 + v); M.striscia(q.x + gr * LG + l, -2.4 + 11 * v - 4.4 * v * v, .4, .13, .2, .13, '#dff6ff'); }
  for (const b of G.bers) { const D = b.gr * LG, x = G.bx(b) + D, bx = b.x + D, e = Math.min(1, (G.t - b.nata) * 4 + (G.t < .3 ? 1 : 0)); if (!b.viva) { M.corda(bx, 10.6, -.6, bx, b.y + 1.6, 0, .035); continue; } const y = b.y + (1 - e) * 3; M.corda(bx, 10.6, -.6, x, y + .62, 0, .035); b.tipo === 'alveare' ? M.alveare(x, y, 0, .85, G.t + b.i, .15) : M.pignatta(x, y, b.col, b.tipo === 'oro', Math.sin(G.t * 1.3 + b.i)); }
  const pt = campoFionda(G, 'Rompi le pignatte!'), c = M.c; for (const b of G.bers) { const v = (G.t - b.rotta) / .5; if (b.viva || v >= 1) continue; const [a, d] = pt(b.gr, b.x, b.y); for (let i = 0; i < 14; i++) { const w = i * 2.4, q = v * (50 + i * 7) * (G.due ? .7 : 1); c.save(); c.globalAlpha = 1 - v; c.translate(a + Math.cos(w) * q, d + Math.sin(w) * q + v * v * 60); c.rotate(w + v * 6); c.fillStyle = b.tipo === 'alveare' ? '#f0b13c' : S.COLORI[i % 8]; c.fillRect(-8, -5, 16, 10); c.restore(); } } } };
GIOCO.alveare = { cam: [[0, 16.6, 12.4], [0, -.2, .35], 41], scena(g) { base(g); M.foresta(g, [...M.siepe(-10.5, -25, 25, 2.7, 1.15, 51), ...M.siepe(-17, -32, 32, 3.3, 1.5, 53), [-14.5, -3, 1], [14.6, -3.5, 1.1], [-15, 4, .9], [15, 4.4, .9]]); M.foglie(g, 200, 40, 24, .03, 9); const t = new T.Mesh(new T.CircleGeometry(1, 60), mat('#e3bf82')); t.rotation.x = -Math.PI / 2; t.position.y = .02; t.receiveShadow = true; t.userData.vivo = 1; g.add(t); g.userData.t = t; g.userData.s = Array.from({ length: 34 }, (_, i) => { const o = mesh(new T.DodecahedronGeometry(1, 1), mat(['#a3a08f', '#8f8c7c', '#b5b19d'][i % 3]), 0, .2, 0, .42 + (i % 4) * .06, .4, .42); o.userData.vivo = 1; o.rotation.y = i; g.add(o); return o; }); }, disegna(G) {
  const R = G.R / 50, u = M.gruppo.userData, O = [...G.om.values()]; u.t.scale.setScalar(R + .2); u.s.forEach((o, i) => { const a = i / 34 * TAU; o.position.set(Math.cos(a) * (R + .3), .2, Math.sin(a) * (R + .3)); });
  for (const o of O) { const X = o.x / 50, Z = o.y / 50, p = G.porta === o; if (!o.vivo) { if (o.cade < 1.6) { M.scoiattolo(o.p, { x: X + o.cade * 2 * Math.sign(X || 1), y: 7 * o.cade - 5 * o.cade ** 2, z: Z, s: .95, ang: o.cade * 8, t: G.t, um: 'urlo' }); M.nube(X, .6, Z, 2, Math.min(1, o.cade / .8)); } continue; } if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); if (o.tieni) M.freccia(X, 0, Z, o.a, C(o.p), true, o.r / 27); M.anello(X, 0, Z, o.r / 50 * 1.35, C(o.p), o.aria); if (p) M.anello(X, 0, Z, o.r / 50 * 1.8, '#ff5b3d', 1); M.scoiattolo(o.p, { x: X, z: Z, s: o.r / 27 * .95, ang: o.guarda, t: G.t * (o.scatto ? 1.6 : 1) + o.p.colore, corre: o.tieni || o.scatto > 0, um: p ? 'urlo' : o.urto > .1 ? 'ko' : G.finito ? 'felice' : '' }); if (p) M.alveare(X, 2.55, Z, .8, G.t, G.furia); }
  for (const n of G.nubi) M.nube(n.x / 50, .4, n.y / 50, n.r / 50, n.v); nomiLiberi(O.filter(o => o.vivo).map(o => ({ o, x: o.x / 50, z: o.y / 50, size: o.r / 27, col: C(o.p) }))); const p = G.porta; P.cartello(p ? p.p.nome + (G.furia > .7 ? ': STA PER SCOPPIARE!' : ' ha l’alveare!') : 'Chi lo prende?', p && G.furia > .7 ? '#e8433a' : '#fff4d9'); P.etichetta(1190, 54, 'Restano ' + O.filter(o => o.vivo).length, '#154737', 22); } };
// Scritte per le due partite insieme: riquadri più piccoli, stesse informazioni.
function elenco(G, R, x, y, w, h) { const c = M.c; G.ordine.forEach((q, i) => { const Y = y + i * h, t = q === G.ora; box(c, x + w / 2, Y, w, h - 4, 9, t ? '#fff4d9' : '#142d35d8'); P.disco(x + 14, Y, 6.5, 6.5, C(q.p)); c.textBaseline = 'middle'; c.font = '800 17px Grandstander'; c.fillStyle = t ? M.INK : '#fff'; c.textAlign = 'left'; c.fillText(q.p.nome, x + 27, Y + 1, w - 74); c.textAlign = 'right'; c.fillText(q.tot, x + w - 10, Y + 1); }); }
function classificaMeta(G, R, titolo, ultima) { const c = M.c, n = G.ordine.length, w = Math.min(560, R.w - 50), h = Math.min(56, (R.h - 100) / n), y0 = R.h > 500 ? 190 : 78; c.fillStyle = 'rgba(16,33,39,.5)'; c.fillRect(0, 0, R.w, R.h); P.etichetta(R.w / 2, R.h > 500 ? 110 : 30, titolo, '#c2410c', R.h > 500 ? 28 : 24); G.ordine.forEach((q, i) => { const y = y0 + i * h; box(c, R.w / 2, y, w, h - 6, 13, i ? '#fff4d9' : '#ffc62e'); P.disco(R.w / 2 - w / 2 + 24, y, 10, 10, C(q.p)); c.textBaseline = 'middle'; c.fillStyle = M.INK; c.font = `${Math.min(24, h * .5)}px Chango`; c.textAlign = 'left'; c.fillText(`${i + 1}. ${q.p.nome}`, R.w / 2 - w / 2 + 46, y + 1, w * .45); c.textAlign = 'right'; c.fillText(q.tot, R.w / 2 + w / 2 - 18, y + 1); c.font = '800 17px Grandstander'; c.fillText(q.punti.join(' + '), R.w / 2 + w / 2 - 84, y + 1); }); }
const chiaro = p => C(p) === '#3d4a6b' ? '#fff4d9' : C(p);
function hudBowling(G, R) { const c = M.c, X = R.w / 2, o = G.ora, b = G.palla; if (G.fase === 'classifica') return classificaMeta(G, R, G.turno < G.turni ? `Dopo il turno ${G.turno}` : 'Classifica finale');
  P.etichetta(X, 34, `Turno ${G.turno} di ${G.turni} · ${G.tiro ? 'secondo' : 'primo'} tiro`, '#154737', 23); elenco(G, R, 12, 92, 158, 31);
  if (G.fase === 'pronti') P.testo('Tocca a ' + o.p.nome + '!', X + 60, 92, 34, chiaro(o.p)); if (G.fase === 'carica') { box(c, X + 60, 98, 330, 42, 16, M.INK); const l = Math.max(14, 316 * G.p); box(c, X + 60 - 158 + l / 2, 98, l, 28, 10, G.p > .75 ? '#e8433a' : G.p > .4 ? '#2ea55a' : '#ffc62e'); scrivi(c, 'Forza', X + 60, 134, 19, '#fff4d9', 160); }
  if (G.fase === 'rotola' && G.gas && !b.canale && b.z > -12.6) { box(c, X, 676, 440, 46, 20, '#142d35e8'); scrivi(c, '◀  Una puzzetta per correggere  ▶', X, 678, 21, '#8effac', 420); }
  if (G.fase === 'conta') { P.testo(G.esito || (G.presi ? G.presi + (G.presi === 1 ? ' fungo' : ' funghi') : b.canale ? 'Nel canale!' : 'Zero!'), X, 210, 54, G.esito ? '#ffc62e' : '#fff4d9'); if (G.chiuso) P.testo('+' + G.valore + ' punti', X, 272, 34, '#ffc62e'); } }
function hudLancio(G, R, vola) { const c = M.c, o = G.ora, v = G.v; if (G.fase === 'classifica') return classificaMeta(G, R, G.turno < 2 ? 'Dopo il turno 1' : 'Classifica finale');
  P.etichetta(R.w / 2, 24, `Turno ${G.turno} di 2`, '#154737', 20); if (!vola) elenco(G, R, 12, 26, 172, 30);
  if (G.fase === 'pronti') { P.testo('Tocca a ' + o.p.nome + '!', R.w / 2, 82, 40, chiaro(o.p)); P.etichetta(R.w / 2, 122, 'Tieni premuto entro ' + Math.ceil(7 - G.f) + ' s', '#154737', 19); }
  if (G.fase === 'carica') { box(c, R.w / 2, 82, 400, 42, 16, M.INK); const l = Math.max(16, 386 * v.p); box(c, R.w / 2 - 193 + l / 2, 82, l, 28, 10, v.p > .85 ? '#2ea55a' : v.p > .5 ? '#ffc62e' : '#e8433a'); }
  if (vola) { P.etichetta(100, 28, o.p.nome, C(o.p), 21); box(c, 104, 78, 184, 52, 16, '#142d35ef'); scrivi(c, G.rimaste ? 'Spinte ' + G.rimaste + '/4' : 'Finite', 62, 80, 17, '#fff5cd', 88); for (let j = 0; j < 4; j++) { const h = 30 - 6 * j; box(c, 124 + 19 * j, 94 - h / 2, 14, h, 4, j < v.spinte ? '#486064' : j === v.spinte ? '#ffcd49' : '#93e4ad'); } P.testo(Math.round(v.x) + ' m', R.w - 24, 40, 38, '#fff4d9', 'right'); P.testo(v.gh + (v.gh === 1 ? ' ghianda' : ' ghiande'), R.w - 24, 80, 21, '#ffc62e', 'right'); }
  if (G.fase === 'fermo') { P.testo(v.tot + ' punti', R.w / 2, 96, 42, '#ffc62e'); P.testo(`${v.metri} metri + ${v.gh} ${v.gh === 1 ? 'ghianda' : 'ghiande'}`, R.w / 2, 140, 21, '#fff'); } }
GIOCO.bowling = { cam: [[0, 5.4, 8.6], [0, .4, -7], 42], scena(g) { base(g, { cz: -48, nz: -52 }); const w = M.tela(256, 1024, (x, a, b) => { const R = M.seme(9); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#e2ae6b' : '#edbd7c'; x.fillRect(i * 32, 0, 32, b); } x.strokeStyle = 'rgba(120,70,30,.25)'; x.lineWidth = 2; for (let i = 0; i < 120; i++) { const u = R() * a, v = R() * b; x.beginPath(); x.moveTo(u, v); x.lineTo(u + 3, v + 40 + R() * 90); x.stroke(); } x.fillStyle = '#a34a22'; for (let i = 0; i < 5; i++) { x.beginPath(); const u = 48 + i * 40, v = 640 - Math.abs(2 - i) * -26 - 60; x.moveTo(u, v); x.lineTo(u + 9, v + 34); x.lineTo(u - 9, v + 34); x.fill(); } }), p = new T.Mesh(new T.PlaneGeometry(4.6, 19.4), new T.MeshStandardMaterial({ map: w, roughness: .38 })); p.rotation.x = -Math.PI / 2; p.position.set(0, .05, -7.7); p.receiveShadow = true; g.add(p); for (const s of [-1, 1]) { legno(g, s * 2.55, .02, -7.7, .5, .05, 19.4, '#5c3820'); const o = mesh(new T.CylinderGeometry(.2, .2, 19.4, 12), mat('#8a5733'), s * 2.98, .18, -7.7); o.rotation.x = Math.PI / 2; g.add(o); } legno(g, 0, 1.2, -18.2, 7.4, 2.4, .4, '#8f5a32'); legno(g, 0, 2.75, -18, 8, .8, .7, '#c8452f'); for (const s of [-1, 1]) legno(g, s * 3.5, 1.4, -17, .4, 2.8, 2.6, '#a96a3a'); M.foresta(g, [...M.siepe(-21, -28, 28, 2.8, 1.4, 61), ...M.siepe(-28, -34, 34, 3.3, 1.8, 63), [-9, -14, 1.2], [9.4, -13, 1.3], [-10, -8, 1.1], [10.5, -7.5, 1]]); M.foglie(g, 200, 30, 34, .02); M.fungo(g, -6.6, -11, 1); M.fungo(g, 6.8, -10, 1.2, '#e58a2b'); }, disegna(G, dt, R) {
  const b = G.palla, o = G.ora, rot = G.fase === 'rotola' || G.fase === 'conta', c = M.c, z = rot ? Math.max(-9, b.z * .72) : 0; M.camera([0, 5.4 - Math.min(0, z) * -.12, 8.6 + z], [0, .4, -7 + z * .62], R ? 47 : 42, .09);
  for (const q of G.birilli) if (!q.via) M.birillo(q.x, q.z, q.giu ? q.x - q.x0 : 0, q.giu ? q.z - q.z0 : 1, q.c);
  if (o) { if (b.z > -17.7) { M.ghianda(b.x, b.canale ? .34 : .5, b.z, .78, 0, true); const q = M.oro(); if (q && rot) q.rotation.set(b.z * 1.6, 0, -.9); } M.scoiattolo(o.p, { x: rot ? -.95 : -.95, z: 1.5, s: 1, ang: rot ? Math.PI - .5 : Math.PI - .25, t: G.t, gonfio: G.fase === 'carica' ? G.p * .7 : 0, um: G.fase === 'conta' ? G.presi > 5 ? 'felice' : G.presi ? '' : 'ko' : G.fase === 'carica' ? 'sforzo' : '' }); if (G.fase === 'pronti' || G.fase === 'carica') M.freccia(0, .05, -.5, -Math.PI / 2 + G.ang * 1.6, C(o.p), G.fase === 'carica', 1.7); }
  G.ordine.filter(q => q !== o).forEach((q, i) => M.scoiattolo(q.p, { x: (i % 2 ? 1 : -1) * 4.5, z: -.4 - (i >> 1) * 2.1, s: .95, ang: (i % 2 ? -1 : 1) * 1.15, t: G.t + i, um: G.fase === 'conta' && G.presi === 10 ? 'felice' : '' })); for (const n of G.nubi) M.nube(n.x, n.y, n.z, n.r, n.v);
  if (R) return hudBowling(G, R);
  if (G.fase !== 'classifica') { const L1 = G.ordine, h = Math.min(38, 400 / L1.length); L1.forEach((q, i) => { const y = 118 + i * h, t = q === o; box(c, 128, y, 224, h - 4, 11, t ? '#fff4d9' : '#142d35d8'); P.disco(32, y, 8, 8, C(q.p)); c.font = `800 ${h > 34 ? 19 : 16}px Grandstander`; c.fillStyle = t ? M.INK : '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(`${i + 1}. ${q.p.nome}`, 48, y + 1, 145); c.textAlign = 'right'; c.fillText(q.tot, 230, y + 1); }); P.cartello(`Turno ${G.turno} di ${G.turni} · ${G.tiro ? 'secondo' : 'primo'} tiro`); }
  if (G.fase === 'pronti') P.testo('Tocca a ' + o.p.nome + '!', 700, 140, 44, C(o.p) === '#3d4a6b' ? '#fff4d9' : C(o.p)); if (G.fase === 'carica') { box(c, 700, 150, 440, 50, 18, M.INK); box(c, 488 + 212 * G.p, 150, Math.max(16, 424 * G.p), 34, 12, G.p > .75 ? '#e8433a' : G.p > .4 ? '#2ea55a' : '#ffc62e'); scrivi(c, 'Forza', 700, 192, 20, '#fff4d9', 200); }
  if (G.fase === 'rotola' && G.gas && !b.canale && b.z > -12.6) { box(c, 640, 640, 520, 56, 24, '#142d35e8'); scrivi(c, '◀  Una puzzetta per correggere  ▶', 640, 642, 25, '#8effac', 490); }
  if (G.fase === 'conta') { G.esito ? P.grido(G.esito, '#ffc62e', G.f) : P.testo(G.presi ? G.presi + (G.presi === 1 ? ' fungo' : ' funghi') : b.canale ? 'Nel canale!' : 'Zero!', 680, 200, 62, '#fff4d9'); if (G.chiuso) P.testo('+' + G.valore + ' punti', 680, 278, 40, '#ffc62e'); }
  if (G.fase === 'classifica') { P.velo(.45); P.cartello(G.turno < G.turni ? `Classifica dopo il turno ${G.turno}` : 'Classifica finale'); const n = G.ordine.length, h = Math.min(62, 520 / n); G.ordine.forEach((q, i) => { const y = 150 + i * h; box(c, 640, y, 620, h - 6, 15, i ? '#fff4d9' : '#ffc62e'); P.disco(364, y, 12, 12, C(q.p)); c.textBaseline = 'middle'; c.fillStyle = M.INK; c.font = `${Math.min(26, h * .5)}px Chango`; c.textAlign = 'left'; c.fillText(`${i + 1}. ${q.p.nome}`, 392, y + 1, 280); c.textAlign = 'right'; c.fillText(q.tot, 930, y + 1); c.font = '800 18px Grandstander'; c.fillText(q.punti.join(' + '), 850, y + 1); }); if (G.turno < G.turni) P.testo(`Riparte ${G.ordine[0].p.nome}`, 640, 688, 28, '#fff4d9'); } } };
const corsia = (G, o, max, tot) => { const n = G.g.length, w = Math.min(max, tot / n); return (o.i - (n - 1) / 2) * w; };
// Corsa: vista di lato, vicina. Con più di 5 giocatori i nastri sono due, uno sopra l'altro.
// Corsa in prospettiva: una corsia a testa, si corre verso il fondo. Fino a 5 a tutto schermo, da 6 in su due strisce orizzontali.
const CL = 3, LONT = 55, spia = new T.PerspectiveCamera(), proietta = (v, x, y, z) => { spia.fov = v.f; spia.aspect = v.w / v.h; spia.position.set(...v.p); spia.lookAt(...v.l); spia.updateProjectionMatrix(); spia.updateMatrixWorld(); const q = new T.Vector3(x, y, z).project(spia); return [v.x + (q.x + 1) * v.w / 2, v.y + (1 - q.y) * v.h / 2]; };
const tinte = {}, tinta = (h, k) => tinte[h + k] || (tinte[h + k] = '#' + new T.Color('#2c6e66').lerp(new T.Color(h), k).getHexString());
GIOCO.cardio = { cam: [[0, 5.6, 12], [0, 1.4, -4], 44], scena(g) { base(g, { cz: -70 }); const A = []; for (const X of [0, LONT]) { for (let i = 0; i < 11; i++) A.push([X - 12.5 - (i * 37 % 5) * .9, 1 - i * 5, 1.05 + (i * 13 % 4) * .12]); for (let i = 0; i < 9; i++) A.push([X + 13 + (i * 37 % 5) * .8, -13 - i * 5, 1 + (i * 13 % 4) * .12]); for (let i = 0; i < 17; i++) A.push([X - 44 + i * 5.5, -56 - (i * 29 % 7), 1.7 + (i % 3) * .2]); } M.foresta(g, A); M.foglie(g, 200, 40, 40, .02, 12); const f = new T.Mesh(new T.PlaneGeometry(700, 500), mat('#a3d15c')); f.rotation.x = -Math.PI / 2; f.position.y = -.06; g.add(f); }, disegna(G) {
  const O = [...G.om.values()], n = O.length, due = n > 5, meta = due ? Math.ceil(n / 2) : n, u = M.gruppo.userData, gr = [];
  for (let k = 0; k < (due ? 2 : 1); k++) { const X = k * LONT, m = k ? n - meta : meta; // di tre quarti dall'alto: le corsie vanno in diagonale verso il fondo a destra
    const [gi, su, dist, f, mx, my, mz] = due ? [.5, .5, 16.6 + m * .9, 26, .9, 1.55, -.9] : [.56, .52, 14.5 + m * 1.5, 40, .7, 1.7, -2.6], l = [X + mx, my, mz], p = [l[0] + dist * Math.sin(gi) * Math.cos(su), l[1] + dist * Math.sin(su), l[2] + dist * Math.cos(gi) * Math.cos(su)]; gr.push({ m, X, v: { x: 0, y: k ? 364 : 0, w: 1280, h: due ? 356 : 720, p, l, f } }); }
  if (due) M.viste = gr.map(q => q.v); else M.camera(gr[0].v.p, gr[0].v.l, gr[0].v.f);
  const F = due ? 34 : 42, ZF = -F + 4;
  for (const q of gr) { const W = q.m * CL; for (const d of [-1, 1]) M.striscia(q.X + d * (W / 2 + .18), .2, (ZF + 9) / 2, .36, .5, 9 - ZF, '#c8452f'); for (let i = 1; i < q.m; i++) M.striscia(q.X - W / 2 + i * CL, .14, (ZF + 9) / 2, .13, .14, 9 - ZF, '#fff4d9'); for (let i = 0; i < 20; i++) { const z = ZF + ((i * 2.4 + G.S) % 48); if (z < 8.8 && z > ZF) M.striscia(q.X, .125, z, W, .02, .16, '#8fd0b4'); } }
  for (const o of O) { const k = due && o.i >= meta ? 1 : 0, q = gr[k], x = q.X + ((k ? o.i - meta : o.i) - (q.m - 1) / 2) * CL, col = C(o.p); M.striscia(x, .06, (ZF + 9) / 2, CL - .1, .12, 9 - ZF, o.vivo ? tinta(col, .3) : '#777c7c');
    let pr = null; for (const e of G.cose) { const d = e.d - G.S; if (d < -8) continue; if (d > F - 5) break; if (e.t === 'ghianda') { if (o.vivo && !o.fatte.has(e)) M.chicco(x, .12 + e.y, -d, .66, G.t * 3 + e.i); } else { M.ostacolo(x, .12, -d, e.t === 'alto', CL - .5, 0); if (!pr && d - o.x > .4) pr = e; } }
    if (o.vivo) { M.anello(x, .15, -o.x, .72, col, 1); M.scoiattolo(o.p, { x, y: .12 + o.y, z: -o.x, s: 1.05, ang: Math.PI - .5, t: G.t * 1.1 + o.i, corre: !o.y && o.male < .1, um: o.male ? 'ko' : '' }); } else if (o.cade < 1) M.scoiattolo(o.p, { x, y: .12 + 2.5 * o.cade - 5 * o.cade ** 2, z: -o.x + o.cade * 3, s: 1.05, ang: Math.PI, rx: o.cade * 5, t: G.t, um: 'urlo' });
    // nome e punti ai piedi di ognuno; avviso quando è il momento di saltare
    if (o.vivo || o.cade > .8) { const [a, b] = proietta(q.v, x + 0, .1, (o.vivo ? -o.x : 5) + .55), z = due ? 16 : 22, t = o.vivo ? o.p.nome : o.p.nome + ' ✕', w = Math.min(due ? 84 : 150, 16 + t.length * z * .6), y = Math.min(q.v.y + q.v.h - 16, b + z * .9); box(M.c, a + 17, y, w + 38, z + 11, 10, '#2a1712'); box(M.c, a, y, w, z + 6, 8, o.vivo ? col : '#777c7c'); scrivi(M.c, t, a, y + 1, z, new T.Color(col).getHSL({}).l > .72 && o.vivo ? '#2a1712' : '#fff', w - 10); scrivi(M.c, Math.round(o.pts), a + w / 2 + 18, y + 1, z + 2, '#ffe178', 32); }
    if (pr && o.vivo && !o.y) { const t = (pr.d - G.S - o.x) / G.vel, alto = pr.t === 'alto'; if (t < (alto ? .85 : .62)) { const [b, d] = proietta(q.v, x, 3.25, -o.x); P.etichetta(b, d, alto ? '2 salti!' : 'Salta!', alto ? '#d92c22' : '#b87400', due ? 18 : 23); } } }
  if (due) { M.c.fillStyle = '#fff4d9'; M.c.fillRect(0, 356, 1280, 8); P.etichetta(1050, 360, 'Giallo: 1 salto · Rosso: 2 salti', '#5b341f', 21); } else P.cartello('Giallo: 1 salto · Rosso: 2 salti'); P.orologio(G.dur); } };
// Pesca: il lago visto di fronte, con l'acqua in sezione. Lenza e pesce si vedono per ognuno.
GIOCO.pesca = { cam: [[0, 3.5, 21.6], [0, 3.05, 0], 40], scena(g) { base(g, { y: -11, ny: 13 }); legno(g, 0, 1.6, -17, 90, .9, 18, '#86bd4d'); M.foresta(g, [...M.siepe(-11, -28, 28, 2.7, 1.35, 91), ...M.siepe(-18, -34, 34, 3.3, 1.8, 93)].map(q => [...q, 2]));
  const w = new T.Mesh(new T.PlaneGeometry(34, 8), new T.MeshBasicMaterial({ map: M.tela(512, 256, (x, a, b) => { const q = x.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#3fb4d8'); q.addColorStop(.5, '#1f7fae'); q.addColorStop(1, '#12506f'); x.fillStyle = q; x.fillRect(0, 0, a, b); x.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 30, 0); x.lineTo(i * 64 - 40, b); x.lineTo(i * 64 - 100, b); x.fill(); } }), fog: false })); w.position.set(0, -1.9, -1.2); g.add(w); legno(g, 0, 2.02, -4.6, 34, .1, 6.8, '#5cc6e2'); const f = legno(g, 0, -5, .6, 34, 1, 4, '#d9b873'); f.castShadow = false;
  const R = M.seme(17); for (let i = 0; i < 26; i++) { const x = -15 + i * 1.2 + R() * .6, h = .8 + R() * 1.5; g.add(palla(mat(i % 2 ? '#2f8a57' : '#49a866'), x, -4.5 + h / 2, -.7 + R() * .4, .13, h / 2, .1)); } for (const [x, s] of [[-12, .7], [-4.6, .5], [5.4, .8], [11.6, .6]]) { const o = mesh(new T.DodecahedronGeometry(1, 1), mat('#7f8d8c'), x, -4.3, -.4, s, s * .7, s * .7); g.add(o); }
  legno(g, 0, 2.86, -.2, 30, .28, 2.2, '#a9713f'); for (let i = 0; i < 25; i++) legno(g, -15 + i * 1.25, 3.01, -.2, .06, .02, 2.2, '#7c4e28'); for (let i = 0; i < 7; i++) legno(g, -13.5 + i * 4.5, .6, -1, .34, 4.4, .34, '#7a4c2c'); }, disegna(G) {
  const O = [...G.om.values()], n = O.length, gap = Math.min(5.4, 24.6 / n), s = n > 7 ? .92 : n > 4 ? 1.12 : 1.35, f = G.phase, fin = G.signal + (G.variante ? .41 : .63), via = f >= G.signal && f < fin, finta = f > .55 && f < .85 && !via, CP = ['#ff8a1f', '#ff5d8f', '#ffd23c', '#7ee081', '#c58bff'];
  for (const o of O) { const x = (o.i - (n - 1) / 2) * gap, k = Math.min(1, gap / 3.2), hx = x + .62 * k, tir = o.tirata === undefined ? 9 : G.t - o.tirata, preso = tir < 1.1 && o.delta > 0; o.lz = o.lz === undefined ? 1.5 : o.lz + ((o.down ? -1.9 : 1.5) - o.lz) * .13; const ly = preso ? -1.9 + Math.min(1, tir * 1.7) * 6.4 : o.lz, morde = via && o.down && !o.used;
    M.scoiattolo(o.p, { x: x - .45 * k, y: 3.02, z: .2, s, ang: .35, t: G.t + o.i, um: preso ? 'felice' : tir < 1.1 ? 'ko' : morde ? 'urlo' : '' }); const px = hx, py = 5.15 + (morde ? -.3 : 0); M.corda(x - .1 * k, 3.9, .75, px, py, 1, .05, '#8a5733'); M.corda(px, py, 1, px + (morde ? Math.sin(G.t * 45) * .08 : 0), ly + .2, 1, .022, '#ffffff'); M.chicco(px, ly, 1, .3, 0, true);
    const lato = (o.i + G.turn) % 2 ? 1 : -1; let d = f < .5 ? 1.7 - f * 1.6 : finta ? .62 + Math.abs(Math.sin(f * 21)) * .3 : f < G.signal ? .95 : via ? .5 : .5 + (f - fin) * 2.2; if (o.used && !preso) d = .8 + (f - 1) * .8; if (!o.down && !preso && !o.used) d = 1.25; if (preso) { const q = M.pesce(px, ly - .55, 1.05, .95 * k, G.t * 2, 1, (G.pesceOro ? '#ffc400' : CP[(o.i + G.turn) % 5])); q.rotation.z = Math.PI / 2; } else if (d < gap * .62) M.pesce(hx + lato * d * k, -2 + Math.sin(G.t * 2 + o.i) * .1, 1.05, .95 * k, G.t * (morde ? 3 : 1), -lato, (G.pesceOro ? '#ffc400' : CP[(o.i + G.turn) % 5]));
    const [a, b] = M.punto(px, 5.75, 1); if (morde) { P.disco(a, b, 27, 27, '#1c5a34'); P.disco(a, b, 23, 23, '#7dff9b'); P.testo('!', a, b + 1, 34, '#fff'); } else if (finta && o.down && !o.used) { P.disco(a, b, 19, 19, '#7a4a10'); P.disco(a, b, 16, 16, '#ffc94d'); scrivi(M.c, '?', a, b + 2, 25, '#3a2118', 30); } else if (preso) P.testo('+' + o.delta, a, b, o.arrivo === 1 ? 46 : 36, o.arrivo === 1 ? '#8effac' : '#ffe14d'); else if (tir < .9 && o.delta < 0) P.testo('−1', a, b, 36, '#ff8f77'); }
  for (const o of O) M.nome(o.p, (o.i - (n - 1) / 2) * gap, 2.6, 1.2, 0, n > 7 ? 15 : 18); P.orologio(G.dur); P.cartello(via ? 'LASCIA!' : finta ? 'È una finta…' : G.pesceOro ? 'Pesce d’oro: punti doppi!' : 'Tieni giù la lenza', via ? '#2ea55a' : finta ? '#ffc62e' : G.pesceOro ? '#ffe14d' : '#fff4d9'); tabella(G, o => o.pts); } };
// Lucciole: di notte, su due file sfalzate (una sul ramo, una a terra). Ognuno ha la sua lucciola.
GIOCO.memoria = { cam: [[0, 5.5, 20.5], [0, 4.55, 0], 40], scena(g) { base(g, { ny: 14 }); M.foresta(g, [...M.siepe(-8, -27, 27, 2.7, 1.2, 151), ...M.siepe(-15, -33, 33, 3.3, 1.7, 153)]); M.foglie(g, 120, 40, 12); for (const [x, z, q, k] of [[-12.2, 1.6, .9], [12.4, 1.2, 1, '#e58a2b']]) M.fungo(g, x, z, q, k); }, disegna(G) {
  const O = [...G.om.values()], n = O.length, gap = Math.min(4.6, 22.6 / n), s = Math.min(1.35, gap * .55), c = M.c, alto = o => o.i % 2 === 1, X = o => (o.i - (n - 1) / 2) * gap, Y = o => alto(o) ? 4.75 : .25;
  M.ramo(0, 4.75, 13.6); for (const o of O) M.scoiattolo(o.p, { x: X(o), y: Y(o), z: alto(o) ? 0 : .9, s, ang: 0, t: G.t + o.i, um: o.esito > 0 ? 'felice' : o.esito < 0 ? 'ko' : G.acceso(o) ? 'urlo' : '' });
  c.fillStyle = 'rgba(16,18,58,.5)'; c.fillRect(0, 0, 1280, 720);
  for (const o of O) { const y = Y(o) + 2.05 * s + .75, vola = G.t * 1.6 + o.i * 2, [a, b] = M.punto(X(o) + Math.sin(vola) * .1, y + Math.cos(vola * 1.3) * .06, alto(o) ? .4 : 1.3), su = G.acceso(o), R = n > 7 ? 21 : 25;
    if (G.fase === 'conta') { if (su) { const q = c.createRadialGradient(a, b, 4, a, b, R * 2.9); q.addColorStop(0, '#fffbd0'); q.addColorStop(.3, '#ffe95ccc'); q.addColorStop(1, '#ffe95c00'); c.fillStyle = q; c.beginPath(); c.arc(a, b, R * 2.9, 0, TAU); c.fill(); }
      const ala = Math.sin(G.t * 40) * .25; c.fillStyle = 'rgba(225,240,255,.6)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(a + d * R * .55, b - R * .55, R * .6, R * .28, d * (-.6 + ala), 0, TAU); c.fill(); } P.disco(a, b, R * .62, R * .78, '#2a1712'); P.disco(a, b + R * .12, R * .48, R * .58, su ? '#fff36b' : '#6b6a4a'); P.disco(a, b - R * .62, R * .36, R * .32, '#2a1712'); }
    else { const fine = G.fase === 'fine', ok = o.esito > 0, r = R * (G.t - o.quando < .12 ? 1.25 : 1.05); P.disco(a, b, r + 4, r + 4, '#2a1712'); P.disco(a, b, r, r, fine ? ok ? '#59d97c' : '#ff8f77' : '#fff4d9'); scrivi(c, o.tocchi, a, b + 2, r * 1.35, '#2a1712', r * 1.8); if (fine) P.testo(ok ? '+5' : 'Erano ' + o.n, a, b - r - 19, ok ? 30 : 21, ok ? '#ffe14d' : '#ffd0c4'); }
    const [e, f] = M.punto(X(o), Y(o), alto(o) ? .5 : 1.4); P.etichetta(e, f + 17, o.p.nome, C(o.p), n > 7 ? 16 : 18); }
  P.orologio(G.dur); P.cartello(G.fase === 'conta' ? `Turno ${G.turno + 1} di 5 · Conta la tua!` : G.fase === 'ripeti' ? 'Ripeti i lampi!' : 'Fine turno', G.fase === 'ripeti' ? '#59d97c' : '#fff4d9'); tabella(G, o => o.pts); } };
// ---- I tre giochi di ritmo: palco di legno, un tamburo a testa.
const palco = extra => g => { base(g, { ny: 13 }); M.foresta(g, [...M.siepe(-8, -27, 27, 2.7, 1.2, 171), ...M.siepe(-15, -33, 33, 3.3, 1.7, 173)]); legno(g, 0, -.14, .2, 27.4, .34, 5.4, '#a86d3f'); for (let i = 0; i < 27; i++) legno(g, -13.2 + i * 1.02, .035, .2, .05, .02, 5.4, '#7c4a28'); extra && extra(g); };
function suonatori(G, um, y = () => 0) { const O = [...G.om.values()], n = O.length, gap = Math.min(4.6, 25 / n), s = Math.min(1.2, gap / 2.35), X = o => (o.i - (n - 1) / 2) * gap;
  for (const o of O) { const c = Math.max(0, 1 - (G.t - o.colpo) / .16); M.tamburo(X(o), 1.5, s * .92, c); M.scoiattolo(o.p, { x: X(o), y: (y(o) || 0) + c * .22, z: -.55, s: s * 1.12, ang: 0, t: G.t + o.i, um: um(o) || (c ? 'felice' : '') }); if (c) M.anello(X(o), s * .95, 1.5, s * (1.05 + (1 - c) * .5), C(o.p), 1); }
  return { O, n, gap, s, X }; }
function voti(G, Q, testo) { for (const o of Q.O) { const v = (G.t - o.quando) / .8; if (v < 1 && v >= 0) { const [t, col] = testo(o), [a, b] = M.punto(Q.X(o), 3.1 * Q.s, .6); M.c.globalAlpha = 1 - v * v; P.testo(t, a, b - v * 26, Q.n > 7 ? 21 : 27, col); M.c.globalAlpha = 1; } } }
GIOCO.banda = { cam: [[0, 6.1, 21.5], [0, 5.1, 0], 40], scena: palco(), disegna(G) {
  const Q = suonatori(G, o => o.lungo ? 'sforzo' : G.t - o.quando < .5 && o.voto && !(o.dato > 0) ? 'ko' : ''), { O, n, gap, s, X } = Q, Y0 = s * .95 + .42, U = 1.75, k = Math.min(1, gap / 2.9);
  for (const o of O) { const [a, b] = M.punto(X(o), Y0, 1.5), [, t] = M.punto(X(o), 9.9, 1.5), w = Math.min(104, gap * 32); for (const e of [-1, 1]) { const q = M.c.createLinearGradient(0, t, 0, b); q.addColorStop(0, 'rgba(255,248,230,0)'); q.addColorStop(.35, 'rgba(255,248,230,.75)'); q.addColorStop(1, 'rgba(255,248,230,.95)'); M.c.fillStyle = q; M.c.fillRect(a + e * w / 2 - 2, t, 4, b - t); } bordo(M.c, a, b, 27 * k + 4, o.lungo ? '#ffe14d' : '#ffffff', 4); }
  if (G.note) for (const q of G.note) { const d = q.b - G.b; if (d > 4.6) break; if (d + q.l < -.7) continue; for (const o of O) { const tiene = o.lungo && o.lungo.n === q, doppia = o.doppio && G.t < o.doppio.fino && q.t === 'd' && o.fatte.has(q) && Math.abs(d) < 1; if (o.fatte.has(q) && !tiene && !doppia) continue; const x = X(o), y = Y0 + (tiene ? 0 : Math.max(-.5, d) * U); if (d < -.5 && !tiene) continue;
    if (q.t === 'a') M.ape(x, y, 1.6, G.t, .62 * k); else if (q.t === 'd') { if (!doppia) M.chicco(x - .34 * k, y, 1.6, .82 * k, .3); M.chicco(x + .34 * k, y, 1.6, .82 * k, -.3); } else { if (q.t === 'l') { const h = Math.max(0, tiene ? d + q.l : q.l) * U; M.striscia(x, y + h / 2, 1.45, .5 * k, h, .2, tiene ? '#ffe14d' : '#f0a63c'); } M.chicco(x, y, 1.65, 1.05 * k, 0); } } }
  voti(G, Q, o => [o.dato > 0 ? (n < 5 ? o.voto + ' ' : '') + '+' + o.dato : n > 7 && o.dato < 0 ? String(o.dato) : n > 4 ? { 'Fuori tempo': 'Fuori', 'Ahi, l’ape!': 'Ape! −2', 'A vuoto': '−1', 'Due colpi!': 'Fuori' }[o.voto] || o.voto : o.voto, o.dato > 0 ? '#ffe14d' : '#ff9d86']);
  for (const o of O) { M.nome(o.p, X(o), 0, 1.5, 26, n > 7 ? 15 : 17); if (o.fila >= 10) { const [a, b] = M.punto(X(o), 0, 1.5); P.etichetta(a, b - 10, '×2 · ' + o.fila, '#c2410c', 15); } }
  P.orologio(G.dur); P.cartello(G.b < 3.4 ? 'Attacca la banda!' : G.finale ? 'FINALE: punti doppi!' : 'La banda del bosco', G.finale ? '#ffc62e' : '#fff4d9'); tabella(G, o => o.pts); } };
GIOCO.eco = { cam: [[0, 5.9, 21], [0, 4.75, 0], 40], scena: palco(g => { legno(g, 0, 7.2, -1, 9, .5, .8, '#7c4a28'); // il gufo sul ramo
    const u = g.userData.gufo = new T.Group(), m = mat('#8d6a4a'), ch = mat('#e9d3a8'), n = mat('#241510'), w = mat('#ffffff'), ar = mat('#f39a26'); u.position.set(0, 7.45, -.6); u.add(palla(m, 0, 1.15, 0, 1.05, 1.2, .9), palla(ch, 0, .95, .5, .7, .85, .5)); for (const d of [-1, 1]) { u.add(palla(ch, d * .42, 1.62, .6, .46, .48, .3), palla(w, d * .4, 1.63, .82, .28, .3, .14), palla(n, d * .37, 1.62, .94, .14, .17, .07), palla(ar, d * .3, .03, .45, .22, .12, .3)); const o = mesh(new T.ConeGeometry(.26, .7, 10), m, d * .62, 2.4, 0); o.rotation.z = -d * .35; const a = palla(mat('#6f5038'), d * 1.02, 1, .05, .28, .85, .55); u.add(o, a); } const be = mesh(new T.ConeGeometry(.17, .4, 10), ar, 0, 1.4, 1); be.rotation.x = 2.2; u.add(be); u.traverse(o => { o.userData.vivo = 1; }); g.add(u); }), disegna(G) {
  const Q = suonatori(G, o => G.fase === 'fine' ? o.punti > 3 ? 'felice' : o.punti ? '' : 'ko' : ''), { O, n, gap, X } = Q, c = M.c, u = M.gruppo.userData.gufo, h = Math.max(0, 1 - (G.t - G.gufo) / .2), f = G.fase; u.scale.set(1 + h * .14, 1 - h * .1, 1 + h * .1); u.rotation.z = Math.sin(G.t * 3) * .05;
  const W0 = 1000, x0 = 640 - W0 / 2, y = 290, at = i => x0 + W0 * (i + .5) / G.L, pos1 = Math.min(1, G.f / (G.ott * G.L)), vedi = f !== 'ripeti' && f !== 'pronti'; box(c, 640, y, W0 + 52, 112, 36, '#fff4d9'); box(c, 640, y, W0 + 40, 100, 31, '#142d35'); box(c, 640, y, W0 - 110, 6, 3, '#4b6a70'); for (let i = 0; i < G.L; i++) { P.disco(at(i), y, i % 4 ? 13 : 17, i % 4 ? 13 : 17, '#142d35'); P.disco(at(i), y, i % 4 ? 9 : 13, i % 4 ? 9 : 13, '#ffffff'); }
  if (vedi) G.colpi.forEach(i => { const su = f === 'fine' || G.f >= i * G.ott; if (su) { const v = f === 'fine' ? 0 : Math.max(0, 1 - (G.f - i * G.ott) / .25); P.disco(at(i), y, 33 + v * 10, 33 + v * 10, '#ffc62e'); P.disco(at(i), y, 22, 22, '#c2410c'); } });
  if (G.aiuto && !vedi) for (const i of G.colpi) { const v = f === 'ripeti' ? Math.max(0, 1 - Math.abs(G.f - i * G.ott) / .2) : 0; bordo(c, at(i), y, 32 + v * 9, '#ffc62e', 10); } // aiuto nei primi due ritmi
  if (f === 'ascolta' || f === 'ripeti') { const x = x0 + W0 * (.5 / G.L + pos1); if (x < x0 + W0 + 8) box(c, x, y, 13, 92, 6, f === 'ripeti' ? '#8effac' : '#ffffff'); }
  if (f === 'pronti') { const k = 3 - Math.floor(G.f / G.ott / 2); P.testo(k > 0 ? String(k) : 'Via!', 640, y + 100, 66, '#8effac'); }
  const yb = Math.max(394, M.punto(0, 3.2 * Q.s, 0)[1] - 6), w = Math.min(190, gap * 40); for (const o of O) { const [a] = M.punto(X(o), 2, 0); if (f === 'ripeti' || f === 'fine') { box(c, a, yb, w, 28, 11, '#142d35d8'); for (const q of o.segni) P.disco(a - w / 2 + 9 + (w - 18) * Math.min(1, q.x + .5 / G.L), yb, 8, 8, q.v > 2 ? '#7dff9b' : q.v > 0 ? '#ffe14d' : '#ff7a5c'); } if (f === 'fine') P.testo((o.tutto && n < 5 ? 'Tutto! ' : '') + '+' + o.punti, a, yb - 28, n > 7 ? 21 : 29, o.tutto ? '#8effac' : '#ffe14d'); }
  for (const o of O) M.nome(o.p, X(o), 0, 1.5, 26, n > 7 ? 15 : 17); P.cartello(f === 'ascolta' ? `Ritmo ${G.turno + 1} di 5 · Ascolta il gufo` : f === 'pronti' ? 'Pronti a ripetere…' : f === 'ripeti' ? G.aiuto ? 'Tocca a voi!' : 'Tocca a voi, a memoria!' : 'Ecco com’era', f === 'ripeti' ? '#59d97c' : '#fff4d9'); tabella(G, o => o.pts); } };
GIOCO.tamburo = { cam: [[0, 5.9, 21], [0, 4.75, 0], 40], scena: palco(), disegna(G) {
  const Q = suonatori(G, o => !o.vivo ? 'ko' : G.t - o.perso < .7 ? 'ko' : '', o => o.vivo ? 0 : -.35), { O, n, X } = Q, c = M.c, B = G.battiti, p = B[G.k0], u = B[G.k0 - 1], x = 400, y = 222, V = 300, dopo = u ? G.t - u.t : 9;
  // I colpi arrivano in fila da destra: verde si batte, rosso si lascia passare.
  box(c, 660, y, 860, 124, 44, '#142d35e8'); c.save(); c.beginPath(); c.roundRect(236, y - 60, 848, 120, 42); c.clip();
  for (const b of B) { const d = b.t - G.t, X1 = x + d * V; if (X1 > 1140 || d < -.45) continue; c.globalAlpha = d < 0 ? 1 + d / .45 : 1; const r = 37; P.disco(X1, y, r + 5, r + 5, '#fff4d9'); P.disco(X1, y, r, r, b.pausa ? '#e8433a' : '#2ea55a'); b.pausa ? (c.fillStyle = '#fff', c.fillRect(X1 - 13, y - 15, 9, 30), c.fillRect(X1 + 4, y - 15, 9, 30)) : M.piatto.testo('!', X1, y, 38, '#fff'); c.globalAlpha = 1; } c.restore();
  const luce = dopo < .16; bordo(c, x, y, 50 + (luce ? 7 : 0), luce ? u.pausa ? '#ff7a5c' : '#8effac' : '#ffe14d', luce ? 11 : 8);
  for (const o of O) { const [a, b] = M.punto(X(o), 3.2 * Q.s, 0); if (o.vivo) for (let i = 0; i < 3; i++) { const hx = a + (i - 1) * 22, on = i < o.vite; c.save(); c.translate(hx, b); c.scale(on ? 1 : .8, on ? 1 : .8); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-16, -4, -8, -14, 0, -6); c.bezierCurveTo(8, -14, 16, -4, 0, 8); c.fillStyle = on ? '#ff5247' : '#2a3a42'; c.strokeStyle = '#2a1712'; c.lineWidth = 4; c.stroke(); c.fill(); c.restore(); } else P.etichetta(a, b + 14, 'Fuori', '#4a4f55', 17); const v = (G.t - o.perso) / .9; if (v < 1) { c.globalAlpha = 1 - v * v; P.testo(o.voto, a, b - 32 - v * 22, n > 7 ? 18 : 25, '#ff9d86'); c.globalAlpha = 1; } }
  for (const o of O) M.nome(o.p, X(o), 0, 1.5, 26, n > 7 ? 15 : 17); const vivi = O.filter(o => o.vivo); P.cartello(p && p.pausa && p.t - G.t < .9 ? 'Rosso: non toccare!' : G.finito && vivi.length === 1 ? vivi[0].p.nome + ' è l’ultimo tamburo!' : G.k0 < 1 ? 'Pronti a battere…' : G.k0 < 16 ? 'Batti quando il verde è nel cerchio' : 'Si accelera!'); P.etichetta(1180, 54, 'Restano ' + vivi.length, '#154737', 22); } };
// Biscotti: ognuno dietro al suo fornello, con il biscotto grande davanti e la barra di cottura sotto.
GIOCO.forno = { cam: [[0, 5.3, 16.6], [0, 2.75, 0], 38], scena(g) { base(g); M.foresta(g, [...M.siepe(-9, -26, 26, 2.7, 1.2, 131), ...M.siepe(-16, -32, 32, 3.3, 1.6, 133)]); M.foglie(g, 160, 40, 12);
  legno(g, 0, .75, .9, 27, 1.5, 2.6, '#9a6038'); legno(g, 0, 1.56, .9, 27.4, .16, 2.9, '#e2b272'); for (let i = 0; i < 28; i++) legno(g, -13.5 + i, .75, 2.21, .05, 1.4, .04, '#6f4124');
  const u = g.userData; u.post = Array.from({ length: 10 }, () => { const q = new T.Group(), b = new T.Group(), m = new T.MeshStandardMaterial({ roughness: .85 }), chip = mat('#4a2412'); q.userData.vivo = 1;
    const teglia = mesh(new T.CylinderGeometry(1.12, 1, .14, 32), mat('#4b555c'), 0, 1.72, 1); const fuoco = mesh(new T.CylinderGeometry(1.05, 1.05, .05, 32), new T.MeshBasicMaterial({ color: '#ff7a1f' }), 0, 1.66, 1); teglia.scale.setScalar(1);
    b.add(mesh(new T.CylinderGeometry(.92, .98, .3, 36), m, 0, 0, 0)); const top = new T.Mesh(new T.SphereGeometry(.93, 28, 12, 0, TAU, 0, Math.PI / 2), m); top.scale.y = .2; top.position.y = .14; b.add(top); [[0, -.1], [.45, .25], [-.42, .3], [.38, -.42], [-.45, -.32], [.02, .58], [0, -.62]].forEach(([x, z], k) => b.add(palla(chip, x, .3 - Math.hypot(x, z) * .1, z, .13, .09, .13)));
    q.add(teglia, fuoco, b); q.traverse(o => { o.userData.vivo = 1; }); g.add(q); return { q, b, m, fuoco }; }); }, disegna(G) {
  const O = [...G.om.values()], n = O.length, gap = Math.min(4.7, 17.8 / n), s = Math.min(1.5, gap / 1.75), k = Math.min(1.15, gap / 2.75), u = M.gruppo.userData, X = o => (o.i - (n - 1) / 2) * gap, c = M.c, cot = (u.col = u.col || [['#f6dfae', 0], ['#f0c67c', .4], ['#d9913f', .7], ['#a3581f', .88], ['#2b1a14', 1]].map(([h, v]) => [new T.Color(h), v]));
  u.post.forEach((w, i) => { w.q.visible = i < n; });
  for (const o of O) { const w = u.post[o.i], x = X(o), serve = o.lock > 0, v = serve ? o.cotto || 0 : o.val, bene = serve && o.delta > 0, dur = v >= 1 ? .9 : .45, a = serve ? 1 - o.lock / dur : 0;
    let j = 1; while (j < 4 && v > cot[j][1]) j++; const q = (v - cot[j - 1][1]) / (cot[j][1] - cot[j - 1][1]); w.m.color.copy(cot[j - 1][0]).lerp(cot[j][0], Math.max(0, Math.min(1, q)));
    w.q.position.x = x; w.q.scale.set(k, 1, k); w.b.scale.set(1, k, 1); w.fuoco.visible = o.down && !serve; w.b.position.set(0, 1.95 + (serve ? Math.sin(Math.min(1, a) * Math.PI) * (bene ? 1.1 : .35) : o.down ? Math.sin(G.t * 38) * .012 : 0), 1.02); w.b.rotation.set(serve && bene ? .55 + a * TAU : .55, 0, 0);
    M.scoiattolo(o.p, { x, y: 2.1 - s * .75, z: -1.2, s: s * 1.05, ang: 0, t: G.t + o.i, um: serve ? bene ? 'felice' : 'ko' : o.down ? 'sforzo' : '' });
    if (v > .3 && !serve) for (let e = 0; e < 2; e++) { const y = (G.t * .9 + e * .5 + o.i * .17) % 1; c.globalAlpha = (1 - y) * .55 * v; const [px, py] = M.punto(x + Math.sin(y * 7 + e) * .22, 2.4 + y * 1.3, 1.2); P.disco(px, py, 7 + y * 9, 7 + y * 9, v > .9 ? '#4b4040' : '#fffaf0'); c.globalAlpha = 1; }
    if (serve) { const [a0, b0] = M.punto(x, 3.5 + a * .7, 1.2); P.testo(bene ? '+3' : v >= 1 ? 'Bruciato!' : 'Mancato', a0, b0, bene ? 40 : Math.min(26, gap * 9), bene ? '#ffe14d' : '#ff8f77'); }
    // barra di cottura, dal crudo al bruciato
    const cx = M.punto(x, 1.7, 1)[0], cy = M.punto(x, .75, 2.3)[1], W0 = Math.min(230, (M.punto(gap, 1.7, 1)[0] - 640) * .86), h = 30, sx = cx - W0 / 2, zona = o.verde || .17, da = Math.max(0, o.target - zona), al = Math.min(1, o.target + zona), nel = Math.abs(o.val - o.target) < zona && o.down;
    box(c, cx, cy, W0 + 12, h + 12, 15, nel ? '#fff4d9' : '#2a1712'); box(c, cx, cy, W0, h, 10, '#7c5a45'); c.fillStyle = '#c9452e'; c.beginPath(); c.roundRect(sx + W0 * .97, cy - h / 2, W0 * .03, h, [0, 10, 10, 0]); c.fill(); c.fillStyle = nel ? '#7dff9b' : '#3fc566'; c.fillRect(sx + W0 * da, cy - h / 2, W0 * (al - da), h); const mx = sx + W0 * Math.min(1, serve ? v : o.val); box(c, mx, cy, 9, h + 16, 4, '#2a1712'); box(c, mx, cy, 5, h + 12, 2, '#ffffff');
    P.etichetta(cx, cy + 42, o.p.nome, C(o.p), n > 7 ? 15 : 18); }
  P.orologio(G.dur); P.cartello('Lascia quando è nel verde'); tabella(G, o => o.pts); } };
// Slalom: scoiattoli in cima, la corrente sale verso di loro.
GIOCO.slalom = { cam: [[0, 16.6, 8.4], [0, 0, -.8], 44], scena(g) { base(g, { y: -.5, cz: -44 }); M.foresta(g, [...M.siepe(-12, -28, 28, 2.8, 1.2, 101), [-15.4, -4, 1], [15.6, -4.4, 1.1], [-15.8, 2, .9], [15.8, 2.4, .9]]); const t = M.tela(256, 256, x => { x.fillStyle = '#3aa3cf'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = 5; x.lineCap = 'round'; const R = M.seme(23); for (let i = 0; i < 15; i++) { const a = R() * 220, b = R() * 250; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 12, b - 9, a + 24, b); x.quadraticCurveTo(a + 36, b + 9, a + 48, b); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 5); const w = new T.Mesh(new T.PlaneGeometry(1, 30), new T.MeshStandardMaterial({ map: t, roughness: .35 })); w.rotation.x = -Math.PI / 2; w.position.y = -.12; w.receiveShadow = true; w.userData.vivo = 1; g.add(w); const r1 = [-1, 1].map(() => { const o = legno(g, 0, -.2, 0, 1.1, .5, 30, '#d9b873'); o.userData.vivo = 1; return o; }); g.userData = { t, w, r1 }; }, disegna(G) {
  const O = [...G.om.values()], n = O.length, gap = Math.min(5.2, 23.4 / n), u = M.gruppo.userData, X = o => (o.i - (n - 1) / 2) * gap, Z0 = -4.1, s = Math.min(1.25, gap / 2.7); u.w.scale.x = n * gap; u.t.repeat.x = n * gap / 6; u.t.offset.y = -G.S / 6 % 1; u.r1.forEach((o, i) => { o.position.x = (i ? 1 : -1) * (n * gap / 2 + .5); });
  for (let i = 1; i < n; i++) for (let k = 0; k < 9; k++) M.striscia((i - n / 2) * gap, .02, Z0 - 1.5 + ((k * 1.55 + 1.55 - G.S % 1.55)), .16, .16, .5, k % 2 ? '#fff6e0' : '#e8433a');
  for (const o of O) { const x = X(o) + o.dir * gap * .27, z = Z0 + (o.male ? Math.sin(G.t * 40) * .06 : 0); M.striscia(x, .06, z, gap * .36, .16, 1.35 * Math.min(1, s), '#9a6336'); for (const e of [-.3, .3]) M.corda(x - gap * .18, .17, z + e * s, x + gap * .18, .17, z + e * s, .06, '#e8c08a'); M.scoiattolo(o.p, { x, y: .16, z, s: s * .98, ang: o.dir * .5, rz: -o.dir * .14, t: G.t + o.i, um: o.male ? 'ko' : o.bene ? 'felice' : '' }); }
  for (const q of G.cose) { const z = Z0 + q.d - G.S; if (z < Z0 - 2.6) continue; if (z > 8.6) break; for (const o of O) { if (o.fatte.has(q) && q.t === 'ghianda') continue; const x = X(o) + q.l * gap * .255; q.t === 'ghianda' ? M.chicco(x, .55 + Math.sin(G.t * 4 + q.i) * .08, z, Math.min(1.15, gap * .32), G.t * 2.5) : M.coccodrillo(x, .06, z, Math.min(.92, gap * .27), G.t + q.i); } }
  for (const o of O) { const [a, b] = M.punto(X(o) + o.dir * gap * .27, .1, Z0 + .85); P.etichetta(a, b + 8, o.p.nome, C(o.p), n > 7 ? 15 : 18); if (o.bene || o.male) { const q = M.punto(X(o) + o.dir * gap * .27, 2.4 * s, Z0); P.testo(o.bene ? '+2' : '−1', q[0], q[1], 34, o.bene ? '#ffe14d' : '#ff8f77'); } } P.orologio(G.dur); P.cartello('Ghiande +2 · Coccodrilli −1'); tabella(G, o => o.pts); } };
// Miniera: binari paralleli in discesa e schermo diviso, un riquadro per giocatore.
const PASSO = 3.1, H = d => GIOCHI.Miniera.h(d), CU = d => GIOCHI.Miniera.c(d);
GIOCO.miniera = { cam: [[0, 6, 8], [0, 0, -10], 55], scena(g) {
  const n = nMin, L0 = 460, D = d => [CU(d), H(d), -d], off = i => (i - (n - 1) / 2) * PASSO, largo = n * PASSO / 2 + 2; g.userData.clima = [M.tela(8, 256, (x, a, b) => { const q = x.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#2a1f45'); q.addColorStop(.55, '#6a3f63'); q.addColorStop(1, '#d98a54'); x.fillStyle = q; x.fillRect(0, 0, a, b); }), new T.Fog('#7a4a5c', 26, 88)];
  const nastri = (righe, m) => { const V = [], I = []; let k = 0; for (let d = -14; d <= L0 + 60; d += 1.4, k++) { const [x, y, z] = D(d); for (const [a, b, r0] of righe) { const j = r0 ? Math.sin(d * 1.7 + a * 3) * r0 + Math.sin(d * .53 + b) * r0 : 0; V.push(x + a + j, y + b + j * .6, z); } if (k) for (let i = 0; i < righe.length - 1; i++) { const p = (k - 1) * righe.length + i, q = p + righe.length; I.push(p, p + 1, q, p + 1, q + 1, q); } } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(V, 3)); e.setIndex(I); e.computeVertexNormals(); const o = new T.Mesh(e, m); o.frustumCulled = false; g.add(o); return o; }, dop = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .95, side: T.DoubleSide }, o));
  nastri([[-largo - 1, -.5, 0], [largo + 1, -.5, 0]], dop('#80563f')); for (const s of [-1, 1]) nastri([[s * largo, -.7, .1], [s * (largo + 1.2), 1.4, .35], [s * (largo + 2.4), 4.2, .5], [s * (largo + 3), 7.5, .7], [s * (largo + 7), 8.6, .8]], dop(s > 0 ? '#6f4a4a' : '#7a5147', { flatShading: true }));
  for (let i = 0; i < n; i++) for (const s of [-.5, .5]) nastri([[off(i) + s - .08, -.12, 0], [off(i) + s - .06, .06, 0], [off(i) + s + .06, .06, 0], [off(i) + s + .08, -.12, 0]], dop('#c9d1d9', { roughness: .3, metalness: .7 }));
  const o = new T.Object3D(), q = new T.Color(), R = M.seme(37), N = Math.floor((L0 + 60) / 1.5), tr = new T.InstancedMesh(new T.BoxGeometry(1.7, .16, .42), mat('#a97646'), N * n); let k = 0; for (let j = 0; j < N; j++) { const d = j * 1.5 - 12, [x, y, z] = D(d); for (let i = 0; i < n; i++) { o.position.set(x + off(i), y - .22, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); tr.setMatrixAt(k++, o.matrix); } } tr.frustumCulled = false; g.add(tr);
  const A = Math.floor(L0 / 24), pl = new T.InstancedMesh(new T.BoxGeometry(.55, 9.4, .55), mat('#8a5a34'), A * 2), tv = new T.InstancedMesh(new T.BoxGeometry(largo * 2 + 1.6, .7, .7), mat('#9c683d'), A), la = new T.InstancedMesh(new T.SphereGeometry(.34, 12, 10), new T.MeshBasicMaterial({ color: '#ffd970' }), A * 2); for (let j = 0; j < A; j++) { const [x, y, z] = D(12 + j * 24); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); [-1, 1].forEach((s, e) => { o.position.set(x + s * largo, y + 4, z); o.updateMatrix(); pl.setMatrixAt(j * 2 + e, o.matrix); o.position.set(x + s * (largo - 1.2), y + 7.7, z); o.updateMatrix(); la.setMatrixAt(j * 2 + e, o.matrix); }); o.position.set(x, y + 8.5, z); o.updateMatrix(); tv.setMatrixAt(j, o.matrix); } for (const m of [pl, tv, la]) { m.frustumCulled = false; g.add(m); }
  const cr = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshStandardMaterial({ color: '#fff', roughness: .15, emissive: '#ffffff', emissiveIntensity: .22 }), 210); for (let j = 0; j < 210; j++) { const s = j % 2 ? 1 : -1, d = R() * (L0 + 30), [x, y, z] = D(d), e = .35 + R() * .8; o.position.set(x + s * (largo + .3 + R() * 1.6), y + .2 + R() * 3.4, z); o.rotation.set(R() - .5, R() * 6, s * (R() * .9)); o.scale.set(e * .5, e * 1.5, e * .5); o.updateMatrix(); cr.setMatrixAt(j, o.matrix); cr.setColorAt(j, q.set(['#5fe3ff', '#ff8ad8', '#ffd84d', '#9dff8a', '#b79bff'][j % 5])); } cr.frustumCulled = false; g.add(cr);
  const [fx, fy, fz] = D(L0), ar = new T.Mesh(new T.PlaneGeometry(largo * 2 + 1, 2), new T.MeshBasicMaterial({ side: T.DoubleSide, map: M.tela(512, 96, x => { for (let i = 0; i < 32; i++) for (let j = 0; j < 6; j++) { x.fillStyle = (i + j) % 2 ? '#fff' : '#2a1712'; x.fillRect(i * 16, j * 16, 16, 16); } }) })); ar.position.set(fx, fy + 6.6, fz); g.add(ar); g.userData.off = off; }, disegna(G) {
  const O = [...G.om.values()], n = O.length, off = M.gruppo.userData.off, c = M.c, col = n < 3 ? n : n < 5 ? 2 : 3, rig = n < 3 ? 1 : 2, w = 1280 / col, h = 720 / rig, S0 = Math.min(...O.map(o => o.S)) - 7, S1 = Math.max(...O.map(o => o.S)) + 60;
  for (const o of O) { const d = o.S, x = CU(d) + off(o.i), y = H(d) + o.y, inc = Math.atan2(H(d - .8) - H(d + .8), 1.6), g = Math.atan2(CU(d + .8) - CU(d - .8), 1.6), tr = o.male ? Math.sin(G.t * 60) * .08 : 0; M.carrello(x + tr, y, -d, -g, -inc, C(o.p), G.t); M.scoiattolo(o.p, { x: x + tr, y: y + .5, z: -d, s: .82, coda: .62, ang: Math.PI - g, rx: inc * .6, t: G.t + o.i, um: o.male ? 'ko' : o.y > .3 || o.arrivo ? 'felice' : '', subito: true }); }
  for (const q of G.cose) { if (q.d < S0 || q.d > S1) continue; const y = H(q.d), x = CU(q.d); for (const o of O) { if (q.d < o.S - 6 || q.d > o.S + 58) continue; if (q.t === 'ghianda') { if (!o.fatte.has(q)) M.chicco(x + off(o.i), y + q.y, -q.d, .62, G.t * 3 + q.i); } else if (!o.fatte.has(q) || o.S < q.d) M.ostacolo(x + off(o.i), y - .05, -q.d, q.t === 'alto', 1.9, 0); } }
  M.viste = O.map((o, k) => { const d = o.S, x = CU(d) + off(o.i), y = H(d); return { x: k % col * w, y: Math.floor(k / col) * h, w, h, f: rig > 1 ? 56 : n === 1 ? 56 : 64, p: [x * .55 + (CU(d - 6.4) + off(o.i)) * .45, y + 5.5 + o.y * .3, -d + 6.9], l: [CU(d + 11) * .7 + CU(d) * .3 + off(o.i), H(d + 11) + .9, -d - 11] }; });
  O.forEach((o, k) => { const x = k % col * w, y = Math.floor(k / col) * h, ps = G.posto(o), px = x + w / 2; box(c, x + 16 + 95, y + 34, 190, 42, 16, '#142d35e0'); P.disco(x + 34, y + 34, 9, 9, C(o.p)); c.font = '900 21px Grandstander'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff8da'; c.fillText(o.p.nome, x + 52, y + 36, 146); P.testo(ps + '°', x + w - 44, y + 40, 44, ps === 1 ? '#ffc62e' : '#fff4d9');
    box(c, px, y + h - 22, w - 60, 16, 8, '#142d35d8'); for (const q of O) { const a = x + 30 + (w - 60) * Math.min(1, q.S / G.L); P.disco(a, y + h - 22, q === o ? 12 : 6, q === o ? 12 : 6, '#fff4d9'); P.disco(a, y + h - 22, q === o ? 9 : 5, q === o ? 9 : 5, C(q.p)); }
    const pr = G.cose.find(q => q.t !== 'ghianda' && q.d > o.S + 1); if (!o.arrivo && pr && pr.d - o.S < 17) { const a = pr.t === 'alto'; box(c, px, y + h - 62, a ? 158 : 118, 38, 16, a ? '#e8362a' : '#ffc62e'); scrivi(c, a ? 'Doppio salto!' : 'Salta!', px, y + h - 60, 21, a ? '#fff' : '#3a2118', 150); } if (o.arrivo) P.testo('Arrivato!', px, y + h * .45, 44, '#8effac'); });
  c.fillStyle = '#fff4d9'; for (let i = 1; i < col; i++) c.fillRect(i * w - 4, 0, 8, 720); if (rig > 1) c.fillRect(0, 356, 1280, 8);
  for (let k = n; k < col * rig; k++) { const x = k % col * w, y = Math.floor(k / col) * h; c.fillStyle = '#123631'; c.fillRect(x + 4, y + 4, w - 4, h - 4); P.testo('Classifica', x + w / 2, y + 46, 32, '#ffc62e'); [...O].sort((a, b) => G.val(b) - G.val(a)).forEach((o, i) => { P.disco(x + w * .2, y + 100 + i * 44, 11, 11, C(o.p)); scrivi(c, `${i + 1}. ${o.p.nome}`, x + w / 2 + 6, y + 102 + i * 44, 25, '#fff4d9', w * .5); }); } } };
// Centrascoiattolo: radura sospesa sotto la luna, bersaglio gigante di assi a destra, sassi con i pioli in mezzo.
const GIRO = -1.4, VC = (G, gr) => G.due ? { x: 0, y: gr ? 364 : 0, w: 1280, h: 356, p: [gr * LG - 10.5, 6.4, 27], l: [gr * LG + .4, 4.35, 0], f: 23.5 } : { x: 0, y: 0, w: 1280, h: 720, p: [-9.9, 5.8, 20], l: [-.6, 4.6, 0], f: 38.5 };
GIOCO.centra = { cam: [[-9, 6, 20.4], [.5, 4.5, 0], 41], scena(g) { g.userData.clima = [cielo(170, '#0b2b45', '#12506a', '#1f7f8c', '#13455c'), new T.Fog('#175a70', 28, 70)]; g.userData.luce = ['#c4ecff', '#2f5a5c', 1.75, '#ffe6bd', 2.1]; const u = g.userData; u.luci = []; u.getti = []; u.bers = []; u.sassi = [];
  const roccia = mat('#8794a3', { flatShading: true }), scura = mat('#5c6c80', { flatShading: true }), erba = mat('#5fa65a'), viola = new T.MeshStandardMaterial({ color: '#ffb04a', emissive: '#ff8a1f', emissiveIntensity: .75, roughness: .25 }), sasso = new T.DodecahedronGeometry(1, 1), rami = mat('#6a8f45');
  const assi = (c1, c2, n) => M.tela(512, 512, (x, a, b) => { const R = M.seme(n * 7), w = a / n; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? c1 : c2; x.fillRect(i * w, 0, w, b); x.strokeStyle = 'rgba(50,25,15,.35)'; x.lineWidth = 2; for (let q = 0; q < 5; q++) { const v = i * w + R() * w, y = R() * b; x.beginPath(); x.moveTo(v, y); x.lineTo(v + 2, y + 60 + R() * 120); x.stroke(); } x.fillStyle = 'rgba(40,20,12,.8)'; x.fillRect(i * w - 2, 0, 4, b); } });
  const disco = (r, sp, z, c1, c2, n, lati) => { const o = mesh(new T.CylinderGeometry(r, r * 1.01, sp, lati), [mat(c2, { flatShading: true }), new T.MeshStandardMaterial({ map: assi(c1, c2, n), roughness: .85, flatShading: true }), mat(c2)], 0, 0, z); o.rotation.x = Math.PI / 2; return o; };
  doppioCampo(g, (q, k) => { const R = M.seme(91);
    for (const [x, y, z, r0] of [[-15, -1.5, -9, 5.4], [-4.5, -3.4, -10, 4.6], [6, .6, -14, 2.5], [22, -3, -10, 5], [-25, -2, -11, 5]]) { const o = mesh(sasso, scura, x, y, z, r0, r0, r0 * .7); o.rotation.set(R() * 3, R() * 3, 0); q.add(o); }
    const luna = palla(new T.MeshBasicMaterial({ color: '#fff3c9', fog: false }), 1.6, 10.2, -26, 2.3, 2.3, .3); q.add(luna); bagliore(q, 1.6, 10.2, -25, 13, '#ffe6a6', .5); const V = new T.Group(); M.foresta(V, [[-20, -9, 1.5], [-14, -13, 1.7], [-7, -15, 1.5], [12, -15, 1.6], [18, -11, 1.5], [24, -9, 1.6], [-26, -8, 1.6]]); V.position.y = -2; q.add(V);
    const zolla = (x0, x1, p, sotto) => { const c = (x0 + x1) / 2, w = (x1 - x0) / 2 + .4; q.add(mesh(sasso, roccia, c, -1.3, -.3, w * 1.03, 1.35, p), mesh(sasso, scura, c + .5, -2.9, -.4, w * .7, 1.9, p * .75)); const t = mesh(new T.CylinderGeometry(1, .97, .3, 34), erba, c, -.15, -.1, w, 1, p * .95); t.receiveShadow = true; q.add(t); for (let i = 0; i < 16; i++) { const a = i * .4 + R() * .2, o = mesh(new T.ConeGeometry(.1, .5, 5), rami, c + Math.cos(a) * w * .94, .08, -.1 + Math.sin(a) * p * .88); q.add(o); } };
    zolla(-15, -5, 2.2); zolla(1.8, 7.5, 2); tappeto(q, -12.9, -5.2, 0, 0, 1.7); tappeto(q, 4.4, 5.9, 0, 0, 1.7); if (1) { const o = legno(q, -21.5, -1.2, -2, 9, .5, 3, '#6d553c'); o.rotation.z = .06; }
    for (const [x, z, s, c] of [[-14.4, .2, 1.1, '#4fd1c5'], [-13.7, -1.3, .8, '#ff8f6b'], [-5.4, -1.5, .6, '#4fd1c5'], [2.2, -1.3, .7, '#ff8f6b'], [-19, -2, 1.1, '#4fd1c5']]) M.fungo(q, x, z, s, c); for (const [x, z, s] of [[2.05, .9, .5], [7.4, -1.2, .7], [-14, 1.1, .6]]) for (let i = 0; i < 3; i++) { const o = mesh(new T.OctahedronGeometry(1), viola, x + (i - 1) * s * .6, s * (.6 + (i % 2) * .4), z, s * .3, s * (.9 + (i % 2) * .5), s * .3); o.rotation.z = (1 - i) * .3; q.add(o); }
    // tronchetto a destra: da qui esce il soffio
    const cor = new T.MeshStandardMaterial({ map: M.corteccia(), roughness: 1, side: T.DoubleSide }), a2 = mesh(new T.CylinderGeometry(.55, .75, 1.3, 14, 1, true), cor, 6.75, .3, 0); a2.rotation.z = Math.atan2(.36, .933); q.add(a2);
    for (const [x, y, dx, dy, l] of [[6.6, .4, -.36, .933, 4.6]]) { const o = new T.Mesh(new T.CylinderGeometry(1.05, .5, l * 1.25, 18, 1, true), new T.MeshBasicMaterial({ color: '#bff4ff', map: M.tela(64, 128, (c, a, b) => { c.clearRect(0, 0, a, b); const v = c.createLinearGradient(0, 0, 0, b); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.5, 'rgba(255,255,255,.4)'); v.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = v; for (let i = 0; i < 7; i++) c.fillRect(i * 9 + 1, 0, 4 + i % 3 * 2, b); }), transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); o.position.set(x + dx * l * .62, y + dy * l * .62, 0); o.rotation.z = Math.atan2(-dx, dy); o.userData.vivo = 1; q.add(o); u.getti.push(o); }
    for (const [x, z, s, c] of [[-16.2, 4.4, 1.5, '#4fd1c5'], [-14.9, 5.2, 1, '#ff8f6b']]) M.fungo(q, x, z, s, c, -1.4); { const o = mesh(sasso, scura, -16, -2.6, 4.4, 2.7, 1.5, 1.6); q.add(o); }
    // bersaglio
    const B = new T.Group(); B.add(disco(4.3, .6, -.36, '#3f8fd6', '#2f74bb', 13, 16), disco(2.6, .6, -.05, '#fff1d2', '#ecd3a0', 8, 14), disco(1.15, .6, .24, '#ef5241', '#cf3527', 4, 12)); for (let i = 0; i < 4; i++) { const o = mesh(new T.ConeGeometry(.33, .8, 3), mat('#ffc62e'), Math.cos(i * TAU / 4) * 3.45, Math.sin(i * TAU / 4) * 3.45, .05, 1.15, 1.15, .35); o.rotation.z = i * TAU / 4 + Math.PI / 2; B.add(o); } B.rotation.y = GIRO; B.traverse(o => { o.userData.vivo = 1; }); q.add(B); u.bers.push(B); const pa = mesh(new T.CylinderGeometry(.5, .7, 14, 14), cor, 11.6, 2, -2.9); q.add(pa); q.add(mesh(sasso, scura, 10.6, -4, -2, 4, 2.4, 2));
    // sassi con il piolo
    for (let i = 0; i < 5; i++) { const s = new T.Group(), z = 1 + (i * 3 % 4) * .12, a = mesh(sasso, i % 2 ? roccia : scura, 0, .05, -1.1, 1.25 * z, 1.05 * z, .8); a.rotation.set(.2 * (i % 3 - 1), .25 * (i % 2 ? 1 : -1), i * 1.1); s.add(a); for (const [r0, c, p] of [[.5, '#3f8fd6', 0], [.34, '#ffc62e', .05], [.16, '#3f8fd6', .1]]) { const d = mesh(new T.CylinderGeometry(r0, r0, .16, 20), mat(c), 0, 0, -.32 + p); d.rotation.x = Math.PI / 2; s.add(d); } const pi = mesh(new T.CylinderGeometry(.09, .11, 1.1, 10), mat('#8a5733'), 0, 0, .2); pi.rotation.x = Math.PI / 2; s.add(pi); s.traverse(o => { o.userData.vivo = 1; }); q.add(s); u.sassi.push(s); }
    for (const [x, y, z, s] of [[-13.2, 2.6, -1.2, 1.1], [7.2, 2.2, -1.6, 1]]) { M.gruppo; q.add(mesh(new T.CylinderGeometry(.07, .1, y, 8), mat('#5b3a22'), x, y / 2, z)); u.luci.push(lanterna(q, x, y + .2, z + .1, s)); } }); }, disegna(G) {
  const u = M.gruppo.userData; u.luci.forEach((o, i) => { o.material.opacity = .6 + Math.sin(G.t * 9 + i * 2.1) * .08; }); const [m] = [G.mira]; u.bers.forEach(b => { b.position.set(m.x, m.y, -.55); }); G.pioli.forEach((q, i) => u.sassi[q.gr * 5 + q.i].position.set(q.x, q.y, 0)); u.getti.forEach((o, i) => { const su = G.soffia(G.soffi[0]); o.material.opacity += ((su ? .75 + Math.sin(G.t * 20) * .08 : .04) - o.material.opacity) * .2; });
  for (let gr = 0; gr < G.gruppi; gr++) for (const q of G.soffi) if (G.soffia(q)) for (let i = 0; i < 6; i++) { const v = (G.t * 1.3 + i / 6) % 1, l = v * q.l * 1.15, e = Math.sin(i * 2.4) * .5 * (.4 + v); M.striscia(q.x + q.dx * l - q.dy * e + gr * LG, q.y + q.dy * l + q.dx * e, .3, .12, .12, .12, '#e8fdff'); }
  campoFionda(G, 'Più vicino al centro!', VC); } };
let nMin = 6; const apri = (id, G) => { if (id === 'miniera' && G) nMin = G.g.length; M.scenario(GIOCO[id]===pista?"piste":id === 'miniera' ? id + nMin : id, GIOCO[id].scena); M.camera(...GIOCO[id].cam); };
// ---- Radura: ingresso, risultati, podio
function radura(g) { base(g); M.foresta(g, [...M.siepe(-9, -26, 26, 2.8, 1.15, 11), ...M.siepe(-16, -32, 32, 3.3, 1.55, 13), [-12.5, -3.5, 1.2], [12.8, -4, 1.3]]); M.foglie(g, 320, 34, 20); for (const [x, z, s, c] of [[-9.4, -4, 1.2], [-8.3, -4.6, .8, '#e58a2b'], [8.8, -4.6, 1.3], [10, -3.4, .7], [-10.6, 1.6, .8, '#e58a2b']]) M.fungo(g, x, z, s, c); M.sasso(g, 7, -5.6, .9); M.sasso(g, -6.2, -5.4, .7); }
// Il primo alza la ghianda d'oro al cielo ed esulta; argento e bronzo si tengono in mano.
const premi = (k, si) => !si ? {} : k === 1 ? { premio: 'oro', um: 'alza' } : k === 2 ? { premio: 'argento', um: 'porta' } : k === 3 ? { premio: 'bronzo', um: 'porta' } : {};
// ---- Home al tramonto
const RAMO = 5.02, CEPPO = .46, ORO = [2.75, 2.05, -1.2], postoCeppo = i => [(i - 4.5) * 1.42, i % 2 ? 3.55 : 2.75];
function home(g) {
  const cielo = M.tela(16, 256, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); [[0, '#3d2f73'], [.24, '#8d4584'], [.44, '#e8684f'], [.6, '#ffa94e'], [.74, '#ffdf8e'], [1, '#ffe7ae']].forEach(([a, b]) => q.addColorStop(a, b)); x.fillStyle = q; x.fillRect(0, 0, w, h); });
  g.userData.clima = [cielo, new T.Fog('#f59a5c', 20, 74)]; g.userData.luce = ['#ffd3b0', '#6d5a3c', 1.75, '#ffb163', 2.9];
  M.prato(g, '#93b04a'); const viola = [mat('#a8627a'), mat('#c8705f'), mat('#8a5480')]; [[-31, 22, 13], [-9, 27, 9], [15, 24, 12], [37, 26, 14]].forEach(([x, w, h], i) => { const o = palla(viola[i % 3], x, -2, -42 - i % 2 * 6, w * .72, h, 10); o.castShadow = false; g.add(o); });
  const disco = (r, c, a, z) => { const o = new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, fog: false, depthWrite: false })); o.position.set(3.5, 10.5, z); g.add(o); }; disco(11, '#ffd98a', .2, -61); disco(7.6, '#ffe2a0', .32, -60.5); disco(4.6, '#fff3c9', 1, -60);
  const nm = new T.MeshBasicMaterial({ color: '#ffc7a0', transparent: true, opacity: .75, fog: false }); for (const [x, y, s] of [[-24, 18, 1.3], [17, 20, 1.5], [28, 13, 1], [-9, 22, .9]]) for (const [a, b, e] of [[-3, 0, 1.5], [0, .3, 2.2], [3.3, 0, 1.6]]) g.add(palla(nm, x + a * s, y + b * s, -54, e * s * 1.9, e * s * .42, .5));
  M.foresta(g, [...M.siepe(-10, -28, -5.5, 2.9, 1.2, 11), ...M.siepe(-10, 9.5, 28, 2.9, 1.2, 5), ...M.siepe(-18, -34, -7, 3.3, 1.7, 13), ...M.siepe(-18, 11, 34, 3.3, 1.7, 7), ...M.siepe(-25, -8, 12, 3.1, 1.15, 9)]); M.foglie(g, 420, 34, 22);
  // Il grande albero con il ramo da cui si salta
  const cor = new T.MeshStandardMaterial({ map: M.corteccia(), roughness: 1 }), tr = new T.Mesh(tornio([[1.75, 0], [1.2, .8], [1, 3], [1.05, 6], [1.3, 10]]), cor); tr.position.set(-11.2, 0, -.4); tr.castShadow = tr.receiveShadow = true; g.add(tr);
  const cv = new T.CatmullRomCurve3([[-11, 4.1, -.2], [-9, 4.72, .3], [-5, 4.78, .45], [-1, 4.8, .45], [2.3, 5.05, .3]].map(p => new T.Vector3(...p))), ge = new T.TubeGeometry(cv, 60, .28, 14), q = ge.attributes.position, v = new T.Vector3(); for (let i = 0; i <= 60; i++) { const c = cv.getPoint(i / 60), k = 1.35 - i / 60 * 1.05; for (let j = 0; j <= 14; j++) { const n = i * 15 + j; v.fromBufferAttribute(q, n).sub(c).multiplyScalar(k).add(c); q.setXYZ(n, v.x, v.y, v.z); } } ge.computeVertexNormals(); const ra = new T.Mesh(ge, cor); ra.castShadow = ra.receiveShadow = true; g.add(ra);
  const R = M.seme(21); for (const [x, y, z, n, r] of [[-11.5, 8.6, -1, 16, 1.5], [2.4, 5.2, -.2, 6, .42], [-3.6, 4.55, -.5, 4, .34], [.4, 4.5, -.4, 4, .32], [-7.2, 4.4, -.6, 4, .34]]) for (let i = 0; i < n; i++) { const e = r * (.7 + R() * .6); g.add(palla(mat(M.CH[Math.floor(R() * 6)]), x + (R() - .5) * r * 2.8, y + (R() - .5) * r * 1.2, z + (R() - .5) * r * 1.4, e, e * .75, e)); }
  // Ceppi, uno per colore
  for (let i = 0; i < 10; i++) { const [x, z] = postoCeppo(i), c = M.ceppo(.6, CEPPO); c.position.set(x, CEPPO / 2, z); g.add(c); const a = mesh(new T.TorusGeometry(.6, .075, 10, 36), mat(S.COLORI[i], { roughness: .5 }), x, CEPPO - .03, z); a.rotation.x = Math.PI / 2; g.add(a); const b = new T.Mesh(new T.CircleGeometry(.5, 32), mat(S.COLORI[i])); b.rotation.x = -Math.PI / 2; b.position.set(x, CEPPO + .006, z); b.receiveShadow = true; g.add(b); }
  // La ghianda d'oro sul piedistallo
  const p1 = M.ceppo(1.05, 1.2), p2 = M.ceppo(.72, .85); p1.position.set(ORO[0], .6, ORO[2]); p2.position.set(ORO[0], 1.62, ORO[2]); g.add(p1, p2); for (const [r, y] of [[1.07, 1.16], [.74, 2]]) { const o = mesh(new T.TorusGeometry(r, .07, 8, 40), mat('#ffc62e', { roughness: .3, metalness: .4 }), ORO[0], y, ORO[2]); o.rotation.x = Math.PI / 2; g.add(o); }
  for (const [x, z, s, c] of [[-8.6, 1.4, .9], [-7.7, .6, .6, '#e58a2b'], [.2, -.8, .7], [5.6, -.6, 1], [6.5, .2, .65, '#e58a2b'], [9, 2, .9]]) M.fungo(g, x, z, s, c); M.sasso(g, -5.4, -.4, .6); M.sasso(g, 8, .4, .7);
}
const fila = (n, i, dx = 1.95) => { const r = n > 5 ? 2 : 1, q = Math.ceil(n / r), k = Math.floor(i / q), m = k ? n - q : q; return [((i - k * q) - (m - 1) / 2) * dx + (0), k]; };
const voce = (q, id) => { const o = q.om.get(id); return o.pts !== undefined ? Math.round(o.pts) + ' pt' : q.posto ? q.posto(o) + '°' : (q.classifica().findIndex(r => r.includes(id)) + 1) + '°'; };
W.SCENE = {
  radura() { M.scenario('radura',radura); }, gioco(id, G, dt) {
    if (G.coppia) { apri(id, G.campi[0]); const lato = id === 'bowling'; G.campi.forEach((q, i) => { const R = lato ? { w: 636, h: 720 } : { w: 1280, h: 356 }; M.fetta(i, lato ? i * 644 : 0, lato ? 0 : i * 364, R.w, R.h, () => { GIOCO[id].disegna(q, q.finito ? 0 : dt, R); if (q.finito) P.testo('Finita! Aspettate gli altri', R.w / 2, R.h - 40, 26, '#8effac'); }); }); M.c.fillStyle = '#fff4d9'; lato ? M.c.fillRect(636, 0, 8, 720) : M.c.fillRect(0, 356, 1280, 8); return; }
    if (!G.campi) { apri(id, G); return GIOCO[id].disegna(G, dt); }
    const q = G.campo, c = M.c, n = G.campi.length; apri(id, q); GIOCO[id].disegna(q, G.stato === 'gioca' ? dt : 0); if (G.stato === 'gioca') return P.etichetta(id === 'miniera' ? 640 : 104, id === 'miniera' ? 24 : 34, `Turno ${G.n + 1} di ${n}`, '#c2410c', 21);
    c.fillStyle = 'rgba(16,33,39,.52)'; c.fillRect(0, 0, 1280, 720); const fine = G.stato === 'fine', nomi = [...q.om.values()].map(o => o.p); box(c, 640, 196, 900, 250, 34, '#5b341f'); box(c, 640, 196, 886, 236, 28, '#fff4d9'); scrivi(c, fine ? `Fine del turno ${G.n + 1}!` : `Turno ${G.n + 1} di ${n}: tocca a`, 640, 122, 40, '#5b341f', 840);
    const w = Math.min(270, 850 / Math.min(3, nomi.length)), rg = Math.ceil(nomi.length / 3); nomi.forEach((p, i) => { const y0 = Math.floor(i / 3), m = Math.min(3, nomi.length - y0 * 3), x = 640 + (i % 3 - (m - 1) / 2) * w, y = (rg > 1 ? 188 : 212) + y0 * 60; box(c, x, y, w - 10, 54, 19, '#5b341f'); box(c, x, y, w - 16, 48, 16, C(p)); scrivi(c, fine ? p.nome + '  ' + voce(q, p.id) : p.nome, x, y + 2, 26, new T.Color(C(p)).getHSL({}).l > .72 ? '#2a1712' : '#fff', w - 34); }); if (!fine && G.f >= 1 && G.n) P.grido(String(Math.max(1, Math.ceil(4 - G.f))), '#ffc62e', G.f % 1); }, sfondo(id) { apri(id); },
  // La home: al tramonto, dieci ceppi colorati. Chi entra salta giù dal ramo sul ceppo del suo colore.
  ingresso(P1, t, dt = 0) {
    M.scenario('home', home); M.camera([Math.sin(t * .16) * .3, 4.3, 15.5], [0, 3.3, 0], 40); M.foglieVive(t);
    M.ghianda(ORO[0], ORO[1] + .72 + .1 * Math.sin(t * 2), ORO[2], .92, t * .9, true);
    if (!P1.length) M.scoiattolo({ id: 'mascotte', colore: 0, cappello: 'foglia', abito: 'eroe', genere: 'm' }, { x: 1.35, z: .45, y: RAMO, s: .98, ang: -.1 + .15 * Math.sin(t * .8), t, um: Math.sin(t * 1.5) > .2 ? 'felice' : '' });
    for (const p of P1) { const [x, z] = postoCeppo(p.colore), k = p.salta === undefined ? 1 : Math.min(1, Math.max(0, (p.salta - .55) / .85)), x0 = 1 + p.colore % 4 * .32; let q;
      if (k < 1) { const e = k * k, su = p.salta < .55; q = { x: x0 + (x - x0) * e, y: RAMO + (CEPPO - RAMO) * k + Math.sin(k * Math.PI) * .55 - (su ? .09 * Math.sin(p.salta / .55 * Math.PI) : 0), z: .45 + (z - .45) * e, rx: su ? 0 : k * TAU, ang: 0, um: su ? '' : 'urlo' }; }
      else { const v = p.pz > 0 ? 1 - p.pz / .8 : 0, d = p.salta === undefined ? 9 : p.salta - 1.4; q = { x, z, y: CEPPO + (p.pz > 0 ? Math.sin(v * Math.PI) : 0), ang: -x * .035, um: p.pz > 0 || d < 1.6 ? 'felice' : '' }; if (p.pz > 0) M.nube(x, CEPPO + .2, z - .7, 1.2, v); if (d < .6) M.anello(x, CEPPO, z, 1.05, '#fff4d9', d / .6 * .99); }
      M.scoiattolo(p, { ...q, s: p.on ? .86 : .56, t: t + p.colore, subito: k < 1 }); }
    for (let i = 0; i < 10; i++) { const p = P1.find(p => p.colore === i), [x, z] = postoCeppo(i), q = M.punto(x, .28, z + .66); if (p) M.nome(p, x, 0, z + .66, 17, 19); else { P.disco(q[0], q[1], 17, 17, '#3a2118'); P.disco(q[0], q[1], 14, 14, '#fff4d9'); scrivi(M.c, '+', q[0], q[1] + 2, 24, '#8a5733', 30); } } },
  esito(r, s, posti, t, doppio, pari) { M.scenario('radura', radura); M.camera([0, 5.2, 13.5], [0, 2, 0], 40); const n = r.length, pos = i => { const [x, k] = fila(n, i, n > 5 ? 3 : 3.2); return [x, n > 5 && !k ? 1.1 : 0, n > 5 ? (k ? 2.6 : -2.2) : 2.2]; };
    r.forEach((p, i) => { const [x, y, z] = pos(i), k = posti[p.id]; M.scoiattolo(p, { x, y, z, s: n > 5 ? 1 : 1.35, ang: 0, t: t + i, ...premi(k, t > .5) }); if (k === 1) M.anello(x, y, z, 1.5, '#ffc62e', 1); });
    r.forEach((p, i) => { const [x, y, z] = pos(i), q = M.punto(x, y, z); M.nome(p, x, y, z, 20, 20, posti[p.id] + '° ' + p.nome); const g = s[p.id] * (doppio ? 2 : 1); if (g) P.etichetta(q[0], q[1] + 49, '+' + g + (g === 1 ? ' ghianda' : ' ghiande'), '#fff', 16); }); P.testo(pari ? 'Pareggio!' : 'Che sfida!', 640, 62, 62, '#ffc62e'); if (doppio) P.testo('Ghiande doppie', 640, 112, 28, '#fff4d9'); },
  // Podio: un ceppo per ogni ghianda d'oro, d'argento e di bronzo, anche a pari merito. Al centro i primi.
  podio(ids, per, posto, t, st, tab) { const med = ids.filter(i => posto(i) <= 3), al = ids.filter(i => posto(i) > 3), m = med.length;
    M.scenario('podio', g => { radura(g); g.userData.c = Array.from({ length: 10 }, () => { const c = M.ceppo(1, 3), a = mesh(new T.TorusGeometry(1.02, .09, 8, 40), mat('#ffc62e'), 0, 1.42, 0); a.rotation.x = Math.PI / 2; a.userData.vivo = 1; c.userData.vivo = 1; c.add(a); g.add(c); return c; }); });
    M.camera([Math.sin(t * .25) * 1.2, 5.1, 15.5], [0, al.length ? 2.35 : 2.9, 0], 40); const riga = []; med.forEach((i, k) => k % 2 ? riga.unshift(i) : riga.push(i)); const oro = med.filter(i => posto(i) === 1), dx = Math.min(3.2, 15.5 / Math.max(1, m)), altri = med.filter(i => posto(i) > 1), ord = [...altri.filter((_, k) => !(k % 2)).reverse(), ...oro, ...altri.filter((_, k) => k % 2)];
    const X = i => (ord.indexOf(i) - (m - 1) / 2) * dx, H = i => (al.length ? [1.6, 1.15, .75] : [1.95, 1.35, .85])[posto(i) - 1], R = Math.min(1.25, dx * .47), sc = m > 6 ? .82 : m > 4 ? 1 : 1.25, Z = al.length ? -.8 : 1;
    M.gruppo.userData.c.forEach((c, k) => { const i = ord[k]; c.visible = !!i; if (i) { c.position.set(X(i), H(i) - 1.5, Z); c.scale.set(R, 1, R); c.children[0].material.color.set(['#ffc62e', '#dfe7f0', '#d07a42'][posto(i) - 1]); } });
    const fig = (p, x, y, z, s, k) => { const v = p.pz > 0 ? 1 - p.pz / .8 : 0; M.scoiattolo(p, { x, y: y + (p.pz > 0 ? Math.sin(v * Math.PI) * .8 : 0), z, s, ang: 0, t: t + p.colore, ...premi(k, true) }); if (p.pz > 0) M.nube(x, y + .2, z - .6, 1.3, v); };
    ord.forEach(i => fig(per(i), X(i), H(i), Z, sc, posto(i))); const da = Math.min(1.9, 11.4 / Math.max(1, al.length - 1)), XA = k => (k - (al.length - 1) / 2) * da; al.forEach((i, k) => fig(per(i), XA(k), 0, 5.2, .72, 9));
    ord.forEach(i => { const q = M.punto(X(i), H(i) - .42, Z + R); P.testo(posto(i) + '°', q[0], q[1], m > 6 ? 24 : 32, ['#ffc62e', '#eef3f8', '#f0a26b'][posto(i) - 1]); P.etichetta(q[0], q[1] + (m > 6 ? 26 : 33), per(i).nome, C(per(i)), m > 6 ? 14 : 19); if (!tab) P.etichetta(q[0], q[1] + (m > 6 ? 50 : 63), st.tot[i] + ' ghiande', '#fff', m > 6 ? 12 : 15); });
    al.forEach((i, k) => M.nome(per(i), XA(k), 0, 5.2, 17, 16, posto(i) + '° ' + per(i).nome)); },
};
// ---- Tabellone
const PT = [[-9.5, 5.3], [-5, 6], [1, 5.3], [7, 6], [10.6, 3.6], [7, 1.2], [1, 2.1], [-5, .9], [-10, 1.4], [-11.6, -1.6], [-7.6, -3.6], [-2, -2.7], [3, -3.8], [7.4, -3.4]], strade = {};
function strada(n) { if (strade[n]) return strade[n]; const cv = new T.CatmullRomCurve3(PT.map(p => new T.Vector3(p[0], 0, p[1]))); cv.arcLengthDivisions = 600; const r = cv.getSpacedPoints(n).map(p => [p.x, p.z]); r.cv = cv; return strade[n] = r; }
const TRONO = [10.3, -4.6];
function icona(x, t) { x.lineWidth = 11; x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (t === 'folata') { x.moveTo(-40, -12); x.lineTo(12, -12); x.arc(12, -26, 14, 1.57, -2, true); x.moveTo(-32, 14); x.lineTo(26, 14); x.arc(26, 26, 12, -1.57, 2); x.stroke(); } if (t === 'scivolone') { x.arc(0, 0, 38, Math.PI, 0); x.closePath(); x.fill(); x.beginPath(); x.roundRect(-12, 0, 24, 34, 9); x.fill(); } if (t === 'scambio') { x.moveTo(-34, -13); x.lineTo(34, -13); x.lineTo(16, -30); x.moveTo(34, 15); x.lineTo(-34, 15); x.lineTo(-16, 32); x.stroke(); } if (t === 'dispetto') { x.moveTo(8, -40); x.lineTo(-22, 6); x.lineTo(0, 6); x.lineTo(-8, 40); x.lineTo(24, -8); x.lineTo(2, -8); x.closePath(); x.fill(); } if (t === 'doppia') { x.font = '60px Chango'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('×2', 0, 4); } }
function scenaTab(st) { return g => { base(g, { cz: -38 }); const n = st.c.length - 1, s = strada(n), N = 220, a = s.cv.getSpacedPoints(N), V = [], I = []; for (let i = 0; i <= N; i++) { const p = a[i], q = a[Math.min(N, i + 1)], o = a[Math.max(0, i - 1)], dx = q.x - o.x, dz = q.z - o.z, d = Math.hypot(dx, dz); for (const k of [-1, 1]) V.push(p.x - dz / d * k * .82, .025, p.z + dx / d * k * .82); if (i < N) { const b = i * 2; I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } } const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(V, 3)); ge.setIndex(I); ge.computeVertexNormals(); const vi = new T.Mesh(ge, new T.MeshStandardMaterial({ color: '#dcb679', roughness: 1, side: T.DoubleSide })); vi.receiveShadow = true; g.add(vi);
  const cy = new T.CylinderGeometry(1, 1.06, .26, 26), bo = mat('#7d4c2a'); s.forEach(([x, z], i) => { const t = st.c[i], f = W.TAB.SPEC[t], col = f ? f[1] : t === 'fine' ? '#ffc62e' : i === 0 ? '#2ea55a' : '#efcf9c', tx = M.tela(160, 160, q => { q.fillStyle = col; q.fillRect(0, 0, 160, 160); q.lineWidth = 7; q.strokeStyle = 'rgba(58,33,24,.28)'; q.beginPath(); q.arc(80, 80, 70, 0, 7); q.stroke(); q.translate(80, 80); if (f) icona(q, t); else { q.font = `${i && t !== 'fine' ? 62 : 44}px Chango`; q.fillStyle = i ? M.INK : '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(i === 0 ? 'VIA' : t === 'fine' ? 'FINE' : i, 0, 4); } }); const r = n > 30 ? .6 : .72, o = mesh(cy, [bo, new T.MeshStandardMaterial({ map: tx, roughness: .8 }), bo], x, .13, z, r, 1, r); o.rotation.y = Math.PI / 2; o.receiveShadow = true; g.add(o); });
  const tr = M.ceppo(1.5, 1.7); tr.position.set(TRONO[0], .85, TRONO[1]); g.add(tr); const R = M.seme(21), al = []; for (let i = 0; i < 400 && al.length < 9; i++) { const x = (R() - .5) * 24, z = (R() - .5) * 9 + 1; if (a.every(p => Math.hypot(p.x - x, p.z - z) > 1.5 && !(Math.abs(p.x - x) < 1.4 && z > p.z && z - p.z < 2.7)) && Math.hypot(TRONO[0] - x, TRONO[1] - z) > 5 && al.every(q => Math.hypot(q[0] - x, q[1] - z) > 2.2)) al.push([x, z, .3 + R() * .1]); } M.foresta(g, [...al, ...M.siepe(-8, -26, 26, 2.8, 1.1, 15), ...M.siepe(-15, -32, 32, 3.3, 1.5, 17), [-15, 2, 1], [15.2, 1.5, 1], [-15.5, 6, .8], [15.6, 6, .8]]); M.foglie(g, 260, 40, 22, .015); for (const [x, z, q] of [[13, 3.6, .8], [-13.2, 3.6, .9], [4.2, -.9, .6], [-3, 3.6, .6], [4, 3.7, .5]]) M.fungo(g, x, z, q); }; }
W.SCENE.tabellone = (st, vis, per, t, evid, dado) => { const n = st.c.length - 1, id = 'tab' + n; M.scenario(id, scenaTab(st)); const s = strada(n), ids = Object.keys(st.pos).filter(per), gr = {}; ids.forEach(i => { const k = Math.round(vis[i]); (gr[k] = gr[k] || []).push(i); });
  const el = ids.map(i => { const v = vis[i], a = Math.floor(v), b = Math.min(n, a + 1), f = v - a, q = gr[Math.round(v)], k = q.indexOf(i), m = q.length; let x = s[a][0] + (s[b][0] - s[a][0]) * f, z = s[a][1] + (s[b][1] - s[a][1]) * f; const ang = Math.atan2(s[b][0] - s[a][0], s[b][1] - s[a][1]); if (m > 1) { const w = k / m * TAU, R = m > 5 ? .95 : .6; x += Math.cos(w) * R; z += Math.sin(w) * R * .85; } return { i, p: per(i), x, z, y: .26 + Math.sin(f * Math.PI) * .7, m: Math.abs(v - st.pos[i]) > .01, ang: a === n ? .5 : ang }; });
  const e = el.find(q => q.i === evid); if (e) M.camera([e.x * .75, 8.4, e.z + 10.2], [e.x * .82, .8, e.z - .3], 40, .07); else M.camera([0, 15.4, 16.6], [0, 0, .55], 40, .07);
  for (const q of el) M.scoiattolo(q.p, { x: q.x, y: q.y, z: q.z, s: q.i === evid ? 1 : .78, ang: q.m ? q.ang : q.ang * .25, t: t + q.p.colore, corre: q.m, um: st.vincitori && st.vincitori.includes(q.i) ? 'felice' : '' }); M.ghianda(TRONO[0], 3 + Math.sin(t * 2) * .15, TRONO[1], 1.35, t, true);
  el.sort((a, b) => a.z - b.z).forEach(q => M.nome(q.p, q.x, q.y + (q.i === evid ? 2.2 : 1.75), q.z, -6, q.i === evid ? 20 : 14)); if (dado) { const c = M.c; c.save(); c.translate(640, 170); c.rotate(dado.fermo ? 0 : Math.sin(t * 25) * .2); c.beginPath(); c.roundRect(-62, -62, 124, 124, 24); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 8; c.strokeStyle = M.INK; c.stroke(); for (const [x, y] of [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]]][dado.v]) P.disco(x * 30, y * 30, 12, 12, '#e8433a'); c.restore(); } };
})(window);
