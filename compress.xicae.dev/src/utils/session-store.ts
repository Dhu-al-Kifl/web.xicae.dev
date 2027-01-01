/**
 * Local session store using IndexedDB.
 * Retains active media file across routes without network egress.
 * Re-exports unified implementation from session-handoff.ts
 */
export {
  saveActiveSessionFile,
  getActiveSessionFile,
  consumeActiveSessionFile,
  clearActiveSessionFile,
  detectRedirectTarget
} from './session-handoff';
