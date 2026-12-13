import React, { useState } from 'react';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useApp } from '../src/ui/store';
import { parseWorkout, Parsed } from '../src/core/parser';
import { parseWithAI } from '../src/core/ai';
import { Btn, Field, Panel, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Texto() {
  const { state, draft, setDraft } = useApp();
  const [text, setText] = useState(draft.text ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const interpret = async () => {
    setError(''); setBusy(true);
    let result: Parsed | null = null;
    let note: string | undefined;
    if (state.settings.aiEnabled) {
      try {
        const key = await SecureStore.getItemAsync('reprift-ai-key');
        if (key) result = await parseWithAI(text, key, state.settings.aiModel, state.customExercises);
      } catch (e) { note = `IA indisponível (${String(e)}). Usei o interpretador do aparelho.`; }
    }
    result ??= parseWorkout(text, state.customExercises);
    setBusy(false);
    if (!result.items.length && !result.unknown.length) return setError('Não reconheci nenhum exercício. Cite o nome, como "supino" ou "esteira".');
    setDraft({ ...draft, source: 'texto', text, notes: note, entries: result.items, unknown: result.unknown });
    router.push('/revisao');
  };

  return (
    <Screen title="Texto livre" footer={<Btn label={busy ? 'Interpretando…' : 'Interpretar treino'} disabled={busy || !text.trim()} onPress={interpret} />}>
      <Field multiline autoFocus placeholder="Ex.: Hoje fiz peito e tríceps, 4 séries de supino reto com 15 kg de cada lado e 3 séries de tríceps corda." value={text} onChangeText={setText} />
      {error ? <T c={C.red}>{error}</T> : null}
      <Panel title="Dicas">
        <T s={12} c={C.dim}>"3x12", "4 séries de 10", "22,5 kg", "descanso de 60s", "20 minutos na esteira".</T>
        <T s={12} c={C.dim}>O que você não escrever fica em branco: nada é inventado. Você revisa tudo antes de salvar.</T>
        <T s={12} c={C.dim}>{state.settings.aiEnabled ? 'IA ligada: o texto é enviado à API configurada.' : 'Funciona offline, no próprio aparelho.'}</T>
      </Panel>
    </Screen>
  );
}
