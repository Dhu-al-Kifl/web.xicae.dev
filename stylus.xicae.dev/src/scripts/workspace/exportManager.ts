import type { Page } from '../../types/workspace';
import { zipSync, strToU8 } from 'fflate';

export function exportPageToMarkdown(page: Page): string {
  let md = `# ${page.title || 'Untitled'}\n\n`;

  const serializeContent = (content: string): string => {
    let text = content || '';
    // 1. Prefer explicit data-page-title attribute if present
    text = text.replace(/<span[^>]*data-page-title="([^"]*)"[^>]*>.*?<\/span>/g, '[[$1]]');
    // 2. Fallback: match page-link spans and strip only leading emoji pictographs (never normal words)
    text = text.replace(
      /<span[^>]*class="[^"]*page-link[^"]*"[^>]*>(?:[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]+\s*)?(.*?)<\/span>/gu,
      '[[$1]]'
    );
    text = text.replace(
      /<span[^>]*data-page-id="[^"]*"[^>]*>(?:[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]+\s*)?(.*?)<\/span>/gu,
      '[[$1]]'
    );
    return text.replace(/<[^>]*>?/gm, '').trim();
  };

  for (const block of page.blocks) {
    const rawContent = serializeContent(block.content || '');

    switch (block.type) {
      case 'heading_1':
        md += `# ${rawContent}\n\n`;
        break;
      case 'heading_2':
        md += `## ${rawContent}\n\n`;
        break;
      case 'heading_3':
        md += `### ${rawContent}\n\n`;
        break;
      case 'todo': {
        const mark = block.properties?.checked ? 'x' : ' ';
        md += `- [${mark}] ${rawContent}\n`;
        break;
      }
      case 'bullet_list':
        md += `- ${rawContent}\n`;
        break;
      case 'numbered_list':
        md += `1. ${rawContent}\n`;
        break;
      case 'quote':
        md += `> ${rawContent}\n\n`;
        break;
      case 'callout':
        md += `> **Note:** ${rawContent}\n\n`;
        break;
      case 'code': {
        const lang = block.properties?.language || '';
        md += `\`\`\`${lang}\n${rawContent}\n\`\`\`\n\n`;
        break;
      }
      case 'math':
        md += `$$\n${rawContent}\n$$\n\n`;
        break;
      case 'diagram':
        md += `\`\`\`mermaid\nflowchart LR\n${rawContent}\n\`\`\`\n\n`;
        break;
      case 'image': {
        const cap = block.properties?.caption || rawContent || 'Image';
        const src = block.properties?.imageData || '';
        md += src ? `![${cap}](${src})\n\n` : `![${cap}]()\n\n`;
        break;
      }
      case 'table': {
        const rows = block.properties?.tableData || [];
        if (rows.length > 0) {
          const esc = (s: string) => (s || '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
          md += '| ' + rows[0].map(esc).join(' | ') + ' |\n';
          md += '| ' + rows[0].map(() => '---').join(' | ') + ' |\n';
          for (let r = 1; r < rows.length; r++) {
            md += '| ' + rows[r].map(esc).join(' | ') + ' |\n';
          }
          md += '\n';
        }
        break;
      }
      case 'database': {
        const dbData = block.properties?.databaseData;
        if (dbData && dbData.columns && dbData.columns.length > 0) {
          const esc = (s: string) => (s || '').replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');
          const colNames = dbData.columns.map((c: any) => esc(c.name || ''));
          md += '| ' + colNames.join(' | ') + ' |\n';
          md += '| ' + dbData.columns.map(() => '---').join(' | ') + ' |\n';
          for (const row of dbData.rows || []) {
            const rowVals = dbData.columns.map((col: any) => {
              const val = row[col.id];
              let displayVal = val !== undefined && val !== null ? String(val) : '';
              if (col.type === 'status' && col.options) {
                const opt = col.options.find((o: any) => o.id === val);
                if (opt) displayVal = opt.label;
              } else if (col.type === 'checkbox') {
                displayVal = val ? '[x]' : '[ ]';
              }
              return esc(displayVal);
            });
            md += '| ' + rowVals.join(' | ') + ' |\n';
          }
          md += '\n';
        }
        break;
      }
      case 'toggle': {
        const bodyText = (block.properties as any)?.body ? serializeContent((block.properties as any).body) : '';
        md += `<details><summary>${rawContent}</summary>\n\n${bodyText ? bodyText + '\n\n' : ''}</details>\n\n`;
        break;
      }
      case 'divider': {
        md += `---\n\n`;
        break;
      }
      default:
        if (rawContent) md += `${rawContent}\n\n`;
        break;
    }
  }

  return md.trim() + '\n';
}

export function downloadFile(content: string | Uint8Array, filename: string, mimeType: string): void {
  const blob = new Blob([content as any], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function createWorkspaceBackupZip(pages: Page[]): Uint8Array {
  const files: Record<string, Uint8Array> = {};
  const usedNames = new Set<string>();

  pages.forEach((p, idx) => {
    const base = (p.title || `page_${idx + 1}`).replace(/[^a-z0-9_-]/gi, '_').slice(0, 60) || `page_${idx + 1}`;
    let fileName = `${base}.md`;
    let n = 2;
    while (usedNames.has(fileName)) {
      fileName = `${base}_${n++}.md`;
    }
    usedNames.add(fileName);
    files[`pages/${fileName}`] = strToU8(exportPageToMarkdown(p));
  });

  files['workspace.json'] = strToU8(JSON.stringify(pages, null, 2));
  return zipSync(files, { level: 6 });
}

export function exportWorkspaceToZip(pages: Page[]): void {
  const zipBytes = createWorkspaceBackupZip(pages);
  downloadFile(zipBytes, 'stylus_workspace_backup.zip', 'application/zip');
}

export function printPageToPdf(): void {
  window.print();
}
