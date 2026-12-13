import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as Lifecycle } from 'react-native';
import { openDriver } from '../db/driver';
import { loadState, migrate, saveState, SqlDriver } from '../db/storage';
import { AppState, emptyState, Workout } from '../core/types';
import { computeProgress, Progress } from '../core/rules';
import { toKey } from '../core/dates';
import type { ParsedItem, Parsed } from '../core/parser';

export interface Draft { id?: string; createdAt?: string; date: string; source: 'lista' | 'texto'; title?: string; notes?: string; text?: string; durationMin?: number; entries: ParsedItem[]; unknown: Parsed['unknown'] }

interface Ctx {
  ready: boolean; error: string | null; state: AppState; progress: Progress; today: string; active: boolean;
  set: (next: AppState) => void;
  update: (fn: (s: AppState) => AppState) => void;
  draft: Draft; setDraft: (d: Draft) => void; newDraft: (patch?: Partial<Draft>) => void;
}
const Context = createContext<Ctx | null>(null);
export const useApp = () => useContext(Context)!;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState(() => toKey(new Date()));
  const [active, setActive] = useState(true);
  const [draft, setDraft] = useState<Draft>({ date: toKey(new Date()), source: 'lista', entries: [], unknown: [] });
  const current = useRef(state);
  const saved = useRef<AppState | undefined>(undefined);
  const db = useRef<SqlDriver | null>(null);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    (async () => {
      try {
        db.current = await openDriver();
        await migrate(db.current);
        const s = await loadState(db.current);
        current.current = saved.current = s;
        setState(s);
        setReady(true);
      } catch (e) {
        setError(`Não consegui abrir o banco de dados: ${String(e)}`);
      }
    })();
    const sub = Lifecycle.addEventListener('change', s => { setActive(s === 'active'); setToday(toKey(new Date())); });
    return () => sub.remove();
  }, []);

  const set = useCallback((next: AppState) => {
    current.current = next;
    setState(next);
    queue.current = queue.current.then(async () => {
      if (!db.current) return;
      try { await saveState(db.current, next, saved.current); saved.current = next; setError(null); }
      catch (e) { setError(`Falha ao salvar: ${String(e)}`); }
    });
  }, []);
  const update = useCallback((fn: (s: AppState) => AppState) => set(fn(current.current)), [set]);
  const progress = useMemo(() => computeProgress(state, today), [state.workouts, state.purchases, today]);
  const newDraft = useCallback((patch: Partial<Draft> = {}) => setDraft({ date: toKey(new Date()), source: 'lista', entries: [], unknown: [], ...patch }), []);

  return <Context.Provider value={{ ready, error, state, progress, today, active, set, update, draft, setDraft, newDraft }}>{children}</Context.Provider>;
}

export const draftFrom = (w: Workout): Draft => ({ id: w.id, createdAt: w.createdAt, date: w.date, source: w.source, title: w.title, notes: w.notes, durationMin: w.durationMin, entries: w.entries.map(e => ({ ...e })), unknown: [] });
