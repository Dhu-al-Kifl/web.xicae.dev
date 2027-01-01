# WebDrop.Xicae.Dev — Cognitive Memory Map (`_ai_context.md`)

Private, zero-mobile-data local peer-to-peer file sharing and clipboard studio.

---

## 1. System Overview & Core Invariants

1. **Zero Remote Server Compute & Zero Cloud Storage**:
   - All files stream strictly peer-to-peer over local network/Wi-Fi or Hotspot via WebRTC SCTP DataChannels.
   - User files never transit through or touch any remote server or third-party cloud.
2. **Strict `< 300 Lines Rule`**:
   - Every file stays strictly modular (ideal: 80–220 lines).
3. **Outcome-First / Magic Black-Box Principle (ai_discipline.md)**:
   - Zero tech-spill in user-facing UI copy: avoid technical jargon like WebRTC, WebSocket, SCTP, DTLS in public copy.
   - Frame features around user outcomes: 100% private, no size limits, zero mobile data consumed.
4. **Tauri v2 Preparation (Strictly No PWA)**:
   - Front-end is decoupled via `TransportInterface.ts` to allow 1-click binding to native Rust sockets in Tauri v2 desktop/mobile applications.
5. **Procedural Synthetic Audio & Micro-Haptics**:
   - Pure Web Audio API oscillators for sound cues; zero external audio files.

---

## 2. Signaling & Discovery Architecture

1. **Subnet & Local Network Automatic Grouping**:
   - In `src/server/signaling.ts`, private LAN IP addresses (`10.x.x.x`, `192.168.x.x`, `172.16-31.x.x`, `127.0.0.1`, `::1`) automatically map to the shared `'local-network'` room.
   - All devices on the same Wi-Fi discover each other instantly without typing any codes.
2. **PIN Room Pairing (`pin-XXXXXX`)**:
   - In-studio Pair Modal and `/qr` allow 6-digit PIN linking for isolated networks or direct pairing.
   - Both devices join the same room (`pin-XXXXXX`) and discover each other within 300ms.
3. **Genuine QR Code Generation**:
   - Powered by `qrcode` package rendering direct to HTML5 Canvas.
4. **WebRTC Candidate Queuing**:
   - ICE candidates that arrive before `setRemoteDescription` are stored in `pendingCandidates` and flushed immediately upon SDP completion, preventing connection drops.
5. **Per-Tab Session ID Isolation**:
   - Unique session IDs stored in `sessionStorage` allow multiple tabs/windows on the same computer to test peer discovery and file streaming without collisions.

---

## 3. Directory Taxonomy

- `src/components/`:
  - `TransferStudio.astro`: Unified luxury transfer workbench (Identity bar, drop target, nearby devices shelf, Pair Code modal, and telemetry progress bar).
  - `Header.astro`: Apex liquid-glass navigation bar and device status beacon.
  - `Footer.astro`: Official Xicae ecosystem footer.
  - `ThreeBackground.astro`: Interactive 3D orbital wireframe background with mouse/touch parallax.
- `src/lib/`:
  - `transport/`:
    - `TransportInterface.ts`: Standard contract for both WebRTC and future Tauri native transports.
    - `WebRTCTransport.ts`: Core orchestrator for SCTP DataChannels and peer handshakes with ICE candidate queuing.
    - `SignalingClient.ts`: Lightweight WebSocket client connection, keepalive heartbeat, and dynamic room switching.
    - `ChunkStreamer.ts`: 64 KB slicing, backpressure throttling, and progress calculations.
    - `ChunkReceiver.ts`: Incoming binary buffer assembler and direct-to-disk streaming.
  - `storage/`:
    - `StreamWriter.ts`: File System Access API direct-to-disk sink and memory blob fallback.
  - `utils/`:
    - `device.ts`: Device OS detection, form factor analysis, and session/local profile management.
    - `formatters.ts`: Byte, speed, and ETA formatters.
    - `crypto.ts`: High-speed precomputed CRC32 and SHA-256 chunk hashing.
    - `audio.ts`: Procedural sine wave chime synthesizer and mobile haptics.
    - `zip-streamer.ts`: Streaming ZIP archive packager for multi-file batches.
- `src/server/`:
  - `signaling.ts`: Embedded Node/Vite WebSocket signaling server (`/ws`) with network subnet room resolution.
- `src/pages/`:
  - `index.astro`: Main file sharing workspace with inline PIN pairing modal.
  - `qr.astro`: Visual code and PIN pairing with genuine QR canvas.
  - `text.astro`: Direct note and clipboard beam.
