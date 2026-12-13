import React, { useState } from 'react';
import { Pressable } from 'react-native';
import { useApp } from '../src/ui/store';
import { WorkoutCard } from '../src/ui/WorkoutCard';
import { Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Historico() {
  const { state } = useApp();
  const [limit, setLimit] = useState(30);
  const list = [...state.workouts].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  return (
    <Screen title="Histórico">
      {!list.length && <T c={C.dim}>Nenhum treino registrado ainda.</T>}
      {list.slice(0, limit).map(w => <WorkoutCard key={w.id} workout={w} />)}
      {list.length > limit && <Pressable onPress={() => setLimit(limit + 30)}><T c={C.neon} center>Mostrar mais</T></Pressable>}
    </Screen>
  );
}
