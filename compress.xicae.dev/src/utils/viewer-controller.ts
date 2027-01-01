import { SoundSynthesizer } from './audio-synthesizer';

export function formatTimeSec(s: number): string {
  if (!Number.isFinite(s) || s < 0) return '00:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

export interface ViewerDOMElements {
  section: HTMLElement | null;
  viewport: HTMLElement | null;
  divider: HTMLElement | null;
  resetBtn: HTMLButtonElement | null;
  zoomBtn: HTMLButtonElement | null;
  zoomLabel: HTMLElement | null;
  imgBox: HTMLElement | null;
  imgBefore: HTMLImageElement | null;
  imgAfter: HTMLImageElement | null;
  imgBeforeWrapper: HTMLElement | null;
  videoBox: HTMLElement | null;
  videoBefore: HTMLVideoElement | null;
  videoAfter: HTMLVideoElement | null;
  videoBeforeWrapper: HTMLElement | null;
  videoPlayBtn: HTMLButtonElement | null;
  videoPlayIcon: HTMLElement | null;
  videoPlayText: HTMLElement | null;
  videoScrubber: HTMLElement | null;
  videoSeekSlider: HTMLInputElement | null;
  videoCurrentTime: HTMLElement | null;
  videoDurationEl: HTMLElement | null;
}

export function initViewerController(els: ViewerDOMElements): void {
  let currentCategory = 'unknown';
  let originalUrl: string | null = null;
  let compressedUrl: string | null = null;
  let isDragging = false;
  let isZoomed = false;

  function updateSplitPosition(pct: number) {
    const clamped = Math.max(0, Math.min(100, pct));
    if (els.divider) els.divider.style.left = `${clamped}%`;
    const clip = `polygon(0 0, ${clamped}% 0, ${clamped}% 100%, 0 100%)`;
    if (els.imgBeforeWrapper) els.imgBeforeWrapper.style.clipPath = clip;
    if (els.videoBeforeWrapper) els.videoBeforeWrapper.style.clipPath = clip;
  }

  function handlePointerMove(clientX: number) {
    if (!els.viewport) return;
    const rect = els.viewport.getBoundingClientRect();
    const x = clientX - rect.left;
    updateSplitPosition((x / rect.width) * 100);
  }

  els.viewport?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    els.viewport?.setPointerCapture(e.pointerId);
    handlePointerMove(e.clientX);
    SoundSynthesizer.triggerHaptic('light');
  });

  els.viewport?.addEventListener('pointermove', (e) => {
    if (isDragging) handlePointerMove(e.clientX);
  });

  const endDrag = (e: PointerEvent) => {
    if (isDragging) {
      isDragging = false;
      try { els.viewport?.releasePointerCapture(e.pointerId); } catch {}
    }
  };
  els.viewport?.addEventListener('pointerup', endDrag);
  els.viewport?.addEventListener('pointercancel', endDrag);

  els.resetBtn?.addEventListener('click', () => {
    updateSplitPosition(50);
    SoundSynthesizer.playPop();
  });

  els.zoomBtn?.addEventListener('click', () => {
    isZoomed = !isZoomed;
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');

    [els.imgBefore, els.imgAfter, els.videoBefore, els.videoAfter].forEach((el) => {
      if (!el) return;
      el.classList.toggle('scale-175', isZoomed);
      el.classList.toggle('scale-100', !isZoomed);
    });

    if (els.zoomLabel) els.zoomLabel.textContent = isZoomed ? '2X ZOOM' : '1X ZOOM';
  });

  els.videoPlayBtn?.addEventListener('click', () => {
    if (!els.videoBefore || !els.videoAfter) return;
    if (els.videoBefore.paused) {
      els.videoBefore.play();
      els.videoAfter.play();
      if (els.videoPlayIcon) els.videoPlayIcon.textContent = '⏸';
      if (els.videoPlayText) els.videoPlayText.textContent = 'PAUSE';
    } else {
      els.videoBefore.pause();
      els.videoAfter.pause();
      if (els.videoPlayIcon) els.videoPlayIcon.textContent = '▶';
      if (els.videoPlayText) els.videoPlayText.textContent = 'PLAY';
    }
    SoundSynthesizer.playPop();
  });

  els.videoBefore?.addEventListener('timeupdate', () => {
    if (!els.videoBefore || !els.videoAfter) return;
    if (Math.abs(els.videoAfter.currentTime - els.videoBefore.currentTime) > 0.05) {
      els.videoAfter.currentTime = els.videoBefore.currentTime;
    }
    if (els.videoCurrentTime) els.videoCurrentTime.textContent = formatTimeSec(els.videoBefore.currentTime);
    if (els.videoSeekSlider && Number.isFinite(els.videoBefore.duration)) {
      els.videoSeekSlider.value = ((els.videoBefore.currentTime / els.videoBefore.duration) * 100).toString();
    }
  });

  els.videoBefore?.addEventListener('loadedmetadata', () => {
    if (els.videoDurationEl && els.videoBefore && Number.isFinite(els.videoBefore.duration)) {
      els.videoDurationEl.textContent = formatTimeSec(els.videoBefore.duration);
    }
  });

  els.videoSeekSlider?.addEventListener('input', () => {
    if (!els.videoBefore || !els.videoAfter || !els.videoSeekSlider || !Number.isFinite(els.videoBefore.duration)) return;
    const target = (parseFloat(els.videoSeekSlider.value) / 100) * els.videoBefore.duration;
    els.videoBefore.currentTime = target;
    els.videoAfter.currentTime = target;
  });

  window.addEventListener('compress:file-loaded', ((e: CustomEvent) => {
    currentCategory = e.detail?.category || 'unknown';
    originalUrl = e.detail?.url || null;
  }) as EventListener);

  window.addEventListener('compress:job-complete', ((e: CustomEvent) => {
    const data = e.detail;
    if (!data?.blob || !originalUrl) return;

    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    compressedUrl = URL.createObjectURL(data.blob);
    updateSplitPosition(50);

    if (currentCategory === 'image') {
      if (els.imgBefore) els.imgBefore.src = originalUrl;
      if (els.imgAfter) els.imgAfter.src = compressedUrl;
      els.imgBox?.classList.remove('hidden');
      els.videoBox?.classList.add('hidden');
      els.videoPlayBtn?.classList.add('hidden');
      els.videoPlayBtn?.classList.remove('flex');
      els.videoScrubber?.classList.add('hidden');
      els.videoScrubber?.classList.remove('flex');
    } else if (currentCategory === 'video') {
      if (els.videoBefore) els.videoBefore.src = originalUrl;
      if (els.videoAfter) els.videoAfter.src = compressedUrl;
      els.videoBox?.classList.remove('hidden');
      els.imgBox?.classList.add('hidden');
      els.videoPlayBtn?.classList.remove('hidden');
      els.videoPlayBtn?.classList.add('flex');
      els.videoScrubber?.classList.remove('hidden');
      els.videoScrubber?.classList.add('flex');
    } else {
      els.section?.classList.add('hidden');
      els.section?.classList.remove('flex');
      return;
    }

    els.section?.classList.remove('hidden');
    els.section?.classList.add('flex');
  }) as EventListener);

  window.addEventListener('compress:file-removed', () => {
    if (compressedUrl) {
      URL.revokeObjectURL(compressedUrl);
      compressedUrl = null;
    }
    if (els.videoBefore) { els.videoBefore.src = ''; els.videoBefore.load(); }
    if (els.videoAfter) { els.videoAfter.src = ''; els.videoAfter.load(); }
    if (els.imgBefore) { els.imgBefore.src = ''; }
    if (els.imgAfter) { els.imgAfter.src = ''; }
    els.section?.classList.add('hidden');
    els.section?.classList.remove('flex');
  });

  window.addEventListener('compress:start-job', () => {
    if (compressedUrl) {
      URL.revokeObjectURL(compressedUrl);
      compressedUrl = null;
    }
    if (els.videoAfter) { els.videoAfter.src = ''; els.videoAfter.load(); }
    if (els.imgAfter) { els.imgAfter.src = ''; }
    els.section?.classList.add('hidden');
    els.section?.classList.remove('flex');
  });
}
