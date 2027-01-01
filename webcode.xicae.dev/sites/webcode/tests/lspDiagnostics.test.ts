import { describe, it, expect } from 'vitest';
import * as acorn from 'acorn';
import { transform } from 'sucrase';
import { lintPython } from '../src/engine/workers/linters/pythonLinter';
import { lintJson } from '../src/engine/workers/linters/jsonLinter';
import { lintHtml } from '../src/engine/workers/linters/htmlLinter';

describe('Background AST Diagnostics & Linters', () => {
  it('detects JavaScript / TypeScript syntax errors using Acorn', () => {
    const invalidJs = 'const x = {;';
    let caught = false;
    try {
      acorn.parse(invalidJs, { ecmaVersion: 'latest', sourceType: 'module' });
    } catch (err: any) {
      caught = true;
      expect(typeof err.pos).toBe('number');
    }
    expect(caught).toBe(true);
  });

  it('detects Python syntax errors and missing colons', () => {
    const invalidPy = `
def my_function()
    print "Missing colon and py2 syntax"
`;
    const diags = lintPython(invalidPy);
    expect(diags.length).toBeGreaterThan(0);
    expect(diags.some((d) => d.message.includes("expected ':'"))).toBe(true);
  });

  it('detects unclosed Python delimiters', () => {
    const unclosedPy = 'nums = [1, 2, 3';
    const diags = lintPython(unclosedPy);
    expect(diags.length).toBeGreaterThan(0);
    expect(diags.some((d) => d.message.includes('unclosed delimiter'))).toBe(true);
  });

  it('validates JSON syntax', () => {
    const valid = '{"ok": true}';
    expect(lintJson(valid)).toHaveLength(0);

    const invalid = '{"missingQuote: 1}';
    const diags = lintJson(invalid);
    expect(diags.length).toBeGreaterThan(0);
  });

  it('detects unclosed HTML tags', () => {
    const invalidHtml = '<div><p>Hello</div>';
    const diags = lintHtml(invalidHtml);
    expect(diags.length).toBeGreaterThan(0);
  });

  it('validates TypeScript type annotations and interfaces cleanly without false errors', () => {
    const validTs = `
      interface User {
        id: number;
        name: string;
      }
      const u: User = { id: 1, name: "WebCode" };
      function add(a: number, b: number): number { return a + b; }
    `;
    expect(() => transform(validTs, { transforms: ['typescript'] })).not.toThrow();

    const invalidTs = 'const x: = ;';
    expect(() => transform(invalidTs, { transforms: ['typescript'] })).toThrow();
  });
});
