export type Sex = 'm' | 'f';
export type FaceShape = 'oval' | 'redondo' | 'quadrado' | 'fino';
export type HairStyle = 'espetado' | 'curto' | 'lateral' | 'raspado' | 'topete' | 'ondulado' | 'cacheado' | 'crespo' | 'comprido' | 'rabo' | 'coque' | 'moicano';
export type BeardStyle = 'nenhuma' | 'porfazer' | 'bigode' | 'cavanhaque' | 'curta' | 'cheia';
export type TopKind = 'nenhuma' | 'regata' | 'camiseta' | 'moletom' | 'jaqueta' | 'top';
export type BottomKind = 'shorts' | 'calca' | 'legging';
export type CapKind = 'nenhum' | 'bone' | 'gorro';
export type AccessoryKind = 'nenhum' | 'fone' | 'faixa' | 'bandana' | 'oculos' | 'munhequeira' | 'relogio' | 'corrente' | 'cinto' | 'luvas' | 'toalha' | 'garrafa' | 'mochila';
export type Pattern = 'liso' | 'listras' | 'faixa' | 'emblema';

export interface Garment<K extends string> { kind: K; color: string; accent: string; pattern?: Pattern }

export interface Appearance {
  sex: Sex;
  skin: number;
  face: FaceShape;
  eyes: string;
  hair: HairStyle;
  hairColor: string;
  beard: BeardStyle;
  beardColor?: string;
  top: Garment<TopKind>;
  bottom: Garment<BottomKind>;
  shoes: { color: string; accent: string };
  cap: Garment<CapKind>;
  accessory: Garment<AccessoryKind>;
}

/** [luz, base, sombra] — os oito tons da imagem de referência. */
export const SKIN_TONES: [string, string, string][] = [
  ['#ffdcb8', '#f7bd8c', '#d18a5e'],
  ['#fbcb9c', '#eeab73', '#c4794a'],
  ['#f2b784', '#e2985f', '#b4693c'],
  ['#dfa070', '#c98050', '#9b5731'],
  ['#c28660', '#aa6c47', '#80482c'],
  ['#a26a4a', '#8a5236', '#623521'],
  ['#80503a', '#6a3d2a', '#492618'],
  ['#62402f', '#4f2f21', '#351b12'],
];
export const HAIR_COLORS = ['#2a1d24', '#5a2f1c', '#8f4a24', '#e0a24c', '#b5402a', '#9aa0aa', '#e9e6f0', '#7b3fe4', '#1f9bd8', '#e0559a'];
export const EYE_COLORS: Record<string, string> = {
  Castanhos: '#7a3d1c', Pretos: '#241c28', Azuis: '#2672e8', Verdes: '#3f9a35',
  Mel: '#d68a17', Cinzas: '#9a93a8', Violeta: '#8a4fe0',
};

export const FACE_LABELS: Record<FaceShape, string> = { oval: 'Oval', redondo: 'Redondo', quadrado: 'Quadrado', fino: 'Fino' };
export const HAIR_LABELS: Record<HairStyle, string> = {
  espetado: 'Espetado', curto: 'Curto', lateral: 'Repartido', raspado: 'Raspado', topete: 'Topete', ondulado: 'Ondulado',
  cacheado: 'Cacheado', crespo: 'Crespo', comprido: 'Comprido', rabo: 'Rabo de cavalo', coque: 'Coque', moicano: 'Moicano',
};
export const BEARD_LABELS: Record<BeardStyle, string> = {
  nenhuma: 'Sem barba', porfazer: 'Por fazer', bigode: 'Bigode', cavanhaque: 'Cavanhaque', curta: 'Curta', cheia: 'Cheia',
};

export function defaultAppearance(sex: Sex = 'm'): Appearance {
  return {
    sex, skin: 1, face: sex === 'm' ? 'quadrado' : 'oval', eyes: '#7a3d1c',
    hair: sex === 'm' ? 'espetado' : 'rabo', hairColor: sex === 'm' ? '#2a1d24' : '#5a2f1c', beard: 'nenhuma',
    top: { kind: sex === 'm' ? 'nenhuma' : 'top', color: '#2b2633', accent: '#c48cff' },
    bottom: { kind: 'shorts', color: '#2b2633', accent: '#8a4fe0' },
    shoes: { color: '#e8e6f0', accent: '#8a4fe0' },
    cap: { kind: 'nenhum', color: '#2b2633', accent: '#c48cff' },
    accessory: { kind: 'nenhum', color: '#b02a3a', accent: '#e9e6f0' },
  };
}
