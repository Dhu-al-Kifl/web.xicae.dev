import { writeToTerminal, registerTerminalCommandHandler, promptTerminal } from './TerminalManager';
import { workbenchStore } from '../state/workbenchStore';
import { stdinBridge } from '../workers/stdinBridge';
import { handleTerminalCommand } from './terminalCommands';
import { SoundManager } from './SoundManager';

export function setupTerminalCli(onFormat: () => void) {
  const appendCliText = (text: string) => {
    writeToTerminal(text.replace(/\n/g, '\r\n') + '\r\n');
  };

  registerTerminalCommandHandler(async (cmd) => {
    await handleTerminalCommand(cmd, onFormat, appendCliText);
  });

  // Dynamic Shell switching from sub-pills
  window.addEventListener('webcode:set-shell', (e: any) => {
    const engine = e.detail?.engine;
    if (engine === 'posix') {
      writeToTerminal('\r\n\x1b[36m[POSIX Shell]\x1b[0m Switched to WebAssembly POSIX shell emulator.\r\n');
      promptTerminal('sh-5.2$');
    } else if (engine === 'wasm-fast') {
      writeToTerminal('\r\n\x1b[32m[Fast Engine]\x1b[0m Switched to Fast WASM executor.\r\n');
      promptTerminal('webcode›');
    }
    SoundManager.playPop();
  });

  const cliInput = document.getElementById('terminal-cli-input') as HTMLInputElement;
  if (!cliInput) return;

  const commandHistory: string[] = [];
  let historyIdx = -1;

  cliInput.addEventListener('keydown', async (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0 && historyIdx < commandHistory.length - 1) {
        historyIdx++;
        cliInput.value = commandHistory[commandHistory.length - 1 - historyIdx];
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx--;
        cliInput.value = commandHistory[commandHistory.length - 1 - historyIdx];
      } else if (historyIdx === 0) {
        historyIdx = -1;
        cliInput.value = '';
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const raw = cliInput.value;
      cliInput.value = '';

      if (workbenchStore.getState().executionStatus === 'running') {
        writeToTerminal(raw + '\r\n');
        stdinBridge.sendInput(raw + '\n');
        return;
      }

      const trimmed = raw.trim();
      if (!trimmed) return;

      commandHistory.push(trimmed);
      historyIdx = -1;
      appendCliText(`❯ ${trimmed}`);

      await handleTerminalCommand(trimmed, onFormat, appendCliText);
    }
  });
}
