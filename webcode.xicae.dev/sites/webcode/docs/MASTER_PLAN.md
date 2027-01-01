# WebCode Master Development & Execution Plan (2026-2027)

> **Philosophy**: Built slowly, built perfectly. Zero tech debt. Zero monolithic files. Optimized for AI context limits, mobile ergonomics, and massive-scale programmatic SEO.

---

## 1. AI-Friendly Architecture (Context Limit Optimization)

To ensure AI (like myself) can easily read, modify, and expand the codebase without blowing up the context window, the project will follow **Strict Modularity** and **Atomic Boundaries**. No single file should exceed 300 lines. 

### Directory Structure Blueprint
```text
/
├── astro.config.mjs         # Astro 7 + Tailwind v4 + Cloudflare config
├── tailwind.config.mjs      # Design tokens (Xicae Cyber Dark)
├── package.json
├── src/
│   ├── _ai_context.md       # AI metadata explaining current folder state (crucial for LLMs)
│   ├── components/          # Pure UI, ZERO business logic
│   │   ├── ide/             # Desktop IDE components (Tabs, Tree, SplitPane)
│   │   ├── mobile/          # Chat-UI components (Bubble, Composer, SymbolBar)
│   │   ├── 3d/              # WebGL / Three.js isolated ambient canvases
│   │   └── seo/             # Structured data (JSON-LD) injectors
│   ├── layouts/             # Page wrappers (DesktopLayout, MobileLayout)
│   ├── pages/               # Routing (Astro dynamic routes `[...slug].astro`)
│   ├── engine/              # The "Brain" (Pure TypeScript, No UI)
│   │   ├── workers/         # Web Worker supervisors & Wasm initializers
│   │   ├── storage/         # OPFS / IndexedDB abstraction layer
│   │   └── state/           # Global state (Nano-stores or Signals)
│   └── data/                # SEO datasets (JSON/Markdown) for generating millions of pages
└── scripts/                 # Independent Node.js SEO & Pipeline scripts
    ├── seo-matrix-generator.mjs
    └── chunked-sitemaps.mjs
```
*Rule: The AI will only ever need to read `src/engine/` to fix a logic bug, and `src/components/` to fix a UI bug. Total isolation.*

---

## 2. The "Millions of Pages" SEO Matrix Strategy

Just like `miqat.xicae.dev` generated massive scale, WebCode will dynamically generate millions of highly-targeted, zero-competition landing pages using a **Combinatorics Matrix**.

### The SEO Matrix Variables:
1. **L1 (Languages)**: Python, C, C++, JS, TS, Java, Go, Rust, SQL, PHP, HTML... (50+)
2. **L2 (Libraries/Packages)**: NumPy, Pandas, React, ThreeJS, OpenCV... (5000+)
3. **L3 (Algorithms/Tasks)**: Fibonacci, Binary Search, Read JSON, Invert Matrix... (10,000+)
4. **L4 (Devices/Contexts)**: Android, iPhone, iPad, Chromebook, Browser... (10+)

### Generated URL Examples:
- `/python-online-compiler` (High Volume, High Competition)
- `/python-online-compiler/numpy` (Medium Volume)
- `/python-online-compiler/algorithms/binary-tree-traversal` (Long-tail, low competition)
- `/run-cpp-on-android-phone` (Highly specific user intent)

### Infrastructure for Millions of Pages:
Astro cannot build 1,000,000 pages at once in a standard CI/CD pipeline (it would take hours/days). 
- **Solution (Hybrid Cloudflare SSR/SSG & KV/D1)**: 
  - Top 10,000 pages are **Static (SSG)** at build time.
  - The remaining 990,000+ long-tail pages are **Server-Rendered on the Edge (SSR)** using Cloudflare Workers, pulling metadata from Cloudflare D1 or KV, with massive Edge Caching. 
  - `scripts/chunked-sitemaps.mjs` will generate `sitemap-1.xml` to `sitemap-500.xml` (up to 50,000 URLs each) and feed them to Google via IndexNow.

---

## 3. Highly Optimized 3D & Animations

- **Performance Rule**: 3D and heavy animations must *never* steal CPU cycles from the Code Editor or Wasm Execution.
- **Technology**: Lightweight `Three.js` or raw WebGL.
- **Implementation**: 
  - Execute WebGL inside an **`OffscreenCanvas` in a Web Worker**.
  - **Intersection Observer Pause**: When the user scrolls the 3D element out of view, or when the mobile keyboard is open, the animation loop (`requestAnimationFrame`) is entirely paused to save battery.
  - Seamless page transitions using Astro's **View Transitions API**, creating a smooth, native-app feel without full page reloads.

---

## 4. Step-by-Step Execution Plan (Paced over Weeks)

### Phase 1: Core Scaffolding & AI Boundaries
- Initialize the Astro 7 + Tailwind v4 repository.
- Setup strict ESLint/Prettier and the isolated folder structure (`src/components`, `src/engine`, `src/data`).
- Create `_ai_context.md` files in every module to document rules for the AI.
- *Outcome: A bulletproof foundation that prevents spaghetti code.*

### Phase 2: The Bimodal UI Shell & 3D Ambient Layer
- Develop the viewport detection engine (`window.innerWidth` & `visualViewport`).
- Build the **Desktop Shell** (CSS Grid, collapsible sidebars, empty pane placeholders).
- Build the **Mobile Chat Shell** (Fixed top bar, virtualized message list container, sticky bottom composer bar handling virtual keyboard resizing).
- Integrate an ultra-lightweight OffscreenCanvas 3D ambient background (Xicae Cyber Space aesthetic) that respects `prefers-reduced-motion` and pauses on low battery.

### Phase 3: The Engine Room (OPFS & Web Workers)
- Build the `engine/storage` module using OPFS (with IndexedDB fallback).
- Build the `engine/workers/supervisor.ts` module. This is the isolated supervisor that spawns Pyodide/QuickJS workers, handles timeouts (preventing infinite loop freezes), and intercepts `console.log`.
- *Outcome: We can now safely execute strings of code in the background and save files at NVMe speed.*

### Phase 4: CodeMirror 6 Editor Integration
- Integrate CM6 into the Desktop Split-Pane (full width/height).
- Integrate CM6 into the Mobile Composer (auto-expanding textarea) and the Mobile Chat Bubbles (read-only syntax highlighting).
- Wire up the Xicae Dark theme and syntax highlighting for the top 5 languages.

### Phase 5: The Chat-Code Ergonomics (Mobile Refinement)
- Implement the "Code as Message" logic. 
- Build the interactive Symbol Bar (`{ } ( ) ;`) above the mobile keyboard.
- Implement the "Response Bubble" logic (streaming `stdout` from the Web Worker into the chat UI in real-time).
- Add sensory haptic feedback (`navigator.vibrate`) for successful runs/errors.

### Phase 6: The "Million-Page" Programmatic SEO Pipeline
- Set up Cloudflare SSR + Edge Caching hybrid architecture.
- Build the `scripts/seo-matrix-generator.mjs` to define URL patterns and schemas.
- Build the dynamic routing `[...slug].astro` to handle the millions of combinations.
- Inject `WebApplication` and `FAQPage` JSON-LD schemas.
- Implement the automated sitemap chunker and IndexNow ping script.

### Phase 7: PWA, Polishing & Launch
- Add `manifest.json`, ServiceWorker for offline execution of Pyodide/Wasm.
- Add File Handling API support.
- Final Lighthouse auditing (target: 100/100 across Desktop and Mobile).
