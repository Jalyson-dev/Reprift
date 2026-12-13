import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../src/ui/store';
import { toggleEquip } from '../src/core/actions';
import { CATEGORIES, isEquipped, isOwned, ITEMS, RARITY_COLOR } from '../src/core/shop';
import { Still } from '../src/ui/Sprite';
import { Btn, Panel, Screen, T } from '../src/ui/components';
import { stageForLevel } from '../src/sprite';
import { C } from '../src/ui/theme';

export default function Inventario() {
  const { state, progress, set } = useApp();
  const a = state.appearance;
  if (!a) return null;
  const owned = state.purchases.map(x => x.itemId), stage = stageForLevel(progress.level);
  const mine = ITEMS.filter(i => isOwned(i, owned) && !(a.sex === 'm' && i.patch.top?.kind === 'top') && !(a.sex === 'f' && i.patch.top?.kind === 'regata'));
  const locked = ITEMS.length - ITEMS.filter(i => isOwned(i, owned)).length;
  return (
    <Screen title="Inventário">
      <View style={{ alignItems: 'center' }}><Still appearance={a} stage={stage} size={192} /></View>
      <T s={12} c={C.dim} center>{mine.length} itens seus · {locked} a desbloquear na loja</T>
      {CATEGORIES.map(cat => {
        const list = mine.filter(i => i.category === cat);
        if (!list.length) return null;
        return (
          <Panel key={cat} title={cat}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {list.map(i => (
                <View key={i.id} style={{ width: 130, alignItems: 'center', borderWidth: 2, borderRadius: 8, padding: 4, gap: 4, borderColor: isEquipped(a, i) ? C.neon : C.borderDim }}>
                  <Still appearance={{ ...a, ...i.patch }} stage={stage} size={96} />
                  <T s={10} center c={RARITY_COLOR[i.rarity]}>{i.name}</T>
                  <Btn small label={isEquipped(a, i) ? 'Desequipar' : 'Equipar'} onPress={() => { const r = toggleEquip(state, i.id); if (!r.error) set(r.state); }} />
                </View>
              ))}
            </View>
          </Panel>
        );
      })}
      <Btn kind="ghost" label="Ir à loja" onPress={() => router.dismissTo('/loja')} />
    </Screen>
  );
}
