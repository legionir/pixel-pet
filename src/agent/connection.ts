import type { AgentRuntime } from './runtime';
export interface AgentConnectionOptions {
  url: string;
  token: string;
  label?: string;
  runtime: AgentRuntime;
  onStatus?(status: 'connecting' | 'connected' | 'closed' | 'error'): void;
}
/** Explicit opt-in. Pairing secrets are never placed in URLs or persistent storage. */
export function connectAgentSession(options: AgentConnectionOptions) {
  const url = new URL(options.url);
  if (!['ws:', 'wss:'].includes(url.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
    || url.username || url.password || url.search || url.pathname !== '/') throw new Error('Agent bridge must be a loopback WebSocket URL without credentials/query');
  if (!options.token || options.token.length > 512) throw new Error('A pairing token is required');
  const socket = new WebSocket(url.href);
  options.onStatus?.('connecting');
  let closed = false;
  let chain = Promise.resolve();
  const send = (value: unknown) => { if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(value)); };
  socket.onopen = () => send({ type: 'hello', token: options.token, label: (options.label ?? 'Pet world').slice(0, 80) });
  socket.onmessage = (event) => {
    chain = chain.then(async () => {
      if (closed || typeof event.data !== 'string' || event.data.length > 2_000_000) return;
      let message;
      try { message = JSON.parse(event.data); } catch { socket.close(1008, 'Invalid JSON'); return; }
      if (message.type === 'paired') { options.onStatus?.('connected'); return; }
      if (message.type !== 'command' || typeof message.id !== 'string' || typeof message.method !== 'string') return;
      try {
        const result = await options.runtime.dispatch(message.method, message.args ?? {});
        send({ type: 'result', id: message.id, result });
      } catch (error) { send({ type: 'result', id: message.id, error: error instanceof Error ? error.message : 'Command failed' }); }
    }).catch(() => options.onStatus?.('error'));
  };
  socket.onerror = () => options.onStatus?.('error');
  socket.onclose = () => {
    const wasClosed=closed;closed=true;
    if (!wasClosed) { try { options.runtime.cancel(); } catch { /* host already destroyed */ } }
    options.onStatus?.('closed');
  };
  return { disconnect() { closed = true; try { options.runtime.cancel(); } catch { /* detached */ } socket.close(); } };
}
