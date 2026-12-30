import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { generateSqliteRecipe } from '../../engines/webcode/sqlite-recipe';
import { generateCCppRecipe } from '../../engines/webcode/c-cpp-recipe';
import { generateCodeConversionRecipe } from '../../engines/webcode/code-convert-recipe';
import { getAlgorithmRecipe } from '../../engines/webcode/algorithm-recipe';
import { createWebCodeDeepLink } from '../../engines/webcode/deeplink-recipe';

/**
 * webcode-sandbox-tools.ts — Advanced Sandbox & Compiler MCP Tools
 * Connects SQLite WASM, C/C++ compilation, idiom conversion, algorithms, and deep links.
 * Strictly < 200 lines.
 */
export function registerWebCodeSandboxTools(server: McpServer) {
  // 1. SQLite WASM & Relational Schema Recipe
  server.tool(
    'webcode_sqlite_recipe',
    'Generate in-memory SQLite 3 WASM execution recipes, DDL table schemas, query syntax validation, and sample queries for Northwind and Chinook relational datasets.',
    {
      operation: z.enum(['validate', 'sample_queries', 'client_runner_recipe', 'ddl_schema']).optional().default('validate').describe('Target SQLite operation'),
      dataset: z.enum(['northwind', 'chinook', 'custom', 'empty']).optional().default('northwind').describe('Pre-bundled relational dataset'),
      sql_query: z.string().optional().describe('SQL query statements to validate or format'),
      table_name: z.string().optional().describe('Target table name for DDL generation')
    },
    async ({ operation, dataset, sql_query, table_name }) => {
      const result = generateSqliteRecipe({
        operation,
        dataset,
        sqlQuery: sql_query,
        tableName: table_name
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 2. C / C++ WebAssembly Compilation Recipe
  server.tool(
    'webcode_c_cpp_recipe',
    'Generate Clang/WASM compilation flags, standard header dependency manifests, memory safety audits, and client-side streaming I/O execution harnesses for C and C++.',
    {
      code: z.string().describe('C or C++ source code snippet'),
      language: z.enum(['c', 'cpp']).optional().describe('Language flavor (default: inferred from includes)'),
      standard: z.enum(['c11', 'c17', 'c23', 'c++17', 'c++20', 'c++23']).optional().describe('Language ISO standard (default: c++20 or c17)'),
      optimization: z.enum(['O0', 'O2', 'O3', 'Oz']).optional().default('O2').describe('Compiler optimization level')
    },
    async ({ code, language, standard, optimization }) => {
      const result = generateCCppRecipe({
        code,
        language,
        standard,
        optimization
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 3. Cross-Language Code Idiom Converter
  server.tool(
    'webcode_translate_idiom',
    'Translate coding idioms between languages (Python list comprehensions <-> JS map/filter, C++ vector <-> Python dynamic lists) with complexity analysis and edge-case gotchas.',
    {
      source_language: z.enum(['python', 'javascript', 'typescript', 'cpp']).describe('Source programming language'),
      target_language: z.enum(['python', 'javascript', 'typescript', 'cpp']).describe('Target programming language'),
      pattern: z.enum(['list_comprehension_to_map_filter', 'map_filter_to_list_comprehension', 'vector_to_list', 'list_to_vector']).optional().describe('Translation pattern')
    },
    async ({ source_language, target_language, pattern }) => {
      const result = generateCodeConversionRecipe({
        sourceLanguage: source_language,
        targetLanguage: target_language,
        pattern
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 4. Verified Algorithm Template & Complexity Blueprint
  server.tool(
    'webcode_get_algorithm_template',
    'Retrieve verified algorithm implementations with strict time/space complexity proofs and test cases from WebCode 48 algorithm sandboxes.',
    {
      algorithm: z.enum(['binary_search', 'quick_sort', 'merge_sort', 'kadane', 'valid_parentheses', 'two_pointer', 'dijkstra']).describe('Algorithm identifier'),
      language: z.enum(['python', 'javascript', 'typescript', 'cpp']).optional().default('python').describe('Implementation language')
    },
    async ({ algorithm, language }) => {
      const result = getAlgorithmRecipe({ algorithm, language });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );

  // 5. Interactive Runnable Share URL Generator
  server.tool(
    'webcode_create_runnable_deeplink',
    'Generate a direct 1-click execution URL on webcode.xicae.dev with pre-loaded code, packages, and datasets for instant client-side execution in the browser.',
    {
      language: z.enum(['python', 'javascript', 'typescript', 'sqlite', 'cpp', 'html', 'lua', 'ruby', 'shell', 'markdown', 'json']).describe('Compiler target runtime'),
      code: z.string().optional().describe('Source code to embed in runnable URL'),
      packages: z.array(z.string()).optional().describe('List of packages (micropip for Python, esm.sh for JS)'),
      dataset: z.enum(['northwind', 'chinook']).optional().describe('Preloaded database for SQLite')
    },
    async ({ language, code, packages, dataset }) => {
      const result = createWebCodeDeepLink({
        language,
        code,
        packages,
        dataset
      });
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    }
  );
}
