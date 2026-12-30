// Stanze: chi è collegato, nomi, cappelli e vestiti. Il gioco vero gira sulla TV; qui si passano i messaggi.
(function (W) {
const crypto = typeof require === 'function' ? require('crypto') : { randomBytes: n => ({ toString: () => [...W.crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('') }), randomInt: n => Math.floor(Math.random() * n) }; // nel browser serve alla partita contro il computer
const MAX_G = 10, MAX_STANZE = 300, CAPPELLI = ['ghianda', 'foglia', 'fungo', 'paglia', 'festa', 'lana', 'corona', 'niente'], VESTITI = ['sport', 'salopette', 'scout', 'gala', 'eroe'], VISI = ['m', 'f'];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ', R = new Map();
const id = n => crypto.randomBytes(n).toString('hex');
const nome = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12);
const pub = p => ({ id: p.id, nome: p.nome, cappello: p.cappello, genere: p.genere, abito: p.abito, colore: p.colore, on: !!p.ws });
const allaTv = (r, m) => r.tv && r.tv.send(m);
function codice() { for (;;) { let c = ''; for (let i = 0; i < 4; i++) c += ABC[crypto.randomInt(ABC.length)]; if (!R.has(c)) return c; } }
// «Ognuno sul suo dispositivo»: la partita la guida un telefono. Se sparisce, passa a un altro con l'ultimo salvataggio.
const aTutti = (r, m) => { for (const q of r.g) if (q.ws) q.ws.send(m); };
function passa(r, via) {
  clearTimeout(r.timer); if (r.tv || !R.has(r.code)) return; const L = r.g.filter(q => q.ws && q.id !== via); if (!L.length) return;
  r.giro = (r.giro || 0) + 1; const q = L[(r.giro - 1) % L.length]; r.key = id(12); q.ws.send({ t: 'guida', code: r.code, key: r.key, d: r.salva || null });
  r.timer = setTimeout(() => passa(r), 7000); if (r.timer.unref) r.timer.unref();
}
function apri(ws) {
  let r = null, p = null, conta = 0, da = Date.now();
  const err = (m, via) => ws.send({ t: 'err', m, via });
  ws.onmessage = m => {
    const ora = Date.now(); if (ora - da > 1000) { da = ora; conta = 0; } if (++conta > (r && r.tv === ws ? 600 : 60)) return;
    if (m.t === 'ping') return ws.send({ t: 'pong' });
    if (!r) {
      if (m.t === 'tv') {
        const v = R.get(String(m.code || ''));
        if (v && v.key === m.key) { r = v; if (r.tv && r.tv !== ws) { const old = r.tv; r.tv = null; old.send({ t: 'err', m: 'La partita è aperta su un altro schermo.', via: 1 }); old.close(); } }
        else if (v && v.ins && m.ins) return ws.send({ t: 'err', m: 'La partita ora la guida un altro telefono.', via: 1, perso: 1 });
        else { if (R.size >= MAX_STANZE) return err('Troppe partite aperte. Riprova tra poco.', 1); r = { code: codice(), key: id(12), g: [], tv: null, via: 0, ins: !!m.ins }; R.set(r.code, r); }
        r.tv = ws; r.via = 0; clearTimeout(r.timer);
        return ws.send({ t: 'stanza', code: r.code, key: r.key, g: r.g.map(pub) });
      }
      if (m.t === 'entra') {
        const v = R.get(String(m.code || '').toUpperCase()); if (!v) return err(m.ins ? 'Questa partita non esiste più. Controlla il codice.' : 'Questa partita non esiste più. Controlla il codice sulla TV.', 1);
        if (!!v.ins !== !!m.ins) return ws.send({ t: 'altrove', ins: v.ins, code: v.code }); // ha aperto la pagina dell'altra modalità
        let q = v.g.find(x => x.token === m.token && m.token);
        if (!q) {
          const n = nome(m.nome); if (!n) return err('Scrivi il tuo nome.');
          if (v.g.length >= MAX_G) { const i = v.g.findIndex(x => !x.ws); if (i < 0) return err('La partita è piena: si gioca al massimo in 10.'); allaTv(v, { t: 'uscito', id: v.g[i].id }); v.g.splice(i, 1); }
          let k = 0; while (v.g.some(x => x.colore === k)) k++;
          const usi = CAPPELLI.map(a => v.g.filter(x => x.cappello === a).length);
          q = { id: id(4), token: id(12), nome: n, colore: k, cappello: CAPPELLI.includes(m.cappello) ? m.cappello : CAPPELLI[usi.indexOf(Math.min(...usi))], genere: VISI.includes(m.genere) ? m.genere : VISI[k % 2], abito: VESTITI.includes(m.abito) ? m.abito : VESTITI[k % 5], ws: null }; v.g.push(q);
        }
        if (q.ws && q.ws !== ws) { const o = q.ws; q.ws = null; o.send({ t: 'err', m: 'Hai aperto il gioco in un altro posto.', via: 1 }); o.close(); }
        r = v; p = q; p.ws = ws;
        ws.send({ t: 'dentro', id: p.id, token: p.token, code: r.code, io: pub(p) });
        if (r.ins && !r.tv) { clearTimeout(r.timer); r.timer = setTimeout(() => passa(r), 2500); if (r.timer.unref) r.timer.unref(); }
        return allaTv(r, { t: 'g', g: pub(p) });
      }
      return;
    }
    if (!p) { // messaggi della TV
      if (r.tv !== ws) return;
      if (m.t === 'ui') { const q = r.g.find(x => x.id === m.id); if (q && q.ws) q.ws.send({ t: 'ui', s: m.s }); }
      if (r.ins && m.t === 's') { const o = { t: 's', d: m.d }; if (m.id) { const q = r.g.find(x => x.id === m.id); if (q && q.ws) q.ws.send(o); } else aTutti(r, o); return; }
      if (r.ins && m.t === 'salva') { r.salva = typeof m.d === 'string' && m.d.length < 60000 ? m.d : null; return; }
      if (r.ins && m.t === 'cedi') { if (r.g.some(q => q.ws && q.id !== m.id)) { r.tv = null; r.via = Date.now(); passa(r, m.id); ws.close(); } return; }
      if (m.t === 'fuori') { const q = r.g.find(x => x.id === m.id); if (q) { r.g = r.g.filter(x => x !== q); if (q.ws) { q.ws.send({ t: 'err', m: 'Sei uscito dalla partita.', via: 1 }); q.ws.close(); } allaTv(r, { t: 'uscito', id: m.id }); } }
      return;
    }
    if (!r.g.includes(p)) return;
    if (m.t === 'b') return allaTv(r, m.d && (m.l === 1 || m.l === -1) ? { t: 'b', id: p.id, d: 1, l: m.l } : { t: 'b', id: p.id, d: m.d ? 1 : 0 });
    if (m.t === 'k' && r.ins) return allaTv(r, { t: 'k', id: p.id, e: m.e, u: m.u, p: m.p });
    if (m.t === 'j') { const n = v => Math.max(-1, Math.min(1, +v || 0)); return allaTv(r, { t: 'j', id: p.id, x: n(m.x), y: n(m.y) }); }
    if (m.t === 'r') { const k = m.k | 0, ora = Date.now(); if (k < 0 || k > 4 || ora - (p.rz || 0) < 350) return; p.rz = ora; return allaTv(r, { t: 'r', id: p.id, k }); }
    if (m.t === 'aspetto') {
      if (CAPPELLI.includes(m.cappello)) p.cappello = m.cappello; if (VESTITI.includes(m.abito)) p.abito = m.abito; if (VISI.includes(m.genere)) p.genere = m.genere;
      if (m.nome !== undefined && nome(m.nome)) p.nome = nome(m.nome);
      ws.send({ t: 'io', io: pub(p) }); return allaTv(r, { t: 'g', g: pub(p) });
    }
    if (m.t === 'cmd') return allaTv(r, { t: 'cmd', id: p.id, c: String(m.c || '').slice(0, 20), k: m.k, v: m.v });
    if (m.t === 'esci') { r.g = r.g.filter(x => x !== p); allaTv(r, { t: 'uscito', id: p.id }); p.ws = null; ws.close(); }
  };
  ws.onclose = () => {
    if (!r) return;
    if (!p) { if (r.tv === ws && r.ins) { r.tv = null; r.via = Date.now(); r.giro = 0; r.timer = setTimeout(() => passa(r), 4000); if (r.timer.unref) r.timer.unref(); aTutti(r, { t: 'ui', s: { f: 'attesa', titolo: 'Un attimo', testo: 'Riprendiamo la partita…' } }); }
      else if (r.tv === ws) { r.tv = null; r.via = Date.now(); for (const q of r.g) q.ws && q.ws.send({ t: 'ui', s: { f: 'attesa', titolo: 'La TV si è scollegata', testo: 'Riapri il gioco sulla TV: si riparte da dove eravate.' } }); } }
    else if (p.ws === ws) { p.ws = null; allaTv(r, { t: 'b', id: p.id, d: 0 }); allaTv(r, { t: 'g', g: pub(p) }); }
  };
}
// Dieci minuti senza TV e la stanza sparisce.
function pulisci(ora = Date.now()) { for (const [c, r] of R) if (!r.tv && ora - r.via > 600000) { for (const q of r.g) if (q.ws) { q.ws.send({ t: 'err', m: 'La partita è finita.', via: 1 }); q.ws.close(); } R.delete(c); } }
W.STANZE = { apri, pulisci, R };
if (typeof module !== 'undefined') module.exports = W.STANZE;
})(typeof window !== 'undefined' ? window : globalThis);
