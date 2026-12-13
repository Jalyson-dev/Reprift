import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { login } from '../src/core/actions';
import { emptyState } from '../src/core/types';
import { Btn, Field, Panel, Row, Screen, T, confirm } from '../src/ui/components';
import { Logo } from '../src/ui/Sprite';
import { C } from '../src/ui/theme';

export default function Login() {
  const { state, set } = useApp();
  const [email, setEmail] = useState(state.user?.email ?? ''), [password, setPassword] = useState(''), [error, setError] = useState('');
  const submit = () => {
    const r = login(state, email, password);
    if (r.error) return setError(r.error);
    set(r.state);
    router.replace(r.state.appearance ? '/inicio' : '/criar');
  };
  return (
    <Screen back={false}>
      <View style={{ alignItems: 'center', gap: 6 }}><Logo size={96} /><T b s={26}>RepRift</T></View>
      <Panel title="Entrar">
        <Row><Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" /></Row>
        <Row><Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" onSubmitEditing={submit} /></Row>
        {error ? <T c={C.red}>{error}</T> : null}
        <Btn label="Entrar" onPress={submit} />
      </Panel>
      <Btn kind="danger" small label="Esqueci a senha: apagar tudo" onPress={() => confirm('Apagar todos os dados?', 'Personagem, treinos e moedas serão perdidos.', () => { set(emptyState()); router.replace('/cadastro'); })} />
    </Screen>
  );
}
