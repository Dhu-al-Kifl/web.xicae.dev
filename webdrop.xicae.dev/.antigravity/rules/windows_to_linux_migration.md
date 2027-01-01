---
description: Critical guidelines for webdrop.xicae.dev on Linux
alwaysApply: true
---

# WebDrop (webdrop.xicae.dev) Architecture & Linux Directive

## 1. Project Context
* **Project Name:** `webdrop.xicae.dev`
* **Stack:** Astro, TypeScript, Tailwind CSS v4, WebRTC DataChannels, Web Hardware APIs (NFC, QR, Bluetooth, Audio)
* **Future Target:** Tauri v2 native app (Strictly NO PWA, NO Service Workers)
* **Design Philosophy:** Part of the Xicae web tools suite (`xicae.dev`). Pure local-first, zero-cloud storage, end-to-end encrypted, luxury refractive dark glass aesthetics.
* **Platform:** Linux (Debian 13 x86_64).

## 2. Mandatory Rules & Invariants
1. **No Windows Paths:**
   - Never use Windows backslash `\` as path separators; always use forward slash `/`.
   - Never reference Windows user paths.
2. **Strictly No PWA:**
   - No `@vite-pwa`, no service worker caching manifests. Future native distribution uses Tauri v2.
3. **Transport Decoupling:**
   - All network & peer-to-peer data transport must adhere to `TransportInterface.ts` so the Astro frontend can seamlessly hook into Tauri's native Rust sockets later.
4. **Line Endings & Formats:**
   - Standard UNIX LF (`\n`) line endings.
5. **Zero Cloud Storage:**
   - User files must never be uploaded to remote storage; transfers must occur peer-to-peer over local network / WebRTC.
