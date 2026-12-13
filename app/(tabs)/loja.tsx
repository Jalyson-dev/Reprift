import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useApp } from '../../src/ui/store';
import { buy, toggleEquip } from '../../src/core/actions';
import { applyItem, buyError, CATEGORIES, Category, isEquipped, isOwned, Item, ITEMS, RARITY_COLOR } from '../../src/core/shop';
import { Icon, Still } from '../../src/ui/Sprite';
import { Btn, Chips, confirm, Panel, Row, Screen, T } from '../../src/ui/components';
import { C } from '../../src/ui/theme';
import { stageForLevel } from '../../src/sprite';

export default function Loja() {
  const { state, progress: p, today, set } = useApp();
  const [cat, setCat] = useState<Category>('Camisetas');
  const [trying, setTrying] = useState<Item | null>(null);
  const [message, setMessage] = useState('');
  const a = state.appearance;
  if (!a) return null;
  const stage = stageForLevel(p.level), owned = state.purchases.map(x => x.itemId);
  const preview = trying ? applyItem(a, trying) : a;
  const list = ITEMS.filter(i => i.category === cat && !(a.sex === 'm' && i.patch.top?.kind === 'top') && !(a.sex === 'f' && i.patch.top?.kind === 'regata'));

  const act = (r: ReturnType<typeof buy>, ok: string) => { setMessage(r.error ?? ok); if (!r.error) set(r.state); };

  return (
    <Screen back={false} title="Loja">
      <Row><T b style={{ flex: 1 }}>Nível {p.level}</T><Icon name="moeda" size={20} color={C.gold} /><T b c={C.gold}>{p.coins}</T></Row>
      <Panel color={trying ? C.gold : undefined}>
        <View style={{ alignItems: 'center' }}><Still appearance={preview} stage={stage} size={192} expr={trying ? 'feliz' : 'normal'} /></View>
        <T s={12} c={C.dim} center>{trying ? `Experimentando: ${trying.name}` : 'Toque em "Experimentar" para provar.'}</T>
        {trying && <Btn small kind="ghost" label="Tirar prova" onPress={() => setTrying(null)} />}
        {message ? <T s={12} c={C.gold} center>{message}</T> : null}
      </Panel>
      <Btn small kind="ghost" label="Meu inventário" onPress={() => router.push('/inventario')} />
      <Chips options={CATEGORIES} value={cat} onChange={c => { setCat(c); setTrying(null); setMessage(''); }} />
      {list.map(item => {
        const mine = isOwned(item, owned), on = isEquipped(a, item);
        const why = mine ? null : buyError(item, p.coins, p.level, owned);
        return (
          <Panel key={item.id} color={RARITY_COLOR[item.rarity]}>
            <Row>
              <Still appearance={applyItem(a, item)} stage={stage} size={96} />
              <View style={{ flex: 1, gap: 4 }}>
                <T b s={13}>{item.name}</T>
                <T s={11} c={RARITY_COLOR[item.rarity]}>{item.rarity}</T>
                <T s={11} c={mine ? C.green : C.gold}>{mine ? (on ? 'Equipado' : 'No inventário') : `${item.price} moedas · nível ${item.minLevel}`}</T>
                {why && <T s={10} c={C.dim}>{why}</T>}
              </View>
            </Row>
            <Row>
              <Btn small kind="ghost" label="Experimentar" onPress={() => setTrying(item)} />
              {mine ? <Btn small label={on ? 'Desequipar' : 'Equipar'} onPress={() => act(toggleEquip(state, item.id), on ? 'Item retirado.' : 'Item equipado!')} />
                : <Btn small label="Comprar" disabled={!!why} onPress={() => confirm('Comprar item?', `${item.name} por ${item.price} moedas.`, () => act(buy(state, item.id, today), `${item.name} é seu!`))} />}
            </Row>
          </Panel>
        );
      })}
    </Screen>
  );
}
