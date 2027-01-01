/**
 * batch-drawer-controller.ts - Controller for Batch Queue Drawer & Images-to-PDF
 * Modularized to maintain strict adherence to < 300 Lines Rule.
 */

import { batchQueue } from '../engine/batch-queue';
import type { BatchItem, BatchSummary } from '../types/batch';
import { downloadZipBundle, triggerDownload } from './zip-streamer';
import { formatBytes } from './media-detection';
import { SoundSynthesizer } from './audio-synthesizer';
import { renderQueueItemHtml } from './batch-ui-helper';
import { convertImagesToPdf } from '../engine/pdf-image-tools';
import { saveToVault } from '../engine/opfs-vault';

export function initBatchDrawer(): void {
  const drawer = document.getElementById('batch-queue-drawer');
  const fileCountLabel = document.getElementById('batch-file-count');
  const overallPctLabel = document.getElementById('batch-overall-pct');
  const overallBar = document.getElementById('batch-overall-bar');
  const itemsContainer = document.getElementById('batch-items-container');
  const statsOrigLabel = document.getElementById('batch-stats-orig');
  const statsCompLabel = document.getElementById('batch-stats-comp');
  const statsSavedLabel = document.getElementById('batch-stats-saved');
  const clearBtn = document.getElementById('batch-clear-btn');
  const processBtn = document.getElementById('batch-process-btn');
  const processText = document.getElementById('batch-process-btn-text');
  const spinner = document.getElementById('batch-spinner');
  const downloadZipBtn = document.getElementById('batch-download-zip-btn') as HTMLButtonElement | null;
  const imagesToPdfBtn = document.getElementById('batch-images-to-pdf-btn') as HTMLButtonElement | null;
  const beaconDot = document.getElementById('batch-beacon-dot');
  const collapseBtn = document.getElementById('batch-collapse-toggle-btn');
  const collapseIcon = document.getElementById('batch-collapse-icon');
  const collapseText = document.getElementById('batch-collapse-text');

  let isCollapsed = false;

  function updateQueueUI(items: BatchItem[], summary: BatchSummary, isProcessing: boolean) {
    if (!drawer) return;

    if (items.length === 0) {
      drawer.classList.add('hidden');
      return;
    }

    drawer.classList.remove('hidden');

    if (fileCountLabel) fileCountLabel.textContent = `(${summary.total} files)`;
    if (overallPctLabel) overallPctLabel.textContent = `${summary.overallProgress}%`;
    if (overallBar) overallBar.style.width = `${summary.overallProgress}%`;

    if (statsOrigLabel) statsOrigLabel.textContent = formatBytes(summary.totalOriginalBytes);
    if (statsCompLabel) statsCompLabel.textContent = formatBytes(summary.totalCompressedBytes);

    if (statsSavedLabel) {
      if (summary.totalSavedPercent > 0) {
        statsSavedLabel.textContent = `SAVED ${summary.totalSavedPercent}%`;
        statsSavedLabel.classList.remove('hidden');
      } else {
        statsSavedLabel.classList.add('hidden');
      }
    }

    if (beaconDot) {
      beaconDot.className = isProcessing
        ? 'w-2.5 h-2.5 rounded-full bg-[#f43f5e] animate-ping'
        : (summary.done === summary.total && summary.total > 0
          ? 'w-2.5 h-2.5 rounded-full bg-[#48bb78]'
          : 'w-2.5 h-2.5 rounded-full bg-[#f43f5e]');
    }

    if (isProcessing) {
      spinner?.classList.remove('hidden');
      if (processText) processText.textContent = 'PROCESSING...';
      processBtn?.classList.add('animate-pulse');
    } else {
      spinner?.classList.add('hidden');
      if (processText) processText.textContent = summary.done === summary.total && summary.total > 0 ? 'RE-PROCESS ALL' : 'PROCESS ALL';
      processBtn?.classList.remove('animate-pulse');
    }

    if (downloadZipBtn) {
      downloadZipBtn.disabled = summary.done === 0;
    }

    // Show Images to PDF option if 2 or more images in queue
    const imageItems = items.filter((it) => it.category === 'image');
    if (imagesToPdfBtn) {
      if (imageItems.length >= 2) {
        imagesToPdfBtn.classList.remove('hidden');
        imagesToPdfBtn.textContent = `📄 Combine ${imageItems.length} Images to PDF`;
      } else {
        imagesToPdfBtn.classList.add('hidden');
      }
    }

    if (itemsContainer) {
      itemsContainer.innerHTML = items.map((it) => renderQueueItemHtml(it)).join('');

      itemsContainer.querySelectorAll<HTMLButtonElement>('.batch-remove-item-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-remove-id');
          if (id) {
            batchQueue.removeFile(id);
            SoundSynthesizer.playPop();
          }
        });
      });
    }
  }

  imagesToPdfBtn?.addEventListener('click', async () => {
    const imageItems = batchQueue.getItems().filter((it) => it.category === 'image');
    if (imageItems.length < 2) return;

    SoundSynthesizer.playPop();
    const origText = imagesToPdfBtn.textContent;
    imagesToPdfBtn.disabled = true;
    imagesToPdfBtn.textContent = 'Compiling PDF...';

    try {
      const imgPayloads = await Promise.all(
        imageItems.map(async (it) => ({
          data: await it.file.arrayBuffer(),
          name: it.file.name,
          type: it.file.type
        }))
      );

      const pdfBlob = await convertImagesToPdf(imgPayloads, 'Combined Photos');
      triggerDownload(pdfBlob, 'combined_photos.pdf');

      await saveToVault(pdfBlob, {
        fileName: 'combined_photos.pdf',
        format: 'pdf',
        originalSize: imageItems.reduce((acc, i) => acc + i.originalSize, 0),
        compressedSize: pdfBlob.size
      }).catch(() => {});

      SoundSynthesizer.playSuccess();
      SoundSynthesizer.triggerHaptic('success');
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: { message: `Combined ${imageItems.length} images into PDF!`, type: 'success' },
          bubbles: true
        })
      );
    } catch (err: any) {
      SoundSynthesizer.playError();
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: { message: `PDF compilation failed: ${err.message}`, type: 'error' },
          bubbles: true
        })
      );
    } finally {
      imagesToPdfBtn.disabled = false;
      imagesToPdfBtn.textContent = origText;
    }
  });

  processBtn?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    SoundSynthesizer.triggerHaptic('light');
    batchQueue.startProcessing();
  });

  downloadZipBtn?.addEventListener('click', async () => {
    const successful = batchQueue
      .getItems()
      .filter((it) => it.status === 'done' && it.outputBlob)
      .map((it) => ({
        name: it.outputFileName || it.file.name,
        blob: it.outputBlob!
      }));

    if (successful.length === 0) return;

    SoundSynthesizer.playPop();
    const origText = downloadZipBtn.innerHTML;
    downloadZipBtn.innerHTML = `<span>STREAMING ZIP...</span>`;
    downloadZipBtn.disabled = true;

    try {
      await downloadZipBundle(successful, 'compress-xicae-bundle.zip');
      SoundSynthesizer.playSuccess();
      SoundSynthesizer.triggerHaptic('success');
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: { message: `Downloaded ${successful.length} files as ZIP bundle.`, type: 'success' },
          bubbles: true
        })
      );
    } catch (err: any) {
      window.dispatchEvent(
        new CustomEvent('compress:toast', {
          detail: { message: `ZIP creation failed: ${err.message}`, type: 'error' },
          bubbles: true
        })
      );
    } finally {
      downloadZipBtn.innerHTML = origText;
      downloadZipBtn.disabled = false;
    }
  });

  clearBtn?.addEventListener('click', () => {
    SoundSynthesizer.playPop();
    batchQueue.clearQueue();
  });

  collapseBtn?.addEventListener('click', () => {
    isCollapsed = !isCollapsed;
    if (itemsContainer && collapseIcon && collapseText) {
      itemsContainer.classList.toggle('hidden', isCollapsed);
      collapseIcon.textContent = isCollapsed ? '▲' : '▼';
      collapseText.textContent = isCollapsed ? 'EXPAND' : 'COLLAPSE';
    }
    SoundSynthesizer.playPop();
  });

  window.addEventListener('compress:start-job', ((e: CustomEvent) => {
    const items = batchQueue.getItems();
    if (items.length > 0) {
      batchQueue.startProcessing(e.detail);
    }
  }) as EventListener);

  window.addEventListener('compress:batch-updated', ((e: CustomEvent) => {
    const { items, summary, isProcessing } = e.detail || {};
    if (items && summary) {
      updateQueueUI(items, summary, !!isProcessing);
    }
  }) as EventListener);

  window.addEventListener('compress:batch-complete', (() => {
    SoundSynthesizer.playSuccess();
    SoundSynthesizer.triggerHaptic('success');
    window.dispatchEvent(
      new CustomEvent('compress:toast', {
        detail: { message: `Batch queue completed successfully!`, type: 'success' },
        bubbles: true
      })
    );
  }) as EventListener);
}
