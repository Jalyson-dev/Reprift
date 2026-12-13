export async function openDriver() {
  const call = (op: string, q = '', p: unknown[] = []) => (window as any).__sql(op, q, p);
  return {
    exec: (q: string) => call('exec', q), run: (q: string, p: unknown[] = []) => call('run', q, p), all: (q: string, p: unknown[] = []) => call('all', q, p),
    async transaction(fn: () => Promise<void>) { await call('exec', 'BEGIN'); try { await fn(); await call('exec', 'COMMIT'); } catch (e) { await call('exec', 'ROLLBACK'); throw e; } },
  };
}
