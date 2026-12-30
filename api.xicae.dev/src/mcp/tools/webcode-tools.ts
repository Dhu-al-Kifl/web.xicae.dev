import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  formatSourceCode,
  generateWorkspaceManifest,
  generateCodeRecipe,
  inspectCodeAstAndSyntax,
  generateSandboxRecipe,
  scaffoldProjectBoilerplate,
  generateDependencyManifest
} from '../../engines/webcode/code-recipe';
import { getIdeEnvironment } from '../../engines/webcode/ide-catalog';

export function registerWebCodeTools(server: McpServer) {
  // 1. Scaffold Complete Project Boilerplate
  server.tool(
    'webcode_scaffold_project_boilerplate',
    'Generate a complete, pre-baked multi-file project starter workspace (package.json, source files, config, README) ready to write and run with zero manual configuration.',
    {
      preset: z.enum([
        'react_tailwind_app',
        'hono_cloudflare_worker',
        'mcp_server_typescript',
        'python_fastapi_server',
        'vanilla_canvas_game',
        'node_cli_utility'
      ]).describe('Pre-baked fullstack archetype preset'),
      project_name: z.string().optional().default('xicae-starter-project').describe('Name of the project directory (defaults to "xicae-starter-project")')
    },
    async ({ preset, project_name }) => {
      const result = scaffoldProjectBoilerplate({
        preset,
        projectName: project_name || 'xicae-starter-project'
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 2. Analyze Code Structure, AST Delimiters & Complexity
  server.tool(
    'webcode_analyze_code_structure',
    'Perform syntax inspection, precise delimiter matching (braces/brackets/parentheses with line & column reporting), token estimation, cyclomatic complexity, and import/export extraction.',
    {
      code: z.string().describe('Source code string to analyze'),
      language: z.enum(['javascript', 'typescript', 'python', 'html', 'css', 'json']).describe('Source programming language')
    },
    async ({ code, language }) => {
      const result = inspectCodeAstAndSyntax({
        code,
        language
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 3. Generate Dependency Manifest
  server.tool(
    'webcode_generate_dependency_manifest',
    'Generate verified, production-ready package.json, requirements.txt, or Cargo.toml dependency manifests with 2026/2027 stable pinned versions.',
    {
      ecosystem: z.preprocess((val) => {
        const s = String(val || '').toLowerCase().trim();
        if (s.includes('node') || s.includes('npm') || s.includes('js') || s.includes('ts')) return 'node_npm';
        if (s.includes('python') || s.includes('pip') || s.includes('py')) return 'python_pip';
        if (s.includes('rust') || s.includes('cargo')) return 'rust_cargo';
        return val;
      }, z.enum(['node_npm', 'python_pip', 'rust_cargo'])).describe('Package manager ecosystem (node_npm, python_pip, rust_cargo)'),
      stack_preset: z.enum(['agent_mcp_stack', 'react_web_stack', 'fastapi_ai_backend', 'data_science_ml', 'custom']).optional().describe('Pre-bundled library stack profile'),
      extra_packages: z.array(z.string()).optional().describe('Additional specific package names to add to dependencies'),
      packages: z.array(z.string()).optional().describe('Alias for extra_packages'),
      project_name: z.string().optional().describe('Project name for manifest')
    },
    async ({ ecosystem, stack_preset, extra_packages, packages, project_name }) => {
      const combinedPackages = [...(extra_packages || []), ...(packages || [])];
      const result = generateDependencyManifest({
        ecosystem,
        stackPreset: stack_preset,
        extraPackages: combinedPackages.length > 0 ? combinedPackages : undefined,
        projectName: project_name
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 4. Deterministic Source Code Formatter
  server.tool(
    'webcode_format_source_code',
    'Format and beautify source code across JSON, JavaScript, TypeScript, Python, HTML, and CSS using deterministic edge formatting rules.',
    {
      language: z.enum(['json', 'javascript', 'typescript', 'python', 'html', 'css']).describe('Source programming or markup language'),
      code: z.string().describe('Raw unformatted source code string'),
      tab_size: z.number().min(2).max(8).optional().describe('Indentation spaces count (default: 2 or 4)')
    },
    async ({ language, code, tab_size }) => {
      const result = formatSourceCode({
        language,
        code,
        tabSize: tab_size
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 5. Generate Client-Side Sandbox Runner Recipe
  server.tool(
    'webcode_generate_sandbox_recipe',
    'Generate zero-install client-side WebAssembly isolation snippets (Pyodide Python, QuickJS JavaScript, or sandboxed iframe) for running untrusted code safely in the browser.',
    {
      runtime: z.enum(['python_pyodide', 'javascript_quickjs', 'html_iframe']).describe('Client-side sandbox runtime engine'),
      entry_code: z.string().describe('Entry source code to execute inside the sandbox'),
      timeout_ms: z.number().optional().describe('Watchdog timeout in milliseconds (default: 3000ms)')
    },
    async ({ runtime, entry_code, timeout_ms }) => {
      const result = generateSandboxRecipe({
        runtime,
        entryCode: entry_code,
        timeoutMs: timeout_ms
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // 6. Workspace Manifest (Backward Compatibility)
  server.tool(
    'webcode_generate_workspace_manifest',
    'Package multiple virtual file paths or starter project templates into a structured workspace manifest for in-browser IDE mounting or zip generation.',
    {
      project_name: z.string().describe('Name of the coding project workspace'),
      template: z.enum(['vanilla-js', 'python-cli', 'static-html', 'react-minimal', 'custom']).optional().describe('Starter template archetype'),
      file_paths: z.array(z.string()).optional().describe('List of virtual file paths and directories to include')
    },
    async ({ project_name, template, file_paths }) => {
      const result = generateWorkspaceManifest({
        projectName: project_name,
        template,
        filePaths: file_paths
      });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
      };
    }
  );

  // List all 14 live Xicae Language IDEs
  server.tool(
    'webcode_list_ides',
    'List all 14 live browser-based Xicae programming IDEs (Python, C, C++, SQLite, Rust, Go, JavaScript, TypeScript, Bash, HTML, Lua, Ruby, PHP, Markdown) with editor URLs and starter snippets.',
    {
      language: z.string().optional().describe('Optional language ID filter (e.g. "python", "rust", "sqlite")')
    },
    async ({ language }) => {
      const result = getIdeEnvironment(language);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
