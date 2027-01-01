/**
 * svg-optimizer.ts - Lossless SVG Minifier
 * Strips editor bloat, metadata, and redundant whitespace.
 */

export interface SvgOptimizeResult {
  minifiedSvg: string;
  originalSize: number;
  minifiedSize: number;
  savedPercent: number;
  blob: Blob;
}

/**
 * Optimizes an SVG text string or Uint8Array losslessly.
 */
export function optimizeSvg(rawInput: string | Uint8Array): SvgOptimizeResult {
  const originalStr = typeof rawInput === 'string'
    ? rawInput
    : new TextDecoder().decode(rawInput);

  const originalSize = new TextEncoder().encode(originalStr).byteLength;
  if (!originalStr.trim().startsWith('<') || !originalStr.includes('<svg')) {
    throw new Error('Invalid SVG: Input does not contain a valid <svg> root element.');
  }

  let svg = originalStr;

  // 1. Strip XML declaration and DOCTYPE
  svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '');
  svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, '');

  // 2. Strip XML comments
  svg = svg.replace(/<!--[\s\S]*?-->/g, '');

  // 3. Strip editor metadata tags (<metadata>, <sodipodi:*>, <inkscape:*>)
  svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, '');
  svg = svg.replace(/<(inkscape|sodipodi):[\s\S]*?\/>/gi, '');
  svg = svg.replace(/<(inkscape|sodipodi):[\s\S]*?<\/(inkscape|sodipodi):[\w\d]+>/gi, '');

  // 4. Security sanitization: Strip embedded scripts, event handlers, and javascript URIs
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, '');
  svg = svg.replace(/\s+on\w+="[^"]*"/gi, '');
  svg = svg.replace(/\s+on\w+='[^']*'/gi, '');
  svg = svg.replace(/href="javascript:[^"]*"/gi, 'href="#"');
  svg = svg.replace(/href='javascript:[^']*'/gi, "href='#'");

  // 5. Strip editor namespaces and attributes
  svg = svg.replace(/\s+(xmlns:inkscape|xmlns:sodipodi|xmlns:sketch|xmlns:illustrator)="[^"]*"/gi, '');
  svg = svg.replace(/\s+(inkscape|sodipodi|sketch|i):[\w-]+="[^"]*"/gi, '');
  svg = svg.replace(/\s+(data-name|version)="[^"]*"/gi, '');

  // 5. Trim excessive trailing zeroes in coordinate numbers (e.g. 12.0000 -> 12, 45.5000 -> 45.5)
  svg = svg.replace(/(\d+)\.0+([,\s\)"])/g, '$1$2');
  svg = svg.replace(/(\d+\.\d*?[1-9])0+([,\s\)"])/g, '$1$2');

  // 6. Collapse redundant whitespace between tags and within tags
  svg = svg.replace(/>\s+</g, '><');
  svg = svg.replace(/\s{2,}/g, ' ');
  svg = svg.trim();

  const minifiedBytes = new TextEncoder().encode(svg);
  const minifiedSize = minifiedBytes.byteLength;
  const savedPercent = originalSize > 0 && minifiedSize < originalSize
    ? Math.max(0, Math.round((1 - minifiedSize / originalSize) * 100))
    : 0;

  const blob = new Blob([minifiedBytes], { type: 'image/svg+xml' });

  return {
    minifiedSvg: svg,
    originalSize,
    minifiedSize,
    savedPercent,
    blob
  };
}
