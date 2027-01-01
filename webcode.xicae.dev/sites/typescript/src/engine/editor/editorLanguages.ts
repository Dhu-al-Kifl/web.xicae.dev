/**
 * CodeMirror 6 Language Extension Selector
 * Maps WebCode language identifiers to appropriate CodeMirror language parsers.
 * Strictly < 60 lines.
 */
import type { Extension } from '@codemirror/state';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { cpp } from '@codemirror/lang-cpp';
import { html } from '@codemirror/lang-html';
import { sql } from '@codemirror/lang-sql';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { completeFromList } from '@codemirror/autocomplete';
import { pythonCompletions, jsCompletions } from './languageCompletions';

export function getLanguageExtension(lang: string): Extension {
  const l = (lang || '').toLowerCase();
  if (l === 'python' || l === 'py') {
    const py = python();
    return [py, py.language.data.of({ autocomplete: completeFromList(pythonCompletions) })];
  }
  if (['javascript', 'typescript', 'js', 'ts'].includes(l)) {
    const js = javascript({ typescript: true });
    return [js, js.language.data.of({ autocomplete: completeFromList(jsCompletions) })];
  }
  if (l === 'cpp' || l === 'c') return cpp();
  if (l === 'html') return html();
  if (l === 'sql' || l === 'sqlite') return sql();
  if (l === 'json') return json();
  if (l === 'markdown' || l === 'md') return markdown();
  return python();
}
