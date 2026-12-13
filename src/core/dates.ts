const pad = (n: number) => String(n).padStart(2, '0');
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k: string) => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), 12);
export const addDays = (k: string, n: number) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
export const diffDays = (a: string, b: string) => Math.round((fromKey(a).getTime() - fromKey(b).getTime()) / 86400000);
/** Semana de segunda a domingo, identificada pela segunda-feira. */
export const weekKey = (k: string) => addDays(k, -((fromKey(k).getDay() + 6) % 7));
export const monthKey = (k: string) => k.slice(0, 7);
export const br = (k: string) => `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(0, 4)}`;
export const parseBr = (s: string): string | null => {
  const m = s.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const k = `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  return toKey(fromKey(k)) === k ? k : null;
};
