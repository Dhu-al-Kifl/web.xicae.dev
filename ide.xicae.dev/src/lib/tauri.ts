import { invoke as tauriInvoke } from '@tauri-apps/api/core';
import { listen as tauriListen, type UnlistenFn } from '@tauri-apps/api/event';

export const isTauriEnvironment = (): boolean => {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
};

export async function invokeCommand<T>(cmd: string, args: Record<string, unknown> = {}): Promise<T> {
  if (isTauriEnvironment()) {
    return tauriInvoke<T>(cmd, args);
  }

  // Graceful browser fallback for UI development & preview
  if (cmd === 'rea_list_skills') {
    return [
      {
        name: 'reverse-engineer-anything',
        description: 'Reverse engineer native, managed, Electron/JS, APK, firmware targets with REA',
        path: '.agents/skills/reverse-engineer-anything/SKILL.md',
      },
      {
        name: 'rea-tool-design',
        description: 'Design clean MCP tools and schema contracts for reverse engineering',
        path: '.agents/skills/rea-tool-design/SKILL.md',
      },
      {
        name: 'rea-analysis-optimization',
        description: 'Optimize reverse engineering pipelines and evidence workflows',
        path: '.agents/skills/rea-analysis-optimization/SKILL.md',
      },
    ] as unknown as T;
  }

  if (cmd === 'fs_list_dir') {
    return [
      { name: 'src', path: 'src', is_dir: true, size: 0 },
      { name: 'src-tauri', path: 'src-tauri', is_dir: true, size: 0 },
      { name: '.agents', path: '.agents', is_dir: true, size: 0 },
      { name: 'package.json', path: 'package.json', is_dir: false, size: 480 },
      { name: 'README.md', path: 'README.md', is_dir: false, size: 1200 },
    ] as unknown as T;
  }

  if (cmd === 'fs_read_file') {
    return '// Code editor ready.\n// Open any file from the explorer.' as unknown as T;
  }

  if (cmd === 'rea_analyze_apk') {
    return {
      package_name: 'com.example.app',
      frameworks: ['React Native', 'Native Android (Kotlin/Java)'],
      permissions: ['android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE'],
      native_libraries: ['libhermes.so', 'libreactnativejni.so', 'libfb.so'],
      architectures: ['arm64-v8a', 'armeabi-v7a'],
      has_hermes_bytecode: true,
      total_dex_files: 2,
      entry_points: ['com.example.app.MainActivity'],
    } as unknown as T;
  }

  return {} as T;
}

export async function listenToEvent<T>(
  event: string,
  handler: (payload: T) => void
): Promise<UnlistenFn> {
  if (isTauriEnvironment()) {
    return tauriListen<T>(event, (e) => handler(e.payload));
  }
  // Browser fallback no-op unlisten
  return () => {};
}
