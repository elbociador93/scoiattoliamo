// WebSocket essenziale, senza dipendenze (solo messaggi di testo).
const crypto = require('crypto');
const MAX = 90000; // una foto ritagliata sta abbondantemente qui dentro
function frame(op, data) {
  const n = data.length, h = n < 126 ? Buffer.from([0x80 | op, n]) : n < 65536 ? Buffer.alloc(4) : Buffer.alloc(10);
  if (n >= 126) { h[0] = 0x80 | op; if (n < 65536) { h[1] = 126; h.writeUInt16BE(n, 2); } else { h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } }
  return Buffer.concat([h, data]);
}
function accept(req, socket, head, onOpen) {
  const key = req.headers['sec-websocket-key'];
  if (!key || String(req.headers.upgrade).toLowerCase() !== 'websocket') return socket.destroy();
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' +
    crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  socket.setNoDelay(true); // il pulsante deve partire subito
  let buf = Buffer.alloc(0), parts = [], size = 0, open = true, alive = true;
  const ws = {
    onmessage() {}, onclose() {},
    send(o) { if (open) socket.write(frame(1, Buffer.from(JSON.stringify(o)))); },
    close() { if (open) { try { socket.write(frame(8, Buffer.alloc(0))); } catch {} end(); } },
    check() { if (!alive) return end(); alive = false; if (open) socket.write(frame(9, Buffer.alloc(0))); },
  };
  function end() { if (!open) return; open = false; socket.destroy(); ws.onclose(); }
  function read(d) {
    buf = buf.length ? Buffer.concat([buf, d]) : d; alive = true;
    while (open && buf.length >= 2) {
      const fin = buf[0] & 128, op = buf[0] & 15, masked = buf[1] & 128; let n = buf[1] & 127, p = 2;
      if (!masked) return end();
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); p = 4; }
      else if (n === 127) { if (buf.length < 10) return; const b = buf.readBigUInt64BE(2); if (b > MAX) return end(); n = Number(b); p = 10; }
      if (n > MAX) return end();
      if (buf.length < p + 4 + n) return;
      const m = buf.subarray(p, p + 4), data = Buffer.from(buf.subarray(p + 4, p + 4 + n));
      for (let i = 0; i < n; i++) data[i] ^= m[i & 3];
      buf = buf.subarray(p + 4 + n);
      if (op === 8) return end();
      if (op === 9) { socket.write(frame(10, data)); continue; }
      if (op === 10) continue;
      parts.push(data); size += n; if (size > MAX) return end();
      if (fin) {
        const s = Buffer.concat(parts).toString('utf8'); parts = []; size = 0;
        let o; try { o = JSON.parse(s); } catch { continue; }
        if (o && typeof o === 'object') try { ws.onmessage(o); } catch (e) { console.error(e); }
      }
    }
  }
  socket.on('data', read); socket.on('close', end); socket.on('error', end); socket.on('end', end);
  onOpen(ws); if (head && head.length) read(head);
}
module.exports = { accept };
