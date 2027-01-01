/**
 * Toast Notification Manager
 */
export function showToast(msg: string, icon = '✓', duration = 2400) {
  const existing = document.getElementById('webcode-live-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'webcode-live-toast';
  toast.className = 'fixed bottom-8 right-8 bg-slate-900/95 dark:bg-[#161c28]/95 text-white text-xs px-4 py-2.5 rounded-xl shadow-2xl z-50 flex items-center gap-2.5 font-medium border border-white/10 dark:border-white/20 backdrop-blur-xl animate-fade-in-up';
  const iconEl = document.createElement('span');
  iconEl.className = 'text-blue-400 font-bold';
  iconEl.textContent = String(icon ?? '');
  const msgEl = document.createElement('span');
  msgEl.textContent = String(msg ?? '');
  toast.append(iconEl, ' ', msgEl);
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), duration);
}
