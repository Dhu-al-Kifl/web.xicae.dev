export interface StylusBlock {
  type:
    | 'paragraph'
    | 'heading_1'
    | 'heading_2'
    | 'heading_3'
    | 'todo'
    | 'bullet_list'
    | 'numbered_list'
    | 'quote'
    | 'code'
    | 'math'
    | 'table'
    | 'divider';
  content: string;
  properties?: {
    checked?: boolean;
    language?: string;
    tableData?: string[][];
  };
}

export function markdownToStylusBlocks(
  markdown: string,
  fallbackTitle = 'Untitled'
): { title: string; blocks: StylusBlock[] } {
  const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n');
  let title = fallbackTitle;
  let titleSet = false;
  const blocks: StylusBlock[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'plaintext';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      blocks.push({ type: 'code', content: buf.join('\n'), properties: { language: lang } });
      continue;
    }

    if (trimmed === '$$') {
      const buf: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '$$') {
        buf.push(lines[i]);
        i++;
      }
      blocks.push({ type: 'math', content: buf.join('\n').trim() || 'E = mc^2' });
      continue;
    }

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const rowLine = lines[i].trim();
        const cells = rowLine.slice(1, -1).split('|').map((c) => c.trim());
        const isSep = cells.every((c) => /^:?-{2,}:?$/.test(c));
        if (!isSep) rows.push(cells);
        i++;
      }
      i--;
      if (rows.length > 0) blocks.push({ type: 'table', content: '', properties: { tableData: rows } });
      continue;
    }

    if (trimmed.startsWith('# ')) {
      const h1 = trimmed.slice(2).trim();
      if (!titleSet && blocks.length === 0) {
        title = h1 || fallbackTitle;
        titleSet = true;
      } else {
        blocks.push({ type: 'heading_1', content: h1 });
      }
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'heading_2', content: trimmed.slice(3).trim() });
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'heading_3', content: trimmed.slice(4).trim() });
      continue;
    }

    const todoMatch = trimmed.match(/^-\s*\[([ xX])\]\s*(.*)$/);
    if (todoMatch) {
      blocks.push({ type: 'todo', content: todoMatch[2], properties: { checked: todoMatch[1].toLowerCase() === 'x' } });
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      blocks.push({ type: 'bullet_list', content: trimmed.replace(/^[-*]\s+/, '') });
      continue;
    }
    if (/^\d+\.\s+/.test(trimmed)) {
      blocks.push({ type: 'numbered_list', content: trimmed.replace(/^\d+\.\s+/, '') });
      continue;
    }
    if (trimmed.startsWith('> ')) {
      blocks.push({ type: 'quote', content: trimmed.slice(2).trim() });
      continue;
    }
    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push({ type: 'divider', content: '' });
      continue;
    }

    blocks.push({ type: 'paragraph', content: trimmed });
  }

  return { title, blocks: blocks.length ? blocks : [{ type: 'paragraph', content: '' }] };
}

export function stylusBlocksToMarkdown(title: string, blocks: StylusBlock[]): string {
  let md = `# ${title || 'Untitled'}\n\n`;
  for (const b of blocks || []) {
    switch (b.type) {
      case 'heading_1': md += `# ${b.content}\n\n`; break;
      case 'heading_2': md += `## ${b.content}\n\n`; break;
      case 'heading_3': md += `### ${b.content}\n\n`; break;
      case 'todo': md += `- [${b.properties?.checked ? 'x' : ' '}] ${b.content}\n`; break;
      case 'bullet_list': md += `- ${b.content}\n`; break;
      case 'numbered_list': md += `1. ${b.content}\n`; break;
      case 'quote': md += `> ${b.content}\n\n`; break;
      case 'code': md += `\`\`\`${b.properties?.language || ''}\n${b.content}\n\`\`\`\n\n`; break;
      case 'math': md += `$$\n${b.content}\n$$\n\n`; break;
      case 'divider': md += `---\n\n`; break;
      case 'table': {
        const rows = b.properties?.tableData || [];
        if (rows.length > 0) {
          md += '| ' + rows[0].join(' | ') + ' |\n';
          md += '| ' + rows[0].map(() => '---').join(' | ') + ' |\n';
          for (let r = 1; r < rows.length; r++) {
            md += '| ' + rows[r].join(' | ') + ' |\n';
          }
          md += '\n';
        }
        break;
      }
      default:
        if (b.content) md += `${b.content}\n\n`;
    }
  }
  return md.trim() + '\n';
}
