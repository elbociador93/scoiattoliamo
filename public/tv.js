// La TV: fa girare tutto il gioco. I telefoni mandano solo "premuto" e "lasciato".
(function () {
const $ = i => document.getElementById(i), A = SCOIATTOLO, G = GIOCHI, T = TAB, S = MONDO.piatto, V = SCENE, L = 1280, H = 720;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get() { try { return JSON.parse(localStorage.getItem('sco_tv') || 'null'); } catch { return null; } }, set(v) { try { localStorage.setItem('sco_tv', JSON.stringify(v)); } catch {} } };
let ws, cv, scala = 1, P = [], stanza = null, scena = null, partita = null, tempo = 0, collegata = false;
const cfg = { modo: 'tabellone', livello: 0, lunghezza: 'medio', round: 5, giochi: Object.keys(G.GIOCHI), musica: true };
const attivi = () => P.filter(p => p.on), capo = () => attivi()[0], per = id => P.find(p => p.id === id), colore = p => A.COLORI[p.colore];
function misura() { const k = Math.min(innerWidth / L, innerHeight / H); $('palco').style.transform = `scale(${k}) translate(-50%,-50%)`; scala = Math.min(1.5, Math.max(1, k * (devicePixelRatio || 1))); cv.width = L * scala; cv.height = H * scala; MONDO.misura(scala); }
const sopra = h => { $('sopra').innerHTML = h; }, qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
// ---- Telefoni
const ultimoUI = new Map();
function mandaUI(p, tutto) { if (!ws || ws.readyState !== 1 || !scena) return; const s = Object.assign({ capo: p === capo(), col: colore(p) }, scena.ui(p)), j = JSON.stringify(s); if (!tutto && ultimoUI.get(p.id) === j) return; ultimoUI.set(p.id, j); ws.send(JSON.stringify({ t: 'ui', id: p.id, s })); }
const aggiorna = () => attivi().forEach(p => mandaUI(p));
function vai(s) { scena = s; s.t = 0; sopra(''); s.entra && s.entra(); SUONI.piano(!!s.piano); SUONI.zitta(!!s.zitta); aggiorna(); }
function salva() { if (stanza) mem.set({ code: stanza.code, key: stanza.key, cfg, partita }); }
function giocatore(g) {
  let p = per(g.id); if (!p) { p = { id: g.id }; P.push(p); if (scena === lobby) SUONI.fx('ghianda'); } const f = p.foto; Object.assign(p, g);
  if (g.foto !== f) { p.img = null; if (g.foto) { const i = new Image(); i.onload = () => { if (p.foto === g.foto) p.img = i; }; i.src = g.foto; } }
}
function collega() {
  const m = mem.get(); ws = new WebSocket(location.origin.replace(/^http/, 'ws'));
  ws.onopen = () => ws.send(JSON.stringify({ t: 'tv', code: m && m.code, key: m && m.key }));
  ws.onmessage = e => { const o = JSON.parse(e.data);
    if (o.t === 'stanza') { collegata = true; $('vela') && $('vela').remove(); const stessa = m && m.code === o.code; stanza = o; P = P.filter(p => o.g.some(g => g.id === p.id)); o.g.forEach(giocatore); ultimoUI.clear();
      if (!scena) { if (stessa && m.cfg) Object.assign(cfg, m.cfg, { giochi: m.cfg.giochi.filter(x => G.GIOCHI[x]) }); SUONI.musica(cfg.musica); if (stessa && m.partita && !m.partita.finita && P.length > 1) { partita = m.partita; if (partita.giro > 0) { partita.giro--; partita.mazzo.unshift(partita.ultimo); } vai(attesa()); } /* il minigioco interrotto si rigioca */ else vai(lobby); }
      else if (!stessa) { partita = null; vai(lobby); } else if (scena === lobby) lobby.entra(); salva(); aggiorna(); }
    if (o.t === 'g') { if(!o.g.on&&scena?.inGioco){scena.su(o.g.id);scena.leva(o.g.id,0,0)} giocatore(o.g); if (o.g.on) ultimoUI.delete(o.g.id); if (scena && scena.gente) scena.gente(); aggiorna(); }
    if (o.t === 'uscito') { if (scena.su) scena.su(o.id); if (scena.inGioco) { scena.leva(o.id, 0, 0); scena.esce(o.id); } P = P.filter(p => p.id !== o.id); if (scena.gente) scena.gente(); aggiorna(); }
    if (o.t === 'b' && scena) { o.d ? scena.giu && scena.giu(o.id, o.l) : scena.su && scena.su(o.id); }
    if (o.t === 'j' && scena && scena.leva) scena.leva(o.id, o.x, o.y);
    if (o.t === 'cmd') comando(o);
    if (o.t === 'err' && o.via) { ws.onclose = null; vela('Partita aperta altrove', o.m); } };
  ws.onclose = () => { collegata = false; vela('Collegamento perso', 'Riprovo da solo. La partita riprende da qui.'); setTimeout(collega, 1500); };
}
function vela(t, s) { $('vela') && $('vela').remove(); const d = document.createElement('div'); d.className = 'vela'; d.id = 'vela'; d.innerHTML = `<h2>${esc(t)}</h2><p>${esc(s)}</p>`; $('palco').append(d); }
function comando(o) {
  const p = per(o.id); if (!p || p !== capo()) return; SUONI.accendi();
  if (o.c === 'cfg') { if(o.k==='livello'&&[0,1].includes(o.v))cfg.livello=o.v; if(o.k==='tutti')cfg.giochi=G.disponibili(attivi().length); if(o.k==='solo'&&G.disponibili(attivi().length).includes(o.v)){cfg.giochi=[o.v];cfg.round=1} if (o.k === 'modo' && ['tabellone', 'scelta'].includes(o.v)) cfg.modo = o.v; if (o.k === 'lunghezza' && ['corto', 'medio', 'lungo'].includes(o.v)) cfg.lunghezza = o.v; if (o.k === 'round' && [1, 3, 5, 8, 12, G.disponibili(attivi().length).length].includes(o.v)) cfg.round = o.v; if (o.k === 'musica') SUONI.musica(cfg.musica = !!o.v);
    if (o.k === 'gioco' && G.disponibili(attivi().length).includes(o.v)) { cfg.giochi=filtro().giochi; const i = cfg.giochi.indexOf(o.v); if (i < 0) cfg.giochi.push(o.v); else if (cfg.giochi.length > 1) cfg.giochi.splice(i, 1); } salva(); if (scena === lobby) lobby.testo(); return aggiorna(); }
  if (o.c === 'fuori' && scena === lobby && per(o.v)) return ws.send(JSON.stringify({ t: 'fuori', id: o.v }));
  if (o.c === 'menu') { partita = null; salva(); return vai(lobby); }
  if (o.c === 'via' && (scena === lobby || scena.podio) && attivi().length > 1) return inizia();
  if (o.c === 'avanti' && scena.avanti) scena.avanti();
}
// ---- Partita
function filtro(){
 const n=attivi().length;
 return {...cfg,giochi:G.selezione(n,cfg.giochi),round:cfg.round>12?G.disponibili(n).length:cfg.round};
}
function inizia() { const ids = attivi().map(p => p.id); partita = { modo: cfg.modo, st: T.nuovo(cfg.lunghezza, ids), giro: 0, tot: filtro().round, giochi: cfg.modo === 'scelta' ? cfg.giochi.slice() : Object.keys(G.GIOCHI), mazzo: [], ultimo: null }; SUONI.fx('festa'); partita.modo === 'tabellone' ? vai(tabellone(null)) : prossimo(); }
function iscrivi() { for (const p of attivi()) if (!(p.id in partita.st.pos)) { const v = Object.values(partita.st.pos); partita.st.pos[p.id] = v.length ? Math.min(...v) : 0; partita.st.tot[p.id] = 0; } }
function prossimo() {
  if (attivi().length < 2) return vai(attesa()); iscrivi();
  const n=attivi().length;
  partita.mazzo=G.disponibili(n,partita.mazzo);
  if (!partita.mazzo.length) { partita.mazzo = G.mesc(G.selezione(n,partita.giochi)); if (partita.mazzo.length > 1 && partita.mazzo[0] === partita.ultimo) partita.mazzo.push(partita.mazzo.shift()); }
  const id = partita.ultimo = partita.mazzo.shift(); partita.giro++; salva(); vai(intro(id));
}
// ---- Scene
const lobby = {
  piano: false,
  entra() { const u = location.origin + '/?s=' + stanza.code; sopra(`<h1 class="logo ch" style="left:64px;top:87px;font-size:78px">Scoiattoliamo</h1><div class="scheda entra"><p>Entra nella partita</p>${qr(u)}<p>Inquadra o visita<br>${esc(location.host)}<br>Codice stanza</p><b>${stanza.code}</b></div><div class="stato" id="stato"></div>`); this.testo(); },
  testo() { const e = $('stato'); if (!e) return; const n = attivi().length, k = capo(); e.textContent = !n ? 'Da 2 a 10 giocatori  •  Un telefono a testa' : n < 2 ? `Ciao ${k.nome}! Serve almeno un altro giocatore.` : `Siete in ${n}. ${k.nome} fa partire il gioco dal suo telefono.`; },
  gente() { this.testo(); },
  ui: p => ({ f: 'lobby', n: attivi().length, capoNome: capo() && capo().nome, cfg: p === capo() ? filtro() : null, gente: p === capo() ? P.filter(q => q !== p).map(q => ({ id: q.id, nome: q.nome })) : null }),
  giu(id) { const p = per(id); if (p && !(p.pz > 0)) { p.pz = .8; SUONI.puzzetta(p.colore, .8); } },
  disegna() { V.ingresso(P, tempo); },
  passo(dt) { for (const p of P) if (p.pz > 0) p.pz -= dt; },
};
function attesa() { return { piano: true, entra() { sopra('<div class="vela"><h2>Aspettiamo i giocatori</h2><p>La partita riprende appena siete almeno in due.</p></div>'); }, ui: () => ({ f: 'attesa', titolo: 'Un attimo', testo: 'La partita riprende appena siete almeno in due.' }), disegna() { V.ingresso(attivi(), tempo); }, passo() { if (this.t > 2.5 && attivi().length > 1) prossimo(); } }; }
function intro(id) {
  const D = G.GIOCHI[id], g = attivi(), sq = D.squadre ? G.squadre(g) : null, gioco = G.crea(id, g, sq, cfg.livello), DUR = sq ? 13 : 10, nomi = s => s.map(p => esc(p.nome)).join(', ');
  return { piano: true, avanti() {
      if(this.t<=1)return;
      // Se durante le regole qualcuno entra o esce, le squadre si rifanno; se la prova non va più bene se ne sceglie un'altra.
      if(sq){
        const ora=attivi();
        if(!G.disponibili(ora.length,[id]).length){partita.giro--;prossimo();return}
        if(ora.length!==g.length||ora.some(p=>!g.includes(p))){vai(intro(id));return}
      }
      vai(campo(id, gioco, g, sq));
    },
    entra() { SUONI.fx('via'); const round = partita.modo === 'scelta' ? `Minigioco ${partita.giro} di ${partita.tot}` : partita.st.doppia ? 'Ghiande doppie!' : `Minigioco ${partita.giro}`;
      sopra(`<div class="scheda intro"><span style="font-size:24px">${round} · ${cfg.livello?'Sprint':'Classica'}</span><h2>${esc(D.nome)}</h2><p>${esc(D.regola)}</p>${gioco.campi ? `<p style="font-size:24px;margin:10px 0 0"><b>${gioco.coppia ? 'Siete in tanti: due partite insieme, schermo diviso' : 'Siete in tanti: due turni, ' + gioco.campi.map(q => q.om.size).join(' + ')}. Classifica unica.</b></p>` : ''}<div class="comandi">${D.comandi.map(x => `<div>${esc(x)}</div>`).join('')}</div>${sq ? `<div class="sq"><div class="a"><strong>Rossi</strong>${nomi(sq[0])}</div><div class="b"><strong>Blu</strong>${nomi(sq[1])}</div></div>` : ''}<div class="barra"><i style="animation-duration:${DUR}s"></i></div></div>`); },
    ui: p => ({ f: 'regole', nome: D.nome, regola: D.regola, comandi: D.comandi, sq: sq ? (sq[0].includes(p) ? 'Rossi' : sq[1].includes(p) ? 'Blu' : null) : null, dentro: g.includes(p) }),
    disegna() { V.sfondo(id); S.velo(.3); }, passo() { if (this.t > DUR) this.avanti(); } };
}
const SUONA = { puzza: p => SUONI.puzzetta(p.colore), ritmo: x => SUONI.battuta(x) };
function campo(id, gioco, g, sq) {
  const D = G.GIOCHI[id]; let conto = 3.6, ult = 4, acc = 0, dopo = 0, chi=gioco.chi;
  return { piano: true, inGioco: true, zitta: !!D.ritmo,
    ui(p){
      if(!g.includes(p))return {f:'attesa',titolo:'Si gioca!',testo:'Entri dal prossimo minigioco.'};
      const q=gioco.coppia?gioco.di(p.id):gioco;
      if(D.turni&&q&&q.chi!==p.id)return {f:'attesa',titolo:!q.ora?'Classifica':q.ora.p.id===p.id?'Guarda la TV':'Tocca a '+q.ora.p.nome,testo:'Turno '+q.turno+' di '+(q.turni||2)+' · Guarda lo schermo'};
      const sqName=sq?(sq[0].includes(p)?'Rossi':'Blu'):null;
      const info=conto>.6?{testo:String(Math.ceil(conto-.6)),sub:'Preparati · Guarda la TV',stato:'attesa',leva:!!D.leva}:G.comando(id,gioco,p.id);
      return {f:'btn',gioco:id,sq:sqName,...info};
    },
    giu(i,lato){if(conto<=.6){gioco.giu(i,lato);if(per(i))mandaUI(per(i))}},
    leva(i,x,y){if(gioco.leva)gioco.leva(i,x,y)},
    esce(i){if(gioco.esce)gioco.esce(i)}, // chi preme Esci lascia anche la prova; chi perde la linea si ferma e può rientrare
    su(i){gioco.su(i);if(per(i))mandaUI(per(i))},
    passo(dt) {
      if (conto > 0) { conto -= dt; const k = Math.ceil(conto - .6); if (k !== ult) { ult = k; SUONI.fx(k > 0 ? 'tic' : 'via'); aggiorna(); } if (conto > .6) return; }
      acc += dt; while (acc >= 1 / 60) { acc -= 1 / 60; gioco.passo(1 / 60); }
      if(D.turni){
        for(const q of gioco.campi||[gioco])if(q.fase==='pronti'&&!per(q.chi)?.on)q.f=8;
        if(chi!==gioco.chi){chi=gioco.chi;aggiorna()}
      }
      // Invia solo le variazioni di fase. Pressioni e rilasci passano subito.
      if(this.t>=(this.prossimoSegnale||0)){aggiorna();this.prossimoSegnale=this.t+.033}
      for (const [n, x] of gioco.eventi.splice(0)) SUONA[n] ? SUONA[n](x) : SUONI.fx(n);
      if (gioco.finito) { if (!dopo) SUONI.fx('fischio'); dopo += dt; if (dopo > 1.8) { const cl = gioco.classifica(), s = G.ghiande(cl, D.squadre); for (const k in s) if (!per(k)) delete s[k]; vai(esito(id, gioco, cl, s)); } }
    },
    disegna(dt) { V.gioco(id, gioco, conto > .6 || gioco.finito ? 0 : dt); if (conto > .6) S.grido(String(Math.ceil(conto - .6)), '#ffc62e', 1 - (conto - .6) % 1); else if (conto > 0) S.etichetta(112,60,'VIA!', '#2ea55a',28); else if (dopo) S.grido('FINE!', '#ffc62e', dopo); } };
}
function esito(id, gioco, cl, s) {
  const r = cl.flat().map(per).filter(Boolean), rad = partita.st.doppia ? 2 : 1; let fatto = false; const primi = cl.length === 1 ? [] : cl[0];
  return { piano: true, avanti() { if (fatto || this.t < 1) return; fatto = true; if (partita.modo === 'tabellone') return vai(tabellone(s)); for (const k in s) partita.st.tot[k] = (partita.st.tot[k] || 0) + s[k]; if (partita.giro >= partita.tot) vai(podio()); else prossimo(); },
    entra() { SUONI.fx('festa'); }, passo() { if (this.t > 6) this.avanti(); },
    ui: p => { const k = s[p.id]; return { f: 'attesa', titolo: !k ? 'Guarda la TV' : cl.length === 1 ? 'Pareggio!' : primi.includes(p.id) ? 'Hai vinto!' : 'Finito!', testo: k ? `${k * rad} ${k * rad === 1 ? 'ghianda' : 'ghiande'} per te.` : '', avanti: 'Avanti' }; },
    disegna() { V.esito(r, s, primi, this.t, rad > 1, cl.length === 1); } };
}
function tabellone(ghiande) {
  const st = partita.st, n = T.fine(st), vis = {}; for (const i in st.pos) vis[i] = st.pos[i]; let sosta = .8, fatto = false, dado = null, evid = null; const msg = h => sopra(h ? `<div class="scheda striscia">${h}</div>` : ''), nm = i => `<strong style="color:${per(i) ? per(i).colore === 2 || per(i).colore === 8 ? '#8a5a00' : colore(per(i)) : ''}">${esc(per(i) ? per(i).nome : '?')}</strong>`;
  const fermi = () => Object.keys(st.pos).every(i => Math.abs(vis[i] - st.pos[i]) < .01);
  function* casella(i) { const quale = st.pos[i], e = T.speciale(st, i, quale); if (!e) return; const [t, , d] = T.SPEC[e.tipo]; evid = i; SUONI.fx({ folata: 'folata', scivolone: 'beffa', scambio: 'dado', dispetto: 'beffa', doppia: 'ghianda' }[e.tipo]); if (e.tipo === 'scivolone' && per(i)) SUONI.puzzetta(per(i).colore);
    msg(`<strong>${t}</strong><br>${e.tipo === 'scambio' ? e.altro ? `${nm(i)} e ${nm(e.altro)} si scambiano di posto` : `${nm(i)} è già davanti a tutti` : e.tipo === 'dispetto' ? e.altro ? `${nm(i)} manda ${nm(e.altro)} indietro di 2` : '' : `${nm(i)}, ${d.charAt(0).toLowerCase() + d.slice(1)}`}`); yield 1.9; yield fermi; yield .3; evid = null; }
  function* copione() {
    if (!ghiande) { msg('Il primo che arriva alla ghianda d’oro vince!'); yield 4; msg(''); return prossimo(); }
    const prima = Object.assign({}, st.pos); msg('Una casella per ogni ghianda'); T.avanza(st, ghiande); yield fermi; yield .5;
    if (!st.vincitori) for (const i of Object.keys(ghiande).sort((a, b) => st.pos[b] - st.pos[a]).map(i => [i, st.pos[i]])) { if (st.vincitori) break; if (i[1] !== prima[i[0]] && st.pos[i[0]] === i[1]) yield* casella(i[0]); }
    if (!st.vincitori) for (const i of T.ultimi(st, attivi().map(p => p.id).filter(i => i in st.pos))) {
      if (!per(i)) continue; evid = i; dado = { id: i, v: 1, fermo: false, t: 0 }; msg(`${nm(i)} è in fondo: tira il dado per recuperare!`); aggiorna(); yield () => dado.fermo || (dado.t > 7 && ferma()); yield 1; msg(`${nm(i)} avanza di <strong>${dado.v}</strong>`); T.muovi(st, i, dado.v); T.controlla(st); yield fermi; yield .6; dado = null; evid = null; aggiorna(); if (st.vincitori) break; yield* casella(i); if (st.vincitori) break; }
    if (st.vincitori) { msg(`${st.vincitori.map(nm).join(' e ')}: ghianda d’oro conquistata!`); SUONI.fx('festa'); yield 3; return vai(podio()); } yield .5; prossimo();
  }
  const ferma = () => { if (dado && !dado.fermo) { dado.fermo = true; SUONI.fx('dado'); } return true; }; let gen, att = null;
  return { entra() { gen = copione(); }, giu(i) { if (dado && dado.id === i && dado.t > .4) ferma(); },
    ui: p => dado && !dado.fermo && dado.id === p.id ? { f: 'btn', testo: 'Ferma il dado!', sub: 'Tocca quando vuoi' } : { f: 'attesa', titolo: 'Guarda la TV', testo: 'Tocca a noi muoverci sul tabellone.' },
    passo(dt) {
      if (dado && !dado.fermo) { dado.t += dt; dado.v = 1 + Math.floor(Math.random() * 4); }
      for (const i in st.pos) { const d = st.pos[i] - vis[i], v = Math.abs(d) > 5 ? 14 : 3.2, a = Math.ceil(vis[i] - .001); if (Math.abs(d) > .001) { vis[i] += Math.sign(d) * Math.min(Math.abs(d), v * dt); if (d > 0 && Math.ceil(vis[i] - .001) !== a) SUONI.fx('passo'); } }
      if (sosta > 0) { sosta -= dt; return; } if (att && !att()) return; att = null; if (fatto) return; const r = gen.next(); if (r.done) fatto = true; else typeof r.value === 'function' ? att = r.value : sosta = r.value;
    },
    disegna() { V.tabellone(st, vis, per, this.t, evid, dado); } };
}
function podio() {
  const st = partita.st, tab = partita.modo === 'tabellone', val = i => tab ? (st.vincitori.includes(i) ? 1e6 : 0) + st.pos[i] * 1000 + st.tot[i] : st.tot[i], ids = Object.keys(st.tot).filter(per).sort((a, b) => val(b) - val(a)); partita.finita = true; salva();
  const posto = i => ids.filter(q => val(q) > val(i)).length + 1, cor = Array.from({ length: 90 }, (_, i) => [Math.random() * L, Math.random() * H, 80 + Math.random() * 120, i]), primo = ids.filter(i => posto(i) === 1);
  return { podio: true, entra() { SUONI.fx('festa'); sopra(`<div class="nota" style="left:0;right:0;top:92px;text-align:center;font-size:30px">${esc(primo.map(i => per(i).nome).join(' e '))} ${primo.length > 1 ? 'vincono' : 'vince'} la ghianda d’oro!</div>`); },
    giu(i) { if (per(i)) { SUONI.puzzetta(per(i).colore, .7); per(i).pz = .8; } }, passo(dt) { for (const p of P) if (p.pz > 0) p.pz -= dt; },
    ui: p => ({ f: 'podio', titolo: !(p.id in st.tot) ? 'Fine!' : posto(p.id) === 1 ? 'Hai vinto la festa!' : `Sei ${posto(p.id)}°`, capoNome: capo() && capo().nome }),
    disegna() { V.podio(ids, per, posto, this.t, st, tab); const c = MONDO.c; S.testo('Che festa!', 640, 56, 58, '#ffc62e'); for (const q of cor) { const y = (q[1] + this.t * q[2]) % (H + 20) - 10; c.save(); c.translate(q[0] + Math.sin(this.t * 2 + q[3]) * 20, y); c.rotate(this.t * 3 + q[3]); c.fillStyle = A.COLORI[q[3] % 8]; c.fillRect(-7, -4, 14, 8); c.restore(); } } };
}
let prec = 0;
function giro(ms) { requestAnimationFrame(giro); const dt = Math.min(.1, (ms - prec) / 1000 || 0); MONDO.ritmo(ms - prec); prec = ms; if (!scena) return; tempo += dt; if (collegata) { scena.t += dt; const s = scena; s.passo && s.passo(dt); if (s !== scena) { scena.t = 0; } } MONDO.inizio(scala); scena.disegna(dt); MONDO.fine(); }
window.TV = { avvia() { $('tv').hidden = false; cv = $('c'); try { MONDO.avvia($('c3'), cv); } catch (e) { console.error(e); return vela('Questo schermo non regge il 3D', 'Apri il gioco su un computer collegato alla TV.'); } addEventListener('resize', misura); misura(); addEventListener('pointerdown', SUONI.accendi); addEventListener('keydown', SUONI.accendi); try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {}); } catch {} setInterval(() => { ws && ws.readyState === 1 && ws.send('{"t":"ping"}'); }, 25000);
  if (!SUONI.acceso()) setTimeout(() => { if (!SUONI.acceso()) { const a = $('avviso'); a.textContent = 'Clicca o premi OK sulla TV per accendere il suono.'; a.classList.add('tv', 'on'); setTimeout(() => a.classList.remove('on'), 12000); const f = () => a.classList.remove('on'); addEventListener('pointerdown', f, { once: true }); addEventListener('keydown', f, { once: true }); } }, 1200);
  Promise.all([document.fonts.load('40px Chango'), document.fonts.load('800 20px Grandstander')]).finally(() => { collega(); requestAnimationFrame(giro); }); }, get scena() { return scena; }, get partita() { return partita; }, vai: s => vai(s) };
})();
