# Xicae WebCode (`webcode.xicae.dev`)

> **The Sovereign In-Browser IDE & Universal Execution Engine**  
> *Zero Install • Zero Server Compute • 100% Client-Side Wasm & OPFS*

---

## 🌟 Overview

**WebCode** is an in-browser development environment and multi-language compiler built for the 2026–2027 web. It features a revolutionary **bimodal interface**:
- 📱 **Mobile (<768px)**: A "Telegram/WhatsApp for Code" messaging experience. Projects are channels, files are message bubbles, and the keyboard features a persistent hardware-like symbol row.
- 💻 **Desktop (>=768px)**: A high-density sovereign workbench inspired by Zed and VS Code with resizable split panes and GPU-accelerated Xterm.js terminal.

All code executes directly in the user's browser using WebAssembly (Pyodide, QuickJS, JSCPP, SQLite) with **$0 cloud server costs**.

---

## 📁 Project Architecture & Guidelines

This codebase is strictly optimized for **AI Context Efficiency**:
- **No monolithic files**: Every component is strictly under 300 lines.
- **Clear separation**:
  - `src/components/` -> Pure UI components.
  - `src/engine/` -> TypeScript execution supervisors, Web Workers, OPFS storage.
  - `src/layouts/` -> Viewport detection, ViewTransitions, 3D ambient canvases.
  - `src/data/` & `scripts/` -> Combinatorics Programmatic SEO engine (targeting millions of pages).
  - `docs/` -> Detailed architecture and master execution plans.

See `docs/ARCHITECTURE.md` and `docs/MASTER_PLAN.md` for complete technical details.

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
# -> Runs at http://localhost:4323

# Build for Cloudflare
npm run build
```

---

## 📄 License & Proprietary Rights

© 2026 **[Xicae](https://xicae.org)**. All Rights Reserved.  
Part of the sovereign **Xicae Ecosystem** (`xicae.org`, `miqat.xicae.dev`, `webcode.xicae.dev`).
