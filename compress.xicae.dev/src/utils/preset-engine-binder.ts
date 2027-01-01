/**
 * preset-engine-binder.ts
 * Binds static page preset parameters directly to the live compression engine.
 */

export function initPresetEngineBinding() {
  const meta = document.getElementById('preset-target-meta');
  if (!meta) return;

  const targetBytes = meta.dataset.targetBytes ? parseInt(meta.dataset.targetBytes, 10) : null;
  const targetFormat = meta.dataset.outputFormat || '';
  const targetWidth = meta.dataset.targetWidth ? parseInt(meta.dataset.targetWidth, 10) : null;
  const targetHeight = meta.dataset.targetHeight ? parseInt(meta.dataset.targetHeight, 10) : null;

  // Format label helper
  const sizeLabel = targetBytes
    ? targetBytes >= 1048576
      ? `${(targetBytes / (1024 * 1024)).toFixed(0)}MB`
      : `${(targetBytes / 1024).toFixed(0)}KB`
    : null;

  // Enhance dropzone empty state if available
  const dropzoneSub = document.querySelector('#universal-dropzone p');
  if (dropzoneSub && sizeLabel) {
    const badge = document.createElement('span');
    badge.className = 'inline-block mt-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30';
    badge.textContent = `Target Preset Active: ${sizeLabel} (${targetFormat.toUpperCase()})`;
    dropzoneSub.parentNode?.insertBefore(badge, dropzoneSub.nextSibling);
  }

  // Hook into file drop event to auto-apply target parameters
  window.addEventListener('compress:file-loaded', (e: Event) => {
    const custom = e as CustomEvent;
    if (!custom.detail) return;

    // Dispatch target limit event to compression controls
    if (targetBytes) {
      window.dispatchEvent(new CustomEvent('compress:set-target-size', {
        detail: { targetBytes, targetWidth, targetHeight, targetFormat }
      }));
    }
  });
}

// Auto-run if window is defined
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPresetEngineBinding);
  } else {
    initPresetEngineBinding();
  }
}
