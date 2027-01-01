// safeStorage.ts — Universal SecurityError-safe storage wrapper with L1 fast cache (< 85 lines)
class SafeStorage {
  private mem = new Map<string, string>();
  private cache = new Map<string, string | null>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        window.addEventListener('storage', (e) => {
          if (e.key) {
            if (e.newValue === null) {
              this.cache.delete(e.key);
              this.mem.delete(e.key);
            } else {
              this.cache.set(e.key, e.newValue);
            }
          } else {
            this.cache.clear();
            this.mem.clear();
          }
        });
      } catch {}
    }
  }

  getItem(key: string): string | null {
    if (this.cache.has(key)) {
      return this.cache.get(key) ?? null;
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const val = window.localStorage.getItem(key);
        this.cache.set(key, val);
        return val;
      }
    } catch {}
    const memVal = this.mem.get(key) || null;
    this.cache.set(key, memVal);
    return memVal;
  }

  setItem(key: string, value: string): void {
    this.cache.set(key, value);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {}
    this.mem.set(key, value);
  }

  removeItem(key: string): void {
    this.cache.delete(key);
    this.mem.delete(key);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {}
  }

  clear(): void {
    this.cache.clear();
    this.mem.clear();
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.clear();
      }
    } catch {}
  }

  get length(): number {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.length;
      }
    } catch {}
    return this.mem.size;
  }

  key(index: number): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.key(index);
      }
    } catch {}
    const keys = Array.from(this.mem.keys());
    return keys[index] || null;
  }
}

export const safeStorage = new SafeStorage();

