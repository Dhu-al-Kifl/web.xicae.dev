/**
 * pdf-assembly.ts - Offline PDF Manipulation, Merge, Split & Assembly Engine
 * Generates deterministic assembly recipes matching weboffice.xicae.dev/pdf-tools/
 */

export type PdfAssemblyAction = 'merge' | 'split' | 'rotate' | 'watermark' | 'images_to_pdf';

export interface PdfAssemblyRequest {
  action: PdfAssemblyAction;
  pageRanges?: string;
  rotationDegrees?: 90 | 180 | 270;
  watermarkText?: string;
  watermarkOpacity?: number;
  pageSize?: 'A4' | 'Letter' | 'FitToImage';
  orientation?: 'portrait' | 'landscape';
}

export interface PdfAssemblyPlan {
  action: PdfAssemblyAction;
  description: string;
  pageGeometry: {
    standard: string;
    widthPt: number;
    heightPt: number;
    marginsPt: { top: number; right: number; bottom: number; left: number };
  };
  assemblySteps: string[];
  clientNativePipeline: string[];
  webofficeDeeplink: string;
}

export function generatePdfAssemblyPlan(request: PdfAssemblyRequest): PdfAssemblyPlan {
  const action = request.action || 'merge';
  const size = request.pageSize || 'A4';
  const isLandscape = request.orientation === 'landscape';

  // Points: A4 = 595.28 x 841.89 pt, Letter = 612 x 792 pt
  let widthPt = size === 'Letter' ? 612 : 595.28;
  let heightPt = size === 'Letter' ? 792 : 841.89;
  if (isLandscape) {
    const temp = widthPt;
    widthPt = heightPt;
    heightPt = temp;
  }

  const geometry = {
    standard: `${size} (${request.orientation || 'portrait'})`,
    widthPt: Math.round(widthPt * 100) / 100,
    heightPt: Math.round(heightPt * 100) / 100,
    marginsPt: { top: 36, right: 36, bottom: 36, left: 36 }
  };

  const assemblySteps: string[] = [];
  const clientPipeline: string[] = [];
  let description = '';

  switch (action) {
    case 'merge':
      description = 'Combine multiple PDF documents into a unified vector document preserving bookmarks and metadata.';
      assemblySteps.push('Iterate source PDF ArrayBuffers sequentially.');
      assemblySteps.push('Extract page trees and copy referenced font dictionaries and XObjects.');
      assemblySteps.push('Re-index cross-reference (xref) table and serialize single merged PDF.');
      clientPipeline.push('Load source documents into pdf-lib PDFDocument instances.');
      clientPipeline.push('Call mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices()) and addPage().');
      clientPipeline.push('Export mergedDoc.save() as Uint8Array for local download.');
      break;

    case 'split':
      description = `Extract designated page range (${request.pageRanges || '1'}) into an independent PDF archive.`;
      assemblySteps.push(`Parse requested page slice range: "${request.pageRanges || '1'}".`);
      assemblySteps.push('Isolate target page object identifiers from catalog tree.');
      assemblySteps.push('Prune unreferenced font resources and construct compact target xref.');
      clientPipeline.push('Initialize target PDFDocument.');
      clientPipeline.push('Copy subset pages using target.copyPages(source, parsedIndices).');
      clientPipeline.push('Trigger instant local file export.');
      break;

    case 'rotate':
      description = `Rotate selected pages by ${request.rotationDegrees || 90} degrees clockwise.`;
      assemblySteps.push(`Inspect /Rotate dictionary entries on selected page leaf objects.`);
      assemblySteps.push(`Apply ${request.rotationDegrees || 90}° affine rotation matrix.`);
      assemblySteps.push('Update /MediaBox and /CropBox coordinates if aspect changes.');
      clientPipeline.push('Traverse target pages and call page.setRotation(degrees(currentAngle + rotation)).');
      clientPipeline.push('Persist modified document structure.');
      break;

    case 'watermark':
      description = `Overlay diagonal "${request.watermarkText || 'CONFIDENTIAL'}" stamp across all pages.`;
      assemblySteps.push(`Rasterize or embed standard font Helvetica-Bold for watermark glyphs.`);
      assemblySteps.push(`Compute page center coordinates (${Math.round(widthPt / 2)}, ${Math.round(heightPt / 2)}).`);
      assemblySteps.push(`Apply text stamp with opacity ${request.watermarkOpacity ?? 0.3} at 45 degree angle.`);
      clientPipeline.push('page.drawText(watermarkText, { x, y, size: 48, rotate: degrees(45), opacity: 0.3 }).');
      break;

    case 'images_to_pdf':
      description = 'Compile sequence of image files into standard vector PDF pages.';
      assemblySteps.push('Decode incoming image headers to extract native pixel dimensions.');
      assemblySteps.push(`Compute scale factor fitting image into ${size} geometry with standard 36pt margins.`);
      assemblySteps.push('Embed JPEG or PNG byte stream directly as /XObject /Subtype /Image.');
      clientPipeline.push('Embed image using doc.embedJpg() or doc.embedPng().');
      clientPipeline.push('Scale image dimensions maintaining aspect ratio and drawImage() onto new page.');
      break;
  }

  return {
    action,
    description,
    pageGeometry: geometry,
    assemblySteps,
    clientNativePipeline: clientPipeline,
    webofficeDeeplink: 'https://weboffice.xicae.dev/pdf/'
  };
}
