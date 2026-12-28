// Regole del tabellone: in fondo c'è la ghianda d'oro.
(function (W) {
// ---- Regole del tabellone
const LUNGO = { corto: 15, medio: 26, lungo: 38 }, GIRO = ['folata', 'scivolone', 'scambio', 'doppia', 'folata', 'dispetto', 'scivolone', 'scambio', 'folata', 'doppia'];
const SPEC = { folata: ['Folata!', '#1fbfb8', 'Vento a favore: avanti di 2'], scivolone: ['Buccia di fungo!', '#e8433a', 'Scivolone: indietro di 2'], scambio: ['Scambio!', '#8a4fd0', 'Prende il posto di chi è davanti'], dispetto: ['Dispetto!', '#ff8a1f', 'Il primo degli altri torna indietro di 2'], doppia: ['Ghiande doppie!', '#ffc62e', 'Il prossimo minigioco vale il doppio'] };
function caselle(l) { const n = LUNGO[l] || 20, a = Array(n + 1).fill(''); for (let i = 3, k = 0; i < n - 1; i += k % 2 ? 2 : 3, k++) a[i] = GIRO[k % GIRO.length]; a[n] = 'fine'; return a; }
function nuovo(l, ids) { const st = { l, c: caselle(l), pos: {}, tot: {}, doppia: false, vincitori: null }; for (const i of ids) { st.pos[i] = 0; st.tot[i] = 0; } return st; }
const fine = st => st.c.length - 1;
function muovi(st, id, d) { st.pos[id] = Math.max(0, Math.min(fine(st), st.pos[id] + d)); }
function controlla(st) { const a = Object.keys(st.pos).filter(i => st.pos[i] >= fine(st)); if (!a.length || st.vincitori) return; const m = Math.max(...a.map(i => st.tot[i])); st.vincitori = a.filter(i => st.tot[i] === m); }
function avanza(st, ghiande) { const k = st.doppia ? 2 : 1; st.doppia = false; for (const i in ghiande) if (i in st.pos) { st.tot[i] += ghiande[i] * k; muovi(st, i, ghiande[i] * k); } controlla(st); }
function speciale(st, id, quale) { // quale: casella su cui era arrivato; se nel frattempo l'hanno spostato non succede niente
  if (st.pos[id] !== quale) return null; const tipo = st.c[quale]; if (!SPEC[tipo]) return null; const altri = Object.keys(st.pos).filter(i => i !== id), e = { tipo, id };
  if (tipo === 'folata') muovi(st, id, 2); if (tipo === 'scivolone') muovi(st, id, -2); if (tipo === 'doppia') st.doppia = true;
  if (tipo === 'scambio') { const a = altri.filter(i => st.pos[i] > st.pos[id]); if (a.length) { e.altro = a[Math.floor(Math.random() * a.length)]; [st.pos[id], st.pos[e.altro]] = [st.pos[e.altro], st.pos[id]]; } }
  if (tipo === 'dispetto') { const m = Math.max(...altri.map(i => st.pos[i])), a = altri.filter(i => st.pos[i] === m); e.altro = a[Math.floor(Math.random() * a.length)]; if (e.altro) muovi(st, e.altro, -2); }
  controlla(st); return e;
}
function ultimi(st, ids) { ids = (ids || Object.keys(st.pos)).slice(); const k = ids.map(i => [st.pos[i] + Math.random() * .5, i]).sort((a, b) => a[0] - b[0]); return k.slice(0, ids.length >= 7 ? 2 : 1).map(x => x[1]); }
W.TAB = { caselle, nuovo, muovi, avanza, speciale, ultimi, controlla, fine, SPEC };
if (typeof module !== 'undefined') module.exports = W.TAB;

})(typeof window !== 'undefined' ? window : globalThis);
