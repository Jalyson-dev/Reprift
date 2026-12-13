import { EXERCISES, findExercise } from './catalog';
import type { Parsed, ParsedItem } from './parser';
import type { Exercise } from './types';

/** Interpretação opcional por IA (API da Anthropic com a chave do próprio usuário). */
export async function parseWithAI(text: string, key: string, model: string, custom: Exercise[], fetcher: typeof fetch = fetch): Promise<Parsed> {
  const list = [...EXERCISES, ...custom].map(e => `${e.id}=${e.name}`).join('; ');
  const res = await fetcher('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model, max_tokens: 1500,
      system: `Extraia o treino do texto em português. Responda só com JSON {"items":[{"exerciseId","sets","reps","weightKg","perSide","durationMin","distanceKm","restSec"}],"unknown":["nome"]}. IDs válidos: ${list}. Omita todo campo que o texto não informa. Nunca estime.`,
      messages: [{ role: 'user', content: text }],
    }),
  });
  if (!res.ok) throw new Error(`A API respondeu ${res.status}.`);
  const body = await res.json();
  const out = String(body.content?.[0]?.text ?? '');
  return sanitizeAI(JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)), text, custom);
}

/** Descarta exercícios fora do catálogo e qualquer número que não apareça no texto original. */
export function sanitizeAI(raw: any, text: string, custom: Exercise[]): Parsed {
  const numbers = new Set((text.match(/\d+([.,]\d+)?/g) ?? []).map(n => parseFloat(n.replace(',', '.'))));
  const items: ParsedItem[] = [];
  for (const r of Array.isArray(raw?.items) ? raw.items : []) {
    const ex = findExercise(String(r.exerciseId), custom);
    if (!ex) continue;
    const item: ParsedItem = { exerciseId: ex.id, name: ex.name, group: ex.group };
    for (const k of ['sets', 'reps', 'weightKg', 'durationMin', 'distanceKm', 'restSec'] as const)
      if (typeof r[k] === 'number' && numbers.has(r[k])) item[k] = r[k];
    if (r.perSide === true && /lado|cada/i.test(text)) item.perSide = true;
    items.push(item);
  }
  return { items, unknown: (Array.isArray(raw?.unknown) ? raw.unknown : []).map((t: unknown) => ({ text: String(t), attrs: {} })) };
}
