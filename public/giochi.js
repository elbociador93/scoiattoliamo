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
    super(g); this.sq = sq; this.gol = [0, 0]; this.dur = 60; this.oro = false; this.ferma = 0; const n = Math.max(sq[0].length, sq[1].length);
    this.r = n > 3 ? 26 : 29; this.palla = { x: 640, y: 390, vx: 0, vy: 0, r: 21, giro: 0 };
    sq.forEach((s, k) => s.forEach(p => { const gig = s.length < sq[1 - k].length && p === s[0]; const o = new Omino(p, 0, 0, gig ? this.r * 1.6 : this.r); o.s = k; o.gigante = gig; this.om.set(p.id, o); })); this.piazza();
  }
  piazza() { Object.assign(this.palla, { x: 640, y: 390, vx: 0, vy: 0 }); this.sq.forEach((s, k) => s.forEach((p, i) => { const o = this.om.get(p.id), col = i % 2, righe = Math.ceil(s.length / 2), riga = i >> 1; o.x = 640 + (k ? 1 : -1) * (170 + col * 170); o.y = 390 + (s.length < 3 ? (s.length === 1 ? 0 : (i - .5) * 150) : (riga - (righe - 1) / 2) * 130); o.kx = o.ky = 0; o.a = k ? Math.PI : 0; o.dir = k ? -1 : 1; })); }
  passo(dt) {
    this.tempo(dt); if (this.finito) return; const b = this.palla, O = [...this.om.values()];
    if (this.ferma > 0) { this.ferma -= dt; if (this.ferma <= 0) { if (this.oro && this.gol[0] !== this.gol[1]) { this.finito = true; return; } this.piazza(); this.ev('fischio'); } }
    else { this.dur -= dt; if (this.dur <= 0) { if (this.gol[0] !== this.gol[1] || this.oro) { this.finito = true; this.ev('fischio'); return; } this.oro = true; this.dur = 30; this.ev('fischio'); } }
    for (const o of O) { o.muovi(dt, 255); o.x = clamp(o.x, 80 + o.r, 1200 - o.r); o.y = clamp(o.y, 150 + o.r * .6, 640 - o.r * .5); }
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
    this.dur -= dt; this.R = this.R0 * clamp(1 - Math.max(0, this.t - 6) / 46, .16, 1);
    const V = O.filter(o => o.vivo); for (const o of V) o.muovi(dt, 235); scontri(this, V, 1.05);
    for (const o of V) if (o.puzza) { o.puzza = false; this.nubi.push({ x: o.x, y: o.y, r: 115, v: 0 }); this.ev('puzza', o.p); for (const q of V) { if (q === o) continue; const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < 125 + o.r) { q.kx += dx / d * 560; q.ky += dy / d * 560; q.urto = .6; } } }
    const giu = V.filter(o => Math.hypot(o.x, o.y) > this.R + 6); for (const o of giu) { o.vivo = false; o.via = this.t; o.tieni = false; this.ev('cade'); }
    const restano = V.length - giu.length; if (restano <= 1 || this.dur <= 0) { this.finito = true; }
  }
  classifica() { return pos([...this.om.values()], o => o.vivo ? 999 : Math.round(o.via * 60)); }
}

// ---- 3. Lancio dello scoiattolo: uno alla volta, tre turni. Dopo ogni turno riparte chi è in testa alla somma.
const TURNI = 3, G0 = 10.5;
class Lancio extends Base {
  constructor(g) { super(g); this.turno = 0; g.forEach((p, i) => this.om.set(p.id, { p, i, punti: [], tot: 0, giu: () => this.tasto(p.id, 1), su: () => this.tasto(p.id, 0) })); this.ordine = mesc([...this.om.values()]); this.svelto = g.length > 6; this.apriTurno(); }
  apriTurno() { this.turno++; this.k = -1; this.pista = this.traccia(); this.prossimo(); }
  // Stesso percorso per tutti nello stesso turno; a ogni turno cambia.
  traccia() { const P = []; let x = 20; const tipi = ['tronco', 'ape', 'fungo', 'cerchio']; let ult = ''; while (x < 420) { let t = tipi[Math.floor(Math.random() * 4)]; if (t === ult) t = tipi[(tipi.indexOf(t) + 1) % 4]; ult = t; const h = caso(2.6, 5.2); P.push(t === 'tronco' ? { t, x, y: h / 2, h, r: .8 } : t === 'ape' ? { t, x, y: caso(3.4, 7.5), r: .75, f: caso(0, 6) } : t === 'fungo' ? { t, x, y: .7, r: 1.5 } : { t, x, y: caso(3.5, 7), r: 1.5 });
      if (Math.random() < .75) { const y0 = caso(1.6, 6.5), n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) P.push({ t: 'ghianda', x: x + 4 + i * 1.5, y: y0 + Math.sin(i / (n - 1) * Math.PI) * 1.3, r: .65 }); } x += caso(9, 13); } return P; }
  get chi() { const o = this.ora; return o && (this.fase === 'pronti' || this.fase === 'carica' || this.fase === 'vola') ? o.p.id : null; }
  prossimo() { this.k++; this.f = 0; if (this.k >= this.ordine.length) { this.fase = 'classifica'; this.ora = null; this.ordine.sort((a, b) => b.tot - a.tot); this.ev('ghianda'); return; } this.ora = this.ordine[this.k]; this.fase = 'pronti'; for (const q of this.pista) q.preso = false; this.v = { x: 0, y: 1.5, vx: 0, vy: 0, p: 0, gas: 4, gh: 0, salti: 0, male: 0, bene: 0 }; }
  tasto(id, d) { if (!this.ora || this.ora.p.id !== id) return; const v = this.v; if (d) { if (this.fase === 'pronti' && this.f > .25) { this.fase = 'carica'; this.f = 0; this.tieni = true; } else if (this.fase === 'carica') { this.tieni = true; } else if (this.fase === 'vola' && v.gas > 0 && !v.fermo) { v.gas--; v.vy = Math.max(v.vy, 0) + 5.6; v.vx += .9; this.ev('puzza', this.ora.p); this.nubi.push({ x: v.x - .7, y: v.y, r: 1.1, v: 0 }); } } else if (this.fase === 'carica' && this.tieni) this.parti(); }
  parti() { const v = this.v; this.tieni = false; this.fase = 'vola'; this.f = 0; v.vx = 8.5 + 10 * v.p; v.vy = 5.5 + 5.5 * v.p; this.ev('razzo'); }
  passo(dt) {
    this.tempo(dt); if (this.finito) return; this.f += dt; const v = this.v;
    if (this.fase === 'classifica') { if (this.f > (this.turno >= TURNI ? 2.5 : 4.5)) { if (this.turno >= TURNI) this.finito = true; else this.apriTurno(); } return; }
    if (this.fase === 'pronti') { if (this.f > 6) this.parti(); return; }
    if (this.fase === 'carica') { v.p = .5 - .5 * Math.cos(this.f * 3.6); if (this.f > 5) this.parti(); return; } // la forza sale e scende: si lascia al momento giusto
    if (this.fase === 'fermo') { if (this.f > (this.svelto ? 1.3 : 1.9)) this.prossimo(); return; }
    v.male = Math.max(0, v.male - dt); v.bene = Math.max(0, v.bene - dt); v.vy -= G0 * dt; v.vx *= Math.exp(-.05 * dt); v.x += v.vx * dt; v.y += v.vy * dt; if (v.y > 8.8) { v.y = 8.8; v.vy = Math.min(0, v.vy); } if (this.f > 16) v.gas = 0;
    for (const q of this.pista) { if (q.preso || Math.abs(q.x - v.x) > 3) continue; const y = q.t === 'ape' ? q.y + Math.sin(this.t * 2 + q.f) * .8 : q.y, tocca = q.t === 'tronco' ? Math.abs(q.x - v.x) < q.r + .35 && v.y < q.h : q.t === 'fungo' ? Math.abs(q.x - v.x) < q.r && v.y < 1.5 && v.vy < 0 : Math.hypot(q.x - v.x, y - v.y - .5) < q.r + .5; if (!tocca) continue; q.preso = true;
      if (q.t === 'ghianda') { v.gh++; this.ev('ghianda'); } else if (q.t === 'fungo') { if (this.f < 20) { v.vy = 10; v.vx += 3; v.bene = .7; } this.ev('molla'); } else if (q.t === 'cerchio') { v.vx += 4; v.vy = Math.max(v.vy, 0) + 4; v.gas = Math.min(4, v.gas + 1); v.bene = .7; this.ev('folata'); } else { v.vx *= .5; v.vy = Math.min(v.vy, 1); v.male = .9; this.ev('urto'); } }
    if (v.y <= 0) { v.y = 0; v.salti++; v.vx *= .62; if (v.salti < 3 && Math.abs(v.vy) > 3) { v.vy = Math.abs(v.vy) * .45; this.ev('calcio'); } else { v.vy = 0; v.fermo = true; v.gas = 0; v.vx *= Math.exp(-5 * dt); if (v.vx < 1) this.atterra(); } }
  }
  atterra() { const o = this.ora, v = this.v; v.metri = Math.round(v.x); v.tot = v.metri + v.gh * 10; o.punti.push(v.tot); o.tot += v.tot; this.fase = 'fermo'; this.f = 0; this.ev('fischio'); }
  classifica() { return pos([...this.om.values()], o => o.tot); }
}

// ---- 4. Non svegliare l’orso
class Orso extends Base {
  constructor(g) { super(g); mesc(g).forEach((p, i) => { const o = { p, i, x: 0, tieni: false, via: 0, arrivo: 0, giu: () => { o.tieni = true; }, su: () => { o.tieni = false; } }; this.om.set(p.id, o); }); this.META = 880; this.dur = 60; this.stato = 'dorme'; this.f = caso(2, 3.5); this.arr = 0; }
  passo(dt) {
    this.tempo(dt); if (this.finito) return; this.dur -= dt; this.f -= dt; const O = [...this.om.values()];
    if (this.f <= 0) { if (this.stato === 'dorme') { this.stato = 'muove'; this.f = caso(.55, .95); this.finta = Math.random() < .25; this.ev('orecchio'); } else if (this.stato === 'muove' && !this.finta) { this.stato = 'sveglio'; this.f = caso(1.3, 2.3); this.su0 = this.t; this.ev('ruggito'); } else { this.stato = 'dorme'; this.f = caso(1.1, 3.6); this.ev('russa'); } }
    for (const o of O) { if (o.arrivo) continue; if (o.via > 0) { o.via -= dt; o.x = Math.max(0, o.x - 330 * dt); continue; }
      if (o.tieni) { o.x += 88 * dt; if (this.stato === 'sveglio' && this.t - this.su0 > .3) { o.via = .85; this.ev('puzza', o.p); this.nubi.push({ o, x: o.x, r: 70, v: 0 }); } if (o.x >= this.META) { o.x = this.META; o.arrivo = this.t; this.arr++; this.ev('ghianda'); } } }
    const mancano = O.length - this.arr; if (this.dur <= 0 || !mancano || (this.arr && mancano <= 1) || (this.arr >= 3 && this.arr >= O.length / 2)) this.finito = true;
  }
  classifica() { return pos([...this.om.values()], o => o.arrivo ? 5000 - o.arrivo : Math.round(o.x)); }
}

const GIOCHI = {
  calcio: { nome: 'Calcio', squadre: true, C: Calcio, regola: 'Spingi la noce nella porta degli altri!', comandi: ['Tieni premuto: corri dove punta la freccia', 'Due tocchi veloci: puzzetta che spinge la noce e gli avversari'] },
  tronco: { nome: 'Giù dal tronco', C: Tronco, regola: 'Spingi giù gli altri. Il tronco si restringe!', comandi: ['Tieni premuto: corri dove punta la freccia', 'Due tocchi veloci: puzzetta che spinge via tutti'] },
  lancio: { nome: 'Lancio dello scoiattolo', C: Lancio, turni: true, regola: 'Uno alla volta, tre turni. Metri più 10 punti per ogni ghianda.', comandi: ['Tieni premuto e lascia quando la barra è piena', 'In volo, ogni tocco è una puzzetta che ti tira su. Ne hai 4.'], tasto: ['Tieni premuto', 'Lascia quando la barra è piena. In volo tocca per le puzzette!'] },
  orso: { nome: 'Non svegliare l’orso', C: Orso, regola: 'Arriva al traguardo senza farti vedere.', comandi: ['Tieni premuto: cammini', 'Lascia appena apre gli occhi, o scappi indietro'] },
};
function squadre(g) { const m = mesc(g), k = Math.ceil(m.length / 2); return Math.random() < .5 ? [m.slice(0, k), m.slice(k)] : [m.slice(k), m.slice(0, k)]; }
// Ghiande: primo terzo 3, secondo 2, ultimo 1. A squadre e in due: chi vince 3, chi perde 1, pari 2.
function ghiande(gruppi, aSquadre) { const n = gruppi.reduce((s, g) => s + g.length, 0), r = {}; let i = 0; for (const g of gruppi) { for (const id of g) r[id] = aSquadre || n === 2 ? (gruppi.length === 1 ? 2 : i === 0 ? 3 : 1) : i < Math.ceil(n / 3) ? 3 : i < Math.ceil(2 * n / 3) ? 2 : 1; i += g.length; } return r; }
W.GIOCHI = { GIOCHI, squadre, ghiande, mesc, crea: (id, g, sq) => new GIOCHI[id].C(g, sq) };
if (typeof module !== 'undefined') module.exports = W.GIOCHI;
})(typeof window !== 'undefined' ? window : globalThis);
