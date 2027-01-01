# WebCode Architecture Context (For AI Agents)

> **CRITICAL DIRECTIVE**: You are maintaining `webcode.xicae.dev`. Keep all modifications modular, clean, and bug-free.

## Core Rules for AI:
1. **Never write monolithic files**: Every component or utility MUST stay under 300 lines. Split complex logic into sub-modules.
2. **Separation of Concerns**:
   - `src/components/`: ONLY UI presentation. No heavy business logic or Wasm compilers.
   - `src/engine/`: Pure TypeScript logic (Storage, Web Workers, Wasm supervisor, State management).
   - `src/layouts/`: Common layout scaffolding (Viewport detection, ViewTransitions, Ambient 3D canvas).
   - `src/pages/`: Astro routes.
   - `src/data/`: Data models and metadata for Programmatic SEO pages.
   - `scripts/`: Standalone Node.js scripts for SEO generation and IndexNow pings.
3. **Execution Safety & Client Runtimes**:
   - Never run untrusted code on the main UI thread. All execution MUST go through `engine/workers/supervisor.ts`.
   - Never freeze the UI. Handle infinite loops via worker termination (`supervisor.abort()`, `runner.abort()`).
   - Standard Input: Interactive `input()` bridged synchronously via SharedArrayBuffer / Atomics in `stdinBridge.ts`.
   - Offline WASM Caching: Service Worker & `wasmCacheManager.ts` store WASM binaries & wheels in `webcode-wasm-v1`.
   - Multi-File VFS: All workspace files are mirrored into Emscripten virtual filesystems and worker scopes for direct relative imports.
   - 11 Supported Runtimes: Python 3.12, JavaScript, TypeScript, SQLite 3, C/C++, HTML5, Lua 5.4, Ruby 3.3, Shell, Markdown, and JSON.
   - Real-time Diagnostics: Debounced 300ms background AST squiggles via `lsp.worker.ts`.
4. **Mobile Ergonomics**:
   - Always verify how UI behaves with virtual keyboard open (`visualViewport` API).
   - The Mobile UI is a "Telegram/WhatsApp Chat for Code". Do NOT place desktop-style multi-pane splits on mobile viewports (<768px).
5. **SEO & Accessibility**:
   - Always include JSON-LD schemas (`WebApplication`, `FAQPage`) on programmatic pages.
   - Keep Core Web Vitals 100/100 (zero layout shifts, fast LCP).
