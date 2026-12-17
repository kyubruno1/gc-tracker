import React, { useMemo, useState } from 'react';
import {
  CHASE_COLUMNS,
  calculateChaseBonuses,
  formatChaseValue,
  sanitizeChaseAllocations,
} from '../../constants/chaseCatalog';
import { calculateMonsterCardBonuses } from '../../utils/calculations';

export function ChaseLevelPanel({
  char,
  charState,
  accountCollections,
  updateCharacter,
  onUpdateChaseAccount,
  onApplyChaseToAll,
}) {
  const [appliedAllFeedback, setAppliedAllFeedback] = useState(false);

  const chaseAccount = accountCollections?.chase || { level: 0, extraPoints: 0 };
  const chaseLevel = Math.max(0, Math.floor(Number(chaseAccount.level) || 0));
  const extraPoints = Math.max(0, Math.floor(Number(chaseAccount.extraPoints) || 0));

  const monsterCardChasePoints = useMemo(
    () => calculateMonsterCardBonuses(accountCollections?.monsterCards?.totalLevel ?? 0).chasePoints || 0,
    [accountCollections?.monsterCards?.totalLevel]
  );

  const totalPoints = chaseLevel + monsterCardChasePoints + extraPoints;
  const allocations = useMemo(
    () => sanitizeChaseAllocations(charState?.chasePoints),
    [charState?.chasePoints]
  );
  const { spentPoints } = useMemo(() => calculateChaseBonuses(allocations), [allocations]);
  const availablePoints = totalPoints - spentPoints;
  const isOverBudget = availablePoints < 0;

  const setNodePoints = (node, nextRaw) => {
    const currentVal = allocations[node.key] || 0;
    const clampedNode = Math.max(0, Math.min(node.maxPoints, Math.floor(Number(nextRaw) || 0)));
    const delta = clampedNode - currentVal;
    // Impede ultrapassar o total quando o usuário está aumentando (exceto se totalPoints === 0 e estiver reduzindo)
    let finalVal = clampedNode;
    if (delta > 0 && totalPoints > 0) {
      const maxAdd = Math.max(0, availablePoints);
      finalVal = currentVal + Math.min(delta, maxAdd);
    }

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
    });
  };

  const handleApplyToAll = () => {
    if (!onApplyChaseToAll) return;
    onApplyChaseToAll(allocations);
    setAppliedAllFeedback(true);
    setTimeout(() => setAppliedAllFeedback(false), 1800);
  };

  return (
    <div className="space-y-3.5">
      {/* CABEÇALHO PONTO CHASE (Nível da Conta + Pontos Disponíveis) */}
      <div className="rounded-xl border border-indigo-500/35 bg-[#0a1020]/95 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* C-Lv da Conta */}
          <div className="flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              C-Lv.
            </span>
            <input
              type="number"
              min={0}
              max={999}
              aria-label="Chaser Level (C-Lv)"
              value={chaseLevel}
              onChange={(e) => {
                const v = Math.max(0, Math.min(999, Math.floor(Number(e.target.value) || 0)));
                onUpdateChaseAccount?.({ level: v });
              }}
              className="w-16 bg-zinc-950 border border-amber-400/40 rounded-md px-2 py-0.5 text-center font-mono text-sm font-black text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
            />
          </div>

          {/* Bônus de Cartas de Monstro (automático) */}
          <div
            title="Pontos Chase recebidos automaticamente da Coleção de Cartas de Monstros"
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 px-2.5 py-1.5 text-xs"
          >
            <span className="text-zinc-400">Cartas:</span>
            <span className="font-mono font-bold text-fuchsia-300">+{monsterCardChasePoints}</span>
          </div>

          {/* Pontos extras (Visual / Conquistas / Eventos) */}
          <label
            title="Pontos Chase extras recebidos de outras coleções, conquistas ou eventos"
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/80 px-2.5 py-1.5 text-xs"
          >
            <span className="text-zinc-400">Extras:</span>
            <input
              type="number"
              min={0}
              max={500}
              aria-label="Pontos Chase extras"
              value={extraPoints}
              onChange={(e) => {
                const v = Math.max(0, Math.min(500, Math.floor(Number(e.target.value) || 0)));
                onUpdateChaseAccount?.({ extraPoints: v });
              }}
              className="w-14 bg-zinc-900 border border-zinc-700/80 rounded px-1.5 py-0.5 text-center font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-400/70"
            />
          </label>
        </div>

        {/* Saldo de Pontos + Aplicar em Todos */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-mono font-bold ${
              isOverBudget
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                : availablePoints > 0
                  ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-300'
                  : 'border-zinc-700 bg-zinc-900/90 text-zinc-200'
            }`}
          >
            <span className="font-sans uppercase tracking-wider text-[11px] opacity-85">
              Ponto:
            </span>
            <span className="text-sm">
              {availablePoints} / {totalPoints}
            </span>
          </div>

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
                    const canAdd = !atMax && (totalPoints === 0 || availablePoints > 0);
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
                                title="Preencher até o máximo disponível"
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
