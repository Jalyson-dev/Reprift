import { Appearance, defaultAppearance, Sex, HairStyle, BeardStyle, TopKind, Pattern, AccessoryKind } from '../sprite/appearance';

export type Category = 'Camisetas' | 'Regatas' | 'Shorts' | 'Calças' | 'Tênis' | 'Bonés' | 'Cabelos' | 'Barbas' | 'Acessórios' | 'Moletons' | 'Jaquetas';
export const CATEGORIES: Category[] = ['Camisetas', 'Regatas', 'Shorts', 'Calças', 'Tênis', 'Bonés', 'Cabelos', 'Barbas', 'Acessórios', 'Moletons', 'Jaquetas'];
export type Rarity = 'Comum' | 'Incomum' | 'Raro' | 'Épico' | 'Lendário';
export const RARITY_COLOR: Record<Rarity, string> = { Comum: '#a7a2b8', Incomum: '#53c97a', Raro: '#4aa3ff', Épico: '#c07bff', Lendário: '#ffb43b' };

type Slot = 'top' | 'bottom' | 'shoes' | 'cap' | 'accessory' | 'hair' | 'beard';
export interface Item { id: string; name: string; category: Category; rarity: Rarity; price: number; minLevel: number; slot: Slot; patch: Partial<Appearance> }

const BASE: Record<Rarity, [number, number]> = { Comum: [40, 1], Incomum: [90, 3], Raro: [180, 8], Épico: [350, 15], Lendário: [700, 25] };
const make = (id: string, name: string, category: Category, rarity: Rarity, slot: Slot, patch: Partial<Appearance>, price?: number): Item =>
  ({ id, name, category, rarity, slot, patch, price: price ?? BASE[rarity][0], minLevel: price === 0 ? 1 : BASE[rarity][1] });

const top = (kind: TopKind, color: string, accent = '#c48cff', pattern?: Pattern) => ({ top: { kind, color, accent, pattern } });
const bottom = (kind: 'shorts' | 'calca' | 'legging', color: string, accent = '#8a4fe0', pattern?: Pattern) => ({ bottom: { kind, color, accent, pattern } });
const shoes = (color: string, accent: string) => ({ shoes: { color, accent } });
const cap = (kind: 'bone' | 'gorro', color: string, accent: string) => ({ cap: { kind, color, accent } });
const acc = (kind: AccessoryKind, color: string, accent = '#e9e6f0') => ({ accessory: { kind, color, accent } });
const hair = (h: HairStyle, hairColor: string) => ({ hair: h, hairColor });
const beard = (b: BeardStyle, beardColor: string) => ({ beard: b, beardColor });

export const ITEMS: Item[] = [
  make('cam-preta', 'Camiseta Preta', 'Camisetas', 'Comum', 'top', top('camiseta', '#2b2633'), 0),
  make('cam-vermelha', 'Camiseta Brasa', 'Camisetas', 'Comum', 'top', top('camiseta', '#c02f3a', '#ffffff', 'emblema')),
  make('cam-azul', 'Camiseta Maré', 'Camisetas', 'Comum', 'top', top('camiseta', '#27408a', '#ffffff', 'emblema')),
  make('cam-oliva', 'Camiseta Selva', 'Camisetas', 'Incomum', 'top', top('camiseta', '#6b7134', '#e9e6f0', 'emblema')),
  make('cam-leoes', 'Uniforme Leões do Rift', 'Camisetas', 'Raro', 'top', top('camiseta', '#e0a21c', '#2b2633', 'listras')),
  make('cam-titas', 'Uniforme Titãs Neon', 'Camisetas', 'Épico', 'top', top('camiseta', '#4b1d8f', '#4dfcff', 'faixa')),
  make('reg-preta', 'Regata Preta', 'Regatas', 'Comum', 'top', top('regata', '#2b2633'), 0),
  make('reg-branca', 'Regata Branca', 'Regatas', 'Comum', 'top', top('regata', '#e9e6f0', '#8a4fe0', 'emblema')),
  make('reg-azul', 'Regata Índigo', 'Regatas', 'Incomum', 'top', top('regata', '#27408a', '#ffffff', 'emblema')),
  make('reg-listras', 'Regata Tripla Fenda', 'Regatas', 'Raro', 'top', top('regata', '#17121f', '#e9e6f0', 'listras')),
  make('reg-ouro', 'Regata Campeão', 'Regatas', 'Lendário', 'top', top('regata', '#c8961e', '#fff2b0', 'faixa')),
  make('top-preto', 'Top Preto', 'Regatas', 'Comum', 'top', top('top', '#2b2633'), 0),
  make('top-roxo', 'Top Neon', 'Regatas', 'Incomum', 'top', top('top', '#7b3fe4', '#e9e6f0')),
  make('sho-preto', 'Shorts Preto', 'Shorts', 'Comum', 'bottom', bottom('shorts', '#2b2633'), 0),
  make('sho-cinza', 'Shorts Cinza', 'Shorts', 'Comum', 'bottom', bottom('shorts', '#8f8a9e')),
  make('sho-branco', 'Shorts Branco', 'Shorts', 'Incomum', 'bottom', bottom('shorts', '#dedbe8', '#8a4fe0', 'listras')),
  make('sho-vermelho', 'Shorts Brasa', 'Shorts', 'Incomum', 'bottom', bottom('shorts', '#b02a3a', '#ffffff', 'listras')),
  make('sho-neon', 'Shorts Fenda Neon', 'Shorts', 'Épico', 'bottom', bottom('shorts', '#3b1670', '#4dfcff', 'listras')),
  make('cal-preta', 'Calça Preta', 'Calças', 'Comum', 'bottom', bottom('calca', '#2b2633')),
  make('cal-cinza', 'Calça Cinza', 'Calças', 'Incomum', 'bottom', bottom('calca', '#8f8a9e', '#2b2633', 'listras')),
  make('cal-marinho', 'Calça Marinho', 'Calças', 'Incomum', 'bottom', bottom('calca', '#232f5c', '#ffffff', 'listras')),
  make('leg-preta', 'Legging Preta', 'Calças', 'Comum', 'bottom', bottom('legging', '#2b2633'), 0),
  make('leg-roxa', 'Legging Aurora', 'Calças', 'Raro', 'bottom', bottom('legging', '#4b1d8f', '#ff8ad8', 'listras')),
  make('ten-branco', 'Tênis Branco', 'Tênis', 'Comum', 'shoes', shoes('#e8e6f0', '#8a4fe0'), 0),
  make('ten-preto', 'Tênis Sombra', 'Tênis', 'Comum', 'shoes', shoes('#2b2633', '#e9e6f0')),
  make('ten-vermelho', 'Tênis Brasa', 'Tênis', 'Incomum', 'shoes', shoes('#c02f3a', '#ffffff')),
  make('ten-azul', 'Tênis Raio Azul', 'Tênis', 'Raro', 'shoes', shoes('#2453c9', '#ffe36b')),
  make('ten-ouro', 'Tênis Lendário', 'Tênis', 'Lendário', 'shoes', shoes('#e0b02c', '#ffffff')),
  make('bon-preto', 'Boné Rift', 'Bonés', 'Comum', 'cap', cap('bone', '#2b2633', '#c48cff')),
  make('bon-branco', 'Boné Branco', 'Bonés', 'Incomum', 'cap', cap('bone', '#e9e6f0', '#2b2633')),
  make('bon-vinho', 'Boné Vinho', 'Bonés', 'Incomum', 'cap', cap('bone', '#7d2234', '#ffffff')),
  make('gor-roxo', 'Gorro Arcano', 'Bonés', 'Raro', 'cap', cap('gorro', '#4b1d8f', '#c48cff')),
  make('cab-moicano', 'Moicano Guerreiro', 'Cabelos', 'Raro', 'hair', hair('moicano', '#b5402a')),
  make('cab-loiro', 'Espetado Dourado', 'Cabelos', 'Épico', 'hair', hair('espetado', '#f2c14e')),
  make('cab-neon', 'Espetado Violeta', 'Cabelos', 'Épico', 'hair', hair('espetado', '#8b3ff0')),
  make('cab-gelo', 'Longo Glacial', 'Cabelos', 'Lendário', 'hair', hair('comprido', '#bfe9ff')),
  make('bar-grisalha', 'Barba do Mestre', 'Barbas', 'Raro', 'beard', beard('cheia', '#c9c6d6')),
  make('bar-ruiva', 'Barba Viking', 'Barbas', 'Raro', 'beard', beard('cheia', '#b5482a')),
  make('bar-neon', 'Cavanhaque Arcano', 'Barbas', 'Épico', 'beard', beard('cavanhaque', '#8b3ff0')),
  make('ace-faixa', 'Faixa Vermelha', 'Acessórios', 'Comum', 'accessory', acc('faixa', '#b02a3a')),
  make('ace-bandana', 'Bandana Preta', 'Acessórios', 'Comum', 'accessory', acc('bandana', '#2b2633')),
  make('ace-toalha', 'Toalha de Treino', 'Acessórios', 'Comum', 'accessory', acc('toalha', '#e9e6f0')),
  make('ace-garrafa', 'Garrafa', 'Acessórios', 'Comum', 'accessory', acc('garrafa', '#4a4458', '#c48cff')),
  make('ace-munhequeira', 'Munhequeiras', 'Acessórios', 'Incomum', 'accessory', acc('munhequeira', '#b02a3a')),
  make('ace-relogio', 'Relógio', 'Acessórios', 'Incomum', 'accessory', acc('relogio', '#2b2633', '#4dfcff')),
  make('ace-luvas', 'Luvas de Treino', 'Acessórios', 'Incomum', 'accessory', acc('luvas', '#2b2633')),
  make('ace-oculos', 'Óculos Escuros', 'Acessórios', 'Raro', 'accessory', acc('oculos', '#17121f')),
  make('ace-fone', 'Fone Arcano', 'Acessórios', 'Raro', 'accessory', acc('fone', '#4a4458')),
  make('ace-mochila', 'Mochila', 'Acessórios', 'Raro', 'accessory', acc('mochila', '#3a3348', '#c48cff')),
  make('ace-cinto', 'Cinturão de Força', 'Acessórios', 'Épico', 'accessory', acc('cinto', '#5a3620')),
  make('ace-corrente', 'Corrente do Campeão', 'Acessórios', 'Lendário', 'accessory', acc('corrente', '#e0b02c')),
  make('mol-preto', 'Moletom Preto', 'Moletons', 'Incomum', 'top', top('moletom', '#2b2633', '#e9e6f0', 'emblema')),
  make('mol-cinza', 'Moletom Cinza', 'Moletons', 'Incomum', 'top', top('moletom', '#8f8a9e', '#ffffff', 'emblema')),
  make('mol-vermelho', 'Moletom Brasa', 'Moletons', 'Raro', 'top', top('moletom', '#b02a3a', '#ffffff', 'emblema')),
  make('mol-roxo', 'Moletom do Arquimago', 'Moletons', 'Épico', 'top', top('moletom', '#4b1d8f', '#4dfcff', 'emblema')),
  make('jaq-preta', 'Jaqueta Preta', 'Jaquetas', 'Raro', 'top', top('jaqueta', '#221e2c', '#e9e6f0', 'emblema')),
  make('jaq-marinho', 'Jaqueta Marinho', 'Jaquetas', 'Raro', 'top', top('jaqueta', '#27408a', '#ffffff', 'emblema')),
  make('jaq-oliva', 'Jaqueta Selva', 'Jaquetas', 'Épico', 'top', top('jaqueta', '#59602c', '#e9e6f0', 'emblema')),
  make('jaq-lenda', 'Jaqueta da Lenda', 'Jaquetas', 'Lendário', 'top', top('jaqueta', '#2a1045', '#ffb43b', 'faixa')),
];

export const findItem = (id: string) => ITEMS.find(i => i.id === id);
export const isOwned = (item: Item, owned: string[]) => item.price === 0 || owned.includes(item.id);
export const applyItem = (a: Appearance, item: Item): Appearance => ({ ...a, ...item.patch });
export const isEquipped = (a: Appearance, item: Item) =>
  Object.entries(item.patch).every(([k, v]) => JSON.stringify(a[k as keyof Appearance]) === JSON.stringify(v));

/** Desequipar devolve só aquele espaço ao padrão; os demais não mudam. */
export function unequip(a: Appearance, item: Item): Appearance {
  const d = defaultAppearance(a.sex as Sex);
  if (item.slot === 'hair') return { ...a, hair: d.hair, hairColor: d.hairColor };
  if (item.slot === 'beard') return { ...a, beard: 'nenhuma', beardColor: undefined };
  return { ...a, [item.slot]: d[item.slot] };
}

export function buyError(item: Item, coins: number, level: number, owned: string[]): string | null {
  if (isOwned(item, owned)) return 'Você já tem este item.';
  if (level < item.minLevel) return `Libera no nível ${item.minLevel}.`;
  if (coins < item.price) return `Faltam ${item.price - coins} moedas.`;
  return null;
}
