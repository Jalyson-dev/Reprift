import React, { useState } from 'react';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { ExercisePicker } from '../src/ui/ExercisePicker';
import { saveWorkout, uid } from '../src/core/actions';
import { br, parseBr } from '../src/core/dates';
import type { ParsedItem } from '../src/core/parser';
import type { Exercise } from '../src/core/types';
import { Btn, Field, Panel, Row, Screen, T, Chips } from '../src/ui/components';
import { C } from '../src/ui/theme';

type Num = 'sets' | 'reps' | 'weightKg' | 'restSec' | 'durationMin' | 'distanceKm';
type Target = { kind: 'add' } | { kind: 'swap'; index: number } | { kind: 'unknown'; index: number } | null;
const show = (v?: number) => (v === undefined ? '' : String(v).replace('.', ','));

export default function Revisao() {
  const { state, draft, setDraft, today, set, newDraft } = useApp();
  const [date, setDate] = useState(br(draft.date));
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [keys, setKeys] = useState<string[]>(() => draft.entries.map(() => uid()));
  const [target, setTarget] = useState<Target>(null);
  const [error, setError] = useState('');
  const pending = draft.entries.filter(e => e.confirm).length + draft.unknown.length;

  const setEntry = (i: number, patch: Partial<ParsedItem>) => setDraft({ ...draft, entries: draft.entries.map((e, j) => (j === i ? { ...e, ...patch } : e)) });
  const num = (i: number, k: Num, label: string) => {
    const id = keys[i] + k;
    return <Field label={label} keyboardType="decimal-pad" value={texts[id] ?? show(draft.entries[i][k])}
      onChangeText={t => {
        setTexts({ ...texts, [id]: t });
        const v = t.trim() === '' ? undefined : Number(t.replace(',', '.'));
        setEntry(i, { [k]: v });
      }} />;
  };

  const pick = (e: Exercise) => {
    const base = { exerciseId: e.id, name: e.name, group: e.group };
    if (target?.kind === 'swap') setEntry(target.index, { ...base, confirm: undefined });
    else {
      const attrs = target?.kind === 'unknown' ? draft.unknown[target.index].attrs : {};
      setKeys([...keys, uid()]);
      setDraft({ ...draft, entries: [...draft.entries, { ...base, ...attrs }], unknown: target?.kind === 'unknown' ? draft.unknown.filter((_, j) => j !== target.index) : draft.unknown });
    }
    setTarget(null);
  };
  const remove = (i: number) => { setKeys(keys.filter((_, j) => j !== i)); setDraft({ ...draft, entries: draft.entries.filter((_, j) => j !== i) }); };

  const save = () => {
    const key = parseBr(date);
    if (!key) return setError('Data no formato DD/MM/AAAA.');
    const id = draft.id ?? uid();
    const entries = draft.entries.map(({ confirm: _, ...e }) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined)) as typeof e);
    const r = saveWorkout(state, {
      id, date: key, createdAt: draft.createdAt ?? new Date().toISOString(), source: draft.source,
      title: draft.title, durationMin: draft.durationMin, entries,
    }, today);
    if (r.error) return setError(r.error);
    set(r.state);
    newDraft();
    if (!draft.id) router.replace(`/recompensa?id=${id}`);
    else if (router.canGoBack()) router.back(); // volta para o histórico ou calendário de onde veio
    else router.replace('/historico');
  };

  if (target) return (
    <Screen title="Escolha o exercício" back={false} footer={<Btn kind="ghost" label="Cancelar" onPress={() => setTarget(null)} />}>
      <ExercisePicker selected={[]} onToggle={pick} />
    </Screen>
  );

  return (
    <Screen title={draft.id ? 'Editar treino' : 'Revisar treino'}
      footer={<>{error ? <T c={C.red} s={12} style={{ marginBottom: 6 }}>{error}</T> : null}
        <Btn label={pending ? `Confirme ${pending} pendência(s)` : 'Salvar treino'} disabled={pending > 0 || !draft.entries.length} onPress={save} /></>}>
      {draft.text ? <Panel title="Você escreveu"><T s={12} c={C.dim}>{draft.text}</T></Panel> : null}
      {draft.notes ? <T s={12} c={C.gold}>{draft.notes}</T> : null}
      <Row><Field label="Data do treino" value={date} onChangeText={setDate} keyboardType="numbers-and-punctuation" />
        <Field label="Tempo total (min)" keyboardType="decimal-pad" value={texts.total ?? show(draft.durationMin)} onChangeText={t => { setTexts({ ...texts, total: t }); const v = Number(t.replace(',', '.')); setDraft({ ...draft, durationMin: t.trim() && v > 0 && v <= 600 ? v : undefined }); }} /></Row>

      {draft.entries.map((e, i) => (
        <Panel key={keys[i] ?? i} color={e.confirm ? C.gold : undefined}>
          <Row><T b style={{ flex: 1 }}>{e.name}</T><T s={11} c={C.neon}>{e.group}</T></Row>
          {e.confirm ? <><T s={12} c={C.gold}>{e.confirm}</T><Btn small label="Está certo" onPress={() => setEntry(i, { confirm: undefined })} /></> : null}
          {e.group === 'Cardio'
            ? <Row>{num(i, 'durationMin', 'Minutos')}{num(i, 'distanceKm', 'Km')}</Row>
            : <>
              <Row>{num(i, 'sets', 'Séries')}{num(i, 'reps', 'Reps')}{num(i, 'weightKg', 'Carga kg')}</Row>
              <Row>{num(i, 'restSec', 'Descanso s')}{num(i, 'durationMin', 'Duração min')}</Row>
              <Chips options={['total', 'lado'] as const} labels={{ total: 'Carga total', lado: 'De cada lado' }} value={e.perSide ? 'lado' : 'total'} onChange={v => setEntry(i, { perSide: v === 'lado' ? true : undefined })} />
            </>}
          <Row><Btn small kind="ghost" label="Trocar exercício" onPress={() => setTarget({ kind: 'swap', index: i })} /><Btn small kind="danger" label="Remover" onPress={() => remove(i)} /></Row>
        </Panel>
      ))}

      {draft.unknown.map((u, i) => (
        <Panel key={u.text + i} title="Não reconhecido" color={C.red}>
          <T>"{u.text}"</T>
          <Row><Btn small label="Escolher exercício" onPress={() => setTarget({ kind: 'unknown', index: i })} /><Btn small kind="ghost" label="Ignorar" onPress={() => setDraft({ ...draft, unknown: draft.unknown.filter((_, j) => j !== i) })} /></Row>
        </Panel>
      ))}
      <Btn kind="ghost" label="+ Adicionar exercício" onPress={() => setTarget({ kind: 'add' })} />
    </Screen>
  );
}
