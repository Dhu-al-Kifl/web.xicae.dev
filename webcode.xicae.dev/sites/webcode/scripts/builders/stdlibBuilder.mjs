/**
 * Standard Library & Core Language Built-in Methods Builder.
 * Aggregates modular language standard library definitions.
 * Strictly < 100 lines rule.
 */
import { buildPythonStdlibEntries } from './pythonStdlib.mjs';
import { buildJsTsStdlibEntries } from './jsTsStdlib.mjs';
import { buildCppStdlibEntries } from './cppStdlib.mjs';
import { buildSqlBashStdlibEntries } from './sqlBashStdlib.mjs';

export function buildStdlibEntries() {
  const python = buildPythonStdlibEntries();
  const jsts = buildJsTsStdlibEntries();
  const cpp = buildCppStdlibEntries();
  const sqlBash = buildSqlBashStdlibEntries();

  return [
    ...python,
    ...jsts,
    ...cpp,
    ...sqlBash
  ];
}
