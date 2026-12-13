import React from 'react';
import { useApp } from '../src/ui/store';
import { Bar, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Missoes() {
  const { progress } = useApp();
  return (
    <Screen title="Missões">
      {([['dia', 'Diárias'], ['semana', 'Semanais'], ['mes', 'Mensal']] as const).map(([period, title]) => (
        <Panel key={period} title={title}>
          {progress.missions.filter(m => m.def.period === period).map(({ def, value, done }) => (
            <Panel key={def.id} color={done ? C.green : C.borderDim}>
              <Row><T>{def.icon}</T><T s={13} style={{ flex: 1 }}>{def.title}</T><T c={done ? C.green : C.dim}>{done ? '✔' : `${value}/${def.goal}`}</T></Row>
              <Bar value={value} max={def.goal} color={done ? C.green : C.neon} />
              <T s={11} c={C.gold}>+{def.xp} XP · +{def.coins} moedas{done ? ' (recebido)' : ''}</T>
            </Panel>
          ))}
        </Panel>
      ))}
      <T s={11} c={C.dim}>As recompensas entram sozinhas quando um treino cumpre a meta.</T>
    </Screen>
  );
}
