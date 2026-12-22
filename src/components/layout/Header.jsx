import React, { useState } from 'react';
import { HEADER_POWER_FILTERS } from '../../constants/characters';
import { TABS } from '../../constants/gameData';
import { DENSITIES, THEMES } from '../../utils/interface';
import { TITLE_ICON_SRC } from '../../constants/storage';

export function Header({
  nextResetCountdown,
  searchInputRef,
  searchQuery,
  setSearchQuery,
  onlyPendingWeekly,
  setOnlyPendingWeekly,
  onlyFavorites,
  setOnlyFavorites,
  favoritesCount,
  powerFilter,
  setPowerFilter,
  sortCriteria,
  setSortCriteria,
  hasActiveFilter,
  clearFilters,
  uiPrefs,
  setUiPrefs,
  fileInputRef,
  onImportJsonFile,
  activeTab,
  setActiveTab,
  filteredCount,
  visibleCount,
  onBulkCompleteWeekly,
  onRequestBulkClearWeekly,
  onOpenQuickSearch,
}) {
  const [titleImgError, setTitleImgError] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <header className="bg-[#0d1320]/95 backdrop-blur-md border-b border-zinc-800/90 shadow-md">
      <div className="max-w-[1640px] mx-auto px-3 sm:px-6 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            {!titleImgError ? (
              <img
                src={TITLE_ICON_SRC}
                alt="Grand Chase Tracker"
                onError={() => setTitleImgError(true)}
                className="w-8 h-8 rounded-lg object-cover border border-zinc-700/80 shrink-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-400/50 text-indigo-100 flex items-center justify-center text-xs font-extrabold tracking-tight shrink-0"
              >
                GC
              </div>
            )}
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Grand Chase Tracker
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {visibleCount} {visibleCount === 1 ? 'personagem' : 'personagens'}
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Reset semanal automático toda{' '}
            <strong className="text-zinc-200">Quarta-feira às 03:00 BRT</strong> • Próximo reset em{' '}
            <span className="font-mono text-amber-300">{nextResetCountdown}</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
          <div className="flex items-center gap-2">
            {typeof onOpenQuickSearch === 'function' && (
              <button
                type="button"
                onClick={onOpenQuickSearch}
                title="Busca Rápida global: personagens, abas, cartas e títulos (Ctrl+K)"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-100 border border-indigo-400/50 transition-colors shrink-0"
              >
                <span>🔍</span>
                <span className="hidden md:inline">Busca Rápida</span>
                <kbd className="text-[10px] font-mono px-1 py-0.2 rounded bg-indigo-950/80 text-indigo-200 border border-indigo-500/40">
                  Ctrl+K
                </kbd>
              </button>
            )}
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  setSearchQuery('');
                  e.currentTarget.blur();
                }
              }}
              placeholder="Filtrar lista... (/)"
              className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 flex-1 sm:flex-none sm:w-44"
            />
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className={`sm:hidden px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0 ${
                showMobileFilters || hasActiveFilter
                  ? 'bg-indigo-600/25 text-indigo-200 border-indigo-400/50'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800'
              }`}
            >
              {showMobileFilters ? 'Ocultar filtros' : `Filtros${hasActiveFilter ? ' •' : ''}`}
            </button>
          </div>

          <div className={`${showMobileFilters ? 'flex' : 'hidden'} sm:flex flex-wrap items-center gap-2`}>
            <button
              type="button"
              onClick={() => setOnlyPendingWeekly((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                onlyPendingWeekly
                  ? 'bg-teal-600/25 text-teal-200 border-teal-400/60'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
              title="Mostrar apenas personagens com semanais pendentes"
            >
              Pendentes Semana
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                onlyFavorites
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/60'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
              title="Mostrar apenas personagens marcados com estrela"
            >
              ★ Favoritos ({favoritesCount})
            </button>

            <select
              value={powerFilter}
              onChange={(e) => setPowerFilter(e.target.value)}
              title="Filtrar exibição por faixa mínima de poder e rotas de farm"
              className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 cursor-pointer"
            >
              {HEADER_POWER_FILTERS.map((pf) => (
                <option key={pf.id} value={pf.id}>
                  {pf.label}
                </option>
              ))}
            </select>

            <select
              value={sortCriteria}
              onChange={(e) => setSortCriteria(e.target.value)}
              title="Ordenar exibição sem alterar sua ordem personalizada"
              className="bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 cursor-pointer"
            >
              <option value="custom">Ordenar: Personalizada</option>
              <option value="power_desc">Ordenar: Maior Poder</option>
              <option value="weekly_pending">Ordenar: Mais Semanais Pendentes</option>
              <option value="awakening_weeks">Ordenar: Menos Semanas Despertar</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-200 border border-rose-400/40 hover:bg-rose-500/25 transition-colors"
              >
                Limpar filtros
              </button>
            )}

            <button
              type="button"
              onClick={() => setUiPrefs(p => ({ ...p, density: { normal: 'compact', compact: 'ultra', ultra: 'normal' }[p.density] }))}
              title="Alternar densidade das linhas da tabela"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                uiPrefs.density !== 'normal'
                  ? 'bg-indigo-600/25 text-indigo-200 border-indigo-400/50'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              Densidade: {DENSITIES[uiPrefs.density]}
            </button>

            <button
              type="button"
              onClick={() => setUiPrefs((p) => ({ ...p, showDashboard: !p.showDashboard }))}
              title="Mostrar ou ocultar os cards de resumo"
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              {uiPrefs.showDashboard ? 'Ocultar Resumo' : 'Mostrar Resumo'}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={onImportJsonFile}
            className="hidden"
          />
        </div>
      </div>

      <div className="max-w-[1640px] mx-auto px-3 sm:px-6 pb-3 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 sm:min-h-[26px]">
          <span className="hidden sm:inline">
            Dica: aperte a tecla{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-mono text-[10px] text-zinc-200">
              1
            </kbd>{' '}
            a{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-mono text-[10px] text-zinc-200">
              {TABS.length}
            </kbd>{' '}
            correspondente para ir direto para a aba.
          </span>

          {activeTab === 'weekly' && filteredCount > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500">
                Lote ({filteredCount}):
              </span>
              <button
                type="button"
                onClick={onBulkCompleteWeekly}
                className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 text-[11px] font-semibold transition-colors"
              >
                Marcar Semana Full
              </button>
              <button
                type="button"
                onClick={onRequestBulkClearWeekly}
                className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-[11px] font-semibold transition-colors"
              >
                Limpar Semana
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((tab, idx) => {
            const tabNumber = idx + 1;
            const active = activeTab === tab.id;
            const isWeekly = tab.id === 'weekly' && uiPrefs.accent === THEMES.Original;
            const tabClass = active
              ? isWeekly
                ? 'bg-teal-600/90 text-white border-teal-400/75 shadow-sm shadow-teal-600/30'
                : 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
              : 'bg-[#111827] text-zinc-300 border-zinc-800/90 hover:bg-zinc-800/70 hover:text-white';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                title={`Atalho: tecla ${tabNumber}`}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap transition-all border ${tabClass}`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                    active
                      ? 'bg-black/25 text-white border-white/25'
                      : 'bg-zinc-950/80 text-zinc-400 border-zinc-700/80'
                  }`}
                >
                  {tabNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
