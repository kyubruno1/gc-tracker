import React, { useEffect, useRef, useState } from 'react';
import { CharacterBadge } from '../components/ui/CharacterBadge';
import { CheckBoxButton } from '../components/ui/CheckBoxButton';
import { ProgressBadge } from '../components/ui/ProgressBadge';
import { D1_STEPS, D2_STEPS } from '../constants/gameData';
import { calculateAwakeningWeeksRemaining } from '../utils/calculations';
import { createEmptyCharacterState } from '../utils/storage';

export function AwakeningTab({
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
  const [awakeningView, setAwakeningView] = useState('all');
  const [scrollWidth, setScrollWidth] = useState(0);

  const topScrollRef = useRef(null);
  const tableScrollRef = useRef(null);
  const tableRef = useRef(null);
  const isSyncingRef = useRef(false);

  const showD1 = awakeningView === 'all' || awakeningView === 'd1';
  const showD2 = awakeningView === 'all' || awakeningView === 'd2';
  const totalAllSteps = D1_STEPS.length + D2_STEPS.length;

  useEffect(() => {
    const updateWidth = () => {
      if (tableRef.current) {
        setScrollWidth(tableRef.current.scrollWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [awakeningView, filteredCharacters.length, compact]);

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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#111827] border border-zinc-800/90 rounded-xl px-4 py-2.5 text-xs text-zinc-300">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>
            <strong className="text-indigo-300">Despertar 1 (D1)</strong> e{' '}
            <strong className="text-purple-300">Despertar - Liberação (D2)</strong>
          </span>
          <span className="text-zinc-600">•</span>
          <span>
            Ganho semanal: <strong className="text-emerald-300">100 pts</strong>
          </span>
          <span className="text-zinc-600">•</span>
          <span>
            Limite acumulado: <strong className="text-amber-300">200 pts</strong>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-[11px]">
            {[
              { id: 'all', label: 'D1 + D2' },
              { id: 'd1', label: 'Apenas D1' },
              { id: 'd2', label: 'Apenas D2' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAwakeningView(opt.id)}
                className={`px-2 py-1 rounded-md font-semibold transition-colors ${
                  awakeningView === opt.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="text-zinc-400 hidden lg:inline">
            Ativar qualquer etapa marca automaticamente em <strong className="text-zinc-200">Marcos</strong>.
          </span>
        </div>
      </div>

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
              <tr className="bg-[#090d16] border-b border-zinc-800 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-2 px-3 text-left sticky left-0 bg-[#090d16] z-30 border-r border-zinc-800/80 text-zinc-400">
                  Trilha
                </th>
                {showD1 && (
                  <th
                    colSpan={D1_STEPS.length + 3}
                    className="py-2 px-3 text-center text-indigo-300 border-r border-zinc-800 bg-indigo-950/25"
                  >
                    Despertar 1 (D1 — 13 etapas)
                  </th>
                )}
                {showD2 && (
                  <th
                    colSpan={D2_STEPS.length + 3}
                    className="py-2 px-3 text-center text-purple-300 border-r border-zinc-800 bg-purple-950/25"
                  >
                    Despertar 2 (D2 — 9 etapas)
                  </th>
                )}
                <th className="py-2 px-2 text-center text-zinc-400 bg-[#090d16]">Geral</th>
              </tr>
              <tr className="bg-[#0d1320] border-b border-zinc-800 text-zinc-300 text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3 text-left sticky left-0 bg-[#0d1320] z-30 w-[152px] sm:w-[212px] border-r border-zinc-800/80">
                  Personagem
                </th>

                {showD1 && (
                  <>
                    {D1_STEPS.map((step, idx) => {
                      const allColChecked =
                        filteredCharacters.length > 0 &&
                        filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.awakening?.d1Checks?.[idx]));

                      return (
                        <th key={step.id} className="py-2 px-1.5 text-center min-w-[62px] bg-[#0d1320]">
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`text-[10px] font-bold ${
                                step.type === 'Skill' ? 'text-amber-300' : 'text-sky-300'
                              }`}
                            >
                              {step.type}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 normal-case">
                              {step.cost}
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
                                    const prevChecks = Array.isArray(cur.awakening?.d1Checks)
                                      ? [...cur.awakening.d1Checks]
                                      : D1_STEPS.map(() => false);
                                    prevChecks[idx] = nextVal;
                                    const hasAnyD1 = prevChecks.some(Boolean);
                                    nextCharacters[c.id] = {
                                      ...cur,
                                      awakening: {
                                        ...cur.awakening,
                                        d1Checks: prevChecks,
                                      },
                                      milestones: {
                                        ...cur.milestones,
                                        despertar1: hasAnyD1,
                                      },
                                    };
                                  }
                                  return { ...prev, characters: nextCharacters };
                                });
                                showBanner(
                                  `${nextVal ? 'Marcada' : 'Desmarcada'} D1 etapa ${idx + 1} (${step.type}) para ${filteredCharacters.length} personagem(ns).`,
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
                    <th className="py-2.5 px-2 text-center min-w-[76px] bg-[#0d1320]">D1 Etapas</th>
                    <th className="py-2.5 px-2 text-center min-w-[88px] bg-[#0d1320]">
                      D1 Sems.
                    </th>
                    <th className="py-2.5 px-2 text-center min-w-[78px] bg-[#0d1320] border-r border-zinc-800">
                      D1 Linha
                    </th>
                  </>
                )}

                {showD2 && (
                  <>
                    {D2_STEPS.map((step, idx) => {
                      const allColChecked =
                        filteredCharacters.length > 0 &&
                        filteredCharacters.every((c) => Boolean(saveData.characters[c.id]?.awakening?.d2Checks?.[idx]));

                      return (
                        <th key={step.id} className="py-2 px-1.5 text-center min-w-[62px] bg-[#0d1320]">
                          <div className="flex flex-col items-center gap-1">
                            <span
                              className={`text-[10px] font-bold ${
                                step.type === 'Skill' ? 'text-amber-300' : 'text-purple-300'
                              }`}
                            >
                              {step.type}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400 normal-case">
                              {step.cost}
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
                                    const prevChecks = Array.isArray(cur.awakening?.d2Checks)
                                      ? [...cur.awakening.d2Checks]
                                      : D2_STEPS.map(() => false);
                                    prevChecks[idx] = nextVal;
                                    const hasAnyD2 = prevChecks.some(Boolean);
                                    nextCharacters[c.id] = {
                                      ...cur,
                                      awakening: {
                                        ...cur.awakening,
                                        d2Checks: prevChecks,
                                      },
                                      milestones: {
                                        ...cur.milestones,
                                        despertar2: hasAnyD2,
                                      },
                                    };
                                  }
                                  return { ...prev, characters: nextCharacters };
                                });
                                showBanner(
                                  `${nextVal ? 'Marcada' : 'Desmarcada'} D2 etapa ${idx + 1} (${step.type}) para ${filteredCharacters.length} personagem(ns).`,
                                  snapshot
                                );
                              }}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold normal-case tracking-normal border transition-colors ${
                                allColChecked
                                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                  : 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-purple-600/25 hover:border-purple-500/50 hover:text-white'
                              }`}
                            >
                              {allColChecked ? 'Limpar' : 'Todos'}
                            </button>
                          </div>
                        </th>
                      );
                    })}
                    <th className="py-2.5 px-2 text-center min-w-[76px] bg-[#0d1320]">D2 Etapas</th>
                    <th className="py-2.5 px-2 text-center min-w-[88px] bg-[#0d1320]">
                      D2 Sems.
                    </th>
                    <th className="py-2.5 px-2 text-center min-w-[78px] bg-[#0d1320] border-r border-zinc-800">
                      D2 Linha
                    </th>
                  </>
                )}

                <th className="py-2.5 px-2 text-center w-[92px] bg-[#0d1320]">Linha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredCharacters.map((char) => {
                const st = saveData.characters[char.id];
                const d1Checks = Array.isArray(st.awakening?.d1Checks)
                  ? st.awakening.d1Checks
                  : D1_STEPS.map(() => false);
                const d2Checks = Array.isArray(st.awakening?.d2Checks)
                  ? st.awakening.d2Checks
                  : D2_STEPS.map(() => false);

                const d1Done = d1Checks.filter(Boolean).length;
                const d2Done = d2Checks.filter(Boolean).length;
                const allD1Done = d1Done === D1_STEPS.length;
                const allD2Done = d2Done === D2_STEPS.length;
                const allRowDone = d1Done + d2Done === totalAllSteps;

                const d1WeeksLeft = calculateAwakeningWeeksRemaining(D1_STEPS, d1Checks);
                const d2WeeksLeft = calculateAwakeningWeeksRemaining(D2_STEPS, d2Checks);

                const toggleStep = (track, idx, nextVal) => {
                  updateCharacter(char.id, (prev) => {
                    const isD1 = track === 'd1';
                    const trackSteps = isD1 ? D1_STEPS : D2_STEPS;
                    const cKey = isD1 ? 'd1Checks' : 'd2Checks';
                    const mKey = isD1 ? 'despertar1' : 'despertar2';
                    const prevChecks = Array.isArray(prev.awakening?.[cKey])
                      ? [...prev.awakening[cKey]]
                      : trackSteps.map(() => false);
                    prevChecks[idx] = nextVal;
                    const hasAnyInTrack = prevChecks.some(Boolean);

                    return {
                      ...prev,
                      awakening: {
                        ...prev.awakening,
                        [cKey]: prevChecks,
                      },
                      milestones: {
                        ...prev.milestones,
                        [mKey]: hasAnyInTrack,
                      },
                    };
                  });
                };

                const toggleTrackRow = (track) => {
                  const isD1 = track === 'd1';
                  const trackSteps = isD1 ? D1_STEPS : D2_STEPS;
                  const cKey = isD1 ? 'd1Checks' : 'd2Checks';
                  const mKey = isD1 ? 'despertar1' : 'despertar2';
                  const nextVal = isD1 ? !allD1Done : !allD2Done;

                  updateCharacter(char.id, (prev) => ({
                    ...prev,
                    awakening: {
                      ...prev.awakening,
                      [cKey]: trackSteps.map(() => nextVal),
                    },
                    milestones: {
                      ...prev.milestones,
                      [mKey]: nextVal,
                    },
                  }), true);
                };

                const toggleFullRow = () => {
                  const nextVal = !allRowDone;
                  updateCharacter(char.id, (prev) => ({
                    ...prev,
                    awakening: {
                      ...prev.awakening,
                      d1Checks: D1_STEPS.map(() => nextVal),
                      d2Checks: D2_STEPS.map(() => nextVal),
                    },
                    milestones: {
                      ...prev.milestones,
                      despertar1: nextVal,
                      despertar2: nextVal,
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

                    {showD1 && (
                      <>
                        {D1_STEPS.map((step, idx) => (
                          <td key={step.id} className={`${cellPadY} px-1.5 text-center`}>
                            <CheckBoxButton
                              checked={Boolean(d1Checks[idx])}
                              onChange={(val) => toggleStep('d1', idx, val)}
                              title={`D1 ${step.type} (${step.cost} pts)`}
                              compact={compact}
                            />
                          </td>
                        ))}
                        <td className={`${cellPadY} px-2 text-center`}>
                          <ProgressBadge done={d1Done} total={D1_STEPS.length} compact={compact} />
                        </td>
                        <td className={`${cellPadY} px-2 text-center font-mono text-xs`}>
                          {d1WeeksLeft === 0 ? (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                              OK
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-200 border border-indigo-400/35 font-semibold">
                              {d1WeeksLeft} {d1WeeksLeft === 1 ? 'sem.' : 'sems.'}
                            </span>
                          )}
                        </td>
                        <td className={`${cellPadY} px-2 text-center border-r border-zinc-800/80`}>
                          <button
                            type="button"
                            onClick={() => toggleTrackRow('d1')}
                            title={
                              allD1Done
                                ? `Limpar Despertar 1 de ${char.name}`
                                : `Marcar Despertar 1 Full de ${char.name}`
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                              allD1Done
                                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                : 'bg-indigo-950/50 text-indigo-200 border-indigo-500/40 hover:bg-indigo-600/30 hover:text-white'
                            }`}
                          >
                            {allD1Done ? 'Limpar' : 'Full'}
                          </button>
                        </td>
                      </>
                    )}

                    {showD2 && (
                      <>
                        {D2_STEPS.map((step, idx) => (
                          <td key={step.id} className={`${cellPadY} px-1.5 text-center`}>
                            <CheckBoxButton
                              checked={Boolean(d2Checks[idx])}
                              onChange={(val) => toggleStep('d2', idx, val)}
                              title={`D2 ${step.type} (${step.cost} pts)`}
                              compact={compact}
                            />
                          </td>
                        ))}
                        <td className={`${cellPadY} px-2 text-center`}>
                          <ProgressBadge done={d2Done} total={D2_STEPS.length} compact={compact} />
                        </td>
                        <td className={`${cellPadY} px-2 text-center font-mono text-xs`}>
                          {d2WeeksLeft === 0 ? (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 font-semibold">
                              OK
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-200 border border-purple-400/35 font-semibold">
                              {d2WeeksLeft} {d2WeeksLeft === 1 ? 'sem.' : 'sems.'}
                            </span>
                          )}
                        </td>
                        <td className={`${cellPadY} px-2 text-center border-r border-zinc-800/80`}>
                          <button
                            type="button"
                            onClick={() => toggleTrackRow('d2')}
                            title={
                              allD2Done
                                ? `Limpar Despertar 2 de ${char.name}`
                                : `Marcar Despertar 2 Full de ${char.name}`
                            }
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors ${
                              allD2Done
                                ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/50 hover:bg-emerald-500/25'
                                : 'bg-purple-950/50 text-purple-200 border-purple-500/40 hover:bg-purple-600/30 hover:text-white'
                            }`}
                          >
                            {allD2Done ? 'Limpar' : 'Full'}
                          </button>
                        </td>
                      </>
                    )}

                    <td className={`${cellPadY} px-2 text-center`}>
                      <button
                        type="button"
                        onClick={toggleFullRow}
                        title={
                          allRowDone
                            ? `Desmarcar D1 e D2 de ${char.name}`
                            : `Concluir D1 e D2 de ${char.name}`
                        }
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
    </div>
  );
}
