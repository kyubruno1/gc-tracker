# Grand Chase Tracker

Aplicação web em **React 19 + Vite 6 + Tailwind CSS v4** para acompanhar a rotina semanal, montar e comparar builds completas com cálculo de **Ataque Total**, simular upgrades e gerenciar a progressão de conta dos **25 personagens** de *Grand Chase Classic*.

---

## Funcionalidades

### 1. Conta — Resumo & Ranking da Conta
- **Ranking Geral dos 25 Personagens:** pódio dos Top 3, tabela ranqueada por Ataque Total com barras proporcionais, tier de AT e atalho direto para abrir a ficha de qualquer personagem.
- **Visão Geral de Progressão:** contadores consolidados de equipamentos do Vazio, Despertar (D1/D2), Armas `+17/+18`, distribuição de tiers e resumo das Coleções da Conta.

### 2. Conta — Personagens (Build Planner Completo)
- **Cálculo Completo de Ataque Total (MP, AP e Híbridos):**
  - Status base universais Nv. 90 integrados com equipamentos, cartas, pedras, propriedades, conjuntos, visual, mascote, título, runas, despertar, Ponto Chase e coleções da conta.
  - **💡 Alerta de Cap de Crítico (`>120%`):** exibe aviso visual automático nos status e no Planejador de Upgrades quando a Chance Crítica ultrapassa `120%`, indicando o excesso que pode ser convertido em Dano Crítico ou Recuperação de MP.
- **Perfis de Build `[1] [2]` & Compartilhamento:**
  - Alterne entre **2 perfis independentes por personagem** (ex.: build principal vs. build alternativa/teste) sem perder suas configurações.
  - **🔗 Compartilhar / Importar Build (`GCB2:`):** gera um código compacto e comprimido (~95% menor que JSON puro, pronto para colar no Discord) para compartilhar ou importar builds completas, com suporte retroativo a códigos `GCB1:`.
  - **⚖️ Comparar Builds Lado a Lado:** compare dois personagens ou os perfis `[1]` e `[2]` com deltas coloridos de AT, Ataque, Crítico, Dano Crítico, Ataque Especial, Rec. MP, Defesa, HP, equipamentos, visual e runas.
- **Equipamentos & Customização:**
  - Catálogo completo de **Vazio (Ancestral)**, **Verdadeiro Dragão de Ferro (Lendário)**, **Dragão de Ferro (Épico)**, **Guardiões Dimensionais (Épico)**, **Fênix Fantasma (Épico)**, **Anéis**, **Brincos & Piercings** (com regra de conjunto *cross-grade*), **Colares**, **Tornozeleiras** e **Mascote**.
  - **✨ Criador de Item Personalizado:** defina nome, ícone da categoria, grade (`Normal` / `Raro` / `Épico` / `Lendário` / `Ancestral`), status base e propriedades livres — com identificação explícita `*<nome> customizado` nos conjuntos ativos e suporte completo a cartas e pedra.
  - **Cartas de Monstro (820 cartas):** molduras visuais reais, filtro por slot compatível e atributo (incluindo *Resistência a Contaminação*), além de opção de **Carta Customizada**.
  - **Pedras de Fortificação (`+0` até `+18`):** valores e propriedades especiais da tabela KOG (`+3% Crítico` no `+18` Ancestral), badges com cores fiéis ao jogo (`+0..+9` branco, `+10..+15` azul, `+16` dourado, `+17` lilás, `+18` escarlate), ações em lote e sincronização automática de `Arma +17` em *Marcos*.
  - **Cores por Faixa de Roll (KOG `tableUID=690`):** propriedades de equipamentos Ancestrais e Núcleos de Despertar coloridas conforme o grau do roll in-game.
- **Visual & Títulos:**
  - Catálogo de **Sistema de Recompensas (SR 2ª até 11ª Temporada)**, **Visual Chase (5ª Temporada Épico)**, **Visual de Evento (11 peças)** e **9 Trajes Visuais**, com efeitos de conjunto por temporada/categoria e preview de variação de AT.
  - **9 Presets SR Mix Meta** (*4p S8 + 4p S9 + 4p S11* — Mid~Late e Endgame, com e sem Passe Chase) + presets completos por temporada.
  - **175 Títulos** com imagens, raridades e busca rápida.
- **Runas:**
  - Os 5 formatos de runa (*Círculo, Escudo, Losango, Pentágono, Hexágono*), **26 conjuntos** (incluindo *Raiva*, *Destruição*, *Caçada*, *Punição*, *Firmeza*), Tiers `T1–T5`, raridades `Comum–Lendário`, aprimoramentos `+0..+10` e secundários `+0..+4`.
- **Despertar (D1 e D2) & Ponto Chase:**
  - Árvore sequencial interativa de **Despertar 1** e **Despertar - Liberação (D2)** com Skills e Núcleos de Apoio (*Criação, Destruição, Harmonia*) com cores por faixa de roll, sincronizada com *Marcos*.
  - Alocação livre de **Ponto Chase** (*Comum, Missão, Suporte*) com opção de aplicar a distribuição em todos os personagens.
- **Ferramentas de Análise & Agilidade:**
  - **🔎 Raio-X de Origem dos Status:** clique em qualquer status para ver exatamente quanto vem de cada fonte e expanda (`▶ / ▼`) para detalhar item por item.
  - **🧪 Modo Simulador ("E se?"):** teste alterações na build com delta em tempo real antes de aplicar ou descartar.
  - **📈 Planejador de Próximo Melhor Upgrade:** analisa a build atual e sugere upgrades em **Pedras, Cartas, Equipamentos, Visual (trocas para Dano Crítico / SR Mix), Despertar, Runas (combos `2× Raiva` BiS e `1× Raiva + Destruição/Caçada/Punição/Firmeza`) e Título**, com botão **Testar no Simulador** em 1 clique.
  - **📸 Gerar Card PNG:** exporta um card estilizado do personagem (arte, AT, rank e principais status) pronto para compartilhar no Discord.
  - **Atalhos de produtividade:** `★ Mains` fixados no topo da barra lateral, **Ações em Lote** e **Copiar Equipamentos / Visual / Runas** entre personagens.

### 3. Conta — Coleções da Conta
- **Cartas de Monstro:** cálculo automático do loop de status de nível `0` até `2500`.
- **Heróis de Vermécia:** acompanhamento de classes por personagem + efeitos globais de Nv. 85, Despertar e Liberação sincronizados com a conta.
- **Visual Chase:** grade completa dos 25 personagens na ordem original com filtros por atributo e seleção em lote.

### 4. Semanais
- Acompanhamento de **Fornalha**, **Altar**, **Torre**, **Void Armadura**, **Void Acessório** e **Caminho Abissal** com critérios configuráveis.
- Contador regressivo ao vivo até o reset automático toda **Quarta-feira às 03:00 BRT** (`06:00 UTC`), filtro **Pendentes Semana**, ações em lote e botão **Desfazer**.

### 5. Vazio
- **Calculadora Caixa do Vazio:** conversão automática de fragmentos pela metade (`2 = 1` completo) e contagem de caixas (`40` fragmentos).
- **Armaduras do Vazio (7 peças)** e **Acessórios do Vazio (5 peças)** sincronizados automaticamente com a ficha do personagem.

### 6. Progressão
- **Marcos de Progressão:** AT automático vinculado à build (com fallback manual), mais sincronização de Vazio, Despertar, Brincos/Piercings e Arma +17.
- **Despertar**, **Brincos & Piercings** (com contadores de *Núcleos Dimensionais* e *Fragmentos do Caos*) e **Runas**.

### 7. Configuração, Segurança & Busca Rápida
- **Busca Rápida Global (`Ctrl+K`):** paleta de comandos acessível de qualquer aba para buscar entre **25 personagens**, **abas/sub-abas**, **820 cartas** e **175 títulos**.
- **Pontos de Restauração & Backups Automáticos:** grava automaticamente até **6 snapshots de segurança** no navegador antes de importar JSON, carregar da nuvem, resetar a semana ou limpar tudo — além de snapshots manuais, restauração e download individual.
- **Persistência & Nuvem:** salvamento automático no `localStorage`, Exportar/Importar **JSON** e sincronização opcional via **JSONBin.io**.
- **Créditos & To-Do:** painel dedicado com agradecimentos às fontes e lista de itens/catálogos pendentes.

### Atalhos de Teclado
- `Ctrl+K` (`Cmd+K` no Mac): abre a **Busca Rápida Global**.
- `/`: foca no filtro rápido da lista de personagens.
- `1`–`5`: alterna entre as abas principais.
- `Esc`: fecha modais/popovers ou limpa filtros ativos.

---

## Estrutura do Projeto

```text
gc-tracker/
├── .github/workflows/deploy.yml   # Deploy automático para o GitHub Pages
├── public/
│   ├── avatars/                   # Retratos circulares/miniaturas (.webp)
│   ├── brand/                     # Ícone de título e favicon
│   ├── cards/                     # 820 imagens das Cartas de Monstro
│   ├── characters/                # Artes de corpo inteiro dos 25 personagens (.webp)
│   ├── classes/                   # Retratos das classes e despertar (Heróis / Visual Chase)
│   ├── equipment/                 # Ícones de equipamentos, anéis, brincos, armas etc.
│   ├── materials/                 # Ícones de fragmentos e materiais
│   ├── runes/                     # Formatos e ícones de runas
│   ├── titles/                    # 175 imagens dos Títulos
│   ├── ui/                        # Molduras de raridade (Raro, Épico, Lendário, Ancestral)
│   └── visual/                    # Peças visuais por slot, temporada, evento e trajes
├── src/
│   ├── constants/                 # Catálogos (personagens, equipamentos, cartas, títulos, runas, visuais, despertar, chase)
│   ├── utils/                     # Cálculos (AT, Raio-X, planejador de upgrades, buildShare GCB2, reset semanal, storage, export PNG) + testes
│   ├── hooks/                     # Drag-and-drop, atalhos de teclado e sync JSONBin.io
│   ├── components/                # UI, layout (Header/Resumo), ficha de personagem e modais (Compartilhar, Comparar, Upgrades, Busca)
│   ├── tabs/                      # Abas principais e sub-abas (lazy-loaded, incluindo Resumo da Conta)
│   ├── App.jsx                    # Orquestrador principal
│   ├── index.css                  # Tailwind CSS v4 e estilos globais
│   └── main.jsx                   # Ponto de entrada Vite
├── index.html
├── package.json
└── vite.config.js
```

---

## Como Rodar Localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
3. Execute os testes unitários (Vitest — 48 testes):
   ```bash
   npm test
   ```
4. Gere o build de produção:
   ```bash
   npm run build
   ```

---

## Deploy no GitHub Pages

O repositório publica automaticamente a pasta `dist` via **GitHub Actions** a cada `push` na branch `main` (com `base: '/gc-tracker/'` em `vite.config.js`). Certifique-se de que **Settings > Pages > Source** esteja definido como **GitHub Actions**.

---

## Créditos & Referências

- **KOG Games — Tabelas de Taxas (`tableUID=510` e `tableUID=690`)**: status de Pedras de Fortificação (`+0` até `+18`), propriedades especiais e faixas de cores por grau de roll (Ancestral / Despertar).
- **[TheAresius/Runes-BR](https://github.com/TheAresius/Runes-BR)**: fórmulas de Runas por Tier, Raridade e nível de aprimoramento.
- **[Total-Attack-BR](https://github.com/Total-Attack-BR)**: fórmula comunitária de Ataque Total do *Grand Chase Classic*.
- **Planilha Comunitária de Cartas de Monstro** e levantamento in-game dos pacotes, títulos, coleções e visuais.
