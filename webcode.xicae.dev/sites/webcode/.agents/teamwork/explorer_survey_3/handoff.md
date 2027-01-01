# Technical Investigation & Verification Strategy Report (R1, R2, R3)

**Agent**: `explorer_survey_3` (Build and Verification Explorer)  
**Date**: 2026-10-03  
**Status**: Complete  
**Scope**: Dependencies & Toolchain, Codebase Modularity Audit, Verification Strategy & Tools  

---

## 1. Observation

### 1.1 Dependencies & Toolchain Inspection
- **`package.json`**:
  - Astro version: `^7.3.2`
  - Cloudflare adapter: `@astrojs/cloudflare` `^14.3.3`
  - Tailwind: `tailwindcss` `^4.3.3`, `@tailwindcss/vite` `^4.3.3`
  - TypeScript: `typescript` `^5.8.2`
  - Motion: `motion` `^13.4.6`
  - **GSAP status**: `gsap` is **NOT installed** in either `dependencies` or `devDependencies`. No GSAP packages or type declaration files exist in `node_modules`. (On npm registry, `gsap` version `3.15.0` is available and contains built-in TypeScript declarations in `gsap/types/index.d.ts`).
- **`astro.config.mjs`**:
  - `output: "server"`, adapter: `cloudflare({ imageService: "passthrough" })`
  - Vite plugins: `tailwindcss()`
  - Prefetch enabled: `prefetchAll: true`, `defaultStrategy: "hover"`
  - Server port: `4323`
- **Tailwind configuration**:
  - No `tailwind.config.mjs` or `tailwind.config.js` exists. The project uses modern Tailwind CSS v4 CSS-first configuration via `@import "tailwindcss";` in `src/styles/global.css` and `@tailwindcss/vite` in `astro.config.mjs`.
- **`tsconfig.json`**:
  - Extends `astro/tsconfigs/strict`, `target: "ESNext"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `strict: true`. Path aliases configured for `@components/*`, `@layouts/*`, `@engine/*`, `@data/*`, `@styles/*`.
- **Scripts configured**:
  - `npm run dev`: `astro dev --port 4323`
  - `npm run build`: `astro build`
  - `npm run preview`: `astro preview`
  - `npm run ai:context`: `node ~/.gemini/config/scripts/generate_ai_context.mjs`
  - `npm run generate:seo`, `generate:sitemaps`, `ping:indexnow`
- **Build execution test**:
  - Executed `npm run build`. Build succeeded with **exit code 0** in 5.55s.

---

### 1.2 Codebase Modularity Audit (< 300 LOC Rule)
Line counts across all source files in `src/` were scanned using Node.js filesystem traversal:

1. **Rule Violation (> 300 LOC)**:
   - `src/engine/ui/weatherAtmosphere.ts`: **334 lines** (violates the `< 300 lines` rule).
     - *Cause*: Contains `CalmingAudioSynthesizer` (lines 11–137, ~127 lines) embedded alongside `WeatherAtmosphereController` (lines 138–334, ~197 lines).

2. **Files in the 250–300 Danger Zone**:
   - `src/engine/editor/codemirror.ts`: 283 lines
   - `src/engine/state/vfs.ts`: 280 lines
   - `src/components/home/HeroPlayground.astro`: 267 lines
   - `src/engine/ui/ExplorerController.ts`: 267 lines
   - `src/engine/ui/HistoryManager.ts`: 266 lines
   - `src/engine/ui/terminalCli.ts`: 265 lines
   - `src/engine/ui/CommandPalette.ts`: 255 lines
   - `src/components/ide/TopMenuBar.astro`: 253 lines

3. **Files Relevant to R1 & R2 Modifications**:
   - `src/engine/ui/spatialTransition.ts`: Currently 239 lines.
     - Currently implements an optical iris `clip-path: circle` DOM veil with no Canvas 2D and no GSAP.
     - If Canvas 2D block rendering + GSAP + recoil + audio/haptics are added directly to this file, it will exceed 300 lines.
   - `src/components/cute/CuteLandscape.astro`: 126 lines.
     - Line 29: `h-[58vh] min-h-[380px]` (Hills creeping up).
     - Line 34: `h-[42vh] min-h-[280px]`.
     - Line 39: `h-[28vh] min-h-[190px]`.
     - Line 78: Sun container `fixed top-5 sm:top-8 right-5 sm:right-20 z-40`.
   - `src/components/home/CuteNavbar.astro`: 75 lines.
     - Line 5: `fixed top-3 sm:top-4 left-0 right-0 z-50 px-3 sm:px-6 max-w-5xl mx-auto`.
   - `src/components/home/CuteHero.astro`: 143 lines.
     - Line 69: Hardcoded `bg-white/95 text-slate-800` causes bright glare in Night and Storm modes.
   - `src/styles/global.css`: 226 lines.

---

### 1.3 Empirical Layout Collision & Defect Observations (via Chrome DevTools MCP)
Testing on live server at `http://localhost:4323/` (pageId 1):
- **Sun button vs. Navbar collision**:
  - At **375px** width: Sun rect `[x: 408..480]`, Nav rect `[x: 12..488]`. **`sunNavOverlap: true`** (collision verified).
  - At **768px** width: Sun rect `[x: 592..688]`, Nav rect `[x: 24..744]`. **`sunNavOverlap: true`** (collision verified).
  - At **1280px** width: Sun rect `[x: 1104..1200]`, Nav rect `[x: 152..1128]`. **`sunNavOverlap: true`** (collision by 24px horizontally).
  - At **1440px** width: Sun rect `[x: 1264..1360]`, Nav rect `[x: 232..1208]`. `sunNavOverlap: false`.
- **Hills vertical intrusion**:
  - At 800px viewport height, back hill rendered at `464px` height (top at y=336px), reaching up into the hero content area.
- **Hero Code Capsule**:
  - In Night and Storm season modes (`data-season="night"`), inner code container retains `bg-white/95`, emitting bright white glare.

---

## 2. Logic Chain

1. **Toolchain & Dependency Reasoning**:
   - R1 explicitly requires GSAP + hardware-accelerated Canvas 2D: "True Sci-Fi Block / Pixel Dissolve Page Transition (GSAP + Canvas 2D)".
   - GSAP is not in `package.json`. Therefore, `npm install gsap` is required before implementing R1.
   - Since `tsconfig.json` uses `moduleResolution: "bundler"`, installing `gsap` (which bundles `gsap/types/index.d.ts`) will provide complete TypeScript support without type errors.

2. **Modularity Architecture Reasoning**:
   - Project constitution mandates: "Hard Limit: No single file may exceed 300 lines of code. Target: Strive for 100–200 lines per file."
   - `src/engine/ui/weatherAtmosphere.ts` is currently at 334 lines, violating this rule. Extracting `CalmingAudioSynthesizer` into `src/engine/ui/weatherAudio.ts` reduces `weatherAtmosphere.ts` to ~214 lines, resolving the existing violation.
   - For R1, implementing all logic (canvas rendering, 32px block grid math, GSAP timeline, audio synthesis, haptics, BFCache listeners, event delegation) in `spatialTransition.ts` (currently 239 lines) would produce a file > 350 lines.
   - Therefore, the transition engine MUST be decomposed into 3 discrete modules:
     - `src/engine/ui/transitionCanvas.ts` (~120–140 lines): Canvas 2D fullscreen voxel grid, 32px block math, GSAP stagger timeline, active theme accent glow, RAF cleanup.
     - `src/engine/ui/transitionAudio.ts` (~40–50 lines): Pure Web Audio acoustic click + `navigator.vibrate(8)` pulse.
     - `src/engine/ui/spatialTransition.ts` (~110–130 lines): Global link interception, camera recoil shake (±2.5px X, ±1.5px Y over 50ms), BFCache/popstate safety, 360ms fallback timer.
   - Each file will remain well under 150 lines, guaranteeing 100% modularity compliance.

3. **Layout & Visual Calibrations Reasoning**:
   - Setting the celestial button to `fixed top-5 right-6 sm:right-8` and constraining CuteNavbar's width/margin ensures clear horizontal separation across all viewports (375px, 768px, 1024px, 1440px).
   - Calibrating hills in `CuteLandscape.astro` to `h-[32vh], h-[22vh], h-[14vh]` anchors them firmly to the bottom viewport horizon, eliminating upward creep behind the hero capsule.
   - Setting `.cloud-layer` to `z-0` beneath hero `z-10` guarantees zero cloud overlap above "Run Python, SQLite & Web".
   - Adding theme-responsive styles for `#hero-code-capsule` in Night and Storm modes (`rgba(15, 23, 42, 0.95)` with pastel syntax tokens) resolves the blinding white glare defect.

---

## 3. Caveats

1. **Read-Only Scope**:
   - As an explorer agent, I have not modified source code or installed packages. The implementation agent must run `npm install gsap` and create/edit the target files.
2. **Device Hardware Support**:
   - `navigator.vibrate` is supported on mobile devices (Android) and ignored on desktop/iOS Safari without error. Safe check `typeof navigator !== 'undefined' && 'vibrate' in navigator` is required.
   - Web Audio API requires user gesture activation in some browsers; the click event trigger satisfies this requirement.
3. **Canvas 2D DPI Scaling**:
   - High-DPI / Retina displays require setting `canvas.width = window.innerWidth * window.devicePixelRatio` and scaling the context `ctx.scale(dpr, dpr)` to ensure 32px blocks are pixel-crisp.

---

## 4. Conclusion

1. **Toolchain is Healthy & Ready**:
   - Astro 7 + Tailwind 4 + TypeScript 5.8 compiles cleanly (`npm run build` exits 0).
   - Only 1 dependency addition is needed: `gsap` (`npm install gsap`).
2. **Modularity Action Plan is Defined**:
   - Existing violation: Refactor `weatherAtmosphere.ts` by extracting `weatherAudio.ts` to drop from 334 lines to ~214 lines.
   - Future R1 implementation: Decompose into `transitionCanvas.ts`, `transitionAudio.ts`, and `spatialTransition.ts` (all < 150 lines).
3. **Verification Infrastructure is Active**:
   - Chrome DevTools MCP is live on `http://localhost:4323/`.
   - Layout collision tests, FPS monitoring, BFCache events, and DOM cleanup can be verified programmatically and screenshot-verified.

---

## 5. Verification Method

### 5.1 Static Verification Commands
```powershell
# 1. Verify build compilation
npm run build

# 2. Verify all files strictly < 300 lines
node -e "const fs = require('fs'); const path = require('path'); function walk(d) { let r = []; for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) r.push(...walk(p)); else r.push(p); } return r; } const over = walk('src').map(p => ({ p: p.replace(/\\\\/g, '/'), l: fs.readFileSync(p, 'utf8').split('\n').length })).filter(f => f.l >= 300); if (over.length > 0) { console.error('VIOLATION: Files >= 300 lines:', over); process.exit(1); } else console.log('PASS: All files strictly < 300 lines');"
```

### 5.2 Responsive Viewport Verification (via Chrome DevTools MCP)
Run across viewports `[375, 812]`, `[768, 1024]`, `[1024, 768]`, `[1440, 900]`:
```javascript
// Resize page and evaluate collision
async function verifyViewport(w, h) {
  // call resize_page { pageId: 1, width: w, height: h }
  // call evaluate_script { pageId: 1, function: ... }
  const sun = document.getElementById('landscape-sun-container');
  const nav = document.querySelector('header nav');
  const sunRect = sun.getBoundingClientRect();
  const navRect = nav.getBoundingClientRect();
  const overlap = !(
    sunRect.right < navRect.left ||
    sunRect.left > navRect.right ||
    sunRect.bottom < navRect.top ||
    sunRect.top > navRect.bottom
  );
  return { viewport: `${w}x${h}`, overlap, clearanceX: sunRect.left - navRect.right };
}
```
*Pass criterion*: `overlap === false` with `clearanceX >= 16px` across all 4 viewports.

### 5.3 Transition Performance & Cleanup Verification
1. **60+ FPS & zero layout stretching**:
   - Run animation and track frame times via `requestAnimationFrame`. Confirm average delta `<= 16.7ms` and no frames `> 33ms`.
   - Confirm `document.body.style.transform` uses only subtle translation `translate(±2.5px, ±1.5px)` with zero `scale()` zoom.
2. **Canvas 2D cleanup**:
   - Verify `document.getElementById('spatial-transition-canvas') === null` after transition completion.
3. **BFCache & PopState Reset**:
   - In browser console:
     ```javascript
     window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
     window.dispatchEvent(new PopStateEvent('popstate'));
     ```
   - Assert: Canvas removed, `isTransitioning === false`, body transform restored to `""`.
4. **Fallback Timer**:
   - Verify safety timer triggers `window.location.href = targetUrl` at `<= 360ms`.
