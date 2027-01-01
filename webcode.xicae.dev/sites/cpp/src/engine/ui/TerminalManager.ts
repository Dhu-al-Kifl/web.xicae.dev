/**
 * Terminal Manager — XTerm.js Native WASM Terminal
 * Provides interactive keystroke streaming, stdin bridge forwarding,
 * and Ctrl+C execution termination.
 * Strictly < 120 lines rule.
 */
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { stdinBridge } from '../workers/stdinBridge';
import { supervisor } from '../workers/supervisor';
import { workbenchStore } from '../state/workbenchStore';

let xterm: Terminal | null = null;
let fitAddon: FitAddon | null = null;
let activeInputBuffer = '';
let activeCliBuffer = '';
let plainOutputBuffer = '';
let commandHandler: ((cmd: string) => Promise<void>) | null = null;

function stripAnsi(s: string): string {
  return s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');
}

export function registerTerminalCommandHandler(handler: (cmd: string) => Promise<void>) {
  commandHandler = handler;
}

export function initXTerm() {
  const container = document.getElementById('xterm-container');
  if (!container) return;

  xterm = new Terminal({
    theme: {
      background: '#070a0f',
      foreground: '#e2e8f0',
      cursor: '#58a6ff',
      black: '#000000',
      red: '#ef4444',
      green: '#10b981',
      yellow: '#f59e0b',
      blue: '#3b82f6',
      magenta: '#8b5cf6',
      cyan: '#06b6d4',
      white: '#f1f5f9',
    },
    fontFamily: '"JetBrains Mono", Consolas, monospace',
    fontSize: 12,
    cursorBlink: true,
    convertEol: true
  });

  fitAddon = new FitAddon();
  xterm.loadAddon(fitAddon);
  
  xterm.open(container);
  fitAddon.fit();

  // Configure XTerm helper textarea for Android soft keyboard (Gboard/IME)
  const helper = container.querySelector('.xterm-helper-textarea') as HTMLTextAreaElement | null;
  if (helper) {
    helper.setAttribute('autocapitalize', 'off');
    helper.setAttribute('autocorrect', 'off');
    helper.setAttribute('spellcheck', 'false');
    helper.setAttribute('enterkeyhint', 'send');
  }

  // Tapping terminal focuses helper textarea on mobile touchscreens
  container.addEventListener('pointerup', () => {
    xterm?.focus();
    const h = container.querySelector('.xterm-helper-textarea') as HTMLTextAreaElement | null;
    h?.focus();
  });
  
  promptTerminal();

  // Keystroke listener for live interactive stdin & CLI commands in terminal
  xterm.onData(async (data) => {
    if (workbenchStore.getState().executionStatus === 'running') {
      if (data === '\u0003') { // Ctrl+C hard abort
        xterm?.write('^C\r\n');
        supervisor.abort();
        activeInputBuffer = '';
        return;
      }
      if (data === '\u0004') { // Ctrl+D EOF
        stdinBridge.sendEof();
        return;
      }

      for (let i = 0; i < data.length; i++) {
        const ch = data[i];
        if (ch === '\r' || ch === '\n') {
          xterm?.write('\r\n');
          stdinBridge.sendInput(activeInputBuffer + '\n');
          activeInputBuffer = '';
        } else if (ch === '\u007F' || ch === '\b') {
          if (activeInputBuffer.length > 0) {
            activeInputBuffer = activeInputBuffer.slice(0, -1);
            xterm?.write('\b \b');
          }
        } else if (ch.charCodeAt(0) >= 32 || ch.charCodeAt(0) > 127) {
          activeInputBuffer += ch;
          xterm?.write(ch);
        }
      }
    } else {
      // Interactive CLI input when idle
      for (let i = 0; i < data.length; i++) {
        const ch = data[i];
        if (ch === '\r' || ch === '\n') {
          xterm?.write('\r\n');
          const cmd = activeCliBuffer.trim();
          activeCliBuffer = '';
          if (cmd && commandHandler) {
            await commandHandler(cmd);
          }
          promptTerminal();
        } else if (ch === '\u007F' || ch === '\b') {
          if (activeCliBuffer.length > 0) {
            activeCliBuffer = activeCliBuffer.slice(0, -1);
            xterm?.write('\b \b');
          }
        } else if (ch === '\u0003') { // Ctrl+C
          activeCliBuffer = '';
          xterm?.write('^C');
          promptTerminal();
        } else if (ch === '\f' || ch === '\u000c') { // Ctrl+L
          clearTerminal();
          promptTerminal();
        } else if (ch.charCodeAt(0) >= 32 || ch.charCodeAt(0) > 127) {
          activeCliBuffer += ch;
          xterm?.write(ch);
        }
      }
    }
  });

  // Focus terminal when stdin is requested
  stdinBridge.onWaiting((promptText) => {
    xterm?.focus();
    const h = container.querySelector('.xterm-helper-textarea') as HTMLTextAreaElement | null;
    h?.focus();
    if (promptText) {
      xterm?.write(`\r\n\x1b[33m[Input]\x1b[0m ${promptText}`);
    } else {
      xterm?.write('\r\n\x1b[33m[Input Required]\x1b[0m › ');
    }
  });

  window.addEventListener('resize', () => {
    if (fitAddon) fitAddon.fit();
  });
}

export function fitTerminal() {
  if (fitAddon) {
    try { fitAddon.fit(); } catch {}
  }
}

export function writeToTerminal(text: string) {
  const clean = stripAnsi(text).replace(/\r\n/g, '\n');
  if (clean) {
    plainOutputBuffer = (plainOutputBuffer + clean).slice(-16000);
  }
  if (xterm) {
    xterm.write(text);
  }
}

export function clearTerminal() {
  plainOutputBuffer = '';
  if (xterm) {
    xterm.write('\x1b[2J\x1b[3J\x1b[H');
    xterm.clear();
    activeInputBuffer = '';
    if (fitAddon) {
      try { fitAddon.fit(); } catch {}
    }
  }
}

export function promptTerminal(prefix: string = 'webcode›') {
  plainOutputBuffer = (plainOutputBuffer + `\n${prefix} `).slice(-16000);
  if (xterm) {
    xterm.write(`\r\n\x1b[32m${prefix} \x1b[0m`);
    const cliInput = document.getElementById('terminal-cli-input') as HTMLInputElement;
    if (cliInput) {
      cliInput.placeholder = 'CLI: python3 main.py, node app.js, ls, cat, clear, help...';
    }
  }
}

export function getTerminalText(): string {
  if (plainOutputBuffer.trim()) {
    return plainOutputBuffer.trim();
  }
  if (!xterm) return '';
  const buffer = xterm.buffer.active;
  let text = '';
  for (let i = 0; i < buffer.length; i++) {
    const line = buffer.getLine(i);
    if (line) text += line.translateToString(true) + '\n';
  }
  return text.trimEnd();
}
