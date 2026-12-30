/**
 * c-cpp-recipe.ts — C / C++ WebAssembly Compilation Recipe Engine
 * Ported from webcode.xicae.dev C/C++ client-side execution engine.
 * Generates compilation plans, analyzes standard headers, and provides WASM runner recipes.
 * Strictly < 200 lines.
 */

export interface CCppRecipeRequest {
  code: string;
  language?: 'c' | 'cpp';
  standard?: 'c11' | 'c17' | 'c23' | 'c++17' | 'c++20' | 'c++23';
  optimization?: 'O0' | 'O2' | 'O3' | 'Oz';
  enablePthreads?: boolean;
}

export interface CCppRecipeResponse {
  language: 'c' | 'cpp';
  standard: string;
  optimization: string;
  compilerFlags: string[];
  extractedHeaders: string[];
  detectedMemoryRisks: Array<{ functionName: string; line: number; advisory: string }>;
  clientWasmRunnerSnippet: string;
  lineCount: number;
}

const RISKY_C_FUNCTIONS: Record<string, string> = {
  gets: 'gets() is unsafe and deprecated; use fgets() to prevent buffer overflow.',
  strcpy: 'strcpy() does not check destination buffer boundaries; prefer strncpy() or snprintf().',
  strcat: 'strcat() can overflow buffers; prefer strncat().',
  sprintf: 'sprintf() cannot check buffer capacity; prefer snprintf().',
  system: 'system() executes shell commands; unsafe in sandboxed environments.'
};

export function generateCCppRecipe(req: CCppRecipeRequest): CCppRecipeResponse {
  const lang = req.language || (req.code.includes('#include <iostream>') || req.code.includes('std::') ? 'cpp' : 'c');
  const standard = req.standard || (lang === 'cpp' ? 'c++20' : 'c17');
  const opt = req.optimization || 'O2';
  const rawCode = req.code || '';
  const lines = rawCode.split('\n');

  // Extract included headers
  const headerRegex = /#include\s+[<"]([^>"]+)[>"]/g;
  const headers: string[] = [];
  let match;
  while ((match = headerRegex.exec(rawCode)) !== null) {
    headers.push(match[1]);
  }

  // Detect unsafe C functions
  const detectedMemoryRisks: Array<{ functionName: string; line: number; advisory: string }> = [];
  lines.forEach((lineText, idx) => {
    for (const [func, advisory] of Object.entries(RISKY_C_FUNCTIONS)) {
      const callRegex = new RegExp(`\\b${func}\\s*\\(`, 'g');
      if (callRegex.test(lineText)) {
        detectedMemoryRisks.push({
          functionName: func,
          line: idx + 1,
          advisory
        });
      }
    }
  });

  // Recommended Clang / Emscripten Flags for WebAssembly compilation
  const compilerFlags: string[] = [
    `-${opt}`,
    `-std=${standard}`,
    '-Wall',
    '-Wextra',
    '-sWASM=1',
    '-sALLOW_MEMORY_GROWTH=1',
    '-sEXIT_RUNTIME=1',
    '-sEXPORTED_RUNTIME_METHODS=["ccall","cwrap"]'
  ];
  if (req.enablePthreads) {
    compilerFlags.push('-pthread', '-sPTHREAD_POOL_SIZE=4');
  }

  // Client-side execution recipe snippet
  const clientWasmRunnerSnippet = `// Browser client-side WASM execution harness for ${lang.toUpperCase()}
// Zero server upload. Compiled directly to WebAssembly module.
async function executeCompiledWasm(wasmBinary, inputBuffer = "") {
  let stdoutText = "";
  let stderrText = "";
  
  const moduleConfig = {
    wasmBinary,
    print: (text) => { stdoutText += text + "\\n"; },
    printErr: (err) => { stderrText += err + "\\n"; },
    stdin: () => {
      if (inputBuffer.length === 0) return null;
      const charCode = inputBuffer.charCodeAt(0);
      inputBuffer = inputBuffer.slice(1);
      return charCode;
    }
  };

  const instance = await createModuleInstance(moduleConfig);
  return { stdout: stdoutText.trim(), stderr: stderrText.trim(), exitCode: 0 };
}`;

  return {
    language: lang,
    standard,
    optimization: opt,
    compilerFlags,
    extractedHeaders: Array.from(new Set(headers)),
    detectedMemoryRisks,
    clientWasmRunnerSnippet,
    lineCount: lines.length
  };
}
