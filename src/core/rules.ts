import { addDays, diffDays, monthKey, weekKey } from './dates';
import type { AppState, Entry, Workout } from './types';

export const RULES = {
  maxCountedPerDay: 2, dailyCap: 250, workoutCap: 220, backdateDays: 7,
  base: 40, perExercise: 8, maxExercises: 10, perSet: 3, maxSets: 30, repsPerPoint: 20, maxRepPoints: 10,
  cardioMinPerPoint: 2, maxCardioPoints: 30, loadBonus: 5, prBonus: 15, maxPrs: 2,
  coinsPerLevel: 20,
};

export const xpForNext = (level: number) => 100 + 40 * (level - 1);
export function levelFromXp(xp: number) {
  let level = 1, rest = xp;
  while (rest >= xpForNext(level)) { rest -= xpForNext(level); level++; }
  return { level, into: rest, need: xpForNext(level) };
}

/** Retorna a lista de problemas; vazia = treino válido. */
export function validateWorkout(w: Workout, others: Workout[], today: string): string[] {
  const errors: string[] = [];
  if (!w.entries.length) errors.push('Adicione pelo menos um exercício.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(w.date)) errors.push('Data inválida.');
  else if (w.date > today) errors.push('Não é possível registrar um treino no futuro.');
  const bad = (v: number | undefined, min: number, max: number) => v !== undefined && !(Number.isFinite(v) && v >= min && v <= max);
  for (const e of w.entries) {
    if (bad(e.sets, 1, 20)) errors.push(`${e.name}: séries deve ficar entre 1 e 20.`);
    if (bad(e.reps, 1, 200)) errors.push(`${e.name}: repetições deve ficar entre 1 e 200.`);
    if (bad(e.weightKg, 0, 600)) errors.push(`${e.name}: carga deve ficar entre 0 e 600 kg.`);
    if (bad(e.durationMin, 0.1, 600)) errors.push(`${e.name}: duração deve ficar entre 0,1 e 600 min.`);
    if (bad(e.restSec, 0, 900)) errors.push(`${e.name}: descanso deve ficar entre 0 e 900 s.`);
    if (bad(e.distanceKm, 0, 200)) errors.push(`${e.name}: distância deve ficar entre 0 e 200 km.`);
  }
  if (others.some(o => o.id !== w.id && o.date === w.date && signature(o) === signature(w))) errors.push('Este treino já foi registrado nesse dia.');
  return errors;
}

/** Identidade do conteúdo, independente da ordem dos exercícios. */
export const signature = (w: Workout) => w.entries
  .map(e => [e.exerciseId, e.sets, e.reps, e.weightKg, e.perSide ? 1 : 0, e.durationMin, e.distanceKm].join(':'))
  .sort().join('|');

export interface Record_ { exerciseId: string; name: string; value: number; unit: 'kg' | 'min' | 'kg/lado'; date: string }
export interface Reward {
  workoutId: string; parts: { label: string; xp: number }[]; xp: number; coins: number;
  records: Record_[]; note?: string; missions: { title: string; xp: number; coins: number }[];
}
export interface MissionDef { id: string; title: string; period: 'dia' | 'semana' | 'mes' | 'unica'; goal: number; xp: number; coins: number; metric: Metric; icon: string }
type Metric = 'treinos' | 'dias' | 'exercicios' | 'cardio' | 'grupos' | 'recordes' | 'sequencia' | 'nivel' | 'melhorSemana' | 'melhorMes';

export const MISSIONS: MissionDef[] = [
  { id: 'd-treino', title: 'Registrar o treino do dia', period: 'dia', goal: 1, xp: 20, coins: 5, metric: 'treinos', icon: '⚔' },
  { id: 'd-ex', title: 'Fazer 3 exercícios', period: 'dia', goal: 3, xp: 15, coins: 5, metric: 'exercicios', icon: '🏋' },
  { id: 'd-cardio', title: '10 minutos de cardio', period: 'dia', goal: 10, xp: 15, coins: 5, metric: 'cardio', icon: '♥' },
  { id: 's-dias', title: 'Treinar 3 vezes na semana', period: 'semana', goal: 3, xp: 60, coins: 30, metric: 'dias', icon: '📅' },
  { id: 's-ex', title: 'Completar 10 exercícios na semana', period: 'semana', goal: 10, xp: 40, coins: 20, metric: 'exercicios', icon: '✔' },
  { id: 's-grupos', title: 'Trabalhar 4 grupos musculares', period: 'semana', goal: 4, xp: 30, coins: 15, metric: 'grupos', icon: '◆' },
  { id: 'm-dias', title: 'Meta mensal: 12 dias de treino', period: 'mes', goal: 12, xp: 200, coins: 100, metric: 'dias', icon: '♛' },
];
export const ACHIEVEMENTS: MissionDef[] = [
  { id: 'a-primeiro', title: 'Primeiro treino', period: 'unica', goal: 1, xp: 30, coins: 30, metric: 'treinos', icon: '🥇' },
  { id: 'a-5', title: 'Registrar 5 treinos', period: 'unica', goal: 5, xp: 50, coins: 40, metric: 'treinos', icon: '📜' },
  { id: 'a-25', title: 'Veterano: 25 treinos', period: 'unica', goal: 25, xp: 150, coins: 100, metric: 'treinos', icon: '🛡' },
  { id: 'a-100', title: 'Lenda: 100 treinos', period: 'unica', goal: 100, xp: 500, coins: 500, metric: 'treinos', icon: '👑' },
  { id: 'a-10ex', title: 'Completar 10 exercícios', period: 'unica', goal: 10, xp: 30, coins: 20, metric: 'exercicios', icon: '💪' },
  { id: 'a-pr', title: 'Bater um recorde pessoal', period: 'unica', goal: 1, xp: 40, coins: 30, metric: 'recordes', icon: '⚡' },
  { id: 'a-pr10', title: '10 recordes pessoais', period: 'unica', goal: 10, xp: 100, coins: 100, metric: 'recordes', icon: '🔥' },
  { id: 'a-seq3', title: 'Sequência de 3 treinos', period: 'unica', goal: 3, xp: 30, coins: 30, metric: 'sequencia', icon: '⛓' },
  { id: 'a-seq10', title: 'Sequência de 10 treinos', period: 'unica', goal: 10, xp: 120, coins: 100, metric: 'sequencia', icon: '🌟' },
  { id: 'a-semana', title: 'Semana completa (3 dias)', period: 'unica', goal: 3, xp: 40, coins: 30, metric: 'melhorSemana', icon: '🗓' },
  { id: 'a-mes', title: 'Mês de ferro (12 dias)', period: 'unica', goal: 12, xp: 100, coins: 100, metric: 'melhorMes', icon: '⛰' },
  { id: 'a-n5', title: 'Alcançar o nível 5', period: 'unica', goal: 5, xp: 0, coins: 50, metric: 'nivel', icon: '⬆' },
  { id: 'a-n15', title: 'Corpo atlético: nível 15', period: 'unica', goal: 15, xp: 0, coins: 150, metric: 'nivel', icon: '🏆' },
  { id: 'a-n30', title: 'Bombado: nível 30', period: 'unica', goal: 30, xp: 0, coins: 500, metric: 'nivel', icon: '💎' },
];

const cardioMin = (e: Entry) => e.group === 'Cardio' ? e.durationMin ?? 0 : 0;

function measure(metric: Metric, ws: Workout[]): number {
  if (metric === 'treinos') return ws.length;
  if (metric === 'dias') return new Set(ws.map(w => w.date)).size;
  if (metric === 'exercicios') return ws.reduce((n, w) => n + w.entries.length, 0);
  if (metric === 'cardio') return ws.reduce((n, w) => n + w.entries.reduce((m, e) => m + cardioMin(e), 0), 0);
  if (metric === 'grupos') return new Set(ws.flatMap(w => w.entries.map(e => e.group)).filter(g => g !== 'Outros')).size;
  return 0;
}

/** Sequência de dias treinados; um dia de descanso entre treinos não a quebra. */
export function streaks(dates: string[], today: string) {
  const d = [...new Set(dates)].sort();
  let run = 0, best = 0, prev = '';
  for (const x of d) { run = prev && diffDays(x, prev) <= 2 ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { current: prev && diffDays(today, prev) <= 2 ? run : 0, best };
}

export interface Progress {
  xp: number; level: number; into: number; need: number; coins: number; coinsEarned: number;
  rewards: Map<string, Reward>; records: Record_[]; prCount: number; streak: number; bestStreak: number;
  counted: Workout[]; achievements: Set<string>;
  missions: { def: MissionDef; value: number; done: boolean }[];
}

/**
 * Todo o progresso é derivado do histórico. Editar ou excluir um treino recalcula XP, moedas,
 * recordes, missões e conquistas, sem contadores que possam ficar inconsistentes ou ser duplicados.
 */
export function computeProgress(state: Pick<AppState, 'workouts' | 'purchases'>, today: string): Progress {
  const sorted = [...state.workouts].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  const rewards = new Map<string, Reward>(), best = new Map<string, Record_>();
  const counted: Workout[] = [], claimed = new Set<string>(), achievements = new Set<string>(), signatures = new Set<string>();
  const dayCount = new Map<string, number>(), dayXp = new Map<string, number>();
  let xp = 0, coins = 0, prCount = 0;

  for (const w of sorted) {
    const r: Reward = { workoutId: w.id, parts: [], xp: 0, coins: 0, records: [], missions: [] };
    rewards.set(w.id, r);
    const add = (label: string, v: number) => { if (v > 0) r.parts.push({ label, xp: v }); };
    const sig = w.date + '#' + signature(w);
    const createdDay = w.createdAt.slice(0, 10);
    if (!w.entries.length) r.note = 'Treino sem exercícios.';
    else if (w.date > today) r.note = 'Data futura: sem recompensa.';
    else if (signatures.has(sig)) r.note = 'Registro duplicado: sem recompensa.';
    else if (diffDays(createdDay, w.date) > RULES.backdateDays + 1) r.note = `Registrado mais de ${RULES.backdateDays} dias depois: fica no histórico, sem XP.`;
    else if ((dayCount.get(w.date) ?? 0) >= RULES.maxCountedPerDay) r.note = `Limite de ${RULES.maxCountedPerDay} treinos recompensados por dia.`;
    signatures.add(sig);

    // recordes valem para o histórico mesmo quando o treino não rende XP
    for (const e of w.entries) {
      const cardio = e.group === 'Cardio';
      const value = cardio ? e.durationMin : e.weightKg;
      if (!value) continue;
      const unit = cardio ? 'min' : e.perSide ? 'kg/lado' : 'kg';
      const key = e.exerciseId + unit, old = best.get(key);
      if (old && value <= old.value) continue;
      const rec: Record_ = { exerciseId: e.exerciseId, name: e.name, value, unit, date: w.date };
      best.set(key, rec);
      if (old && !r.note) { r.records.push(rec); prCount++; }
    }
    if (r.note) continue;

    dayCount.set(w.date, (dayCount.get(w.date) ?? 0) + 1);
    const weekBefore = new Set(counted.filter(c => weekKey(c.date) === weekKey(w.date)).map(c => c.date));
    const newDay = !weekBefore.has(w.date);
    counted.push(w);

    add('Treino concluído', RULES.base);
    add('Exercícios', Math.min(w.entries.length, RULES.maxExercises) * RULES.perExercise);
    add('Séries', Math.min(w.entries.reduce((n, e) => n + (e.sets ?? 1), 0), RULES.maxSets) * RULES.perSet);
    add('Repetições', Math.min(Math.floor(w.entries.reduce((n, e) => n + (e.sets ?? 1) * (e.reps ?? 0), 0) / RULES.repsPerPoint), RULES.maxRepPoints));
    add('Cardio', Math.min(Math.floor(w.entries.reduce((n, e) => n + cardioMin(e), 0) / RULES.cardioMinPerPoint), RULES.maxCardioPoints));
    add('Carga anotada', w.entries.some(e => e.weightKg) ? RULES.loadBonus : 0); // fixo: peso maior não rende mais
    add('Recorde pessoal', Math.min(r.records.length, RULES.maxPrs) * RULES.prBonus);
    if (newDay && (weekBefore.size === 2 || weekBefore.size === 4)) add('Consistência semanal', 50);
    const streak = streaks(counted.map(c => c.date), w.date).current;
    if (newDay && streak > 1) add('Sequência', Math.min(streak * 2, 20));

    const raw = r.parts.reduce((n, p) => n + p.xp, 0);
    const room = Math.max(0, RULES.dailyCap - (dayXp.get(w.date) ?? 0));
    r.xp = Math.min(raw, RULES.workoutCap, room);
    if (r.xp < raw) add('Limite anti-abuso', 0), r.parts.push({ label: 'Limite anti-abuso', xp: r.xp - raw });
    dayXp.set(w.date, (dayXp.get(w.date) ?? 0) + r.xp);
    r.coins = r.xp > 0 ? 10 + Math.floor(r.xp / 10) : 0;
    xp += r.xp; coins += r.coins;

    // missões e conquistas concluídas por este treino, cada uma paga uma única vez por período
    const claim = (def: MissionDef, key: string, value: number) => {
      if (value < def.goal || claimed.has(key)) return;
      claimed.add(key);
      xp += def.xp; coins += def.coins;
      r.missions.push({ title: def.title, xp: def.xp, coins: def.coins });
      if (def.period === 'unica') achievements.add(def.id);
    };
    for (const m of MISSIONS) {
      const pk = m.period === 'dia' ? w.date : m.period === 'semana' ? weekKey(w.date) : monthKey(w.date);
      const keyOf = (d: string) => m.period === 'dia' ? d : m.period === 'semana' ? weekKey(d) : monthKey(d);
      claim(m, `${m.id}@${pk}`, measure(m.metric, counted.filter(c => keyOf(c.date) === pk)));
    }
    const days = new Set(counted.map(c => c.date));
    const inPeriod = (f: (d: string) => string) => [...days].filter(d => f(d) === f(w.date)).length;
    for (const a of ACHIEVEMENTS) {
      const value = a.metric === 'recordes' ? prCount
        : a.metric === 'sequencia' ? streaks([...days], w.date).best
        : a.metric === 'melhorSemana' ? inPeriod(weekKey)
        : a.metric === 'melhorMes' ? inPeriod(monthKey)
        : a.metric === 'nivel' ? levelFromXp(xp).level
        : measure(a.metric, counted);
      claim(a, a.id, value);
    }
  }

  const lv = levelFromXp(xp);
  coins += (lv.level - 1) * RULES.coinsPerLevel;
  const spent = state.purchases.reduce((n, p) => n + p.price, 0);
  const s = streaks(counted.map(c => c.date), today);
  const missions = MISSIONS.map(def => {
    const keyOf = (d: string) => def.period === 'dia' ? d : def.period === 'semana' ? weekKey(d) : monthKey(d);
    const value = measure(def.metric, counted.filter(c => keyOf(c.date) === keyOf(today)));
    return { def, value: Math.min(value, def.goal), done: value >= def.goal };
  });
  return {
    xp, level: lv.level, into: lv.into, need: lv.need, coins: coins - spent, coinsEarned: coins,
    rewards, records: [...best.values()], prCount, streak: s.current, bestStreak: s.best, counted, achievements, missions,
  };
}

export function achievementValue(a: MissionDef, p: Progress): number {
  if (p.achievements.has(a.id)) return a.goal;
  const v = a.metric === 'recordes' ? p.prCount : a.metric === 'sequencia' ? p.bestStreak : a.metric === 'nivel' ? p.level
    : a.metric === 'melhorSemana' || a.metric === 'melhorMes' ? 0 : measure(a.metric, p.counted);
  return Math.min(v, a.goal);
}

export const volume = (w: Workout) => w.entries.reduce((n, e) => n + (e.sets && e.reps && e.weightKg ? e.sets * e.reps * e.weightKg * (e.perSide ? 2 : 1) : 0), 0);
export const lastNWeeks = (ws: Workout[], today: string, n: number) => Array.from({ length: n }, (_, i) => {
  const start = addDays(weekKey(today), -7 * (n - 1 - i));
  const list = ws.filter(w => weekKey(w.date) === start);
  return { start, days: new Set(list.map(w => w.date)).size, volume: list.reduce((s, w) => s + volume(w), 0), exercises: list.reduce((s, w) => s + w.entries.length, 0) };
});
