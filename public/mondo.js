// Il bosco in 3D: luci, alberi, oggetti e telecamera. Sopra c'è un canvas piatto per nomi, tempo e scritte.
(function (W) {
const T = W.THREE, S = W.SCOIATTOLO, INK = '#3a2118', L = 1280, H = 720; if (!T) return;
const { mat, mesh, palla, tornio, COLORI } = S; let r, sc, cam, c, sole, scenari = {}, ora = null, vivo = [], scala = 1, gradino = 0, tempi = [], media = 0, male = 0, inizio = 0, salta = 0, fermo = false, a30 = !!W.LEGGERO && !W.INSIEME, quando = 0, scarto = 0; const GRADI = W.LEGGERO ? [[.8, 0], [.65, 0], [.5, 0], [.4, 0]] : [[1, 2048], [.8, 2048], [.7, 1024], [.7, 0], [.5, 0]]; // quanti punti, quanto sono fini le ombre
const seme = n => { let x = n * 9301 + 49297; return () => (x = (x * 9301 + 49297) % 233280) / 233280; };
const tela = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
// ---- Oggetti ripetuti: si riusano da un fotogramma all'altro
const vasche = {}; function prendi(tipo, crea) { const v = vasche[tipo] || (vasche[tipo] = { l: [], n: 0 }); let o = v.l[v.n]; if (!o) { o = crea(); v.l.push(o); sc.add(o.g || o); } v.n++; (o.g || o).visible = true; return o; }
const sco = new Map();
function scoiattolo(p, o) { let q = sco.get(p.id); if (!q) { q = new S.Scoiattolo(); q.ang = o.ang || 0; q.g.rotation.order = 'YXZ'; sco.set(p.id, q); sc.add(q.g); }
  let d = (o.ang || 0) - q.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); q.ang = o.subito ? o.ang || 0 : q.ang + d * .22; q.g.visible = true; q.usato = 1; q.g.position.set(o.x, o.y || 0, o.z); q.g.rotation.set(o.rx || 0, q.ang, o.rz || 0); q.g.scale.setScalar(o.s || 1);
  if (W.MIO === p.id) M.qui = [o.x, (o.y || 0) + 2.35 * (o.s || 1), o.z];
  q.coda.scale.setScalar(o.coda || 1); q.posa({ t: o.t, corre: o.corre, gonfio: o.gonfio, um: o.um, colore: o.colore || COLORI[p.colore], cappello: p.cappello, genere: p.genere, abito: p.abito, seme: p.colore * .13 }); premio(q, o.premio, o.um === 'alza', p.cappello); return q; }
// La ghianda vinta sta in mano: il primo la alza al cielo, gli altri la tengono davanti.
function premio(q, tipo, su, cap) { if (q.pr !== tipo) { q.pr = tipo; if (q.gp) q.corpo.remove(q.gp); q.gp = tipo ? faiGhianda(tipo) : null; if (q.gp) q.corpo.add(q.gp); } if (!q.gp) return; if (su) { q.gp.position.set(0, { festa: 2.98, fungo: 2.72, corona: 2.76, ghianda: 2.72, lana: 2.7 }[cap] || 2.6, .1); q.gp.scale.setScalar(.95); q.gp.rotation.set(0, 0, Math.sin(performance.now() / 260) * .1); } else { q.gp.position.set(0, .72, .72); q.gp.scale.setScalar(.52); q.gp.rotation.set(.1, 0, 0); } }
let gNube, mNube; function nube(x, y, z, r0, v) { const q = prendi('nube', () => { if (!gNube) { gNube = new T.IcosahedronGeometry(1, 2); } const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#b9d84a', transparent: true, roughness: 1, emissive: '#6f8f1c', emissiveIntensity: .35, depthWrite: false }); for (let i = 0; i < 8; i++) { const a = i / 7 * 6.283, b = new T.Mesh(gNube, m); i < 7 ? (b.position.set(Math.cos(a) * .62, (i % 3) * .22, Math.sin(a) * .62), b.scale.setScalar(.4 + (i % 2) * .1)) : (b.position.y = .25, b.scale.setScalar(.6)); g.add(b); } g.userData.m = m; return g; }); v = Math.min(1, Math.max(0, v)); q.position.set(x, y + v * .5, z); q.scale.setScalar(r0 * (.35 + .65 * Math.sqrt(v))); q.rotation.y = v * 1.2 + x; q.userData.m.opacity = .85 * (1 - v * v); }
let gFr; function freccia(x, y, z, a, col, piena, k = 1) { const q = prendi('fr', () => { if (!gFr) { const f = new T.Shape(); f.moveTo(1.42, 0); f.lineTo(.8, -.36); f.lineTo(.95, 0); f.lineTo(.8, .36); f.closePath(); gFr = new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: false }); gFr.rotateX(-Math.PI / 2); } const g = new T.Group(), m = new T.MeshBasicMaterial(), b = new T.Mesh(gFr, new T.MeshBasicMaterial({ color: INK })); b.scale.set(1.09, .6, 1.3); b.position.x = -.09; g.add(b, new T.Mesh(gFr, m)); g.userData.m = m; return g; }); q.position.set(x, y + .06, z); q.rotation.y = -a; q.scale.setScalar(k); q.userData.m.color.set(piena ? '#ffffff' : col); }
let gAn; function anello(x, y, z, r0, col, v) { const q = prendi('an', () => { gAn = gAn || new T.RingGeometry(.84, 1, 40).rotateX(-Math.PI / 2); return new T.Mesh(gAn, new T.MeshBasicMaterial({ transparent: true })); }); q.position.set(x, y + .035, z); q.scale.setScalar(r0 * (.4 + .6 * v)); q.material.color.set(v >= 1 ? col : '#ffffff'); q.material.opacity = v >= 1 ? 1 : .55; }
let GG; function faiGhianda(oro) { if (oro === 'argento' || oro === 'bronzo') { const a = oro === 'argento', g = faiGhianda(true), m = GG[oro] || (GG[oro] = [mat(a ? '#e3eaf2' : '#d98048', { roughness: .22, metalness: .5, emissive: a ? '#5c6a7c' : '#7a3410', emissiveIntensity: .35 }), mat(a ? '#a9b6c6' : '#a4542a', { roughness: .32, metalness: .5, emissive: a ? '#3d4858' : '#4f1f08', emissiveIntensity: .3 })]); g.children.forEach((o, i) => { o.material = m[i ? 1 : 0]; }); return g; } if (!GG) GG = { n: tornio([[0, -.62], [.05, -.52], [.3, -.32], [.4, .02], [.36, .26], [0, .3]]), c: tornio([[0, .12], [.4, .1], [.47, .2], [.38, .4], [.18, .52], [0, .54]]), g: new T.CapsuleGeometry(.05, .16, 4, 8), m: mat('#d98d34', { roughness: .35 }), k: mat('#754521'), o: mat('#ffc928', { roughness: .18, metalness: .55, emissive: '#a86a00', emissiveIntensity: .35 }), ok: mat('#e09a12', { roughness: .3, metalness: .5, emissive: '#7a4500', emissiveIntensity: .3 }) }; const g = new T.Group(); g.add(mesh(GG.n, oro ? GG.o : GG.m), mesh(GG.c, oro ? GG.ok : GG.k), mesh(GG.g, oro ? GG.ok : GG.k, .03, .62, 0)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(palla(oro ? GG.ok : GG.k, Math.cos(a) * .44, .22, Math.sin(a) * .44, .075, .06, .075)); } return g; }
function ghianda(x, y, z, s, t, oro) { const q = prendi(oro ? 'go' : 'gh', () => oro ? faiGhianda(oro) : S.fondi(faiGhianda(false), 'gh')); q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.set(0, t || 0, .18); }
let FG; function fungone(x, y, z, s, k, oro) { const q = prendi(oro ? 'fungoneOro' : 'fungone', () => { if (!FG) FG = { c: tornio([[0, -.1], [.35, -.12], [1, -.04], [.92, .28], [.5, .5], [0, .58]]), g: tornio([[0, 0], [.42, 0], [.32, .3], [.36, .62], [0, .64]]), m: mat('#dc3b30', { roughness: .5 }), n: mat('#fff0d2'), w: mat('#fff') }; const g = new T.Group(), h = new T.Group(); h.position.y = .5; h.add(mesh(FG.c, oro ? mat('#ffc62e', { roughness: .25, emissive: '#b36a00', emissiveIntensity: .45 }) : FG.m)); for (const [a, b, e] of [[0, .56, 0], [.55, .42, .3], [-.5, .42, .35], [.1, .3, .82], [-.35, .42, -.5], [.8, .2, -.2], [-.85, .2, 0]]) h.add(palla(FG.w, a, b, e, .14, .06, .14)); g.add(mesh(FG.g, FG.n), h); return g; }); q.position.set(x, y, z); q.scale.set(s * (2 - k), s * k * (y ? .75 : 1), s * (2 - k)); }
let gPalo, mPalo; function palo(x, h, r0) { const q = prendi('palo', () => { if (!gPalo) { const b = new T.MeshStandardMaterial({ map: corteccia(), roughness: 1 }), t = new T.MeshStandardMaterial({ map: cerchi('#e8c08a', 6), roughness: .9 }); gPalo = new T.CylinderGeometry(1, 1.12, 1, 24); mPalo = [b, t, b]; } const g = new T.Group(), o = new T.Mesh(gPalo, mPalo); o.castShadow = o.receiveShadow = true; const s = mesh(new T.CylinderGeometry(.13, .2, 1.1, 8), mat('#7a4c2c'), .95, .2, 0); s.rotation.z = -1; g.userData.o = o; g.userData.s = s; g.add(o, s, palla(mat('#d7602a'), 1.5, .55, 0, .42, .32, .42)); g.userData.f = g.children[2]; return g; }); q.position.set(x, 0, 0); const u = q.userData; u.o.scale.set(r0, h, r0); u.o.position.y = h / 2; u.s.position.y = h * .62; u.f.position.y = h * .62 + .35; }
function ape(x, y, z, t, s = 1) { const q = prendi('ape', () => { const g = new T.Group(), G1 = mat('#ffc62e', { roughness: .5 }), n = mat('#2a1712', { roughness: .4 }), w = new T.MeshStandardMaterial({ color: '#eaf7ff', transparent: true, opacity: .75 }); g.add(palla(G1, 0, 0, 0, .85, .62, .62)); for (const a of [-.15, .32]) { const o = mesh(new T.TorusGeometry(.55, .11, 10, 28), n, a, 0, 0, .98, .98, 1); o.rotation.y = Math.PI / 2; g.add(o); } g.add(palla(n, .92, 0, 0, .2, .07, .07), palla(mat('#fff'), -.68, .18, .3, .2, .24, .14), palla(n, -.8, .17, .36, .09, .13, .1), palla(mat('#fff'), -.68, .18, -.3, .2, .24, .14)); const b = palla(n, -.72, .46, .32, .22, .05, .06); b.rotation.z = .5; g.add(b); g.userData.a = [-1, 1].map(s => { const o = palla(w, .15, .68, s * .28, .3, .5, .07); g.add(o); return o; }); return g; }); q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.y = .35; q.userData.a.forEach((o, i) => { o.rotation.x = (i ? 1 : -1) * (.5 + Math.sin(t * 60) * .45); }); }
let gFo; function cerchio(x, y, z, t) { const q = prendi('cerchio', () => { const g = new T.Group(); g.add(mesh(new T.TorusGeometry(1.45, .13, 10, 40), mat('#2ea55a'))); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, o = palla(mat(['#ffc62e', '#ff8a1f', '#7fc250', '#e8433a'][i % 4]), Math.cos(a) * 1.45, Math.sin(a) * 1.45, 0, .34, .16, .2); o.rotation.z = a + 1; g.add(o); } return g; }); q.position.set(x, y, z); q.rotation.set(0, 1.05, Math.sin(t * 2 + x) * .2); }
// Sagoma della ghianda sempre leggibile, anche durante i rimbalzi.
function pallone(x,y,z,r0,vx,vz,dt) {
  const q=prendi('pallone',()=>{
    const g=faiGhianda(false);
    const polpa=g.children[0]; polpa.material=mat('#ffad24',{roughness:.24,emissive:'#ab4200',emissiveIntensity:.28});
    g.children[2].rotation.z=-.42;
    g.add(mesh(new T.TorusGeometry(.426,.035,8,32),mat('#ffe37b'),0,.126,0));
    g.children.at(-1).rotation.x=Math.PI/2;
    return g;
  });
  const v=Math.hypot(vx,vz);
  q.position.set(x,y+.13,z); q.scale.setScalar(r0*2.08);
  q.rotation.y+=dt*v*1.6; q.rotation.z=.42+.17*Math.sin(q.rotation.y); q.rotation.x=-.36;
}

// ---- Oggetti dei giochi nuovi
const perColore = {}, matC = (c, o) => perColore[c] || (perColore[c] = mat(c, o));
let gRamo; function ramo(x, y, w) { const q = prendi('ramo', () => { if (!gRamo) { gRamo = new T.CylinderGeometry(.34, .38, 1, 18); gRamo.rotateZ(Math.PI / 2); } const b = new T.MeshStandardMaterial({ map: corteccia(), roughness: 1 }), t = new T.MeshStandardMaterial({ map: cerchi('#e8c08a', 5) }), g = new T.Group(), o = new T.Mesh(gRamo, [b, t, t]); o.castShadow = o.receiveShadow = true; g.add(o); const f = [-1, 1].map(s => { const k = new T.Group(); for (let i = 0; i < 4; i++) k.add(palla(matC(CH[(i * 2 + (s > 0 ? 1 : 0)) % 6]), s * (.1 + i * .16), -.35 - (i % 2) * .3, -.5 - i * .1, .55, .42, .5)); g.add(k); return k; }); g.userData = { o, f }; return g; }); q.position.set(x, y - .36, 0); q.userData.o.scale.x = w * 2; q.userData.f.forEach((k, i) => { k.position.x = (i ? 1 : -1) * w * .82; }); }
let gCorda; function corda(ax, ay, az, bx, by, bz, r0 = .05, col = '#c79a5b') { const q = prendi('corda', () => { gCorda = gCorda || new T.CylinderGeometry(1, 1, 1, 8); const m = new T.Mesh(gCorda, matC('#c79a5b')); m.castShadow = true; return m; }), d = new T.Vector3(bx - ax, by - ay, bz - az), l = d.length(); q.material = matC(col); q.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l)); q.scale.set(r0, l, r0); }
const PIG = [['#e8433a', '#ffd15c'], ['#2f7be0', '#fff4d9'], ['#ff7fb5', '#fff4d9'], ['#1fbfb8', '#ffc62e'], ['#8a4fd0', '#ffd15c']]; let gPig;
function pignatta(x, y, k, oro, a) { const q = prendi('pignatta', () => { gPig = gPig || { v: tornio([[0, -.72], [.35, -.68], [.7, -.25], [.62, .22], [.32, .46], [.36, .62]]), t: new T.TorusGeometry(.66, .075, 8, 30), l: new T.TorusGeometry(.37, .07, 8, 24) }; const g = new T.Group(), v = mesh(gPig.v, matC('#e8433a')), l = mesh(gPig.l, matC('#e8433a'), 0, .62, 0), f = [-.28, .02].map((h, i) => { const o = mesh(gPig.t, matC('#fff4d9'), 0, h, 0, i ? .97 : 1.03, i ? .97 : 1.03, 1); o.rotation.x = Math.PI / 2; return o; }); l.rotation.x = Math.PI / 2; g.add(v, l, ...f); const n = [0, 1, 2].map(i => { const o = mesh(new T.ConeGeometry(.1, .42, 8), matC('#fff4d9'), (i - 1) * .24, -.86, 0); o.rotation.x = Math.PI; g.add(o); return o; }); g.userData = { v, l, f, n }; return g; }), u = q.userData, c = oro ? ['#ffc928', '#fff6b8'] : PIG[k % 5]; u.v.material = u.l.material = oro ? matC('#ffc928', { roughness: .2, metalness: .5, emissive: '#a86a00', emissiveIntensity: .35 }) : matC(c[0]); for (const o of [...u.f, ...u.n]) o.material = matC(c[1]); q.position.set(x, y, 0); q.rotation.set(0, a * 2, a * .35); }
function alveare(x, y, z, s, t, furia = 0) { const q = prendi('alveare', () => { const g = new T.Group(), c = new T.Group(); g.add(c); [[.34, .62], [.56, .36], [.68, .04], [.6, -.3], [.4, -.6]].forEach(([r0, h], i) => c.add(palla(matC(i % 2 ? '#f0b13c' : '#dd922a'), 0, h, 0, r0, .25, r0))); c.add(palla(matC('#3a2118'), 0, -.12, .6, .2, .22, .12)); const a = [0, 1, 2, 3, 4].map(() => { const b = new T.Group(); b.add(palla(matC('#ffd23c'), 0, 0, 0, .15, .11, .11), palla(matC('#2a1712'), .06, 0, 0, .05, .118, .118), palla(matC('#eaf7ff'), 0, .13, 0, .07, .1, .1)); g.add(b); return b; }); g.userData = { c, a }; return g; }), u = q.userData, v = 2.4 + furia * 9; q.position.set(x, y, z); q.scale.setScalar(s); u.c.rotation.z = Math.sin(t * 40) * .1 * furia; u.c.scale.setScalar(1 + furia * .16 * Math.abs(Math.sin(t * (4 + furia * 12)))); u.a.forEach((b, i) => { const w = t * v + i * 1.257, R = .95 + furia * .35; b.visible = i < 2 + furia * 4; b.position.set(Math.cos(w) * R, Math.sin(w * 1.7) * .4, Math.sin(w) * R); b.rotation.y = -w; }); }
function tamburo(x, z, s = 1, giu = 0) { const q = prendi('tamburo', () => { const g = new T.Group(), v = tornio([[.72, 0], [.95, .3], [1, .6], [1.05, .95]]); g.add(mesh(v, new T.MeshStandardMaterial({ color: '#c8452f', roughness: .7, side: T.DoubleSide })), mesh(new T.CylinderGeometry(1.03, 1.03, .1, 32), matC('#fff0cf'), 0, .97, 0)); for (const [r0, h] of [[1.06, .95], [.8, .1]]) { const o = mesh(new T.TorusGeometry(r0, .06, 8, 36), matC('#ffc62e'), 0, h, 0); o.rotation.x = Math.PI / 2; g.add(o); } for (let i = 0; i < 10; i++) { const a = i * .6283; g.add(palla(matC('#ffc62e'), Math.cos(a) * 1, .55, Math.sin(a) * 1, .1, .16, .1)); } return g; }); q.position.set(x, 0, z); q.scale.set(s * (1 + giu * .08), s * (1 - giu * .16), s * (1 + giu * .08)); }
function cesta(x, y, gol, s = 1) { const q = prendi('cesta', () => { const g = new T.Group(), a = mesh(new T.TorusGeometry(1.15, .11, 10, 40), matC('#e8433a')); a.rotation.x = Math.PI / 2; g.add(a); const rete = new T.Group(); for (let i = 0; i < 14; i++) { const w = i / 14 * 6.283, w2 = w + .45; for (const e of [w2, w - .45]) { const p = new T.Vector3(Math.cos(w) * 1.12, 0, Math.sin(w) * 1.12), k = new T.Vector3(Math.cos(e) * .72, -1.35, Math.sin(e) * .72), d = k.clone().sub(p), o = new T.Mesh(new T.CylinderGeometry(.028, .028, d.length(), 5), matC('#fff9e8')); o.position.copy(p).add(k).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); rete.add(o); } } g.add(rete); const t = new T.Mesh(new T.BoxGeometry(3, 2.1, .16), new T.MeshStandardMaterial({ map: tela(300, 210, x => { x.fillStyle = '#fff4d9'; x.fillRect(0, 0, 300, 210); x.lineWidth = 16; x.strokeStyle = '#a9622f'; x.strokeRect(8, 8, 284, 194); x.lineWidth = 9; x.strokeStyle = '#e8433a'; x.strokeRect(95, 70, 110, 90); }), roughness: .8 })); t.position.set(0, .95, -1.35); t.castShadow = true; g.add(t); g.userData.r = rete; return g; }); q.position.set(x, y, 0); q.scale.set(s, 1, s); q.userData.r.scale.set(1, 1 + .5 * Math.max(0, 1 - gol * 2.4), 1); }
let gChicco; function chicco(x, y, z, s, t, noce) { const q = prendi('chicco', () => { if (!gChicco) { const g = tornio([[0, -.6], [.3, -.32], [.42, .02], [.5, .2], [.42, .4], [.18, .54], [0, .56]], 18), p = g.attributes.position, c = [], a = new T.Color('#ffb52e'), b = new T.Color('#7a4a22'); for (let i = 0; i < p.count; i++) { const k = p.getY(i) > .12 ? b : a; c.push(k.r, k.g, k.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); gChicco = [g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#7a3c00', emissiveIntensity: .3 }), new T.SphereGeometry(.5, 20, 14), mat('#8f5a32')]; } return new T.Mesh(gChicco[0], gChicco[1]); }); q.geometry = gChicco[noce ? 2 : 0]; q.material = gChicco[noce ? 3 : 1]; q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.set(0, t, .2); }
let gBir; function birillo(x, z, dx, dz, caduta) { const q = prendi('birillo', () => { gBir = gBir || [tornio([[0, 0], [.2, .02], [.25, .28], [.17, .6], [.15, .78]]), tornio([[0, .7], [.16, .7], [.4, .74], [.36, 1], [.18, 1.16], [0, 1.2]])]; const g = new T.Group(), i = new T.Group(); i.add(mesh(gBir[0], matC('#fff3dc')), mesh(gBir[1], matC('#e2382d'))); for (const [a, b, c] of [[0, 1.19, 0], [.24, 1.03, .16], [-.22, 1.05, .17], [.02, .95, .36], [-.05, 1.05, -.27]]) i.add(palla(matC('#ffffff'), a, b, c, .075, .045, .075)); g.add(i); return g; }), k = Math.min(1, caduta * 4), v = new T.Vector3(dz, 0, -dx); if (v.lengthSq() < 1e-6) v.set(1, 0, 0); q.position.set(x, .06 + k * .2, z); q.quaternion.setFromAxisAngle(v.normalize(), k * 1.5); }
let gStr; function striscia(x, y, z, sx, sy, sz, col) { const q = prendi('striscia', () => { gStr = gStr || new T.BoxGeometry(1, 1, 1); const m = new T.Mesh(gStr, matC('#ffffff')); m.receiveShadow = true; return m; }); q.material = matC(col); q.position.set(x, y, z); q.scale.set(sx, sy, sz); }
let gTr; function rullo(x, r0, l, t, tipo) { if (tipo === 'sasso') { const q = prendi('masso', () => mesh(new T.DodecahedronGeometry(1, 1), matC('#8f8c80'))); q.position.set(x, r0 * .7, l); q.scale.set(r0, r0 * .95, r0); return; } const q = prendi('rullo', () => { gTr = gTr || new T.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2); const b = new T.MeshStandardMaterial({ map: corteccia(), roughness: 1 }), k = new T.MeshStandardMaterial({ map: cerchi('#e8c08a', 5) }), m = new T.Mesh(gTr, [b, k, k]); m.castShadow = true; return m; }); q.position.set(x, r0, 0); q.scale.set(r0, r0, l); q.rotation.z = t; }
function frecciaPiatta(x, y, a, col, forza) { // sul piano dello schermo
  const [px, py] = M.punto(x, y, 0), l = 58 + forza * 46; c.save(); c.translate(px, py); c.rotate(-a); c.lineJoin = 'round'; c.beginPath(); c.moveTo(34, -7); c.lineTo(l, -7); c.lineTo(l, -20); c.lineTo(l + 30, 0); c.lineTo(l, 20); c.lineTo(l, 7); c.lineTo(34, 7); c.closePath(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.fillStyle = forza > .82 ? '#8effac' : forza ? '#fff' : col; c.fill(); c.restore(); }
// Ostacoli dei percorsi: giallo e basso, un salto; rosso e alto, doppio salto.
let gOst; function ostacolo(x, y, z, alto, lungo, giro, k = 1) { const q = prendi(alto ? 'ostA' : 'ostB', () => { const strisce = (a, b) => tela(256, 128, x => { x.fillStyle = a; x.fillRect(0, 0, 256, 128); x.fillStyle = b; for (let i = -2; i < 6; i++) { x.beginPath(); x.moveTo(i * 64, 128); x.lineTo(i * 64 + 32, 128); x.lineTo(i * 64 + 96, 0); x.lineTo(i * 64 + 64, 0); x.fill(); } }); gOst = gOst || new T.BoxGeometry(1, 1, 1); const h = alto ? 1.65 : .62, g = new T.Group(), b = mesh(gOst, new T.MeshStandardMaterial({ map: strisce(alto ? '#e8362a' : '#ffc62e', alto ? '#fff6e0' : '#3a2118'), roughness: .6 }), 0, h / 2, 0, 1, h, .5), p = [-1, 1].map(s => { const o = mesh(gOst, matC('#6b4326'), s * .5, h / 2 + .06, 0, .16, h + .14, .62); g.add(o); return o; }); g.add(b); g.userData = { b, p }; return g; }), u = q.userData; q.position.set(x, y, z); q.scale.setScalar(k); q.rotation.y = giro; u.b.scale.x = lungo; u.p.forEach((o, i) => { o.position.x = (i ? 1 : -1) * lungo / 2; }); }
function carrello(x, y, z, ang, incl, col, t) { const q = prendi('carrello', () => { const g = new T.Group(); g.rotation.order = 'YXZ'; const lato = mat('#7d5636'), f = matC('#4b5563', { roughness: .35, metalness: .6 }), v = new T.MeshStandardMaterial({ color: '#e8433a', roughness: .5 }); for (const [a, b, c, d, e, h] of [[0, .42, 0, 1.25, .1, 1.7], [-.62, .75, 0, .1, .7, 1.7], [.62, .75, 0, .1, .7, 1.7]]) g.add(mesh(new T.BoxGeometry(d, e, h), lato, a, b, c)); for (const s of [-1, 1]) { g.add(mesh(new T.BoxGeometry(1.34, .7, .1), lato, 0, .75, s * .85)); g.add(mesh(new T.BoxGeometry(1.42, .14, .16), v, 0, 1.12, s * .87)); g.add(mesh(new T.BoxGeometry(.16, .14, 1.86), v, s * .65, 1.12, 0)); } const r0 = []; for (const a of [-.5, .5]) for (const b of [-.55, .55]) { const o = mesh(new T.CylinderGeometry(.24, .24, .12, 14), f, a, .25, b); o.rotation.z = Math.PI / 2; g.add(o); r0.push(o); } g.userData = { v, r0 }; return g; }); q.userData.v.color.set(col); q.position.set(x, y, z); q.rotation.set(incl, ang, 0); }
function coccodrillo(x, y, z, s, t) { const q = prendi('cocco', () => { const g = new T.Group(), v = matC('#3f9b4a'), d = matC('#2c7439'), b = matC('#ffffff'), n = matC('#2a1712'); g.add(palla(v, 0, 0, .3, .62, .34, 1.15), palla(v, 0, .06, -.8, .5, .3, .6)); const su = new T.Group(); su.position.set(0, .12, -1); su.add(palla(v, 0, .06, -.55, .36, .14, .8)); for (const a of [-1, 1]) { su.add(palla(v, a * .26, .26, .02, .19, .2, .2), palla(b, a * .27, .33, -.1, .13, .14, .1), palla(n, a * .27, .34, -.19, .06, .09, .04), palla(d, a * .13, .2, -1.2, .07, .05, .07)); for (let i = 0; i < 4; i++) { const k = mesh(new T.ConeGeometry(.055, .17, 6), b, a * .28, -.06, -.35 - i * .24); k.rotation.x = Math.PI; su.add(k); } } g.add(su, palla(matC('#b9443c'), 0, .02, -1.5, .3, .06, .7), palla(v, 0, -.08, -1.5, .34, .1, .78)); for (let i = 0; i < 6; i++) g.add(mesh(new T.ConeGeometry(.12, .26, 6), d, 0, .36 - Math.abs(i - 1.5) * .02, -.5 + i * .33)); const c = new T.Group(); c.position.z = 1.3; c.add(palla(v, 0, 0, .4, .3, .2, .7), palla(v, 0, 0, 1, .16, .14, .55)); g.add(c); S.fondi(su, 'cocco-su'); S.fondi(c, 'cocco-coda'); S.fondi(g, 'cocco', [su, c]); g.userData = { su, c }; return g; }); q.position.set(x, y + Math.sin(t * 3) * .05, z); q.scale.setScalar(s); q.userData.su.rotation.x = .22 + Math.sin(t * 7) * .2; q.userData.c.rotation.y = Math.sin(t * 5) * .4; }
function pesce(x, y, z, s, t, verso, col) { const q = prendi('pesce', () => { const m = new T.MeshStandardMaterial({ color: '#ff8a1f', roughness: .45 }), g = new T.Group(), c = new T.Group(); g.add(palla(m, 0, 0, 0, .72, .46, .3), palla(matC('#fff4d9'), .1, -.12, 0, .55, .3, .26)); for (const a of [-1, 1]) g.add(palla(matC('#ffffff'), .42, .12, a * .22, .13, .14, .08), palla(matC('#2a1712'), .47, .12, a * .28, .07, .08, .05)); c.position.x = -.65; for (const a of [-1, 1]) { const o = palla(m, -.25, a * .2, 0, .34, .15, .07); o.rotation.z = -a * .6; c.add(o); } g.add(c, palla(m, -.05, .45, 0, .3, .16, .06)); g.userData = { m, c }; return g; }); q.userData.m.color.set(col); q.position.set(x, y, z); q.scale.setScalar(s); q.rotation.set(0, verso > 0 ? 0 : Math.PI, 0); q.userData.c.rotation.y = Math.sin(t * 9) * .5; return q; }
// ---- Alberi, prati, colline
const CH = ['#e58a2b', '#d7602a', '#efb53a', '#7fae45', '#b7b53d', '#c9482c'];
// Dati condivisi da tutti i boschi. Ogni chioma resta una sola istanza.
let chiomaGeo, legnoVivo, suoloGeo, manto, cortecciaHD, fogliaGeo;
function chioma() {
  if (chiomaGeo) return chiomaGeo;
  const R = seme(123), P = [], N = [], C = [], v = new T.Vector3();
  function vert(p,n,k) {
    P.push(p.x,p.y,p.z); N.push(n.x,n.y,n.z);
    const luce = k * (.78 + .23 * n.y);
    C.push(luce, luce * (.98 + .05*n.y), luce * (.94 - .08*n.y));
  }
  function raggio(p) {
    return .86 + .063*Math.sin(p.x*11+p.z*5)*Math.cos(9*p.y) + .065*Math.sin(7*p.z-5*p.y);
  }
  const base = new T.IcosahedronGeometry(1,2).attributes.position;
  for(let i=0;i<base.count;i++) {
    v.fromBufferAttribute(base,i);
    vert(v.clone().multiplyScalar(raggio(v)),v,.76+.14*R());
  }
  // Rametti di foglie ai bordi: silhouette frastagliata e sottobosco in ombra.
  const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0,1,0);
  for(let i=0;i<34;i++){
    const y = 1-(i+.5)/17, s = Math.sqrt(1-y*y), w = i*2.399963;
    v.set(Math.sin(w)*s,y,Math.cos(w)*s);
    a.crossVectors(v,up).normalize(); b.crossVectors(v,a);
    const p = v.clone().multiplyScalar(raggio(v)-.052);
    for(const dir of [-1,1]){
      const u = a.clone().multiplyScalar(dir*(.09+.13*R()));
      const tip = p.clone().addScaledVector(v,.13+.2*R()).add(u).addScaledVector(b,.2*R()-.08);
      const mid = p.clone().lerp(tip,.5), k = .85+.52*R();
      const l = mid.clone().addScaledVector(b,.075), r = mid.clone().addScaledVector(b,-.075);
      const n = v.clone().addScaledVector(up,.38).addScaledVector(a,dir*.4).normalize();
      vert(p,n,.58); vert(dir>0?r:l,n,k); vert(tip,n,k*1.24);
      vert(p,n,.58); vert(tip,n,k*1.24); vert(dir>0?l:r,n,k*.89);
    }
  }
  chiomaGeo = new T.BufferGeometry();
  for(const [key,d] of [['position',P],['normal',N],['color',C]])
    chiomaGeo.setAttribute(key,new T.Float32BufferAttribute(d,3));
  return chiomaGeo;
}
function troncoVivo() {
  if(!legnoVivo) {
    const map = corteccia();
    legnoVivo = mat('#f3e2d5',{map,bumpMap:map,bumpScale:.21,roughness:.96});
  }
  return legnoVivo;
}
// Erba in piccoli ciuffi. Il centro resta sgombro per i minigiochi.
function erba(g,y){
  if(!suoloGeo){
    const R=seme(725), P=[], C=[], N=[], col=new T.Color();
    for(let i=0;i<4200;i++){
      const x=R()*40-20,z=R()*26-17;
      if(Math.abs(x)<9 && Math.abs(z)<6)continue;
      const bordo=Math.min(1, Math.max(Math.abs(x)/10,Math.abs(z)/7));
      const h=(.026+R()*.16)*(.21+.79*bordo*bordo);
      col.set(['#7da833','#b5c759','#669545','#8fb44a','#d2cd6c'][i%5]);
      for(let j=0;j<4;j++){
        const a=6.28*R(), dx=Math.cos(a), dz=Math.sin(a), w=.01+.018*R();
        const X=x+R()*.2,Z=z+R()*.2, H=h*(.55+R()*.69);
        P.push(X-w*dz,-.005,Z+w*dx, X+w*dz,-.005,Z-w*dx, X+.48*H*dx,H,Z+.48*H*dz);
        for(const k of [.52,.61,1.35]){
          C.push(k*col.r,k*col.g,k*col.b); N.push(.28*dx,.96,.28*dz);
        }
      }
    }
    suoloGeo=new T.BufferGeometry();
    for(const [key,d] of [['position',P],['normal',N],['color',C]])
      suoloGeo.setAttribute(key,new T.Float32BufferAttribute(d,3));
    manto=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  }
  const o=new T.Mesh(suoloGeo,manto);o.position.y=y;o.receiveShadow=true;g.add(o);
}
const prati = new Map();
function tappeto(col) {
  if(prati.has(col))return prati.get(col);
  const t=tela(1024,1024,(x,w,h)=>{
    const R=seme(902);
    x.fillStyle=col;x.fillRect(0,0,w,h);
    // Macchie di luce filtrata, ripetute anche ai bordi per nascondere le giunzioni.
    for(let i=0;i<360;i++){
      const px=R()*w,py=R()*h,r=9+R()*92;
      for(const u of [px,px+(px<w/2?w:-w)]) for(const v of [py,py+(py<h/2?h:-h)]){
        if(u+r<0||u-r>w||v+r<0||v-r>h) continue;
        const grad=x.createRadialGradient(u,v,0,u,v,r);
        const c=i%3?'31,68,34':'255,239,134';
        grad.addColorStop(0,'rgba('+c+',.27)'); grad.addColorStop(1,'rgba('+c+',0)');
        x.fillStyle=grad;x.fillRect(u-r,v-r,r*2,r*2);
      }
    }
    for(let i=0;i<36000;i++){
      const px=R()*w,py=R()*h;
      x.strokeStyle=i%2?'rgba(246,236,136,.23)':'rgba(34,68,31,.22)';
      x.lineWidth=.6+1.6*R();x.beginPath();x.moveTo(px,py);
      x.lineTo(px+R()*7-3,py+1+R()*4);x.stroke();
    }
  });
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(16,16);
  prati.set(col,t);return t;
}
function scorza(){
  if(cortecciaHD)return cortecciaHD;
  const t=tela(512,512,(x,w,h)=>{
    const R=seme(61);x.fillStyle='#885135';x.fillRect(0,0,w,h);
    for(let i=0;i<1450;i++){
      const px=R()*w, py=R()*h, a=R()*7, b=R()*12;
      const l=i<85?280+R()*320:9+90*R();
      const amp=i<85?6+R()*12:.5+R()*3;
      x.lineWidth=amp;x.lineCap='round';
      x.strokeStyle=i%3?'rgba(57,26,17,.34)':'rgba(240,166,96,.38)';
      for(const v of [py,py-h,py-2*h]){
        if(v+l<0)continue;
        x.beginPath();
        for(let j=0;j<=12;j++){
          const y=v+j*l/12;
          x.lineTo(px+8*Math.sin(y*Math.PI/128+a)+2*Math.sin(y*Math.PI/32+b),y);
        }
        x.stroke();
      }
    }
  });
  t.wrapS=t.wrapT=T.RepeatWrapping;return cortecciaHD=t;
}
function fogliaSecca(){
  if(fogliaGeo)return fogliaGeo;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute([
    0,-.21,0, -.095,-.07,.028, 0,-.035,.006, .095,-.07,.031,
    -.082,.073,.047, 0,.09,.019, .082,.073,.044, 0,.21,.067
  ],3));
  geom.setIndex([0,2,1,0,3,2,1,2,4,4,2,5,2,3,6,2,6,5,4,5,7,5,6,7]);
  geom.computeVertexNormals();return fogliaGeo=geom;
}
function foresta(g, posti, s0 = 3) { const R = seme(s0), n = posti.length, tr = new T.InstancedMesh(new T.CylinderGeometry(.24, .42, 3, 9), W.LEGGERO ? mat('#7a4c2c') : troncoVivo(), n), k = W.LEGGERO ? 7 : 8, ch = new T.InstancedMesh(W.LEGGERO ? new T.IcosahedronGeometry(1, 2) : chioma(), new T.MeshStandardMaterial({ color: '#fff', roughness: 1, vertexColors: !W.LEGGERO, side: W.LEGGERO ? T.FrontSide : T.DoubleSide, shadowSide: T.FrontSide }), n * k), o = new T.Object3D(), q = new T.Color(); let j = 0;
  posti.forEach(([x, z, s = 1, y = 0], i) => { o.rotation.set(0, i, .19*Math.sin(i*12)); o.position.set(x, y + 1.4 * s, z); o.scale.set(s, s, s); o.updateMatrix(); tr.setMatrixAt(i, o.matrix); const h = CH[Math.floor(R() * CH.length)]; for (let a = 0; a < k; a++) { const w = a * 2.39996, u = a === k - 1; o.position.set(x + (u ? 0 : Math.cos(w) * .95 * s), y + (u ? 4.9 : 3.05 + R() * 1.58) * s, z + (u ? 0 : Math.sin(w) * .95 * s)); const e = (u ? 1.35 : .69 + R() * .62) * s; o.scale.set(e, e * (.7+R()*.48), e); o.updateMatrix(); ch.setMatrixAt(j, o.matrix); q.set(h).offsetHSL((R() - .5) * .02, 0, (R() - .5) * .07); ch.setColorAt(j++, q); } }); tr.receiveShadow = !W.LEGGERO; tr.castShadow = ch.castShadow = true; ch.receiveShadow = true; tr.frustumCulled = ch.frustumCulled = false; g.add(tr, ch);
  // Rami e felci raggruppati in due sole chiamate.
  const nf=W.LEGGERO?5:28, foglie=new T.InstancedMesh(new T.SphereGeometry(1,6,4),mat('#ffffff'),n*nf);
  const rami=new T.InstancedMesh(new T.CylinderGeometry(.065,.19,1.94,7),W.LEGGERO ? mat('#784a2a') : troncoVivo(),n*2);
  posti.forEach(([x,z,s=1,y=0],i)=>{
    for(let k=0;k<2;k++){
      const d=k?1:-1; o.position.set(x+d*.53*s,y+2.42*s,z);
      o.scale.setScalar(s);o.rotation.set(0,0,-d*.84);o.updateMatrix();rami.setMatrixAt(i*2+k,o.matrix);
    }
    for(let k=0;k<nf;k++){
      const a=k*2.4, h=.21+R()*.61, d=.42+R()*1.34;
      o.position.set(x+Math.cos(a)*d*s,y+h*.38*s,z+Math.sin(a)*d*s);
      o.rotation.set(.7*Math.sin(a),a,.87*Math.cos(a)); o.scale.set(.16*s,h*s,.088*s);
      o.updateMatrix();foglie.setMatrixAt(i*nf+k,o.matrix);
      foglie.setColorAt(i*nf+k,q.set(['#48843b','#80b641','#b5ca45','#387452'][k%4]));
    }
  });
  foglie.receiveShadow=true;g.add(rami,foglie); }
const siepe = (z, x0, x1, passo, s, sd = 1) => { const R = seme(sd), a = []; for (let x = x0; x <= x1; x += passo) a.push([x + (R() - .5) * passo * .6, z - R() * 4, s * (.85 + R() * .45)]); return a; };
function prato(g, col = '#86bd4d', y = 0) {
  if(!W.LEGGERO){
    const t=tappeto(col);
    const o=new T.Mesh(new T.CircleGeometry(110,48),mat('#fff',{map:t,roughness:1}));
    o.rotation.x=-Math.PI/2;o.position.y=y;o.receiveShadow=true;g.add(o);erba(g,y);return;
  }
  const t = tela(512, 512, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); const R = seme(8); for (let i = 0; i < 900; i++) { x.fillStyle = ['rgba(255,240,150,.16)', 'rgba(50,95,30,.14)', 'rgba(230,140,40,.22)'][i % 3]; x.beginPath(); x.ellipse(R() * w, R() * h, 3 + R() * 9, 2 + R() * 3, R() * 3, 0, 7); x.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(14, 14); const m = new T.Mesh(new T.CircleGeometry(110, 48), new T.MeshStandardMaterial({ map: t, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); }
function colline(g, z = -34) { const m1 = mat('#a9c65c'), m2 = mat('#8fb84f'); [[-30, 24, 9], [-8, 30, 11], [18, 26, 8], [38, 28, 12]].forEach(([x, w, h], i) => { const o = palla(i % 2 ? m1 : m2, x, -2, z - (i % 2) * 6, w * .7, h, 10); o.castShadow = false; g.add(o); }); }
// Nubi illuminate da sinistra, con una base più fredda e margini traslucidi.
let nubiLontane;
function banco(i){
  const R=seme(471+i);
  return tela(512,192,(x,w,h)=>{
    for(let n=0;n<570;n++){
      const u=58+394*R(),onda=Math.sin((u-58)*Math.PI/394);
      const top=onda*(45+28*Math.sin(u*.035+i)+17*Math.cos(u*.044));
      const v=135-top*R()+R()*12,r=8+R()*34;
      const g=x.createRadialGradient(u,v,0,u,v,r);
      const rgb=v>123?'197,214,229':v<92?'255,254,246':'252,245,236';
      g.addColorStop(0,'rgba('+rgb+',.48)');g.addColorStop(1,'rgba('+rgb+',0)');
      x.fillStyle=g;x.fillRect(u-r,v-r,r*2,r*2);
    }
  });
}
function nuvole(g, y = 15, z = -38) {
  if(!W.LEGGERO){
    if(!nubiLontane)nubiLontane=[0,1,2].map(i=>new T.SpriteMaterial({
      map:banco(i),transparent:true,opacity:.87,fog:false,depthWrite:false,toneMapped:false
    }));
    [[-24,-1,18],[-5,3,14],[14,.2,21],[33,4,13]].forEach(([x,dy,w],i)=>{
      const o=new T.Sprite(nubiLontane[i%3]);o.position.set(x,y+dy,z);o.scale.set(w,w*.375,1);g.add(o);
    });return;
  }
  const m = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .35, roughness: 1, fog: false }); [[-22, 0, 1.3], [-4, 3, 1], [15, 1, 1.5], [31, 4, 1.1]].forEach(([x, dy, s]) => { for (const [a, b, e] of [[-2.1, -.2, 1.2], [0, .5, 1.8], [2.2, 0, 1.3], [.9, -.5, 1.4]]) { const o = palla(m, x + a * s, y + dy + b * s, z, e * s * 1.2, e * s * .8, e * s); o.castShadow = false; g.add(o); } }); }
function fungo(g, x, z, s = 1, col = '#dc3b30', y = 0) { const G = tornio([[0, -.1], [.3, -.12], [.62, -.02], [.55, .25], [.3, .45], [0, .52]]); const q = new T.Group(); q.add(mesh(tornio([[0, 0], [.22, 0], [.17, .3], [.2, .62], [0, .64]]), mat('#fff0d2')), mesh(G, mat(col, { roughness: .5 }), 0, .62, 0)); for (const [a, b, e] of [[0, .51, 0], [.32, .35, .2], [-.34, .34, .18], [.05, .27, .48], [-.2, .35, -.35]]) q.add(palla(mat('#fff'), a, .62 + b, e, .1, .05, .1)); q.position.set(x, y, z); q.scale.setScalar(s); g.add(q); }
function sasso(g, x, z, s) { const o = mesh(new T.DodecahedronGeometry(1, 1), mat('#a3a08f'), x, s * .2, z, s, s * .62, s * .85); o.rotation.y = x; g.add(o); }
const cerchi = (d = '#e8c08a', n = 9) => tela(512, 512, (x, w) => { x.fillStyle = d; x.fillRect(0, 0, w, w); x.strokeStyle = '#b07a41'; const R = seme(4); for (let i = 1; i <= n; i++) { x.lineWidth = 3 + (i % 3) * 2; x.beginPath(); for (let k = 0; k <= 70; k++) { const a = k / 70 * 6.283, q = i / n * 238 * (1 + .018 * Math.sin(a * 3 + i) + .012 * Math.sin(a * 7)); x.lineTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q); } x.stroke(); } x.strokeStyle = 'rgba(130,80,35,.5)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = R() * 6.283, p = 60 + R() * 80; x.beginPath(); x.moveTo(256 + Math.cos(a) * p, 256 + Math.sin(a) * p); x.lineTo(256 + Math.cos(a + .05) * 236, 256 + Math.sin(a + .05) * 236); x.stroke(); } });
const corteccia = () => { if (!W.LEGGERO) return scorza(); const t = tela(512, 256, (x, w, h) => { x.fillStyle = '#8a5733'; x.fillRect(0, 0, w, h); const R = seme(6); for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? '#6b3f22' : '#a66f44'; x.lineWidth = 4 + R() * 8; const a = R() * w; x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + 14, h * .3, a - 14, h * .7, a + 5, h); x.stroke(); } }); t.wrapS = T.RepeatWrapping; return t; };
function ceppo(r0, h, n = 40) { const m = new T.MeshStandardMaterial({ map: corteccia(), roughness: 1 }), o = new T.Mesh(new T.CylinderGeometry(r0, r0 * 1.08, h, n), [m, new T.MeshStandardMaterial({ map: cerchi(), roughness: .9 }), m]); o.castShadow = o.receiveShadow = true; return o; }
function foglie(g, n, ax, az, y = .03, buco = 0) { const f = W.LEGGERO ? new T.CircleGeometry(.16, 5) : fogliaSecca(), m = new T.InstancedMesh(f, new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide }), n), o = new T.Object3D(), R = seme(12), q = new T.Color(); for (let i = 0; i < n; i++) { let x, z, k = 0; do { x = (R() - .5) * ax; z = (R() - .5) * az; } while (buco && Math.abs(x) < buco && Math.abs(z) < buco * .5 && ++k < 20); o.position.set(x, y, z); o.rotation.set(-1.57 + (R() - .5) * .5, (R() - .5) * .5, R() * 6); o.scale.set(.8 + R(), .6 + R() * .5, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, q.set(CH[i % 6])); } m.receiveShadow = true; g.add(m); }
// Tronco che cresce sotto lo scoiattolo nella classifica: h è l'altezza, k quanto è appena stato colpito da una ghianda
let gCre; function crescente(x, z, r0, h, col, k = 0) { const q = prendi('crescente', () => { gCre = gCre || [new T.CylinderGeometry(1, 1.07, 1, 36).translate(0, .5, 0), new T.MeshStandardMaterial({ map: corteccia(), roughness: 1 }), new T.MeshStandardMaterial({ map: cerchi(), roughness: .9 }), new T.TorusGeometry(1, .085, 10, 40).rotateX(Math.PI / 2)]; const g = new T.Group(), o = new T.Mesh(gCre[0], [gCre[1], gCre[2], gCre[1]]), m = new T.MeshStandardMaterial({ roughness: .4 }), a = new T.Mesh(gCre[3], m), b = new T.Mesh(gCre[3], m); o.castShadow = o.receiveShadow = a.castShadow = true; g.add(o, a, b); g.userData = { o, a, b, m }; return g; }), u = q.userData, R = r0 * (1 + k * .13); q.position.set(x, 0, z); u.o.scale.set(R, h * (1 - k * .05), R); u.a.scale.set(R, 1, R); u.a.position.y = h * (1 - k * .05) - .02; u.b.scale.set(R * 1.05, .8, R * 1.05); u.b.position.y = .08; u.m.color.set(col); u.m.emissive.set(col); u.m.emissiveIntensity = .12 + k * .8; }
// Montagna: nuvolette basse, uccelli, bandiera e neve
let gNuv; function nuvoletta(x, y, z, s) { const q = prendi('nuvoletta', () => { gNuv = gNuv || new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .3, roughness: 1, transparent: true, opacity: .82 }); const g = new T.Group(); for (const [a, b, e] of [[-1.3, 0, .7], [0, .25, 1.05], [1.35, 0, .75], [.6, -.2, .8]]) { const o = palla(gNuv, a, b, 0, e * 1.25, e * .62, e * .8); o.castShadow = false; g.add(o); } return g; }); q.position.set(x, y, z); q.scale.setScalar(s); }
let gUcc; function uccello(x, y, z, a, f) { const q = prendi('uccello', () => { gUcc = gUcc || [new T.ConeGeometry(.09, .5, 6).rotateX(Math.PI / 2), new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, .14, 0, 0, -.14, .62, 0, -.06], 3)), new T.MeshBasicMaterial({ color: '#4a3550', side: T.DoubleSide })]; const g = new T.Group(), l = new T.Mesh(gUcc[1], gUcc[2]), r = new T.Mesh(gUcc[1], gUcc[2]); r.scale.x = -1; g.add(new T.Mesh(gUcc[0], gUcc[2]), l, r); g.userData = { l, r }; return g; }); q.position.set(x, y, z); q.rotation.y = a; const w = Math.sin(f) * .6; q.userData.l.rotation.z = w; q.userData.r.rotation.z = -w; }
let gBan; function bandiera(x, y, z, t) { const q = prendi('bandiera', () => { gBan = new T.PlaneGeometry(1.5, .85, 14, 1).translate(.75, 0, 0); return new T.Mesh(gBan, new T.MeshStandardMaterial({ color: '#e8433a', side: T.DoubleSide, roughness: .8 })); }), P = q.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 4.5 - t * 6) * .13 * P.getX(i)); P.needsUpdate = true; q.position.set(x, y, z); }
function neve(t, [cx, cy, cz]) { const N = 50, m = prendi('neve', () => { const m = new T.InstancedMesh(new T.SphereGeometry(.045, 5, 4), new T.MeshBasicMaterial({ color: '#ffffff' }), N); m.frustumCulled = false; m.userData.o = new T.Object3D(); return m; }), o = m.userData.o; for (let i = 0; i < N; i++) { const a = i * 7.31 % 1, b = i * 3.77 % 1; o.position.set(cx - 5 + (i * 2.39 % 9) + Math.sin(t + i) * .3, cy - 1.5 + 6 - (t * (.5 + a * .5) + b * 6) % 6, cz - 1 + (i * 1.73 % 6)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }
let gPal; function palloncino(x, y, z, r0, col) { const q = prendi('palloncino', () => { gPal = gPal || new T.SphereGeometry(1, 22, 16); const m = new T.Mesh(gPal, matC('#ffffff')); m.castShadow = true; return m; }); q.material = matC(col, { roughness: .28 }); q.position.set(x, y, z); q.scale.set(r0, r0 * 1.14, r0); }
let gSbu; function sbuffo(x, y, z, r0, a) { const q = prendi('sbuffo', () => { gSbu = gSbu || new T.IcosahedronGeometry(1, 2); return new T.Mesh(gSbu, new T.MeshStandardMaterial({ color: '#f3ede4', transparent: true, roughness: 1, depthWrite: false })); }); q.position.set(x, y, z); q.scale.setScalar(r0); q.material.opacity = a; }
// Bolla dello scudo sul tabellone
let gBolla; function bolla(x, y, z, s, t) { const q = prendi('bolla', () => { gBolla = gBolla || [new T.SphereGeometry(1, 28, 18), new T.MeshStandardMaterial({ color: '#8fe3ff', transparent: true, opacity: .2, roughness: .1, metalness: .2, emissive: '#2aa7d8', emissiveIntensity: .25, depthWrite: false }), new T.TorusGeometry(1.01, .035, 8, 44), new T.MeshBasicMaterial({ color: '#d8f7ff' })]; const g = new T.Group(), a = new T.Mesh(gBolla[2], gBolla[3]); g.add(new T.Mesh(gBolla[0], gBolla[1]), a); g.userData.a = a; return g; }); q.position.set(x, y, z); q.scale.setScalar(s * (1 + .03 * Math.sin(t * 4))); q.userData.a.rotation.set(1.57 + Math.sin(t * 1.3) * .35, Math.cos(t * 1.1) * .35, 0); }
// Pulviscolo controluce, visibile nella radura del tramonto.
let polvere;
function pulviscolo(t) {
  if(!polvere){
    const R=seme(393), p=[], colori=[], origini=[];
    for(let i=0;i<124;i++){
      origini.push(R()*26-13,R()*8,-R()*12-1);
      const luce=.5+.5*R();colori.push(luce,.84*luce,.42*luce);
      p.push(0,0,0);
    }
    const map=tela(32,32,x=>{
      const g=x.createRadialGradient(16,16,0,16,16,16);
      g.addColorStop(0,'#fff');g.addColorStop(.24,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=g;x.fillRect(0,0,32,32);
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colori,3));
    polvere=new T.Points(geo,new T.PointsMaterial({map,size:.22,vertexColors:true,
      transparent:true,opacity:.76,depthWrite:false,blending:T.AdditiveBlending}));
    polvere.userData.origini=origini;polvere.frustumCulled=false;sc.add(polvere);
  }
  polvere.visible=true;
  const p=polvere.geometry.attributes.position, a=polvere.userData.origini;
  for(let i=0;i<p.count;i++){
    const u=t*(.35+.062*(i%6))+i;
    p.setXYZ(i,a[3*i]+.68*Math.sin(u),a[3*i+1]+.47*Math.cos(1.3*u),a[3*i+2]+.35*Math.cos(u));
  }
  p.needsUpdate=true;
}
// Foglie che cadono: posizioni calcolate dal tempo, una sola mesh.
let gFV; function foglieVive(t) { if(!W.LEGGERO && (ora==="home"||ora==="classifica"))pulviscolo(t); const N = 46, m = prendi('foglieV', () => { gFV = gFV || (W.LEGGERO ? new T.CircleGeometry(.15, 5) : fogliaSecca()); const m = new T.InstancedMesh(gFV, new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide, emissive: '#7a3410', emissiveIntensity: .25 }), N), q = new T.Color(); for (let i = 0; i < N; i++) m.setColorAt(i, q.set(CH[i % 6])); m.frustumCulled = false; m.userData.o = new T.Object3D(); return m; }), o = m.userData.o;
  for (let i = 0; i < N; i++) { const a = i * 7.13 % 1, b = i * 3.37 % 1, v = .75 + a * .6, y = 10 - ((t * v + b * 10.5) % 10.5); o.position.set(((i * 5.71 % 21) - 10.5) + Math.sin(t * 1.1 + i) * .9 + (10 - y) * .16, y, -5 + (i * 2.93 % 12)); o.rotation.set(t * 1.7 + i, t * 1.2 + i * 2, Math.sin(t * 2 + i)); o.scale.setScalar(.8 + b * .7); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }
// ---- Orso
let orso; function disOrso(x, z, st, t) { if (!orso) { const g = new T.Group(), p = mat('#7b4a2b'), ch = mat('#d9ad79'), n = mat('#24140f', { roughness: .25 }), bi = mat('#fff', { roughness: .3 }); const b = new T.Group(), h = new T.Group(); g.add(b, h); b.add(palla(p, .6, 1.5, 0, 2.6, 1.75, 2.1), palla(ch, -.9, 1.3, 0, 1.3, 1.25, 1.5)); for (const s of [-1, 1]) { b.add(palla(p, -1.7, .45, s * 1.35, 1, .5, .55), palla(p, 2.2, .5, s * 1.3, .9, .55, .6)); for (let i = -1; i < 2; i++) b.add(palla(bi, -2.6, .35, s * 1.35 + i * .25, .15, .1, .08)); }
    h.add(palla(p, 0, 0, 0, 1.35, 1.25, 1.4), palla(ch, -1.05, -.3, 0, .72, .55, .72), palla(n, -1.66, -.08, 0, .2, .2, .3)); const e = [-1, 1].map(s => { const o = palla(p, .2, 1.05, s * .95, .3, .45, .45); h.add(o, palla(ch, .02, 1.05, s * .95, .2, .28, .28)); return o; }); const oc = [-1, 1].map(s => { const o = new T.Group(); o.position.set(-1.05, .35, s * .48); o.add(palla(bi, 0, 0, 0, .24, .32, .3), palla(n, -.16, 0, -s * .03, .13, .17, .15)); h.add(o); return o; }), cl = [-1, 1].map(s => { const o = new T.Mesh(new T.TorusGeometry(.24, .05, 8, 16, Math.PI), n); o.position.set(-1.24, .32, s * .5); o.rotation.set(0, Math.PI / 2, Math.PI); h.add(o); return o; }), cg = [-1, 1].map(s => { const o = palla(n, -1.2, .82, s * .48, .08, .08, .34); o.rotation.x = s * .45; h.add(o); return o; }), bo = palla(mat('#9d2326'), -1.35, -.68, 0, .35, .38, .48); h.add(bo); for (const s of [-1, 1]) bo.add(palla(bi, -.55, .55, s * .5, .22, .4, .16)); orso = { g, b, h, e, oc, cl, cg, bo }; sc.add(g); }
  const o = orso, sv = st === 'sveglio', mu = st === 'muove'; o.g.visible = true; o.su = (o.su || 0) + ((sv ? 1 : 0) - (o.su || 0)) * .25; o.g.position.set(x, 0, z); o.g.scale.setScalar(1.15); o.b.scale.y = 1 + (sv ? 0 : Math.sin(t * 2.3) * .04); o.h.position.set(-1.7, 1.15 + o.su * 1.9 + (sv ? Math.sin(t * 40) * .03 : Math.sin(t * 2.3) * .08), 0); o.h.rotation.z = (1 - o.su) * .1; o.e[1].rotation.x = mu ? Math.sin(t * 40) * .5 : 0; o.oc.forEach((q, i) => { q.visible = sv || (mu && i === 1); q.scale.y = sv ? 1 : .35; }); o.cl.forEach((q, i) => { q.visible = !sv && !(mu && i === 1); }); o.cg.forEach(q => { q.visible = sv; }); o.bo.visible = sv; }
// ---- Testi sul canvas piatto
const piatto = {
  etichetta(x, y, s, col, n = 17) { c.font = `800 ${n}px Grandstander`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width + 16; x = Math.max(w / 2 + 6, Math.min(L - w / 2 - 6, x)); c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 2, y - n * .68 - 2, w + 4, n * 1.36 + 4, n); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2 + 1, y - n * .68 + 1, w - 2, n * 1.36 - 2, n); c.fill(); c.fillStyle = /^#(ffc62e|ff8a1f|ff7fb5|1fbfb8|fff|fff6e0)$/.test(col) ? INK : '#fff'; c.fillText(s, x, y + 1.5); },
  testo(s, x, y, n, f, al = 'center') { c.font = `${n}px Chango`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = n * .24; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y); },
  disco(x, y, a, b, f) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = f; c.fill(); },
  orologio(sec) { const s = Math.max(0, Math.ceil(sec)), P = piatto; P.disco(1212, 64, 46, 46, INK); P.disco(1212, 64, 39, 39, s <= 5 ? '#e8433a' : '#fff4d9'); c.font = '34px Chango'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s <= 5 ? '#fff' : INK; c.fillText(s, 1212, 67); },
  cartello(s, f = '#fff4d9') { c.font = '34px Chango'; const w = c.measureText(s).width + 60; c.beginPath(); c.roundRect(640 - w / 2, 24, w, 66, 16); c.fillStyle = f; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = /#e8433a|#2ea55a/.test(f) ? '#fff' : INK; c.fillText(s, 640, 59); },
  punteggio(g, extra, sec, C) { c.lineWidth = 6; c.strokeStyle = INK; [[-1, 0], [1, 1]].forEach(([d, i]) => { c.beginPath(); c.roundRect(640 + d * 112 - 58, 14, 116, 74, 16); c.fillStyle = C[i]; c.fill(); c.stroke(); piatto.testo(g[i], 640 + d * 112, 53, 48, '#fff'); }); piatto.disco(640, 51, 50, 44, '#fff4d9'); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.font = '34px Chango'; c.fillStyle = sec <= 5 ? '#e8433a' : INK; c.fillText(Math.max(0, Math.ceil(sec)), 640, 54); if (extra) piatto.testo(extra, 640, 122, 34, '#ffc62e'); },
  grido(s, f, t) { const k = Math.min(1, t * 5), z = 1 + .25 * Math.sin(Math.min(1, t * 2.5) * Math.PI); c.save(); c.translate(640, 370); c.rotate(-.06); c.scale(k * z, k * z); piatto.testo(s, 0, 0, 130, f); c.restore(); },
  velo(a) { c.fillStyle = `rgba(58,33,24,${a})`; c.fillRect(-400, 0, L + 800, H); },
};
// ---- Motore
const mira = { p: new T.Vector3(0, 8, 14), l: new T.Vector3(), f: 40 }, adesso = { p: mira.p.clone(), l: mira.l.clone(), f: 40 };
const M = W.MONDO = Object.assign({ scoiattolo, foglieVive, bolla, crescente, nuvoletta, uccello, palloncino, sbuffo, bandiera, neve, ostacolo, carrello, coccodrillo, pesce, ramo, corda, pignatta, alveare, tamburo, cesta, chicco, birillo, striscia, rullo, frecciaPiatta, oro: () => { const v = vasche.go; return v && v.l[v.n - 1]; }, fungone, palo, ape, cerchio, nube, freccia, anello, ghianda, pallone, orso: disOrso, prato, foresta, siepe, colline, nuvole, fungo, sasso, ceppo, cerchi, corteccia, foglie, tela, faiGhianda, seme, piatto, T, INK, CH,
  avvia(cv3, cv2) { const op = { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }; r = new T.WebGLRenderer({ canvas: cv3, context: cv3.getContext('webgl2', op) || undefined, ...op }); r.shadowMap.enabled = !W.LEGGERO; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = W.LEGGERO ? T.NoToneMapping : T.NeutralToneMapping; c = cv2.getContext('2d'); M.c = c; sc = new T.Scene(); cam = new T.PerspectiveCamera(40, 16 / 9, .5, 160);
    sc.background = tela(W.LEGGERO ? 8 : 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#419ecc'); g.addColorStop(.55, '#ffe2ad'); g.addColorStop(1, '#ffe9bd'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      if(!W.LEGGERO){
        const glow=x.createRadialGradient(238,46,3,238,46,248);
        glow.addColorStop(0,'#fff8df');glow.addColorStop(.12,'rgba(255,237,182,.66)');
        glow.addColorStop(1,'rgba(255,244,209,0)');x.fillStyle=glow;x.fillRect(0,0,w,h);
      }
    }); sc.fog = new T.Fog('#ffe8ce', 20, 67); sc.add(M.cielo = new T.HemisphereLight('#e4f4ff', '#9a7d45', 1.9)); sole = new T.DirectionalLight('#ffe2b0', 2.5); sole.position.set(-11, 19, 8); sole.castShadow = !W.LEGGERO; Object.assign(sole.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 60 }); sole.shadow.mapSize.set(2048, 2048); sole.shadow.bias = -.0006; sole.shadow.normalBias = .03; sole.shadow.radius=3;
    if(!W.LEGGERO){
      // La luce laterale separa il pelo dallo sfondo senza bruciare i bianchi.
      const riflesso = new T.DirectionalLight('#c1dcff', .52);
      riflesso.position.set(6,4,8);sc.add(riflesso);
    }
    const bordo=new T.DirectionalLight('#ffda94',1.64);
    bordo.position.set(6,7,-9); sc.add(sole,sole.target,bordo); if (W.LEGGERO) M.grado(0); },
  // Sul proprio dispositivo la scena riempie anche gli schermi più larghi di 16:9; scritte e misure restano al centro.
  largo: 1, misura(k) { scala = k; M.risoluzione(); }, risoluzione() { r.setPixelRatio(1); const q = scala * GRADI[gradino][0]; r.setSize(Math.round(L * M.largo * q), Math.round(H * q), false); },
  scenario(id, crea) { const v = id; if (ora === v) return; ora = v; for (const k in scenari) scenari[k].visible = false; if (!scenari[v]) { const g = scenari[v] = new T.Group(); crea(g); g.traverse(o => { if (o.isMesh && !o.userData.vivo) { o.matrixAutoUpdate = false; o.updateMatrix(); } }); sc.add(g); } scenari[v].visible = true; const cl = scenari[v].userData.clima, lu = scenari[v].userData.luce || ['#e4f4ff', '#9a7d45', 1.9, '#ffe2b0', 2.5]; M.cielo.color.set(lu[0]); M.cielo.groundColor.set(lu[1]); M.cielo.intensity = lu[2]; sole.color.set(lu[3]); sole.intensity = lu[4]; M.giorno = M.giorno || [sc.background, sc.fog]; sc.background = cl ? cl[0] : M.giorno[0]; sc.fog = cl ? cl[1] : M.giorno[1]; M.taglio = true; return scenari[v]; }, get gruppo() { return scenari[ora]; }, butta(id) { if (scenari[id]) { sc.remove(scenari[id]); delete scenari[id]; if (ora === id) ora = null; } },
  camera(p, l, f = 40, morbida = 0) { mira.p.set(...p); mira.l.set(...l); mira.f = f; const k = !morbida || M.taglio ? 1 : morbida; M.taglio = false; adesso.p.lerp(mira.p, k); adesso.l.lerp(mira.l, k); adesso.f += (mira.f - adesso.f) * k; cam.position.copy(adesso.p); cam.lookAt(adesso.l); if (cam.fov !== adesso.f) { cam.fov = adesso.f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); },
  punto(x, y, z) { const v = new T.Vector3(x, y, z).project(cam); const g = M.reg; return g ? [(v.x + 1) * g.w / 2, (1 - v.y) * g.h / 2] : [(v.x + 1) * L / 2, (1 - v.y) * H / 2]; },
  nome(p, x, y, z, dy = 0, n = 17, testo) { if (W.MIO) n = Math.round(n * (W.MIO === p.id ? 1.35 : 1.15)); const q = M.punto(x, y, z); if (q[0] < -15 || q[0] > L + 15) return; piatto.etichetta(q[0], q[1] + dy, testo || p.nome, COLORI[p.colore], n); },
  // Due scene nella stessa schermata: ogni fetta si disegna da capo nel suo riquadro, con la sua telecamera e le sue scritte (coordinate da 0 a w, da 0 a h).
  reg: null, stati: [], fatto: false,
  fetta(i, x, y, w, h, fn) {
    if (i) M.vuota(); M.reg = { w, h }; const st = M.stati[i] || (M.stati[i] = {}); if (st.p) { adesso.p.copy(st.p); adesso.l.copy(st.l); adesso.f = st.f; } else M.taglio = true; cam.aspect = w / h; cam.fov = adesso.f; cam.updateProjectionMatrix();
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); fn(w, h); c.restore(); st.p = adesso.p.clone(); st.l = adesso.l.clone(); st.f = adesso.f;
    const W0 = r.domElement.width / L; if (!i) { r.setScissorTest(false); r.clear(); } r.setScissorTest(true); r.setViewport(x * W0, (H - y - h) * W0, w * W0, h * W0); r.setScissor(x * W0, (H - y - h) * W0, w * W0, h * W0); r.render(sc, cam); M.reg = null; M.fatto = true; },
  vuota() { for (const t in vasche) { for (const o of vasche[t].l) (o.g || o).visible = false; vasche[t].n = 0; } for (const q of sco.values()) q.g.visible = false; },
  inizio(k) { if(polvere) polvere.visible=false; if (M.fatto) { M.fatto = false; r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width, r.domElement.height); cam.aspect = L / H; cam.updateProjectionMatrix(); M.eraFetta = true; } else if (M.eraFetta) { M.eraFetta = false; M.stati = []; } M.viste = null; c.setTransform(k, 0, 0, k, (M.largo - 1) * L / 2 * k, 0); c.clearRect(-L, 0, L * 3, H); for (const t in vasche) { for (const o of vasche[t].l) (o.g || o).visible = false; vasche[t].n = 0; } for (const q of sco.values()) { q.g.visible = false; q.usato = 0; } if (orso) orso.g.visible = false; },
  // Schermo diviso: ogni vista ha la sua telecamera e il suo riquadro, in unità 1280x720.
  viste: null, cams: [], info: () => r.info.render,
  // Sul proprio dispositivo: una freccia sopra il tuo scoiattolo.
  freccina(t, forte) { const q = M.qui; M.qui = null; if (!q || M.viste || M.fatto) return; const [x, y0] = M.punto(...q); if (x < -20 || x > L + 20) return; const y = Math.max(62, y0) - 10 - Math.abs(Math.sin(t * 5)) * (forte ? 14 : 5), k = forte ? 1.5 : .8; c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-15, -20); c.lineTo(15, -20); c.lineTo(0, 0); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffe14d'; c.fill(); c.restore(); if (forte) piatto.testo('TU', x, y - 50, 34, '#ffe14d'); },
  fine() {
    if (M.fatto) return; const F = M.largo;
    if (!M.viste) { if (F === 1) return r.render(sc, cam); const a = cam.aspect; cam.aspect = a * F; cam.updateProjectionMatrix(); r.render(sc, cam); cam.aspect = a; cam.updateProjectionMatrix(); return; }
    if (M.viste.length === 1) { const v = M.viste[0], k = M.cams[0] || (M.cams[0] = new T.PerspectiveCamera(60, 1, .3, 120)); k.fov = v.f; k.aspect = v.w / v.h * F; k.position.set(...v.p); k.lookAt(...v.l); k.updateProjectionMatrix(); r.render(sc, k); M.viste = null; return; } const W0 = r.domElement.width / L, tot = r.shadowMap.autoUpdate; r.setScissorTest(false); r.clear(); r.setScissorTest(true);
    M.viste.forEach((v, i) => { const k = M.cams[i] || (M.cams[i] = new T.PerspectiveCamera(60, 1, .3, 120)); k.fov = v.f; k.aspect = v.w / v.h; k.position.set(...v.p); k.lookAt(...v.l); k.updateProjectionMatrix(); r.setViewport(v.x * W0, (H - v.y - v.h) * W0, v.w * W0, v.h * W0); r.setScissor(v.x * W0, (H - v.y - v.h) * W0, v.w * W0, v.h * W0); r.render(sc, k); r.shadowMap.autoUpdate = false; sc.matrixWorldAutoUpdate = false; });
    sc.matrixWorldAutoUpdate = true;
    r.shadowMap.autoUpdate = tot; r.setScissorTest(false); r.setViewport(0, 0, r.domElement.width, r.domElement.height); M.viste = null; },
  // Tempo di ogni fotogramma: al massimo circa 60 al secondo (sui monitor a 120 o 144 Hz si salta), passi tutti uguali.
  // null = questo fotogramma non si disegna.
  scandisci(ms) { const g = ms - quando; if (quando && g < (a30 ? 25 : 12.5)) return null; quando = ms; M.ritmo(g); const vero = Math.max(0, Math.min(.1, g / 1000 || 0)), n = Math.round(vero * 60); let d = n && Math.abs(vero - n / 60) < .003 ? n / 60 : vero; scarto = Math.max(-.05, Math.min(.05, scarto + vero - d)); const k = scarto * .02; scarto -= k; return Math.max(0, d + k); },
  // Un gioco avanza di quanto è passato davvero: niente fotogrammi fermi seguiti da passi doppi.
  avanza(dt, fn) { const n = Math.max(1, Math.ceil(dt * 60 - .25)); if (dt > 0) for (let i = 0; i < n; i++) fn(dt / n); },
  // Se lo schermo fatica si alleggerisce da solo, un gradino alla volta. Se non serve a niente (schermo a 30 Hz) torna bello com'era.
  ritmo(ms) {
    if (!(ms > 0) || ms > 250) { tempi = []; return; } tempi.push(ms); if (tempi.length < 50) return;
    const t = tempi.sort((a, b) => a - b).slice(0, 45), m = t.reduce((a, b) => a + b, 0) / 45; tempi = []; media = m; if (location.hash === '#alta' || fermo) return; if (salta) { salta--; return; }
    const lim = a30 ? 38 : 19.5; if (m <= lim) { male = 0; return; } if (++male < 2) return;
    if (!gradino) inizio = m;
    if (gradino < GRADI.length - 1) return M.grado(gradino + 1);
    fermo = true; if (m > inizio * .92) M.grado(0); else if (m > 21 && m < 31) a30 = true; },
  grado(k) { gradino = k; salta = 1; male = 1; const [, ombra] = GRADI[k]; sole.castShadow = r.shadowMap.enabled = ombra > 0; if (ombra && sole.shadow.mapSize.x !== ombra) { sole.shadow.mapSize.set(ombra, ombra); if (sole.shadow.map) { sole.shadow.map.dispose(); sole.shadow.map = null; } } M.risoluzione(); },
  // Per capire come va su uno schermo (tasto P sulla TV)
  stato() { const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return { fps: media ? Math.round(1000 / media) : 0, punti: r.domElement.width + '×' + r.domElement.height, grado: gradino, tutti: GRADI.length - 1, a30, scheda: String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) }; } });
})(window);
