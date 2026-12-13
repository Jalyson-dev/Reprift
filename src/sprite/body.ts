import type { Sex } from './appearance';

export const STAGE_NAMES = ['Sedentário', 'Iniciante', 'Magro em desenvolvimento', 'Definido', 'Atlético', 'Forte', 'Musculoso', 'Bombado'];
export const STAGE_NAMES_F = ['Sedentária', 'Iniciante', 'Magra em desenvolvimento', 'Definida', 'Atlética', 'Forte', 'Musculosa', 'Potente'];
export const STAGE_LEVELS = [1, 5, 8, 10, 15, 20, 25, 30];
export const stageName = (sex: Sex, stage: number) => (sex === 'f' ? STAGE_NAMES_F : STAGE_NAMES)[stage];

export function stageForLevel(level: number): number {
  let s = 0;
  STAGE_LEVELS.forEach((min, i) => { if (level >= min) s = i; });
  return s;
}

/** Medidas do corpo em pixels (meias-larguras e raios) e intensidade de definição (0..1). */
export interface Build {
  shoulder: number; chest: number; waist: number; hip: number; neck: number;
  upperArm: number; forearm: number; delt: number; thigh: number; calf: number;
  trap: number; belly: number; def: number;
}

const KEYS: (keyof Build)[] = ['shoulder', 'chest', 'waist', 'hip', 'neck', 'upperArm', 'forearm', 'delt', 'thigh', 'calf', 'trap', 'belly', 'def'];
const rows = (r: number[][]): Build[] => r.map(v => Object.fromEntries(KEYS.map((k, i) => [k, v[i]])) as unknown as Build);

const MALE = rows([
  //sh    ch    waist hip  neck uArm  fArm delt thigh calf trap belly def
  [8.6, 7.2, 7.4, 7.2, 2.6, 2.2, 1.9, 2.4, 3.3, 2.5, 0.0, 0.7, 0.05],
  [9.1, 7.5, 6.7, 7.0, 2.8, 2.4, 2.0, 2.7, 3.5, 2.6, 0.3, 0.3, 0.2],
  [9.6, 7.8, 6.2, 6.8, 3.0, 2.6, 2.1, 3.0, 3.6, 2.7, 0.6, 0.0, 0.35],
  [10.3, 8.4, 6.2, 6.9, 3.2, 2.9, 2.3, 3.4, 3.9, 2.9, 0.9, 0.0, 0.55],
  [11.1, 9.2, 6.5, 7.1, 3.5, 3.3, 2.5, 3.9, 4.2, 3.1, 1.4, 0.0, 0.68],
  [12.1, 10.2, 7.0, 7.4, 3.9, 3.7, 2.8, 4.5, 4.6, 3.4, 2.0, 0.0, 0.78],
  [13.3, 11.3, 7.4, 7.7, 4.4, 4.3, 3.2, 5.2, 5.1, 3.7, 2.8, 0.0, 0.9],
  [14.8, 12.8, 7.8, 8.0, 5.1, 5.1, 3.7, 6.2, 5.7, 4.1, 3.8, 0.0, 1.0],
]);

const FEMALE = rows([
  [7.2, 6.2, 6.0, 7.8, 2.2, 2.0, 1.6, 2.1, 3.6, 2.4, 0.0, 0.6, 0.0],
  [7.4, 6.2, 5.4, 7.6, 2.2, 2.0, 1.6, 2.2, 3.6, 2.4, 0.0, 0.2, 0.15],
  [7.7, 6.3, 4.9, 7.5, 2.3, 2.1, 1.7, 2.4, 3.7, 2.5, 0.2, 0.0, 0.3],
  [8.2, 6.6, 4.8, 7.6, 2.4, 2.3, 1.8, 2.7, 3.9, 2.7, 0.4, 0.0, 0.5],
  [8.7, 7.0, 4.9, 8.0, 2.6, 2.6, 2.0, 3.0, 4.3, 2.9, 0.7, 0.0, 0.62],
  [9.3, 7.5, 5.2, 8.3, 2.8, 2.9, 2.2, 3.4, 4.6, 3.1, 1.0, 0.0, 0.72],
  [10.0, 8.1, 5.5, 8.6, 3.0, 3.2, 2.4, 3.8, 5.0, 3.3, 1.4, 0.0, 0.84],
  [10.6, 8.6, 5.7, 8.9, 3.2, 3.5, 2.6, 4.2, 5.3, 3.5, 1.8, 0.0, 0.95],
]);

/** `stage` pode ser fracionário: interpola a anatomia para transições graduais. */
export function buildFor(sex: Sex, stage: number): Build {
  const table = sex === 'm' ? MALE : FEMALE;
  const s = Math.max(0, Math.min(7, stage));
  const a = Math.floor(s), b = Math.min(7, a + 1), t = s - a;
  return Object.fromEntries(KEYS.map(k => [k, table[a][k] + (table[b][k] - table[a][k]) * t])) as unknown as Build;
}
