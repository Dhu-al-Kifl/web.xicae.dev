/**
 * Panel Resizer — Draggable divider between Editor and Terminal Drawer
 */
export function setupPanelResizer() {
  const terminalPanel = document.getElementById('desktop-terminal-panel');
  if (!terminalPanel) return;

  // Create or attach resize handle at the top of the terminal drawer
  let handle = document.getElementById('terminal-resize-handle');
  if (!handle) {
    handle = document.createElement('div');
    handle.id = 'terminal-resize-handle';
    handle.className = 'absolute -top-1.5 left-0 right-0 h-3 cursor-row-resize z-40 group flex items-center justify-center';
    handle.innerHTML = '<div class="w-12 h-1 bg-slate-700/60 group-hover:bg-blue-500 rounded-full transition-colors"></div>';
    terminalPanel.style.position = 'relative';
    terminalPanel.appendChild(handle);
  }

  let isDragging = false;
  let startY = 0;
  let startHeight = 0;

  const onMouseDown = (e: MouseEvent) => {
    isDragging = true;
    startY = e.clientY;
    startHeight = terminalPanel.offsetHeight;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const deltaY = startY - e.clientY;
    const newHeight = Math.max(80, Math.min(window.innerHeight * 0.75, startHeight + deltaY));
    terminalPanel.style.height = `${newHeight}px`;
  };

  const onMouseUp = () => {
    if (isDragging) {
      isDragging = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  };

  handle.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);

  // Toggle terminal height button
  const toggleBtn = document.getElementById('desktop-toggle-terminal-size');
  let isExpanded = false;
  toggleBtn?.addEventListener('click', () => {
    isExpanded = !isExpanded;
    terminalPanel.style.height = isExpanded ? '360px' : '176px';
  });
}
