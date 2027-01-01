## 2026-10-03T05:17:30Z
You are the Project Orchestrator for WebCode IDE.
Your assigned working directory is: .\.agents\teamwork\orchestrator_1\
The project root directory is: .
The authoritative user request is documented verbatim in: .\.agents\teamwork\ORIGINAL_REQUEST.md

Project Directives:
- Adhere strictly to .\GEMINI.md, .\_ai_context.md, and all workspace rules.
- < 300 lines rule strictly enforced across all modified and newly created files.
- 100% sovereign client-side architecture (zero remote server compute).
- Verification gates: npm run build must pass cleanly (exit code 0), zero lint or runtime errors.

Tasks to orchestrate:
1. R1: True Sci-Fi Block / Pixel Dissolve Page Transition (GSAP + Canvas 2D)
   - Phase 1: Kinetic Impact (0-60ms: subtle dampened harmonic screen shake ±2.5px X, ±1.5px Y over 50ms, pure Web Audio acoustic click, 8ms haptic pulse)
   - Phase 2: Voxel/Pixel Wave (60-240ms: fullscreen Canvas 2D 32px block grid rippling outward from click origin clientX, clientY; GSAP stagger, theme accent edge glow, zero DOM layout distortion)
   - Phase 3: Arrival & Reassembly (0-150ms: target page mounts seamlessly, reverse settle into place)
   - Zero-freeze safety: BFCache auto-reset (pageshow), popstate support for back/forward, 360ms fallback timer.
2. R2: Atmospheric & Layout Bug Fixes
   - Celestial Button Safe Margin (fixed top-right top-5 right-6 sm:right-8, navbar margin clearance, zero collision on 375px to 1920px)
   - Cloud Layer Stacking (z-0 behind hero text z-10, no obstruction of headline)
   - Theme-Aware Hero Code Window (#hero-code-capsule responsive to seasons; in Night and Storm modes, dark obsidian glass rgba(15, 23, 42, 0.95) with pastel syntax highlighting, no white glare)
   - Horizon Hill Grounding (calibrated heights h-[32vh], h-[22vh], h-[14vh] anchored at bottom without creeping up into hero code capsule)
3. R3 & Acceptance Criteria Verification
   - Verify layout on 375px, 768px, 1024px, 1440px.
   - Verify transitions, 60+ FPS, zero layout stretching.
   - Run static build (npm run build).


## 2026-10-03T06:37:47Z
Architectural Guidance for Milestone 2 (appended to ORIGINAL_REQUEST.md):

Teamwork Lead has provided the battle-tested pattern for the Sci-Fi Block/Pixel Dissolve Transition Engine in `src/engine/ui/spatialTransition.ts`:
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
