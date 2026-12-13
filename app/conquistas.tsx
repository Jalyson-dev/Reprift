import React from 'react';
import { View } from 'react-native';
import { useApp } from '../src/ui/store';
import { ACHIEVEMENTS, achievementValue } from '../src/core/rules';
import { Icon } from '../src/ui/Sprite';
import { Bar, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Conquistas() {
  const { progress } = useApp();
  return (
    <Screen title="Conquistas">
      <T c={C.gold}>{progress.achievements.size} de {ACHIEVEMENTS.length} medalhas</T>
      {ACHIEVEMENTS.map(a => {
        const done = progress.achievements.has(a.id), v = achievementValue(a, progress);
        return (
          <Panel key={a.id} color={done ? C.gold : C.borderDim}>
            <Row>
              <View style={{ opacity: done ? 1 : 0.35 }}><Icon name="medalha" size={40} color={done ? C.gold : C.dim} /></View>
              <View style={{ flex: 1, gap: 4 }}>
                <T b s={13}>{a.title}</T>
                <T s={11} c={C.dim}>{a.xp ? `+${a.xp} XP · ` : ''}+{a.coins} moedas</T>
                <Bar value={v} max={a.goal} color={done ? C.gold : C.neon} />
              </View>
            </Row>
          </Panel>
        );
      })}
    </Screen>
  );
}
