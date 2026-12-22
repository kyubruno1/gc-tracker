import { dashboardMetrics } from '../../utils/dashboard';
import { CARDS, PRESETS } from '../../utils/interface';
import React from 'react';

export function SummaryDashboard({
  cards, characters, saveData,
  accountSummary,
  totalCharacters,
  onlyPendingWeekly,
  setOnlyPendingWeekly,
  onlyFavorites,
  setOnlyFavorites,
  onNavigate,
}) {
  const extra = cards.some(id => !PRESETS.Original.includes(id));
  const metrics = React.useMemo(() => extra ? dashboardMetrics(saveData, characters, accountSummary) : {},
    [extra, saveData, characters, accountSummary]);
  const original = {
    weekly: (
        <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-teal-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">
              Semanais Globais
            </span>
            <button
              type="button"
              onClick={() => {
                setOnlyPendingWeekly((prev) => !prev);
                onNavigate('weekly');
              }}
              className="text-[11px] font-semibold px-2 py-0.5 rounded bg-teal-500/15 hover:bg-teal-500/25 text-teal-200 border border-teal-400/40 transition-colors"
            >
              {onlyPendingWeekly ? 'Mostrar todos' : 'Ver pendentes'}
            </button>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base sm:text-lg font-bold font-mono text-teal-300">
              {accountSummary.weeklyCompletedChars}/{totalCharacters} chars
            </span>
            <span className="text-xs font-mono text-zinc-300">
              {accountSummary.totalWeeklyChecks}/{accountSummary.maxWeeklyChecks} ({accountSummary.weeklyPct}%)
            </span>
          </div>
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-teal-400 transition-all duration-300"
                style={{ width: `${accountSummary.weeklyPct}%` }}
              />
            </div>
            <p
              title={`Critério ativo: ${accountSummary.criteriaLabels.join(', ')}`}
              className="text-[10px] text-zinc-400 truncate"
            >
              Meta: <strong className="text-teal-200">{accountSummary.criteriaLabels.join(' + ')}</strong>
            </p>
          </div>
        </div>
    ),
    boxes: (
        <button
          type="button"
          onClick={() => onNavigate('void', 'voidCalc')}
          className="text-left rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-amber-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">
              Calculadora Void
            </span>
            <span className="text-[11px] font-mono text-zinc-400">
              {accountSummary.totalVoidHalfFrags} metade
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base sm:text-lg font-bold font-mono text-amber-300">
              {accountSummary.totalVoidBoxes}{' '}
              {accountSummary.totalVoidBoxes === 1 ? 'caixa' : 'caixas'}
            </span>
            <span className="text-xs font-mono text-zinc-300">
              {accountSummary.voidReadyChars}{' '}
              {accountSummary.voidReadyChars === 1 ? 'char' : 'chars'} ≥40
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 truncate">
            {accountSummary.closestVoidBox ? (
              <>
                Próxima caixa: <strong className="text-amber-200">{accountSummary.closestVoidBox.charName}</strong>{' '}
                ({accountSummary.closestVoidBox.typeLabel}) a{' '}
                <span className="font-mono text-amber-300">{accountSummary.closestVoidBox.missing}</span> frags
              </>
            ) : (
              'Preencha fragmentos para ver meta de caixa'
            )}
          </div>
        </button>
    ),
    void: (
        <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-indigo-500/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">
              Void Set & Void Acc
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onNavigate('void', 'voidSet')}
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 transition-colors"
              >
                Set
              </button>
              <button
                type="button"
                onClick={() => onNavigate('void', 'voidAcc')}
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-purple-500/15 hover:bg-purple-500/25 text-purple-200 border border-purple-400/40 transition-colors"
              >
                Acc
              </button>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base sm:text-lg font-bold font-mono text-indigo-200">
              {accountSummary.completedVoidPiecesAll}/{accountSummary.totalVoidPiecesAll} peças
            </span>
            <span className="text-xs font-mono text-emerald-300">
              ({accountSummary.voidGearPct}%)
            </span>
          </div>
          <div className="space-y-1">
            <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-400 transition-all duration-300"
                style={{ width: `${accountSummary.voidGearPct}%` }}
              />
            </div>
            <p className="text-[10px] text-zinc-400 truncate">
              Set: <strong className="text-zinc-200">{accountSummary.completedVoidSetPieces}/{accountSummary.totalVoidSetPieces}</strong> ({accountSummary.fullVoidSetChars} full) • Acc:{' '}
              <strong className="text-zinc-200">{accountSummary.completedVoidAccPieces}/{accountSummary.totalVoidAccPieces}</strong> ({accountSummary.fullVoidAccChars} full)
            </p>
          </div>
        </div>
    ),
    mains: (
        <div className="rounded-xl border border-zinc-800/90 bg-[#111827]/95 hover:border-amber-400/45 px-3.5 py-3 transition-colors flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">
              Mains, Brincos & Endgame
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setOnlyFavorites((v) => !v)}
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/40 transition-colors"
              >
                {onlyFavorites ? '★ Ativo' : '★ Mains'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('progression', 'earrings')}
                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-400/40 transition-colors"
              >
                Brincos
              </button>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base sm:text-lg font-bold font-mono text-amber-200">
              ★ {accountSummary.favoritesCount} mains
            </span>
            <span className="text-xs font-mono text-purple-200">
              {accountSummary.endgameCount} chars 1000k+
            </span>
          </div>
          <div className="text-[10px] text-zinc-400 truncate">
            Núcleos: <strong className="font-mono text-indigo-200">{accountSummary.totalDimCores.toLocaleString('pt-BR')}</strong> • Caos:{' '}
            <strong className="font-mono text-amber-200">{accountSummary.totalChaosFrags.toLocaleString('pt-BR')}</strong> •{' '}
            <span className="text-emerald-300">{accountSummary.completeEarringChars}</span> full brincos
          </div>
        </div>
    ),
  };
  return (
    <section className="max-w-[1640px] w-full mx-auto px-3 sm:px-6 pt-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {cards.map(id => {
          if (original[id]) return <React.Fragment key={id}>{original[id]}</React.Fragment>;
          const [value, tab, sub] = metrics[id];
          return (
            <button type="button" key={id} onClick={() => onNavigate(tab, sub)}
              className="rounded-xl border border-zinc-800 bg-[#111827] p-3.5 text-left transition-colors hover:border-indigo-400/60">
              <span className="block text-[11px] uppercase tracking-wider text-zinc-400">{CARDS[id]}</span>
              <strong className="mt-2 block font-mono text-lg text-indigo-200">{value}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}
