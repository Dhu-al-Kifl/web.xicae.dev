export interface IdeEnvironment {
  id: string;
  name: string;
  subdomainUrl: string;
  hubEditorUrl: string;
  runtime: string;
  starterSnippet: string;
}

export const XICAE_IDES_CATALOG: IdeEnvironment[] = [
  { id: 'python', name: 'Python', subdomainUrl: 'https://python.xicae.dev/', hubEditorUrl: 'https://xicae.dev/python/editor/', runtime: 'CPython 3.12 (Browser Runtime)', starterSnippet: 'print("Hello from Xicae Python")' },
  { id: 'c', name: 'C', subdomainUrl: 'https://c.xicae.dev/', hubEditorUrl: 'https://xicae.dev/c/editor/', runtime: 'Clang C17', starterSnippet: '#include <stdio.h>\nint main(void){ printf("Hello C\\n"); return 0; }' },
  { id: 'cpp', name: 'C++', subdomainUrl: 'https://cpp.xicae.dev/', hubEditorUrl: 'https://xicae.dev/cpp/editor/', runtime: 'Clang C++20', starterSnippet: '#include <iostream>\nint main(){ std::cout << "Hello C++\\n"; }' },
  { id: 'sqlite', name: 'SQLite', subdomainUrl: 'https://sqlite.xicae.dev/', hubEditorUrl: 'https://xicae.dev/sqlite/editor/', runtime: 'SQLite 3', starterSnippet: 'SELECT sqlite_version();' },
  { id: 'rust', name: 'Rust', subdomainUrl: 'https://rust.xicae.dev/', hubEditorUrl: 'https://xicae.dev/rust/editor/', runtime: 'Rust Edition 2021', starterSnippet: 'fn main() { println!("Hello Rust"); }' },
  { id: 'go', name: 'Go', subdomainUrl: 'https://go.xicae.dev/', hubEditorUrl: 'https://xicae.dev/go/editor/', runtime: 'Go 1.22', starterSnippet: 'package main\nimport "fmt"\nfunc main(){ fmt.Println("Hello Go") }' },
  { id: 'javascript', name: 'JavaScript', subdomainUrl: 'https://javascript.xicae.dev/', hubEditorUrl: 'https://xicae.dev/javascript/editor/', runtime: 'ECMAScript 2024', starterSnippet: 'console.log("Hello JS");' },
  { id: 'typescript', name: 'TypeScript', subdomainUrl: 'https://typescript.xicae.dev/', hubEditorUrl: 'https://xicae.dev/typescript/editor/', runtime: 'TypeScript 5.x', starterSnippet: 'const msg: string = "Hello TS";\nconsole.log(msg);' },
  { id: 'bash', name: 'Bash', subdomainUrl: 'https://bash.xicae.dev/', hubEditorUrl: 'https://xicae.dev/bash/editor/', runtime: 'POSIX / Bash Shell', starterSnippet: 'echo "Hello Shell"' },
  { id: 'html', name: 'HTML / CSS / JS', subdomainUrl: 'https://html.xicae.dev/', hubEditorUrl: 'https://xicae.dev/html/editor/', runtime: 'DOM Live Preview', starterSnippet: '<h1>Hello HTML</h1>' },
  { id: 'lua', name: 'Lua', subdomainUrl: 'https://lua.xicae.dev/', hubEditorUrl: 'https://xicae.dev/lua/editor/', runtime: 'Lua 5.4', starterSnippet: 'print("Hello Lua")' },
  { id: 'ruby', name: 'Ruby', subdomainUrl: 'https://ruby.xicae.dev/', hubEditorUrl: 'https://xicae.dev/ruby/editor/', runtime: 'Ruby 3.3', starterSnippet: 'puts "Hello Ruby"' },
  { id: 'php', name: 'PHP', subdomainUrl: 'https://php.xicae.dev/', hubEditorUrl: 'https://xicae.dev/php/editor/', runtime: 'PHP 8.3', starterSnippet: '<?php echo "Hello PHP\\n";' },
  { id: 'markdown', name: 'Markdown', subdomainUrl: 'https://markdown.xicae.dev/', hubEditorUrl: 'https://xicae.dev/markdown/editor/', runtime: 'CommonMark + KaTeX', starterSnippet: '# Document\n\nReady to render.' },
];

export function getIdeEnvironment(id?: string) {
  if (!id) return { count: XICAE_IDES_CATALOG.length, ides: XICAE_IDES_CATALOG };
  const match = XICAE_IDES_CATALOG.find((x) => x.id === id.trim().toLowerCase());
  return match || { error: `Unknown IDE language '${id}'`, available: XICAE_IDES_CATALOG.map((x) => x.id) };
}
