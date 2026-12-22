# gc-tracker

## Entrega obrigatória para todos os agentes

Sempre que o usuário pedir para **finalizar ou enviar uma tarefa**, execute automaticamente o fluxo completo abaixo, sem pedir nova confirmação para cada etapa.

1. Confira `git status -sb` e o diff. Crie a branch com `git switch -c feat/descricao-curta` ou renomeie a branch de trabalho com `git branch -m feat/descricao-curta`. Se ela já seguir o padrão e corresponder à tarefa, reutilize-a. Preserve a `main`.
2. Substitua `descricao-curta` por uma descrição breve em inglês, em minúsculas, com palavras separadas por hífens. Use `feat/` em **todas** as entregas, inclusive correções e documentação. Exemplos reais do histórico incluem `feat/ultra-compact-gcb3` e `feat/compare-and-account-overview`.
3. Valide as mudanças. Para alterações de código, rode `npm test` e `npm run build`. Revise e adicione ao stage apenas as mudanças da tarefa. Faça o commit com uma mensagem descritiva seguindo o histórico, como `feat: add build comparison`.
4. Execute `git push -u origin HEAD`.
5. Abra automaticamente um Pull Request no GitHub em `kyubruno1/gc-tracker`, da branch enviada para `main`, usando a integração do GitHub ou `gh pr create --base main`. Inclua o resumo e as validações. Se já houver um PR aberto para a tarefa, atualize-o e evite duplicatas.
6. Confirme a publicação e informe ao usuário a branch, o hash do commit, o link do PR e o resultado das validações. Se algum bloqueio persistir, informe a etapa pendente e o motivo. O fluxo termina com o PR aberto. Só faça merge mediante pedido explícito.

## Estado do projeto após o PR #84

O Grand Chase Tracker é um aplicativo web para acompanhar o progresso da conta e planejar builds de 25 personagens de Grand Chase. Usa React 19, Vite e Tailwind CSS 4.

- **Conta e progressão** — resumo, ranking, coleções, atividades semanais com reset, Vazio, marcos de progresso, brincos, runas, Chase e Despertar.
- **Builds** — dois perfis por personagem, equipamentos, cartas, títulos, visuais SR das temporadas 2 a 11, combinações predefinidas, simulador, detalhamento do Ataque Total, comparação lado a lado e planejamento de upgrades.
- **Dados** — salvamento automático em `localStorage`, backup e restauração em JSON e sincronização opcional via JSONBin.io.
- **Compartilhamento** — `src/utils/buildShare.js` gera códigos compactos GCB3 e importa GCB1, GCB2 e GCB3. Ao alterar catálogos, confira se os índices usados pelo GCB3 continuam interpretando corretamente códigos antigos.

## Próximos passos

As pendências do aplicativo estão em `TODO_GROUPS` de `src/tabs/SettingsTab.jsx` e nos comentários de `src/constants/equipmentCatalog.js`.

- Validar com capturas oficiais os atributos da cota, das calças e dos sapatos dos Guardiões Dimensionais, dos brincos da Dimensão Enfraquecida (Raro) e de Harkyon e do piercing da Dimensão Enfraquecida.
- Completar os anéis pendentes e conferir as propriedades extras do conjunto Outro Mundo da Ordem.
- Ampliar os visuais para a temporada 1 e as temporadas 12 em diante. Catalogar colares e tornozeleiras visuais. Imagens individuais de mascotes são uma ideia futura.

Como manutenção sugerida, atualizar o README para GCB3 e adicionar a `src/utils/__tests__/buildShare.test.js` um teste de importação de um código GCB2 legado.

## Desenvolvimento local

Use Node.js 24 para acompanhar o ambiente de deploy. Instale com `npm ci --no-audit --no-fund`, conforme `.agents/environment.json`, e inicie com `npm run dev`. Os testes usam Vitest. A cada push na `main`, `.github/workflows/deploy.yml` compila e publica `dist/` no GitHub Pages.
