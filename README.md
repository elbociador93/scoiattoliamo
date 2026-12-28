# Scoiattoliamo

Gioco da festa in 3D per 2-10 persone nella stessa stanza: la TV (o un computer collegato) mostra il gioco, ogni telefono è un pulsante.

- `npm start`: avvia il server (Node 18 o più recente, nessuna dipendenza)
- `npm test`: prove automatiche
- `/tv`: schermo grande. `/`: telefoni

File: `server.js` pagine, `ws.js` collegamento, `stanze.js` giocatori; in `public/`: `giochi.js` regole dei minigiochi, `tabellone.js` regole del tabellone, `scoiattolo.js` personaggio, `mondo.js` bosco e motore, `scene.js` scene, `tv.js` svolgimento, `telefono.js` telefoni, `suoni.js` suoni.

Librerie incluse: `tre.js` è Three.js 0.188 (licenza MIT), `qrcode.js` è di Kazuhiko Arase (MIT). Caratteri Chango e Grandstander (SIL OFL).
