// Ognuno sul suo dispositivo: ogni telefono fa girare la partita da sé e si scambiano solo i tocchi.
// Perché funzioni, a parità di tocchi tutti devono arrivare allo stesso risultato: caso e funzioni matematiche
// qui sono fatti in casa (i browser danno decimali leggermente diversi). Un tocco che arriva in ritardo riporta
// la partita all'istante giusto e la rifà in un attimo fino a ora.
(function (W) {
const DT = 1 / 60, FOTO = 3, FERMO = 45, MEMORIA = 84; // passi: ogni quanto si salva, oltre quanto un tocco non torna indietro, quanto si ricorda
const TAU = Math.PI * 2, { floor, sqrt, abs } = Math;
// ---- Matematica uguale dappertutto (solo + - * / e radice, che sono esatte ovunque)
function seno(x) { if (!isFinite(x)) return NaN; x -= floor(x / TAU + .5) * TAU; if (x > Math.PI / 2) x = Math.PI - x; else if (x < -Math.PI / 2) x = -Math.PI - x; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110 * (1 - q / 156 * (1 - q / 210 * (1 - q / 272)))))))); }
const coseno = x => seno(x + Math.PI / 2);
function esp(x) { if (x !== x) return NaN; if (x > 700) return Infinity; if (x < -700) return 0; let n = 0; while (abs(x) > .25) { x /= 2; n++; } let r = 1; for (let i = 14; i > 0; i--) r = 1 + x / i * r; while (n--) r *= r; return r; }
function arco(x) { let k = 1; for (let i = 0; i < 3; i++) { x = x / (1 + sqrt(1 + x * x)); k *= 2; } const q = x * x; let r = 0; for (let i = 19; i > 0; i -= 2) r = 1 / i - q * r; return k * x * r; }
function arco2(y, x) { if (x > 0) return arco(y / x); if (x < 0) return y >= 0 ? arco(y / x) + Math.PI : arco(y / x) - Math.PI; return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : 0; }
const MIE = { sin: seno, cos: coseno, exp: esp, atan2: arco2, hypot: (a, b = 0) => sqrt(a * a + b * b) }, VERE = {}; for (const k in MIE) VERE[k] = Math[k];
// Dentro fn il caso viene dal seme e la matematica è la nostra.
function dentro(stato, fn) { const caso = Math.random; for (const k in MIE) Math[k] = MIE[k]; Math.random = () => { let t = stato.s = (stato.s + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return fn(); } finally { Math.random = caso; for (const k in MIE) Math[k] = VERE[k]; } }
// ---- Fotografia della partita: si rimettono i valori negli stessi oggetti, così i collegamenti restano veri.
function scatta(G, fuori) { const visti = new Set(fuori), L = [], coda = [G]; visti.add(G); const v = x => { if (x !== null && typeof x === 'object' && !visti.has(x)) { visti.add(x); coda.push(x); } };
  while (coda.length) { const o = coda.pop(); if (Array.isArray(o)) { const c = o.slice(); L.push(o, 0, c); for (const x of c) v(x); } else if (o instanceof Map) { const c = [...o]; L.push(o, 1, c); for (const [a, b] of c) { v(a); v(b); } } else if (o instanceof Set) { const c = [...o]; L.push(o, 2, c); for (const x of c) v(x); } else { const k = Object.keys(o), c = k.map(q => o[q]); L.push(o, k, c); for (const x of c) v(x); } } return L; }
function rimetti(L) { for (let i = 0; i < L.length; i += 3) { const o = L[i], k = L[i + 1], c = L[i + 2]; if (k === 0) { o.length = c.length; for (let j = 0; j < c.length; j++) o[j] = c[j]; } else if (k === 1) { o.clear(); for (const [a, b] of c) o.set(a, b); } else if (k === 2) { o.clear(); for (const x of c) o.add(x); } else { const ora = Object.keys(o); if (ora.length !== k.length) for (const q of ora) if (!k.includes(q)) delete o[q]; for (let j = 0; j < k.length; j++) o[k[j]] = c[j]; } } }
// ---- La ricetta: con gli stessi ingredienti ognuno costruisce la stessa partita.
const ricette = new WeakMap();
function cucina(r, per) { const g = r.g.map(per), sq = r.sq && r.sq.map(q => q.map(per)), stato = { s: r.seme }, G = dentro(stato, () => W.GIOCHI.crea(r.id, g, sq, r.liv)); let c = G; if (r.k !== undefined && G.campi) c = G.campi[r.k]; ricette.set(c, { r, stato, g }); if (r.k === undefined && G.campi) G.campi.forEach((q, k) => ricette.set(q, { r: { ...r, k }, stato, g })); return c; }
class Sinc {
  // capo: è il dispositivo che tiene l'ora e decide l'ordine dei tocchi
  constructor(G, capo, attesa) { const q = ricette.get(G); this.G = G; this.r = q.r; this.g = q.g; this.stato = { s: q.r.seme ^ 0x5bd1e995 }; this.capo = capo; this.k = -Math.round(attesa * 60); this.k0 = this.k; this.log = []; this.foto = []; this.suonati = new Map(); this.eventi = []; this.indietro = 1e9; this.ordine = new Map(this.g.map((p, i) => [p.id, i])); this.quanti = 0; this.rifatti = 0; if (this.k <= 0) this.salva(0); }
  salva(k) { this.foto.push({ k, s: this.stato.s, f: scatta(this.G, this.g) }); while (this.foto.length > 2 && this.foto[1].k < this.k - MEMORIA) this.foto.shift(); }
  // e: { k: passo, i: giocatore, a: g giù, s su, j rotella, e esce, f tempo scaduto; l, x, y; n: numero progressivo di chi tocca }
  metti(e) { const L = this.log; let j = L.length; while (j && this.prima(e, L[j - 1])) j--; L.splice(j, 0, e); if (e.k < this.k) this.indietro = Math.min(this.indietro, e.k); this.quanti++; }
  prima(a, b) { return a.k !== b.k ? a.k < b.k : (this.ordine.get(a.i) - this.ordine.get(b.i) || a.n - b.n) < 0; }
  togli(i, n) { for (let j = this.log.length; j--;) if (this.log[j].i === i && this.log[j].n === n) { const e = this.log[j]; this.log.splice(j, 1); if (e.k < this.k) this.indietro = Math.min(this.indietro, e.k); return e; } return null; }
  // Il capo riceve un tocco: se è troppo vecchio vale dal primo istante ancora aperto.
  accetta(e) { const q = { ...e, k: Math.max(0, Math.min(this.k + 40, Math.max(this.k - FERMO, Math.round(e.k) || 0))) }; if (this.k < 0) q.k = Math.max(0, Math.round(e.k) || 0); this.metti(q); return q; }
  // Gli altri: conferma del capo, per un tocco proprio o altrui.
  conferma(e) { const j = this.log.findIndex(q => q.i === e.i && q.n === e.n); if (j >= 0) { if (this.log[j].k === e.k) return; this.togli(e.i, e.n); } this.metti(e); }
  applica(e) { const G = this.G; if (e.a === 'g') G.giu(e.i, e.l); else if (e.a === 's') G.su(e.i); else if (e.a === 'j') { if (G.leva) G.leva(e.i, e.x, e.y); } else if (e.a === 'e') { if (G.esce) G.esce(e.i); } else if (e.a === 'f') { for (const q of G.campi || [G]) if (q.chi === e.i && q.fase === 'pronti') q.f = 8; } }
  // Un passo: prima i tocchi di quell'istante, poi il gioco. I suoni già sentiti non si ripetono.
  uno() { const k = this.k, G = this.G; if (k >= 0) { dentro(this.stato, () => { while (this.ora < this.log.length && this.log[this.ora].k <= k) this.applica(this.log[this.ora++]); if (!G.finito) G.passo(DT); });
      const ev = G.eventi.splice(0); if (ev.length) { let s = this.suonati.get(k); if (!s) this.suonati.set(k, s = []); const resto = s.slice(); for (const e of ev) { const c = e[0] + (e[1] ? e[1].id || e[1].k || '' : ''), j = resto.indexOf(c); if (j >= 0) resto.splice(j, 1); else { s.push(c); this.eventi.push(e); } } } }
    this.k++; if (this.k > 0 && this.k % FOTO === 0 && !this.foto.some(f => f.k === this.k)) this.salva(this.k); }
  cerca() { let j = this.log.length; while (j && this.log[j - 1].k >= this.k) j--; this.ora = j; }
  avanza(n) {
    if (this.indietro < this.k) { const meta = this.k, f = this.foto.filter(f => f.k <= this.indietro).pop() || this.foto[0]; this.foto = this.foto.filter(q => q.k <= f.k); rimetti(f.f); this.stato.s = f.s; this.k = f.k; this.rifatti += meta - f.k; this.cerca(); while (this.k < meta) this.uno(); }
    this.indietro = 1e9; this.cerca(); while (n-- > 0) this.uno(); for (const q of this.suonati.keys()) if (q < this.k - MEMORIA * 2) this.suonati.delete(q); else break; }
  // Una firma della partita a un certo istante, per accorgersi se due dispositivi non coincidono più.
  firma(k) { const f = this.foto.find(f => f.k === k); if (!f) return null; const tondo = v => typeof v === 'number' ? Math.round(v * 100) : 0; let h = f.s | 0; for (const i of this.ordine.keys()) { const o = this.G.om.get(i); if (!o) continue; const j = f.f.indexOf(o), c = f.f[j + 1], v = f.f[j + 2]; for (const q of ['x', 'y', 'z', 'S', 'pts', 'tot', 'a']) { const w = c.indexOf(q); if (w >= 0) h = Math.imul(h ^ tondo(v[w]), 16777619); } } return h; }
}
W.SINC = { Sinc, cucina, ricetta: G => (ricette.get(G) || {}).r, dentro, DT, FERMO, mate: MIE };
if (typeof module !== 'undefined') module.exports = W.SINC;
})(typeof window !== 'undefined' ? window : globalThis);
