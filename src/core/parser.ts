import { ALIASES, AMBIGUOUS, findExercise, genericEntry } from './catalog';
import type { Entry, Exercise, Group } from './types';

export type Attrs = Pick<Entry, 'sets' | 'reps' | 'weightKg' | 'perSide' | 'restSec' | 'durationMin' | 'distanceKm'>;
export interface ParsedItem extends Entry { confirm?: string }
export interface Parsed { items: ParsedItem[]; unknown: { text: string; attrs: Attrs }[] }

export const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const WORDS: Record<string, number> = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50 };
const UNIT = '(series?|repeticoes|repeticao|reps?|vezes|minutos?|min|horas?|kg|quilos?|km|segundos?)';
const GROUP_WORDS: [RegExp, Group][] = [
  [/\bpeito(ral)?\b/, 'Peito'], [/\bcostas\b/, 'Costas'], [/\bombros?\b/, 'Ombros'], [/\bbiceps\b/, 'Bíceps'], [/\btriceps\b/, 'Tríceps'],
  [/\bpernas?\b/, 'Pernas'], [/\b(abdomen|abs)\b/, 'Abdômen'], [/\bcardio\b/, 'Cardio'],
];
const STOP = new Set(('hoje ontem fiz fazer feito treinei treinar treino de do da no na nos nas em com cada lado por para pra o a os as um uma eu e mais depois tambem ai entao so serie series repeticao repeticoes rep reps vez vezes kg quilo quilos minuto minutos min hora horas segundo segundos seg km descanso peso carga barra halter halteres maquina academia manha tarde noite foi hoje dia geral foram total livre leve pesado intervalo entre halteres smith polia aparelho meu minha ao aos pela pelo bem muito pouco consegui exercicio exercicios corda reto corri').split(' '));

function normalize(text: string): string {
  let t = strip(text);
  t = t.replace(/\b(\d+)\s*h\s*(\d{1,2})\b/g, (_, h, m) => `${+h * 60 + +m} min`);
  t = t.replace(/\bmeia hora\b/g, '30 min');
  t = t.replace(new RegExp(`\\b(${Object.keys(WORDS).join('|')})\\s+(?=${UNIT}\\b)`, 'g'), (_, w) => `${WORDS[w]} `);
  return t;
}

/** Extrai somente números escritos pelo usuário. */
export function extractAttrs(clause: string): Attrs {
  const a: Attrs = {};
  let s = clause;
  const num = (v: string) => parseFloat(v.replace(',', '.'));
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void) => { const m = s.match(re); if (m) { fn(m); s = s.replace(m[0], ' '); } };
  take(/(?:descanso|intervalo)\s*(?:de\s*)?(\d+)\s*(min(?:utos?)?|s(?:eg(?:undos?)?)?)?/, m => { a.restSec = m[2]?.startsWith('min') ? +m[1] * 60 : +m[1]; });
  take(/(\d+)\s*(min(?:utos?)?|s(?:eg(?:undos?)?)?)\s*de\s*(?:descanso|intervalo)/, m => { a.restSec = m[2].startsWith('min') ? +m[1] * 60 : +m[1]; });
  take(/(\d+)\s*x\s*(\d+)(?!\s*(?:kg|quilo))/, m => { a.sets = +m[1]; a.reps = +m[2]; });
  take(/(\d+)\s*series?(?:\s*de\s*(\d+)(?![\d,.]|\s*(?:kg|quilo|min|seg|a \d|-)))?/, m => { a.sets = +m[1]; if (m[2]) a.reps = +m[2]; });
  if (/\d+\s*(?:a|-)\s*\d+\s*(?:rep|vezes)/.test(s)) s = s.replace(/\d+\s*(?:a|-)\s*\d+\s*(?:repeticoes|reps?|vezes)/, ' '); // faixa: não escolhemos um número
  else take(/(\d+)\s*(?:repeticoes|repeticao|reps?\b|vezes)/, m => { a.reps = +m[1]; });
  const side = '(\\s*(?:de|em|para)?\\s*cada(?:\\s*(?:lado|braco|halter|mao))?|\\s*por\\s*lado)?';
  take(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(?:kg|quilos?|kilos?)\\b${side}`), m => { a.weightKg = num(m[1]); if (m[2]) a.perSide = true; });
  if (a.weightKg === undefined) take(/(\d+(?:[.,]\d+)?)\s*(?:de\s*cada\s*lado|por\s*lado)/, m => { a.weightKg = num(m[1]); a.perSide = true; });
  take(/(\d+(?:[.,]\d+)?)\s*(?:km\b|quilometros?)/, m => { a.distanceKm = num(m[1]); });
  take(/(\d+(?:[.,]\d+)?)\s*(?:horas?|h)\b/, m => { a.durationMin = Math.round(num(m[1]) * 60); });
  take(/(\d+)\s*(?:minutos?|min)\b/, m => { a.durationMin = (a.durationMin ?? 0) + +m[1]; });
  take(/(\d+)\s*(?:segundos?|seg|s)\b/, m => { a.durationMin = Math.round((+m[1] / 60) * 100) / 100; });
  return a;
}

interface Match { id: string; alias: string; start: number; end: number }
function findMatches(clause: string, custom: Exercise[]): Match[] {
  const all = [...ALIASES, ...custom.map(e => ({ alias: strip(e.name), id: e.id }))].sort((a, b) => b.alias.length - a.alias.length);
  const found: Match[] = [];
  for (const { alias, id } of all) {
    const re = new RegExp(`(^|[^a-z0-9])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9])`, 'g');
    for (const m of clause.matchAll(re)) {
      const start = m.index! + m[1].length, end = start + alias.length;
      if (!found.some(f => start < f.end && end > f.start)) found.push({ id, alias, start, end });
    }
  }
  found.sort((a, b) => a.start - b.start);
  // "corri na esteira" é uma única atividade: o aparelho prevalece sobre o verbo
  if (found.some(f => f.id === 'esteira')) return found.filter(f => !['corrida', 'caminhada'].includes(f.id));
  return found;
}

function unknownWords(clause: string): string {
  let s = clause.replace(/\d+([.,]\d+)?\s*(x\s*\d+)?/g, ' ');
  for (const [re] of GROUP_WORDS) s = s.replace(new RegExp(re, 'g'), ' ');
  return s.split(/[^a-z-]+/).filter(w => w.length > 2 && !STOP.has(w)).join(' ');
}

export function parseWorkout(text: string, custom: Exercise[] = []): Parsed {
  const items: ParsedItem[] = [], unknown: Parsed['unknown'] = [];
  const groups: { group: Group; attrs: Attrs }[] = [];
  let pending: Attrs = {};
  for (const sentence of normalize(text).split(/\.(?!\d)|[;\n!?]/)) {
    let last: { attrs: Attrs } | null = null;
    for (const clause of sentence.split(/,(?!\d)|\s+(?:e|depois|tambem|ai|mais|entao)\s+|\+/)) {
      if (!clause.trim() || /\b(nao|sem)\s+(fiz|fazer|treinei|consegui|fui)\b/.test(clause)) continue;
      const found = findMatches(clause, custom);
      if (found.length) {
        const cuts = found.map(f => f.start - (clause.slice(0, f.start).match(/\d+\s*(?:series?(?:\s*de\s*\d+)?|x\s*\d+|minutos?|min)\s+(?:de|no|na)\s+$/)?.[0].length ?? 0));
        cuts[0] = 0;
        found.forEach((f, i) => {
          const ex = findExercise(f.id, custom)!;
          const seg = clause.slice(cuts[i], cuts[i + 1] ?? clause.length);
          const item: ParsedItem = { exerciseId: ex.id, name: ex.name, group: ex.group, ...(i === 0 ? pending : {}), ...extractAttrs(seg) };
          if (AMBIGUOUS.has(f.alias)) item.confirm = `"${f.alias}" sem tipo: assumi ${ex.name}. Confirme ou troque.`;
          items.push(item);
          last = { attrs: item };
        });
        pending = {};
        continue;
      }
      const attrs = extractAttrs(clause);
      const rest = unknownWords(clause);
      const named = GROUP_WORDS.filter(([re]) => re.test(clause)).map(([, g]) => g);
      if (rest && (Object.keys(attrs).length || /\b(fiz|treinei)\b/.test(clause))) {
        unknown.push({ text: rest, attrs }); last = { attrs: unknown[unknown.length - 1].attrs };
      } else if (named.length) {
        named.forEach((group, i) => groups.push({ group, attrs: i === 0 ? attrs : {} }));
        if (Object.keys(attrs).length) last = groups[groups.length - 1];
      } else if (Object.keys(attrs).length) {
        if (last) Object.assign((last as { attrs: Attrs }).attrs, { ...attrs, ...stripUndefined((last as { attrs: Attrs }).attrs) });
        else pending = { ...pending, ...attrs };
      }
    }
  }
  for (const { group, attrs } of groups) {
    if (items.some(i => i.group === group) || items.some(i => i.exerciseId === `geral-${group}`)) continue;
    items.push({ ...genericEntry(group), ...attrs, confirm: `Você citou ${group.toLowerCase()} sem o exercício. Escolha um ou mantenha como geral.` });
  }
  return { items, unknown };
}

function stripUndefined(a: Attrs): Attrs {
  return Object.fromEntries(Object.entries(a).filter(([, v]) => v !== undefined)) as Attrs;
}
