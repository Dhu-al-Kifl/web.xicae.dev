## 2026-10-03T07:16:25Z
You are worker_m2 (Milestone 2 Implementation Worker: GSAP Sci-Fi Block/Pixel Dissolve Page Transition).
Your assigned working directory is: .\.agents\teamwork\worker_m2\
The authoritative user request is documented verbatim in: .\.agents\teamwork\ORIGINAL_REQUEST.md
Also read project directives in .\PROJECT.md, .\GEMINI.md, and .\_ai_context.md.
Also read the Sentinel architectural guidance in .\.agents\teamwork\orchestrator_1\DISPATCH.md.
Also read architectural blueprints from survey: .\.agents\teamwork\explorer_survey_1\handoff.md and .\.agents\teamwork\explorer_survey_3\handoff.md.

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

EXCLUSIVE FILE WRITE OWNERSHIP:
You exclusively own and may edit or create ONLY these files:
- package.json (run `npm install gsap @types/gsap`)
- src/engine/ui/spatialTransition.ts
- src/engine/ui/transition/transitionAudio.ts
- src/engine/ui/transition/cameraRecoil.ts
- src/engine/ui/transition/blockDissolve.ts
- src/engine/ui/transition/transitionTimeline.ts
- src/engine/ui/transition/linkInterceptor.ts
Do NOT edit any files outside this set!

IMPLEMENTATION SPECIFICATION:
1. Toolchain & Dependencies:
   - Run `npm install gsap @types/gsap`. Verify `gsap` is in `package.json` dependencies and types resolve cleanly.
2. Modular Architecture (< 300 Lines Rule for every file):
   - `src/engine/ui/transition/transitionAudio.ts`: Pure Web Audio acoustic click (instant transient 528Hz calming tone via AudioContext) + 8ms haptic pulse (`navigator.vibrate(8)`). Zero external audio files. (< 70 lines)
   - `src/engine/ui/transition/cameraRecoil.ts`: Kinetic camera screen shake on `#spatial-page-root` / `document.body` (±2.5px X, ±1.5px Y over 50ms) using dampened harmonic oscillation with GSAP. (< 80 lines)
   - `src/engine/ui/transition/blockDissolve.ts`: Fixed fullscreen container `#spatial-pixel-grid` (`pointer-events: none; z-index: 99999`) with grid of geometric 32px blocks (or responsive grid ~32-50px blocks) styled with active theme accent edge glow (`--season-accent` / `--season-card-border`) and dark obsidian veil `var(--season-sky-bg, #0b0f19)`. (< 180 lines)
   - `src/engine/ui/transition/transitionTimeline.ts`: GSAP timeline driving the ripple stagger outward from click origin `(clientX, clientY)` (or link bounding box center if keyboard-triggered), solidifying in 60-240ms. On target page arrival, reverse-settle animation dissolves blocks out over 150ms. (< 140 lines)
   - `src/engine/ui/transition/linkInterceptor.ts`: Bulletproof internal link click listener filtering out modifier keys, non-left clicks (`e.button !== 0`), `#` anchors, downloads, `_blank`, `data-no-transition`, and same-URL clicks. Resolves origin coordinates. (< 110 lines)
   - `src/engine/ui/spatialTransition.ts`: Main coordinator facade, BFCache `pageshow` auto-reset (`event.persisted`), `popstate` support for browser navigation, and 360ms fallback timer (`setTimeout(() => window.location.href = targetUrl, 360)`) to prevent freezes. Stores/reads transition metadata in `sessionStorage`. (< 130 lines)

VERIFICATION REQUIREMENTS:
- Run `npm run build` and ensure exit code 0 with zero TypeScript or bundler errors.
- Run line count audits on every touched file — ALL files strictly < 300 lines.
- Write your complete report to .\.agents\teamwork\worker_m2\handoff.md.
- Send message back to parent orchestrator with evidence of passing build and line counts.
