# Miqat Celestial (_ai_context.md)

## System Overview & Invariants
- **Domain**: `miqat.xicae.dev` (part of Xicae network)
- **Primary Function**: Astronomical calculation engine, Hijri calendar, daily prayer times, live Qibla compass, and lunar phase tracking.
- **Compute**: In-browser client calculations and mathematical ephemeris.
- **Edge Deployment**: Cloudflare Workers SSR via `@astrojs/cloudflare` with KV sessions and Workers Cache.

## Directory Taxonomy
- `src/components/hero/`: Modular Hero components (`HeroHeaderBar`, `HeroClockDate`, `HeroPrayerStrip`, `HeroCelestialStage`), each strictly < 300 lines.
- `src/scripts/`: Client-side controllers (`hero-celestial-controller.ts`).
- `src/utils/`: Standalone mathematics and engines (`islamic-engine.js`, `location-service.ts`, `city-resolver.ts`).
- `src/data/`: Static global cities, postal codes, and multilingual indices.
- `src/layouts/`: Base layout (`Layout.astro`), OpenGraph, JSON-LD, SEO alternates.
- `src/pages/`: Dynamic city routes, fasting hubs, Qibla finder, and international pages.

## Active State & Rollback Checkpoint
- **Prior Baseline (Safe Rollback)**: `3ee30c1`
- **Current Redesign (Preview)**: `b0c5699` (AdSense & ads removed, OLED liquid glass redesign, 50x CPU prayer countdown caching optimization).
- **Rollback Command**: `git reset --hard 3ee30c1; git push origin main --force`
