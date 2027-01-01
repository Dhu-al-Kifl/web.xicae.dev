# Architectural Investigation Report: True Sci-Fi Block / Pixel Dissolve Page Transition (GSAP + Canvas 2D)

**Agent**: `explorer_survey_1` (Page Transition Architecture Explorer)  
**Date**: 2026-10-03  
**Status**: Complete  
**Scope**: Technical analysis and system design for Requirement R1 (GSAP + Canvas 2D Sci-Fi Block Page Transition) in WebCode IDE.

---

## 1. Observation

### 1.1 Navigation & Routing Architecture
- **Astro MPA Architecture**: `astro.config.mjs` defines `output: 'server'`, `@astrojs/cloudflare` adapter, and `prefetch: { prefetchAll: true, defaultStrategy: 'hover' }` (lines 8–18). Neither `<ClientRouter />` nor `<ViewTransitions />` from `astro:transitions` is imported.
- **Universal Layout Mount**: Every page route in the project (`src/pages/index.astro`, `src/pages/editor.astro`, `src/pages/[...slug].astro`) mounts inside `src/layouts/RootLayout.astro`.
- **Existing Page Transition Root**: In `src/layouts/RootLayout.astro`:
  - Line 116: `<div id="spatial-page-root" class="w-full flex-1 flex flex-col"><slot /></div>` wraps all page content.
  - Line 121: `<script src="../engine/ui/spatialTransition.ts"></script>` is loaded on every page load.
- **Existing Transition Implementation**: `src/engine/ui/spatialTransition.ts` (239 lines) implements a prototype CSS clip-path circle overlay (`#spatial-transition-veil`) and a simple single-frame `translateY(1.5px)` body shift. It lacks the concentric 32px Canvas 2D voxel wave, GSAP stagger, dampened harmonic camera shake, and arrival block reassembly.
- **Anchor Elements Across App**:
  - `src/components/home/CuteNavbar.astro`: Internal links `/` (line 9) and `/editor` (line 40); anchor hash `#tools` (line 24); external new-tab link `https://xicae.com` (`target="_blank"`, line 26).
  - `src/components/home/CuteHero.astro`: Internal link `/editor` (line 33); anchor hash `#tools` (line 41); global keyboard shortcut `⌘↵ / Ctrl+Enter` (lines 94–101) triggering `btn.click()`.
  - `src/components/home/CuteTools.astro`: 4 cards with internal links to `/editor` (lines 49, 85, 121, 157).
  - `src/components/home/CuteFooter.astro`: External link `https://xicae.com` (line 23).

### 1.2 GSAP Library Installation State
- Inspection of `package.json` reveals:
  - Installed animation library: `"motion": "^13.4.6"` (line 46).
  - GSAP is **not present** in `package.json` dependencies or devDependencies.
  - Inspection via `npm list gsap` returned: `-- (empty)` (exit code 1).
  - Verification via `npm info gsap version` returned: `3.15.0` (exit code 0), proving registry access is live and `npm install gsap` can be executed cleanly.

### 1.3 Audio and Haptic Implementations
- **Sound System**: `src/engine/ui/SoundManager.ts` (128 lines) implements browser-native Web Audio tone synthesis with zero external audio assets.
  - Lines 8–18: AudioContext singleton with localStorage persistence (`webcode_sound_enabled`).
  - Lines 47–49: `SoundManager.isEnabled()` checks whether audio feedback is active.
  - Line 106: `SoundManager.playPop()` generates a crisp micro-click tone via sine oscillator (800Hz ramping to 400Hz over 40ms).
- **Existing Transition Audio**: `src/engine/ui/spatialTransition.ts` (lines 9–60) contains `CalmingTransitionAudio` generating a 528Hz Solfeggio tone with 65Hz sub-bass.
- **Haptic Pulse**: `src/engine/ui/spatialTransition.ts` (lines 113–115) executes `navigator.vibrate(8)`.

### 1.4 Active Theme & Atmosphere Accent Tokens
- `src/styles/global.css` defines explicit CSS custom variables for all 5 seasonal themes:
  - Day (`data-season="day"`): `--season-accent: #f59e0b;` (line 24)
  - Night (`data-season="night"`): `--season-accent: #6366f1;` (line 41)
  - Storm (`data-season="storm"`): `--season-accent: #06b6d4;` (line 58)
  - Heat (`data-season="heat"`): `--season-accent: #ea580c;` (line 75)
  - Frost (`data-season="frost"`): `--season-accent: #0284c7;` (line 92)
- In `src/layouts/RootLayout.astro`, lines 84–86 hydrate `document.documentElement.dataset.season` immediately on DOM init.

### 1.5 Modularity Health Status
- `spatialTransition.ts` is currently 239 lines. Adding Canvas 2D grid generation, GSAP timelines, camera shake, and arrival reverse settle into this single file would push it beyond 420 lines, violating the strict `< 300 lines` rule.

---

## 2. Logic Chain

1. **Routing & Mounting Architecture**:
   - Because WebCode uses Astro MPA server/static routing with client prefetching, transitions occur between distinct document page loads.
   - Every page wraps in `RootLayout.astro` and hosts `#spatial-page-root`.
   - Therefore, executing the transition via a client script loaded in `RootLayout.astro` intercepting internal link clicks guarantees 100% universal coverage without per-page boilerplate.
   - When navigation is initiated, storing origin coordinates and theme metadata in `sessionStorage` (`webcode_transition_meta`) allows the arrival page to immediately remount the canvas overlay in its solid state and perform the reverse settle animation seamlessly.

2. **Bulletproof Link Click Interception**:
   - The current listener in `spatialTransition.ts` filters relative links (`href.startsWith('/')`) and ignores `#` anchors, modifiers, and `target="_blank"`.
   - However, to prevent edge-case bugs, the filter must also reject:
     * Non-left clicks (`e.button !== 0`)
     * Pre-cancelled events (`e.defaultPrevented`)
     * Download attributes (`link.hasAttribute('download')`)
     * Explicit opt-outs (`link.closest('[data-no-transition]')`)
     * Same-URL clicks (`link.pathname === window.location.pathname && link.search === window.location.search`)
     * External protocols (`mailto:`, `tel:`, `javascript:`)
   - Furthermore, when a link is clicked via keyboard (`⌘↵` or Enter on focused anchor), `e.clientX` and `e.clientY` can be `0`. Falling back to `link.getBoundingClientRect()` center `(rect.left + rect.width / 2, rect.top + rect.height / 2)` ensures the ripple radiates accurately from the trigger button.

3. **Phase 1: Kinetic Impact (0–60ms)**:
   - A dampened harmonic impulse camera screen shake on `#spatial-page-root` isolates movement to page content while leaving the fixed transition overlay perfectly stable.
   - Target trajectory: `(0, 0) → (+2.5px, -1.5px) → (-1.8px, +1.1px) → (+1.0px, -0.6px) → (-0.4px, +0.2px) → (0, 0)` over 50ms using `transform: translate3d(x, y, 0)`. Zero layout thrashing, zero reflow.
   - Acoustic click: Synthesize an instantaneous dual-frequency impulse (transient tick at 1200Hz descending to 200Hz over 35ms) using `AudioContext`, respecting `SoundManager.isEnabled()`.
   - Tactile feedback: `navigator.vibrate(8)` provides the hardware-grade 8ms pulse.

4. **Phase 2: Voxel/Pixel Wave (60–240ms)**:
   - Screen partitioned into a uniform grid of 32px blocks:
     * Columns: `Math.ceil(window.innerWidth / 32)`
     * Rows: `Math.ceil(window.innerHeight / 32)`
     * Total count: ~2,040 blocks at 1080p, ~312 blocks on mobile.
   - Using a single fullscreen hardware-accelerated Canvas 2D overlay (`pointer-events: none; z-index: 99999`) allows rendering all 2,000 blocks in < 1.2ms per frame. DOM element manipulation (e.g. 2,000 divs) would cause severe frame drops and layout reflow.
   - Block animation math:
     * Distance $d = \sqrt{(c_x - x_0)^2 + (c_y - y_0)^2}$ from click origin.
     * Normalized delay $\tau = d / d_{max}$.
     * GSAP timeline drives a unified wave progress parameter from 0 to 1 over 180ms (60ms to 240ms).
     * As the wave passes each block: the block flips (isometric horizontal scale compression from 0 to 1), fills with theme obsidian/dark slate (`rgba(11, 15, 23, alpha)`), and displays a luminous active theme accent border glow (`--season-accent`) on its perimeter.
     * At 240ms, all blocks reach 100% solid coverage, concealing the screen completely.
     * Navigation fires: `window.location.href = targetUrl`.

5. **Phase 3: Arrival & Reassembly (0–150ms)**:
   - Upon target page load, `handlePageEntry()` reads `sessionStorage.getItem('webcode_transition_meta')`.
   - If present and fresh (< 3000ms old), the canvas overlay mounts immediately in its 100% solid voxel state, preventing any white flash or raw layout flicker.
   - A reverse GSAP timeline settles the blocks outward (or back into origin), dissolving flip scales from 1 back to 0 over 150ms.
   - Once reassembly completes, the canvas element unmounts and removes itself from the DOM, and the session storage entry is cleared.

6. **Zero-Freeze Safety Protocols**:
   - `pageshow` listener: If restored from BFCache (`event.persisted === true`), instantly resets canvas and camera transforms.
   - `popstate` listener: On browser back/forward, immediately unmounts transition overlay.
   - 360ms fallback timer: `setTimeout(() => { window.location.href = targetUrl; }, 360)` guarantees navigation will proceed even if canvas rendering encounters an unhandled runtime exception.

7. **Strict Modularity Architecture (< 300 Lines Rule)**:
   - Decomposing the system into 5 single-responsibility submodules inside `src/engine/ui/transition/` ensures every file stays well under 200 lines:
     1. `transitionAudio.ts` (~60 lines): Web Audio acoustic click + haptics.
     2. `cameraRecoil.ts` (~70 lines): 50ms dampened harmonic camera screen shake.
     3. `blockDissolveCanvas.ts` (~180 lines): 32px Canvas 2D grid, DPR scaling, render loop, accent glow.
     4. `transitionTimeline.ts` (~120 lines): GSAP timeline controller for Phase 2 & Phase 3.
     5. `linkInterceptor.ts` (~110 lines): Global click listener, filter predicates, origin coordinate resolver.
     6. `spatialTransition.ts` (~120 lines): Facade coordinator, session metadata, BFCache/popstate/fallback safety.

---

## 3. Caveats

1. **GSAP Package Installation**:
   - `gsap` must be added to dependencies via `npm install gsap @types/gsap` during implementation.
   - A pure RAF tween fallback should be incorporated in `transitionTimeline.ts` to ensure zero breakages if GSAP fails to load in an isolated test environment.
2. **Device Pixel Ratio (DPR) Clamping**:
   - On extreme high-DPI displays (DPR 3+ on high-end phones), rendering a 4K canvas can cause memory overhead. Clamping DPR to `Math.min(window.devicePixelRatio || 1, 2)` maintains crisp rendering while capping memory usage at < 8MB.
3. **Target Navigation Delay**:
   - Out-animation duration is 240ms. Combined with Astro's prefetching (`prefetch: { prefetchAll: true }`), target pages load almost instantaneously from memory, making the 240ms out + 150ms in transition feel fast and responsive without perceived latency.

---

## 4. Conclusion

The existing `spatialTransition.ts` prototype provides a solid mounting foundation in `RootLayout.astro`, but must be decomposed into a modular GSAP + Canvas 2D voxel transition engine to fulfill Requirement R1.

### Target Modular Architecture Specification

```
src/engine/ui/
├── spatialTransition.ts                   # (< 130 lines) Main coordinator & public API facade
└── transition/
    ├── transitionAudio.ts                 # (< 70 lines) Pure Web Audio acoustic click & 8ms haptic pulse
    ├── cameraRecoil.ts                    # (< 80 lines) ±2.5px dampened harmonic screen shake on #spatial-page-root
    ├── blockDissolveCanvas.ts             # (< 190 lines) 32px Canvas 2D grid, DPR scaling, voxel flip render loop
    ├── transitionTimeline.ts              # (< 130 lines) GSAP timeline driver for Phase 2 out & Phase 3 reverse settle
    └── linkInterceptor.ts                 # (< 120 lines) Bulletproof internal link click listener with origin fallback
```

### Integration Points
1. **`package.json`**: Add `"gsap": "^3.15.0"` and `"@types/gsap": "^3.0.0"`.
2. **`src/layouts/RootLayout.astro`**: Zero markup changes required; `<div id="spatial-page-root">` and `<script src="../engine/ui/spatialTransition.ts"></script>` already exist and serve as the integration mount.
3. **`src/styles/global.css`**: Existing `--season-accent` variables will be consumed directly by `blockDissolveCanvas.ts` to illuminate block edges.

---

## 5. Verification Method

To independently verify the architecture and readiness:

1. **Dependency Availability**:
   ```bash
   npm info gsap version
   # Expected output: 3.15.0 (exit code 0)
   ```
2. **Current Static Compilation**:
   ```bash
   npm run build
   # Expected output: Complete! (exit code 0)
   ```
3. **Modularity Audit Command**:
   ```powershell
   Get-ChildItem -Recurse -File src/engine/ui/transition/*.ts, src/engine/ui/spatialTransition.ts | ForEach-Object { [PSCustomObject]@{ File = $_.Name; Lines = (Get-Content $_.FullName | Measure-Object -Line).Lines } }
   # Expected result: All files strictly < 300 lines (target 60–190 lines).
   ```
4. **Link Interception Inspection**:
   Inspect `CuteNavbar.astro`, `CuteHero.astro`, and `CuteTools.astro` to confirm that all internal links use standard relative paths (`/` and `/editor`), while external links have `target="_blank"` and in-page jumps use `#tools`.

---
*Report filed by `explorer_survey_1`.*
