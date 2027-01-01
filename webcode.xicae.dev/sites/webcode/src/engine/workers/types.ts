export interface ExecutionRequest {
  id: string;
  language: 'python' | 'javascript' | 'cpp' | 'html' | 'sqlite' | 'sql' | 'pip' | string;
  filename?: string;
  code: string;
  files?: { name: string; content: string; id?: string; languageId?: string; updatedAt?: number }[];
  stdin?: string;
  timeoutMs?: number;
  resetDb?: boolean;
}

export interface ExecutionResponse {
  id: string;
  success: boolean;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  memoryUsageMb?: number;
  isTimeout?: boolean;
}

export interface StreamChunk {
  id: string;
  type: 'stdout' | 'stderr' | 'status';
  chunk: string;
}
