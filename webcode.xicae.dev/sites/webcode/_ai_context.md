# WEBCODE — AI Architecture Context Map (`_ai_context.md`)

> Auto-generated for AI agents on 2026-10-01.
> Description: Xicae WebCode — Sovereign In-Browser IDE & Universal Execution Engine

---

## 1. Architectural Invariants
1. **Sovereign Client Execution**: 100% in-browser compute via WebAssembly / Web Workers (Pyodide Python 3.12, QuickJS, sql.js, sandboxed HTML live preview). Zero remote compute servers.
2. **Storage Sovereignty**: Stored locally in browser OPFS / IndexedDB with safe storage fallbacks. Zero cloud leaks.
3. **Pure Borderless Code Canvas**: 100% full-screen OLED black editor canvas without split screens, breadcrumb bars, or persistent sidebars.
4. **Snug Floating Interaction Engine**:
   - **Top Floating Bar**: In-editor actions (`[Fullscreen]`, `[Menu]`, `[New File]`, `[Find]`, `[Undo]`, `[Redo]`, `[▶ Run]`, `[Eye Hide UI]`).
   - **Bottom Floating Bar**: Workspace tools (`[Terminal]`, `[Files]`, `[Search]`, `[Git]`, `[Settings]`) with dynamic sub-pills.
   - **Zen Eye Toggle**: Smoothly hides both floating bars leaving 100% pure borderless code.
5. **Strict Modularity**: Every single source file MUST be under 300 lines of code.
6. **Proactive Pre-Flight Skills Execution**: Agents MUST proactively consult `visual-ui-designer-and-inspector`, `anti-ai-slop-copywriting`, `interactive-web-audio-physics`, and `gsap-animation` on every turn before proposing ideas or coding. Never wait for user reminders. Cheap CSS zooms (`scale()`) and AI marketing slop are permanently forbidden.

---

## 2. Modularity Health Status (< 300 LOC Rule)
✅ **100% Modular**: All source files strictly comply with `< 300 lines`.

| Component / Engine File | Lines | Responsibility |
| :--- | :--- | :--- |
| `src/components/ide/EditorPanel.astro` | 38 | Pure borderless CodeMirror 6 canvas container |
| `src/components/ide/IdeWorkbench.astro` | 118 | Top-level workbench shell & floating controls root |
| `src/components/ide/FloatingControls.astro` | 171 | Top action pill and bottom workspace tool drawer |
| `src/components/ide/SettingsPanel.astro` | 239 | OLED dark themes, typography, indent preferences |
| `src/components/ide/ThemePanel.astro` | 211 | Liquid Glass Studio: blur, translucency, tint, OLED mode |
| `src/components/ide/ExplorerPanel.astro` | 39 | Compact workspace file tree container |
| `src/components/ide/SearchPanel.astro` | 20 | Workspace file search input & results |
| `src/components/ide/SourceControlPanel.astro` | 186 | Git changes, commit box, and Gist/ZIP actions |
| `src/engine/ui/floatingControlsController.ts` | 240 | Reactive floating bars, tool switching, eye toggle |
| `src/engine/ui/terminalGitCommands.ts` | 62 | Git CLI command handlers (status, commit, log, diff) |
| `src/engine/ui/terminalCommands.ts` | 234 | Terminal CLI dispatcher with POSIX ls, cat, touch, pip |
| `src/engine/ui/codeExecutor.ts` | 154 | Connects editor code to WASM worker supervisors |

---

## 3. Verification & Build Commands
```bash
npm run build       # Verify Astro & TypeScript static compilation (exit code 0)
npm run dev         # Start local dev server (default http://localhost:4321)
```