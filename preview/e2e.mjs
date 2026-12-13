// Percorre os fluxos clicando na simulação web, gravando num SQLite de verdade.
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { rmSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/npm-tools/node_modules/playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url));
const shots = process.argv[2] ?? path.join(here, 'dist/shots'); mkdirSync(shots, { recursive: true });
const dbPath = path.join(shots, 'e2e.db'); rmSync(dbPath, { force: true });
let db = new DatabaseSync(dbPath);

const browser = await pw.chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.exposeFunction('__sql', (op, q, p) => op === 'exec' ? void db.exec(q) : op === 'run' ? void db.prepare(q).run(...p) : db.prepare(q).all(...p).map(r => ({ ...r })));
const url = pathToFileURL(path.join(here, 'dist/index.html')).href;
await page.goto(url);

const click = name => page.getByRole('button', { name, exact: true }).first().click();
const tab = name => page.getByRole('tab', { name, exact: true }).click();
const fill = (label, v) => page.getByLabel(label, { exact: true }).first().fill(v);
const see = t => page.getByText(t).first().waitFor({ timeout: 6000 });
const shot = n => page.screenshot({ path: path.join(shots, n + '.png') });
const route = r => page.waitForSelector(`[data-route="${r}"]`, { timeout: 6000 });
const step = s => console.log('✔', s);

await shot('01-splash');
await route('/cadastro');
await click('Começar aventura'); await see('Informe seu nome.');
await fill('Nome', 'Teste'); await fill('E-mail', 'teste@ex.com'); await fill('Senha', 'segredo1');
await click('Começar aventura'); await route('/criar'); step('cadastro');

await shot('02-criar');
await click('Cabelo'); await click('Cacheado'); await click('Barba'); await click('Curta');
await click('Olhos'); await page.getByLabel('Cor #2672e8').click();
await click('Corpo'); await click('Feminino'); await click('Masculino'); await click('Cabelo'); await click('Espetado');
await click('Entrar no RepRift'); await route('/inicio'); step('criação do personagem');
await shot('03-inicio');
await page.getByLabel('Personagem: toque para uma pose').click();

await tab('Treino'); await click('✎  Texto livre'); await route('/texto');
await fill('Ex.: Hoje fiz peito e tríceps, 4 séries de supino reto com 15 kg de cada lado e 3 séries de tríceps corda.',
  'Hoje fiz peito e tríceps, 4 séries de supino reto com 15 kg de cada lado e 3 séries de tríceps corda. Fiz zumba e remada');
await click('Interpretar treino'); await route('/revisao');
await shot('04-revisao');
await see('Não reconhecido');
assert.ok(await page.getByRole('button', { name: /Confirme 2/ }).getAttribute('aria-disabled'), 'não salva com pendências');
await click('Está certo'); await click('Ignorar');
await click('Salvar treino'); await route('/recompensa'); await see('TREINO CONCLUÍDO!');
await page.waitForTimeout(600); await shot('05-recompensa'); step('texto livre → revisão → recompensa');
await click('Continuar'); await route('/inicio');

const count = async () => { await page.waitForTimeout(400); return db.prepare('SELECT COUNT(*) n FROM workouts').get().n; }; // espera a gravação terminar
assert.equal(await count(), 1);
assert.equal(db.prepare("SELECT sets, weight_kg, per_side, reps FROM entries WHERE exercise_id='supino-reto'").get().reps, null);

await tab('Treino'); await click('☰  Lista de exercícios'); await route('/selecionar');
await page.getByRole('checkbox', { name: 'Supino inclinado' }).click();
await click('Pernas'); await page.getByRole('checkbox', { name: 'Agachamento' }).click();
await fill('Nome do exercício', 'Elevação pélvica'); await click('Criar');
await click('Continuar (3)'); await route('/revisao');
await fill('Séries', '4'); await fill('Reps', '10'); await fill('Carga kg', '9999');
await click('Salvar treino'); await see('carga deve ficar');
await fill('Carga kg', '22,5'); await click('Salvar treino'); await route('/recompensa'); step('lista + exercício personalizado + validação');
await click('Continuar');
assert.equal(await count(), 2);

await tab('Perfil'); await click('Histórico'); await route('/historico');
await page.getByRole('button', { name: /^Treino de/ }).first().click();
await shot('06-historico');
await click('Editar'); await route('/revisao'); await fill('Reps', '12'); await click('Salvar treino'); await route('/historico'); step('editar treino');
assert.equal(await count(), 2);

await page.getByLabel('Voltar', { exact: true }).click(); await route('/perfil');
await click('Calendário'); await route('/calendario'); await shot('07-calendario'); await page.getByLabel('Voltar', { exact: true }).click();
await click('Estatísticas'); await route('/estatisticas'); await see('Recordes pessoais'.toUpperCase()); await shot('08-estatisticas'); await page.getByLabel('Voltar', { exact: true }).click();
await click('Missões'); await route('/missoes'); await shot('09-missoes'); await page.getByLabel('Voltar', { exact: true }).click();
await click('Conquistas'); await route('/conquistas'); await shot('10-conquistas'); await page.getByLabel('Voltar', { exact: true }).click();
await click('Evolução física'); await route('/evolucao'); await fill('Peso kg', '78,4'); await click('Salvar medidas'); await see('Peso kg: 78.4'); await shot('11-evolucao');
await click('Prever a evolução até o máximo'); await page.waitForTimeout(1500); await shot('12-morph'); await page.getByLabel('Voltar', { exact: true }).click();
step('calendário, estatísticas, missões, conquistas, evolução');

await click('Fichas de treino'); await route('/fichas'); await click('+ Nova ficha');
await fill('Nome da ficha', 'Treino A'); await click('+ Exercícios'); await page.getByRole('checkbox', { name: 'Crossover' }).click(); await page.getByRole('checkbox', { name: 'Peck deck' }).click(); await click('Pronto');
await fill('Séries', '3'); await click('▼ Descer'); await click('Salvar ficha'); await see('TREINO A'); await shot('13-fichas');
await click('Treinar'); await route('/revisao'); await click('Salvar treino'); await route('/recompensa'); step('fichas');
await click('Continuar');
assert.equal(await count(), 3);

await tab('Loja'); await route('/loja');
const coins = async () => (await page.waitForTimeout(400), db).prepare('SELECT COALESCE(SUM(price),0) s FROM purchases').get().s;
await click('Experimentar'); await shot('14-loja');
await page.getByRole('button', { name: 'Comprar', exact: true }).first().click(); await click('Confirmar');
await see('é seu!');
assert.equal(await coins(), 40);
await page.getByRole('button', { name: 'Equipar', exact: true }).nth(1).click(); await see('Item equipado!');
await click('Meu inventário'); await route('/inventario'); await shot('15-inventario'); step('loja: experimentar, comprar, equipar, inventário');
await page.getByLabel('Voltar', { exact: true }).click();

await tab('Personagem'); await route('/personagem'); await click('Supino'); await page.waitForTimeout(400); await shot('16-personagem');
await tab('Perfil'); await click('Configurações'); await route('/configuracoes');
await page.getByLabel('Reduzir animações').check(); await click('Exportar meus dados');
const backup = await page.evaluate(() => window.__shared);
assert.ok(JSON.parse(backup).data.workouts.length === 3); await shot('17-config');
await click('Sair'); await route('/login');

// fecha e reabre: tudo precisa voltar do banco
db.close(); db = new DatabaseSync(dbPath);
await page.reload(); await route('/login');
await fill('Senha', 'errada'); await click('Entrar'); await see('incorretos');
await fill('Senha', 'segredo1'); await click('Entrar'); await route('/inicio');
assert.equal(await count(), 3);
assert.equal(db.prepare("SELECT value FROM kv WHERE key='appearance'").get().value.includes('#2672e8'), true);
await shot('18-reaberto'); step('persistência após reabrir + login');

await tab('Perfil'); await click('Histórico'); await route('/historico');
await page.getByRole('button', { name: /^Treino de/ }).first().click(); await click('Excluir'); await click('Confirmar');
await page.waitForTimeout(400); assert.equal(await count(), 2); step('excluir treino');

await browser.close();
console.log(errors.length ? 'ERROS:\n' + errors.join('\n') : 'Sem erros no console.');
process.exit(errors.length ? 1 : 0);
