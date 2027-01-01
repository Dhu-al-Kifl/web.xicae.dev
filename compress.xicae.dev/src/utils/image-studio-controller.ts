// image-studio-controller.ts - Orchestration supervisor for dedicated Image Studio
import { formatBytes, detectCategory } from './media-detection';
import { getActiveSessionFile, clearActiveSessionFile, saveActiveSessionFile, detectRedirectTarget } from './session-handoff';
import { compressStudioImage, type ImageStudioOptions, type ImageStudioResult } from './image-studio-compressor';
import { saveToVault } from '../engine/opfs-vault';
import { isHeic, decodeHeic } from '../workers/heic-decoder';
import { initComparisonSlider } from './image-slider-controller';
import { bindModeTabs, bindBasicControls, bindAdvancedControls, renderResultMetrics } from './image-studio-ui';

export function initImageStudio(): void {
  const root = document.getElementById('image-studio-root');
  if (!root) return;

  const dropzoneContainer = document.getElementById('studio-dropzone-container');
  const workspace = document.getElementById('studio-workspace');
  const fileInput = document.getElementById('image-file-input') as HTMLInputElement | null;
  const dropzone = document.getElementById('image-studio-dropzone');
  const changeBtn = document.getElementById('btn-change-image');

  const fileNameEl = document.getElementById('studio-file-name');
  const fileSizeEl = document.getElementById('studio-file-size');
  const fileDimsEl = document.getElementById('studio-file-dims');
  const fileExtEl = document.getElementById('studio-file-ext');
  const thumbPreview = document.getElementById('studio-thumb-preview') as HTMLImageElement | null;
  const thumbFallback = document.getElementById('studio-thumb-fallback');

  const imgBefore = document.getElementById('studio-img-before') as HTMLImageElement | null;
  const imgAfter = document.getElementById('studio-img-after') as HTMLImageElement | null;
  const downloadBtn = document.getElementById('btn-download-image');

  const progressWrap = document.getElementById('studio-progress-wrap');
  const progressStage = document.getElementById('studio-progress-stage');
  const progressPct = document.getElementById('studio-progress-pct');
  const progressBar = document.getElementById('studio-progress-bar');

  // State
  let currentFile: File | null = null;
  let originalUrl: string | null = null;
  let compressedResult: ImageStudioResult | null = null;

  const options: ImageStudioOptions = {
    format: 'webp',
    quality: 80,
    targetMaxBytes: null,
    stripExif: true,
    maxDimension: null,
    isLossless: false
  };

  // Initialize Comparison Split Slider
  const slider = initComparisonSlider({
    compFrame: document.getElementById('studio-comparison-frame'),
    dividerLine: document.getElementById('studio-divider-line'),
    beforeWrapper: document.getElementById('studio-before-wrapper'),
    imgBefore,
    imgAfter,
    resetBtn: document.getElementById('slider-reset-btn'),
    zoomBtn: document.getElementById('slider-zoom-btn'),
    zoomLabel: document.getElementById('slider-zoom-label')
  });

  async function runCompression() {
    if (!currentFile) return;

    progressWrap?.classList.remove('hidden');
    if (downloadBtn) (downloadBtn as HTMLButtonElement).disabled = true;

    try {
      const result = await compressStudioImage(currentFile, options, (pct, stage) => {
        if (progressPct) progressPct.textContent = `${pct}%`;
        if (progressStage) progressStage.textContent = stage;
        if (progressBar) progressBar.style.width = `${pct}%`;
      });

      compressedResult = result;
      if (imgAfter) imgAfter.src = result.url;

      renderResultMetrics(result);

      // Save to OPFS vault
      saveToVault(result.blob, {
        fileName: result.fileName,
        format: result.format,
        originalSize: result.originalSize,
        compressedSize: result.compressedSize
      }).catch(() => {});
    } catch (err: any) {
      if (progressStage) progressStage.textContent = err.message || 'Compression error';
    } finally {
      if (downloadBtn) (downloadBtn as HTMLButtonElement).disabled = false;
      setTimeout(() => progressWrap?.classList.add('hidden'), 1200);
    }
  }

  async function loadFile(file: File) {
    if (!file || file.size === 0) return;

    // Cross-media handoff: If uploaded file is not an image (e.g. video, audio, PDF)
    const category = detectCategory(file);
    if (category !== 'image') {
      const currentPath = window.location.pathname;
      const pathSegments = currentPath.split('/').filter(Boolean);
      const isLangPrefix = pathSegments.length > 0 && ['es', 'fr', 'de', 'pt', 'ja', 'it', 'ko', 'zh', 'ar'].includes(pathSegments[0]);
      const currentLang = isLangPrefix ? pathSegments[0] : '';
      const targetUrl = detectRedirectTarget(file, currentLang);
      try {
        await saveActiveSessionFile(file);
        window.location.href = targetUrl;
        return;
      } catch (err) {
        console.error('Failed to hand off media from Image Studio:', err);
      }
    }

    if (originalUrl) URL.revokeObjectURL(originalUrl);

    currentFile = file;
    const ext = (file.name.split('.').pop() || 'JPG').toUpperCase();

    if (fileNameEl) fileNameEl.textContent = file.name;
    if (fileSizeEl) fileSizeEl.textContent = formatBytes(file.size);
    if (fileExtEl) fileExtEl.textContent = ext;

    // Handle HEIC vs Standard image preview
    const buffer = await file.arrayBuffer();
    if (isHeic(file.name, file.type, buffer)) {
      try {
        const decoded = await decodeHeic(buffer);
        const canvas = document.createElement('canvas');
        canvas.width = decoded.width;
        canvas.height = decoded.height;
        const ctx = canvas.getContext('2d')!;
        ctx.putImageData(decoded, 0, 0);
        originalUrl = canvas.toDataURL();
      } catch {
        originalUrl = URL.createObjectURL(file);
      }
    } else {
      originalUrl = URL.createObjectURL(file);
    }

    if (thumbPreview) {
      thumbPreview.src = originalUrl;
      thumbPreview.classList.remove('hidden');
      thumbFallback?.classList.add('hidden');
    }
    if (imgBefore) imgBefore.src = originalUrl;

    const img = new Image();
    img.onload = () => {
      if (fileDimsEl) fileDimsEl.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
    };
    img.src = originalUrl;

    dropzoneContainer?.classList.add('hidden');
    workspace?.classList.remove('hidden');
    document.getElementById('studio-header-strip')?.classList.remove('hidden');
    document.getElementById('studio-comparison-wrap')?.classList.remove('hidden');
    document.getElementById('studio-result-wrap')?.classList.remove('hidden');

    slider.reset();
    runCompression();
  }

  const handleCompressTrigger = () => {
    if (!currentFile) {
      fileInput?.click();
      return;
    }
    runCompression();
  };

  // Bind controls
  bindModeTabs(() => {
    options.format = 'webp';
    options.quality = 80;
    options.targetMaxBytes = null;
    options.stripExif = true;
    options.maxDimension = null;
    options.isLossless = false;
    handleCompressTrigger();
  });

  bindBasicControls(options, handleCompressTrigger);
  bindAdvancedControls(options, handleCompressTrigger);

  // Setup Dropzone & File Input
  dropzone?.addEventListener('click', () => fileInput?.click());
  changeBtn?.addEventListener('click', () => {
    clearActiveSessionFile();
    fileInput?.click();
  });

  fileInput?.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      loadFile(fileInput.files[0]);
    }
  });

  dropzone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('border-[#10B981]', 'bg-[#09090b]');
  });

  dropzone?.addEventListener('dragleave', () => {
    dropzone.classList.remove('border-[#10B981]', 'bg-[#09090b]');
  });

  dropzone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('border-[#10B981]', 'bg-[#09090b]');
    if (e.dataTransfer && e.dataTransfer.files[0]) {
      loadFile(e.dataTransfer.files[0]);
    }
  });

  // Support drag & drop onto the image studio workspace anytime
  root?.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  root?.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      loadFile(e.dataTransfer.files[0]);
    }
  });

  // Setup Download
  downloadBtn?.addEventListener('click', () => {
    if (!compressedResult) return;
    const a = document.createElement('a');
    a.href = compressedResult.url;
    a.download = compressedResult.fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => document.body.removeChild(a), 100);
  });

  // Check for active session file from IndexedDB on mount
  getActiveSessionFile().then((sessionFile) => {
    if (
      sessionFile &&
      (sessionFile.type.startsWith('image/') ||
        /\.(jpg|jpeg|png|webp|avif|heic|heif)$/i.test(sessionFile.name))
    ) {
      loadFile(sessionFile);
    }
  });
}
