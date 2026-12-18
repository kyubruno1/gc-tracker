# Grand Chase Tracker

Aplicação web em **React 19 + Vite 6 + Tailwind CSS v4** para acompanhar a rotina semanal, calcular builds completas com **Ataque Total oficial**, simular upgrades e gerenciar a progressão de conta dos **25 personagens** de *Grand Chase Classic*.

---

## Funcionalidades

### 1. Conta — Personagens (Build Planner Completo)
- **Cálculo Oficial de Ataque Total (MP, AP e Híbridos):**
  - Status base universais Nv. 90 integrados com equipamentos, cartas, pedras, propriedades, conjuntos, visual, mascote, título, runas, despertar, Ponto Chase e coleções da conta.
- **Equipamentos & Customização:**
  - Catálogo completo de **Vazio (Ancestral)**, **Verdadeiro Dragão de Ferro (Lendário)**, **Dragão de Ferro (Épico)**, **Guardiões Dimensionais (Épico)**, **Fênix Fantasma (Épico)**, **Anéis**, **Brincos & Piercings** (com regra de conjunto *cross-grade*), **Colares** e **Tornozeleiras**.
  - **✨ Criador de Item Personalizado:** defina nome, grade (`Raro` / `Épico` / `Lendário` / `Ancestral`), status base e propriedades livres — com suporte completo a cartas e pedra pelo hover do slot.
  - **Cartas de Monstro (820 cartas oficiais):** molduras visuais reais, filtro por slot compatível e atributo (incluindo *Resistência a Contaminação*), além de opção de **Carta Customizada**.
  - **Pedras de Fortificação (`+0` até `+18`):** valores e propriedades especiais oficiais da tabela KOG (`+3% Crítico` no `+18` Ancestral), ações em lote e sincronização automática de `Arma +17` em *Marcos*.
- **Visual & Títulos:**
  - Catálogo de **Sistema de Recompensas (SR 2ª até 9ª Temporada)** com efeitos de conjunto por temporada e preview de variação de AT.
  - **175 Títulos oficiais** com imagens, raridades e busca rápida.
- **Runas (Fórmula Runes-BR):**
  - Os 5 formatos de runa (*Círculo, Escudo, Losango, Pentágono, Hexágono*), **26 conjuntos** (incluindo *Destruição* 3p = `+18.80% Dano Crítico`), Tiers `T1–T5`, raridades `Comum–Lendário`, aprimoramentos `+0..+10` e secundários `+0..+4`.
- **Despertar (D1 e D2) & Ponto Chase:**
  - Árvore sequencial interativa de **Despertar 1** e **Despertar - Liberação (D2)** com Skills e Núcleos de Apoio (*Criação, Destruição, Harmonia*) com valores em range, sincronizada com *Marcos*.
  - Alocação livre de **Ponto Chase** (*Comum, Missão, Suporte*) com opção de aplicar a distribuição em todos os personagens.
- **Ferramentas de Análise & Agilidade:**
  - **🔎 Raio-X de Origem dos Status:** clique em qualquer status para ver exatamente quanto vem de cada fonte e expanda (`▶ / ▼`) para detalhar item por item.
  - **🧪 Modo Simulador ("E se?"):** teste alterações na build com delta em tempo real antes de aplicar ou descartar.
  - **📈 Planejador de Próximo Melhor Upgrade (ROI de AT):** analisa a build atual e ranqueia upgrades de Pedras, Cartas, Vazio Ancestral, Despertar, Runas e Título por ganho real de AT, com botão **Testar no Simulador** em 1 clique.
  - **📸 Gerar Card PNG:** exporta um card estilizado do personagem (arte, AT, rank e principais status) pronto para compartilhar no Discord.
  - **Atalhos de produtividade:** `★ Mains` fixados no topo da barra lateral, **Ações em Lote** e **Copiar Equipamentos / Visual / Runas** entre personagens.

### 2. Conta — Coleções da Conta
- **Cartas de Monstro:** cálculo automático do loop de status de nível `0` até `2500`.
- **Heróis de Vermécia:** acompanhamento de classes por personagem + efeitos globais de Nv. 85, Despertar e Liberação sincronizados com a conta.
- **Visual Chase:** grade completa dos 25 personagens na ordem original com filtros por atributo e seleção em lote.

### 3. Semanais
- Acompanhamento de **Fornalha**, **Altar**, **Torre**, **Void Armadura**, **Void Acessório** e **Caminho Abissal** com critérios configuráveis.
- Contador regressivo ao vivo até o reset automático toda **Quarta-feira às 03:00 BRT** (`06:00 UTC`), filtro **Pendentes Semana**, ações em lote e botão **Desfazer**.

### 4. Vazio
- **Calculadora Caixa do Vazio:** conversão automática de fragmentos pela metade (`2 = 1` completo) e contagem de caixas (`40` fragmentos).
- **Armaduras do Vazio (7 peças)** e **Acessórios do Vazio (5 peças)** sincronizados automaticamente com a ficha do personagem.

### 5. Progressão
- **Marcos de Progressão:** AT automático vinculado à build (com fallback manual), mais sincronização de Vazio, Despertar, Brincos/Piercings e Arma +17.
- **Despertar**, **Brincos & Piercings** (com contadores de *Núcleos Dimensionais* e *Fragmentos do Caos*) e **Runas**.

### 6. Configuração, Segurança & Busca Rápida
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
│   ├── cards/                     # 820 imagens oficiais das Cartas de Monstro
│   ├── characters/                # Artes de corpo inteiro dos 25 personagens (.webp)
│   ├── classes/                   # Retratos das classes e despertar (Heróis / Visual Chase)
│   ├── equipment/                 # Ícones de equipamentos, anéis, brincos, armas etc.
│   ├── materials/                 # Ícones de fragmentos e materiais
│   ├── runes/                     # Formatos e ícones de runas
│   ├── titles/                    # 175 imagens oficiais dos Títulos
│   ├── ui/                        # Molduras de raridade (Raro, Épico, Lendário, Ancestral)
│   └── visual/                    # Peças visuais por slot e temporada
├── src/
│   ├── constants/                 # Catálogos (personagens, equipamentos, cartas, títulos, runas, visuais, despertar, chase)
│   ├── utils/                     # Cálculos (AT, Raio-X, ROI de upgrades, reset semanal, storage, export PNG) + testes
│   ├── hooks/                     # Drag-and-drop, atalhos de teclado e sync JSONBin.io
│   ├── components/                # UI, layout (Header/Resumo), ficha de personagem e modais
│   ├── tabs/                      # Abas principais e sub-abas (lazy-loaded)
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

- **KOG Games — Tabela Oficial de Taxas (`tableUID=510`)**: status de Pedras de Fortificação (`+0` até `+18`) e propriedades especiais de pedras.
- **[TheAresius/Runes-BR](https://github.com/TheAresius/Runes-BR)**: fórmulas oficiais de Runas por Tier, Raridade e nível de aprimoramento.
- **[Total-Attack-BR](https://github.com/TheAresius/Total-Attack-BR)**: fórmula comunitária de Ataque Total do *Grand Chase Classic*.
- **Planilha Comunitária de Cartas de Monstro** e levantamento in-game dos pacotes, títulos, coleções e visuais.
