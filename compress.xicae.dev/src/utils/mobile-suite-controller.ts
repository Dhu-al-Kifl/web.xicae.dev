// mobile-suite-controller.ts - Controller logic for MobileThumbSuite
import { SoundSynthesizer } from './audio-synthesizer';
import { formatBytes } from './media-detection';
import { formatCrfLabel } from './mobile-suite-helper';

export function initMobileThumbSuite(): void {
  const curtain = document.getElementById('mobile-split-curtain');
  const divider = document.getElementById('mobile-drag-divider');
  const bench = document.getElementById('mobile-optical-bench');
  const fileInput = document.getElementById('mobile-file-input') as HTMLInputElement | null;
  const chooseTrigger = document.getElementById('mobile-choose-trigger');
  const filenameLabel = document.getElementById('mobile-stage-filename');
  const crfSlider = document.getElementById('mobile-crf-slider') as HTMLInputElement | null;
  const crfTitle = document.getElementById('mobile-crf-title');
  const dialMb = document.getElementById('mobile-dial-mb');
  const dialRatio = document.getElementById('mobile-dial-ratio');
  const stageTarget = document.getElementById('mobile-target-size');
  const btnTargetSize = document.getElementById('mobile-btn-target-size');
  const saveTrigger = document.getElementById('mobile-save-trigger');
  const batchDrawerBtn = document.getElementById('mobile-batch-drawer-btn');

  let isDragging = false;
  let currentFile: File | null = null;

  const updateSplit = (clientX: number) => {
    if (!bench || !curtain || !divider) return;
    const parent = bench.getBoundingClientRect();
    let percentage = ((clientX - parent.left) / parent.width) * 100;
    percentage = Math.max(10, Math.min(90, percentage));
    curtain.style.width = percentage + '%';
    divider.style.left = percentage + '%';
  };

  divider?.addEventListener('pointerdown', (e) => {
    isDragging = true;
    divider.setPointerCapture(e.pointerId);
  });

  divider?.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    updateSplit(e.clientX);
  });

  const stopDrag = (e: PointerEvent) => {
    if (isDragging) {
      isDragging = false;
      try { divider?.releasePointerCapture(e.pointerId); } catch (_) {}
    }
  };
  divider?.addEventListener('pointerup', stopDrag);
  divider?.addEventListener('pointercancel', stopDrag);

  // File injection trigger
  chooseTrigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput?.click();
  });

  fileInput?.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      currentFile = fileInput.files[0];
      if (filenameLabel) filenameLabel.textContent = currentFile.name;
      const origSizeEl = document.getElementById('mobile-orig-size');
      if (origSizeEl) origSizeEl.textContent = formatBytes(currentFile.size);

      // Proxy to dropzone / global file loader
      window.dispatchEvent(new CustomEvent('compress:file-loaded', {
        detail: {
          file: currentFile,
          name: currentFile.name,
          size: currentFile.size,
          category: 'video',
          url: URL.createObjectURL(currentFile)
        },
        bubbles: true
      }));
    }
  });

  // Slider change
  crfSlider?.addEventListener('input', () => {
    const crf = parseInt(crfSlider.value, 10);
    const info = formatCrfLabel(crf);
    if (crfTitle) crfTitle.textContent = info.title;
    if (dialRatio) dialRatio.textContent = info.ratioStr;

    const baseBytes = currentFile ? currentFile.size : 52428800;
    const factor = Math.pow(2, (23 - crf) / 6) * 0.3;
    const est = Math.round(baseBytes * Math.max(0.08, Math.min(0.9, factor)));
    const formatted = formatBytes(est);

    if (dialMb) dialMb.textContent = formatted;
    if (stageTarget) stageTarget.textContent = formatted;
    if (btnTargetSize) btnTargetSize.textContent = formatted;

    window.dispatchEvent(new CustomEvent('compress:param-changed', {
      detail: { crf, format: 'mp4', resolution: 'original' },
      bubbles: true
    }));
  });

  // Save trigger
  saveTrigger?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    const mainStartBtn = document.getElementById('start-compression-btn') as HTMLButtonElement | null;
    if (mainStartBtn && !mainStartBtn.disabled) {
      mainStartBtn.click();
    } else {
      window.dispatchEvent(new CustomEvent('compress:start-job', {
        detail: { crf: parseInt(crfSlider?.value || '24', 10), format: 'mp4', resolution: 'original' },
        bubbles: true
      }));
    }
  });

  batchDrawerBtn?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    window.dispatchEvent(new CustomEvent('compress:toggle-batch-drawer', { bubbles: true }));
  });
}
