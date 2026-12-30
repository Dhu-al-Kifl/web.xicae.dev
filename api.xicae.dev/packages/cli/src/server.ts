import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool
} from '@modelcontextprotocol/sdk/types.js';

export interface ServerOptions {
  endpoint?: string;
  router?: string;
  apiKey?: string;
}

const DEFAULT_ENDPOINT = 'https://api.xicae.dev';

export async function runStdioServer(options: ServerOptions = {}) {
  const router = options.router && options.router !== 'all' ? options.router : '';
  const basePath = options.endpoint || DEFAULT_ENDPOINT;
  const mcpUrl = router ? `${basePath}/mcp/${router}` : `${basePath}/mcp`;

  const server = new Server(
    {
      name: router ? `xicae-${router}` : 'xicae-mcp',
      version: '1.0.0'
    },
    {
      capabilities: {
        tools: {}
      }
    }
  );

  // Helper to fetch JSON-RPC from edge endpoint
  async function callRemoteJsonRpc(method: string, params?: any, id: string | number = 1): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream'
    };
    if (options.apiKey) {
      headers['Authorization'] = `Bearer ${options.apiKey}`;
    }

    const res = await fetch(mcpUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id,
        method,
        params
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Xicae Edge HTTP ${res.status}: ${errText}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/event-stream')) {
      const text = await res.text();
      const lines = text.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            return JSON.parse(line.substring(6));
          } catch {}
        }
      }
      throw new Error('Invalid SSE response received from Xicae Gateway');
    }

    return await res.json();
  }

  // Handle tools/list
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    try {
      const response = await callRemoteJsonRpc('tools/list', {});
      if (response && response.result && Array.isArray(response.result.tools)) {
        return { tools: response.result.tools as Tool[] };
      }
      return { tools: [] };
    } catch (err: any) {
      // Fallback: If edge is unreachable, return minimal diagnostics
      return {
        tools: [
          {
            name: 'xicae_connection_status',
            description: `Check Xicae Edge connectivity status. Endpoint: ${mcpUrl}`,
            inputSchema: { type: 'object', properties: {} }
          }
        ]
      };
    }
  });

  // Handle tools/call
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: toolArgs } = request.params;

    if (name === 'xicae_connection_status') {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              status: 'edge_offline_or_unreachable',
              endpoint: mcpUrl,
              hint: 'Verify internet connection or check https://api.xicae.dev/health'
            }, null, 2)
          }
        ]
      };
    }

    try {
      const response = await callRemoteJsonRpc('tools/call', {
        name,
        arguments: toolArgs || {}
      });

      if (response && response.result) {
        return response.result;
      }
      if (response && response.error) {
        return {
          content: [
            {
              type: 'text',
              text: `[Xicae Edge Error ${response.error.code}]: ${response.error.message}`
            }
          ],
          isError: true
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(response, null, 2)
          }
        ]
      };
    } catch (err: any) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to execute ${name} on Xicae Edge: ${err.message}`
          }
        ],
        isError: true
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
