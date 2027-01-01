/**
 * Spatial Transition Engine — WebCode IDE
 * Milestone 2 Sci-Fi Block/Pixel Dissolve Transition (GSAP + Hardware Grid).
 * Zero-freeze safety: BFCache auto-reset, popstate listener, 360ms fallback timer.
 * Strictly < 125 lines.
 */

import { playTransitionFeedback } from './transition/transitionAudio';
import { triggerCameraRecoil, resetCameraRecoil } from './transition/cameraRecoil';
import {
  calculateGridDimensions,
  getGridCoordinates,
  createPixelGrid,
  removePixelGrid,
} from './transition/blockDissolve';
import { animateGridExit, animateGridEntry, killGridAnimations } from './transition/transitionTimeline';
import { setupLinkInterceptor } from './transition/linkInterceptor';

const META_KEY = 'webcode_transition_meta';
const FALLBACK_TIMEOUT_MS = 360;

export class SpatialTransitionEngine {
  private static instance: SpatialTransitionEngine | null = null;
  private isTransitioning = false;
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;
  private activeBlocks: HTMLElement[] = [];

  static init(): SpatialTransitionEngine {
    if (!this.instance) {
      this.instance = new SpatialTransitionEngine();
      this.instance.setup();
    }
    return this.instance;
  }

  private setup(): void {
    setupLinkInterceptor((url, x, y) => this.executeTransition(url, x, y));
    window.addEventListener('pageshow', (e: PageTransitionEvent) => { if (e.persisted) this.resetState(); });
    window.addEventListener('popstate', () => this.resetState());
    this.handlePageEntry();
  }

  private executeTransition(targetUrl: string, x: number, y: number): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    // Phase 1: Pure Web Audio click + 8ms haptic pulse + 50ms camera recoil
    playTransitionFeedback();
    triggerCameraRecoil();

    const { cols, rows } = calculateGridDimensions();
    const { originCol, originRow } = getGridCoordinates(x, y, cols, rows);

    try {
      sessionStorage.setItem(META_KEY, JSON.stringify({ cols, rows, originCol, originRow, ts: Date.now() }));
    } catch {}

    // Hard fallback safety gate: navigation guaranteed within 360ms
    this.fallbackTimer = setTimeout(() => { window.location.href = targetUrl; }, FALLBACK_TIMEOUT_MS);

    // Phase 2: Fullscreen pixel wave outward from click origin (60-240ms)
    const { blocks } = createPixelGrid(cols, rows, false);
    this.activeBlocks = blocks;

    animateGridExit({
      blocks, cols, rows, originCol, originRow,
      onComplete: () => {
        if (this.fallbackTimer) clearTimeout(this.fallbackTimer);
        window.location.href = targetUrl;
      },
    });
  }

  private handlePageEntry(): void {
    let meta: any = null;
    try {
      const stored = sessionStorage.getItem(META_KEY);
      if (stored) {
        meta = JSON.parse(stored);
        sessionStorage.removeItem(META_KEY);
      }
    } catch {}

    if (!meta || Date.now() - meta.ts > 4000) return;

    // Phase 3: Arrival reverse settle dissolves blocks out over 150ms
    const { cols, rows, originCol, originRow } = meta;
    const { blocks } = createPixelGrid(cols, rows, true);
    this.activeBlocks = blocks;

    animateGridEntry({
      blocks, cols, rows, originCol, originRow,
      onComplete: () => {
        removePixelGrid();
        this.activeBlocks = [];
      },
    });
  }

  private resetState(): void {
    this.isTransitioning = false;
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    killGridAnimations(this.activeBlocks);
    this.activeBlocks = [];
    removePixelGrid();
    resetCameraRecoil();
  }
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SpatialTransitionEngine.init());
  } else {
    SpatialTransitionEngine.init();
  }
  document.addEventListener('astro:page-load', () => SpatialTransitionEngine.init());
}
