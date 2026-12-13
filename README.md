# RepRift

**Your Real Workout. Your RPG Evolution.** App de academia em estilo RPG (React Native, Expo SDK 57, TypeScript, Expo Router, SQLite). Funciona offline.

## Gerar o .IPA

### Opção A: GitHub Actions + Sideloadly (sem Mac e sem conta paga)
1. Crie um repositório no GitHub e envie **todo o conteúdo desta pasta** (inclusive `.github`). Use o GitHub Desktop: o envio pelo navegador tem limite de 100 arquivos.
2. No repositório: **Actions → "IPA sem assinatura (para sideload)" → Run workflow**.
3. Ao terminar, baixe o artefato **RepRift-ipa** e extraia `RepRift-unsigned.ipa`.
4. No Windows, instale o Sideloadly (sideloadly.io) e o iTunes. Ligue o iPhone, arraste o IPA e informe seu Apple ID.
5. No iPhone: ative **Ajustes → Privacidade e Segurança → Modo de Desenvolvedor** e confie no seu perfil em **Ajustes → Geral → VPN e Gerenciamento de Dispositivo**.

Com Apple ID gratuito a assinatura vale **7 dias**. Reinstale por cima (sem apagar o app) para manter os dados.
Em repositório privado, os minutos de macOS consomem a cota gratuita bem mais rápido que os de Linux.

Se a compilação falhar, baixe o artefato `log-de-compilacao` e me envie.

### Opção B: EAS Build (exige Apple Developer Program, pago por ano)
```bash
npm install && npx expo install --fix
npm install -g eas-cli
eas login
eas init
eas device:create                      # registra o seu iPhone
eas build -p ios --profile preview     # IPA ad hoc, instala no iPhone registrado
eas build -p ios --profile production  # para TestFlight / App Store
eas submit -p ios
```
O EAS cria certificados e perfis de provisionamento quando você entra com a conta Apple. Se `app.reprift.rpg` já estiver em uso, troque `ios.bundleIdentifier` em `app.json`.

### Opção C: em um Mac com Xcode
```bash
npm install && npx expo install --fix
npx expo prebuild -p ios
npx expo run:ios --device
```

## Desenvolver e testar
```bash
npm install && npx expo install --fix
npm start           # Expo Go ou simulador
npm test            # regras, interpretador, SQLite, sprites
npm run typecheck
npm run sprites     # regera os PNG em assets/sprites
npm run icons
node preview/build.mjs && node preview/e2e.mjs   # simulação web + fluxos clicados (precisa de esbuild, react-dom e playwright)
```

## Estrutura
| Pasta | Conteúdo |
|---|---|
| `app/` | telas (Expo Router) |
| `src/core/` | XP, missões, loja, interpretador de texto, backup, IA opcional |
| `src/sprite/` | personagem em camadas: anatomia, cabeça, poses, animações |
| `src/db/` | esquema SQLite e gravação |
| `src/ui/` | componentes e personagem animado |
| `assets/sprites/` | spritesheets exportados (ver `manifesto.json`) |
| `preview/` | simulação no navegador, só para testes |

## Regras do jogo
- **XP por treino:** 40 base, 8 por exercício, 3 por série, bônus por repetições e cardio, +5 por anotar carga (valor fixo), +15 por recorde (até 2), bônus de consistência e sequência.
- **Anti-abuso:** máximo de 250 XP de treino por dia e 2 treinos recompensados por dia; duplicados e datas futuras são recusados ou não rendem; treino lançado mais de 7 dias depois fica só no histórico.
- **Sequência:** um dia de descanso entre treinos não a quebra.
- **Estágios do corpo:** níveis 1, 5, 8, 10, 15, 20, 25 e 30. A 3 treinos por semana, o máximo leva vários meses.
- XP, moedas, recordes e conquistas são recalculados do histórico: editar ou excluir nunca duplica recompensa.
