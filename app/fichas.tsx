import React, { useState } from 'react';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { ExercisePicker } from '../src/ui/ExercisePicker';
import { findExercise } from '../src/core/catalog';
import { uid } from '../src/core/actions';
import { br } from '../src/core/dates';
import type { Routine } from '../src/core/types';
import { describe } from '../src/ui/WorkoutCard';
import { Btn, confirm, Field, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Fichas() {
  const { state, progress, update, newDraft } = useApp();
  const [edit, setEdit] = useState<Routine | null>(null);
  const [picking, setPicking] = useState(false);
  const ex = (id: string) => findExercise(id, state.customExercises);

  if (edit && picking) return (
    <Screen title="Adicionar à ficha" back={false} footer={<Btn label="Pronto" onPress={() => setPicking(false)} />}>
      <ExercisePicker selected={edit.items.map(i => i.exerciseId)} onToggle={e => setEdit({ ...edit, items: edit.items.some(i => i.exerciseId === e.id) ? edit.items.filter(i => i.exerciseId !== e.id) : [...edit.items, { exerciseId: e.id }] })} />
    </Screen>
  );

  if (edit) {
    const setItem = (i: number, patch: object) => setEdit({ ...edit, items: edit.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
    const move = (i: number, d: number) => { const items = [...edit.items]; const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; setEdit({ ...edit, items }); };
    const int = (t: string, max: number) => { const v = parseInt(t, 10); return v >= 1 && v <= max ? v : undefined; };
    const valid = edit.name.trim().length > 0 && edit.items.length > 0;
    return (
      <Screen title="Editar ficha" back={false} footer={<Row>
        <Btn label="Salvar ficha" disabled={!valid} onPress={() => { update(s => ({ ...s, routines: s.routines.some(r => r.id === edit.id) ? s.routines.map(r => (r.id === edit.id ? edit : r)) : [...s.routines, edit] })); setEdit(null); }} />
        <Btn kind="ghost" label="Cancelar" onPress={() => setEdit(null)} /></Row>}>
        <Row><Field label="Nome da ficha" placeholder="Treino A: Peito e tríceps" value={edit.name} onChangeText={name => setEdit({ ...edit, name })} /></Row>
        {edit.items.map((it, i) => (
          <Panel key={it.exerciseId}>
            <T b>{i + 1}. {ex(it.exerciseId)?.name}</T>
            <Row><Field label="Séries" keyboardType="number-pad" value={it.sets ? String(it.sets) : ''} onChangeText={t => setItem(i, { sets: int(t, 20) })} />
              <Field label="Repetições" keyboardType="number-pad" value={it.reps ? String(it.reps) : ''} onChangeText={t => setItem(i, { reps: int(t, 200) })} /></Row>
            <Row><Btn small kind="ghost" label="▲ Subir" onPress={() => move(i, -1)} /><Btn small kind="ghost" label="▼ Descer" onPress={() => move(i, 1)} />
              <Btn small kind="danger" label="Remover" onPress={() => setEdit({ ...edit, items: edit.items.filter((_, j) => j !== i) })} /></Row>
          </Panel>
        ))}
        <Btn kind="ghost" label="+ Exercícios" onPress={() => setPicking(true)} />
      </Screen>
    );
  }

  const start = (r: Routine) => {
    newDraft({ title: r.name, entries: r.items.flatMap(it => { const e = ex(it.exerciseId); return e ? [{ exerciseId: e.id, name: e.name, group: e.group, ...(it.sets ? { sets: it.sets } : {}), ...(it.reps ? { reps: it.reps } : {}) }] : []; }) });
    router.push('/revisao');
  };
  /** Último registro de cada exercício, para consultar o que foi feito antes. */
  const lastOf = (id: string) => [...state.workouts].sort((a, b) => b.date.localeCompare(a.date)).map(w => ({ w, e: w.entries.find(e => e.exerciseId === id) })).find(x => x.e);

  return (
    <Screen title="Fichas de treino" footer={<Btn label="+ Nova ficha" onPress={() => setEdit({ id: uid(), name: '', items: [] })} />}>
      {!state.routines.length && <T c={C.dim}>Crie fichas como "Treino A: Peito e tríceps" para registrar em dois toques.</T>}
      {state.routines.map(r => (
        <Panel key={r.id} title={r.name}>
          {r.items.map(it => {
            const last = lastOf(it.exerciseId), rec = progress.records.find(x => x.exerciseId === it.exerciseId);
            return (
              <Panel key={it.exerciseId}>
                <Row><T s={13} style={{ flex: 1 }}>{ex(it.exerciseId)?.name}</T><T s={12} c={C.dim}>{it.sets ?? '—'}x{it.reps ?? '—'}</T></Row>
                {last?.e && <T s={11} c={C.dim}>Último ({br(last.w.date)}): {describe(last.e) || 'sem detalhes'}</T>}
                {rec && <T s={11} c={C.gold}>Recorde: {rec.value} {rec.unit}</T>}
              </Panel>
            );
          })}
          <Row><Btn small label="Treinar" onPress={() => start(r)} /><Btn small kind="ghost" label="Editar" onPress={() => setEdit(r)} />
            <Btn small kind="danger" label="Excluir" onPress={() => confirm('Excluir ficha?', r.name, () => update(s => ({ ...s, routines: s.routines.filter(x => x.id !== r.id) })))} /></Row>
        </Panel>
      ))}
    </Screen>
  );
}
