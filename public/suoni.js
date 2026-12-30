// Suoni generati al momento: puzzette con quattro voci diverse, fischi, e una marcetta originale.
(function (W) {
let zitta = false, spenta = false, basso = false, ac, out, mus, rum, vuoiMusica = true, passo = 0, prossimo = 0;
try { spenta = localStorage.getItem('sco_musica') === 'no'; } catch {}
// Musica: nei giochi un po' più bassa, ma si deve sentire anche dall'altoparlante di un telefono.
const volume = () => basso ? .21 : .34;
function accendi() { try {
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: suona anche con il tasto silenzioso
  if (!ac) { ac = new (W.AudioContext || W.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 10; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = volume(); mus.connect(out);
    rum = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = rum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(banda, 60); }
  if (ac.state !== 'running') ac.resume(); } catch {} }
const ok = () => ac && ac.state === 'running';
function nota(tipo, f1, f2, t, d, v, dest) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.setValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + d + .02); }
function fruscio(t, d, f, v, q = 1) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rum; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d); }
const PUZZE = [[150, 95, .42, 26, 900], [105, 125, .75, 19, 1500], [62, 38, .85, 13, 500], [330, 470, .38, 32, 2400]];
function puzzetta(voce, forza = 1) { if (!ok()) return; const [a, b, d, trem, fil] = PUZZE[voce % 4 || 0], t = ac.currentTime + .005, D = d * (.8 + Math.random() * .5), k = .9 + Math.random() * .25;
  const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), am = ac.createGain(), g = ac.createGain(), f = ac.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(a * k, t); o.frequency.linearRampToValueAtTime(b * k * 1.15, t + D * .5); o.frequency.linearRampToValueAtTime(b * k * .8, t + D);
  l.type = 'square'; l.frequency.setValueAtTime(trem * 1.3, t); l.frequency.linearRampToValueAtTime(trem * .6, t + D); lg.gain.value = .45; am.gain.value = .55; l.connect(lg); lg.connect(am.gain);
  f.type = 'lowpass'; f.frequency.value = fil; f.Q.value = 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.55 * forza, t + .015); g.gain.setValueAtTime(.5 * forza, t + D * .75); g.gain.linearRampToValueAtTime(0, t + D);
  o.connect(f); f.connect(am); am.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t + D + .02); l.stop(t + D + .02); if (voce % 4 === 1) fruscio(t, D, 2600, .15); }
const FX = {
  noce: t => { nota('sine', 240, 80, t, .12, .7); fruscio(t, .04, 2200, .35, 3); },
  tic: t => nota('square', 900, 900, t, .07, .25), via: t => { nota('square', 700, 700, t, .12, .35); nota('square', 1050, 1050, t + .13, .3, .35); },
  molla: t => { nota('sine', 180, 720, t, .28, .6); nota('triangle', 360, 1100, t + .05, .25, .3); },
  passo: t => nota('triangle', 420, 640, t, .09, .4), ghianda: t => { nota('triangle', 880, 880, t, .1, .4); nota('triangle', 1320, 1320, t + .1, .22, .4); },
  calcio: t => { nota('sine', 190, 60, t, .13, .7); fruscio(t, .05, 1200, .3); }, urto: t => nota('sine', 260, 90, t, .1, .5),
  gol: t => { fruscio(t, 1.6, 900, .5, .6); [523, 659, 784, 1047].forEach((f, i) => nota('square', f, f, t + i * .11, i === 3 ? .5 : .12, .28)); },
  fischio: t => { nota('square', 2100, 2150, t, .16, .18); nota('square', 2100, 2150, t + .2, .4, .18); }, cade: t => nota('triangle', 900, 130, t, .8, .4),
  scoppio: t => { fruscio(t, .35, 500, 1, .5); nota('sine', 130, 35, t, .35, .7); }, razzo: t => fruscio(t, 1.1, 700, .5, .7),
  russa: t => { nota('sawtooth', 70, 95, t, .5, .16); }, ruggito: t => { nota('sawtooth', 150, 75, t, .75, .5); fruscio(t, .7, 350, .7, .6); }, orecchio: t => nota('triangle', 600, 760, t, .1, .35),
  dado: t => { for (let i = 0; i < 5; i++) fruscio(t + i * .07, .04, 1800, .5); }, folata: t => fruscio(t, .8, 1100, .6, .5), beffa: t => { [392, 370, 349, 311].forEach((f, i) => nota('sawtooth', f, i === 3 ? f * .8 : f, t + i * .2, i === 3 ? .6 : .18, .22)); },
  tam: t => { nota('sine', 210, 85, t, .16, .75); fruscio(t, .035, 1500, .3, 2); }, gufo: t => { nota('triangle', 392, 440, t, .16, .75); nota('sine', 196, 220, t, .18, .5); fruscio(t, .03, 900, .3); }, stona: t => { nota('sawtooth', 170, 120, t, .16, .28); },
  applauso: t => { for (let i = 0; i < 9; i++) fruscio(t + i * .055 + Math.random() * .03, .035, 1500 + Math.random() * 900, .3, 1.4); }, risata: t => { [660, 590, 660, 590, 500].forEach((f, i) => nota('triangle', f, f * .82, t + i * .1, .085, .4)); }, cuore: t => { nota('sine', 660, 880, t, .13, .4); nota('sine', 880, 1175, t + .12, .22, .4); }, stupore: t => nota('sine', 380, 900, t, .34, .45),
  festa: t => { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => nota('square', f, f, t + [0, .12, .24, .36, .54, .72, .84, .98][i], i === 7 ? .8 : .12, .28)); },
};
const fx = n => { if (ok() && FX[n]) FX[n](ac.currentTime + .005); };
// Marcetta: tuba, accordi in levare e una melodia allegra, 32 ottavi.
const BASSI = [48, 43, 48, 43, 53, 48, 43, 48], ACC = [[64, 67, 72], [64, 67, 72], [64, 67, 72], [65, 67, 71], [65, 69, 72], [64, 67, 72], [65, 67, 71], [64, 67, 72]];
const MEL = [76, 0, 79, 76, 84, 0, 79, 0, 76, 79, 76, 72, 74, 0, 67, 0, 77, 0, 81, 77, 84, 81, 79, 76, 74, 76, 77, 74, 72, 0, 72, 0];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// Musica dei giochi di ritmo: la guida il gioco, un ottavo alla volta, così resta sempre a tempo con le ghiande.
const MEL2 = [69, 0, 72, 74, 76, 0, 74, 72, 71, 0, 74, 76, 77, 0, 76, 74, 76, 0, 79, 81, 79, 77, 76, 74, 72, 74, 71, 67, 69, 0, 69, 0], BAS2 = [45, 45, 43, 43, 48, 48, 43, 45];
function battuta(x) { if (!ok()) return; const t = ac.currentTime + .005, k = x.k, i = k % 32, b = BAS2[i >> 2];
  if (k % 2 === 0) { if (!x.solo) nota('sine', 120, 45, t, .1, .5); nota('triangle', x.solo ? 900 : hz(b + (i % 4 ? 7 : 0)), x.solo ? 900 : hz(b + (i % 4 ? 7 : 0)), t, x.solo ? .035 : .17, x.solo ? .16 : .38); } else if (!x.solo) fruscio(t, .035, 7000, .12, 1);
  if (x.solo) return; const n = MEL2[i]; if (n) { nota('square', hz(n + (x.finale ? 12 : 0)), hz(n + (x.finale ? 12 : 0)), t, .13, .075); if (x.finale) nota('triangle', hz(n), hz(n), t, .13, .14); } }
// Se lo schermo è lento (chiavette) si preparano più note in anticipo, così la musica non si spezza.
let giro = 0, anticipo = .2;
function banda() { const ora = performance.now(), vuoto = giro ? (ora - giro) / 1000 : 0; giro = ora; anticipo = Math.min(1.2, Math.max(.2, vuoto * 2.2, anticipo * .97)); if (!ok() || !vuoiMusica || zitta || spenta) { prossimo = 0; return; } if (prossimo < ac.currentTime) prossimo = ac.currentTime + .1;
  while (prossimo < ac.currentTime + anticipo) { const i = passo % 32, q = passo % 64, m = i >> 2, t = prossimo, D = .19;
    if (i % 4 === 0) nota('triangle', hz(BASSI[m] - 0), hz(BASSI[m]), t, .2, 1, mus); if (i % 4 === 2) for (const n of ACC[m]) nota('square', hz(n - 12), hz(n - 12), t, .09, .16, mus);
    const n = MEL[i]; if (n) nota('square', hz(n - (q >= 32 ? 12 : 0)), hz(n - (q >= 32 ? 12 : 0)), t, .15, .2, mus); passo++; prossimo += D; } }
W.SUONI = { accendi, fx, battuta, zitta(v) { zitta = v; }, puzzetta, musica(v) { vuoiMusica = v; }, piano(v) { basso = !!v; if (mus) mus.gain.value = volume(); }, acceso: ok,
  // La scelta di questo dispositivo, che resta per le prossime volte
  get spenta() { return spenta; }, cambia() { spenta = !spenta; try { localStorage.setItem('sco_musica', spenta ? 'no' : 'si'); } catch {} return !spenta; } };
// I browser accendono l'audio solo dopo un tocco, e lo spengono quando si passa a un'altra app: a ogni tocco si controlla.
// Il telefono usato solo come telecomando resta muto.
const serve = () => ac || W.INSIEME || W.SOLO || (document.getElementById('tv') && !document.getElementById('tv').hidden);
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) W.addEventListener(n, () => { if (!ok() && serve()) accendi(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ac && !ok()) accendi(); });
})(window);
