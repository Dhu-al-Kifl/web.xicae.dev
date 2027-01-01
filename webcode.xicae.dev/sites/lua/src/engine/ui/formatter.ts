/**
 * Universal Multi-Language Formatter Service
 * Dispatches formatting tasks to FormatterWorker with instant local fallback.
 * Adheres to < 200 lines rule.
 */
import FormatterWorker from '../workers/formatter.worker?worker';

let workerInstance: Worker | null = null;

function getFormatterWorker(): Worker | null {
  if (typeof window === 'undefined') return null;
  if (!workerInstance) {
    try {
      workerInstance = new FormatterWorker();
    } catch (e) {
      console.warn('Unable to initialize FormatterWorker, fallback to inline formatting:', e);
      return null;
    }
  }
  return workerInstance;
}

/**
 * Universal document formatter supporting Python, SQL, JSON, HTML, JS, and CSS.
 * Invoked by keyboard shortcut Alt+Shift+F and command palette.
 */
export async function formatDocument(code: string, language: string): Promise<string> {
  const worker = getFormatterWorker();
  const lang = (language || '').toLowerCase();

  if (!worker) {
    return fallbackFormat(code, lang);
  }

  return new Promise<string>((resolve) => {
    const reqId = `fmt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    let isDone = false;

    const timeout = setTimeout(() => {
      if (!isDone) {
        isDone = true;
        worker.removeEventListener('message', handler);
        resolve(fallbackFormat(code, lang));
      }
    }, 4000);

    const handler = (e: MessageEvent) => {
      if (e.data && e.data.id === reqId) {
        if (!isDone) {
          isDone = true;
          clearTimeout(timeout);
          worker.removeEventListener('message', handler);
          resolve(e.data.code ?? code);
        }
      }
    };

    worker.addEventListener('message', handler);
    worker.postMessage({ id: reqId, code, language: lang });
  });
}

/**
 * Fallback formatter when Web Worker is unavailable
 */
export function fallbackFormat(code: string, lang: string): string {
  try {
    if (lang === 'json') {
      return JSON.stringify(JSON.parse(code), null, 2) + '\n';
    }

    if (lang === 'python' || lang === 'py') {
      const lines = code.replace(/\r\n/g, '\n').split('\n');
      const result: string[] = [];
      let indent = 0;
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          if (result.length > 0 && result[result.length - 1] !== '') result.push('');
          continue;
        }
        if (/^(elif|else|except|finally)\b/.test(trimmed)) {
          indent = Math.max(0, indent - 1);
        }
        result.push('    '.repeat(indent) + trimmed);
        if (trimmed.endsWith(':') && !trimmed.startsWith('#')) {
          indent++;
        }
      }
      return result.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
    }

    if (lang === 'sql' || lang === 'sqlite') {
      const keywords = [
        'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE',
        'INNER JOIN', 'LEFT JOIN', 'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING',
        'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
        'CREATE TABLE', 'DROP TABLE', 'PRIMARY KEY', 'DEFAULT'
      ];
      let formatted = code.replace(/\r\n/g, '\n');
      keywords.forEach((kw) => {
        formatted = formatted.replace(new RegExp(`\\b${kw}\\b`, 'gi'), kw);
      });
      return formatted
        .split('\n')
        .map((l) => (/^(AND|OR|ON)\b/i.test(l.trim()) ? '  ' + l.trim() : l.trim()))
        .join('\n')
        .trimEnd() + '\n';
    }

    // Default clean trimming
    return code
      .split('\n')
      .map((l) => l.trimEnd())
      .join('\n')
      .trimEnd() + '\n';
  } catch {
    return code;
  }
}
