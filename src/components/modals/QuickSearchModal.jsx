import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTERS } from '../../constants/characters';
import { SETTINGS } from '../../utils/interface';
import {
  getCardSlotGroupLabel,
  MONSTER_CARDS_CATALOG,
} from '../../constants/monsterCardsCatalog';
import { getTitleRarityMeta, TITLES_CATALOG } from '../../constants/titlesCatalog';
import { resolveCharacterPower } from '../../utils/calculations';

const STAT_SHORT_LABELS = {
  attack: 'ATQ',
  defense: 'DEF',
  hp: 'HP',
  specialAttack: 'ATQ Esp.',
  specialDefense: 'DEF Esp.',
  critChance: 'Taxa Crít.',
  critDamage: 'Dano Crít.',
  critDamageReduction: 'Red. Dano Crít.',
  mpRecovery: 'Rec. MP',
  hpRecovery: 'Rec. HP',
  backAttackDmg: 'ATQ Costas',
  contaminationResist: 'Res. Contam.',
  expBonus: 'EXP',
  gpBonus: 'GP',
  allSkillDmg: 'Dano Skills',
  polarize: 'Polarizar',
  bossDmg: 'Dano Chefe',
  mpCostReduction: 'Red. MP',
  generalCD: 'Recarga',
  hellSpearChance: 'Lança Inf.',
  hellSpearDamage: 'Dano Lança',
};

const PERCENT_STAT_KEYS = new Set([
  'critChance',
  'critDamage',
  'critDamageReduction',
  'mpRecovery',
  'hpRecovery',
  'backAttackDmg',
  'contaminationResist',
  'expBonus',
  'gpBonus',
  'allSkillDmg',
  'polarize',
  'bossDmg',
  'mpCostReduction',
  'generalCD',
  'hellSpearChance',
]);

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function formatStatPair(key, val) {
  const label = STAT_SHORT_LABELS[key] || key;
  const num = Number(val);
  if (!Number.isFinite(num)) return '';
  if (PERCENT_STAT_KEYS.has(key)) {
    const clean = Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, '');
    return `${label} +${clean}%`;
  }
  return `${label} +${Math.round(num).toLocaleString('pt-BR')}`;
}

const NAVIGATION_ITEMS = [
  {
    id: 'nav_weekly',
    label: 'Semanais',
    path: 'Rotina Semanal',
    keywords: 'semanal torre fornalha altar vazio abismo reset',
    tab: 'weekly',
    subTab: null,
  },
  {
    id: 'nav_account_chars',
    label: 'Personagens (Equipamentos, Visual, Runas, Despertar, Ponto Chase)',
    path: 'Conta › Personagens',
    keywords: 'personagem equipamento visual runa despertar chase status raio x simulador card png',
    tab: 'account',
    subTab: 'characters',
  },
  {
    id: 'nav_account_collections',
    label: 'Coleções da Conta (Cartas, Heróis de Vermécia, Visual Chase)',
    path: 'Conta › Coleções',
    keywords: 'colecao colecoes cartas monstro herois vermecia visual chase',
    tab: 'account',
    subTab: 'collections',
  },
  {
    id: 'nav_void_calc',
    label: 'Calculadora Caixa do Vazio',
    path: 'Vazio › Calculadora',
    keywords: 'vazio void calculadora caixa fragmentos',
    tab: 'void',
    subTab: 'voidCalc',
  },
  {
    id: 'nav_void_set',
    label: 'Armaduras do Vazio',
    path: 'Vazio › Armaduras',
    keywords: 'vazio void armadura set elmo cota calca luva bota capa arma',
    tab: 'void',
    subTab: 'voidSet',
  },
  {
    id: 'nav_void_acc',
    label: 'Acessórios do Vazio',
    path: 'Vazio › Acessórios',
    keywords: 'vazio void acessorios diadema mascara asas facas escudos',
    tab: 'void',
    subTab: 'voidAcc',
  },
  {
    id: 'nav_prog_milestones',
    label: 'Marcos de Progressão',
    path: 'Progressão › Marcos',
    keywords: 'marcos progressao ataque total poder berkas despertar',
    tab: 'progression',
    subTab: 'milestones',
  },
  {
    id: 'nav_prog_attack_history',
    label: 'Evolução de AT',
    path: 'Progressão › Evolução de AT',
    keywords: 'historico evolucao ataque total grafico ranking ganho semanal mensal',
    tab: 'progression',
    subTab: 'attackHistory',
  },
  {
    id: 'nav_prog_awakening',
    label: 'Despertar (Checklist Global)',
    path: 'Progressão › Despertar',
    keywords: 'despertar d1 d2 checklist semanas',
    tab: 'progression',
    subTab: 'awakening',
  },
  {
    id: 'nav_prog_earrings',
    label: 'Brincos & Piercings',
    path: 'Progressão › Brincos',
    keywords: 'brincos piercing caos ordem fragmentos nucleos dimensionais',
    tab: 'progression',
    subTab: 'earrings',
  },
  {
    id: 'nav_prog_runes',
    label: 'Runas (Checklist Global)',
    path: 'Progressão › Runas',
    keywords: 'runas raiva destruicao checklist',
    tab: 'progression',
    subTab: 'runes',
  },
  {
    id: 'nav_settings',
    label: 'Configuração, Backups Automáticos & Nuvem',
    path: 'Configuração',
    keywords: 'configuracao backup snapshot restaurar json nuvem jsonbin discord resumo',
    tab: 'settings',
    subTab: 'data',
  },
  ...Object.entries(SETTINGS).filter(([id]) => id !== 'data').map(([id, name]) => ({
    id: 'settings_' + id, label: name, path: 'Configuração › ' + name,
    keywords: 'configuracao ' + name, tab: 'settings', subTab: id,
  })),
];

const CATEGORIES = [
  { id: 'all', label: 'Tudo' },
  { id: 'chars', label: 'Personagens' },
  { id: 'tabs', label: 'Abas' },
  { id: 'cards', label: 'Cartas (820)' },
  { id: 'titles', label: 'Títulos (175)' },
];

export function QuickSearchModal({
  open,
  onClose,
  saveData,
  characters = CHARACTERS,
  onNavigate,
  onSelectCharacter,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setCategory('all');
    setSelectedIndex(0);
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  const indexedCards = useMemo(
    () =>
      MONSTER_CARDS_CATALOG.map((card) => {
        const statsText = (card.stats || []).map((s) => formatStatPair(s.key, s.value)).join(' • ');
        const slotLabel = getCardSlotGroupLabel(card.slotGroup);
        return {
          ...card,
          statsText,
          slotLabel,
          searchHaystack: normalizeText(`${card.name} ${card.nameEn} ${card.origin} ${slotLabel} ${statsText}`),
        };
      }),
    []
  );

  const indexedTitles = useMemo(
    () =>
      TITLES_CATALOG.map((title) => {
        const statsText = Object.entries(title.stats || {})
          .map(([k, v]) => formatStatPair(k, v))
          .filter(Boolean)
          .join(' • ');
        const rarityMeta = getTitleRarityMeta(title.rarity);
        return {
          ...title,
          statsText,
          rarityMeta,
          searchHaystack: normalizeText(`${title.name} ${rarityMeta.label} ${statsText}`),
        };
      }),
    []
  );

  const results = useMemo(() => {
    const q = normalizeText(query.trim());
    const list = [];

    const wantChars = category === 'all' || category === 'chars';
    const wantTabs = category === 'all' || category === 'tabs';
    const wantCards = category === 'all' || category === 'cards';
    const wantTitles = category === 'all' || category === 'titles';

    if (wantChars) {
      const charMatches = characters.map((char) => {
        const charState = saveData?.characters?.[char.id];
        const power = resolveCharacterPower(
          charState,
          char.type,
          saveData?.accountCollections,
          saveData?.characters
        );
        return {
          kind: 'char',
          id: `char_${char.id}`,
          char,
          favorite: Boolean(charState?.favorite),
          power,
          haystack: normalizeText(`${char.name} ${char.id} ${char.type}`),
        };
      })
        .filter((item) => (!q ? item.favorite || category === 'chars' : item.haystack.includes(q)))
        .sort((a, b) => {
          if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
          if (b.power.totalAttack !== a.power.totalAttack) {
            return b.power.totalAttack - a.power.totalAttack;
          }
          return 0;
        })
        .slice(0, category === 'chars' ? 25 : q ? 6 : 5);

      list.push(...charMatches);
    }

    if (wantTabs) {
      const tabMatches = NAVIGATION_ITEMS.filter(
        (nav) => !q || normalizeText(`${nav.label} ${nav.path} ${nav.keywords}`).includes(q)
      )
        .slice(0, category === 'tabs' ? 12 : q ? 5 : 6)
        .map((nav) => ({ kind: 'tab', ...nav }));
      list.push(...tabMatches);
    }

    if (wantCards && (q.length >= 2 || category === 'cards')) {
      const cardMatches = indexedCards
        .filter((c) => !q || c.searchHaystack.includes(q))
        .slice(0, category === 'cards' ? 25 : 8)
        .map((card) => ({ kind: 'card', id: `card_${card.id}`, card }));
      list.push(...cardMatches);
    }

    if (wantTitles && (q.length >= 2 || category === 'titles')) {
      const titleMatches = indexedTitles
        .filter((t) => !q || t.searchHaystack.includes(q))
        .slice(0, category === 'titles' ? 25 : 6)
        .map((title) => ({ kind: 'title', id: `title_${title.id}`, title }));
      list.push(...titleMatches);
    }

    return list;
  }, [query, category, saveData, indexedCards, indexedTitles, characters]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, category]);

  const handleActivateItem = (item) => {
    if (!item) return;
    if (item.kind === 'char') {
      onSelectCharacter(item.char.id);
      onClose();
    } else if (item.kind === 'tab') {
      onNavigate(item.tab, item.subTab);
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter') {
      const active = results[selectedIndex];
      if (active && (active.kind === 'char' || active.kind === 'tab')) {
        e.preventDefault();
        handleActivateItem(active);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-[8vh] px-3"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Busca Rápida Global"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-2xl rounded-2xl border border-indigo-500/40 bg-[#0d1320] shadow-2xl shadow-black/70 overflow-hidden flex flex-col max-h-[80vh]"
      >
        {/* Campo de busca */}
        <div className="p-3.5 border-b border-zinc-800/90 flex items-center gap-2.5 bg-[#0a0f1c]">
          <span className="text-indigo-400 text-base select-none">🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar personagem, aba, carta (ex: Gaian, Uno) ou título (ex: Apocalipse)..."
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-400">
            ESC
          </kbd>
        </div>

        {/* Filtros de categoria */}
        <div className="px-3.5 py-2 border-b border-zinc-800/80 flex flex-wrap items-center gap-1.5 bg-[#0f1626]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                category === cat.id
                  ? 'bg-indigo-600/30 text-indigo-100 border-indigo-400/60'
                  : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Lista de resultados */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              Nenhum resultado para <strong className="text-zinc-200">"{query}"</strong>.
              <div className="text-[11px] text-zinc-500 mt-1">
                Digite pelo menos 2 letras para buscar entre as 820 cartas e 175 títulos.
              </div>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const baseRowClass = `w-full text-left rounded-xl px-3 py-2 flex items-center justify-between gap-3 border transition-colors ${
                isSelected
                  ? 'bg-indigo-600/20 border-indigo-400/50'
                  : 'bg-transparent border-transparent hover:bg-zinc-900/80 hover:border-zinc-800'
              }`;

              if (item.kind === 'char') {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleActivateItem(item)}
                    className={baseRowClass}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={`./avatars/${item.char.id}.webp`}
                        alt={item.char.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-8 h-8 rounded-lg object-cover border border-zinc-700/80 shrink-0 bg-zinc-900"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                          <span>{item.char.name}</span>
                          {item.favorite && <span className="text-amber-300">★</span>}
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                            {item.char.type}
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Abrir ficha em Conta › Personagens
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {item.power.isAuto ? (
                        <div className="text-xs font-mono font-bold text-amber-300">
                          {item.power.totalAttack.toLocaleString('pt-BR')} AT
                        </div>
                      ) : (
                        <div className="text-[11px] font-mono text-zinc-400">
                          {item.power.label}
                        </div>
                      )}
                    </div>
                  </button>
                );
              }

              if (item.kind === 'tab') {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => handleActivateItem(item)}
                    className={baseRowClass}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-100 truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-indigo-300/80">{item.path}</div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 shrink-0">
                      Ir ↵
                    </span>
                  </button>
                );
              }

              if (item.kind === 'card') {
                const { card } = item;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={baseRowClass}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {card.image && (
                        <img
                          src={`./cards/${card.image}`}
                          alt={card.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-8 h-10 rounded object-cover border border-zinc-700/80 shrink-0 bg-zinc-950"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-100 truncate">
                          {card.name}
                        </div>
                        <div className="text-[11px] text-emerald-300 font-mono truncate">
                          {card.statsText || 'Sem status de combate'}
                        </div>
                        <div className="text-[10px] text-zinc-500 truncate">
                          Carta #{card.id} • {card.slotLabel} • {card.origin}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      Carta
                    </span>
                  </div>
                );
              }

              if (item.kind === 'title') {
                const { title } = item;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={baseRowClass}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {title.image && (
                        <img
                          src={`./titles/${title.image}`}
                          alt={title.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-10 h-8 rounded object-contain border border-zinc-700/80 shrink-0 bg-zinc-950 p-0.5"
                        />
                      )}
                      <div className="min-w-0">
                        <div className={`text-xs font-semibold truncate ${title.rarityMeta.textClass}`}>
                          {title.name}
                        </div>
                        <div className="text-[11px] text-amber-200 font-mono truncate">
                          {title.statsText || 'Sem status'}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border shrink-0 ${title.rarityMeta.badgeClass}`}
                    >
                      {title.rarityMeta.label}
                    </span>
                  </div>
                );
              }

              return null;
            })
          )}
        </div>

        {/* Rodapé de ajuda */}
        <div className="px-3.5 py-2 border-t border-zinc-800/90 bg-[#0a0f1c] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="font-mono text-zinc-300">↑↓</kbd> navegar
            </span>
            <span>
              <kbd className="font-mono text-zinc-300">Enter</kbd> abrir
            </span>
            <span>
              <kbd className="font-mono text-zinc-300">Esc</kbd> fechar
            </span>
          </div>
          <span>Busca em 25 chars, abas, 820 cartas e 175 títulos</span>
        </div>
      </div>
    </div>
  );
}
