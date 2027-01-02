// Lo scoiattolo in 3D: tutto modellato qui con forme morbide, nessun file esterno. Guarda verso +z, alto circa 1,7.
(function (W) {
const COLORI = ['#e8433a', '#2f7be0', '#ffc62e', '#2ea55a', '#8a4fd0', '#ff8a1f', '#ff7fb5', '#1fbfb8', '#fff6e0', '#3d4a6b'];
const CAPPELLI = { ghianda: 'Ghianda', foglia: 'Foglia', fungo: 'Fungo', paglia: 'Paglia', festa: 'Festa', lana: 'Lana', corona: 'Corona', niente: 'Niente' };
const VESTITI = { sport: 'Sportivo', salopette: 'Salopette', scout: 'Esploratore', gala: 'Elegante', eroe: 'Supereroe' }, VISI = { m: 'Maschio', f: 'Femmina' };
// ---- Grafica leggera: chiavette, TV e altri schermi con un chip da telefono. Stesse forme con meno facce, luce più semplice.
// Si accende da sola guardando la scheda grafica. Per forzarla: /tv?leggera oppure /tv?piena
W.LEGGERO = (() => { try {
  const q = location.search; if (/[?&]leggera/.test(q) || /\/leggera\/?$/.test(location.pathname)) return true; if (/[?&]piena/.test(q) || !/\/(tv|demo|allenamento|insieme)\/?$/.test(location.pathname)) return false;
  if (/\/insieme\/?$/.test(location.pathname) && matchMedia('(pointer:coarse)').matches) return true; // schermo piccolo: la differenza non si vede e la batteria dura di più
  if (/Android.*TV|GoogleTV|Google TV|CrKey|BRAVIA|AFT[A-Z]|SMART-TV|SmartTV|Tizen|Web0S|webOS|HbbTV/i.test(navigator.userAgent)) return true;
  const g = document.createElement('canvas').getContext('webgl'), e = g && g.getExtension('WEBGL_debug_renderer_info'), n = g ? String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; if (g) { const x = g.getExtension('WEBGL_lose_context'); x && x.loseContext(); }
  return /Mali|PowerVR|Adreno|VideoCore|Vivante|SwiftShader|llvmpipe|Basic Render/i.test(n);
} catch { return false; } })();
if (W.LEGGERO && W.THREE) { const O = W.THREE, T = W.THREE = Object.assign({}, O), n = (v, k, m) => v === undefined ? v : Math.max(Math.min(v, m), Math.round(v * k));
  T.SphereGeometry = function (r, a = 32, b = 16, ...z) { return new O.SphereGeometry(r, n(a, .42, 6), n(b, .42, 4), ...z); };
  T.IcosahedronGeometry = function (r, d = 0) { return new O.IcosahedronGeometry(r, Math.min(d, 1)); };
  T.CylinderGeometry = function (a, b, h, s = 32, ...z) { return new O.CylinderGeometry(a, b, h, n(s, .5, 6), ...z); };
  T.ConeGeometry = function (r, h, s = 32, ...z) { return new O.ConeGeometry(r, h, n(s, .5, 6), ...z); };
  T.TorusGeometry = function (r, t, a = 12, b = 48, ...z) { return new O.TorusGeometry(r, t, n(a, .5, 4), n(b, .5, 12), ...z); };
  T.RingGeometry = function (a, b, s = 32, ...z) { return new O.RingGeometry(a, b, n(s, .6, 14), ...z); };
  T.CircleGeometry = function (r, s = 32, ...z) { return new O.CircleGeometry(r, n(s, .6, 5), ...z); };
  T.CapsuleGeometry = function (r, l, a = 4, b = 8) { return new O.CapsuleGeometry(r, l, 2, n(b, .5, 6)); };
  T.LatheGeometry = function (p, s = 12, ...z) { return new O.LatheGeometry(p.filter((_, i) => i % 3 === 0 || i === p.length - 1), n(s, .45, 9), ...z); };
  T.MeshStandardMaterial = function (o = {}) { const { roughness, metalness, ...z } = o; return new O.MeshLambertMaterial(z); }; }
const T = W.THREE; if (!T) { W.SCOIATTOLO = { COLORI, CAPPELLI, VESTITI, VISI }; return; }
const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .82 }, o)), G = {}, M = {};
const sfera = () => G.s || (G.s = new T.SphereGeometry(1, 28, 20));
function mesh(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; }
const palla = (m, x, y, z, a, b, c) => mesh(sfera(), m, x, y, z, a, b, c);
function tornio(p, n = 28) { const s = new T.SplineCurve(p.map(q => new T.Vector2(q[0], q[1]))).getPoints(26); s.forEach(v => { v.x = Math.max(0, v.x); }); return new T.LatheGeometry(s, n); }
// Trame lineari condivise: le fibre seguono il verso della coda.
const trame = {};
function rivesti(m,tipo){
  if(W.LEGGERO)return;
  const stoffa=tipo==='maglia';
  if(!trame[tipo]){
    const k=document.createElement('canvas'), w=stoffa?128:512;
    k.width=k.height=w;
    const x=k.getContext('2d');x.fillStyle='#eee';x.fillRect(0,0,w,w);
    let seed=873;const R=()=> (seed=seed*16807%2147483647)/2147483647;
    if(stoffa){
      for(let i=0;i<w;i+=8)for(let j=0;j<w;j+=8){
        x.strokeStyle='#c2c2c2';x.lineWidth=2;
        x.beginPath();x.moveTo(i,j);x.lineTo(i+4,j+7);x.lineTo(i+8,j);x.stroke();
        x.fillStyle='#fff';x.fillRect(i+2,j+1,3,2);
      }
    }else{
      for(let i=0;i<18500;i++){
        const u=R()*w,v=R()*w,h=5+23*R(),d=Math.sin(u*.074+v*.028)*4+R()*3-1.5;
        x.lineWidth=.55+R()*1.25;x.strokeStyle=i%3?'rgba(75,75,75,.21)':'rgba(255,255,255,.82)';
        for(const y of v+h>w?[v,v-w]:[v]){
          x.beginPath();x.moveTo(u,y);x.quadraticCurveTo(u+d,y+h*.45,u+d*.8,y+h);x.stroke();
        }
      }
    }
    const map=new T.CanvasTexture(k);map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(stoffa?5:1,stoffa?2:1);map.anisotropy=4;trame[tipo]=map;
  }
  m.map=m.bumpMap=trame[tipo];m.bumpScale=stoffa ? .035 : .065;
  m.roughness=stoffa ? .87 : .74;
}
function baffi(v){
  if(W.LEGGERO)return;
  const m=M.baffi||(M.baffi=mat('#683924'));
  for(const s of [-1,1])for(let i=-1;i<=1;i++){
    const curva=new T.QuadraticBezierCurve3(
      new T.Vector3(s*.23,-.14+i*.032,.434),
      new T.Vector3(s*.38,-.13+i*.067,.468),
      new T.Vector3(s*(.55-.04*Math.abs(i)),-.16+i*.106,.394));
    const key='baffo'+s+':'+i;
    v.add(mesh(G[key]||(G[key]=new T.TubeGeometry(curva,6,.0045,4,false)),m));
  }
}
// Coda: tubo che si allarga lungo una S, con ciuffi e punta chiara
// Fibre corte a ventaglio. Un'unica geometria condivisa da tutti i giocatori.
function ciuffi(geo, testa) {
  if (W.LEGGERO) { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new T.Float32BufferAttribute([], 3)); return g; }
  const pos = geo.attributes.position, col = geo.attributes.color;
  const xyz = [], rgb = [], normali = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  const tinta = new T.Color(), n = new T.Vector3();
  let seed = 49;
  function rand() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
  for (let i=0; i<pos.count; i++) {
    v.fromBufferAttribute(pos,i);
    if (testa) {
      if (v.z > .48 || v.y > .84 || v.y < -.74) continue;
      n.copy(v); v.multiply(new T.Vector3(.46,.42,.42));
      tinta.set('#cb632c');
    } else {
      const t = Math.floor(i/33)/54;
      if(t<.09 || t>.96)continue;
      // Il pelo segue la sezione locale anche sulla punta ricurva.
      const opposto = Math.floor(i/33)*33+(i%33+16)%32;
      n.copy(v).sub(a.fromBufferAttribute(pos,opposto)).normalize();
      tinta.fromBufferAttribute(col,i);
    }
    const l = (testa ? .044 : .085)*(.55+rand());
    a.set(n.z,.22*(rand()-.5),-n.x).normalize().multiplyScalar(l*.22);
    b.copy(v).addScaledVector(n,l*.63);
    if(testa)b.y-=l*.84;
    else {
      const lungo=new T.Vector3().fromBufferAttribute(pos,i+33).sub(new T.Vector3().fromBufferAttribute(pos,i-33)).normalize();
      b.addScaledVector(lungo,l*.8);
    }
    for(let j=0;j<3;j++)normali.push(n.x,n.y,n.z);
    v.addScaledVector(n,-.009);
    xyz.push(v.x-a.x,v.y-a.y,v.z-a.z,v.x+a.x,v.y+a.y,v.z+a.z,b.x,b.y,b.z);
    const shade=.78+rand()*.45;
    for(const f of [.8,.85,1.35])rgb.push(tinta.r*f*shade,tinta.g*f*shade,tinta.b*f*shade);
  }
  const out=new T.BufferGeometry();
  out.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  out.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  out.setAttribute('normal',new T.Float32BufferAttribute(normali,3)); return out;
}
function coda() {
  const cv = new T.CatmullRomCurve3([[0, .3, -.2], [0, .2, -.55], [0, .5, -.95], [0, 1.05, -.98], [0, 1.5, -.86], [0, 1.85, -1.05], [0, 1.88, -1.46], [0, 1.66, -1.64]].map(p => new T.Vector3(...p))), N = W.LEGGERO ? 20 : 54, K = W.LEGGERO ? 12 : 32, P = [], C = [], I = [], a = new T.Color('#a94a22'), b = new T.Color('#d9743a'), d = new T.Color('#ffe2b4'), n = new T.Vector3(), X = new T.Vector3(1, 0, 0), q = new T.Color();
  for (let i = 0; i <= N; i++) { const t = i / N, p = cv.getPoint(t), tg = cv.getTangent(t); n.crossVectors(tg, X).normalize(); const r = (.1 + .36 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .03)), .8)) * (t > .985 ? .2 : 1);
    for (let k = 0; k <= K; k++) { const w = k / K * Math.PI * 2, f = r * (1 + .07 * Math.sin(w * 5 + t * 22) + .022 * Math.sin(t * 47)); P.push(p.x + Math.cos(w) * f * .92, p.y + n.y * Math.sin(w) * f, p.z + n.z * Math.sin(w) * f); q.copy(a).lerp(b, .5 + .5 * Math.sin(w)); if (t > .68) q.lerp(d, Math.max(0, Math.min(1, (t - .68) / .16 + .25 * Math.sin(w * 5)))); C.push(q.r, q.g, q.b); if (i < N && k < K) { const s = i * (K + 1) + k; I.push(s, s + 1, s + K + 1, s + 1, s + K + 2, s + K + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  if(!W.LEGGERO){
    const uv=[];
    for(let i=0;i<=N;i++)for(let j=0;j<=K;j++)uv.push(j/K,i/N);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  return g;
}
function prepara() {
  if (G.corpo) return; M.pelo = mat('#c4602d'); M.scuro = mat('#8f3f1e'); M.crema = mat('#ffe6bf'); M.nero = mat('#2a1712', { roughness: .25 }); M.bianco = mat('#ffffff', { roughness: .3 }); M.rosa = mat('#f0a08c'); M.dente = mat('#fffdf2', { roughness: .4 }); M.bocca = mat('#7c1f22'); M.coda = mat('#ffffff', { vertexColors: true, side: T.DoubleSide });
  rivesti(M.pelo,'pelo');rivesti(M.crema,'pelo');
  G.corpo = tornio([[0, .1], [.3, .13], [.43, .36], [.37, .66], [.24, .9], [0, .98]]); G.maglia = tornio([[.415, .27], [.46, .4], [.41, .64], [.29, .86], [.24, .92]]); G.coda = coda(); G.piuma = ciuffi(G.coda,false); G.guance = ciuffi(sfera(),true);
  G.orecchio = tornio([[.0, -.02], [.13, 0], [.15, .12], [.08, .27], [0, .37]], 14); G.arto = new T.CapsuleGeometry(1, 1.6, 6, 14); G.dente = new T.BoxGeometry(.075, .12, .05); G.palpebra = new T.SphereGeometry(1, 20, 12, 0, 7, 0, Math.PI * .5);
  G.sorriso = new T.TorusGeometry(.1, .018, 8, 16, Math.PI);
  // Cappelli
  G.cupola = tornio([[0, -.05], [.36, -.09], [.42, -.03], [.36, .12], [.2, .26], [0, .3]]); G.cono = new T.ConeGeometry(.24, .6, 22); G.falda = new T.CylinderGeometry(.62, .64, .05, 32); G.fungo = tornio([[0, -.05], [.2, -.06], [.5, -.05], [.52, .04], [.3, .28], [0, .36]]);
  const f = new T.Shape(); f.moveTo(0, -.45); f.bezierCurveTo(.42, -.3, .34, .22, 0, .5); f.bezierCurveTo(-.34, .22, -.42, -.3, 0, -.45); G.foglia = new T.ExtrudeGeometry(f, { depth: .035, bevelEnabled: true, bevelSize: .02, bevelThickness: .015, bevelSegments: 2 });
  const c = new T.CylinderGeometry(.3, .27, .26, 20, 1, true); G.corona = c; G.punta = new T.ConeGeometry(.075, .2, 8);
}
function cappello(t) {
  const g = new T.Group(), a = (...x) => g.add(...x);
  if (t === 'ghianda') { const m = mat('#7a4a25'); a(mesh(G.cupola, m, 0, .02, 0, 1.12)); a(mesh(G.arto, m, .02, .42, 0, .035, .06, .035)); for (let i = 0; i < 3; i++) for (let k = 0; k < 12 - i * 3; k++) { const w = (k + i * .5) / (12 - i * 3) * 6.283, r = .43 - i * .1; a(palla(m, Math.cos(w) * r, .04 + i * .11, Math.sin(w) * r, .07, .05, .07)); } }
  if (t === 'foglia') { const l = mesh(G.foglia, mat('#e0862a'), 0, .03, .05, .95); l.rotation.set(-1.75, 0, .25); const s = mesh(G.arto, mat('#7a4a25'), .1, .1, -.42, .025, .1, .025); s.rotation.x = -.9; a(l, s); }
  if (t === 'fungo') { a(mesh(G.fungo, mat('#dc3b30', { roughness: .5 }), 0, 0, 0, 1.02)); for (const [x, y, z, r] of [[0, .36, .05, .09], [.28, .24, .14, .08], [-.25, .26, .16, .07], [.05, .2, .4, .08], [-.2, .22, -.28, .09], [.25, .2, -.28, .07]]) a(palla(M.bianco, x, y, z, r, r * .55, r)); }
  if (t === 'paglia') { const m = mat('#edc266'); a(mesh(G.falda, m, 0, .02, 0)); a(palla(m, 0, .06, 0, .36, .3, .36)); const n = mesh(new T.TorusGeometry(.355, .045, 8, 28), mat('#e8433a'), 0, .1, 0); n.rotation.x = Math.PI / 2; a(n); }
  if (t === 'festa') { const m = mesh(G.cono, mat('#1fbfb8'), 0, .28, 0); a(m, palla(mat('#ffc62e'), 0, .6, 0, .09, .09, .09)); for (let i = 0; i < 7; i++) { const w = i * 2.4, y = .08 + i * .06, r = .24 * (1 - (y + .02) / .6); a(palla(M.bianco, Math.cos(w) * r, y, Math.sin(w) * r, .035, .035, .035)); } }
  if (t === 'lana') { const m = mat('#2f7be0', { roughness: 1 }); a(palla(m, 0, .02, 0, .41, .34, .41)); const n = mesh(new T.TorusGeometry(.38, .075, 10, 28), mat('#fff6e0', { roughness: 1 }), 0, .03, 0); n.rotation.x = Math.PI / 2; a(n, palla(mat('#fff6e0', { roughness: 1 }), 0, .4, 0, .12, .12, .12)); }
  if (t === 'corona') { const m = mat('#ffc62e', { roughness: .3, metalness: .45, side: T.DoubleSide }); a(mesh(G.corona, m, 0, .12, 0)); for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283; a(mesh(G.punta, m, Math.sin(w) * .29, .32, Math.cos(w) * .29)); a(palla(mat(['#e8433a', '#2f7be0', '#2ea55a'][i % 3], { roughness: .2 }), Math.sin(w) * .3, .12, Math.cos(w) * .3, .04, .04, .04)); } }
  return g;
}
// ---- Vestiti: strati sottili sopra la maglia del colore del giocatore, che resta sempre riconoscibile.
const giro = (k, p, da = 0, w = Math.PI) => G[k] || (G[k] = new T.LatheGeometry(new T.SplineCurve(p.map(q => new T.Vector2(q[0], q[1]))).getPoints(12), w === Math.PI ? 30 : 14, da - w, w * 2));
const tinta = (c, o) => { const k = 'v' + c + (o ? JSON.stringify(o) : ''); return M[k] || (M[k] = mat(c, Object.assign({ side: T.DoubleSide }, o))); };
const stella = () => { if (!G.stella) { const f = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .062 : .14; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } f.closePath(); G.stella = new T.ExtrudeGeometry(f, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 }); } return G.stella; };
const cuore = () => { if (!G.cuore) { const f = new T.Shape(); f.moveTo(0, -.1); f.bezierCurveTo(-.17, .02, -.1, .14, 0, .06); f.bezierCurveTo(.1, .14, .17, .02, 0, -.1); G.cuore = new T.ExtrudeGeometry(f, { depth: .02, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 }); } return G.cuore; };
const davanti = (g, m, y, z, rx = -.22) => { const o = mesh(g, m, 0, y, z); o.rotation.x = rx; return o; };
function vestito(tipo, f, maglia, col) {
  const g = new T.Group(), a = (...x) => g.add(...x), bianco = tinta('#fff6e6'), oro = tinta('#ffc62e', { roughness: .4 });
  const gonna = m => a(mesh(giro('gonna', [[.425, .47], [.5, .36], [.63, .17]]), m)), calzoni = m => a(mesh(giro('calzoni', [[.2, .085], [.36, .13], [.462, .3], [.462, .45]]), m));
  if (tipo === 'sport') { a(mesh(giro('riga', [[.466, .49], [.455, .55], [.438, .605]]), bianco)); a(davanti(stella(), oro, .72, .36)); f ? gonna(bianco) : calzoni(bianco); }
  if (tipo === 'salopette') { const j = tinta('#355fa6'); f ? gonna(j) : calzoni(j); a(mesh(giro('petto', [[.468, .42], [.45, .55], [.405, .7]], 0, .62), j)); for (const s of [-1, 1]) { a(mesh(giro('bret' + s, [[.41, .69], [.32, .84], [.265, .93]], s * .5, .13), j), palla(oro, s * .215, .7, .36, .035, .035, .025)); a(mesh(giro('bretd' + s, [[.465, .44], [.41, .69], [.265, .93]], Math.PI + s * .4, .12), j)); } a(f ? davanti(cuore(), tinta('#ff7fb5'), .56, .43) : mesh(giro('tasca', [[.486, .47], [.468, .56]], 0, .3), tinta('#27497f'))); }
  if (tipo === 'scout') { const k = tinta('#c79b57'), b = tinta('#6b3f22'); f ? gonna(k) : calzoni(k); a(mesh(giro('cinta', [[.468, .41], [.462, .48]]), b), palla(oro, 0, .445, .465, .06, .045, .02)); const n = tinta('#ffd23c'), t = mesh(new T.TorusGeometry(.27, .055, 8, 26), n, 0, .87, .01); t.rotation.x = Math.PI / 2 + .12; a(t, palla(b, 0, .8, .32, .05, .045, .04)); for (const s of [-1, 1]) { const o = mesh(G.punta, n, s * .06, .69, .38, 1, 1.15, .4); o.rotation.set(-.2, 0, Math.PI + s * .28); a(o); } const c = mesh(new T.TorusGeometry(.47, .025, 6, 36), b, 0, .58, 0, .98, .98, .98); c.rotation.set(Math.PI / 2, .62, 0); a(c, palla(b, .46, .3, .12, .1, .12, .14)); }
  if (tipo === 'gala') { if (f) { const bianco = tinta(col === '#fff6e0' ? '#ff7fb5' : '#fff6e6'); a(mesh(giro('abito', [[.43, .5], [.5, .34], [.7, .1]]), maglia)); for (let i = 0; i < 22; i++) { const h = i % 3, w = i * .857 + h, r = [.665, .56, .475][h], y = [.17, .28, .42][h]; a(palla(bianco, Math.sin(w) * r, y, Math.cos(w) * r, .037, .037, .037)); } a(mesh(giro('fascia', [[.445, .47], [.435, .54]]), bianco), palla(bianco, -.1, .51, .45, .1, .07, .035), palla(bianco, .1, .51, .45, .1, .07, .035), palla(oro, 0, .51, .48, .04, .04, .03)); for (let i = -4; i < 5; i++) a(palla(bianco, Math.sin(i * .27) * .3, .86 - .05 * Math.cos(i * .3), Math.cos(i * .27) * .3, .034, .034, .034)); }
    else { const n = tinta('#262235'); a(mesh(giro('camicia', [[.47, .455], [.45, .54], [.408, .68], [.275, .91]], 0, .4), bianco)); calzoni(n); for (const s of [-1, 1]) a(mesh(giro('bavero' + s, [[.452, .5], [.415, .68], [.29, .9]], s * .5, .16), n)); for (const y of [.52, .62, .72]) a(palla(n, 0, y, .445 - (y - .52) * .38, .022, .022, .018)); for (const s of [-1, 1]) { const o = mesh(G.punta, tinta('#d5273b'), s * .075, .82, .345, 1.05, .85, .7); o.rotation.z = s * Math.PI / 2; a(o); } a(palla(tinta('#d5273b'), 0, .82, .36, .04, .045, .035)); } }
  if (tipo === 'eroe') { const m = tinta(['#ffc62e', '#ff8a1f', '#e8433a', '#ff7fb5'].includes(col) ? '#4b3fc4' : '#e8332c'); a(mesh(giro('mantello', [[.27, .94], [.46, .74], [.62, .46]], Math.PI, 1.75), m)); const t = mesh(new T.TorusGeometry(.265, .045, 8, 26), m, 0, .9, 0); t.rotation.x = Math.PI / 2; a(t); a(mesh(giro('cinta', [[.468, .41], [.462, .48]]), oro)); const d = palla(bianco, 0, .68, .37, .15, .15, .035); d.rotation.x = -.25; a(d, davanti(f ? cuore() : stella(), oro, .685, .4, -.25)); f ? gonna(m) : calzoni(m); }
  return g;
}
// ---- Fusione: le parti rigide di un gruppo diventano un pezzo solo, con i colori scritti nei vertici. Stesso aspetto, molte meno chiamate alla scheda grafica.
const fusi = {}, sferette = {};
const leggera = r => r > .16 ? sfera() : (sferette[r > .06 ? 1 : 0] = sferette[r > .06 ? 1 : 0] || (r > .06 ? new T.SphereGeometry(1, 16, 11) : new T.SphereGeometry(1, 8, 6)));
const mFuso = { opaco: null, lucido: null, doppio: null };
function materiale(k) {
  if(k==='pelliccia' && !mFuso[k]){
    const m=mFuso[k]=mat('#fff',{vertexColors:true,side:T.DoubleSide});
    rivesti(m,'pelo');
  }
  return mFuso[k] || (mFuso[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: k === 'lucido' ? (W.LEGGERO ? .28 : .18) : .84, metalness: k === 'lucido' ? .08 : 0, side: k === 'doppio' ? T.DoubleSide : T.FrontSide })); }
function fondi(gr, chiave, tieni = [], maglia = null) {
  const pezzi = [], via = []; const scendi = (o, m) => { for (const f of o.children) { if (tieni.includes(f) || !f.visible) continue; f.updateMatrix(); const q = new T.Matrix4().multiplyMatrices(m, f.matrix); if (f.isMesh) pezzi.push([f, q]); scendi(f, q); } }; scendi(gr, new T.Matrix4());
  let F = fusi[chiave]; if (!F) { F = fusi[chiave] = {}; const v = new T.Vector3(), nm = new T.Matrix3(), c = new T.Color();
    for (const [o, q] of pezzi) { const mt = o.material, k = mt === maglia ? 'maglia' : !W.LEGGERO && (mt === M.pelo || mt === M.crema || o.geometry === G.coda) ? 'pelliccia' : mt.side === T.DoubleSide ? 'doppio' : mt.roughness < .45 ? 'lucido' : 'opaco', B = F[k] || (F[k] = { p: [], n: [], c: [], i: [], uv: [] }); let ge = o.geometry; if (ge === G.s) ge = leggera(Math.max(...v.setFromMatrixScale(q).toArray())); const P = ge.attributes.position, N = ge.attributes.normal, C = mt.vertexColors && ge.attributes.color, b = B.p.length / 3; nm.getNormalMatrix(q);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(q); B.p.push(v.x, v.y, v.z);
        if(!W.LEGGERO && (k==='pelliccia'||k==='maglia')){
          const uv=ge.attributes.uv;
          if(uv)B.uv.push(uv.getX(i),uv.getY(i));else B.uv.push(v.x,v.y);
        }
         v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); B.n.push(v.x, v.y, v.z); c.copy(mt.color); if (C) { c.r *= C.getX(i); c.g *= C.getY(i); c.b *= C.getZ(i); } B.c.push(c.r, c.g, c.b); }
      if (ge.index) for (let i = 0; i < ge.index.count; i++) B.i.push(b + ge.index.getX(i)); else for (let i = 0; i < P.count; i++) B.i.push(b + i); }
    for (const k in F) { const B = F[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); if (k !== 'maglia') g.setAttribute('color', new T.Float32BufferAttribute(B.c, 3)); if(B.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(B.uv,2));
      g.setIndex(B.i); F[k] = g; } }
  for (const f of gr.children.slice()) if (!tieni.includes(f)) gr.remove(f); for (const k in F) { const o = new T.Mesh(F[k], k === 'maglia' ? maglia : materiale(k)); o.castShadow = true; gr.add(o); } return gr;
}
class Scoiattolo {
  constructor() {
    prepara(); const g = this.g = new T.Group(), c = this.corpo = new T.Group(); g.add(c); this.mMaglia = mat('#e8433a', { roughness: .9 }); this.mMaglia.side = T.DoubleSide; rivesti(this.mMaglia,'maglia');
    this.coda = new T.Group(); this.coda.add(mesh(G.coda, M.coda), new T.Mesh(G.piuma, M.coda)); c.add(this.coda); this.tronco = new T.Group(); c.add(this.tronco); this.tronco.add(mesh(G.corpo, M.pelo), mesh(G.maglia, this.mMaglia)); this.tronco.add(palla(M.crema, 0, .3, .17, .27, .2, .28));
    this.br = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .3, .78, .02); const m = mesh(G.arto, this.mMaglia, s * .03, -.1, 0, .1, .075, .1), k = mesh(G.arto, M.pelo, s * .04, -.27, .02, .075, .08, .075), h = palla(M.scuro, s * .05, -.42, .04, .105, .1, .1); b.add(m, k, h); c.add(b); return b; });
    this.gm = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .2, .3, 0); b.add(palla(M.pelo, s * .03, -.03, 0, .19, .2, .21), palla(M.scuro, s * .04, -.23, .12, .14, .085, .25)); c.add(b); return b; });
    const t = this.testa = new T.Group(); t.position.set(0, 1.22, .06); c.add(t); t.add(palla(M.pelo, 0, 0, 0, .46, .42, .42),new T.Mesh(G.guance,M.coda));
    t.scale.set(1.13,1.08,1.09);
    this.orecchie=[];
    for (const s of [-1, 1]) { const o = new T.Group(); o.position.set(s * .29, .3, -.05); o.rotation.set(-.1, 0, -s * .3); o.add(mesh(G.orecchio, M.pelo, 0, 0, 0, 1, 1, .6), mesh(G.orecchio, M.rosa, 0, .02, .045, .62, .7, .45)); for (let i = -1; i < 2; i++) { const k = mesh(G.orecchio, M.scuro, i * .03, .27, 0, .22, .55, .22); k.rotation.z = -i * .35; o.add(k); } t.add(o); this.orecchie.push(o); }
    const v = this.muso = new T.Group(); t.add(v); baffi(v); v.add(palla(M.crema, -.13, -.15, .3, .2, .16, .17), palla(M.crema, .13, -.15, .3, .2, .16, .17), palla(M.nero, 0, -.055, .47, .075, .055, .05), mesh(G.dente, M.dente, -.04, -.285, .4), mesh(G.dente, M.dente, .04, -.285, .4)); this.bocca = palla(M.bocca, 0, -.27, .36, .12, .08, .08); v.add(this.bocca);
    for (const s of [-1, 1]) { v.add(palla(mat('#ef8f6a'), s * .33, -.1, .23, .075, .055, .05)); }
    this.occhi = [-1, 1].map(s => { const o = new T.Group(); o.position.set(s * .165, .08, .34); o.add(palla(M.bianco, 0, 0, 0, .125, .15, .09), palla(mat('#8b441f',{roughness:.21}),-s*.012,0,.056,.092,.118,.052),palla(M.nero,-s*.014,.007,.08,.068,.093,.042),palla(M.bianco,-.036,-.035,.119,.012,.012,.009), palla(M.bianco, .02, .048, .12, .028, .031, .014)); v.add(o); return o; });
    this.cig = [-1, 1].map(s => { const o = mesh(G.arto, M.scuro, s * .17, .27, .33, .028, .06, .028); o.rotation.z = Math.PI / 2 - s * .15; v.add(o); return o; });
    // Viso: ciglia e fiocco per lei, sopracciglia più folte per lui
    this.lei = new T.Group(); this.lei.name = 'lei'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const o = mesh(G.arto, M.nero, s * (.265 + i * .012), .2 - i * .055, .37 - i * .012, .014, .032, .014); o.rotation.z = -s * (.75 + i * .35); this.lei.add(o); } for (const s of [-1, 1]) this.lei.add(palla(tinta('#ff8f9e'), s * .33, -.1, .245, .085, .06, .05)); v.add(this.lei);
    this.fiocco = new T.Group(); this.fiocco.position.set(.39, .3, .16); this.fiocco.rotation.set(0, .5, -.45); { const m = tinta('#ff5f93'); for (const s of [-1, 1]) { const o = mesh(G.punta, m, s * .11, 0, 0, 1.35, 1.05, .8); o.rotation.z = s * Math.PI / 2; this.fiocco.add(o); } this.fiocco.add(palla(m, 0, 0, .01, .055, .06, .05)); } t.add(this.fiocco);
    this.abito = null; this.qualeAbito = '-';
    fondi(this.tronco, 'tronco', [], this.mMaglia); this.br.forEach((b, i) => fondi(b, 'braccio' + i, [], this.mMaglia)); this.gm.forEach((b, i) => fondi(b, 'gamba' + i)); this.orecchie.forEach((b, i) => fondi(b, 'orecchio' + i)); this.occhi.forEach((b, i) => fondi(b, 'occhio' + i)); fondi(this.coda, 'coda');
    fondi(this.lei, 'lei'); fondi(this.fiocco, 'fiocco'); fondi(v, 'muso', [this.bocca, this.lei, ...this.occhi, ...this.cig]);
    this.cap = new T.Group(); this.cap.position.set(0, .36, -.02); this.cap.rotation.x = -.08; t.add(this.cap); this.qualeCap = '';
  }
  // o: t, corre, gonfio, um, colore, cappello, genere, abito
  posa(o) {
    const t = o.t || 0, run = o.corre, w = t * 15, um = o.um, g = o.gonfio || 0; if (this.col !== o.colore) this.mMaglia.color.set(this.col = o.colore);
    if (this.qualeCap !== o.cappello) { this.qualeCap = o.cappello; this.cap.clear(); this.cap.add(fondi(cappello(o.cappello), 'cap' + o.cappello)); }
    const f = o.genere === 'f', va = (o.abito || '') + f + (o.abito === 'eroe' || o.abito === 'gala' ? o.colore : ''); if (this.qualeAbito !== va) { this.qualeAbito = va; if (this.abito) this.tronco.remove(this.abito); this.abito = o.abito ? fondi(vestito(o.abito, f, this.mMaglia, o.colore), 'ab' + va, [], this.mMaglia) : null; if (this.abito) this.tronco.add(this.abito); this.lei.visible = this.fiocco.visible = f; this.cig.forEach(e => e.scale.set(f ? .022 : .038, f ? .05 : .07, f ? .022 : .034)); }
    const b = Math.sin(t * 3.2) * .012; this.corpo.position.y = run ? Math.abs(Math.sin(w)) * .1 : 0; this.corpo.rotation.set(run ? .16 : 0, 0, run ? Math.sin(w) * .05 : um === 'ko' ? Math.sin(t * 7) * .12 : 0);
    this.tronco.scale.set(1 + g * .75 - b, 1 + g * .16 + b, 1 + g * .75 - b); this.testa.position.y = 1.22 + g * .15 + b; this.testa.rotation.set(run ? -.12 : g ? -.12 : 0, run ? 0 : Math.sin(t * .9) * .12, um === 'ko' ? Math.sin(t * 7 + 1) * .2 : um === 'felice' || um === 'alza' ? Math.sin(t * 8) * .06 : 0);
    const alza=um==='alza', gioia=um==='felice'||alza, fase=t*8+(o.seme||0)*4;
    const salto=gioia ? Math.max(0,Math.sin(fase)) : 0;
    this.corpo.position.y += .31*salto;
    this.corpo.scale.set(1-.046*salto,1+.065*salto,1-.045*salto);
    this.orecchie.forEach((e,i)=>e.rotation.x=-.14+.15*Math.sin(t*4+i*.44)+salto*.28);
    this.coda.rotation.set(run ? -.26+.095*Math.sin(w-.6) : .064*Math.sin(t*3)-salto*.21,
      .29+.18*Math.sin(t*(run?6:2)), .09*Math.sin(t*3.1));
    this.gm.forEach((m, i) => { const a = Math.sin(w + i * Math.PI); m.rotation.x = run ? a * .95 : 0; m.position.set((i ? 1 : -1) * (.2 + g * .1), .3 + (run ? Math.max(0, Math.cos(w + i * Math.PI)) * .1 : 0), 0); });
    this.br.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * (.3 + g * .2); m.scale.set(1, alza ? 2.35 : um === 'porta' ? 1.12 : 1, 1); m.rotation.set(run ? -Math.sin(w + i * Math.PI) * 1 : um === 'porta' ? -1.2 : 0, 0, alza ? s * (2.72 + Math.sin(t * 8) * .03) : um === 'porta' ? s * -.32 : um === 'felice' ? s * (2.45 + Math.sin(t * 10 + i) * .2) : um === 'urlo' || um === 'aria' ? s * 2.7 : s * (.28 + g * .55)); });
    const chiusi = um === 'ko' || um === 'sforzo' ? .22 : (t * .37 + (o.seme || 0)) % 1 > .965 ? .12 : 1; for (const e of this.occhi) e.scale.set(um === 'urlo' ? 1.2 : 1, chiusi * (um === 'urlo' ? 1.25 : 1), 1); this.cig.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = Math.PI / 2 - s * (um === 'sforzo' ? -.45 : um === 'ko' || um === 'urlo' ? .5 : .15); e.position.y = um === 'urlo' ? .32 : .27; }); this.bocca.scale.y = gioia ? .112 : um==='urlo' ? .135 : .042;
    this.bocca.position.z=.397;
    this.bocca.scale.x=gioia ? .145 : .095;
    if(um==='ko')this.testa.rotation.x=.24;
    if(gioia)this.testa.rotation.x=-.18-.12*salto;
  }
}
W.SCOIATTOLO = { Scoiattolo, COLORI, CAPPELLI, VESTITI, VISI, fondi, mat, mesh, palla, tornio };
})(window);
