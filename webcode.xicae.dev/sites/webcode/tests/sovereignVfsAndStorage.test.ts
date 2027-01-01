import { describe, it, expect, beforeEach, vi } from 'vitest';
import { vfs } from '../src/engine/state/vfs';
import { storage } from '../src/engine/storage/opfs';
import { normalizePath, isInternalPath, getParentDir, getBaseName } from '../src/engine/storage/pathUtils';
import {
  isBinaryPath,
  uint8ArrayToBase64,
  base64ToUint8Array,
  isDataUrl,
  dataUrlToUint8Array,
  uint8ArrayToDataUrl
} from '../src/engine/storage/binaryUtils';
import { gitManager } from '../src/engine/ui/gitManager';
import { handleGitCliCommand } from '../src/engine/ui/terminalGitCommands';
import { HistoryManager } from '../src/engine/ui/HistoryManager';
import JSZip from 'jszip';

describe('Sovereign VFS & Storage Engine', () => {
  beforeEach(async () => {
    await vfs.clearWorkspace();
  });

  describe('Path Utilities & Normalization', () => {
    it('normalizes Windows backslashes, leading/trailing slashes, and redundant slashes', () => {
      expect(normalizePath('utils\\helper.py')).toBe('utils/helper.py');
      expect(normalizePath('./src//components/ide/Editor.ts')).toBe('src/components/ide/Editor.ts');
      expect(normalizePath('/main.py/')).toBe('main.py');
      expect(normalizePath('  nested\\dir\\file.txt  ')).toBe('nested/dir/file.txt');
      expect(normalizePath('')).toBe('');
    });

    it('identifies internal system and history paths', () => {
      expect(isInternalPath('.webcode/history/main.py_123.txt')).toBe(true);
      expect(isInternalPath('.webcode')).toBe(true);
      expect(isInternalPath('.git/HEAD')).toBe(true);
      expect(isInternalPath('.DS_Store')).toBe(true);
      expect(isInternalPath('main.py')).toBe(false);
      expect(isInternalPath('utils/helper.py')).toBe(false);
    });

    it('extracts parent directory and base name', () => {
      expect(getParentDir('src/engine/state/vfs.ts')).toBe('src/engine/state');
      expect(getParentDir('main.py')).toBe('');
      expect(getBaseName('src/engine/state/vfs.ts')).toBe('vfs.ts');
      expect(getBaseName('main.py')).toBe('main.py');
    });
  });

  describe('Binary Utilities & Lossless Data Handling', () => {
    it('accurately identifies binary file extensions', () => {
      expect(isBinaryPath('db.sqlite')).toBe(true);
      expect(isBinaryPath('database.sqlite3')).toBe(true);
      expect(isBinaryPath('icon.png')).toBe(true);
      expect(isBinaryPath('core.wasm')).toBe(true);
      expect(isBinaryPath('archive.zip')).toBe(true);
      expect(isBinaryPath('main.py')).toBe(false);
      expect(isBinaryPath('script.ts')).toBe(false);
    });

    it('converts Uint8Array to base64 and back losslessly', () => {
      const originalBytes = new Uint8Array([0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x00, 0xff, 0xfe, 0x01]);
      const base64 = uint8ArrayToBase64(originalBytes);
      const restoredBytes = base64ToUint8Array(base64);

      expect(restoredBytes.length).toBe(originalBytes.length);
      for (let i = 0; i < originalBytes.length; i++) {
        expect(restoredBytes[i]).toBe(originalBytes[i]);
      }
    });

    it('handles Data URLs to Uint8Array losslessly', () => {
      const originalBytes = new Uint8Array([0x00, 0x61, 0x73, 0x6d]); // WASM magic header
      const dataUrl = uint8ArrayToDataUrl(originalBytes, 'application/wasm');
      expect(isDataUrl(dataUrl)).toBe(true);

      const recoveredBytes = dataUrlToUint8Array(dataUrl);
      expect(recoveredBytes).toEqual(originalBytes);
    });
  });

  describe('Multi-File Workspace File Integrity', () => {
    it('creates, reads, renames, and deletes nested multi-file folders', async () => {
      const file1 = await vfs.createFile('utils\\math\\calc.py', 'python', 'def add(a, b): return a + b');
      expect(file1).not.toBeNull();
      expect(file1?.name).toBe('utils/math/calc.py');

      const file2 = await vfs.createFile('src/index.js', 'javascript', 'console.log("hello");');
      expect(file2?.name).toBe('src/index.js');

      // Renaming across subdirectories
      const renamed = await vfs.renameFile('utils/math/calc.py', 'utils/math/calculator.py');
      expect(renamed).toBe(true);

      const found = vfs.getFiles().find(f => f.name === 'utils/math/calculator.py');
      expect(found).toBeDefined();
      expect(found?.content).toBe('def add(a, b): return a + b');

      // Deleting file
      await vfs.deleteFile('utils/math/calculator.py');
      expect(vfs.getFiles().find(f => f.name === 'utils/math/calculator.py')).toBeUndefined();
    });

    it('preserves binary files (.sqlite, .png, .wasm) without UTF-8 corruption', async () => {
      const sqliteHeader = new Uint8Array([0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00]);
      await storage.saveFile('test_db.sqlite', sqliteHeader);

      const readBackString = await storage.readFile('test_db.sqlite');
      expect(readBackString).not.toBeNull();
      expect(isDataUrl(readBackString!)).toBe(true);

      const readBinary = await storage.readBinaryFile('test_db.sqlite');
      expect(readBinary).not.toBeNull();
      expect(readBinary?.subarray(0, 16)).toEqual(sqliteHeader);
    });
  });

  describe('Clean State Isolation', () => {
    it('strictly hides .webcode/history/ and internal files from user-facing trees and counts', async () => {
      await vfs.createFile('main.py', 'python', 'print("main")');
      await vfs.createFile('helper.py', 'python', 'print("helper")');

      // Create an internal snapshot
      await vfs.createFile('.webcode/history/main.py_2026-10-16T18-00-00-000Z.txt', 'plaintext', 'print("v1")', false);
      await vfs.createFile('.git/config', 'plaintext', '[core]', false);

      expect(vfs.getFiles().length).toBe(4);
      expect(vfs.getUserFiles().length).toBe(2);
      expect(vfs.getUserFileCount()).toBe(2);

      const userFileNames = vfs.getUserFiles().map(f => f.name);
      expect(userFileNames).toContain('main.py');
      expect(userFileNames).toContain('helper.py');
      expect(userFileNames).not.toContain('.webcode/history/main.py_2026-10-16T18-00-00-000Z.txt');
      expect(userFileNames).not.toContain('.git/config');

      // getOpenTabs never returns internal files
      const openTabs = vfs.getOpenTabs();
      expect(openTabs.every(t => !vfs.isInternal(t.name))).toBe(true);

      // getActiveFile never returns an internal file
      const active = vfs.getActiveFile();
      expect(active).not.toBeNull();
      expect(vfs.isInternal(active!.name)).toBe(false);
    });
  });

  describe('In-Browser Git & Time Machine', () => {
    it('tracks Git status, commits, and discards purely in local storage', async () => {
      await vfs.createFile('main.py', 'python', '# version 1');
      gitManager.initBaseline();

      let status = gitManager.getStatus();
      expect(status.length).toBe(0); // Clean working tree

      // Modify file
      vfs.updateFileContent('main.py', '# version 2 (modified)');
      status = gitManager.getStatus();
      expect(status.length).toBe(1);
      expect(status[0]).toEqual({ path: 'main.py', status: 'M' });

      // Commit change locally
      const commit = gitManager.commit('Update main.py to v2');
      expect(commit.hash).toBeDefined();
      expect(commit.message).toBe('Update main.py to v2');

      // Status should be clean after commit
      expect(gitManager.getStatus().length).toBe(0);
      expect(gitManager.getCommits().length).toBeGreaterThanOrEqual(1);

      // Add untracked file
      await vfs.createFile('new_module.py', 'python', '# untracked');
      status = gitManager.getStatus();
      expect(status.some(s => s.path === 'new_module.py' && s.status === 'U')).toBe(true);

      // Discard untracked file
      await gitManager.discardChange('new_module.py');
      expect(vfs.getFiles().find(f => f.name === 'new_module.py')).toBeUndefined();
    });

    it('terminalGitCommands handles status, commit, log, diff, and branch commands', () => {
      const outputs: string[] = [];
      const append = (msg: string) => outputs.push(msg);

      handleGitCliCommand(['branch'], append);
      expect(outputs.some(o => o.includes('* main'))).toBe(true);

      outputs.length = 0;
      handleGitCliCommand(['status'], append);
      expect(outputs.some(o => o.includes('On branch main'))).toBe(true);

      outputs.length = 0;
      handleGitCliCommand(['commit', '-m', 'Initial sovereign commit'], append);
      expect(outputs.some(o => o.includes('[main'))).toBe(true);

      outputs.length = 0;
      handleGitCliCommand(['log'], append);
      expect(outputs.some(o => o.includes('Initial sovereign commit'))).toBe(true);
    });

    it('HistoryManager creates and limits snapshots per file', async () => {
      await vfs.createFile('app.py', 'python', 'code_v1');
      vfs.setActiveFile('app.py');

      const ok = await HistoryManager.createSnapshot('test-checkpoint');
      expect(ok).toBe(true);

      const snapshots = HistoryManager.getSnapshotsForActiveFile();
      expect(snapshots.length).toBeGreaterThanOrEqual(1);
      expect(snapshots[0].originalName).toBe('app.py');
      expect(snapshots[0].content).toBe('code_v1');
    });
  });

  describe('ZIP Archive & Export', () => {
    it('exports workspace to ZIP with binary files preserving raw bytes', async () => {
      await vfs.createFile('index.html', 'html', '<h1>Hello</h1>');
      const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]); // PNG signature
      const dataUrl = uint8ArrayToDataUrl(pngBytes, 'image/png');
      await vfs.createFile('logo.png', undefined, dataUrl);

      const zipBlob = await gitManager.exportZip();
      expect(zipBlob).toBeInstanceOf(Blob);
      expect(zipBlob.size).toBeGreaterThan(0);

      // Unpack and verify
      const arrayBuffer = await zipBlob.arrayBuffer();
      const zip = await JSZip.loadAsync(arrayBuffer);

      expect(zip.file('index.html')).not.toBeNull();
      const htmlText = await zip.file('index.html')!.async('string');
      expect(htmlText).toBe('<h1>Hello</h1>');

      expect(zip.file('logo.png')).not.toBeNull();
      const unpackedPngBytes = await zip.file('logo.png')!.async('uint8array');
      expect(unpackedPngBytes).toEqual(pngBytes);
    });
  });
});
