# Project: WebCode IDE Visual Ergonomics & Sci-Fi Transition Engine

## Architecture
- **Ecosystem**: WebCode IDE (`webcode.xicae.dev`)
- **Framework**: Astro 5 (MPA server/static with client prefetching) + Tailwind CSS v4 + Canvas 2D + GSAP.
- **Sovereignty**: 100% client-side execution; zero cloud/server compute.
- **Modularity**: Strict enforcement of the `< 300 lines` rule across all source files.

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Celestial Button Safe Margin | Fixed top-right `top-5 right-6 sm:right-8 z-50` with `w-14 h-14 sm:w-16 sm:h-16`, zero collision | M1 | Survey (Obs 1) / ORIGINAL_REQUEST R2 |
| 2 | Navbar Clearance | Navbar `<header>` set to `z-40`, right clearance `mr-20 sm:mr-24 lg:mr-28 xl:mx-auto max-w-4xl`, zero overlap on 375px–1920px | M1 | Survey (Obs 1) / ORIGINAL_REQUEST R2 |
| 3 | Cloud Layer Stacking | `.cloud-layer` explicit `z-0` behind hero headline `z-10`, higher sky placement, zero headline obstruction | M1 | Survey (Obs 2) / ORIGINAL_REQUEST R2 |
| 4 | Theme-Aware Hero Code Window | `#hero-code-capsule` dark obsidian glass `rgba(15, 23, 42, 0.95)` with high-contrast pastel syntax highlighting in Night and Storm modes | M1 | Survey (Obs 3) / ORIGINAL_REQUEST R2 |
| 5 | Horizon Hill Grounding | Calibrate SVG hill heights to `h-[32vh]`, `h-[22vh]`, `h-[14vh]`, anchored at horizon without creeping into hero card | M1 | Survey (Obs 4) / ORIGINAL_REQUEST R2 |
| 6 | Codebase Modularity Remediation | Extract `CalmingAudioSynthesizer` from `weatherAtmosphere.ts` into `src/engine/ui/weatherAudio.ts` (<130 lines), restoring compliance (<300 lines) | M1 | Survey (Obs 5) / ORIGINAL_REQUEST R3 |
| 7 | GSAP Dependency Installation | Install `gsap` and `@types/gsap` cleanly into `package.json` | M2 | Survey (Explorer 1 & 3) / ORIGINAL_REQUEST R1 |
| 8 | Phase 1 Kinetic Impact | Dampened harmonic camera screen shake (±2.5px X, ±1.5px Y over 50ms) on `#spatial-page-root`, pure Web Audio acoustic click, 8ms haptic pulse | M2 | Survey (Explorer 1) / ORIGINAL_REQUEST R1 |
| 9 | Phase 2 Voxel Wave & Block Dissolve | Fullscreen Canvas 2D 32px block grid rippling outward from click origin `(clientX, clientY)` with GSAP stagger, theme accent edge glow, zero DOM layout distortion | M2 | Survey (Explorer 1) / ORIGINAL_REQUEST R1 |
| 10 | Phase 3 Arrival & Reassembly | Target page mounts covered veil from sessionStorage metadata, reverse settle into place over 150ms | M2 | Survey (Explorer 1) / ORIGINAL_REQUEST R1 |
| 11 | Zero-Freeze Safety Architecture | BFCache auto-reset (`pageshow`), `popstate` support for back/forward navigation, 360ms fallback timer, robust link click filtering | M2 | Survey (Explorer 1) / ORIGINAL_REQUEST R1 |
| 12 | Transition Engine Modularity | Modular architecture in `src/engine/ui/transition/` (each file strictly < 200 lines) with coordinator in `src/engine/ui/spatialTransition.ts` | M2 | Survey (Explorer 1 & 3) / ORIGINAL_REQUEST R3 |
| 13 | Viewport Ergonomics & Collision Verification | Verification of bounding box clearance and typography legibility across 375px, 768px, 1024px, 1440px | M3 | ORIGINAL_REQUEST R3 / Acceptance Criteria |
| 14 | Performance & FPS Verification | 60+ FPS verification, zero DOM layout stretching, clean Canvas unmount | M3 | ORIGINAL_REQUEST R3 / Acceptance Criteria |
| 15 | Static Compilation Certification | `npm run build` exits 0 with zero lint or runtime errors; modularity check passes 100% | M3 | ORIGINAL_REQUEST R3 / Acceptance Criteria |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Atmospheric & Layout Bug Fixes + Modularity Remediation | Features 1, 2, 3, 4, 5, 6: Fix celestial button, navbar clearance, cloud z-index, dark obsidian hero capsule, hill heights, split weatherAudio.ts | none | DONE |
| M2 | True Sci-Fi Block / Pixel Dissolve Page Transition | Features 7, 8, 9, 10, 11, 12: Install gsap, build modular Canvas 2D voxel transition engine, kinetic shake, audio click, haptic pulse, arrival settle, zero-freeze safety | M1 | IN_PROGRESS |
| M3 | Comprehensive E2E Verification & Viewport Layout Audit | Features 13, 14, 15: Viewport tests (375px, 768px, 1024px, 1440px), 60+ FPS transition performance audit, static build compilation check | M2 | PLANNED |

## Interface Contracts
### `src/engine/ui/weatherAudio.ts` ↔ `src/engine/ui/weatherAtmosphere.ts`
- `export class CalmingAudioSynthesizer`:
  - `startWeatherSound(type: string, volume?: number): void`
  - `stopWeatherSound(type?: string): void`
  - `playTone(freq: number, durationMs: number): void`
  - `setMasterVolume(vol: number): void`

### `src/engine/ui/transition/` ↔ `src/layouts/RootLayout.astro`
- Entry point: `src/engine/ui/spatialTransition.ts`
- Mount point: `#spatial-page-root`
- Trigger: Global delegated click listener on internal navigation links (`<a>`), with fallback to center of bounding box for programmatic/keyboard triggers.
- Session storage key: `'webcode_transition_meta'` storing `{ originX: number, originY: number, season: string, timestamp: number }`.

## Code Layout
- `src/components/cute/CuteLandscape.astro`: Weather scene, hills, clouds, celestial button (< 130 lines)
- `src/components/home/CuteNavbar.astro`: Header navigation bar with clearance (< 80 lines)
- `src/components/home/CuteHero.astro`: Hero typography and theme-aware code capsule (< 180 lines)
- `src/engine/ui/weatherAtmosphere.ts`: Atmosphere state controller (< 220 lines)
- `src/engine/ui/weatherAudio.ts`: Audio oscillator synthesizer (< 130 lines)
- `src/engine/ui/spatialTransition.ts`: Public transition coordinator & lifecycle manager (< 140 lines)
- `src/engine/ui/transition/transitionAudio.ts`: Pure Web Audio click & haptic pulse (< 70 lines)
- `src/engine/ui/transition/cameraRecoil.ts`: Dampened harmonic camera screen shake (< 80 lines)
- `src/engine/ui/transition/blockDissolveCanvas.ts`: 32px Canvas 2D voxel grid renderer (< 190 lines)
- `src/engine/ui/transition/transitionTimeline.ts`: GSAP timeline controller (< 140 lines)
- `src/engine/ui/transition/linkInterceptor.ts`: Link click interceptor & origin resolver (< 110 lines)
