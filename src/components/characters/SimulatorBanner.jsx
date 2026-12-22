import { PngButton } from '../ShareImages';
import { comparisonImage } from '../../utils/shareImages';
import React from 'react';

export function SimulatorBanner({
  characterName,
  snapshotStats,
  simulatedStats,
  statMetaList,
  onApply,
  onDiscard,
}) {
  if (!snapshotStats || !simulatedStats) return null;

  const deltaAT = simulatedStats.totalAttack - snapshotStats.totalAttack;
  const deltaATSign = deltaAT > 0 ? '+' : '';
  const rankChanged = snapshotStats.rank !== simulatedStats.rank;

  const changedStats = statMetaList
    .map((m) => {
      const before = Number(snapshotStats[m.key]) || 0;
      const after = Number(simulatedStats[m.key]) || 0;
      const diff = after - before;
      return { ...m, diff };
    })
    .filter((m) => Math.abs(m.diff) > 0.005)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

  const formatDiff = (m) => {
    const sign = m.diff > 0 ? '+' : '';
    if (m.isPercent) return `${sign}${m.diff.toFixed(2)}%`;
    return `${sign}${Math.round(m.diff).toLocaleString('pt-BR')}`;
  };

  return (
    <div className="rounded-2xl border-2 border-fuchsia-500/60 bg-gradient-to-r from-fuchsia-950/60 via-[#14102a] to-indigo-950/60 p-3.5 shadow-lg shadow-fuchsia-950/30 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/50 text-xs font-extrabold uppercase tracking-wider text-fuchsia-200">
            <span>🧪</span>
            <span>Modo Simulação ({characterName})</span>
          </span>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-mono">
            <span className="text-zinc-400">
              {snapshotStats.totalAttack.toLocaleString('pt-BR')}
            </span>
            <span className="text-zinc-500">→</span>
            <span className="font-black text-amber-300">
              {simulatedStats.totalAttack.toLocaleString('pt-BR')}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md font-bold text-xs border ${
                deltaAT > 0
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                  : deltaAT < 0
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/50'
                    : 'bg-zinc-900 text-zinc-400 border-zinc-700'
              }`}
            >
              {deltaATSign}
              {deltaAT.toLocaleString('pt-BR')} AT
            </span>
            {rankChanged && (
              <span className="px-2 py-0.5 rounded-md text-xs font-black bg-amber-500/20 border border-amber-400/50 text-amber-200">
                {snapshotStats.rank} → {simulatedStats.rank}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PngButton name="antes-e-depois" renderImage={() => comparisonImage(
            { label: characterName + ' · Antes', stats: snapshotStats },
            { label: characterName + ' · Depois', stats: simulatedStats }
          )}>Antes e depois em PNG</PngButton>
          <button
            type="button"
            onClick={onDiscard}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
          >
            ✕ Descartar
          </button>
          <button
            type="button"
            onClick={onApply}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/60 shadow-sm shadow-emerald-600/30 transition-colors"
          >
            ✓ Aplicar na Build Real
          </button>
        </div>
      </div>

      {changedStats.length > 0 ? (
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-fuchsia-500/20">
          <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-200/80 mr-1">
            Alterações:
          </span>
          {changedStats.slice(0, 12).map((m) => (
            <span
              key={m.key}
              className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded border ${
                m.diff > 0
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
              }`}
            >
              {m.label} {formatDiff(m)}
            </span>
          ))}
          {changedStats.length > 12 && (
            <span className="text-[11px] text-zinc-400">
              +{changedStats.length - 12} atributo(s)
            </span>
          )}
        </div>
      ) : (
        <div className="text-xs text-fuchsia-200/75 pt-1 border-t border-fuchsia-500/20">
          Altere equipamentos, cartas, pedras, visual, runas, despertar ou ponto chase livremente — nada será salvo até você clicar em <strong>Aplicar na Build Real</strong>.
        </div>
      )}
    </div>
  );
}
