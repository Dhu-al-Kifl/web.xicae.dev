---
description: Critical guidelines for adapting webcode.xicae.dev from Windows to Linux
alwaysApply: true
---

# Windows to Linux Migration Directive for webcode.xicae.dev

## 1. Project Context
* **Project Name:** `webcode.xicae.dev`
* **Stack:** Astro, Tauri, TypeScript
* **Description:** Web code editor. Replace hardcoded Windows paths in package.json (e.g. C:/Users/Admin/...) with Linux paths, verify Astro build and Wrangler bindings.
* **Origin:** This codebase was originally developed on Windows and has been migrated to Linux (Debian 13 x86_64).

## 2. Mandatory Rules & Invariants
1. **No Windows Paths:**
   - Never use Windows backslash `\` as path separators in code or scripts; use forward slash `/` or `path.join()`.
   - Never reference `C:\` or Windows user directories (`C:/Users/Admin/...`).
   - If user paths or config files are needed, use `$HOME` or standard XDG directories.
2. **Dependencies & Native Binaries:**
   - Any previous Windows binary bindings are obsolete on Linux.
   - Always run clean installs (`npm install` / `pnpm install` / `cargo check`) to pull Linux `x86_64` binaries.
3. **Line Endings:**
   - Ensure all edited files use standard UNIX LF (`\n`) line endings.
4. **Permissions & Shell Scripts:**
   - Any shell scripts (`*.sh`) must have executable permissions (`chmod +x`). Replace `.bat` / `.cmd` invocations in npm scripts with cross-platform or Linux commands.
5. **Testing & Verification:**
   - After making changes, run project checks and verification tests to confirm the project builds and runs cleanly on Linux.
