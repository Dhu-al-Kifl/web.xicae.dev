import { getInboxItems, clearInboxItems } from '../lib/inbox';

type McpEntry = Record<string, unknown>;

export function registerCommonWebDropMcp(): void {
  if (typeof window === 'undefined') return;
  const tools: McpEntry[] = [
    {
      name: 'webdrop_get_inbox',
      description: 'Read received notes and file transfers in the current WebDrop session.',
      annotations: { readOnlyHint: true },
      inputSchema: { type: 'object', properties: {} },
      execute: () => ({ items: getInboxItems() }),
    },
    {
      name: 'webdrop_clear_inbox',
      description: 'Clear WebDrop session inbox history.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        clearInboxItems();
        return { ok: true };
      },
    },
  ];
  const resources: McpEntry[] = [
    {
      uri: 'xicae://webdrop/inbox',
      name: 'WebDrop Session Inbox',
      description: 'Received notes and file transfers.',
      mimeType: 'application/json',
      read: () => JSON.stringify(getInboxItems(), null, 2),
    },
  ];
  const w = window as unknown as {
    __XICAE_MCP__?: { registerSiteTools?: (t: McpEntry[]) => void; registerSiteResources?: (r: McpEntry[]) => void };
    __XICAE_PENDING_SITE_TOOLS__?: McpEntry[];
    __XICAE_PENDING_SITE_RESOURCES__?: McpEntry[];
  };
  if (w.__XICAE_MCP__?.registerSiteTools) w.__XICAE_MCP__.registerSiteTools(tools);
  else (w.__XICAE_PENDING_SITE_TOOLS__ = w.__XICAE_PENDING_SITE_TOOLS__ || []).push(...tools);
  if (w.__XICAE_MCP__?.registerSiteResources) w.__XICAE_MCP__.registerSiteResources(resources);
  else (w.__XICAE_PENDING_SITE_RESOURCES__ = w.__XICAE_PENDING_SITE_RESOURCES__ || []).push(...resources);
}

registerCommonWebDropMcp();
