/**
 * SQLite & POSIX Bash Standard Library Reference Builder.
 * Real SQL queries & Unix shell command manuals with parameter specs.
 * Strictly < 280 lines rule.
 */

export function buildSqlBashStdlibEntries() {
  const entries = [];

  // SQLite Entries
  const sqlEntries = [
    {
      name: 'select',
      sig: 'SELECT [DISTINCT] column1, column2 FROM table_name [WHERE condition] [ORDER BY col] [LIMIT n];',
      desc: 'Retrieves tabular rows and columns from one or more tables matching conditional criteria.',
      params: [
        { name: 'columns', type: 'expression list', desc: 'Columns or aggregate functions to select (* for all).' },
        { name: 'FROM', type: 'table name', desc: 'Target table or subquery.' }
      ],
      returns: { type: 'Recordset', desc: 'Tabular resultset of matching rows.' },
      complexity: { time: 'O(log N) indexed, O(N) full scan', space: 'O(matches)' },
      keyTakeaways: [
        'Always specify explicit columns rather than SELECT * in production.',
        'Use indexes on WHERE columns to avoid costly full table scans.',
        'Supports LIMIT and OFFSET for pagination.'
      ],
      gotchas: 'SELECT * fetches all columns including BLOBs and unindexed columns, consuming unnecessary memory.',
      code: 'CREATE TABLE developers (id INT, name TEXT, specialty TEXT);\nINSERT INTO developers VALUES (1, "Ada", "Systems"), (2, "Alan", "Algorithms");\nSELECT name, specialty FROM developers WHERE specialty = "Systems";',
      out: 'name | specialty\nAda | Systems'
    },
    {
      name: 'inner-join',
      sig: 'SELECT ... FROM table1 INNER JOIN table2 ON table1.key = table2.key;',
      desc: 'Combines rows from two or more tables based on a related column between them.',
      params: [
        { name: 'ON', type: 'equality condition', desc: 'Join condition matching foreign keys.' }
      ],
      returns: { type: 'Recordset', desc: 'Combined columns where the join predicate matches.' },
      complexity: { time: 'O(N + M) hash join / indexed', space: 'O(matches)' },
      keyTakeaways: [
        'Only returns rows that have matching values in both tables.',
        'Ensure join columns are indexed for high performance.',
        'Can chain multiple INNER JOIN clauses in a single query.'
      ],
      gotchas: 'If no rows match the ON condition, those records are excluded (use LEFT JOIN to keep non-matching left rows).',
      code: 'CREATE TABLE authors (id INT, name TEXT);\nCREATE TABLE books (id INT, author_id INT, title TEXT);\nINSERT INTO authors VALUES (1, "George Orwell");\nINSERT INTO books VALUES (101, 1, "1984");\nSELECT authors.name, books.title FROM authors INNER JOIN books ON authors.id = books.author_id;',
      out: 'name | title\nGeorge Orwell | 1984'
    }
  ];

  for (const s of sqlEntries) {
    const slug = `sqlite/ref/${s.name}`;
    entries.push({
      slug,
      language: 'sqlite',
      category: 'ref',
      title: `SQLite ${s.name.toUpperCase()} Query Syntax & Live Examples | WebCode`,
      h1: `SQLite ${s.name.toUpperCase()} Statement`,
      description: s.desc,
      signature: s.sig,
      parameters: s.params,
      returns: s.returns,
      complexity: s.complexity,
      keyTakeaways: s.keyTakeaways,
      gotchas: s.gotchas,
      code: s.code,
      expectedOutput: s.out,
      relatedSlugs: ['sqlite/ref/select', 'sqlite/ref/inner-join'],
      faqs: [
        { question: `How to use ${s.name.toUpperCase()} in SQLite?`, answer: `${s.desc} ${s.keyTakeaways[0]}` },
        { question: `What are common mistakes with ${s.name.toUpperCase()}?`, answer: s.gotchas }
      ]
    });
  }

  // Bash Entries
  const bashEntries = [
    {
      name: 'grep',
      sig: 'grep [OPTIONS] PATTERN [FILE...]',
      desc: 'Searches input text or files for lines matching a regular expression pattern and outputs matching lines.',
      params: [
        { name: '-i', type: 'flag', desc: 'Ignore case distinctions in patterns and data.' },
        { name: '-v', type: 'flag', desc: 'Invert match: select non-matching lines.' },
        { name: '-c', type: 'flag', desc: 'Suppress normal output; print a count of matching lines instead.' }
      ],
      returns: { type: 'stdout stream', desc: 'Filtered matching lines.' },
      complexity: { time: 'O(N)', space: 'O(1)' },
      keyTakeaways: [
        'Works seamlessly with pipelines: cat file | grep pattern.',
        'Use -i for case-insensitive searching.',
        'Use -E for extended regular expressions.'
      ],
      gotchas: 'Searching for special regex characters like . or * requires escaping or quoting the pattern.',
      code: 'echo -e "200 OK\\n404 Not Found\\n500 Server Error" > log.txt\ngrep -i "error" log.txt',
      out: '500 Server Error'
    },
    {
      name: 'find',
      sig: 'find [PATH...] [EXPRESSION]',
      desc: 'Recursively searches the directory tree for files and directories matching specified criteria.',
      params: [
        { name: '-name', type: 'pattern', desc: 'Base of file name matches shell pattern.' },
        { name: '-type', type: 'f | d', desc: 'File type (f for regular file, d for directory).' }
      ],
      returns: { type: 'stdout paths', desc: 'Relative or absolute matching file paths.' },
      complexity: { time: 'O(N directories)', space: 'O(depth)' },
      keyTakeaways: [
        'Quote pattern arguments to avoid premature shell glob expansion: find . -name "*.py".',
        'Can be combined with -exec to run commands on matches.'
      ],
      gotchas: 'If pattern is unquoted and matches files in the current directory, the shell expands it before passing to find.',
      code: 'mkdir -p src/utils\ntouch src/main.ts src/utils/math.ts\nfind . -name "*.ts"',
      out: './src/main.ts\n./src/utils/math.ts'
    }
  ];

  for (const b of bashEntries) {
    const slug = `bash/ref/${b.name}`;
    entries.push({
      slug,
      language: 'shell',
      category: 'ref',
      title: `Bash ${b.name} Command Reference & Examples | WebCode`,
      h1: `Bash ${b.name} Command Manual`,
      description: b.desc,
      signature: b.sig,
      parameters: b.params,
      returns: b.returns,
      complexity: b.complexity,
      keyTakeaways: b.keyTakeaways,
      gotchas: b.gotchas,
      code: b.code,
      expectedOutput: b.out,
      relatedSlugs: ['bash/ref/grep', 'bash/ref/find'],
      faqs: [
        { question: `What does the bash ${b.name} command do?`, answer: `${b.desc} ${b.keyTakeaways[0]}` },
        { question: `What are common gotchas when using ${b.name}?`, answer: b.gotchas }
      ]
    });
  }

  return entries;
}
