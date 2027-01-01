/**
 * WebCode Terminal CLI Command Dispatcher
 * Full root-based (/) virtual filesystem shell & execution CLI.
 */
import { vfs } from '../state/vfs';
import { supervisor } from '../workers/supervisor';
import { clearTerminal, writeToTerminal } from './TerminalManager';
import { applyTheme, toggleTheme, getIsDarkTheme } from './themeManager';
import { workbenchStore } from '../state/workbenchStore';
import { inferLanguage } from '../state/languageInference';
import { gitManager } from './gitManager';
import { handleGitCliCommand } from './terminalGitCommands';
import { HistoryManager } from './HistoryManager';
import { normalizePath } from '../storage/pathUtils';
import { isTauriApp, runNativeCommand } from './tauriBridge';

let currentWorkingDir = '';

function resolveRelPath(inputPath: string): string {
  const raw = (inputPath || '').trim();
  if (!raw || raw === '.') return currentWorkingDir;
  const combined = raw.startsWith('/')
    ? raw.slice(1)
    : (currentWorkingDir ? `${currentWorkingDir}/${raw}` : raw);
  const stack: string[] = [];
  for (const seg of combined.replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') stack.pop();
    else stack.push(seg);
  }
  return stack.join('/');
}

function updateCwdBadge() {
  const cwdStr = currentWorkingDir ? `/${currentWorkingDir}` : '/';
  const el = document.getElementById('terminal-cwd-badge');
  if (el) el.textContent = cwdStr;
}

export async function handleTerminalCommand(
  trimmed: string,
  onFormat: () => void,
  appendCliText: (text: string) => void
): Promise<void> {
  const parts = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  if (parts.length === 0) return;
  const cleanArg = (s?: string) => (s || '').replace(/^["']|["']$/g, '');
  const cmd = cleanArg(parts[0]).toLowerCase();
  const args = parts.slice(1).map(cleanArg);

  if (cmd === 'clear' || cmd === 'cls') {
    clearTerminal();
    return;
  }

  if (cmd === 'help') {
    const wb = typeof document !== 'undefined' ? document.getElementById('desktop-workbench') : null;
    const lang = wb?.dataset.lang || 'javascript';
    const proj = wb?.dataset.project || 'webcode';
    const isUniversal = !proj || proj === 'default' || proj === 'webcode';
    const runtimeHelp = isUniversal
      ? `  run [file]         Execute active or target file
  python3 / node     Run Python or JS/TS file
  pip <install|list> Manage Python WASM packages
  sqlite3 [query]    Execute SQLite 3 query/file
  g++ / rustc / go   Compile & run C/C++, Rust, Go`
      : lang === 'python'
      ? `  run / python3      Run active Python script\n  pip <install|list> Manage Python WASM packages`
      : lang === 'sqlite'
      ? `  run / sqlite3      Run SQLite query or .sql file`
      : lang === 'html' || lang === 'markdown'
      ? `  run [file]         Render Live Preview drawer`
      : `  run [file]         Execute ${lang.toUpperCase()} workspace file`;

    appendCliText(`${isUniversal ? 'WebCode' : lang.toUpperCase()} Terminal CLI (/ root):
  pwd / cd <dir>     Show or change current directory
  ls [dir] / tree    List files & folders from /
  mkdir <dir>        Create folder
  touch / cat        Create or print file
  mv / cp / rm [-r]  Move, copy, or remove files/folders
  open <file>        Focus file in editor
${runtimeHelp}
  format / history   Format code / Time Machine
  zip / clear        Export workspace ZIP / clear console`);
    return;
  }

  if (cmd === 'pwd') {
    appendCliText(currentWorkingDir ? `/${currentWorkingDir}` : '/');
    return;
  }

  if (cmd === 'cd') {
    const target = args[0] || '/';
    if (target === '/' || target === '~') {
      currentWorkingDir = '';
      updateCwdBadge();
      return;
    }
    const resolved = resolveRelPath(target);
    if (!resolved) {
      currentWorkingDir = '';
      updateCwdBadge();
      return;
    }
    const exists = vfs.getFolders().includes(resolved) ||
      vfs.getFiles().some(f => !vfs.isInternal(f.name) && f.name.startsWith(`${resolved}/`));
    if (!exists) {
      appendCliText(`cd: no such directory: ${target}`);
    } else {
      currentWorkingDir = resolved;
      updateCwdBadge();
    }
    return;
  }

  if (cmd === 'mkdir') {
    if (!args[0]) {
      appendCliText('usage: mkdir <directory>');
      return;
    }
    const target = resolveRelPath(args[0]);
    if (target) {
      await vfs.createFolder(target);
      appendCliText(`Created directory /${target}`);
    }
    return;
  }

  if (cmd === 'mv') {
    if (args.length < 2) {
      appendCliText('usage: mv <source> <destination>');
      return;
    }
    const src = resolveRelPath(args[0]);
    const dst = resolveRelPath(args[1]);
    if (vfs.getFolders().includes(src)) {
      const moved = await vfs.renameFolder(src, dst);
      appendCliText(`Moved ${moved} item(s) /${src} -> /${dst}`);
      return;
    }
    const ok = await vfs.renameFile(src, dst);
    appendCliText(ok ? `Moved /${src} -> /${dst}` : `mv: cannot move '${args[0]}'`);
    return;
  }

  if (cmd === 'cp') {
    if (args.length < 2) {
      appendCliText('usage: cp <source> <destination>');
      return;
    }
    const src = resolveRelPath(args[0]);
    const dst = resolveRelPath(args[1]);
    const srcFile = vfs.getFiles().find(f => f.id === src);
    if (!srcFile) {
      appendCliText(`cp: '${args[0]}' not found`);
      return;
    }
    await vfs.createFile(dst, inferLanguage(dst), srcFile.content);
    appendCliText(`Copied /${src} -> /${dst}`);
    return;
  }

  if (cmd === 'open') {
    if (!args[0]) {
      appendCliText('usage: open <file>');
      return;
    }
    const target = resolveRelPath(args[0]);
    const file = vfs.getFiles().find(f => f.id === target || f.name === args[0]);
    if (!file) {
      appendCliText(`open: '${args[0]}' not found`);
      return;
    }
    vfs.setActiveFile(file.id);
    window.dispatchEvent(new CustomEvent('webcode:tab-switch', { detail: { fileId: file.id, filename: file.name } }));
    appendCliText(`Opened /${file.name}`);
    return;
  }

  if (cmd === 'history') {
    HistoryManager.openHistoryModal();
    return;
  }

  if (cmd === 'theme') {
    if (args[0] === 'dark') {
      applyTheme(true);
      appendCliText('Switched theme to Dark.');
    } else if (args[0] === 'light') {
      applyTheme(false);
      appendCliText('Switched theme to Light.');
    } else {
      toggleTheme();
      appendCliText(`Toggled theme to ${getIsDarkTheme() ? 'Dark' : 'Light'}.`);
    }
    return;
  }

  if (cmd === 'format') {
    onFormat();
    appendCliText('Formatted active document.');
    return;
  }

  if (cmd === 'status') {
    const files = vfs.getUserFiles();
    const active = vfs.getActiveFile();
    appendCliText(`Workspace Status (/):
  CWD:         ${currentWorkingDir ? '/' + currentWorkingDir : '/'}
  Files:       ${files.length} | Folders: ${vfs.getFolders().length}
  Active File: ${active ? '/' + active.name : 'None'} (${active ? active.languageId : '-'})
  Storage:     OPFS + IndexedDB`);
    return;
  }

  if (cmd === 'tree') {
    const userFiles = vfs.getUserFiles().map(f => f.name).sort();
    appendCliText('/\n' + (userFiles.length ? userFiles.map(f => `├── ${f}`).join('\n') : '(empty)'));
    return;
  }

  if (cmd === 'ls') {
    const dirArg = args.find(a => !a.startsWith('-'));
    const targetDir = dirArg ? resolveRelPath(dirArg) : currentWorkingDir;
    const prefix = targetDir ? `${targetDir}/` : '';
    const files = vfs.getUserFiles().filter(f => !prefix || f.name.startsWith(prefix));
    const entries = new Map<string, { isDir: boolean; size: number; active: boolean }>();
    const activeId = vfs.getActiveFile()?.id;
    files.forEach(f => {
      const rel = prefix ? f.name.slice(prefix.length) : f.name;
      const slash = rel.indexOf('/');
      if (slash !== -1) {
        const dName = rel.slice(0, slash) + '/';
        if (!entries.has(dName)) entries.set(dName, { isDir: true, size: 0, active: false });
      } else {
        entries.set(rel, { isDir: false, size: new Blob([f.content]).size, active: f.id === activeId });
      }
    });
    if (entries.size === 0) {
      appendCliText('(empty directory)');
    } else {
      const rows = ['Mode        Size(B)  Name', '----        -------  ----'];
      Array.from(entries.entries())
        .sort(([a, av], [b, bv]) => (av.isDir !== bv.isDir ? (av.isDir ? -1 : 1) : a.localeCompare(b)))
        .forEach(([name, info]) => {
          const mode = info.isDir ? 'drwxr-xr-x' : '-rw-r--r--';
          const sz = (info.isDir ? '-' : String(info.size)).padStart(7, ' ');
          rows.push(`${mode}  ${sz}  ${name}${info.active ? ' *' : ''}`);
        });
      appendCliText(rows.join('\n'));
    }
    return;
  }

  if (cmd === 'cat') {
    if (!args[0]) {
      appendCliText('usage: cat <filename>');
      return;
    }
    const resolved = resolveRelPath(args[0]);
    const file = vfs.getFiles().find(f => f.id === resolved || f.name === args[0]);
    if (!file) {
      appendCliText(`cat: ${args[0]}: No such file`);
    } else {
      appendCliText(file.content);
    }
    return;
  }

  if (cmd === 'touch') {
    if (!args[0]) {
      appendCliText('usage: touch <filename>');
      return;
    }
    const fname = resolveRelPath(args[0]);
    const langId = inferLanguage(fname);
    await vfs.createFile(fname, langId, '');
    appendCliText(`Created file: ${fname} (/${fname})`);
    return;
  }

  if (cmd === 'rm') {
    const recursive = args.includes('-r') || args.includes('-rf');
    const targetArg = args.find(a => !a.startsWith('-'));
    if (!targetArg) {
      appendCliText('usage: rm [-r] <path>');
      return;
    }
    const resolved = resolveRelPath(targetArg);
    if (recursive && vfs.getFolders().includes(resolved)) {
      const removed = await vfs.deleteFolder(resolved);
      appendCliText(removed ? `Removed folder /${resolved} (${removed} item(s))` : `rm: cannot remove /${resolved}`);
      return;
    }
    const file = vfs.getFiles().find(f => f.id === resolved || f.name === targetArg);
    if (!file) {
      appendCliText(`rm: ${targetArg}: No such file`);
      return;
    }
    if (vfs.getUserFiles().length <= 1) {
      appendCliText(`rm: cannot remove '${targetArg}': workspace requires at least 1 file`);
      return;
    }
    await vfs.deleteFile(file.id);
    appendCliText(`Removed /${file.name}`);
    return;
  }

  const runExecution = async (lang: string, fname: string, code: string) => {
    workbenchStore.setExecutionStatus('running');
    try {
      const res = await supervisor.execute({
        id: `cli_${Date.now()}`,
        language: lang as any,
        filename: fname,
        code,
        files: vfs.getUserFiles(),
        timeoutMs: 30000
      }, (chunk) => {
        writeToTerminal(chunk.chunk.replace(/\n/g, '\r\n'));
      });
      if (res.stderr) writeToTerminal('\r\n' + res.stderr.replace(/\n/g, '\r\n'));
      appendCliText(`[Process completed in ${res.executionTimeMs}ms (exit code: ${res.success ? 0 : 1})]`);
    } finally {
      workbenchStore.setExecutionStatus('idle');
    }
  };

  if (cmd === 'pip' || ((cmd === 'python' || cmd === 'python3') && args[0] === '-m' && args[1] === 'pip')) {
    workbenchStore.setExecutionStatus('running');
    try {
      const subCmd = (cmd === 'pip' ? args[0] : args[2]) || 'help';
      const subArgs = cmd === 'pip' ? args.slice(1) : args.slice(3);
      const res = await supervisor.executePip(subCmd, subArgs, (chunk) => {
        writeToTerminal(chunk.chunk.replace(/\n/g, '\r\n'));
      });
      if (res.stderr) writeToTerminal('\r\n' + res.stderr.replace(/\n/g, '\r\n'));
      appendCliText(`[Process completed in ${res.executionTimeMs}ms (exit code: ${res.success ? 0 : 1})]`);
    } finally {
      workbenchStore.setExecutionStatus('idle');
    }
    return;
  }

  if (cmd === 'sqlite' || cmd === 'sqlite3' || cmd === 'sql') {
    let targetFile = vfs.getActiveFile();
    if (args[0] && !args[0].startsWith('-') && !args[0].toUpperCase().startsWith('SELECT') && !args[0].toUpperCase().startsWith('CREATE') && !args[0].startsWith('.')) {
      const resolved = resolveRelPath(args[0]);
      const match = vfs.getFiles().find(f => f.id === resolved || f.name === args[0]);
      if (match) {
        targetFile = match;
        vfs.setActiveFile(match.id);
      }
    }
    const rawArgQuery = args.join(' ');
    const isDirect = rawArgQuery.includes(';') || rawArgQuery.toUpperCase().startsWith('SELECT') || rawArgQuery.toUpperCase().startsWith('CREATE');
    const sqlCode = isDirect ? rawArgQuery : (targetFile ? targetFile.content : '');

    if (!sqlCode) {
      appendCliText('sqlite3: please provide a query or select a SQL file (e.g. sqlite3 "SELECT 1;")');
      return;
    }
    appendCliText(`[Executing SQLite query...]`);
    await runExecution('sqlite', targetFile?.name || 'query.sql', sqlCode);
    return;
  }

  if (cmd === 'whoami') {
    appendCliText('webcode');
    return;
  }

  if (cmd === 'date') {
    appendCliText(new Date().toString());
    return;
  }

  if (cmd === 'zip' || (cmd === 'export' && args[0] === 'zip')) {
    try {
      await gitManager.downloadZip('workspace.zip');
      appendCliText('Exported workspace to workspace.zip');
    } catch (e: any) {
      appendCliText(`zip error: ${e.message || e}`);
    }
    return;
  }

  if (cmd === 'git') {
    await handleGitCliCommand(args, appendCliText);
    return;
  }

  if (['run', 'python', 'python3', 'node', 'lua', 'ruby', 'sh', 'bash', 'g++', 'gcc', 'cpp', 'c', 'clang', 'rustc', 'cargo', 'go', 'php'].includes(cmd)) {
    let targetFile = vfs.getActiveFile();
    if (args[0]) {
      const resolved = resolveRelPath(args[0]);
      const match = vfs.getFiles().find(f => f.id === resolved || f.name === args[0]);
      if (!match) {
        appendCliText(`${cmd}: cannot find '${args[0]}' in workspace`);
        return;
      }
      targetFile = match;
      vfs.setActiveFile(match.id);
    }
    if (!targetFile) {
      appendCliText(`${cmd}: no active file to execute`);
      return;
    }
    const targetLang = ['g++', 'gcc', 'cpp', 'c', 'clang'].includes(cmd) ? 'cpp' : targetFile.languageId;
    appendCliText(`[Executing /${targetFile.name}...]`);
    await runExecution(targetLang, targetFile.name, targetFile.content);
    return;
  }

  if (cmd === 'echo') {
    appendCliText(args.join(' '));
    return;
  }

  if (isTauriApp()) {
    try {
      const nativeRes = await runNativeCommand(cmd, args);
      const out = (nativeRes.stdout || '') + (nativeRes.stderr ? '\n' + nativeRes.stderr : '');
      appendCliText(out || '(Process completed with zero output)');
      return;
    } catch {}
  }

  appendCliText(`sh: command not found: ${cmd}. Type 'help' for commands.`);
}
