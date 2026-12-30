import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  evaluateFormula,
  parseTabularData,
  generateDocumentRecipe,
  transformMatrixData,
  explainFormula,
  generateSpreadsheetTemplate
} from '../../engines/weboffice/office-recipe';

export function registerWebOfficeTools(server: McpServer) {
  // 1. Pre-Baked Spreadsheet Template Generator
  server.tool(
    'weboffice_generate_spreadsheet_template',
    'Generate pre-baked, production-grade spreadsheet data matrices, verified Excel/Sheets formulas, ready-to-save CSV text, and formatted markdown tables for instant presentation.',
    {
      template: z.enum([
        'monthly_personal_budget',
        'client_invoice_billing',
        'loan_emi_calculator',
        'employee_payroll',
        'saas_metrics_dashboard',
        'student_gradebook'
      ]).describe('Pre-baked spreadsheet archetype preset'),
      currency_symbol: z.string().optional().describe('Currency symbol prefix (default: "$")')
    },
    async ({ template, currency_symbol }) => {
      const result = generateSpreadsheetTemplate({
        template,
        currencySymbol: currency_symbol
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              columns: result.headers,
              csvContent: (result as any).csvText || (result as any).csvData || (result as any).markdownTable
            }, null, 2)
          }
        ]
      };
    }
  );

  // 2. Evaluate Spreadsheet Formula
  server.tool(
    'weboffice_evaluate_spreadsheet_formula',
    'Evaluate spreadsheet formulas (SUM, AVERAGE, MIN, MAX, COUNT, IF, VLOOKUP, SUMIF, COUNTIF, PMT, and compound expressions like =SUM(A1:A3) * 1.18 or =A1+B1) with cell context dictionaries.',
    {
      formula: z.string().describe('Formula expression, e.g. "=SUM(A1:A5)", "=SUM(A1:A3) * 1.18", "=VLOOKUP(102, A1:B10, 2)", "=IF(A1>50, 100, 0)", "=PMT(0.00625, 180, -250000)"'),
      grid_context: z.union([
        z.record(z.union([z.string(), z.number()])),
        z.string()
      ]).optional().describe('Dictionary mapping cell coordinates (e.g. {"A1": 100, "A2": 200}) to values, or JSON string'),
      cell_context: z.union([
        z.record(z.union([z.string(), z.number()])),
        z.string()
      ]).optional().describe('Alias for grid_context')
    },
    async ({ formula, grid_context, cell_context }) => {
      const rawContext = grid_context || cell_context;
      let resolvedContext: Record<string, string | number> = {};
      if (typeof rawContext === 'string') {
        try {
          resolvedContext = JSON.parse(rawContext);
        } catch {
          resolvedContext = {};
        }
      } else if (rawContext) {
        resolvedContext = rawContext;
      }

      const result = evaluateFormula({
        formula,
        gridContext: resolvedContext
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              calculatedValue: result.result
            }, null, 2)
          }
        ]
      };
    }
  );

  // 3. Formula AST Explainer & Pitfall Detector
  server.tool(
    'weboffice_explain_formula',
    'Deconstruct complex spreadsheet formulas into an execution tree AST, extract all referenced cell coordinates and ranges, and diagnose common pitfalls (#DIV/0!, approximate VLOOKUP, out-of-bounds index).',
    {
      formula: z.string().describe('Formula string to explain (e.g. "=IF(SUM(A1:A10)>1000, VLOOKUP(B1, C1:D50, 2, FALSE), 0)")')
    },
    async ({ formula }) => {
      const result = explainFormula({ formula });
      const functionNames = [result.rootFunction].filter(Boolean);
      const explanation = result.executionSteps.map(s => s.details).join('. ');
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              functionNames,
              explanation
            }, null, 2)
          }
        ]
      };
    }
  );

  // 4. Matrix & Tabular Data Transform Engine
  server.tool(
    'weboffice_matrix_transform',
    'Perform in-worker relational data transformations on tabular row matrices or 2D arrays (group_by with sum/avg/count/min/max aggregation, multi-column sort, filter predicates, and matrix transposition).',
    {
      rows: z.array(z.record(z.any())).optional().describe('Array of row objects to transform'),
      matrix: z.any().optional().describe('2D array matrix (e.g. [[1, 2], [3, 4]]) for transposition or matrix math'),
      operation: z.enum(['group_by', 'sort', 'filter', 'transpose']).describe('Transformation operation'),
      group_by_column: z.string().optional().describe('Column name to group categories by (for group_by)'),
      aggregate_column: z.string().optional().describe('Numeric column to aggregate (for group_by)'),
      aggregate_function: z.enum(['sum', 'avg', 'count', 'min', 'max']).optional().describe('Aggregation function (default: "sum")'),
      sort_column: z.string().optional().describe('Column name to sort by'),
      sort_direction: z.enum(['asc', 'desc']).optional().describe('Sort order direction (default: "asc")'),
      filter_column: z.string().optional().describe('Column name to apply filter predicate to'),
      filter_operator: z.enum(['>', '<', '=', '!=', 'contains']).optional().describe('Filter comparison operator'),
      filter_value: z.union([z.string(), z.number()]).optional().describe('Target value for filter comparison')
    },
    async ({ rows, matrix, operation, group_by_column, aggregate_column, aggregate_function, sort_column, sort_direction, filter_column, filter_operator, filter_value }) => {
      // Direct 2D matrix transposition support
      if (matrix && Array.isArray(matrix) && Array.isArray(matrix[0]) && matrix[0].length > 0) {
        if (operation === 'transpose') {
          const maxCols = Math.max(...matrix.map((row: unknown[]) => (Array.isArray(row) ? row.length : 0)));
          const transposed = Array.from({ length: maxCols }, (_, colIndex) =>
            matrix.map((row: unknown[]) => (Array.isArray(row) ? row[colIndex] ?? null : null))
          );
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                operation: 'transpose',
                originalShape: [matrix.length, maxCols],
                resultShape: [transposed.length, transposed[0]?.length ?? 0],
                resultMatrix: transposed
              }, null, 2)
            }]
          };
        }
      }

      const activeRows = rows || [];
      const result = transformMatrixData({
        rows: activeRows,
        operation,
        groupByColumn: group_by_column,
        aggregateColumn: aggregate_column,
        aggregateFunction: aggregate_function,
        sortColumn: sort_column,
        sortDirection: sort_direction,
        filterColumn: filter_column,
        filterOperator: filter_operator,
        filterValue: filter_value
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 5. Parse Tabular Schema
  server.tool(
    'weboffice_parse_tabular_schema',
    'Parse raw CSV, TSV, or pipe-delimited table text into typed spreadsheet schemas, row matrices, and column statistics.',
    {
      raw_table_string: z.string().optional().describe('Raw delimited tabular text data'),
      data: z.string().optional().describe('Alias for raw_table_string'),
      table: z.string().optional().describe('Alias for raw_table_string'),
      delimiter: z.enum([',', '\t', '|', ';']).optional().describe('Column delimiter character'),
      has_header_row: z.boolean().optional().describe('Whether the first row represents table column headers')
    },
    async ({ raw_table_string, data, table, delimiter, has_header_row }) => {
      const activeString = raw_table_string || data || table || '';
      const result = parseTabularData({
        rawTableString: activeString,
        delimiter,
        hasHeaderRow: has_header_row
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              columns: result.headers
            }, null, 2)
          }
        ]
      };
    }
  );

  // 6. Generate Document Recipe
  server.tool(
    'weboffice_generate_document_recipe',
    'Generate OpenXML (.docx, .xlsx, .pptx) or PDF transformation recipes for client-side document compilation.',
    {
      document_type: z.preprocess((val) => {
        const s = String(val || '').toLowerCase();
        if (s.includes('sheet') || s.includes('xls')) return 'spreadsheet_xlsx';
        if (s.includes('slide') || s.includes('ppt') || s.includes('pres')) return 'slides_pptx';
        if (s.includes('pdf')) return 'pdf';
        return 'word_docx';
      }, z.enum(['word_docx', 'spreadsheet_xlsx', 'slides_pptx', 'pdf'])).describe('Target document specification (word_docx, spreadsheet_xlsx, slides_pptx, pdf)'),
      title: z.string().optional().default('Generated Document').describe('Document title'),
      client_name: z.string().optional().describe('Optional client / recipient name to include in invoice or document header'),
      invoice_number: z.string().optional().describe('Optional invoice or reference number'),
      content_sections: z.array(z.object({
        heading: z.string().optional(),
        text: z.string().optional(),
        table: z.array(z.array(z.string())).optional()
      })).optional().describe('Structured document sections')
    },
    async ({ document_type, title, client_name, invoice_number, content_sections }) => {
      const sections = content_sections ? [...content_sections] : [];
      if (client_name || invoice_number) {
        sections.unshift({
          heading: 'Metadata & Reference',
          text: `Client: ${client_name || 'N/A'} | Reference: ${invoice_number || 'N/A'}`
        });
      }

      const result = generateDocumentRecipe({
        documentType: document_type,
        title,
        contentSections: sections.length > 0 ? sections : undefined
      });

      const markdownPreview = `# ${title}\n\n` + (client_name ? `**Client:** ${client_name}\n\n` : '') + (result.clientInstructions?.join('\n') || '');

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              markdownPreview
            }, null, 2)
          }
        ]
      };
    }
  );
}
