import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { parseWorkout } from '../src/core/parser';
import { computeProgress, levelFromXp, streaks, validateWorkout, RULES } from '../src/core/rules';
import * as act from '../src/core/actions';
import { ITEMS } from '../src/core/shop';
import { sha256 } from '../src/core/sha256';
import { sanitizeAI } from '../src/core/ai';
import { AppState, emptyState, Entry, Workout } from '../src/core/types';
import { loadState, migrate, saveState, SqlDriver } from '../src/db/storage';
import { Appearance, defaultAppearance, drawParts, poseFor, renderFrame, compose, ANIM_INFO, AnimName, buildFor, HAIR_LABELS } from '../src/sprite';
import { addDays } from '../src/core/dates';
import { layerGroups } from '../src/sprite/layers';

const item = (t: string) => parseWorkout(t).items;
const TODAY = '2026-12-12';
const ex = (id: string, extra: Partial<Entry> = {}): Entry => ({ exerciseId: id, name: id, group: 'Peito', ...extra });
const wk = (id: string, date: string, entries: Entry[] = [ex('supino-reto', { sets: 4, reps: 10, weightKg: 20 })]): Workout =>
  ({ id, date, createdAt: date + 'T10:00:00.000Z', source: 'lista', entries });
const prog = (w: Workout[]) => computeProgress({ workouts: w, purchases: [] }, TODAY);

test('texto: exemplo do documento', () => {
  const r = parseWorkout('Hoje fiz peito e tríceps, 4 séries de supino reto com 15 kg de cada lado e 3 séries de tríceps corda.');
  assert.deepEqual(r.items.map(i => [i.exerciseId, i.sets, i.reps, i.weightKg, i.perSide]), [['supino-reto', 4, undefined, 15, true], ['triceps-corda', 3, undefined, undefined, undefined]]);
  assert.equal(r.unknown.length, 0);
});
test('texto: demais exemplos', () => {
  assert.deepEqual(item('Hoje fiz peito e tríceps.').map(i => i.exerciseId), ['geral-Peito', 'geral-Tríceps']);
  const s = item('Fiz 4 séries de supino com 20 kg de cada lado.')[0];
  assert.deepEqual([s.exerciseId, s.sets, s.reps, s.weightKg, s.perSide], ['supino-reto', 4, undefined, 20, true]);
  assert.ok(s.confirm);
  assert.deepEqual(item('Treinei pernas, fiz agachamento, leg press e cadeira extensora.').map(i => i.exerciseId), ['agachamento', 'leg-press', 'extensora']);
  const c = item('Corri 20 minutos na esteira e fiz abdominal.');
  assert.deepEqual(c.map(i => [i.exerciseId, i.durationMin, i.sets]), [['esteira', 20, undefined], ['abdominal', undefined, undefined]]);
});
test('texto: formatos comuns, sem inventar valores', () => {
  const r = item('rosca direta 3x12 22,5kg; agachamento 4 séries de 8, 60 kg, descanso de 90s. prancha 45 segundos');
  assert.deepEqual(r.map(i => [i.exerciseId, i.sets, i.reps, i.weightKg, i.restSec, i.durationMin]), [
    ['rosca-direta', 3, 12, 22.5, undefined, undefined], ['agachamento', 4, 8, 60, 90, undefined], ['prancha', undefined, undefined, undefined, undefined, 0.75]]);
  assert.deepEqual(item('supino reto 4x10 crucifixo 3x12').map(i => [i.sets, i.reps]), [[4, 10], [3, 12]]);
  assert.equal(item('três séries de supino inclinado')[0].sets, 3);
  assert.equal(item('supino reto 3 séries de 8 a 12 repetições')[0].reps, undefined);
  assert.equal(item('hoje não fiz agachamento').length, 0);
  assert.equal(item('caminhei meia hora')[0].durationMin, 30);
});
test('texto: desconhecidos pedem confirmação', () => {
  const r = parseWorkout('fiz zumba por 30 minutos e supino reto');
  assert.equal(r.unknown[0].text, 'zumba');
  assert.equal(r.unknown[0].attrs.durationMin, 30);
  assert.deepEqual(r.items.map(i => i.exerciseId), ['supino-reto']);
  assert.equal(parseWorkout('oi tudo bem').items.length, 0);
});
test('IA: números que não estão no texto são descartados', () => {
  const r = sanitizeAI({ items: [{ exerciseId: 'supino-reto', sets: 4, reps: 10 }, { exerciseId: 'inventado' }] }, '4 séries de supino', []);
  assert.equal(r.items.length, 1); assert.equal(r.items[0].sets, 4); assert.equal(r.items[0].reps, undefined);
});

test('XP: carga não multiplica a recompensa', () => {
  const a = prog([wk('a', TODAY)]).rewards.get('a')!;
  const b = prog([wk('a', TODAY, [ex('supino-reto', { sets: 4, reps: 10, weightKg: 200 })])]).rewards.get('a')!;
  assert.equal(a.xp, b.xp); assert.ok(a.xp > 60 && a.xp < 100, String(a.xp));
});
test('XP: duplicado, limite diário, retroativo e futuro não rendem', () => {
  assert.equal(prog([wk('a', TODAY), wk('b', TODAY)]).rewards.get('b')!.xp, 0);
  const many = [1, 2, 3].map(i => wk('w' + i, TODAY, [ex('crucifixo', { sets: i })]));
  assert.equal(prog(many).rewards.get('w3')!.xp, 0);
  assert.equal(prog([{ ...wk('old', '2026-11-01'), createdAt: TODAY + 'T10:00:00Z' }]).xp, 0);
  assert.equal(prog([wk('fut', addDays(TODAY, 2))]).xp, 0);
  const huge = Array.from({ length: 40 }, (_, i) => ex('x' + i, { sets: 20, reps: 200 }));
  const p = prog([wk('h', TODAY, huge), wk('h2', TODAY, huge.slice(1))]);
  assert.ok(p.rewards.get('h')!.xp <= RULES.workoutCap);
  assert.ok(p.rewards.get('h')!.xp + p.rewards.get('h2')!.xp <= RULES.dailyCap);
});
test('XP: editar/excluir recalcula sem sobras nem duplicar', () => {
  let s: AppState = emptyState();
  const before = computeProgress(s, TODAY);
  s = act.saveWorkout(s, wk('a', TODAY), TODAY).state;
  const once = computeProgress(s, TODAY);
  s = act.saveWorkout(s, wk('a', TODAY), TODAY).state; // salvar de novo o mesmo treino
  assert.equal(computeProgress(s, TODAY).xp, once.xp);
  assert.equal(computeProgress(act.deleteWorkout(s, 'a'), TODAY).xp, before.xp);
  assert.ok(act.saveWorkout(s, wk('b', TODAY), TODAY).error?.includes('já foi registrado'));
});
test('recordes, sequência, missões, conquistas e níveis', () => {
  const list = [0, 1, 3].map((d, i) => wk('s' + i, addDays('2026-12-07', d), [ex('supino-reto', { weightKg: 20 + i * 5, sets: 3 })]));
  const p = prog(list);
  assert.equal(p.prCount, 2); assert.equal(p.records[0].value, 30);
  assert.equal(p.bestStreak, 3);
  assert.ok(p.achievements.has('a-primeiro') && p.achievements.has('a-pr') && p.achievements.has('a-semana'));
  assert.ok(p.rewards.get('s2')!.missions.some(m => m.title === 'Treinar 3 vezes na semana'));
  assert.ok(p.rewards.get('s2')!.parts.some(x => x.label === 'Consistência semanal'));
  assert.deepEqual(levelFromXp(0), { level: 1, into: 0, need: 100 });
  assert.equal(levelFromXp(240).level, 3);
  assert.equal(streaks(['2026-12-01', '2026-12-05'], TODAY).current, 0);
});
test('validação', () => {
  assert.ok(validateWorkout(wk('a', TODAY, []), [], TODAY).length);
  assert.ok(validateWorkout(wk('a', TODAY, [ex('x', { weightKg: 9999 })]), [], TODAY).length);
  assert.ok(validateWorkout(wk('a', TODAY, [ex('x', { sets: -1 })]), [], TODAY).length);
});

test('conta local e hash', () => {
  assert.equal(sha256('ação 123'), createHash('sha256').update('ação 123').digest('hex'));
  const r = act.register(emptyState(), 'Ana', 'ana@ex.com', 'segredo1');
  assert.ok(!r.error); assert.ok(!JSON.stringify(r.state).includes('segredo1'));
  assert.ok(!act.login(r.state, 'ANA@ex.com', 'segredo1').error);
  assert.ok(act.login(r.state, 'ana@ex.com', 'errada').error);
  assert.ok(act.register(r.state, 'Bia', 'b@ex.com', 'segredo1').error);
});

test('loja: comprar, equipar, desequipar sem mexer no resto', () => {
  let s: AppState = { ...emptyState(), appearance: { ...defaultAppearance('m'), beard: 'cheia', hair: 'crespo' } };
  assert.ok(act.buy(s, 'cam-vermelha', TODAY).error, 'sem moedas');
  assert.ok(act.toggleEquip(s, 'cam-vermelha').error, 'sem comprar');
  for (let i = 0; i < 4; i++) s = act.saveWorkout(s, wk('w' + i, addDays(TODAY, -i)), TODAY).state;
  const coins = computeProgress(s, TODAY).coins;
  s = act.buy(s, 'cam-vermelha', TODAY).state;
  assert.equal(computeProgress(s, TODAY).coins, coins - 40);
  assert.ok(act.buy(s, 'cam-vermelha', TODAY).error, 'compra dupla');
  assert.ok(act.buy(s, 'jaq-lenda', TODAY).error, 'nível');
  s = act.toggleEquip(s, 'cam-vermelha').state;
  assert.equal(s.appearance!.top.kind, 'camiseta'); assert.equal(s.appearance!.beard, 'cheia'); assert.equal(s.appearance!.hair, 'crespo');
  s = act.toggleEquip(s, 'cam-vermelha').state;
  assert.equal(s.appearance!.top.kind, 'nenhuma'); assert.equal(s.appearance!.hair, 'crespo');
  assert.equal(new Set(ITEMS.map(i => i.id)).size, ITEMS.length);
});

function sqlite(db: DatabaseSync): SqlDriver {
  return {
    async exec(q) { db.exec(q); }, async run(q, p = []) { db.prepare(q).run(...p); },
    async all(q, p = []) { return db.prepare(q).all(...p) as any; },
    async transaction(fn) { db.exec('BEGIN'); try { await fn(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } },
  };
}
test('SQLite: grava, fecha, reabre e recupera tudo; backup ida e volta', async () => {
  const path = `${tmpdir()}/reprift-t-${Date.now()}.db`;
  let s = act.register(emptyState(), 'Ana', 'ana@ex.com', 'segredo1').state;
  s = { ...s, appearance: defaultAppearance('f'), routines: [{ id: 'r', name: 'A', items: [{ exerciseId: 'stiff', sets: 3 }] }], customExercises: [{ id: 'c1', name: 'Hip thrust', group: 'Pernas', custom: true }], body: [{ id: 'b', date: TODAY, weightKg: 70 }], purchases: [{ itemId: 'cam-azul', price: 40, at: 'x' }] };
  s = act.saveWorkout(s, wk('a', TODAY, [ex('supino-reto', { sets: 4, weightKg: 15, perSide: true })]), TODAY).state;
  let db = new DatabaseSync(path); await migrate(sqlite(db)); await saveState(sqlite(db), s); db.close();
  db = new DatabaseSync(path); await migrate(sqlite(db));
  const back = await loadState(sqlite(db));
  assert.deepEqual(back, s);
  const restored = act.importBackup(emptyState(), act.exportBackup(back));
  assert.ok(!restored.error); assert.deepEqual(restored.state.workouts, s.workouts);
  assert.ok(act.importBackup(s, '{"x":1}').error);
});

test('sprites: camadas independentes', () => {
  const a = { ...defaultAppearance('m'), beard: 'cheia' as const };
  const layer = (x: Appearance, name: string) => JSON.stringify(drawParts(x, 3, poseFor('parado', 0)).filter(p => p.layer === name).map(p => [...p.px]));
  const b = { ...a, beard: 'bigode' as const };
  assert.notEqual(layer(a, 'barba'), layer(b, 'barba'));
  for (const l of ['cabelo', 'olhos', 'cabeca', 'corpo', 'calca', 'tenis']) assert.equal(layer(a, l), layer(b, l), l);
  const c = { ...a, hair: 'crespo' as const };
  for (const l of ['barba', 'cabeca', 'olhos', 'corpo']) assert.equal(layer(a, l), layer(c, l), l);
});
test('sprites: anatomia muda em todos os estágios e todas as animações desenham', () => {
  for (const sex of ['m', 'f'] as const) {
    const a = defaultAppearance(sex);
    const frames = Array.from({ length: 8 }, (_, s) => JSON.stringify(renderFrame(a, s, 'parado', 0)));
    assert.equal(new Set(frames).size, 8);
    for (const k of ['upperArm', 'delt', 'thigh', 'calf', 'chest'] as const) assert.ok(buildFor(sex, 7)[k] > buildFor(sex, 0)[k]);
    for (const anim of Object.keys(ANIM_INFO) as AnimName[]) {
      const set = new Set<string>();
      for (let f = 0; f < ANIM_INFO[anim].frames; f++) set.add(JSON.stringify(renderFrame(a, 4, anim, f)));
      assert.ok(set.size > 1, anim);
    }
  }
  for (const hair of Object.keys(HAIR_LABELS)) assert.ok(compose(drawParts({ ...defaultAppearance('m'), hair: hair as any }, 2, poseFor('costas', 0))).some(Boolean));
});

test('sprites: empilhar as camadas exportadas reproduz o quadro completo', () => {
  const a = { ...defaultAppearance('m'), beard: 'cheia' as const, accessory: { kind: 'mochila' as const, color: '#3a3348', accent: '#ffffff' } };
  for (const anim of ['parado', 'supino', 'flexao', 'terra'] as AnimName[]) {
    const out = new Array(96 * 96).fill(null);
    for (const grid of layerGroups(drawParts(a, 5, poseFor(anim, 3))).values()) grid.forEach((c, i) => { if (c) out[i] = c; });
    assert.deepEqual(out, renderFrame(a, 5, anim, 3), anim);
  }
});
