/**
 * Client Python Syntax Diagnostic Analyzer
 * Fast, browser-native AST/token scan for real-time squiggly underlines.
 */
export interface DiagnosticItem {
  from: number;
  to: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

export function lintPython(code: string): DiagnosticItem[] {
  const diagnostics: DiagnosticItem[] = [];
  const lines = code.split('\n');

  // Track delimiters across the file
  const delimiterStack: Array<{ char: string; pos: number; line: number }> = [];
  const blockKeywords = [
    'def', 'class', 'if', 'elif', 'else', 'for', 'while',
    'try', 'except', 'finally', 'with', 'async def', 'async for', 'async with'
  ];

  let currentOffset = 0;
  let inTripleQuote = false;
  let tripleQuoteChar = '';
  let expectedIndentLevel: number | null = null;

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const rawLine = lines[lineIdx];
    const lineStart = currentOffset;
    const lineEnd = lineStart + rawLine.length;
    currentOffset = lineEnd + 1; // +1 for \n

    const trimmed = rawLine.trim();

    // Handle multiline triple-quote strings
    if (inTripleQuote) {
      if (rawLine.includes(tripleQuoteChar)) {
        inTripleQuote = false;
      }
      continue;
    }

    if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
      const q = trimmed.slice(0, 3);
      const rest = trimmed.slice(3);
      if (!rest.includes(q)) {
        inTripleQuote = true;
        tripleQuoteChar = q;
      }
      continue;
    }

    // Skip empty lines or pure comments
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    // Indentation checking
    const indentMatch = rawLine.match(/^(\s*)/);
    const indentLen = indentMatch ? indentMatch[1].length : 0;

    if (expectedIndentLevel !== null && indentLen <= expectedIndentLevel) {
      diagnostics.push({
        from: lineStart,
        to: lineStart + Math.max(1, indentLen),
        severity: 'error',
        message: 'IndentationError: expected an indented block after statement'
      });
      expectedIndentLevel = null;
    } else {
      expectedIndentLevel = null;
    }

    // Python 2 print statement detection (e.g. print "hello")
    if (/^print\s+["'].*/.test(trimmed)) {
      diagnostics.push({
        from: lineStart + rawLine.indexOf('print'),
        to: lineStart + rawLine.indexOf('print') + 5,
        severity: 'error',
        message: 'SyntaxError: Missing parentheses in call to \'print\'. Did you mean print(...)?'
      });
    }

    // Block statements requiring colon ':'
    const firstWordMatch = trimmed.match(/^([a-z_]+(?:\s+[a-z_]+)?)/);
    if (firstWordMatch) {
      const lead = firstWordMatch[1];
      const isBlockHead = blockKeywords.some(kw => lead === kw || lead.startsWith(kw + ' '));

      if (isBlockHead && !trimmed.endsWith(':') && !trimmed.includes('#')) {
        // Exclude inline single line if statements if any
        diagnostics.push({
          from: lineEnd - 1,
          to: lineEnd,
          severity: 'error',
          message: `SyntaxError: expected ':' at end of '${lead}' statement`
        });
      } else if (trimmed.endsWith(':')) {
        expectedIndentLevel = indentLen;
      }
    }

    // Scan for unclosed brackets and unmatched quotes on this line
    let inString: string | null = null;
    for (let charIdx = 0; charIdx < rawLine.length; charIdx++) {
      const ch = rawLine[charIdx];
      const charPos = lineStart + charIdx;

      // Comment start outside string
      if (ch === '#' && !inString) {
        break;
      }

      // Strings
      if ((ch === '"' || ch === "'") && rawLine[charIdx - 1] !== '\\') {
        if (!inString) {
          inString = ch;
        } else if (inString === ch) {
          inString = null;
        }
        continue;
      }

      if (inString) continue;

      // Delimiters
      if (ch === '(' || ch === '[' || ch === '{') {
        delimiterStack.push({ char: ch, pos: charPos, line: lineIdx + 1 });
      } else if (ch === ')' || ch === ']' || ch === '}') {
        const expected = ch === ')' ? '(' : (ch === ']' ? '[' : '{');
        const last = delimiterStack.pop();
        if (!last || last.char !== expected) {
          diagnostics.push({
            from: charPos,
            to: charPos + 1,
            severity: 'error',
            message: `SyntaxError: unmatched closing delimiter '${ch}'`
          });
        }
      }
    }

    if (inString) {
      diagnostics.push({
        from: lineEnd - 1,
        to: lineEnd,
        severity: 'error',
        message: `SyntaxError: unterminated string literal (missing closing ${inString})`
      });
    }
  }

  // Any remaining unclosed delimiters
  while (delimiterStack.length > 0) {
    const unclosed = delimiterStack.pop()!;
    diagnostics.push({
      from: unclosed.pos,
      to: unclosed.pos + 1,
      severity: 'error',
      message: `SyntaxError: unclosed delimiter '${unclosed.char}' opened on line ${unclosed.line}`
    });
  }

  return diagnostics;
}
