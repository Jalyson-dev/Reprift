import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useApp } from '../src/ui/store';
import { Anim, Morph, Still } from '../src/ui/Sprite';
import { Bar, Btn, Panel, Row, Screen, Stat, T } from '../src/ui/components';
import { C } from '../src/ui/theme';
import { stageForLevel, stageName } from '../src/sprite';

export default function Recompensa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, progress: p, update } = useApp();
  const w = state.workouts.find(x => x.id === id);
  const r = w ? p.rewards.get(w.id) : undefined;
  const a = state.appearance;
  if (!w || !r || !a) return <Screen title="Recompensa"><T>Treino não encontrado.</T></Screen>;

  const stage = stageForLevel(p.level), before = stageForLevel(state.seenLevel);
  const leveled = p.level > state.seenLevel;
  const xp = r.xp + r.missions.reduce((n, m) => n + m.xp, 0);
  const coins = r.coins + r.missions.reduce((n, m) => n + m.coins, 0);
  const sets = w.entries.reduce((n, e) => n + (e.sets ?? 0), 0);
  const reps = w.entries.reduce((n, e) => n + (e.sets ?? 0) * (e.reps ?? 0), 0);
  const done = () => { update(s => ({ ...s, seenLevel: p.level })); router.dismissTo('/inicio'); };

  return (
    <Screen back={false} footer={<Btn label="Continuar" onPress={done} />}>
      <T b s={24} c={C.gold} center>TREINO CONCLUÍDO!</T>
      <View style={{ alignItems: 'center', backgroundColor: C.black, borderRadius: 8, borderWidth: 2, borderColor: C.neon }}>
        {stage > before ? <Morph appearance={a} from={before} to={stage} size={288} reduce={state.settings.reduceMotion} />
          : state.settings.reduceMotion ? <Still appearance={a} stage={stage} size={288} expr="feliz" />
            : <Anim appearance={a} stage={stage} anim={leveled ? 'subidaNivel' : 'comemoracao'} size={288} />}
      </View>
      {leveled && <T b s={18} c={C.neon} center>SUBIU PARA O NÍVEL {p.level}!</T>}
      {stage > before && <T b c={C.gold} center>Novo corpo: {stageName(a.sex, stage)}</T>}
      <Row><Stat label="XP" value={`+${xp}`} color={C.neon} /><Stat label="MOEDAS" value={`+${coins}`} color={C.gold} /></Row>
      <Panel title={`Nível ${p.level}`}>
        <Bar value={p.into} max={p.need} />
        <T s={12} c={C.dim}>{p.into} / {p.need} XP</T>
        {xp > 0 && <T s={12} c={C.green}>VOCÊ ESTÁ MAIS PERTO DO PRÓXIMO NÍVEL!</T>}
        {r.note ? <T s={12} c={C.gold}>{r.note}</T> : null}
      </Panel>
      <Row><Stat label="exercícios" value={w.entries.length} /><Stat label="séries" value={sets || '—'} /><Stat label="repetições" value={reps || '—'} /></Row>
      <Panel title="Grupos trabalhados"><T>{[...new Set(w.entries.map(e => e.group))].join(' · ')}</T></Panel>
      <Panel title="Exercícios">{w.entries.map((e, i) => <T key={i} s={13}>• {e.name}</T>)}</Panel>
      {r.records.length > 0 && <Panel title="Recordes pessoais" color={C.gold}>{r.records.map(x => <T key={x.exerciseId}>⚡ {x.name}: {x.value} {x.unit}</T>)}</Panel>}
      {r.parts.length > 0 && <Panel title="De onde veio o XP">
        {r.parts.map(x => <Row key={x.label}><T s={12} style={{ flex: 1 }}>{x.label}</T><T s={12} c={C.neon}>{x.xp > 0 ? '+' : ''}{x.xp}</T></Row>)}
        {r.missions.map((m, i) => <Row key={i}><T s={12} c={C.gold} style={{ flex: 1 }}>★ {m.title}</T><T s={12} c={C.gold}>+{m.xp} XP · +{m.coins}</T></Row>)}
      </Panel>}
    </Screen>
  );
}
