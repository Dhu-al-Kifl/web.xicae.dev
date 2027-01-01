/**
 * Universal In-Browser LSP Worker for Real-Time Background AST Diagnostics.
 * Analyzes JS/TS, Python, JSON, HTML, SQL, Lua, Ruby, and C/C++ without freezing main thread.
 * Strictly < 170 lines rule.
 */
import * as acorn from 'acorn';
import { transform } from 'sucrase';
import { lintPython, type DiagnosticItem } from './linters/pythonLinter';
import { lintJson } from './linters/jsonLinter';
import { lintHtml } from './linters/htmlLinter';

self.onmessage = async (e) => {
  const { id, code, language } = e.data;
  const diagnostics: DiagnosticItem[] = [];

  try {
    if (!code || typeof code !== 'string') {
      self.postMessage({ id, diagnostics: [] });
      return;
    }

    const lang = (language || '').toLowerCase();

    // 1. TypeScript (Sucrase AST Parser)
    if (lang === 'typescript' || lang === 'ts') {
      try {
        transform(code, { transforms: ['typescript'] });
      } catch (err: any) {
        if (typeof err.pos === 'number') {
          diagnostics.push({
            from: err.pos,
            to: Math.min(code.length, err.pos + 1),
            severity: 'error',
            message: (err.message || 'TypeScript Syntax Error').replace(/\s\(\d+:\d+\)$/, '')
          });
        }
      }
    }
    // 2. JavaScript / JSX (Acorn + Sucrase JSX Parser)
    else if (lang === 'javascript' || lang === 'js' || lang === 'jsx') {
      try {
        acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
      } catch (err: any) {
        let isJsxValid = false;
        try {
          transform(code, { transforms: ['jsx'] });
          isJsxValid = true;
        } catch {}
        if (!isJsxValid && typeof err.pos === 'number') {
          diagnostics.push({
            from: err.pos,
            to: Math.min(code.length, (err.raisedAt || err.pos) + 1),
            severity: 'error',
            message: err.message.replace(/\s\(\d+:\d+\)$/, '')
          });
        }
      }
    }
    // 2. Python
    else if (lang === 'python' || lang === 'py') {
      diagnostics.push(...lintPython(code));
    }
    // 3. JSON
    else if (lang === 'json') {
      diagnostics.push(...lintJson(code));
    }
    // 4. HTML
    else if (lang === 'html') {
      diagnostics.push(...lintHtml(code));
    }
    // Helper: mask comments & string literals preserving offsets so diagnostics stay accurate
    const maskStringsAndComments = (src: string, lineComment: string, hasBlockComment: boolean): string => {
      const chars = src.split('');
      let i = 0;
      while (i < chars.length) {
        const ch = chars[i];
        if (lineComment && src.startsWith(lineComment, i)) {
          while (i < chars.length && chars[i] !== '\n') { chars[i] = ' '; i++; }
          continue;
        }
        if (hasBlockComment && chars[i] === '/' && chars[i + 1] === '*') {
          chars[i] = ' '; chars[i + 1] = ' '; i += 2;
          while (i < chars.length && !(chars[i] === '*' && chars[i + 1] === '/')) {
            if (chars[i] !== '\n') chars[i] = ' ';
            i++;
          }
          if (i + 1 < chars.length) { chars[i] = ' '; chars[i + 1] = ' '; i += 2; }
          continue;
        }
        if (ch === '"' || ch === "'") {
          const q = ch;
          chars[i] = ' '; i++;
          while (i < chars.length && chars[i] !== q) {
            if (chars[i] === '\\' && i + 1 < chars.length) { chars[i] = ' '; chars[i + 1] = ' '; i += 2; continue; }
            if (chars[i] !== '\n') chars[i] = ' ';
            i++;
          }
          if (i < chars.length) { chars[i] = ' '; i++; }
          continue;
        }
        i++;
      }
      return chars.join('');
    };

    // 5. SQLite / SQL
    if (lang === 'sqlite' || lang === 'sql') {
      const clean = maskStringsAndComments(code, '--', true);
      let openParenCount = 0;
      let lastParenPos = 0;
      for (let i = 0; i < clean.length; i++) {
        if (clean[i] === '(') { openParenCount++; lastParenPos = i; }
        else if (clean[i] === ')') {
          openParenCount--;
          if (openParenCount < 0) {
            diagnostics.push({ from: i, to: i + 1, severity: 'error', message: 'SQLSyntax: Unexpected closing parenthesis' });
            openParenCount = 0;
          }
        }
      }
      if (openParenCount > 0) {
        diagnostics.push({ from: lastParenPos, to: lastParenPos + 1, severity: 'error', message: 'SQLSyntax: Unclosed parenthesis' });
      }
    }
    // 6. Lua 5.4
    else if (lang === 'lua') {
      const clean = maskStringsAndComments(code, '--', false);
      let blockCount = 0;
      const lines = clean.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (/^(?:local\s+)?function\b|^(?:if|for|while|do)\b/.test(line)) blockCount++;
        if (/\bend\b/.test(line)) blockCount--;
      }
      if (blockCount > 0) {
        diagnostics.push({
          from: Math.max(0, code.length - 1),
          to: code.length,
          severity: 'error',
          message: `LuaSyntax: Missing 'end' statement (${blockCount} unclosed block${blockCount > 1 ? 's' : ''})`
        });
      }
    }
    // 7. C / C++
    else if (lang === 'cpp' || lang === 'c') {
      const clean = maskStringsAndComments(code, '//', true);
      const braceStack: number[] = [];
      const parenStack: number[] = [];
      for (let i = 0; i < clean.length; i++) {
        if (clean[i] === '{') braceStack.push(i);
        else if (clean[i] === '}') {
          if (!braceStack.length) diagnostics.push({ from: i, to: i + 1, severity: 'error', message: "C/C++ Syntax: Stray closing brace '}'" });
          else braceStack.pop();
        } else if (clean[i] === '(') parenStack.push(i);
        else if (clean[i] === ')') {
          if (!parenStack.length) diagnostics.push({ from: i, to: i + 1, severity: 'error', message: "C/C++ Syntax: Stray closing ')'" });
          else parenStack.pop();
        }
      }
      if (braceStack.length) {
        const p = braceStack[braceStack.length - 1];
        diagnostics.push({ from: p, to: p + 1, severity: 'error', message: "C/C++ Syntax: Unclosed brace '{'" });
      }
      if (parenStack.length) {
        const p = parenStack[parenStack.length - 1];
        diagnostics.push({ from: p, to: p + 1, severity: 'error', message: "C/C++ Syntax: Unclosed parenthesis '('" });
      }
    }
    // 8. Ruby
    else if (lang === 'ruby' || lang === 'rb') {
      const clean = maskStringsAndComments(code, '#', false);
      let blockCount = 0;
      const lines = clean.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (/^(?:def|class|module|if|unless|while|until|do)\b/.test(trimmed)) blockCount++;
        if (/\bend\b/.test(trimmed)) blockCount--;
      }
      if (blockCount > 0) {
        diagnostics.push({
          from: Math.max(0, code.length - 1),
          to: code.length,
          severity: 'error',
          message: `RubySyntax: Missing 'end' (${blockCount} unclosed block${blockCount > 1 ? 's' : ''})`
        });
      }
    }
  } catch (globalErr: any) {
    // Non-blocking fallback
  }

  self.postMessage({ id, diagnostics });
};
