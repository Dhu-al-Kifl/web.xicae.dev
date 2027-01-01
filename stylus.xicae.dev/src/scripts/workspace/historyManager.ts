import type { Page, PageCommit } from '../../types/workspace';
import { workspaceDb } from '../storage/db';
import { createId } from '../storage/defaultData';

function clonePage(page: Page): Page {
  return JSON.parse(JSON.stringify(page));
}

function countWords(page: Page): number {
  const txt = (page.blocks || [])
    .map((b) => (b.content || '').replace(/<[^>]*>/g, ' '))
    .join(' ')
    .trim();
  return txt ? txt.split(/\s+/).filter(Boolean).length : 0;
}

export class PageHistoryStack {
  private undoByPage: Map<string, Page[]> = new Map();
  private redoByPage: Map<string, Page[]> = new Map();
  private maxDepth = 40;

  public push(page: Page): void {
    const stack = this.undoByPage.get(page.id) || [];
    const copy = clonePage(page);
    const last = stack[stack.length - 1];
    if (last && JSON.stringify(last.blocks) === JSON.stringify(copy.blocks) && last.title === copy.title) {
      return;
    }
    stack.push(copy);
    if (stack.length > this.maxDepth) stack.shift();
    this.undoByPage.set(page.id, stack);
    this.redoByPage.set(page.id, []);
  }

  public undo(current: Page): Page | null {
    const undoStack = this.undoByPage.get(current.id);
    if (!undoStack || undoStack.length === 0) return null;
    const prev = undoStack.pop()!;
    const redoStack = this.redoByPage.get(current.id) || [];
    redoStack.push(clonePage(current));
    this.redoByPage.set(current.id, redoStack);
    return clonePage(prev);
  }

  public redo(current: Page): Page | null {
    const redoStack = this.redoByPage.get(current.id);
    if (!redoStack || redoStack.length === 0) return null;
    const next = redoStack.pop()!;
    const undoStack = this.undoByPage.get(current.id) || [];
    undoStack.push(clonePage(current));
    this.undoByPage.set(current.id, undoStack);
    return clonePage(next);
  }

  public status(pageId: string | null): { canUndo: boolean; canRedo: boolean } {
    if (!pageId) return { canUndo: false, canRedo: false };
    return {
      canUndo: (this.undoByPage.get(pageId)?.length || 0) > 0,
      canRedo: (this.redoByPage.get(pageId)?.length || 0) > 0,
    };
  }
}

export async function recordPageCommit(page: Page, message: string, force = false): Promise<PageCommit | null> {
  const existing = await workspaceDb.getCommits(page.id);
  const latest = existing[0];
  const serialized = JSON.stringify({ title: page.title, blocks: page.blocks });
  if (!force && latest) {
    const latestSig = JSON.stringify({ title: latest.snapshot.title, blocks: latest.snapshot.blocks });
    if (serialized === latestSig) return null;
    if (Date.now() - latest.createdAt < 20000) return null;
  }

  const commit: PageCommit = {
    id: `c_${createId()}`,
    pageId: page.id,
    message: message.trim() || 'Auto checkpoint',
    createdAt: Date.now(),
    blockCount: page.blocks.length,
    wordCount: countWords(page),
    snapshot: clonePage(page),
  };
  await workspaceDb.saveCommit(commit);

  // Keep latest 25 snapshots per page
  const all = await workspaceDb.getCommits(page.id);
  for (const stale of all.slice(25)) {
    await workspaceDb.deleteCommit(stale.id);
  }
  return commit;
}

export function formatRelativeTime(ts: number): string {
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(ts).toLocaleDateString();
}
