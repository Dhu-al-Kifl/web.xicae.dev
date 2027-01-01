/**
 * WebCode Supported Languages Directory
 * 11 Supported Language Runtimes.
 * Strictly < 280 lines.
 */
import type { LanguageConfig } from './languages';

export const ALL_LANGUAGES: LanguageConfig[] = [
  {
    id: 'python',
    name: 'Python 3.12',
    slug: 'python-online-compiler',
    extension: '.py',
    mime: 'text/x-python',
    icon: '🐍',
    defaultCode: `def fibonacci(n):\n    """Return the first n Fibonacci numbers."""\n    res = [0, 1]\n    for _ in range(2, n):\n        res.append(res[-1] + res[-2])\n    return res[:n]\n\nprint("Fibonacci:", fibonacci(10))\nprint("Sum:", sum(fibonacci(10)))`,
    seoTitle: 'Online Python 3.12 Compiler & Runner | WebCode',
    seoDescription: 'Run Python 3.12 directly in your browser. Supports micropip, NumPy, and instant execution.',
    keywords: ['python online compiler', 'python editor', 'run python in browser', 'online python ide'],
    faqs: [
      { question: 'How does the Python compiler run?', answer: 'Python 3.12 runs directly on your device with complete package support.' },
      { question: 'Can I install third-party Python packages?', answer: 'Yes. You can install pure Python wheels and packages using micropip dynamically.' }
    ]
  },
  {
    id: 'javascript',
    name: 'JavaScript (ES2024)',
    slug: 'javascript-online-compiler',
    extension: '.js',
    mime: 'text/javascript',
    icon: '⚡',
    defaultCode: `const items = [10, 25, 40, 55, 70];\nconst squared = items.map(n => n ** 2);\nconsole.log("Original:", items);\nconsole.log("Squared:", squared);\nconsole.log("Sum:", squared.reduce((a, b) => a + b, 0));`,
    seoTitle: 'Online JavaScript Sandbox & Compiler | WebCode',
    seoDescription: 'Fast, isolated JavaScript ES2024 execution sandbox in your browser. Supports dynamic ESM packages from esm.sh.',
    keywords: ['javascript online compiler', 'js playground', 'run js online', 'isolated js sandbox'],
    faqs: [
      { question: 'Can I import npm packages?', answer: 'Yes, dynamic ESM imports from esm.sh are supported directly in the browser sandbox.' }
    ]
  },
  {
    id: 'typescript',
    name: 'TypeScript 5.5',
    slug: 'typescript-online-compiler',
    extension: '.ts',
    mime: 'text/typescript',
    icon: '🔷',
    defaultCode: `interface User {\n  id: number;\n  name: string;\n  role: 'admin' | 'dev';\n}\n\nconst user: User = { id: 1, name: 'Developer', role: 'dev' };\nconsole.log("User:", JSON.stringify(user, null, 2));`,
    seoTitle: 'Online TypeScript Playground & Transpiler | WebCode',
    seoDescription: 'Write and test TypeScript online with immediate transpilation and zero server setup.',
    keywords: ['typescript online playground', 'ts compiler', 'online typescript editor'],
    faqs: [
      { question: 'Does TypeScript type-checking run automatically?', answer: 'Yes, TypeScript code is validated and compiled in an isolated high-speed worker.' }
    ]
  },
  {
    id: 'sqlite',
    name: 'SQLite 3 (SQL)',
    slug: 'sqlite-online-compiler',
    extension: '.sql',
    mime: 'text/x-sql',
    icon: '🗄️',
    defaultCode: `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, balance REAL);\nINSERT INTO users VALUES (1, 'Alice', 250.50), (2, 'Bob', 120.00);\nSELECT * FROM users ORDER BY balance DESC;`,
    seoTitle: 'Online SQLite 3 Sandbox & Query Runner | WebCode',
    seoDescription: 'Interactive SQLite 3 database sandbox. Run ACID transactions, create tables, and export binary .sqlite files.',
    keywords: ['sqlite online compiler', 'run sql in browser', 'sqlite database sandbox', 'sql query sandbox'],
    faqs: [
      { question: 'Are database transactions ACID compliant?', answer: 'Yes, WebCode executes the authentic SQLite 3 engine with full ACID compliance.' }
    ]
  },
  {
    id: 'cpp',
    name: 'C / C++ 20',
    slug: 'cpp-online-compiler',
    extension: '.cpp',
    mime: 'text/x-c++src',
    icon: '⚙️',
    defaultCode: `#include <iostream>\n#include <vector>\n#include <numeric>\n\nint main() {\n    std::vector<int> nums = {1, 2, 3, 4, 5};\n    int sum = std::accumulate(nums.begin(), nums.end(), 0);\n    std::cout << "C++ Sum: " << sum << std::endl;\n    return 0;\n}`,
    seoTitle: 'Online C++ Compiler & Runner | WebCode',
    seoDescription: 'Compile and run C and C++ code directly in your web browser with standard I/O streaming.',
    keywords: ['c++ online compiler', 'c online compiler', 'cpp sandbox', 'run c++ in browser'],
    faqs: [
      { question: 'Does this C++ compiler need installation?', answer: 'No installation required. Everything compiles and runs instantly in the workspace.' }
    ]
  },
  {
    id: 'html',
    name: 'HTML5 / CSS3 / JS',
    slug: 'html-css-js-editor',
    extension: '.html',
    mime: 'text/html',
    icon: '🌐',
    defaultCode: `<!DOCTYPE html>\n<html>\n<body style="font-family:system-ui;text-align:center;padding:40px;background:#0f172a;color:#f8fafc;">\n  <h1>⚡ Live Web Preview</h1>\n  <p>Interactive sandbox with real-time live reload.</p>\n  <button onclick="alert('Hello from WebCode!')" style="background:#3b82f6;color:white;border:none;padding:8px 16px;border-radius:99px;cursor:pointer;">Click Me</button>\n</body>\n</html>`,
    seoTitle: 'Online HTML, CSS & JavaScript Live Playground | WebCode',
    seoDescription: 'Live responsive frontend web editor with sandboxed preview and debounced CSS/JS live reload.',
    keywords: ['html editor online', 'web playground', 'html css js sandbox', 'live web preview'],
    faqs: [
      { question: 'Does the live preview run in a safe sandbox?', answer: 'Yes, preview runs in an isolated sandbox with strict security policies.' }
    ]
  },
  {
    id: 'lua',
    name: 'Lua 5.4',
    slug: 'lua-online-compiler',
    extension: '.lua',
    mime: 'text/x-lua',
    icon: '🌙',
    defaultCode: `function factorial(n)\n  if n == 0 then return 1 else return n * factorial(n - 1) end\nend\nprint("Factorial of 6 is: " .. factorial(6))`,
    seoTitle: 'Online Lua 5.4 Compiler & Runner | WebCode',
    seoDescription: 'Execute Lua 5.4 scripts online with instant execution and standard I/O streaming.',
    keywords: ['lua online compiler', 'lua 5.4 editor', 'run lua online', 'lua script runner'],
    faqs: [
      { question: 'Is Lua 5.4 fully supported?', answer: 'Yes, Lua 5.4 runs with full standard I/O and package require streaming.' }
    ]
  },
  {
    id: 'ruby',
    name: 'Ruby 3.3',
    slug: 'ruby-online-compiler',
    extension: '.rb',
    mime: 'text/x-ruby',
    icon: '💎',
    defaultCode: `words = %w[apple banana cherry date elderberry]\nlengths = words.map { |w| [w, w.length] }.to_h\nputs "Word lengths: #{lengths}"`,
    seoTitle: 'Online Ruby 3.3 Sandbox & Compiler | WebCode',
    seoDescription: 'Run Ruby 3.3 in an optimized cloud-speed workspace. Write and test Ruby snippets anywhere.',
    keywords: ['ruby online compiler', 'ruby 3.3 editor', 'run ruby in browser', 'ruby playground'],
    faqs: [
      { question: 'Does Ruby require manual setup?', answer: 'No setup required. The Ruby 3.3 environment initializes and executes instantly.' }
    ]
  },
  {
    id: 'shell',
    name: 'POSIX Shell / Bash',
    slug: 'bash-shell-online',
    extension: '.sh',
    mime: 'application/x-sh',
    icon: '🐚',
    defaultCode: `#!/bin/sh\necho "Current date: $(date)"\nfor i in 1 2 3 4 5; do\n  echo "Step $i: OK"\ndone`,
    seoTitle: 'Online Bash & POSIX Shell Playground | WebCode',
    seoDescription: 'Execute shell scripts and POSIX commands online with streaming coreutils emulation.',
    keywords: ['bash online compiler', 'shell script runner', 'posix sh playground', 'online terminal'],
    faqs: [
      { question: 'Can I pipe commands?', answer: 'Yes, POSIX pipelines, file redirection, and core utilities are fully supported.' }
    ]
  },
  {
    id: 'markdown',
    name: 'Markdown (GFM)',
    slug: 'markdown-live-editor',
    extension: '.md',
    mime: 'text/markdown',
    icon: '📝',
    defaultCode: `# WebCode Workspace Notes\n\n- [x] Instant multi-runtime execution\n- [x] Real-time code diagnostics\n- [x] High-speed project workspace\n\n> "Simplicity is the ultimate sophistication."`,
    seoTitle: 'Online Markdown Editor with Live Preview | WebCode',
    seoDescription: 'GitHub Flavored Markdown live editor with instant split preview, table formatting, and local export.',
    keywords: ['markdown editor online', 'gfm live preview', 'markdown viewer', 'browser notes'],
    faqs: [
      { question: 'Does it support GitHub tables and checklists?', answer: 'Yes, full GitHub Flavored Markdown (GFM) is supported.' }
    ]
  },
  {
    id: 'json',
    name: 'JSON Formatter',
    slug: 'json-formatter-validator',
    extension: '.json',
    mime: 'application/json',
    icon: '📋',
    defaultCode: `{\n  "app": "WebCode",\n  "version": "2.0",\n  "environment": "cloud",\n  "runtimes": ["Python", "JS", "TS", "SQLite", "C++", "Lua", "Ruby"]\n}`,
    seoTitle: 'Online JSON Formatter & Validator | WebCode',
    seoDescription: 'Format, validate, beautify, and inspect JSON documents with instant syntax linting in your workspace.',
    keywords: ['json formatter online', 'json validator', 'json beautifier', 'clean json'],
    faqs: [
      { question: 'Is my data secure?', answer: 'Yes, all formatting and inspection is handled in an isolated execution sandbox.' }
    ]
  },
  {
    id: 'c',
    name: 'C (C17)',
    slug: 'c-online-compiler',
    extension: '.c',
    mime: 'text/x-csrc',
    icon: '🔤',
    defaultCode: `#include <stdio.h>\n\nint main(void) {\n    printf("C Execution Runtime\\n");\n    for (int i = 1; i <= 5; i++) {\n        printf("Step %d: operational\\n", i);\n    }\n    return 0;\n}`,
    seoTitle: 'Online C Compiler & Runner | WebCode',
    seoDescription: 'Compile and run C code directly in your web browser with standard I/O streaming.',
    keywords: ['c online compiler', 'c runner', 'c playground', 'run c online'],
    faqs: [
      { question: 'Does C run in the browser?', answer: 'Yes, C compiles and runs directly in an isolated browser environment.' }
    ]
  },
  {
    id: 'go',
    name: 'Go 1.22',
    slug: 'go-online-compiler',
    extension: '.go',
    mime: 'text/x-go',
    icon: '🐹',
    defaultCode: `package main\n\nimport "fmt"\n\nfunc main() {\n    messages := []string{"Go", "Concurrency", "Goroutines"}\n    for i, msg := range messages {\n        fmt.Printf("[%d] %s ready\\n", i+1, msg)\n    }\n}`,
    seoTitle: 'Online Go Compiler & Playground | WebCode',
    seoDescription: 'Write, format, and execute Go code online with immediate output streaming.',
    keywords: ['go online compiler', 'golang playground', 'run go in browser'],
    faqs: [
      { question: 'Does Go support standard libraries?', answer: 'Yes, core standard packages including fmt, math, and strings are supported.' }
    ]
  },
  {
    id: 'rust',
    name: 'Rust 1.78',
    slug: 'rust-online-compiler',
    extension: '.rs',
    mime: 'text/rust',
    icon: '🦀',
    defaultCode: `fn main() {\n    let items = vec!["Rust", "Ownership", "Borrowing"];\n    for (i, item) in items.iter().enumerate() {\n        println!("[{}] {} verified", i + 1, item);\n    }\n}`,
    seoTitle: 'Online Rust Compiler & Playground | WebCode',
    seoDescription: 'Compile and run Rust code online with zero setup and fast WebAssembly execution.',
    keywords: ['rust online compiler', 'rust playground', 'run rust in browser'],
    faqs: [
      { question: 'Does it check borrow checker lifetimes?', answer: 'Yes, code is compiled and validated with the official Rust compiler pipeline.' }
    ]
  },
  {
    id: 'php',
    name: 'PHP 8.3',
    slug: 'php-online-compiler',
    extension: '.php',
    mime: 'text/x-php',
    icon: '🐘',
    defaultCode: `<?php\n$frameworks = ["PHP", "Vanilla", "Fast"];\nforeach ($frameworks as $idx => $fw) {\n    echo "[" . ($idx + 1) . "] $fw runtime ready\\n";\n}`,
    seoTitle: 'Online PHP 8.3 Sandbox & Runner | WebCode',
    seoDescription: 'Execute PHP 8.3 scripts in an isolated browser sandbox with standard I/O streaming.',
    keywords: ['php online compiler', 'php sandbox', 'run php online'],
    faqs: [
      { question: 'Does PHP 8.3 run without a backend server?', answer: 'Yes, PHP 8.3 is compiled to WebAssembly and runs client-side in the browser.' }
    ]
  }
];
