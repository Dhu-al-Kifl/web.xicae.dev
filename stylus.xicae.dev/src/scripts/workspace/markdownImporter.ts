import type { Block, Page } from '../../types/workspace';
import { createId } from '../storage/defaultData';

export function parseMarkdownToBlocks(markdown: string, fallbackTitle = 'Imported Note'): { title: string; blocks: Block[] } {
  const lines = (markdown || '').replace(/\r\n/g, '\n').split('\n');
  let title = fallbackTitle;
  let foundTitle = false;
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim() || 'plaintext';
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({
        id: createId(),
        type: 'code',
        content: codeLines.join('\n'),
        properties: { language: lang },
      });
      continue;
    }

    // Display math block
    if (line.trim() === '$$') {
      i++;
      const mathLines: string[] = [];
      while (i < lines.length && lines[i].trim() !== '$$') {
        mathLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({
        id: createId(),
        type: 'math',
        content: mathLines.join('\n').trim(),
      });
      continue;
    }

    // GFM Table block
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const rawRows: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rawRows.push(lines[i].trim());
        i++;
      }
      const tableData = rawRows
        .filter((_, idx) => idx !== 1)
        .map((r) =>
          r
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((cell) => cell.replace(/\\\|/g, '|').trim())
        );
      if (tableData.length > 0) {
        blocks.push({
          id: createId(),
          type: 'table',
          content: '',
          properties: { tableData },
        });
      }
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (!foundTitle && trimmed.startsWith('# ')) {
      title = trimmed.slice(2).trim() || fallbackTitle;
      foundTitle = true;
      i++;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push({ id: createId(), type: 'heading_1', content: trimmed.slice(2).trim() });
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ id: createId(), type: 'heading_2', content: trimmed.slice(3).trim() });
    } else if (trimmed.startsWith('### ')) {
      blocks.push({ id: createId(), type: 'heading_3', content: trimmed.slice(4).trim() });
    } else if (/^[-*]\s+\[([ xX])\]\s+/.test(trimmed)) {
      const m = trimmed.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
      blocks.push({
        id: createId(),
        type: 'todo',
        content: m?.[2]?.trim() || '',
        properties: { checked: (m?.[1] || '').toLowerCase() === 'x' },
      });
    } else if (/^[-*]\s+/.test(trimmed)) {
      blocks.push({ id: createId(), type: 'bullet_list', content: trimmed.replace(/^[-*]\s+/, '').trim() });
    } else if (/^\d+\.\s+/.test(trimmed)) {
      blocks.push({ id: createId(), type: 'numbered_list', content: trimmed.replace(/^\d+\.\s+/, '').trim() });
    } else if (trimmed.startsWith('> ')) {
      blocks.push({ id: createId(), type: 'quote', content: trimmed.slice(2).trim() });
    } else if (trimmed === '---' || trimmed === '***') {
      blocks.push({ id: createId(), type: 'divider', content: '' });
    } else {
      blocks.push({ id: createId(), type: 'paragraph', content: trimmed });
    }
    i++;
  }

  if (blocks.length === 0) {
    blocks.push({ id: createId(), type: 'paragraph', content: '' });
  }

  return { title, blocks };
}

export function parseImportedJson(rawJson: string): Page[] {
  const parsed = JSON.parse(rawJson);
  const items = Array.isArray(parsed) ? parsed : [parsed];
  const now = Date.now();
  return items
    .filter((item) => item && typeof item === 'object' && Array.isArray(item.blocks))
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : 'page_' + Math.random().toString(36).substring(2, 9),
      parentId: item.parentId || null,
      title: String(item.title || 'Imported Page'),
      icon: item.icon || '📄',
      coverColor: item.coverColor,
      fontFamily: item.fontFamily || 'sans',
      blocks: item.blocks,
      createdAt: Number(item.createdAt) || now,
      updatedAt: now,
    }));
}
