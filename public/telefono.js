// Il telefono: entri, vesti il tuo scoiattolo, scegli la sfida e poi hai un solo pulsante.
(function () {
// Contro il computer (contro.js) rete, indirizzo e memoria sono finti e vivono nella pagina.
const { WebSocket, location, history, localStorage } = window.SOLO || window, solo = !!window.SOLO, INS = window.INSIEME || null;
const $ = i => document.getElementById(i), tel = $('tel'), A = SCOIATTOLO, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get(k) { if (INS && k === 'sess') k = 'sessi'; try { return localStorage.getItem('sco_' + k); } catch { return null; } }, set(k, v) { if (INS && k === 'sess') k = 'sessi'; try { v == null ? localStorage.removeItem('sco_' + k) : localStorage.setItem('sco_' + k, v); } catch {} } };
const LOGO = '<h1 class="logo ch">Scoiattoliamo</h1>';
let ws, io = null, ui = null, sess = null, provo = 0, premuto = false, wl;
try { sess = JSON.parse(mem.get('sess') || 'null'); } catch {}
const urlCode = (new URLSearchParams(location.search).get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
let tt; const avviso = m => { const a = $('avviso'); a.textContent = m; a.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => a.classList.remove('on'), 3500); };
const spara = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, manda = o => { if (INS && INS.tocco(o)) return; if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, cmd = (c, k, v) => manda({ t: 'cmd', c, k, v });
function sveglio() { try { navigator.wakeLock && !wl && navigator.wakeLock.request('screen').then(w => { wl = w; w.onrelease = () => { wl = null; }; }).catch(() => {}); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) lascia(); else if (io) { sveglio(); if (!ws || ws.readyState > 1) collega(); } });
const dire = t => String(t).replace(/Guarda la TV\.?/g, 'Guarda la partita').replace(/Guarda lo schermo/g, 'Guarda la partita').replace(/sulla TV/g, 'sullo schermo');
function collega(nome) {
  if (ws) { ws.onclose = null; ws.close(); } const w = ws = new WebSocket(location.origin.replace(/^http/, 'ws'));
  w.onopen = () => { let look = {}; try { look = JSON.parse(mem.get('look') || '{}'); } catch {} manda({ t: 'entra', code: sess.code, token: sess.token, nome, cappello: look.cappello, genere: look.genere, abito: look.abito, ins: INS ? 1 : undefined }); };
  w.onmessage = e => { const o = JSON.parse(e.data);
    if (o.t === 'altrove') { w.onclose = null; location.href = (o.ins ? '/insieme?s=' : '/?s=') + o.code; return; }
    if (INS) { if (o.t === 's') return INS.riceve(o.d); if (o.t === 'guida') return INS.guidaTu(o); if (o.t === 'ui') { if (INS.tv && INS.tv.scena && INS.tv.scena.inGioco && o.s.f !== 'lobby') return; for (const k of ['titolo', 'testo', 'sub']) if (o.s[k]) o.s[k] = dire(o.s[k]); } }
    if (o.t === 'dentro') { provo = 0; sess = { code: o.code, token: o.token }; mem.set('sess', JSON.stringify(sess)); mem.set('nome', o.io.nome); io = o.io; ui = ui || { f: 'attesa', titolo: 'Sei dentro!', testo: INS ? 'Un attimo…' : 'Guarda la TV.' }; sveglio(); history.replaceState(null, '', (INS ? '/insieme?s=' : '/?s=') + o.code); disegna(); if (INS) INS.entrato(); }
    if (o.t === 'io') { io = o.io; disegna(); }
    if (o.t === 'ui') { const f = ui && ui.f; ui = o.s; disegna(); }
    if (o.t === 'err') { avviso(o.m); if (o.via || !io) { w.onclose = null; w.close(); esci(); } } };
  w.onclose = () => { lascia(); if (!io && !(sess && sess.token)) return casa(); provo++; if (provo === 2) avviso('Collegamento perso. Riprovo…'); setTimeout(() => { if (ws === w) collega(); }, Math.min(3000, 500 * provo)); };
}
function esci() { if (INS) { mem.set('sess', null); io = ui = null; return setTimeout(INS.esci, 1500); } const c = sess && sess.code; io = ui = null; sess = null; mem.set('sess', null); casa(c); }
const SVG = {
  tabellone: '<path fill-rule="evenodd" d="M11 4h26a7 7 0 0 1 7 7v26a7 7 0 0 1-7 7H11a7 7 0 0 1-7-7V11a7 7 0 0 1 7-7zm3.500 6a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm19 0a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM24 19.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM14.500 29a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm19 0a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z"/>',
  scelta: '<path d="M5 9h9v9H5zM5 20h9v9H5zM5 31h9v9H5zM18 10h25v7H18zM18 21h25v7H18zM18 32h25v7H18z"/>', sprint: '<path d="M28 2 8 27h13l-3 19 22-27H26z"/>',
  maratona: '<path fill-rule="evenodd" d="M12 4h24v4h8c0 11-4 16-11 17-1 3-3 5-6 6v6h7v7H14v-7h7v-6c-3-1-5-3-6-6C8 24 4 19 4 8h8zm0 8H8c0 4 2 7 4 8zm24 0v8c2-1 4-4 4-8z"/>',
  armadio: '<path fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" d="M18 13a6 6 0 1 1 8 5.700c-1.300.6-2 1.500-2 3.300L5 34.500C3.500 36 4.500 39 7 39h34c2.500 0 3.500-3 2-4.500L24 22"/>',
  puzza: '<path d="M14 40C6 40 3 34 5 29c-3-5 1-11 7-11 1-7 9-11 15-8 6-3 13 2 13 8 5 2 6 9 2 12 1 6-4 11-10 9-4 4-13 4-18 1z"/>',
  scudo: '<path d="M24 3c6 4 11 5 17 5 1 18-5 29-17 37C12 37 6 26 7 8c6 0 11-1 17-5z"/>',
  ghianda: '<path d="M10 22h28c1 9-5 17-14 23C15 39 9 31 10 22z"/><path fill="#3a2118" fill-opacity=".62" d="M6 21c0-8 7-12 15-12l1-6h5l-1 6c9 0 16 4 16 12 0 2-1 3-3 3H9c-2 0-3-1-3-3z"/>',
}, icona = (n, c = '') => `<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true">${SVG[n]}</svg>`;
const medaglia = k => k ? `<span class="medaglia m${k}">${icona('ghianda')}</span>` : '';
const FIG = ['lancio', 'calcio', 'tronco', 'volley', 'orso', 'banda', 'eco', 'tamburo', 'bowling', 'ruba', 'pignatte', 'canestro', 'alveare', 'cardio', 'miniera', 'slalom', 'centra', 'raccolta', 'razzo', 'sprint', 'mira', 'memoria', 'pesca', 'equilibrio', 'forno', 'lampi'], figura = k => { const i = FIG.indexOf(k); return `background-position:${i % 5 * 25}% ${Math.floor(i / 5) * 20}%`; };
// Il guscio della home resta fermo; si riscrivono solo i pezzi che cambiano, così niente salti e lo scoiattolo continua a muoversi.
let passo = 1, armadio = false, scritto = {};
function metti(id, h) { if (scritto[id] === h) return false; scritto[id] = h; $(id).innerHTML = h; return true; }
function guscio(tipo) { if ($('guscio') && tel.dataset.tipo === tipo) return; scritto = {}; tel.dataset.tipo = tipo; tel.className = 'home';
  tel.innerHTML = `<div id="guscio"><header id="su"></header><div id="scena"><div class="raggi"></div><div class="ceppo"></div><div id="lati"></div></div><div id="corpo"></div><footer id="giu"></footer></div>`; palco(); }
function casa(cod) {
  tel.className = ''; $('guscio') && $('guscio').remove(); guscio('casa'); tel.style.setProperty('--mio', '#ff8a1f'); metti('su', LOGO);
  if (INS) {
    const c = urlCode || cod || '', nome = `<label>Il tuo nome<input type="text" id="nome" maxlength="12" autocomplete="given-name" value="${esc(mem.get('nome') || '')}" placeholder="Come ti chiami?" required></label>`, codice = `<input type="text" id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="CODICE" aria-label="Codice della partita" value="${esc(c)}">`;
    metti('corpo', `<form class="carta" id="f"><h2>${c ? 'Entra nella partita' : 'Ognuno sul suo dispositivo'}</h2>${nome}${c ? `<label>Codice${codice}</label><button class="via">Entra</button><button type="button" class="link scura" id="crea">Oppure creane una nuova</button>` : `<button type="button" class="via" id="crea">Crea una partita</button><div class="oppure"><span>Hai un codice?</span>${codice}<button class="mini">Entra</button></div>`}</form>`);
    const chi = () => { const n = $('nome').value.trim(); if (!n) { $('nome').focus(); avviso('Scrivi il tuo nome.'); } return n; };
    $('f').onsubmit = e => { e.preventDefault(); const n = chi(), k = $('cod').value.trim().toUpperCase(); if (!n) return; if (k.length !== 4) { $('cod').focus(); return avviso('Il codice ha 4 lettere.'); } SUONI.accendi(); INS.intero(); INS.mem.set(null); sess = { code: k }; collega(n); };
    $('crea').onclick = async e => { const n = chi(), b = e.currentTarget; if (!n || b.disabled) return; b.disabled = true; b.textContent = 'Un attimo…'; SUONI.accendi(); INS.intero(); const k = await INS.crea(); if (!k) { avviso('Non riesco a collegarmi. Riprova.'); return setTimeout(() => location.reload(), 1800); } sess = { code: k }; collega(n); };
    return; }
  if (solo) { metti('corpo', `<form class="carta" id="f"><h2>Contro il computer</h2><label>Il tuo nome<input type="text" id="nome" maxlength="12" autocomplete="given-name" value="${esc(mem.get('nome') || '')}" placeholder="Come ti chiami?" required></label><button class="via">Gioca</button></form>`); $('f').onsubmit = e => { e.preventDefault(); SUONI.accendi(); sess = { code: window.SOLO.codice() }; collega($('nome').value); }; return; }
  metti('corpo', `<form class="carta" id="f"><h2>Entra nel bosco</h2><label>Codice sulla TV<input type="text" id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(urlCode || cod || '')}" required></label><label>Il tuo nome<input type="text" id="nome" maxlength="12" autocomplete="given-name" value="${esc(mem.get('nome') || '')}" required></label><button class="via">Entra</button></form><button class="link" id="usaTv">Questo è lo schermo grande? Usalo come TV</button>`);
  $('f').onsubmit = e => { e.preventDefault(); sess = { code: $('cod').value.trim().toUpperCase() }; collega($('nome').value); }; $('usaTv').onclick = () => { SUONI.accendi(); tel.hidden = true; tel.innerHTML = ''; history.replaceState(null, '', '/tv'); TV.avvia(); };
}
const pezzo = (gr, k, nome, su) => `<button class="pezzo" data-look="${gr}:${k}" aria-pressed="${su}"><img alt="" data-mini="${gr}:${k}" src="${miniature.get(chiaveMini(gr + ':' + k)) || VUOTA}"><span>${nome}</span></button>`;
function lobby() {
  guscio('lobby'); const c = ui.sfida, D = GIOCHI.GIOCHI, capo = !!ui.capo, n = ui.n; tel.style.setProperty('--mio', A.COLORI[io.colore]); tel.dataset.passo = passo; tel.classList.toggle('aperto', armadio && passo === 1);
  metti('su', `<div class="riga"><nav>${[[1, 'Scoiattolo'], [2, 'Sfida']].map(([k, t]) => `<button data-passo="${k}" aria-pressed="${passo === k}"><b>${k}</b>${t}</button>`).join('')}</nav>${tastoMusica()}<button class="esci" data-esci>Esci</button></div>`);
  metti('lati', `<div class="targa ch">${esc(io.nome)}</div><button class="tondo sx" data-puzza>${icona('puzza')}<span>Puzzetta</span></button><button class="tondo dx" data-armadio aria-pressed="${armadio}">${icona('armadio')}<span>Armadio</span></button>`);
  if (passo === 1) { if (metti('corpo', armadio ? `<div class="carta guardaroba"><h3>Viso</h3><div class="fila">${Object.keys(A.VISI).map(k => pezzo('genere', k, A.VISI[k], io.genere === k)).join('')}</div><h3>Vestito</h3><div class="fila">${Object.keys(A.VESTITI).map(k => pezzo('abito', k, A.VESTITI[k], io.abito === k)).join('')}</div><h3>Cappello</h3><div class="fila">${Object.keys(A.CAPPELLI).map(k => pezzo('cappello', k, A.CAPPELLI[k], io.cappello === k)).join('')}</div></div>` : `<button class="invito" data-armadio>${icona('armadio')}<span><b class="ch">Cambia look</b>Viso, vestito e cappello</span></button>` + (INS ? INS.invito(sess.code) : ''))) { faiMiniature(); const s = tel.querySelectorAll('.pezzo[aria-pressed=true]'); s.forEach(b => { const f = b.parentNode; f.scrollLeft = b.offsetLeft - (f.clientWidth - b.clientWidth) / 2; }); } }
  else { const y = $('corpo').scrollTop, modi = Object.keys(GIOCHI.SFIDE), tutti = GIOCHI.disponibili(Math.max(2, n)), k = c.giochi.length;
    const carta = m => { const S = GIOCHI.SFIDE[m], min = GIOCHI.minuti(m, Math.max(2, n), k); return `<button class="sfida ${m}" ${capo ? `data-k="modo" data-v='"${m}"'` : 'disabled'} aria-pressed="${c.modo === m}">${icona(m)}<b class="ch">${S.nome}</b><span>${m === 'tabellone' ? 'Come il gioco dell’oca' : m === 'scelta' ? 'Scegli i giochi, fino a 15' : S.prove + ' giochi a sorpresa'}</span><i>${min ? `circa ${min} min` : 'decidi tu'}</i></button>`; };
    metti('corpo', `<h2 class="ch titolo">${capo ? 'Che sfida facciamo?' : `La sceglie ${esc(ui.capoNome || 'il capo')}`}</h2><div class="sfide ${capo ? '' : 'una'}">${(capo ? modi : [c.modo]).map(carta).join('')}</div>
    ${c.modo === 'scelta' ? `<div class="carta"><div class="riga"><h2>${capo ? 'I tuoi giochi' : 'I giochi'}</h2><span class="conta ${k ? '' : 'zero'}">${k} di ${GIOCHI.MAX_SCELTI}</span></div>${capo ? `<div class="riga due"><button class="mini" data-k="caso" data-v="1">Scegli a caso</button><button class="mini" data-k="svuota" data-v="1" ${k ? '' : 'disabled'}>Togli tutti</button></div>` : ''}<div class="giochi">${(capo ? tutti : c.giochi).map(id => `<button ${capo ? `data-k="gioco" data-v='"${id}"'` : 'disabled'} aria-pressed="${c.giochi.includes(id)}"><em style="${figura(id)}"></em><span>${D[id].nome}</span></button>`).join('')}</div>${capo && n % 2 && n > 1 ? '<p>Calcio e Volley tornano quando siete in numero pari.</p>' : ''}</div>` : ''}
    ${capo ? `<div class="carta riga ritmo"><h2>Velocità</h2><div class="doppio">${[[0, 'Normale'], [1, 'Veloce']].map(([a, t]) => `<button data-k="livello" data-v="${a}" aria-pressed="${c.livello === a}">${t}</button>`).join('')}</div></div>` : ''}
    <div class="carta"><h2>Nel bosco siete in ${ui.gente.length}</h2><div class="gente">${ui.gente.map(q => `<span style="--c:${A.COLORI[q.colore]}"><i></i>${esc(q.nome)}${capo && q.id !== io.id ? `<button data-f="${q.id}" aria-label="Fai uscire ${esc(q.nome)}">✕</button>` : ''}</span>`).join('')}</div></div>`) && ($('corpo').scrollTop = y); }
  const altro = `<button class="altro" data-passo="${passo === 1 ? 2 : 1}">${icona(passo === 1 ? c.modo : 'armadio')}<span>${passo === 1 ? 'Sfida' : 'Look'}</span></button>`, pronto = n > 1 && c.pronta;
  metti('giu', altro + (capo ? `<button class="via" data-via ${pronto ? '' : 'disabled'}>${pronto ? 'Si comincia!' : n < 2 ? solo ? 'Aggiungi un avversario' : 'Manca un amico' : 'Scegli un gioco'}<small>${pronto ? esc(c.nome + ' · ' + (c.info.match(/circa \d+ min/) || [''])[0]) : n < 2 ? solo ? 'Con il tasto + in alto' : INS ? 'Mandagli il link o il codice' : 'Fagli inquadrare il QR sulla TV' : 'Tocca le immagini qui sopra'}</small></button>` : `<div class="aspetta"><b>${esc(ui.capoNome || 'Il capo')} fa partire il gioco</b><small>${esc(c.nome)}</small></div>`));
}
let mosso = false; tel.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !$('guscio') || !io || !ui || ui.f !== 'lobby') return; const d = b.dataset; vibra(12);
  if ('invia' in d) return INS.condividi(sess.code, avviso); if ('qr' in d) return INS.qr(sess.code);
  if (d.passo) { passo = +d.passo; scritto.corpo = null; lobby(); $('corpo').scrollTop = 0; }
  else if ('armadio' in d) { armadio = !armadio; lobby(); }
  else if ('puzza' in d) { manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); festa = 1; }
  else if (d.look) { const [g, k] = d.look.split(':'); io[g] = k; mem.set('look', JSON.stringify({ cappello: io.cappello, genere: io.genere, abito: io.abito })); manda({ t: 'aspetto', [g]: k }); festa = .8; tel.querySelectorAll(`[data-look^="${g}:"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); if (g === 'genere') { lobby(); } }
  else if (d.k) { if (d.k === 'gioco' && ui.sfida.giochi.length >= GIOCHI.MAX_SCELTI && b.getAttribute('aria-pressed') === 'false') return avviso(`Hai già scelto ${GIOCHI.MAX_SCELTI} giochi: togline uno.`); cmd('cfg', d.k, JSON.parse(d.v)); }
  else if (d.f) { if (d.ok) cmd('fuori', 0, d.f); else { d.ok = 1; b.textContent = 'Fuori?'; setTimeout(() => { if (b.isConnected) { delete d.ok; b.textContent = '✕'; } }, 2500); } }
  else if ('via' in d) { if (INS) INS.intero(); cmd('via'); } else if ('esci' in d) { if (!d.ok) { d.ok = 1; b.textContent = 'Sicuro?'; setTimeout(() => { if (b.isConnected) { delete d.ok; b.textContent = 'Esci'; } }, 2500); return; } manda({ t: 'esci' }); esci(); } });
// ---- Lo scoiattolo dal vivo, in 3D: un solo motore per la scena grande e per le miniature dell'armadio.
let studio = null, festa = 0, gira = 0; const miniature = new Map(), VUOTA = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function motore() { if (studio !== null) return studio; try { const T = THREE, g = new T.WebGLRenderer({ antialias: true, alpha: true }); g.setSize(480, 548, false); g.domElement.id = 'vivo'; const s = new T.Scene(); s.add(new T.HemisphereLight('#ffe9d2', '#8a6a48', 2.1)); const l = new T.DirectionalLight('#ffd9a0', 2.5); l.position.set(2, 4, 5); const r = new T.DirectionalLight('#ff9d5c', 1.7); r.position.set(-4, 3, -4); s.add(l, r); const c = new T.PerspectiveCamera(30, 480 / 548, .1, 30), q = new A.Scoiattolo(), m = new A.Scoiattolo(); m.g.visible = false; s.add(q.g, m.g); studio = { g, s, c, q, m }; } catch { studio = false; } return studio; }
function vista(c, y, z) { c.position.set(0, y + .12, z); c.lookAt(0, y, 0); }
function ritrai(t) { const m = studio, q = m.q, o = io || { colore: 5, cappello: 'foglia', abito: 'eroe', genere: 'm' }; q.g.visible = true; m.m.g.visible = false; q.g.rotation.y = -.5 + Math.sin(t * .7) * .16 + gira; q.g.position.y = festa ? Math.abs(Math.sin(festa * 7)) * .22 : 0; q.posa({ t, um: festa || (!io && t % 6 < 1.6) ? 'felice' : '', colore: A.COLORI[o.colore], cappello: o.cappello, genere: o.genere, abito: o.abito }); vista(m.c, 1.2, 5.6); m.g.render(m.s, m.c); }
// Se il telefono fatica, i fotogrammi si diradano da soli e i tasti restano pronti.
let turno = 0;
function palco() { const m = motore(); if (!m) return; const v = m.g.domElement, mio = ++turno; $('scena').insertBefore(v, $('scena').children[1]); let da = null, vecchio = 0, pausa = 30;
  v.onpointerdown = e => { da = e.clientX; v.setPointerCapture(e.pointerId); }; v.onpointermove = e => { if (da !== null) { gira += (e.clientX - da) * .012; da = e.clientX; } }; v.onpointerup = v.onpointercancel = () => { da = null; };
  const giro = ms => { if (mio !== turno || !v.isConnected) return; if (document.hidden || !v.clientHeight) return setTimeout(() => requestAnimationFrame(giro), 200); const a = performance.now(), dt = Math.min(.1, (ms - vecchio) / 1000); vecchio = ms; festa = Math.max(0, festa - dt); if (da === null) gira *= Math.exp(-dt * .9); ritrai(ms / 1000); m.g.getContext().finish(); pausa = Math.min(500, Math.max(28, pausa * .7 + (performance.now() - a) * 2.4 * .3)); setTimeout(() => requestAnimationFrame(giro), pausa); }; requestAnimationFrame(giro); }
const chiaveMini = k => io.colore + io.genere + k; let coda = [];
function faiMiniature() { const m = motore(); if (!m) return; const parti = !coda.length; coda = [...tel.querySelectorAll('[data-mini]')].map(i => i.dataset.mini).filter(k => !miniature.has(chiaveMini(k))); if (parti && coda.length) requestAnimationFrame(unaMiniatura); }
function unaMiniatura() { const k = coda.shift(); if (!k || !io) { coda = []; return; } const m = studio, [g, v] = k.split(':'), o = { colore: io.colore, genere: io.genere, abito: 'sport', cappello: 'niente', [g]: v }, ch = chiaveMini(k); m.q.g.visible = false; m.m.g.visible = true; m.m.g.rotation.y = -.3; m.m.posa({ t: .3, colore: A.COLORI[o.colore], cappello: o.cappello, genere: o.genere, abito: o.abito });
  g === 'abito' ? vista(m.c, .5, 3.1) : g === 'genere' ? vista(m.c, 1.3, 2.9) : vista(m.c, 1.55, 3.35); m.g.render(m.s, m.c); const cv = document.createElement('canvas'); cv.width = cv.height = 160; cv.getContext('2d').drawImage(m.g.domElement, 0, 34, 480, 480, 0, 0, 160, 160); ritrai(performance.now() / 1000); const u = cv.toDataURL('image/png'); miniature.set(ch, u); tel.querySelectorAll(`[data-mini="${k}"]`).forEach(i => { i.src = u; }); if (coda.length) setTimeout(unaMiniatura, 20); }
// ---- Pulsante
// Rotella: nasce dove appoggi il dito, manda la direzione al massimo 20 volte al secondo.
function rotella(){
  const z=$('zona'),base=$('base'),pomo=base.firstChild,R=()=>base.offsetWidth/2;let id=null,cx=0,cy=0,v=[0,0],ultimo=[0,0],timer=null,quando=0;
  const manda1=()=>{timer=null;if(v[0]===ultimo[0]&&v[1]===ultimo[1])return;ultimo=v;quando=Date.now();manda({t:'j',x:+v[0].toFixed(2),y:+v[1].toFixed(2)})};
  const invia=()=>{const a=50-(Date.now()-quando);if(a<=0){clearTimeout(timer);manda1()}else if(!timer)timer=setTimeout(manda1,a)};
  const muovi=e=>{let x=e.clientX-cx,y=e.clientY-cy;const r=R(),m=Math.hypot(x,y);if(m>r){x*=r/m;y*=r/m}pomo.style.transform=`translate(${x}px,${y}px)`;v=[x/r,y/r];invia()};
  const ferma=e=>{if(e&&e.pointerId!==undefined&&e.pointerId!==id)return;id=null;v=[0,0];pomo.style.transform='';base.style.transform='';clearTimeout(timer);timer=null;manda1()};
  z.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{z.setPointerCapture(id)}catch{}const q=z.getBoundingClientRect(),r=R();cx=Math.max(q.left+r,Math.min(q.right-r,e.clientX));cy=Math.max(q.top+r,Math.min(q.bottom-r,e.clientY));base.style.transform=`translate(${cx-(q.left+q.width/2)}px,${cy-(q.top+q.height/2)}px)`;muovi(e)});
  z.addEventListener('pointermove',e=>{if(e.pointerId===id)muovi(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])z.addEventListener(n,ferma);
  fermaRotella=()=>{if(z.isConnected)ferma({})};
  const b=$('puz');b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.dataset.stato!=='via')return;b.classList.add('giu');vibra(25);manda({t:'b',d:1});manda({t:'b',d:0});setTimeout(()=>b.classList.remove('giu'),130)});
  for(const e of [z,b])e.oncontextmenu=q=>q.preventDefault();
}
let fermaRotella=()=>{};
let dito=null;
function vibra(ms){try{navigator.vibrate?.(ms)}catch{}}
function premi(e){
  if(e)e.preventDefault();
  if(premuto||ui?.f!=='btn'||ui.stato==='attesa'||(e&&e.button!==0))return;
  if(e){dito=e.pointerId;try{e.currentTarget.setPointerCapture(dito)}catch{}}
  premuto=true;manda({t:'b',d:1});
  const b=$('pulsante');b.classList.add('giu');b.setAttribute('aria-pressed','true');
  vibra(ui.gioco==='lancio'&&ui.stato==='via'?25:14);
}
function lascia(e){
  if(e){e.preventDefault();if(e.pointerId!==dito)return}
  if(!premuto)return;
  dito=null;premuto=false;manda({t:'b',d:0});
  const b=$('pulsante');if(b){b.classList.remove('giu');b.setAttribute('aria-pressed','false')}
}
window.addEventListener('blur',()=>{lascia();fermaRotella()});document.addEventListener('visibilitychange',()=>{if(document.hidden)fermaRotella()});window.addEventListener('pagehide',()=>lascia());
function mostraTasto(b){
  const stato=ui.stato||'pronto',prima=b.dataset.stato;
  b.dataset.stato=stato;b.querySelector('.ch').textContent=ui.testo;b.querySelector('p').textContent=ui.sub;
  b.setAttribute('aria-disabled',String(stato==='attesa'));
  if(stato==='via'&&prima!==stato)vibra(30);
  else if(prima==='attesa'&&stato==='pronto')vibra(23);
  if(ui.esito&&Number(b.dataset.esito||0)<ui.esito){
    const a=b.querySelector('strong');a.textContent=ui.delta>0?'+'+ui.delta+' pt':ui.delta<0?'−1 pt':'Mancato';
    a.animate?.([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-13px)'}],{duration:570});
    vibra(ui.delta>0?[20,32,20]:46);
  }
  b.dataset.esito=ui.esito||0;
}
// Dove il suono esce dal telefono ognuno può spegnere la sua musica (nella stessa stanza ne basta una).
const NOTA = no => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.5" cy="18" rx="3.2" ry="2.6" fill="currentColor"/><ellipse cx="16.5" cy="15.5" rx="3.2" ry="2.6" fill="currentColor"/>${no ? '<path d="M3 3l18 18" stroke="#ff7b5a" stroke-width="3" stroke-linecap="round"/>' : ''}</svg>`;
function tastoMusica() { return INS || solo ? `<button class="esci musi" data-musica aria-pressed="${!SUONI.spenta}" aria-label="Musica">${NOTA(SUONI.spenta)}</button>` : ''; }
document.addEventListener('click', e => { if (!e.target.closest('[data-musica]')) return; SUONI.accendi(); const si = SUONI.cambia(); for (const q of document.querySelectorAll('[data-musica]')) { q.innerHTML = NOTA(!si); q.setAttribute('aria-pressed', si); } avviso(si ? 'Musica accesa' : 'Musica spenta'); });
function testa() { return `<div class="testa"><span>${esc(io.nome)}${ui.sq ? ' · squadra ' + ui.sq : ''}</span>${INS && ui.f !== 'btn' ? tastoMusica() : ''}${ui.capo && ui.prova && ui.f === 'btn' ? '<button id="salta">Inizia la sfida</button>' : ui.capo ? '<button id="stop">Interrompi</button>' : ''}</div>`; }
// Mentre si aspetta: reazioni che volano sulla TV
let ultimaFaccina = 0;
function faccine() { const d = document.createElement('div'); d.className = 'faccine'; d.innerHTML = REAZIONI.LISTA.map(([, n], k) => `<button data-r="${k}" aria-label="${n}"><canvas width="120" height="120"></canvas></button>`).join(''); tel.append(d); d.querySelectorAll('button').forEach((b, k) => { const c = b.firstChild.getContext('2d'); c.translate(60, 60); REAZIONI.disegna(c, k, 48, .1); b.onclick = () => { if (Date.now() - ultimaFaccina < 380) return; ultimaFaccina = Date.now(); vibra(15); manda({ t: 'r', k }); b.classList.remove('su'); void b.offsetWidth; b.classList.add('su'); }; }); }
function disegna() {
  if (!io || !ui) return; if (INS) INS.gira(); if (ui.f !== 'btn') lascia(); if (ui.f === 'lobby') return lobby(); if ($('guscio')) { $('guscio').remove(); scritto = {}; } if (ui.f === 'regole') passo = 2;
  if (!solo) scrollTo(0, 0); tel.dataset.f = ui.f; tel.className = ui.f === 'btn' ? 'gioco' : ''; tel.style.setProperty('--mio', ui.sq ? (ui.sq === 'Rossi' ? '#e8433a' : '#2f7be0') : A.COLORI[io.colore]);
  // Bowling: due tasti, la puzzetta spinge la ghianda da quella parte.
  if(ui.f==='btn'&&ui.leva){
    let b=$('puz');
    if(!b){lascia();tel.innerHTML=testa()+'<div id="leva"><p></p><div id="zona"><div id="base"><i></i></div></div><button id="puz"><span class="ch"></span></button></div>';rotella();b=$('puz')}
    if(b.dataset.stato==='attesa'&&ui.stato==='via')vibra(18);
    b.dataset.stato=ui.stato;b.querySelector('.ch').textContent=ui.testo;$('leva').querySelector('p').textContent=ui.sub;
  }else if(ui.f==='btn'&&ui.doppio){
    if($('due'))return;
    lascia();tel.innerHTML=testa()+`<div id="due"><p>${esc(ui.sub)}</p>${[[-1,'◀','Sinistra'],[1,'▶','Destra']].map(([l,s,t])=>`<button data-l="${l}"><span class="ch">${s}</span><b>${t}</b></button>`).join('')}</div>`;
    vibra(30);
    let usato=false;
    $('due').querySelectorAll('button').forEach(b=>{
      const vai=e=>{e.preventDefault();if(usato)return;usato=true;b.classList.add('giu');vibra(25);manda({t:'b',d:1,l:+b.dataset.l});manda({t:'b',d:0})};
      b.addEventListener('pointerdown',vai);b.onkeydown=e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter'))vai(e)};b.oncontextmenu=e=>e.preventDefault();
    });
  }else if(ui.f==='btn'){
    let b=$('pulsante');
    if(b&&b.dataset.gioco===ui.gioco&&b.dataset.capo===String(!!ui.capo)){
      mostraTasto(b);return;
    }
    lascia();tel.innerHTML=testa()+'<button id="pulsante" aria-pressed="false"><strong></strong><span class="ch"></span><p></p></button>';
    b=$('pulsante');b.dataset.gioco=ui.gioco;b.dataset.capo=String(!!ui.capo);mostraTasto(b);
    b.addEventListener('pointerdown',premi);
    for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,lascia);
    b.oncontextmenu=e=>e.preventDefault();
    b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)premi()}};
    b.onkeyup=e=>{if(dito===null&&(e.key===' '||e.key==='Enter'))lascia()};
  }
  if (ui.f === 'regole') { tel.innerHTML = testa() + `<div class="centro"><div class="box"><h2>${esc(ui.nome)}</h2><p>${esc(ui.regola)}</p>${ui.dentro ? ui.comandi.map(x => `<p><b>${esc(x)}</b></p>`).join('') : '<p>Entri dal prossimo minigioco.</p>'}</div>${!ui.dentro ? '' : ui.pronto ? `<div class="sonopronto">✓ Sei pronto<small>${ui.provano ? 'Prima si fa una prova. ' : ''}${ui.mancano.length ? 'Aspettiamo ' + esc(ui.mancano.length > 3 ? ui.mancano.length + ' amici' : ui.mancano.join(', ')) : 'Si parte!'}</small></div>` : `<button class="via" id="pr">${ui.prova ? 'Inizia subito' : 'Sono pronto!'}</button>${ui.prova ? '<button class="b c" id="pv">Prima una prova di 10 secondi</button>' : ''}`}${ui.forza && (ui.pronto || !ui.dentro) && ui.mancano.length ? '<button class="b c" id="av">Parti senza aspettare</button>' : ''}</div>`; if ($('pv')) $('pv').onclick = () => { vibra(25); manda({ t: 'b', d: 1, l: 1 }); manda({ t: 'b', d: 0 }); }; if ($('pr')) $('pr').onclick = () => { vibra(25); manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); }; }
  if (ui.f === 'attesa') tel.innerHTML = testa() + `<div class="centro"><div class="box">${medaglia(ui.medaglia)}${ui.scudo ? `<span class="medaglia scudo">${icona('scudo')}</span>` : ''}<h2>${esc(ui.titolo)}</h2><p>${esc(ui.testo)}</p></div>${ui.capo && ui.avanti ? `<button class="b" id="av">${esc(ui.avanti)}</button>` : ''}</div>`;
  if (ui.f === 'podio') tel.innerHTML = `<div class="testa"><span>${esc(io.nome)}</span></div><div class="centro"><div class="box">${medaglia(ui.medaglia)}<h2>${esc(ui.titolo)}</h2>${ui.capo ? '<button class="b r" id="ri">Giochiamo ancora</button><button class="b c" id="me">Cambia sfida o look</button>' : `<p>${esc(ui.capoNome || '')} decide se fare un’altra partita.</p>`}<button class="b c" id="pz">Puzzetta della vittoria</button></div></div>`;
  if (ui.f === 'attesa' || (ui.f === 'regole' && ui.pronto) || ui.f === 'podio') faccine();
  if ($('av')) $('av').onclick = () => cmd('avanti'); if ($('ri')) $('ri').onclick = () => cmd('via'); if ($('me')) $('me').onclick = () => cmd('menu'); if ($('pz')) $('pz').onclick = () => { manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); };
  if ($('salta')) $('salta').onclick = () => cmd('avanti');
  if ($('stop')) $('stop').onclick = e => { const b = e.currentTarget; if (b.dataset.ok) cmd('menu'); else { b.dataset.ok = 1; b.textContent = 'Tocca ancora per uscire'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Interrompi'; } }, 2500); } };
}
setInterval(() => { if (io) manda({ t: 'ping' }); }, 25000);
// Comandi da tastiera per la partita contro il computer
window.TEL = { spara, mostra(s) { for (const k of ['titolo', 'testo', 'sub']) if (s[k]) s[k] = dire(s[k]); ui = s; disegna(); }, get io() { return io; }, get ui() { return ui; }, giu() { if (!io || !ui) return; if (ui.f === 'btn') { if (ui.leva) { manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); } else if (!ui.doppio) premi(); return; } const b = $('pr') || $('av') || $('ri') || tel.querySelector('[data-via]:not([disabled])'); if (b) b.click(); }, su() { lascia(); }, lato(l) { if (ui && ui.f === 'btn' && ui.doppio) { const b = tel.querySelector(`#due [data-l="${l}"]`); if (b) b.onkeydown({ repeat: false, key: ' ', preventDefault() {} }); } }, leva(x, y) { if (ui && ui.f === 'btn' && ui.leva) { manda({ t: 'j', x, y }); const i = $('base') && $('base').querySelector('i'); if (i) i.style.transform = `translate(${x * 60}%,${y * 60}%)`; } } };
if (/^\/(tv|leggera)$/.test(location.pathname)) TV.avvia(); else { tel.hidden = false; if (sess && sess.token && (!urlCode || urlCode === sess.code)) { tel.innerHTML = LOGO; collega(); } else { sess = null; casa(); } }
})();
