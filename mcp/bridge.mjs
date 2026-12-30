import http from 'node:http';
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';

const equal = (a, b) => {
  if (typeof a !== 'string' || Buffer.byteLength(a) !== Buffer.byteLength(b)) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
};
export async function createSessionBridge({ port = 4318, origins = [], token = randomBytes(32).toString('hex'), timeoutMs = 5000 } = {}) {
  if (!origins.length || origins.some((origin) => { try { return new URL(origin).origin !== origin || !/^https?:/.test(origin); } catch { return true; } })) throw new Error('Provide exact http(s) browser origins');
  const sessions = new Map(), pending = new Map();
  let selected = null;
  const server = http.createServer((req, res) => { res.writeHead(404); res.end('Not found'); });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 2_000_000 });
  let sockets = 0;
  server.on('upgrade', (request, socket, head) => {
    const host = request.headers.host;
    if (sockets >= 16 || request.url !== '/' || !origins.includes(request.headers.origin)
      || !/^((127\.0\.0\.1|localhost)(:\d+)?|\[::1\](:\d+)?)$/.test(host ?? '')) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); socket.destroy(); return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => wss.emit('connection', ws));
  });
  wss.on('connection', (ws) => {
    sockets++;
    let sessionId = null;
    const authentication = setTimeout(() => ws.close(1008, 'Pairing timeout'), 5000);
    ws.on('message', (data) => {
      let msg;
      try { msg = JSON.parse(String(data)); } catch { ws.close(1008, 'Invalid JSON'); return; }
      if (!sessionId) {
        if (msg.type !== 'hello' || !equal(msg.token, token) || typeof msg.label !== 'string' || msg.label.length > 80) { ws.close(1008, 'Pairing rejected'); return; }
        clearTimeout(authentication); sessionId = randomUUID();
        sessions.set(sessionId, { id: sessionId, label: msg.label, connectedAt: new Date().toISOString(), ws });
        ws.send(JSON.stringify({ type: 'paired', sessionId })); return;
      }
      if (msg.type !== 'result' || typeof msg.id !== 'string') return;
      const wait = pending.get(msg.id);
      if (!wait || wait.sessionId !== sessionId) return;
      clearTimeout(wait.timer); pending.delete(msg.id);
      if (typeof msg.error === 'string') wait.reject(new Error(msg.error.slice(0, 500)));
      else wait.resolve(msg.result);
    });
    ws.on('error', () => {});
    ws.on('close', () => {
      sockets--; clearTimeout(authentication);
      if (sessionId) sessions.delete(sessionId);
      if (selected === sessionId) selected = null;
      for (const [id, item] of pending) if (item.sessionId === sessionId) {
        clearTimeout(item.timer); pending.delete(id); item.reject(new Error('Pet session disconnected'));
      }
    });
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  return {
    token, port: server.address().port,
    list() { return [...sessions.values()].map(({ ws: _ws, ...info }) => ({ ...info, selected: selected === info.id })); },
    select(sessionId) { if (!sessions.has(sessionId)) throw new Error('Unknown session'); selected = sessionId; return { selected: sessionId }; },
    request(method, args = {}, sessionId) {
      const id = sessionId ?? selected ?? (sessions.size === 1 ? [...sessions.keys()][0] : null);
      if (!id) throw new Error(sessions.size ? 'Multiple pet sessions: select one explicitly' : 'No pet session: pair a browser host first');
      const session = sessions.get(id);
      if (!session || session.ws.readyState !== WebSocket.OPEN) throw new Error('Pet session is not connected');
      if (pending.size >= 64) throw new Error('Too many outstanding commands');
      const commandId = randomUUID();
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => { pending.delete(commandId); reject(new Error('Pet command timed out')); }, timeoutMs);
        pending.set(commandId, { resolve, reject, timer, sessionId: id });
        session.ws.send(JSON.stringify({ type: 'command', id: commandId, method, args }), (error) => {
          if (error) { clearTimeout(timer); pending.delete(commandId); reject(error); }
        });
      });
    },
    async close() {
      for (const ws of wss.clients) ws.terminate();
      for (const item of pending.values()) { clearTimeout(item.timer); item.reject(new Error('Bridge closed')); }
      pending.clear();
      await new Promise((resolve) => wss.close(resolve));
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    },
  };
}
