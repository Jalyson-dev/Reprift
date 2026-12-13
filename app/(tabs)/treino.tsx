import React from 'react';
import { router } from 'expo-router';
import { useApp } from '../../src/ui/store';
import { Btn, Panel, Screen, T } from '../../src/ui/components';
import { C } from '../../src/ui/theme';

export default function Treino() {
  const { newDraft, draft } = useApp();
  return (
    <Screen back={false} title="Registrar treino">
      <Panel title="Escreva o que fez" color={C.neon}>
        <T s={12} c={C.dim}>"Fiz 4 séries de supino com 20 kg de cada lado."</T>
        <Btn label="✎  Texto livre" onPress={() => { newDraft({ source: 'texto' }); router.push('/texto'); }} />
      </Panel>
      <Panel title="Escolha na lista">
        <T s={12} c={C.dim}>Marque vários exercícios e preencha só o que quiser.</T>
        <Btn label="☰  Lista de exercícios" onPress={() => { newDraft({ source: 'lista' }); router.push('/selecionar'); }} />
      </Panel>
      {draft.entries.length > 0 && <Btn kind="ghost" label={`Continuar rascunho (${draft.entries.length})`} onPress={() => router.push('/revisao')} />}
      <Btn kind="ghost" label="Fichas de treinamento" onPress={() => router.push('/fichas')} />
      <Btn kind="ghost" label="Histórico" onPress={() => router.push('/historico')} />
      <Btn kind="ghost" label="Calendário" onPress={() => router.push('/calendario')} />
    </Screen>
  );
}
