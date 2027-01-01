// image-studio-ui.ts - UI event bindings and DOM state renderers with Material 3 styling
import { formatBytes } from './media-detection';
import type { ImageStudioOptions, ImageStudioResult } from './image-studio-compressor';

const PILL_ACTIVE_CLASSES = ['active', 'bg-rose-500/20', 'text-rose-100', 'border-rose-500', 'shadow-[0_0_12px_rgba(244,63,94,0.3)]'];
const PILL_INACTIVE_CLASSES = ['bg-white/[0.03]', 'text-rose-200/60', 'border-rose-500/15'];

export function bindModeTabs(onAutoOptimize: () => void): void {
  const tabs = document.querySelectorAll('.studio-mode-tab');
  const panelAuto = document.getElementById('panel-auto');
  const panelBasic = document.getElementById('panel-basic');
  const panelAdv = document.getElementById('panel-advanced');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.getAttribute('data-mode');
      tabs.forEach((t) => {
        t.classList.remove('bg-gradient-to-r', 'from-[#10B981]', 'to-[#f43f5e]', 'text-white', 'shadow-[0_2px_12px_rgba(244,63,94,0.35)]', 'active');
        t.classList.add('text-rose-200/60');
      });
      tab.classList.add('bg-gradient-to-r', 'from-[#10B981]', 'to-[#f43f5e]', 'text-white', 'shadow-[0_2px_12px_rgba(244,63,94,0.35)]', 'active');
      tab.classList.remove('text-rose-200/60');

      panelAuto?.classList.toggle('hidden', mode !== 'auto');
      panelBasic?.classList.toggle('hidden', mode !== 'basic');
      panelAdv?.classList.toggle('hidden', mode !== 'advanced');
    });
  });

  document.getElementById('btn-auto-optimize')?.addEventListener('click', onAutoOptimize);
}

export function bindBasicControls(options: ImageStudioOptions, onCompress: () => void): void {
  const basicSlider = document.getElementById('basic-quality-slider') as HTMLInputElement | null;
  const basicVal = document.getElementById('basic-quality-val');
  basicSlider?.addEventListener('input', () => {
    options.quality = parseInt(basicSlider.value, 10);
    if (basicVal) basicVal.textContent = `${options.quality}%`;
  });

  const targetPills = document.querySelectorAll('.target-size-btn');
  const customContainer = document.getElementById('custom-size-container');
  const customInput = document.getElementById('custom-size-kb') as HTMLInputElement | null;
  const targetLabel = document.getElementById('basic-target-size-label');

  targetPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      targetPills.forEach((p) => {
        p.classList.remove(...PILL_ACTIVE_CLASSES);
        p.classList.add(...PILL_INACTIVE_CLASSES);
      });
      btn.classList.add(...PILL_ACTIVE_CLASSES);
      btn.classList.remove(...PILL_INACTIVE_CLASSES);

      const val = btn.getAttribute('data-target-bytes');
      if (val === 'custom') {
        customContainer?.classList.remove('hidden');
        customContainer?.classList.add('flex');
        options.targetMaxBytes = (parseInt(customInput?.value || '0', 10) || 500) * 1024;
        if (targetLabel) targetLabel.textContent = `Custom (${Math.round(options.targetMaxBytes / 1024)} KB)`;
      } else {
        customContainer?.classList.add('hidden');
        customContainer?.classList.remove('flex');
        const bytes = parseInt(val || '0', 10);
        options.targetMaxBytes = bytes > 0 ? bytes : null;
        if (targetLabel) targetLabel.textContent = bytes > 0 ? formatBytes(bytes) : 'No Cap';
      }
    });
  });

  customInput?.addEventListener('input', () => {
    const kb = parseInt(customInput.value, 10);
    if (kb > 0) {
      options.targetMaxBytes = kb * 1024;
      if (targetLabel) targetLabel.textContent = `${kb} KB`;
    }
  });

  document.getElementById('btn-basic-compress')?.addEventListener('click', onCompress);
}

export function bindAdvancedControls(options: ImageStudioOptions, onCompress: () => void): void {
  const advFormatPills = document.querySelectorAll('.adv-format-btn');
  const advFormatDesc = document.getElementById('adv-format-desc');
  advFormatPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      advFormatPills.forEach((p) => {
        p.classList.remove(...PILL_ACTIVE_CLASSES);
        p.classList.add(...PILL_INACTIVE_CLASSES);
      });
      btn.classList.add(...PILL_ACTIVE_CLASSES);
      btn.classList.remove(...PILL_INACTIVE_CLASSES);

      options.format = (btn.getAttribute('data-format') || 'webp') as any;
      if (advFormatDesc) advFormatDesc.textContent = `${options.format.toUpperCase()} selected`;
    });
  });

  const advDimPills = document.querySelectorAll('.adv-dim-btn');
  advDimPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      advDimPills.forEach((p) => {
        p.classList.remove(...PILL_ACTIVE_CLASSES);
        p.classList.add(...PILL_INACTIVE_CLASSES);
      });
      btn.classList.add(...PILL_ACTIVE_CLASSES);
      btn.classList.remove(...PILL_INACTIVE_CLASSES);

      const dim = parseInt(btn.getAttribute('data-dim') || '0', 10);
      options.maxDimension = dim > 0 ? dim : null;
    });
  });

  const stripExifCheck = document.getElementById('adv-strip-exif') as HTMLInputElement | null;
  stripExifCheck?.addEventListener('change', () => {
    options.stripExif = stripExifCheck.checked;
  });

  const losslessCheck = document.getElementById('adv-lossless') as HTMLInputElement | null;
  losslessCheck?.addEventListener('change', () => {
    options.isLossless = losslessCheck.checked;
  });

  document.getElementById('btn-advanced-compress')?.addEventListener('click', onCompress);
}

export function renderResultMetrics(result: ImageStudioResult): void {
  const resultRedBadge = document.getElementById('result-reduction-badge');
  const resultOrigSize = document.getElementById('result-original-size');
  const resultCompSize = document.getElementById('result-compressed-size');
  const resultDims = document.getElementById('result-dims-badge');
  const downloadLabel = document.getElementById('btn-download-label');

  if (resultRedBadge) {
    resultRedBadge.textContent = `-${result.savedPercent}% Smaller`;
  }
  if (resultOrigSize) resultOrigSize.textContent = formatBytes(result.originalSize);
  if (resultCompSize) resultCompSize.textContent = formatBytes(result.compressedSize);
  if (resultDims) resultDims.textContent = `(${result.width} × ${result.height} px)`;
  if (downloadLabel) {
    downloadLabel.textContent = `Download ${result.format.toUpperCase()} (${formatBytes(result.compressedSize)})`;
  }
}
