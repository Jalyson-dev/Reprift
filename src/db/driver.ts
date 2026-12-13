import * as SQLite from 'expo-sqlite';
import type { SqlDriver } from './storage';

export async function openDriver(): Promise<SqlDriver> {
  const db = await SQLite.openDatabaseAsync('reprift.db');
  return {
    exec: q => db.execAsync(q),
    run: async (q, p = []) => { await db.runAsync(q, p); },
    all: <T,>(q: string, p: (string | number | null)[] = []) => db.getAllAsync(q, p) as Promise<T[]>,
    transaction: fn => db.withTransactionAsync(fn),
  };
}
