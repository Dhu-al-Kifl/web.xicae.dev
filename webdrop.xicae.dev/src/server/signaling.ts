import { WebSocketServer, WebSocket } from 'ws';
import type { IncomingMessage } from 'node:http';

interface ClientPeer {
  ws: WebSocket;
  id: string;
  name: string;
  os: string;
  deviceType: string;
  ip: string;
  room: string;
}

export function setupSignalingServer(httpServer: any) {
  const wss = new WebSocketServer({ noServer: true });
  const clients = new Map<WebSocket, ClientPeer>();

  httpServer.on('upgrade', (request: IncomingMessage, socket: any, head: any) => {
    const url = new URL(request.url || '', `http://${request.headers.host || 'localhost'}`);
    if (url.pathname === '/ws') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const rawIp = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const clientIp = Array.isArray(rawIp) ? rawIp[0] : rawIp.split(',')[0].trim();

    ws.on('message', (data: string) => {
      try {
        const msg = JSON.parse(data.toString());
        handleClientMessage(ws, clientIp, msg, clients);
      } catch (err) {
        console.error('[Signaling] Failed to parse message:', err);
      }
    });

    ws.on('close', () => {
      const client = clients.get(ws);
      if (client) {
        clients.delete(ws);
        broadcastToRoom(client.room, { type: 'peer-left', peerId: client.id }, client.id, clients);
      }
    });
  });

  console.log('[Signaling] WebDrop WebSocket Signaling Engine active on /ws');
}

function resolveNetworkRoom(rawIp: string, requestedRoom?: string): string {
  if (requestedRoom && requestedRoom.trim()) {
    return requestedRoom.trim();
  }

  const ip = rawIp.replace(/^::ffff:/, '').trim();

  // Local loopback
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') {
    return 'local-network';
  }

  // RFC1918 Private LAN subnets & Link-local & CGNAT
  const isPrivate =
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('169.254.') ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip) ||
    /^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\./.test(ip);

  if (isPrivate) {
    return 'local-network';
  }

  return `public-${ip}`;
}

function handleClientMessage(
  ws: WebSocket, 
  clientIp: string, 
  msg: any, 
  clients: Map<WebSocket, ClientPeer>
) {
  switch (msg.type) {
    case 'ping': {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
      break;
    }

    case 'join': {
      const room = resolveNetworkRoom(clientIp, msg.room);
      const prev = clients.get(ws);
      if (prev && prev.room !== room) {
        broadcastToRoom(prev.room, { type: 'peer-left', peerId: prev.id }, prev.id, clients);
      }

      // Evict any stale socket with the same peer ID
      for (const [existingWs, existingPeer] of clients.entries()) {
        if (existingPeer.id === msg.profile.id && existingWs !== ws) {
          clients.delete(existingWs);
          try { existingWs.close(); } catch {}
        }
      }

      const peer: ClientPeer = {
        ws,
        id: msg.profile.id,
        name: msg.profile.name,
        os: msg.profile.os,
        deviceType: msg.profile.type || 'desktop',
        ip: clientIp,
        room
      };
      clients.set(ws, peer);

      const existingPeers: any[] = [];
      for (const other of clients.values()) {
        if (other.room === room && other.id !== peer.id) {
          existingPeers.push({ id: other.id, name: other.name, os: other.os, type: other.deviceType });
        }
      }

      ws.send(JSON.stringify({ type: 'room-peers', peers: existingPeers, room }));
      broadcastToRoom(room, {
        type: 'peer-joined',
        peer: { id: peer.id, name: peer.name, os: peer.os, type: peer.deviceType }
      }, peer.id, clients);
      break;
    }

    case 'leave': {
      const client = clients.get(ws);
      if (client) {
        broadcastToRoom(client.room, { type: 'peer-left', peerId: client.id }, client.id, clients);
        clients.delete(ws);
      }
      break;
    }

    case 'signal': {
      const targetId = msg.targetPeerId;
      for (const other of clients.values()) {
        if (other.id === targetId && other.ws.readyState === WebSocket.OPEN) {
          try {
            other.ws.send(JSON.stringify({
              type: 'signal',
              fromPeerId: msg.fromPeerId,
              signal: msg.signal
            }));
          } catch (err) {
            console.error('[Signaling] Signal relay error:', err);
          }
          break;
        }
      }
      break;
    }
  }
}

function broadcastToRoom(room: string, data: any, excludeId: string, clients: Map<WebSocket, ClientPeer>) {
  const payload = JSON.stringify(data);
  for (const client of clients.values()) {
    if (client.room === room && client.id !== excludeId && client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(payload);
      } catch (err) {
        console.error('[Signaling] Broadcast error:', err);
      }
    }
  }
}
