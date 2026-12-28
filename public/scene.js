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
    disegna(G, dt) { const b = G.palla, z = y => (y - 395) / 50, x = v => (v - 640) / 50, O = [...G.om.values()]; for (const o of O) { const X = x(o.x), Z = z(o.y); if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); const s = o.r / 27 * .82; M.freccia(X, 0, Z, o.a, SQ[o.s], o.tieni, o.r / 27); M.anello(X, 0, Z, o.r / 50 * 1.35, SQ[o.s], o.aria); M.scoiattolo(o.p, { x: X, z: Z, s, ang: o.guarda, t: G.t + o.p.colore, corre: o.tieni, um: o.urto > .1 ? 'ko' : G.ferma > 0 && G.ultimo === o.s ? 'felice' : G.ferma>0?'ko':'', colore: SQ[o.s] }); }
       festa(G); M.pallone(x(b.x), b.r / 50, z(b.y), b.r / 50 * 1.05, b.vx / 50, b.vy / 50, G.ferma>0 ? 0 : dt); for (const n of G.nubi) M.nube(x(n.x), .4, z(n.y + 20), n.r / 50, n.v); const ball=M.punto(x(b.x),b.r/50,z(b.y));bordo(M.c,...ball,32,'#fff5b9',3);nomiLiberi(O.map(o=>({o,x:x(o.x),z:z(o.y),size:o.r/27,col:SQ[o.s]})),ball); P.punteggio(G.gol, G.oro ? 'GOL D’ORO' : null, G.dur, SQ); if (G.ferma > 0) P.grido('GOOOL!', SQ[G.ultimo], 1.8 - G.ferma); },
  },
  tronco: {
    scena(g) { base(g, { y: -11, cz: -40, ny: 6 }); const c = M.ceppo(1, 11, 64); c.position.y = -5.5; c.userData.vivo = 1; g.userData.c = c; g.add(c); const R = M.seme(3), a = []; for (let i = 0; i < 46; i++) { const w = i / 46 * TAU, q = 15 + R() * 13; if (Math.sin(w) < .55) a.push([Math.cos(w) * q * 1.2, Math.sin(w) * q - 3, 1.5 + R() * .9, -11]); } M.foresta(g, a, 9); M.foglie(g, 200, 50, 36, -10.9); },
    cam: [[0, 19.8, 13.4], [0, -.25, .6], 43],
    disegna(G, dt) { const R = G.R / 50, c = M.gruppo.userData.c, O = [...G.om.values()]; c.scale.set(R + .12, 1, R + .12); for (const o of O) { const X = o.x / 50, Z = o.y / 50; if (o.vivo) { if (o.tieni) o.guarda = verso(o.a); else if (o.guarda === undefined) o.guarda = verso(o.a); M.freccia(X, 0, Z, o.a, C(o.p), o.tieni, o.r / 27); M.anello(X, 0, Z, o.r / 50 * 1.35, C(o.p), o.aria); M.scoiattolo(o.p, { x: X, z: Z, s: o.r / 27 * 1, ang: o.guarda, t: G.t + o.p.colore, corre: o.tieni, um: o.urto > .1 ? 'ko' : G.finito ? 'felice' : '' }); } else if (o.cade < 1.5) { const k = 1 + o.cade * .22; M.scoiattolo(o.p, { x: X * k, z: Z * k, y: 2.2 * o.cade - 13 * o.cade ** 2, s: 1, ang: o.guarda || 0, t: G.t, um: 'urlo', rx: o.cade * 5 }); } }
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
    disegna(G, dt) {
      const u = M.gruppo.userData, v = G.v, vola = G.fase === 'vola' || G.fase === 'fermo', o = G.ora, cx = Math.max(0, v.x - 1), X = x => x - cx; u.scorre.position.x = -(cx % 40); u.scorre.updateMatrix(); u.prato.offset.x = cx * 14 / 220 % 1; u.leva.position.x = X(0); u.leva.visible = cx < 25; u.leva.updateMatrix(); const pc = v.p * (G.fase === 'carica' ? 1 : 0);
      M.camera([4 + (vola ? Math.min(1, G.f) * .5 : 0), 6, 20.8], [4.2, 6, 0], 41);
      if (cx < 25) M.fungone(X(0), 1, 0, .95, 1 - pc * .45);
      for (const q of G.pista) { const x = X(q.x); if (x < -17 || x > 26) continue; if (q.t === 'tronco') M.palo(x, q.h, q.r); if (q.t === 'fungo') M.fungone(x, 0, 0, 1.65, 1-.34*Math.exp(-8*(G.t-q.urto))*Math.cos(24*(G.t-q.urto))); if (q.t === 'ape') M.ape(x, q.y + Math.sin(G.t * 2 + q.f) * .8, 0, G.t); if (q.t === 'cerchio') M.cerchio(x, q.y, 0, G.t); if (q.t === 'ghianda' && !q.preso) M.ghianda(x, q.y, 0, .74, G.t * 2.5 + q.x, true); }
      const c = M.c;
      if(v.boost>0&&G.fase==='vola'){
        const [ax,ay]=M.punto(X(v.x),v.y+.85,0);c.save();c.globalAlpha=v.boost/.27;
        for(let j=0;j<1+4*v.forza;j++){box(c,ax-80-j*12,ay+(j-2)*12,(40+j*10)*v.forza,5,3,j%2?'#ffd645':'#fff8c6')}
        c.restore();
      }
      for (let m = Math.max(50, Math.ceil((cx - 14) / 50) * 50); m < cx + 24; m += 50) { const q = M.punto(X(m), .1, 2.1); P.etichetta(q[0], q[1], m + ' m', '#fff', 20); }
      if (o) { const y = G.fase === 'pronti' || G.fase === 'carica' ? 1.72 - pc * .33 : v.y; M.scoiattolo(o.p, { x: X(v.x), y, z: 0, s: 1.15, ang: Math.PI / 2 - (vola && G.fase !== 'fermo' ? .25 : .75), rx: G.fase === 'vola' && !v.fermo ? v.male > 0 ? G.t * 14 : .85 - Math.max(-.5, Math.min(.5, v.vy * .07)) : 0, t: G.t, gonfio: pc * .7, um: v.male > 0 ? 'ko' : G.fase === 'carica' ? 'sforzo' : G.fase === 'fermo' || v.bene > 0 ? 'felice' : '' }); if(!vola)M.nome(o.p,X(v.x),y+2.55,0,-12,18); }
      for (const n of G.nubi) M.nube(X(n.x), n.y, 0, n.r, n.v);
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
      if (G.fase === 'fermo') { P.testo(v.tot + ' punti', 740, 152, 49, '#ffc62e'); P.testo(`${v.metri} metri + ${v.gh} ghiande × 10`, 740, 205, 24, '#fff'); }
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
 cam:[[0,13,17],[0,.8,0],41],
 scena(g){
   base(g);M.foresta(g,M.siepe(-10,-23,23,3,1.26));tribune(g);
   legno(g,0,0,0,20,.08,10,'#edb974');
   for(const z of [-5,5]){
     legno(g,0,.07,z,20,.05,.1,'#fff4d9');legno(g,0,1.14,z,.18,2.28,.18,'#763c1e');
   }
   for(const x of [-10,10])legno(g,x,.07,0,.1,.05,10,'#fff4d9');
   for(let z=-5;z<=5;z+=.5)legno(g,0,1.32,z,.033,1.55,.033,'#38241c');
   for(let i=0;i<=4;i++)legno(g,0,.55+i*.39,0,.054,.042,10,'#fff4d9');
 },
 disegna(G,dt){
   const X=x=>(x-640)/50,Z=y=>(y-390)/50;
   const f=Math.min(1,G.f/G.volo),[a,b]=G.origine,[x,z]=G.bersaglio;
   const xx=X(a+(x-a)*f),zz=Z(b+(z-b)*f);
   const y=G.ferma>0?.6:1.55+3.45*Math.sin(f*Math.PI);
   M.pallone(xx,y,zz,.73,3,1,dt);M.anello(xx,.05,zz,.47,'#704221',1);
   for(const o of G.om.values()){
     const u=X(o.x),v=Z(o.y),dest=o===G.dest&&!G.ferma;
     const jump=Math.sin((o.jump||0)*Math.PI/.72);
     M.anello(u,.06,v,dest?1.18:.78,dest?'#ffed51':SQ[o.s],1);
     M.scoiattolo(o.p,{x:u,z:v,y:.08+jump*1.52,ang:o.s?-.96:.96,t:G.t+o.p.colore,s:o.gigante?1.2:1,um:jump>.1||G.ferma>0&&G.ultimo===o.s?'felice':'',colore:SQ[o.s]});

   }
   const ball=M.punto(xx,y,zz);bordo(M.c,...ball,36,'#fff5b9',3);
   nomiLiberi([...G.om.values()].map(o=>({o,x:X(o.x),z:Z(o.y),size:o.gigante?1.2:1,col:SQ[o.s]})),ball);
   P.punteggio(G.gol,null,G.dur,SQ);
   if(G.ferma>0)P.grido('PUNTO!',SQ[G.ultimo],1.35-G.ferma);
   else P.etichetta(640,660,G.dest.p.nome+(G.volo-G.f<.63?' · SALTA!':' · preparati'),SQ[G.lato],26);
   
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
 if(id==='ritmo'){
   const d=Math.abs(f-.8);bordo(c,x,y,r*.54,verde,6);bordo(c,x,y,r*(.54+Math.min(.62,d)),o.used?'#577487':'#fff4d2',4);
   P.disco(x,y,7,7,color);
 }else if(id==='mira'){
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
 }else if(id==='ostacoli'||id==='raccolta'){
   const danger=id==='raccolta'&&G.ape;
   scrivi(c,danger?'APE':o.used||o.judged?'·':k.stato==='via'?k.testo:'Pronti',x,y-13,22,danger?rosso:color,w-10);
   indicatore(c,x,y+23,wide,f/2,id==='ostacoli'?.61:.78,id==='ostacoli'?.12:.15,danger);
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
   let label=({ostacoli:'Salta nel verde',raccolta:G.ape?'Ape! Non toccare':'Prendi nel verde',razzo:'Resta nella fascia verde',sprint:'Corri senza surriscaldarti',mira:'Centra il bersaglio',ritmo:Math.abs(f-.8)<.145?'BATTI!':'Segui il cerchio',memoria:f<3.5?'Conta i lampi':'Ripeti i lampi!',pesca:via&&f<G.signal+(G.variante?.41:.63)?'TIRA!':via?'Aspetta':'Tieni la lenza',equilibrio:'Resta al centro',forno:'Lascia nel verde',miniera:'Fermati nel verde',lampi:via?'VIA!':'Aspetta…',slalom:G.side>0?'Tieni per andare a destra':'Lascia per andare a sinistra'})[id];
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
     if(id==='ostacoli')M.fungone(x,.08,z+(f-1.55)*4.35,.68,1);
     if(id==='raccolta'&&!o.used){
       // Gli oggetti entrano sotto gli indicatori e arrivano sul cerchio al segnale.
       const zz=z+(f-1.56)*2.36;
       M.anello(x,.07,z,Math.min(.46*gap,1.25),G.ape?'#ff634d':'#8aff99',1);
       if(G.ape)M.ape(x,.88,zz,t);else M.ghianda(x,.88,zz,.91,t,true);
     }
     if(id==='ritmo')M.anello(x,.06,z,Math.min(gap*.46,.74+Math.abs(.8-f)*1.24),'#ffe85e',1);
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
     M.scoiattolo(o.p,{x:dx,z,y:h+.05,s:scale,ang:run?Math.PI:id==='ostacoli'||id==='raccolta'?2.45:0,rz:id==='equilibrio'?(.5-o.val)*1.6:0,t:t+o.i,corre:run,um:o.flash>0?'felice':o.flash<0?'ko':''});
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
for(const id of ['ostacoli','raccolta','razzo','sprint','mira','ritmo','memoria','pesca','equilibrio','forno','miniera','lampi','slalom'])GIOCO[id]=pista;

const apri = id => { M.scenario(GIOCO[id]===pista?"piste":id, GIOCO[id].scena); M.camera(...GIOCO[id].cam); };
// ---- Radura: ingresso, risultati, podio
function radura(g) { base(g); M.foresta(g, [...M.siepe(-9, -26, 26, 2.8, 1.15, 11), ...M.siepe(-16, -32, 32, 3.3, 1.55, 13), [-12.5, -3.5, 1.2], [12.8, -4, 1.3]]); M.foglie(g, 320, 34, 20); for (const [x, z, s, c] of [[-9.4, -4, 1.2], [-8.3, -4.6, .8, '#e58a2b'], [8.8, -4.6, 1.3], [10, -3.4, .7], [-10.6, 1.6, .8, '#e58a2b']]) M.fungo(g, x, z, s, c); M.sasso(g, 7, -5.6, .9); M.sasso(g, -6.2, -5.4, .7); }
const fila = (n, i, dx = 1.95) => { const r = n > 5 ? 2 : 1, q = Math.ceil(n / r), k = Math.floor(i / q), m = k ? n - q : q; return [((i - k * q) - (m - 1) / 2) * dx + (0), k]; };
W.SCENE = {
  radura() { M.scenario('radura',radura); }, gioco(id, G, dt) { apri(id); GIOCO[id].disegna(G, dt); }, sfondo(id) { apri(id); },
  ingresso(P1, t) { M.scenario('radura', radura); M.camera([0, 4.3, 15.5], [0, 3.3, 0], 40); if(!P1.length){
    const mascotte={id:'mascotte',colore:0,cappello:'foglia'};
    M.scoiattolo(mascotte,{x:-1.85,z:3.72,y:0,s:1.86,ang:.42+.1*Math.sin(t),t,um:Math.sin(t*1.5)>.84?'felice':''});
    M.ghianda(.12,1.22+.12*Math.sin(t*2),3.51,1.53,t,true);
  }
  const n = P1.length, w = Math.min(2.05, 13.55 / Math.max(1, n - 1)); P1.forEach((p, i) => { const x = (i - (n - 1) / 2) * w, z = 3.4 - (i % 2) * .9, v = p.pz > 0 ? 1 - p.pz / .8 : 0, y = p.pz > 0 ? Math.sin(v * Math.PI) * 1 : 0; M.scoiattolo(p, { x, z, y, s: p.on ? (n<5?1.31:1) : .75, ang: -x * .03, t: t + i, um: p.pz > 0 ? 'felice' : '' }); if (p.pz > 0) M.nube(x, .2, z - .7, 1.3, v); }); P1.forEach((p, i) => { M.nome(p, (i - (n - 1) / 2) * w, 0, 3.4 - (i % 2) * .9, i % 2 ? 26 : 24, 18); }); },
  esito(r, s, primi, t, doppio, pari) { M.scenario('radura', radura); M.camera([0, 5.2, 13.5], [0, 2, 0], 40); const n = r.length; r.forEach((p, i) => { const [x, k] = fila(n, i, n > 5 ? 3 : 3.2), z = n > 5 ? (k ? 2.6 : -2.2) : 2.2, y0 = n > 5 && !k ? 1.1 : 0, v = primi.includes(p.id); M.scoiattolo(p, { x, y: y0 + (v ? Math.abs(Math.sin(t * 6 + i)) * .4 : 0), z, s: n > 5 ? 1.05 : 1.5, ang: 0, t: t + i, um: v ? 'felice' : s[p.id] === 1 ? 'ko' : '' }); for (let q = 0; q < s[p.id]; q++) { const e = Math.max(0, Math.min(1, (t - .4 - q * .3) * 5)); if (e) M.ghianda(x + (q - (s[p.id] - 1) / 2) * .72, y0 + (n > 5 ? 2.55 : 3.5), z, .5 * e, t * 2 + q); } });
    r.forEach((p, i) => { const [x, k] = fila(n, i, n > 5 ? 3 : 3.2), z = n > 5 ? (k ? 2.6 : -2.2) : 2.2; M.nome(p, x, n > 5 && !k ? 1.1 : 0, z, 20, 20); }); P.testo(pari ? 'Pareggio!' : 'Ghiande!', 640, 66, 66, '#ffc62e'); if (doppio) P.testo('Valgono il doppio', 640, 118, 28, '#fff4d9'); },
  podio(ids, per, posto, t, st, tab) { M.scenario('podio', g => { radura(g); g.userData.c = [0, 1, 2].map(i => { const c = M.ceppo(1.25, 3); c.userData.vivo = 1; g.add(c); return c; }); }); M.camera([Math.sin(t * .25) * 1.2, 4.6, 15], [0, 2.7, 0], 40); const X = [0, -3.3, 3.3], alt = [2.2, 1.45, .85], tre = ids.slice(0, 3), H = i => alt[Math.min(2, posto(i) - 1)];
    M.gruppo.userData.c.forEach((c, k) => { c.visible = k < tre.length; if (c.visible) c.position.set(X[k], H(tre[k]) - 1.5, 1.2); }); const fig = (p, x, y, z, s, um) => { const v = p.pz > 0 ? 1 - p.pz / .8 : 0; M.scoiattolo(p, { x, y: y + (p.pz > 0 ? Math.sin(v * Math.PI) * .8 : 0), z, s, ang: 0, t: t + p.colore, um }); if (p.pz > 0) M.nube(x, y + .2, z - .6, 1.3, v); };
    tre.forEach((i, k) => { const u = posto(i) === 1; fig(per(i), X[k], H(i) + (u ? Math.abs(Math.sin(t * 6)) * .35 : 0), 1.2, 1.35, 'felice'); if (u) M.ghianda(X[k], H(i) + 3.35, 1.2, .62, t * 2, true); }); const al = ids.slice(3), pos = k => { const [x, z] = [[5.3, 2.7], [7, 3], [6.3, .2], [8.3, .2]][k >> 1]; return [k % 2 ? x : -x, z]; }; al.forEach((i, k) => { const [x, z] = pos(k); fig(per(i), x, 0, z, .95, ''); });
    tre.forEach((i, k) => { M.nome(per(i), X[k], 0, 2.45, 8, 21, per(i).nome); const q = M.punto(X[k], H(i) / 2 + .1, 2.45); P.testo(posto(i), q[0], q[1] - 2, 38, '#fff'); if (!tab) { const w = M.punto(X[k], 0, 2.45); P.etichetta(w[0], w[1] + 38, st.tot[i] + ' ghiande', '#fff', 17); } }); al.forEach((i, k) => { const [x, z] = pos(k); M.nome(per(i), x, k < 4 ? 0 : 2.3, z, k < 4 ? 20 : -6, 15, posto(i) + '. ' + per(i).nome); }); },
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
