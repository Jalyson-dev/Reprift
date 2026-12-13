import React from 'react';
import { View } from 'react-native';
import { router, Href } from 'expo-router';
import { useApp } from '../../src/ui/store';
import { Still } from '../../src/ui/Sprite';
import { Bar, Btn, Panel, Row, Screen, Stat, T } from '../../src/ui/components';
import { C } from '../../src/ui/theme';
import { stageForLevel, stageName } from '../../src/sprite';

const LINKS: [string, string][] = [['Evolução física', '/evolucao'], ['Estatísticas', '/estatisticas'], ['Missões', '/missoes'], ['Conquistas', '/conquistas'], ['Histórico', '/historico'], ['Calendário', '/calendario'], ['Fichas de treino', '/fichas'], ['Inventário', '/inventario'], ['Configurações', '/configuracoes']];

export default function Perfil() {
  const { state, progress: p } = useApp();
  const a = state.appearance;
  if (!a) return null;
  const stage = stageForLevel(p.level);
  return (
    <Screen back={false} title="Perfil">
      <Panel color={C.neon}>
        <Row>
          <Still appearance={a} stage={stage} size={96} />
          <View style={{ flex: 1, gap: 4 }}><T b s={17}>{state.user?.name}</T><T s={12} c={C.neon}>Nível {p.level} · {stageName(a.sex, stage)}</T><Bar value={p.into} max={p.need} /><T s={11} c={C.dim}>{p.into}/{p.need} XP</T></View>
        </Row>
        <Row><Stat label="moedas" value={p.coins} color={C.gold} /><Stat label="sequência" value={p.streak} /><Stat label="medalhas" value={p.achievements.size} /></Row>
      </Panel>
      {LINKS.map(([label, href]) => <Btn key={href} kind="ghost" label={label} onPress={() => router.push(href as Href)} />)}
    </Screen>
  );
}
