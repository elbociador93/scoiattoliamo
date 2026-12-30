// Scoiattoliamo: server. Avvio: node server.js
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const WS = require('./ws'), S = require('./stanze');
const PORT = +process.env.PORT || 3000, TIPI = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2', webp: 'image/webp' };
const FILES = { '/': 'index.html', '/tv': 'index.html', '/leggera': 'index.html', '/insieme': 'insieme.html', '/demo': 'contro.html', '/demo/': 'contro.html', '/allenamento': 'demo.html', '/demo.js': 'demo.js', '/stanze.js': '../stanze.js' };
for (const f of ['stile.css', 'qrcode.js', 'tre.js', 'scoiattolo.js', 'mondo.js', 'scene.js', 'suoni.js', 'giochi.js', 'tabellone.js', 'tv.js', 'telefono.js', 'giochi.webp', 'reazioni.js', 'bot.js', 'contro.js', 'sinc.js', 'insieme.js', 'insieme.css', 'font/chango.woff2', 'font/grandstander.woff2']) FILES['/' + f] = f;
// I file stanno in memoria, già compressi: il motore 3D pesa meno e parte prima.
const pronti = {}; for (const f of new Set(Object.values(FILES))) { const d = fs.readFileSync(path.join(__dirname, 'public', f)); pronti[f] = { d, z: /woff2$|webp$/.test(f) ? null : zlib.gzipSync(d) }; }
const server = http.createServer((req, res) => {
  const f = FILES[req.url.split('?')[0]];
  if (!f || (req.method !== 'GET' && req.method !== 'HEAD')) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Pagina non trovata.'); }
  const zip = pronti[f].z && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  res.writeHead(200, { ...(zip && { 'Content-Encoding': 'gzip' }), Vary: 'Accept-Encoding', 'Content-Type': TIPI[f.split('.').pop()], 'Cache-Control': /woff2$|^tre/.test(f) ? 'public, max-age=604800' : 'no-cache', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  res.end(req.method === 'HEAD' ? undefined : zip ? pronti[f].z : pronti[f].d);
});
const aperti = new Set();
server.on('upgrade', (req, socket, head) => {
  // Solo le pagine del gioco possono collegarsi.
  const o = req.headers.origin; let ok = !o; try { ok = ok || new URL(o).host === req.headers.host; } catch {}
  if (!ok || aperti.size > 2000) return socket.destroy();
  WS.accept(req, socket, head, ws => { S.apri(ws); aperti.add(ws); const f = ws.onclose; ws.onclose = () => { aperti.delete(ws); f(); }; });
});
setInterval(() => { for (const w of [...aperti]) w.check(); S.pulisci(); }, 20000).unref();
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(0));
if (require.main === module) server.listen(PORT, '0.0.0.0', () => console.log(`Scoiattoliamo è acceso: http://localhost:${PORT}`));
module.exports = server;
