// Partita completa contro il computer: TV, telefono, stanza e avversari vivono tutti in questa pagina.
(() => {
const NOMI = ['Pino', 'Nina', 'Moka', 'Teo', 'Mirtillo', 'Rosa', 'Lampo', 'Ricky', 'Pip'], VESTITI = ['sport', 'salopette', 'scout', 'gala', 'eroe'];
class Finto { // un collegamento che non esce dalla pagina
  constructor() { this.readyState = 0; const io = this, s = this.s = { send(o) { setTimeout(() => { if (io.readyState === 1 && io.onmessage) io.onmessage({ data: JSON.stringify(o) }); }, 4); }, close() { if (io.readyState > 1) return; io.readyState = 3; s.onclose && s.onclose(); setTimeout(() => io.onclose && io.onclose(), 4); } }; STANZE.apri(s); setTimeout(() => { io.readyState = 1; io.onopen && io.onopen(); }, 4); }
  send(t) { const o = JSON.parse(t); setTimeout(() => this.s.onmessage(o), 4); }
  close() { this.s.close(); }
}
// Si ricordano solo nome e abiti; la partita ricomincia ogni volta che si apre la pagina.
const vero = window.localStorage, tieni = ['sco_nome', 'sco_look'], memoria = { getItem(k) { try { return tieni.includes(k) ? vero.getItem(k) : null; } catch { return null; } }, setItem(k, v) { try { if (tieni.includes(k)) vero.setItem(k, v); } catch {} }, removeItem() {} };
const $ = i => document.getElementById(i), codice = () => [...STANZE.R.keys()][0] || '';
window.SOLO = { WebSocket: Finto, localStorage: memoria, history: { replaceState() {} }, location: { origin: location.origin, host: location.host, search: '', pathname: '/', hash: location.hash }, codice, umano: id => !!(window.TEL && TEL.io && TEL.io.id === id), bots: (id, G, dt) => BOTS(id, G, dt, window.TEL && TEL.io ? TEL.io.id : ''),
  scheda: '<div class="scheda entra solo"><p>Contro il computer</p><div class="tasti"><ul><li><b>Spazio</b> il tuo tasto</li><li><b>Frecce</b> la rotella</li><li><b>◀ ▶</b> nel bowling</li></ul><p>oppure usa il mouse sui comandi</p></div><p class="dito">Il tuo telecomando è qui sotto: scegli abiti e sfida, poi gioca</p></div>' };
let amici = []; const quanti = () => { $('quanti').textContent = amici.length; $('meno').disabled = amici.length < 2; $('piu').disabled = amici.length > 8; };
function aggiungi() { if (amici.length > 8) return; const w = new Finto(), n = NOMI.find(x => !amici.some(a => a.n === x)), a = { w, n, attende: false, pronto: false }; amici.push(a); const m = o => w.readyState === 1 && w.send(JSON.stringify(o)); a.m = m;
  w.onopen = () => m({ t: 'entra', code: codice(), nome: n, genere: Math.random() < .5 ? 'm' : 'f', abito: VESTITI[Math.random() * 5 | 0] });
  w.onmessage = e => { const o = JSON.parse(e.data); if (o.t !== 'ui') return; a.attende = o.s.f === 'attesa'; if (o.s.f === 'regole' && !o.s.pronto && !a.pronto) { a.pronto = true; setTimeout(() => { a.pronto = false; m({ t: 'b', d: 1 }); m({ t: 'b', d: 0 }); }, 700 + Math.random() * 1800); } };
  w.onclose = () => { amici = amici.filter(x => x !== a); clearInterval(a.fa); quanti(); }; a.fa = setInterval(() => { if (a.attende && Math.random() < .1) m({ t: 'r', k: Math.random() * 5 | 0 }); }, 1000); quanti(); }
window.CONTRO = { avvia() {
  TV.avvia(); $('piu').onclick = aggiungi; $('meno').onclick = () => { const a = amici[amici.length - 1]; if (a && amici.length > 1) { amici.pop(); a.m({ t: 'esci' }); quanti(); } };
  // Gli avversari entrano dopo di te: così comandi tu.
  const attesa = setInterval(() => { if (!TEL.io) return; clearInterval(attesa); for (let i = 0; i < 3; i++) setTimeout(aggiungi, 500 + i * 450); }, 200); quanti(); new ResizeObserver(() => dispatchEvent(new Event('resize'))).observe($('tv'));
  // Tastiera
  const FR = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }, giu = new Set(), scrive = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName), leva = () => { let x = 0, y = 0; for (const k of giu) { x += FR[k][0]; y += FR[k][1]; } const m = Math.hypot(x, y) || 1; TEL.leva(x / m, y / m); };
  addEventListener('keydown', e => { if (scrive(e) || e.ctrlKey || e.metaKey || e.altKey) return; if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) { SUONI.accendi(); TEL.giu(); } } else if (FR[e.code]) { e.preventDefault(); if (e.repeat) return; giu.add(e.code); leva(); if (FR[e.code][0]) TEL.lato(FR[e.code][0]); } }, true);
  addEventListener('keyup', e => { if (scrive(e)) return; if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); TEL.su(); } else if (giu.delete(e.code)) leva(); }, true); addEventListener('blur', () => { if (giu.size) { giu.clear(); leva(); } });
} };
})();
