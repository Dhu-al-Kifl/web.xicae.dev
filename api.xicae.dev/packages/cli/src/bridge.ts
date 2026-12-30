export interface BridgeOptions {
  pin?: string;
  room?: string;
  wsBase?: string;
}

const DEFAULT_WS_BASE = 'wss://api.xicae.dev/webdrop/ws';

export async function runBrowserPinBridge(options: BridgeOptions): Promise<void> {
  const room = options.pin
    ? `mcp-pin-${options.pin.trim()}`
    : options.room
    ? `mcp-${options.room.trim()}`
    : '';

  if (!room) {
    throw new Error('Provide --pin <6-digit> or --room <name> to connect to a browser tab.');
  }

  const WSImpl = (globalThis as unknown as { WebSocket?: typeof WebSocket }).WebSocket;
  if (!WSImpl) {
    throw new Error('Node >= 22 global WebSocket is required.');
  }

  const clientId = 'cli-' + Math.random().toString(36).slice(2, 10);
  const wsUrl = `${options.wsBase || DEFAULT_WS_BASE}?room=${encodeURIComponent(room)}`;

  let targetPeerId: string | null = null;
  const peers = new Set<string>();
  let ws: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | null = null;
  const inFlight = new Map<string, any>();
  const pendingOutbox = new Set<{ req: any; timer: ReturnType<typeof setTimeout> }>();

  const sendToPeer = (req: any) => {
    if (!ws || ws.readyState !== 1 || !targetPeerId) return false;
    try {
      ws.send(JSON.stringify({ type: 'signal', fromPeerId: clientId, targetPeerId, signal: { mcpRpc: req } }));
      return true;
    } catch {
      return false;
    }
  };

  const flushAndReplay = () => {
    if (!ws || ws.readyState !== 1 || !targetPeerId) return;
    for (const req of inFlight.values()) {
      sendToPeer(req);
    }
    for (const item of Array.from(pendingOutbox)) {
      pendingOutbox.delete(item);
      clearTimeout(item.timer);
      if (item.req.id !== undefined) inFlight.set(String(item.req.id), item.req);
      sendToPeer(item.req);
    }
  };

  const connect = () => {
    ws = new WSImpl(wsUrl);
    ws.onopen = () => {
      try {
        ws?.send(
          JSON.stringify({
            type: 'join',
            room,
            profile: { id: clientId, name: 'xicae-mcp-bridge', os: process.platform, deviceType: 'mcp-agent', type: 'mcp-agent' },
          })
        );
      } catch {}
      if (pingTimer) clearInterval(pingTimer);
      pingTimer = setInterval(() => {
        if (ws?.readyState === 1) {
          try { ws.send(JSON.stringify({ type: 'ping' })); } catch {}
        }
      }, 15000);
    };
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.type === 'room-peers' && Array.isArray(msg.peers)) {
          peers.clear();
          for (const p of msg.peers) {
            if (p?.id && p.id !== clientId) peers.add(String(p.id));
          }
          targetPeerId = peers.values().next().value ?? null;
          if (targetPeerId) flushAndReplay();
        } else if (msg.type === 'peer-joined' && msg.peer?.id && msg.peer.id !== clientId) {
          const joinedId = String(msg.peer.id);
          peers.add(joinedId);
          targetPeerId = joinedId;
          flushAndReplay();
        } else if (msg.type === 'peer-left' && msg.peerId) {
          peers.delete(String(msg.peerId));
          if (msg.peerId === targetPeerId) {
            targetPeerId = peers.values().next().value ?? null;
          }
        } else if (msg.type === 'signal' && msg.signal?.mcpRpc) {
          const rpcMsg = msg.signal.mcpRpc;
          if (msg.fromPeerId && msg.fromPeerId !== clientId) {
            peers.add(String(msg.fromPeerId));
            targetPeerId = String(msg.fromPeerId);
          }
          if (rpcMsg.id !== undefined) inFlight.delete(String(rpcMsg.id));
          process.stdout.write(JSON.stringify(rpcMsg) + '\n');
        }
      } catch {}
    };
    ws.onclose = () => {
      if (pingTimer) {
        clearInterval(pingTimer);
        pingTimer = null;
      }
      setTimeout(connect, 2000);
    };
    ws.onerror = () => {};
  };

  connect();

  let buffer = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk: string) => {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      let req: any;
      try {
        req = JSON.parse(trimmed);
      } catch {
        continue;
      }

      if (req.method === 'initialize' && !targetPeerId) {
        process.stdout.write(
          JSON.stringify({
            jsonrpc: '2.0',
            id: req.id,
            result: {
              protocolVersion: '2026-07-28',
              capabilities: { tools: { listChanged: true }, resources: { subscribe: true, listChanged: true }, tasks: {} },
              serverInfo: { name: 'xicae-webmcp-bridge', version: '2.0.0' },
            },
          }) + '\n'
        );
        continue;
      }

      if (sendToPeer(req)) {
        if (req.id !== undefined) inFlight.set(String(req.id), req);
        continue;
      }

      const item: { req: any; timer: ReturnType<typeof setTimeout> } = {
        req,
        timer: setTimeout(() => {
          pendingOutbox.delete(item);
          if (!targetPeerId && req.id !== undefined) {
            inFlight.delete(String(req.id));
            process.stdout.write(
              JSON.stringify({
                jsonrpc: '2.0',
                id: req.id,
                error: { code: -32001, message: `Waiting for browser tab in room ${room}.` },
              }) + '\n'
            );
          }
        }, 12000),
      };
      pendingOutbox.add(item);
    }
  });
}
