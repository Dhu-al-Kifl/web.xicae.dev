import { XicaeClient } from '../index.js';

export interface VercelAiToolDefinition {
  description: string;
  parameters: any;
  execute: (args: any) => Promise<any>;
}

/**
 * Generates an object of tools compatible with Vercel AI SDK (`ai`).
 *
 * Example:
 * ```ts
 * import { generateText } from 'ai';
 * import { openai } from '@ai-sdk/openai';
 * import { getXicaeAiTools } from '@xicae/sdk/ai';
 *
 * const tools = await getXicaeAiTools({ namespaces: ['weboffice', 'compress'] });
 * const { text } = await generateText({
 *   model: openai('gpt-4o'),
 *   tools,
 *   prompt: 'Calculate compound interest and generate video bitrate plan'
 * });
 * ```
 */
export async function getXicaeAiTools(options: {
  client?: XicaeClient;
  namespaces?: string[];
  endpoint?: string;
  apiKey?: string;
} = {}): Promise<Record<string, VercelAiToolDefinition>> {
  const client = options.client || new XicaeClient({ endpoint: options.endpoint, apiKey: options.apiKey });
  const tools = await client.listTools();

  const aiTools: Record<string, VercelAiToolDefinition> = {};

  for (const t of tools) {
    if (options.namespaces && options.namespaces.length > 0) {
      const match = options.namespaces.some((ns) => t.name.startsWith(`${ns}_`));
      if (!match) continue;
    }

    aiTools[t.name] = {
      description: t.description,
      parameters: t.inputSchema || { type: 'object', properties: {} },
      execute: async (args: any) => {
        const res = await client.executeTool(t.name, args);
        if (!res.success) {
          throw new Error(res.error || 'Xicae tool execution failed');
        }
        return res.data;
      }
    };
  }

  return aiTools;
}
