# Compress.Xicae.Dev — Cognitive Memory Map (`_ai_context.md`)

Universal, 100% in-browser, sovereign media compression, transcoding, and batch optimization studio.

---

## 1. System Overview & Core Invariants

1. **Zero Remote Server Compute**:
   - All audio, video, and image processing runs entirely client-side via WebCodecs, WebAssembly (FFmpeg, MozJPEG, OxiPNG, WebP, AVIF, LibHEIF), and Web Workers.
   - User media never leaves the local device. Zero network egress.
2. **Strict `< 300 Lines Rule`**:
   - Every file must stay strictly under 300 lines of code (ideal: 100–250 lines).
3. **V8 Memory Safety & Concurrency**:
   - Batch queue enforces strict worker concurrency (default 2 parallel workers) to avoid tab OOM crashes.
   - ZIP bundle streaming uses `fflate` chunked streams to bundle outputs directly in browser memory without intermediate buffer duplication.
4. **Anti-AI-Slop & Plain English**:
   - Minimalist, high-density OLED Liquid Glass aesthetic (`#060608`, border-white/10, backdrop blur).
   - Clear, action-oriented button copy: `Process All`, `Download All as ZIP (↓)`, `Clear Queue`.

---

## 2. Directory Taxonomy

- `src/components/`: Pure presentation and interactive UI components.
  - `UniversalDropzone.astro`: Drag-and-drop / file selector with multi-file batch support and Trim Video trigger.
  - `VideoTrimmerModal.astro`: Precision dual-handle video scrubber modal for lossless in/out cuts.
  - `AudioStudioModal.astro`: Visual DSP audio mastering modal with waveform scrubber and peak normalization.
  - `GifOptimizerControls.astro`: Two-pass palettegen (Bayer/Floyd-Steinberg) and reverse GIF-to-MP4 converter.
  - `PdfControls.astro`: PDF quality preset selector (Low, Medium, High) with DPI downsampling and page count HUD.
  - `HistoryVaultDrawer.astro`: Sovereign OPFS local history slide-over drawer with quota bar and one-click re-downloads.
  - `BatchQueueDrawer.astro`: OLED batch queue drawer with per-item progress, size delta, and ZIP export.
  - `ExifPrivacyShield.astro`: In-browser metadata inspection and stripping shield.
  - `CompressionControls.astro`: CRF slider, target MB, output format matrix, and resolution selectors.
  - `DevCliPowerBar.astro`: WebCode-inspired Pro CLI developer terminal power bar with dynamic command generation.
  - `ConsoleDrawer.astro`: Realtime STDOUT terminal drawer and telemetry monitors.
  - `PwaInstallPill.astro`: Native PWA install prompt handler with offline status beacon.
  - `AdSenseContainer.astro`: Zero-CLS reserved monetization container (`min-h-[90px]`, `min-h-[250px]`).
  - `Header.astro`: Apex navigation bar, format presets, and Vault (count) toggle pill.
- `src/engine/`:
  - `pdf-engine.ts`: In-browser PDF compression engine utilizing PDF-Lib and PDF.js with image raster downsampling.
  - `opfs-vault.ts`: Sovereign Origin Private File System (OPFS) and IndexedDB persistence engine.
  - `batch-queue.ts`: `BatchQueueSupervisor` managing queued jobs, concurrency pump, and telemetry.
  - `batch-worker-runner.ts`: Isolated Web Worker spawner for video/audio/image pipelines.
- `src/types/`:
  - `vault.ts`: `VaultMetadata` and `StorageQuotaInfo` interfaces.
  - `batch.ts`: `BatchItem`, `BatchProcessOptions`, `BatchSummary`, and `BatchItemStatus`.
  - `worker-messages.ts`: Web Worker message schemas (progress, done, error, trimStart, trimEnd).
  - `mp4box.d.ts` & `libheif-js.d.ts`: Ambient TypeScript declarations.
- `src/utils/`:
  - `gif-palette.ts`: Two-pass FFmpeg palette generation (`palettegen` / `paletteuse`) and reverse GIF-to-MP4 converter.
  - `audio-processor.ts`: Client-side DSP audio processor, peak extraction, loudness normalization, and cosine envelope fader.
  - `audio-context-manager.ts`: AudioContext lifecycle management (create, suspend, close) and memory safety.
  - `audio-player.ts`: HTMLMediaElement and AudioBuffer playback controller with auto-cleanup.
  - `audio-studio-controller.ts`: Interactive waveform scrubber math, selection duration, and handle clamp logic.
  - `wav-encoder.ts`: Ultra-fast Float32Array to 16-bit PCM RIFF WAV audio binary encoder.
  - `exif-stripper.ts`: In-memory binary EXIF/GPS/IPTC stripper for JPEG and PNG.
  - `video-trimmer.ts`: Dual-handle visual scrubber controller and time sync.
  - `timecode.ts`: High-precision video timecode parser and formatter (MM:SS.S).
  - `cli-generator.ts`: Dynamic FFmpeg CLI command builder and parser.
  - `zip-streamer.ts`: Streaming in-browser ZIP bundle creation and download with `fflate`.
  - `batch-ui-helper.ts`: Item row HTML generator, status pills, and category icons.
  - `media-detection.ts`: Media category detection and synthetic audio waveform generator.
  - `worker-bridge.ts`: Single-job worker bridge and blob downloader.
  - `audio-synthesizer.ts`: Pure Web Audio API tone synthesis and Vibration API haptics.
- `src/data/`:
  - `i18n-dictionary.ts`: Complete multilingual translations (EN, ES, PT, DE, FR, HI) with programmatic SEO generators.
- `src/workers/`:
  - `video-worker.ts`: WebCodecs fast-path + FFmpeg WASM fallback for video/audio transcoding.
  - `image-worker.ts`: MozJPEG, OxiPNG, WebP, AVIF, and HEIC image compression.
  - `webcodecs-engine.ts`: Hardware-accelerated VideoEncoder/VideoDecoder pipeline.
  - `ffmpeg-engine.ts`: Multi-threaded FFmpeg.wasm pipeline with two-pass GIF generator and `-ss`/`-to` trimming.
- `src/pages/`:
  - `index.astro`: Main sovereign studio orchestration view.
  - `[lang]/index.astro`: Localized multilingual studio entrypoints.
  - `convert/[from]-to-[to].astro` & `[lang]/convert/[from]-to-[to].astro`: Matrix SEO conversion routes.
  - `compress/[format].astro` & `[lang]/compress/[format].astro`: Format-specific landing pages.
  - `for/[platform].astro` & `[lang]/for/[platform].astro`: Platform optimization pages (Discord, WhatsApp, Email, Twitter).

---

## 3. Entrypoints & Event Communication

### Custom Events Flow
- `compress:file-loaded`: Dispatched when a single media file is loaded into the dropzone.
- `compress:open-trimmer`: Dispatched to open the precision video trimmer modal.
- `compress:trim-applied`: Dispatched with `{ startTime, endTime, duration }` to apply in/out cut points.
- `compress:exif-shield-toggled`: Dispatched when metadata privacy shield is enabled/disabled.
- `compress:custom-cli-flags`: Dispatched when developer customizes FFmpeg CLI parameters.
- `compress:param-changed`: Dispatched when CRF, format, resolution, or target MB changes.
- `compress:start-job`: Dispatched by `CompressionControls` or `BatchQueueDrawer` with encoding parameters.
- `compress:batch-updated`: Dispatched whenever items in the queue change state or progress.
- `compress:batch-complete`: Dispatched when all queued items finish processing.
- `compress:gif-options-changed`: Dispatched when GIF FPS, dither algorithm, or output width changes.
- `compress:open-audio-studio`: Dispatched to open the visual DSP audio mastering modal.
- `compress:audio-applied`: Dispatched with `{ startTime, endTime, duration, audioBitrate, normalize, fadeIn, fadeOut, processedBlob }`.
- `compress:toggle-vault`: Dispatched by Header Vault pill to toggle HistoryVaultDrawer.
- `compress:vault-updated`: Dispatched when items are saved, deleted, or cleared from OPFS.
- `compress:toast`: Dispatched to render sleek HUD notifications.

---

## 4. Active Feature Roadmap

- [x] Multi-format single file compression (WebCodecs + FFmpeg WASM + JSquash).
- [x] Multi-file batch queue supervisor with 2-worker concurrency.
- [x] In-browser streaming ZIP bundling with `fflate` (`compress-xicae-bundle.zip`).
- [x] High-density OLED `BatchQueueDrawer` UI with status pills and dynamic pulse.
- [x] Automated test suite verifying worker math, exif stripper, and zip streaming.
- [x] Client-side video trimmer modal with dual-handle visual scrubber, preview, and -ss/-to FFmpeg support.
- [x] In-browser EXIF & Geolocation Privacy Shield stripping GPS, serials, and camera tags.
- [x] WebCode-inspired DevCliPowerBar with dynamic FFmpeg generator, quick presets, and live CLI editing.
- [x] 100% sovereign OPFS Vault persistence and IndexedDB indexing with quota tracking.
- [x] Standalone offline PWA capability with Service Worker caching and WASM offline persistence.
- [x] Zero-CLS AdSense monetization container with reserved placeholders and verified ads.txt.
- [x] Two-pass palettegen GIF optimization (Bayer / Floyd-Steinberg) and reverse GIF-to-MP4 converter.
- [x] Sovereign Web Audio DSP Mastering Studio with interactive waveform scrubber and peak normalization.
- [x] In-browser PDF compression engine with image downsampling and quality presets.
- [x] Programmatic internationalization SEO matrix (ES, PT, DE, FR, HI) with sitemap generation.
- [x] Core Web Vitals (CWV: CLS=0.00, INP<100ms, LCP<1s) and bidirectional hreflang verification across all 265 pages.
- [x] Zero cold-start lazy WASM loading (dynamic import of 32MB FFmpeg & JSquash codecs only on demand).
- [x] V8 memory hygiene: immediate VideoFrame closure, URL.revokeObjectURL lifecycle, and AudioContext suspension.
- [x] Defensive edge-case invariants (0-byte rejection, extreme aspect ratios, missing audio streams, target size alerts, quota overflow).
- [x] Titanium Studio Instrument design system: slate-titanium palette, Plus Jakarta Sans/Inter/JetBrains Mono typography, frosted glass Header with format quick-tabs, telemetry pill, and sovereign WASM core diode.
- [x] Interactive Three.js 3D background logo: Icosahedron wireframe with glowing Octahedron core, ambient particles, parallax mouse/touch tracking, and low-power tab pause.
- [x] Outlined navigation topbar with instant live search (`⌘K` / `/` shortcuts), clean typographic branding, and format quick links.

