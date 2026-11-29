const [,, portArg] = process.argv;
const PORT = portArg || '9333';
const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const page = list.find(t => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0; const pending = new Map();
function send(method, params = {}) {
  return new Promise((res, rej) => {
    const mid = ++id; pending.set(mid, { res, rej });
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
const st = await send('Runtime.evaluate', { expression: `JSON.stringify({
  titulo: document.title,
  url: location.href,
  readyState: document.readyState,
  body: document.body ? document.body.innerHTML.slice(0, 400) : null,
  scripts: [...document.scripts].map(s => s.src).slice(-5),
  grabando: typeof window.__grabarFin === 'function',
})`, returnByValue: true });
console.log(st.result.value);
const ex = await send('Runtime.evaluate', { expression: `(() => { try { return (window.__lastErr || 'sin __lastErr'); } catch(e) { return 'ERR ' + e.message; } })()`, returnByValue: true });
console.log('lastErr:', ex.result.value);
ws.close(); process.exit(0);
