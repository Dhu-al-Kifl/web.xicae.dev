# LEVEL AGENT HANDOFF — For Next Agent
**Read this entire file before making any changes.**

## Project Overview
- **Domain**: https://level.xicae.dev
- **Workspace**: d:\level.xicae.dev
- **Stack**: Astro 5/7 static site, Tailwind CSS v4 (`@tailwindcss/vite`), Cloudflare Pages edge hosting
- **Build command**: `npm run build` from d:\level.xicae.dev — must exit code 0
- **Ecosystem**: Part of Xicae Network (`xicae.org`, `miqat.xicae.dev`, `datascience.xicae.org`)

## RULES
1. ALWAYS run `npm run build` before committing or completing tasks. Must exit code 0.
2. PowerShell commands: use semicolons `;` rather than `&&` to chain commands.
3. Keep client-side footprint ultra-light (no heavy 3D or bundle bloat; physics and audio are synthesized natively in pure vanilla JS via Web APIs).
4. All language editions use subpath architecture (`/`, `/es`, `/pt`, `/de`, `/fr`, `/it`, `/id`, `/tr`, `/ru`, `/ar`, `/hi`).
5. Ensure reciprocal `hreflang` tags match in `Layout.astro` and `public/sitemap.xml`.

## Architecture & Key Components
- `src/components/BubbleLevelHero.astro`: Master interactive visualizer (Bullseye 360°, Dual Tubular, Horizontal Spirit, Vertical Plumb) with EMA low-pass filter, audio chime, and haptic feedback.
- `src/components/LevelControls.astro`: Set Zero / Calibrate, Hold, Sound, Haptic, Wake Lock, Fullscreen, and Test Angle simulation buttons.
- `src/components/SeoContentSection.astro`: 1,000+ words of rich educational and technical DIY guides, slope conversion formulas, and sensor physics.
- `src/components/FaqAccordion.astro`: Collapsible `<details>/<summary>` accordion backed by `FAQPage` schema.
- `src/components/MonetizationSlot.astro`: Zero-CLS AdSense container (`ca-pub-8158361860551643`).
- `src/layouts/Layout.astro`: Comprehensive SEO head, canonicals, reciprocal hreflangs, OpenGraph, Twitter, and Schema.org JSON-LD.
- `public/_headers`: Enforces `X-Robots-Tag: noindex, nofollow` on `*.pages.dev` to protect apex domain authority.
- `public/ads.txt`: Direct AdSense verification file.

## Verification Status
- `npm run build` verified: 16 pages built cleanly in ~2.5s with exit code 0.
- All 11 international languages live and routed.
- 4 mandatory legal pages active: `/about`, `/privacy`, `/terms`, `/contact`.
