import beautify from 'js-beautify';

/**
 * Universal Formatter Web Worker
 * Formats Python (PEP8), SQL, JSON, HTML, JS, CSS.
 * Adheres to < 200 lines rule.
 */

function formatJson(code: string): string {
  try {
    return JSON.stringify(JSON.parse(code), null, 2) + '\n';
  } catch {
    return code;
  }
}

function formatPython(code: string): string {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const result: string[] = [];
  let indentLevel = 0;
  const indentStr = '    ';

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      continue;
    }

    // Dedent for block headers like elif, else, except, finally
    if (/^(elif|else|except|finally)\b/.test(trimmed)) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    // Space after commas (outside strings)
    const spaced = trimmed.replace(/,([^\s"')\]}])/g, ', $1');
    const formattedLine = indentStr.repeat(indentLevel) + spaced;
    result.push(formattedLine);

    // Increase indent if line ends with colon
    if (trimmed.endsWith(':') && !trimmed.startsWith('#')) {
      indentLevel++;
    }
  }

  return result.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

function formatSql(code: string): string {
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE',
    'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN', 'JOIN', 'ON',
    'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
    'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
    'CREATE TABLE', 'DROP TABLE', 'ALTER TABLE', 'PRIMARY KEY', 'FOREIGN KEY',
    'REFERENCES', 'DEFAULT', 'CHECK', 'UNIQUE', 'BEGIN TRANSACTION', 'COMMIT',
    'ROLLBACK', 'AS', 'DISTINCT', 'UNION ALL', 'UNION', 'CASE', 'WHEN', 'THEN',
    'ELSE', 'END', 'PRAGMA', 'IF NOT EXISTS', 'IF EXISTS'
  ];

  let formatted = code.replace(/\r\n/g, '\n');

  keywords.forEach((kw) => {
    const regex = new RegExp(`\\b${kw}\\b`, 'gi');
    formatted = formatted.replace(regex, kw);
  });

  const lines = formatted.split('\n');
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      if (result.length > 0 && result[result.length - 1] !== '') {
        result.push('');
      }
      continue;
    }

    if (/^(AND|OR|ON|THEN|ELSE)\b/i.test(trimmed)) {
      result.push('  ' + trimmed);
    } else {
      result.push(trimmed);
    }
  }

  return result.join('\n').trimEnd() + '\n';
}

self.onmessage = (e) => {
  const { id, code, language } = e.data;
  const lang = (language || '').toLowerCase();
  let formattedCode = code;

  try {
    if (lang === 'python' || lang === 'py') {
      formattedCode = formatPython(code);
    } else if (lang === 'sql' || lang === 'sqlite') {
      formattedCode = formatSql(code);
    } else if (lang === 'json') {
      formattedCode = formatJson(code);
    } else if (lang === 'javascript' || lang === 'typescript' || lang === 'js' || lang === 'ts') {
      formattedCode = beautify.js(code, {
        indent_size: 2,
        space_in_empty_paren: true,
        preserve_newlines: true,
        max_preserve_newlines: 2
      });
    } else if (lang === 'html' || lang === 'xml') {
      formattedCode = beautify.html(code, {
        indent_size: 2,
        wrap_line_length: 120,
        end_with_newline: true
      });
    } else if (lang === 'css' || lang === 'scss' || lang === 'less') {
      formattedCode = beautify.css(code, {
        indent_size: 2,
        end_with_newline: true
      });
    } else {
      // General whitespace trimming
      formattedCode = code
        .split('\n')
        .map((l: string) => l.trimEnd())
        .join('\n')
        .trimEnd() + '\n';
    }
  } catch (err) {
    console.error('Formatter worker error:', err);
    formattedCode = code;
  }

  self.postMessage({ id, code: formattedCode });
};
