import { vfs } from '../engine/state/vfs';
import { errorStore } from '../engine/state/errorStore';
import { executeActiveCode } from '../engine/ui/codeExecutor';
import { getTerminalText } from '../engine/ui/TerminalManager';

type McpEntry = Record<string, unknown>;

function registerMcp(tools: McpEntry[], resources: McpEntry[] = []): void {
  const w = window as unknown as {
    __XICAE_MCP__?: { registerSiteTools?: (t: McpEntry[]) => void; registerSiteResources?: (r: McpEntry[]) => void };
    __XICAE_PENDING_SITE_TOOLS__?: McpEntry[];
    __XICAE_PENDING_SITE_RESOURCES__?: McpEntry[];
  };
  if (w.__XICAE_MCP__?.registerSiteTools) w.__XICAE_MCP__.registerSiteTools(tools);
  else (w.__XICAE_PENDING_SITE_TOOLS__ = w.__XICAE_PENDING_SITE_TOOLS__ || []).push(...tools);
  if (resources.length) {
    if (w.__XICAE_MCP__?.registerSiteResources) w.__XICAE_MCP__.registerSiteResources(resources);
    else (w.__XICAE_PENDING_SITE_RESOURCES__ = w.__XICAE_PENDING_SITE_RESOURCES__ || []).push(...resources);
  }
}

export function initWebCodeMcp(): void {
  if (typeof window === 'undefined') return;

  const tools: McpEntry[] = [
    {
      name: 'webcode_fs_list',
      description: 'List files in the WebCode VFS workspace along with active file ID and project ID.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: () => ({
        projectId: vfs.getProjectId(),
        activeFile: vfs.getActiveFile()?.id || null,
        files: vfs.getUserFiles().map((f) => ({ id: f.id, name: f.name, languageId: f.languageId, bytes: f.content.length })),
      }),
    },
    {
      name: 'webcode_fs_read',
      description: 'Read a file from the WebCode VFS (defaults to active file).',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: { id: { type: 'string' } } },
      execute: (args: Record<string, unknown>) => {
        const file = args.id
          ? vfs.getFiles().find((f) => f.id === String(args.id))
          : vfs.getActiveFile();
        if (file) return { id: file.id, languageId: file.languageId, content: file.content };
        const cm = document.querySelector<HTMLElement>('.cm-content');
        return cm ? { id: 'dom-editor', content: cm.innerText } : { ok: false, error: 'No file or editor active' };
      },
    },
    {
      name: 'webcode_fs_write',
      description: 'Create or update a file inside WebCode VFS and optionally activate it in the editor.',
      inputSchema: {
        type: 'object',
        required: ['id', 'content'],
        properties: {
          id: { type: 'string' },
          content: { type: 'string' },
          languageId: { type: 'string' },
          activate: { type: 'boolean' },
        },
      },
      execute: async (args: Record<string, unknown>) => {
        const id = String(args.id || '').trim();
        const content = String(args.content ?? '');
        if (!id) return { ok: false, error: 'id required' };
        const existing = vfs.getFiles().find((f) => f.id === id);
        if (existing) {
          vfs.updateFileContent(id, content);
          await vfs.flush(id);
          if (args.activate !== false) vfs.setActiveFile(id);
        } else {
          await vfs.createFile(id, typeof args.languageId === 'string' ? args.languageId : undefined, content, args.activate !== false);
        }
        return { ok: true, id, bytes: content.length };
      },
    },
    {
      name: 'webcode_fs_delete',
      description: 'Delete a file from WebCode VFS.',
      inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } },
      execute: async (args: Record<string, unknown>) => {
        const id = String(args.id || '').trim();
        if (!id) return { ok: false, error: 'id required' };
        await vfs.deleteFile(id);
        return { ok: true, deleted: id };
      },
    },
    {
      name: 'webcode_run',
      description: 'Execute the active (or specified) WebCode file in the in-browser runtime and return terminal output + errors.',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Optional file ID to activate before running.' },
          waitMs: { type: 'number' },
        },
      },
      execute: async (args: Record<string, unknown>) => {
        if (typeof args.id === 'string' && args.id.trim()) {
          vfs.setActiveFile(args.id.trim());
        }
        const timeoutMs = Math.min(Math.max(Number(args.waitMs || 10000), 1000), 25000);
        await Promise.race([
          executeActiveCode(null),
          new Promise((r) => setTimeout(r, timeoutMs)),
        ]);
        const xtermText = getTerminalText();
        const outEl = document.querySelector<HTMLElement>('#panel-terminal, #terminalOutput, .terminal-output');
        return {
          ok: true,
          activeFile: vfs.getActiveFile()?.id || null,
          output: (xtermText || outEl?.innerText || '').slice(0, 6000) || null,
          errors: errorStore.getRecentErrors(),
        };
      },
    },
    {
      name: 'webcode_get_diagnostics',
      description: 'Read WebCode errorStore telemetry and terminal output without running code.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        const outEl = document.querySelector<HTMLElement>('#panel-terminal, #terminalOutput, .terminal-output');
        return {
          errors: errorStore.getRecentErrors(),
          terminalText: (getTerminalText() || outEl?.innerText || '').slice(0, 4000) || null,
        };
      },
    },
  ];

  const resources: McpEntry[] = [
    {
      uri: 'xicae://webcode/files',
      name: 'WebCode VFS Files',
      description: 'Current files in the active WebCode workspace.',
      mimeType: 'application/json',
      read: () => JSON.stringify(vfs.getUserFiles().map((f) => ({ id: f.id, languageId: f.languageId, content: f.content })), null, 2),
    },
  ];

  registerMcp(tools, resources);
}

initWebCodeMcp();
