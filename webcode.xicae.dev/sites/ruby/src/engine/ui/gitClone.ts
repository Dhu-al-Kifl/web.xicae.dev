/**
 * GitHub Public Repository Cloner
 * Clones repository trees into in-browser VFS using GitHub REST API & raw CDN.
 * Strictly < 100 lines rule.
 */
import { vfs } from '../state/vfs';
import { gitManager } from './gitManager';
import { safeStorage } from '../storage/safeStorage';

interface GitTreeItem {
  path: string;
  type: string;
  size?: number;
}

export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const clean = url.trim().replace(/\.git$/, '');
  const m = clean.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([^/\s]+)\/([^/\s]+)/i)
    || clean.match(/^([^/\s]+)\/([^/\s]+)$/);
  if (!m) return null;
  return { owner: m[1], repo: m[2] };
}

export async function cloneGitHubRepo(
  repoArg: string,
  appendCliText: (text: string) => void
): Promise<void> {
  const parsed = parseGitHubUrl(repoArg);
  if (!parsed) {
    appendCliText('git: invalid repository URL. Usage: git clone <owner/repo> or git clone https://github.com/<owner>/<repo>');
    return;
  }

  const { owner, repo } = parsed;
  appendCliText(`Cloning into '${repo}' from GitHub...`);

  const pat = safeStorage.getItem('webcode_github_pat')?.trim();
  const headers: Record<string, string> = {
    'Accept': 'application/vnd.github+json',
    ...(pat ? { 'Authorization': `Bearer ${pat}` } : {})
  };

  try {
    let defaultBranch = 'main';
    const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (repoRes.ok) {
      const data = await repoRes.json();
      defaultBranch = data.default_branch || 'main';
    } else if (repoRes.status === 404) {
      appendCliText(`git: repository '${owner}/${repo}' not found or is private.`);
      return;
    } else if (repoRes.status === 403) {
      appendCliText('git: GitHub API rate limit reached. Tip: set token or clone public repo.');
    }

    let tree: GitTreeItem[] = [];
    const treeRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
      { headers }
    );

    if (treeRes.ok) {
      const treeData = await treeRes.json();
      tree = (treeData.tree || []).filter((item: GitTreeItem) =>
        item.type === 'blob' &&
        !item.path.startsWith('.') &&
        !item.path.includes('node_modules/') &&
        (!item.size || item.size < 500000)
      );
    } else {
      const contentsRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents`, { headers });
      if (contentsRes.ok) {
        const contents = await contentsRes.json();
        tree = (Array.isArray(contents) ? contents : [])
          .filter((c: any) => c.type === 'file')
          .map((c: any) => ({ path: c.name, type: 'blob' }));
      }
    }

    if (tree.length === 0) {
      appendCliText(`git: no accessible files found in '${owner}/${repo}'.`);
      return;
    }

    const filesToFetch = tree.slice(0, 30);
    appendCliText(`Receiving objects: 100% (${filesToFetch.length}/${tree.length} files)...`);

    let createdCount = 0;
    for (const item of filesToFetch) {
      try {
        const rawRes = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${item.path}`);
        if (rawRes.ok) {
          const content = await rawRes.text();
          await vfs.createFile(item.path, undefined, content, false);
          createdCount++;
        }
      } catch {
        // Skip unresolvable file
      }
    }

    gitManager.initBaseline(vfs.getUserFiles());
    const userFiles = vfs.getUserFiles();
    const entry = userFiles.find(f => /^(main|index|app|readme)\./i.test(f.name)) || userFiles[0];
    if (entry) {
      vfs.setActiveFile(entry.id);
    }

    appendCliText(`Successfully cloned ${createdCount} file(s) from '${owner}/${repo}' (branch: ${defaultBranch}).`);
  } catch (e: any) {
    appendCliText(`git clone error: ${e.message || e}`);
  }
}
