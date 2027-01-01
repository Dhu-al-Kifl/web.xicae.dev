/**
 * pdf-studio-controller.ts - Logic and state calculations for Dedicated PDF Studio
 */
import { formatBytes } from './media-detection';
import { SoundSynthesizer } from './audio-synthesizer';
import { inspectPdf, type PdfInspectionResult } from './pdf-compressor';
import { getActiveSessionFile } from './session-store';

export type PdfMode = 'auto' | 'basic' | 'advanced';

export function clampDpi(dpi: number): number {
  if (!Number.isFinite(dpi)) return 150;
  return Math.max(36, Math.min(300, Math.round(dpi)));
}

export function getQualityForDpi(dpi: number): number {
  if (dpi <= 72) return 50;
  if (dpi <= 150) return 72;
  return 85;
}

export function calculatePdfSavings(
  inspection: PdfInspectionResult | null,
  dpi: number,
  isBw: boolean,
  isGray: boolean
): { estimatedBytes: number; formattedSize: string; savedPercent: number } {
  if (!inspection) {
    return { estimatedBytes: 0, formattedSize: 'Calculating...', savedPercent: 0 };
  }

  const pageCount = inspection.pageCount;
  const originalSize = inspection.originalSize;

  let basePerPage = 180 * 1024;
  if (dpi <= 72) basePerPage = 70 * 1024;
  else if (dpi <= 100) basePerPage = 110 * 1024;
  else if (dpi <= 150) basePerPage = 180 * 1024;
  else if (dpi <= 200) basePerPage = 320 * 1024;
  else basePerPage = Math.round(180 * 1024 * (dpi / 150) ** 1.5);

  if (isBw) {
    basePerPage = Math.round(basePerPage * 0.35);
  } else if (isGray) {
    basePerPage = Math.round(basePerPage * 0.65);
  }

  const estimatedBytes = Math.min(originalSize, Math.max(20 * 1024, pageCount * basePerPage));
  const savedPercent = Math.max(0, Math.round((1 - estimatedBytes / Math.max(1, originalSize)) * 100));

  return { estimatedBytes, formattedSize: formatBytes(estimatedBytes), savedPercent };
}

export function initPdfControls(): void {
  const container = document.getElementById('pdf-controls-strip');
  if (!container) return;

  const pageBadge = document.getElementById('pdf-page-count-badge');
  const estSize = document.getElementById('pdf-est-size-label');
  const estSavings = document.getElementById('pdf-est-savings-label');
  const startBtn = document.getElementById('start-pdf-btn') as HTMLButtonElement | null;
  const quickAutoBtn = document.getElementById('quick-auto-btn') as HTMLButtonElement | null;
  const startText = document.getElementById('start-pdf-text');
  const spinner = document.getElementById('pdf-spinner');
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('.pdf-tab-btn');
  const panels: Record<PdfMode, HTMLElement | null> = {
    auto: document.getElementById('pdf-panel-auto'),
    basic: document.getElementById('pdf-panel-basic'),
    advanced: document.getElementById('pdf-panel-advanced')
  };
  const presetBtns = document.querySelectorAll<HTMLButtonElement>('.pdf-preset-btn');
  const customDpiSlider = document.getElementById('pdf-custom-dpi-slider') as HTMLInputElement | null;
  const customDpiInput = document.getElementById('pdf-custom-dpi-input') as HTMLInputElement | null;
  const bwToggle = document.getElementById('pdf-scanned-bw-toggle') as HTMLInputElement | null;
  const stripMetaToggle = document.getElementById('pdf-strip-meta-toggle') as HTMLInputElement | null;

  let currentFile: File | null = null;
  let currentInspection: PdfInspectionResult | null = null;
  let currentDpi = 150;
  let currentQuality = 72;

  function refreshEstimates() {
    const isBw = Boolean(bwToggle?.checked);
    const { formattedSize, savedPercent } = calculatePdfSavings(currentInspection, currentDpi, isBw, false);
    if (estSize) estSize.textContent = currentInspection ? formattedSize : 'Select file to estimate';
    if (estSavings) estSavings.textContent = currentInspection ? `(~${savedPercent}% smaller)` : '(Estimated 60-80% smaller)';
  }

  function setMode(mode: PdfMode) {
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-mode') === mode;
      btn.className = match
        ? 'pdf-tab-btn min-h-[38px] flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-mono font-medium transition-all cursor-pointer bg-gradient-to-r from-[#10B981] to-[#f43f5e] text-white shadow-[0_2px_12px_rgba(244,63,94,0.35)]'
        : 'pdf-tab-btn min-h-[38px] flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-mono font-medium text-rose-200/60 hover:text-white transition-all cursor-pointer';
    });
    Object.entries(panels).forEach(([m, el]) => {
      if (el) el.classList.toggle('hidden', m !== mode);
    });
    if (mode === 'auto') {
      currentDpi = 150;
      currentQuality = 72;
    }
    refreshEstimates();
  }

  tabBtns.forEach((b) => b.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    setMode((b.getAttribute('data-mode') as PdfMode) || 'auto');
  }));

  presetBtns.forEach((btn) => btn.addEventListener('click', () => {
    presetBtns.forEach((b) => {
      b.classList.remove('bg-rose-500/20', 'border-rose-500', 'shadow-[0_0_14px_rgba(244,63,94,0.25)]');
      b.classList.add('bg-white/[0.03]', 'border-rose-500/15');
      const title = b.querySelector('span');
      if (title) title.className = 'text-xs font-mono font-bold text-white';
    });
    btn.classList.add('bg-rose-500/20', 'border-rose-500', 'shadow-[0_0_14px_rgba(244,63,94,0.25)]');
    btn.classList.remove('bg-white/[0.03]', 'border-rose-500/15');
    const title = btn.querySelector('span');
    if (title) title.className = 'text-xs font-mono font-bold text-rose-100';

    currentDpi = parseInt(btn.getAttribute('data-dpi') || '150', 10);
    currentQuality = parseInt(btn.getAttribute('data-quality') || '72', 10);
    SoundSynthesizer.playPop();
    refreshEstimates();
  }));

  const onDpiChange = (val: number) => {
    currentDpi = clampDpi(val);
    currentQuality = getQualityForDpi(currentDpi);
    if (customDpiSlider) customDpiSlider.value = String(currentDpi);
    if (customDpiInput) customDpiInput.value = String(currentDpi);
    refreshEstimates();
  };

  customDpiSlider?.addEventListener('input', (e) => onDpiChange(Number((e.target as HTMLInputElement).value)));
  customDpiInput?.addEventListener('input', (e) => onDpiChange(Number((e.target as HTMLInputElement).value)));
  customDpiInput?.addEventListener('change', (e) => onDpiChange(Number((e.target as HTMLInputElement).value)));
  bwToggle?.addEventListener('change', refreshEstimates);

  const triggerCompression = () => {
    if (!currentFile) {
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement | null;
      if (fileInput) fileInput.click();
      return;
    }
    if (startBtn?.disabled) return;
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    if (startBtn) startBtn.disabled = true;
    if (quickAutoBtn) quickAutoBtn.disabled = true;
    spinner?.classList.remove('hidden');
    if (startText) startText.textContent = 'Compressing...';

    window.dispatchEvent(new CustomEvent('compress:pdf-start', {
      detail: {
        file: currentFile,
        dpi: currentDpi,
        quality: currentQuality,
        grayscale: false,
        blackAndWhite: Boolean(bwToggle?.checked),
        stripMetadata: Boolean(stripMetaToggle?.checked)
      },
      bubbles: true
    }));
  };

  startBtn?.addEventListener('click', triggerCompression);
  quickAutoBtn?.addEventListener('click', () => {
    currentDpi = 150;
    currentQuality = 72;
    triggerCompression();
  });

  const loadPdf = async (file: File) => {
    currentFile = file;
    container.classList.remove('hidden');
    if (pageBadge) pageBadge.textContent = 'INSPECTING...';
    try {
      currentInspection = await inspectPdf(file);
      if (pageBadge) pageBadge.textContent = `${currentInspection.pageCount} ${currentInspection.pageCount === 1 ? 'PAGE' : 'PAGES'}`;
    } catch {
      if (pageBadge) pageBadge.textContent = '1 PAGE';
    }
    refreshEstimates();
  };

  window.addEventListener('compress:file-loaded', ((e: CustomEvent) => {
    const { file, category } = e.detail || {};
    if (category === 'pdf' && file) loadPdf(file);
  }) as EventListener);

  window.addEventListener('compress:file-removed', () => {
    currentFile = null;
    currentInspection = null;
    if (pageBadge) pageBadge.textContent = 'READY';
    refreshEstimates();
  });

  const progressCard = document.getElementById('pdf-progress-card');
  const progressStage = document.getElementById('pdf-progress-stage');
  const progressPct = document.getElementById('pdf-progress-pct');
  const progressBar = document.getElementById('pdf-progress-bar');
  const progressEta = document.getElementById('pdf-progress-eta');

  const errorBanner = document.getElementById('pdf-error-banner');
  const errorMsg = document.getElementById('pdf-error-msg');
  const errorRetryBtn = document.getElementById('pdf-error-retry-btn');

  const resetState = () => {
    if (startBtn) startBtn.disabled = false;
    if (quickAutoBtn) quickAutoBtn.disabled = false;
    spinner?.classList.add('hidden');
    if (startText) startText.textContent = 'Compress PDF';
  };

  window.addEventListener('compress:job-progress', ((e: CustomEvent) => {
    const { percent = 0, stage = 'Processing...', timeRemaining = '' } = e.detail || {};
    progressCard?.classList.remove('hidden');
    progressCard?.classList.add('flex');
    errorBanner?.classList.add('hidden');
    if (progressPct) progressPct.textContent = `${percent}%`;
    if (progressBar) progressBar.style.width = `${percent}%`;
    if (progressStage) progressStage.textContent = stage;
    if (progressEta) progressEta.textContent = timeRemaining || 'Processing...';
  }) as EventListener);

  window.addEventListener('compress:job-complete', (() => {
    progressCard?.classList.add('hidden');
    progressCard?.classList.remove('flex');
    errorBanner?.classList.add('hidden');
    resetState();
    SoundSynthesizer.playSuccess();
    SoundSynthesizer.triggerHaptic('success');
    window.dispatchEvent(new CustomEvent('compress:toast', {
      detail: { message: 'PDF compressed successfully!', type: 'success' },
      bubbles: true
    }));
  }) as EventListener);

  window.addEventListener('compress:job-error', ((e: CustomEvent) => {
    progressCard?.classList.add('hidden');
    progressCard?.classList.remove('flex');
    errorBanner?.classList.remove('hidden');
    const msg = e.detail?.error || 'PDF compression failed.';
    if (errorMsg) errorMsg.textContent = msg;
    resetState();
    SoundSynthesizer.playError();
    window.dispatchEvent(new CustomEvent('compress:toast', {
      detail: { message: msg, type: 'error' },
      bubbles: true
    }));
  }) as EventListener);

  errorRetryBtn?.addEventListener('click', () => {
    errorBanner?.classList.add('hidden');
    triggerCompression();
  });

  getActiveSessionFile().then((file) => {
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      loadPdf(file);
      window.dispatchEvent(new CustomEvent('compress:file-loaded', {
        detail: { file, category: 'pdf', ext: 'pdf', size: file.size, name: file.name },
        bubbles: true
      }));
    }
  });
}
