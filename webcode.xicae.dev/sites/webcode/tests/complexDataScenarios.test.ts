import { describe, it, expect } from 'vitest';
import { shellRunner } from '../src/engine/workers/runners/shellRunner';
import { cppRunner } from './nativeClang';
import { runRubyFallback } from '../src/engine/workers/runners/rubyFallback';
import { runLuaFallback } from '../src/engine/workers/runners/luaFallback';
import type { VirtualFile } from '../src/engine/state/vfs';

describe('Real-World Complex Data Scenarios & Engine Hardening', () => {
  it('shell processes web server access logs with grep, sort, and uniq -c pipeline', async () => {
    const accessLogs = [
      'GET /api/v1/projects 200 OK',
      'POST /api/v1/build 500 InternalServerError',
      'GET /favicon.ico 404 NotFound',
      'POST /api/v1/build 500 InternalServerError',
      'GET /api/v1/projects 200 OK',
      'POST /api/v1/build 500 InternalServerError',
      'GET /api/v1/health 200 OK'
    ].join('\n');

    const testFiles: VirtualFile[] = [
      {
        id: 'access.log',
        name: 'access.log',
        languageId: 'plaintext',
        content: accessLogs,
        updatedAt: Date.now()
      }
    ];

    const res = await shellRunner.execute({
      id: 'pipe_log_analysis',
      language: 'shell',
      code: 'cat access.log | grep 500 | sort | uniq -c',
      files: testFiles
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('3 POST /api/v1/build 500 InternalServerError');
  });

  it('shell executes find, numeric sort -n -r, and wc -l on workspace files', async () => {
    const scores = ['12', '45', '8', '120', '3', '77', '95'].join('\n');
    const testFiles: VirtualFile[] = [
      { id: '1', name: 'config/app.json', languageId: 'json', content: '{}', updatedAt: 0 },
      { id: '2', name: 'src/index.ts', languageId: 'typescript', content: '', updatedAt: 0 },
      { id: '3', name: 'src/utils/math.ts', languageId: 'typescript', content: '', updatedAt: 0 },
      { id: '4', name: 'scores.txt', languageId: 'plaintext', content: scores, updatedAt: 0 }
    ];

    const findRes = await shellRunner.execute({
      id: 'sh_find',
      language: 'shell',
      code: 'find . -name *.ts',
      files: testFiles
    });
    expect(findRes.stdout).toContain('./src/index.ts');
    expect(findRes.stdout).toContain('./src/utils/math.ts');
    expect(findRes.stdout).not.toContain('app.json');

    const sortRes = await shellRunner.execute({
      id: 'sh_sort_num',
      language: 'shell',
      code: 'cat scores.txt | sort -n -r',
      files: testFiles
    });
    const sortedLines = sortRes.stdout.trim().split('\n');
    expect(sortedLines[0]).toBe('120');
    expect(sortedLines[sortedLines.length - 1]).toBe('3');

    const wcRes = await shellRunner.execute({
      id: 'sh_wc_l',
      language: 'shell',
      code: 'wc -l scores.txt',
      files: testFiles
    });
    expect(wcRes.stdout).toContain('7 scores.txt');
  });

  it('C++ runner processes vector algorithms, macros, swap, front, back, and pop_back', async () => {
    const cppCode = `
#include <iostream>
#include <vector>
#include <algorithm>
#include <numeric>
using namespace std;

#define BASE_OFFSET 100

int main() {
    vector<int> nums = {45, 12, 85, 32, 89, 1};
    sort(nums.begin(), nums.end());
    
    int first = nums.front();
    int last = nums.back();
    int total = accumulate(nums.begin(), nums.end(), 0) + BASE_OFFSET;
    
    int x = 10;
    int y = 99;
    swap(x, y);

    int originalSize = nums.size();
    nums.pop_back();
    int newSize = nums.size();

    cout << "SortedFirst: " << first << " SortedLast: " << last << endl;
    cout << "TotalWithOffset: " << total << endl;
    cout << "Swapped: " << x << " and " << y << endl;
    cout << "Sizes: " << originalSize << " -> " << newSize << endl;
    return 0;
}
`;

    const res = await cppRunner.execute({
      id: 'cpp_complex_algo',
      language: 'cpp',
      code: cppCode
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('SortedFirst: 1 SortedLast: 89');
    expect(res.stdout).toContain('TotalWithOffset: 364');
    expect(res.stdout).toContain('Swapped: 99 and 10');
    expect(res.stdout).toContain('Sizes: 6 -> 5');
  }, 45000);

  it('Ruby sovereign fallback handles %w array literals and .each do block loops', () => {
    const rubyCode = `
languages = %w[python typescript rust go sqlite]
puts "Count is #{languages.length}"

languages.each do |lang|
  puts "Engine: #{lang}"
end
`;
    const out = runRubyFallback(rubyCode);
    expect(out).toContain('Count is 5');
    expect(out).toContain('Engine: python');
    expect(out).toContain('Engine: typescript');
    expect(out).toContain('Engine: rust');
    expect(out).toContain('Engine: go');
    expect(out).toContain('Engine: sqlite');
  });

  it('Lua sovereign fallback executes ipairs table traversal and string manipulations', () => {
    const luaCode = `
local frameworks = { "Astro", "CodeMirror", "Pyodide", "SQLite" }
for idx, item in ipairs(frameworks) do
  print("Item " .. idx .. ": " .. item)
end
`;
    const out = runLuaFallback(luaCode);
    expect(out).toContain('Item 1: Astro');
    expect(out).toContain('Item 2: CodeMirror');
    expect(out).toContain('Item 3: Pyodide');
    expect(out).toContain('Item 4: SQLite');
  });

  it('validates VFS nested module paths and JSON configuration loading', () => {
    const files: VirtualFile[] = [
      {
        id: 'cfg',
        name: 'config/settings.json',
        languageId: 'json',
        content: JSON.stringify({ maxConcurrency: 4, debug: true }),
        updatedAt: 0
      },
      {
        id: 'utils',
        name: 'src/utils/math.ts',
        languageId: 'typescript',
        content: 'export function add(a: number, b: number): number { return a + b; }',
        updatedAt: 0
      }
    ];

    function stripSlash(p: string) {
      if (!p || typeof p !== 'string') return '';
      let s = p;
      if (s.indexOf('./') === 0) s = s.substring(2);
      if (s.indexOf('/') === 0) s = s.substring(1);
      return s;
    }

    const resolveVfs = (importPath: string) => {
      const cleanPath = stripSlash(importPath);
      return files.find((f) => {
        const fn = stripSlash(f.name);
        return fn === cleanPath || fn === (cleanPath + '.js') || fn === (cleanPath + '.ts') || fn === (cleanPath + '.json') ||
          fn.endsWith('/' + cleanPath) || fn.endsWith('/' + cleanPath + '.js') || fn.endsWith('/' + cleanPath + '.ts') || fn.endsWith('/' + cleanPath + '.json');
      });
    };

    const cfgFile = resolveVfs('./config/settings.json');
    expect(cfgFile).toBeDefined();
    expect(JSON.parse(cfgFile!.content).maxConcurrency).toBe(4);

    const mathFile = resolveVfs('./utils/math');
    expect(mathFile).toBeDefined();
    expect(mathFile!.name).toBe('src/utils/math.ts');
  });
});
