export interface InboxItem {
  id: string;
  kind: 'note' | 'file';
  peerName: string;
  content: string;
  meta?: string;
  timestamp: number;
}

const STORAGE_KEY = 'webdrop_session_inbox_v1';
const MAX_ITEMS = 30;

export function getInboxItems(): InboxItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addInboxItem(item: Omit<InboxItem, 'id' | 'timestamp'>): InboxItem[] {
  const next: InboxItem = {
    ...item,
    id: 'in-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    timestamp: Date.now(),
  };
  const items = [next, ...getInboxItems()].slice(0, MAX_ITEMS);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
  return items;
}

export function clearInboxItems(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function extractFirstUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/i);
  return match ? match[0] : null;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
