/**
 * Block Dissolve Overlay Engine — WebCode IDE
 * Fullscreen geometric pixel grid (#spatial-pixel-grid) with theme accent edge glow.
 * Strictly < 180 lines. Zero layout distortion.
 */

export interface GridInfo {
  container: HTMLDivElement;
  blocks: HTMLDivElement[];
  cols: number;
  rows: number;
}

const GRID_CONTAINER_ID = 'spatial-pixel-grid';

export function calculateGridDimensions(): { cols: number; rows: number } {
  if (typeof window === 'undefined') return { cols: 10, rows: 10 };
  const w = window.innerWidth;
  const h = window.innerHeight;
  // Responsive block size: ~40px on mobile (<768px), ~50px on desktop
  const blockSize = w < 768 ? 40 : 50;
  const cols = Math.max(6, Math.ceil(w / blockSize));
  const rows = Math.max(6, Math.ceil(h / blockSize));
  return { cols, rows };
}

export function getGridCoordinates(
  x: number,
  y: number,
  cols: number,
  rows: number
): { originCol: number; originRow: number } {
  if (typeof window === 'undefined') {
    return { originCol: Math.floor(cols / 2), originRow: Math.floor(rows / 2) };
  }
  const safeX = Math.max(0, Math.min(window.innerWidth, x));
  const safeY = Math.max(0, Math.min(window.innerHeight, y));
  const originCol = Math.min(cols - 1, Math.max(0, Math.floor((safeX / window.innerWidth) * cols)));
  const originRow = Math.min(rows - 1, Math.max(0, Math.floor((safeY / window.innerHeight) * rows)));
  return { originCol, originRow };
}

export function createPixelGrid(cols: number, rows: number, initialCovered = false): GridInfo {
  removePixelGrid();

  const container = document.createElement('div');
  container.id = GRID_CONTAINER_ID;
  container.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    z-index: 99999;
    pointer-events: none;
    display: grid;
    grid-template-columns: repeat(${cols}, 1fr);
    grid-template-rows: repeat(${rows}, 1fr);
    overflow: hidden;
  `;

  const total = cols * rows;
  const blocks: HTMLDivElement[] = [];
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < total; i++) {
    const block = document.createElement('div');
    block.className = 'spatial-pixel-block';
    block.style.cssText = `
      background: var(--season-sky-bg, #0b0f19);
      border: 1px solid var(--season-card-border, rgba(255, 255, 255, 0.08));
      box-shadow: inset 0 0 12px var(--season-accent, rgba(245, 158, 11, 0.15));
      box-sizing: border-box;
      opacity: ${initialCovered ? '1' : '0'};
      transform: scale(${initialCovered ? '1.02' : '0'});
      will-change: transform, opacity;
    `;
    fragment.appendChild(block);
    blocks.push(block);
  }

  container.appendChild(fragment);
  document.body.appendChild(container);

  return { container, blocks, cols, rows };
}

export function removePixelGrid(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(GRID_CONTAINER_ID);
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
}
