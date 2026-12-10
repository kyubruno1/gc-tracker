import React from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { EARRING_COSTS } from '../constants/gameData';

const MILESTONE_CHECKS = [
  { key: 'brincosLendarios', label: 'Brincos Lenda' },
  { key: 'piercingLendarios', label: 'Piercing Lenda' },
  { key: 'brincosCaos', label: 'Brincos Caos' },
  { key: 'piercingCaos', label: 'Piercing Caos' },
];

export function EarringsTab({
  filteredCharacters,
  saveData,
  updateCharacter,
  toggleCharacterFavorite,
  compact,
  cellPadY,
  drag,
}) {
  const {
    LEG_EARRING_CORES,
    LEG_PIERCING_CORES,
    CHAOS_EARRING_CORES,
    CHAOS_EARRING_FRAGS,
    CHAOS_PIERCING_CORES,
    CHAOS_PIERCING_FRAGS,
  } = EARRING_COSTS;

  const toggleMilestoneSync = (charId, key, nextVal) => {
    updateCharacter(charId, (prev) => ({
      ...prev,
      milestones: {
        ...prev.milestones,
        [key]: nextVal,
      },
    }));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
        <span>
          <strong className="text-indigo-200">Lendário (1 cada):</strong> 150 Núcleos Dimensionais •{' '}
          <strong className="text-amber-200">Caos (1 cada):</strong> 100 Núcleos Dimensionais + 200 Fragmentos do Caos.
        </span>
        <span className="text-zinc-400">
          Use os botões <strong className="text-zinc-200">+1 / +5 / +10</strong> para registrar drops rapidamente.
        </span>
      </div>

      <div className="overflow-x-auto max-h-[72vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
        <table className="w-full border-collapse text-xs sm:text-sm">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
              <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                Personagem
              </th>
              <th className="py-3 px-3 text-center bg-[#0d1320]">Núcleos Dim.</th>
              <th className="py-3 px-3 text-center bg-[#0d1320]">Frag. Caos</th>
              {MILESTONE_CHECKS.map((mc) => (
                <th key={mc.key} className="py-3 px-2.5 text-center bg-[#0d1320]">
                  {mc.label}
                </th>
              ))}
              <th className="py-3 px-3 text-center bg-[#0d1320]">Falta Lendários</th>
              <th className="py-3 px-3 text-center bg-[#0d1320]">Falta Caos</th>
              <th className="py-3 px-3 text-center bg-[#0d1320]">Status Geral</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filteredCharacters.map((char) => {
              const st = saveData.characters[char.id];
              const er = st.earrings || {};
              const ms = st.milestones || {};

              const dimCores = er.dimensionalCores ?? er.legendaryEarringFrags ?? 0;
              const chaosFrags = er.chaosFragments ?? er.legendaryPiercingFrags ?? 0;

              const needLegEarring = ms.brincosLendarios ? 0 : 1;
              const needLegPiercing = ms.piercingLendarios ? 0 : 1;
              const needChaosEarring = ms.brincosCaos ? 0 : 1;
              const needChaosPiercing = ms.piercingCaos ? 0 : 1;

              const reqCores =
                needLegEarring * LEG_EARRING_CORES +
                needLegPiercing * LEG_PIERCING_CORES +
                needChaosEarring * CHAOS_EARRING_CORES +
                needChaosPiercing * CHAOS_PIERCING_CORES;

              const reqChaosFrags =
                needChaosEarring * CHAOS_EARRING_FRAGS +
                needChaosPiercing * CHAOS_PIERCING_FRAGS;

              const missingCores = Math.max(0, reqCores - dimCores);
              const missingChaos = Math.max(0, reqChaosFrags - chaosFrags);

              const legRemainingCount = needLegEarring + needLegPiercing;
              const chaosRemainingCount = needChaosEarring + needChaosPiercing;
              const allDone = missingCores === 0 && missingChaos === 0;

              const addDimCores = (delta) => {
                const next = Math.max(0, dimCores + delta);
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  earrings: {
                    ...prev.earrings,
                    dimensionalCores: next,
                    legendaryEarringFrags: next,
                  },
                }));
              };

              const addChaosFrags = (delta) => {
                const next = Math.max(0, chaosFrags + delta);
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  earrings: {
                    ...prev.earrings,
                    chaosFragments: next,
                    legendaryPiercingFrags: next,
                  },
                }));
              };

              return (
                <tr
                  key={char.id}
                  draggable
                  onDragStart={(e) => drag.handleDragStart(e, char.id)}
                  onDragOver={(e) => drag.handleDragOver(e, char.id)}
                  onDrop={(e) => drag.handleDrop(e, char.id)}
                  onDragEnd={drag.handleDragEnd}
                  className={`hover:bg-zinc-800/45 transition-colors ${
                    drag.draggedCharId === char.id ? 'opacity-50' : ''
                  } ${drag.dragOverCharId === char.id && drag.draggedCharId !== char.id ? 'border-t-2 border-t-indigo-400' : ''}`}
                >
                  <td className={`${cellPadY} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                    <CharacterBadge
                      char={char}
                      isFavorite={Boolean(st.favorite)}
                      onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                      compact={compact}
                      isDragging={drag.draggedCharId === char.id}
                      isDragOver={drag.dragOverCharId === char.id}
                    />
                  </td>
                  <td className={`${cellPadY} px-2.5 text-center border-r border-zinc-800/60`}>
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        value={dimCores}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            earrings: {
                              ...prev.earrings,
                              dimensionalCores: val,
                              legendaryEarringFrags: val,
                            },
                          }));
                        }}
                        className="w-20 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
                      {[1, 5, 10].map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => addDimCores(inc)}
                          title={`Adicionar +${inc} Núcleos Dimensionais`}
                          className="px-1.5 py-1 rounded bg-indigo-500/15 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/35 font-mono text-[10px] font-semibold transition-colors"
                        >
                          +{inc}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className={`${cellPadY} px-2.5 text-center border-r border-zinc-800/60`}>
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        value={chaosFrags}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            earrings: {
                              ...prev.earrings,
                              chaosFragments: val,
                              legendaryPiercingFrags: val,
                            },
                          }));
                        }}
                        className="w-20 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                      />
                      {[1, 5, 10].map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => addChaosFrags(inc)}
                          title={`Adicionar +${inc} Fragmentos do Caos`}
                          className="px-1.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35 font-mono text-[10px] font-semibold transition-colors"
                        >
                          +{inc}
                        </button>
                      ))}
                    </div>
                  </td>
                  {MILESTONE_CHECKS.map((mc) => (
                    <td key={mc.key} className={`${cellPadY} px-2 text-center border-r border-zinc-800/60`}>
                      <CheckBoxButton
                        checked={Boolean(ms[mc.key])}
                        onChange={(val) => toggleMilestoneSync(char.id, mc.key, val)}
                        title={`Sincronizado com Marcos: ${mc.label}`}
                        compact={compact}
                      />
                    </td>
                  ))}
                  <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap border-r border-zinc-800/60`}>
                    {legRemainingCount === 0 ? (
                      <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Concluído
                      </span>
                    ) : (
                      <span className="text-indigo-200">
                        {legRemainingCount} {legRemainingCount === 1 ? 'item' : 'itens'} (
                        {needLegEarring * LEG_EARRING_CORES + needLegPiercing * LEG_PIERCING_CORES} Núc.)
                      </span>
                    )}
                  </td>
                  <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap border-r border-zinc-800/60`}>
                    {chaosRemainingCount === 0 ? (
                      <span className="px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        Concluído
                      </span>
                    ) : (
                      <span className="text-amber-200">
                        {chaosRemainingCount} {chaosRemainingCount === 1 ? 'item' : 'itens'} (
                        {needChaosEarring * CHAOS_EARRING_CORES + needChaosPiercing * CHAOS_PIERCING_CORES} Núc. /{' '}
                        {reqChaosFrags} Frag.)
                      </span>
                    )}
                  </td>
                  <td className={`${cellPadY} px-2.5 text-center font-mono text-xs whitespace-nowrap`}>
                    {allDone ? (
                      <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                        Pronto!
                      </span>
                    ) : (
                      <span className="text-zinc-300">
                        Falta <strong className="text-indigo-300">{missingCores.toLocaleString('pt-BR')}</strong> Núc. •{' '}
                        <strong className="text-amber-300">{missingChaos.toLocaleString('pt-BR')}</strong> Frag.
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
