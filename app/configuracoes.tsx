import React, { useState } from 'react';
import { Share, Switch } from 'react-native';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useApp } from '../src/ui/store';
import { exportBackup, importBackup } from '../src/core/actions';
import { emptyState } from '../src/core/types';
import { deletePhoto } from '../src/ui/photos';
import { Btn, confirm, Field, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';

export default function Configuracoes() {
  const { state, set, update } = useApp();
  const [backup, setBackup] = useState(''), [key, setKey] = useState(''), [message, setMessage] = useState('');
  const toggle = (k: 'reduceMotion' | 'aiEnabled') => (v: boolean) => update(s => ({ ...s, settings: { ...s.settings, [k]: v } }));
  return (
    <Screen title="Configurações">
      {message ? <T c={C.gold}>{message}</T> : null}
      <Panel title="Acessibilidade">
        <Row><T style={{ flex: 1 }}>Reduzir animações</T><Switch accessibilityLabel="Reduzir animações" value={state.settings.reduceMotion} onValueChange={toggle('reduceMotion')} /></Row>
      </Panel>
      <Panel title="Interpretação por IA (opcional)">
        <Row><T style={{ flex: 1 }}>Usar API da Anthropic</T><Switch accessibilityLabel="Usar IA" value={state.settings.aiEnabled} onValueChange={toggle('aiEnabled')} /></Row>
        {state.settings.aiEnabled && <>
          <Row><Field label="Chave da API" secureTextEntry autoCapitalize="none" value={key} onChangeText={setKey} /></Row>
          <Row><Field label="Modelo" autoCapitalize="none" value={state.settings.aiModel} onChangeText={aiModel => update(s => ({ ...s, settings: { ...s.settings, aiModel } }))} /></Row>
          <Row><Btn small label="Guardar chave" disabled={!key} onPress={async () => { await SecureStore.setItemAsync('reprift-ai-key', key.trim()); setKey(''); setMessage('Chave guardada no cofre do aparelho.'); }} />
            <Btn small kind="ghost" label="Apagar chave" onPress={async () => { await SecureStore.deleteItemAsync('reprift-ai-key'); setMessage('Chave apagada.'); }} /></Row>
        </>}
        <T s={11} c={C.dim}>O uso da API é cobrado pelo provedor. Sem ela, o interpretador funciona offline.</T>
      </Panel>
      <Panel title="Backup">
        <Btn small label="Exportar meus dados" onPress={() => { Share.share({ message: exportBackup(state) }).catch(e => setMessage(String(e))); }} />
        <Field multiline placeholder="Cole um backup aqui para restaurar" value={backup} onChangeText={setBackup} />
        <Btn small kind="ghost" label="Restaurar backup" disabled={!backup} onPress={() => confirm('Restaurar?', 'Os dados atuais serão substituídos.', () => {
          const r = importBackup(state, backup);
          if (r.error) return setMessage(r.error);
          set(r.state); setBackup(''); setMessage('Backup restaurado.');
        })} />
      </Panel>
      <Panel title="Conta">
        <T s={12} c={C.dim}>{state.user?.email}</T>
        <Btn small kind="ghost" label="Sair" onPress={() => { update(s => ({ ...s, loggedIn: false })); router.replace('/login'); }} />
        <Btn small kind="danger" label="Apagar todos os dados" onPress={() => confirm('Apagar tudo?', 'Não há como desfazer.', () => {
          state.body.forEach(b => b.photoUri && deletePhoto(b.photoUri));
          SecureStore.deleteItemAsync('reprift-ai-key').catch(() => {});
          set(emptyState()); router.replace('/cadastro');
        })} />
      </Panel>
    </Screen>
  );
}
