// Il telefono: entri, scegli il cappello, fai la foto e poi hai un solo pulsante.
(function () {
const $ = i => document.getElementById(i), tel = $('tel'), A = SCOIATTOLO, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = { get(k) { try { return localStorage.getItem('sco_' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('sco_' + k) : localStorage.setItem('sco_' + k, v); } catch {} } };
const LOGO = '<h1 class="logo ch">Scoiattoliamo</h1>';
let ws, io = null, ui = null, sess = null, provo = 0, premuto = false, img = null, imgSrc = null, wl;
try { sess = JSON.parse(mem.get('sess') || 'null'); } catch {}
const urlCode = (new URLSearchParams(location.search).get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
let tt; const avviso = m => { const a = $('avviso'); a.textContent = m; a.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => a.classList.remove('on'), 3500); };
const manda = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }, cmd = (c, k, v) => manda({ t: 'cmd', c, k, v });
function sveglio() { try { navigator.wakeLock && !wl && navigator.wakeLock.request('screen').then(w => { wl = w; w.onrelease = () => { wl = null; }; }).catch(() => {}); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) lascia(); else if (io) { sveglio(); if (!ws || ws.readyState > 1) collega(); } });
function collega(nome) {
  if (ws) { ws.onclose = null; ws.close(); } const w = ws = new WebSocket(location.origin.replace(/^http/, 'ws'));
  w.onopen = () => manda({ t: 'entra', code: sess.code, token: sess.token, nome });
  w.onmessage = e => { const o = JSON.parse(e.data);
    if (o.t === 'dentro') { provo = 0; sess = { code: o.code, token: o.token }; mem.set('sess', JSON.stringify(sess)); mem.set('nome', o.io.nome); io = o.io; ui = ui || { f: 'attesa', titolo: 'Sei dentro!', testo: 'Guarda la TV.' }; foto(); sveglio(); history.replaceState(null, '', '/?s=' + o.code); disegna(); }
    if (o.t === 'io') { io = o.io; foto(); disegna(); }
    if (o.t === 'ui') { const f = ui && ui.f; ui = o.s; disegna(); }
    if (o.t === 'err') { avviso(o.m); if (o.via || !io) { w.onclose = null; w.close(); esci(); } } };
  w.onclose = () => { lascia(); if (!io && !(sess && sess.token)) return casa(); provo++; if (provo === 2) avviso('Collegamento perso. Riprovo…'); setTimeout(() => { if (ws === w) collega(); }, Math.min(3000, 500 * provo)); };
}
function esci() { const c = sess && sess.code; io = ui = null; sess = null; mem.set('sess', null); casa(c); }
function foto() { if (imgSrc === io.foto) return; imgSrc = io.foto; img = null; if (io.foto) { const i = new Image(); i.onload = () => { img = i; ritratti(); }; i.src = io.foto; } }
function casa(cod) {
  tel.className = ''; tel.innerHTML = LOGO + `<form class="box" id="f"><h2>Entra nel bosco</h2><label>Codice sulla TV<input type="text" id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${esc(urlCode || cod || '')}" required></label><label>Il tuo nome<input type="text" id="nome" maxlength="12" autocomplete="given-name" value="${esc(mem.get('nome') || '')}" required></label><button class="b">Entra</button></form><div class="box"><h2>Questo è lo schermo grande?</h2><p>Aprilo sulla TV o su un computer collegato alla TV: qui comparirà il gioco.</p><button class="b c" id="usaTv">Usa questo schermo come TV</button></div>`;
  $('f').onsubmit = e => { e.preventDefault(); sess = { code: $('cod').value.trim().toUpperCase() }; collega($('nome').value); }; $('usaTv').onclick = () => { SUONI.accendi(); tel.hidden = true; history.replaceState(null, '', '/tv'); TV.avvia(); };
}
const seg = (k, v, op) => `<div class="seg">${op.map(([a, t]) => `<button data-k="${k}" data-v='${JSON.stringify(a)}' aria-pressed="${a === v}">${t}</button>`).join('')}</div>`;
function lobby() {
  const g = ui.cfg, D = GIOCHI.GIOCHI; tel.className = '';
  tel.innerHTML = `<div class="testa"><span>${esc(io.nome)}</span><button id="esci">Esci</button></div>
  <div class="box"><div class="io"><canvas id="rit" width="300" height="340"></canvas><div><button class="b" id="fai">${io.foto ? 'Rifai la foto' : 'Metti la tua faccia'}</button>${io.foto ? '<button class="b c" id="togli">Togli la foto</button>' : ''}<button class="b c" id="pz">Prova la puzzetta</button></div></div><input type="file" id="file" accept="image/*" capture="user" hidden><span>Scegli il cappello</span><div class="cappelli">${Object.keys(A.CAPPELLI).map(t => `<button data-a="${t}" aria-pressed="${io.cappello === t}">${A.CAPPELLI[t]}</button>`).join('')}</div></div>
  ${g ? `<div class="box"><h2>Che partita facciamo?</h2>${ui.n>6||ui.n%2?`<span>${GIOCHI.disponibili(ui.n).length} prove disponibili.${ui.n%2?' Il volley si gioca in numero pari.':''}${ui.n>6?' La miniera arriva a 6 giocatori.':''}</span>`:''}${seg('livello',g.livello||0,[[0,'Classica'],[1,'Sprint']])}${seg('modo', g.modo, [['tabellone', 'Gioco da tavolo'], ['scelta', 'Personalizzata']])}${g.modo === 'tabellone' ? seg('lunghezza', g.lunghezza, [['corto', 'Corta', 4.3], ['medio', 'Media', 8.3], ['lungo', 'Lunga', 11.4]].map(([k, t, m]) => [k, `${t}<br>${Math.max(5, Math.round(m * (1.2 + ui.n * .05) / 5) * 5)} min`])) : `<button class="b c" data-k="tutti" data-v="true">Seleziona tutti i ${GIOCHI.disponibili(ui.n).length} giochi</button><span>Premi il nome per includere o escludere. Usa ▶ per scegliere una sola prova.</span><div class="scelte">${GIOCHI.disponibili(ui.n).map(k => `<div style="display:flex"><button style="flex:1" data-k="gioco"  data-v='"${k}"' aria-pressed="${g.giochi.includes(k)}">${D[k].nome}</button><button aria-label="Solo ${D[k].nome}" data-k="solo" data-v='"${k}"'>▶</button></div>`).join('')}</div><span>Quanti minigiochi?</span>${seg('round', g.round, [[1, 1],[3, 3], [5, 5], [8, 8], [12, 12], [GIOCHI.disponibili(ui.n).length,'Tutti']])}`}
  <button class="b r" id="via" ${ui.n < 2 ? 'disabled' : ''}>${ui.n < 2 ? 'Serve un altro giocatore' : 'Si comincia!'}</button>${seg('musica', g.musica, [[true, 'Musica'], [false, 'Solo rumori']])}${ui.gente && ui.gente.length ? `<span>Tocca un nome per farlo uscire</span><div class="gente">${ui.gente.map(p => `<button data-f="${p.id}">${esc(p.nome)}</button>`).join('')}</div>` : ''}</div>` : `<div class="box"><p>${esc(ui.capoNome || 'Chi è entrato per primo')} sceglie la partita e fa partire il gioco.</p></div>`}`;
  $('esci').onclick = () => { manda({ t: 'esci' }); esci(); }; $('fai').onclick = () => $('file').click(); $('file').onchange = e => { const f = e.target.files[0]; if (f) ritaglia(f); }; if ($('togli')) $('togli').onclick = () => manda({ t: 'aspetto', foto: null }); $('pz').onclick = () => { manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); };
  tel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => manda({ t: 'aspetto', cappello: b.dataset.a })); tel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => cmd('cfg', b.dataset.k, JSON.parse(b.dataset.v))); if ($('via')) $('via').onclick = () => cmd('via');
  tel.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (b.dataset.ok) cmd('fuori', 0, b.dataset.f); else { b.dataset.ok = 1; b.textContent = 'Sicuro?'; setTimeout(() => { if (b.isConnected) disegna(); }, 2500); } }); ritratti();
}
// Il ritratto in 3D: un solo fotogramma, ridisegnato quando cambi qualcosa.
let studio = null;
function ritratti() { const r = $('rit'); if (!r || !io) return; try { const T = THREE; if (!studio) { const g = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); g.setSize(300, 340, false); const s = new T.Scene(), c = new T.PerspectiveCamera(30, 300 / 340, .1, 30); c.position.set(0, 1.35, 4.9); c.lookAt(0, 1.02, 0); s.add(new T.HemisphereLight('#e4f4ff', '#9a7d45', 2)); const l = new T.DirectionalLight('#ffe2b0', 2.4); l.position.set(2, 4, 5); s.add(l); const q = new A.Scoiattolo(); q.g.rotation.y = -.3; s.add(q.g); studio = { g, s, c, q }; }
  studio.q.posa({ t: .3, colore: A.COLORI[io.colore], cappello: io.cappello, img }); studio.g.render(studio.s, studio.c); const x = r.getContext('2d'); x.clearRect(0, 0, 300, 340); x.drawImage(studio.g.domElement, 0, 0); } catch (e) { r.style.display = 'none'; } }
// ---- Foto: sposta e ingrandisci dentro il cerchio
function ritaglia(f) {
  const i = new Image(), u = URL.createObjectURL(f); i.onerror = () => avviso('Non riesco ad aprire questa foto. Provane un’altra.');
  i.onload = () => { URL.revokeObjectURL(u); const N = 480; let z = 1.25, x = 0, y = 0, g = null; const base = N / Math.min(i.width, i.height);
    tel.innerHTML = `<div class="box"><h2>Metti la faccia nel cerchio</h2><canvas id="cr" width="${N}" height="${N}" style="width:100%;touch-action:none;border-radius:16px"></canvas><label>Ingrandisci<input type="range" id="zo" min="1" max="4" step=".02" value="${z}"></label><button class="b" id="okf">Va bene</button><button class="b c" id="nof">Annulla</button></div>`; ritaglio = true;
    const cv = $('cr'), c = cv.getContext('2d'), met = q => { const k = base * z, w = i.width * k, h = i.height * k, mx = Math.max(0, (w - N) / 2), my = Math.max(0, (h - N) / 2); x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); q.drawImage(i, (N - w) / 2 + x, (N - h) / 2 + y, w, h); };
    const dis = () => { c.clearRect(0, 0, N, N); met(c); c.fillStyle = 'rgba(58,33,24,.6)'; c.beginPath(); c.rect(0, 0, N, N); c.moveTo(N * .97, N / 2); c.arc(N / 2, N / 2, N * .47, 0, Math.PI * 2, true); c.closePath(); c.fill('evenodd'); c.lineWidth = 6; c.strokeStyle = '#ffc62e'; c.beginPath(); c.arc(N / 2, N / 2, N * .47, 0, 7); c.stroke(); }; dis();
    cv.onpointerdown = e => { g = [e.clientX, e.clientY, x, y]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!g) return; const k = N / cv.clientWidth; x = g[2] + (e.clientX - g[0]) * k; y = g[3] + (e.clientY - g[1]) * k; dis(); }; cv.onpointerup = cv.onpointercancel = () => { g = null; }; $('zo').oninput = e => { z = +e.target.value; dis(); };
    $('nof').onclick = () => { ritaglio = false; disegna(); }; $('okf').onclick = () => { const p = document.createElement('canvas'); p.width = p.height = N; met(p.getContext('2d')); const q = document.createElement('canvas'); q.width = q.height = 200; q.getContext('2d').drawImage(p, N * .03, N * .03, N * .94, N * .94, 0, 0, 200, 200); ritaglio = false; manda({ t: 'aspetto', foto: q.toDataURL('image/jpeg', .82) }); disegna(); }; };
  i.src = u;
}
let ritaglio = false;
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
function testa() { return `<div class="testa"><span>${esc(io.nome)}${ui.sq ? ' · squadra ' + ui.sq : ''}</span>${ui.capo ? '<button id="stop">Interrompi</button>' : ''}</div>`; }
function disegna() {
  if (!io || !ui) return; if (ritaglio && ui.f === 'lobby') return; ritaglio = false; if (ui.f !== 'btn') lascia(); if (ui.f === 'lobby') { const y = scrollY; lobby(); scrollTo(0, y); return; }
  scrollTo(0, 0); tel.className = ui.f === 'btn' ? 'gioco' : ''; tel.style.setProperty('--mio', ui.sq ? (ui.sq === 'Rossi' ? '#e8433a' : '#2f7be0') : A.COLORI[io.colore]);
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
  if (ui.f === 'regole') { tel.innerHTML = testa() + `<div class="centro"><div class="box"><h2>${esc(ui.nome)}</h2><p>${esc(ui.regola)}</p>${ui.dentro ? ui.comandi.map(x => `<p><b>${esc(x)}</b></p>`).join('') : '<p>Entri dal prossimo minigioco.</p>'}${ui.gigante ? '<p><b>Sei il gigante!</b></p>' : ''}</div>${ui.capo ? '<button class="b" id="av">Siamo pronti</button>' : ''}</div>`; }
  if (ui.f === 'attesa') tel.innerHTML = testa() + `<div class="centro"><div class="box"><h2>${esc(ui.titolo)}</h2><p>${esc(ui.testo)}</p></div>${ui.capo && ui.avanti ? `<button class="b" id="av">${esc(ui.avanti)}</button>` : ''}</div>`;
  if (ui.f === 'podio') tel.innerHTML = `<div class="testa"><span>${esc(io.nome)}</span></div><div class="centro"><div class="box"><h2>${esc(ui.titolo)}</h2>${ui.capo ? '<button class="b r" id="ri">Giochiamo ancora</button><button class="b c" id="me">Cambia partita o personaggio</button>' : `<p>${esc(ui.capoNome || '')} decide se fare un’altra partita.</p>`}<button class="b c" id="pz">Puzzetta della vittoria</button></div></div>`;
  if ($('av')) $('av').onclick = () => cmd('avanti'); if ($('ri')) $('ri').onclick = () => cmd('via'); if ($('me')) $('me').onclick = () => cmd('menu'); if ($('pz')) $('pz').onclick = () => { manda({ t: 'b', d: 1 }); manda({ t: 'b', d: 0 }); };
  if ($('stop')) $('stop').onclick = e => { const b = e.currentTarget; if (b.dataset.ok) cmd('menu'); else { b.dataset.ok = 1; b.textContent = 'Tocca ancora per uscire'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Interrompi'; } }, 2500); } };
}
setInterval(() => { if (io) manda({ t: 'ping' }); }, 25000);
if (location.pathname === '/tv') TV.avvia(); else { tel.hidden = false; if (sess && sess.token && (!urlCode || urlCode === sess.code)) { tel.innerHTML = LOGO; collega(); } else { sess = null; casa(); } }
})();
