import { PDFDocument } from 'pdf-lib';

export interface PdfProgress {
  percent: number;
  pagesProcessed: number;
  totalPages: number;
}

export interface PdfCompressOptions {
  dpi?: number;
  quality?: number;
  grayscale?: boolean;
  blackAndWhite?: boolean;
  stripMetadata?: boolean;
  onProgress?: (progress: PdfProgress) => void;
}

export interface PdfCompressResult {
  blob: Blob;
  bytes: Uint8Array;
  totalPages: number;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
  dpi: number;
}

function getDefaultQualityForDpi(dpi: number): number {
  if (dpi <= 72) return 50; // Extreme compression (<100KB target)
  if (dpi <= 150) return 72; // Balanced web viewing
  return 85; // High-quality print
}

async function compressCanvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number,
  grayscale?: boolean,
  blackAndWhite?: boolean
): Promise<Uint8Array> {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (ctx) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (blackAndWhite) {
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const val = gray > 140 ? 255 : 0;
        d[i] = val;
        d[i + 1] = val;
        d[i + 2] = val;
      }
      ctx.putImageData(imageData, 0, 0);
    } else if (grayscale) {
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        const gray = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        d[i] = gray;
        d[i + 1] = gray;
        d[i + 2] = gray;
      }
      ctx.putImageData(imageData, 0, 0);
    }

    try {
      const { default: encode } = await import('@jsquash/jpeg/encode');
      const ab = await encode(imageData, { quality });
      return new Uint8Array(ab);
    } catch {
      // Fall back to native browser canvas JPEG compression
    }
  }

  return new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob(
      async (b) => {
        if (!b) return reject(new Error('Canvas export to JPEG failed'));
        const buf = await b.arrayBuffer();
        resolve(new Uint8Array(buf));
      },
      'image/jpeg',
      Math.max(0.1, Math.min(1, quality / 100))
    );
  });
}

export async function compressPdf(
  inputBuffer: ArrayBuffer | Uint8Array,
  options: PdfCompressOptions = {}
): Promise<PdfCompressResult> {
  const targetDpi = options.dpi || 150;
  const quality = options.quality ?? getDefaultQualityForDpi(targetDpi);
  const srcBytes = inputBuffer instanceof Uint8Array ? inputBuffer : new Uint8Array(inputBuffer);
  if (!srcBytes || srcBytes.byteLength === 0) {
    throw new Error('Cannot compress empty PDF: input buffer is 0 bytes.');
  }
  const originalSize = srcBytes.byteLength;

  let srcDoc: PDFDocument;
  try {
    srcDoc = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  } catch (err: any) {
    throw new Error(`Invalid or corrupted PDF file: ${err?.message || 'Failed to parse PDF binary header.'}`);
  }

  const totalPages = srcDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error('Invalid PDF: document contains 0 pages.');
  }

  // Headless / non-DOM environment fallback (e.g. Node.js unit tests)
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    options.onProgress?.({ percent: 100, pagesProcessed: totalPages, totalPages });
    const compressedBytes = await srcDoc.save({ useObjectStreams: true });
    const compSize = compressedBytes.byteLength;
    const savedPct = Math.max(0, Math.round((1 - compSize / Math.max(1, originalSize)) * 100));

    return {
      blob: new Blob([compressedBytes as BlobPart], { type: 'application/pdf' }),
      bytes: compressedBytes,
      totalPages,
      originalSize,
      compressedSize: compSize,
      savedPercent: savedPct,
      dpi: targetDpi
    };
  }

  // High-fidelity rasterization and downsampling
  try {
    const pdfjs = await import('pdfjs-dist');
    if (pdfjs.GlobalWorkerOptions && !pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs';
    }

    const loadingTask = pdfjs.getDocument({ data: srcBytes.slice(0) });
    const pdfjsDoc = await loadingTask.promise;
    const newDoc = await PDFDocument.create();

    try {
      for (let pageIdx = 1; pageIdx <= totalPages; pageIdx++) {
        const page = await pdfjsDoc.getPage(pageIdx);
        const scale = targetDpi / 72;
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Could not create 2D canvas context');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({ canvasContext: ctx, viewport } as any).promise;

        const jpegBytes = await compressCanvasToJpeg(canvas, quality, options.grayscale, options.blackAndWhite);
        const embeddedImage = await newDoc.embedJpg(jpegBytes);

        const srcPage = srcDoc.getPage(pageIdx - 1);
        const { width, height } = srcPage.getSize();
        const newPage = newDoc.addPage([width, height]);
        newPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width,
          height
        });

        // Cleanup canvas & pdf.js page memory immediately
        canvas.width = 0;
        canvas.height = 0;
        try { page.cleanup(); } catch {}

        options.onProgress?.({
          percent: Math.round((pageIdx / totalPages) * 100),
          pagesProcessed: pageIdx,
          totalPages
        });
      }

      if (!options.stripMetadata) {
        if (srcDoc.getTitle()) newDoc.setTitle(srcDoc.getTitle()!);
        if (srcDoc.getAuthor()) newDoc.setAuthor(srcDoc.getAuthor()!);
        if (srcDoc.getSubject()) newDoc.setSubject(srcDoc.getSubject()!);
      }
      newDoc.setProducer('compress.xicae.dev // PDF Engine');

      const compressedBytes = await newDoc.save({ useObjectStreams: true });
      const compSize = compressedBytes.byteLength;
      const savedPct = Math.max(0, Math.round((1 - compSize / Math.max(1, originalSize)) * 100));

      return {
        blob: new Blob([compressedBytes as BlobPart], { type: 'application/pdf' }),
        bytes: compressedBytes,
        totalPages,
        originalSize,
        compressedSize: compSize,
        savedPercent: savedPct,
        dpi: targetDpi
      };
    } finally {
      try {
        await loadingTask.destroy();
      } catch {
        // Ignore worker cleanup errors
      }
    }
  } catch (err) {
    console.warn('PDF rasterization failed, falling back to pdf-lib optimization', err);
    options.onProgress?.({ percent: 100, pagesProcessed: totalPages, totalPages });
    if (options.stripMetadata) {
      srcDoc.setTitle('');
      srcDoc.setAuthor('');
      srcDoc.setSubject('');
      srcDoc.setKeywords([]);
    }
    srcDoc.setProducer('compress.xicae.dev // PDF Engine');
    const compressedBytes = await srcDoc.save({ useObjectStreams: true });
    const compSize = compressedBytes.byteLength;
    const savedPct = Math.max(0, Math.round((1 - compSize / Math.max(1, originalSize)) * 100));

    return {
      blob: new Blob([compressedBytes as BlobPart], { type: 'application/pdf' }),
      bytes: compressedBytes,
      totalPages,
      originalSize,
      compressedSize: compSize,
      savedPercent: savedPct,
      dpi: targetDpi
    };
  }
}
