import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useApp } from '../../src/ui/store';
import { Icon, Living, Morph, Mood } from '../../src/ui/Sprite';
import { Bar, Btn, Panel, Row, Screen, Stat, T } from '../../src/ui/components';
import { C } from '../../src/ui/theme';
import { stageForLevel, stageName, STAGE_LEVELS } from '../../src/sprite';
import { addDays, br, weekKey } from '../../src/core/dates';

export default function Inicio() {
  const { state, progress: p, today, active, update } = useApp();
  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  const a = state.appearance;
  if (!a) return null;
  const stage = stageForLevel(p.level);
  const seenStage = stageForLevel(state.seenLevel);
  const leveled = p.level > state.seenLevel;
  const last = [...state.workouts].sort((x, y) => y.date.localeCompare(x.date) || y.createdAt.localeCompare(x.createdAt))[0];
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekKey(today), i));
  const trained = new Set(state.workouts.map(w => w.date));
  const tired = last && Date.now() - new Date(last.createdAt).getTime() < 3600_000;
  const mood: Mood = tired ? 'cansado' : p.streak >= 3 ? 'determinado' : 'normal';

  return (
    <Screen back={false} title="RepRift">
      <Row>
        <View style={{ flex: 1 }}><T b s={18}>Nível {p.level}</T><T s={11} c={C.neon}>{stageName(a.sex, stage)}</T></View>
        <Icon name="moeda" size={20} color={C.gold} /><T b c={C.gold}>{p.coins}</T>
      </Row>
      <Bar value={p.into} max={p.need} />
      <T s={11} c={C.dim}>XP {p.into} / {p.need} para o nível {p.level + 1} · {p.xp} XP no total</T>

      <Panel color={C.neon}>
        <View style={{ alignItems: 'center', backgroundColor: C.black, borderRadius: 6 }}>
          {stage > seenStage
            ? <Morph appearance={a} from={seenStage} to={stage} size={288} reduce={state.settings.reduceMotion} />
            : <Living appearance={a} stage={stage} size={288} mood={mood} reduce={state.settings.reduceMotion} active={focused && active} />}
        </View>
        {leveled
          ? <><T b c={C.gold} center>{stage > seenStage ? 'SEU CORPO EVOLUIU!' : 'VOCÊ SUBIU DE NÍVEL!'}</T><Btn small label="Continuar" onPress={() => update(s => ({ ...s, seenLevel: p.level }))} /></>
          : <T s={11} c={C.dim} center>Toque no personagem para uma pose</T>}
      </Panel>

      <Btn label="⚔  Registrar treino" onPress={() => router.navigate('/treino')} />

      <Panel title="Missões do dia">
        {p.missions.filter(m => m.def.period === 'dia').map(m => (
          <Row key={m.def.id}><T c={m.done ? C.green : C.dim}>{m.done ? '✔' : '□'}</T><T s={12} style={{ flex: 1 }}>{m.def.title}</T><T s={11} c={C.gold}>+{m.def.xp} XP</T></Row>
        ))}
        <Btn small kind="ghost" label="Todas as missões" onPress={() => router.push('/missoes')} />
      </Panel>

      <Panel title="Esta semana">
        <Row style={{ justifyContent: 'space-between' }}>
          {week.map((d, i) => (
            <View key={d} style={{ alignItems: 'center', gap: 4 }}>
              <T s={10} c={C.dim}>{'STQQSSD'[i]}</T>
              <View style={{ width: 30, height: 30, borderRadius: 6, borderWidth: 2, borderColor: d === today ? C.text : C.borderDim, backgroundColor: trained.has(d) ? C.neon : C.black }} />
            </View>
          ))}
        </Row>
        <Row><Stat label="dias na semana" value={week.filter(d => trained.has(d)).length} /><Stat label="sequência" value={p.streak} color={C.gold} /><Stat label="treinos" value={state.workouts.length} /></Row>
      </Panel>

      <Panel title="Último treino">
        {last ? <><T>{br(last.date)} · +{p.rewards.get(last.id)?.xp ?? 0} XP</T><T s={12} c={C.dim}>{last.entries.map(e => e.name).join(', ')}</T><Btn small kind="ghost" label="Ver histórico" onPress={() => router.push('/historico')} /></>
          : <T c={C.dim}>Nenhum treino ainda. Sua jornada começa no primeiro registro.</T>}
      </Panel>

      <Panel title="Progresso geral">
        <Bar value={p.level} max={STAGE_LEVELS[7]} color={C.gold} />
        <T s={12} c={C.dim}>{stage < 7 ? `Próximo corpo: ${stageName(a.sex, stage + 1)} no nível ${STAGE_LEVELS[stage + 1]}` : 'Você alcançou o estágio máximo!'}</T>
      </Panel>
    </Screen>
  );
}
