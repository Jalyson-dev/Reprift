import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { EXERCISES } from '../core/catalog';
import { uid } from '../core/actions';
import { strip } from '../core/parser';
import { Exercise, Group, GROUPS } from '../core/types';
import { useApp } from './store';
import { Btn, Chips, Field, Panel, Row, T } from './components';
import { C } from './theme';

/** Lista por grupo muscular, com busca e criação de exercício personalizado. */
export function ExercisePicker({ selected, onToggle }: { selected: string[]; onToggle: (e: Exercise) => void }) {
  const { state, update } = useApp();
  const [group, setGroup] = useState<Group>('Peito');
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  const all = [...EXERCISES, ...state.customExercises];
  const q = strip(query.trim());
  const list = all.filter(e => (q ? strip(e.name).includes(q) : e.group === group));

  const create = () => {
    const clean = name.trim();
    if (clean.length < 3) return;
    const found = all.find(e => strip(e.name) === strip(clean));
    const ex: Exercise = found ?? { id: 'custom-' + uid(), name: clean, group, custom: true };
    if (!found) update(s => ({ ...s, customExercises: [...s.customExercises, ex] }));
    if (!selected.includes(ex.id)) onToggle(ex);
    setName('');
  };

  return (
    <View style={{ gap: 10 }}>
      <Row><Field placeholder="Buscar exercício" value={query} onChangeText={setQuery} /></Row>
      <Chips options={GROUPS} value={group} onChange={g => { setGroup(g); setQuery(''); }} />
      {list.map(e => {
        const on = selected.includes(e.id);
        return (
          <Pressable key={e.id} accessibilityRole="checkbox" accessibilityLabel={e.name} accessibilityState={{ checked: on }} onPress={() => onToggle(e)}
            style={{ borderWidth: 2, borderColor: on ? C.neon : C.borderDim, backgroundColor: on ? C.purple : C.panel, borderRadius: 8, padding: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
            <T>{e.name}</T><T c={on ? C.text : C.dim}>{on ? '✔' : '+'}</T>
          </Pressable>
        );
      })}
      {!list.length && <T c={C.dim}>Nenhum exercício aqui ainda.</T>}
      <Panel title={`Exercício personalizado (${group})`}>
        <Row><Field placeholder="Nome do exercício" value={name} onChangeText={setName} /><Btn small label="Criar" onPress={create} disabled={name.trim().length < 3} /></Row>
      </Panel>
    </View>
  );
}
