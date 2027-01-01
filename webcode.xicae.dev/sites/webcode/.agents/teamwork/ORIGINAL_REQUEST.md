# Original User Request

## Initial Request — 2026-10-03T05:16:28Z

Overhaul WebCode IDE's homepage visual ergonomics and engineer a battle-tested, high-performance screen-shake + sci-fi block/pixel dissolve page transition engine using GSAP and hardware-accelerated Canvas 2D.

Working directory: .
Integrity mode: demo

## Requirements

### R1. True Sci-Fi Block / Pixel Dissolve Page Transition (GSAP + Canvas 2D)
- Implement a universal, re-usable page transition triggering on all internal link clicks.
- **Phase 1 (Kinetic Impact, 0-60ms)**: Subtle camera screen shake (dampened harmonic impulse: ±2.5px X, ±1.5px Y over 50ms) + pure Web Audio acoustic click + 8ms haptic pulse.
- **Phase 2 (Voxel/Pixel Wave, 60-240ms)**: Fullscreen Canvas 2D grid of 32px geometric blocks/voxels rippling outward from the exact click origin `(clientX, clientY)`. Blocks dissolve/flip with GSAP-driven stagger, active theme accent edge glow, and zero DOM layout distortion.
- **Phase 3 (Arrival & Reassembly, 0-150ms)**: Target page mounts seamlessly; blocks complete a reverse settle into place.
- **Zero-Freeze Safety**: Include BFCache auto-reset (`pageshow`), `popstate` support for back/forward navigation, and a 360ms hard fallback timer.

### R2. Atmospheric & Layout Bug Fixes
- **Celestial Button Safe Margin**: Position the interactive Sun/Moon button fixed in the top-right corner with explicit safe margin clearance (`top-5 right-6 sm:right-8`) and adjust Navbar max-width/margins so there is zero overlap or collision on any screen width (375px to 1920px).
- **Cloud Layer Stacking**: Move vector cloud SVGs to a lower z-index behind the hero text content (`z-0` beneath hero `z-10`) so clouds never float over or obscure the headline "Run Python, SQLite & Web".
- **Theme-Aware Hero Code Window**: Make `#hero-code-capsule` responsive to active seasons. In Night and Storm modes, render dark obsidian glass (`rgba(15, 23, 42, 0.95)`) with high-contrast pastel syntax highlighting to eliminate blinding white glare.
- **Horizon Hill Grounding**: Calibrate SVG hill heights (`h-[32vh]`, `h-[22vh]`, `h-[14vh]`) so they anchor gracefully at the bottom horizon without creeping up into the hero code capsule.

### R3. Architectural Modularity & Quality Standard
- All modified files must strictly comply with the `< 300 lines` rule.
- Zero remote backend dependencies (100% sovereign client-side).
- Static build must pass cleanly (`npm run build` exit code 0).

## Acceptance Criteria

### Visual Ergonomics & Zero Collisions
- [ ] No overlap between the Sun/Moon control and Navbar elements on any viewport width (tested at 375px, 768px, 1024px, and 1440px).
- [ ] Headline text "Run Python, SQLite & Web right in your browser" is 100% readable with zero clouds floating over the typography.
- [ ] In Night and Storm modes, the code capsule renders in eye-friendly dark glass with zero bright white background glare.
- [ ] Background hills stay grounded at the bottom of the viewport, well below the hero code card.

### Transition Polish & Performance
- [ ] Screen shake + concentric block/pixel dissolve triggers from the exact cursor/tap location on link clicks.
- [ ] Animation runs at 60+ FPS via Canvas 2D + GSAP with zero DOM layout stretching or text deformation.
- [ ] Target page arrival settles cleanly with zero hanging/freezing on standard clicks or back/forward browser navigation.
- [ ] Static compilation `npm run build` exits 0 with zero lint or runtime errors.


## Follow-up — 2026-10-03T06:36:03Z

Teamwork Lead: For Milestone 2 (Sci-Fi Block/Pixel Dissolve Transition Engine), we conducted deep research into the top open-source / Awwwards implementation (specifically Codrops / Niccolò Miranda's Pixel Page Transition with GSAP).

Here is the exact battle-tested pattern to implement in `src/engine/ui/spatialTransition.ts`:
1. Use a fixed fullscreen overlay container (`#spatial-pixel-grid`) with CSS grid:
   - Dynamic columns & rows: e.g. 10x10 or 12x12 (or tile size ~60px desktop, ~40px mobile).
   - Generate `cols * rows` lightweight blocks: `<div class="pixel-block" style="background: var(--season-sky-bg, #0b0f19); border: 1px solid var(--season-card-border); opacity: 0; transform: scale(0);"></div>`
2. On internal link click:
   - Calculate `colIndex = Math.floor((clickX / window.innerWidth) * cols)` and `rowIndex = Math.floor((clickY / window.innerHeight) * rows)`.
   - Kinetic Camera Recoil: `gsap.to(document.body, { x: 2.5, y: -1.5, duration: 0.04, yoyo: true, repeat: 3, ease: 'power1.inOut', onComplete: () => gsap.set(document.body, { x: 0, y: 0 }) })`.
   - Play 528Hz calming pure Web Audio click + navigator.vibrate(8).
   - GSAP Grid Stagger:
     ```javascript
     gsap.fromTo(blocks, 
       { scale: 0, opacity: 0 },
       {
         scale: 1.02,
         opacity: 1,
         duration: 0.28,
         ease: 'power2.inOut',
         stagger: {
           grid: [rows, cols],
           from: [rowIndex, colIndex],
           amount: 0.28,
           ease: 'power1.in'
         },
         onComplete: () => {
           window.location.href = targetUrl;
         }
       }
     );
     ```
3. On incoming page entry (`handlePageEntry` via sessionStorage):
   - Grid blocks start covered (`scale: 1, opacity: 1`) and animate out:
     ```javascript
     gsap.to(blocks, {
       scale: 0,
       opacity: 0,
       duration: 0.24,
       ease: 'power2.inOut',
       stagger: {
         grid: [rows, cols],
         from: [entryRow, entryCol],
         amount: 0.24
       },
       onComplete: () => container.remove()
     });
     ```
4. BFCache (`pageshow`), `popstate`, and 360ms fallback safety timer to ensure 0% freeze.
5. All files strictly < 300 lines and static build `npm run build` exits 0.

Please pass this architectural blueprint to the Milestone 2 worker swarm!
