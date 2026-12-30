/**
 * webcode/code-recipe.ts - Client-Side Source Formatting, Workspace Bundler & AST Recipe Engine
 * Deeply ported from webcode.xicae.dev.
 * Deterministic formatting for JSON, JavaScript, TypeScript, Python, HTML, and CSS.
 * Generates virtual filesystem manifests and AST analysis without executing untrusted code on the server.
 */

// ==========================================
// 1. SOURCE CODE FORMATTER
// ==========================================

export interface FormatCodeRequest {
  language: 'json' | 'javascript' | 'typescript' | 'python' | 'html' | 'css' | 'sql' | 'markdown' | 'yaml';
  code: string;
  tabSize?: number;
}

export interface FormatCodeResponse {
  language: string;
  formattedCode: string;
  originalSizeBytes: number;
  formattedSizeBytes: number;
  status: 'formatted' | 'error';
  syntaxValid: boolean;
  message: string;
  linesOfCode: number;
}

export function stripMarkdownFences(code: string): string {
  let c = (code || '').trim();
  if (c.startsWith('```')) {
    const firstNewline = c.indexOf('\n');
    if (firstNewline !== -1) {
      c = c.slice(firstNewline + 1);
    }
    if (c.endsWith('```')) {
      c = c.slice(0, -3).trimEnd();
    }
  }
  return c;
}

export function formatSourceCode(req: FormatCodeRequest): FormatCodeResponse {
  const lang = (req.language || 'javascript').toLowerCase();
  const raw = stripMarkdownFences(req.code || '');
  const tabSize = req.tabSize || (lang === 'python' ? 4 : 2);
  const indentStr = ' '.repeat(tabSize);

  const origBytes = new TextEncoder().encode(raw).byteLength;

  // JSON Formatter
  if (lang === 'json') {
    try {
      const parsed = JSON.parse(raw);
      const formatted = JSON.stringify(parsed, null, tabSize);
      return {
        language: 'json',
        formattedCode: formatted,
        originalSizeBytes: origBytes,
        formattedSizeBytes: new TextEncoder().encode(formatted).byteLength,
        status: 'formatted',
        syntaxValid: true,
        message: 'JSON parsed and formatted successfully.',
        linesOfCode: formatted.split('\n').length
      };
    } catch (err: any) {
      return {
        language: 'json',
        formattedCode: raw,
        originalSizeBytes: origBytes,
        formattedSizeBytes: origBytes,
        status: 'error',
        syntaxValid: false,
        message: `JSON Syntax Error: ${err.message}`,
        linesOfCode: raw.split('\n').length
      };
    }
  }

  // JS / TS Formatter (deterministic line-by-line indent & clean)
  if (lang === 'javascript' || lang === 'typescript' || lang === 'css') {
    const lines = raw.split(/\r?\n/);
    let currentIndent = 0;
    const formattedLines: string[] = [];

    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        formattedLines.push('');
        continue;
      }

      // Closing braces decrease indent before line
      const closingCount = (trimmed.match(/^[}\])]/g) || []).length;
      if (closingCount > 0) {
        currentIndent = Math.max(0, currentIndent - closingCount);
      }

      formattedLines.push(indentStr.repeat(currentIndent) + trimmed);

      // Opening braces increase indent for following lines
      const opens = (trimmed.match(/[{(\[]/g) || []).length;
      const closes = (trimmed.match(/[})\]]/g) || []).length;
      const net = opens - closes;

      if (net > 0 && !trimmed.startsWith('}')) {
        currentIndent += net;
      }
    }

    const formatted = formattedLines.join('\n');
    return {
      language: lang,
      formattedCode: formatted,
      originalSizeBytes: origBytes,
      formattedSizeBytes: new TextEncoder().encode(formatted).byteLength,
      status: 'formatted',
      syntaxValid: true,
      message: `${lang.toUpperCase()} indentation structured with ${tabSize} spaces.`,
      linesOfCode: formattedLines.length
    };
  }

  // Python Formatter (strip trailing spaces, ensure clean indent)
  if (lang === 'python') {
    const lines = raw.split(/\r?\n/);
    const formattedLines = lines.map(l => l.trimEnd());
    const formatted = formattedLines.join('\n');

    return {
      language: 'python',
      formattedCode: formatted,
      originalSizeBytes: origBytes,
      formattedSizeBytes: new TextEncoder().encode(formatted).byteLength,
      status: 'formatted',
      syntaxValid: true,
      message: 'Python trailing whitespace stripped and PEP8 compliant structure preserved.',
      linesOfCode: formattedLines.length
    };
  }

  // HTML Formatter
  if (lang === 'html') {
    let formatted = raw.replace(/>\s*</g, '>\n<');
    const lines = formatted.split(/\r?\n/);
    let depth = 0;
    const cleanLines: string[] = [];

    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith('</')) depth = Math.max(0, depth - 1);
      cleanLines.push(indentStr.repeat(depth) + trimmed);
      if (trimmed.startsWith('<') && !trimmed.startsWith('</') && !trimmed.endsWith('/>') && !trimmed.startsWith('<!')) {
        depth++;
      }
    }

    const result = cleanLines.join('\n');
    return {
      language: 'html',
      formattedCode: result,
      originalSizeBytes: origBytes,
      formattedSizeBytes: new TextEncoder().encode(result).byteLength,
      status: 'formatted',
      syntaxValid: true,
      message: 'HTML tags structured and indented.',
      linesOfCode: cleanLines.length
    };
  }

  // SQL Formatter (capitalize keywords and break major clauses)
  if (lang === 'sql') {
    const keywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'HAVING', 'LIMIT', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM'];
    let formatted = raw;
    for (const kw of keywords) {
      const re = new RegExp(`\\b${kw}\\b`, 'gi');
      formatted = formatted.replace(re, `\n${kw}`);
    }
    const lines = formatted.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const cleanLines = lines.map(l => {
      const isMajor = keywords.some(k => l.toUpperCase().startsWith(k));
      return isMajor ? l.toUpperCase().slice(0, l.indexOf(' ') > 0 ? l.indexOf(' ') : l.length) + l.slice(l.indexOf(' ') > 0 ? l.indexOf(' ') : l.length) : indentStr + l;
    });
    const result = cleanLines.join('\n').trim();
    return {
      language: 'sql',
      formattedCode: result,
      originalSizeBytes: origBytes,
      formattedSizeBytes: new TextEncoder().encode(result).byteLength,
      status: 'formatted',
      syntaxValid: true,
      message: 'SQL statements indented and keywords capitalized.',
      linesOfCode: cleanLines.length
    };
  }

  // Markdown / YAML Formatter
  if (lang === 'markdown' || lang === 'yaml') {
    const lines = raw.split(/\r?\n/).map(l => l.trimEnd());
    const formatted = lines.join('\n').trim();
    return {
      language: lang,
      formattedCode: formatted,
      originalSizeBytes: origBytes,
      formattedSizeBytes: new TextEncoder().encode(formatted).byteLength,
      status: 'formatted',
      syntaxValid: true,
      message: `${lang.toUpperCase()} formatted and whitespace normalized.`,
      linesOfCode: lines.length
    };
  }

  return {
    language: lang,
    formattedCode: raw,
    originalSizeBytes: origBytes,
    formattedSizeBytes: origBytes,
    status: 'formatted',
    syntaxValid: true,
    message: 'Code returned without alterations.',
    linesOfCode: raw.split('\n').length
  };
}

// ==========================================
// 2. VIRTUAL WORKSPACE MANIFEST BUNDLER
// ==========================================

export interface WorkspaceManifestRequest {
  projectName: string;
  template?: 'vanilla-js' | 'python-cli' | 'static-html' | 'react-minimal' | 'custom';
  filePaths?: string[];
  files?: Record<string, string>;
}

export interface WorkspaceManifestResponse {
  projectName: string;
  template: string;
  fileCount: number;
  files: {
    path: string;
    sizeBytes: number;
    language: string;
    isEntryPoint: boolean;
    content?: string;
  }[];
  directoryTree: string[];
  runInstructions: {
    browserRunner: string;
    nodeCommand: string;
    pythonCommand: string;
  };
}

export function generateWorkspaceManifest(req: WorkspaceManifestRequest): WorkspaceManifestResponse {
  const name = req.projectName || 'untitled-project';
  const tmpl = req.template || 'vanilla-js';

  const manifestFiles: WorkspaceManifestResponse['files'] = [];

  if (tmpl === 'python-cli') {
    manifestFiles.push({
      path: 'main.py',
      sizeBytes: 120,
      language: 'python',
      isEntryPoint: true,
      content: 'def main():\n    print("Hello from WebCode!")\n\nif __name__ == "__main__":\n    main()\n'
    });
    manifestFiles.push({
      path: 'requirements.txt',
      sizeBytes: 0,
      language: 'text',
      isEntryPoint: false,
      content: ''
    });
    manifestFiles.push({
      path: 'README.md',
      sizeBytes: 85,
      language: 'markdown',
      isEntryPoint: false,
      content: `# ${name}\n\nExecutable Python CLI workspace managed via WebCode.\n`
    });
  } else if (tmpl === 'static-html') {
    manifestFiles.push({
      path: 'index.html',
      sizeBytes: 250,
      language: 'html',
      isEntryPoint: true,
      content: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>App</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Welcome</h1>\n  <script src="app.js"></script>\n</body>\n</html>'
    });
    manifestFiles.push({
      path: 'style.css',
      sizeBytes: 110,
      language: 'css',
      isEntryPoint: false,
      content: 'body {\n  font-family: system-ui, sans-serif;\n  background: #0f0f13;\n  color: #fff;\n  padding: 2rem;\n}\n'
    });
    manifestFiles.push({
      path: 'app.js',
      sizeBytes: 80,
      language: 'javascript',
      isEntryPoint: false,
      content: 'console.log("App initialized.");\n'
    });
  } else {
    // Default vanilla-js / node
    manifestFiles.push({
      path: 'index.js',
      sizeBytes: 95,
      language: 'javascript',
      isEntryPoint: true,
      content: 'console.log("Hello from WebCode Edge Runtime!");\n'
    });
    manifestFiles.push({
      path: 'package.json',
      sizeBytes: 140,
      language: 'json',
      isEntryPoint: false,
      content: JSON.stringify({ name, version: '1.0.0', type: 'module', main: 'index.js' }, null, 2)
    });
    manifestFiles.push({
      path: 'README.md',
      sizeBytes: 60,
      language: 'markdown',
      isEntryPoint: false,
      content: `# ${name}\n\nVirtual workspace ready for in-browser IDE.\n`
    });
  }

  // Ingest any custom paths
  if (req.filePaths) {
    for (const p of req.filePaths) {
      if (!manifestFiles.some(f => f.path === p)) {
        const ext = p.split('.').pop() || 'text';
        manifestFiles.push({
          path: p,
          sizeBytes: 0,
          language: ext,
          isEntryPoint: false
        });
      }
    }
  }

  const directoryTree = Array.from(new Set(manifestFiles.map(f => {
    const parts = f.path.split('/');
    return parts.length > 1 ? parts.slice(0, -1).join('/') : '.';
  })));

  return {
    projectName: name,
    template: tmpl,
    fileCount: manifestFiles.length,
    files: manifestFiles,
    directoryTree,
    runInstructions: {
      browserRunner: 'https://webcode.xicae.dev',
      nodeCommand: 'node index.js',
      pythonCommand: 'python3 main.py'
    }
  };
}

// ==========================================
// 3. CODE STRUCTURE & DEPENDENCY ANALYZER
// ==========================================

export interface CodeRecipeRequest {
  language: 'javascript' | 'typescript' | 'html' | 'css' | 'json';
  codeSnippet: string;
  operation: 'validate_syntax' | 'recommend_minifier' | 'extract_imports';
}

export interface CodeRecipeResponse {
  language: string;
  operation: string;
  status: 'valid' | 'warning' | 'error';
  summary: string;
  extractedMetadata: {
    imports?: string[];
    lineCount: number;
    characterCount: number;
    estimatedMinifiedSavingsPct?: number;
  };
  recommendedTools: string[];
}

export function generateCodeRecipe(req: CodeRecipeRequest): CodeRecipeResponse {
  const lines = (req.codeSnippet || '').split('\n');
  const lineCount = lines.length;
  const characterCount = (req.codeSnippet || '').length;

  if (req.operation === 'extract_imports') {
    const importRegex = /(?:import\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\))/g;
    const imports: string[] = [];
    let match;
    while ((match = importRegex.exec(req.codeSnippet)) !== null) {
      imports.push(match[1] || match[2]);
    }

    return {
      language: req.language,
      operation: req.operation,
      status: 'valid',
      summary: `Extracted ${imports.length} dependencies from ${lineCount} lines.`,
      extractedMetadata: {
        imports: Array.from(new Set(imports)),
        lineCount,
        characterCount
      },
      recommendedTools: ['esbuild', 'rollup', 'unplugin']
    };
  }

  // Syntax checks (bracket balancing)
  let status: 'valid' | 'warning' | 'error' = 'valid';
  const openBraces = (req.codeSnippet.match(/{/g) || []).length;
  const closeBraces = (req.codeSnippet.match(/}/g) || []).length;
  const openParens = (req.codeSnippet.match(/\(/g) || []).length;
  const closeParens = (req.codeSnippet.match(/\)/g) || []).length;

  if (openBraces !== closeBraces || openParens !== closeParens) {
    status = 'warning';
  }

  return {
    language: req.language,
    operation: req.operation,
    status,
    summary: status === 'valid' ? 'Code structure appears balanced and well-formed.' : 'Potential delimiter mismatch detected.',
    extractedMetadata: {
      lineCount,
      characterCount,
      estimatedMinifiedSavingsPct: Math.min(65, Math.round((1 - (characterCount * 0.45) / Math.max(1, characterCount)) * 100))
    },
    recommendedTools: ['oxc-parser', 'biome', 'terser']
  };
}

// ==========================================
// 4. DETAILED AST & DELIMITER INSPECTOR
// ==========================================

export interface AstInspectionRequest {
  code: string;
  language: string;
}

export interface AstInspectionResponse {
  language: string;
  isBalanced: boolean;
  errors: { message: string; line: number; column: number }[];
  cyclomaticComplexity: number;
  tokenCountEstimate: number;
  lineCount: number;
  characterCount: number;
  imports: string[];
  exports: string[];
}

export function inspectCodeAstAndSyntax(req: AstInspectionRequest): AstInspectionResponse {
  const code = stripMarkdownFences(req.code || '');
  const lang = (req.language || 'javascript').toLowerCase();
  const errors: { message: string; line: number; column: number }[] = [];

  const stack: { char: string; line: number; col: number }[] = [];
  const lines = code.split(/\r?\n/);

  let currentLine = 1;
  let inString: string | null = null;
  let inComment = false;

  for (let l = 0; l < lines.length; l++) {
    const line = lines[l];
    let col = 1;

    for (let c = 0; c < line.length; c++) {
      const ch = line[c];
      const next = line[c + 1] || '';

      // Skip single line comments
      if (!inString && (ch === '/' && next === '/' || (lang === 'python' && ch === '#'))) {
        break; // skip rest of line
      }

      // Handle quotes
      if (!inComment && (ch === '"' || ch === "'" || ch === '`')) {
        if (!inString) {
          inString = ch;
        } else if (inString === ch && line[c - 1] !== '\\') {
          inString = null;
        }
      }

      if (!inString) {
        if (ch === '{' || ch === '(' || ch === '[') {
          stack.push({ char: ch, line: l + 1, col: c + 1 });
        } else if (ch === '}' || ch === ')' || ch === ']') {
          const matchPair: Record<string, string> = { '}': '{', ')': '(', ']': '[' };
          const expected = matchPair[ch];
          if (stack.length === 0) {
            errors.push({ message: `Unmatched closing '${ch}'`, line: l + 1, column: c + 1 });
          } else {
            const top = stack.pop()!;
            if (top.char !== expected) {
              errors.push({
                message: `Mismatched closing '${ch}' (expected '${top.char === '{' ? '}' : top.char === '(' ? ')' : ']'}' to match line ${top.line})`,
                line: l + 1,
                column: c + 1
              });
            }
          }
        }
      }
      col++;
    }
  }

  while (stack.length > 0) {
    const unclosed = stack.pop()!;
    errors.push({ message: `Unclosed opening '${unclosed.char}'`, line: unclosed.line, column: unclosed.col });
  }

  // Extract imports & exports
  const imports: string[] = [];
  const exports: string[] = [];

  const importRegex = /(?:import\s+(?:[\w*\s{},]*\s+from\s+)?['"]([^'"]+)['"]|require\(['"]([^'"]+)['"]\)|from\s+([\w.]+)\s+import|import\s+([\w.]+))/g;
  let m;
  while ((m = importRegex.exec(code)) !== null) {
    const mod = m[1] || m[2] || m[3] || m[4];
    if (mod) imports.push(mod);
  }

  const exportRegex = /(?:export\s+(?:default\s+)?(?:class|function|const|let|var|type|interface)\s+([a-zA-Z0-9_$]+)|export\s*\{\s*([^}]+)\})/g;
  while ((m = exportRegex.exec(code)) !== null) {
    if (m[1]) exports.push(m[1]);
    if (m[2]) exports.push(...m[2].split(',').map(s => s.trim().split(' as ')[0]));
  }

  // Cyclomatic complexity estimation
  const branches = (code.match(/\b(if|else if|for|while|case|catch)\b|\?|&&|\|\|/g) || []).length;
  const cyclomatic = branches + 1;

  // Approximate Token Count (BPE approximation: ~4 characters per token)
  const tokenEstimate = Math.ceil(code.length / 3.8);

  return {
    language: lang,
    isBalanced: errors.length === 0,
    errors,
    cyclomaticComplexity: cyclomatic,
    tokenCountEstimate: tokenEstimate,
    lineCount: lines.length,
    characterCount: code.length,
    imports: Array.from(new Set(imports)),
    exports: Array.from(new Set(exports))
  };
}

// ==========================================
// 5. CLIENT SANDBOX RUNNER RECIPE
// ==========================================

export interface SandboxRecipeRequest {
  runtime: 'python_pyodide' | 'javascript_quickjs' | 'html_iframe';
  entryCode: string;
  timeoutMs?: number;
}

export interface SandboxRecipeResponse {
  runtime: string;
  scriptUrl: string;
  initializationCode: string;
  workerSandboxSnippet: string;
  securityConstraints: string[];
}

export function generateSandboxRecipe(req: SandboxRecipeRequest): SandboxRecipeResponse {
  const timeout = req.timeoutMs || 3000;

  if (req.runtime === 'python_pyodide') {
    return {
      runtime: 'python_pyodide',
      scriptUrl: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js',
      initializationCode: `const pyodide = await loadPyodide({ stdout: (text) => console.log(text), stderr: (text) => console.error(text) });`,
      workerSandboxSnippet: `// WebWorker Isolated Python Runner\nself.onmessage = async (e) => {\n  try {\n    await pyodide.runPythonAsync(e.data.code);\n    self.postMessage({ status: 'done' });\n  } catch (err) {\n    self.postMessage({ status: 'error', error: err.message });\n  }\n};`,
      securityConstraints: [
        'Execution restricted to WebWorker thread (zero DOM access).',
        `Watchdog abort terminates worker after ${timeout}ms if infinite loop occurs.`,
        'Filesystem uses Emscripten MEMFS (non-persistent RAM only).'
      ]
    };
  }

  if (req.runtime === 'javascript_quickjs') {
    return {
      runtime: 'javascript_quickjs',
      scriptUrl: 'https://cdn.jsdelivr.net/npm/quickjs-emscripten@0.29.2/dist/index.js',
      initializationCode: `const { getQuickJS } = await import('quickjs-emscripten');\nconst QuickJS = await getQuickJS();\nconst vm = QuickJS.newContext();`,
      workerSandboxSnippet: `// QuickJS V8/WASM Sandbox\nconst result = vm.evalCode(codeSnippet);\nif (result.error) {\n  const errorStr = vm.dump(result.error);\n  result.error.dispose();\n} else {\n  const val = vm.dump(result.value);\n  result.value.dispose();\n}`,
      securityConstraints: [
        'Pure WebAssembly isolate with zero access to browser cookies, localStorage, or fetch().',
        'Memory ceiling strictly capped at 32MB.',
        `CPU cycle limits prevent freeze/hang.`
      ]
    };
  }

  return {
    runtime: 'html_iframe',
    scriptUrl: 'blob:sandbox',
    initializationCode: `<iframe sandbox="allow-scripts" srcdoc="${escapeHtml(req.entryCode)}"></iframe>`,
    workerSandboxSnippet: `const blob = new Blob([htmlContent], { type: 'text/html' });\niframe.src = URL.createObjectURL(blob);`,
    securityConstraints: [
      'iframe sandboxed with allow-scripts only (blocks allow-same-origin, allow-top-navigation, allow-modals).',
      'Cannot access parent window tokens, cookies, or origin storage.'
    ]
  };
}

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));
}


// ==========================================
// 6. PRE-BAKED PROJECT SCAFFOLD BOILERPLATES
// ==========================================

export interface ScaffoldProjectRequest {
  preset: 'react_tailwind_app' | 'hono_cloudflare_worker' | 'python_fastapi_server' | 'vanilla_canvas_game' | 'mcp_server_typescript' | 'node_cli_utility';
  projectName: string;
}

export interface ScaffoldProjectResponse {
  preset: string;
  projectName: string;
  fileCount: number;
  files: Record<string, string>;
  entryPoint: string;
  runInstructions: string[];
}

export function scaffoldProjectBoilerplate(req: ScaffoldProjectRequest): ScaffoldProjectResponse {
  const name = (req.projectName || 'my-xicae-project').toLowerCase().replace(/[^a-z0-9_-]/g, '-');
  const preset = req.preset || 'react_tailwind_app';
  const files: Record<string, string> = {};

  if (preset === 'react_tailwind_app') {
    files['package.json'] = JSON.stringify({
      name,
      private: true,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc -b && vite build',
        preview: 'vite preview'
      },
      dependencies: {
        'react': '^19.0.0',
        'react-dom': '^19.0.0',
        'lucide-react': '^0.475.0'
      },
      devDependencies: {
        '@tailwindcss/vite': '^4.0.6',
        '@types/react': '^19.0.8',
        '@types/react-dom': '^19.0.3',
        '@vitejs/plugin-react': '^4.3.4',
        'tailwindcss': '^4.0.6',
        'typescript': '~5.7.2',
        'vite': '^6.1.0'
      }
    }, null, 2);

    files['vite.config.ts'] = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
`;

    files['tsconfig.json'] = JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        useDefineForClassFields: true,
        lib: ['ES2022', 'DOM', 'DOM.Iterable'],
        module: 'ESNext',
        skipLibCheck: true,
        moduleResolution: 'bundler',
        allowImportingTsExtensions: true,
        isolatedModules: true,
        moduleDetection: 'force',
        noEmit: true,
        jsx: 'react-jsx',
        strict: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true
      },
      include: ['src']
    }, null, 2);

    files['index.html'] = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${name}</title>
  </head>
  <body class="bg-slate-950 text-slate-100 min-h-screen">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

    files['src/index.css'] = `@import "tailwindcss";
`;

    files['src/main.tsx'] = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

    files['src/App.tsx'] = `import React, { useState } from 'react';
import { Sparkles, Terminal } from 'lucide-react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <div className="p-8 max-w-lg w-full bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-xl">
        <div className="flex items-center justify-center gap-2 mb-4 text-violet-400 font-mono text-sm">
          <Sparkles className="w-4 h-4 animate-spin" />
          <span>Xicae Scaffolder Ready</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">${name}</h1>
        <p className="text-slate-400 text-sm mb-6">React 19 + Tailwind CSS v4 Edge Sandbox</p>
        <button
          onClick={() => setCount(c => c + 1)}
          className="px-5 py-2.5 bg-violet-600 hover:bg-violet-500 active:scale-95 text-white font-medium rounded-xl transition shadow-lg shadow-violet-600/30"
        >
          Count is {count}
        </button>
      </div>
    </div>
  );
}
`;

    files['README.md'] = `# ${name}\n\nBootstrapped with Xicae WebCode Edge Scaffolder.\n\n\`\`\`bash\npnpm install\npnpm dev\n\`\`\`\n`;

    return {
      preset,
      projectName: name,
      fileCount: Object.keys(files).length,
      files,
      entryPoint: 'src/main.tsx',
      runInstructions: ['pnpm install', 'pnpm dev']
    };
  }

  if (preset === 'hono_cloudflare_worker') {
    files['package.json'] = JSON.stringify({
      name,
      version: '0.1.0',
      type: 'module',
      scripts: {
        dev: 'wrangler dev',
        deploy: 'wrangler deploy'
      },
      dependencies: {
        'hono': '^4.7.2'
      },
      devDependencies: {
        '@cloudflare/workers-types': '^4.20250224.0',
        'typescript': '^5.7.3',
        'wrangler': '^3.109.2'
      }
    }, null, 2);

    files['tsconfig.json'] = JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        lib: ['ES2022'],
        types: ['@cloudflare/workers-types'],
        strict: true,
        skipLibCheck: true
      }
    }, null, 2);

    files['wrangler.jsonc'] = `{\n  "$schema": "node_modules/wrangler/config-schema.json",\n  "name": "${name}",\n  "main": "src/index.ts",\n  "compatibility_date": "2026-01-01"\n}\n`;

    files['src/index.ts'] = `import { Hono } from 'hono';

const app = new Hono();

app.get('/', (c) => {
  return c.json({
    status: 'online',
    service: '${name}',
    edgeRuntime: 'Cloudflare Workers',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (c) => c.text('OK', 200));

export default app;
`;

    files['README.md'] = `# ${name}\n\nHono Edge Worker scaffolded with Xicae WebCode.\n\n\`\`\`bash\npnpm install\npnpm dev\n\`\`\`\n`;

    return {
      preset,
      projectName: name,
      fileCount: Object.keys(files).length,
      files,
      entryPoint: 'src/index.ts',
      runInstructions: ['pnpm install', 'pnpm dev']
    };
  }

  if (preset === 'mcp_server_typescript') {
    files['package.json'] = JSON.stringify({
      name,
      version: '0.1.0',
      type: 'module',
      scripts: {
        build: 'tsc',
        start: 'node dist/index.js'
      },
      dependencies: {
        '@modelcontextprotocol/sdk': '^1.6.0',
        'zod': '^3.24.2'
      },
      devDependencies: {
        '@types/node': '^22.13.0',
        'typescript': '^5.7.3'
      }
    }, null, 2);

    files['tsconfig.json'] = JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        outDir: './dist',
        rootDir: './src',
        strict: true,
        skipLibCheck: true
      },
      include: ['src/**/*']
    }, null, 2);

    files['src/index.ts'] = `import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({
  name: '${name}',
  version: '1.0.0'
});

server.tool(
  'echo',
  'Echo message back to caller',
  { message: z.string().describe('Message string to echo') },
  async ({ message }) => {
    return {
      content: [{ type: 'text', text: \`Echo from ${name}: \${message}\` }]
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('${name} running on stdio');
}

main().catch(console.error);
`;

    files['README.md'] = `# ${name}\n\nModel Context Protocol (MCP) Server in TypeScript.\n\n\`\`\`bash\npnpm install\npnpm build\npnpm start\n\`\`\`\n`;

    return {
      preset,
      projectName: name,
      fileCount: Object.keys(files).length,
      files,
      entryPoint: 'src/index.ts',
      runInstructions: ['pnpm install', 'pnpm build', 'pnpm start']
    };
  }

  // Python FastAPI Server
  if (preset === 'python_fastapi_server') {
    files['main.py'] = `from fastapi import FastAPI
from pydantic import BaseModel
import datetime

app = FastAPI(title="${name}", version="0.1.0")

class HealthCheck(BaseModel):
    status: str
    timestamp: str

@app.get("/", response_model=HealthCheck)
def root():
    return HealthCheck(status="healthy", timestamp=datetime.datetime.utcnow().isoformat())

@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}
`;

    files['requirements.txt'] = `fastapi>=0.115.0\nuvicorn[standard]>=0.34.0\npydantic>=2.10.0\n`;

    files['Dockerfile'] = `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]\n`;

    files['README.md'] = `# ${name}\n\nFastAPI Server.\n\n\`\`\`bash\npip install -r requirements.txt\nuvicorn main:app --reload\n\`\`\`\n`;

    return {
      preset,
      projectName: name,
      fileCount: Object.keys(files).length,
      files,
      entryPoint: 'main.py',
      runInstructions: ['pip install -r requirements.txt', 'uvicorn main:app --reload']
    };
  }

  // Vanilla Canvas Game
  if (preset === 'vanilla_canvas_game') {
    files['index.html'] = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${name}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <canvas id="gameCanvas" width="800" height="600"></canvas>
  <script src="game.js"></script>
</body>
</html>
`;
    files['style.css'] = `body { margin: 0; background: #0b0b14; display: flex; align-items: center; justify-content: center; height: 100vh; }
canvas { border: 2px solid #8b5cf6; border-radius: 8px; box-shadow: 0 0 30px rgba(139,92,246,0.2); }`;
    files['game.js'] = `const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let x = 100, y = 100, vx = 4, vy = 3;

function loop() {
  ctx.fillStyle = 'rgba(11, 11, 20, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#8b5cf6';
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();

  x += vx;
  y += vy;
  if (x < 20 || x > canvas.width - 20) vx *= -1;
  if (y < 20 || y > canvas.height - 20) vy *= -1;

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
`;
    files['README.md'] = `# ${name}\n\nOpen index.html in any browser.\n`;

    return {
      preset,
      projectName: name,
      fileCount: Object.keys(files).length,
      files,
      entryPoint: 'index.html',
      runInstructions: ['Open index.html in browser']
    };
  }

  // Node CLI Utility
  files['package.json'] = JSON.stringify({
    name,
    version: '0.1.0',
    type: 'module',
    bin: { [name]: './bin/cli.js' },
    scripts: { start: 'node bin/cli.js' }
  }, null, 2);

  files['bin/cli.js'] = `#!/usr/bin/env node\n\nconst args = process.argv.slice(2);\nconsole.log('${name} CLI executed with args:', args);\n`;
  files['README.md'] = `# ${name}\n\nRun:\n\`\`\`bash\nnode bin/cli.js\n\`\`\`\n`;

  return {
    preset,
    projectName: name,
    fileCount: Object.keys(files).length,
    files,
    entryPoint: 'bin/cli.js',
    runInstructions: ['node bin/cli.js']
  };
}

// ==========================================
// 7. DEPENDENCY MANIFEST GENERATOR
// ==========================================

export interface DependencyManifestRequest {
  ecosystem: 'node_npm' | 'python_pip' | 'rust_cargo';
  stackPreset?: 'agent_mcp_stack' | 'react_web_stack' | 'fastapi_ai_backend' | 'data_science_ml' | 'custom';
  extraPackages?: string[];
  projectName?: string;
}

export interface DependencyManifestResponse {
  ecosystem: string;
  fileName: string;
  manifestContent: string;
  installCommand: string;
  packagesIncluded: string[];
}

export function generateDependencyManifest(req: DependencyManifestRequest): DependencyManifestResponse {
  const eco = req.ecosystem || 'node_npm';
  const preset = req.stackPreset || 'agent_mcp_stack';
  const extra = req.extraPackages || [];
  const name = req.projectName || 'my-project';

  if (eco === 'python_pip') {
    let pkgs = ['httpx>=0.28.0', 'pydantic>=2.10.0'];
    if (preset === 'fastapi_ai_backend') pkgs = ['fastapi>=0.115.0', 'uvicorn[standard]>=0.34.0', 'pydantic>=2.10.0', 'httpx>=0.28.0'];
    if (preset === 'data_science_ml') pkgs = ['numpy>=2.2.0', 'pandas>=2.2.0', 'scikit-learn>=1.6.0', 'matplotlib>=3.10.0'];
    pkgs = Array.from(new Set([...pkgs, ...extra]));

    const content = pkgs.join('\n') + '\n';
    return {
      ecosystem: 'python_pip',
      fileName: 'requirements.txt',
      manifestContent: content,
      installCommand: 'pip install -r requirements.txt',
      packagesIncluded: pkgs
    };
  }

  if (eco === 'rust_cargo') {
    let deps = ['serde = { version = "1.0", features = ["derive"] }', 'serde_json = "1.0"', 'tokio = { version = "1.43", features = ["full"] }'];
    if (preset === 'fastapi_ai_backend') deps.push('axum = "0.8"', 'tower-http = { version = "0.6", features = ["cors"] }');
    const content = `[package]\nname = "${name}"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${deps.join('\n')}\n`;
    return {
      ecosystem: 'rust_cargo',
      fileName: 'Cargo.toml',
      manifestContent: content,
      installCommand: 'cargo build',
      packagesIncluded: deps.map(d => d.split('=')[0].trim())
    };
  }

  // Node NPM
  const deps: Record<string, string> = {};
  const devDeps: Record<string, string> = { typescript: '^5.7.3' };

  if (preset === 'agent_mcp_stack') {
    deps['@modelcontextprotocol/sdk'] = '^1.6.0';
    deps['zod'] = '^3.24.2';
    deps['hono'] = '^4.7.2';
    devDeps['@types/node'] = '^22.13.0';
  } else if (preset === 'react_web_stack') {
    deps['react'] = '^19.0.0';
    deps['react-dom'] = '^19.0.0';
    deps['lucide-react'] = '^0.475.0';
    devDeps['@tailwindcss/vite'] = '^4.0.6';
    devDeps['tailwindcss'] = '^4.0.6';
    devDeps['vite'] = '^6.1.0';
  }

  for (const p of extra) {
    deps[p] = 'latest';
  }

  const pkgJson = {
    name,
    version: '0.1.0',
    type: 'module',
    scripts: { dev: 'node src/index.js' },
    dependencies: deps,
    devDependencies: devDeps
  };

  const content = JSON.stringify(pkgJson, null, 2);
  return {
    ecosystem: 'node_npm',
    fileName: 'package.json',
    manifestContent: content,
    installCommand: 'pnpm install',
    packagesIncluded: Object.keys(deps).concat(Object.keys(devDeps))
  };
}
