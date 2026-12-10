# Grand Chase Tracker

Aplicação web em React + Tailwind CSS para acompanhar o progresso semanal, equipamentos Void, Despertar, Brincos/Piercings, Runas de Raiva e marcos dos **25 personagens** do *Grand Chase*.

## Funcionalidades

- **Semanais com Critérios Configuráveis e Reset Automático:**
  - Acompanhamento de **Fornalha**, **Altar**, **Torre**, **Void Armadura**, **Void Acessório** e **Caminho Abissal**.
  - Escolha quais missões definem a conclusão da semana para cada personagem, com contador regressivo até o reset automático às **quartas-feiras às 03:00 BRT** (`06:00 UTC`), além de reset manual com confirmação e opção de **Desfazer**.
- **Calculadora Void, Void Set & Void Acc:**
  - Conversão automática de fragmentos pela metade (`2 = 1` completo) e destaque para caixas (`40` fragmentos completos), além de comparação com as peças restantes de **Void Set** (7 peças) e **Void Acc** (5 peças).
- **Despertar (D1 e D2):**
  - Controle unificado das etapas de **Despertar 1** e **Despertar 2** com estimativa de semanas restantes considerando ganho semanal de `100 pts` e teto acumulado de `200 pts`, sincronizado com a aba **Marcos**.
- **Brincos & Piercings:**
  - Registro de **Núcleos Dimensionais** e **Fragmentos do Caos** com botões rápidos (`+1`, `+5`, `+10`) e cálculo do que falta para Lendários e Caos.
- **Marcos, Faixas de Poder, Runas e Favoritos:**
  - Acompanhamento de 17 marcos por personagem, seleção de faixa de poder com patamar visual, **Runas de Raiva**, `★ Favoritos`, filtros rápidos, ordenação temporária e reordenação por *drag-and-drop*.
- **Persistência, Backup, Nuvem e Resumo:**
  - Salvamento automático no `localStorage`, exportação/importação de backup em **JSON**, sincronização opcional via **JSONBin.io** e geração de resumo rápido da conta para copiar em texto/Discord.
- **Atalhos de Teclado:**
  - `/` para focar na busca, `1`–`9` para alternar entre as abas e `Esc` para fechar modais ou limpar filtros ativos.

## Estrutura do Projeto

```text
gc-tracker/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Deploy automático para o GitHub Pages
├── public/
│   ├── brand/
│   │   ├── title.png           # Ícone ao lado do título
│   │   └── favicon.png         # Ícone da aba do navegador
│   ├── avatars/                # Avatares .png por ID de personagem (ex.: elesis.png)
│   └── runes/                  # Imagens runa1.png até runa5.png
├── src/
│   ├── constants/              # Personagens, faixas de poder, dados do jogo e chaves de storage
│   ├── utils/                  # Reset semanal, cálculos de progressão, sanitização e testes unitários
│   ├── hooks/                  # Hooks de drag-and-drop, atalhos de teclado e sync JSONBin.io
│   ├── components/             # Componentes de UI, layout (Header/Resumo) e modais
│   ├── tabs/                   # As 9 abas da aplicação isoladas em arquivos próprios
│   ├── App.jsx                 # Orquestrador principal da aplicação
│   ├── index.css               # Estilos globais e Tailwind CSS
│   └── main.jsx                # Ponto de entrada do Vite
├── index.html
├── package.json
└── vite.config.js
```

## Como Rodar Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
3. Execute os testes unitários:
   ```bash
   npm test
   ```
4. Para gerar a versão de produção:
   ```bash
   npm run build
   ```

## Deploy no GitHub Pages

O repositório está configurado para publicar automaticamente a pasta `dist` via **GitHub Actions** a cada `push` na branch `main` (com `base: '/gc-tracker/'` no `vite.config.js`). Certifique-se de que **Settings > Pages > Source** esteja definido como **GitHub Actions**.
