// Graba el audio del port (?grabar=1, ver sonido.js) con una sesión de juego
// scripteada: menú (trampa) -> JUGAR -> disparos -> ESC (risa) -> WAV.
// Uso: node cdp-audio.mjs <puerto> <out.wav>
// Antes, servir web/ y lanzar Chrome con:
//   chrome --headless=new --remote-debugging-port=<puerto> \
//     --autoplay-policy=no-user-gesture-required about:blank
const [,, portArg, outFile] = process.argv;
const PORT = portArg || '9333';
const OUT = outFile || 'juego.wav';
const URL = 'http://localhost:8000/?grabar=1';

const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = list.find(t => t.type === 'page');
if (!page) { console.error('No hay página abierta en el puerto', PORT); process.exit(1); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
function send(method, params = {}) {
  return new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
}
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  }
};
await new Promise(r => ws.onopen = r);
const dormir = (ms) => new Promise(r => setTimeout(r, ms));

// Pulsa una tecla (keydown sostenido + keyup): el juego solo mira e.code.
const tecla = (code, key, keyCode, hold = 300) => send('Runtime.evaluate', {
  expression: `window.dispatchEvent(new KeyboardEvent('keydown', {code:'${code}', key:'${key}', keyCode:${keyCode}, which:${keyCode}, bubbles:true, cancelable:true}));`,
}).then(() => dormir(hold)).then(() => send('Runtime.evaluate', {
  expression: `window.dispatchEvent(new KeyboardEvent('keyup', {code:'${code}', key:'${key}', keyCode:${keyCode}, which:${keyCode}, bubbles:true}));`,
}));

// 0) cargar la página con la grabadora activa (la grabación arranca al cargar)
await send('Page.navigate', { url: URL });

// 1) esperar al menú (créditos ~3,7 s) — la grabadora ya está activa y
// captura el trampa que suena al aparecer el menú (body.en-menu = MENU)
let menu = false;
for (let i = 0; i < 40; i++) {
  const st = await send('Runtime.evaluate', { expression: "document.body.classList.contains('en-menu')", returnByValue: true });
  if (st.result.value) { menu = true; break; }
  await dormir(250);
}
if (!menu) { console.error('No apareció el menú.'); process.exit(1); }
console.log('menú detectado (trampa grabado)');
await dormir(1000); // dejar terminar el trampa antes de ENTER

// 2) JUGAR: ENTER en el menú, ESPACIO sostenido acelera start.dac/ABC
await tecla('Enter', 'Enter', 13, 300);
await dormir(400);
await tecla('Space', ' ', 32, 1000);
await dormir(6000); // resto de poneabc + delay(500) + INTRO 3 s -> primeros ticks

// 3) disparos (espacio) y salida (ESC -> fundido FIN -> risa a los 125 ms)
for (let i = 0; i < 5; i++) { await tecla('Space', ' ', 32, 200); await dormir(900); }
await dormir(2000);
await tecla('Escape', 'Escape', 27, 300);
await dormir(6500); // fundido a gris + negro 400 ms + fade-in + risa ~2,8 s

// 4) volcar el WAV
const r = await send('Runtime.evaluate', { expression: 'window.__grabarFin()', returnByValue: true });
const b64 = r.result.value;
if (!b64) { console.error('__grabarFin() dio null: la grabadora no está activa.'); process.exit(1); }
const fs = await import('fs');
fs.writeFileSync(OUT, Buffer.from(b64, 'base64'));
console.log('audio guardado:', OUT, '(' + (Buffer.byteLength(b64) * 3 / 4 / 1024 / 1024).toFixed(1) + ' MB)');
ws.close();
process.exit(0);
