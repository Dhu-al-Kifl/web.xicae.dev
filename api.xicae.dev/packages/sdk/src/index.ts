export interface XicaeClientOptions {
  endpoint?: string;
  apiKey?: string;
  timeoutMs?: number;
}

export interface ToolCallResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export class XicaeClient {
  readonly endpoint: string;
  readonly apiKey?: string;
  readonly timeoutMs: number;

  constructor(options: XicaeClientOptions = {}) {
    this.endpoint = (options.endpoint || 'https://api.xicae.dev').replace(/\/+$/, '');
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs || 15000;
  }

  /**
   * Execute any registered Xicae tool by name over Streamable HTTP SSE.
   */
  async executeTool<T = any>(toolName: string, args: Record<string, any> = {}): Promise<ToolCallResult<T>> {
    const url = `${this.endpoint}/mcp`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream'
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: {
            name: toolName,
            arguments: args
          }
        }),
        signal: AbortSignal.timeout(this.timeoutMs)
      });

      if (!res.ok) {
        return { success: false, error: `HTTP ${res.status}: ${await res.text()}` };
      }

      const text = await res.text();
      let parsed: any = null;

      // Check SSE data stream
      for (const line of text.split('\n')) {
        if (line.startsWith('data: ')) {
          try {
            parsed = JSON.parse(line.substring(6));
            break;
          } catch {}
        }
      }
      if (!parsed) {
        try { parsed = JSON.parse(text); } catch {}
      }

      if (parsed?.error) {
        return { success: false, error: parsed.error.message || 'JSON-RPC Error' };
      }

      const content = parsed?.result?.content;
      if (Array.isArray(content) && content[0]?.text) {
        try {
          return { success: true, data: JSON.parse(content[0].text) };
        } catch {
          return { success: true, data: content[0].text as unknown as T };
        }
      }

      return { success: true, data: parsed?.result };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  /**
   * List all 37 computational tools registered on the edge gateway.
   */
  async listTools(): Promise<any[]> {
    const res = await fetch(`${this.endpoint}/mcp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/event-stream'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list'
      })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    for (const line of text.split('\n')) {
      if (line.startsWith('data: ')) {
        const json = JSON.parse(line.substring(6));
        return json?.result?.tools || [];
      }
    }
    return JSON.parse(text)?.result?.tools || [];
  }

  /**
   * Convert Xicae tools to standard OpenAI function-calling tool format.
   */
  async asOpenAITools(filterNamespaces?: string[]): Promise<any[]> {
    const tools = await this.listTools();
    return tools
      .filter((t: any) => {
        if (!filterNamespaces || filterNamespaces.length === 0) return true;
        return filterNamespaces.some((ns) => t.name.startsWith(`${ns}_`));
      })
      .map((t: any) => ({
        type: 'function',
        function: {
          name: t.name,
          description: t.description,
          parameters: t.inputSchema || { type: 'object', properties: {} }
        }
      }));
  }

  // --- Scoped Helper APIs ---

  readonly weboffice = {
    evaluateFormula: (formula: string, gridContext?: Record<string, any>) =>
      this.executeTool('weboffice_evaluate_spreadsheet_formula', { formula, grid_context: gridContext }),

    transformMatrix: (rows: any[][], operation: 'transpose' | 'group_aggregate' = 'transpose') =>
      this.executeTool('weboffice_matrix_transform', { rows, operation }),

    generateDocumentRecipe: (documentType: 'word_docx' | 'spreadsheet_xlsx' | 'slides_pptx' | 'pdf', title: string, sections?: any[]) =>
      this.executeTool('weboffice_generate_document_recipe', { document_type: documentType, title, content_sections: sections })
  };

  readonly compress = {
    getVideoTarget: (sourceDurationSec: number, targetSizeMB: number, sourceResolution?: string) =>
      this.executeTool('compress_calculate_optimization_target', {
        source_duration_seconds: sourceDurationSec,
        target_size_cap_mb: targetSizeMB,
        source_resolution: sourceResolution
      }),

    optimizeSvg: (svgContent: string) =>
      this.executeTool('compress_optimize_svg', { svg_content: svgContent })
  };

  readonly stylus = {
    generateDiagram: (prompt: string, diagramType: 'flowchart' | 'architecture' | 'sequence' = 'flowchart') =>
      this.executeTool('stylus_generate_diagram_template', { prompt, diagram_type: diagramType }),

    generatePalette: (baseHexColor: string, mood?: string) =>
      this.executeTool('stylus_generate_accessible_palette', { base_hex_color: baseHexColor, palette_mood: mood })
  };

  readonly miqat = {
    getPrayerTimes: (cityOrCoords: { city?: string; lat?: number; lon?: number; date?: string }) =>
      this.executeTool('miqat_get_prayer_times', {
        city: cityOrCoords.city,
        latitude: cityOrCoords.lat,
        longitude: cityOrCoords.lon,
        date_iso: cityOrCoords.date
      }),

    getQiblaVector: (latitude: number, longitude: number) =>
      this.executeTool('miqat_calculate_qibla_vector', { latitude, longitude })
  };

  readonly utility = {
    evaluateMath: (expression: string) =>
      this.executeTool('utility_evaluate_math', { expression }),

    convertUnits: (value: number, fromUnit: string, toUnit: string) =>
      this.executeTool('utility_convert_units', { value, from_unit: fromUnit, to_unit: toUnit })
  };
}

export default XicaeClient;
