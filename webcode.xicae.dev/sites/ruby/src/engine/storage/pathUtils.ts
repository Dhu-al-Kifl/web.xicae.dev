/**
 * Path Utilities for VFS & Storage Engine
 * Canonical normalization and internal path isolation.
 * Strictly < 60 lines.
 */

export function normalizePath(path: string): string {
  if (!path) return '';
  let p = path.trim().replace(/\\/g, '/');
  p = p.replace(/^\.\//, '');
  p = p.replace(/\/+/g, '/');
  p = p.replace(/^\//, '');
  p = p.replace(/\/$/, '');
  return p;
}

export function isInternalPath(path: string): boolean {
  if (!path) return false;
  const p = normalizePath(path);
  return (
    p === 'registry' ||
    p === '__registry__' ||
    p.startsWith('.webcode/') ||
    p === '.webcode' ||
    p.startsWith('.git/') ||
    p === '.git' ||
    p === '.DS_Store' ||
    p.endsWith('/.DS_Store') ||
    p.toLowerCase() === 'thumbs.db'
  );
}

export function getParentDir(path: string): string {
  const p = normalizePath(path);
  const idx = p.lastIndexOf('/');
  return idx === -1 ? '' : p.substring(0, idx);
}

export function getBaseName(path: string): string {
  const p = normalizePath(path);
  const idx = p.lastIndexOf('/');
  return idx === -1 ? p : p.substring(idx + 1);
}
