import React, { useEffect, useRef, useState } from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { PowerSelect } from '../components/ui/PowerSelect';
import { ProgressBadge } from '../components/ui/ProgressBadge';
import { MILESTONE_KEYS, VOID_ACC_PIECES, VOID_SET_PIECES } from '../constants/gameData';
import { resolveCharacterPower } from '../utils/calculations';
import { createEmptyCharacterState } from '../utils/storage';

const ALL_MILESTONE_COLS = [
  ...MILESTONE_KEYS.map((m) => ({
    id: `ms_${m.key}`,
    group: 'milestones',
    key: m.key,
    label: m.label,
    tag: null,
  })),
  ...VOID_SET_PIECES.map((p) => ({
    id: `vs_${p.key}`,
    group: 'voidSet',
    key: p.key,
    label: `Void ${p.label}`,
    tag: 'Set',
  })),
  ...VOID_ACC_PIECES.map((p) => ({
    id: `va_${p.key}`,
    group: 'voidAcc',
    key: p.key,
    label: `Void ${p.label}`,
    tag: 'Acc',
  })),
];

export function MilestonesTab({
  filteredCharacters,
  saveData,
  setSaveData,
  updateCharacter,
  toggleCharacterFavorite,
  setCharacterPowerRange,
  onOpenCharactersTab,
  showBanner,
  compact,
  cellPadY,
  drag,
}) {
  const [scrollWidth, setScrollWidth] = useState(0);

  const topScrollRef = useRef(null);
  const tableScrollRef = useRef(null);
  const tableRef = useRef(null);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    const updateWidth = () => {
      if (tableRef.current) {
        setScrollWidth(tableRef.current.scrollWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [filteredCharacters.length, compact]);

  const handleTopScroll = (e) => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    if (tableScrollRef.current) {
      tableScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingRef.current = false;
    });
  };

  const handleTableScroll = (e) => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    if (topScrollRef.current) {
      topScrollRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
    requestAnimationFrame(() => {
      isSyncingRef.current = false;
    });
  };

  return (
    <div className="space-y-1.5">
      <div
        ref={topScrollRef}
        onScroll={handleTopScroll}
        className="overflow-x-auto rounded-lg border border-zinc-800/80 bg-[#0d1320]/90 h-3.5"
        title="Rolagem horizontal superior"
      >
        <div style={{ width: Math.max(scrollWidth, 1), height: '1px' }} />
      </div>

      <div
        ref={tableScrollRef}
        onScroll={handleTableScroll}
        className="overflow-x-auto max-h-[72vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20"
      >
        <table ref={tableRef} className="w-full border-collapse text-xs sm:text-sm">
          <thead className="sticky top-0 z-20 shadow-sm">
            <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
              <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                Personagem
              </th>
              <th className="py-3 px-3 text-center bg-[#0d1320]">Poder</th>
              {ALL_MILESTONE_COLS.map((col) => {
                const allColChecked =
                  filteredCharacters.length > 0 &&
                  filteredCharacters.every((c) =>
                    Boolean(saveData.characters[c.id]?.[col.group]?.[col.key])
                  );

                return (
                  <th
                    key={col.id}
                    className={`py-3 px-2.5 text-center bg-[#0d1320] ${
                      col.id === 'vs_weapon' || col.id === 'va_diadema'
                        ? 'border-l border-zinc-800/90'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        {col.tag && (
                          <span
                            className={`px-1 py-0.5 rounded text-[9px] font-bold normal-case tracking-normal border ${
                              col.group === 'voidSet'
                                ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/40'
                                : 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/40'
                            }`}
                          >
                            {col.tag}
                          </span>
                        )}
                        <span>{col.label}</span>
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
                              nextCharacters[c.id] = {
                                ...cur,
                                [col.group]: {
                                  ...(cur[col.group] || {}),
                                  [col.key]: nextVal,
                                },
                              };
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
              <th className="py-3 px-3 text-center bg-[#0d1320]">Marcos</th>
              <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filteredCharacters.map((char) => {
              const st = saveData.characters[char.id];
              const count = ALL_MILESTONE_COLS.filter((col) =>
                Boolean(st[col.group]?.[col.key])
              ).length;
              const allRowDone = count === ALL_MILESTONE_COLS.length;
              const power = resolveCharacterPower(
                st,
                char.resourceType || 'MP',
                saveData.accountCollections,
                saveData.characters
              );

              const toggleRow = () => {
                const nextVal = !allRowDone;
                updateCharacter(char.id, (prev) => {
                  const nextMilestones = { ...prev.milestones };
                  const nextVoidSet = { ...prev.voidSet };
                  const nextVoidAcc = { ...prev.voidAcc };
                  for (const col of ALL_MILESTONE_COLS) {
                    if (col.group === 'milestones') nextMilestones[col.key] = nextVal;
                    else if (col.group === 'voidSet') nextVoidSet[col.key] = nextVal;
                    else if (col.group === 'voidAcc') nextVoidAcc[col.key] = nextVal;
                  }
                  return {
                    ...prev,
                    milestones: nextMilestones,
                    voidSet: nextVoidSet,
                    voidAcc: nextVoidAcc,
                  };
                }, true);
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
                  <td className={`${cellPadY} px-2 text-center whitespace-nowrap`}>
                    {power.isAuto ? (
                      <button
                        type="button"
                        onClick={() => onOpenCharactersTab?.(char.id)}
                        style={{ borderColor: `${power.rangeObj.dotColor}88` }}
                        title={`Ataque Total calculado pelos equipamentos: ${power.totalAttack.toLocaleString('pt-BR')} (${power.rangeObj.label}) — clique para editar em Personagens`}
                        className="inline-flex items-center gap-1.5 bg-zinc-950 border hover:brightness-110 rounded-lg px-2.5 py-1 transition-all cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/40"
                          style={{ backgroundColor: power.rangeObj.dotColor }}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${power.tier.cls}`}
                        >
                          {power.tier.tag}
                        </span>
                        <span className="text-xs font-bold font-mono text-amber-300">
                          {power.totalAttack.toLocaleString('pt-BR')}
                        </span>
                      </button>
                    ) : (
                      <PowerSelect
                        value={st.powerRange}
                        onChange={(val) => setCharacterPowerRange(char.id, val)}
                      />
                    )}
                  </td>
                  {ALL_MILESTONE_COLS.map((col) => (
                    <td
                      key={col.id}
                      className={`${cellPadY} px-2 text-center ${
                        col.id === 'vs_weapon' || col.id === 'va_diadema'
                          ? 'border-l border-zinc-800/60'
                          : ''
                      }`}
                    >
                      <CheckBoxButton
                        checked={Boolean(st[col.group]?.[col.key])}
                        onChange={(val) =>
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            [col.group]: { ...(prev[col.group] || {}), [col.key]: val },
                          }))
                        }
                        compact={compact}
                      />
                    </td>
                  ))}
                  <td className={`${cellPadY} px-3 text-center`}>
                    <ProgressBadge done={count} total={ALL_MILESTONE_COLS.length} compact={compact} />
                  </td>
                  <td className={`${cellPadY} px-2 text-center`}>
                    <button
                      type="button"
                      onClick={toggleRow}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                        allRowDone
                          ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                          : 'bg-zinc-900 text-zinc-200 border-zinc-700 hover:bg-emerald-600/25 hover:border-emerald-500/50'
                      }`}
                    >
                      {allRowDone ? 'Limpar' : 'Full'}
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
