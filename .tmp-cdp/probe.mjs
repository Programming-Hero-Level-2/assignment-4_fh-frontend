// Temporary diagnostic script — deleted after use. Not part of the app.
const PORT = 9333;
const TOKEN = process.env.TOKEN;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const { webSocketDebuggerUrl } = await (
  await fetch(`http://127.0.0.1:${PORT}/json/version`)
).json();
const ws = new WebSocket(webSocketDebuggerUrl);
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

let id = 0, sessionId = null;
const pending = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  }
};
function send(method, params = {}, useSession = true) {
  const messageId = ++id;
  const payload = { id: messageId, method, params };
  if (useSession && sessionId) payload.sessionId = sessionId;
  ws.send(JSON.stringify(payload));
  return new Promise((resolve, reject) => { pending.set(messageId, { resolve, reject }); });
}
async function evaluate(expression) {
  const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  return result.value;
}
const target = await send('Target.createTarget', { url: 'about:blank' }, false);
sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true }, false)).sessionId;
await send('Network.enable'); await send('Page.enable'); await send('Runtime.enable');
await send('Network.setCookie', { name: 'access_token', value: TOKEN, domain: 'localhost', path: '/' });
await send('Page.navigate', { url: 'http://localhost:3000/provider/orders' });
await sleep(4000);

const state = async () =>
  evaluate(`JSON.stringify({
    href: location.href.replace('http://localhost:3000',''),
    input: (document.querySelector('input[placeholder^="Search"]')||{}).value ?? null,
    clear: !!document.querySelector('button[aria-label="Clear search"]'),
    clearDisabled: (document.querySelector('button[aria-label="Clear search"]')||{}).disabled ?? null,
    reset: !!document.querySelector('button[aria-label="Reset filters"]'),
    rows: document.querySelectorAll('tbody tr').length,
  })`);

async function type(text) {
  await evaluate(`(() => {
    const input = document.querySelector('input[placeholder^="Search"]');
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(text)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}

await type('Steve');
// Wait for the debounced navigation to commit.
let committed = false;
for (let i = 0; i < 25; i++) {
  await sleep(200);
  const s = JSON.parse(await state());
  if (s.href.includes('search=Steve')) { committed = true; break; }
}
console.log('committed?', committed);
console.log('after-typed', await state());

// Scenario A: click clear immediately after typing (while pending) — should be disabled.
await sleep(100);
await evaluate(`(() => { const b = document.querySelector('button[aria-label="Clear search"]'); if (b) b.click(); })()`);
await sleep(1500);
console.log('after-early-clear', await state());

// Scenario B: ensure a settled search is cleared and stays cleared.
if (!JSON.parse(await state()).href.includes('search=Steve')) {
  // retype to be safe
  await type('Steve');
  for (let i = 0; i < 25; i++) { await sleep(200); if (JSON.parse(await state()).href.includes('search=Steve')) break; }
}
await evaluate(`document.querySelector('button[aria-label="Clear search"]').click()`);
await sleep(1500);
console.log('after-final-clear', await state());

ws.close();
process.exit(0);
