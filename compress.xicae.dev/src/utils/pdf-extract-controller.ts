/**
 * pdf-extract-controller.ts - Controller for PDF Page-to-Image Extraction
 * Enables 1-click conversion of PDF pages to high-res JPG images.
 */

import { convertPdfToImages } from '../engine/pdf-image-tools';
import { triggerDownload, downloadZipBundle } from './zip-streamer';
import { SoundSynthesizer } from './audio-synthesizer';
import { saveToVault } from '../engine/opfs-vault';

export function initPdfExtractController(): void {
  const extractBtn = document.getElementById('pdf-extract-images-btn') as HTMLButtonElement | null;
  if (!extractBtn) return;

  let activeFile: File | null = null;

  window.addEventListener('compress:file-loaded', ((e: CustomEvent) => {
    const file = e.detail?.file;
    if (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) {
      activeFile = file;
    }
  }) as EventListener);

  window.addEventListener('compress:file-removed', () => {
    activeFile = null;
  });

  extractBtn.addEventListener('click', async () => {
    if (!activeFile) {
      const fileInput = document.getElementById('media-file-input') as HTMLInputElement | null;
      fileInput?.click();
      return;
    }

    const origText = extractBtn.innerHTML;
    extractBtn.disabled = true;
    extractBtn.innerHTML = `
      <svg class="w-3.5 h-3.5 animate-spin text-white" viewBox="0 0 24 24" fill="none">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
      </svg>
      <span>Rendering Pages...</span>
    `;

    SoundSynthesizer.playPop();

    try {
      const baseName = activeFile.name.replace(/\.[^/.]+$/, '');
      const results = await convertPdfToImages(activeFile, baseName, {
        dpi: 150,
        format: 'jpg',
        quality: 85
      });

      if (results.length === 1) {
        triggerDownload(results[0].blob, results[0].fileName);
      } else {
        await downloadZipBundle(
          results.map((r) => ({ name: r.fileName, blob: r.blob })),
          `${baseName}_pages_jpg.zip`
        );
      }

      for (const res of results.slice(0, 3)) {
        await saveToVault(res.blob, {
          fileName: res.fileName,
          format: 'jpg',
          originalSize: activeFile.size,
          compressedSize: res.blob.size
        }).catch(() => {});
      }

      SoundSynthesizer.playSuccess();
      SoundSynthesizer.triggerHaptic('success');
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: {
            message: `Extracted ${results.length} page(s) to JPG successfully!`,
            type: 'success'
          },
          bubbles: true
        })
      );
    } catch (err: any) {
      SoundSynthesizer.playError();
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: {
            message: `PDF page extraction failed: ${err?.message || 'Rendering error'}`,
            type: 'error'
          },
          bubbles: true
        })
      );
    } finally {
      extractBtn.disabled = false;
      extractBtn.innerHTML = origText;
    }
  });
}
