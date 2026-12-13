import type { Exercise, Group } from './types';

// [id, nome, grupo, apelidos reconhecidos no texto livre (sem acentos, separados por |)]
const RAW: [string, string, Group, string][] = [
  ['supino-reto', 'Supino reto', 'Peito', 'supino reto|supino com barra|supino'],
  ['supino-inclinado', 'Supino inclinado', 'Peito', 'supino inclinado'],
  ['supino-declinado', 'Supino declinado', 'Peito', 'supino declinado'],
  ['crucifixo', 'Crucifixo', 'Peito', 'crucifixo|crucifixo reto'],
  ['crossover', 'Crossover', 'Peito', 'crossover|cross over|cross-over'],
  ['peck-deck', 'Peck deck', 'Peito', 'peck deck|peckdeck|pec deck|voador'],
  ['flexao', 'Flexão de braço', 'Peito', 'flexao de braco|flexao|flexoes|apoio'],
  ['puxada-frontal', 'Puxada frontal', 'Costas', 'puxada frontal|puxada na frente|puxada alta|puxada'],
  ['remada-baixa', 'Remada baixa', 'Costas', 'remada baixa|remada sentada|remada'],
  ['remada-curvada', 'Remada curvada', 'Costas', 'remada curvada'],
  ['remada-unilateral', 'Remada unilateral', 'Costas', 'remada unilateral|serrote'],
  ['pulldown', 'Pulldown', 'Costas', 'pulldown|pull down'],
  ['barra-fixa', 'Barra fixa', 'Costas', 'barra fixa'],
  ['terra', 'Levantamento terra', 'Costas', 'levantamento terra'],
  ['desenvolvimento', 'Desenvolvimento', 'Ombros', 'desenvolvimento de ombros|desenvolvimento|desenvolvimentos'],
  ['elevacao-lateral', 'Elevação lateral', 'Ombros', 'elevacao lateral|elevacoes laterais'],
  ['elevacao-frontal', 'Elevação frontal', 'Ombros', 'elevacao frontal|elevacoes frontais'],
  ['crucifixo-inverso', 'Crucifixo inverso', 'Ombros', 'crucifixo inverso|crucifixo invertido'],
  ['rosca-direta', 'Rosca direta', 'Bíceps', 'rosca direta|rosca'],
  ['rosca-alternada', 'Rosca alternada', 'Bíceps', 'rosca alternada'],
  ['rosca-martelo', 'Rosca martelo', 'Bíceps', 'rosca martelo'],
  ['rosca-concentrada', 'Rosca concentrada', 'Bíceps', 'rosca concentrada'],
  ['triceps-pulley', 'Tríceps pulley', 'Tríceps', 'triceps pulley|triceps na polia|pulley'],
  ['triceps-testa', 'Tríceps testa', 'Tríceps', 'triceps testa|testa'],
  ['triceps-frances', 'Tríceps francês', 'Tríceps', 'triceps frances'],
  ['triceps-corda', 'Tríceps corda', 'Tríceps', 'triceps corda|triceps na corda'],
  ['agachamento', 'Agachamento', 'Pernas', 'agachamento livre|agachamento|agachamentos|agachei'],
  ['leg-press', 'Leg press', 'Pernas', 'leg press|legpress|leg 45'],
  ['extensora', 'Cadeira extensora', 'Pernas', 'cadeira extensora|extensora'],
  ['flexora', 'Mesa flexora', 'Pernas', 'mesa flexora|cadeira flexora|flexora'],
  ['stiff', 'Stiff', 'Pernas', 'stiff'],
  ['afundo', 'Afundo', 'Pernas', 'afundo|afundos|avanco'],
  ['panturrilha', 'Panturrilha', 'Pernas', 'panturrilha|panturrilhas|gemeos'],
  ['abdominal', 'Abdominal tradicional', 'Abdômen', 'abdominal tradicional|abdominal|abdominais'],
  ['prancha', 'Prancha', 'Abdômen', 'prancha'],
  ['elevacao-pernas', 'Elevação de pernas', 'Abdômen', 'elevacao de pernas'],
  ['abdominal-infra', 'Abdominal infra', 'Abdômen', 'abdominal infra'],
  ['esteira', 'Esteira', 'Cardio', 'esteira'],
  ['bicicleta', 'Bicicleta', 'Cardio', 'bicicleta|bike|pedalei|spinning'],
  ['eliptico', 'Elíptico', 'Cardio', 'eliptico|transport'],
  ['corrida', 'Corrida', 'Cardio', 'corrida|corri'],
  ['caminhada', 'Caminhada', 'Cardio', 'caminhada|caminhei|andei'],
];

export const EXERCISES: Exercise[] = RAW.map(([id, name, group]) => ({ id, name, group }));
export const ALIASES: { alias: string; id: string }[] = RAW.flatMap(([id, , , a]) => a.split('|').map(alias => ({ alias, id })));
/** Apelidos ambíguos: o app assume o mais comum e pede confirmação. */
export const AMBIGUOUS = new Set(['supino', 'remada', 'rosca', 'puxada']);

export const genericEntry = (g: Group) => ({ exerciseId: `geral-${g}`, name: `${g} (exercício não informado)`, group: g });

export const findExercise = (id: string, custom: Exercise[] = []): Exercise | undefined => {
  if (id.startsWith('geral-')) { const g = id.slice(6) as Group; return { id, name: genericEntry(g).name, group: g }; }
  return EXERCISES.find(e => e.id === id) ?? custom.find(e => e.id === id);
};
