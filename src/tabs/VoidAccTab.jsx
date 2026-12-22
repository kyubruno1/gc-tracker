import React from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { ProgressBadge } from '../components/ui/ProgressBadge';
import { VOID_ACC_PIECES } from '../constants/gameData';
import { createEmptyCharacterState } from '../utils/storage';

export function VoidAccTab({
  filteredCharacters,
  saveData,
  setSaveData,
  updateCharacter,
  toggleCharacterFavorite,
  showBanner,
  compact,
  cellPadY,
  drag,
}) {
  return (
    <div className="overflow-x-auto max-h-[74vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
      <table className="w-full border-collapse text-xs sm:text-sm">
        <thead className="sticky top-0 z-20 shadow-sm">
          <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
            <th className="py-3 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
              Personagem
            </th>
            {VOID_ACC_PIECES.map((piece) => {
              const allColChecked =
                filteredCharacters.length > 0 &&
                filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.voidAcc?.[piece.key]));

              return (
                <th key={piece.key} className="py-3 px-3 text-center bg-[#0d1320]">
                  <div className="flex flex-col items-center gap-1.5">
                    <span>{piece.label}</span>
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
                              voidAcc: {
                                ...cur.voidAcc,
                                [piece.key]: nextVal,
                              },
                            };
                          }
                          return { ...prev, characters: nextCharacters };
                        });
                        showBanner(
                          `${nextVal ? 'Marcado' : 'Desmarcado'} "${piece.label}" para ${filteredCharacters.length} personagem(ns).`,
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
            <th className="py-3 px-3 text-center bg-[#0d1320]">Acessórios</th>
            <th className="py-3 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const va = st.voidAcc || {};
            const count = VOID_ACC_PIECES.filter((p) => va[p.key]).length;
            const allRowDone = count === VOID_ACC_PIECES.length;

            const toggleRow = () => {
              const nextVal = !allRowDone;
              updateCharacter(char.id, (prev) => {
                const nextAcc = { ...prev.voidAcc };
                for (const p of VOID_ACC_PIECES) {
                  nextAcc[p.key] = nextVal;
                }
                return { ...prev, voidAcc: nextAcc };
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
                {VOID_ACC_PIECES.map((piece) => (
                  <td key={piece.key} className={`${cellPadY} px-3 text-center`}>
                    <CheckBoxButton
                      checked={Boolean(va[piece.key])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => ({
                          ...prev,
                          voidAcc: { ...prev.voidAcc, [piece.key]: val },
                        }))
                      }
                      compact={compact}
                    />
                  </td>
                ))}
                <td className={`${cellPadY} px-3 text-center`}>
                  <ProgressBadge done={count} total={VOID_ACC_PIECES.length} compact={compact} />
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
  );
}
