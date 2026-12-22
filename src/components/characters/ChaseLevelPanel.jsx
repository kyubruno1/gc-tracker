import React, { useMemo, useState } from 'react';
import {
  ALL_CHASE_NODES,
  CHASE_COLUMNS,
  calculateChaseBonuses,
  createDefaultChaseAllocations,
  formatChaseValue,
  sanitizeChaseAllocations,
} from '../../constants/chaseCatalog';

const MAX_TOTAL_CHASE_POINTS = ALL_CHASE_NODES.reduce((sum, n) => sum + n.maxPoints, 0);

export function ChaseLevelPanel({
  char,
  charState,
  updateCharacter,
  onApplyChaseToAll,
}) {
  const [appliedAllFeedback, setAppliedAllFeedback] = useState(false);

  const allocations = useMemo(
    () => sanitizeChaseAllocations(charState?.chasePoints),
    [charState?.chasePoints]
  );
  const { spentPoints } = useMemo(() => calculateChaseBonuses(allocations), [allocations]);

  const setNodePoints = (node, nextRaw) => {
    const finalVal = Math.max(0, Math.min(node.maxPoints, Math.floor(Number(nextRaw) || 0)));

    updateCharacter(char.id, (prev) => ({
      ...prev,
      chasePoints: {
        ...sanitizeChaseAllocations(prev.chasePoints),
        [node.key]: finalVal,
      },
    }));
  };

  const resetColumn = (column) => {
    updateCharacter(char.id, (prev) => {
      const next = sanitizeChaseAllocations(prev.chasePoints);
      for (const node of column.nodes) {
        next[node.key] = 0;
      }
      return { ...prev, chasePoints: next };
    }, true);
  };

  const resetAll = () => {
    updateCharacter(char.id, (prev) => ({
      ...prev,
      chasePoints: createDefaultChaseAllocations(),
    }), true);
  };

  const handleApplyToAll = () => {
    if (!onApplyChaseToAll) return;
    onApplyChaseToAll(allocations);
    setAppliedAllFeedback(true);
    setTimeout(() => setAppliedAllFeedback(false), 1800);
  };

  return (
    <div className="space-y-3.5">
      {/* CABEÇALHO PONTO CHASE (Livre, sem trava de C-Lv ou extras) */}
      <div className="rounded-xl border border-indigo-500/35 bg-[#0a1020]/95 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-mono font-bold text-indigo-200">
            <span className="font-sans uppercase tracking-wider text-[11px] text-indigo-300">
              Pontos alocados:
            </span>
            <span className="text-sm text-white">
              {spentPoints.toLocaleString('pt-BR')} / {MAX_TOTAL_CHASE_POINTS.toLocaleString('pt-BR')}
            </span>
          </div>
          <span className="text-xs text-zinc-400">
            Alocação livre até o máximo de cada atributo
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={spentPoints === 0}
            onClick={resetAll}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-35 text-zinc-300 border border-zinc-700/80 transition-colors"
          >
            ↺ Resetar tudo
          </button>

          {onApplyChaseToAll && (
            <button
              type="button"
              onClick={handleApplyToAll}
              title="Copiar esta distribuição de Pontos Chase para todos os 25 personagens"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-400/50 transition-colors"
            >
              {appliedAllFeedback ? '✓ Copiado para todos!' : 'Aplicar em todos (25)'}
            </button>
          )}
        </div>
      </div>

      {/* 3 COLUNAS: COMUM | MISSÃO | SUPORTE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {CHASE_COLUMNS.map((col) => {
          const colSpent = col.nodes.reduce((sum, n) => sum + (allocations[n.key] || 0), 0);
          return (
            <div
              key={col.id}
              className="rounded-xl border border-zinc-800/90 bg-[#0b1122]/90 flex flex-col justify-between overflow-hidden"
            >
              <div>
                <div className="px-3.5 py-2.5 bg-[#0e152a] border-b border-zinc-800/90 flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-100">{col.label}</span>
                  <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${col.accent}`}>
                    {colSpent} pts
                  </span>
                </div>

                <div className="p-2.5 space-y-2">
                  {col.nodes.map((node) => {
                    const pts = allocations[node.key] || 0;
                    const atMax = pts >= node.maxPoints;
                    const canAdd = !atMax;
                    const totalFormatted = formatChaseValue(node, pts);

                    return (
                      <div
                        key={node.key}
                        className={`rounded-lg border p-2.5 transition-colors ${
                          pts > 0
                            ? 'border-indigo-500/45 bg-[#111932]/90'
                            : 'border-zinc-800/80 bg-[#090e1c]/80'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {/* Ícone + Contador pts/max */}
                          <div className="flex flex-col items-center gap-1 shrink-0">
                            <div
                              className={`w-11 h-11 rounded-lg border bg-gradient-to-br flex items-center justify-center font-mono text-[11px] font-black shadow-inner ${node.iconClass}`}
                            >
                              {node.shortIcon}
                            </div>
                            <span
                              className={`text-[10px] font-mono font-bold ${
                                atMax
                                  ? 'text-amber-300'
                                  : pts > 0
                                    ? 'text-emerald-300'
                                    : 'text-zinc-500'
                              }`}
                            >
                              {pts}/{node.maxPoints}
                            </span>
                          </div>

                          {/* Nome, valor por ponto, total ativo e controles */}
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div>
                              <div className="text-xs font-semibold text-zinc-100 leading-snug">
                                {node.label}{' '}
                                <span className="font-mono text-zinc-400">
                                  +{node.perPoint}
                                  {node.isPercent ? '%' : ''}
                                </span>
                              </div>
                              <div className="text-xs font-mono font-bold mt-0.5">
                                {pts > 0 ? (
                                  <span className="text-emerald-300">Ativo: +{totalFormatted}</span>
                                ) : (
                                  <span className="text-zinc-500">Ativo: +0{node.isPercent ? '%' : ''}</span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={pts <= 0}
                                onClick={() => setNodePoints(node, pts - 1)}
                                aria-label={`Diminuir ${node.label}`}
                                className="w-6 h-6 rounded bg-zinc-900 hover:bg-zinc-800 disabled:opacity-35 border border-zinc-700 text-xs font-bold text-zinc-200"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={node.maxPoints}
                                value={pts}
                                onChange={(e) => setNodePoints(node, e.target.value)}
                                aria-label={`Pontos em ${node.label}`}
                                className="w-12 h-6 bg-zinc-950 border border-zinc-700/80 rounded px-1 text-center font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                              />
                              <button
                                type="button"
                                disabled={!canAdd}
                                onClick={() => setNodePoints(node, pts + 1)}
                                aria-label={`Aumentar ${node.label}`}
                                className="w-6 h-6 rounded bg-indigo-600/80 hover:bg-indigo-500 disabled:opacity-35 border border-indigo-400/60 text-xs font-bold text-white"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                disabled={!canAdd}
                                onClick={() => setNodePoints(node, pts + 10)}
                                title="Adicionar +10 pontos"
                                className="px-1.5 h-6 rounded bg-zinc-900 hover:bg-zinc-800 disabled:opacity-35 border border-zinc-700 text-[10px] font-mono font-bold text-zinc-200"
                              >
                                +10
                              </button>
                              <button
                                type="button"
                                disabled={!canAdd}
                                onClick={() => setNodePoints(node, node.maxPoints)}
                                title="Preencher até o máximo"
                                className="px-1.5 h-6 rounded bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-35 border border-amber-400/45 text-[10px] font-bold text-amber-200"
                              >
                                Máx
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Botão de Resetar coluna (igual ao ↺ do jogo) */}
              <div className="px-3 py-2 border-t border-zinc-800/80 bg-[#080d1a] flex justify-end">
                <button
                  type="button"
                  disabled={colSpent === 0}
                  onClick={() => resetColumn(col)}
                  title={`Resetar pontos de ${col.label}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-35 text-zinc-300 border border-zinc-700/80 transition-colors"
                >
                  <span>↺</span>
                  <span>Resetar {col.label}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
