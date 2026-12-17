import React, { useEffect, useMemo, useState } from 'react';
import {
  TITLES_BY_ID,
  TITLES_CATALOG,
  TITLE_RARITY_META,
  TITLE_RARITY_ORDER,
  getTitleRarityMeta,
} from '../../constants/titlesCatalog';

const RARITY_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'ancestral', label: 'Ancestral' },
  { value: 'lendario', label: 'Lendário' },
  { value: 'epico', label: 'Épico' },
  { value: 'raro', label: 'Raro' },
  { value: 'normal', label: 'Normal' },
];

export function TitlePickerModal({
  open,
  characterName,
  currentItem,
  onSelect,
  onClear,
  onClose,
}) {
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('id');
  const [selectedTitleId, setSelectedTitleId] = useState(null);

  useEffect(() => {
    if (!open) return;
    setSearch('');
    setRarityFilter('all');
    setSortBy('id');
    const matched = currentItem?.id && TITLES_BY_ID[currentItem.id] ? currentItem.id : TITLES_CATALOG[0]?.id || null;
    setSelectedTitleId(matched);
  }, [open, currentItem]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  const filteredTitles = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = TITLES_CATALOG.filter((t) => {
      if (rarityFilter !== 'all' && t.rarity !== rarityFilter) return false;
      if (q) {
        const hay = `${t.name} #${t.numId} ${t.propertiesRaw.join(' ')} ${t.missionEffects.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'rarity') {
      sorted.sort(
        (a, b) =>
          (TITLE_RARITY_ORDER[b.rarity] || 0) - (TITLE_RARITY_ORDER[a.rarity] || 0) ||
          (b.stats.attack || 0) - (a.stats.attack || 0)
      );
    } else if (sortBy === 'attack') {
      sorted.sort((a, b) => (b.stats.attack || 0) - (a.stats.attack || 0) || a.numId - b.numId);
    } else if (sortBy === 'critDamage') {
      sorted.sort((a, b) => (b.stats.critDamage || 0) - (a.stats.critDamage || 0) || a.numId - b.numId);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } else {
      sorted.sort((a, b) => a.numId - b.numId);
    }
    return sorted;
  }, [search, rarityFilter, sortBy]);

  if (!open) return null;

  const activeTitle =
    (selectedTitleId && TITLES_BY_ID[selectedTitleId]) ||
    filteredTitles[0] ||
    TITLES_CATALOG[0];
  const activeRarity = getTitleRarityMeta(activeTitle?.rarity);

  const handleEquip = () => {
    if (!activeTitle) return;
    onSelect({
      id: activeTitle.id,
      name: activeTitle.name,
      tier: activeTitle.tier,
      rarity: activeTitle.rarity,
      image: activeTitle.image,
      stats: { ...activeTitle.stats },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Selecionar Título para ${characterName}`}
        className="w-full max-w-4xl rounded-2xl border border-indigo-500/35 bg-[#0e1424] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABEÇALHO */}
        <div className="px-5 py-3.5 border-b border-zinc-800 bg-[#0a0f1d] flex items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
              Coleção — Títulos • {characterName}
            </div>
            <h3 className="text-base font-bold text-white">Selecionar Título</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center justify-center text-sm"
          >
            ✕
          </button>
        </div>

        {/* BARRA DE FILTROS (igual ao jogo + busca) */}
        <div className="px-5 py-3 border-b border-zinc-800/90 bg-[#0c1222] grid grid-cols-1 sm:grid-cols-[1fr_160px_165px] gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar título por nome ou atributo (ex: Vazio, Apocalipse, Crítico)..."
            className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
          />
          <select
            value={rarityFilter}
            onChange={(e) => setRarityFilter(e.target.value)}
            aria-label="Filtrar por raridade"
            className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
          >
            {RARITY_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Raridade: {opt.label}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Ordenar títulos"
            className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
          >
            <option value="id">Ordem (#1–175)</option>
            <option value="rarity">Maior Raridade</option>
            <option value="attack">Maior Ataque</option>
            <option value="critDamage">Maior Dano Crítico</option>
            <option value="name">Nome (A–Z)</option>
          </select>
        </div>

        {/* CORPO: GRID DE EMBLÉMAS (ESQUERDA) + DETALHES DO TÍTULO (DIREITA) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-[1fr_290px]">
          {/* Grid estilo Coleção -> Títulos (6 colunas em desktop) */}
          <div className="p-4 overflow-y-auto bg-[#0a0f1c]">
            {filteredTitles.length > 0 ? (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {filteredTitles.map((title) => {
                  const isEquipped = currentItem?.id === title.id;
                  const isSelected = activeTitle?.id === title.id;
                  const rMeta = TITLE_RARITY_META[title.rarity] || TITLE_RARITY_META.normal;
                  return (
                    <button
                      key={title.id}
                      type="button"
                      onClick={() => setSelectedTitleId(title.id)}
                      onDoubleClick={() => {
                        setSelectedTitleId(title.id);
                        onSelect({
                          id: title.id,
                          name: title.name,
                          tier: title.tier,
                          rarity: title.rarity,
                          image: title.image,
                          stats: { ...title.stats },
                        });
                      }}
                      title={`${title.name} (${rMeta.label})`}
                      className={`group relative aspect-square rounded-xl border-2 p-1.5 flex items-center justify-center transition-all bg-[#121a2e]/90 ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/15 shadow-lg shadow-amber-500/20 scale-[1.03]'
                          : `${rMeta.borderClass} hover:brightness-115 hover:bg-[#192440]`
                      }`}
                    >
                      {title.image ? (
                        <img
                          src={`./titles/${title.image}`}
                          alt={title.name}
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-zinc-300 text-center leading-tight line-clamp-2">
                          {title.name}
                        </span>
                      )}

                      {isEquipped && (
                        <span
                          title="Equipado atualmente"
                          className="absolute bottom-1 left-1 text-amber-300 text-sm leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                        >
                          ★
                        </span>
                      )}

                      <span className="absolute top-0.5 right-1 text-[9px] font-mono text-zinc-400/80">
                        {title.numId}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-zinc-400 py-10">
                Nenhum título encontrado com esses filtros.
              </div>
            )}
          </div>

          {/* Painel de detalhes do título selecionado */}
          <aside className="border-t md:border-t-0 md:border-l border-zinc-800/90 bg-[#0d1323] p-4 overflow-y-auto flex flex-col justify-between gap-4">
            {activeTitle ? (
              <div className="space-y-3">
                <div className="flex flex-col items-center text-center gap-2 pb-3 border-b border-zinc-800/80">
                  <div
                    className={`w-24 h-24 rounded-2xl border-2 ${activeRarity.borderClass} bg-[#090d18] p-2 flex items-center justify-center`}
                    style={{ boxShadow: `0 0 24px -8px ${activeRarity.glowHex}aa` }}
                  >
                    {activeTitle.image && (
                      <img
                        src={`./titles/${activeTitle.image}`}
                        alt={activeTitle.name}
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div>
                    <div className={`text-sm font-bold leading-snug ${activeRarity.textClass}`}>
                      {activeTitle.name}
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${activeRarity.badgeClass}`}
                      >
                        {activeRarity.label}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">
                        #{activeTitle.numId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Atributos Base */}
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="rounded-lg bg-zinc-950/80 border border-zinc-800/80 px-2 py-1.5">
                    <div className="text-[10px] text-zinc-400">Ataque</div>
                    <div className="text-xs font-mono font-bold text-zinc-100">
                      +{(activeTitle.stats.attack || 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div className="rounded-lg bg-zinc-950/80 border border-zinc-800/80 px-2 py-1.5">
                    <div className="text-[10px] text-zinc-400">Defesa</div>
                    <div className="text-xs font-mono font-bold text-zinc-100">
                      +{(activeTitle.stats.defense || 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                  <div className="rounded-lg bg-zinc-950/80 border border-zinc-800/80 px-2 py-1.5">
                    <div className="text-[10px] text-zinc-400">HP</div>
                    <div className="text-xs font-mono font-bold text-zinc-100">
                      +{(activeTitle.stats.hp || 0).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>

                {/* Propriedades */}
                {activeTitle.propertiesRaw.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      [Propriedade]
                    </div>
                    <div className="rounded-lg bg-zinc-950/75 border border-zinc-800/80 p-2.5 space-y-1">
                      {activeTitle.propertiesRaw.map((line, i) => (
                        <div key={i} className="text-xs text-emerald-300 leading-snug">
                          • {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Efeitos de Missão */}
                {activeTitle.missionEffects.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      [Efeito em Missão]
                    </div>
                    <div className="rounded-lg bg-amber-500/10 border border-amber-400/35 p-2.5 space-y-1">
                      {activeTitle.missionEffects.map((line, i) => (
                        <div key={i} className="text-xs text-amber-200 leading-snug">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTitle.description && (
                  <p className="text-xs text-zinc-400 leading-relaxed italic">
                    {activeTitle.description}
                  </p>
                )}
              </div>
            ) : null}
          </aside>
        </div>

        {/* RODAPÉ (contador X / 175 + Remover + Equipar dourado igual ao jogo) */}
        <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0a0f1d] flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono text-zinc-400">
            {filteredTitles.length} / {TITLES_CATALOG.length} títulos
          </span>
          <div className="flex items-center gap-2">
            {currentItem && (
              <button
                type="button"
                onClick={onClear}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/40 transition-colors"
              >
                Remover Título
              </button>
            )}
            <button
              type="button"
              onClick={handleEquip}
              disabled={!activeTitle}
              className="px-6 py-2 rounded-lg text-sm font-bold bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white border border-amber-300/60 shadow-lg shadow-amber-600/25 transition-colors"
            >
              Equipar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
