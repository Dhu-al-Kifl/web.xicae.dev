/**
 * POSIX Shell / Bash In-Browser Runner.
 * Executes commands (cat, grep, wc, head, tail, touch, rm, ls, echo, printf),
 * pipelines, redirection (> and >>), command chaining (&&, ;), loops, and variables.
 * Strictly < 280 lines rule.
 */
import type { ExecutionRequest, ExecutionResponse, StreamChunk } from '../types';
import { vfs } from '../../state/vfs';

export class ShellRunner {
  async execute(
    request: ExecutionRequest,
    onStream?: (chunk: StreamChunk) => void
  ): Promise<ExecutionResponse> {
    const startTime = performance.now();
    let stdout = '';
    let stderr = '';

    const vars: Record<string, string> = {
      USER: 'webcode',
      SHELL: '/bin/sh',
      HOME: '/home/webcode',
      PWD: '/workspace'
    };

    const getFiles = () => request.files || vfs.getFiles();

    const findFile = (name: string) => {
      const clean = name.replace(/^(\.\/|\/)/, '');
      return getFiles().find((f) => f.name === clean || f.name.endsWith('/' + clean));
    };

    const runSingle = async (rawCmd: string, stdinText: string): Promise<{ out: string; err: string }> => {
      let cmd = rawCmd.trim();
      if (!cmd) return { out: '', err: '' };

      // Redirection: > file or >> file
      let redirectAppend = false;
      let redirectFile = '';
      if (cmd.includes('>>')) {
        const parts = cmd.split('>>'); cmd = parts[0].trim();
        redirectFile = parts[1].trim().replace(/^["']|["']$/g, ''); redirectAppend = true;
      } else if (cmd.includes('>')) {
        const parts = cmd.split('>'); cmd = parts[0].trim();
        redirectFile = parts[1].trim().replace(/^["']|["']$/g, '');
      }

      // Variable interpolation
      cmd = cmd.replace(/\$\(date\)/g, new Date().toLocaleString());
      for (const [k, v] of Object.entries(vars)) {
        cmd = cmd.replaceAll(`$${k}`, v).replaceAll(`\${${k}}`, v);
      }
      // Arithmetic expansion: $((1 + 2)) or $((sum + i))
      cmd = cmd.replace(/\$\(\(([^)]+)\)\)/g, (_, expr) => {
        try {
          const varKeys = Object.keys(vars);
          const varVals = varKeys.map((k) => {
            const num = Number(vars[k]);
            return isNaN(num) ? vars[k] : num;
          });
          return String(Function(...varKeys, 'return (' + expr + ')').apply(null, varVals));
        } catch {
          return '0';
        }
      });

      // Variable assignment: [export] FOO=bar
      const assignMatch = cmd.match(/^(?:export\s+)?([a-zA-Z_]\w*)=["']?(.*?)["']?$/);
      if (assignMatch) {
        vars[assignMatch[1]] = assignMatch[2];
        return { out: '', err: '' };
      }

      const tokens = cmd.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
      const prog = tokens[0] || '';
      const rawArgs = tokens.slice(1).map((t) => t.replace(/^["']|["']$/g, ''));
      const args: string[] = [];
      for (let i = 0; i < rawArgs.length; i++) {
        const a = rawArgs[i];
        if (rawArgs[i - 1] === '-name') { args.push(a); continue; }
        if (a.includes('*') || a.includes('?')) {
          const rx = new RegExp('^' + a.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
          const matched = getFiles().map((f) => f.name.replace(/^(\.\/|\/)/, '')).filter((n) => rx.test(n));
          if (matched.length > 0) { args.push(...matched); continue; }
        }
        args.push(a);
      }

      let out = '';
      let err = '';

      if (prog === 'echo') {
        const hasN = args[0] === '-n';
        const printArgs = hasN ? args.slice(1) : args;
        out = printArgs.join(' ') + (hasN ? '' : '\n');
      } else if (prog === 'printf') {
        const fmt = args[0] || '';
        const fmtArgs = args.slice(1);
        let argIdx = 0;
        out = fmt.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/%[sfd]/g, () => fmtArgs[argIdx++] || '');
      } else if (prog === 'cat') {
        if (args.length === 0) {
          out = stdinText;
        } else {
          for (const arg of args) {
            const f = findFile(arg);
            if (f) out += f.content + (f.content.endsWith('\n') ? '' : '\n');
            else err += `cat: ${arg}: No such file or directory\n`;
          }
        }
      } else if (prog === 'head') {
        let n = 10, fileArg = '';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) { n = parseInt(args[++i], 10) || 10; }
          else if (!fileArg) { fileArg = args[i]; }
        }
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        out = text.split('\n').slice(0, n).join('\n') + '\n';
      } else if (prog === 'tail') {
        let n = 10, fileArg = '';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) { n = parseInt(args[++i], 10) || 10; }
          else if (!fileArg) { fileArg = args[i]; }
        }
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        const allLines = text.split('\n');
        out = allLines.slice(Math.max(0, allLines.length - n)).join('\n') + '\n';
      } else if (prog === 'wc') {
        const flag = args.find((a) => a.startsWith('-'));
        const fileArg = args.find((a) => !a.startsWith('-'));
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        const lCount = text ? text.split('\n').filter(Boolean).length : 0;
        const wCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        const bCount = new TextEncoder().encode(text).length;
        if (flag === '-l') out = ` ${lCount} ${fileArg || ''}\n`;
        else if (flag === '-w') out = ` ${wCount} ${fileArg || ''}\n`;
        else if (flag === '-c') out = ` ${bCount} ${fileArg || ''}\n`;
        else out = ` ${lCount}  ${wCount}  ${bCount} ${fileArg || ''}\n`;
      } else if (prog === 'sort') {
        const isNum = args.includes('-n');
        const isRev = args.includes('-r');
        const fileArg = args.find((a) => !a.startsWith('-'));
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        const lines = text.split('\n').filter(Boolean);
        lines.sort((a, b) => (isNum ? parseFloat(a) - parseFloat(b) : a.localeCompare(b)));
        if (isRev) lines.reverse();
        out = lines.join('\n') + (lines.length > 0 ? '\n' : '');
      } else if (prog === 'uniq') {
        const withCount = args.includes('-c');
        const fileArg = args.find((a) => !a.startsWith('-'));
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        const lines = text.split('\n').filter(Boolean);
        const result: string[] = [];
        let cur = '';
        let cnt = 0;
        for (const l of lines) {
          if (l === cur) { cnt++; } else {
            if (cur) result.push(withCount ? `   ${cnt} ${cur}` : cur);
            cur = l; cnt = 1;
          }
        }
        if (cur) result.push(withCount ? `   ${cnt} ${cur}` : cur);
        out = result.join('\n') + (result.length > 0 ? '\n' : '');
      } else if (prog === 'find') {
        const nameIdx = args.indexOf('-name');
        const pattern = nameIdx !== -1 && args[nameIdx + 1] ? args[nameIdx + 1].replace(/\*/g, '') : '';
        const files = getFiles();
        const matches = pattern ? files.filter(f => f.name.includes(pattern)) : files;
        out = matches.map(f => `./${f.name}`).join('\n') + (matches.length > 0 ? '\n' : '');
      } else if (prog === 'grep') {
        let caseInsensitive = false;
        let invert = false;
        const searchArgs: string[] = [];
        for (const a of args) {
          if (a === '-i') caseInsensitive = true;
          else if (a === '-v') invert = true;
          else searchArgs.push(a);
        }
        const pattern = searchArgs[0] || '';
        const fileArg = searchArgs[1];
        const text = fileArg ? (findFile(fileArg)?.content ?? '') : stdinText;
        const lines = text.split('\n');
        const matched = lines.filter((l) => {
          const hay = caseInsensitive ? l.toLowerCase() : l;
          const needle = caseInsensitive ? pattern.toLowerCase() : pattern;
          const hit = hay.includes(needle);
          return invert ? !hit : hit;
        });
        if (matched.length > 0) out = matched.join('\n') + '\n';
      } else if (prog === 'ls') {
        const isLong = args.includes('-l') || args.includes('-la') || args.includes('-al');
        const files = getFiles();
        if (isLong) {
          out = `total ${files.length}\n`;
          for (const f of files) {
            const size = new TextEncoder().encode(f.content).length;
            out += `-rw-r--r-- 1 webcode webcode ${String(size).padStart(6, ' ')} Oct 22 00:00 ${f.name}\n`;
          }
        } else {
          out = files.map((f) => f.name).join('  ') + '\n';
        }
      } else if (prog === 'pwd') {
        out = (vars.PWD || '/workspace') + '\n';
      } else if (prog === 'whoami') {
        out = (vars.USER || 'webcode') + '\n';
      } else if (prog === 'date') {
        out = new Date().toUTCString() + '\n';
      } else if (prog === 'touch') {
        for (const arg of args) await vfs.createFile(arg, undefined, '');
      } else if (prog === 'mkdir') {
        for (const arg of args.filter((a) => !a.startsWith('-'))) await vfs.createFile(`${arg}/.gitkeep`, undefined, '');
      } else if (prog === 'rm') {
        for (const arg of args.filter((a) => !a.startsWith('-'))) {
          const f = findFile(arg);
          if (f) await vfs.deleteFile(f.id ?? f.name);
        }
      } else if (prog === 'clear') { out = '\x1b[2J\x1b[H'; }
      else if (prog === 'true') { out = ''; }
      else if (prog === 'false') { err = 'exit code 1\n'; }
      else { out = `[sh] ${cmd}\n`; }

      // Handle file redirection if requested
      if (redirectFile && out) {
        const existing = findFile(redirectFile);
        const newContent = redirectAppend && existing ? existing.content + out : out;
        if (existing) {
          vfs.updateFileContent(existing.id ?? existing.name, newContent);
        } else {
          await vfs.createFile(redirectFile, undefined, newContent);
        }
        out = '';
      }

      return { out, err };
    };

    try {
      let code = request.code;
      // Preprocess multi-line for loops into single-line for execution
      code = code.replace(/for\s+([a-zA-Z_]\w*)\s+in\s+([^;\n]+);?\s*do\s+([\s\S]*?)\s*done/g, (_, varName, items, body) => {
        const cleanBody = body.trim().replace(/\n+/g, '; ');
        return `for ${varName} in ${items.trim()}; do ${cleanBody}; done`;
      });
      const scriptLines = code.split('\n');

      for (let li = 0; li < scriptLines.length; li++) {
        const line = scriptLines[li].trim();
        if (!line || line.startsWith('#')) continue;

        // For loop: for i in 1 2 3; do cmd; done
        const forMatch = line.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.*?);\s*do\s+(.*?);\s*done$/);
        if (forMatch) {
          const varName = forMatch[1];
          const items = forMatch[2].split(/\s+/).filter(Boolean);
          const body = forMatch[3];

          for (const item of items) {
            vars[varName] = item;
            const subCommands = body.split(';').map((s) => s.trim()).filter(Boolean);
            for (let subCmd of subCommands) {
              for (const [k, v] of Object.entries(vars)) {
                subCmd = subCmd.replaceAll(`$${k}`, v).replaceAll(`\${${k}}`, v);
              }
              const res = await runSingle(subCmd, '');
              if (res.out) stdout += res.out;
              if (res.err) stderr += res.err;
            }
          }
          continue;
        }

        // Split by command separator ';' then '&&'
        const semicolonParts = line.split(';').map((s) => s.trim()).filter(Boolean);
        for (const semiPart of semicolonParts) {
          const andParts = semiPart.split('&&').map((s) => s.trim()).filter(Boolean);
          for (const andPart of andParts) {
            // Pipeline: cmd1 | cmd2 | cmd3
            const pipeStages = andPart.split('|').map((s) => s.trim()).filter(Boolean);
            let currentStdin = '';
            let stageFailed = false;

            for (const stage of pipeStages) {
              const res = await runSingle(stage, currentStdin);
              if (res.err) {
                stderr += res.err;
                stageFailed = true;
                break;
              }
              currentStdin = res.out;
            }

            if (!stageFailed && currentStdin) {
              stdout += currentStdin;
            }
            if (stageFailed) break; // Break out of && chain on failure
          }
        }
      }

      if (stdout) onStream?.({ id: request.id, type: 'stdout', chunk: stdout });
      if (stderr) onStream?.({ id: request.id, type: 'stderr', chunk: stderr });
      return { id: request.id, success: !stderr, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) };
    } catch (err: any) {
      stderr = `Shell Error: ${err.message || String(err)}\n`;
      return { id: request.id, success: false, stdout, stderr, executionTimeMs: Math.round(performance.now() - startTime) };
    }
  }

  abort(): void {}
}

export const shellRunner = new ShellRunner();
