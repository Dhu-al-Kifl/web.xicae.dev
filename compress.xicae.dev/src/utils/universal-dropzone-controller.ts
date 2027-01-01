// universal-dropzone-controller.ts - Titanium Dropzone Controller
import { SoundSynthesizer } from './audio-synthesizer';
import { formatBytes, detectCategory } from './media-detection';
import { setupDragAndDrop, setupPasteListener } from './dropzone-helpers';
import { batchQueue } from '../engine/batch-queue';
import { saveActiveSessionFile, getActiveSessionFile, clearActiveSessionFile, detectRedirectTarget } from './session-handoff';

export function initUniversalDropzone(): void {
  const dropzone = document.getElementById('universal-dropzone');
  const fileInput = document.getElementById('media-file-input') as HTMLInputElement | null;
  const browseBtn = document.getElementById('browse-files-btn');
  const emptyState = document.getElementById('dropzone-empty-state');
  const loadedState = document.getElementById('dropzone-loaded-state');
  const skeletonState = document.getElementById('dropzone-loading-skeleton');
  const errorState = document.getElementById('dropzone-error-state');
  const errorMsg = document.getElementById('dropzone-error-message');
  const errorResetBtn = document.getElementById('dropzone-error-reset-btn');

  const formatBadge = document.getElementById('file-format-badge');
  const sizeBadge = document.getElementById('file-size-badge');
  const nameLabel = document.getElementById('file-name-label');
  const categoryIcon = document.getElementById('file-category-icon');
  const replaceBtn = document.getElementById('replace-file-btn');
  const removeBtn = document.getElementById('remove-file-btn');
  const openTrimmerBtn = document.getElementById('open-trimmer-btn');

  let currentBlobUrl: string | null = null;
  let activePreset: string | null = null;

  const isLaunchpad =
    dropzone?.getAttribute('data-launchpad') === 'true' ||
    window.location.pathname === '/' ||
    window.location.pathname === '/index.html' ||
    /^\/(es|pt|de|fr|hi)\/?$/.test(window.location.pathname);

  function showError(message?: string): void {
    emptyState?.classList.add('hidden');
    skeletonState?.classList.add('hidden');
    loadedState?.classList.add('hidden');
    errorState?.classList.remove('hidden');
    if (errorMsg && message) errorMsg.textContent = message;
    SoundSynthesizer.playError();
    SoundSynthesizer.triggerHaptic('error');
  }

  function collapseToStatusBar(file: File, category: string, ext: string): void {
    if (nameLabel) nameLabel.textContent = file.name;
    if (sizeBadge) sizeBadge.textContent = formatBytes(file.size);

    if (categoryIcon) {
      if (category === 'video') categoryIcon.textContent = '🎬';
      else if (category === 'image') categoryIcon.textContent = '🖼️';
      else if (category === 'pdf') categoryIcon.textContent = '📄';
      else if (category === 'audio') categoryIcon.textContent = '🎵';
      else categoryIcon.textContent = '📦';
    }

    if (formatBadge) {
      formatBadge.textContent = `${category.toUpperCase()} • ${ext}`;
      const colorClass = category === 'video'
        ? 'bg-[#10B981]/15 text-[#ffffff] border-[#10B981]/30'
        : (category === 'audio'
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          : (category === 'pdf'
            ? 'bg-[#10B981]/15 text-[#ffffff] border-[#10B981]/30'
            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'));
      formatBadge.className = `px-2 py-0.5 rounded-lg text-[10px] font-mono font-medium tracking-wider uppercase border ${colorClass}`;
    }

    if (category === 'video') {
      openTrimmerBtn?.classList.remove('hidden');
    } else {
      openTrimmerBtn?.classList.add('hidden');
    }

    // Morph dropzone into compact status bar
    dropzone?.classList.remove('border-dashed', 'p-6', 'sm:p-10', 'hover:border-[#10B981]/40');
    dropzone?.classList.add('p-3', 'sm:p-4', 'border-solid', 'border-rose-500/20', 'bg-[#09090b]/90');

    emptyState?.classList.add('hidden');
    errorState?.classList.add('hidden');
    skeletonState?.classList.add('hidden');
    loadedState?.classList.remove('hidden');
  }

  function handleFile(file: File): void {
    if (currentBlobUrl) {
      URL.revokeObjectURL(currentBlobUrl);
      currentBlobUrl = null;
    }

    if (!file || file.size === 0) {
      showError('The selected file is empty (0 bytes). Please choose a valid media file.');
      return;
    }

    emptyState?.classList.add('hidden');
    errorState?.classList.add('hidden');
    loadedState?.classList.add('hidden');
    skeletonState?.classList.remove('hidden');

    try {
      currentBlobUrl = URL.createObjectURL(file);
      const category = detectCategory(file);
      const ext = (file.name.split('.').pop() || 'FILE').toUpperCase();

      collapseToStatusBar(file, category, ext);

      SoundSynthesizer.playPop();
      SoundSynthesizer.triggerHaptic('light');

      window.dispatchEvent(new CustomEvent('compress:file-loaded', {
        detail: { file, category, ext: ext.toLowerCase(), size: file.size, name: file.name, url: currentBlobUrl },
        bubbles: true
      }));
    } catch {
      showError('Failed to initialize local file reader.');
    }
  }

  function handleMultipleFiles(files: File[]): void {
    batchQueue.addFiles(files);
    handleFile(files[0]);
    if (nameLabel) nameLabel.textContent = `${files.length} Files Selected for Batch Processing`;
    if (formatBadge) {
      formatBadge.textContent = `BATCH // ${files.length} FILES`;
      formatBadge.className = 'px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase bg-[#10B981]/20 text-[#ffffff] border border-[#10B981]/40';
    }
    const totalBytes = files.reduce((acc, f) => acc + f.size, 0);
    if (sizeBadge) sizeBadge.textContent = `TOTAL ${formatBytes(totalBytes)}`;

    const batchDrawer = document.getElementById('batch-queue-drawer');
    if (batchDrawer) {
      batchDrawer.classList.remove('hidden');
      batchDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function resetFile(): void {
    if (currentBlobUrl) {
      URL.revokeObjectURL(currentBlobUrl);
      currentBlobUrl = null;
    }
    if (fileInput) fileInput.value = '';
    batchQueue.clearQueue();
    openTrimmerBtn?.classList.add('hidden');
    clearActiveSessionFile();

    // Restore expanded dropzone styling
    dropzone?.classList.remove('p-3', 'sm:p-4', 'border-solid', 'border-rose-500/20', 'bg-[#09090b]/90');
    dropzone?.classList.add('border-dashed', 'p-6', 'sm:p-10', 'hover:border-[#10B981]/40');

    loadedState?.classList.add('hidden');
    skeletonState?.classList.add('hidden');
    errorState?.classList.add('hidden');
    emptyState?.classList.remove('hidden');

    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');

    window.dispatchEvent(new CustomEvent('compress:file-removed', { bubbles: true }));
  }

  // Quick Preset Handlers
  const quickPresets = document.querySelectorAll<HTMLButtonElement>('.quick-preset-pill');
  quickPresets.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const preset = btn.getAttribute('data-preset');
      activePreset = preset;
      SoundSynthesizer.playPop();
      SoundSynthesizer.triggerHaptic('light');

      if (preset === 'discord') {
        if (fileInput) fileInput.accept = 'video/*,.mp4,.mov,.mkv,.webm';
        window.dispatchEvent(new CustomEvent('compress:preset-selected', {
          detail: { format: 'mp4', targetMb: 25, crf: 22 },
          bubbles: true
        }));
      } else if (preset === 'pdf') {
        if (fileInput) fileInput.accept = 'application/pdf,.pdf';
        window.dispatchEvent(new CustomEvent('compress:preset-selected', {
          detail: { format: 'pdf', dpi: 150 },
          bubbles: true
        }));
      } else if (preset === 'heic') {
        if (fileInput) fileInput.accept = '.heic,.heif,image/*';
        window.dispatchEvent(new CustomEvent('compress:preset-selected', {
          detail: { format: 'jpg', quality: 85 },
          bubbles: true
        }));
      } else if (preset === 'webp') {
        if (fileInput) fileInput.accept = 'image/*,.png,.jpg,.jpeg,.webp';
        window.dispatchEvent(new CustomEvent('compress:preset-selected', {
          detail: { format: 'webp', crf: 16 },
          bubbles: true
        }));
      }
      fileInput?.click();
    });
  });

  openTrimmerBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('compress:open-trimmer', { bubbles: true }));
  });

  browseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (fileInput) fileInput.accept = 'video/*,audio/*,image/*,.heic,.heif,.mkv,.mov,.avi,.flac,.opus,.avif,.webp,.pdf,application/pdf';
    fileInput?.click();
  });

  replaceBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (fileInput) fileInput.accept = 'video/*,audio/*,image/*,.heic,.heif,.mkv,.mov,.avi,.flac,.opus,.avif,.webp,.pdf,application/pdf';
    fileInput?.click();
  });

  removeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetFile();
  });

  errorResetBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetFile();
  });

  dropzone?.addEventListener('click', () => {
    if (loadedState?.classList.contains('hidden') && errorState?.classList.contains('hidden')) {
      if (fileInput) fileInput.accept = 'video/*,audio/*,image/*,.heic,.heif,.mkv,.mov,.avi,.flac,.opus,.avif,.webp,.pdf,application/pdf';
      fileInput?.click();
    }
  });

  const onFilesSelected = async (files: File[]) => {
    if (!files || files.length === 0) return;

    if (files.length === 1 && files[0].size === 0) {
      showError('File is empty (0 bytes). Please select a valid media file.');
      return;
    }

    if (isLaunchpad && files.length === 1) {
      const file = files[0];
      emptyState?.classList.add('hidden');
      skeletonState?.classList.remove('hidden');
      SoundSynthesizer.playPop();
      SoundSynthesizer.triggerHaptic('light');

      await saveActiveSessionFile(file);
      const langMatch = window.location.pathname.match(/^\/(es|pt|de|fr|hi)(\/|$)/);
      const currentLang = langMatch ? langMatch[1] : '';

      const targetRoute =
        activePreset === 'discord'
          ? (currentLang ? `/${currentLang}/for/discord-video-compressor` : '/for/discord-video-compressor')
          : detectRedirectTarget(file, currentLang);
      window.location.href = targetRoute;
      return;
    }

    if (files.length === 1) {
      handleFile(files[0]);
      batchQueue.addFiles(files);
    } else {
      handleMultipleFiles(files);
    }
  };

  fileInput?.addEventListener('change', () => {
    if (fileInput.files) onFilesSelected(Array.from(fileInput.files));
  });

  window.addEventListener('compress:file-error', ((e: CustomEvent) => {
    showError(e.detail?.message || 'File error encountered.');
  }) as EventListener);

  setupDragAndDrop(dropzone, onFilesSelected);
  setupPasteListener(onFilesSelected);

  // Read active session handoff file on destination routes
  if (!isLaunchpad) {
    getActiveSessionFile().then((handoffFile) => {
      if (handoffFile) {
        onFilesSelected([handoffFile]);
      }
    });
  }
}
