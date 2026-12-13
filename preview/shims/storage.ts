// No teste automatizado usa o SQLite real (ponte com node:sqlite); no navegador comum, localStorage.
import * as real from '../../src/db/storage';
import { emptyState, AppState } from '../../src/core/types';
export type SqlDriver = real.SqlDriver;
const bridged = () => !!(window as any).__sql;
let memory: string | null = null;
export const migrate = async (db: SqlDriver) => { if (bridged()) await real.migrate(db); };
export async function loadState(db: SqlDriver): Promise<AppState> {
  if (bridged()) return real.loadState(db);
  let raw = memory;
  try { raw = localStorage.getItem('reprift-preview') ?? raw; } catch {}
  return raw ? { ...emptyState(), ...JSON.parse(raw) } : emptyState();
}
export async function saveState(db: SqlDriver, next: AppState, prev?: AppState) {
  if (bridged()) return real.saveState(db, next, prev);
  memory = JSON.stringify(next);
  try { localStorage.setItem('reprift-preview', memory); } catch {}
}
