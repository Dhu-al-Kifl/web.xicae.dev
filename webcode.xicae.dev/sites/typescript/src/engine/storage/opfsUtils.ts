/**
 * OPFS Directory & Handle Helpers
 * Strictly < 80 lines.
 */
import { normalizePath } from './pathUtils';

export async function getDeepFileHandle(
  root: FileSystemDirectoryHandle,
  path: string,
  create: boolean = false
): Promise<FileSystemFileHandle | null> {
  const clean = normalizePath(path);
  const parts = clean.split('/').filter((p) => p.length > 0);
  const fileName = parts.pop();
  if (!fileName) return null;

  let currentDir = root;
  for (const dir of parts) {
    try {
      currentDir = await currentDir.getDirectoryHandle(dir, { create });
    } catch (e) {
      if (!create) return null;
      throw e;
    }
  }

  try {
    return await currentDir.getFileHandle(fileName, { create });
  } catch (e) {
    if (!create) return null;
    throw e;
  }
}

export async function removeDeepFile(
  root: FileSystemDirectoryHandle,
  path: string
): Promise<void> {
  const clean = normalizePath(path);
  const parts = clean.split('/').filter((p) => p.length > 0);
  const fileName = parts.pop();
  if (!fileName) return;

  let currentDir = root;
  for (const dir of parts) {
    currentDir = await currentDir.getDirectoryHandle(dir, { create: false });
  }
  await currentDir.removeEntry(fileName);
}

export async function collectOpfsFiles(
  dir: FileSystemDirectoryHandle,
  prefix: string,
  out: Set<string>
): Promise<void> {
  // @ts-ignore
  for await (const [name, handle] of (dir as any).entries()) {
    const fullPath = prefix ? `${prefix}/${name}` : name;
    if (handle.kind === 'file') {
      out.add(normalizePath(fullPath));
    } else if (handle.kind === 'directory') {
      await collectOpfsFiles(handle as FileSystemDirectoryHandle, fullPath, out);
    }
  }
}
