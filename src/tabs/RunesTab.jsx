import React from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { ProgressBadge } from '../components/ui/ProgressBadge';
import { RuneHeaderIcon } from '../components/ui/RuneHeaderIcon';

export function RunesTab({
  filteredCharacters,
  saveData,
  updateCharacter,
  toggleCharacterFavorite,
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
            {[0, 1, 2, 3, 4].map((idx) => (
              <th key={idx} className="py-3 px-3 text-center bg-[#0d1320]">
                <RuneHeaderIcon index={idx} />
              </th>
            ))}
            <th className="py-3 px-3 text-center bg-[#0d1320]">Runas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {filteredCharacters.map((char) => {
            const st = saveData.characters[char.id];
            const runes = Array.isArray(st.wrathRunes) ? st.wrathRunes : [false, false, false, false, false];
            const count = runes.filter(Boolean).length;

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
                {[0, 1, 2, 3, 4].map((idx) => (
                  <td key={idx} className={`${cellPadY} px-3 text-center`}>
                    <CheckBoxButton
                      checked={Boolean(runes[idx])}
                      onChange={(val) =>
                        updateCharacter(char.id, (prev) => {
                          const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
                          nextRunes[idx] = val;
                          return { ...prev, wrathRunes: nextRunes };
                        })
                      }
                      compact={compact}
                    />
                  </td>
                ))}
                <td className={`${cellPadY} px-3 text-center`}>
                  <ProgressBadge done={count} total={5} compact={compact} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
