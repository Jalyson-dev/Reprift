import type { Appearance } from '../sprite/appearance';

export type Group = 'Peito' | 'Costas' | 'Ombros' | 'Bíceps' | 'Tríceps' | 'Pernas' | 'Abdômen' | 'Cardio' | 'Outros';
export const GROUPS: Group[] = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Pernas', 'Abdômen', 'Cardio', 'Outros'];

export interface Exercise { id: string; name: string; group: Group; custom?: boolean }

/** Só `exerciseId`, `name` e `group` são obrigatórios: o app nunca preenche o que não foi informado. */
export interface Entry {
  exerciseId: string; name: string; group: Group;
  sets?: number; reps?: number; weightKg?: number; perSide?: boolean;
  restSec?: number; durationMin?: number; distanceKm?: number;
}
export interface Workout {
  id: string; date: string; createdAt: string; source: 'lista' | 'texto';
  title?: string; notes?: string; durationMin?: number; entries: Entry[];
}
export interface Routine { id: string; name: string; items: { exerciseId: string; sets?: number; reps?: number }[] }
export interface BodyEntry { id: string; date: string; weightKg?: number; chestCm?: number; waistCm?: number; armCm?: number; thighCm?: number; photoUri?: string }
export interface Purchase { itemId: string; price: number; at: string }
export interface User { name: string; email: string; salt: string; hash: string }
export interface Settings { reduceMotion: boolean; aiEnabled: boolean; aiModel: string }

export interface AppState {
  user: User | null;
  loggedIn: boolean;
  appearance: Appearance | null;
  workouts: Workout[];
  routines: Routine[];
  customExercises: Exercise[];
  purchases: Purchase[];
  body: BodyEntry[];
  settings: Settings;
  seenLevel: number;
}

export const emptyState = (): AppState => ({
  user: null, loggedIn: false, appearance: null, workouts: [], routines: [], customExercises: [], purchases: [], body: [],
  settings: { reduceMotion: false, aiEnabled: false, aiModel: 'claude-haiku-5-5' }, seenLevel: 1,
});
