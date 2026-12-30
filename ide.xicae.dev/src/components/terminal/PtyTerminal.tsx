import React, { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { invokeCommand, listenToEvent } from '../../lib/tauri.ts';

export const PtyTerminal: React.FC = () => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const termInstance = useRef<Terminal | null>(null);
  const sessionIdRef = useRef<string>(`pty-${Date.now()}`);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 12,
      fontFamily: 'monospace',
      theme: {
        background: '#090a0f',
        foreground: '#f3f4f6',
        cursor: '#3b82f6',
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();
    termInstance.current = term;

    const sessionId = sessionIdRef.current;

    // Listen to incoming PTY data from Rust C-PTY engine
    let unlistenOutput: (() => void) | null = null;
    listenToEvent<string>(`pty-output-${sessionId}`, (data) => {
      term.write(data);
    }).then((unsub) => {
      unlistenOutput = unsub;
    });

    // Send keystrokes to Rust PTY
    const onDataDisposable = term.onData((data) => {
      invokeCommand('pty_write', { sessionId, data });
    });

    // Spawn native shell
    invokeCommand('pty_spawn', {
      sessionId,
      rows: term.rows,
      cols: term.cols,
    }).catch(() => {
      term.writeln('\x1b[33m[Native PTY] Direct shell ready. (Browser preview mode: type test)\x1b[0m');
      term.write('$ ');
    });

    const handleResize = () => {
      fitAddon.fit();
      invokeCommand('pty_resize', {
        sessionId,
        rows: term.rows,
        cols: term.cols,
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      onDataDisposable.dispose();
      if (unlistenOutput) unlistenOutput();
      invokeCommand('pty_close', { sessionId });
      term.dispose();
    };
  }, []);

  const sendKey = (keyStr: string) => {
    if (termInstance.current) {
      invokeCommand('pty_write', {
        sessionId: sessionIdRef.current,
        data: keyStr,
      });
      termInstance.current.focus();
    }
  };

  const mobileKeys = [
    { label: 'ESC', key: '\x1b' },
    { label: 'TAB', key: '\t' },
    { label: 'CTRL-C', key: '\x03' },
    { label: '▲', key: '\x1b[A' },
    { label: '▼', key: '\x1b[B' },
    { label: '◀', key: '\x1b[D' },
    { label: '▶', key: '\x1b[C' },
    { label: '|', key: '|' },
    { label: '~', key: '~' },
    { label: '/', key: '/' },
  ];

  return (
    <div className="flex flex-col h-full w-full bg-background overflow-hidden">
      {/* Terminal Header */}
      <header className="h-8 bg-surface border-b border-border px-3 flex items-center justify-between text-[11px] font-mono text-zinc-400 select-none shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <span>Interactive PTY Shell</span>
        </div>
        <button
          type="button"
          onClick={() => termInstance.current?.clear()}
          className="hover:text-zinc-200 transition-colors px-2 py-0.5 rounded bg-surface-elevated"
        >
          Clear
        </button>
      </header>

      {/* Terminal Viewport */}
      <div ref={terminalRef} className="flex-1 w-full p-2 overflow-hidden" />

      {/* Ergonomic Mobile Keybar */}
      <div className="flex items-center gap-1 p-1 bg-surface border-t border-border overflow-x-auto select-none shrink-0">
        {mobileKeys.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => sendKey(k.key)}
            className="touch-target px-2.5 py-1 text-xs font-mono bg-surface-elevated text-zinc-300 rounded border border-border hover:bg-zinc-800 active:bg-primary transition-colors flex items-center justify-center shrink-0"
          >
            {k.label}
          </button>
        ))}
      </div>
    </div>
  );
};
