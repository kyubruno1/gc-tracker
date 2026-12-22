import { BuildOptimizer } from '../BuildOptimizer';
import React, { useEffect, useMemo, useState } from 'react';
import { analyzeCharacterUpgrades, UPGRADE_CATEGORIES } from '../../utils/upgradePlanner';

const CATEGORY_BADGES = {
  stones: { label: 'Pedra', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/50' },
  cards: { label: 'Carta', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/50' },
  properties: { label: 'Propriedades', cls: 'bg-violet-500/20 text-violet-200 border-violet-400/50' },
  equipment: { label: 'Equip. / Acess.', cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' },
  void: { label: 'Vazio', cls: 'bg-rose-500/20 text-rose-200 border-rose-500/55' },
  visual: { label: 'Visual', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/50' },
  awakening: { label: 'Despertar', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/50' },
  runes: { label: 'Runas', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50' },
  title: { label: 'Título', cls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/50' },
};

function formatDeltaStat(delta) {
  const sign = delta.value > 0 ? '+' : '';
  if (delta.isPercent) {
    const clean = Number.isInteger(delta.value)
      ? String(delta.value)
      : delta.value.toFixed(2).replace(/\.?0+$/, '');
    return `${delta.label} ${sign}${clean}%`;
  }
  return `${delta.label} ${sign}${delta.value.toLocaleString('pt-BR')}`;
}

export function UpgradePlannerModal({
  prefs, onApply, simulating,
  critLimit,
  open,
  onClose,
  character,
  charState,
  accountCollections,
  charactersState,
  onSimulateUpgrade,
}) {
  const [optimizer, setOptimizer] = useState(false);
  const [strict, setStrict] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    if (open) {
      setActiveCategory('all');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const analysis = useMemo(() => {
    if (!open || !character || !charState) {
      return { baseTotalAttack: 0, suggestions: [] };
    }
    return analyzeCharacterUpgrades(
      charState,
      character.resourceType || 'MP',
      accountCollections,
      charactersState,
      critLimit, strict
    );
  }, [open, character, charState, accountCollections, charactersState, critLimit, strict]);

  const countsByCategory = useMemo(() => {
    const counts = { all: analysis.suggestions.length };
    for (const s of analysis.suggestions) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [analysis.suggestions]);

  const visibleSuggestions = useMemo(() => {
    if (activeCategory === 'all') return analysis.suggestions;
    return analysis.suggestions.filter((s) => s.category === activeCategory);
  }, [analysis.suggestions, activeCategory]);

  if (!open || !character) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Planejador de Upgrades — ${character.name}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[85vh] rounded-2xl border border-emerald-500/40 bg-[#0d1320] shadow-2xl shadow-black/70 overflow-hidden flex flex-col"
      >
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-zinc-800/90 bg-[#0a0f1c] flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg">📈</span>
              <h2 className="text-base sm:text-lg font-bold text-white">
                {optimizer ? 'Otimizador de build' : 'Próximo Melhor Upgrade'} — {character.name}
              </h2>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {optimizer ? 'Prioriza o crítico útil, depois o menor excesso e o ganho estimado de AT.' : <>
              Simulação automática sobre a build atual (AT atual:{' '}
              <strong className="font-mono text-amber-300">
                {analysis.baseTotalAttack.toLocaleString('pt-BR')}
              </strong>
              ), ranqueada pelo maior ganho real de Ataque Total.
              {' '}Limite de Acerto Crítico para sugestões de cartas e propriedades: {critLimit}%.
              </>}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800 transition-colors shrink-0"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-2 px-4 py-2 border-b border-zinc-800 text-xs">
          {['Upgrades individuais', 'Otimizador'].map((name, i) => (
            <button key={name} aria-pressed={optimizer === Boolean(i)} onClick={() => setOptimizer(Boolean(i))}
              className="rounded-lg px-3 py-2 font-semibold text-zinc-300 aria-pressed:bg-emerald-800 aria-pressed:text-white">{name}</button>
          ))}
          {!optimizer && strict && <span className="self-center text-amber-300">Modo B ativo</span>}
        </div>
        {optimizer ? <BuildOptimizer {...{ prefs, character, charState, accountCollections, charactersState,
          strict, setStrict, onApply, simulating, onSimulateUpgrade }} /> : <>
        {/* Filtros por categoria */}
        <div className="px-5 py-2.5 border-b border-zinc-800/80 bg-[#0f1626] flex flex-wrap items-center gap-1.5">
          {UPGRADE_CATEGORIES.map((cat) => {
            const count = countsByCategory[cat.id] || 0;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-emerald-600/25 text-emerald-100 border-emerald-400/60'
                    : 'bg-zinc-900/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                <span>{cat.label}</span>
                <span className="text-[10px] font-mono opacity-80">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Lista de sugestões */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {visibleSuggestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 py-10 px-6 text-center space-y-1.5">
              <div className="text-sm font-semibold text-emerald-300">
                Nenhum upgrade pendente nesta categoria!
              </div>
              <p className="text-xs text-zinc-400">
                Esta parte da build já está otimizada ou não há equipamentos equipados nos slots correspondentes.
              </p>
            </div>
          ) : (
            visibleSuggestions.map((item, idx) => {
              const badge = CATEGORY_BADGES[item.category] || {
                label: item.category,
                cls: 'bg-zinc-800 text-zinc-200 border-zinc-700',
              };
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                    item.isBundle
                      ? 'border-amber-500/45 bg-amber-950/15'
                      : idx === 0
                        ? 'border-emerald-500/50 bg-emerald-950/20'
                        : 'border-zinc-800/90 bg-zinc-950/75 hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded ${
                          idx === 0
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      {item.tag && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-amber-500/20 text-amber-200 border-amber-400/55">
                          {item.tag}
                        </span>
                      )}
                      <span className="text-sm font-bold text-zinc-100">{item.title}</span>
                    </div>

                    <p className="text-xs text-zinc-400">{item.description}</p>

                    {item.statDeltas.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {item.statDeltas.slice(0, 5).map((d) => (
                          <span
                            key={d.key}
                            className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${
                              d.value > 0
                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {formatDeltaStat(d)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 border-zinc-800/80 pt-2.5 sm:pt-0">
                    <div className="text-left sm:text-right">
                      {item.deltaTotalAttack > 0 ? (
                        <>
                          <div className="text-base font-extrabold font-mono text-emerald-300">
                            +{item.deltaTotalAttack.toLocaleString('pt-BR')} AT
                          </div>
                          {item.inGameEffectLabel && (
                            <div className="text-[11px] font-bold text-amber-300">
                              {item.inGameEffectLabel}
                            </div>
                          )}
                          <div className="text-[11px] font-mono text-zinc-400">
                            +{item.deltaPct.toFixed(1)}% • Novo:{' '}
                            <span className="text-zinc-200">
                              {item.nextTotalAttack.toLocaleString('pt-BR')}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-sm font-extrabold text-amber-300">
                            {item.inGameEffectLabel || 'Efeito in-game'}
                          </div>
                          <div className="text-[11px] font-mono text-zinc-400">
                            {item.deltaTotalAttack < 0
                              ? `${item.deltaTotalAttack.toLocaleString('pt-BR')} AT no status`
                              : 'Dano real em missão'}
                          </div>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSimulateUpgrade(item)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-fuchsia-600/25 hover:bg-fuchsia-600/35 text-fuchsia-100 border border-fuchsia-400/55 transition-colors whitespace-nowrap"
                    >
                      🧪 Testar no Simulador
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé */}
        <div className="px-5 py-2.5 border-t border-zinc-800/90 bg-[#0a0f1c] flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>
            Clicar em <strong className="text-fuchsia-200">Testar no Simulador</strong> aplica a sugestão sem alterar sua build real até você confirmar.
          </span>
          <span>{visibleSuggestions.length} sugestão(ões)</span>
        </div>
        </>}
      </div>
    </div>
  );
}
