import { WorkspaceDB } from '../scripts/storage/db';
import type { Page } from '../types/workspace';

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

export function initStylusMcp(): void {
  if (typeof window === 'undefined') return;
  let dbReady: Promise<WorkspaceDB> | null = null;

  const getDb = () => {
    if (!dbReady) {
      dbReady = (async () => {
        const db = new WorkspaceDB();
        await db.init();
        return db;
      })();
    }
    return dbReady;
  };

  const tools: McpEntry[] = [
    {
      name: 'stylus_notes_list',
      description: 'List all workspace pages stored in Stylus IndexedDB and read active scratchpad text.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const db = await getDb();
        const pages = await db.getAllPages();
        const ta = document.querySelector('textarea');
        return {
          activeScratchpad: ta ? ta.value : null,
          pages: pages.map((p) => ({ id: p.id, title: p.title, blocks: p.blocks.length, updatedAt: p.updatedAt })),
        };
      },
    },
    {
      name: 'stylus_note_read',
      description: 'Read full block content of a Stylus workspace page by ID.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } },
      execute: async (args: Record<string, unknown>) => {
        const db = await getDb();
        const page = await db.getPage(String(args.id || ''));
        return page || { ok: false, error: 'Page not found' };
      },
    },
    {
      name: 'stylus_note_write',
      description: 'Create or update a Stylus workspace page in IndexedDB.',
      inputSchema: {
        type: 'object',
        required: ['title', 'lines'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          lines: { type: 'array', items: { type: 'string' } },
        },
      },
      execute: async (args: Record<string, unknown>) => {
        const db = await getDb();
        const now = Date.now();
        const id = String(args.id || `page_${now}`);
        const lines = Array.isArray(args.lines) ? args.lines : [String(args.lines || '')];
        const page: Page = {
          id,
          parentId: null,
          title: String(args.title || 'Untitled'),
          createdAt: now,
          updatedAt: now,
          blocks: lines.map((line, idx) => ({
            id: `blk_${now}_${idx}`,
            type: 'paragraph',
            content: String(line),
          })),
        };
        await db.savePage(page);
        return { ok: true, id, blocks: page.blocks.length };
      },
    },
    {
      name: 'stylus_set_active',
      description: 'Write text directly into the active Stylus landing scratchpad editor.',
      inputSchema: { type: 'object', required: ['content'], properties: { content: { type: 'string' } } },
      execute: (args: Record<string, unknown>) => {
        const ta = document.querySelector('textarea');
        if (!ta) return { ok: false, error: 'No active scratchpad textarea found' };
        ta.value = String(args.content ?? '');
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        return { ok: true, length: ta.value.length };
      },
    },
  ];

  const resources: McpEntry[] = [
    {
      uri: 'xicae://stylus/pages',
      name: 'Stylus Workspace Pages',
      description: 'All pages stored in Stylus IndexedDB.',
      mimeType: 'application/json',
      read: async () => JSON.stringify(await (await getDb()).getAllPages(), null, 2),
    },
  ];

  registerMcp(tools, resources);
}

initStylusMcp();
