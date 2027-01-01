/**
 * Workspace Session Storage Manager
 * Local persistence for active tabs, split layouts, and editor state.
 * Strictly < 60 lines.
 */
import { get, set } from 'idb-keyval';
import { safeStorage } from './safeStorage';
import { errorStore } from '../state/errorStore';
import { SESSION_KEY, type WorkspaceSession } from '../../contracts/storage';

export class SessionStorageManager {
  async saveSession(session: WorkspaceSession): Promise<void> {
    try {
      const serialized = JSON.stringify(session);
      safeStorage.setItem(SESSION_KEY, serialized);
      if (typeof indexedDB !== 'undefined') {
        await set(SESSION_KEY, serialized);
      }
    } catch (e) {
      console.warn('[WebCode Storage] Session save failed:', e);
      errorStore.recordError('storage:saveSession', e);
    }
  }

  async loadSession(): Promise<WorkspaceSession | null> {
    try {
      const cached = safeStorage.getItem(SESSION_KEY);
      if (cached) return JSON.parse(cached);

      if (typeof indexedDB !== 'undefined') {
        const stored = await get<string>(SESSION_KEY);
        if (stored) return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('[WebCode Storage] Session load failed:', e);
      errorStore.recordError('storage:loadSession', e);
    }
    return null;
  }
}

export const sessionManager = new SessionStorageManager();
