import { expect, it, vi } from 'vitest';
import { GoRunner } from '../src/engine/workers/runners/goRunner';
import { supervisor } from '../src/engine/workers/supervisor';
import { workbenchStore } from '../src/engine/state/workbenchStore';

it('streams each Go line once and restores the output handler even after a throw', async () => {
  const original = vi.fn(() => 0);
  const fs = { writeSync: original as (fd: number, buf: Uint8Array) => number };
  const yaegi = { reset: vi.fn(), eval: vi.fn(() => { fs.writeSync(1, new TextEncoder().encode('42\n')); }) };
  vi.stubGlobal('window', { fs, yaegi });
  try {
    const runner = new GoRunner();
    Object.assign(runner, { isLoaded: true });
    const req = { id: 'sample', code: 'main()', language: 'go' };
    const chunks: string[] = [];
    const result = await runner.execute(req, event => chunks.push(event.chunk));
    expect(result.stdout).toBe('42\n');
    expect(chunks).toEqual(['42\n']);
    expect(fs.writeSync).toBe(original);
    yaegi.eval.mockImplementationOnce(() => { throw Error('evaluation failed'); });
    expect((await runner.execute(req)).success).toBe(false);
    expect(fs.writeSync).toBe(original);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('opens rendered Markdown without enabling arbitrary HTML in the document', async () => {
  const events = new EventTarget();
  let html = '';
  events.addEventListener('webcode:preview-html', e => { html = (e as CustomEvent).detail.html; });
  vi.stubGlobal('window', events);
  try {
    const result = await supervisor.execute({ id: 'md', language: 'markdown', code: '# Result 42\n\n<b>raw</b>' });
    expect(result.success).toBe(true);
    expect(html).toContain('<h1>Result 42</h1>');
    expect(html).not.toContain('<b>raw</b>');
    await vi.waitFor(() => expect(workbenchStore.getState().activeSubTab).toBe('preview'));
  } finally {
    workbenchStore.closeDrawer();
    vi.unstubAllGlobals();
  }
});

it('distinguishes an expired Rust request from explicit cancellation', async () => {
  const { RustRunner } = await import('../src/engine/workers/runners/rustRunner');
  vi.stubGlobal('window', { confirm: () => true });
  const runner = new RustRunner();
  vi.stubGlobal('fetch', (_url: string, { signal }: RequestInit) => new Promise((_resolve, reject) => {
    signal?.addEventListener('abort', () => reject(new Error('aborted')));
  }));
  try {
    const req = { id: 'test', code: 'fn main() {}', language: 'rust' };
    const timed = await runner.execute({ ...req, timeoutMs: 10 });
    expect(timed.isTimeout).toBe(true);
    const pending = runner.execute(req);
    runner.abort();
    const cancelled = await pending;
    expect(cancelled.isTimeout).toBe(false);
    expect(cancelled.stderr).toContain('cancelled');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('identifies the remote service when Rust is offline', async () => {
  const { RustRunner } = await import('../src/engine/workers/runners/rustRunner');
  vi.stubGlobal('window', { confirm: () => true });
  vi.stubGlobal('fetch', async () => { throw new TypeError('Failed to fetch'); });
  try {
    const result = await new RustRunner().execute({ id: 'offline', language: 'rust', code: '' });
    expect(result.success).toBe(false);
    expect(result.stderr).toContain('Could not reach Rust Playground');
  } finally {
    vi.unstubAllGlobals();
  }
});
