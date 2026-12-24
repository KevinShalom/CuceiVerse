type Window = { count: number; resetAt: number };

const MAX_TRACKED_KEYS = 20_000;

/** Contador por ventana de tiempo, en memoria. Se reinicia con el servidor. */
export class AttemptLimiter {
  private readonly windows = new Map<string, Window>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Segundos que faltan para volver a intentar; 0 si todavia hay intentos. */
  retryAfter(key: string): number {
    const window = this.current(key);
    if (!window || window.count < this.limit) return 0;
    return Math.max(1, Math.ceil((window.resetAt - Date.now()) / 1000));
  }

  add(key: string): void {
    const window = this.current(key);
    if (window) {
      window.count += 1;
      return;
    }
    this.prune();
    this.windows.set(key, { count: 1, resetAt: Date.now() + this.windowMs });
  }

  remove(key: string): void {
    const window = this.current(key);
    if (!window) return;
    window.count -= 1;
    if (window.count <= 0) this.windows.delete(key);
  }

  private current(key: string): Window | undefined {
    const window = this.windows.get(key);
    if (window && window.resetAt <= Date.now()) {
      this.windows.delete(key);
      return undefined;
    }
    return window;
  }

  private prune(): void {
    if (this.windows.size < MAX_TRACKED_KEYS) return;
    const now = Date.now();
    for (const [key, window] of this.windows) {
      if (window.resetAt <= now) this.windows.delete(key);
    }
    // Si todo sigue vigente se descarta lo mas antiguo para acotar la memoria.
    for (const key of this.windows.keys()) {
      if (this.windows.size < MAX_TRACKED_KEYS) break;
      this.windows.delete(key);
    }
  }
}
