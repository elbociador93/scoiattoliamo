// I minigiochi: solo le regole (passo, giu, su, classifica), provate da test.js. Il disegno in 3D sta in mondo.js e scene.js.
(function (W) {
const TAU = Math.PI * 2, L = 1280, H = 720, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mesc = a => { a = a.slice(); for (let i = a.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Potenza a esponente intero, uguale su ogni dispositivo.
const pot = (b, n) => { let r = 1; while (n-- > 0) r *= b; return r; };
const caso = (a, b) => a + Math.random() * (b - a);
const RICARICA = 2.6;

// ---- Omino con la freccia che gira: usato nel calcio e sul tronco
class Omino {
  constructor(p, x, y, r) { Object.assign(this, { p, x, y, r, m: (r / 27) * (r / 27), a: caso(0, TAU), verso: 1, tieni: false, kx: 0, ky: 0, tGiu: -9, tSu: -9, breve: false, aria: 1, puzza: false, dir: 1, vivo: true, urto: 0 }); }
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
  classifica() { return pos([...this.om.values()], o => this.chiave(o)); } // punteggio uguale, stesso posto
  constructor(g) { this.g = g; this.t = 0; this.finito = false; this.eventi = []; this.nubi = []; this.om = new Map(); }
  ev(n, x) { this.eventi.push([n, x]); }
  giu(id, lato) { const o = this.om.get(id); if (o && !this.finito) o.giu(this.t, lato); } su(id) { const o = this.om.get(id); if (o) o.su(this.t); }
  tempo(dt) { this.t += dt; this.nubi = this.nubi.filter(n => (n.v += dt / .7) < 1); }
}
const pos = (el, val) => { const s = el.slice().sort((a, b) => val(b) - val(a)), g = []; for (const e of s) { const u = g[g.length - 1]; if (u && Math.abs(val(u[0]) - val(e)) < 1e-6) u.push(e); else g.push([e]); } return g.map(q => q.map(e => e.p.id)); };

// ---- 1. Calcio
// Rotella del telefono: direzione e ampiezza. Il tasto fa solo la puzzetta.
function rotella(o) { o.verso = 0; o.giu = () => { if (o.vivo && o.aria >= 1) { o.puzza = true; o.aria = 0; } }; o.su = () => {}; }
function leva(o, x, y) { if (!o || !o.vivo) return; const m = Math.hypot(x, y); o.tieni = m > .22; if (o.tieni) { o.a = Math.atan2(y, x); o.passo = Math.min(1, m); } }
class Calcio extends Base {
  constructor(g, sq) {
    super(g); this.sq=sq; const K = this.K = [.8, .8, .8, .86, .92, .97, 1.02, 1.1, 1.18, 1.26, 1.34][g.length]; this.x0 = 640 - 560 * K; this.x1 = 640 + 560 * K; this.y0 = 395 - 245 * K; this.y1 = 395 + 245 * K; this.gol = [0, 0]; this.dur = 60; this.oro = false; this.ferma = 0; const n = Math.max(sq[0].length, sq[1].length);
    this.r = n > 3 ? 26 : 29; this.palla = { x: 640, y: 390, vx: 0, vy: 0, r: 33, giro: 0 };
    sq.forEach((s, k) => s.forEach(p => { const o = new Omino(p, 0, 0, this.r); o.s = k; rotella(o); this.om.set(p.id, o); })); this.piazza();
  }
  piazza() { Object.assign(this.palla, { x: 640, y: 390, vx: 0, vy: 0 }); this.sq.forEach((s, k) => s.forEach((p, i) => { const o = this.om.get(p.id), col = i % 2, righe = Math.ceil(s.length / 2), riga = i >> 1; o.x = 640 + (k ? 1 : -1) * (170 + col * 170) * this.K; o.y = 390 + (s.length < 3 ? (s.length === 1 ? 0 : (i - .5) * 150) : (riga - (righe - 1) / 2) * 140 * this.K); o.kx = o.ky = 0; o.a = k ? Math.PI : 0; o.dir = k ? -1 : 1; })); }
  passo(dt) {
    this.tempo(dt); if (this.finito) return;  const b = this.palla, O = [...this.om.values()];
    if (this.ferma > 0) { this.ferma -= dt; if (this.ferma <= 0) { if (this.oro && this.gol[0] !== this.gol[1]) { this.finito = true; return; } this.piazza(); this.ev('fischio'); } }
    else { this.dur -= dt; if (this.dur <= 0) { if (this.gol[0] !== this.gol[1] || this.oro) { this.finito = true; this.ev('fischio'); return; } this.oro = true; this.dur = 30; this.ev('fischio'); } }
    for (const o of O) { o.muovi(dt, (this.variante?308:255) * (o.passo || 1)); o.x = clamp(o.x, this.x0 + o.r, this.x1 - o.r); o.y = clamp(o.y, this.y0 + o.r * .6, this.y1 - o.r * .5); }
    scontri(this, O, .75);
    for (const o of O) if (o.puzza) { o.puzza = false; this.nubi.push({ x: o.x, y: o.y - 20, r: 120, v: 0 }); this.ev('puzza', o.p); const R = 135 + o.r;
      
      for (const q of [...O, b]) { if (q === o || q.s === o.s) continue; const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; if (d > R) continue; if (q === b) { let nx = dx / d, ny = dy / d; const ax = Math.cos(o.a), ay = Math.sin(o.a); if (ax * nx + ay * ny > -.2) { nx = ax; ny = ay; } const F = 880 * Math.sqrt(this.K); b.vx = nx * F; b.vy = ny * F; this.ev('noce'); } // tiro lungo, dove punta la rotella
        else { q.kx += dx / d * 520 / Math.sqrt(q.m); q.ky += dy / d * 520 / Math.sqrt(q.m); q.urto = .6; } } }
    if (this.ferma > 0) return;
    const f = Math.exp(-.75 * dt); b.vx *= f; b.vy *= f; const v = Math.hypot(b.vx, b.vy); if (v > 1000) { b.vx *= 1000 / v; b.vy *= 1000 / v; } b.x += b.vx * dt; b.y += b.vy * dt; b.giro += b.vx * dt / b.r;
    for (const o of O) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, R = b.r + o.r; if (d >= R) continue; const nx = dx / d, ny = dy / d; b.x = o.x + nx * R; b.y = o.y + ny * R; const rel = (o.vx - b.vx) * nx + (o.vy - b.vy) * ny; if (rel > 0) { b.vx += nx * rel * 1.75; b.vy += ny * rel * 1.75; if (rel > 90) this.ev('noce'); } }
    const porta = Math.abs(b.y - 395) < 95 * this.K;
    if (b.y < this.y0 + b.r) { b.y = this.y0 + b.r; b.vy = Math.abs(b.vy) * .85; } if (b.y > this.y1 - b.r) { b.y = this.y1 - b.r; b.vy = -Math.abs(b.vy) * .85; }
    if (!porta) { if (b.x < this.x0 + b.r) { b.x = this.x0 + b.r; b.vx = Math.abs(b.vx) * .85; } if (b.x > this.x1 - b.r) { b.x = this.x1 - b.r; b.vx = -Math.abs(b.vx) * .85; } }
    else if (b.x < this.x0 - 18 || b.x > this.x1 + 18) { const s = b.x < 640 ? 1 : 0; this.gol[s]++; this.ferma = 1.8; this.ultimo = s; this.ev('gol'); return; }
    if (Math.hypot(b.vx, b.vy) < 60 && (b.x < this.x0 + 55 || b.x > this.x1 - 55) && !porta) { b.vx += (640 - b.x) * dt * 1.2; b.vy += (395 - b.y) * dt * 1.5; } // non resta incastrata negli angoli
  }
  leva(id, x, y) { leva(this.om.get(id), x, y); }
  classifica() { const g = this.sq.map(s => s.map(p => p.id)); return this.gol[0] === this.gol[1] ? [[...g[0], ...g[1]]] : this.gol[0] > this.gol[1] ? g : [g[1], g[0]]; }
}

// ---- 2. Giù dal tronco
// Spallata: chi corre addosso a un altro lo sposta. A buttarlo giù ci pensa la puzzetta.
function spallate(G, V) {
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
    const a = V[i], b = V[j]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || .01, R = a.r + b.r + 6; if (d >= R) continue; dx /= d; dy /= d; const s = (R - d) / 2; a.x -= dx * s; a.y -= dy * s; b.x += dx * s; b.y += dy * s;
    for (const [q, z, k] of [[a, b, 1], [b, a, -1]]) if (q.tieni && !z.colpito && (Math.cos(q.a) * dx + Math.sin(q.a) * dy) * k > .25) { z.kx += dx * k * 230; z.ky += dy * k * 230; q.kx -= dx * k * 60; q.ky -= dy * k * 60; z.colpito = .35; z.urto = .4; G.ev('calcio'); }
  }
  for (const o of V) o.colpito = Math.max(0, (o.colpito || 0) - 1 / 60);
}
class Tronco extends Base {
  constructor(g) { super(g); this.R0 = (262 + g.length * 11) * 1.4; // largo all'inizio, poi si stringe fino alla stessa misura di sempre
     this.R = this.R0; this.r = g.length > 6 ? 27 : 32; mesc(g).forEach((p, i) => { const a = i / g.length * TAU, o = new Omino(p, Math.cos(a) * this.R * .6, Math.sin(a) * this.R * .6, this.r); o.a = a + Math.PI; o.dir = Math.cos(a) > 0 ? -1 : 1; o.via = 99; rotella(o); o.aria = 0; this.om.set(p.id, o); }); this.dur = 55; }
  leva(id, x, y) { leva(this.om.get(id), x, y); }
  esce(id) { const o = this.om.get(id); if (o && o.vivo && !this.finito) { o.vivo = false; o.via = this.t; } }
  passo(dt) {
    this.tempo(dt); const O = [...this.om.values()]; for (const o of O) if (!o.vivo) o.cade = (o.cade || 0) + dt; if (this.finito) return;
    this.dur -= dt; this.R = this.R0 * clamp(1 - Math.max(0, this.t - 5) / (this.variante?27:42), .143, 1);
    const V = O.filter(o => o.vivo); for (const o of V) { o.aria = this.t < 1 ? 0 : Math.min(1, o.aria + dt * .3); o.muovi(dt, 250 * (o.passo || 1)); const d = Math.hypot(o.x, o.y), m = this.R - 5; if (d > m && Math.hypot(o.kx, o.ky) < 110) { o.x *= m / d; o.y *= m / d; } } spallate(this, V); // da soli non si cade: serve una spinta
    for (const o of V) if (o.puzza) { o.puzza = false; this.nubi.push({ x: o.x, y: o.y, r: 115, v: 0 }); this.ev('puzza', o.p); for (const q of V) { if (q === o) continue; const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 150 + o.r) { const k = 690 - 240 * Math.min(1, d / 180); q.kx += dx / d * k; q.ky += dy / d * k; q.urto = .6; } } }
    const giu = V.filter(o => Math.hypot(o.x, o.y) > this.R + 6); for (const o of giu) { o.vivo = false; o.via = this.t; o.tieni = false; this.ev('cade'); }
    const restano = V.length - giu.length; if (restano <= 1 || this.dur <= 0) { this.finito = true; }
  }
  chiave(o) { return o.vivo ? 999 : Math.round(o.via * 60); }
}

// Un solo scoiattolo in scena. Lo stesso percorso per tutti in ciascuna manche.
const SPINTE = [1, .75, .5, .25];
class Lancio extends Base {
  get rimaste(){return SPINTE.length-this.v.spinte}
  get potenza(){return SPINTE[this.v.spinte]||0}
  constructor(g) {
    super(g);
    g.forEach((p,i)=>this.om.set(p.id,{p,i,punti:[],metri:[],tot:0}));
    this.ordine=mesc([...this.om.values()]);
    this.scritte=[];this.record=null;
    this.turno=0; this.apriTurno();
  }
  apriTurno(){
    this.turno++; this.k=-1; this.pista=[];
    const shift=this.turno===1?0:1.6;
    for(const x of [11,23,39,55,72,88,108,124,145,166,182,206,227,247,270,289,311,330,352,371,393,412,434,455]){
      this.pista.push({t:'fungo',x:x+shift,r:2.35});
      for(let j=0;j<3;j++)this.pista.push({t:'ghianda',x:x+shift+4+2*j,y:3.4+j*.73,r:.67});
    }
    // Un fungo d'oro ogni tanto, gli stessi per tutti: super salto.
    const F=this.pista.filter(q=>q.t==='fungo');for(let a=2;a<F.length;a+=4)F[a+Math.floor(Math.random()*Math.min(4,F.length-a))].oro=true;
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
  scrivi(testo,oro){this.scritte=this.scritte.filter(q=>this.t-q.t<1.3).slice(-1);this.scritte.push({testo,oro,t:this.t})}
  giu(id){
    if(this.finito||id!==this.chi||this.premuto||this.v.rotola)return;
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
    if(this.fase==='fermo'){if(this.f>=1)this.prossimo();return}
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
      }else if(v.y<=top&&this.t-q.urto>.3){
        // Ogni contatto col fungo rimbalza: dall'alto, di lato o sul bordo.
        const f=v.y<y0&&y0>top?(y0-top)/(y0-v.y):1,d=Math.min(Math.abs(x0+(v.x-x0)*f-q.x),Math.abs(v.x-q.x))/q.r;
        if(d>(v.rotola?.8:1))continue;
        q.urto=this.t;v.salti++;v.y=Math.max(v.y,top-.75*d*d);
        // Il fungo d'oro lancia più in alto e più avanti.
        v.vy=q.oro?11.9:9.9-1.6*d;if(q.oro)v.vx=Math.min(24,v.vx+3);v.bene=.65;
        if(q.oro){this.scrivi('Super salto!',true);this.ev('razzo')}
        else if(v.rotola)this.scrivi('Salvo!');
        v.rotola=false;v.male=0;this.ev('molla');
      }
    }
    if(this.record&&!v.record&&Math.round(v.x)>this.record.m){v.record=true;this.scrivi('Nuovo record!',true);this.ev('applauso')}
    if(v.y<=0){
      // Finale: tocca terra, un saltello e rotola finché ha velocità. Se rotola contro un fungo riparte.
      v.y=0;
      if(!v.rotola){v.rotola=true;v.male=1;v.vy=Math.min(2.6,-v.vy*.25);v.vx*=.45;this.ev('urto')}
      else{v.vy=0;v.vx=v.vx*Math.exp(-2.4*dt)-4*dt;if(v.vx<1)this.atterra()}
    }
  }
  atterra(){
    const o=this.ora,v=this.v;
    v.y=0;v.metri=Math.round(v.x);v.tot=v.metri+v.gh;
    o.punti.push(v.tot);o.metri.push(v.metri);o.tot+=v.tot;this.fase='fermo';this.f=0;this.ev('fischio');
    v.male=0;if(v.metri>0&&(!this.record||v.metri>this.record.m))this.record={m:v.metri,p:o.p};
  }
  chiave(o) { return o.tot; }
}
// Volley: rotella per correre, puzzetta quando il cerchio si chiude per mandarla di là, seconda subito dopo per farla andare più veloce.
// Ogni tiro ha un punto d'arrivo dentro il campo: si segna solo quando la ghianda tocca terra. Misure in unità 3D.
const GV = 9, RETE = 2.1, TOCCO = 2.15, DOPPIA = .5;
class Volley extends Base {
  constructor(g, sq) {
    super(g); this.sq = sq; this.gol = [0, 0]; this.dur = 75; this.pezzi = []; const K = this.K = [.8, .8, .8, .86, .92, .96, 1, 1.08, 1.16, 1.22, 1.28][g.length]; this.X = 10 * K; this.Z = 5 * K; this.alta = RETE * K;
    sq.forEach((s, k) => s.forEach((p, i) => { const righe = Math.ceil(s.length / 2), o = { p, s: k, x: (k ? 1 : -1) * this.X * (s.length < 2 ? .5 : i % 2 ? .75 : .32), z: s.length < 3 ? (s.length < 2 ? 0 : (i - .5) * this.Z) : ((i >> 1) - (righe - 1) / 2) * this.Z * 1.6 / righe, a: k ? Math.PI : 0, passo: 1, tieni: false, vivo: true, fermo: 0, salto: 0, ultima: null }; o.giu = () => this.colpo(o); o.su = () => {}; this.om.set(p.id, o); }));
    this.palle = Array.from({ length: g.length >= 8 ? 2 : 1 }, (_, i) => ({ i, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, attesa: .6 + i * 1.6, lato: i % 2, viva: false })); this.caduta = [null, null];
  }
  leva(id, x, y) { leva(this.om.get(id), x, y); }
  // Parabola fino al punto (x, z) in t secondi, alzata quanto serve per passare la rete.
  verso(b, x, z, t, sopra = .85) {
    x = clamp(x, -this.X + .7, this.X - .7); z = clamp(z, -this.Z + .7, this.Z - .7); if (Math.abs(x) < .9) x = x < 0 ? -.9 : .9;
    if (b.x * x < 0) { const f = Math.abs(b.x) / Math.abs(x - b.x), serve = this.alta + sopra; while (b.y * (1 - f) + .5 * GV * t * t * f * (1 - f) < serve && t < 4) t += .05; }
    Object.assign(b, { vx: (x - b.x) / t, vz: (z - b.z) / t, vy: .5 * GV * t - b.y / t, tx: x, tz: z, arrivo: t });
  }
  get corsa() { return (this.variante ? 7.4 : 6.5) * Math.sqrt(this.K); }
  // Dove cade: il punto libero più vicino a quello voluto. Mai addosso a chi aspetta, mai dove è caduta l'ultima volta, ma sempre raggiungibile di corsa.
  libero(s, x, z, t) {
    const A = [...this.om.values()].filter(o => o.s === s), d = s ? 1 : -1, lungo = this.corsa * (t - .45) + 1.2, ult = this.caduta[s]; let m = null, voto = Infinity;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const px = d * (1.5 + (this.X - 2.4) * (i + Math.random() * .8) / 6.8), pz = (this.Z - .8) * ((j + Math.random() * .8) / 3.4 - 1); let v = Infinity; for (const o of A) v = Math.min(v, Math.hypot(o.x - px, o.z - pz)); const u = ult ? Math.hypot(ult.x - px, ult.z - pz) : 9;
      const e = Math.hypot(px - x, pz - z) + 12 * Math.max(0, TOCCO + .9 - v) + 5 * Math.max(0, v - lungo) + 6 * Math.max(0, 2.6 - u); if (e < voto) { voto = e; m = { x: px, z: pz }; } }
    return this.caduta[s] = m;
  }
  serve(b) { const sq = this.sq[b.lato], o = this.om.get(sq[Math.floor(Math.random() * sq.length)].id); Object.assign(b, { viva: true, x: (b.lato ? 1 : -1) * 1.2, y: this.alta + 2.4, z: caso(-1, 1), da: null, scambi: 0 }); const q = this.libero(b.lato, o.x, o.z, 2.3); this.verso(b, q.x, q.z, 2.3); this.ev('fischio'); }
  // Il momento giusto è quando il cerchio si è chiuso: poco prima che la ghianda tocchi terra.
  get finestra() { return this.variante ? .36 : .44; }
  pronta(b) { return b.viva && b.arrivo <= this.finestra; }
  vicina(o, b) { return Math.hypot(b.tx - o.x, b.tz - o.z) < TOCCO; }
  colpo(o) {
    const u = o.ultima;
    // Seconda puzzetta subito dopo la prima: stesso punto d'arrivo, la ghianda ci va più veloce.
    if (u && u.viva && u.da === o && this.t - o.quando < DOPPIA && !o.doppia) { o.doppia = true; o.salto = .5; this.verso(u, u.tx, u.tz, Math.max(.55, u.arrivo * .68), .62); u.veloce = true; this.puzza(o, 1.35); this.pezzi.push({ x: u.x, y: u.y + .8, z: u.z, t: this.t, testo: 'Veloce!' }); return; }
    if (o.fermo > 0) return; o.fermo = .5; o.salto = .5; this.puzza(o, 1);
    const mie = this.palle.filter(b => b.viva && (b.tx < 0) === (o.s === 0) && this.vicina(o, b)).sort((a, c) => a.arrivo - c.arrivo), b = mie[0]; if (!b) return;
    if (!this.pronta(b)) { if (b.arrivo < 1.3) this.pezzi.push({ x: o.x, y: 2.2, z: o.z, t: this.t, testo: 'Presto!' }); return; }
    // Un tiro giusto supera sempre la rete e cambia sempre direzione: la rotella sceglie la zona (avanti lungo, indietro corto, su e giù di lato), senza rotella è a sorpresa.
    const d = o.s ? -1 : 1, av = o.tieni ? Math.cos(o.a) * d : 0, lat = o.tieni ? Math.sin(o.a) : 0;
    b.scambi++; b.da = o; b.veloce = false; o.ultima = b; o.quando = this.t; o.doppia = false; b.y = Math.max(b.y, 1.1);
    const lento = 1 - Math.min(.28, .02 * b.scambi) - (this.variante ? .12 : 0);
    const t = 2.25 * lento, q = this.libero(1 - o.s, d * this.X * (o.tieni ? .55 + .28 * av : caso(.25, .85)), o.tieni ? lat * this.Z * .8 : caso(-.8, .8) * this.Z, t); this.verso(b, q.x, q.z, t); this.ev('noce');
  }
  puzza(o, k) { this.nubi.push({ x: o.x, y: .5, z: o.z, r: .8 * k, v: 0 }); this.ev('puzza', o.p); }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur -= dt; this.pezzi = this.pezzi.filter(q => this.t - q.t < .9); if (this.dur <= 0) { this.finito = true; this.ev('fischio'); return; }
    const O = [...this.om.values()], v = this.corsa;
    for (const o of O) { o.fermo = Math.max(0, o.fermo - dt); o.salto = Math.max(0, o.salto - dt); if (o.tieni) { o.x += Math.cos(o.a) * v * o.passo * dt; o.z += Math.sin(o.a) * v * o.passo * dt; } }
    for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) { const a = O[i], b = O[j]; if (a.s !== b.s) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01; if (d < 1.1) { const s = (1.1 - d) / 2 / d; a.x -= dx * s; a.z -= dz * s; b.x += dx * s; b.z += dz * s; } }
    for (const o of O) { const d = o.s ? 1 : -1; o.x = d * clamp(d * o.x, .7, this.X - .4); o.z = clamp(o.z, -this.Z + .4, this.Z - .4); }
    for (const b of this.palle) {
      if (!b.viva) { b.attesa -= dt; if (b.attesa <= 0 && this.dur > 2.5) this.serve(b); continue; }
      b.vy -= GV * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.arrivo -= dt;
      if (b.y <= .45 && b.vy < 0) { b.y = .45; b.viva = false; b.attesa = 1.5; const s = b.x < 0 ? 1 : 0; this.gol[s]++; this.ultimo = s; this.festa = this.t; b.lato = 1 - s; this.ev('gol'); this.pezzi.push({ x: b.x, y: 1, z: b.z, t: this.t, testo: '+1' }); }
    }
  }
  classifica() { return Calcio.prototype.classifica.call(this); }
}
// Prove simultanee. Il server inoltra solo pressione e rilascio, la TV simula a 60 Hz.
const prove={
 raccolta:['Il raccolto','Prendi le ghiande ed evita le api.','Tocca quando entra nel cerchio: ghianda +2, d’oro +5','Api e prese sbagliate: -1. Diventa sempre più veloce','Prendi'],
 razzo:['Tra le nuvole','Resta nella corrente verde che sale e scende.','Tieni premuto per salire','Lascia per scendere. Evita il soffitto','Vola'],
 sprint:['Scatto nel bosco','Vince chi corre più lontano senza sfinirsi.','Tocca a ripetizione per accelerare','Sopra la testa hai la barra della fatica: rallenta prima del rosso','Corri'],
 mira:['Tiro al centro','Il mirino si muove da solo: tocca quando è sul bersaglio.','Un tocco lancia la ghianda dove si trova il mirino','Più sei vicino al centro, più punti fai','Lancia'],
 memoria:['Conta le lucciole','Conta solo i lampi della tua lucciola!','Guarda la lucciola sopra il tuo scoiattolo','Al segnale, un tocco per ogni lampo. Cinque turni','Ripeti'],
 pesca:['Pesca al lago','Prendi il pesce solo quando abbocca.','Tieni per calare la lenza','Rilascia sul verde: chi tira prima prende di più. Sulla finta perdi un punto','Pesca'],
 equilibrio:['Sul filo','Resta in equilibrio con il vento.','Tieni per inclinarti a destra','Lascia per inclinarti a sinistra. Resta al centro','Bilancia'],
 forno:['Biscotti di ghianda','Cuoci ogni biscotto al punto giusto.','Tieni premuto fino alla zona verde','Rilascia per servire. Ogni 10 punti il verde si stringe','Cuoci'],
 lampi:['Semaforo','Vince chi reagisce prima al verde.','Tocca appena diventa verde','Se anticipi perdi la prova in corso','Scatta']
};
// Biscotti: metà della zona verde. Parte larga e si stringe ogni 10 punti, mai sotto un minimo ancora fattibile.
const verdeForno=pts=>Math.max(.05,.17*pot(.82,Math.floor(pts/10)));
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
    case 'raccolta':
      if(!o.used){this.premio(o,!this.ape&&Math.abs(this.phase-1.56)<.30?this.tipo==='oro'?5:2:-1);o.used=true}break;
    case 'sprint':o.val+=this.variante?.18:.14;if(o.val>=1){o.lock=1.3;this.premio(o,0);o.v=0}else o.v=Math.min(12,o.v+2.6);break;
    case 'mira':this.premio(o,d<.05?5:d<.14?2:0);o.lock=.55;break;
    case 'memoria':if(this.phase>=3.5)o.tries++;break;
    case 'lampi':if(!o.used){o.used=true;this.premio(o,this.phase>=this.signal?Math.max(1,10-Math.round((this.variante?21:13)*(this.phase-this.signal))):0)}break;
   }
 }
 su(id){
   const o=this.om.get(id);if(!o||!o.down||this.finito)return;o.down=false;
   if(this.id==='pesca'&&!o.used&&this.t-o.last>.25){
     o.used=true;o.tirata=this.t;
     // il primo che tira prende 5, il secondo 4, gli altri 3; il pesce d'oro vale doppio; chi tira prima perde 1
     if(this.turnoPesca!==this.turn){this.turnoPesca=this.turn;this.presi=0}
     const f=this.phase,bene=f>=this.signal&&f<this.signal+(this.variante?.41:.63);
     if(bene){o.arrivo=++this.presi;this.premio(o,([5,4][o.arrivo-1]||3)*(this.pesceOro?2:1))}else{o.arrivo=0;this.premio(o,f<this.signal&&f>.4?-1:0)}

   }
   if(this.id==='forno'&&o.val>0){o.cotto=o.val;const bene=Math.abs(o.val-o.target)<o.verde;this.premio(o,bene?3:0);o.val=0;o.lock=.45;o.verde=verdeForno(o.pts);o.target=.44+(.95-o.verde-.44)*this.rand(++o.tries)}
 }
 passo(dt){
   if(this.finito)return;
   this.tempo(dt);this.dur=Math.max(0,this.totale-this.t);
   const id=this.id,fast=this.variante, t=Math.min(this.t,this.totale-.00001);
   const period=id==='memoria'?7:id==='pesca'||id==='lampi'?3.75:2;
   this.turn=Math.floor(t/period);this.phase=t%period;
   if(id==='raccolta'){ // parte svelto e accelera: in mezzo minuto passano circa 27 oggetti
     const giri=(.66+.0085*t)*t*(fast?1.18:1);this.turn=Math.floor(giri);this.phase=giri%1*2;
     const c=this.cesto=this.cesto||['ghianda'];
     while(c.length<=this.turn){const q=this.rand(c.length+7),k=c.length;let x=q<(fast?.5:.44)?'ape':q>.86?'oro':'ghianda';const fila=(n,v)=>c.length>=n&&c.slice(-n).every(y=>y===v);if(x==='ape'&&fila(2,'ape')||x==='oro'&&fila(1,'oro'))x='ghianda';if(x==='ghianda'&&fila(3,'ghianda'))x='ape';if(k%9===8&&!c.slice(-8).includes('oro'))x='oro';c.push(x)}
     this.tipo=c[this.turn];
   }
   const f=this.phase,r=this.rand(this.turn);
   this.ape=this.tipo==='ape';this.numero=2+Math.floor(r*(fast?5:4));this.signal=1.15+1.6*r;this.pesceOro=id==='pesca'&&this.turn>0&&this.rand(this.turn+60)>.74;
   this.side=r>.5?1:-1;
   for(const o of this.om.values()){
     if(o.turn!==this.turn){
       if(id==='memoria'&&o.turn>=0)this.premio(o,o.tries===o.prev?5:0);
       o.turn=this.turn;o.prev=this.numero;o.used=false;o.judged=false;if(id==='memoria')o.tries=0;
     }
     o.lock=Math.max(0,o.lock-dt);o.flash=Math.sign(o.flash)*Math.max(0,Math.abs(o.flash)-dt);
     switch(id){
       case 'sprint':o.val=Math.max(0,o.val-dt*.42);o.v*=Math.exp(-dt*1.1);o.pts+=o.v*dt;break;
       case 'mira':{const R=3+fast,k=Math.min(t,8);o.val=.5+.49*Math.sin(R*(.55*k+.45*k*k/16+Math.max(0,t-8)))} /* parte lento e in 8 secondi arriva a regime */o.target=.5+.29*Math.sin(t*1.8);break;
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
        if(t===0){o.target=.68;o.verde=verdeForno(0)}
        if(o.down&&!o.lock){o.val+=dt*(.64+fast*.13);if(o.val>=1){o.cotto=1;o.val=0;o.down=false;o.lock=.9;this.premio(o,0)}}break;
     }
     if(!this.dur&&id==='memoria')this.premio(o,o.tries===o.prev?5:0);
   }
   if(!this.dur)this.finito=true;
 }
 chiave(o) { return Math.round(o.pts); }
}
// Lucciole: ognuno conta la sua. Stessi numeri per tutti, in ordine e momenti diversi, così il totale finale è uguale.
class Lucciole extends Base {
  constructor(g) { super(g); this.turno = -1; this.fase = 'conta'; this.f = 0; this.numeri = null; mesc(g).forEach((p, i) => { const o = { p, i, pts: 0, n: 0, lampi: [], tocchi: 0, tot: 0, esito: 0, avuti: 0, quando: -9 }; o.giu = () => { if (this.fase === 'ripeti' && o.tocchi < 12) { o.tocchi++; o.quando = this.t; this.ev('passo'); } }; o.su = () => {}; this.om.set(p.id, o); }); this.dur = 5 * 8.4; }
  tempi() { return this.variante ? { conta: 3.5, ripeti: 2.9, fine: 1.3 } : { conta: 4.3, ripeti: 3.2, fine: 1.3 }; }
  nuovo() {
    this.turno++; this.fase = 'conta'; this.f = 0; this.numeri = this.numeri || mesc(this.variante ? [3, 4, 5, 6, 7] : [2, 3, 4, 5, 6]); const T = this.tempi().conta - .45;
    for (const o of this.om.values()) { o.n = this.numeri[(this.turno + o.i * 2) % 5]; o.tot += o.n; o.tocchi = 0; o.esito = 0; const z = T / o.n; o.lampi = Array.from({ length: o.n }, (_, k) => .35 + z * k + Math.random() * Math.max(0, z - .42)); }
  }
  acceso(o) { return this.fase === 'conta' && o.lampi.some(x => this.f >= x && this.f < x + .25); }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); if (this.turno < 0) this.nuovo(); this.f += dt; const D = this.tempi(), ord = ['conta', 'ripeti', 'fine'], k = ord.indexOf(this.fase);
    this.dur = Math.max(0, (5 - this.turno) * (D.conta + D.ripeti + D.fine) - this.f - (k > 0 ? D.conta : 0) - (k > 1 ? D.ripeti : 0));
    if (this.f < D[this.fase]) return; this.f = 0;
    if (k === 0) { this.fase = 'ripeti'; this.ev('fischio'); }
    else if (k === 1) { this.fase = 'fine'; let bene = 0; for (const o of this.om.values()) { o.esito = o.tocchi === o.n ? 1 : -1; if (o.esito > 0) { o.pts += 5; bene = 1; } } this.ev(bene ? 'ghianda' : 'urto'); }
    else if (this.turno >= 4) this.finito = true; else this.nuovo();
  }
  chiave(o) { return o.pts; }
}
// ---- Giochi di ritmo. La musica avanza con il gioco; RIT compensa il viaggio del tocco dal telefono alla TV.
const RIT = .045;
class Banda extends Base { // ghiande che cadono sul tamburo: normale, doppia, lunga (rullo), ape. Uguali per tutti.
  constructor(g) { super(g); this.b = 0; this.dur = 42; this.note = null; this.k = -1; g.forEach((p, i) => { const o = { p, i, pts: 0, fila: 0, fatte: new Set(), doppio: null, lungo: null, voto: '', quando: -9, colpo: -9 }; o.giu = () => this.batti(o); o.su = () => this.lascia(o); this.om.set(p.id, o); }); }
  bps(t) { return (t < 32 ? 1.62 + t * .013 : 2.3 + (t - 32) * .02) * (this.variante ? 1.15 : 1); }
  get finale() { return this.t >= 32; }
  get molt() { return this.finale ? 2 : 1; }
  scrivi() {
    let b = 0, fin = 0; for (let t = 0; t < 41; t += 1 / 60) { b += this.bps(t) / 60; if (t < 32) fin = b; } // battiti disponibili
    const P = [['n0 n1 n2 n3', 'n0 n2 n3', 'n0 n1 n2', 'n0 n1 n3'], ['n0 d1 n2 n3', 'n0 a1 n2 n3', 'l0 n2 n3', 'n0 n1 d2', 'l0 d2 n3', 'n0 n1 a2 n3'], ['d0 n1 a2 n3', 'n0 n1 n1.5 n2 d3', 'a0 n1 d2 n3', 'l0 d2 a3', 'n0 a1 d2 d3', 'n0 n.5 n1 a2 n3', 'd0 d1 l2']], N = []; let ultimo = '';
    for (let m = 4; m + 4 < b - 1; m += 4) { const liv = m < 14 ? 0 : m < 34 ? 1 : 2; let q; do q = P[liv][Math.floor(Math.random() * P[liv].length)]; while (q === ultimo); ultimo = q; for (const e of q.split(' ')) N.push({ b: m + +e.slice(1), t: e[0], l: e[0] === 'l' ? 1.5 : 0 }); }
    this.note = N; this.fine = N.at(-1).b + 3; this.bFinale = fin;
  }
  segna(o, v, voto) { o.quando = this.t; o.voto = voto; if (v > 0) { o.fila++; const x = v * (o.fila > 10 ? 2 : 1) * this.molt; o.pts += x; o.dato = x; } else { o.fila = 0; o.dato = v; o.pts = Math.max(0, o.pts + v); this.ev('stona'); } }
  batti(o) {
    if (this.finito || !this.note) return; const v = this.bps(this.t); o.colpo = this.t; this.ev('tam');
    if (o.doppio) { const d = o.doppio; o.doppio = null; this.segna(o, d.v, d.v > 2 ? 'Perfetto!' : 'Bene'); return; }
    let n = null, m = .35; for (const q of this.note) { if (o.fatte.has(q)) continue; const d = Math.abs((this.b - q.b) / v - RIT); if (q.b > this.b + 2) break; if (d < (q.t === 'a' ? Math.min(m, .19) : m)) { n = q; m = d; } }
    if (!n) { if (this.b > 3) this.segna(o, -1, 'A vuoto'); return; } o.fatte.add(n);
    if (n.t === 'a') return this.segna(o, -2, 'Ahi, l’ape!'); const p = m <= .11 ? 3 : m <= .23 ? 1 : 0; if (!p) return this.segna(o, 0, 'Fuori tempo');
    if (n.t === 'd') o.doppio = { v: p, fino: this.t + .5 }; else if (n.t === 'l') o.lungo = { v: p, n }; else this.segna(o, p, p > 2 ? 'Perfetto!' : 'Bene');
  }
  lascia(o) { const l = o.lungo; if (!l) return; o.lungo = null; const manca = (l.n.b + l.n.l - this.b) / this.bps(this.t); manca > .25 ? this.segna(o, 1, 'Troppo corto') : this.segna(o, l.v + 1, 'Che rullo!'); }
  passo(dt) {
    if (this.finito) return; if (!this.note) this.scrivi(); this.tempo(dt); const v = this.bps(this.t); this.b += v * dt; this.dur = Math.max(0, (this.fine - this.b) / v);
    const k = Math.floor(this.b * 2); if (k !== this.k) { this.k = k; this.ev('ritmo', { k, finale: this.finale }); }
    for (const o of this.om.values()) {
      if (o.doppio && this.t > o.doppio.fino) { o.doppio = null; this.segna(o, 0, 'Due colpi!'); }
      if (o.lungo && this.b >= o.lungo.n.b + o.lungo.n.l) { const l = o.lungo; o.lungo = null; this.segna(o, l.v + 1, 'Che rullo!'); }
      for (const q of this.note) { if ((this.b - q.b) / v < .28) break; if (!o.fatte.has(q)) { o.fatte.add(q); if (q.t !== 'a') { o.fila = 0; o.voto = 'Persa'; o.dato = 0; o.quando = this.t; } } }
    }
    if (this.b >= this.fine) this.finito = true;
  }
  chiave(o) { return o.pts; }
}
class Eco extends Base { // il gufo suona un ritmo, poi tutti lo ripetono insieme
  constructor(g) { super(g); this.turno = -1; this.fase = 'ascolta'; this.f = 0; this.colpi = []; this.L = 8; this.k = -1; this.gufo = -9; g.forEach((p, i) => { const o = { p, i, pts: 0, segni: [], presi: new Set(), punti: 0, colpo: -9 }; o.giu = () => this.batti(o); o.su = () => {}; this.om.set(p.id, o); }); }
  get ott() { return this.variante ? .34 : .44; }
  get aiuto() { return this.turno < 2; }
  durata(f = this.fase) { return f === 'pronti' ? this.ott * 6 : f === 'fine' ? 1.8 : this.L * this.ott + (f === 'ripeti' ? .25 : 0); }
  nuovo() { this.turno++; this.fase = 'ascolta'; this.f = 0; this.k = -1; const n = [3, 3, 4, 5, 6][this.turno]; let posti; do posti = mesc([1, 2, 3, 4, 5, 6, 7]).slice(0, n - 1); while (this.turno < 2 && [0, ...posti].some(x => posti.includes(x + 1))); /* i primi due senza colpi attaccati */ this.colpi = [0, ...posti].sort((a, b) => a - b); for (const o of this.om.values()) { o.segni = []; o.presi = new Set(); o.punti = 0; o.errori = 0; } }
  batti(o) {
    if (this.finito) return; let x; if (this.fase === 'ripeti') x = this.f; else if (this.fase === 'pronti' && this.durata() - this.f < .3) x = this.f - this.durata(); else return;
    x -= RIT; o.colpo = this.t; this.ev('tam'); let j = -1, m = .3; this.colpi.forEach((c, i) => { const d = Math.abs(c * this.ott - x); if (!o.presi.has(i) && d < m) { m = d; j = i; } });
    const v = j < 0 ? -1 : m <= .15 ? 3 : 1; if (j >= 0) o.presi.add(j); else o.errori++; o.segni.push({ x: Math.max(0, x / this.ott / this.L), v }); o.punti = Math.max(0, o.punti + v);
  }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); if (this.turno < 0) this.nuovo(); this.f += dt; const k = Math.floor(this.f / this.ott);
    if (k !== this.k) { this.k = k; if (this.fase === 'ascolta' && this.colpi.includes(k)) { this.gufo = this.t; this.ev('gufo'); } if (this.fase !== 'fine' && k < (this.fase === 'pronti' ? 6 : this.L)) this.ev('ritmo', { k, solo: true }); }
    if (this.f < this.durata()) return; this.f = 0; this.k = -1;
    if (this.fase === 'ascolta') this.fase = 'pronti'; else if (this.fase === 'pronti') this.fase = 'ripeti';
    else if (this.fase === 'ripeti') { this.fase = 'fine'; let bene = false; for (const o of this.om.values()) { o.tutto = o.presi.size === this.colpi.length && !o.errori; if (o.tutto) { o.punti += 3; bene = true; } o.pts += o.punti; } this.ev(bene ? 'ghianda' : 'passo'); }
    else if (this.turno >= 4) this.finito = true; else this.nuovo();
  }
  chiave(o) { return o.pts; }
}
class UltimoTamburo extends Base { // un colpo per battito, sempre più veloce. Tre vite, vince chi resta.
  constructor(g) { super(g); this.dur = 75; this.battiti = []; this.k0 = 0; g.forEach((p, i) => { const o = { p, i, vivo: true, vite: 3, bene: 0, fatti: new Set(), salvo: 0, colpo: -9, perso: -9, via: 9999 }; o.giu = () => this.batti(o); o.su = () => {}; this.om.set(p.id, o); }); }
  esce(id) { const o = this.om.get(id); if (o && o.vivo && !this.finito) { o.vivo = false; o.vite = 0; o.via = this.k0; } }
  larga(k) { return Math.max(.17, .28 - k * .0025); }
  riempi() { const B = this.battiti, v = this.variante ? .82 : 1; if (!B.length) B.push({ t: 3.6, pausa: false }); while (B.at(-1).t < this.t + 6) { const k = B.length; B.push({ t: B.at(-1).t + Math.max(.56 * v, 1.2 * v * pot(.983, k)), pausa: k > 7 && !B[k - 1].pausa && Math.random() < .17 }); } }
  perde(o, k, voto) { if (this.t < o.salvo) return; o.vite--; o.salvo = this.t + 1; o.perso = this.t; o.voto = voto; this.ev('stona'); if (!o.vite) { o.vivo = false; o.via = k; this.ev('cade'); } }
  batti(o) {
    if (this.finito || !o.vivo || !this.battiti.length) return; const x = this.t - RIT; o.colpo = this.t; let j = 0; this.battiti.forEach((b, k) => { if (Math.abs(b.t - x) < Math.abs(this.battiti[j].t - x)) j = k; }); const d = Math.abs(this.battiti[j].t - x);
    if (o.fatti.has(j) || (!j && x < this.battiti[0].t - .4)) return; o.fatti.add(j); const w = this.larga(j);
    if (this.battiti[j].pausa) { if (d <= .22) this.perde(o, j, 'Era rosso!'); return; }
    if (d <= w) { o.bene++; this.ev('tam'); } else this.perde(o, j, 'Fuori tempo');
  }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur = Math.max(0, this.dur - dt); this.riempi(); const B = this.battiti;
    while (B[this.k0] && this.t >= B[this.k0].t) { if (!B[this.k0].pausa) { this.ev('ritmo', { k: this.k0 * 2, finale: false }); } this.k0++; }
    const c = Math.floor(this.t / .9); if (this.t < 3.5 && c !== this.conto) { this.conto = c; if (c > 0) this.ev('tic'); }
    for (const o of this.om.values()) if (o.vivo) for (let k = Math.max(0, this.k0 - 3); k < this.k0; k++) if (!o.fatti.has(k) && this.t - RIT > B[k].t + this.larga(k)) { o.fatti.add(k); if (!B[k].pausa) this.perde(o, k, 'Perso!'); if (!o.vivo) break; }
    if ([...this.om.values()].filter(o => o.vivo).length <= 1 || !this.dur) this.finito = true;
  }
  chiave(o) { return o.vivo ? 1e6 + o.vite * 1000 + o.bene : o.via; }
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
  chiave(o) { return o.arrivo ? 5000 - o.arrivo : Math.round(o.x); }
}

// ---- Sette giochi: ghianda d'oro, pignatte, canestro, alveare, bowling, corsa, bersaglio. Misure in unità del mondo 3D.

// Piattaforme: si corre da soli, un tocco salta, un secondo tocco salta ancora.
// Il campo riempie sempre lo schermo: K dice quanto è grande rispetto agli scoiattoli. Più giocatori, più rami e più ghiande.
// Rami: x, altezza, mezza larghezza. Pali: rami verticali che rimandano indietro, ma si possono saltare.
function bosco(n) { // fino a 5 per volta, una sola ghianda in cima
  const K = [.92, .92, .92, .96, 1, 1.05][n] || 1.05, X = 12.9 * K, due = (x, y, w) => [[-x, y, w], [x, y, w]];
  if (n < 4) return { K, X, rami: [...due(X * .55, 2.4, 3.2), [0, 4.9, 5.2], [0, 7.6, 2.4]], pali: [...due(4.8, 4.9, 1.35), [0, 0, 1.3]], ori: [0] };
  return { K, X, rami: [[0, 2.4, 2.4], ...due(X * .68, 2.4, 2.6), ...due(X * .37, 4.9, 3.6), [0, 7.6, 2.7]], pali: [...due(X * .37 + 3.2, 4.9, 1.35), ...due(X * .36, 0, 1.3)], ori: [0] };
}
class Ruba extends Base {
  constructor(g) {
    super(g); const B = bosco(g.length); this.K = B.K; this.X = B.X; this.rami = B.rami; this.pali = B.pali; this.dur = 45;
    mesc(g).forEach((p, i) => { const o = { p, i, x: (i - (g.length - 1) / 2) * Math.min(4, this.X * 1.7 / g.length), y: 0, vy: 0, dir: i % 2 ? 1 : -1, salti: 0, terra: true, pts: 0, fermo: 0, oro: -1, scudo: 0, giro: 0 }; for (const [x, y] of this.pali) if (!y && Math.abs(o.x - x) < .8) o.x = x + .8 * o.dir; o.giu = () => this.salta(o); o.su = () => {}; this.om.set(p.id, o); });
    this.ori = B.ori.map(x => ({ x, y: 7.6, chi: null }));
  }
  salta(o) { if (o.fermo > 0 || o.salti > 1) return; o.vy = o.salti ? 10 : 11; o.salti++; o.terra = false; this.ev('passo'); }
  prende(o, k) { o.oro = k; o.scudo = 1.1; this.ori[k].chi = o; this.ev('ghianda'); }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur -= dt; const O = [...this.om.values()], v0 = (this.variante ? 6.9 : 5.4) * Math.sqrt(this.K), X = this.X - .4;
    for (const o of O) {
      o.fermo = Math.max(0, o.fermo - dt); o.scudo = Math.max(0, o.scudo - dt); o.giro = Math.max(0, o.giro - dt); const y0 = o.y, x0 = o.x;
      if (!o.fermo) o.x += o.dir * (o.oro < 0 ? v0 : v0 * .9) * dt;
      if (o.x > X) { o.x = X; o.dir = -1; } if (o.x < -X) { o.x = -X; o.dir = 1; }
      for (const [x, y, h] of this.pali) if (o.y > y - .2 && o.y < y + h && (x0 - x) * (o.x - x) <= .42 * Math.abs(x0 - x) && Math.abs(o.x - x) < .42 && Math.sign(x - x0) === o.dir) { o.x = x - o.dir * .43; o.dir *= -1; }
      o.vy -= 26 * dt; o.y += o.vy * dt; o.terra = false;
      if (o.vy <= 0) { if (o.y <= 0) { o.y = 0; o.terra = true; } else for (const [x, y, w] of this.rami) if (y0 >= y - .001 && o.y <= y && Math.abs(o.x - x) < w + .2) { o.y = y; o.terra = true; break; } }
      if (o.terra) { o.vy = 0; o.salti = 0; } else if (!o.salti && o.vy < -2) o.salti = 1;
      if (o.oro >= 0) o.pts += 10 * dt;
    }
    // Chi si scontra torna indietro, ognuno dalla sua parte.
    for (let i = 0; i < O.length; i++) for (let j = i + 1; j < O.length; j++) { let a = O[i], b = O[j]; if (a.giro || b.giro || Math.abs(a.x - b.x) > .8 || Math.abs(a.y - b.y) > 1.1) continue; if (a.x > b.x) [a, b] = [b, a]; if (a.dir < 0 && b.dir > 0) continue; a.dir = -1; b.dir = 1; a.giro = b.giro = .3; this.ruba(a, b); this.ruba(b, a); this.ev('urto'); }
    for (const r of this.ori) { const k = this.ori.indexOf(r); if (r.chi) { r.x = r.chi.x; r.y = r.chi.y; } const da = r.chi; if (da && da.scudo) continue; const q = O.find(o => o !== da && o.oro < 0 && !o.fermo && Math.abs(o.x - r.x) < (da ? .85 : 1) && Math.abs(o.y - r.y) < 1.25); if (q) da ? this.ruba(q, da) : this.prende(q, k); }
    if (this.dur <= 0) this.finito = true;
  }
  ruba(ladro, da) { if (da.oro < 0 || da.scudo || ladro.oro >= 0 || ladro.fermo) return; const k = da.oro; da.oro = -1; da.fermo = .5; this.prende(ladro, k); this.ev('urto'); }
  chiave(o) { return Math.round(o.pts); }
}

// Fionda: la freccia gira da sola, tieni per la forza, lascia per volare. In aria una puzzetta per volo.
// Da 7 in su si formano due gruppi che giocano nello stesso momento, ognuno nel suo campo: o.gr dice quale. La classifica è unica.
const G_FIONDA = 15;
class Fionda extends Base {
  constructor(g, piani, casa) { // piani: [da x, a x, altezza]; casa: punti di partenza
    super(g); this.dur = 45; this.piani = piani; this.tamburi = []; this.pezzi = []; this.due = g.length > 6; this.gruppi = this.due ? 2 : 1; this.tetto = this.due ? 9.6 : 11; const meta = Math.ceil(g.length / 2);
    mesc(g).forEach((p, i) => { const gr = this.due && i >= meta ? 1 : 0, j = gr ? i - meta : i, [cx, cy] = casa[j % casa.length], o = { p, i, j, gr, casa: [cx, cy], x: cx, y: cy, vx: 0, vy: 0, st: 'mira', a: caso(.6, 2.5), va: i % 2 ? 1 : -1, forza: 0, f: 0, gas: 0, doppio: 0, noce: false, pts: 0, male: 0, torna: 0, delta: 0, esito: 0 };
      o.giu = () => { if (o.st === 'mira' && !o.male) { o.st = 'carica'; o.f = 0; } else if (o.st === 'vola' && o.gas && !o.torna) { if (!this.libere) o.gas = 0; o.vy = this.libere ? Math.min(6.5, Math.max(o.vy, 0) + 3.6) : Math.max(0, o.vy) + 6; this.ev('puzza', o.p); this.nubi.push({ x: o.x, y: o.y, gr: o.gr, r: this.libere ? .6 : .9, v: 0 }); } };
      o.su = () => { if (o.st !== 'carica') return; const v = 6.5 + 11.5 * o.forza; o.st = 'vola'; o.vx = Math.cos(o.a) * v; o.vy = Math.sin(o.a) * v; o.y += .02; o.gas = 1; this.ev('razzo'); };
      this.om.set(p.id, o); });
  }
  quanti(gr) { return [...this.om.values()].filter(o => o.gr === gr).length; }
  premio(o, n) { o.pts = Math.max(0, o.pts + n); o.delta = n; o.esito++; this.ev(n > 0 ? 'ghianda' : 'urto'); this.pezzi.push({ x: o.x, y: o.y + 1.6, gr: o.gr, t: this.t, testo: (n > 0 ? '+' : '') + n }); }
  ritorna(o) { [o.x, o.y] = o.casa; o.vx = o.vy = 0; o.st = 'mira'; o.torna = 0; o.gas = 0; this.nubi.push({ x: o.x, y: o.y + .8, gr: o.gr, r: .8, v: 0 }); }
  volo(o, y0, x0) {} aggiorna(dt) {}
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur -= dt; this.pezzi = this.pezzi.filter(q => this.t - q.t < .9); this.aggiorna(dt);
    for (const o of this.om.values()) {
      o.male = Math.max(0, o.male - dt); o.doppio = Math.max(0, o.doppio - dt);
      if (o.st === 'mira') { o.a += o.va * (this.variante ? 2.5 : 1.8) * (this.libere ? .72 : 1) * dt; if (o.a > 2.85) { o.a = 2.85; o.va = -1; } if (o.a < .29) { o.a = .29; o.va = 1; } }
      if (o.st === 'carica') { o.f += dt; o.forza = .5 - .5 * Math.cos(o.f * 3.1); }
      if (o.st !== 'vola') continue; if (o.torna && (o.torna -= dt) <= 0) { this.ritorna(o); continue; }
      const y0 = o.y, x0 = o.x; o.vy -= G_FIONDA * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (Math.abs(o.x) > 12.6) { o.x = Math.sign(o.x) * 12.6; o.vx *= -.7; this.ev('urto'); } if (o.y > this.tetto) { o.y = this.tetto; o.vy = Math.min(0, o.vy); }
      for (const q of this.tamburi) if (o.vy < 0 && o.y < q.y + 1.1 && y0 >= q.y + .8 && Math.abs(q.x - o.x) < 1.05) { o.y = q.y + 1.1; o.vy = 14.5; o.vx = q.verso * q.spinta; o.doppio = 3; o.gas = 1; q.colpo = q.colpo || []; q.colpo[o.gr] = this.t; this.ev('molla'); }
      this.volo(o, y0, x0); if (o.torna || o.st !== 'vola') continue;
      for (const [a, b, y] of this.piani) { if (o.vy <= 0 && y0 >= y - .001 && o.y <= y && o.x > a - .2 && o.x < b + .2) { o.y = y; o.vx = o.vy = 0; o.st = 'mira'; break; } if (o.y < y - .5 && o.y > y - 6 && o.x > a && o.x < b && (x0 <= a || x0 >= b)) { o.x = x0 <= a ? a - .02 : b + .02; o.vx *= -.45; this.ev('urto'); } }
      if (o.y < -3) { this.ev('cade'); this.ritorna(o); o.male = .6; } // chi cade nel vuoto riparte da casa
    }
    if (this.dur <= 0) this.finito = true;
  }
  chiave(o) { return o.pts; }
}
class Pignatte extends Fionda { // ceppo, collinetta e fungo gigante sopra il ruscello: due zampilli spingono in su
  constructor(g) {
    super(g, [[-12.2, -8.4, 2.2], [-5.3, 4.3, 0], [7.4, 11.8, 2.6]], [[-1.4, 0], [-10.2, 2.2], [9.6, 2.6], [.9, 0], [-9, 2.2], [8.4, 2.6]]);
    this.tamburi = [{ x: -4.2, y: 0, verso: -1, spinta: 3.6 }, { x: 3.2, y: 0, verso: 1, spinta: 3.6 }]; this.soffi = [{ x: -6.85, f: 0 }, { x: 5.85, f: 2.3 }]; this.bers = [];
    for (let gr = 0; gr < this.gruppi; gr++) { const n = this.quanti(gr) > 4 ? 13 : 11; for (let i = 0; i < n; i++) this.bers.push(this.nuova({ i, gr, x: -8.6 + 17.2 * i / (n - 1), y: [7.5, 5.3, 6.5][i % 3], rotta: -9 })); }
  }
  soffia(q) { return (this.t + q.f) % 4.6 < 2.6; }
  nuova(b) { const r = Math.random(); b.tipo = r < .2 ? 'alveare' : r < .34 ? 'oro' : 'pignatta'; b.nata = this.t; b.viva = true; b.col = Math.floor(Math.random() * 5); return b; }
  bx(b) { return b.x + Math.sin(this.t * (this.variante ? 2.2 : 1.3) + b.i * 1.7) * .4; }
  aggiorna() { for (const b of this.bers) if (!b.viva && this.t - b.rotta > 2.4) this.nuova(b); }
  volo(o) {
    for (const q of this.soffi) if (Math.abs(o.x - q.x) < .95 && o.y < 5.5 && this.soffia(q)) o.vy = Math.min(9.5, o.vy + 1.15);
    for (const b of this.bers) { if (b.gr !== o.gr || !b.viva || this.t - b.nata < .3 || Math.hypot(this.bx(b) - o.x, b.y - o.y - .7) > 1.15) continue; b.viva = false; b.rotta = this.t; if (b.tipo === 'alveare') { o.vx *= .2; o.vy = Math.min(o.vy, 0); o.male = 1.4; this.premio(o, -2); } else { this.ev('scoppio'); this.premio(o, (b.tipo === 'oro' ? 3 : 1) * (o.doppio ? 2 : 1)); } }
  }
}
class Canestro extends Fionda { // rovine di notte: canestro fisso a destra, si parte dal muretto a sinistra o dal pavimento
  constructor(g) {
    super(g, [[-12.6, -8.3, 3], [-6.5, 4.4, 0], [9.6, 12.6, .3]], [[-3.2, 0], [-11.4, 3], [-.9, 0], [-9.2, 3], [-5.3, 0], [-10.3, 3]]); this.libere = true; this.dur = 50; this.tamburi = [{ x: 3.4, y: 0, verso: 1, spinta: 3.35 }, { x: 1.35, y: 0, verso: 1, spinta: 4.6 }];
    this.ceste = Array.from({ length: this.gruppi }, (_, gr) => ({ gr, x: 8.1, y: 5 })); this.noci = [];
    for (let gr = 0; gr < this.gruppi; gr++) for (let i = 0; i < (this.quanti(gr) > 3 ? 3 : 2); i++) { const n = { i: this.noci.length, gr, x: 0, y: 0, via: 0 }; this.posa(n); this.noci.push(n); }
  }
  posa(n) { n.x = caso(-6.5, 5.5); n.y = caso(2.2, 6.2); }
  aggiorna(dt) { for (const c of this.ceste) c.y = 5 + Math.sin(this.t * (this.variante ? 1.3 : .6)) * .55 * Math.min(1, this.t / 8); for (const n of this.noci) if (n.via > 0 && (n.via -= dt) <= 0) this.posa(n); }
  volo(o, y0, x0) {
    for (const n of this.noci) if (n.gr === o.gr && n.via <= 0 && !o.noce && Math.hypot(n.x - o.x, n.y - o.y - .7) < 1.1) { o.noce = true; n.via = 3; this.ev('noce'); }
    const c = this.ceste[o.gr], d = c.x - o.x; if (o.torna) return;
    if (x0 <= 9.75 && o.x > 9.75 && o.y > c.y - 1 && o.y < c.y + 3.3) { o.x = 9.75; o.vx *= -.45; this.ev('urto'); } // il tabellone
    if (o.y > c.y - .3 && o.y < c.y + 3.2 && Math.abs(d) < 2.6) o.vx += (d * 3.2 - o.vx) * Math.min(1, 3.4 / 60); // sopra il canestro una mano aiuta a centrarlo
    if (o.vy < 0 && y0 >= c.y - .05 && o.y < c.y && Math.abs(d) < 1.45) { this.premio(o, (o.noce ? 2 : 1) * (o.doppio ? 2 : 1)); this.ev('gol'); o.noce = false; o.vx *= .1; o.gas = 0; o.torna = .55; c.t = this.t; }
  }
}

// Passa l'alveare: chi lo tiene quando le api escono è fuori. Si vince restando per ultimi.
class Alveare extends Base {
  constructor(g) { super(g); this.R = 290 + g.length * 10; this.r = g.length > 6 ? 26 : 29; mesc(g).forEach((p, i) => { const a = i / g.length * TAU, o = new Omino(p, Math.cos(a) * this.R * .66, Math.sin(a) * this.R * .66, this.r); o.a = a + Math.PI; o.via = 999; o.scatto = 0; rotella(o); this.om.set(p.id, o); }); this.pausa = 1.2; this.porta = null; }
  leva(id, x, y) { leva(this.om.get(id), x, y); }
  esce(id) { const o = this.om.get(id); if (!o || !o.vivo || this.finito) return; o.vivo = false; o.via = this.t; if (this.porta === o) { this.porta = null; this.pausa = 1.3; } if (this.da === o) this.da = null; if (this.vivi().length <= 1) this.finito = true; }
  vivi() { return [...this.om.values()].filter(o => o.vivo); }
  affida() { const V = this.vivi(), n = V.length, q = V[Math.floor(Math.random() * n)]; this.durata = (n > 7 ? caso(5, 7) : n > 4 ? caso(8, 11) : n > 2 ? caso(11, 15) : caso(13, 18)) * (this.variante ? .75 : 1); this.f = 0; this.passa(q, null); }
  passa(o, da) { this.porta = o; this.da = da; this.tocco = this.t; this.ev('orecchio'); }
  passo(dt) {
    this.tempo(dt); for (const o of this.om.values()) if (!o.vivo) o.cade = (o.cade || 0) + dt; if (this.finito) return; const V = this.vivi();
    for (const o of V) { // la puzzetta è uno scatto in avanti, anche da fermi
      if (o.puzza) { o.puzza = false; o.scatto = .45; this.nubi.push({ x: o.x - Math.cos(o.a) * 30, y: o.y - Math.sin(o.a) * 30, r: 62, v: 0 }); this.ev('puzza', o.p); }
      const fermo = !o.tieni; o.scatto = Math.max(0, o.scatto - dt); if (o.scatto) o.tieni = true; o.muovi(dt, (o === this.porta ? 280 : 245) * (o.scatto ? 2.1 : o.passo || 1)); if (fermo) o.tieni = false; const d = Math.hypot(o.x, o.y), m = this.R - o.r; if (d > m) { o.x *= m / d; o.y *= m / d; } }
    if (this.porta && this.t - this.tocco > .35) { const p = this.porta, q = V.find(o => o !== p && !(o === this.da && this.t - this.tocco < 1) && Math.hypot(o.x - p.x, o.y - p.y) < o.r + p.r + 5); if (q) this.passa(q, p); }
    scontri(this, V, .8);
    if (!this.porta) { this.pausa -= dt; if (this.pausa <= 0) this.affida(); return; }
    this.f += dt; const giro = Math.max(.12, .7 * (1 - this.f / this.durata)); if (this.t - (this.ronza || 0) > giro) { this.ronza = this.t; this.ev('tic'); }
    if (this.f >= this.durata) { const p = this.porta; p.vivo = false; p.via = this.t; p.tieni = false; this.porta = null; this.pausa = 1.3; this.ev('scoppio'); if (V.length <= 2) this.finito = true; }
  }
  get furia() { return this.porta ? Math.min(1, this.f / this.durata) : 0; }
  chiave(o) { return o.vivo ? 9999 : Math.round(o.via * 60); }
}

// Bowling: uno alla volta, due tiri. La ghianda non è tonda e curva un po': una sola puzzetta, a sinistra o a destra, la corregge.
class Bowling extends Base {
  constructor(g) { super(g); g.forEach((p, i) => this.om.set(p.id, { p, i, x: 0, punti: [], tot: 0 })); this.ordine = mesc([...this.om.values()]); this.turni = g.length > 5 ? 2 : 3; this.turno = 0; this.apriTurno(); }
  get chi() { return this.ora && ['pronti', 'carica', 'rotola'].includes(this.fase) ? this.ora.p.id : null; }
  apriTurno() { this.turno++; this.k = -1; this.prossimo(); }
  prossimo() { this.k++; this.f = 0; if (this.k >= this.ordine.length) { this.ora = null; this.fase = 'classifica'; this.ordine.sort((a, b) => b.tot - a.tot); this.ev('ghianda'); return; } this.ora = this.ordine[this.k]; this.tiro = 0; this.birilli = []; for (let r = 0; r < 4; r++) for (let j = 0; j <= r; j++) { const x = (j - r / 2) * .98, z = -13 - r * .85; this.birilli.push({ x, z, x0: x, z0: z, vx: 0, vz: 0, giu: false, via: false, c: 0 }); } this.mira(); }
  mira() { this.fase = 'pronti'; this.f = 0; this.gas = 1; this.p = 0; this.ang = 0; this.soffio = 0; this.fine = 0; this.premuto = false; this.nubi = []; this.curva = caso(.25, .75) * (Math.random() < .5 ? -1 : 1) * (this.variante ? 1.5 : 1); this.palla = { x: 0, z: 0, vx: 0, vz: 0, canale: false }; }
  giu(id, lato) {
    if (this.finito || id !== this.chi) return;
    if (this.fase === 'pronti' && this.f > .25) { this.fase = 'carica'; this.f = 0; this.premuto = true; }
    else if (this.fase === 'rotola' && this.gas && (lato === 1 || lato === -1) && !this.palla.canale && this.palla.z > -12.6) { const b = this.palla; this.gas = 0; b.vx += lato * 1.55; this.soffio = lato; this.ev('puzza', this.ora.p); this.nubi.push({ x: b.x - lato * .7, y: .35, z: b.z, r: .8, v: 0 }); }
  }
  su(id) { if (id === this.chi && this.fase === 'carica' && this.premuto) this.tira(); }
  tira() { const v = 8 + 6 * this.p; this.premuto = false; this.fase = 'rotola'; this.f = 0; this.palla.vx = Math.sin(this.ang) * v; this.palla.vz = -Math.cos(this.ang) * v; this.ev('noce'); }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.f += dt; const b = this.palla;
    if (this.fase === 'classifica') { if (this.f > 3) { if (this.turno >= this.turni) this.finito = true; else this.apriTurno(); } return; }
    if (this.fase === 'pronti') { this.ang = .19 * Math.sin(this.f * (this.variante ? 2.7 : 1.9)); if (this.f >= 7) { this.tiro = 1; this.conta(); } return; }
    if (this.fase === 'carica') { this.p = .5 - .5 * Math.cos(this.f * 3.4); if (this.f >= 4) this.tira(); return; }
    if (this.fase === 'conta') { if (this.f > (this.g.length > 5 ? 1.15 : 1.5)) { if (this.chiuso) this.prossimo(); else { for (const q of this.birilli) if (q.giu) q.via = true; else Object.assign(q, { x: q.x0, z: q.z0, vx: 0, vz: 0 }); this.tiro = 1; this.mira(); } } return; }
    for (let s = 0; s < 2; s++) this.fisica(dt / 2);
    if (b.z < -17.6 || this.f > 6) { this.fine += dt; if (this.fine > .55) this.conta(); }
  }
  fisica(dt) {
    const b = this.palla, P = this.birilli.filter(q => !q.via); if (b.z > -17.8) { if (!b.canale) b.vx += this.curva * dt; b.x += b.vx * dt; b.z += b.vz * dt; if (!b.canale && Math.abs(b.x) > 2.2) { b.canale = true; b.x = Math.sign(b.x) * 2.55; b.vx = 0; this.ev('beffa'); } }
    const urta = (a, q, R, ma, mb) => { let dx = q.x - a.x, dz = q.z - a.z; const d = Math.hypot(dx, dz) || .001; if (d >= R) return false; dx /= d; dz /= d; const s = R - d, k = ma + mb; a.x -= dx * s * mb / k; a.z -= dz * s * mb / k; q.x += dx * s * ma / k; q.z += dz * s * ma / k; const rel = (a.vx - q.vx) * dx + (a.vz - q.vz) * dz; if (rel > 0) { const J = 1.5 * rel * ma * mb / k; a.vx -= J * dx / ma; a.vz -= J * dz / ma; q.vx += J * dx / mb; q.vz += J * dz / mb; } return rel > .4; };
    if (!b.canale) for (const q of P) if (urta(b, q, .7, 3.2, 1)) this.ev('calcio');
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) urta(P[i], P[j], .54, 1, 1);
    const f = Math.exp(-3 * dt); for (const q of P) { q.vx *= f; q.vz *= f; q.x += q.vx * dt; q.z += q.vz * dt; if (!q.giu && Math.hypot(q.x - q.x0, q.z - q.z0) > .1) q.giu = true; if (q.giu) q.c += dt; }
  }
  conta() { const n = this.birilli.filter(q => q.giu).length, o = this.ora; this.presi = n; this.esito = n === 10 ? this.tiro ? 'SPARE!' : 'STRIKE!' : ''; this.chiuso = n === 10 || this.tiro === 1; this.fase = 'conta'; this.f = 0; if (this.chiuso) { this.valore = n === 10 ? this.tiro ? 15 : 20 : n; o.punti.push(this.valore); o.tot += this.valore; } this.ev(n === 10 ? 'gol' : n ? 'ghianda' : 'beffa'); }
  chiave(o) { return o.tot; }
}

// Corsa sul nastro: si salta e si raccoglie. Chi inciampa ruzzola per un secondo senza prendere ghiande, poi riparte. Arrivano tutti al traguardo.
class Cardio extends Base {
  constructor(g) {
    super(g); this.dur = 48; this.meta = 0; this.S = 0; this.cose = []; let d = 15, u = 0; const met = (t, dd, y) => this.cose.push({ t, d: d + dd, y, i: this.cose.length });
    // Tre figure, sempre leggibili: ostacolo basso, ostacolo alto (doppio salto), ghiande a terra.
    while (d < 480) { const k = d < 40 ? 0 : [0, 1, 0, 2][Math.floor(Math.random() * 4)], f = k === 1 && u === 1 ? 0 : k; u = f; if (f === 0) { met('basso', 0, 0); met('ghianda', -.6, 2.15); met('ghianda', .6, 2.15); } if (f === 1) { met('alto', 0, 0); met('ghianda', -.6, 3.75); met('ghianda', .6, 3.75); } for (const e of f === 2 ? [0, 1.3, 2.6, 3.9] : [5.6, 6.9]) met('ghianda', e, .65); d += caso(12, 14.5); }
    g.forEach((p, i) => { const o = { p, i, x: 0, y: 0, vy: 0, salti: 0, pts: 0, male: 0, scudo: 0, vivo: true, fatte: new Set(), delta: 0, esito: 0 }; o.giu = () => { if (!o.male && o.salti < 2) { o.vy = o.salti ? 9 : 9.6; o.salti++; this.ev('passo'); } }; o.su = () => {}; this.om.set(p.id, o); });
  }
  get vel() { return (this.variante ? 8.4 : 6.4) + this.t * .055; }
  passo(dt) {
    if (this.finito) return; if (!this.meta) { this.meta = this.vel * this.dur + .0275 * this.dur * this.dur; this.cose = this.cose.filter(q => q.d < this.meta - 1.5); }
    this.tempo(dt); this.dur -= dt; this.S += this.vel * dt; const O = [...this.om.values()];
    for (const o of O) {
      o.male = Math.max(0, o.male - dt); o.scudo = Math.max(0, o.scudo - dt); o.x = clamp(o.x + (o.male ? -1.6 : .6) * dt, -3.2, 0); o.vy -= 25 * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.vy = 0; o.salti = 0; }
      for (const q of this.cose) { const x = q.d - this.S; if (Math.abs(x - o.x) > .8 || o.fatte.has(q)) continue; if (q.t === 'ghianda') { if (o.male) o.fatte.add(q); else if (Math.abs(o.y + .7 - q.y) < 1.05) { o.fatte.add(q); o.pts++; o.delta = 1; o.esito++; if (this.t - (this.suono || 0) > .1) { this.suono = this.t; this.ev('ghianda'); } } } else if (!o.scudo && Math.abs(x - o.x) < .6 && o.y < (q.t === 'alto' ? 1.75 : .7)) { o.fatte.add(q); o.male = 1; o.scudo = 1.5; o.delta = -1; o.esito++; this.ev('urto'); } }
      if (!o.arrivo && this.S + o.x >= this.meta) { o.arrivo = this.t; if (!this.primo) { this.primo = this.t; this.ev('gol'); } }
    }
    if (O.every(o => this.t - o.arrivo > 1.8)) this.finito = true;
  }
  chiave(o) { return o.pts; }
}

// Slalom: la corrente porta ghiande (+2) e coccodrilli (-1). Tieni per andare a destra, lascia per andare a sinistra.
class Slalom extends Base {
  constructor(g) {
    super(g); this.dur = 36; this.S = 0; this.cose = []; let d = 9, l = 1, uguali = 0; while (d < 330) { const cambia = uguali > 1 || Math.random() < .55; if (cambia) { l = -l; uguali = 0; } else uguali++; this.cose.push({ t: 'ghianda', d, l, i: this.cose.length }); if (Math.random() < .62) this.cose.push({ t: 'cocco', d, l: -l, i: this.cose.length }); d += cambia ? 6 : 4.6; }
    g.forEach((p, i) => { const o = { p, i, x: 0, dir: 0, tieni: false, pts: 0, male: 0, bene: 0, fatte: new Set(), delta: 0, esito: 0 }; o.giu = () => { o.tieni = true; }; o.su = () => { o.tieni = false; }; this.om.set(p.id, o); });
  }
  get vel() { return (this.variante ? 7 : 5.2) + this.t * .03; }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur -= dt; this.S += this.vel * dt;
    for (const o of this.om.values()) {
      o.male = Math.max(0, o.male - dt); o.bene = Math.max(0, o.bene - dt); o.dir = clamp(o.dir + (o.tieni ? 1 : -1) * (this.variante ? 3.6 : 2.9) * dt, -1, 1); o.x = o.dir;
      for (const q of this.cose) { const z = q.d - this.S; if (z > 1) break; if (z < -.7 || o.fatte.has(q) || Math.abs(z) > .6 || Math.abs(o.dir - q.l * .85) > .55) continue; o.fatte.add(q); const n = q.t === 'ghianda' ? 2 : -1; o.pts = Math.max(0, o.pts + n); o.delta = n; o.esito++; if (n > 0) o.bene = .35; else o.male = .6; this.ev(n > 0 ? 'ghianda' : 'urto'); }
    }
    if (this.dur <= 0) this.finito = true;
  }
  chiave(o) { return o.pts; }
}

// Miniera: carrelli sui binari in discesa, massimo quattro riquadri per turno. Vince il tempo migliore.
class Miniera extends Base {
  constructor(g, percorso) {
    super(g); this.L = 460; this.dur = 70;
    // Il tracciato è in sola lettura. Ciascun pilota conserva le proprie raccolte in fatte.
    this.cose = percorso || [];
    let d = 34, u = false; while (!percorso && d < this.L - 16) { const alto = !u && d > 80 && Math.random() < .36; u = alto; this.cose.push({ t: alto ? 'alto' : 'basso', d, i: this.cose.length, forma: Math.floor(Math.random() * 3) }); for (const e of [-.8, .8]) this.cose.push({ t: 'ghianda', d: d + e, y: alto ? 3.1 : 1.9, i: this.cose.length }); if (Math.random() < .6) for (const e of [8, 9.8, 11.6]) this.cose.push({ t: 'ghianda', d: d + e, y: .7, i: this.cose.length }); d += caso(23, 28); }
    g.forEach((p, i) => { const o = { p, i, x: 0, S: 0, v: 6, y: 0, vy: 0, salti: 0, male: 0, gh: 0, arrivo: 0, fatte: new Set(), delta: 0, esito: 0 }; o.giu = () => { if (o.arrivo || o.salti > 1) return; o.vy = o.salti ? 8.6 : 9.4; o.salti++; this.ev('passo'); }; o.su = () => {}; this.om.set(p.id, o); });
  }
  static h(d) { return -d * .2 + 2.6 * Math.sin(d / 15) + 1.1 * Math.sin(d / 6.7 + 1); }
  static c(d) { return 5.5 * Math.sin(d / 41) + 2.2 * Math.sin(d / 19 + 2); }
  passo(dt) {
    if (this.finito) return; this.tempo(dt); this.dur -= dt; const O = [...this.om.values()];
    for (const o of O) {
      if (o.arrivo) { o.v *= Math.exp(-2 * dt); o.S += o.v * dt; continue; }
      const pen = (Miniera.h(o.S + 1) - Miniera.h(o.S - 1)) / 2, meta = (this.variante ? 15 : 12.2) - pen * 7; o.v += (meta - o.v) * Math.min(1, dt * (o.v > meta ? .5 : 1.5)); o.S += o.v * dt; o.x = o.S; o.male = Math.max(0, o.male - dt);
      o.vy -= 25 * dt; o.y += o.vy * dt; if (o.y <= 0) { if (o.vy < -6) this.ev('calcio'); o.y = 0; o.vy = 0; o.salti = 0; }
      for (const q of this.cose) { const x = q.d - o.S; if (x > 1.2) break; if (x < -1.2 || o.fatte.has(q)) continue; if (q.t === 'ghianda') { if (Math.abs(o.y + .8 - q.y) < 1.15) { o.fatte.add(q); o.gh++; o.v = Math.min(meta + 3.5, o.v + 1.1); o.delta = 1; o.esito++; this.ev('ghianda'); } } else if (Math.abs(x) < .8 && o.y < (q.t === 'alto' ? 1.7 : .65)) { o.fatte.add(q); o.v *= .3; o.male = .9; o.delta = -1; o.esito++; this.ev('scoppio'); } }
      if (o.S >= this.L) { o.arrivo = this.t; this.primo = this.primo || this.t; this.ev('gol'); }
    }
    if (O.every(o => o.arrivo) || this.dur <= 0 || (this.primo && this.t - this.primo > 12)) { this.chiudi = (this.chiudi || 0) + dt; if (this.chiudi > 1.2) this.finito = true; }
  }
  posto(o) { return 1 + [...this.om.values()].filter(q => q !== o && this.val(q) > this.val(o)).length; }
  val(o) { return o.arrivo ? 1e5 - o.arrivo : o.S; }
  chiave(o) { return this.val(o); }
}

// Bersaglio gigante a destra: ci si lancia, ci si aggrappa ai pioli, si sfruttano soffi e tamburo. Conta quanto si finisce vicino al centro.
const RAGGI = [[1.15, 5], [2.6, 3], [4.2, 1]], PRESA = 1.75;
class Centra extends Fionda {
  constructor(g) {
    super(g, [[-12.6, -5.1, 0], [2, 7.2, 0]], [-6.1, -8.7, -11.3, -7.4, -10, -12.1].map(x => [x, 0])); this.tamburi = [{ x: 3.1, y: 0, verso: 1, spinta: 4.5 }];
    this.pioli = []; for (let gr = 0; gr < this.gruppi; gr++) [[-9.4, 6.5], [-4.6, 4.7], [-1.8, 7], [.5, 3.9], [2.2, 7.9]].forEach(([x, y], i) => this.pioli.push({ i, gr, x0: x, y0: y, x, y, chi: null }));
    this.soffi = [{ x: 6.6, y: .4, dx: -.36, dy: .933, l: 4.6, f: 2.4 }]; this.mira = { x: 10.4, y: 5.2 };
    // In volo il tocco vicino a un piolo libero ci si aggrappa; altrove è la puzzetta. Poi si mira da capo con un tocco nuovo.
    for (const o of this.om.values()) { const giu = o.giu; o.giu = () => { const q = this.vicino(o); q ? this.afferra(o, q) : giu(); }; }
  }
  vicino(o) { if (o.st !== 'vola' || o.torna) return null; let m = null, d = PRESA; for (const q of this.pioli) { const e = Math.hypot(q.x - o.x, q.y - o.y - 1.1); if (q.gr === o.gr && !q.chi && !(o.piolo === q && this.t - o.lascia < .7) && e < d) { m = q; d = e; } } return m; }
  afferra(o, q) { q.chi = o; o.piolo = q; o.appeso = 6; o.st = 'mira'; o.vx = o.vy = 0; o.gas = 0; o.a = q.x < this.mira.x ? 1 : 2; o.va = 1; this.ev('noce'); }
  soffia(q) { return (this.t + q.f) % 4.8 < 3; }
  aggiorna(dt) {
    const k = this.variante ? 1.5 : 1; this.mira.y = 5.2 + Math.sin(this.t * .7 * k) * .9 * Math.min(1, this.t / 8);
    for (const q of this.pioli) { q.x = q.x0 + Math.sin(this.t * .8 * k + q.i * 2) * .35; q.y = q.y0 + Math.sin(this.t * .6 * k + q.i * 1.7) * .4; const o = q.chi; if (!o) continue; if (o.piolo !== q || o.st === 'vola') { q.chi = null; o.lascia = this.t; continue; } { const k = Math.min(1, dt * 16); o.x += (q.x - o.x) * k; o.y += (q.y - 1.35 - o.y) * k; } if ((o.appeso -= dt) <= 0) { q.chi = null; o.st = 'vola'; o.vx = 0; o.vy = -1; o.gas = 1; o.lascia = this.t; } }
    for (const o of this.om.values()) if (o.st === 'preso') { o.y = this.mira.y + o.dy - .75; if ((o.resta -= dt) <= 0) { o.piolo = null; this.ritorna(o); } }
  }
  volo(o, y0, x0) {
    for (const q of this.soffi) if (this.soffia(q)) { const a = o.x - q.x, b = o.y + .7 - q.y, l = a * q.dx + b * q.dy; if (l > 0 && l < q.l && Math.abs(a * q.dy - b * q.dx) < .95) { o.vx += q.dx * .85; o.vy += q.dy * (q.dy > 0 ? .95 : .5); const v = Math.hypot(o.vx, o.vy); if (v > 15) { o.vx *= 15 / v; o.vy *= 15 / v; } } }
    // il bersaglio guarda gli scoiattoli: ci si pianta arrivando da sinistra, conta la distanza dal centro in altezza
    const m = this.mira, dy = o.y + .75 - m.y, d = Math.abs(dy);
    if (d < RAGGI[2][0] && x0 <= m.x && o.x > m.x) { const n = RAGGI.find(q => d < q[0])[1]; this.premio(o, n * (o.doppio ? 2 : 1)); if (n === 5) this.ev('gol'); o.st = 'preso'; o.resta = .95; o.dy = dy; o.x = m.x - .1; o.doppio = 0; o.valore = n; o.vx = o.vy = 0; o.piolo = null; o.torna = 0; return; }
    if (d < RAGGI[2][0] && x0 > m.x && o.x <= m.x) { o.x = m.x + .05; o.vx = Math.abs(o.vx) * .3; }
  }
  esce(id) { const o = this.om.get(id); if (o && o.piolo) { o.piolo.chi = null; o.piolo = null; } }
}
const NUOVI = {
  banda: { nome: 'La banda del bosco', C: Banda, ritmo: true, regola: 'Batti il tamburo quando arriva la ghianda. Attento alle api!', comandi: ['Ghianda: un tocco. Doppia: due tocchi veloci. Lunga: tieni premuto', 'Dieci giuste di fila: punti doppi. Nel finale valgono il doppio per tutti'], tasto: ['Batti', 'Un tocco sul tamburo'] },
  eco: { nome: 'Ripeti il ritmo', C: Eco, ritmo: true, regola: 'Ascolta il gufo e ripeti il suo ritmo tutti insieme.', comandi: ['Prima ascolta, poi batti gli stessi colpi al momento giusto', 'Nei primi due i colpi restano segnati sulla TV. Tutto giusto: 3 punti in più'], tasto: ['Batti', 'Ripeti il ritmo del gufo'] },
  tamburo: { nome: 'L’ultimo tamburo', C: UltimoTamburo, ritmo: true, regola: 'Batti a tempo, piano piano si accelera. Vince l’ultimo che resta!', comandi: ['Un tocco quando il colpo verde entra nel cerchio', 'Colpo rosso: non toccare! Hai tre vite'], tasto: ['Batti', 'Quando il verde entra nel cerchio'] },
  bowling: { nome: 'Bowling', C: Bowling, turni: true, regola: 'Butta giù i funghi. Spare vale 15, strike 20.', comandi: ['Tieni premuto quando la freccia è giusta, lascia per tirare', 'Mentre rotola hai una puzzetta: tasto sinistra o destra'], tasto: ['Mira', 'Tieni premuto quando la freccia è giusta'] },
  ruba: { nome: 'Ruba la ghianda d’oro', C: Ruba, regola: 'Tieni la ghianda d’oro più a lungo di tutti.', comandi: ['Corri da solo. Tocca per saltare, tocca ancora per il doppio salto', 'Chi si scontra torna indietro. Vai addosso a chi ha la ghianda per rubarla'], tasto: ['Salta', 'Due tocchi: doppio salto'] },
  pignatte: { nome: 'Rompi le pignatte', C: Pignatte, regola: 'Rompi più pignatte che puoi. Quella d’oro vale 3, l’alveare toglie 2.', comandi: ['Tieni premuto quando la freccia è giusta, lascia per lanciarti', 'In volo tocca per la puzzetta. Tamburo: punti doppi per 3 secondi. Occhio al ruscello!'], tasto: ['Mira', 'Tieni premuto quando la freccia è giusta'] },
  canestro: { nome: 'Scoiattocanestro', C: Canestro, regola: 'Lanciati nel canestro dall’alto.', comandi: ['Tieni premuto quando la freccia è giusta, lascia per lanciarti', 'In volo ogni tocco è una puzzetta. I tamburi ti lanciano verso il canestro e raddoppiano'], tasto: ['Mira', 'Tieni premuto quando la freccia è giusta'] },
  alveare: { nome: 'Passa l’alveare', C: Alveare, leva: true, regola: 'Non farti trovare con l’alveare in mano quando escono le api!', comandi: ['Muovi la rotella per correre. L’alveare passa da solo appena tocchi qualcuno', 'Tasto Puzzetta: uno scatto per scappare o raggiungere gli altri'] },
  cardio: { nome: 'Cardioscoiattolo', C: Cardio, regola: 'Raccogli ghiande senza inciampare. Vince chi arriva al traguardo con più ghiande.', comandi: ['Tocca per saltare, tocca ancora per il doppio salto', 'Ostacolo basso: un salto. Ostacolo alto: doppio salto'], tasto: ['Salta', 'Due tocchi: doppio salto'] },
  miniera: { nome: 'Miniera dorata', C: Miniera, gruppo: 4, regola: 'Fino a 4 carrelli per turno. Vince chi completa la discesa nel minor tempo.', comandi: ['Un tocco salta gli ostacoli bassi, due tocchi quelli alti', 'Le ghiande danno velocità, gli urti la tolgono'], tasto: ['Salta', 'Due tocchi: doppio salto'] },
  slalom: { nome: 'Slalom sul fiume', C: Slalom, regola: 'Prendi le ghiande (+2) ed evita i coccodrilli (−1).', comandi: ['Tieni premuto per andare a destra', 'Lascia per andare a sinistra'], tasto: ['Destra', 'Lascia per andare a sinistra'] },
  centra: { nome: 'Centrascoiattolo', C: Centra, regola: 'Vola più vicino che puoi al centro del bersaglio: 5, 3 o 1 punto.', comandi: ['Tieni premuto quando la freccia è giusta, lascia per lanciarti. In volo: una puzzetta', 'Vicino a un piolo tocca per aggrapparti, poi riprendi la mira. Il tamburo raddoppia'], tasto: ['Mira', 'Tieni premuto quando la freccia è giusta'] },
};
function comandoNuovi(id, G, pid, o, hint) {
  if (id === 'banda') return o.lungo ? hint('Tieni!', 'Rullo: non lasciare', 'via') : hint('Batti', G.finale ? 'Finale: tutto vale doppio!' : o.fila >= 10 ? 'Punti doppi!' : 'Doppia: due tocchi · Ape: fermo', 'via');
  if (id === 'eco') return G.fase === 'ascolta' ? hint('Ascolta', 'Il gufo sta suonando', 'attesa') : G.fase === 'fine' ? hint(o.tutto ? 'Perfetto!' : '+' + o.punti, 'Turno ' + (G.turno + 1) + ' di 5', 'attesa') : hint('Batti', G.fase === 'pronti' ? 'Preparati…' : G.aiuto ? 'Segui i cerchi sulla TV' : 'Ripeti a memoria!', 'via');
  if (id === 'tamburo') return o.vivo ? hint('Batti', 'Vite: ' + '♥'.repeat(o.vite), 'via') : hint('Fuori', 'Guarda la TV', 'attesa');
  if (id === 'bowling') { if (G.chi !== pid) return hint(G.ora ? 'Tira ' + G.ora.p.nome : 'Classifica', 'Guarda lo schermo', 'attesa'); if (G.fase === 'carica') return hint('Lascia!', 'Più tieni, più cambia la forza', 'via'); if (G.fase === 'pronti') return hint('Mira', (G.tiro ? 'Secondo tiro' : 'Primo tiro') + ' · Tieni premuto quando la freccia è giusta'); return G.gas && !G.palla.canale && G.palla.z > -12.6 ? { ...hint('Puzzetta!', 'Una sola: scegli da che parte spingere la ghianda', 'via'), doppio: true } : hint('Rotola…', 'Guarda la TV', 'attesa'); }
  if (id === 'ruba') return o.fermo ? hint('Rubata!', 'Riprenditela', 'attesa') : o.oro >= 0 ? hint('Scappa!', 'Hai la ghianda d’oro · Tocca per saltare', 'via') : hint('Salta', 'Vai addosso a chi ha la ghianda d’oro');
  if (id === 'alveare') return !o.vivo ? hint('Punto!', 'Le api ti hanno preso. Guarda la TV', 'attesa') : { ...hint(o.scatto ? 'Scatto!' : 'Puzzetta', G.porta === o ? 'Hai l’alveare! Tocca qualcuno' : o.aria < 1 ? 'Scatto in ricarica…' : 'Scappa! La puzzetta è uno scatto', o.aria < 1 ? 'attesa' : 'via'), leva: true };
  if (id === 'slalom') return hint(o.tieni ? 'Destra' : 'Sinistra', o.tieni ? 'Lascia per andare a sinistra' : 'Tieni premuto per andare a destra', o.male ? 'stop' : '');
  if (id === 'miniera') return o.arrivo ? hint('Arrivato!', G.posto(o) + '° posto', 'attesa') : hint('Salta', G.posto(o) + '° posto · Due tocchi: doppio salto', o.male ? 'stop' : '');
  if (id === 'cardio') return o.arrivo ? hint('Arrivato!', Math.round(o.pts) + ' ghiande', 'attesa') : o.male ? hint('Ruzzolone!', 'Un attimo e riparti', 'attesa') : hint('Salta', 'Due tocchi: doppio salto');
  if (id === 'centra') return o.st === 'preso' ? hint('+' + o.delta, o.valore === 5 ? 'Centro perfetto!' : 'Si riparte…', 'attesa') : o.st === 'carica' ? hint('Lascia!', 'Più tieni, più voli lontano', 'via') : o.st === 'mira' ? hint('Mira', o.piolo ? 'Sei sul piolo: riprendi la mira e riparti' : 'Tieni premuto quando la freccia è giusta', o.male ? 'attesa' : '') : G.vicino(o) ? hint('Aggrappati!', 'Tocca adesso per prendere il piolo', 'via') : hint(o.gas ? 'Puzzetta!' : 'In volo', o.gas ? 'Una sola, per risalire' : 'Guarda la TV', o.gas ? 'via' : 'attesa');
  return o.st === 'carica' ? hint('Lascia!', 'Vola!', 'via') : o.st === 'vola' ? o.gas ? hint('Puzzetta!', G.libere ? 'Tocca quante volte vuoi' : 'Un tocco per risalire', 'via') : hint('In volo', 'Aspetta di atterrare', 'attesa') : o.male ? hint('Ahi!', 'Le api ti hanno punto', 'attesa') : hint('Mira', 'Tieni premuto quando la freccia è giusta');
}

const GIOCHI = {
  lancio:{nome:'Lancio dello scoiattolo',C:Lancio,turni:true,regola:'Due lanci a testa. Hai 4 puzzette per volo, sempre più deboli. Rimbalza sui funghi, quello d’oro fa un super salto. Ogni ghianda vale 1 metro in più.',comandi:['Tieni premuto e lascia nel verde','Tocca in discesa per risalire. I funghi non ricaricano le spinte.'],tasto:['Carica','Lascia nel verde, poi tocca per riprendere quota.']},
  calcio: { nome: 'Calcio', squadre: true, max: 10, pari: true, leva: true, C: Calcio, regola: 'Spingi la ghianda nella porta degli altri!', comandi: ['Muovi la rotella per correre', 'Tasto Puzzetta: tira la ghianda lontano, dove stai puntando'] },
  tronco: { nome: 'Giù dal tronco', C: Tronco, leva: true, regola: 'Butta giù gli altri a colpi di puzzetta. Da solo non cadi, ma il tronco si restringe!', comandi: ['Muovi la rotella per correre', 'Tasto Puzzetta: spinge via chi ti sta vicino'] },
  volley:{nome:'Volley',C:Volley,squadre:true,max:10,pari:true,leva:true,regola:'Fai cadere la ghianda nel campo degli altri!',comandi:['Corri nel cerchio: cambia posto a ogni colpo. Puzzetta quando diventa verde','La rotella sceglie da che parte tirare. Due puzzette veloci: va più forte']},
  orso: { nome: 'Non svegliare l’orso', C: Orso, regola: 'Arriva al traguardo senza farti vedere.', comandi: ['Tieni premuto: cammini', 'Lascia appena apre gli occhi, o scappi indietro'] },
};
Object.assign(GIOCHI, NUOVI);
for(const [id,[nome,regola,a,b,testo]] of Object.entries(prove)){
 GIOCHI[id]={nome,regola,comandi:[a,b],tasto:[testo,a+' · '+b],C:class extends Piste{constructor(g){super(g,id)}}};
}
GIOCHI.memoria.C=Lucciole;
// Più di 6 (5 nella ghianda d'oro): due turni a tutto schermo. Bowling da 6 e lancio da 7: due partite insieme.
for(const id of ['alveare','pesca','forno','memoria','banda','eco','tamburo','raccolta','lampi','orso','centra','pignatte','canestro','razzo','sprint','mira','equilibrio'])GIOCHI[id].gruppo=6;
GIOCHI.ruba.gruppo=5;GIOCHI.bowling.coppia=5;GIOCHI.lancio.coppia=6;GIOCHI.alveare.perPosto=GIOCHI.tamburo.perPosto=true;
function squadre(g) { const m = mesc(g), k = Math.ceil(m.length / 2); return Math.random() < .5 ? [m.slice(0, k), m.slice(k)] : [m.slice(k), m.slice(0, k)]; }
// Ghiande: primo terzo 3, secondo 2, ultimo 1. A squadre e in due: chi vince 3, chi perde 1, pari 2.
// Ghiande per posto, da 2 a 10 giocatori. Chi è pari prende le stesse. A squadre: 3 a chi vince, 1 a chi perde. Tutti pari: 2 a testa.
const PUNTI = { 1: [4], 2: [4, 3], 3: [4, 3, 2], 4: [4, 3, 2, 1], 5: [4, 3, 2, 1, 0], 6: [4, 3, 2, 1, 1, 0], 7: [4, 3, 2, 2, 1, 1, 0], 8: [4, 3, 3, 2, 2, 1, 1, 0], 9: [4, 3, 3, 2, 2, 1, 1, 0, 0], 10: [4, 3, 3, 2, 2, 1, 1, 1, 0, 0] };
function ghiande(gruppi, aSquadre) { const n = Math.min(10, gruppi.reduce((s, g) => s + g.length, 0)), r = {}; gruppi.forEach((g, k) => g.forEach(id => { r[id] = gruppi.length === 1 ? 2 : aSquadre ? (k ? 1 : 3) : PUNTI[n][k] || 0; })); return r; }
// ---- Quando si è in tanti
// Turni: gruppi successivi e una classifica sola. Coppia: due partite nello stesso momento.
class Tanti {
  constructor(campi) { this.campi = campi; this.t = 0; this.eventi = []; this.finito = false; this.om = new Map(campi.flatMap(q => [...q.om])); if (campi[0].leva) this.leva = (id, x, y) => { const q = this.di(id); if (q) q.leva(id, x, y); }; }
  suo(id) { return this.campi.find(q => q.om.has(id)); }
  giu(id, lato) { const q = this.di(id); if (q) q.giu(id, lato); }
  su(id) { const q = this.di(id); if (q) q.su(id); }
  esce(id) { const q = this.suo(id); if (q && q.esce) q.esce(id); }
  metti(id) { const q = this.suo(id); if (q) this.campi.sort((a, b) => (b === q) - (a === q)); }
  classifica() {
    if (!this.perPosto) return pos([...this.om.values()], o => this.suo(o.p.id).chiave(o));
    const R = []; for (const q of this.campi) q.classifica().forEach((ids, i) => { R[i] = [...(R[i] || []), ...ids]; }); return R; // chi resta ultimo nel suo turno vale come l'altro vincitore
  }
}
class Turni extends Tanti {
  constructor(campi, perPosto) { super(campi); this.perPosto = perPosto; this.n = 0; this.stato = 'presenta'; this.f = 1.6; }
  get campo() { return this.campi[this.n]; }
  di(id) { return this.stato === 'gioca' && this.campo.om.has(id) ? this.campo : null; }
  parti() { return this.stato === 'gioca' ? [this.campo] : []; }
  passo(dt) {
    if (this.finito) return; this.t += dt; const f0 = this.f; this.f += dt;
    if (this.stato === 'presenta') { if (Math.floor(f0) !== Math.floor(this.f) && this.f < 4) this.eventi.push(['tic']); if (this.f >= 4) { this.stato = 'gioca'; this.eventi.push(['via']); } return; }
    if (this.stato === 'fine') { if (this.f > 2.4) { this.n++; this.stato = 'presenta'; this.f = 0; } return; }
    this.campo.passo(dt); this.eventi.push(...this.campo.eventi.splice(0));
    if (this.campo.finito) { if (this.n === this.campi.length - 1) this.finito = true; else { this.stato = 'fine'; this.f = 0; this.eventi.push(['fischio']); } }
  }
}
class Coppia extends Tanti {
  constructor(campi) { super(campi); this.coppia = true; }
  di(id) { return this.suo(id); }
  get chi() { return this.campi.map(q => q.chi).join(); }
  parti() { return this.campi.filter(q => !q.finito); }
  passo(dt) { if (this.finito) return; this.t += dt; for (const q of this.parti()) { q.passo(dt); this.eventi.push(...q.eventi.splice(0)); } if (this.campi.every(q => q.finito)) this.finito = true; }
}
function disponibili(n,lista=Object.keys(GIOCHI)){
  return lista.filter(id=>Object.hasOwn(GIOCHI,id)&&n<=(GIOCHI[id].max||10)&&!(GIOCHI[id].pari&&n%2));
}
function selezione(n,lista){
  const validi=disponibili(n,lista);
  return validi.length?validi:disponibili(n);
}
// Le sfide: la durata viene da sola, in base a quante prove si fanno e a quanti siete.
const MAX_SCELTI = 15, SFIDE = {
  tabellone: { nome: 'Gioco da tavolo', testo: 'Come il gioco dell’oca: una casella per ogni ghianda vinta. Chi arriva alla ghianda d’oro vince.', prove: 8 },
  scelta: { nome: 'Personalizzata', testo: 'Scegli tu i giochi, fino a 15.', prove: 0 },
  sprint: { nome: 'Sprint', testo: '6 giochi a sorpresa, uno dietro l’altro.', prove: 6 },
  maratona: { nome: 'Maratona', testo: '12 giochi a sorpresa per una serata intera.', prove: 12 },
};
function minuti(modo, n, scelti) { const k = modo === 'tabellone' ? Math.min(8, 4 + n * .8) : SFIDE[modo].prove || scelti; return k ? Math.max(2, Math.round(k * (1.15 + n * .05 + (n > 6 ? .6 : 0)))) : 0; }
// Posto di ognuno: 1 oro, 2 argento, 3 bronzo. Chi è pari ha la stessa ghianda.
const posti = gruppi => { const r = {}; gruppi.forEach((g, i) => g.forEach(id => { r[id] = i + 1; })); return r; };
// Un unico vocabolario per il telefono, la prova in solitaria e i segnali sulla TV.
function comando(id,G,pid){
 if(G.campi){
   const q=G.di(pid),o=G.om.get(pid),fermo=(testo,sub)=>({testo,sub,stato:'attesa',esito:o?.esito||0,delta:o?.delta||0});
   if(!o||G.finito)return fermo('Fine','Guarda lo schermo');
   if(q)return q.finito?fermo('Fine','L’altra partita sta finendo'):comando(id,q,pid);
   const i=G.campi.indexOf(G.suo(pid));
   return i<G.n||i===G.n&&G.stato==='fine'?fermo('Fatto!',G.campi.length>2?'Attendi la classifica finale':'Ora gioca l’altro gruppo'):i===G.n?fermo('Preparati!','Tocca al tuo gruppo'):fermo('Aspetta','Giochi nel turno '+(i+1));
 }
 const o=G.om.get(pid),f=G.phase,t=GIOCHI[id];
 const hint=(testo,sub,stato='')=>({testo,sub,stato,esito:o?.esito||0,delta:o?.delta||0});
 if(!o||G.finito)return hint('Fine','Guarda lo schermo','attesa');
 if(id==='lancio'){
   if(G.chi!==pid)return hint(G.ora?'Vola '+G.ora.p.nome:'Classifica','Guarda lo schermo','attesa');
   if(G.fase==='vola'&&G.v.rotola)return hint('Rotola…','Se tocchi un fungo riparti!','attesa');
   if(G.fase==='vola'){
     if(!G.rimaste)return hint('Finite!', '0 su 4 · Ora puoi rimbalzare sui funghi','attesa');
     return hint('Puzzetta!',G.rimaste+' su 4 · Spinta al '+Math.round(G.potenza*100)+'%','via');
   }
   if(G.fase==='carica')return G.v.p>.85?hint('Lascia!','Ora sei nel verde','via'):hint('Carica…','Lascia nel verde');
   return hint('Carica','Tieni premuto e lascia nel verde');
 }
 if(NUOVI[id])return comandoNuovi(id,G,pid,o,hint);
 if(id==='volley'){
   const b=o.ultima,due=b&&b.viva&&b.da===o&&!o.doppia&&G.t-o.quando<DOPPIA,mia=G.palle.filter(b=>b.viva&&(b.tx<0)===(o.s===0)&&G.vicina(o,b)),ora=mia.some(b=>G.pronta(b));
   return {...(due?hint('Ancora!','Seconda puzzetta: va più veloce','via'):hint('Puzzetta',ora?'Adesso!':mia.length?'Aspetta che il cerchio si chiuda':'Vai nel cerchio della ghianda','via')),leva:true};
 }
 if(id==='memoria')return G.fase==='ripeti'?hint(o.tocchi?String(o.tocchi):'Ripeti','Un tocco per ogni lampo','via'):G.fase==='fine'?hint(o.esito>0?'Giusto!':'Erano '+o.n,'I tuoi tocchi: '+o.tocchi,'attesa'):hint('Conta','Guarda la tua lucciola','attesa');
 if(id==='tronco')return o.vivo?{...hint('Puzzetta',o.aria<1?'In ricarica…':'Spingi via chi ti sta vicino',o.aria<1?'attesa':'via'),leva:true}:hint('Fuori','Guarda chi resta sul tronco','attesa');
 if(id==='calcio'){
   return {...hint('Puzzetta',o.aria<1?'In ricarica…':'Vicino alla ghianda: tiro lungo',o.aria<1?'attesa':'via'),leva:true};
 }
 if(id==='orso')return o.arrivo?hint('Arrivato','Guarda la TV','attesa'):o.via>0?hint('Scappa!','L’orso ti ha visto','stop'):G.stato==='dorme'?hint('Cammina','Tieni premuto','via'):hint('Lascia!','Resta immobile','stop');
 if(o.lock>0)return hint('Pausa',id==='sprint'?'Riprendi fiato':'Attendi il prossimo tentativo','attesa');
 if(o.used)return hint(o.delta>0?'Preso!':'Mancato','Aspetta il prossimo segnale','attesa');
 switch(id){
  case 'raccolta':if(G.ape)return hint('Ape!','Non toccare','stop');if(Math.abs(f-1.56)<.30)return hint(G.tipo==='oro'?'Oro!':'Prendi!',G.tipo==='oro'?'Vale 5 punti':'Un tocco','via');break;
  case 'lampi':return f>=G.signal?hint('VIA!','Tocca subito','via'):hint('Aspetta','Chi anticipa perde il punto','stop');
  case 'pesca':return f>=G.signal&&f<G.signal+(G.variante?.41:.63)?hint('Lascia!','Il pesce ha abboccato','via'):hint('Tieni','Lascia quando abbocca');
  case 'sprint':return o.val>.79?hint('Rallenta','Riprendi fiato','stop'):hint('Corri','Tocca a ripetizione');
  case 'forno':if(Math.abs(o.val-o.target)<o.verde)return hint('Lascia!','Biscotto pronto','via');break;
  case 'mira':if(Math.abs(o.val-o.target)<.14)return hint('Lancia!','Centra il bersaglio','via');break;
  case 'razzo':return hint('Vola','Tieni per salire · Lascia per scendere');
  case 'equilibrio':return hint('Bilancia','Tieni per destra · Lascia per sinistra');
 }
 return hint(t.tasto[0],t.comandi[0]);
}
W.GIOCHI = { RAGGI, Miniera, verdeForno, comando,disponibili,selezione,SFIDE,MAX_SCELTI,minuti,posti,PUNTI,GIOCHI, squadre, ghiande, mesc, Turni, Coppia, crea: (id,g,sq,livello=0,diretto)=>{
 if(!disponibili(g.length,[id]).length)throw new RangeError('Prova non disponibile per questo gruppo');
 const D=GIOCHI[id],n=g.length,limite=D.gruppo||D.coppia||99;
 let percorso;
 const fai=q=>{
   const game=new D.C(q,id==='miniera'?percorso:sq);
   if(id==='miniera')percorso=game.cose;
   game.variante=livello?1:0;
   return game;
 };
 if(n<=limite||(diretto&&id!=='miniera'))return fai(g);
 // Distribuisci i posti in eccesso sui primi turni, con al massimo un giocatore di differenza.
 const m=mesc(g),tot=Math.ceil(n/limite),campi=[];
 for(let i=0,da=0;i<tot;i++){
   const fine=da+Math.ceil((n-da)/(tot-i));
   campi.push(fai(m.slice(da,fine)));
   da=fine;
 }
 return D.gruppo?new Turni(campi,D.perPosto):new Coppia(campi);
} };
if (typeof module !== 'undefined') module.exports = W.GIOCHI;
})(typeof window !== 'undefined' ? window : globalThis);
