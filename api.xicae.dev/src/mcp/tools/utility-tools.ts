import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  evaluateMathExpression,
  convertUnits,
  convertTableFormat,
  generateUnifiedDiff,
  testRegex,
  processCrypto
} from '../../engines/utility/compute-recipe';
import { createWebDropRoomPlan } from '../../engines/webdrop/webdrop-recipe';
import {
  decodeJwtToken,
  inspectCronExpression,
  inspectTimestamp
} from '../../engines/utility/dev-tools';
import { executeSolveTask } from '../../rest/solve';

export function registerUtilityTools(server: McpServer) {
  // 1. Math Expression & Statistics Evaluator
  server.tool(
    'utility_calculate_expression',
    'Safely and deterministically evaluate arithmetic expressions, trigonometry (deg/rad), powers, logarithms, and statistical functions (mean, median, stddev, sum, min, max) on numeric arrays without rounding errors.',
    {
      expression: z.string().describe('Mathematical expression (e.g. "sin(45 deg) * 12 + sqrt(144)", "mean([15, 22, 38, 45, 90])", "2^16 / 1024")'),
      variables: z.record(z.number()).optional().describe('Optional dictionary of variable substitutions (e.g. {"x": 5, "y": 10})'),
      precision: z.number().min(0).max(12).optional().describe('Decimal precision for results (default: 6)')
    },
    async ({ expression, variables, precision }) => {
      const result = evaluateMathExpression({
        expression,
        variables,
        precision
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 2. High-Precision Multi-Category Unit Converter
  server.tool(
    'utility_convert_units',
    'Convert measurements with high precision across Digital Storage (B, KB, MB, GB, TB, KiB, MiB, GiB), Time (ms, sec, min, hr, day), Length (mm, cm, m, km, inch, ft, mile), Mass (g, kg, oz, lb), Temperature (C, F, K), and CSS units (px, rem, em, pt).',
    {
      value: z.number().describe('Numeric value to convert'),
      from_unit: z.string().describe('Source unit symbol (e.g. "GiB", "MB", "px", "rem", "celsius", "fahrenheit", "kg", "lb", "km", "mile")'),
      to_unit: z.string().describe('Target unit symbol (e.g. "MB", "bytes", "rem", "px", "fahrenheit", "celsius", "lb", "kg", "mile", "km")'),
      root_base_px: z.number().optional().describe('Root base pixel font size for CSS rem/em conversions (default: 16)')
    },
    async ({ value, from_unit, to_unit, root_base_px }) => {
      const result = convertUnits({
        value,
        fromUnit: from_unit,
        toUnit: to_unit,
        rootBasePx: root_base_px
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              result: result.convertedValue
            }, null, 2)
          }
        ]
      };
    }
  );

  // 3. Tabular Format Converter (Markdown, JSON, CSV, TSV, HTML)
  server.tool(
    'utility_convert_table',
    'Transform tabular data between Markdown Table, JSON Array of Objects, CSV, TSV, and HTML table markup with automatic column alignment.',
    {
      data: z.string().describe('Raw input data (Markdown table with | pipes, JSON array string, or CSV/TSV text)'),
      source_format: z.enum(['auto', 'markdown', 'json', 'csv', 'tsv']).optional().describe('Source data format (defaults to "auto" detection)'),
      target_format: z.enum(['markdown', 'json', 'csv', 'tsv', 'html']).describe('Desired output table format')
    },
    async ({ data, source_format, target_format }) => {
      const result = convertTableFormat({
        data,
        sourceFormat: source_format as any,
        targetFormat: target_format as any
      });

      let parsedConverted: any = result.result;
      if (target_format === 'json') {
        try {
          parsedConverted = JSON.parse(result.result);
        } catch {
          // keep as string
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              converted: parsedConverted
            }, null, 2)
          }
        ]
      };
    }
  );

  // 4. Unified Diff Generator
  server.tool(
    'utility_generate_diff',
    'Compare two text strings or code snippets and produce a standard unified diff (diff -u) format with line markers, addition/deletion counts, and change summary.',
    {
      original_text: z.string().describe('Original text or code string before edits'),
      modified_text: z.string().describe('Updated text or code string after edits'),
      file_name: z.string().optional().describe('File name header for unified diff patch (default: "file.txt")')
    },
    async ({ original_text, modified_text, file_name }) => {
      const result = generateUnifiedDiff({
        originalText: original_text,
        modifiedText: modified_text,
        fileName: file_name
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 5. Regex Pattern Tester & Extractor
  server.tool(
    'utility_regex_match',
    'Test regular expressions against target text, extract matched substrings and capture groups, and check for regex syntax errors.',
    {
      pattern: z.string().describe('Regular expression pattern string (without enclosing slashes)'),
      flags: z.string().optional().describe('Regex flags (e.g. "g", "i", "m", "s", default: "g")'),
      text: z.string().describe('Target text to evaluate and extract matches from')
    },
    async ({ pattern, flags, text }) => {
      const result = testRegex({
        pattern,
        flags,
        text
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              matched: result.matchCount > 0
            }, null, 2)
          }
        ]
      };
    }
  );

  // 6. Cryptographic Hashes, UUID & Encodings
  server.tool(
    'utility_crypto_hash',
    'Generate cryptographic hashes (SHA-256, SHA-512, SHA-1), unique UUIDv4 tokens, Base64 encode/decode, and URL safe encoding.',
    {
      action: z.enum(['sha256', 'sha512', 'sha1', 'uuid', 'base64_encode', 'base64_decode', 'url_encode', 'url_decode']).describe('Cryptographic or encoding operation'),
      text: z.string().optional().describe('Input string to hash or encode/decode (required for hash and encoding actions)')
    },
    async ({ action, text }) => {
      const result = await processCrypto({
        action: action as any,
        text
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 7. WebDrop Room & QR Signaling Session Generator
  server.tool(
    'webdrop_create_room',
    'Create a peer-to-peer WebDrop transfer room with direct browser link, WebSocket signaling relay URL, and compact SVG visual code.',
    {
      room_code: z.string().optional().describe('Optional custom alphanumeric room code (auto-generated if omitted)')
    },
    async ({ room_code }) => {
      const plan = createWebDropRoomPlan(room_code);
      return { content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }] };
    }
  );

  // 8. JWT Header & Payload Inspector
  server.tool(
    'utility_decode_jwt',
    'Decode JWT header and payload claims cleanly, formatting iat/exp timestamps to ISO-8601 and checking expiration status.',
    {
      token: z.string().describe('Raw JWT string (with or without Bearer prefix)')
    },
    async ({ token }) => {
      return { content: [{ type: 'text', text: JSON.stringify(decodeJwtToken(token), null, 2) }] };
    }
  );

  // 9. 5-Field Cron Expression Parser & Next Runs
  server.tool(
    'utility_parse_cron',
    'Validate a standard 5-field cron expression and compute the next N upcoming UTC execution timestamps.',
    {
      expression: z.string().describe('5-field cron expression (e.g. "*/15 * * * *")'),
      count: z.number().min(1).max(10).optional().describe('Number of upcoming UTC runs to compute (default: 5)')
    },
    async ({ expression, count }) => {
      return { content: [{ type: 'text', text: JSON.stringify(inspectCronExpression(expression, count || 5), null, 2) }] };
    }
  );

  // 10. Timestamp & ISO Date Inspector
  server.tool(
    'utility_inspect_timestamp',
    'Convert between Unix seconds, Unix milliseconds, ISO-8601, and UTC date strings.',
    {
      input: z.string().optional().describe('Unix epoch or ISO date string (defaults to current UTC time)')
    },
    async ({ input }) => {
      return { content: [{ type: 'text', text: JSON.stringify(inspectTimestamp(input), null, 2) }] };
    }
  );

  // 11. Zero-Guess Intent Router
  server.tool(
    'xicae_solve',
    'Send a plain task string (e.g. "prayer times in Tokyo", "2500 VAT in de", "*/15 * * * *", "sha256 hello", or math) without memorizing schemas. Routes deterministically and returns the exact result.',
    {
      task: z.string().describe('Plain task or expression string')
    },
    async ({ task }) => {
      return { content: [{ type: 'text', text: JSON.stringify(await executeSolveTask(task), null, 2) }] };
    }
  );
}
