/**
 * pdf-image-tools.ts - PDF to Images & Images to PDF Converter
 * Conversion powered by pdfjs-dist and pdf-lib.
 */

import { PDFDocument } from 'pdf-lib';

export interface PageImageResult {
  pageNumber: number;
  blob: Blob;
  fileName: string;
  width: number;
  height: number;
}

export interface PdfToImageOptions {
  dpi?: number;
  format?: 'jpg' | 'png';
  quality?: number;
  onProgress?: (current: number, total: number) => void;
}

/**
 * Converts each page of a PDF document into an individual JPEG or PNG image.
 */
export async function convertPdfToImages(
  pdfBuffer: ArrayBuffer | Uint8Array,
  baseFileName: string = 'document',
  options: PdfToImageOptions = {}
): Promise<PageImageResult[]> {
  const bytes = pdfBuffer instanceof Uint8Array ? pdfBuffer : new Uint8Array(pdfBuffer);
  if (!bytes || bytes.byteLength === 0) {
    throw new Error('Cannot convert empty PDF (0 bytes).');
  }

  const dpi = options.dpi || 150;
  const format = options.format || 'jpg';
  const quality = Math.max(0.1, Math.min(1.0, (options.quality ?? 85) / 100));
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';

  const pdfjs = await import('pdfjs-dist');
  if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
  }

  const loadingTask = pdfjs.getDocument({ data: bytes.slice(0) });
  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const results: PageImageResult[] = [];

  try {
    for (let i = 1; i <= numPages; i++) {
      const page = await pdfDoc.getPage(i);
      const scale = dpi / 72;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not create 2D canvas context');

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport } as any).promise;

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error(`Failed to render page ${i} to image`));
          },
          mimeType,
          quality
        );
      });

      // Cleanup canvas memory immediately
      canvas.width = 0;
      canvas.height = 0;

      const cleanBase = baseFileName.replace(/\.[^/.]+$/, '');
      results.push({
        pageNumber: i,
        blob,
        fileName: `${cleanBase}_page_${i}.${ext}`,
        width: Math.floor(viewport.width),
        height: Math.floor(viewport.height)
      });

      options.onProgress?.(i, numPages);
    }
  } finally {
    try {
      await loadingTask.destroy();
    } catch {}
  }

  return results;
}

/**
 * Combines multiple image files into a single, optimized PDF document.
 */
export async function convertImagesToPdf(
  images: { data: ArrayBuffer | Uint8Array; name?: string; type?: string }[],
  title: string = 'Compiled Document'
): Promise<Blob> {
  if (!images || images.length === 0) {
    throw new Error('No images provided to compile into PDF.');
  }

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(title);
  pdfDoc.setProducer('compress.xicae.dev // PDF Studio');

  for (const img of images) {
    const rawBytes = img.data instanceof Uint8Array ? img.data : new Uint8Array(img.data);
    if (!rawBytes || rawBytes.byteLength === 0) continue;

    const lowerName = (img.name || '').toLowerCase();
    const mime = (img.type || '').toLowerCase();
    const isPng = lowerName.endsWith('.png') || mime.includes('png');

    let embeddedImage;
    if (isPng) {
      try {
        embeddedImage = await pdfDoc.embedPng(rawBytes);
      } catch {
        embeddedImage = await pdfDoc.embedJpg(rawBytes);
      }
    } else {
      try {
        embeddedImage = await pdfDoc.embedJpg(rawBytes);
      } catch {
        embeddedImage = await pdfDoc.embedPng(rawBytes);
      }
    }

    const { width, height } = embeddedImage;
    const page = pdfDoc.addPage([width, height]);
    page.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width,
      height
    });
  }

  if (pdfDoc.getPageCount() === 0) {
    throw new Error('None of the provided images could be decoded into the PDF.');
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  return new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
}
