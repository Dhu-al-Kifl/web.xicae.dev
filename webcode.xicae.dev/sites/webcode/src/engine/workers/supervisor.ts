/**
 * Execution Worker Supervisor
 * In-browser execution coordinator for all WebCode runtimes:
 * Python 3.12, JavaScript, TypeScript, SQLite, C, C++, Go, Rust, PHP, HTML, Lua 5.4, Ruby 3.3, Shell, Markdown, and JSON.
 * Manages run-locks, streaming stdout/stderr, multi-file VFS mounting, and instant hard-kill cancellation.
 * Adheres strictly to < 250 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from './types';
import { inferLanguage, vfs } from '../state/vfs';
import { workbenchStore } from '../state/workbenchStore';
import { pythonRunner } from './runners/pythonRunner';
import { sqliteRunner } from './runners/sqliteRunner';
import { jsRunner } from './runners/jsRunner';
import { cppRunner } from './runners/cppRunner';
import { luaRunner } from './runners/luaRunner';
import { rubyRunner } from './runners/rubyRunner';
import { shellRunner } from './runners/shellRunner';
import { goRunner } from './runners/goRunner';
import { rustRunner } from './runners/rustRunner';
import { phpRunner } from './runners/phpRunner';

export class WorkerSupervisor {
  private activeRunner: { abort?: () => void } | null = null;

  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    const filename = request.filename || `script.${request.language}`;
    const effectiveLanguage = request.filename ? inferLanguage(request.filename) : request.language;
    request.language = effectiveLanguage as any;

    if (!request.files || request.files.length === 0) {
      try {
        request.files = vfs.getFiles();
      } catch {}
    }

    let cmdPrompt = `› run ${filename}\n`;
    if (effectiveLanguage === 'python') cmdPrompt = `› python3 ${filename}\n`;
    else if (effectiveLanguage === 'javascript' || effectiveLanguage === 'typescript') cmdPrompt = `› node ${filename}\n`;
    else if (effectiveLanguage === 'c') cmdPrompt = `› gcc ${filename} -o a.out && ./a.out\n`;
    else if (effectiveLanguage === 'cpp') cmdPrompt = `› g++ ${filename} -o a.out && ./a.out\n`;
    else if (effectiveLanguage === 'go') cmdPrompt = `› go run ${filename}\n`;
    else if (effectiveLanguage === 'rust') cmdPrompt = `› rustc ${filename} && ./main\n`;
    else if (effectiveLanguage === 'php') cmdPrompt = `› php ${filename}\n`;
    else if (effectiveLanguage === 'sqlite' || effectiveLanguage === 'sql') cmdPrompt = `› sqlite3 < ${filename}\n`;
    else if (effectiveLanguage === 'html') cmdPrompt = `› open ${filename} (Live Preview)\n`;
    else if (effectiveLanguage === 'lua') cmdPrompt = `› lua5.4 ${filename}\n`;
    else if (effectiveLanguage === 'ruby') cmdPrompt = `› ruby ${filename}\n`;
    else if (effectiveLanguage === 'shell' || effectiveLanguage === 'bash' || effectiveLanguage === 'sh') cmdPrompt = `› sh ${filename}\n`;
    else if (effectiveLanguage === 'markdown' || effectiveLanguage === 'md') cmdPrompt = `› render ${filename}\n`;
    else if (effectiveLanguage === 'json') cmdPrompt = `› json-lint ${filename}\n`;

    onStream?.({ id: request.id, type: 'stdout', chunk: cmdPrompt });

    try {
      if (effectiveLanguage === 'javascript' || effectiveLanguage === 'typescript') {
        this.activeRunner = jsRunner;
        return await jsRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'html') {
        onStream?.({ id: request.id, type: 'stdout', chunk: '[WebCode] Rendering HTML Live Preview...\n' });
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('webcode:preview-html', { detail: { html: request.code } }));
          import('../state/workbenchStore').then(m => m.workbenchStore.openTool('terminal', 'preview')).catch(() => {});
        }
        return {
          id: request.id,
          success: true,
          stdout: '[WebCode] HTML / CSS / JS Live Preview updated successfully.\n',
          stderr: '',
          executionTimeMs: Math.round(performance.now() - startTime)
        };
      }

      if (effectiveLanguage === 'sqlite' || effectiveLanguage === 'sql') {
        this.activeRunner = sqliteRunner;
        return await sqliteRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'c' || effectiveLanguage === 'cpp') {
        this.activeRunner = cppRunner;
        return await cppRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'go') {
        this.activeRunner = goRunner;
        return await goRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'rust') {
        this.activeRunner = rustRunner;
        return await rustRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'php') {
        this.activeRunner = phpRunner;
        return await phpRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'lua') {
        this.activeRunner = luaRunner;
        return await luaRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'ruby') {
        this.activeRunner = rubyRunner;
        return await rubyRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'shell' || effectiveLanguage === 'bash' || effectiveLanguage === 'sh') {
        this.activeRunner = shellRunner;
        return await shellRunner.execute(request, onStream);
      }

      if (effectiveLanguage === 'plaintext') {
        onStream?.({ id: request.id, type: 'stdout', chunk: request.code });
        return {
          id: request.id,
          success: true,
          stdout: request.code,
          stderr: '',
          executionTimeMs: Math.round(performance.now() - startTime)
        };
      }

      if (effectiveLanguage === 'markdown' || effectiveLanguage === 'md') {
        if (typeof window !== 'undefined') {
          const { renderMarkdownDocument } = await import('../ui/markdownRenderer');
          const { workbenchStore: wbStore } = await import('../state/workbenchStore');
          window.dispatchEvent(new CustomEvent('webcode:preview-html', { detail: { html: renderMarkdownDocument(request.code) } }));
          setTimeout(() => wbStore.openTool('terminal', 'preview'), 0);
        }
        const wordCount = request.code.trim().split(/\s+/).filter(Boolean).length;
        const lineCount = request.code.split('\n').length;
        const summary = `[Markdown] Rendered ${lineCount} lines (${wordCount} words).\n`;
        onStream?.({ id: request.id, type: 'stdout', chunk: summary });
        return {
          id: request.id,
          success: true,
          stdout: summary,
          stderr: '',
          executionTimeMs: Math.round(performance.now() - startTime)
        };
      }

      if (effectiveLanguage === 'json') {
        try {
          const parsed = JSON.parse(request.code);
          const formatted = JSON.stringify(parsed, null, 2);
          onStream?.({ id: request.id, type: 'stdout', chunk: `[JSON] Valid JSON document:\n${formatted}\n` });
          return {
            id: request.id,
            success: true,
            stdout: `[JSON] Valid JSON document:\n${formatted}\n`,
            stderr: '',
            executionTimeMs: Math.round(performance.now() - startTime)
          };
        } catch (jErr: any) {
          const errMsg = `[JSON Error] ${jErr.message}\n`;
          onStream?.({ id: request.id, type: 'stderr', chunk: errMsg });
          return {
            id: request.id,
            success: false,
            stdout: '',
            stderr: errMsg,
            executionTimeMs: Math.round(performance.now() - startTime)
          };
        }
      }

      if (effectiveLanguage === 'pip') {
        this.activeRunner = pythonRunner;
        const parts = request.code.trim().split(/\s+/);
        const subCmd = parts[0] || 'help';
        const packages = parts.slice(1);
        return await pythonRunner.executePip(subCmd, packages, onStream);
      }

      if (effectiveLanguage === 'python') {
        this.activeRunner = pythonRunner;
        return await pythonRunner.execute(request, onStream);
      }

      // Explicit error for unsupported/unregistered runtime
      const errMsg = `[Supervisor Error] No runtime supervisor registered for '${effectiveLanguage}'.\n`;
      onStream?.({ id: request.id, type: 'stderr', chunk: errMsg });
      return {
        id: request.id,
        success: false,
        stdout: '',
        stderr: errMsg,
        executionTimeMs: Math.round(performance.now() - startTime)
      };
    } finally {
      this.activeRunner = null;
    }
  }

  async executePip(
    command: string,
    packages: string[],
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    this.activeRunner = pythonRunner;
    try {
      return await pythonRunner.executePip(command, packages, onStream);
    } finally {
      this.activeRunner = null;
    }
  }

  abort(): void {
    if (this.activeRunner && typeof this.activeRunner.abort === 'function') {
      try { this.activeRunner.abort(); } catch {}
    }
    pythonRunner.abort();
    sqliteRunner.abort();
    jsRunner.abort();
    luaRunner.abort();
    rubyRunner.abort();
    shellRunner.abort();
    goRunner.abort();
    rustRunner.abort();
    phpRunner.abort();
    this.activeRunner = null;
    workbenchStore.setExecutionStatus('idle');

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('webcode:abort-execution'));
    }
  }

  warmup(runtime?: string): void {
    if (!runtime || runtime === 'python') pythonRunner.warmup();
    if (!runtime || runtime === 'sqlite' || runtime === 'sql') sqliteRunner.warmup();
  }

  async resetSqlDatabase(): Promise<void> {
    return sqliteRunner.resetDatabase();
  }
}

export const supervisor = new WorkerSupervisor();
