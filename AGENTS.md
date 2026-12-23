# gc-tracker

## Entrega obrigatória para todos os agentes

Sempre que o usuário pedir para **finalizar ou enviar uma tarefa**, execute automaticamente o fluxo completo abaixo, sem pedir nova confirmação para cada etapa.

1. Confira `git status -sb` e o diff. Crie a branch com `git switch -c feat/descricao-curta` ou renomeie a branch de trabalho com `git branch -m feat/descricao-curta`. Se ela já seguir o padrão e corresponder à tarefa, reutilize-a. Preserve a `main`.
2. Substitua `descricao-curta` por uma descrição breve em inglês, em minúsculas, com palavras separadas por hífens. Use `feat/` em **todas** as entregas, inclusive correções e documentação. Exemplos reais do histórico incluem `feat/ultra-compact-gcb3` e `feat/compare-and-account-overview`.
3. Valide as mudanças. Para alterações de código, rode `npm test` e `npm run build`. Revise e adicione ao stage apenas as mudanças da tarefa. Faça o commit com uma mensagem descritiva seguindo o histórico, como `feat: add build comparison`.
4. Execute `git push -u origin HEAD`.
5. Abra automaticamente um Pull Request no GitHub em `kyubruno1/gc-tracker`, da branch enviada para `main`, usando a integração do GitHub ou `gh pr create --base main`. Inclua o resumo e as validações. Se já houver um PR aberto para a tarefa, atualize-o e evite duplicatas.
6. Confirme a publicação e informe ao usuário a branch, o hash do commit, o link do PR e o resultado das validações. Se algum bloqueio persistir, informe a etapa pendente e o motivo. O fluxo termina com o PR aberto. Só faça merge mediante pedido explícito.

## Estado do projeto

O Grand Chase Tracker é um aplicativo web para acompanhar o progresso da conta e planejar builds de 25 personagens de Grand Chase. Usa React 19, Vite e Tailwind CSS 4.

- **Conta e progressão** — resumo, ranking, coleções, atividades semanais com reset, Vazio, marcos de progresso, brincos, runas, Chase e Despertar.
- **Builds** — dois perfis por personagem, equipamentos, cartas, títulos, visuais SR das temporadas 2 a 11, combinações predefinidas, simulador, detalhamento do Ataque Total, comparação lado a lado e planejamento de upgrades.
- **Dados** — salvamento automático em `localStorage`, backup e restauração em JSON e sincronização opcional via JSONBin.io.
- **Compartilhamento** — `src/utils/buildShare.js` gera códigos compactos GCB3 e importa GCB1, GCB2 e GCB3. Ao alterar catálogos, confira se os índices usados pelo GCB3 continuam interpretando corretamente códigos antigos.

## Regras de comportamento e testes

### Equipamentos e visuais

- A prioridade BiS, o valor ancestral em lote, as cores das duas estrelas e o limite de crítico são preferências da conta em `saveData.equipmentPrefs`. A interface fica em `src/components/EquipmentPreferences.jsx`. Ao importar saves antigos, use `equipmentPreferences` de `src/constants/equipmentSystem.js` para recuperar os padrões.
- Mantenha a aplicação em lote e a estrela BiS alinhadas com `getBisProperties`. A prioridade padrão é Dano Crítico → Acerto Crítico → Ataque → Ataque Especial → Dano nas Costas → Recuperação de MP. Preencha de 1 a 5 espaços conforme a grade, pulando atributos incompatíveis. Preserve propriedades fixas, cartas e pedras.
- Dano nas Costas só entra em ancestrais. Nos acessórios do Vazio, respeite o intervalo de 0,51% a 2,5%. O lote aceita mínimo, ponto médio ou máximo (padrão). A estrela BiS compara as chaves, sem exigir valores máximos. A segunda estrela exige cinco propriedades distintas fora da combinação BiS.
- Mudar preferências atualiza os indicadores sem reescrever a build. A ficha avisa acima do limite de crítico (120% por padrão). Ao atingir o limite, o planejador evita aumentar crítico nas sugestões de cartas e de propriedades livres. Preserve a fórmula de `src/utils/totalAttack.js`.
- Visuais personalizados podem contar para a temporada escolhida. O editor de propriedades, cartas e pedras usa a imagem do item. Em `src/utils/exportCharacterCard.js`, preserve os PNGs de Status e Itens, ambos com AT, soma de Ataque + Ataque Especial e dano nas costas.

### Fragmentos do Vazio

- `src/utils/voidFragments.js` centraliza as marcações individuais e em lote. Cada marcação vale duas idas em uma única categoria. Fácil, 2F e 3F rendem respectivamente 2 inteiros + 4 pedaços, 4 + 8 e 4 + 12 por semana. A conversão opcional usa dois pedaços por inteiro e preserva sobras.
- A automação começa desligada. O modo manual permite escolhas por personagem e em lote. O automático usa o AT calculado e os limites editáveis de `VOID_AT` em `src/constants/characters.js`. Os padrões são 200k/350k/550k para Armadura e 200k/550k/800k para Acessório.
- Desmarcar deve reverter o crédito original, inclusive após conversão ou mudança de configuração. O reset limpa `voidCredits` e as marcações, preservando `voidCalc`. Teste esses fluxos em `src/utils/__tests__/voidFragments.test.js`.

### Evolução de AT

- **Progressão → Evolução de AT** usa `src/tabs/AttackHistoryTab.jsx` e `src/utils/attackHistory.js`. O gráfico compara leituras salvas e o AT atual. O ranking respeita os filtros e ordena pela variação absoluta de AT na semana, no mês ou desde o início.
- Registre as builds ativas no primeiro acesso, no reset de quarta-feira às 03h e na virada do mês às 00h (Brasília). Ao voltar de um período offline, registre somente a leitura atual. Evite duplicar pontos no reset manual ou ao recarregar. Preserve `attackHistory` nos backups e na sincronização.
- Valide a migração de saves antigos, datas e ranking em `src/utils/__tests__/attackHistory.test.js`. Para mudanças na interface, confira também o gráfico e o seletor de personagem no navegador.

## Próximos passos

As pendências do aplicativo estão em `TODO_GROUPS` de `src/tabs/SettingsTab.jsx` e nos comentários de `src/constants/equipmentCatalog.js`.

- Validar com capturas oficiais os atributos da cota, das calças e dos sapatos dos Guardiões Dimensionais, dos brincos da Dimensão Enfraquecida (Raro) e de Harkyon e do piercing da Dimensão Enfraquecida.
- Completar os anéis pendentes e conferir as propriedades extras do conjunto Outro Mundo da Ordem.
- Ampliar os visuais para a temporada 1 e as temporadas 12 em diante. Catalogar colares e tornozeleiras visuais. Imagens individuais de mascotes são uma ideia futura.

Como manutenção sugerida, adicionar a `src/utils/__tests__/buildShare.test.js` um teste de importação de um código GCB2 legado.

## Desenvolvimento local

Use Node.js 24 para acompanhar o ambiente de deploy. Instale com `npm ci --no-audit --no-fund`, conforme `.agents/environment.json`, e inicie com `npm run dev`. Os testes usam Vitest. A cada push na `main`, `.github/workflows/deploy.yml` compila e publica `dist/` no GitHub Pages.
