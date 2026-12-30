export interface WebDropRoomPlan {
  roomCode: string;
  webUrl: string;
  hubUrl: string;
  wsRelayUrl: string;
  protocol: 'webrtc-p2p-datachannel';
  qrMatrixSvg: string;
}

function normalizeRoomCode(input?: string): string {
  const cleaned = (input || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
  if (cleaned) return cleaned;
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

// Deterministic compact matrix SVG encoding room fingerprint for visual verification
function buildCompactMatrixSvg(seed: string): string {
  const size = 9;
  const cell = 10;
  const pad = 10;
  const total = size * cell + pad * 2;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const bit = ((hash >>> ((y * size + x) % 24)) ^ (x * 7 + y * 13)) & 1;
      const isCorner = (x < 2 && y < 2) || (x >= size - 2 && y < 2) || (x < 2 && y >= size - 2);
      if (isCorner || bit === 1) {
        const fill = isCorner ? '#d97706' : '#ebe3d5';
        rects.push(`<rect x="${pad + x * cell}" y="${pad + y * cell}" width="${cell - 2}" height="${cell - 2}" rx="2" fill="${fill}" />`);
      }
    }
  }
  return `<svg viewBox="0 0 ${total} ${total}" width="110" height="110" xmlns="http://www.w3.org/2000/svg"><rect width="${total}" height="${total}" rx="10" fill="#09090b" stroke="rgba(235,227,213,0.16)"/>${rects.join('')}</svg>`;
}

export function createWebDropRoomPlan(requestedRoom?: string): WebDropRoomPlan {
  const roomCode = normalizeRoomCode(requestedRoom);
  return {
    roomCode,
    webUrl: `https://webdrop.xicae.dev/?room=${encodeURIComponent(roomCode)}`,
    hubUrl: `https://webdrop.xicae.dev/?room=${encodeURIComponent(roomCode)}`,
    wsRelayUrl: `wss://api.xicae.dev/webdrop/ws?room=${encodeURIComponent(roomCode)}`,
    protocol: 'webrtc-p2p-datachannel',
    qrMatrixSvg: buildCompactMatrixSvg(roomCode),
  };
}
