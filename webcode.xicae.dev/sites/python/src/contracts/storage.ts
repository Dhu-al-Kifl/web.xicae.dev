/**
 * Storage Contracts & Keys
 * Local client-side storage invariants.
 * Strictly < 50 lines.
 */

export const FILE_KEY_PREFIX = 'webcode_file_';
export const REGISTRY_KEY = 'webcode_registry_v2';
export const SESSION_KEY = 'webcode_workspace_session';

export interface WorkspaceSession {
  activeFile: string | null;
  openTabs: string[];
  theme?: string;
  season?: string;
  timestamp: number;
}
