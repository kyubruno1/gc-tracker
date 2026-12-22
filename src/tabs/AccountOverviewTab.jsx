import { PngButton } from '../components/ShareImages';
import { overviewImage, rankingImage } from '../utils/shareImages';
import React, { useMemo, useState } from 'react';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import { HERO_COLLECTION_CATALOG } from '../constants/heroCollectionCatalog';
import { MONSTER_CARDS_CATALOG } from '../constants/monsterCardsCatalog';
import { VISUAL_CHASE_CATALOG } from '../constants/visualChaseCatalog';
import {
  calculateCharacterStats,
  isWeeklyCompleteForChar,
} from '../utils/calculations';

const SORT_OPTIONS = [
  { id: 'totalAttack', label: 'Ataque Total' },
  { id: 'critChance', label: 'Acerto Crítico' },
  { id: 'critDamage', label: 'Dano Crítico' },
  { id: 'mpRecovery', label: 'Rec. MP/AP' },
  { id: 'contaminationResist', label: 'Contaminação' },
  { id: 'voidPieces', label: 'Peças do Vazio' },
  { id: 'name', label: 'Nome (A–Z)' },
];

export function AccountOverviewTab({
  hidden = [],
  orderedCharacters,
  charactersState,
  accountCollections,
  weeklyCriteria,
  onSelectCharacter,
}) {
  const [sortBy, setSortBy] = useState('totalAttack');

  const rows = useMemo(() => {
    return orderedCharacters.map((char) => {
      const st = charactersState?.[char.id];
      const stats = calculateCharacterStats(
        st,
        char.resourceType || 'MP',
        accountCollections,
        charactersState
      );
      const voidSetCount = Object.values(st?.voidSet || {}).filter(Boolean).length;
      const voidAccCount = Object.values(st?.voidAcc || {}).filter(Boolean).length;
      const voidPieces = voidSetCount + voidAccCount;
      const weeklyDone = isWeeklyCompleteForChar(st?.weekly, weeklyCriteria);
      const d1Count = Array.isArray(st?.awakening?.d1Checks)
        ? st.awakening.d1Checks.filter(Boolean).length
        : 0;
      const d2Count = Array.isArray(st?.awakening?.d2Checks)
        ? st.awakening.d2Checks.filter(Boolean).length
        : 0;

      return {
        char,
        st,
        stats,
        voidPieces,
        weeklyDone,
        d1Count,
        d2Count,
      };
    });
  }, [orderedCharacters, charactersState, accountCollections, weeklyCriteria]);

  const sortedRows = useMemo(() => {
    const copy = rows.filter(row => !hidden.includes(row.char.id));
    copy.sort((a, b) => {
      if (sortBy === 'name') return a.char.name.localeCompare(b.char.name, 'pt-BR');
      if (sortBy === 'voidPieces') {
        if (b.voidPieces !== a.voidPieces) return b.voidPieces - a.voidPieces;
        return (b.stats.totalAttack || 0) - (a.stats.totalAttack || 0);
      }
      const av = Number(a.stats[sortBy]) || 0;
      const bv = Number(b.stats[sortBy]) || 0;
      if (bv !== av) return bv - av;
      return (b.stats.totalAttack || 0) - (a.stats.totalAttack || 0);
    });
    return copy;
  }, [rows, sortBy, hidden]);

  const progress = useMemo(() => {
    const totalChars = rows.length;
    const weeklyCompleted = rows.filter((r) => r.weeklyDone).length;
    const totalVoidPieces = rows.reduce((acc, r) => acc + r.voidPieces, 0);
    const maxVoidPieces = totalChars * 12;

    // Heróis de Vermécia (classes desbloqueadas por personagem)
    const heroClasses = accountCollections?.heroes?.classes || {};
    let heroDone = 0;
    let heroTotal = 0;
    for (const [charId, classes] of Object.entries(HERO_COLLECTION_CATALOG || {})) {
      if (!Array.isArray(classes)) continue;
      heroTotal += classes.length;
      heroDone += Math.min(classes.length, Math.max(0, Number(heroClasses[charId]) || 0));
    }

    // Visual Chase (conjuntos concluídos por personagem)
    const vcCompleted = accountCollections?.visualChase?.completedSets || {};
    let vcDone = 0;
    let vcTotal = 0;
    for (const [charId, sets] of Object.entries(VISUAL_CHASE_CATALOG || {})) {
      if (!Array.isArray(sets)) continue;
      vcTotal += sets.length;
      vcDone += Math.min(sets.length, Math.max(0, Number(vcCompleted[charId]) || 0));
    }

    // Cartas de Monstro (nível total de coleção)
    const cardsTotal = MONSTER_CARDS_CATALOG.length;
    const cardsDone = Math.min(
      cardsTotal,
      Math.max(0, Number(accountCollections?.monsterCards?.totalLevel) || 0)
    );

    return {
      weeklyCompleted,
      totalChars,
      totalVoidPieces,
      maxVoidPieces,
      heroDone,
      heroTotal,
      vcDone,
      vcTotal,
      cardsDone,
      cardsTotal,
    };
  }, [rows, accountCollections]);

  const topAt = rows.reduce((max, r) => Math.max(max, r.stats.totalAttack || 0), 1);

  const cards = [
    {
      label: 'Missões semanais',
      value: `${progress.weeklyCompleted}/${progress.totalChars}`,
      pct: Math.round((progress.weeklyCompleted / (progress.totalChars || 1)) * 100),
      barClass: 'bg-emerald-500',
    },
    {
      label: 'Heróis de Vermécia',
      value: `${progress.heroDone}/${progress.heroTotal}`,
      pct: progress.heroTotal > 0 ? Math.round((progress.heroDone / progress.heroTotal) * 100) : 0,
      barClass: 'bg-indigo-500',
    },
    {
      label: 'Visual Chase',
      value: `${progress.vcDone}/${progress.vcTotal}`,
      pct: progress.vcTotal > 0 ? Math.round((progress.vcDone / progress.vcTotal) * 100) : 0,
      barClass: 'bg-fuchsia-500',
    },
    {
      label: 'Cartas de Monstro',
      value: `${progress.cardsDone}/${progress.cardsTotal}`,
      pct: progress.cardsTotal > 0 ? Math.round((progress.cardsDone / progress.cardsTotal) * 100) : 0,
      barClass: 'bg-sky-500',
    },
    {
      label: 'Peças do Vazio',
      value: `${progress.totalVoidPieces}/${progress.maxVoidPieces}`,
      pct: Math.round((progress.totalVoidPieces / (progress.maxVoidPieces || 1)) * 100),
      barClass: 'bg-rose-500',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold text-white">Visão geral da conta</h2>
        <PngButton name="visao-geral" renderImage={() => overviewImage(rows, sortedRows, cards)}>Visão geral em PNG</PngButton>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-zinc-800/90 bg-[#0d1320] p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-zinc-400 truncate">{c.label}</span>
              <span className="text-[11px] font-mono text-zinc-500">{c.pct}%</span>
            </div>
            <div className="text-base font-black font-mono text-white">{c.value}</div>
            <div className="h-1.5 rounded-full bg-zinc-900 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${c.barClass}`}
                style={{ width: `${Math.min(100, c.pct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Ranking dos Personagens */}
      <div className="rounded-2xl border border-zinc-800/90 bg-[#0d1320] overflow-hidden">
        <div className="px-4 py-3 bg-[#0a0f1c] border-b border-zinc-800/90 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              Ranking de Personagens ({sortedRows.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Clique em qualquer personagem para abrir a ficha completa dele.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <PngButton name="ranking-at" renderImage={() => rankingImage(sortedRows)}>Ranking em PNG</PngButton>
            <span className="text-[11px] text-zinc-400 font-semibold mr-1">Ordenar por:</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                  sortBy === opt.id
                    ? 'bg-indigo-600/25 text-indigo-100 border-indigo-400/60'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-[#090d16] text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="py-2.5 px-3 w-10">#</th>
                <th className="py-2.5 px-3">Personagem</th>
                <th className="py-2.5 px-3 text-right">Ataque Total</th>
                <th className="py-2.5 px-3 text-right">Crítico</th>
                <th className="py-2.5 px-3 text-right">Dano Crít.</th>
                <th className="py-2.5 px-3 text-right">Rec. MP</th>
                <th className="py-2.5 px-3 text-right">Contam.</th>
                <th className="py-2.5 px-3 text-center">Vazio</th>
                <th className="py-2.5 px-3 text-center">Despertar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {sortedRows.map((row, idx) => {
                const { char, st, stats, voidPieces, d1Count, d2Count } = row;
                const critOver = (stats.critChance || 0) > 120;
                const barPct = Math.max(4, Math.round(((stats.totalAttack || 0) / topAt) * 100));

                return (
                  <tr
                    key={char.id}
                    onClick={() => onSelectCharacter(char.id)}
                    className="hover:bg-indigo-500/10 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-zinc-500">
                      {idx < 3 ? (
                        <span
                          className={
                            idx === 0
                              ? 'text-amber-300'
                              : idx === 1
                                ? 'text-zinc-200'
                                : 'text-amber-600'
                          }
                        >
                          #{idx + 1}
                        </span>
                      ) : (
                        `#${idx + 1}`
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-[140px]">
                        <CharacterAvatar char={char} compact location="ranking" />
                        <div className="min-w-0">
                          <div className="font-bold text-zinc-100 flex items-center gap-1.5">
                            <span className="truncate">{char.name}</span>
                            {st?.favorite && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 font-semibold">
                                ★ Main
                              </span>
                            )}
                          </div>
                          <div className="mt-1 h-1 w-24 rounded-full bg-zinc-900 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-amber-400/75"
                              style={{ width: `${barPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-300 whitespace-nowrap">
                      <span>{(stats.totalAttack || 0).toLocaleString('pt-BR')}</span>
                      <span className="ml-1.5 text-[10px] px-1 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-300">
                        {stats.rank}
                      </span>
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono whitespace-nowrap ${
                        critOver ? 'text-emerald-400 font-bold' : 'text-zinc-200'
                      }`}
                    >
                      {critOver && <span className="mr-1">💡</span>}
                      {(stats.critChance || 0).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-200 whitespace-nowrap">
                      {(stats.critDamage || 0).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-300 whitespace-nowrap">
                      {(stats.mpRecovery || 0).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-zinc-300 whitespace-nowrap">
                      {(stats.contaminationResist || 0).toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono whitespace-nowrap">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] font-bold border ${
                          voidPieces >= 12
                            ? 'bg-rose-500/20 text-rose-200 border-rose-500/50'
                            : voidPieces > 0
                              ? 'bg-zinc-900 text-zinc-200 border-zinc-700'
                              : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                        }`}
                      >
                        {voidPieces}/12
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                      D1 {d1Count}/13 • D2 {d2Count}/9
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
