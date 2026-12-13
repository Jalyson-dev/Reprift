import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { register, importBackup } from '../src/core/actions';
import { Btn, Field, Panel, Row, Screen, T } from '../src/ui/components';
import { Logo } from '../src/ui/Sprite';
import { C } from '../src/ui/theme';

export default function Cadastro() {
  const { state, set } = useApp();
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [backup, setBackup] = useState(''), [show, setShow] = useState(false), [error, setError] = useState('');
  const submit = () => {
    const r = register(state, name, email, password);
    if (r.error) return setError(r.error);
    set(r.state);
    router.replace(r.state.appearance ? '/inicio' : '/criar');
  };
  const restore = () => {
    const r = importBackup(state, backup);
    if (r.error) return setError(r.error);
    set(r.state);
    router.replace(r.state.user ? '/login' : '/cadastro');
  };
  return (
    <Screen back={false}>
      <View style={{ alignItems: 'center', gap: 6 }}><Logo size={96} /><T b s={26}>RepRift</T></View>
      <Panel title="Criar conta">
        <Row><Field label="Nome" value={name} onChangeText={setName} /></Row>
        <Row><Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" /></Row>
        <Row><Field label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" /></Row>
        {error ? <T c={C.red}>{error}</T> : null}
        <Btn label="Começar aventura" onPress={submit} />
        <T s={11} c={C.dim}>A conta fica só neste iPhone, sem servidor. Não há recuperação de senha.</T>
      </Panel>
      {state.user ? <Btn kind="ghost" label="Já tenho conta" onPress={() => router.replace('/login')} /> : null}
      <Btn kind="ghost" small label="Restaurar de um backup" onPress={() => setShow(!show)} />
      {show && <Panel title="Restaurar"><Field multiline placeholder="Cole aqui o texto do backup" value={backup} onChangeText={setBackup} /><Btn small label="Restaurar" onPress={restore} disabled={!backup} /></Panel>}
    </Screen>
  );
}
