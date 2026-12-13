import { defaultAppearance } from '../sprite/appearance';
import { hashPassword } from './sha256';
import { computeProgress, validateWorkout } from './rules';
import { applyItem, buyError, findItem, isOwned, unequip } from './shop';
import { AppState, emptyState, Workout } from './types';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
type Result = { state: AppState; error?: string };
const ok = (state: AppState): Result => ({ state });
const fail = (state: AppState, error: string): Result => ({ state, error });

export function register(s: AppState, name: string, email: string, password: string): Result {
  if (name.trim().length < 2) return fail(s, 'Informe seu nome.');
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail(s, 'E-mail inválido.');
  if (password.length < 6) return fail(s, 'A senha precisa de 6 caracteres ou mais.');
  if (s.user) return fail(s, 'Já existe um cadastro neste aparelho. Faça login.');
  const salt = uid() + uid();
  return ok({ ...s, loggedIn: true, user: { name: name.trim(), email: email.trim().toLowerCase(), salt, hash: hashPassword(password, salt) } });
}
export function login(s: AppState, email: string, password: string): Result {
  if (!s.user || s.user.email !== email.trim().toLowerCase() || s.user.hash !== hashPassword(password, s.user.salt)) return fail(s, 'E-mail ou senha incorretos.');
  return ok({ ...s, loggedIn: true });
}

export function saveWorkout(s: AppState, w: Workout, today: string): Result {
  const errors = validateWorkout(w, s.workouts, today);
  if (errors.length) return fail(s, errors.join('\n'));
  const i = s.workouts.findIndex(x => x.id === w.id);
  const workouts = i >= 0 ? s.workouts.map((x, j) => (j === i ? { ...w, createdAt: x.createdAt } : x)) : [...s.workouts, w];
  return ok({ ...s, workouts });
}
export const deleteWorkout = (s: AppState, id: string): AppState => ({ ...s, workouts: s.workouts.filter(w => w.id !== id) });

const owned = (s: AppState) => s.purchases.map(p => p.itemId);
export function buy(s: AppState, itemId: string, today: string): Result {
  const item = findItem(itemId);
  if (!item) return fail(s, 'Item inexistente.');
  const p = computeProgress(s, today);
  const error = buyError(item, p.coins, p.level, owned(s));
  return error ? fail(s, error) : ok({ ...s, purchases: [...s.purchases, { itemId, price: item.price, at: new Date().toISOString() }] });
}
export function toggleEquip(s: AppState, itemId: string): Result {
  const item = findItem(itemId), a = s.appearance;
  if (!item || !a) return fail(s, 'Item indisponível.');
  if (!isOwned(item, owned(s))) return fail(s, 'Compre o item antes de equipar.');
  const equipped = JSON.stringify(applyItem(a, item)) === JSON.stringify(a);
  return ok({ ...s, appearance: equipped ? unequip(a, item) : applyItem(a, item) });
}

export const exportBackup = (s: AppState) => JSON.stringify({ app: 'RepRift', version: 1, data: { ...s, loggedIn: false, body: s.body.map(({ photoUri, ...b }) => b) } });

export function importBackup(current: AppState, json: string): Result {
  try {
    const raw = JSON.parse(json);
    const d = raw?.data;
    if (raw?.app !== 'RepRift' || raw.version !== 1 || !d) return fail(current, 'Este texto não é um backup do RepRift.');
    for (const k of ['workouts', 'routines', 'customExercises', 'purchases', 'body'] as const) if (!Array.isArray(d[k])) return fail(current, 'Backup incompleto.');
    if (!d.workouts.every((w: Workout) => typeof w.id === 'string' && typeof w.date === 'string' && typeof w.createdAt === 'string' && Array.isArray(w.entries)))
      return fail(current, 'Backup com treinos corrompidos.');
    const base = emptyState();
    return ok({ ...base, ...d, appearance: d.appearance ? { ...defaultAppearance(d.appearance.sex), ...d.appearance } : null, settings: { ...base.settings, ...d.settings }, loggedIn: current.loggedIn, user: current.user ?? d.user });
  } catch {
    return fail(current, 'Não consegui ler o backup (texto incompleto?).');
  }
}
