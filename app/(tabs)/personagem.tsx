import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../../src/ui/store';
import { CharacterEditor } from '../../src/ui/Editor';
import { Anim, Still } from '../../src/ui/Sprite';
import { Btn, Chips, Panel, Screen, T } from '../../src/ui/components';
import { ANIM_LABELS, AnimName, EXPRESSIONS, Expression, stageForLevel } from '../../src/sprite';

const GALLERY: AnimName[] = ['caminhada', 'corrida', 'pulo', 'comemoracao', 'subidaNivel', 'forca', 'agachamento', 'supino', 'terra', 'flexao', 'abdominal', 'rosca', 'desenvolvimento'];
const EXPR_LABELS: Record<Expression, string> = { normal: 'Normal', feliz: 'Feliz', determinado: 'Determinado', cansado: 'Cansado', surpreso: 'Surpreso', irritado: 'Irritado', focado: 'Focado', confiante: 'Confiante' };

export default function Personagem() {
  const { state, progress, update } = useApp();
  const [anim, setAnim] = useState<AnimName>('agachamento');
  const [expr, setExpr] = useState<Expression>('normal');
  const a = state.appearance;
  if (!a) return null;
  const stage = stageForLevel(progress.level);
  return (
    <Screen back={false} title="Personagem">
      <Btn kind="ghost" label="Evolução física" onPress={() => router.push('/evolucao')} />
      <CharacterEditor value={a} stage={stage} onChange={appearance => update(s => ({ ...s, appearance }))} />
      <Panel title="Animações">
        <View style={{ alignItems: 'center' }}><Anim key={anim} appearance={a} stage={stage} anim={anim} size={288} /></View>
        <Chips options={GALLERY} labels={ANIM_LABELS} value={anim} onChange={setAnim} />
      </Panel>
      <Panel title="Expressões">
        <View style={{ alignItems: 'center' }}><Still appearance={a} stage={stage} size={192} expr={expr} /></View>
        <Chips options={EXPRESSIONS} labels={EXPR_LABELS} value={expr} onChange={setExpr} />
      </Panel>
    </Screen>
  );
}
