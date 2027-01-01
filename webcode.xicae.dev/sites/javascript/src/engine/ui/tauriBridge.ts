/**
 * WebCode Tauri Native Bridge (< 130 lines)
 * Connects Web Frontend to Rust Native Engine when running in desktop/mobile app
 */

export interface NativeExecutionResult {
  stdout: string;
  stderr: string;
  exit_code: number;
  success: boolean;
  duration_ms: number;
}

export interface ProcessTelemetry {
  cpu_usage: number;
  memory_mb: number;
  total_memory_mb: number;
  pid: number;
}

export function isTauriApp(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).__TAURI__ || (window as any).__TAURI_INTERNALS__);
}

export async function invokeTauri<T>(cmd: string, args: Record<string, any> = {}): Promise<T> {
  const tauri = (window as any).__TAURI__;
  if (!tauri?.core?.invoke) {
    throw new Error('Tauri IPC not available');
  }
  return await tauri.core.invoke(cmd, args);
}

export async function runNativeCode(language: string, code: string, cwd?: string | null): Promise<NativeExecutionResult> {
  return await invokeTauri<NativeExecutionResult>('run_code', {
    language,
    code,
    cwd: cwd || null,
  });
}

export async function runNativeCommand(cmd: string, args: string[], cwd?: string | null): Promise<NativeExecutionResult> {
  return await invokeTauri<NativeExecutionResult>('run_command', {
    cmd,
    args,
    cwd: cwd || null,
    stdin_data: null,
  });
}

export async function getProcessTelemetry(): Promise<ProcessTelemetry> {
  return await invokeTauri<ProcessTelemetry>('get_process_telemetry');
}

export async function toggleNativeFullscreen(): Promise<boolean> {
  return await invokeTauri<boolean>('window_toggle_fullscreen');
}

export async function initTauriAppBridge(): Promise<void> {
  if (!isTauriApp()) return;

  // Add class to root HTML element to enable app-only CSS rules & hide web-only elements
  document.documentElement.classList.add('in-tauri-app');

  // Suppress service worker registration inside native app
  if ('serviceWorker' in navigator) {
    try {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        await reg.unregister();
      }
    } catch {}
  }

  // Intercept F11 for true immersive fullscreen
  window.addEventListener('keydown', (e) => {
    if (e.key === 'F11') {
      e.preventDefault();
      toggleNativeFullscreen().catch(() => {});
    }
  });

  // Micro telemetry updater in terminal header (only runs inside Tauri native app)
  setInterval(async () => {
    try {
      const stats = await getProcessTelemetry();
      const cpuEl = document.getElementById('term-cpu-stat');
      const memEl = document.getElementById('term-mem-stat');
      const pidEl = document.getElementById('term-pid-stat');
      if (cpuEl) cpuEl.textContent = `CPU: ${Math.round(stats.cpu_usage)}%`;
      if (memEl) memEl.textContent = `RAM: ${stats.memory_mb}MB`;
      if (pidEl && stats.pid) pidEl.textContent = `PID: ${stats.pid}`;
    } catch {}
  }, 2500);
}

// Auto-initialize on script evaluation in browser
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initTauriAppBridge());
  } else {
    initTauriAppBridge();
  }
}
