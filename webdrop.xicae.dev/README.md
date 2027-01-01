# WebDrop (`webdrop.xicae.dev`)

> Direct, private, zero-mobile-data local peer-to-peer file sharing studio.

Part of the **[Xicae](https://xicae.dev)** independent software suite.

---

## Features

- **Direct Local File Streaming:** Stream files directly between devices on the same Wi-Fi or phone hotspot at local hardware speeds (up to 150+ MB/s).
- **100% Private & Serverless:** Files flow straight from device to device. Zero cloud storage, zero third-party inspection.
- **Large File Handling:** Direct-to-disk streaming via the modern File System Access API prevents browser tab crashes during heavy 10GB+ transfers.
- **Multi-File & Folder Bundles:** Drag and drop batches of photos or full nested directory trees with on-the-fly ZIP bundling.
- **Proximity & Code Pairing:** Connect via local Wi-Fi auto-discovery, 6-digit PIN rooms, visual QR beacons, or Android Web NFC taps.
- **Instant Notes & Clipboard:** Beam URLs, passwords, code snippets, or notes in one click.
- **OLED Liquid Glass Aesthetic:** Refractive dark glass interface with low-power 3D ambient physics and procedural synthetic audio.
- **Tauri v2 Ready:** Built on a decoupled transport architecture ready for native desktop and mobile app compilation.

---

## Tech Stack

- **Framework:** [Astro 7](https://astro.build/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Visuals:** [Three.js](https://threejs.org/) (Interactive 3D orbital canvas)
- **Networking:** Local WebRTC SCTP DataChannels + WebSocket signaling (`ws`)
- **Archiving:** [fflate](https://github.com/101arrowz/fflate) (Zero-allocation streaming deflate)
- **Language:** TypeScript 5 (Strict Mode)

---

## Development

```bash
# Install dependencies
pnpm install

# Start development server with embedded signaling
pnpm dev

# Build for production
pnpm build
```

---

## License

&copy; Xicae. All rights reserved.
