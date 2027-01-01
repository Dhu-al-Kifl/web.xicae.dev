/**
 * WebDrop Core Types & Data Contracts
 * Compatible with Browser WebRTC and future Tauri v2 native sockets.
 */

export type DeviceOS = 'android' | 'ios' | 'macos' | 'windows' | 'linux' | 'unknown';
export type DeviceType = 'phone' | 'tablet' | 'laptop' | 'desktop' | 'unknown';
export type TransportChannel = 'webrtc-lan' | 'webrtc-p2p' | 'nfc' | 'qr' | 'ble' | 'tauri-socket';

export interface PeerDevice {
  id: string;
  name: string;
  os: DeviceOS;
  type: DeviceType;
  browser?: string;
  avatarColor?: string;
  status: 'online' | 'pairing' | 'busy' | 'transferring' | 'offline';
  connectionType?: TransportChannel;
  signalStrength?: number; // 0 - 100%
  latencyMs?: number;
  lastSeen: number;
}

export interface TransferFileMetadata {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified: number;
  relativePath?: string; // Preserves folder directory structures
  checksum?: string;     // SHA-256 / CRC32
}

export type TransferStatus = 
  | 'idle'
  | 'offering'
  | 'requested'
  | 'accepted'
  | 'transferring'
  | 'paused'
  | 'verifying'
  | 'completed'
  | 'failed'
  | 'rejected'
  | 'cancelled';

export interface TransferSession {
  id: string;
  peerId: string;
  peerName: string;
  direction: 'outgoing' | 'incoming';
  files: TransferFileMetadata[];
  totalBytes: number;
  transferredBytes: number;
  currentFileIndex: number;
  currentFileBytes: number;
  speedBps: number;
  etaSeconds: number;
  status: TransferStatus;
  progressPercent: number;
  error?: string;
  startTime: number;
  endTime?: number;
}

export interface ChunkHeader {
  sessionId: string;
  fileIndex: number;
  chunkIndex: number;
  totalChunks: number;
  chunkSize: number;
  isLastChunk: boolean;
  checksum?: string;
}

export interface TextBeamMessage {
  id: string;
  peerId: string;
  peerName: string;
  content: string;
  kind: 'text' | 'url' | 'code';
  timestamp: number;
  copied?: boolean;
}

export interface PairingSignal {
  type: 'offer' | 'answer' | 'candidate' | 'ping' | 'pong';
  fromPeerId: string;
  toPeerId?: string;
  sdp?: string;
  candidate?: any;
  payload?: any;
  timestamp: number;
}
