import type { ExecutionRequest, ExecutionResponse, StreamChunk } from './types';
import { vfs } from '../state/vfs';
import { workbenchStore } from '../state/workbenchStore';


export class WorkerSupervisor {
  private activeRunner: { abort?: () => void } | null = null;

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    const filename = request.filename || `script.${request.language}`;
    if (!request.files || request.files.length === 0) {
      try { request.files = vfs.getFiles(); } catch {}
    }
    onStream?.({ id: request.id, type: 'stdout', chunk: `› run ${filename}\n` });
    try {
      if (typeof window !== 'undefined') {
        const { renderMarkdownDocument } = await import('../ui/markdownRenderer');
        const html = renderMarkdownDocument(request.code);
        window.dispatchEvent(new CustomEvent('webcode:preview-html', { detail: { html } }));
        setTimeout(() => workbenchStore.openTool('terminal', 'preview'), 0);
      }
      const words = request.code.trim().split(/\s+/).filter(Boolean).length;
      const lines = request.code.split('\n').length;
      return { id: request.id, success: true, stdout: `[Markdown] Rendered ${lines} lines (${words} words).\n`, stderr: '', executionTimeMs: Math.round(performance.now() - startTime) };
    } catch (err: any) {
      const msg = err?.message || String(err);
      onStream?.({ id: request.id, type: 'stderr', chunk: msg + '\n' });
      return { id: request.id, success: false, stdout: '', stderr: msg + '\n', executionTimeMs: Math.round(performance.now() - startTime) };
    } finally {
      this.activeRunner = null;
    }
  }

  async executePip(command: string, packages: string[], onStream?: (chunk: StreamChunk) => void): Promise<ExecutionResponse> {
    return { id: 'pip', success: false, stdout: '', stderr: 'pip is only available in the Python runtime.\n', executionTimeMs: 0 };
  }

  abort(): void {
    this.activeRunner?.abort?.();
    this.activeRunner = null;
    workbenchStore.setExecutionStatus('idle');
  }
}

export const supervisor = new WorkerSupervisor();
