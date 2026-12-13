import React from 'react';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { ExercisePicker } from '../src/ui/ExercisePicker';
import { Btn, Screen } from '../src/ui/components';

export default function Selecionar() {
  const { draft, setDraft } = useApp();
  return (
    <Screen title="Exercícios" footer={<Btn label={`Continuar (${draft.entries.length})`} disabled={!draft.entries.length} onPress={() => router.push('/revisao')} />}>
      <ExercisePicker selected={draft.entries.map(e => e.exerciseId)} onToggle={e => setDraft({
        ...draft,
        entries: draft.entries.some(x => x.exerciseId === e.id) ? draft.entries.filter(x => x.exerciseId !== e.id) : [...draft.entries, { exerciseId: e.id, name: e.name, group: e.group }],
      })} />
    </Screen>
  );
}
