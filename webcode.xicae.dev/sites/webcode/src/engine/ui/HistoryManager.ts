import { vfs } from '../state/vfs';
import { SoundManager } from './SoundManager';
import { computeDiff, renderDiffHtml, type DiffLine } from './historyDiff';
import { normalizePath } from '../storage/pathUtils';

export type { DiffLine };

export interface FileSnapshot {
  id: string;
  filename: string;
  originalName: string;
  timestamp: string;
  dateObj: Date;
  content: string;
}

export class HistoryManager {
  private static modalOpen = false;

  /**
   * Save a snapshot of the current active file
   */
  public static async createSnapshot(explicitLabel?: string): Promise<boolean> {
    const active = vfs.getActiveFile();
    if (!active) return false;

    const cleanName = normalizePath(active.name);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const label = explicitLabel ? `_${explicitLabel}` : '';
    const historyPath = `.webcode/history/${cleanName}_${timestamp}${label}.txt`;

    await vfs.createFile(historyPath, undefined, active.content, false);

    // Enforce 20-snapshot FIFO limit per file
    try {
      const existing = this.getSnapshotsForActiveFile();
      if (existing.length > 20) {
        for (let i = 20; i < existing.length; i++) {
          vfs.deleteFile(existing[i].filename).catch(() => {});
        }
      }
    } catch {}

    if (explicitLabel !== 'pre-run') {
      SoundManager.playPop();
    }
    return true;
  }

  /**
   * Get all snapshots for the currently active file
   */
  public static getSnapshotsForActiveFile(): FileSnapshot[] {
    const active = vfs.getActiveFile();
    if (!active) return [];

    const cleanName = normalizePath(active.name);
    const prefix = `.webcode/history/${cleanName}_`;
    const files = vfs.getFiles();
    const snapshots: FileSnapshot[] = [];

    files.forEach(f => {
      const fName = normalizePath(f.name);
      if (fName.startsWith(prefix) && fName.endsWith('.txt')) {
        const rawTime = fName.slice(prefix.length, -4);
        const isoString = rawTime.split('_')[0].replace(/-/g, (match, offset) => {
          if (offset === 4 || offset === 7) return '-';
          if (offset === 13 || offset === 16) return ':';
          if (offset === 19) return '.';
          return match;
        });
        const dateObj = new Date(isoString);

        snapshots.push({
          id: f.id,
          filename: fName,
          originalName: cleanName,
          timestamp: isNaN(dateObj.getTime())
            ? rawTime
            : dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) +
              ' · ' +
              dateObj.toLocaleDateString(),
          dateObj: isNaN(dateObj.getTime()) ? new Date(0) : dateObj,
          content: f.content
        });
      }
    });

    snapshots.sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime());
    return snapshots;
  }

  public static computeDiff(oldText: string, newText: string): DiffLine[] {
    return computeDiff(oldText, newText);
  }

  /**
   * Open the Time Machine UI modal
   */
  public static openHistoryModal() {
    const active = vfs.getActiveFile();
    if (!active) {
      alert('Please open a file first to view its history.');
      return;
    }

    let backdrop = document.getElementById('history-modal-backdrop');
    if (!backdrop) {
      this.createModalDom();
      backdrop = document.getElementById('history-modal-backdrop');
    }

    if (!backdrop) return;
    this.modalOpen = true;
    backdrop.classList.remove('hidden');

    const modal = document.getElementById('history-modal');
    if (modal) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' });
      modal.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(0.96)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 160, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' }
      );
    }

    this.renderSnapshotsList();
  }

  public static closeHistoryModal() {
    const backdrop = document.getElementById('history-modal-backdrop');
    const modal = document.getElementById('history-modal');
    if (backdrop && this.modalOpen) {
      if (modal) {
        modal.animate(
          [
            { opacity: 1, transform: 'translateY(0) scale(1)' },
            { opacity: 0, transform: 'translateY(10px) scale(0.96)' },
          ],
          { duration: 100, fill: 'forwards' }
        );
      }
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.then(() => {
        backdrop.classList.add('hidden');
        this.modalOpen = false;
      });
    }
  }

  private static renderSnapshotsList(selectedSnapshotId?: string) {
    const snapshots = this.getSnapshotsForActiveFile();
    const active = vfs.getActiveFile();
    const listElem = document.getElementById('history-snapshot-list');
    const diffContainer = document.getElementById('history-diff-view');
    const titleElem = document.getElementById('history-file-title');
    const restoreBtn = document.getElementById('history-restore-btn') as HTMLButtonElement;

    if (titleElem && active) {
      titleElem.textContent = `${active.name} — Local History (${snapshots.length} revisions)`;
    }

    if (!listElem || !diffContainer) return;
    listElem.innerHTML = '';

    if (snapshots.length === 0) {
      listElem.innerHTML = `
        <div class="p-6 text-center text-slate-400 dark:text-slate-500 text-xs">
          <span class="text-2xl block mb-2">⏱️</span>
          No history snapshots saved yet.<br/>Press <kbd class="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-[10px]">⌘S</kbd> to save snapshots.
        </div>
      `;
      diffContainer.innerHTML = `
        <div class="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-xs">
          <span>Save revisions to compare and restore past code states.</span>
        </div>
      `;
      if (restoreBtn) restoreBtn.disabled = true;
      return;
    }

    const currentSelectedId = selectedSnapshotId || snapshots[0].id;
    const selectedSnapshot = snapshots.find(s => s.id === currentSelectedId) || snapshots[0];

    snapshots.forEach((snap, idx) => {
      const isSelected = snap.id === selectedSnapshot.id;
      const item = document.createElement('div');
      item.className = `p-2.5 rounded-xl cursor-pointer transition-all border text-xs ${
        isSelected
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 font-medium'
          : 'bg-white/[0.03] border-white/10 hover:border-white/20 text-zinc-300'
      }`;

      item.innerHTML = `
        <div class="flex items-center justify-between mb-1">
          <span class="font-semibold text-xs flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-emerald-400' : 'bg-zinc-500'}"></span>
            ${idx === 0 ? 'Latest Revision' : `Revision #${snapshots.length - idx}`}
          </span>
          <span class="text-[10px] opacity-70 font-mono">${snap.timestamp.split(' · ')[0]}</span>
        </div>
        <div class="text-[10px] text-zinc-500 font-mono">${snap.timestamp.split(' · ')[1] || ''}</div>
      `;

      item.onclick = () => {
        this.renderSnapshotsList(snap.id);
      };

      listElem.appendChild(item);
    });

    if (active && selectedSnapshot) {
      const diffLines = computeDiff(selectedSnapshot.content, active.content);
      const { html, additions, deletions } = renderDiffHtml(diffLines);

      diffContainer.innerHTML = `
        <div class="p-2.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between text-[11px] text-zinc-300">
          <span class="font-mono">Snapshot vs Current</span>
          <div class="flex items-center gap-2 font-mono text-[10px]">
            <span class="text-emerald-400 font-bold">+${additions}</span>
            <span class="text-rose-400 font-bold">-${deletions}</span>
          </div>
        </div>
        <div class="flex-1 overflow-y-auto font-mono text-[11px] p-2.5 space-y-0.5">
          ${html}
        </div>
      `;

      if (restoreBtn) {
        restoreBtn.disabled = false;
        restoreBtn.onclick = async () => {
          if (confirm(`Restore snapshot from ${selectedSnapshot.timestamp}?\nCurrent changes will be archived.`)) {
            await this.createSnapshot('pre-restore');
            vfs.updateFileContent(active.id, selectedSnapshot.content);
            await vfs.flush(active.id);
            window.dispatchEvent(new CustomEvent('webcode:file-restored', {
              detail: { fileId: active.id, content: selectedSnapshot.content }
            }));
            SoundManager.playSuccess();
            this.closeHistoryModal();
          }
        };
      }
    }
  }

  private static createModalDom() {
    const div = document.createElement('div');
    div.id = 'history-modal-backdrop';
    div.className = 'fixed inset-0 bg-black/75 z-[110] flex items-center justify-center p-4 sm:p-6 select-none';
    div.innerHTML = `
      <div id="history-modal" class="w-full max-w-4xl h-[32rem] max-h-[85vh] bg-[#08090d] rounded-3xl shadow-[0_24px_70px_rgba(0,0,0,0.95)] border border-white/12 overflow-hidden flex flex-col">
        <div class="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-[#0b0d13]">
          <div class="flex items-center gap-2.5">
            <span class="w-7 h-7 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-emerald-400">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </span>
            <div>
              <h3 id="history-file-title" class="font-bold text-xs text-white">Local History</h3>
              <p class="text-[10px] text-zinc-400">View and restore previous revisions</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button id="history-take-snapshot-btn" class="px-3 py-1 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/10 text-zinc-200 text-xs font-medium cursor-pointer transition-colors">
              Save Snapshot
            </button>
            <button id="history-close-btn" class="w-7 h-7 rounded-xl hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white text-sm font-bold cursor-pointer">×</button>
          </div>
        </div>
        <div class="flex-1 flex flex-col sm:flex-row min-h-0 overflow-hidden">
          <div class="w-full sm:w-64 max-h-44 sm:max-h-none border-b sm:border-b-0 sm:border-r border-white/10 flex flex-col min-h-0 bg-[#06070b]">
            <div class="px-3 py-2 border-b border-white/[0.06] text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
              Checkpoints
            </div>
            <div id="history-snapshot-list" class="flex-1 overflow-y-auto p-2 space-y-1.5"></div>
          </div>
          <div class="flex-1 flex flex-col min-h-0 bg-[#07080c]">
            <div id="history-diff-view" class="flex-1 flex flex-col min-h-0 overflow-hidden"></div>
            <div class="p-3 border-t border-white/10 bg-[#0b0d13] flex items-center justify-between">
              <span class="text-[11px] text-zinc-500">Select a checkpoint to inspect diff</span>
              <button id="history-restore-btn" class="px-4 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none">
                Restore Revision
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(div);
    document.getElementById('history-close-btn')?.addEventListener('click', () => this.closeHistoryModal());
    div.addEventListener('click', (e) => {
      if (e.target === div) this.closeHistoryModal();
    });
    document.getElementById('history-take-snapshot-btn')?.addEventListener('click', async () => {
      await this.createSnapshot('manual');
      this.renderSnapshotsList();
    });
  }
}
