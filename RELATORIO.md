# Relatório de entrega

## Situação do IPA
**O .IPA não foi gerado.** O ambiente de desenvolvimento é Linux, sem Xcode e sem acesso para instalar pacotes. O projeto **nunca foi compilado nem executado em iOS ou com o React Native real**. A primeira compilação (README, opção A) é a verificação que falta e pode apontar ajustes.

## O que foi verificado aqui
| Item | Como |
|---|---|
| XP, anti-abuso, recordes, missões, loja, interpretador, hash, backup | 16 testes automatizados |
| Esquema SQLite: gravar, fechar, reabrir | SQLite do Node (no app é o `expo-sqlite`) |
| Camadas independentes, 8 estágios, animações | testes e inspeção visual |
| Cadastro, personagem, registro por texto e lista, edição, exclusão, fichas, loja, persistência, login | cliques automatizados numa **simulação web** do React Native |
| Tipos TypeScript | modo estrito, com **tipos substitutos** para as bibliotecas Expo |

Não testado: foto de progresso, compartilhamento do backup, cofre de chaves, chamada real à IA, desempenho e consumo de bateria no iPhone.

## Implementado
- As 21 telas e a barra Início / Treino / Personagem / Loja / Perfil.
- Personagem masculino e feminino, desenhado em camadas, com 8 estágios e transição gradual.
- 16 animações, respiração de duração variável, piscadas, gestos, toque para pose, opção de reduzir animações.
- Registro por lista (com exercícios personalizados) e por texto em português, com revisão obrigatória das dúvidas.
- XP, níveis, moedas, missões diárias/semanais/mensal, 14 conquistas, recordes, estatísticas e calendário.
- Loja com 11 categorias, 5 raridades, liberação por nível e marcas fictícias.
- Medidas, fotos opcionais, exportar e restaurar backup.

## Limitações e escolhas
- Os sprites foram redesenhados em código a partir da sua referência: seguem o estilo, mas **não são cópia pixel a pixel**, e têm menos detalhe que a imagem.
- A referência mostra 7 estágios e o documento pede 8; usei os 8, com os níveis da imagem.
- O app desenha os personagens em tempo real (vetores alinhados à grade, sem borrão); os PNG são a exportação da mesma arte.
- O interpretador local reconhece exercícios do catálogo e os personalizados. Frases muito livres podem precisar de correção na revisão.
- Cadastro e login são locais, sem recuperação de senha. O banco não é criptografado.
- Não há sincronização em nuvem; os dados usam IDs estáveis para facilitar isso depois.
- Alterar o relógio do aparelho contorna parte do anti-abuso.
- Fotos não entram no backup.

## Depende de você
- Compilar (GitHub Actions ou conta Apple Developer).
- Antes de publicar: verificar a marca "RepRift" no INPI, nas lojas e em domínios. **Não fiz essa verificação** (uma busca rápida não é consulta de marca).
- Para publicar: política de privacidade, capturas de tela e conta Apple Developer. A App Store também costuma exigir exclusão de conta no app (já há "Apagar todos os dados").
