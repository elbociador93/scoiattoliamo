// Ognuno sul suo dispositivo. Chi crea la partita la guida (fa girare anche la parte "TV"); gli altri ricevono le scene
// e, nei giochi, fanno girare la stessa partita da soli scambiandosi solo i tocchi (vedi sinc.js).
(function () {
const $ = i => document.getElementById(i), ora = () => performance.now(), PASSO = .06; // passi di gioco al millesimo
let tv = null, u = 0, nr = 0, neg = 0, lotto = [], detto = {}, quando = 0, prossimaFirma = 0, prossimoSaluto = 0, misure = [], uiPrima = '', chiesto = 0;
const manda = d => tv && !tv.ospite && tv.spara({ t: 's', d }), solo1 = (id, d) => tv.spara({ t: 's', id, d });
const gente = () => { const s = tv.gente.map(p => ({ id: p.id, nome: p.nome, cappello: p.cappello, genere: p.genere, abito: p.abito, colore: p.colore, on: p.on })); return [s, tv.capo, tv.codice]; };
const partenza = c => ({ r: SINC.ricetta(c.si.G), prova: c.prova || null, k: c.si.k, u, log: c.si.log });
const io = () => window.TEL && TEL.io ? TEL.io.id : '';
const INS = window.INSIEME = {
  coda: [], capo: null, acceso: false,
  set tv(v) { tv = v; }, get tv() { return tv; }, get guida() { return !!(tv && INS.acceso && !tv.ospite); },
  // Chi guida si ricorda la chiave: se ricarica la pagina riprende da dov'era.
  mem: { get() { try { return JSON.parse(sessionStorage.getItem('sco_guida') || 'null'); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem('sco_guida', JSON.stringify(v)) : sessionStorage.removeItem('sco_guida'); } catch {} } },
  // I suoni fuori dai giochi li decide chi guida: gli altri li risentono uguali.
  suoni(V) { const f = {}; for (const n of ['fx', 'puzzetta', 'battuta', 'musica', 'piano', 'zitta']) f[n] = (...a) => { if (tv && !tv.ospite) INS.coda.push([n, ...a]); return V[n](...a); }; return { ...f, accendi: () => V.accendi(), acceso: () => V.acceso() }; },
  invia: manda,
  cambio() { if (tv && !tv.ospite) trasmetti(true); },
  rifai() { detto = {}; for (const p of tv.gente) INS.nuovo(p.id); },
  nuovo(id) { setTimeout(() => { const s = tv.scena; if (!s || tv.ospite || id === io()) return; const d = { p: gente(), h: $('sopra').innerHTML, f: [['musica', true]] }; if (s.si) d.g = partenza(s); else { const q = s.foto && s.foto(); if (q) d.q = { ...q, t: s.t || 0, nuovo: 1 }; } solo1(id, d); }, 30); },
  daOspite(o) {
    if (o.p === 'tutto') return INS.nuovo(o.id); const s = tv.scena, si = s && s.si;
    if (typeof o.p === 'number') { if (si) solo1(o.id, { po: o.p, k: si.x === undefined ? si.k : si.x, u }); return; }
    const e = o.e; if (!si || o.u !== u || !e || !['g', 's', 'j'].includes(e.a) || !si.ordine.has(o.id) || !Number.isInteger(e.n) || e.n < 1) return; if (si.log.length > 30000) return;
    const v = q => Math.max(-1, Math.min(1, +q || 0)), q = { i: o.id, n: e.n, k: +e.k, a: e.a }; if (e.a === 'g' && (e.l === 1 || e.l === -1)) q.l = e.l; if (e.a === 'j') { q.x = v(e.x); q.y = v(e.y); } lotto.push(si.accetta(q));
  },
  regia(si, e) { if (tv.ospite || !si.ordine.has(e.i)) return; lotto.push(si.accetta({ ...e, n: --neg, k: si.k })); },
  inizio(c) { misure = []; chiesto = 0; uiPrima = ''; c.si.x = c.si.k; if (tv.ospite) { prossimoSaluto = 0; INS.saluti = 0; return; } u = (Math.random() * 1e9 | 0) + 1; lotto = []; prossimaFirma = 180; manda({ p: gente(), g: partenza(c) }); detto.q = ''; detto.p = JSON.stringify(gente()); },
  unisciti(si, m) { u = m.u; for (const e of m.log) si.metti({ ...e }); INS.base = { d: m.k + 3 - ora() * PASSO, t: 0 }; },
  // L'ora è quella di chi guida; gli altri la stimano dal viaggio di andata e ritorno e la seguono senza strappi.
  avanza(si, dt) {
    if (si.x === undefined) si.x = si.k; si.x += dt * 60;
    if (tv.ospite) { const t = ora(); misure = misure.filter(m => t - m.t < 5000); const b = misure.length ? misure.reduce((a, m) => m.r < a.r ? m : a) : INS.base; const vera = b.d + t * PASSO, e = vera - si.x; if (Math.abs(e) > 15) si.x = vera; else si.x += e * .07;
      if (t > prossimoSaluto) { TEL.spara({ t: 'k', p: Math.round(t * 10) / 10 }); prossimoSaluto = t + (INS.saluti++ < 5 ? 160 : 1000); } }
    si.avanza(Math.max(0, Math.min(si.k - si.k0 < 5 ? 12000 : 600, Math.round(si.x) - si.k)));
    // Ogni tanto si confronta la firma con quella di chi guida: se non torna, ci si rifà mandare la partita.
    const q = si.controllo; if (q) { si.controllo = null; const f = si.firma(q[0]); if (f !== null) { INS.controlli = (INS.controlli || 0) + 1; if (f !== q[1] && ora() - chiesto > 3000) { chiesto = ora(); INS.scarti = (INS.scarti || 0) + 1; TEL.spara({ t: 'k', p: 'tutto' }); } } }
  },
  // Un tocco del proprio dispositivo: vale subito qui e parte per gli altri.
  tocco(o) {
    const s = tv && tv.scena, si = s && s.si; if (!si || !['b', 'j'].includes(o.t)) return false; const me = io(); if (!si.ordine.has(me)) return true; if (si.k < 0 && o.t === 'b' && o.d) return true;
    const e = { i: me, n: ++nr, k: Math.max(0, si.k), a: o.t === 'j' ? 'j' : o.d ? 'g' : 's' }; if (o.l) e.l = o.l; if (o.t === 'j') { e.x = o.x; e.y = o.y; }
    if (tv.ospite) { si.metti(e); const { i, ...x } = e; TEL.spara({ t: 'k', e: x, u }); } else lotto.push(si.accetta(e)); return true;
  },
  riceve(d) {
    if (!tv || !tv.ospite) return; const si = tv.scena && tv.scena.si;
    if (d.i) { if (si && d.u === u) for (const e of d.i) si.conferma(e); return; }
    if (d.po !== undefined) { if (d.u === u) { const t = ora(), r = t - d.po; misure.push({ r, t, d: d.k + r / 2 * PASSO - t * PASSO }); INS.ritardo = r; } return; }
    if (d.fi) { if (si && d.fi[2] === u) si.controllo = d.fi; return; }
    tv.riceve(d);
  },
  dopoPasso(ms) {
    window.MIO = io(); const s = tv.scena, c = document.body.classList;
    if (!tv.ospite) { if (lotto.length) { manda({ i: lotto, u }); lotto = []; } if (s.si && s.si.k > prossimaFirma) { const k = Math.floor((s.si.k - SINC.FERMO - 4) / 3) * 3, h = s.si.firma(k); if (h !== null) manda({ fi: [k, h, u] }); prossimaFirma = s.si.k + 120; } if (ms - quando > 85) { quando = ms; trasmetti(); } }
    if (s.si) { const p = tv.per(window.MIO); if (p) { const v = Object.assign({ capo: tv.capo === p.id, col: tv.colore(p) }, s.ui(p)), j = JSON.stringify(v); if (j !== uiPrima) { uiPrima = j; TEL.mostra(v); } } }
    const f = TEL.ui && TEL.ui.f, coperto = !f || f === 'lobby'; c.toggle('coperto', coperto); c.toggle('ingioco', !!s.si); const n = s.n || (s.foto && (s.foto() || {}).n); c.toggle('strisce', !coperto && !s.si && f !== 'regole'); c.toggle('muto', f === 'attesa' && (!!s.si || ['esito', 'classifica', 'tabellone'].includes(n))); return coperto;
  },
  // ---- Passaggi di mano
  async crea() { INS.mem.set(null); INS.acceso = true; TV.avvia(); for (let i = 0; i < 100 && !tv.codice; i++) await new Promise(r => setTimeout(r, 100)); return tv.codice; },
  entrato() { if (INS.acceso) return; INS.acceso = true; const m = INS.mem.get(); TV.avvia(m && m.key ? undefined : { ospite: true }); },
  guidaTu(o) { let d = {}; try { d = JSON.parse(o.d) || {}; } catch {} detto = {}; INS.coda = []; tv.diventa({ ...d, code: o.code, key: o.key }); },
  perso() { INS.mem.set(null); tv.chiudi(); TEL.spara({ t: 'k', p: 'tutto' }); },
  esci() { INS.mem.set(null); location.href = '/insieme'; },
  // ---- Invito
  link: c => location.origin + '/insieme?s=' + c,
  invito(c) { return `<div class="carta invita"><div><small>Codice</small><strong class="ch">${c}</strong></div><button class="mini" data-invia>Manda il link</button><button class="mini" data-qr>QR</button></div>`; },
  qr(c) { const q = qrcode(0, 'M'); q.addData(INS.link(c)); q.make(); const d = document.createElement('div'); d.className = 'grandeqr'; d.innerHTML = `<div>${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<p>Inquadra con la fotocamera</p><strong class="ch">${c}</strong></div>`; d.onclick = () => d.remove(); document.body.append(d); },
  async condividi(c, avviso) { const l = INS.link(c), t = `Giochiamo a Scoiattoliamo! Codice ${c}`; try { if (navigator.share) return await navigator.share({ title: 'Scoiattoliamo', text: t, url: l }); await navigator.clipboard.writeText(l); avviso('Link copiato: incollalo in chat'); } catch (e) { if (!e || e.name !== 'AbortError') avviso(l); } },
  // Schermo intero e in orizzontale dove il telefono lo permette (Android). Su iPhone basta girarlo.
  intero() { try { const d = document.documentElement; if (matchMedia('(pointer:coarse)').matches && !document.fullscreenElement && d.requestFullscreen) d.requestFullscreen({ navigationUI: 'hide' }).then(INS.gira).catch(() => {}); } catch {} },
  gira() { try { const o = screen.orientation; if (!o || !document.fullscreenElement) return; const g = TEL.ui && TEL.ui.f !== 'lobby'; g ? o.lock('landscape').catch(() => {}) : o.unlock(); } catch {} },
};
function trasmetti(tutto) {
  const s = tv.scena; if (!s) return; const d = {}; let c = false; const metti = (k, v, x) => { const j = JSON.stringify(v); if (detto[k] !== j) { detto[k] = j; d[k] = x || v; c = true; } };
  metti('p', gente()); if (!s.si) { metti('h', $('sopra').innerHTML); const q = s.foto && s.foto(); if (q) metti('q', q, { ...q, t: s.t || 0, nuovo: tutto ? 1 : 0 }); }
  if (INS.coda.length) { d.f = INS.coda.splice(0).slice(-20); c = true; } if (c) manda(d);
}
// Se chi guida lascia la pagina, la partita passa subito a un altro.
document.addEventListener('visibilitychange', () => { if (!document.hidden || !INS.guida || !tv.gente.some(p => p.on && p.id !== io())) return; tv.spara({ t: 'cedi', id: io() }); INS.mem.set(null); tv.chiudi(); });
document.addEventListener('fullscreenchange', () => INS.gira());
})();
