import React from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { BOX_COST } from '../constants/storage';
import { convertVoidPieces } from '../utils/voidFragments';

function ConvertButton({ pieces, type, char, updateCharacter }) {
  if (pieces < 2) return null;
  const pairs = Math.floor(pieces / 2);
  const category = type === 'armor' ? 'Armadura' : 'Acessório';
  return (
    <button type="button" className="block mx-auto mt-1 text-xs text-indigo-300 hover:underline"
      title={`${char.name} · ${category} · ${pairs * 2} pedaços → ${pairs} inteiro(s)`}
      onClick={() => updateCharacter(char.id, prev => convertVoidPieces(prev, type))}>
      Converter (+{pairs})
    </button>
  );
}

function WeeklyCredit({ credits, type }) {
  const full = credits?.[type + 'Full'] || 0;
  const half = credits?.[type + 'Half'] || 0;
  if (!full && !half) return null;
  return (
    <span className="block mt-1 text-[10px] text-emerald-300" title="Crédito automático desta semana">
      +{full} inteiros{half > 0 && ` · +${half} pedaços`}
    </span>
  );
}

export function VoidCalcTab({
  filteredCharacters,
  saveData,
  updateCharacter,
  toggleCharacterFavorite,
  compact,
  drag,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
        <span>
          <strong className="text-indigo-200">Cálculo automático:</strong> 2 fragmentos pela metade ={' '}
          <strong className="text-emerald-300">1 fragmento inteiro</strong> •{' '}
          <strong className="text-amber-300">40 fragmentos inteiros = 1 caixa</strong> (destacado em dourado).
        </span>
        <span className="text-zinc-400">
          Marcar <strong className="text-zinc-200">Fez essa semana?</strong> sincroniza com{' '}
          <strong className="text-teal-200">Semanais</strong>.
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
          <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-200">
            Void Armaduras
          </div>
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[188px] border-r border-zinc-800/80">
                  Personagem
                </th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fragmentos inteiros</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Pela metade</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Total completo</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fez essa semana?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredCharacters.map((char) => {
                const st = saveData.characters[char.id];
                const vc = st.voidCalc || {};

                const armorFull = vc.armorFull ?? 0;
                const armorHalf = vc.armorHalf ?? 0;
                const totalComplete = armorFull + Math.floor(armorHalf / 2);
                const boxesCount = Math.floor(totalComplete / BOX_COST);
                const isAtLeast40 = totalComplete >= BOX_COST;
                const doneWeekly = Boolean(st.weekly?.voidArmor);

                return (
                  <tr
                    key={`armor_${char.id}`}
                    draggable
                    onDragStart={(e) => drag.handleDragStart(e, char.id)}
                    onDragOver={(e) => drag.handleDragOver(e, char.id)}
                    onDrop={(e) => drag.handleDrop(e, char.id)}
                    onDragEnd={drag.handleDragEnd}
                    className={`hover:bg-zinc-800/45 transition-colors ${
                      drag.draggedCharId === char.id ? 'opacity-50' : ''
                    } ${
                      drag.dragOverCharId === char.id && drag.draggedCharId !== char.id
                        ? 'border-t-2 border-t-indigo-400'
                        : ''
                    }`}
                  >
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                      <CharacterBadge
                        char={char}
                        isFavorite={Boolean(st.favorite)}
                        onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                        compact={compact}
                        isDragging={drag.draggedCharId === char.id}
                        isDragOver={drag.dragOverCharId === char.id}
                      />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <input
                        type="number"
                        min={0}
                        value={armorFull}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            voidCalc: { ...prev.voidCalc, armorFull: val },
                          }));
                        }}
                        className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <input
                        type="number"
                        min={0}
                        value={armorHalf}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            voidCalc: { ...prev.voidCalc, armorHalf: val },
                          }));
                        }}
                        className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
                      <ConvertButton pieces={armorHalf} type="armor" char={char} updateCharacter={updateCharacter} />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center font-mono text-xs whitespace-nowrap`}>
                      <span
                        title="40 fragmentos completos = 1 caixa"
                        className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                          isAtLeast40
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                            : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                        }`}
                      >
                        {boxesCount > 0
                          ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                          : totalComplete}
                      </span>
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <CheckBoxButton
                        checked={doneWeekly}
                        onChange={(val) =>
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            weekly: { ...prev.weekly, voidArmor: val },
                          }))
                        }
                        title="Sincronizado com Semanais (Void Armadura)"
                        compact={compact}
                      />
                      {doneWeekly && <WeeklyCredit credits={st.voidCredits} type="armor" />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto max-h-[70vh] overflow-y-auto rounded-xl border border-zinc-800/90 bg-[#111827]/90 shadow-lg shadow-black/20">
          <div className="bg-[#0a0f1a] border-b border-zinc-800 py-2.5 px-3 text-center text-xs sm:text-sm font-bold uppercase tracking-wider text-purple-200">
            Void Acessórios
          </div>
          <table className="w-full border-collapse text-xs sm:text-sm">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[188px] border-r border-zinc-800/80">
                  Personagem
                </th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fragmentos inteiros</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Pela metade</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Total completo</th>
                <th className="py-2.5 px-2 text-center bg-[#0d1320]">Fez essa semana?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredCharacters.map((char) => {
                const st = saveData.characters[char.id];
                const vc = st.voidCalc || {};

                const accFull = vc.accFull ?? 0;
                const accHalf = vc.accHalf ?? 0;
                const totalComplete = accFull + Math.floor(accHalf / 2);
                const boxesCount = Math.floor(totalComplete / BOX_COST);
                const isAtLeast40 = totalComplete >= BOX_COST;
                const doneWeekly = Boolean(st.weekly?.voidAcc);

                return (
                  <tr
                    key={`acc_${char.id}`}
                    draggable
                    onDragStart={(e) => drag.handleDragStart(e, char.id)}
                    onDragOver={(e) => drag.handleDragOver(e, char.id)}
                    onDrop={(e) => drag.handleDrop(e, char.id)}
                    onDragEnd={drag.handleDragEnd}
                    className={`hover:bg-zinc-800/45 transition-colors ${
                      drag.draggedCharId === char.id ? 'opacity-50' : ''
                    } ${
                      drag.dragOverCharId === char.id && drag.draggedCharId !== char.id
                        ? 'border-t-2 border-t-indigo-400'
                        : ''
                    }`}
                  >
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-3 sticky left-0 bg-[#111827] z-10 border-r border-zinc-800/70`}>
                      <CharacterBadge
                        char={char}
                        isFavorite={Boolean(st.favorite)}
                        onToggleFavorite={() => toggleCharacterFavorite(char.id)}
                        compact={compact}
                        isDragging={drag.draggedCharId === char.id}
                        isDragOver={drag.dragOverCharId === char.id}
                      />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <input
                        type="number"
                        min={0}
                        value={accFull}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            voidCalc: { ...prev.voidCalc, accFull: val },
                          }));
                        }}
                        className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                      />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <input
                        type="number"
                        min={0}
                        value={accHalf}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            voidCalc: { ...prev.voidCalc, accHalf: val },
                          }));
                        }}
                        className="w-16 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-center font-mono text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                      />
                      <ConvertButton pieces={accHalf} type="acc" char={char} updateCharacter={updateCharacter} />
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center font-mono text-xs whitespace-nowrap`}>
                      <span
                        title="40 fragmentos completos = 1 caixa"
                        className={`inline-block px-2.5 py-1 rounded-md border font-semibold ${
                          isAtLeast40
                            ? 'bg-amber-500/20 text-amber-200 border-amber-400/60 ring-1 ring-amber-400/30'
                            : 'bg-zinc-900 text-zinc-200 border-zinc-800'
                        }`}
                      >
                        {boxesCount > 0
                          ? `${totalComplete} (${boxesCount} ${boxesCount === 1 ? 'caixa' : 'caixas'})`
                          : totalComplete}
                      </span>
                    </td>
                    <td className={`${compact ? 'py-1' : 'py-1.5'} px-2 text-center`}>
                      <CheckBoxButton
                        checked={doneWeekly}
                        onChange={(val) =>
                          updateCharacter(char.id, (prev) => ({
                            ...prev,
                            weekly: { ...prev.weekly, voidAcc: val },
                          }))
                        }
                        title="Sincronizado com Semanais (Void Acessório)"
                        compact={compact}
                      />
                      {doneWeekly && <WeeklyCredit credits={st.voidCredits} type="acc" />}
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
