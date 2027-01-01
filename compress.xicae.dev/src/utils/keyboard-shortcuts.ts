/**
 * keyboard-shortcuts.ts - Power-User Hotkey Controller
 * Enables intuitive keyboard interaction without conflicting with native inputs.
 */

export function initKeyboardShortcuts(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    const isTyping =
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    // 1. Escape: Close any open modal or drawer
    if (e.key === 'Escape') {
      const trimmerModal = document.getElementById('video-trimmer-modal');
      if (trimmerModal && !trimmerModal.classList.contains('hidden')) {
        const cancelBtn = document.getElementById('cancel-trim-btn') || document.getElementById('close-trimmer-btn');
        cancelBtn?.click();
        return;
      }

      const vaultPanel = document.getElementById('vault-drawer-panel');
      if (vaultPanel && !vaultPanel.classList.contains('translate-x-full')) {
        const vaultClose = document.getElementById('vault-drawer-close-btn');
        vaultClose?.click();
        return;
      }
    }

    // Don't intercept shortcut combos if user is typing text
    if (isTyping) return;

    const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
    const modKey = isMac ? e.metaKey : e.ctrlKey;

    // 2. Cmd/Ctrl + O: Open file picker
    if (modKey && (e.key === 'o' || e.key === 'O')) {
      e.preventDefault();
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement | null;
      fileInput?.click();
      return;
    }

    // 3. Cmd/Ctrl + Enter: Process Active Task or Batch Queue
    if (modKey && e.key === 'Enter') {
      e.preventDefault();
      const batchBtn = document.getElementById('batch-process-btn') as HTMLButtonElement | null;
      const batchDrawer = document.getElementById('batch-queue-drawer');
      if (batchDrawer && !batchDrawer.classList.contains('hidden') && batchBtn && !batchBtn.disabled) {
        batchBtn.click();
        return;
      }

      const actionButtons = [
        document.getElementById('compress-btn'),
        document.getElementById('compress-image-btn'),
        document.getElementById('audio-compress-btn'),
        document.getElementById('pdf-compress-btn')
      ];

      for (const btn of actionButtons) {
        if (btn && !btn.classList.contains('hidden') && !(btn as HTMLButtonElement).disabled) {
          (btn as HTMLButtonElement).click();
          break;
        }
      }
      return;
    }

    // 4. Space: Play/Pause active video or audio preview
    if (e.key === ' ' || e.code === 'Space') {
      const activeVideo = document.querySelector('video:not([hidden])') as HTMLVideoElement | null;
      if (activeVideo && activeVideo.offsetParent !== null) {
        e.preventDefault();
        if (activeVideo.paused) {
          activeVideo.play().catch(() => {});
        } else {
          activeVideo.pause();
        }
        return;
      }

      const playAudioBtn = document.getElementById('audio-playhead-btn') as HTMLButtonElement | null;
      if (playAudioBtn && playAudioBtn.offsetParent !== null) {
        e.preventDefault();
        playAudioBtn.click();
        return;
      }
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}
