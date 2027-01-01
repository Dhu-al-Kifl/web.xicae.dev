import { expect, it, vi } from 'vitest';
import { cleanCode, loadStoredCells } from '../src/engine/ui/notebookSnippets';

it('decodes only the initial Astro attribute and restores stored code verbatim', () => {
  const code = 'print("a%20b%23%0A%3C")';
  expect(cleanCode(encodeURIComponent(code))).toBe(code);
  const saved = [code, '', '  ', '100%', '%2520'];
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(saved.map(code => ({ code }))) });
  try {
    expect(loadStoredCells('sample', true, '.py', 'starter').map(cell => cell.code)).toEqual(saved);
  } finally {
    vi.unstubAllGlobals();
  }
});
