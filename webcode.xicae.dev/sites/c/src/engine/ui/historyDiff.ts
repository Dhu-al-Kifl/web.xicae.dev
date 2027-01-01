/**
 * Diff Computation & HTML Rendering for Local History
 */
export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Line-by-line LCS Diff algorithm
 */
export function computeDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const m = oldLines.length;
  const n = newLines.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (oldLines[i] === newLines[j]) {
        dp[i + 1][j + 1] = dp[i][j] + 1;
      } else {
        dp[i + 1][j + 1] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const diff: DiffLine[] = [];
  let i = m, j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      diff.unshift({
        type: 'unchanged',
        text: oldLines[i - 1],
        oldLineNumber: i,
        newLineNumber: j
      });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({
        type: 'added',
        text: newLines[j - 1],
        newLineNumber: j
      });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      diff.unshift({
        type: 'removed',
        text: oldLines[i - 1],
        oldLineNumber: i
      });
      i--;
    }
  }

  return diff;
}

/**
 * Render diff markup into a container
 */
export function renderDiffHtml(diffLines: DiffLine[]): { html: string; additions: number; deletions: number } {
  let additions = 0;
  let deletions = 0;

  const rows = diffLines.map(l => {
    if (l.type === 'added') {
      additions++;
      return `<div class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-start gap-3">
        <span class="text-emerald-500 select-none font-bold shrink-0">+</span>
        <span class="whitespace-pre-wrap break-all">${escapeHtml(l.text) || ' '}</span>
      </div>`;
    } else if (l.type === 'removed') {
      deletions++;
      return `<div class="px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 flex items-start gap-3">
        <span class="text-rose-500 select-none font-bold shrink-0">-</span>
        <span class="whitespace-pre-wrap break-all">${escapeHtml(l.text) || ' '}</span>
      </div>`;
    } else {
      return `<div class="px-2 py-0.5 text-slate-600 dark:text-slate-400 flex items-start gap-3">
        <span class="opacity-30 select-none shrink-0">&nbsp;</span>
        <span class="whitespace-pre-wrap break-all">${escapeHtml(l.text) || ' '}</span>
      </div>`;
    }
  }).join('');

  return { html: rows, additions, deletions };
}
