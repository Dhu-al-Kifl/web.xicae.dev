/**
 * Cloudflare Durable Object WebSocket Signaling Room for WebDrop.
 * Relays WebRTC SDP/ICE signals and peer discovery for peers sharing
 * either the same public IP network or an explicit 6-digit PIN room.
 */

export interface RoomPeerProfile {
  id: string;
  name: string;
  os: string;
  deviceType: string;
  room?: string;
}

export class WebDropRoom {
  private state: DurableObjectState;

  constructor(state: DurableObjectState) {
    this.state = state;
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.state.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string') return;
    let msg: any;
    try {
      msg = JSON.parse(message);
    } catch {
      return;
    }

    if (msg.type === 'ping') {
      try {
        ws.send(JSON.stringify({ type: 'pong' }));
      } catch {}
      return;
    }

    if (msg.type === 'join' && msg.profile?.id) {
      const profile: RoomPeerProfile = {
        id: String(msg.profile.id),
        name: String(msg.profile.name || 'Device'),
        os: String(msg.profile.os || 'Device'),
        deviceType: String(msg.profile.deviceType || msg.profile.type || 'desktop'),
        room: typeof msg.room === 'string' ? msg.room : undefined,
      };

      // Evict stale sockets carrying the same peer ID without broadcasting peer-left for the replacement session
      for (const existing of this.state.getWebSockets()) {
        if (existing === ws) continue;
        const att = existing.deserializeAttachment() as (RoomPeerProfile & { evicted?: boolean }) | null;
        if (att && att.id === profile.id) {
          try {
            existing.serializeAttachment({ ...att, evicted: true });
            existing.close(1000, 'Replaced by new session');
          } catch {}
        }
      }

      ws.serializeAttachment(profile);

      const otherPeers: RoomPeerProfile[] = [];
      for (const peerWs of this.state.getWebSockets()) {
        if (peerWs === ws) continue;
        const att = peerWs.deserializeAttachment() as RoomPeerProfile | null;
        if (att && att.id !== profile.id) {
          otherPeers.push(att);
          try {
            peerWs.send(JSON.stringify({ type: 'peer-joined', peer: profile }));
          } catch {}
        }
      }

      try {
        ws.send(
          JSON.stringify({
            type: 'room-peers',
            room: profile.room || 'network',
            peers: otherPeers,
          })
        );
      } catch {}
      return;
    }

    if (msg.type === 'signal' && msg.targetPeerId) {
      const sender = ws.deserializeAttachment() as RoomPeerProfile | null;
      if (!sender) return;

      for (const peerWs of this.state.getWebSockets()) {
        if (peerWs === ws) continue;
        const att = peerWs.deserializeAttachment() as (RoomPeerProfile & { evicted?: boolean }) | null;
        if (att && !att.evicted && att.id === msg.targetPeerId) {
          try {
            peerWs.send(
              JSON.stringify({
                type: 'signal',
                fromPeerId: sender.id,
                signal: msg.signal,
              })
            );
          } catch {}
          break;
        }
      }
    }
  }

  private notifyPeerLeft(ws: WebSocket): void {
    const sender = ws.deserializeAttachment() as (RoomPeerProfile & { evicted?: boolean }) | null;
    if (!sender || sender.evicted) return;

    // Do not broadcast peer-left if a newer session with the same peer ID is already attached
    for (const peerWs of this.state.getWebSockets()) {
      if (peerWs === ws) continue;
      const att = peerWs.deserializeAttachment() as (RoomPeerProfile & { evicted?: boolean }) | null;
      if (att && !att.evicted && att.id === sender.id) return;
    }

    for (const peerWs of this.state.getWebSockets()) {
      if (peerWs === ws) continue;
      try {
        peerWs.send(JSON.stringify({ type: 'peer-left', peerId: sender.id }));
      } catch {}
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.notifyPeerLeft(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.notifyPeerLeft(ws);
  }
}
