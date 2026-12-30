import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { registerMiqatTools } from './tools/miqat-tools';
import { registerCompressTools } from './tools/compress-tools';
import { registerWebCodeTools } from './tools/webcode-tools';
import { registerWebCodeSandboxTools } from './tools/webcode-sandbox-tools';
import { registerWebOfficeTools } from './tools/weboffice-tools';
import { registerWebOfficeAdvancedTools } from './tools/weboffice-advanced-tools';
import { registerStylusTools } from './tools/stylus-tools';
import { registerUtilityTools } from './tools/utility-tools';

export type ToolNamespace = 'all' | 'miqat' | 'compress' | 'webcode' | 'weboffice' | 'stylus' | 'utility';

/**
 * Create a fresh McpServer + transport per request.
 * Supports namespaced sub-routers (/mcp/miqat, /mcp/compress, /mcp/webcode, etc.)
 * to eliminate LLM prompt context bloat while keeping unified /mcp available.
 */
export async function createRequestTransport(namespace: ToolNamespace = 'all'): Promise<WebStandardStreamableHTTPServerTransport> {
  const serverName = namespace === 'all'
    ? 'Xicae Developer Tools & Computational MCP Server'
    : `Xicae ${namespace.toUpperCase()} Tools MCP Server`;

  const server = new McpServer({
    name: serverName,
    version: '2027.1.0'
  });

  // Register domain tools according to namespace scope
  if (namespace === 'all' || namespace === 'miqat') {
    registerMiqatTools(server);
  }
  if (namespace === 'all' || namespace === 'compress') {
    registerCompressTools(server);
  }
  if (namespace === 'all' || namespace === 'webcode') {
    registerWebCodeTools(server);
    registerWebCodeSandboxTools(server);
  }
  if (namespace === 'all' || namespace === 'weboffice') {
    registerWebOfficeTools(server);
    registerWebOfficeAdvancedTools(server);
  }
  if (namespace === 'all' || namespace === 'stylus') {
    registerStylusTools(server);
  }
  if (namespace === 'all' || namespace === 'utility') {
    registerUtilityTools(server);
  }

  // Stateless edge mode with direct JSON responses (zero SSE stream overhead)
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });

  await server.connect(transport);
  return transport;
}
