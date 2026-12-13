import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from '../src/ui/store';
import { fromKey, toKey, br, addDays, monthKey } from '../src/core/dates';
import { WorkoutCard } from '../src/ui/WorkoutCard';
import { Btn, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function Calendario() {
  const { state, today } = useApp();
  const [month, setMonth] = useState(monthKey(today));
  const [day, setDay] = useState(today);
  const first = fromKey(month + '-01');
  const shift = (n: number) => { const d = new Date(first); d.setMonth(d.getMonth() + n); setMonth(monthKey(toKey(d))); };
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const trained = new Set(state.workouts.map(w => w.date));
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => addDays(month + '-01', i))];
  const list = state.workouts.filter(w => w.date === day);
  return (
    <Screen title="Calendário">
      <Row><Btn small label="‹" onPress={() => shift(-1)} /><T b center style={{ flex: 1 }}>{MONTHS[first.getMonth()]} {first.getFullYear()}</T><Btn small label="›" onPress={() => shift(1)} /></Row>
      <Panel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {'STQQSSD'.split('').map((d, i) => <View key={i} style={{ width: '14.28%' }}><T s={11} c={C.dim} center>{d}</T></View>)}
          {cells.map((d, i) => (
            <View key={d ?? 'v' + i} style={{ width: '14.28%', padding: 2 }}>
              {d && <Pressable accessibilityRole="button" accessibilityLabel={`Dia ${br(d)}${trained.has(d) ? ', treinado' : ''}`} onPress={() => setDay(d)}
                style={{ height: 40, justifyContent: 'center', borderRadius: 6, borderWidth: 2, borderColor: d === day ? C.text : d === today ? C.neon : 'transparent', backgroundColor: trained.has(d) ? C.purple : C.panel2 }}>
                <T s={12} center>{+d.slice(8)}</T>
              </Pressable>}
            </View>
          ))}
        </View>
        <T s={11} c={C.dim}>{[...trained].filter(d => monthKey(d) === month).length} dias treinados neste mês</T>
      </Panel>
      <T b>{br(day)}</T>
      {list.length ? list.map(w => <WorkoutCard key={w.id} workout={w} />) : <T c={C.dim}>Sem treino neste dia.</T>}
    </Screen>
  );
}
