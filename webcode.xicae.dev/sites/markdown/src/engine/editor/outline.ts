export interface DocumentSymbol {
  name: string;
  kind: 'function' | 'class' | 'variable' | 'interface' | 'property' | 'tag' | 'heading';
  line: number;
  detail?: string;
  icon: string;
}

export class DocumentOutlineExtractor {
  /**
   * Extract high-fidelity document symbols based on language
   */
  public static extractSymbols(code: string, languageId: string): DocumentSymbol[] {
    const symbols: DocumentSymbol[] = [];
    const lines = code.split('\n');

    const lang = languageId.toLowerCase();

    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i].trim();
      const lineNum = i + 1;
      if (!lineText || lineText.startsWith('//') || lineText.startsWith('#') || lineText.startsWith('/*')) {
        continue;
      }

      if (lang === 'python' || lang === 'py') {
        const classMatch = lineText.match(/^class\s+([A-Za-z0-9_]+)(\((.*?)\))?:/);
        if (classMatch) {
          symbols.push({
            name: classMatch[1],
            kind: 'class',
            line: lineNum,
            detail: classMatch[3] ? `(${classMatch[3]})` : 'class',
            icon: '📦'
          });
          continue;
        }

        const funcMatch = lineText.match(/^(?:async\s+)?def\s+([A-Za-z0-9_]+)\s*\((.*?)\):/);
        if (funcMatch) {
          symbols.push({
            name: funcMatch[1],
            kind: 'function',
            line: lineNum,
            detail: `(${funcMatch[2].slice(0, 20)}${funcMatch[2].length > 20 ? '...' : ''})`,
            icon: 'ƒ'
          });
          continue;
        }
      } else if (lang === 'javascript' || lang === 'typescript' || lang === 'js' || lang === 'ts') {
        const classMatch = lineText.match(/^(?:export\s+)?(?:default\s+)?class\s+([A-Za-z0-9_]+)/);
        if (classMatch) {
          symbols.push({
            name: classMatch[1],
            kind: 'class',
            line: lineNum,
            icon: '📦'
          });
          continue;
        }

        const ifaceMatch = lineText.match(/^(?:export\s+)?interface\s+([A-Za-z0-9_]+)/);
        if (ifaceMatch) {
          symbols.push({
            name: ifaceMatch[1],
            kind: 'interface',
            line: lineNum,
            icon: '⚡'
          });
          continue;
        }

        const typeMatch = lineText.match(/^(?:export\s+)?type\s+([A-Za-z0-9_]+)\s*=/);
        if (typeMatch) {
          symbols.push({
            name: typeMatch[1],
            kind: 'interface',
            line: lineNum,
            icon: '🏷️'
          });
          continue;
        }

        const funcMatch = lineText.match(/^(?:export\s+)?(?:async\s+)?function\s*([A-Za-z0-9_]+)?\s*\((.*?)\)/);
        if (funcMatch && funcMatch[1]) {
          symbols.push({
            name: funcMatch[1],
            kind: 'function',
            line: lineNum,
            detail: '()',
            icon: 'ƒ'
          });
          continue;
        }

        const constArrowMatch = lineText.match(/^(?:export\s+)?(?:const|let|var)\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?\((.*?)\)\s*=>/);
        if (constArrowMatch) {
          symbols.push({
            name: constArrowMatch[1],
            kind: 'function',
            line: lineNum,
            detail: '() =>',
            icon: 'ƒ'
          });
          continue;
        }

        const varMatch = lineText.match(/^(?:export\s+)?(?:const|let)\s+([A-Za-z0-9_]+)\s*=/);
        if (varMatch) {
          symbols.push({
            name: varMatch[1],
            kind: 'variable',
            line: lineNum,
            icon: '🔹'
          });
          continue;
        }
      } else if (lang === 'cpp' || lang === 'c') {
        const structClassMatch = lineText.match(/^(?:class|struct)\s+([A-Za-z0-9_]+)/);
        if (structClassMatch) {
          symbols.push({
            name: structClassMatch[1],
            kind: 'class',
            line: lineNum,
            icon: '📦'
          });
          continue;
        }

        const funcMatch = lineText.match(/^[a-zA-Z0-9_:*&<>]+\s+([A-Za-z0-9_]+)\s*\((.*?)\)\s*\{?/);
        if (funcMatch && !funcMatch[1].startsWith('if') && !funcMatch[1].startsWith('while') && !funcMatch[1].startsWith('for')) {
          symbols.push({
            name: funcMatch[1],
            kind: 'function',
            line: lineNum,
            detail: '()',
            icon: 'ƒ'
          });
          continue;
        }
      } else if (lang === 'html') {
        const idMatch = lineText.match(/<([a-z0-9-]+)[^>]*\bid=["']([^"']+)["']/i);
        if (idMatch) {
          symbols.push({
            name: `#${idMatch[2]} (${idMatch[1]})`,
            kind: 'tag',
            line: lineNum,
            icon: '🌐'
          });
          continue;
        }

        const tagMatch = lineText.match(/<(header|main|footer|section|article|nav|aside|form|table|svg|canvas)\b/i);
        if (tagMatch) {
          symbols.push({
            name: `<${tagMatch[1]}>`,
            kind: 'tag',
            line: lineNum,
            icon: '🏷️'
          });
          continue;
        }
      } else if (lang === 'sql' || lang === 'sqlite') {
        const tableMatch = lineText.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z0-9_]+)/i);
        if (tableMatch) {
          symbols.push({
            name: `TABLE ${tableMatch[1]}`,
            kind: 'class',
            line: lineNum,
            icon: '🗄️'
          });
          continue;
        }

        const indexMatch = lineText.match(/CREATE\s+(?:UNIQUE\s+)?INDEX\s+([A-Za-z0-9_]+)/i);
        if (indexMatch) {
          symbols.push({
            name: `INDEX ${indexMatch[1]}`,
            kind: 'property',
            line: lineNum,
            icon: '⚡'
          });
          continue;
        }
      }
    }

    return symbols;
  }
}
