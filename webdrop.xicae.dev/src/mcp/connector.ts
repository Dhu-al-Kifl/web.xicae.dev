import type { WebRTCTransport } from '../lib/transport/WebRTCTransport';
import type { PeerDevice, TransferSession } from '../lib/types';
import { getInboxItems, clearInboxItems } from '../lib/inbox';

export interface WebDropConnectorDeps {
  transport: WebRTCTransport;
  peersMap: Map<string, PeerDevice>;
  getRoom: () => string | undefined;
  joinRoomByCode: (code: string) => string;
  getCurrentSession: () => TransferSession | null;
  acceptCurrent: () => Promise<void>;
  declineCurrent: () => Promise<void>;
  refreshInbox: () => void;
}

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

export function initWebDropMcp(deps: WebDropConnectorDeps): void {
  const tools: McpEntry[] = [
    {
      name: 'webdrop_get_peers',
      description: 'List connected peers and active room state in WebDrop.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => ({ room: deps.getRoom() || 'local', peers: Array.from(deps.peersMap.values()) }),
    },
    {
      name: 'webdrop_get_inbox',
      description: 'Read received notes and file transfers in the current WebDrop session.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => ({ items: getInboxItems() }),
    },
    {
      name: 'webdrop_clear_inbox',
      description: 'Clear WebDrop session inbox history.',
      inputSchema: { type: 'object', properties: {} },
      execute: () => {
        clearInboxItems();
        deps.refreshInbox();
        return { ok: true };
      },
    },
    {
      name: 'webdrop_join_room',
      description: 'Join a 6-digit PIN or custom WebDrop room.',
      inputSchema: { type: 'object', required: ['code'], properties: { code: { type: 'string' } } },
      execute: (args: Record<string, unknown>) => {
        const raw = String(args.code || '').trim();
        if (!raw) return { ok: false, error: 'code required' };
        const room = deps.joinRoomByCode(raw);
        return { ok: true, room };
      },
    },
    {
      name: 'webdrop_send_note',
      description: 'Send a text note or URL to all connected peers or a specific peerId.',
      inputSchema: { type: 'object', required: ["content"], properties: { content: { type: "string" }, peerId: { type: "string" } } },
      execute: async (args: Record<string, unknown>) => {
        const content = String(args.content || '').trim();
        if (!content) return { ok: false, error: 'content required' };
        const targets = args.peerId ? [String(args.peerId)] : Array.from(deps.peersMap.keys());
        if (targets.length === 0) return { ok: false, error: 'No connected peers' };
        for (const id of targets) await deps.transport.sendTextBeam(id, content);
        return { ok: true, sentTo: targets };
      },
    },
    {
      name: 'webdrop_send_opfs_file',
      description: 'Stream an OPFS file directly to a peer device over WebRTC without opening an OS file dialog.',
      inputSchema: { type: 'object', required: ['opfsFilename'], properties: { opfsFilename: { type: 'string' }, peerId: { type: 'string' } } },
      execute: async (args: Record<string, unknown>) => {
        if (!navigator.storage?.getDirectory) return { ok: false, error: 'OPFS unavailable' };
        const name = String(args.opfsFilename || '').replace(/[/\\]+/g, '');
        const peerId = args.peerId ? String(args.peerId) : Array.from(deps.peersMap.keys())[0];
        if (!peerId) return { ok: false, error: 'No connected peers' };
        const root = await navigator.storage.getDirectory();
        const fh = await root.getFileHandle(name);
        const file = await fh.getFile();
        const session = await deps.transport.requestTransfer(peerId, [file]);
        return { ok: true, sessionId: session.id, peerId, filename: file.name, size: file.size };
      },
    },
    {
      name: 'webdrop_accept_transfer',
      description: 'Accept the currently offered incoming WebDrop file transfer.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const s = deps.getCurrentSession();
        if (!s || s.direction !== 'incoming') return { ok: false, error: 'No incoming transfer offer pending' };
        await deps.acceptCurrent();
        return { ok: true, sessionId: s.id };
      },
    },
    {
      name: 'webdrop_decline_transfer',
      description: 'Decline the currently offered incoming WebDrop file transfer.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => {
        const s = deps.getCurrentSession();
        if (!s || s.direction !== 'incoming') return { ok: false, error: 'No incoming transfer offer pending' };
        await deps.declineCurrent();
        return { ok: true, sessionId: s.id };
      },
    },
  ];

  const resources: McpEntry[] = [
    {
      uri: 'xicae://webdrop/peers',
      name: 'WebDrop Connected Peers',
      description: 'Peers currently discovered in the WebDrop room.',
      mimeType: 'application/json',
      read: () => JSON.stringify(Array.from(deps.peersMap.values()), null, 2),
    },
    {
      uri: 'xicae://webdrop/inbox',
      name: 'WebDrop Session Inbox',
      description: 'Received notes and file transfers.',
      mimeType: 'application/json',
      read: () => JSON.stringify(getInboxItems(), null, 2),
    },
  ];

  registerMcp(tools, resources);
}
