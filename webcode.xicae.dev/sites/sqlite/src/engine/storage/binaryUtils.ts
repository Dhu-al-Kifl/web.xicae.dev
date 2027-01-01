/**
 * Binary Utilities for VFS & Storage Engine
 * Lossless handling of .sqlite, .png, .wasm and binary files.
 * Strictly < 90 lines.
 */

export const BINARY_EXTENSIONS = new Set([
  'sqlite', 'sqlite3', 'db',
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'bmp',
  'wasm', 'bin', 'zip', 'tar', 'gz', '7z', 'rar',
  'mp3', 'mp4', 'wav', 'ogg', 'webm',
  'woff', 'woff2', 'ttf', 'eot', 'otf',
  'exe', 'dll', 'so', 'dylib', 'pyc', 'class'
]);

export function isBinaryPath(path: string): boolean {
  if (!path) return false;
  const clean = path.toLowerCase().split('?')[0].split('#')[0];
  const lastDot = clean.lastIndexOf('.');
  if (lastDot === -1) return false;
  const ext = clean.slice(lastDot + 1);
  return BINARY_EXTENSIONS.has(ext);
}

export function isBinaryBuffer(bytes: Uint8Array): boolean {
  if (!bytes || bytes.length === 0) return false;
  const checkLen = Math.min(bytes.length, 1024);
  for (let i = 0; i < checkLen; i++) {
    if (bytes[i] === 0) return true;
  }
  return false;
}

export function sanitizeZipPath(rawPath: string): string | null {
  if (!rawPath) return null;
  const clean = rawPath.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
  if (clean.startsWith('__MACOSX/') || clean.includes('/.DS_Store') || clean === '.DS_Store') {
    return null;
  }
  return clean;
}

export function isDataUrl(str: string): boolean {
  return typeof str === 'string' && str.startsWith('data:') && str.includes(';base64,');
}

export function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  const chunkSize = 8192;
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
    binary += String.fromCharCode.apply(null, chunk as unknown as number[]);
  }
  return btoa(binary);
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const raw = atob(base64);
  const len = raw.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = raw.charCodeAt(i);
  }
  return bytes;
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const parts = dataUrl.split(';base64,');
  return base64ToUint8Array(parts[1] || '');
}

export function uint8ArrayToDataUrl(bytes: Uint8Array, mime = 'application/octet-stream'): string {
  return `data:${mime};base64,${uint8ArrayToBase64(bytes)}`;
}

export function getMimeTypeForPath(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.ico')) return 'image/x-icon';
  if (lower.endsWith('.wasm')) return 'application/wasm';
  if (lower.endsWith('.sqlite') || lower.endsWith('.db')) return 'application/x-sqlite3';
  if (lower.endsWith('.zip')) return 'application/zip';
  return 'application/octet-stream';
}
