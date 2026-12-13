import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { router } from 'expo-router';
import { useApp, draftFrom } from './store';
import { deleteWorkout } from '../core/actions';
import { br } from '../core/dates';
import type { Entry, Workout } from '../core/types';
import { Btn, confirm, Panel, Row, T } from './components';
import { C } from './theme';

export const describe = (e: Entry) => [
  e.sets && e.reps ? `${e.sets}x${e.reps}` : e.sets ? `${e.sets} séries` : e.reps ? `${e.reps} reps` : null,
  e.weightKg !== undefined ? `${e.weightKg} kg${e.perSide ? ' de cada lado' : ''}` : null,
  e.durationMin ? `${e.durationMin} min` : null,
  e.distanceKm ? `${e.distanceKm} km` : null,
  e.restSec !== undefined ? `descanso ${e.restSec}s` : null,
].filter(Boolean).join(' · ');

export function WorkoutCard({ workout: w }: { workout: Workout }) {
  const { progress, update, setDraft, today } = useApp();
  const [open, setOpen] = useState(false);
  const r = progress.rewards.get(w.id);
  return (
    <Panel>
      <Pressable accessibilityRole="button" accessibilityLabel={`Treino de ${br(w.date)}`} onPress={() => setOpen(!open)} style={{ gap: 4 }}>
        <Row><T b style={{ flex: 1 }}>{br(w.date)}</T><T s={12} c={C.neon}>+{r?.xp ?? 0} XP</T><T c={C.dim}>{open ? '▲' : '▼'}</T></Row>
        <T s={12} c={C.dim}>{[...new Set(w.entries.map(e => e.group))].join(' · ')}{w.durationMin ? ` · ${w.durationMin} min` : ''}</T>
      </Pressable>
      {open && <>
        {w.entries.map((e, i) => <Row key={i}><T s={12} style={{ flex: 1 }}>{e.name}</T><T s={12} c={C.dim}>{describe(e) || '—'}</T></Row>)}
        {r?.note ? <T s={11} c={C.gold}>{r.note}</T> : null}
        <Row>
          <Btn small label="Editar" onPress={() => { setDraft(draftFrom(w)); router.push('/revisao'); }} />
          <Btn small kind="ghost" label="Repetir" onPress={() => { setDraft({ ...draftFrom(w), id: undefined, createdAt: undefined, date: today }); router.push('/revisao'); }} />
          <Btn small kind="danger" label="Excluir" onPress={() => confirm('Excluir treino?', 'XP, moedas e recordes serão recalculados.', () => update(s => deleteWorkout(s, w.id)))} />
        </Row>
      </>}
    </Panel>
  );
}
