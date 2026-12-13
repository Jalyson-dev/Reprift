// Gera os spritesheets PNG (fundo transparente, quadros de 96x96): npm run sprites
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { Canvas } from './png';
import { ANIM_INFO, AnimName, Appearance, defaultAppearance, drawParts, poseFor, renderFrame, SIZE, STAGE_NAMES, HAIR_LABELS, BEARD_LABELS, HairStyle, BeardStyle } from '../src/sprite';
import { layerGroups } from '../src/sprite/layers';
import { applyItem, ITEMS } from '../src/core/shop';

const root = process.argv[2] ?? 'assets/sprites';
rmSync(root, { recursive: true, force: true });
const anims = Object.keys(ANIM_INFO) as AnimName[];
const cols = Math.max(...anims.map(a => ANIM_INFO[a].frames));

for (const sex of ['m', 'f'] as const) for (let stage = 0; stage < 8; stage++) {
  const dir = `${root}/${sex === 'm' ? 'masculino' : 'feminino'}/estagio-${stage + 1}`;
  mkdirSync(`${dir}/camadas`, { recursive: true });
  const full = new Canvas(cols * SIZE, anims.length * SIZE);
  const sheets = new Map<string, Canvas>();
  anims.forEach((anim, row) => {
    for (let f = 0; f < ANIM_INFO[anim].frames; f++) {
      full.grid(renderFrame(defaultAppearance(sex), stage, anim, f), SIZE, f * SIZE, row * SIZE);
      for (const [name, grid] of layerGroups(drawParts(defaultAppearance(sex), stage, poseFor(anim, f)))) {
        if (!sheets.has(name)) sheets.set(name, new Canvas(cols * SIZE, anims.length * SIZE));
        sheets.get(name)!.grid(grid, SIZE, f * SIZE, row * SIZE);
      }
    }
  });
  full.save(`${dir}/completo.png`);
  for (const [name, sheet] of sheets) sheet.save(`${dir}/camadas/${name}.png`);
}

/** Folha com uma variação por coluna (parado), para cada categoria de personalização. */
function variations(name: string, list: Appearance[]) {
  const c = new Canvas(8 * SIZE, Math.ceil(list.length / 8) * SIZE);
  list.forEach((a, i) => c.grid(renderFrame(a, 3, 'parado', 0), SIZE, (i % 8) * SIZE, Math.floor(i / 8) * SIZE));
  mkdirSync(`${root}/pecas`, { recursive: true });
  c.save(`${root}/pecas/${name}.png`);
}
const m = defaultAppearance('m');
variations('cabelos', (Object.keys(HAIR_LABELS) as HairStyle[]).map(hair => ({ ...m, hair })));
variations('barbas', (Object.keys(BEARD_LABELS) as BeardStyle[]).map(beard => ({ ...m, beard })));
variations('loja', ITEMS.map(i => applyItem(i.patch.top?.kind === 'top' || i.patch.bottom?.kind === 'legging' ? defaultAppearance('f') : m, i)));

writeFileSync(`${root}/manifesto.json`, JSON.stringify({
  quadro: [SIZE, SIZE], colunas: cols, estagios: STAGE_NAMES,
  linhas: anims.map((a, row) => ({ linha: row, animacao: a, ...ANIM_INFO[a] })),
  camadas: 'Empilhe os PNG de camadas/ em ordem de nome (o número é a ordem z).',
  observacao: 'O app desenha os personagens em tempo real a partir de src/sprite; estes PNG são a mesma arte exportada.',
}, null, 2));
console.log('Sprites exportados em', root);
