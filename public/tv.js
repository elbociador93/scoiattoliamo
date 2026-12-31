// La TV: fa girare tutto il gioco. I telefoni mandano solo "premuto" e "lasciato".
(function () {
// Contro il computer (contro.js) rete, indirizzo e memoria sono finti e vivono nella pagina.
const { WebSocket, location, history, localStorage } = window.SOLO || window, solo = !!window.SOLO;
// Ognuno sul suo dispositivo (insieme.js): un telefono guida la partita, gli altri la rifanno uguale da sé.
const INS = window.INSIEME || null, VIVI = window.SUONI, SUONI = INS ? INS.suoni(VIVI) : VIVI; let ospite = false;
const $ = i => document.getElementById(i), A = SCOIATTOLO, G = GIOCHI, T = TAB, S = MONDO.piatto, V = SCENE, L = 1280, H = 720;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = INS ? INS.mem : { get() { try { return JSON.parse(localStorage.getItem('sco_tv') || 'null'); } catch { return null; } }, set(v) { try { localStorage.setItem('sco_tv', JSON.stringify(v)); } catch {} } };
let ws, cv, scala = 1, P = [], stanza = null, scena = null, partita = null, tempo = 0, collegata = false;
const visti = {}; // chi ha già giocato a cosa: la prova si propone solo se c'è qualcuno di nuovo
const nuovo = id => attivi().some(p => !(visti[id] || []).includes(p.id)), segna = id => { visti[id] = [...new Set([...(visti[id] || []), ...attivi().map(p => p.id)])].slice(-40); };
const finale = () => ['sprint', 'maratona'].includes(partita.modo) && partita.giro === partita.tot; // l'ultimo gioco vale doppio
const cfg = { modo: 'tabellone', livello: 0, giochi: [], musica: true };
const attivi = () => P.filter(p => p.on), capo = () => attivi()[0], per = id => P.find(p => p.id === id), colore = p => A.COLORI[p.colore];
function misura() { const k = Math.min(($('tv').clientWidth || innerWidth) / L, ($('tv').clientHeight || innerHeight) / H); $('palco').style.transform = `scale(${k}) translate(-50%,-50%)`; scala = window.LEGGERO ? 1 : Math.min(1.5, Math.max(1, k * (devicePixelRatio || 1))); if (INS) { const f = MONDO.largo = Math.max(1, Math.min(1.36, ($('tv').clientWidth || 1) / ($('tv').clientHeight || 1) * H / L)); for (const e of [cv, $('c3')]) { e.style.width = L * f + 'px'; e.style.left = -(f - 1) * L / 2 + 'px'; } } cv.width = L * MONDO.largo * scala; cv.height = H * scala; MONDO.misura(scala); }
const sopra = h => { $('sopra').innerHTML = h; }, qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
// ---- Telefoni
const ultimoUI = new Map();
function mandaUI(p, tutto) { if (!ws || ws.readyState !== 1 || !scena || (INS && scena.inGioco)) return; const s = Object.assign({ capo: p === capo(), col: colore(p) }, scena.ui(p)), j = JSON.stringify(s); if (!tutto && ultimoUI.get(p.id) === j) return; ultimoUI.set(p.id, j); ws.send(JSON.stringify({ t: 'ui', id: p.id, s })); }
const aggiorna = () => attivi().forEach(p => mandaUI(p));
function vai(s) { scena = s; s.t = 0; sopra(''); s.entra && s.entra(); SUONI.piano(!!s.piano); SUONI.zitta(!!s.zitta); if (INS) INS.cambio(); aggiorna(); }
function salva() { if (!stanza || ospite) return; const d = { code: stanza.code, key: stanza.key, cfg, partita, visti }; mem.set(d); if (INS && ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'salva', d: JSON.stringify({ cfg, partita, visti }) })); }
function giocatore(g) {
  let p = per(g.id); if (!p) { p = { id: g.id }; P.push(p); if (scena === lobby && collegata) { p.salta = 0; SUONI.fx('molla'); } } Object.assign(p, g);
}
function collega() {
  const m = mem.get(); ws = new WebSocket(location.origin.replace(/^http/, 'ws'));
  ws.onopen = () => ws.send(JSON.stringify({ t: 'tv', code: m && m.code, key: m && m.key, ins: INS ? 1 : undefined }));
  ws.onmessage = e => { const o = JSON.parse(e.data);
    if (o.t === 'stanza') { collegata = true; $('vela') && $('vela').remove(); const stessa = m && m.code === o.code; stanza = o; P = P.filter(p => o.g.some(g => g.id === p.id)); o.g.forEach(giocatore); ultimoUI.clear();
      if (!scena) { if (stessa) Object.assign(visti, m.visti || {}); if (stessa && m.cfg) { cfg.modo = G.SFIDE[m.cfg.modo] ? m.cfg.modo : 'tabellone'; cfg.livello = m.cfg.livello ? 1 : 0; cfg.musica = true; cfg.giochi = (m.cfg.giochi || []).filter(x => G.GIOCHI[x]); if (cfg.giochi.length > G.MAX_SCELTI) cfg.giochi = []; } SUONI.musica(cfg.musica); if (stessa && m.partita && !m.partita.finita && P.length > 1) { partita = m.partita; if (partita.giro > 0) { partita.giro--; partita.mazzo.unshift(partita.ultimo); } vai(attesa()); } /* il minigioco interrotto si rigioca */ else vai(lobby); }
      else if (!stessa) { partita = null; vai(lobby); } else if (scena === lobby) lobby.entra(); salva(); aggiorna(); if (INS) INS.rifai(); }
    if (o.t === 'k' && INS) return INS.daOspite(o);
    if (o.t === 'g' && INS && o.g.on) INS.nuovo(o.g.id);
    if (o.t === 'g') { if(!o.g.on&&scena?.inGioco){scena.su(o.g.id);scena.leva(o.g.id,0,0)} giocatore(o.g); if (o.g.on) ultimoUI.delete(o.g.id); if (scena && scena.gente) scena.gente(); aggiorna(); }
    if (o.t === 'uscito') { if (scena.su) scena.su(o.id); if (scena.inGioco) { scena.leva(o.id, 0, 0); scena.esce(o.id); } P = P.filter(p => p.id !== o.id); if (scena.gente) scena.gente(); aggiorna(); }
    if (o.t === 'b' && scena) { o.d ? scena.giu && scena.giu(o.id, o.l) : scena.su && scena.su(o.id); }
    if (o.t === 'j' && scena && scena.leva) scena.leva(o.id, o.x, o.y);
    if (o.t === 'r') reazione(o);
    if (o.t === 'cmd') comando(o);
    if (o.t === 'err' && o.via && INS && o.perso) { ws.onclose = null; return INS.perso(); }
    if (o.t === 'err' && o.via) { ws.onclose = null; vela('Partita aperta altrove', o.m); } };
  ws.onclose = () => { if (ospite) return; collegata = false; vela('Collegamento perso', 'Riprovo da solo. La partita riprende da qui.'); setTimeout(collega, 1500); };
}
// Reazioni dai telefoni: salgono ai lati dello schermo, senza coprire il gioco.
let bolle = []; function reazione(o) { const p = per(o.id); if (!p || !(ospite || (scena && scena.foto && (scena.foto() || {}).n === 'podio'))) return; if (INS && !ospite) INS.invia({ r: { id: o.id, k: o.k } }); bolle = bolle.filter(b => tempo - b.t < 2.6); if (bolle.length > 15) return; const L0 = bolle.filter(b => b.s < 0).length, s = L0 * 2 > bolle.length ? 1 : -1; bolle.push({ p, k: o.k, t: tempo, s, x: 44 + Math.random() * 74, w: Math.random() * 6 }); const n = REAZIONI.LISTA[o.k][0]; n === 'puzza' ? VIVI.puzzetta(p.colore, .35) : VIVI.fx(n); }
function disegnaBolle() { const c = MONDO.c; for (const b of bolle) { const e = (tempo - b.t) / 2.5; if (e >= 1) continue; const x = b.s < 0 ? b.x : L - b.x, y = 610 - 400 * (1 - (1 - e) ** 1.7), z = Math.min(1, e * 9) * (1 + .25 * Math.max(0, 1 - Math.abs(e - .1) * 12)); c.save(); c.globalAlpha = Math.min(1, (1 - e) * 3.2); c.translate(x + Math.sin(tempo * 3 + b.w) * 10, y); c.rotate(Math.sin(tempo * 4 + b.w) * .12); c.save(); c.scale(z, z); REAZIONI.disegna(c, b.k, 37, tempo); c.restore(); c.rotate(-Math.sin(tempo * 4 + b.w) * .12); S.etichetta(0, 52, b.p.nome, colore(b.p), 15); c.restore(); } }
function vela(t, s) { $('vela') && $('vela').remove(); const d = document.createElement('div'); d.className = 'vela'; d.id = 'vela'; d.innerHTML = `<h2>${esc(t)}</h2><p>${esc(s)}</p>`; $('palco').append(d); }
function comando(o) {
  const p = per(o.id); if (!p || p !== capo()) return; SUONI.accendi();
  if (o.c === 'cfg') { const D = G.disponibili(attivi().length);
    if (o.k === 'livello' && [0, 1].includes(o.v)) cfg.livello = o.v; if (o.k === 'modo' && Object.hasOwn(G.SFIDE, o.v)) cfg.modo = o.v; if (o.k === 'musica') SUONI.musica(cfg.musica = !!o.v);
    if (o.k === 'svuota') cfg.giochi = []; if (o.k === 'caso') cfg.giochi = G.mesc(D).slice(0, G.MAX_SCELTI); if (o.k === 'solo' && D.includes(o.v)) cfg.giochi = [o.v];
    if (o.k === 'gioco' && D.includes(o.v)) { cfg.giochi = cfg.giochi.filter(x => D.includes(x)); const i = cfg.giochi.indexOf(o.v); if (i >= 0) cfg.giochi.splice(i, 1); else if (cfg.giochi.length < G.MAX_SCELTI) cfg.giochi.push(o.v); }
    salva(); if (scena === lobby) lobby.testo(); return aggiorna(); }
  if (o.c === 'fuori' && scena === lobby && per(o.v)) return ws.send(JSON.stringify({ t: 'fuori', id: o.v }));
  if (o.c === 'menu') { partita = null; salva(); return vai(lobby); }
  if (o.c === 'via' && (scena === lobby || scena.podio) && attivi().length > 1 && sfida().pronta) return inizia();
  if (o.c === 'avanti' && scena.avanti) scena.avanti();
}
// ---- Partita
const crea = (id, g, sq, liv) => INS ? SINC.cucina({ id, g: g.map(p => p.id), sq: sq && sq.map(q => q.map(p => p.id)), liv, seme: Math.random() * 2147483647 | 0 }, per) : G.crea(id, g, sq, liv);
// La sfida scelta, uguale per la TV e per tutti i telefoni.
function sfida() { const n = Math.max(2, attivi().length), D = G.SFIDE[cfg.modo], giochi = G.disponibili(n, cfg.giochi), k = cfg.modo === 'scelta' ? giochi.length : D.prove, m = G.minuti(cfg.modo, n, giochi.length);
  return { modo: cfg.modo, livello: cfg.livello, giochi, pronta: cfg.modo !== 'scelta' || k > 0, nome: D.nome, info: cfg.modo === 'scelta' && !k ? 'Giochi da scegliere' : [cfg.modo === 'tabellone' ? 'Verso la ghianda d’oro' : k === 1 ? '1 gioco' : k + ' giochi', `circa ${m} minuti`, cfg.livello ? 'veloce' : ''].filter(Boolean).join(' · ') }; }
function inizia() { const ids = attivi().map(p => p.id), c = sfida(), tab = cfg.modo === 'tabellone'; partita = { modo: cfg.modo, st: T.nuovo('medio', ids), giro: 0, tot: cfg.modo === 'scelta' ? c.giochi.length : c.modo === 'sprint' ? 6 : 12, giochi: cfg.modo === 'scelta' ? c.giochi : Object.keys(G.GIOCHI), mazzo: [], ultimo: null }; SUONI.fx('festa'); tab ? vai(tabellone(null)) : prossimo(); }
function iscrivi() { for (const p of attivi()) if (!(p.id in partita.st.pos)) { const v = Object.values(partita.st.pos); partita.st.pos[p.id] = v.length ? Math.min(...v) : 0; partita.st.tot[p.id] = 0; } }
function prossimo() {
  if (attivi().length < 2) return vai(attesa()); iscrivi();
  const n=attivi().length;
  partita.mazzo=G.disponibili(n,partita.mazzo);
  if (!partita.mazzo.length) { partita.mazzo = G.mesc(G.selezione(n,partita.giochi)); if (partita.mazzo.length > 1 && partita.mazzo[0] === partita.ultimo) partita.mazzo.push(partita.mazzo.shift()); }
  const id = partita.ultimo = partita.mazzo.shift(); partita.giro++; salva(); vai(intro(id));
}
// ---- Scene
const ICONE = { tabellone: '<path fill-rule="evenodd" d="M11 4h26a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7zm3.500 6a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm19 0a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM24 19.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM14.500 29a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm19 0a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z"/>', scelta: '<path d="M6 10h8v8H6zM6 22h8v8H6zM6 34h8v8H6zM19 11h23v6H19zM19 23h23v6H19zM19 35h23v6H19z"/>', sprint: '<path d="M28 2 8 27h13l-3 19 22-27H26z"/>', maratona: '<path d="M12 4h24v5h8c0 10-4 15-11 16-1 3-3 5-6 6v6h7v7H14v-7h7v-6c-3-1-5-3-6-6C8 24 4 19 4 9h8zm-3 9c1 4 2 6 4 7V13zm30 0h-4v7c2-1 3-3 4-7z"/>' };
const lobby = {
  piano: false,
  entra() { const u = location.origin + '/?s=' + stanza.code; for (const p of P) p.salta = undefined; sopra(`<h1 class="logo ch home">Scoiattoliamo</h1>${solo ? window.SOLO.scheda : `<div class="scheda entra"><p>Inquadra e gioca</p>${qr(u)}<p>oppure apri <b class="sito">${esc(location.host)}</b></p><p class="codice">Codice <strong>${stanza.code}</strong></p></div>`}<div class="insegna" id="stato"></div>`); this.testo(); },
  testo() { const e = $('stato'); if (!e) return; const n = attivi().length, k = capo(), c = sfida(); e.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICONE[c.modo]}</svg><div><small>La sfida</small><h2>${esc(c.nome)}</h2><p>${esc(c.info)}</p><p class="chi">${!n ? 'Da 2 a 10 giocatori, un telefono a testa' : n < 2 ? `Ciao ${esc(k.nome)}! Manca almeno un amico` : `Siete in ${n}: ${esc(k.nome)} fa partire il gioco`}</p></div>`; },
  gente() { this.testo(); },
  ui: p => ({ f: 'lobby', n: attivi().length, capoNome: capo() && capo().nome, sfida: sfida(), gente: P.map(q => ({ id: q.id, nome: q.nome, colore: q.colore, on: q.on })) }),
  giu(id) { const p = per(id); if (p && !(p.pz > 0)) { p.pz = .8; SUONI.puzzetta(p.colore, .8); } },
  foto: () => ({ n: 'ingresso' }), disegna() { QUADRI.ingresso(); },
  passo(dt) { for (const p of P) { if (p.pz > 0) p.pz -= dt; if (p.salta !== undefined) { const a = p.salta; p.salta += dt; if (a < 1.4 && p.salta >= 1.4) SUONI.fx('ghianda'); if (p.salta > 4) p.salta = undefined; } } },
};
function attesa() { return { piano: true, entra() { sopra('<div class="vela"><h2>Aspettiamo i giocatori</h2><p>La partita riprende appena siete almeno in due.</p></div>'); }, ui: () => ({ f: 'attesa', titolo: 'Un attimo', testo: 'La partita riprende appena siete almeno in due.' }), foto: () => ({ n: 'ingresso' }), disegna() { V.ingresso(attivi(), tempo); }, passo() { if (this.t > 2.5 && attivi().length > 1) prossimo(); } }; }
// Le regole restano finché tutti non toccano «Sono pronto!». Chi ha perso la linea non blocca gli altri.
function intro(id, gia) {
  const D = G.GIOCHI[id], g = attivi(), sq = D.squadre ? G.squadre(g) : null, gioco = crea(id, g, sq, cfg.livello), nomi = s => s.map(p => esc(p.nome)).join(', '), pronti = new Set(gia || []), provano = new Set(), prova = !D.turni && nuovo(id), mancano = () => g.filter(p => p.on && P.includes(p) && !pronti.has(p.id)); let via = 0, forza = false;
  return { piano: true, avanti() {
      if(this.t<=1)return;
      // Se durante le regole qualcuno entra o esce, le squadre si rifanno; se la prova non va più bene se ne sceglie un'altra.
      if(sq){
        const ora=attivi();
        if(!G.disponibili(ora.length,[id]).length){partita.giro--;prossimo();return}
        if(ora.length!==g.length||ora.some(p=>!g.includes(p))){vai(intro(id,pronti));return}
      }
      if (provano.size) { const q = crea(id, g, sq, cfg.livello), gruppi = q.campi && !q.coppia ? q.campi : [q]; const uno = k => vai(k < gruppi.length ? campo(id, gruppi[k], g, sq, { k, tot: gruppi.length, poi: () => uno(k + 1), salta: () => uno(99) }) : serio(id, () => vai(campo(id, gioco, g, sq)))); return uno(0); }
      vai(campo(id, gioco, g, sq));
    },
    gente() { if (attivi().some(p => !g.includes(p))) { if (!G.disponibili(attivi().length, [id]).length) { partita.giro--; return prossimo(); } iscrivi(); return vai(intro(id, pronti)); } this.lista(); },
    giu(i, lato) { if (prova && lato === 1 && g.some(p => p.id === i) && !pronti.has(i)) provano.add(i); if (pronti.has(i) || !g.some(p => p.id === i)) return; pronti.add(i); SUONI.fx('ghianda'); this.lista(); aggiorna(); },
    lista() { const e = $('pronti'); if (e) e.innerHTML = g.filter(p => p.on && P.includes(p)).map(p => `<span class="${pronti.has(p.id) ? 'si' : ''}" style="--c:${colore(p)}"><i>${pronti.has(p.id) ? '✓' : ''}</i>${esc(p.nome)}${provano.has(p.id) ? ' · prova' : ''}</span>`).join(''); },
    entra() { if (!gia) SUONI.fx('via'); const round = partita.modo !== 'tabellone' ? `${finale() ? 'Gran finale: vale doppio!' : `Minigioco ${partita.giro} di ${partita.tot}`}` : partita.st.doppia ? 'Ghiande doppie!' : `Minigioco ${partita.giro}`;
      sopra(`<div class="scheda intro"><span style="font-size:24px">${round}${cfg.livello ? ' · Veloce' : ''}</span><h2>${esc(D.nome)}</h2><p>${esc(D.regola)}</p>${gioco.campi ? `<p style="font-size:24px;margin:10px 0 0"><b>${gioco.coppia ? 'Siete in tanti: due partite insieme, schermo diviso' : 'Siete in tanti: due turni, ' + gioco.campi.map(q => q.om.size).join(' + ')}. Classifica unica.</b></p>` : ''}<div class="comandi">${D.comandi.map(x => `<div>${esc(x)}</div>`).join('')}</div>${sq ? `<div class="sq"><div class="a"><strong>Rossi</strong>${nomi(sq[0])}</div><div class="b"><strong>Blu</strong>${nomi(sq[1])}</div></div>` : ''}<div class="pronti" id="pronti"></div></div>`); this.lista(); },
    ui: p => ({ f: 'regole', nome: D.nome, regola: D.regola, comandi: D.comandi, sq: sq ? (sq[0].includes(p) ? 'Rossi' : sq[1].includes(p) ? 'Blu' : null) : null, dentro: g.includes(p), prova, provano: provano.size, pronto: pronti.has(p.id), mancano: pronti.has(p.id) ? mancano().map(q => q.nome) : [], forza: forza && p === capo() }),
    foto: () => ({ n: 'regole', a: { id } }), disegna() { QUADRI.regole({ id }); }, passo(dt) { if (!forza && this.t > 15) { forza = true; aggiorna(); } if (attivi().length && !mancano().length) { via += dt; if (via > .7) this.avanti(); } else via = 0; } };
}
const SUONA = { puzza: p => VIVI.puzzetta(p.colore), ritmo: x => VIVI.battuta(x) };
// Tra la prova e la sfida vera
function serio(id, poi) { let fatto = false; return { piano: true, avanti() { if (!fatto) { fatto = true; poi(); } }, entra() { SUONI.fx('via'); }, ui: () => ({ f: 'attesa', titolo: 'Ora si fa sul serio!', testo: 'Prova finita: adesso i punti contano.' }), foto: () => ({ n: 'serio', a: { id } }), disegna() { QUADRI.serio({ id }, this.t); }, passo() { if (this.t > 1.9) this.avanti(); } }; }
const PROVA = { banda: 13, eco: 12.5, tamburo: 13, memoria: 9.5 }; // secondi di prova, dove 10 non bastano per capire
function campo(id, gioco, g, sq, prova) {
  const D = G.GIOCHI[id]; const durata = PROVA[id] || 10; let conto = prova ? 2.6 : 3.6, ult = 4, giocato = 0, dopo = 0, chi=gioco.chi, scaduto = ''; const si = INS ? new SINC.Sinc(gioco, !ospite, prova ? 2 : 3) : null;
  return { si, prova: prova && { k: prova.k, tot: prova.tot }, piano: true, inGioco: true, zitta: !!D.ritmo, entra() { if (!prova && !ospite) segna(id); if (INS) INS.inizio(this); }, avanti: prova ? () => prova.salta() : undefined,
    ui(p){
      if(!g.includes(p))return {f:'attesa',titolo:'Si gioca!',testo:'Entri dal prossimo minigioco.'};
      if(prova&&!gioco.om.has(p.id))return {f:'attesa',titolo:'Prova',testo:'Ora prova l’altro gruppo.',avanti:'Inizia la sfida'};
      const q=gioco.coppia?gioco.di(p.id):gioco;
      if(D.turni&&q&&q.chi!==p.id)return {f:'attesa',titolo:!q.ora?'Classifica':q.ora.p.id===p.id?'Guarda la TV':'Tocca a '+q.ora.p.nome,testo:'Turno '+q.turno+' di '+(q.turni||2)+' · Guarda lo schermo'};
      const sqName=sq?(sq[0].includes(p)?'Rossi':'Blu'):null;
      const info=conto>.6?{testo:String(Math.ceil(conto-.6)),sub:'Preparati · Guarda la TV',stato:'attesa',leva:!!D.leva}:G.comando(id,gioco,p.id);
      return {f:'btn',gioco:id+(prova?'-prova'+prova.k:''),prova:!!prova,sq:sqName,...info};
    },
    giu(i,lato){if(si)return;if(conto<=.6){gioco.giu(i,lato);if(per(i))mandaUI(per(i))}},
    leva(i,x,y){if(si)return INS.regia(si,{a:'j',i,x,y});if(gioco.leva)gioco.leva(i,x,y)},
    esce(i){if(si)return INS.regia(si,{a:'e',i});if(gioco.esce)gioco.esce(i)}, // chi preme Esci lascia anche la prova; chi perde la linea si ferma e può rientrare
    su(i){if(si)return INS.regia(si,{a:'s',i});gioco.su(i);if(per(i))mandaUI(per(i))},
    passo(dt) {
      if (si) { INS.avanza(si, dt); conto = Math.max(0, .6 - si.k / 60); giocato = Math.max(0, si.k) / 60; const k = Math.ceil(conto - .6); if (k !== ult) { ult = k; if (k > 0) VIVI.fx('tic'); else if (si.k < 30) VIVI.fx('via'); }
        for (const [n, x] of si.eventi.splice(0)) SUONA[n] ? SUONA[n](x) : VIVI.fx(n);
        if (gioco.finito || (prova && giocato >= durata)) { if (!dopo) VIVI.fx('fischio'); dopo += dt; } else dopo = 0;
        if (ospite) return; if (prova) { if (dopo > .9) prova.poi(); return; }
        if (D.turni) for (const q of gioco.campi || [gioco]) { const c = q.chi + ' ' + q.turno; if (q.fase === 'pronti' && q.chi && !per(q.chi)?.on && scaduto !== c) { scaduto = c; INS.regia(si, { a: 'f', i: q.chi }); } }
        if (gioco.finito && dopo > 1.8) { const cl = gioco.classifica(), s = G.ghiande(cl, D.squadre); for (const k in s) if (!per(k)) delete s[k]; vai(esito(id, gioco, cl, s)); } return; }
      if (conto > 0) { conto -= dt; const k = Math.ceil(conto - .6); if (k !== ult) { ult = k; SUONI.fx(k > 0 ? 'tic' : 'via'); aggiorna(); } if (conto > .6) return; }
      MONDO.avanza(dt, d => { if (solo) window.SOLO.bots(id, gioco, d); gioco.passo(d); giocato += d; });
      if (prova) { for (const [n, x] of gioco.eventi.splice(0)) SUONA[n] ? SUONA[n](x) : SUONI.fx(n); if (this.t >= (this.prossimoSegnale || 0)) { aggiorna(); this.prossimoSegnale = this.t + .033; } if ((giocato >= durata || gioco.finito) && !dopo) VIVI.fx('fischio'); if (giocato >= durata || gioco.finito || dopo) { dopo += dt; if (dopo > .9) prova.poi(); } return; }
      if(D.turni){
        for(const q of gioco.campi||[gioco])if(q.fase==='pronti'&&!per(q.chi)?.on)q.f=8;
        if(chi!==gioco.chi){chi=gioco.chi;aggiorna()}
      }
      // Invia solo le variazioni di fase. Pressioni e rilasci passano subito.
      if(this.t>=(this.prossimoSegnale||0)){aggiorna();this.prossimoSegnale=this.t+.033}
      for (const [n, x] of gioco.eventi.splice(0)) SUONA[n] ? SUONA[n](x) : SUONI.fx(n);
      if (gioco.finito) { if (!dopo) VIVI.fx('fischio'); dopo += dt; if (dopo > 1.8) { const cl = gioco.classifica(), s = G.ghiande(cl, D.squadre); for (const k in s) if (!per(k)) delete s[k]; vai(esito(id, gioco, cl, s)); } }
    },
    disegna(dt) { V.gioco(id, gioco, conto > .6 || gioco.finito ? 0 : dt); if (INS && giocato < 4) MONDO.freccina(tempo, true); else if (INS && !gioco.finito) MONDO.freccina(tempo); if (conto > .6) S.grido(String(Math.ceil(conto - .6)), '#ffc62e', 1 - (conto - .6) % 1); else if (conto > 0) S.etichetta(112,60,'VIA!', '#2ea55a',28); else if (dopo) S.grido(prova ? 'Fine prova!' : 'FINE!', '#ffc62e', dopo); if (prova) { S.etichetta(132, 34, 'PROVA' + (prova.tot > 1 ? ` ${prova.k + 1} di ${prova.tot}` : '') + ' · ' + Math.max(0, Math.ceil(durata - giocato)) + ' s', '#7c55cf', 24); } } };
}
function esito(id, gioco, cl, s) {
  const r = cl.flat().map(per).filter(Boolean), rad = partita.st.doppia || finale() ? 2 : 1; let fatto = false; const posti = G.posti(cl), primi = cl.length === 1 ? [] : cl[0];
  return { piano: true, avanti() { if (fatto || this.t < 1) return; fatto = true; if (partita.modo === 'tabellone') return vai(tabellone(s)); const prima = Object.assign({}, partita.st.tot), v = {}; for (const k in s) { v[k] = s[k] * rad; partita.st.tot[k] = (partita.st.tot[k] || 0) + v[k]; } vai(classifica(prima, v, partita.giro >= partita.tot || (partita.modo === 'scelta' && !G.disponibili(attivi().length, partita.mazzo).length))); },
    entra() { SUONI.fx('festa'); }, passo() { if (this.t > (partita.modo === 'tabellone' ? 6 : 4.2)) this.avanti(); },
    ui: p => { const k = s[p.id]; return { f: 'attesa', titolo: !k ? 'Guarda la TV' : cl.length === 1 ? 'Pareggio!' : ['Ghianda d’oro!', 'Ghianda d’argento!', 'Ghianda di bronzo!'][posti[p.id] - 1] || `Sei ${posti[p.id]}°`, medaglia: cl.length > 1 && posti[p.id] < 4 ? posti[p.id] : 0, testo: k ? `${k * rad} ${k * rad === 1 ? 'ghianda' : 'ghiande'} per te.` : '', avanti: 'Avanti' }; },
    foto: () => ({ n: 'esito', a: { r: r.map(p => p.id), s, posti, d: rad > 1, pari: cl.length === 1 } }), disegna() { V.esito(r, s, posti, this.t, rad > 1, cl.length === 1); } };
}
// Tra un gioco e l'altro, nelle sfide a giochi: la classifica che si aggiorna sotto gli occhi.
function classifica(prima, s, ultima) {
  const st = partita.st, ids = Object.keys(st.tot).filter(per), posti = f => { const v = [...new Set(ids.map(f))].sort((a, b) => b - a); return i => v.indexOf(f(i)) + 1; }, pa = posti(i => prima[i] || 0), pb = posti(i => st.tot[i]);
  const file = ids.map(id => ({ id, da: prima[id] || 0, a: st.tot[id], vinte: s[id] || 0, postoDa: pa(id), postoA: pb(id) })).sort((a, b) => a.postoDa - b.postoDa || per(a.id).colore - per(b.id).colore), c = { file, giro: partita.giro, tot: partita.tot, titolo: ultima ? 'Classifica finale' : 'Classifica', doppio: ['sprint', 'maratona'].includes(partita.modo), nota: !ultima && ['sprint', 'maratona'].includes(partita.modo) && partita.giro === partita.tot - 1 ? 'Ultimo gioco: vale doppio!' : '' }, T0 = V.tempiClassifica(c), riga = i => file.find(r => r.id === i); let suoni = 0, sorpasso = false, finale = false, fatto = false, visto = false;
  const colpi = file.flatMap((r, i) => Array.from({ length: r.vinte }, (_, q) => T0.C0 + q * T0.passo + i * .035 + .42)).sort((a, b) => a - b), cambia = file.some(r => r.postoDa !== r.postoA);
  return { piano: true, avanti() { if (fatto || this.t < 1) return; fatto = true; ultima ? vai(podio()) : prossimo(); },
    passo() { let n = 0; while (suoni < colpi.length && this.t >= colpi[suoni]) { suoni++; n++; } if (n) SUONI.fx('ghianda'); if (!sorpasso && this.t > T0.C1) { sorpasso = true; if (cambia) SUONI.fx('folata'); aggiorna(); } if (!finale && this.t > T0.C2) { finale = true; SUONI.fx('via'); aggiorna(); } if (this.t > T0.C2 + 2.6) this.avanti(); },
    ui: p => { const r = riga(p.id); if (!r) return { f: 'attesa', titolo: 'Classifica', testo: 'Guarda la TV.', avanti: 'Avanti' }; if (!sorpasso) return { f: 'attesa', titolo: 'Classifica', testo: r.vinte ? `Arrivano ${r.vinte} ${r.vinte === 1 ? 'ghianda' : 'ghiande'} per te!` : 'Guarda la TV.', avanti: 'Avanti' };
      const altri = file.filter(q => q !== r && q.postoDa <= r.postoDa && q.postoA > r.postoA).map(q => per(q.id)).filter(Boolean).map(q => q.nome); return { f: 'attesa', titolo: `Sei ${r.postoA}°`, medaglia: r.postoA < 4 ? r.postoA : 0, testo: `${r.a} ghiande in tutto.${altri.length ? ` Hai superato ${altri.length > 2 ? altri.length + ' scoiattoli' : altri.join(' e ')}!` : ''}`, avanti: 'Avanti' }; },
    foto: () => ({ n: 'classifica', a: { c } }), disegna() { V.classifica(c, per, this.t); } };
}
function tabellone(ghiande) {
  const st = partita.st, vis = {}; for (const i of Object.keys(st.pos)) if (!per(i)) { delete st.pos[i]; delete st.tot[i]; delete (st.scudi || {})[i]; } // chi è uscito lascia il tabellone
  for (const i in st.pos) vis[i] = st.pos[i]; let sosta = .8, fatto = false, dadi = null, evid = null, fondo = []; const msg = h => sopra(h ? `<div class="scheda striscia">${h}</div>` : ''), nm = i => `<strong style="color:${per(i) ? per(i).colore === 2 || per(i).colore === 8 ? '#8a5a00' : colore(per(i)) : ''}">${esc(per(i) ? per(i).nome : '?')}</strong>`;
  // In tanti si va più svelti, così il giro delle caselle non diventa lungo.
  const calma = attivi().length > 6 ? .72 : 1, fermi = () => Object.keys(st.pos).every(i => Math.abs(vis[i] - st.pos[i]) < .01), parato = e => e.parati && e.parati[0] ? `<br><em>Lo scudo protegge ${nm(e.parati[0])}!</em>` : '';
  // Uno o due dadi: ognuno ferma il suo dal telefono, altrimenti si fermano da soli.
  function* tira(ids, facce) { dadi = ids.map(id => ({ id, facce, v: facce[0], fermo: false, t: 0, f: 0 })); aggiorna(); yield () => dadi.every(d => d.fermo || (d.t > (solo && !window.SOLO.umano(d.id) ? 1 + d.id.charCodeAt(0) % 5 * .2 : per(d.id) && per(d.id).on ? 7 : 1.5) && ferma(d))); aggiorna(); yield .7; return dadi.map(d => d.v); }
  function* casella(i) { const quale = st.pos[i], tipo = st.c[quale]; if (!T.SPEC[tipo] || !per(i)) return; const [t, , d] = T.SPEC[tipo]; let tiri = null; evid = i;
    if (tipo === 'moneta') { msg(`<strong>${t}</strong><br>${nm(i)} lancia: ghianda avanti, foglia indietro`); tiri = yield* tira([i], ['testa', 'croce']); }
    if (tipo === 'duello') { const r = T.rivale(st, i); if (!r) return; msg(`<strong>${t}</strong><br>${nm(i)} contro ${nm(r)}`); tiri = [...yield* tira([i, r], [1, 2, 3, 4]), r]; }
    const e = T.speciale(st, i, quale, tiri); if (!e) return; SUONI.fx({ folata: 'folata', liana: 'folata', scivolone: 'beffa', scambio: 'dado', dispetto: 'beffa', doppia: 'ghianda', scudo: 'molla', imprevisto: 'dado', moneta: e.v === 'testa' ? 'ghianda' : 'beffa', duello: 'via' }[tipo]); if (tipo === 'scivolone') SUONI.puzzetta(per(i).colore);
    if (tipo === 'imprevisto') { const [a, b] = T.CARTE[e.carta], chi = e.altro && !['turbine'].includes(e.carta) ? e.altro : e.altro ? e.altro : null; if (['temporale', 'api'].includes(e.carta)) SUONI.fx('beffa'); if (['cuore', 'temporale'].includes(e.carta) && chi) evid = chi;
      sopra(`<div class="cartabosco"><small>Imprevisto per ${esc(per(i).nome)}</small><h2>${a}</h2><p>${b}${chi ? `<br>${nm(chi)}` : ''}${parato(e)}</p></div>`); yield 1; }
    else msg(`<strong>${t}</strong><br>${tipo === 'scambio' ? e.altro ? `${nm(i)} e ${nm(e.altro)} si scambiano di posto` : e.parati ? `${nm(i)} non può scambiare` : `${nm(i)} è già davanti a tutti` : tipo === 'dispetto' ? e.altro ? e.parati ? `${nm(i)} ci prova con ${nm(e.altro)}` : `${nm(i)} manda ${nm(e.altro)} indietro di 2` : '' : tipo === 'moneta' ? e.v === 'testa' ? `Ghianda! ${nm(i)} avanti di 3` : `Foglia! ${nm(i)} indietro di 2` : tipo === 'duello' ? e.vince ? `Vince ${nm(e.vince)}: avanti di 2. ${nm(e.perde)} indietro di 2` : 'Pari! Tutti e due avanti di 1' : tipo === 'scudo' ? `${nm(i)} è al sicuro per un turno` : `${nm(i)}, ${d.charAt(0).toLowerCase() + d.slice(1)}`}${parato(e)}`);
    yield 1.6 * calma; yield fermi; yield .3; dadi = null; evid = null; aggiorna(); }
  function* copione() {
    if (!ghiande) { msg('Il primo che arriva alla ghianda d’oro vince!'); yield 3.5; msg(''); return prossimo(); }
    const prima = Object.assign({}, st.pos); msg('Una casella per ogni ghianda'); T.avanza(st, ghiande); aggiorna(); yield fermi; yield .4;
    if (!st.vincitori) for (const i of Object.keys(ghiande).sort((a, b) => st.pos[b] - st.pos[a]).map(i => [i, st.pos[i]])) { if (st.vincitori) break; if (i[1] !== prima[i[0]] && st.pos[i[0]] === i[1]) yield* casella(i[0]); }
    // Fine del turno: la classifica si rifà e il dado tocca a chi è in fondo. Da 7 in su tirano gli ultimi due, insieme.
    if (!st.vincitori) { const giu = T.ultimi(st, attivi().map(p => p.id).filter(i => i in st.pos)).filter(per); yield fermi; evid = null; fondo = giu; msg(`<strong>Dado del recupero</strong><br>${giu.length > 1 ? `${giu.map(nm).join(' e ')} sono in fondo: tirano tutti e due!` : `${nm(giu[0])} è in fondo: tira il dado!`}`); yield 1.1 * calma; const facce = yield* tira(giu, T.FACCE);
      for (const [k, i] of giu.entries()) { if (st.vincitori || !per(i)) break; const v = facce[k], e = T.recupero(st, i, v); evid = i; if (v === 'puzzetta') SUONI.puzzetta(per(i).colore);
        msg(v === 'stella' ? `<strong>Stella!</strong> ${nm(i)} avanza di 5` : v === 'puzzetta' ? `<strong>Super puzzetta!</strong> ${nm(i)} avanza di 2${e.altro && !e.parati ? ` e ${nm(e.altro)} torna indietro di 2` : ''}${parato(e)}` : `${nm(i)} avanza di <strong>${v}</strong>`); yield .9; yield fermi; yield .5; }
      dadi = null; evid = null; fondo = []; aggiorna(); for (const i of giu) if (!st.vincitori && per(i)) yield* casella(i); }
    if (st.vincitori) { yield fermi; msg(`${st.vincitori.map(nm).join(' e ')}: ghianda d’oro conquistata!`); SUONI.fx('festa'); yield 3; return vai(podio()); } yield .4; prossimo();
  }
  const ferma = d => { if (d && !d.fermo) { d.fermo = true; SUONI.fx('dado'); if (scena === qui) aggiorna(); } return true; }; let gen, att = null;
  const qui = { entra() { gen = copione(); }, giu(i) { const d = dadi && dadi.find(d => d.id === i && !d.fermo); if (d && d.t > .4) ferma(d); },
    ui: p => dadi && dadi.some(d => !d.fermo && d.id === p.id) ? { f: 'btn', testo: dadi[0].facce.includes('testa') ? 'Ferma la moneta!' : 'Ferma il dado!', sub: 'Tocca quando vuoi' } : { f: 'attesa', titolo: 'Guarda la TV', testo: T.riparo(st, p.id) ? 'Hai lo scudo: per questo turno nessuno ti manda indietro.' : p.id in st.pos ? `Sei ${T.classifica(st).find(q => q.id === p.id).posto}°, alla casella ${st.pos[p.id]} di ${T.fine(st)}.` : 'Tocca a noi muoverci sul tabellone.', scudo: T.riparo(st, p.id) },
    passo(dt) {
      for (const d of dadi || []) if (!d.fermo) { d.t += dt; d.v = d.facce[Math.floor(Math.random() * d.facce.length)]; } else d.f += dt;
      for (const i in st.pos) { const d = st.pos[i] - vis[i], v = Math.abs(d) > 5 ? 14 : 3.6, a = Math.ceil(vis[i] - .001); if (Math.abs(d) > .001) { vis[i] += Math.sign(d) * Math.min(Math.abs(d), v * dt); if (d > 0 && Math.ceil(vis[i] - .001) !== a) SUONI.fx('passo'); } }
      if (sosta > 0) { sosta -= dt; return; } if (att && !att()) return; att = null; if (fatto) return; const r = gen.next(); if (r.done) fatto = true; else typeof r.value === 'function' ? att = r.value : sosta = r.value;
    },
    foto: () => ({ n: 'tabellone', a: { st, vis: Object.fromEntries(Object.entries(vis).map(([k, v]) => [k, Math.round(v * 100) / 100])), evid, dadi: dadi && dadi.map(d => ({ id: d.id, facce: d.facce, v: d.fermo ? d.v : 0, fermo: d.fermo })), fondo } }), disegna() { V.tabellone(st, vis, per, this.t, evid, dadi, fondo); } };
  return qui;
}
function podio() {
  const st = partita.st, tab = partita.modo === 'tabellone', val = i => tab ? (st.vincitori.includes(i) ? 1e6 : 0) + st.pos[i] * 1000 + st.tot[i] : st.tot[i], ids = Object.keys(st.tot).filter(per).sort((a, b) => val(b) - val(a)); partita.finita = true; salva();
  const valori = [...new Set(ids.map(val))], posto = i => valori.indexOf(val(i)) + 1, cor = Array.from({ length: 90 }, (_, i) => [Math.random() * L, Math.random() * H, 80 + Math.random() * 120, i]), primo = ids.filter(i => posto(i) === 1);
  return { podio: true, entra() { SUONI.fx('festa'); sopra(`<div class="nota" style="left:0;right:0;top:92px;text-align:center;font-size:30px">${esc(primo.map(i => per(i).nome).join(' e '))} ${primo.length > 1 ? 'vincono' : 'vince'} la ghianda d’oro!</div>`); },
    giu(i) { if (per(i)) { SUONI.puzzetta(per(i).colore, .7); per(i).pz = .8; if (INS) INS.coda.push(['_pz', i]); } }, passo(dt) { for (const p of P) if (p.pz > 0) p.pz -= dt; },
    ui: p => ({ f: 'podio', titolo: !(p.id in st.tot) ? 'Fine!' : posto(p.id) === 1 ? 'Hai vinto la festa!' : `Sei ${posto(p.id)}°`, medaglia: posto(p.id) < 4 ? posto(p.id) : 0, capoNome: capo() && capo().nome }),
    foto: () => ({ n: 'podio', a: { ids, posti: Object.fromEntries(ids.map(i => [i, posto(i)])), st, tab, cor: cor.map(q => q.map(Math.round)) } }), disegna() { QUADRI.podio({ ids, posti: Object.fromEntries(ids.map(i => [i, posto(i)])), st, tab, cor }, this.t); } };
}
// Gli stessi disegni servono a chi guida e a chi guarda dal proprio dispositivo.
const QUADRI = {
  ingresso() { V.ingresso(P, tempo); }, regole(a) { V.sfondo(a.id); S.velo(.3); }, serio(a, t) { V.sfondo(a.id); S.velo(.35); S.grido('Si fa sul serio!', '#ffc62e', t * .8); },
  esito(a, t) { V.esito(a.r.map(per).filter(Boolean), a.s, a.posti, t, a.d, a.pari); }, classifica(a, t) { V.classifica(a.c, per, t); }, tabellone(a, t) { V.tabellone(a.st, a.vis, per, t, a.evid, a.dadi, a.fondo); },
  podio(a, t) { V.podio(a.ids, per, i => a.posti[i], t, a.st, a.tab); const c = MONDO.c; S.testo('Che festa!', 640, 56, 58, '#ffc62e'); for (const q of a.cor) { const y = (q[1] + t * q[2]) % (H + 20) - 10; c.save(); c.translate(q[0] + Math.sin(t * 2 + q[3]) * 20, y); c.rotate(t * 3 + q[3]); c.fillStyle = A.COLORI[q[3] % 8]; c.fillRect(-7, -4, 14, 8); c.restore(); } },
};
// Tasto P: quanto va veloce il gioco su questo schermo.
let pannello = null, vistoP = 0;
function apriPannello() { pannello = document.createElement('div'); pannello.className = 'prestazioni'; $('tv').append(pannello); prestazioni(); }
function prestazioni() { const q = MONDO.stato(), hz = devicePixelRatio || 1; pannello.textContent = `${q.fps} fotogrammi al secondo${q.a30 ? ' (massimo 30)' : ''} · grafica ${window.LEGGERO ? 'leggera' : 'piena'} · ${q.punti} · gradino ${q.grado} su ${q.tutti} · schermo ${Math.round(innerWidth * hz)}×${Math.round(innerHeight * hz)} · ${q.scheda}`; }
addEventListener('keydown', e => { if (e.key.toLowerCase() !== 'p' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !scena || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return; if (pannello) { pannello.remove(); return void (pannello = null); } apriPannello(); });
function giro(ms) { requestAnimationFrame(giro); const dt = MONDO.scandisci(ms); if (dt === null) return; if (pannello && ms - vistoP > 500) { vistoP = ms; prestazioni(); } if (!scena) return; tempo += dt; if (collegata) { scena.t += dt; const s = scena; s.passo && s.passo(dt); if (s !== scena) { scena.t = 0; } } if (INS && INS.dopoPasso(ms, dt)) return; MONDO.inizio(scala); scena.disegna(dt); disegnaBolle(); MONDO.fine(); }
// Chi guarda dal proprio dispositivo: riceve scene, suoni e tocchi da chi guida.
function quadro(q) { const v = { n: q.n, a: q.a, piano: true, passo(dt) { for (const p of P) if (p.pz > 0) p.pz -= dt; const a = this.a; if (this.n !== 'tabellone' || !a) return; if (!this.v) this.v = { ...a.vis }; for (const i in a.vis) { const d = a.vis[i] - (this.v[i] ?? a.vis[i]); this.v[i] = Math.abs(d) > 6 ? a.vis[i] : (this.v[i] ?? a.vis[i]) + d * Math.min(1, dt * 9); } for (const d of a.dadi || []) { d.t = (d.t || 0) + dt; d.f = d.fermo ? (d.f || 0) + dt : 0; if (!d.fermo) d.v = d.facce[Math.random() * d.facce.length | 0]; } }, ui: () => null, disegna() { const a = this.n === 'tabellone' ? { ...this.a, vis: this.v || this.a.vis } : this.a; if (QUADRI[this.n]) QUADRI[this.n](a, this.t); } }; v.t = q.t || 0; return v; }
function riceve(d) {
  if (!ospite) return; collegata = true;
  if (d.p) { const [g, c, code] = d.p; stanza = { code }; P = g.map(q => Object.assign(per(q.id) || {}, q)); INS.capo = c; }
  if (d.h !== undefined) $('sopra').innerHTML = d.h;
  if (d.g && P.length) { const m = d.g, gioco = SINC.cucina(m.r, i => per(i) || { id: i, nome: '?', colore: 0 }), g = m.r.g.map(per).filter(Boolean), sq = m.r.sq && m.r.sq.map(q => q.map(i => per(i) || { id: i })); cfg.livello = m.r.liv; const s = campo(m.r.id, gioco, g, sq, m.prova || undefined); INS.unisciti(s.si, m); scena = s; s.t = 0; VIVI.piano(true); VIVI.zitta(!!s.zitta); INS.inizio(s); }
  if (d.q) { if (scena && scena.n === d.q.n && scena.n !== 'esito') { const v = (scena.a || {}).dadi, a = d.q.a; if (v && a && a.dadi) a.dadi.forEach((x, i) => { if (v[i] && v[i].id === x.id) { x.t = v[i].t; x.f = v[i].f; if (!x.fermo) x.v = v[i].v; } }); scena.a = a; if (d.q.nuovo) scena.t = d.q.t || 0; } else { scena = quadro(d.q); VIVI.zitta(false); } }
  if (d.f) for (const [n, ...a] of d.f) { if (n === '_pz') { const p = per(a[0]); if (p) p.pz = .8; } else if (VIVI[n]) VIVI[n](...a); }
  if (d.r) reazione(d.r);
}
if (INS) INS.tv = { get scena() { return scena; }, get gente() { return P; }, get capo() { return ospite ? INS.capo : capo() && capo().id; }, get codice() { return stanza && stanza.code; }, per, riceve, get ospite() { return ospite; }, spara(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }, chiudi() { ospite = true; if (ws) { ws.onclose = null; ws.close(); } $('vela') && $('vela').remove(); },
  diventa(d) { ospite = false; scena = null; collegata = false; partita = null; P = []; mem.set(d); collega(); }, colore };
window.TV = { avvia(o) { if (o && o.ospite) ospite = true; $('tv').hidden = false; cv = $('c'); try { MONDO.avvia($('c3'), cv); } catch (e) { console.error(e); return vela('Questo schermo non regge il 3D', 'Apri il gioco su un computer collegato alla TV.'); } addEventListener('resize', misura); misura(); addEventListener('pointerdown', SUONI.accendi); addEventListener('keydown', SUONI.accendi); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch {} setInterval(() => { ws && ws.readyState === 1 && ws.send('{"t":"ping"}'); }, 25000);
  if (!solo && !INS && !SUONI.acceso()) setTimeout(() => { if (!SUONI.acceso()) { const a = $('avviso'); a.textContent = 'Clicca o premi OK sulla TV per accendere il suono.'; a.classList.add('tv', 'on'); setTimeout(() => a.classList.remove('on'), 12000); const f = () => a.classList.remove('on'); addEventListener('pointerdown', f, { once: true }); addEventListener('keydown', f, { once: true }); } }, 1200);
  Promise.all([document.fonts.load('40px Chango'), document.fonts.load('800 20px Grandstander')]).finally(() => { if (!ospite) collega(); requestAnimationFrame(giro); if (/[?&]p\b/.test(location.search)) apriPannello(); if (!INS && /swiftshader|llvmpipe|basic render|software/i.test(MONDO.stato().scheda)) { const a = $('avviso'); a.textContent = 'Nel browser è spenta l’accelerazione grafica: il gioco andrà a scatti. Accendila nelle impostazioni del browser.'; a.classList.add('tv', 'on'); setTimeout(() => a.classList.remove('on'), 15000); } }); }, get scena() { return scena; }, get partita() { return partita; }, vai: s => vai(s) };
})();
