import React, { useState } from 'react';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { CharacterEditor } from '../src/ui/Editor';
import { Btn, Screen } from '../src/ui/components';
import { defaultAppearance } from '../src/sprite';

export default function Criar() {
  const { state, set } = useApp();
  const [a, setA] = useState(state.appearance ?? defaultAppearance('m'));
  return (
    <Screen title="Crie seu personagem" back={false} footer={<Btn label="Entrar no RepRift" onPress={() => { set({ ...state, appearance: a }); router.replace('/inicio'); }} />}>
      <CharacterEditor value={a} onChange={setA} stage={0} creating />
    </Screen>
  );
}
