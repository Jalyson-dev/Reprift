import React, { useState } from 'react';
import { Image, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useApp } from '../src/ui/store';
import { uid } from '../src/core/actions';
import { br } from '../src/core/dates';
import { deletePhoto, photoUri, savePhoto } from '../src/ui/photos';
import type { BodyEntry } from '../src/core/types';
import { Morph, Still, Anim } from '../src/ui/Sprite';
import { Btn, confirm, Field, Panel, Row, Screen, T } from '../src/ui/components';
import { C } from '../src/ui/theme';
import { stageForLevel, stageName, STAGE_LEVELS } from '../src/sprite';

const FIELDS = [['weightKg', 'Peso kg', 30, 400], ['chestCm', 'Peito cm', 40, 250], ['waistCm', 'Cintura cm', 40, 250], ['armCm', 'Braço cm', 10, 90], ['thighCm', 'Coxa cm', 20, 120]] as const;

export default function Evolucao() {
  const { state, progress: p, today, update } = useApp();
  const [form, setForm] = useState<Record<string, string>>({});
  const [photo, setPhoto] = useState<string | undefined>();
  const [error, setError] = useState('');
  const [replay, setReplay] = useState<{ stage: number; n: number } | null>(null);
  const a = state.appearance;
  if (!a) return null;
  const stage = stageForLevel(p.level);

  const addPhoto = async () => {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      if (!r.canceled) setPhoto(await savePhoto(r.assets[0].uri, uid()));
    } catch (e) { setError(`Não consegui abrir a foto: ${String(e)}`); }
  };
  const save = () => {
    const entry: BodyEntry = { id: uid(), date: today, photoUri: photo };
    for (const [key, label, min, max] of FIELDS) {
      if (!form[key]?.trim()) continue;
      const v = Number(form[key].replace(',', '.'));
      if (!(v >= min && v <= max)) return setError(`${label}: use um valor entre ${min} e ${max}.`);
      entry[key] = v;
    }
    if (!photo && Object.keys(entry).filter(k => entry[k as keyof BodyEntry] !== undefined).length <= 2) return setError('Preencha ao menos uma medida ou escolha uma foto.');
    update(s => ({ ...s, body: [...s.body, entry] }));
    setForm({}); setPhoto(undefined); setError('');
  };

  return (
    <Screen title="Evolução física">
      <Panel title={`Corpo atual: ${stageName(a.sex, stage)}`} color={C.neon}>
        <View style={{ alignItems: 'center' }}>
          {replay ? <Morph key={replay.n} appearance={a} from={0} to={replay.stage} size={288} reduce={state.settings.reduceMotion} />
            : <Anim appearance={a} stage={stage} anim="forca" size={288} />}
        </View>
        <Btn small label="Prever a evolução até o máximo" onPress={() => setReplay({ stage: 7, n: (replay?.n ?? 0) + 1 })} />
        {replay && <Btn small kind="ghost" label="Voltar ao meu corpo" onPress={() => setReplay(null)} />}
      </Panel>
      <Panel title="Os 8 estágios">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {STAGE_LEVELS.map((lv, i) => (
            <View key={lv} style={{ width: 100, alignItems: 'center', borderWidth: 2, borderRadius: 8, padding: 2, borderColor: i === stage ? C.neon : C.borderDim, opacity: i > stage ? 0.55 : 1 }}>
              <Still appearance={a} stage={i} size={96} />
              <T s={10} center>{stageName(a.sex, i)}</T><T s={9} c={C.dim}>{i > stage ? '🔒 ' : ''}nível {lv}</T>
            </View>
          ))}
        </View>
        <T s={11} c={C.dim}>O personagem é uma representação de jogo, não uma medição do seu corpo.</T>
      </Panel>
      <Panel title="Minhas medidas (privado)">
        <Row style={{ flexWrap: 'wrap' }}>{FIELDS.map(([k, label]) => <Field key={k} label={label} keyboardType="decimal-pad" value={form[k] ?? ''} onChangeText={t => setForm({ ...form, [k]: t })} />)}</Row>
        {photo ? <Image source={{ uri: photoUri(photo) }} style={{ width: 120, height: 160, borderRadius: 6 }} /> : null}
        <Row><Btn small kind="ghost" label="Escolher foto (opcional)" onPress={addPhoto} /><Btn small label="Salvar medidas" onPress={save} /></Row>
        {error ? <T s={12} c={C.red}>{error}</T> : null}
        <T s={10} c={C.dim}>Fica só neste aparelho. Fotos não entram no backup.</T>
      </Panel>
      {[...state.body].reverse().map(b => (
        <Panel key={b.id} title={br(b.date)}>
          <T s={12}>{FIELDS.filter(([k]) => b[k] !== undefined).map(([k, l]) => `${l}: ${b[k]}`).join(' · ') || 'Somente foto'}</T>
          {b.photoUri ? <Image source={{ uri: photoUri(b.photoUri) }} style={{ width: 120, height: 160, borderRadius: 6 }} /> : null}
          <Btn small kind="danger" label="Excluir" onPress={() => confirm('Excluir registro?', br(b.date), () => { if (b.photoUri) deletePhoto(b.photoUri); update(s => ({ ...s, body: s.body.filter(x => x.id !== b.id) })); })} />
        </Panel>
      ))}
    </Screen>
  );
}
