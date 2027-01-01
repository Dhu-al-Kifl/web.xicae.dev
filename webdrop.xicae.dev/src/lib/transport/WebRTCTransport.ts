import type { PeerDevice, TransferSession } from '../types';
import type { IDropTransport, DropTransportEvents } from './TransportInterface';
import { SignalingClient } from './SignalingClient';
import { ChunkStreamer } from './ChunkStreamer';
import { ChunkReceiver } from './ChunkReceiver';

export class WebRTCTransport implements IDropTransport {
  private localProfile!: PeerDevice;
  private events!: DropTransportEvents;
  private peerConnections = new Map<string, RTCPeerConnection>();
  private dataChannels = new Map<string, RTCDataChannel>();
  private pendingCandidates = new Map<string, RTCIceCandidateInit[]>();
  private makingOffer = new Map<string, boolean>();
  private activeSessions = new Map<string, TransferSession>();
  private signaling = new SignalingClient();
  private receiver = new ChunkReceiver();

  async init(
    localProfile: PeerDevice, 
    events: DropTransportEvents, 
    initialRoom?: string,
    onRoomChanged?: (room: string) => void,
    onStatusChange?: (status: 'connecting' | 'connected' | 'reconnecting') => void
  ): Promise<void> {
    this.localProfile = localProfile;
    this.events = events;

    this.signaling.init(
      localProfile,
      (p) => this.events.onPeerDiscovered(p),
      (id) => this.events.onPeerLost(id),
      (fromId, signal) => this.handleIncomingSignal(fromId, signal),
      initialRoom,
      onRoomChanged,
      onStatusChange
    );
  }

  joinRoom(room?: string) {
    this.signaling.joinRoom(room);
  }

  async scanNearbyPeers(): Promise<void> {
    this.signaling.rescan();
  }

  private getOrCreatePeerConnection(peerId: string): RTCPeerConnection {
    let pc = this.peerConnections.get(peerId);
    if (!pc) {
      pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' }
        ]
      });

      pc.onicecandidate = (e) => {
        if (e.candidate) this.signaling.sendSignal(peerId, { candidate: e.candidate.toJSON() });
      };

      pc.ondatachannel = (e) => this.setupDataChannel(peerId, e.channel);
      this.peerConnections.set(peerId, pc);
    }
    return pc;
  }

  private async handleIncomingSignal(fromPeerId: string, signal: any) {
    if (signal?.relayText) {
      this.events.onTextReceived({
        id: signal.relayText.id || 'msg-' + Date.now(),
        peerId: fromPeerId,
        peerName: signal.relayText.peerName || 'Peer',
        content: signal.relayText.content,
        kind: signal.relayText.kind || 'text',
        timestamp: Date.now()
      });
      return;
    }

    const pc = this.getOrCreatePeerConnection(fromPeerId);

    if (signal.sdp) {
      const polite = this.localProfile.id < fromPeerId;
      const offerCollision =
        signal.sdp.type === 'offer' &&
        (this.makingOffer.get(fromPeerId) || pc.signalingState !== 'stable');
      if (offerCollision && !polite) return;
      if (offerCollision && polite) {
        await pc.setLocalDescription({ type: 'rollback' } as any).catch(() => {});
      }

      await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));

      // Flush queued candidates once remote description is set
      const queued = this.pendingCandidates.get(fromPeerId) || [];
      this.pendingCandidates.delete(fromPeerId);
      for (const cand of queued) {
        await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
      }

      if (signal.sdp.type === 'offer') {
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        this.signaling.sendSignal(fromPeerId, { sdp: pc.localDescription });
      }
    } else if (signal.candidate) {
      if (pc.remoteDescription && pc.remoteDescription.type) {
        await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
      } else {
        const list = this.pendingCandidates.get(fromPeerId) || [];
        list.push(signal.candidate);
        this.pendingCandidates.set(fromPeerId, list);
      }
    }
  }

  private setupDataChannel(peerId: string, channel: RTCDataChannel) {
    channel.binaryType = 'arraybuffer';
    channel.onopen = () => {
      this.dataChannels.set(peerId, channel);
      channel.send(JSON.stringify({ type: 'handshake', profile: this.localProfile }));
    };
    let msgQueue: Promise<void> = Promise.resolve();
    channel.onmessage = (e) => {
      msgQueue = msgQueue.then(async () => {
        if (typeof e.data === 'string') {
          await this.handleControlMessage(peerId, JSON.parse(e.data));
        } else if (e.data instanceof ArrayBuffer) {
          await this.handleBinaryChunk(peerId, e.data);
        }
      }).catch((err) => console.error('[WebRTCTransport] message error:', err));
    };
    channel.onclose = () => {
      if (this.dataChannels.get(peerId) === channel) {
        this.dataChannels.delete(peerId);
        void msgQueue.then(() => {
          for (const session of this.activeSessions.values()) {
            if (session.peerId === peerId && session.direction === 'incoming') {
              this.failIncoming(session, 'Connection closed before the transfer finished.');
            }
          }
        });
      }
    };
    this.dataChannels.set(peerId, channel);
  }

  private failIncoming(session: TransferSession, message: string) {
    this.receiver.cleanup(session.id);
    this.activeSessions.delete(session.id);
    const channel = this.dataChannels.get(session.peerId);
    if (channel?.readyState === 'open') {
      channel.send(JSON.stringify({ type: 'transfer-cancel', sessionId: session.id }));
    }
    this.events.onTransferFailed(session.id, message);
  }

  private async handleControlMessage(peerId: string, msg: any) {
    const existing = this.activeSessions.get(msg.sessionId);
    if (existing && existing.peerId !== peerId) return;
    if (msg.type === 'handshake') {
      if (msg.profile) this.events.onPeerDiscovered(msg.profile);
    } else if (msg.type === 'text-beam') {
      this.events.onTextReceived({
        id: msg.id || 'msg-' + Date.now(),
        peerId,
        peerName: msg.peerName || 'Peer',
        content: msg.content,
        kind: msg.kind || 'text',
        timestamp: Date.now()
      });
    } else if (msg.type === 'transfer-offer') {
      if (existing || !Array.isArray(msg.files) || !msg.files.length ||
          !msg.files.every((file: { size: number }) => Number.isSafeInteger(file?.size) && file.size >= 0) ||
          !Number.isSafeInteger(msg.totalBytes) ||
          msg.files.reduce((sum: number, f: { size: number }) => sum + f.size, 0) !== msg.totalBytes) return;
      const session: TransferSession = {
        id: msg.sessionId,
        peerId,
        peerName: msg.peerName || 'Device',
        direction: 'incoming',
        files: msg.files,
        totalBytes: msg.totalBytes,
        transferredBytes: 0,
        currentFileIndex: 0,
        currentFileBytes: 0,
        speedBps: 0,
        etaSeconds: 0,
        status: 'requested',
        progressPercent: 0,
        startTime: Date.now()
      };
      this.activeSessions.set(session.id, session);
      this.events.onTransferRequest(session);
    } else if (msg.type === 'transfer-accept') {
      const session = this.activeSessions.get(msg.sessionId);
      if (session && session.direction === 'outgoing') {
        session.status = 'transferring';
        const rawFiles = (session as any)._rawFiles as File[];
        const channel = this.dataChannels.get(peerId);
        if (channel && rawFiles) {
          const streamer = new ChunkStreamer();
          streamer.streamFiles(channel, session, rawFiles, {
            onProgress: (s) => this.events.onTransferProgress(s),
            onComplete: (s) => this.events.onTransferComplete(s),
            onError: (s, err) => this.events.onTransferFailed(s.id, err)
          });
        }
      }
    } else if (msg.type === 'transfer-reject') {
      this.receiver.cleanup(msg.sessionId);
      this.activeSessions.delete(msg.sessionId);
      this.events.onTransferFailed(msg.sessionId, 'Transfer was declined by the recipient.');
    } else if (msg.type === 'transfer-cancel') {
      this.receiver.cleanup(msg.sessionId);
      this.activeSessions.delete(msg.sessionId);
      if (existing) existing.status = 'cancelled';
      this.events.onTransferFailed(msg.sessionId, 'Transfer was cancelled.');
    } else if (msg.type === 'file-header' || msg.type === 'file-end') {
      const session = existing;
      if (!session || session.direction !== 'incoming' || session.status !== 'transferring') return;
      try {
        if (msg.fileIndex !== session.currentFileIndex) throw new Error('Out of order');
        if (msg.type === 'file-header') {
          await this.receiver.onFileHeader(session, msg.fileIndex);
        } else if (await this.receiver.onFileEnd(session)) {
          this.activeSessions.delete(session.id);
          this.events.onTransferComplete(session);
        } else this.events.onTransferProgress(session);
      } catch {
        this.failIncoming(session, 'File incomplete. Send it again.');
      }
    }
  }

  private async handleBinaryChunk(peerId: string, data: ArrayBuffer) {
    for (const session of this.activeSessions.values()) {
      if (session.peerId === peerId && session.direction === 'incoming' && session.status === 'transferring') {
        try {
          await this.receiver.onBinaryChunk(session, data, (s) => this.events.onTransferProgress(s));
        } catch {
          this.failIncoming(session, 'Could not receive this file. Check its size and try again.');
        }
        break;
      }
    }
  }

  async requestTransfer(targetPeerId: string, files: File[]): Promise<TransferSession> {
    const pc = this.getOrCreatePeerConnection(targetPeerId);
    let dc = this.dataChannels.get(targetPeerId);

    if (!dc || (dc.readyState !== 'open' && dc.readyState !== 'connecting')) {
      this.makingOffer.set(targetPeerId, true);
      try {
        dc = pc.createDataChannel('webdrop-payload');
        this.setupDataChannel(targetPeerId, dc);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.signaling.sendSignal(targetPeerId, { sdp: pc.localDescription });
      } finally {
        this.makingOffer.set(targetPeerId, false);
      }
    }

    const filesMeta = files.map((f, i) => ({
      id: `f-${i}-${Date.now()}`,
      name: f.name,
      size: f.size,
      type: f.type || 'application/octet-stream',
      lastModified: f.lastModified
    }));

    const session: TransferSession = {
      id: 's-' + Math.random().toString(36).substring(2, 9),
      peerId: targetPeerId,
      peerName: 'Device',
      direction: 'outgoing',
      files: filesMeta,
      totalBytes: files.reduce((acc, f) => acc + f.size, 0),
      transferredBytes: 0,
      currentFileIndex: 0,
      currentFileBytes: 0,
      speedBps: 0,
      etaSeconds: 0,
      status: 'offering',
      progressPercent: 0,
      startTime: Date.now()
    };
    (session as any)._rawFiles = files;
    this.activeSessions.set(session.id, session);

    const checkStartTime = Date.now();
    const checkReady = () => {
      const ch = this.dataChannels.get(targetPeerId);
      if (ch && ch.readyState === 'open') {
        ch.send(JSON.stringify({
          type: 'transfer-offer',
          sessionId: session.id,
          peerName: this.localProfile.name,
          files: filesMeta,
          totalBytes: session.totalBytes
        }));
      } else if (Date.now() - checkStartTime > 15000) {
        this.activeSessions.delete(session.id); this.events.onTransferFailed(session.id, 'Connection to device timed out.');
      } else {
        setTimeout(checkReady, 80);
      }
    };
    checkReady();
    return session;
  }

  async acceptTransfer(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session && session.direction === 'incoming') {
      // Binary frames carry no session ID. Only one inbound stream per peer is safe.
      if ([...this.activeSessions.values()].some(other => other !== session &&
          other.direction === 'incoming' && other.peerId === session.peerId && other.status === 'transferring')) {
        this.failIncoming(session, 'Finish the current transfer first.');
        return;
      }
      session.status = 'transferring';
      const ch = this.dataChannels.get(session.peerId);
      ch?.send(JSON.stringify({ type: 'transfer-accept', sessionId }));
    }
  }

  async rejectTransfer(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      const ch = this.dataChannels.get(session.peerId);
      ch?.send(JSON.stringify({ type: 'transfer-reject', sessionId }));
      session.status = 'cancelled';
      this.receiver.cleanup(sessionId);
      this.activeSessions.delete(sessionId);
    }
  }

  async cancelTransfer(sessionId: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      const ch = this.dataChannels.get(session.peerId);
      ch?.send(JSON.stringify({ type: 'transfer-cancel', sessionId }));
      session.status = 'cancelled';
      this.receiver.cleanup(sessionId);
      this.activeSessions.delete(sessionId);
    }
  }

  async sendTextBeam(targetPeerId: string, text: string): Promise<void> {
    const pc = this.getOrCreatePeerConnection(targetPeerId);
    let dc = this.dataChannels.get(targetPeerId);
    if (!dc || (dc.readyState !== 'open' && dc.readyState !== 'connecting')) {
      this.makingOffer.set(targetPeerId, true);
      try {
        dc = pc.createDataChannel('webdrop-payload');
        this.setupDataChannel(targetPeerId, dc);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.signaling.sendSignal(targetPeerId, { sdp: pc.localDescription });
      } finally {
        this.makingOffer.set(targetPeerId, false);
      }
    }

    const checkStartTime = Date.now();
    const checkReady = () => {
      const ch = this.dataChannels.get(targetPeerId);
      if (ch && ch.readyState === 'open') {
        ch.send(JSON.stringify({
          type: 'text-beam',
          content: text,
          peerName: this.localProfile.name
        }));
      } else if (Date.now() - checkStartTime > 2500) {
        this.signaling.sendSignal(targetPeerId, {
          relayText: { id: 'msg-' + Date.now(), content: text, peerName: this.localProfile.name, kind: 'text' }
        });
      } else {
        setTimeout(checkReady, 80);
      }
    };
    checkReady();
  }

  destroy(): void {
    this.signaling.destroy();
    for (const ch of this.dataChannels.values()) {
      try { ch.close(); } catch {}
    }
    for (const pc of this.peerConnections.values()) {
      try { pc.close(); } catch {}
    }
    this.dataChannels.clear();
    this.peerConnections.clear();
    for (const id of this.activeSessions.keys()) this.receiver.cleanup(id);
    this.activeSessions.clear();
    this.pendingCandidates.clear();
    this.makingOffer.clear();
  }
}
