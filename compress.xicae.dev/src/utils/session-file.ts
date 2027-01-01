/**
 * session-file.ts - Convenience alias for session-handoff.ts
 */
export {
  saveActiveSessionFile,
  getActiveSessionFile,
  consumeActiveSessionFile,
  clearActiveSessionFile,
  detectRedirectTarget
} from './session-handoff';
