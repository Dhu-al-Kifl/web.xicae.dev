# WebCode IDE — Master Project Directives & Constitution (GEMINI.md)

This document is the authoritative project constitution for **WebCode IDE** (`webcode.xicae.dev`). All agents, subagents, and tools operating in this repository MUST strictly abide by these directives.

---

## 1. Prime Architecture Directives

1. **Sovereign Client-Side Execution (Zero Remote Server Compute)**:
   - All code execution MUST run entirely inside the user's browser via WebAssembly (WASM), Web Workers, and sandboxed iframes.
   - Never introduce backend execution endpoints or cloud VMs that could create server costs, latency, or data privacy leaks.
   - Supported client-side runtimes:
     - **Python 3.12**: Pyodide WebAssembly with `micropip` dynamic package loading.
     - **JavaScript / TypeScript**: QuickJS WebAssembly / isolated Web Worker with dynamic ESM CDN loading (`esm.sh`).
     - **SQLite 3**: Official `sql.js` WebAssembly engine with in-memory execution, binary `.sqlite` database import/export, and ACID transactions.
     - **HTML5 / CSS3 / JS**: Sandboxed live-preview iframe with 300ms debounced CSS/JS live reload.
     - **C / C++**: WebAssembly runtime with standard I/O streaming.

2. **Storage & Privacy Sovereignity**:
   - Files are stored in the browser's **Origin Private File System (OPFS)** with IndexedDB fallback.
   - User code NEVER leaves their machine unless explicitly exported by the user via GitHub PAT or share URL.
   - Time Machine revision history is maintained locally inside `.webcode/history/`.

3. **Modular Code Health (< 300 Lines Rule)**:
   - Keep files modular, focused, and under 300 lines of code.
   - Separate concerns cleanly:
     - `src/components/ide/`: Presentation UI components.
     - `src/engine/state/`: VFS reactive state management.
     - `src/engine/editor/`: CodeMirror 6 extensions, themes, outlines, compartments.
     - `src/engine/workers/`: Web Worker execution supervisors.
     - `src/engine/ui/`: Command palette, context menus, history, sound, file access.
     - `src/data/`: Language definitions, SEO metadata matrices.

4. **Multi-Platform Bimodal Design**:
   - **Desktop (>= 768px)**: Dense macOS / Zed-inspired sovereign workbench with liquid glass aesthetic, split editor/preview panes, AST breadcrumbs, and floating activity bar.
   - **Mobile (< 768px)**: Touch-optimized experience featuring a persistent hardware-like symbol row above the soft keyboard with haptic feedback, collapsible sidebars, and slide-up terminal sheets.

5. **Self-Verification & Zero Regressions**:
   - Every feature must be verified against `npm run build` and live HTTP response checks before declaring completion.
   - Always preserve backwards compatibility with existing OPFS stored files and localStorage settings.

---

## 2. Multi-Agent Team Roles

- **Lead Orchestrator (Main Agent)**: Architectural decisions, task delegation, cross-system integration, final validation.
- **WASM Compiler Specialist**: Worker supervisors, Pyodide `micropip`, `sql.js` WASM, terminal CLI commands.
- **Frontend Experience Designer**: CodeMirror 6 compartments, liquid glass UI, mobile quick-symbol row, haptics, theme engine.
- **Git & VFS Systems Engineer**: OPFS storage, Source Control sidebar panel, visual Git diffs, GitHub PAT sync, Gist exports.
- **QA & Reliability Sentinel**: Automated build checks, route audits, performance profiling, error interception.

---

## 3. Keyboard Shortcuts Standard

- `⌘↵` / `Ctrl+Enter`: Run Code
- `⌘P` / `Ctrl+P`: Quick Open / Command Palette
- `@`: Symbol / Outline jump (in Command Palette)
- `>`: Command mode (in Command Palette)
- `⇧⌘F` / `Shift+Ctrl+F`: Find in Files
- `⌘O` / `Ctrl+O`: Native File System Access (Open Local Folder)
- `⌘H` / `Ctrl+H`: Local File History (Time Machine Diff)
- `⌘N` / `Ctrl+N`: New File
- `⌘W` / `Ctrl+W`: Close Tab
- `F2`: Rename Active File
- `⌥⇧F` / `Alt+Shift+F`: Format Document (Prettier / PEP8 / SQL)
- `⌘B` / `Ctrl+B`: Toggle Sidebar
- `⌘J` / `Ctrl+J`: Toggle Terminal Drawer
- `⌘L` / `Ctrl+L`: Clear Terminal Output

---

## 4. Mandatory Autonomous Pre-Flight Skill & Rules Enforcement Gate

Every agent, subagent, and tool executing in this repository MUST strictly follow this pre-flight gate on EVERY single turn before proposing solutions or writing any code. NEVER wait for the user to remind you:

1. **Proactive Skill Activation Protocol**:
   - **UI & Aesthetics**: MUST consult `visual-ui-designer-and-inspector` and `anti-ai-slop-copywriting` before presenting visual layouts or microcopy.
   - **Sound & Physics**: MUST consult `interactive-web-audio-physics` (zero MP3 files; pure Web Audio oscillators and haptic micro-pulses only).
   - **Animations & Transitions**: MUST consult `gsap-animation` and performance best practices (transform/opacity only, zero layout thrashing, 60-120fps guarantee).
   - **Architecture & Modularity**: MUST consult `brand-agent-governance` and `ai-codebase-architecture` (every file strictly `< 300 lines`).

2. **The Anti-Cringe & Anti-Cheap-Hack Standard**:
   - **Zero Cheap CSS Zooms**: Never stretch entire pages with crude `scale(2.8)` transforms that clip text, distort SVG vectors, or feel like amateur templates.
   - **Zero Sci-Fi Slop / Jargon**: Never invent ridiculous names like "Cyber Void", "Quantum Matrix", or "Nova Pulse". Use clean, direct language: Green, Blue, Dark, Light, Editor, Run.
   - **Hardware-Grade Tactile Polish**: Every visual transition must be grounded in physical weight, kinetic camera recoil (screen shake), and instant acoustic feedback.

3. **Pre-Completion Proof Gate**:
   - Static compilation check: `npm run build` must exit 0.
   - Modularity check: All files strictly `< 300 lines`.
   - Never run `git push` while the user is iterating on design changes; only push when the entire milestone is verified and the user indicates approval.

