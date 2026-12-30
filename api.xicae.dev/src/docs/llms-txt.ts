export function getLlmsTxt(): string {
  return `# api.xicae.dev

> Documentation index for *.xicae.dev client-side WebMCP and ?mcp_pin= bridges.

## 1. Subdomains (Each Runs Its Own Client-Side MCP)

- https://compress.xicae.dev — Media & PDF compression (browser-local)
- https://miqat.xicae.dev — Prayer times, Hijri calendar & Qibla (browser-local)
- https://weboffice.xicae.dev — Docs, Sheets, Slides, PDFs & Vault (browser-local)
- https://stylus.xicae.dev — Notes & markdown workspace (browser-local)
- https://webdrop.xicae.dev — Direct browser-to-browser file & note transfer
- https://webcode.xicae.dev — Code editor & runtime (browser-local)

## 2. Browser-Native WebMCP (navigator.modelContext)

Every subdomain registers user-level screen and application control directly inside the browser via \`navigator.modelContext\` and \`window.__XICAE_MCP__\`:
- \`ui_get_state\`: Inspect current route, viewport, open modals, active focus, and visible interactive controls with selectors.
- \`ui_read_screen\`: Read visible headings, text, tables, and output from the active screen.
- \`ui_navigate\`: Navigate routes or browser history.
- \`ui_interact\`: Click buttons/links, fill inputs/textareas/contenteditable, select options, dispatch keys, or scroll.
- \`storage_control\`: Read, write, list, or delete localStorage/sessionStorage state for that subdomain.

## 3. Hidden PIN / Room Browser Bridge (External AI <-> Browser Tab)

To control a live subdomain tab from an external AI agent (Claude Desktop, Cursor, Antigravity):
1. Open the target subdomain with \`?mcp_pin=<6-digit>\` or \`?mcp_room=<room>\` (e.g. \`https://compress.xicae.dev/?mcp_pin=482910\`).
2. Run \`npx xicae-mcp bridge --pin 482910\` (over stdio), OR connect directly via \`wss://api.xicae.dev/webdrop/ws?room=mcp-pin-<6-digit>\` (pure SDP/ICE/JSON-RPC signaling).
3. Protocol: MCP \`2026-07-28\` (\`tools\`, \`outputSchema\`, \`resources\`, \`subscriptions/listen\`, \`io.modelcontextprotocol/tasks\`).
`;
}

export const llmsTxtContent = getLlmsTxt();
