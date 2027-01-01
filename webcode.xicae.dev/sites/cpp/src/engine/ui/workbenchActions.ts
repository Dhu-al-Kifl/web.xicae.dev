/**
 * Workbench UI Actions — Button handlers, modals, and panel navigation
 */
import { vfs } from '../state/vfs';
import { clearTerminal, promptTerminal } from './TerminalManager';
import { ShareManager } from './ShareManager';
import { SoundManager } from './SoundManager';
import { showToast } from './toastManager';
import { gitManager } from './gitManager';
import JSZip from 'jszip';
import type { CodeEditorManager } from '../editor/codemirror';

export function setupWorkbenchActions(getEditor: () => CodeEditorManager | null) {
  // Clear terminal
  document.getElementById('desktop-clear-output')?.addEventListener('click', () => {
    clearTerminal();
    promptTerminal();
    SoundManager.playPop();
  });

  // Sound toggle
  const soundBtn = document.getElementById('desktop-sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const updateSoundUI = () => {
    if (soundIcon) soundIcon.textContent = SoundManager.isEnabled() ? '🔊' : '🔇';
  };
  updateSoundUI();
  soundBtn?.addEventListener('click', () => {
    const isNowOn = SoundManager.toggle();
    updateSoundUI();
    showToast(isNowOn ? 'Sound enabled' : 'Sound muted', isNowOn ? '🔊' : '🔇');
  });

  // Share button
  document.getElementById('desktop-share-btn')?.addEventListener('click', async () => {
    const active = vfs.getActiveFile();
    const editor = getEditor();
    if (!active || !editor) return;
    SoundManager.playPop();
    await ShareManager.copyShareUrl({
      name: active.name,
      languageId: active.languageId,
      code: editor.getCode()
    });
    showToast('Playground URL copied to clipboard!', '🔗');
  });

  // Export ZIP button
  document.getElementById('desktop-export-btn')?.addEventListener('click', async () => {
    SoundManager.playPop();
    showToast('Exporting workspace ZIP...', '📦');
    try {
      await gitManager.downloadZip('webcode-workspace.zip');
      showToast('Workspace ZIP downloaded!', '✓');
    } catch {
      // Fallback to manual JSZip
      const zip = new JSZip();
      vfs.getFiles().forEach(f => zip.file(f.name, f.content));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'webcode-workspace.zip';
      a.click();
      URL.revokeObjectURL(url);
    }
  });

  // Modals: Shortcuts & About
  const setupModal = (btnId: string, modalId: string, closeId: string) => {
    const btn = document.getElementById(btnId);
    const modal = document.getElementById(modalId);
    const close = document.getElementById(closeId);
    btn?.addEventListener('click', () => {
      modal?.classList.remove('hidden');
      SoundManager.playPop();
    });
    close?.addEventListener('click', () => modal?.classList.add('hidden'));
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  };

  setupModal('desktop-shortcuts-btn', 'shortcuts-modal-backdrop', 'close-shortcuts-modal');
  setupModal('desktop-about-btn', 'about-modal-backdrop', 'close-about-modal');

  // Activity Bar Navigation switching
  const activityButtons = document.querySelectorAll('.activity-bar-btn');
  activityButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('data-panel');
      if (!panelId) return;

      // Update button active states
      activityButtons.forEach(b => {
        b.classList.remove('bg-white', 'dark:bg-white/10', 'text-blue-600', 'dark:text-blue-400');
        b.classList.add('text-slate-400', 'dark:text-slate-500');
        b.querySelector('.active-indicator')?.classList.add('hidden');
      });
      btn.classList.add('bg-white', 'dark:bg-white/10', 'text-blue-600', 'dark:text-blue-400');
      btn.classList.remove('text-slate-400', 'dark:text-slate-500');
      btn.querySelector('.active-indicator')?.classList.remove('hidden');

      // Switch panels
      document.querySelectorAll('.sidebar-panel').forEach(p => p.classList.add('hidden'));
      const targetPanel = document.getElementById(`sidebar-panel-${panelId}`);
      targetPanel?.classList.remove('hidden');

      SoundManager.playPop();
    });
  });

  // Template buttons
  document.querySelectorAll('.pkg-snippet-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const tid = btn.getAttribute('data-template-id');
      const templates: Record<string, { name: string; lang: string; code: string }> = {
        'html-canvas': {
          name: 'canvas.html',
          lang: 'html',
          code: '<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { margin: 0; background: #050505; display: flex; align-items: center; justify-content: center; height: 100vh; color: white; font-family: sans-serif; }\n    canvas { border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; }\n  </style>\n</head>\n<body>\n  <canvas id="c" width="400" height="300"></canvas>\n  <script>\n    const c = document.getElementById("c");\n    const ctx = c.getContext("2d");\n    let t = 0;\n    function draw() {\n      ctx.fillStyle = "rgba(5, 5, 5, 0.2)";\n      ctx.fillRect(0, 0, 400, 300);\n      for (let i = 0; i < 20; i++) {\n        const x = 200 + Math.cos(t + i * 0.3) * 100;\n        const y = 150 + Math.sin(t + i * 0.5) * 80;\n        ctx.beginPath();\n        ctx.arc(x, y, 6, 0, Math.PI * 2);\n        ctx.fillStyle = `hsl(${i * 18 + t * 50}, 80%, 60%)`;\n        ctx.fill();\n      }\n      t += 0.03;\n      requestAnimationFrame(draw);\n    }\n    draw();\n  </script>\n</body>\n</html>'
        },
        'python-ds': {
          name: 'data_science.py',
          lang: 'python',
          code: '# Python 3.12 WebAssembly Data Science\nimport math\n\ndata = [12, 15, 23, 42, 56, 78, 92, 105, 112, 140]\nmean = sum(data) / len(data)\nvariance = sum((x - mean) ** 2 for x in data) / len(data)\nstd_dev = math.sqrt(variance)\n\nprint(f"Sample Count: {len(data)}")\nprint(f"Mean:         {mean:.2f}")\nprint(f"Variance:     {variance:.2f}")\nprint(f"Std Dev:      {std_dev:.2f}")\n'
        },
        'sqlite-store': {
          name: 'store.sql',
          lang: 'sqlite',
          code: '-- SQLite 3.45 WebAssembly Storefront\nCREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, email TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL);\n\nINSERT INTO users VALUES (1, "Alice", "alice@xicae.dev"), (2, "Bob", "bob@xicae.dev");\nINSERT INTO orders VALUES (101, 1, 99.50), (102, 1, 149.00), (103, 2, 45.20);\n\nSELECT u.name, COUNT(o.id) as total_orders, SUM(o.amount) as total_spent\nFROM users u\nJOIN orders o ON u.id = o.user_id\nGROUP BY u.id;\n'
        }
      };

      const t = tid ? templates[tid] : null;
      if (t) {
        const file = await vfs.createFile(t.name, t.lang, t.code);
        if (file) vfs.setActiveFile(file.id);
        SoundManager.playSuccess();
        showToast(`Template loaded: ${t.name}`, '✨');
      }
    });
  });

  // Reset workspace
  document.getElementById('settings-reset-btn')?.addEventListener('click', async () => {
    if (confirm('Reset workspace to default files? This will clear all local changes.')) {
      const wb = document.getElementById('desktop-workbench');
      const lang = wb?.dataset.lang || 'javascript';
      const ext = wb?.dataset.ext || '.js';
      const code = decodeURIComponent(wb?.dataset.code || '');
      const entryName = ext === '.html' ? 'index.html' : ext === '.md' ? 'README.md' : `main${ext}`;
      await vfs.clearWorkspace();
      await vfs.createFile(entryName, lang, code || `// Workspace reset\n`);
      showToast('Workspace reset to defaults', '🧹');
    }
  });
}
