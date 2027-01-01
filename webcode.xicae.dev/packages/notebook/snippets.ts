/**
 * Notebook Snippets & Data Helpers (< 90 lines)
 */
export interface CellData {
  id: string;
  filename: string;
  code: string;
  output: string;
  isError: boolean;
  execCount: number | null;
}

export const DEFAULT_SNIPPETS: Record<string, string> = {
  c: '#include <stdio.h>\n\nint main(void) {\n    printf("C Execution Runtime\\n");\n    return 0;\n}',
  cpp: '#include <iostream>\n\nint main() {\n    std::cout << "C++ Native Engine\\n";\n    return 0;\n}',
  sqlite: 'CREATE TABLE metrics (id INT, label TEXT);\nINSERT INTO metrics VALUES (1, "cache");\nSELECT * FROM metrics;',
  sql: 'CREATE TABLE metrics (id INT, label TEXT);\nINSERT INTO metrics VALUES (1, "cache");\nSELECT * FROM metrics;',
  rust: 'fn main() {\n    println!("Rust native runtime ready.");\n}',
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Go routines online.")\n}',
  php: '<?php\necho "PHP Runtime operational.\\n";',
  shell: '#!/bin/bash\necho "Shell environment ready."',
  javascript: 'console.log("JavaScript runtime online.");',
  typescript: 'const message: string = "TypeScript compiled.";\nconsole.log(message);',
  lua: 'print("Lua environment online.")',
  ruby: 'puts "Ruby runtime operational."',
  python: 'print("Python 3.12 sandbox ready.")',
  html: '<!DOCTYPE html>\n<html lang="en">\n<body style="margin:0;padding:24px;background:#07080c;color:#e4e4e7;font-family:system-ui;">\n  <h2 style="color:#34d399;margin:0 0 8px;">HTML Live Preview</h2>\n  <p style="margin:0;color:#a1a1aa;">Edit HTML, CSS, or inline scripts and press Run.</p>\n</body>\n</html>',
  markdown: '# Markdown Live Document\n\n- **Real-time preview** in matte dark\n- `Inline code` and fenced blocks\n\n```js\nconsole.log("Rendered cleanly");\n```'
};

export function cleanCode(raw?: string): string {
  if (!raw) return '';
  try { return decodeURIComponent(raw); } catch { return raw; }
}

export function loadStoredCells(
  key: string,
  _isUniversal: boolean,
  ext: string,
  initialCode: string
): CellData[] {
  const safeExt = ext || '.js';
  const defaultCell: CellData = {
    id: 'cell-1',
    filename: safeExt === '.html' ? 'index.html' : safeExt === '.md' ? 'README.md' : `main${safeExt}`,
    code: initialCode,
    output: '',
    isError: false,
    execCount: null
  };

  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [defaultCell];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) return [defaultCell];
    return parsed.map((c: any, i: number) => ({
      id: c.id || `cell-${Date.now()}-${i}`,
      filename: c.filename || `cell_${i + 1}${safeExt}`,
      code: typeof c.code === 'string' ? c.code : initialCode,
      output: c.output || '',
      isError: Boolean(c.isError),
      execCount: c.execCount || null
    }));
  } catch {
    return [defaultCell];
  }
}
