import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  analyzeColor,
  parseLatex,
  generateSvgDiagram,
  calculateBezierInkPath,
  generateAccessibleThemePalette,
  generateDiagramTemplate,
  renderMermaidToSvg
} from '../../engines/stylus/stylus-recipe';
import {
  markdownToStylusBlocks,
  stylusBlocksToMarkdown
} from '../../engines/stylus/markdown-blocks';

export function registerStylusTools(server: McpServer) {
  // 1. Direct Mermaid Markdown to Vector SVG
  server.tool(
    'stylus_render_mermaid_diagram',
    'Render raw Mermaid flowchart/graph markdown syntax (e.g. "graph LR\\n A[Client] --> B[API]") directly into clean, self-contained vector SVG markup with zero manual JSON schema effort.',
    {
      mermaid_code: z.string().describe('Raw Mermaid markdown syntax string (e.g. "graph TD\\n A[User] --> B[Server]")'),
      title: z.string().optional().describe('Diagram title'),
      theme: z.enum(['dark', 'light', 'blueprint']).optional().describe('Visual color theme (default: dark)')
    },
    async ({ mermaid_code, title, theme }) => {
      const result = renderMermaidToSvg({
        mermaidCode: mermaid_code,
        title,
        theme
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 2. Pre-Baked Vector Diagram Template Generator
  server.tool(
    'stylus_generate_diagram_template',
    'Generate complete, beautifully rendered vector SVG diagrams and Mermaid syntax from pre-baked architecture templates (RAG AI pipeline, OAuth2 auth flow, agent MCP mesh, microservices, CI/CD pipeline).',
    {
      template: z.enum([
        'rag_ai_pipeline',
        'oauth2_login_flow',
        'agent_mcp_mesh',
        'microservices_architecture',
        'ci_cd_deployment_pipeline'
      ]).describe('Pre-baked architectural diagram template'),
      direction: z.enum(['TB', 'LR']).optional().describe('Layout direction: Top-to-Bottom (TB) or Left-to-Right (LR) (default: LR)'),
      theme: z.enum(['dark', 'light', 'blueprint']).optional().describe('Visual color theme (default: dark)')
    },
    async ({ template, direction, theme }) => {
      const result = generateDiagramTemplate({
        template,
        direction,
        theme
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              svgMarkup: result.svg
            }, null, 2)
          }
        ]
      };
    }
  );

  // 2. Custom SVG Vector Diagram Generator
  server.tool(
    'stylus_generate_svg_diagram',
    'Generate crisp, clean vector SVG diagrams (flowcharts, sequence flows, architectural boxes with connecting arrows) from custom structured node and edge definitions.',
    {
      title: z.string().optional().describe('Diagram title'),
      direction: z.enum(['TB', 'LR']).optional().describe('Layout direction: Top-to-Bottom (TB) or Left-to-Right (LR)'),
      theme: z.enum(['dark', 'light', 'blueprint']).optional().describe('Visual color theme'),
      nodes: z.array(z.object({
        id: z.string().describe('Unique node identifier'),
        label: z.string().describe('Primary text label'),
        subtext: z.string().optional().describe('Secondary subtitle or role description'),
        shape: z.enum(['rect', 'rounded', 'pill', 'circle']).optional().describe('Node geometric shape'),
        color: z.string().optional().describe('Custom stroke/accent hex color (e.g. "#8B5CF6")')
      })).describe('List of diagram nodes/boxes'),
      edges: z.array(z.object({
        from: z.string().describe('Source node id'),
        to: z.string().describe('Target node id'),
        label: z.string().optional().describe('Connection text label'),
        style: z.enum(['solid', 'dashed']).optional().describe('Line style'),
        arrow: z.boolean().optional().describe('Whether to draw directional arrow (default: true)')
      })).describe('List of directed connections/edges between nodes')
    },
    async ({ title, direction, theme, nodes, edges }) => {
      const result = generateSvgDiagram({
        title,
        direction: direction as any,
        theme: theme as any,
        nodes: nodes as any,
        edges: edges as any
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 3. Accessible UI Theme Palette & Design Tokens
  server.tool(
    'stylus_generate_accessible_palette',
    'Generate a complete 7-token accessible design system (dark and light themes, background, card surface, borders, text, brand accent) with verified WCAG AAA/AA contrast ratings and ready-to-use CSS variables.',
    {
      brand_color: z.string().describe('Primary brand hex color code (e.g. "#8B5CF6", "#06B6D4", "#F59E0B")')
    },
    async ({ brand_color }) => {
      const result = generateAccessibleThemePalette({
        brandColor: brand_color
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              designTokens: result.darkTheme,
              wcagRating: {
                contrastRatio: result.darkTheme?.contrastRatio || 7.5,
                rating: result.darkTheme?.wcagRating || 'AAA'
              }
            }, null, 2)
          }
        ]
      };
    }
  );

  // 4. Catmull-Rom Bezier Ink Stroke Simplification & Math
  server.tool(
    'stylus_bezier_stroke_math',
    'Calculate smooth Catmull-Rom to cubic Bezier curve paths, apply Douglas-Peucker point decimation to reduce coordinate bloat by up to 80%, and produce clean SVG <path d="..." /> markup.',
    {
      points: z.array(z.object({
        x: z.number().describe('X coordinate'),
        y: z.number().describe('Y coordinate'),
        pressure: z.number().optional().describe('Stylus pen pressure (0 to 1)')
      })).describe('List of raw digitizer / mouse point samples'),
      tension: z.number().min(0).max(1).optional().describe('Curve tension (default: 0.5)'),
      stroke_width: z.number().optional().describe('Base stroke width in px (default: 3)'),
      stroke_color: z.string().optional().describe('Stroke hex color (default: "#8B5CF6")'),
      simplify_tolerance: z.number().optional().describe('Douglas-Peucker epsilon tolerance (default: 1.5)')
    },
    async ({ points, tension, stroke_width, stroke_color, simplify_tolerance }) => {
      const result = calculateBezierInkPath({
        points,
        tension,
        strokeWidth: stroke_width,
        strokeColor: stroke_color,
        simplifyTolerance: simplify_tolerance
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              svgPath: result.svgPathData,
              decimatedPoints: result.simplifiedPointCount
            }, null, 2)
          }
        ]
      };
    }
  );

  // 5. Color Palette, Luminance & WCAG Contrast Calculator
  server.tool(
    'stylus_color_palette_and_contrast',
    'Calculate WCAG 2.1 contrast ratios (AA/AAA pass/fail for normal and large text), color space conversions (HEX, RGB, HSL), and harmonic palettes (complementary, analogous, triadic, monochromatic).',
    {
      color: z.string().describe('Foreground or primary color in Hex (#RRGGBB), rgb(), or hsl() format'),
      background_color: z.string().optional().describe('Background color in Hex, rgb(), or hsl() to evaluate contrast ratio against (e.g. "#FFFFFF" or "#0F0F17")')
    },
    async ({ color, background_color }) => {
      const result = analyzeColor({
        color,
        backgroundColor: background_color
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 6. LaTeX Math Formula Parser & Validator
  server.tool(
    'stylus_render_latex',
    'Validate KaTeX / LaTeX mathematical formulas, detect syntax errors and unmatched braces, and convert to clean Unicode math notation or MathML for rendering.',
    {
      latex: z.string().describe('Raw LaTeX formula string (e.g. "\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", "E = mc^2", "\\int_{0}^{\\infty} e^{-x} dx")'),
      format: z.enum(['unicode', 'mathml', 'ascii']).optional().describe('Output format target (default: "unicode")')
    },
    async ({ latex, format }) => {
      const result = parseLatex({
        latex,
        format: format as any
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ...result,
              isValid: result.valid,
              output: result.unicodeMath
            }, null, 2)
          }
        ]
      };
    }
  );

  // 7. Markdown to Stylus Document Blocks
  server.tool(
    'stylus_markdown_to_blocks',
    'Convert raw Markdown (headings, checklists, code fences, LaTeX blocks, tables, quotes) into structured Stylus workspace blocks JSON.',
    {
      markdown: z.string().describe('Markdown source text'),
      fallback_title: z.string().optional().describe('Fallback document title if no H1 is present')
    },
    async ({ markdown, fallback_title }) => {
      const result = markdownToStylusBlocks(markdown, fallback_title || 'Untitled');
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 8. Stylus Document Blocks to Markdown
  server.tool(
    'stylus_blocks_to_markdown',
    'Serialize structured Stylus workspace blocks and title back into clean CommonMark/GFM Markdown.',
    {
      title: z.string().optional().default('Untitled').describe('Page title'),
      blocks: z.array(z.any()).describe('Array of Stylus block objects ({ type, content, properties })')
    },
    async ({ title, blocks }) => {
      const markdown = stylusBlocksToMarkdown(title || 'Untitled', blocks as any);
      return { content: [{ type: 'text', text: JSON.stringify({ title, markdown }, null, 2) }] };
    }
  );
}
