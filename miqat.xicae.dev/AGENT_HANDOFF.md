# MIQAT AGENT HANDOFF — For Next Agent (Flash Model)
**Read this entire file before doing anything.**

## Project
- **Live site**: https://miqat.xicae.dev
- **Repo**: /media/sir/HDD/miqat.xicae.dev (also on GitHub: Dhu-al-Kifl/miqat.xicae.dev)
- **Stack**: Astro 7 static site, Tailwind CSS, Cloudflare Pages auto-deploy from GitHub main branch
- **Build command**: `pnpm run build` from /media/sir/HDD/miqat.xicae.dev — must exit code 0
- **Deploy**: Just `git push origin main` — Cloudflare auto-deploys in ~1 min

## RULES
1. ALWAYS run `pnpm run build` before committing. If it fails, fix errors first.
2. Shell: use standard POSIX bash / Linux shell commands
3. Never use subagents — write files directly with run_command or replace_file_content
4. All city pages go in: src/pages/prayer-times/SLUG/index.astro

## Current State (as of 2026-09-12)
- **57 pages built & live** — 7 core + 5 events + 44 city prayer pages + 404
- All robotic text (ALL_CAPS toasts, SENSOR LIVE, GPS SYNC, etc.) already fixed
- Live next prayer tile highlighting active on Hero widget
- Comprehensive regional prayer times city directory added to `/prayer-times`
- Sitemap updated and submitted with all 57 canonical URLs

## City Pages Already Done (DO NOT recreate — 44 cities total):
london, dubai, new-york, karachi, jakarta, toronto, manchester, riyadh, cairo, istanbul,
mecca, medina, delhi, lahore, dhaka, kuala-lumpur, lagos, paris, birmingham, berlin,
chicago, sydney, amman, casablanca, nairobi, mumbai, islamabad, bradford, singapore,
tehran, kolkata, dakar, abu-dhabi, jeddah, baghdad, kabul, chittagong, hyderabad,
doha, kuwait-city, muscat, lucknow, kanpur, srinagar

## NEXT CITIES TO ADD (if continuing expansion):
1. patna — Patna, India, lat:25.5941, lon:85.1376, tz:5.5, tzName:Asia/Kolkata, qibla:276, method:Karachi, mkey:Karachi
2. ahmedabad — Ahmedabad, India, lat:23.0225, lon:72.5714, tz:5.5, tzName:Asia/Kolkata, qibla:279, method:Karachi, mkey:Karachi
3. cebu / manila — Manila, Philippines, lat:14.5995, lon:120.9842, tz:8, tzName:Asia/Manila, qibla:291, method:MWL, mkey:MWL
4. los-angeles — Los Angeles, USA, lat:34.0522, lon:-118.2437, tz:-7, tzName:America/Los_Angeles, qibla:24, method:ISNA, mkey:ISNA
5. houston — Houston, USA, lat:29.7604, lon:-95.3698, tz:-5, tzName:America/Chicago, qibla:41, method:ISNA, mkey:ISNA
6. dallas — Dallas, USA, lat:32.7767, lon:-96.7970, tz:-5, tzName:America/Chicago, qibla:39, method:ISNA, mkey:ISNA
7. tashkent — Tashkent, Uzbekistan, lat:41.2995, lon:69.2401, tz:5, tzName:Asia/Tashkent, qibla:238, method:Karachi, mkey:Karachi
8. almaty — Almaty, Kazakhstan, lat:43.2220, lon:76.8512, tz:5, tzName:Asia/Almaty, qibla:242, method:Karachi, mkey:Karachi
9. bursa — Bursa, Turkey, lat:40.1885, lon:29.0610, tz:3, tzName:Europe/Istanbul, qibla:153, method:MWL, mkey:MWL
10. alexandria — Alexandria, Egypt, lat:31.2001, lon:29.9187, tz:3, tzName:Africa/Cairo, qibla:139, method:Egypt, mkey:Egypt

## How to Create a City Page (EXACT template — copy/paste and change values)
Use bash to write the file:

```bash
slug="SLUG"; name="NAME"; country="COUNTRY"
lat=LAT; lon=LON; tz=TZ; tzName="TZ_NAME"
qibla=QIBLA; method="METHOD_DISPLAY"; mkey="METHOD_KEY"; desc="DESCRIPTION"

dir="src/pages/prayer-times/$slug"
mkdir -p "$dir"
```

Then write the file — see src/pages/prayer-times/mecca/index.astro as the exact template.
The script block needs: cityLat, cityLon, cityTzOffset, cityTzName, mkey.

## After adding cities
1. Add URLs to public/sitemap.xml (copy existing pattern)
2. Run: npm run build (must show "X page(s) built" with no errors)
3. Run: git add -A; git commit -m "feat: add city pages CITIES"; git push origin main

## Other Tasks (lower priority, do after cities)
- Update prayer-times/index.astro to show links to ALL city pages (currently only shows ~10)
- Update HeroCelestial.astro POPULAR_CITIES section to show more cities in location modal
- The `active prayer tile` highlight (CSS class change on current prayer) may not be working — check HeroCelestial around lines 980-995

## Key Files
- src/components/HeroCelestial.astro — main homepage widget (1334 lines)
- src/components/Header.astro — navigation
- src/components/LocationModal.astro — city selector modal
- src/utils/islamic-engine.js — all prayer calculations (computePrayerTimes returns fajrFormatted, sunriseFormatted, dhuhrFormatted, asrFormatted, maghribFormatted, ishaFormatted plus nested objects)
- src/utils/location-service.ts — POPULAR_CITIES array and GPS detection
- public/sitemap.xml — update after adding pages

## Git Status
All changes pushed to main. Cloudflare auto-deploys from main branch.
Latest commit: feat: add 7 more city pages — 45 total pages
