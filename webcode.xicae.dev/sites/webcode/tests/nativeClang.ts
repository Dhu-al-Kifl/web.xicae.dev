// Run the actual browser worker in a Node thread, using the same pinned compiler offline.
import { Worker as Thread } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { CppRunner } from '../src/engine/workers/runners/cppRunner';

const source = readFileSync('src/engine/workers/runners/cpp.worker.ts', 'utf8')
  .replace('await loadCompiler()', "await import('@yowasp/clang')");
const body = stripTypeScriptTypes(source);
export const cppRunner = new CppRunner(() => {
  const thread = new Thread(`
    const { parentPort } = require('node:worker_threads');
    const self = { postMessage: data => parentPort.postMessage(data) };
    ${body}
    parentPort.on('message', data => self.onmessage({ data }));
  `, { eval: true });
  const adapter = {
    postMessage: (data: unknown) => thread.postMessage(data),
    terminate: () => thread.terminate()
  } as unknown as Worker;
  thread.on('message', data => adapter.onmessage?.({ data } as MessageEvent));
  thread.on('error', error => adapter.onerror?.(error as unknown as ErrorEvent));
  return adapter;
});
