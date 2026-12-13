import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Appearance, BeardStyle, BEARD_LABELS, EYE_COLORS, FACE_LABELS, FaceShape, HAIR_COLORS, HAIR_LABELS, HairStyle, SKIN_TONES, AnimName } from '../sprite';
import { applyItem, CATEGORIES, Category, isEquipped, isOwned, ITEMS, unequip } from '../core/shop';
import { useApp } from './store';
import { Anim, Still } from './Sprite';
import { Chips, Panel, Row, Swatches, T } from './components';
import { C } from './theme';

const TABS = ['Corpo', 'Cabelo', 'Olhos', 'Barba', 'Roupas'] as const;
const VIEWS: [AnimName, string][] = [['parado', 'Frente'], ['perfil', 'Lado'], ['costas', 'Costas'], ['caminhada', 'Andando']];
const FREE_HAIR: HairStyle[] = ['espetado', 'curto', 'lateral', 'raspado', 'topete', 'ondulado', 'cacheado', 'crespo', 'comprido', 'rabo', 'coque'];
const CLOTHES = CATEGORIES.filter(c => c !== 'Cabelos' && c !== 'Barbas');

export function CharacterEditor({ value, onChange, creating, stage }: { value: Appearance; onChange: (a: Appearance) => void; creating?: boolean; stage: number }) {
  const { state } = useApp();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Corpo');
  const [view, setView] = useState<AnimName>('parado');
  const [cat, setCat] = useState<Category>('Camisetas');
  const owned = state.purchases.map(p => p.itemId);
  const patch = (p: Partial<Appearance>) => onChange({ ...value, ...p });
  const items = ITEMS.filter(i => i.category === cat && isOwned(i, owned) && !(value.sex === 'm' && i.patch.top?.kind === 'top') && !(value.sex === 'f' && i.patch.top?.kind === 'regata'));
  const special = ITEMS.filter(i => (i.slot === 'hair' || i.slot === 'beard') && owned.includes(i.id) && i.category === (tab === 'Barba' ? 'Barbas' : 'Cabelos'));
  const thumb = (a: Appearance, label: string, on: boolean, press: () => void) => (
    <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={press}
      style={{ width: 100, alignItems: 'center', borderWidth: 2, borderColor: on ? C.neon : C.borderDim, backgroundColor: on ? C.purple : C.panel2, borderRadius: 8, padding: 3 }}>
      <Still appearance={a} stage={stage} size={96} />
      <T s={10} center>{label}</T>
    </Pressable>
  );
  const wrap = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };

  return (
    <View style={{ gap: 12 }}>
      <Panel>
        <View style={{ alignItems: 'center' }}><Anim appearance={value} stage={stage} anim={view} size={288} /></View>
        <Chips options={VIEWS.map(v => v[0])} labels={Object.fromEntries(VIEWS)} value={view} onChange={setView} />
      </Panel>
      <Chips options={TABS} value={tab} onChange={setTab} />

      {tab === 'Corpo' && (
        <Panel title="Corpo e rosto">
          {creating && <Chips options={['m', 'f'] as const} labels={{ m: 'Masculino', f: 'Feminino' }} value={value.sex}
            onChange={sex => patch({ sex, hair: sex === 'm' ? 'espetado' : 'rabo', beard: 'nenhuma', top: { ...value.top, kind: sex === 'm' ? 'nenhuma' : 'top' } })} />}
          <T s={12} c={C.dim}>Tom de pele</T>
          <Swatches colors={SKIN_TONES.map(s => s[1])} value={SKIN_TONES[value.skin][1]} onChange={c => patch({ skin: SKIN_TONES.findIndex(s => s[1] === c) })} />
          <T s={12} c={C.dim}>Formato do rosto</T>
          <Chips options={Object.keys(FACE_LABELS) as FaceShape[]} labels={FACE_LABELS} value={value.face} onChange={face => patch({ face })} />
        </Panel>
      )}
      {tab === 'Cabelo' && (
        <Panel title="Cabelo">
          <View style={wrap}>{FREE_HAIR.map(hair => thumb({ ...value, hair }, HAIR_LABELS[hair], value.hair === hair, () => patch({ hair })))}</View>
          <T s={12} c={C.dim}>Cor</T>
          <Swatches colors={HAIR_COLORS.slice(0, 7)} value={value.hairColor} onChange={hairColor => patch({ hairColor })} />
          {special.length > 0 && <View style={wrap}>{special.map(i => thumb(applyItem(value, i), i.name, isEquipped(value, i), () => onChange(applyItem(value, i))))}</View>}
        </Panel>
      )}
      {tab === 'Olhos' && (
        <Panel title="Olhos">
          <Swatches colors={Object.values(EYE_COLORS)} value={value.eyes} onChange={eyes => patch({ eyes })} />
          <T s={12} c={C.dim}>{Object.keys(EYE_COLORS).find(k => EYE_COLORS[k] === value.eyes)}</T>
        </Panel>
      )}
      {tab === 'Barba' && (
        <Panel title="Pelos faciais">
          <View style={wrap}>{(Object.keys(BEARD_LABELS) as BeardStyle[]).map(beard => thumb({ ...value, beard, beardColor: undefined }, BEARD_LABELS[beard], value.beard === beard && !value.beardColor, () => patch({ beard, beardColor: undefined })))}</View>
          {special.length > 0 && <View style={wrap}>{special.map(i => thumb(applyItem(value, i), i.name, isEquipped(value, i), () => onChange(applyItem(value, i))))}</View>}
        </Panel>
      )}
      {tab === 'Roupas' && (
        <Panel title={creating ? 'Roupas iniciais' : 'Do seu inventário'}>
          <Chips options={CLOTHES} value={cat} onChange={setCat} />
          <View style={wrap}>{items.map(i => thumb(applyItem(value, i), i.name, isEquipped(value, i), () => onChange(isEquipped(value, i) ? unequip(value, i) : applyItem(value, i))))}</View>
          {!items.length && <T c={C.dim}>Nada nesta categoria ainda. Visite a loja.</T>}
          <Row><T s={11} c={C.dim}>Toque no item equipado para tirar.</T></Row>
        </Panel>
      )}
    </View>
  );
}
