import type { 
  PeerDevice, 
  TransferFileMetadata, 
  TransferSession, 
  ChunkHeader, 
  TextBeamMessage 
} from '../types';

export interface DropTransportEvents {
  onPeerDiscovered: (peer: PeerDevice) => void;
  onPeerLost: (peerId: string) => void;
  onTransferRequest: (session: TransferSession) => void;
  onTransferProgress: (session: TransferSession) => void;
  onTransferComplete: (session: TransferSession) => void;
  onTransferFailed: (sessionId: string, error: string) => void;
  onTextReceived: (msg: TextBeamMessage) => void;
}

export interface IDropTransport {
  init(localProfile: PeerDevice, events: DropTransportEvents): Promise<void>;
  scanNearbyPeers(): Promise<void>;
  requestTransfer(targetPeerId: string, files: File[]): Promise<TransferSession>;
  acceptTransfer(sessionId: string): Promise<void>;
  rejectTransfer(sessionId: string): Promise<void>;
  cancelTransfer(sessionId: string): Promise<void>;
  sendTextBeam(targetPeerId: string, text: string): Promise<void>;
  destroy(): void;
}
