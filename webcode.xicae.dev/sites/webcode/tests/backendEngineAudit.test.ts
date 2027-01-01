import { describe, it, expect } from 'vitest';
import { isBinaryBuffer, sanitizeZipPath, isDataUrl, dataUrlToUint8Array, uint8ArrayToDataUrl } from '../src/engine/storage/binaryUtils';
import { shellRunner } from '../src/engine/workers/runners/shellRunner';
import { cppRunner } from './nativeClang';
import { runRubyFallback } from '../src/engine/workers/runners/rubyFallback';
import { runLuaFallback } from '../src/engine/workers/runners/luaFallback';
import { supervisor } from '../src/engine/workers/supervisor';
import { vfs } from '../src/engine/state/vfs';

describe('Backend Engine Audit & Scenario Hardening', () => {
  it('correctly sniffs binary buffers containing null bytes', () => {
    const textBytes = new TextEncoder().encode('Hello, world! Valid UTF-8 string.');
    expect(isBinaryBuffer(textBytes)).toBe(false);

    const binaryBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00, 0x14, 0x00, 0x00]);
    expect(isBinaryBuffer(binaryBytes)).toBe(true);

    const emptyBytes = new Uint8Array(0);
    expect(isBinaryBuffer(emptyBytes)).toBe(false);
  });

  it('sanitizes ZIP entry paths and rejects macOS hidden files', () => {
    expect(sanitizeZipPath('__MACOSX/._main.py')).toBe(null);
    expect(sanitizeZipPath('.DS_Store')).toBe(null);
    expect(sanitizeZipPath('folder/.DS_Store')).toBe(null);
    expect(sanitizeZipPath('./src/index.js')).toBe('src/index.js');
    expect(sanitizeZipPath('/root/main.py')).toBe('root/main.py');
  });

  it('encodes and decodes binary data URLs losslessly', () => {
    const original = new Uint8Array([0, 1, 2, 255, 128, 64, 32, 16]);
    const dataUrl = uint8ArrayToDataUrl(original, 'application/octet-stream');
    expect(isDataUrl(dataUrl)).toBe(true);

    const decoded = dataUrlToUint8Array(dataUrl);
    expect(decoded.length).toBe(original.length);
    for (let i = 0; i < original.length; i++) {
      expect(decoded[i]).toBe(original[i]);
    }
  });

  it('shell executes cat, head, tail, and wc on VFS files', async () => {
    const testFiles = [
      {
        id: 'data.txt',
        name: 'data.txt',
        languageId: 'plaintext',
        content: 'line 1 alpha\nline 2 beta\nline 3 gamma\nline 4 delta\nline 5 epsilon',
        updatedAt: 0
      }
    ];

    const catRes = await shellRunner.execute({
      id: 'sh_cat',
      language: 'shell',
      code: 'cat data.txt',
      files: testFiles
    });
    expect(catRes.success).toBe(true);
    expect(catRes.stdout).toContain('line 1 alpha');
    expect(catRes.stdout).toContain('line 5 epsilon');

    const headRes = await shellRunner.execute({
      id: 'sh_head',
      language: 'shell',
      code: 'head -n 2 data.txt',
      files: testFiles
    });
    expect(headRes.stdout).toContain('line 1 alpha');
    expect(headRes.stdout).toContain('line 2 beta');
    expect(headRes.stdout).not.toContain('line 3 gamma');

    const tailRes = await shellRunner.execute({
      id: 'sh_tail',
      language: 'shell',
      code: 'tail -n 2 data.txt',
      files: testFiles
    });
    expect(tailRes.stdout).toContain('line 4 delta');
    expect(tailRes.stdout).toContain('line 5 epsilon');
    expect(tailRes.stdout).not.toContain('line 1 alpha');

    const wcRes = await shellRunner.execute({
      id: 'sh_wc',
      language: 'shell',
      code: 'wc -l data.txt',
      files: testFiles
    });
    expect(wcRes.stdout).toContain('5 data.txt');
  });

  it('shell executes grep with pattern and case-insensitive flags', async () => {
    const testFiles = [
      {
        id: 'logs.txt',
        name: 'logs.txt',
        languageId: 'plaintext',
        content: 'INFO: start\nERROR: null pointer\nWARN: high latency\nERROR: network disconnect',
        updatedAt: 0
      }
    ];

    const grepRes = await shellRunner.execute({
      id: 'sh_grep',
      language: 'shell',
      code: 'grep ERROR logs.txt',
      files: testFiles
    });
    expect(grepRes.stdout).toContain('ERROR: null pointer');
    expect(grepRes.stdout).toContain('ERROR: network disconnect');
    expect(grepRes.stdout).not.toContain('INFO: start');

    const grepCaseRes = await shellRunner.execute({
      id: 'sh_grep_i',
      language: 'shell',
      code: 'grep -i error logs.txt',
      files: testFiles
    });
    expect(grepCaseRes.stdout).toContain('ERROR: null pointer');
  });

  it('shell executes pipelines and command chaining (&&, ;)', async () => {
    const testFiles = [
      {
        id: 'fruits.txt',
        name: 'fruits.txt',
        languageId: 'plaintext',
        content: 'apple\nbanana\napricot\navocado\ncherry',
        updatedAt: 0
      }
    ];

    const pipeRes = await shellRunner.execute({
      id: 'sh_pipe',
      language: 'shell',
      code: 'cat fruits.txt | grep ap',
      files: testFiles
    });
    expect(pipeRes.stdout).toContain('apple');
    expect(pipeRes.stdout).toContain('apricot');
    expect(pipeRes.stdout).not.toContain('banana');
    expect(pipeRes.stdout).not.toContain('cherry');

    const chainRes = await shellRunner.execute({
      id: 'sh_chain',
      language: 'shell',
      code: 'echo First && echo Second; echo Third'
    });
    expect(chainRes.stdout).toContain('First');
    expect(chainRes.stdout).toContain('Second');
    expect(chainRes.stdout).toContain('Third');
  });

  it('shell executes file redirection (> and >>) into VFS', async () => {
    await shellRunner.execute({
      id: 'sh_redir',
      language: 'shell',
      code: 'echo "Generated by shell" > output.txt'
    });

    const file = vfs.getFiles().find((f) => f.name === 'output.txt');
    expect(file).toBeDefined();
    expect(file?.content).toContain('Generated by shell');
  });

  it('C++ runner executes cin >> reading from stdin tokens', async () => {
    const cppCode = `
#include <iostream>
using namespace std;
int main() {
    int a, b;
    cin >> a >> b;
    cout << "Sum: " << (a + b) << endl;
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'cpp_cin',
      language: 'cpp',
      code: cppCode,
      stdin: '25 17'
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Sum: 42');
  }, 45000);

  it('C++ runner executes sort, reverse, max, min, and preserve << inside strings', async () => {
    const cppCode = `
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> v = {9, 3, 7, 1};
    sort(v.begin(), v.end());
    cout << "Min: " << min(10, 5) << " Max: " << max(10, 5) << endl;
    cout << "Sorted: " << v[0] << " and " << v[3] << endl;
    cout << "Arrow: << literal <<" << endl;
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'cpp_algos',
      language: 'cpp',
      code: cppCode
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Min: 5 Max: 10');
    expect(res.stdout).toContain('Sorted: 1 and 9');
    expect(res.stdout).toContain('Arrow: << literal <<');
  }, 45000);

  it('C++ runner stops infinite loops cleanly via loop guard', async () => {
    const infiniteCpp = `
int main() {
    while (true) {
        // infinite loop
    }
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'cpp_inf',
      timeoutMs: 2500,
      language: 'cpp',
      code: infiniteCpp
    });

    expect(res.success).toBe(false);
    expect(res.isTimeout).toBe(true);
    expect(res.stderr).toContain('time limit');
  }, 45000);

  it('Ruby sovereign fallback executes interpolation, methods, and loops', () => {
    const rubyCode = `
def multiply(x, y)
    x * y
end

factor = 6
result = multiply(factor, 7)
puts "Result is #{result}"

3.times do |i|
    puts "Step #{i}"
end
`;
    const out = runRubyFallback(rubyCode);
    expect(out).toContain('Result is 42');
    expect(out).toContain('Step 0');
    expect(out).toContain('Step 1');
    expect(out).toContain('Step 2');
  });

  it('Lua sovereign fallback executes concatenation, functions, tables, and loops', () => {
    const luaCode = `
function greet(user)
    return "Hello, " .. user
end

local msg = greet("Antigravity")
print(msg)

for i = 1, 3 do
    print("Num: " .. i)
end
`;
    const out = runLuaFallback(luaCode);
    expect(out).toContain('Hello, Antigravity');
    expect(out).toContain('Num: 1');
    expect(out).toContain('Num: 2');
    expect(out).toContain('Num: 3');
  });

  it('supervisor.warmup warms runtimes concurrently without error', () => {
    expect(() => supervisor.warmup()).not.toThrow();
    expect(() => supervisor.warmup('sqlite')).not.toThrow();
    expect(() => supervisor.warmup('python')).not.toThrow();
  });
});
