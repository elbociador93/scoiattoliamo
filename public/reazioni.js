// Reazioni: disegni nostri, uguali sul telefono e sulla TV. Il centro è (0,0), r è il raggio.
(function (W) {
const INK = '#3a2118', LISTA = [['applauso', 'Applauso'], ['risata', 'Risata'], ['cuore', 'Cuore'], ['stupore', 'Stupore'], ['puzza', 'Puzzetta']];
function disegna(c, k, r, t = 0) {
  c.save(); c.scale(r / 50, r / 50); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 6; const n = LISTA[k] && LISTA[k][0];
  const giro = (f, fondo) => { c.beginPath(); f(); c.closePath(); c.fillStyle = fondo; c.fill(); c.stroke(); };
  if (n === 'risata' || n === 'stupore') { giro(() => c.arc(0, 0, 45, 0, 7), '#ffcf3a'); if (n === 'risata') { c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 18, -6, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.lineWidth = 5; giro(() => { c.moveTo(-26, 8); c.lineTo(26, 8); c.arc(0, 8, 26, 0, Math.PI); }, '#8e2430'); c.beginPath(); c.ellipse(0, 27, 13, 6, 0, 0, 7); c.fillStyle = '#ff8f9e'; c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 40, 4 + 2 * Math.sin(t * 9), 8, 12, s * -.5, 0, 7); c.fillStyle = '#58c6ff'; c.fill(); c.lineWidth = 3; c.stroke(); } }
    else { for (const s of [-1, 1]) { giro(() => c.arc(s * 17, -10, 11, 0, 7), '#fff'); c.beginPath(); c.arc(s * 17, -9, 5, 0, 7); c.fillStyle = INK; c.fill(); } giro(() => c.ellipse(0, 22, 11, 14, 0, 0, 7), '#8e2430'); } }
  if (n === 'cuore') giro(() => { c.moveTo(0, 40); c.bezierCurveTo(-70, -6, -42, -54, 0, -18); c.bezierCurveTo(42, -54, 70, -6, 0, 40); }, '#ff4f6d');
  if (n === 'puzza') { c.beginPath(); for (const [x, y, q] of [[-22, 12, 22], [22, 12, 22], [0, -12, 27], [0, 16, 22]]) { c.moveTo(x + q, y); c.arc(x, y, q, 0, 7); } c.lineWidth = 11; c.stroke(); c.fillStyle = '#a8cf3c'; c.fill(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10, -4, 4.5, 0, 7); c.fill(); } c.lineWidth = 5; c.beginPath(); c.arc(0, 6, 9, .2, Math.PI - .2); c.stroke(); }
  if (n === 'applauso') { const a = 5 * Math.abs(Math.sin(t * 10)); for (const s of [-1, 1]) { c.save(); c.translate(s * (15 + a), 8); c.scale(s, 1); c.rotate(-.32); c.lineWidth = 5; for (let i = 0; i < 4; i++) giro(() => c.roundRect(-13 + i * 7.5, -42 + Math.abs(i - 1.5) * 4, 9, 34, 5), '#ffb98a'); giro(() => c.roundRect(-16, -16, 34, 42, 14), '#ffb98a'); giro(() => c.roundRect(-23, -10, 11, 24, 6), '#ffb98a'); c.fillStyle = '#ffb98a'; c.fillRect(-10, -20, 24, 14); c.restore(); } c.strokeStyle = '#ffcf3a'; c.lineWidth = 6; for (const w of [-2, -1.57, -1.14]) { c.beginPath(); c.moveTo(Math.cos(w) * 42, 8 + Math.sin(w) * 48); c.lineTo(Math.cos(w) * 52, 8 + Math.sin(w) * 60); c.stroke(); } }
  c.restore();
}
W.REAZIONI = { LISTA, disegna };
if (typeof module !== 'undefined') module.exports = W.REAZIONI;
})(typeof window !== 'undefined' ? window : globalThis);
