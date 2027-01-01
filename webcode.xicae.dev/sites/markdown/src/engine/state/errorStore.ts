/**
 * Error Store
 * Centralized, non-blocking telemetry and crash isolation for client runtimes.
 * Strictly < 50 lines.
 */

export interface SystemError {
  context: string;
  message: string;
  timestamp: number;
}

class ErrorStore {
  private errors: SystemError[] = [];

  recordError(context: string, err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    this.errors.push({ context, message, timestamp: Date.now() });
    if (this.errors.length > 50) this.errors.shift();
    console.warn(`[WebCode:${context}]`, message);
  }

  getRecentErrors(): SystemError[] {
    return [...this.errors];
  }

  clear() {
    this.errors = [];
  }
}

export const errorStore = new ErrorStore();
