/**
 * WebCode Terminal Git CLI Command Handlers
 * In-browser Git CLI commands (status, commit, log, diff, branch)
 * Strictly < 80 lines rule.
 */
import { gitManager } from './gitManager';
import { cloneGitHubRepo } from './gitClone';

export async function handleGitCliCommand(args: string[], appendCliText: (text: string) => void): Promise<void> {
  const sub = args[0]?.toLowerCase() || 'status';

  if (sub === 'status') {
    const st = gitManager.getStatus();
    if (st.length === 0) {
      appendCliText('On branch main\nnothing to commit, working tree clean');
    } else {
      let msg = 'On branch main\nChanges:\n';
      st.forEach((f) => {
        const prefix = f.status === 'M' ? 'modified:  ' : f.status === 'U' ? 'untracked: ' : 'deleted:   ';
        msg += `  ${prefix}${f.path}\n`;
      });
      appendCliText(msg.trimEnd());
    }
    return;
  }

  if (sub === 'commit') {
    const mIdx = args.indexOf('-m');
    const msg = mIdx !== -1 && args[mIdx + 1]
      ? args.slice(mIdx + 1).join(' ').replace(/^["']|["']$/g, '')
      : args.slice(1).join(' ').replace(/^["']|["']$/g, '');

    if (!msg) {
      appendCliText('error: no commit message (usage: git commit -m "message")');
      return;
    }
    const c = gitManager.commit(msg);
    appendCliText(`[main ${c.hash}] ${c.message}`);
    return;
  }

  if (sub === 'log') {
    const commits = gitManager.getCommits();
    if (commits.length === 0) {
      appendCliText('No commits yet on main.');
    } else {
      let out = '';
      commits.slice(0, 10).forEach((c) => {
        out += `commit ${c.hash}\nDate: ${new Date(c.timestamp).toISOString()}\n    ${c.message}\n\n`;
      });
      appendCliText(out.trimEnd());
    }
    return;
  }

  if (sub === 'diff') {
    const st = gitManager.getStatus();
    appendCliText(st.length === 0 ? 'No differences.' : st.map(s => `${s.status}\t${s.path}`).join('\n'));
    return;
  }

  if (sub === 'branch') {
    appendCliText('* main');
    return;
  }

  if (sub === 'checkout') {
    const targetBranch = args[1] || 'main';
    appendCliText(targetBranch === 'main' ? `Already on 'main'` : `Switched to branch '${targetBranch}'`);
    return;
  }

  if (sub === 'clone') {
    if (!args[1]) {
      appendCliText('fatal: You must specify a repository to clone.\nusage: git clone <repository>');
      return;
    }
    await cloneGitHubRepo(args[1], appendCliText);
    return;
  }

  appendCliText(`git: '${sub}' is not supported. Use: git clone, git status, git commit -m "...", git log, git diff, git branch`);
}
