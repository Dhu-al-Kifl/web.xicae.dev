import type { Page } from '../../types/workspace';

export function buildWorkspaceGraphSvg(pages: Page[], activePageId: string | null): string {
  const activePages = pages.filter((p) => !p.isArchived);
  if (activePages.length === 0) {
    return '<div class="text-xs font-mono text-center py-8" style="color: var(--stylus-ink-muted);">No pages yet</div>';
  }

  const width = 560;
  const height = 340;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.34;

  const positions = new Map<string, { x: number; y: number }>();
  activePages.forEach((p, idx) => {
    if (activePages.length === 1) {
      positions.set(p.id, { x: cx, y: cy });
      return;
    }
    const angle = (idx / activePages.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(p.id, {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    });
  });

  const links: Array<{ from: string; to: string }> = [];
  activePages.forEach((src) => {
    const joined = (src.blocks || []).map((b) => b.content || '').join(' ');
    activePages.forEach((dst) => {
      if (src.id === dst.id) return;
      const titleLower = (dst.title || '').trim().toLowerCase();
      const linkedById = joined.includes(`data-page-id="${dst.id}"`);
      const linkedByTitle = titleLower.length > 1 && joined.toLowerCase().includes(`[[${titleLower}]]`);
      const linkedByParent = dst.parentId === src.id;
      if (linkedById || linkedByTitle || linkedByParent) {
        links.push({ from: src.id, to: dst.id });
      }
    });
  });

  const linkLines = links
    .map((l) => {
      const a = positions.get(l.from);
      const b = positions.get(l.to);
      if (!a || !b) return '';
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgba(217, 119, 6, 0.45)" stroke-width="1.5" />`;
    })
    .join('');

  const nodeCircles = activePages
    .map((p) => {
      const pos = positions.get(p.id)!;
      const isCurrent = p.id === activePageId;
      const label = (p.title || 'Untitled').slice(0, 18);
      return `
        <g data-graph-page="${p.id}" style="cursor: pointer;">
          <circle cx="${pos.x}" cy="${pos.y}" r="${isCurrent ? 16 : 12}" fill="${isCurrent ? '#d97706' : '#141418'}" stroke="${isCurrent ? '#ebe3d5' : 'rgba(235,227,213,0.28)'}" stroke-width="1.6" />
          <text x="${pos.x}" y="${pos.y + 4}" font-size="11" text-anchor="middle">${p.icon || '📄'}</text>
          <text x="${pos.x}" y="${pos.y + 29}" fill="#ebe3d5" font-size="11" font-family="monospace" text-anchor="middle">${label.replace(/</g, '&lt;')}</text>
        </g>
      `;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="w-full h-auto" xmlns="http://www.w3.org/2000/svg">${linkLines}${nodeCircles}</svg>`;
}
