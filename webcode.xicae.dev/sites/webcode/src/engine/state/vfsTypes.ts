/**
 * VFS File Types and Definitions
 * Client-Side Web Architecture
 * Strictly < 300 lines rule.
 */

export interface VFSFile {
  id: string; // Canonical path (normalized)
  name: string; // Display name / path
  content: string;
  languageId: string;
  isBinary?: boolean;
  updatedAt?: number;
}

export type VirtualFile = VFSFile;

export type VFSListener = (
  files: VFSFile[],
  activeFileId: string | null,
  splitActiveFileId: string | null
) => void;
