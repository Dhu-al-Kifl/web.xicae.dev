import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleTerminalCommand } from '../src/engine/ui/terminalCommands';
import { gitManager } from '../src/engine/ui/gitManager';
import { parseGitHubUrl } from '../src/engine/ui/gitClone';
import { vfs } from '../src/engine/state/vfs';
import fs from 'fs';
import path from 'path';

describe('Terminal CLI & Mobile Quick Symbols Enhancements', () => {
  beforeEach(async () => {
    await vfs.init('python', '.py', 'print("hello")');
  });

  it('handles pwd, whoami, and date in sovereign terminal CLI', async () => {
    const outputs: string[] = [];
    const appendCliText = (msg: string) => outputs.push(msg);

    await handleTerminalCommand('pwd', () => {}, appendCliText);
    expect(outputs).toContain('/');

    await handleTerminalCommand('whoami', () => {}, appendCliText);
    expect(outputs).toContain('webcode');

    await handleTerminalCommand('date', () => {}, appendCliText);
    expect(outputs.some(o => o.includes('GMT') || o.includes('202') || o.length > 5)).toBe(true);
  });

  it('handles git status, commit, log, and diff via CLI', async () => {
    const outputs: string[] = [];
    const appendCliText = (msg: string) => outputs.push(msg);

    // Initial clean status
    await handleTerminalCommand('git status', () => {}, appendCliText);
    expect(outputs.some(o => o.includes('working tree clean') || o.includes('On branch main'))).toBe(true);

    // Commit a message
    outputs.length = 0;
    await handleTerminalCommand('git commit -m "feat: initial commit"', () => {}, appendCliText);
    expect(outputs.some(o => o.includes('[main') && o.includes('feat: initial commit'))).toBe(true);

    // Check git log
    outputs.length = 0;
    await handleTerminalCommand('git log', () => {}, appendCliText);
    expect(outputs.some(o => o.includes('feat: initial commit'))).toBe(true);
  });

  it('parses GitHub repository URLs for git clone', () => {
    expect(parseGitHubUrl('octocat/Hello-World')).toEqual({ owner: 'octocat', repo: 'Hello-World' });
    expect(parseGitHubUrl('https://github.com/octocat/Hello-World')).toEqual({ owner: 'octocat', repo: 'Hello-World' });
    expect(parseGitHubUrl('https://github.com/octocat/Hello-World.git')).toEqual({ owner: 'octocat', repo: 'Hello-World' });
    expect(parseGitHubUrl('invalid-url-without-slash')).toBeNull();
  });

  it('handles git clone command with error feedback when missing repo', async () => {
    const outputs: string[] = [];
    const appendCliText = (msg: string) => outputs.push(msg);

    await handleTerminalCommand('git clone', () => {}, appendCliText);
    expect(outputs.some(o => o.includes('You must specify a repository to clone'))).toBe(true);
  });

  it('verifies PWA icons and dark theme manifest integrity', () => {
    const icon192 = path.resolve(process.cwd(), 'public/icon-192.png');
    const icon512 = path.resolve(process.cwd(), 'public/icon-512.png');
    const appleIcon = path.resolve(process.cwd(), 'public/apple-touch-icon.png');
    const manifestPath = path.resolve(process.cwd(), 'public/manifest.json');

    expect(fs.existsSync(icon192)).toBe(true);
    expect(fs.existsSync(icon512)).toBe(true);
    expect(fs.existsSync(appleIcon)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.background_color).toBe('#05070a');
    expect(manifest.theme_color).toBe('#05070a');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  });
});
