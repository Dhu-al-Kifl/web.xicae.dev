/**
 * Formats relational query results into clean ASCII tables with column headers and row counts.
 */
export function formatAsciiTable(columns: string[], values: any[][]): string {
  if (!columns || columns.length === 0) {
    return '(No columns returned)\n';
  }

  // Calculate width for each column based on header and max cell content
  const colWidths = columns.map((col, colIdx) => {
    let max = col.length;
    for (const row of values) {
      const cell = formatCell(row[colIdx]);
      if (cell.length > max) {
        max = cell.length;
      }
    }
    return Math.min(Math.max(max, 3), 60) + 2;
  });

  const sep = '+' + colWidths.map(w => '-'.repeat(w)).join('+') + '+';
  const header = '|' + columns.map((col, i) => {
    const text = truncateCell(col, colWidths[i] - 2);
    return ' ' + text.padEnd(colWidths[i] - 1);
  }).join('|') + '|';

  let table = sep + '\n' + header + '\n' + sep + '\n';
  for (const row of values) {
    const rowStr = '|' + columns.map((_, i) => {
      const cellText = truncateCell(formatCell(row[i]), colWidths[i] - 2);
      return ' ' + cellText.padEnd(colWidths[i] - 1);
    }).join('|') + '|';
    table += rowStr + '\n';
  }
  table += sep + '\n';
  const count = values.length;
  table += `(${count} ${count === 1 ? 'row' : 'rows'} in set)\n\n`;
  return table;
}

function formatCell(val: any): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

function truncateCell(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, Math.max(0, maxLen - 3)) + '...';
}
