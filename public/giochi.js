// I minigiochi: solo le regole (passo, giu, su, classifica), provate da test.js. Il disegno in 3D sta in mondo.js e scene.js.
(function (W) {
const TAU = Math.PI * 2, L = 1280, H = 720, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mesc = a => { a = a.slice(); for (let i = a.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const caso = (a, b) => a + Math.random() * (b - a);
const RICARICA = 2.6;

// ---- Omino con la freccia che gira: usato nel calcio e sul tronco
class Omino {
  constructor(p, x, y, r) { Object.assign(this, { p, x, y, r, m: (r / 27) ** 2, a: caso(0, TAU), verso: 1, tieni: false, kx: 0, ky: 0, tGiu: -9, tSu: -9, breve: false, aria: 1, puzza: false, dir: 1, vivo: true, urto: 0 }); }
  giu(t) { if (this.breve && t - this.tSu < .3 && this.aria >= 1) { this.puzza = true; this.aria = 0; } this.tieni = true; this.tGiu = t; }
  su(t) { if (!this.tieni) return; this.tieni = false; this.breve = t - this.tGiu < .24; this.tSu = t; this.verso *= -1; }
  muovi(dt, vel) {
    this.aria = Math.min(1, this.aria + dt / RICARICA); this.urto = Math.max(0, this.urto - dt);
    if (!this.tieni) this.a += this.verso * 2.9 * dt; const v = this.tieni ? vel : 0;
    this.vx = Math.cos(this.a) * v + this.kx; this.vy = Math.sin(this.a) * v + this.ky; this.x += this.vx * dt; this.y += this.vy * dt;
    const f = Math.exp(-3.6 * dt); this.kx *= f; this.ky *= f; if (this.tieni && Math.abs(Math.cos(this.a)) > .15) this.dir = Math.cos(this.a) < 0 ? -1 : 1;
  }
}
function scontri(G, o, forza) {
  for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
    const a = o[i], b = o[j]; if (!a.vivo || !b.vivo) continue; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01; const R = a.r + b.r; if (d >= R) continue;
    dx /= d; dy /= d; const s = (R - d), ma = b.m / (a.m + b.m), mb = 1 - ma; a.x -= dx * s * ma; a.y -= dy * s * ma; b.x += dx * s * mb; b.y += dy * s * mb;
    const rel = (a.vx - b.vx) * dx + (a.vy - b.vy) * dy; if (rel > 40) { const J = rel * forza; a.kx -= dx * J * ma; a.ky -= dy * J * ma; b.kx += dx * J * mb; b.ky += dy * J * mb; if (rel > 120 && !a.urto) { a.urto = b.urto = .25; G.ev('urto'); } }
  }
}
class Base {
  constructor(g) { this.g = g; this.t = 0; this.finito = false; this.eventi = []; this.nubi = []; this.om = new Map(); }
  ev(n, x) { this.eventi.push([n, x]); }
  giu(id) { const o = this.om.get(id); if (o && !this.finito) o.giu(this.t); } su(id) { const o = this.om.get(id); if (o) o.su(this.t); }
  tempo(dt) { this.t += dt; this.nubi = this.nubi.filter(n => (n.v += dt / .7) < 1); }
}
const pos = (el, val) => { const s = el.slice().sort((a, b) => val(b) - val(a)), g = []; for (const e of s) { const u = g[g.length - 1]; if (u && Math.abs(val(u[0]) - val(e)) < 1e-6) u.push(e); else g.push([e]); } return g.map(q => q.map(e => e.p.id)); };

// ---- 1. Calcio
class Calcio extends Base {
  constructor(g, sq) {
    super(g); this.sq=sq; this.gol = [0, 0]; this.dur = 60; this.oro = false; this.ferma = 0; const n = Math.max(sq[0].length, sq[1].length);
    this.r = n > 3 ? 26 : 29; this.palla = { x: 640, y: 390, vx: 0, vy: 0, r: 33, giro: 0 };
    sq.forEach((s, k) => s.forEach(p => { const gig = s.length < sq[1 - k].length && p === s[0]; const o = new Omino(p, 0, 0, gig ? this.r * 1.6 : this.r); o.s = k; o.gigante = gig; this.om.set(p.id, o); })); this.piazza();
  }
  piazza() { Object.assign(this.palla, { x: 640, y: 390, vx: 0, vy: 0 }); this.sq.forEach((s, k) => s.forEach((p, i) => { const o = this.om.get(p.id), col = i % 2, righe = Math.ceil(s.length / 2), riga = i >> 1; o.x = 640 + (k ? 1 : -1) * (170 + col * 170); o.y = 390 + (s.length < 3 ? (s.length === 1 ? 0 : (i - .5) * 150) : (riga - (righe - 1) / 2) * 130); o.kx = o.ky = 0; o.a = k ? Math.PI : 0; o.dir = k ? -1 : 1; })); }
  passo(dt) {
    this.tempo(dt); if (this.finito) return;  const b = this.palla, O = [...this.om.values()];
    if (this.ferma > 0) { this.ferma -= dt; if (this.ferma <= 0) { if (this.oro && this.gol[0] !== this.gol[1]) { this.finito = true; return; } this.piazza(); this.ev('fischio'); } }
    else { this.dur -= dt; if (this.dur <= 0) { if (this.gol[0] !== this.gol[1] || this.oro) { this.finito = true; this.ev('fischio'); return; } this.oro = true; this.dur = 30; this.ev('fischio'); } }
    for (const o of O) { o.muovi(dt, this.variante?308:255); o.x = clamp(o.x, 80 + o.r, 1200 - o.r); o.y = clamp(o.y, 150 + o.r * .6, 640 - o.r * .5); }
    scontri(this, O, .75);
    for (const o of O) if (o.puzza) { o.puzza = false; this.nubi.push({ x: o.x, y: o.y - 20, r: 120, v: 0 }); this.ev('puzza', o.p); const R = 135 + o.r;
      o.kx += Math.cos(o.a) * 300; o.ky += Math.sin(o.a) * 300;
      for (const q of [...O, b]) { if (q === o || q.s === o.s) continue; const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; if (d > R) continue; if (q === b) { b.vx += dx / d * 640; b.vy += dy / d * 640; } else { q.kx += dx / d * 520 / q.m ** .5; q.ky += dy / d * 520 / q.m ** .5; q.urto = .6; } } }
    if (this.ferma > 0) return;
    const f = Math.exp(-.75 * dt); b.vx *= f; b.vy *= f; const v = Math.hypot(b.vx, b.vy); if (v > 900) { b.vx *= 900 / v; b.vy *= 900 / v; } b.x += b.vx * dt; b.y += b.vy * dt; b.giro += b.vx * dt / b.r;
    for (const o of O) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, R = b.r + o.r; if (d >= R) continue; const nx = dx / d, ny = dy / d; b.x = o.x + nx * R; b.y = o.y + ny * R; const rel = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny; if (rel > 0) { b.vx += nx * rel * 1.75; b.vy += ny * rel * 1.75; if (rel > 90) this.ev('noce'); } }
    const porta = Math.abs(b.y - 395) < 95;
    if (b.y < 150 + b.r) { b.y = 150 + b.r; b.vy = Math.abs(b.vy) * .85; } if (b.y > 640 - b.r) { b.y = 640 - b.r; b.vy = -Math.abs(b.vy) * .85; }
    if (!porta) { if (b.x < 80 + b.r) { b.x = 80 + b.r; b.vx = Math.abs(b.vx) * .85; } if (b.x > 1200 - b.r) { b.x = 1200 - b.r; b.vx = -Math.abs(b.vx) * .85; } }
    else if (b.x < 62 || b.x > 1218) { const s = b.x < 640 ? 1 : 0; this.gol[s]++; this.ferma = 1.8; this.ultimo = s; this.ev('gol'); return; }
    if (Math.hypot(b.vx, b.vy) < 60 && (b.x < 135 || b.x > 1145) && !porta) { b.vx += (640 - b.x) * dt * 1.2; b.vy += (395 - b.y) * dt * 1.5; } // non resta incastrata negli angoli
  }
  classifica() { const g = this.sq.map(s => s.map(p => p.id)); return this.gol[0] === this.gol[1] ? [[...g[0], ...g[1]]] : this.gol[0] > this.gol[1] ? g : [g[1], g[0]]; }
}

// ---- 2. Giù dal tronco
class Tronco extends Base {
  constructor(g) { super(g); this.R0 = 300 + g.length * 9; this.R = this.R0; this.r = g.length > 6 ? 26 : 30; mesc(g).forEach((p, i) => { const a = i / g.length * TAU, o = new Omino(p, Math.cos(a) * this.R * .68, Math.sin(a) * this.R * .68, this.r); o.a = a + Math.PI; o.dir = Math.cos(a) > 0 ? -1 : 1; o.via = 99; this.om.set(p.id, o); }); this.dur = 55; }
  passo(dt) {
    this.tempo(dt); const O = [...this.om.values()]; for (const o of O) if (!o.vivo) o.cade = (o.cade || 0) + dt; if (this.finito) return;
    this.dur -= dt; this.R = this.R0 * clamp(1 - Math.max(0, this.t - 6) / (this.variante?29:46), .16, 1);
    const V = O.filter(o => o.vivo); for (const o of V) o.muovi(dt, 235); scontri(this, V, 1.05);
    for (const o of V) if (o.puzza) { o.puzza = false; this.nubi.push({ x: o.x, y: o.y, r: 115, v: 0 }); this.ev('puzza', o.p); for (const q of V) { if (q === o) continue; const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 125 + o.r) { q.kx += dx / d * 560; q.ky += dy / d * 560; q.urto = .6; } } }
    const giu = V.filter(o => Math.hypot(o.x, o.y) > this.R + 6); for (const o of giu) { o.vivo = false; o.via = this.t; o.tieni = false; this.ev('cade'); }
    const restano = V.length - giu.length; if (restano <= 1 || this.dur <= 0) { this.finito = true; }
  }
  classifica() { return pos([...this.om.values()], o => o.vivo ? 999 : Math.round(o.via * 60)); }
}

// Un solo scoiattolo in scena. Lo stesso percorso per tutti in ciascuna manche.
const SPINTE = [1, .75, .5, .25];
class Lancio extends Base {
  get rimaste(){return SPINTE.length-this.v.spinte}
  get potenza(){return SPINTE[this.v.spinte]||0}
  constructor(g) {
    super(g);
    g.forEach((p,i)=>this.om.set(p.id,{p,i,punti:[],tot:0}));
    this.ordine=mesc([...this.om.values()]);
    this.turno=0; this.apriTurno();
  }
  apriTurno(){
    this.turno++; this.k=-1; this.pista=[];
    const shift=this.turno===1?0:1.6;
    for(const x of [11,23,39,55,72,88,108,124,145,166,182,206,227,247,270]){
      this.pista.push({t:'fungo',x:x+shift,r:2.05});
      for(let j=0;j<3;j++)this.pista.push({t:'ghianda',x:x+shift+4+2*j,y:3.4+j*.73,r:.67});
    }
    this.prossimo();
  }
  get chi(){return this.ora&&['pronti','carica','vola'].includes(this.fase)?this.ora.p.id:null}
  prossimo(){
    this.k++; this.f=0; this.nubi=[]; this.premuto=false;
    if(this.k===this.ordine.length){
      this.ora=null;this.fase='classifica';this.ordine.sort((a,b)=>b.tot-a.tot);
      this.ev('ghianda');return;
    }
    this.ora=this.ordine[this.k];this.fase='pronti';
    for(const q of this.pista){q.preso=false;q.urto=-10}
    this.v={x:0,y:1.72,vx:0,vy:0,p:0,gh:0,salti:0,bene:0,spinte:0};
  }
  giu(id){
    if(this.finito||id!==this.chi||this.premuto)return;
    if(this.fase==='vola'&&!this.rimaste)return;
    this.premuto=true;
    if(this.fase==='pronti'){this.fase='carica';this.f=0}
    else if(this.fase==='vola'){
      const v=this.v,forza=this.potenza;
      // In discesa recupera quota, in salita aggiunge impulso. I funghi non ricaricano.
      v.vx+=4*forza;
      v.vy=Math.max(0,v.vy)+7.6*forza;
      v.spinte++;v.forza=forza;v.boost=.27;
      this.ev('puzza',this.ora.p);
      this.nubi.push({x:v.x-.72,y:v.y+.42,r:.36+.65*forza,v:0});
    }
  }
  su(id){
    if(id!==this.chi||!this.premuto)return;
    this.premuto=false;
    if(this.fase==='carica')this.parti();
  }
  parti(){
    const v=this.v;
    this.fase='vola'; this.f=0;
    v.vx=8.5+10*v.p;v.vy=5.5+5.5*v.p;
    this.ev('razzo');
  }
  passo(dt){
    if(this.finito)return;
    this.tempo(dt);this.f+=dt;
    const v=this.v;
    if(this.fase==='classifica'){
      if(this.f>2.6){if(this.turno===2)this.finito=true;else this.apriTurno()}
      return;
    }
    if(this.fase==='pronti'){if(this.f>=7)this.atterra();return}
    if(this.fase==='carica'){
      v.p=.5-.5*Math.cos(this.f*(this.variante?4.6:3.6));
      if(this.f>=4)this.parti();return;
    }
    if(this.fase==='fermo'){if(this.f>=1.15)this.prossimo();return}
    const y0=v.y,x0=v.x,top=1.62;
    v.bene=Math.max(0,v.bene-dt);
    v.vx*=Math.exp(-.05*dt);v.x+=v.vx*dt;
    v.boost=Math.max(0,(v.boost||0)-dt);
    v.vy=Math.min(v.vy,Math.sqrt(Math.max(0,21*(8.4-v.y))))-10.5*dt;
    v.y+=v.vy*dt;
    for(const q of this.pista){
      if(q.preso||Math.abs(q.x-v.x)>4)continue;
      if(q.t==='ghianda'){
        if(Math.hypot(q.x-v.x,q.y-v.y-.65)<1.17){q.preso=true;v.gh++;this.ev('ghianda')}
      }else if(v.vy<0&&y0>=top&&v.y<=top){
        const x=x0+(v.x-x0)*(y0-top)/(y0-v.y);
        if(Math.abs(x-q.x)>q.r)continue;
        q.preso=true;q.urto=this.t;v.salti++;v.y=top;
        v.vy=9.9-1.6*Math.abs(x-q.x)/q.r;v.bene=.65;
        this.ev('molla');
      }
    }
    if(v.y<=0)this.atterra();
  }
  atterra(){
    const o=this.ora,v=this.v;
    v.y=0;v.metri=Math.round(v.x);v.tot=v.metri+10*v.gh;
    o.punti.push(v.tot);o.tot+=v.tot;this.fase='fermo';this.f=0;this.ev('fischio');
  }
  classifica(){return pos([...this.om.values()],o=>o.tot)}
}
class Volley extends Calcio{
  constructor(g,sq){
    super(g,sq);this.dur=60;this.scambi=0;this.servizio(0);
  }
  servizio(lato){
    this.lato=lato;
    const squadra=[...this.om.values()].filter(o=>o.s===lato);
    this.dest=squadra[Math.floor(Math.random()*squadra.length)];
    this.origine=this.bersaglio||[640,390];this.bersaglio=[this.dest.x,this.dest.y];
    this.f=0;this.volo=Math.max(1.05,(this.variante?1.65:2.1)-.09*this.scambi);
  }
  giu(id){const o=this.om.get(id);if(o&&o===this.dest&&!this.ferma&&!(o.jump>0))o.jump=.72}
  su(){}
  passo(dt){
    if(this.finito)return;
    this.tempo(dt);this.dur-=dt;
    if(this.dur<=0){this.finito=true;return}
    for(const o of this.om.values())o.jump=Math.max(0,(o.jump||0)-dt);
    if(this.ferma>0){this.ferma=Math.max(0,this.ferma-dt);if(!this.ferma){this.bersaglio=null;this.servizio(this.ultimo)}return}
    this.f+=dt;
    if(this.f>=this.volo){
      if(this.dest.jump>.09&&this.dest.jump<.64){
        this.ev('noce');this.scambi++;this.servizio(1-this.lato);
      }else{
        this.ultimo=1-this.lato;this.gol[this.ultimo]++;this.ev('fischio');this.ferma=1.35;this.scambi=0;
      }
    }
  }
}
// Prove simultanee. Il server inoltra solo pressione e rilascio, la TV simula a 60 Hz.
const prove={
 ostacoli:['Salta i funghi','Supera i funghi senza inciampare.','Tocca sul verde per superare il fungo','Aspetta di atterrare per saltare ancora','Salta'],
 raccolta:['Il raccolto','Prendi le ghiande ed evita le api.','Tocca nel verde quando passa la ghianda','Una presa sbagliata costa un punto','Prendi'],
 razzo:['Tra le nuvole','Resta nella fascia verde che cambia quota.','Tieni premuto per salire','Lascia per scendere. Evita il soffitto','Vola'],
 sprint:['Scatto nel bosco','Corri senza surriscaldarti.','Tocca a ripetizione per accelerare','Fai raffreddare la barra prima del rosso','Corri'],
 mira:['Tiro al centro','Centra il bersaglio in movimento.','Tocca quando il cursore passa sul bersaglio','Più sei vicino al centro, più punti fai','Lancia'],
 ritmo:['Tamburi di corteccia','Segui il battito visivo del bosco.','Tocca quando l’anello si chiude','Un tocco per battito. Il ritmo accelera','Batti'],
 memoria:['Conta le lucciole','Ricorda quanti lampi hai visto.','Aspetta il segnale e ripeti il numero di lampi','Un tocco per lampo. Cinque sequenze','Ripeti'],
 pesca:['Pesca al lago','Prendi il pesce solo quando abbocca.','Tieni per calare la lenza','Rilascia sul verde. Attento ai falsi segnali','Pesca'],
 equilibrio:['Sul filo','Resta in equilibrio con il vento.','Tieni per inclinarti a destra','Lascia per inclinarti a sinistra. Resta al centro','Bilancia'],
 forno:['Biscotti di ghianda','Cuoci ogni biscotto al punto giusto.','Tieni premuto fino alla zona verde','Rilascia per servire. Se brucia perdi tempo','Cuoci'],
 miniera:['Miniera dorata','Rompi la roccia e salva il cristallo.','Tocca finché la barra arriva nel verde','Fermati per mezzo secondo o il cristallo si rompe','Scava'],
 lampi:['Fulmine nel bosco','Vince chi reagisce prima al verde.','Tocca appena appare VIA','Se anticipi perdi la prova in corso','Scatta'],
 slalom:['Slalom sul fiume','Attraversa le porte dalla parte giusta.','Tieni per spostarti a destra','Lascia per andare a sinistra. Segui la freccia','Sterza']
};
class Piste extends Base{
 constructor(g,id){
   super(g);this.id=id;this.dur=id==='memoria'?35:30;
   this.totale=this.dur;this.variante=0;
   this.seed=Math.floor(Math.random()*800);
   g.forEach((p,i)=>this.om.set(p.id,{p,i,x:0,pts:0,val:0,target:.5,down:false,lock:0,last:-10,h:0,v:0,flash:0,dir:0,turn:-1,points:[],tries:0}));
   this.passo(0);
 }
 rand(i){const r=Math.sin(this.seed+i*91.73)*43758;return r-Math.floor(r)}
 premio(o,n){
   o.pts=Math.max(0,o.pts+n);o.flash=n>0?.38:-.38;o.esito=(o.esito||0)+1;o.delta=n;
   if(n>0&&this.t-(this.suono||-1)>.14){this.ev('ghianda');this.suono=this.t}
 }
 giu(id){
   const o=this.om.get(id);if(!o||o.down||this.finito||o.lock>0)return;
   o.down=true;o.last=this.t;
   const d=Math.abs(o.val-o.target);
   switch(this.id){
    case 'ostacoli':if(o.h===0)o.v=7;break;
    case 'raccolta':
      if(!o.used){this.premio(o,!this.ape&&Math.abs(this.phase-1.56)<.30?2:-1);o.used=true}break;
    case 'sprint':o.val+=this.variante?.18:.14;if(o.val>=1){o.lock=1.3;this.premio(o,0);o.v=0}else o.v=Math.min(12,o.v+2.6);break;
    case 'mira':this.premio(o,d<.05?5:d<.14?2:0);o.lock=.55;break;
    case 'ritmo':if(!o.used){o.used=true;this.premio(o,Math.abs(this.phase-.8)<.145?2:0)}break;
    case 'memoria':if(this.phase>=3.5)o.tries++;break;
    case 'miniera':o.val+=.1;if(o.val>o.target+.045){o.lock=.85;o.val=0;this.premio(o,0)}break;
    case 'lampi':if(!o.used){o.used=true;this.premio(o,this.phase>=this.signal?Math.max(1,10-Math.round((this.variante?21:13)*(this.phase-this.signal))):0)}break;
   }
 }
 su(id){
   const o=this.om.get(id);if(!o||!o.down||this.finito)return;o.down=false;
   if(this.id==='pesca'&&!o.used&&this.t-o.last>.25){
     o.used=true;this.premio(o,this.phase>=this.signal&&this.phase<this.signal+(this.variante?.41:.63)?3:0)
   }
   if(this.id==='forno'&&o.val>0){this.premio(o,Math.abs(o.val-o.target)<.105?3:0);o.val=0;o.lock=.35;o.target=.45+.4*this.rand(++o.tries)}
 }
 passo(dt){
   if(this.finito)return;
   this.tempo(dt);this.dur=Math.max(0,this.totale-this.t);
   const id=this.id,fast=this.variante, t=Math.min(this.t,this.totale-.00001);
   const period=id==='memoria'?7:id==='pesca'||id==='lampi'?3.75:id==='ritmo'?1:id==='slalom'?(fast?1.8:2.5):id==='ostacoli'||id==='raccolta'?(fast?1.56:2):2;
   const time=id==='ritmo'?t*(.86+.012*t+fast*.12):t;
   this.turn=Math.floor(time/period);this.phase=time%period;
   if(id==='slalom')this.phase*=2.5/period;
   if(id==='ostacoli'||id==='raccolta')this.phase*=2/period;
   const f=this.phase,r=this.rand(this.turn);
   this.ape=r<(fast?.49:.32);this.numero=2+Math.floor(r*(fast?5:4));this.signal=1.15+1.6*r;
   this.side=r>.5?1:-1;
   for(const o of this.om.values()){
     if(o.turn!==this.turn){
       if(id==='memoria'&&o.turn>=0)this.premio(o,o.tries===o.prev?5:0);
       o.turn=this.turn;o.prev=this.numero;o.used=false;o.judged=false;if(id==='memoria')o.tries=0;
     }
     o.lock=Math.max(0,o.lock-dt);o.flash=Math.sign(o.flash)*Math.max(0,Math.abs(o.flash)-dt);
     switch(id){
       case 'ostacoli':
        o.v-=18*dt;o.h=Math.max(0,o.h+o.v*dt);if(!o.h)o.v=0;
        if(!o.judged&&f>=1.55){this.premio(o,o.h>.48?1:0);o.judged=true}break;
       case 'sprint':o.val=Math.max(0,o.val-dt*.42);o.v*=Math.exp(-dt*1.1);o.pts+=o.v*dt;break;
       case 'mira':o.val=.5+.49*Math.sin(t*(3+fast));o.target=.5+.29*Math.sin(t*1.8);break;
       case 'razzo':
        o.v=clamp(o.v+(o.down?1.9:-1.55)*dt,-.85,.85);o.val=clamp(o.val+o.v*dt,0,1);
        if(o.val===0||o.val===1)o.v=0;
        o.target=.5+.29*Math.sin(t*(1+fast*.28));o.h=o.val*2.7;
        if(Math.abs(o.val-o.target)<.145)o.pts+=dt*5;break;
       case 'equilibrio':
        if(t===0)o.val=.5;
        o.v=(o.v+dt*((o.down?1:-1)*1.6+Math.sin(t*2)*(fast?1:.6)))*Math.exp(-dt*2);
        o.val=clamp(o.val+dt*o.v,0,1);if(Math.abs(o.val-.5)<.18)o.pts+=dt*5;break;
       case 'forno':
        if(t===0)o.target=.7;
        if(o.down&&!o.lock){o.val+=dt*(.52+fast*.12);if(o.val>=1){o.val=0;o.down=false;o.lock=.9;this.premio(o,0)}}break;
       case 'miniera':
        o.target=(4+Math.floor(this.rand(o.tries)*(fast?6:4)))/10;
        if(Math.abs(o.val-o.target)<.045&&this.t-o.last>.5){this.premio(o,3);o.val=0;o.tries++}break;
       case 'slalom':
        o.dir=clamp(o.dir+dt*(o.down?2:-2),-1,1);
        if(f>=2&&!o.judged){o.judged=true;this.premio(o,o.dir*this.side>.45?2:0)}break;
     }
     if(!this.dur&&id==='memoria')this.premio(o,o.tries===o.prev?5:0);
   }
   if(!this.dur)this.finito=true;
 }
 classifica(){return pos([...this.om.values()],o=>Math.round(o.pts))}
}
// ---- 4. Non svegliare l’orso
class Orso extends Base {
  constructor(g) { super(g); mesc(g).forEach((p, i) => { const o = { p, i, x: 0, tieni: false, via: 0, arrivo: 0, giu: () => { o.tieni = true; }, su: () => { o.tieni = false; } }; this.om.set(p.id, o); }); this.META = 880; this.dur = 60; this.stato = 'dorme'; this.f = caso(2, 3.5); this.arr = 0; }
  passo(dt) {
    this.tempo(dt); if (this.finito) return; this.dur -= dt; this.f -= dt; const O = [...this.om.values()];
    if (this.f <= 0) { if (this.stato === 'dorme') { this.stato = 'muove'; this.f = this.variante?caso(.33,.6):caso(.55, .95); this.finta = Math.random() < .25; this.ev('orecchio'); } else if (this.stato === 'muove' && !this.finta) { this.stato = 'sveglio'; this.f = caso(1.3, 2.3); this.su0 = this.t; this.ev('ruggito'); } else { this.stato = 'dorme'; this.f = caso(1.1, 3.6); this.ev('russa'); } }
    for (const o of O) { if (o.arrivo) continue; if (o.via > 0) { o.via -= dt; o.x = Math.max(0, o.x - 330 * dt); continue; }
      if (o.tieni) { o.x += 88 * dt; if (this.stato === 'sveglio' && this.t - this.su0 > .3) { o.via = .85; this.ev('puzza', o.p); this.nubi.push({ o, x: o.x, r: 70, v: 0 }); } if (o.x >= this.META) { o.x = this.META; o.arrivo = this.t; this.arr++; this.ev('ghianda'); } } }
    const mancano = O.length - this.arr; if (this.dur <= 0 || !mancano || (this.arr && mancano <= 1) || (this.arr >= 3 && this.arr >= O.length / 2)) this.finito = true;
  }
  classifica() { return pos([...this.om.values()], o => o.arrivo ? 5000 - o.arrivo : Math.round(o.x)); }
}

const GIOCHI = {
  lancio:{nome:'Lancio dello scoiattolo',C:Lancio,turni:true,regola:'Due lanci a testa. Hai 4 puzzette per volo, sempre più deboli. Rimbalza sui funghi e raccogli le ghiande (+10).',comandi:['Tieni premuto e lascia nel verde','Tocca in discesa per risalire. I funghi non ricaricano le spinte.'],tasto:['Carica','Lascia nel verde, poi tocca per riprendere quota.']},
  calcio: { nome: 'Calcio', squadre: true, C: Calcio, regola: 'Spingi la ghianda nella porta degli altri!', comandi: ['Tieni premuto: corri dove punta la freccia', 'Due tocchi veloci: puzzetta che spinge la ghianda e gli avversari'] },
  tronco: { nome: 'Giù dal tronco', C: Tronco, regola: 'Spingi giù gli altri. Il tronco si restringe!', comandi: ['Tieni premuto: corri dove punta la freccia', 'Due tocchi veloci: puzzetta che spinge via tutti'] },
  volley:{nome:'Volley',C:Volley,squadre:true,regola:'Difendi la tua zona. Massimo 3 contro 3.',comandi:['Il cerchio indica chi riceve','Tocca per saltare poco prima che arrivi la ghianda'],tasto:['Salta','Tocca quando la ghianda scende nella tua zona']},
  orso: { nome: 'Non svegliare l’orso', C: Orso, regola: 'Arriva al traguardo senza farti vedere.', comandi: ['Tieni premuto: cammini', 'Lascia appena apre gli occhi, o scappi indietro'] },
};
for(const [id,[nome,regola,a,b,testo]] of Object.entries(prove)){
 GIOCHI[id]={nome,regola,comandi:[a,b],tasto:[testo,a+' · '+b],C:class extends Piste{constructor(g){super(g,id)}}};
}
function squadre(g) { const m = mesc(g), k = Math.ceil(m.length / 2); return Math.random() < .5 ? [m.slice(0, k), m.slice(k)] : [m.slice(k), m.slice(0, k)]; }
// Ghiande: primo terzo 3, secondo 2, ultimo 1. A squadre e in due: chi vince 3, chi perde 1, pari 2.
function ghiande(gruppi, aSquadre) { const n = gruppi.reduce((s, g) => s + g.length, 0), r = {}; let i = 0; for (const g of gruppi) { for (const id of g) r[id] = aSquadre || n === 2 ? (gruppi.length === 1 ? 2 : i === 0 ? 3 : 1) : i < Math.ceil(n / 3) ? 3 : i < Math.ceil(2 * n / 3) ? 2 : 1; i += g.length; } return r; }
function disponibili(n,lista=Object.keys(GIOCHI)){
  return lista.filter(id=>Object.hasOwn(GIOCHI,id)&&(!GIOCHI[id].squadre||n<=6));
}
function selezione(n,lista){
  const validi=disponibili(n,lista);
  return validi.length?validi:disponibili(n);
}
// Un unico vocabolario per il telefono, la prova in solitaria e i segnali sulla TV.
function comando(id,G,pid){
 const o=G.om.get(pid),f=G.phase,t=GIOCHI[id];
 const hint=(testo,sub,stato='')=>({testo,sub,stato,esito:o?.esito||0,delta:o?.delta||0});
 if(!o||G.finito)return hint('Fine','Guarda lo schermo','attesa');
 if(id==='lancio'){
   if(G.chi!==pid)return hint(G.ora?'Vola '+G.ora.p.nome:'Classifica','Guarda lo schermo','attesa');
   if(G.fase==='vola'){
     if(!G.rimaste)return hint('Finite!', '0 su 4 · Ora puoi rimbalzare sui funghi','attesa');
     return hint('Puzzetta!',G.rimaste+' su 4 · Spinta al '+Math.round(G.potenza*100)+'%','via');
   }
   if(G.fase==='carica')return G.v.p>.85?hint('Lascia!','Ora sei nel verde','via'):hint('Carica…','Lascia nel verde');
   return hint('Carica','Tieni premuto e lascia nel verde');
 }
 if(id==='volley'){
   if(G.ferma||G.dest!==o)return hint('Aspetta',G.ferma?'Punto!':'Riceve '+G.dest.p.nome,'attesa');
   if(o.jump>0)return hint('In salto','Guarda la ghianda','attesa');
   return G.volo-G.f<.63?hint('Salta!','Un tocco','via'):hint('Preparati','La ghianda arriva da te');
 }
 if(id==='calcio'||id==='tronco'){
   if(!o.vivo)return hint('Fuori','Guarda chi resta sul tronco','attesa');
   return hint('Corri',o.aria<1?'Puzzetta in ricarica':'Tieni per correre · Due tocchi per la puzzetta');
 }
 if(id==='orso')return o.arrivo?hint('Arrivato','Guarda la TV','attesa'):o.via>0?hint('Scappa!','L’orso ti ha visto','stop'):G.stato==='dorme'?hint('Cammina','Tieni premuto','via'):hint('Lascia!','Resta immobile','stop');
 if(o.lock>0)return hint('Pausa',id==='sprint'?'Raffreddati':'Attendi il prossimo tentativo','attesa');
 if(o.used)return hint(o.delta>0?'Preso!':'Mancato','Aspetta il prossimo segnale','attesa');
 switch(id){
  case 'ostacoli':if(o.h>0)return hint('Salto','Aspetta di atterrare','attesa');if(f>=.98&&f<1.46)return hint('Salta!','Un tocco','via');break;
  case 'raccolta':if(G.ape)return hint('Ape!','Non toccare','stop');if(Math.abs(f-1.56)<.30)return hint('Prendi!','Un tocco','via');break;
  case 'memoria':return f<3.5?hint('Conta','Guarda le lucciole','attesa'):hint('Ripeti','Un tocco per ogni lampo','via');
  case 'lampi':return f>=G.signal?hint('VIA!','Tocca subito','via'):hint('Aspetta','Chi anticipa perde il punto','stop');
  case 'pesca':return f>=G.signal&&f<G.signal+(G.variante?.41:.63)?hint('Lascia!','Il pesce ha abboccato','via'):hint('Tieni','Lascia quando abbocca');
  case 'ritmo':if(Math.abs(f-.8)<.145)return hint('Batti!','Un tocco','via');break;
  case 'sprint':return o.val>.79?hint('Rallenta','Lascia raffreddare','stop'):hint('Corri','Tocca a ripetizione');
  case 'slalom':return G.side===1?hint('Destra','Tieni premuto','via'):hint('Sinistra','Lascia');
  case 'forno':if(Math.abs(o.val-o.target)<.105)return hint('Lascia!','Biscotto pronto','via');break;
  case 'miniera':if(Math.abs(o.val-o.target)<.045)return hint('Fermo!','Aspetta mezzo secondo','stop');break;
  case 'mira':if(Math.abs(o.val-o.target)<.14)return hint('Lancia!','Centra il bersaglio','via');break;
  case 'razzo':return hint('Vola','Tieni per salire · Lascia per scendere');
  case 'equilibrio':return hint('Bilancia','Tieni per destra · Lascia per sinistra');
 }
 return hint(t.tasto[0],t.comandi[0]);
}
W.GIOCHI = { comando,disponibili,selezione,GIOCHI, squadre, ghiande, mesc, crea: (id,g,sq,livello=0)=>{
 if(!disponibili(g.length,[id]).length)throw new RangeError('Prova non disponibile per questo gruppo');
 const game=new GIOCHI[id].C(g,sq);
 game.variante=livello?1:0;
 if(id==='volley'&&livello)game.volo=1.65;
 return game;
} };
if (typeof module !== 'undefined') module.exports = W.GIOCHI;
})(typeof window !== 'undefined' ? window : globalThis);
