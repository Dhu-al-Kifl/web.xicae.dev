export type AgentType = 'antigravity' | 'claude' | 'opencode';

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  agent: AgentType;
  timestamp: number;
  toolCall?: {
    id: string;
    toolName: string;
    arguments: Record<string, unknown>;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
  };
}

export interface FileEntry {
  name: string;
  path: string;
  is_dir: boolean;
  size: number;
}

export interface ApkAnalysisResult {
  package_name: string;
  frameworks: string[];
  permissions: string[];
  native_libraries: string[];
  architectures: string[];
  has_hermes_bytecode: boolean;
  hermes_version?: number;
  total_dex_files: number;
  entry_points: string[];
  is_debuggable: boolean;
  allows_backup: boolean;
  security_warnings: string[];
}

export interface ReaSkillInfo {
  name: string;
  description: string;
  path: string;
}

export type ActiveTab = 'chat' | 'terminal' | 'editor' | 'browser' | 'rea' | 'files' | 'settings';
