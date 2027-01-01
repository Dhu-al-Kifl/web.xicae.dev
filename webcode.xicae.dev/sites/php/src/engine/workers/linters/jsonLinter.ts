/**
 * Client JSON Syntax Diagnostic Analyzer
 */
import type { DiagnosticItem } from './pythonLinter';

export function lintJson(code: string): DiagnosticItem[] {
  const diagnostics: DiagnosticItem[] = [];
  if (!code.trim()) return diagnostics;

  try {
    JSON.parse(code);
  } catch (err: any) {
    const msg = err.message || 'Invalid JSON';
    let pos = 0;

    // Extract position from typical browser error: "at position 42" or "line 3 column 5"
    const posMatch = msg.match(/at position (\d+)/);
    if (posMatch) {
      pos = parseInt(posMatch[1], 10);
    } else {
      const lineColMatch = msg.match(/line (\d+) column (\d+)/i);
      if (lineColMatch) {
        const line = parseInt(lineColMatch[1], 10);
        const col = parseInt(lineColMatch[2], 10);
        const lines = code.split('\n');
        let offset = 0;
        for (let i = 0; i < Math.min(line - 1, lines.length); i++) {
          offset += lines[i].length + 1;
        }
        pos = offset + (col - 1);
      }
    }

    const safePos = Math.max(0, Math.min(code.length - 1, pos));
    diagnostics.push({
      from: safePos,
      to: Math.min(code.length, safePos + 1),
      severity: 'error',
      message: `JSONError: ${msg.replace(/in JSON at position \d+/, '').trim()}`
    });
  }

  return diagnostics;
}
