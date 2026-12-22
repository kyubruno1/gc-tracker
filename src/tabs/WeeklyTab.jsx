import { applyVoidCredits } from '../utils/voidFragments';
import React from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { ProgressBadge } from '../components/ui/ProgressBadge';
import { DEFAULT_WEEKLY_CRITERIA, WEEKLY_COLUMNS } from '../constants/gameData';
import { isWeeklyCompleteForChar } from '../utils/calculations';
import { createEmptyCharacterState } from '../utils/storage';

export function WeeklyTab({
  filteredCharacters,
  saveData,
  setSaveData,
  updateCharacter,
  toggleCharacterFavorite,
  weeklyCriteria,
  setWeeklyCriteria,
  toggleWeeklyCriterion,
  effectiveCriteriaCols,
  showBanner,
  compact,
  cellPadY,
  drag,
}) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-zinc-800/90 bg-[#111827] px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-wider text-teal-300">
            Critérios para considerar a Semanal Completa
          </div>
          <p className="text-xs text-zinc-400">
            Marque quais missões definem que o personagem concluiu a semana (ex.: Torre + Void Armadura + Void Acessório).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WEEKLY_COLUMNS.map((col) => {
            const active = Boolean(weeklyCriteria?.[col.key]);
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => toggleWeeklyCriterion(col.key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-teal-500/20 text-teal-200 border-teal-400/60 shadow-xs'
                    : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                {active ? '✓ ' : ''}
                {col.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setWeeklyCriteria({ ...DEFAULT_WEEKLY_CRITERIA })}
            className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 transition-colors"
          >
            Padrão (Torre + Voids)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
        <table className="w-full table-fixed border-collapse text-xs sm:text-sm">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
              <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                Personagem
              </th>
              {WEEKLY_COLUMNS.map((col) => {
                const isCriterion = Boolean(weeklyCriteria?.[col.key]);
                const allColChecked =
                  filteredCharacters.length > 0 &&
                  filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.weekly?.[col.key]));

                return (
                  <th key={col.key} className="py-3 px-2 text-center w-[124px] bg-[#0d1320]">
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="inline-flex items-center gap-1">
                        {col.label}
                        {isCriterion && (
                          <span
                            title="Faz parte do critério de semanal completa"
                            className="text-[10px] px-1 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/40 font-mono leading-none"
                          >
                            ★
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const snapshot = saveData;
                          const nextVal = !allColChecked;
                          setSaveData((prev) => {
                            const nextCharacters = { ...prev.characters };
                            for (const c of filteredCharacters) {
                              const cur = nextCharacters[c.id] || createEmptyCharacterState();
                              nextCharacters[c.id] = applyVoidCredits(prev, c.id, {
                                ...cur,
                                weekly: { ...cur.weekly, [col.key]: nextVal },
                                epicDungeon:
                                  col.key === 'furnace' || col.key === 'altar' || col.key === 'tower'
                                    ? { ...cur.epicDungeon, [col.key]: nextVal }
                                    : cur.epicDungeon,
                              });
                            }
                            return { ...prev, characters: nextCharacters };
                          });
                          showBanner(
                            `${nextVal ? 'Marcado' : 'Desmarcado'} "${col.label}" para ${filteredCharacters.length} personagem(ns).`,
                            snapshot
                          );
                        }}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                          allColChecked
                            ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-indigo-600/25 hover:border-indigo-500/50 hover:text-white'
                        }`}
                      >
                        {allColChecked ? 'Limpar' : 'Todos'}
                      </button>
                    </div>
                  </th>
                );
              })}
              <th className="py-3 px-3 text-center w-[112px] bg-[#0d1320]">Critério</th>
              <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filteredCharacters.map((char) => {
              const st = saveData.characters[char.id];
              const w = st.weekly;
              const critDoneCount = effectiveCriteriaCols.filter((col) => w[col.key]).length;
              const isCriteriaComplete = isWeeklyCompleteForChar(w, weeklyCriteria);
              const allSixDone = WEEKLY_COLUMNS.every((col) => w[col.key]);

              const toggleWeeklyAndEpic = (field, nextVal) => {
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  weekly: { ...prev.weekly, [field]: nextVal },
                  epicDungeon:
                    field === 'furnace' || field === 'altar' || field === 'tower'
                      ? { ...prev.epicDungeon, [field]: nextVal }
                      : prev.epicDungeon,
                }));
              };

              const toggleRow = () => {
                const nextVal = !allSixDone;
                updateCharacter(char.id, (prev) => ({
                  ...prev,
                  weekly: {
                    ...prev.weekly,
                    furnace: nextVal,
                    altar: nextVal,
                    tower: nextVal,
                    voidArmor: nextVal,
                    voidAcc: nextVal,
                    abyssPath: nextVal,
                  },
                  epicDungeon: {
                    ...prev.epicDungeon,
                    furnace: nextVal,
                    altar: nextVal,
                    tower: nextVal,
                  },
                }), true);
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
                  {WEEKLY_COLUMNS.map((col) => (
                    <td key={col.key} className={`${cellPadY} px-3 text-center`}>
                      <CheckBoxButton
                        checked={Boolean(w[col.key])}
                        onChange={(val) => toggleWeeklyAndEpic(col.key, val)}
                        compact={compact}
                      />
                    </td>
                  ))}
                  <td className={`${cellPadY} px-3 text-center`}>
                    <div className="inline-flex flex-col items-center gap-1">
                      <ProgressBadge
                        done={critDoneCount}
                        total={effectiveCriteriaCols.length}
                        compact={compact}
                      />
                      {isCriteriaComplete && (
                        <span className="text-[10px] font-semibold text-teal-300">
                          Completo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={`${cellPadY} px-2 text-center`}>
                    <button
                      type="button"
                      onClick={toggleRow}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                        allSixDone
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                      }`}
                    >
                      {allSixDone ? 'Limpar' : 'Full'}
                    </button>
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
