/**
 * Client HTML Syntax Diagnostic Analyzer
 */
import type { DiagnosticItem } from './pythonLinter';

export function lintHtml(code: string): DiagnosticItem[] {
  const diagnostics: DiagnosticItem[] = [];
  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr', '!doctype'
  ]);

  const tagRegex = /<\/?([a-zA-Z0-9\-!]+)(?:\s+[^>]*?)?(\/?)>/g;
  const tagStack: Array<{ tag: string; pos: number }> = [];

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(code)) !== null) {
    const rawTag = match[0];
    const tagName = match[1].toLowerCase();
    const isClosing = rawTag.startsWith('</');
    const isSelfClosing = match[2] === '/' || voidTags.has(tagName);
    const pos = match.index;

    if (isSelfClosing) {
      continue;
    }

    if (!isClosing) {
      tagStack.push({ tag: tagName, pos });
    } else {
      if (tagStack.length === 0) {
        diagnostics.push({
          from: pos,
          to: pos + rawTag.length,
          severity: 'error',
          message: `HTMLSyntax: Unexpected closing tag '</${tagName}>' without opening tag`
        });
      } else {
        const last = tagStack.pop()!;
        if (last.tag !== tagName) {
          diagnostics.push({
            from: pos,
            to: pos + rawTag.length,
            severity: 'error',
            message: `HTMLSyntax: Mismatched tag: expected '</${last.tag}>', found '</${tagName}>'`
          });
        }
      }
    }
  }

  while (tagStack.length > 0) {
    const unclosed = tagStack.pop()!;
    diagnostics.push({
      from: unclosed.pos,
      to: unclosed.pos + unclosed.tag.length + 2,
      severity: 'warning',
      message: `HTMLSyntax: Unclosed tag '<${unclosed.tag}>'`
    });
  }

  return diagnostics;
}
