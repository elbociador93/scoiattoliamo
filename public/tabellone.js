// Regole del tabellone: in fondo c'è la ghianda d'oro.
(function (W) {
// ---- Regole del tabellone
const LUNGO = { corto: 15, medio: 26, lungo: 38 };
const SPEC = {
  scudo: ['Scudo!', '#2aa7d8', 'Per un turno nessuno può spostarti indietro'], imprevisto: ['Imprevisto!', '#c2410c', 'Si gira una carta'], moneta: ['Moneta del bosco!', '#2f9a5a', 'Ghianda avanti di 3, foglia indietro di 2'], duello: ['Duello di dadi!', '#b3264a', 'Chi fa di più va avanti di 2, l’altro indietro di 2'], liana: ['Liana!', '#6a8f1f', 'Un bel volo: avanti di 4'],
  folata: ['Folata!', '#1fbfb8', 'Vento a favore: avanti di 2'], scivolone: ['Buccia di fungo!', '#e8433a', 'Scivolone: indietro di 2'], scambio: ['Scambio!', '#8a4fd0', 'Prende il posto di chi è davanti'], dispetto: ['Dispetto!', '#ff8a1f', 'Il primo degli altri torna indietro di 2'], doppia: ['Ghiande doppie!', '#ffc62e', 'Il prossimo minigioco vale il doppio'] };
const CARTE = {
  vento: ['Vento in poppa', 'Tutti avanti di 1'], temporale: ['Temporale', 'Chi è in testa torna indietro di 3'], api: ['Sciame di api', 'Indietro di 3'], gigante: ['Ghianda gigante', 'Avanti di 4'], gufo: ['Regalo del gufo', 'Uno scudo per te'], ladro: ['Scoiattolo ladro', 'Rubi 2 caselle a chi hai davanti'], ponte: ['Scorciatoia', 'Raggiungi chi ti precede'], pioggia: ['Pioggia di ghiande', 'Il prossimo minigioco vale doppio'], cuore: ['Cuore del bosco', 'L’ultimo avanza di 3'], turbine: ['Turbine', 'Scambio di posto con uno a caso'] };
const FACCE = [1, 2, 3, 4, 'stella', 'puzzetta']; // dado del recupero: stella +5, puzzetta +2 e chi è in testa -2
const mesci = a => { a = a.slice(); for (let i = a.length; i--;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, uno = a => a[Math.floor(Math.random() * a.length)];
// Ogni partita ha un percorso diverso, con le stesse occasioni: almeno due scudi e due imprevisti.
function caselle(l) { const n = LUNGO[l] || 20, a = Array(n + 1).fill(''); let borsa = []; for (let i = 2, k = 0, g = 0; i < n - 1; i += k % 3 === 2 ? 3 : 2, k++) { if (!borsa.length) borsa = mesci(g++ % 2 ? ['scudo', 'imprevisto', 'scambio', 'dispetto', 'doppia', 'folata'] : ['imprevisto', 'scudo', 'moneta', 'duello', 'liana', 'scivolone']); if (borsa[0] === a[i - 2] || borsa[0] === a[i - 3]) borsa.push(borsa.shift()); a[i] = borsa.shift(); } a[n] = 'fine'; return a; }
function nuovo(l, ids) { const st = { l, c: caselle(l), pos: {}, tot: {}, doppia: false, scudi: {}, vincitori: null }; for (const i of ids) { st.pos[i] = 0; st.tot[i] = 0; } return st; }
const fine = st => st.c.length - 1;
function muovi(st, id, d) { st.pos[id] = Math.max(0, Math.min(fine(st), st.pos[id] + d)); }
function controlla(st) { const a = Object.keys(st.pos).filter(i => st.pos[i] >= fine(st)); if (!a.length || st.vincitori) return; const m = Math.max(...a.map(i => st.tot[i])); st.vincitori = a.filter(i => st.tot[i] === m); }
// Lo scudo dura fino alla fine del turno dopo e ferma tutto quello che manda indietro.
const riparo = (st, id) => !!(st.scudi && st.scudi[id]), scudo = (st, id) => { (st.scudi = st.scudi || {})[id] = 2; };
function indietro(st, id, d, e) { if (riparo(st, id)) { (e.parati = e.parati || []).push(id); return false; } muovi(st, id, -d); return true; }
function passaTurno(st) { for (const i in st.scudi || {}) if (--st.scudi[i] <= 0) delete st.scudi[i]; }
const davanti = (st, id) => Object.keys(st.pos).filter(i => i !== id && st.pos[i] > st.pos[id]).sort((a, b) => st.pos[a] - st.pos[b])[0];
const inTesta = (st, no) => { const a = Object.keys(st.pos).filter(i => i !== no), m = Math.max(...a.map(i => st.pos[i])); return uno(a.filter(i => st.pos[i] === m)); };
function avanza(st, ghiande) { passaTurno(st); const k = st.doppia ? 2 : 1; st.doppia = false; for (const i in ghiande) if (i in st.pos) { st.tot[i] += ghiande[i] * k; muovi(st, i, ghiande[i] * k); } controlla(st); }
// Effetto della casella su cui ci si è fermati. Per moneta e duello la TV tira prima e passa l'esito in «tiri».
function speciale(st, id, quale, tiri) { // quale: casella su cui era arrivato; se nel frattempo l'hanno spostato non succede niente
  if (st.pos[id] !== quale) return null; const tipo = st.c[quale]; if (!SPEC[tipo]) return null; const altri = Object.keys(st.pos).filter(i => i !== id), e = { tipo, id };
  if (tipo === 'folata') muovi(st, id, 2); if (tipo === 'liana') muovi(st, id, 4); if (tipo === 'scivolone') indietro(st, id, 2, e); if (tipo === 'doppia') st.doppia = true; if (tipo === 'scudo') scudo(st, id);
  if (tipo === 'scambio') { const a = altri.filter(i => st.pos[i] > st.pos[id]), b = a.filter(i => !riparo(st, i)); if (b.length) { e.altro = uno(b); [st.pos[id], st.pos[e.altro]] = [st.pos[e.altro], st.pos[id]]; } else if (a.length) e.parati = [a[0]]; }
  if (tipo === 'dispetto') { e.altro = inTesta(st, id); if (e.altro) indietro(st, e.altro, 2, e); }
  if (tipo === 'moneta') { e.v = tiri ? tiri[0] : uno(['testa', 'croce']); e.v === 'testa' ? muovi(st, id, 3) : indietro(st, id, 2, e); }
  if (tipo === 'duello') { e.altro = (tiri && tiri[2]) || rivale(st, id); const [a, b] = e.tiri = tiri || [1 + Math.floor(Math.random() * 4), 1 + Math.floor(Math.random() * 4)]; if (a === b) { muovi(st, id, 1); muovi(st, e.altro, 1); } else { const v = a > b ? id : e.altro, p = v === id ? e.altro : id; e.vince = v; e.perde = p; muovi(st, v, 2); indietro(st, p, 2, e); } }
  if (tipo === 'imprevisto') Object.assign(e, carta(st, id, e));
  controlla(st); return e;
}
// Nel duello si sfida il più vicino.
const rivale = (st, id) => { const a = Object.keys(st.pos).filter(i => i !== id), d = i => Math.abs(st.pos[i] - st.pos[id]), m = Math.min(...a.map(d)); return uno(a.filter(i => d(i) === m)); };
function carta(st, id, e, quale) { const ids = Object.keys(st.pos), dav = davanti(st, id), n = fine(st), si = { ladro: dav, ponte: dav, pioggia: !st.doppia, gufo: !riparo(st, id) }; const k = e.carta = quale || uno(Object.keys(CARTE).filter(c => !(c in si) || si[c]));
  if (k === 'vento') ids.forEach(i => muovi(st, i, 1)); if (k === 'api') indietro(st, id, 3, e); if (k === 'gigante') muovi(st, id, 4); if (k === 'gufo') scudo(st, id); if (k === 'pioggia') st.doppia = true;
  if (k === 'temporale') { e.altro = inTesta(st); indietro(st, e.altro, 3, e); } if (k === 'ladro') { e.altro = dav; if (indietro(st, dav, 2, e)) muovi(st, id, 2); } if (k === 'ponte') { e.altro = dav; st.pos[id] = Math.min(n, st.pos[dav]); }
  if (k === 'cuore') { e.altro = ultimi(st)[0]; muovi(st, e.altro, 3); } if (k === 'turbine') { const a = ids.filter(i => i !== id && !riparo(st, i)); if (a.length && !(riparo(st, id) && !a.some(i => st.pos[i] > st.pos[id]))) { e.altro = uno(riparo(st, id) ? a.filter(i => st.pos[i] > st.pos[id]) : a); [st.pos[id], st.pos[e.altro]] = [st.pos[e.altro], st.pos[id]]; } else e.parati = [id]; }
  return e; }
// Dado del recupero per chi è in fondo
function recupero(st, id, f) { const e = { id }; if (f === 'stella') muovi(st, id, 5); else if (f === 'puzzetta') { muovi(st, id, 2); e.altro = inTesta(st, id); if (e.altro && st.pos[e.altro] > st.pos[id]) indietro(st, e.altro, 2, e); else e.altro = null; } else muovi(st, id, f); controlla(st); return e; }
// Posto di ognuno sul tabellone: chi è sulla stessa casella ha lo stesso posto.
function classifica(st) { const v = [...new Set(Object.values(st.pos))].sort((a, b) => b - a); return Object.keys(st.pos).map(i => ({ id: i, pos: st.pos[i], posto: v.indexOf(st.pos[i]) + 1 })).sort((a, b) => a.posto - b.posto); }
// Tirano il dado gli ultimi: uno fino a 6 giocatori, due da 7 in su. A pari casella decide chi ha vinto meno ghiande.
function ultimi(st, ids) { ids = (ids || Object.keys(st.pos)).slice(); const k = ids.map(i => [st.pos[i] + Math.min(99, st.tot[i] || 0) * .005 + Math.random() * .004, i]).sort((a, b) => a[0] - b[0]); return k.slice(0, ids.length >= 7 ? 2 : 1).map(x => x[1]); }
W.TAB = { CARTE, FACCE, rivale, riparo, scudo, carta, recupero, caselle, nuovo, muovi, avanza, speciale, ultimi, classifica, controlla, fine, SPEC };
if (typeof module !== 'undefined') module.exports = W.TAB;

})(typeof window !== 'undefined' ? window : globalThis);
