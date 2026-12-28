// Lo scoiattolo in 3D: tutto modellato qui con forme morbide, nessun file esterno. Guarda verso +z, alto circa 1,7.
(function (W) {
const COLORI = ['#e8433a', '#2f7be0', '#ffc62e', '#2ea55a', '#8a4fd0', '#ff8a1f', '#ff7fb5', '#1fbfb8', '#fff6e0', '#3d4a6b'];
const CAPPELLI = { ghianda: 'Ghianda', foglia: 'Foglia', fungo: 'Fungo', paglia: 'Paglia', festa: 'Festa', lana: 'Lana', corona: 'Corona', niente: 'Niente' };
const T = W.THREE; if (!T) { W.SCOIATTOLO = { COLORI, CAPPELLI }; return; }
const mat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .82 }, o)), G = {}, M = {};
const sfera = () => G.s || (G.s = new T.SphereGeometry(1, 28, 20));
function mesh(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; return o; }
const palla = (m, x, y, z, a, b, c) => mesh(sfera(), m, x, y, z, a, b, c);
function tornio(p, n = 28) { const s = new T.SplineCurve(p.map(q => new T.Vector2(q[0], q[1]))).getPoints(26); s.forEach(v => { v.x = Math.max(0, v.x); }); return new T.LatheGeometry(s, n); }
// Coda: tubo che si allarga lungo una S, con ciuffi e punta chiara
// Fibre corte a ventaglio. Un'unica geometria condivisa da tutti i giocatori.
function ciuffi(geo, testa) {
  const pos = geo.attributes.position, col = geo.attributes.color;
  const xyz = [], rgb = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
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
      n.set(v.x,0,v.z+.98).normalize();
      tinta.fromBufferAttribute(col,i);
    }
    const l = (testa ? .044 : .085)*(.55+rand());
    a.set(n.z,.22*(rand()-.5),-n.x).normalize().multiplyScalar(l*.35);
    b.copy(v).addScaledVector(n,l*.63);
    b.y += l*(testa ? -.84 : .78);
    v.addScaledVector(n,-.009);
    xyz.push(v.x-a.x,v.y-a.y,v.z-a.z,v.x+a.x,v.y+a.y,v.z+a.z,b.x,b.y,b.z);
    const shade=.78+rand()*.45;
    for(const f of [.8,.85,1.35])rgb.push(tinta.r*f*shade,tinta.g*f*shade,tinta.b*f*shade);
  }
  const out=new T.BufferGeometry();
  out.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  out.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  out.computeVertexNormals(); return out;
}
function coda() {
  const cv = new T.CatmullRomCurve3([[0, .3, -.2], [0, .2, -.55], [0, .5, -.95], [0, 1.05, -.98], [0, 1.5, -.86], [0, 1.85, -1.05], [0, 1.88, -1.46], [0, 1.66, -1.64]].map(p => new T.Vector3(...p))), N = 54, K = 32, P = [], C = [], I = [], a = new T.Color('#a94a22'), b = new T.Color('#d9743a'), d = new T.Color('#ffe2b4'), n = new T.Vector3(), X = new T.Vector3(1, 0, 0), q = new T.Color();
  for (let i = 0; i <= N; i++) { const t = i / N, p = cv.getPoint(t), tg = cv.getTangent(t); n.crossVectors(tg, X).normalize(); const r = (.1 + .36 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .03)), .8)) * (t > .985 ? .2 : 1);
    for (let k = 0; k <= K; k++) { const w = k / K * Math.PI * 2, f = r * (1 + .07 * Math.sin(w * 5 + t * 22) + .022 * Math.sin(t * 47)); P.push(p.x + Math.cos(w) * f * .92, p.y + n.y * Math.sin(w) * f, p.z + n.z * Math.sin(w) * f); q.copy(a).lerp(b, .5 + .5 * Math.sin(w)); if (t > .68) q.lerp(d, Math.max(0, Math.min(1, (t - .68) / .16 + .25 * Math.sin(w * 5)))); C.push(q.r, q.g, q.b); if (i < N && k < K) { const s = i * (K + 1) + k; I.push(s, s + 1, s + K + 1, s + 1, s + K + 2, s + K + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function prepara() {
  if (G.corpo) return; M.pelo = mat('#c4602d'); M.scuro = mat('#8f3f1e'); M.crema = mat('#ffe6bf'); M.nero = mat('#2a1712', { roughness: .25 }); M.bianco = mat('#ffffff', { roughness: .3 }); M.rosa = mat('#f0a08c'); M.dente = mat('#fffdf2', { roughness: .4 }); M.bocca = mat('#7c1f22'); M.coda = mat('#ffffff', { vertexColors: true, side: T.DoubleSide });
  G.corpo = tornio([[0, .1], [.3, .13], [.43, .36], [.37, .66], [.24, .9], [0, .98]]); G.maglia = tornio([[.415, .27], [.46, .4], [.41, .64], [.29, .86], [.24, .92]]); G.coda = coda(); G.piuma = ciuffi(G.coda,false); G.guance = ciuffi(sfera(),true);
  G.orecchio = tornio([[.0, -.02], [.13, 0], [.15, .12], [.08, .27], [0, .37]], 14); G.arto = new T.CapsuleGeometry(1, 1.6, 6, 14); G.dente = new T.BoxGeometry(.075, .12, .05); G.palpebra = new T.SphereGeometry(1, 20, 12, 0, 7, 0, Math.PI * .5);
  G.sorriso = new T.TorusGeometry(.1, .018, 8, 16, Math.PI);
  // Calotta per la foto: la parte davanti di una sfera, con la foto appoggiata sopra
  const v = new T.SphereGeometry(1, 30, 24, 0, Math.PI * 2, 0, 1.12); v.rotateX(Math.PI / 2); const p = v.attributes.position, u = v.attributes.uv, R = Math.sin(1.12); for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / R / 2, .5 + p.getY(i) / R / 2); G.volto = v; G.bordo = new T.TorusGeometry(R, .085, 10, 36);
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
class Scoiattolo {
  constructor() {
    prepara(); const g = this.g = new T.Group(), c = this.corpo = new T.Group(); g.add(c); this.mMaglia = mat('#e8433a', { roughness: .9 }); this.mMaglia.side = T.DoubleSide;
    this.coda = mesh(G.coda, M.coda); this.coda.add(new T.Mesh(G.piuma,M.coda)); c.add(this.coda); this.tronco = new T.Group(); c.add(this.tronco); this.tronco.add(mesh(G.corpo, M.pelo), mesh(G.maglia, this.mMaglia)); this.tronco.add(palla(M.crema, 0, .3, .17, .27, .2, .28));
    this.br = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .3, .78, .02); const m = mesh(G.arto, this.mMaglia, s * .03, -.1, 0, .1, .075, .1), k = mesh(G.arto, M.pelo, s * .04, -.27, .02, .075, .08, .075), h = palla(M.scuro, s * .05, -.42, .04, .105, .1, .1); b.add(m, k, h); c.add(b); return b; });
    this.gm = [-1, 1].map(s => { const b = new T.Group(); b.position.set(s * .2, .3, 0); b.add(palla(M.pelo, s * .03, -.03, 0, .19, .2, .21), palla(M.scuro, s * .04, -.23, .12, .14, .085, .25)); c.add(b); return b; });
    const t = this.testa = new T.Group(); t.position.set(0, 1.22, .06); c.add(t); t.add(palla(M.pelo, 0, 0, 0, .46, .42, .42),new T.Mesh(G.guance,M.coda));
    t.scale.set(1.13,1.08,1.09);
    this.orecchie=[];
    for (const s of [-1, 1]) { const o = new T.Group(); o.position.set(s * .29, .3, -.05); o.rotation.set(-.1, 0, -s * .3); o.add(mesh(G.orecchio, M.pelo, 0, 0, 0, 1, 1, .6), mesh(G.orecchio, M.rosa, 0, .02, .045, .62, .7, .45)); for (let i = -1; i < 2; i++) { const k = mesh(G.orecchio, M.scuro, i * .03, .27, 0, .22, .55, .22); k.rotation.z = -i * .35; o.add(k); } t.add(o); this.orecchie.push(o); }
    const v = this.muso = new T.Group(); t.add(v); v.add(palla(M.crema, -.13, -.15, .3, .2, .16, .17), palla(M.crema, .13, -.15, .3, .2, .16, .17), palla(M.nero, 0, -.055, .47, .075, .055, .05), mesh(G.dente, M.dente, -.04, -.285, .4), mesh(G.dente, M.dente, .04, -.285, .4)); this.bocca = palla(M.bocca, 0, -.27, .36, .12, .08, .08); v.add(this.bocca);
    for (const s of [-1, 1]) { v.add(palla(mat('#ef8f6a'), s * .33, -.1, .23, .075, .055, .05)); }
    this.occhi = [-1, 1].map(s => { const o = new T.Group(); o.position.set(s * .165, .08, .34); o.add(palla(M.bianco, 0, 0, 0, .125, .15, .09), palla(mat('#8b441f',{roughness:.21}),-s*.012,0,.056,.092,.118,.052),palla(M.nero,-s*.014,.007,.08,.068,.093,.042),palla(M.bianco,-.036,-.035,.119,.012,.012,.009), palla(M.bianco, .02, .048, .12, .028, .031, .014)); v.add(o); return o; });
    this.cig = [-1, 1].map(s => { const o = mesh(G.arto, M.scuro, s * .17, .27, .33, .028, .06, .028); o.rotation.z = Math.PI / 2 - s * .15; v.add(o); return o; });
    this.foto = new T.Group(); this.foto.visible = false; t.add(this.foto); this.mFoto = new T.MeshStandardMaterial({ roughness: .75, emissive: '#ffffff', emissiveIntensity: .32 }); this.foto.add(mesh(G.volto, this.mFoto, 0, -.01, .03, .43, .42, .43)); const b = mesh(G.bordo, M.crema, 0, -.01, .215, .43, .42, .43); this.foto.add(b);
    this.cap = new T.Group(); this.cap.position.set(0, .36, -.02); this.cap.rotation.x = -.08; t.add(this.cap); this.qualeCap = '';
  }
  // o: t, corre, gonfio, um, colore, cappello, img
  posa(o) {
    const t = o.t || 0, run = o.corre, w = t * 15, um = o.um, g = o.gonfio || 0; if (this.col !== o.colore) this.mMaglia.color.set(this.col = o.colore);
    if (this.qualeCap !== o.cappello) { this.qualeCap = o.cappello; this.cap.clear(); this.cap.add(cappello(o.cappello)); }
    if (this.img !== o.img) { this.img = o.img; if (this.mFoto.map) this.mFoto.map.dispose(); if (o.img) { const x = new T.Texture(o.img); x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; this.mFoto.map = this.mFoto.emissiveMap = x; } this.mFoto.needsUpdate = true; this.foto.visible = !!o.img; this.muso.visible = !o.img; }
    const b = Math.sin(t * 3.2) * .012; this.corpo.position.y = run ? Math.abs(Math.sin(w)) * .1 : 0; this.corpo.rotation.set(run ? .16 : 0, 0, run ? Math.sin(w) * .05 : um === 'ko' ? Math.sin(t * 7) * .12 : 0);
    this.tronco.scale.set(1 + g * .75 - b, 1 + g * .16 + b, 1 + g * .75 - b); this.testa.position.y = 1.22 + g * .15 + b; this.testa.rotation.set(run ? -.12 : g ? -.12 : 0, run ? 0 : Math.sin(t * .9) * .12, um === 'ko' ? Math.sin(t * 7 + 1) * .2 : um === 'felice' ? Math.sin(t * 8) * .1 : 0);
    const gioia=um==='felice', fase=t*8+(o.seme||0)*4;
    const salto=gioia ? Math.max(0,Math.sin(fase)) : 0;
    this.corpo.position.y += .31*salto;
    this.corpo.scale.set(1-.046*salto,1+.065*salto,1-.045*salto);
    this.orecchie.forEach((e,i)=>e.rotation.x=-.14+.15*Math.sin(t*4+i*.44)+salto*.28);
    this.coda.rotation.set(run ? -.26+.095*Math.sin(w-.6) : .064*Math.sin(t*3)-salto*.21,
      .29+.18*Math.sin(t*(run?6:2)), .09*Math.sin(t*3.1));
    this.gm.forEach((m, i) => { const a = Math.sin(w + i * Math.PI); m.rotation.x = run ? a * .95 : 0; m.position.set((i ? 1 : -1) * (.2 + g * .1), .3 + (run ? Math.max(0, Math.cos(w + i * Math.PI)) * .1 : 0), 0); });
    this.br.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * (.3 + g * .2); m.rotation.set(run ? -Math.sin(w + i * Math.PI) * 1 : 0, 0, um === 'felice' ? s * (2.45 + Math.sin(t * 10 + i) * .2) : um === 'urlo' ? s * 2.7 : s * (.28 + g * .55)); });
    const chiusi = um === 'ko' || um === 'sforzo' ? .22 : (t * .37 + (o.seme || 0)) % 1 > .965 ? .12 : 1; for (const e of this.occhi) e.scale.set(um === 'urlo' ? 1.2 : 1, chiusi * (um === 'urlo' ? 1.25 : 1), 1); this.cig.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = Math.PI / 2 - s * (um === 'sforzo' ? -.45 : um === 'ko' || um === 'urlo' ? .5 : .15); e.position.y = um === 'urlo' ? .32 : .27; }); this.bocca.scale.y = gioia ? .112 : um==='urlo' ? .135 : .042;
    this.bocca.position.z=.397;
    this.bocca.scale.x=gioia ? .145 : .095;
    if(um==='ko')this.testa.rotation.x=.24;
    if(gioia)this.testa.rotation.x=-.18-.12*salto;
  }
}
W.SCOIATTOLO = { Scoiattolo, COLORI, CAPPELLI, mat, mesh, palla, tornio };
})(window);
