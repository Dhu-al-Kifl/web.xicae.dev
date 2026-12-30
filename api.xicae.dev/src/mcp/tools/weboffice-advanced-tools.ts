import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  getConversionPlan,
  calculateVatTax,
  generatePdfAssemblyPlan,
  generateSlideDeck,
  lookupFormulaSyntax
} from '../../engines/weboffice';

/**
 * weboffice-advanced-tools.ts — Format conversion, VAT tax, PDF assembly, and slides
 * Strictly < 200 lines.
 */
export function registerWebOfficeAdvancedTools(server: McpServer) {
  // 1. Plan Document & Spreadsheet Format Conversion
  server.tool(
    'weboffice_plan_format_conversion',
    'Calculate exact ISO conversion pipelines between documents (DOCX, ODT, PDF), spreadsheets (XLSX, ODS, CSV), presentations (PPTX), and data interchange formats.',
    {
      source_format: z.string().describe('Source file format extension (e.g. "docx", "xlsx", "csv", "markdown", "pdf")'),
      target_format: z.string().describe('Target output format extension (e.g. "pdf", "csv", "xlsx", "html", "odt")')
    },
    async ({ source_format, target_format }) => {
      const plan = getConversionPlan(source_format, target_format);
      return { content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }] };
    }
  );

  // 2. Statutory VAT & Country Tax Calculator
  server.tool(
    'weboffice_calculate_vat_tax',
    'Calculate statutory VAT, GST, Sales Tax, IVA, TVA, or MwSt across 25 country jurisdictions (US, UK, Germany, France, UAE, Japan, Canada, Australia, Singapore, etc.) with net/gross breakdown and tax formulas.',
    {
      country_code: z.string().describe('2-letter ISO country code (e.g. "us", "gb", "de", "ae", "fr", "ca", "jp", "sg")'),
      amount: z.number().describe('Monetary amount to calculate tax on'),
      is_inclusive: z.boolean().optional().describe('Whether the amount already includes tax (gross amount). Default is false (net amount).'),
      use_reduced_rate: z.boolean().optional().describe('Whether to apply statutory reduced rate (e.g. 5% in UK, 7% in Germany) if applicable')
    },
    async ({ country_code, amount, is_inclusive, use_reduced_rate }) => {
      const result = calculateVatTax({
        countryCode: country_code,
        amount,
        isInclusive: is_inclusive,
        useReducedRate: use_reduced_rate
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 3. PDF Assembly & Page Manipulation Recipe
  server.tool(
    'weboffice_pdf_assembly_plan',
    'Generate deterministic PDF page assembly recipes (merge multiple PDFs, split page ranges, rotate pages, apply diagonal text watermarks, convert image sequences into PDF).',
    {
      action: z.enum(['merge', 'split', 'rotate', 'watermark', 'images_to_pdf']).describe('Target PDF assembly action'),
      page_ranges: z.string().optional().describe('Designated page slice ranges for split (e.g. "1-5, 8, 12-15")'),
      rotation_degrees: z.union([z.literal(90), z.literal(180), z.literal(270)]).optional().describe('Rotation degrees clockwise (90, 180, or 270)'),
      watermark_text: z.string().optional().describe('Watermark string (e.g. "CONFIDENTIAL", "DRAFT")'),
      watermark_opacity: z.number().min(0).max(1).optional().describe('Watermark opacity from 0.0 to 1.0 (default 0.3)'),
      page_size: z.enum(['A4', 'Letter', 'FitToImage']).optional().describe('Target page size standard (default: "A4")'),
      orientation: z.enum(['portrait', 'landscape']).optional().describe('Page orientation standard (default: "portrait")')
    },
    async ({ action, page_ranges, rotation_degrees, watermark_text, watermark_opacity, page_size, orientation }) => {
      const plan = generatePdfAssemblyPlan({
        action,
        pageRanges: page_ranges,
        rotationDegrees: rotation_degrees,
        watermarkText: watermark_text,
        watermarkOpacity: watermark_opacity,
        pageSize: page_size,
        orientation
      });
      return { content: [{ type: 'text', text: JSON.stringify(plan, null, 2) }] };
    }
  );

  // 4. Structured Slide Deck Generator & HTML Compiler
  server.tool(
    'weboffice_generate_slide_deck',
    'Structure topics or markdown outlines into executive 16:9 presentation slides with key metrics, bullet hierarchies, presenter notes, and self-contained HTML/CSS presentation bundle.',
    {
      topic_or_outline: z.string().describe('Topic title or markdown outline for the presentation'),
      slide_count: z.number().min(3).max(10).optional().describe('Desired number of slides (3 to 10, default 4)'),
      theme: z.enum(['modern_dark', 'corporate_light', 'emerald_minimal']).optional().describe('Visual slide theme preset')
    },
    async ({ topic_or_outline, slide_count, theme }) => {
      const result = generateSlideDeck({
        topicOrOutline: topic_or_outline,
        slideCount: slide_count,
        theme
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 5. OpenFormula & Excel Syntax Encyclopedia Lookup
  server.tool(
    'weboffice_lookup_formula_syntax',
    'Lookup standard OpenFormula, Excel, and Sheets syntax definitions, parameter requirements, return types, test cases, and common pitfalls.',
    {
      formula_name: z.string().describe('Formula name to lookup (e.g. "SUM", "SUMIF", "VLOOKUP", "INDEX", "MATCH", "PMT", "IF")')
    },
    async ({ formula_name }) => {
      const def = lookupFormulaSyntax(formula_name);
      if (!def) {
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              found: false,
              query: formula_name,
              message: `Formula "${formula_name}" not found in core encyclopedia.`
            }, null, 2)
          }]
        };
      }
      return { content: [{ type: 'text', text: JSON.stringify({ found: true, ...def }, null, 2) }] };
    }
  );
}
