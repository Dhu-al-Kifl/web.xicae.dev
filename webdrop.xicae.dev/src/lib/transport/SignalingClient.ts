import type { PeerDevice } from '../types';

export class SignalingClient {
  private ws: WebSocket | null = null;
  private localProfile!: PeerDevice;
  private currentRoom?: string;
  private onPeerDiscovered!: (peer: PeerDevice) => void;
  private onPeerLost!: (peerId: string) => void;
  private onSignalReceived!: (fromPeerId: string, signal: any) => void;
  private onRoomChanged?: (room: string) => void;
  private onStatusChange?: (status: 'connecting' | 'connected' | 'reconnecting') => void;
  private broadcastChannel: BroadcastChannel | null = null;
  private pingInterval: any = null;
  private reconnectTimeout: any = null;

  init(
    localProfile: PeerDevice,
    onPeerDiscovered: (peer: PeerDevice) => void,
    onPeerLost: (peerId: string) => void,
    onSignalReceived: (fromPeerId: string, signal: any) => void,
    initialRoom?: string,
    onRoomChanged?: (room: string) => void,
    onStatusChange?: (status: 'connecting' | 'connected' | 'reconnecting') => void
  ) {
    this.localProfile = localProfile;
    this.currentRoom = initialRoom || this.detectUrlRoom();
    this.onPeerDiscovered = onPeerDiscovered;
    this.onPeerLost = onPeerLost;
    this.onSignalReceived = onSignalReceived;
    this.onRoomChanged = onRoomChanged;
    this.onStatusChange = onStatusChange;

    if (typeof window !== 'undefined') {
      this.connectWebSocket();
      if ('BroadcastChannel' in window) {
        this.broadcastChannel = new BroadcastChannel('xicae_webdrop_local');
        this.broadcastChannel.onmessage = (e) => this.handleLocalMessage(e.data);
        this.broadcastChannel.postMessage({ type: 'announce', profile: this.localProfile });
      }
    }
  }

  private detectUrlRoom(): string | undefined {
    if (typeof window === 'undefined') return undefined;
    const params = new URLSearchParams(window.location.search);
    const room = params.get('room')?.trim();
    if (room) return room;
    const pin = params.get('pin')?.trim();
    return pin ? `pin-${pin}` : undefined;
  }

  private getWsUrl(): string {
    if (window.location.port === '4325') {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${window.location.host}/ws`;
    }
    const base = 'wss://api.xicae.dev/webdrop/ws';
    return this.currentRoom ? `${base}?room=${encodeURIComponent(this.currentRoom)}` : base;
  }

  private connectWebSocket() {
    clearTimeout(this.reconnectTimeout);
    clearInterval(this.pingInterval);
    if (this.ws) {
      this.ws.onclose = null;
      try { this.ws.close(); } catch {}
      this.ws = null;
    }

    const wsUrl = this.getWsUrl();
    this.onStatusChange?.('connecting');

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.onStatusChange?.('connected');
        this.ws?.send(JSON.stringify({ 
          type: 'join', 
          profile: this.localProfile,
          room: this.currentRoom 
        }));

        this.pingInterval = setInterval(() => {
          if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 15000);
      };

      this.ws.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          this.handleMessage(msg);
        } catch (err) {
          console.error('[SignalingClient] Parse error:', err);
        }
      };

      this.ws.onclose = () => {
        clearInterval(this.pingInterval);
        this.onStatusChange?.('reconnecting');
        this.reconnectTimeout = setTimeout(() => this.connectWebSocket(), 2500);
      };

      this.ws.onerror = () => {
        // Will trigger onclose and retry
      };
    } catch {
      // Offline fallback
    }
  }

  private handleMessage(msg: any) {
    const normPeer = (p: any): PeerDevice => ({ ...p, deviceType: p.deviceType || p.type || 'desktop' });
    if (msg.type === 'room-peers') {
      if (msg.room && this.onRoomChanged) this.onRoomChanged(msg.room);
      msg.peers?.forEach((p: any) => this.onPeerDiscovered(normPeer(p)));
    } else if (msg.type === 'peer-joined') {
      if (msg.peer && msg.peer.id !== this.localProfile.id) this.onPeerDiscovered(normPeer(msg.peer));
    } else if (msg.type === 'peer-left') {
      this.onPeerLost(msg.peerId);
    } else if (msg.type === 'signal') {
      this.onSignalReceived(msg.fromPeerId, msg.signal);
    }
  }

  private handleLocalMessage(msg: any) {
    if (!msg || msg.profile?.id === this.localProfile.id) return;
    if (msg.type === 'announce') {
      this.onPeerDiscovered(msg.profile);
      this.broadcastChannel?.postMessage({ type: 'announce-ack', profile: this.localProfile });
    } else if (msg.type === 'announce-ack') {
      this.onPeerDiscovered(msg.profile);
    } else if (msg.type === 'local-signal' && msg.targetPeerId === this.localProfile.id) {
      this.onSignalReceived(msg.fromPeerId, msg.signal);
    }
  }

  sendSignal(targetPeerId: string, signal: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'signal', fromPeerId: this.localProfile.id, targetPeerId, signal }));
    } else {
      this.broadcastChannel?.postMessage({ type: 'local-signal', fromPeerId: this.localProfile.id, targetPeerId, signal });
    }
  }

  joinRoom(room?: string) {
    this.currentRoom = room;
    if (typeof window !== 'undefined' && window.location.port !== '4325') {
      this.connectWebSocket();
    } else if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'join', profile: this.localProfile, room: this.currentRoom }));
    }
    this.broadcastChannel?.postMessage({ type: 'announce', profile: this.localProfile });
  }

  rescan() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'join', profile: this.localProfile, room: this.currentRoom }));
    }
    this.broadcastChannel?.postMessage({ type: 'announce', profile: this.localProfile });
  }

  destroy() {
    clearInterval(this.pingInterval);
    clearTimeout(this.reconnectTimeout);
    this.ws?.close();
    this.broadcastChannel?.close();
  }
}
