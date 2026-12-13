import { AppState, emptyState, Workout, Routine } from '../core/types';

export type Param = string | number | null;
export interface SqlDriver {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: Param[]): Promise<void>;
  all<T>(sql: string, params?: Param[]): Promise<T[]>;
  transaction(fn: () => Promise<void>): Promise<void>;
}

export const SCHEMA_VERSION = 1;
const SCHEMA = `
CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS workouts (id TEXT PRIMARY KEY, date TEXT NOT NULL, created_at TEXT NOT NULL, source TEXT NOT NULL, title TEXT, notes TEXT, duration_min REAL);
CREATE TABLE IF NOT EXISTS entries (workout_id TEXT NOT NULL, pos INTEGER NOT NULL, exercise_id TEXT NOT NULL, name TEXT NOT NULL, grp TEXT NOT NULL,
  sets INTEGER, reps INTEGER, weight_kg REAL, per_side INTEGER, rest_sec INTEGER, duration_min REAL, distance_km REAL, PRIMARY KEY (workout_id, pos));
CREATE TABLE IF NOT EXISTS routines (id TEXT PRIMARY KEY, pos INTEGER NOT NULL, name TEXT NOT NULL, items TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS custom_exercises (id TEXT PRIMARY KEY, name TEXT NOT NULL, grp TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS purchases (item_id TEXT PRIMARY KEY, price INTEGER NOT NULL, at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS body_entries (id TEXT PRIMARY KEY, date TEXT NOT NULL, weight_kg REAL, chest_cm REAL, waist_cm REAL, arm_cm REAL, thigh_cm REAL, photo_uri TEXT);
`;

export async function migrate(db: SqlDriver) {
  await db.exec(SCHEMA);
  await db.exec(`PRAGMA user_version = ${SCHEMA_VERSION}`);
}

const clean = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined)) as T;
const n = (v: unknown): Param => (v === undefined ? null : (v as Param));

export async function loadState(db: SqlDriver): Promise<AppState> {
  const s = emptyState();
  for (const { key, value } of await db.all<{ key: string; value: string }>('SELECT key, value FROM kv')) (s as any)[key] = JSON.parse(value);
  const entries = await db.all<any>('SELECT * FROM entries ORDER BY workout_id, pos');
  s.workouts = (await db.all<any>('SELECT * FROM workouts ORDER BY date, created_at')).map(w => clean<Workout>({
    id: w.id, date: w.date, createdAt: w.created_at, source: w.source, title: w.title, notes: w.notes, durationMin: w.duration_min,
    entries: entries.filter(e => e.workout_id === w.id).map(e => clean({
      exerciseId: e.exercise_id, name: e.name, group: e.grp, sets: e.sets, reps: e.reps, weightKg: e.weight_kg,
      perSide: e.per_side ? true : undefined, restSec: e.rest_sec, durationMin: e.duration_min, distanceKm: e.distance_km,
    })),
  }));
  s.routines = (await db.all<any>('SELECT * FROM routines ORDER BY pos')).map(r => ({ id: r.id, name: r.name, items: JSON.parse(r.items) }) as Routine);
  s.customExercises = (await db.all<any>('SELECT * FROM custom_exercises')).map(e => ({ id: e.id, name: e.name, group: e.grp, custom: true }));
  s.purchases = (await db.all<any>('SELECT * FROM purchases ORDER BY at')).map(p => ({ itemId: p.item_id, price: p.price, at: p.at }));
  s.body = (await db.all<any>('SELECT * FROM body_entries ORDER BY date')).map(b => clean({
    id: b.id, date: b.date, weightKg: b.weight_kg, chestCm: b.chest_cm, waistCm: b.waist_cm, armCm: b.arm_cm, thighCm: b.thigh_cm, photoUri: b.photo_uri,
  }));
  return s;
}

/** Grava numa única transação só as coleções que mudaram. */
export async function saveState(db: SqlDriver, next: AppState, prev?: AppState) {
  const changed = (k: keyof AppState) => !prev || prev[k] !== next[k];
  await db.transaction(async () => {
    for (const k of ['user', 'loggedIn', 'appearance', 'settings', 'seenLevel'] as const)
      if (changed(k)) await db.run('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', [k, JSON.stringify(next[k])]);
    if (changed('workouts')) {
      await db.run('DELETE FROM entries'); await db.run('DELETE FROM workouts');
      for (const w of next.workouts) {
        await db.run('INSERT INTO workouts VALUES (?,?,?,?,?,?,?)', [w.id, w.date, w.createdAt, w.source, n(w.title), n(w.notes), n(w.durationMin)]);
        let pos = 0;
        for (const e of w.entries)
          await db.run('INSERT INTO entries VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [w.id, pos++, e.exerciseId, e.name, e.group, n(e.sets), n(e.reps), n(e.weightKg), e.perSide ? 1 : 0, n(e.restSec), n(e.durationMin), n(e.distanceKm)]);
      }
    }
    if (changed('routines')) {
      await db.run('DELETE FROM routines');
      let pos = 0;
      for (const r of next.routines) await db.run('INSERT INTO routines VALUES (?,?,?,?)', [r.id, pos++, r.name, JSON.stringify(r.items)]);
    }
    if (changed('customExercises')) {
      await db.run('DELETE FROM custom_exercises');
      for (const e of next.customExercises) await db.run('INSERT INTO custom_exercises VALUES (?,?,?)', [e.id, e.name, e.group]);
    }
    if (changed('purchases')) {
      await db.run('DELETE FROM purchases');
      for (const p of next.purchases) await db.run('INSERT OR REPLACE INTO purchases VALUES (?,?,?)', [p.itemId, p.price, p.at]);
    }
    if (changed('body')) {
      await db.run('DELETE FROM body_entries');
      for (const b of next.body) await db.run('INSERT INTO body_entries VALUES (?,?,?,?,?,?,?,?)', [b.id, b.date, n(b.weightKg), n(b.chestCm), n(b.waistCm), n(b.armCm), n(b.thighCm), n(b.photoUri)]);
    }
  });
}
