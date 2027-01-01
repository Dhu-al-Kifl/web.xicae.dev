import { describe, it, expect, vi } from 'vitest';
import { supervisor } from '../src/engine/workers/supervisor';
import { shellRunner } from '../src/engine/workers/runners/shellRunner';
import { cppRunner } from './nativeClang';
import { vfs } from '../src/engine/state/vfs';
import { workbenchStore } from '../src/engine/state/workbenchStore';

describe('Multi-Runtime Supervisor & Runners', () => {
  it('executes JSON validation and pretty-printing', async () => {
    const validJson = '{"name":"WebCode","version":2}';
    const res = await supervisor.execute({
      id: 'test_json',
      language: 'json',
      code: validJson
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('"name": "WebCode"');
    expect(res.stdout).toContain('"version": 2');

    const invalidJson = '{name: bad}';
    const errRes = await supervisor.execute({
      id: 'test_json_err',
      language: 'json',
      code: invalidJson
    });

    expect(errRes.success).toBe(false);
    expect(errRes.stderr).toContain('JSON Error');
  });

  it('renders Markdown word count and structure', async () => {
    const md = '# Title\n\nThis is a test of sovereign IDE.';
    const res = await supervisor.execute({
      id: 'test_md',
      language: 'markdown',
      code: md
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Rendered 3 lines');
    expect(res.stdout).toContain('9 words');
  });

  it('executes POSIX shell scripts with variable expansion, loops, and streaming', async () => {
    const script = `
# Sample shell script
MSG="Sovereign WebCode"
echo $MSG
for item in alpha beta gamma; do echo $item; done
`;
    const chunks: string[] = [];
    const res = await shellRunner.execute({
      id: 'test_sh',
      language: 'shell',
      code: script,
      files: [
        { id: '1', name: 'main.py', languageId: 'python', content: '', updatedAt: 0 },
        { id: '2', name: 'helper.py', languageId: 'python', content: '', updatedAt: 0 }
      ]
    }, (chunk) => {
      chunks.push(chunk.chunk);
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Sovereign WebCode');
    expect(res.stdout).toContain('alpha');
    expect(res.stdout).toContain('beta');
    expect(res.stdout).toContain('gamma');
    expect(chunks.length).toBeGreaterThan(0);
  });

  it('executes shell ls command listing workspace VFS files', async () => {
    const res = await shellRunner.execute({
      id: 'test_ls',
      language: 'shell',
      code: 'ls',
      files: [
        { id: 'f1', name: 'index.html', languageId: 'html', content: '', updatedAt: 0 },
        { id: 'f2', name: 'script.js', languageId: 'javascript', content: '', updatedAt: 0 }
      ]
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('index.html');
    expect(res.stdout).toContain('script.js');
  });

  it('executes C++ translation unit', async () => {
    const cppCode = `
#include <iostream>
int main() {
    int x = 42;
    std::cout << "Answer: " << x << std::endl;
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'test_cpp',
      language: 'cpp',
      code: cppCode
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Answer: 42');
  }, 45000);

  it('executes C++ vector and std::accumulate template calculation', async () => {
    const cppVector = `
#include <iostream>
#include <vector>
#include <numeric>

int main() {
    std::vector<int> nums = {1, 2, 3, 4, 5};
    int sum = std::accumulate(nums.begin(), nums.end(), 0);
    std::cout << "C++ Sum: " << sum << std::endl;
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'test_cpp_vec',
      language: 'cpp',
      code: cppVector
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('C++ Sum: 15');
  }, 45000);

  it('executes C/C++ printf and using namespace std statements', async () => {
    const cppCode = `
#include <iostream>
#include <stdio.h>
using namespace std;

int main() {
    printf("Score: %d\\n", 99);
    cout << "Winner!" << endl;
    return 0;
}
`;
    const res = await cppRunner.execute({
      id: 'test_cpp_printf',
      language: 'cpp',
      code: cppCode
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Score: 99');
    expect(res.stdout).toContain('Winner!');
  }, 45000);

  it('mirrors multi-file VFS into execution request automatically', async () => {
    await vfs.createFile('sample.md', 'markdown', '# Sample File');
    const origFiles = vfs.getFiles();
    expect(origFiles.length).toBeGreaterThan(0);

    const res = await supervisor.execute({
      id: 'test_vfs_mount',
      language: 'markdown',
      code: '# Test Mount'
    });

    expect(res.success, res.stderr).toBe(true);
  });

  it('handles HTML live preview dispatching', async () => {
    const res = await supervisor.execute({
      id: 'test_html',
      language: 'html',
      code: '<h1>Hello Sovereign IDE</h1>'
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Live Preview');
  });

  it('infers effective runtime from filename correctly', async () => {
    const res = await supervisor.execute({
      id: 'test_infer',
      language: 'plaintext' as any,
      filename: 'docs.md',
      code: '# Sample Document'
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Rendered 1 lines');
  });

  it('executes plaintext display without modification', async () => {
    const res = await supervisor.execute({
      id: 'test_plain',
      language: 'plaintext',
      code: 'Plain text log output\nSecond line'
    });

    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('Plain text log output');
  });

  it('handles pip help execution cleanly', async () => {
    const res = await supervisor.executePip('help', []);
    expect(res.success, res.stderr).toBe(true);
    expect(res.stdout).toContain('pip install');
  });

  it('provides resetSqlDatabase method on supervisor', async () => {
    await expect(supervisor.resetSqlDatabase()).resolves.not.toThrow();
  });
});
