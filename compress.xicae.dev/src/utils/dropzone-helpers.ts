export function setupDragAndDrop(
  element: HTMLElement | null,
  onFiles: (files: File[]) => void
): void {
  if (!element) return;

  ['dragenter', 'dragover'].forEach((ev) => {
    element.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      element.classList.add('border-[#f43f5e]', 'bg-[#f43f5e]/10', 'shadow-[0_0_30px_rgba(244,63,94,0.25)]');
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    element.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      element.classList.remove('border-[#f43f5e]', 'bg-[#f43f5e]/10', 'shadow-[0_0_30px_rgba(244,63,94,0.25)]');
    });
  });

  element.addEventListener('drop', (e) => {
    const transfer = (e as DragEvent).dataTransfer;
    if (!transfer?.files || transfer.files.length === 0) return;
    onFiles(Array.from(transfer.files));
  });
}

export function setupPasteListener(onFiles: (files: File[]) => void): () => void {
  const handler = (e: ClipboardEvent) => {
    // Avoid capturing paste if the user is typing into an input field or textarea
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || (active as HTMLElement).isContentEditable)) {
      return;
    }

    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].kind === 'file') {
        const file = items[i].getAsFile();
        if (file) {
          // If nameless clipboard screenshot, name with timestamp
          const name = file.name === 'image.png' || !file.name
            ? `screenshot_${new Date().toISOString().replace(/[:.]/g, '-')}.png`
            : file.name;
          files.push(new File([file], name, { type: file.type || 'image/png' }));
        }
      }
    }
    if (files.length > 0) {
      window.dispatchEvent(new CustomEvent('compress:toast', {
        detail: { message: `Pasted ${files.length} file(s) from clipboard`, type: 'info' }
      }));
      onFiles(files);
    }
  };

  window.addEventListener('paste', handler);
  return () => window.removeEventListener('paste', handler);
}
