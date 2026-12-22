import React, { useMemo, useState } from 'react';
import {
  RUNE_RARITIES,
  RUNE_SET_MAP,
  RUNE_SHAPES,
  calculateRunePrimaryValue,
  calculateRuneSetEffects,
  extractRuneStats,
  formatRuneStatValue,
  getRuneStatMeta,
} from '../../constants/runeCatalog';
import { RuneConfigModal, RuneShapeSvg } from '../modals/RuneConfigModal';

const ARC_OFFSETS = ['md:mt-14', 'md:mt-5', 'md:mt-0', 'md:mt-5', 'md:mt-14'];

export function RunesPanel({ char, charState, updateCharacter }) {
  const [editingIndex, setEditingIndex] = useState(null);

  const runeItems = Array.isArray(charState.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];

  const setEffects = useMemo(() => calculateRuneSetEffects(runeItems), [runeItems]);

  const totalRuneStats = useMemo(() => {
    const acc = {};
    for (const rune of runeItems) {
      if (!rune) continue;
      const stats = extractRuneStats(rune);
      for (const [k, v] of Object.entries(stats)) {
        acc[k] = (acc[k] || 0) + v;
      }
    }
    for (const [k, v] of Object.entries(setEffects.statusBonuses)) {
      acc[k] = (acc[k] || 0) + v;
    }
    return Object.entries(acc)
      .filter(([, val]) => Number(val) > 0)
      .map(([key, value]) => {
        const meta = getRuneStatMeta(key);
        return {
          key,
          label: meta?.label || key,
          isPercent: Boolean(meta?.isPercent),
          value,
        };
      });
  }, [runeItems, setEffects.statusBonuses]);

  const equippedCount = runeItems.filter(Boolean).length;

  const handleSaveRune = (runeObj) => {
    if (editingIndex === null) return;
    const idx = editingIndex;
    updateCharacter(char.id, (prev) => {
      const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
      const nextWrath = [...(prev.wrathRunes || [false, false, false, false, false])];
      nextRuneItems[idx] = runeObj;
      // Mantém sincronia automática com a aba Runas Raiva quando o conjunto for Raiva
      nextWrath[idx] = runeObj.setId === 'raiva';
      return {
        ...prev,
        runeItems: nextRuneItems,
        wrathRunes: nextWrath,
      };
    });
    setEditingIndex(null);
  };

  const handleClearRune = () => {
    if (editingIndex === null) return;
    const idx = editingIndex;
    updateCharacter(char.id, (prev) => {
      const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
      const nextWrath = [...(prev.wrathRunes || [false, false, false, false, false])];
      nextRuneItems[idx] = null;
      nextWrath[idx] = false;
      return {
        ...prev,
        runeItems: nextRuneItems,
        wrathRunes: nextWrath,
      };
    });
    setEditingIndex(null);
  };

  const handleClearAllRunes = () => {
    updateCharacter(char.id, (prev) => ({
      ...prev,
      runeItems: [null, null, null, null, null],
      wrathRunes: [false, false, false, false, false],
    }), true);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_310px] gap-4 items-start">
      {/* PAINEL CONSTELAÇÃO DE RUNAS (layout igual ao jogo) */}
      <div className="relative rounded-2xl border border-zinc-800/90 bg-gradient-to-b from-[#0d1630] via-[#0b1226] to-[#080d1a] p-4 sm:p-5 overflow-hidden">
        {/* Arco decorativo sutil ao fundo */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 260"
          className="pointer-events-none absolute inset-x-0 top-6 w-full h-56 opacity-25 hidden md:block"
        >
          <path
            d="M 65 155 Q 300 20 535 155"
            fill="none"
            stroke="#6366f1"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <circle cx="300" cy="180" r="145" fill="none" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.35" />
        </svg>

        {/* TOPO: SET EFFECT */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090f1f]/90 border border-sky-400/35 text-xs font-bold uppercase tracking-wider text-sky-300">
              <span className="text-sky-400">⬡</span>
              Set Effect
            </span>
            {setEffects.activeSets.length === 0 ? (
              <span className="text-xs text-zinc-400">
                Nenhum conjunto ativo (equipe 2 ou 3 runas do mesmo tipo)
              </span>
            ) : (
              setEffects.activeSets.map((s) => (
                <span
                  key={s.id}
                  title={s.effect}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${
                    s.statusBonus
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                      : 'bg-indigo-500/15 border-indigo-400/50 text-indigo-200'
                  }`}
                >
                  <span>{s.stacks > 1 ? `${s.stacks}× ` : ''}{s.name}</span>
                  <span className="text-[11px] font-mono opacity-80">
                    ({s.count}/{s.required * s.stacks})
                  </span>
                </span>
              ))
            )}
          </div>

          {equippedCount > 0 && (
            <button
              type="button"
              onClick={handleClearAllRunes}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600/15 hover:bg-rose-600/25 text-rose-200 border border-rose-500/40 transition-colors"
            >
              Limpar todas
            </button>
          )}
        </div>

        {/* ARCO DAS 5 RUNAS DE ATRIBUTO */}
        <div className="relative z-10 pt-2 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 items-start justify-items-center max-w-2xl mx-auto">
            {RUNE_SHAPES.map((shape, idx) => {
              const rune = runeItems[idx];
              const rarityDef = rune ? RUNE_RARITIES[rune.rarity] || RUNE_RARITIES.lendario : null;
              const setDef = rune?.setId ? RUNE_SET_MAP[rune.setId] : null;
              const primaryKey = rune?.primaryStat?.key;
              const primaryVal = primaryKey
                ? calculateRunePrimaryValue(primaryKey, rune.rarity, rune.tier, rune.level)
                : 0;

              return (
                <div
                  key={shape.key}
                  className={`flex flex-col items-center gap-1.5 ${ARC_OFFSETS[idx]}`}
                >
                  <button
                    type="button"
                    onClick={() => setEditingIndex(idx)}
                    title={
                      rune
                        ? `${shape.label} — Runa de ${setDef?.name || 'Atributo'} ${rune.tier || ''} (+${rune.level ?? 0}) — clique para editar`
                        : `Clique para configurar ${shape.slotLabel} (${shape.label})`
                    }
                    style={
                      rarityDef
                        ? { boxShadow: `0 0 22px -6px ${rarityDef.glowHex}99` }
                        : undefined
                    }
                    className={`group relative w-[92px] h-[96px] sm:w-[100px] sm:h-[104px] rounded-2xl border-2 backdrop-blur-sm transition-all flex flex-col items-center justify-between p-2 text-center ${
                      rune && rarityDef
                        ? `bg-gradient-to-br ${rarityDef.bgClass} ${rarityDef.borderClass} hover:brightness-110`
                        : 'border-zinc-700/80 bg-[#0b1122]/85 text-zinc-400 hover:border-indigo-400/70 hover:text-zinc-100 hover:bg-[#111a33]'
                    }`}
                  >
                    {rune && rarityDef ? (
                      <>
                        <div className="w-full flex items-center justify-between text-[11px] font-mono leading-none">
                          <span className="font-bold text-amber-300">{rune.tier || 'T4'}</span>
                          <span className="font-black text-white">+{rune.level ?? 0}</span>
                        </div>

                        <div className="flex flex-col items-center justify-center my-auto">
                          <RuneShapeSvg
                            shapeKey={shape.key}
                            className={`w-8 h-8 ${rarityDef.textClass}`}
                          />
                          <span className="mt-0.5 text-[11px] font-bold text-zinc-100 truncate max-w-[82px]">
                            {setDef?.name || rune.name || 'Runa'}
                          </span>
                        </div>

                        <div className="w-full text-[11px] font-mono font-bold text-amber-200 bg-black/45 rounded-md py-0.5 px-1 truncate">
                          {primaryKey
                            ? formatRuneStatValue(primaryKey, primaryVal)
                            : 'Equipada'}
                        </div>
                      </>
                    ) : (
                      <div className="my-auto flex flex-col items-center gap-1.5">
                        <RuneShapeSvg
                          shapeKey={shape.key}
                          className="w-8 h-8 opacity-65 group-hover:opacity-100 transition-opacity"
                        />
                        <span className="text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 leading-none">
                          {shape.label}
                        </span>
                      </div>
                    )}
                  </button>
                  <span className="text-xs font-medium text-zinc-400">
                    {shape.slotLabel}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-200/90">
              ✦ Runa de Atributo ✦
            </span>
          </div>
        </div>

        {/* 3 SLOTS DE RUNA DE HABILIDADE (estrutura visual do jogo) */}
        <div className="relative z-10 mt-2 pt-3 border-t border-zinc-800/70 flex flex-col items-center gap-2">
          <div className="flex items-center justify-center gap-4">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                title="Runa de Habilidade (em breve)"
                className={`w-[68px] h-[68px] rounded-xl border border-dashed border-zinc-800/80 bg-[#080d18]/65 flex flex-col items-center justify-center text-zinc-600 select-none ${
                  i === 1 ? '-mt-3' : ''
                }`}
              >
                <span className="text-lg opacity-50">✦</span>
                <span className="text-[10px] font-medium opacity-60">Hab. {i + 1}</span>
              </div>
            ))}
          </div>
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
            ✦ Runa de Habilidade ✦
          </span>
        </div>
      </div>

      {/* PAINEL LATERAL: EFEITOS DE CONJUNTO + ATRIBUTOS DAS RUNAS */}
      <div className="space-y-3">
        {/* Efeitos de Conjunto */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#0d1322]/95 overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#090d18] border-b border-zinc-800 flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-sky-200">
              Efeitos de Conjunto
            </span>
            <span className="text-xs font-mono text-zinc-400">
              {equippedCount}/5 runas
            </span>
          </div>
          <div className="p-3 space-y-2 text-sm max-h-56 overflow-y-auto">
            {setEffects.activeSets.length === 0 && setEffects.partialSets.length === 0 ? (
              <div className="text-xs text-zinc-500 italic">
                Equipe runas nos 5 espaços ao lado para ativar efeitos de conjunto.
              </div>
            ) : (
              <>
                {setEffects.activeSets.map((s) => (
                  <div
                    key={s.id}
                    className={`rounded-xl border p-2.5 space-y-1 ${
                      s.statusBonus
                        ? 'bg-amber-500/10 border-amber-400/40'
                        : 'bg-indigo-500/10 border-indigo-400/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white">
                        {s.stacks > 1 ? `${s.stacks}× ` : ''}Conjunto {s.name}
                      </span>
                      <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-black/40 text-emerald-300 font-bold">
                        Ativo ({s.count}/{s.required * s.stacks})
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-snug">{s.effect}</p>
                  </div>
                ))}
                {setEffects.partialSets.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-2 flex items-center justify-between gap-2 text-xs text-zinc-400"
                  >
                    <span>Conjunto {s.name}</span>
                    <span className="font-mono">
                      {s.count}/{s.required} peças
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Atributos Totais das Runas */}
        <div className="rounded-2xl border border-zinc-800/90 bg-[#0d1322]/95 overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#090d18] border-b border-zinc-800 flex items-center justify-between">
            <span className="text-sm font-bold uppercase tracking-wider text-indigo-200">
              Atributos de Runas
            </span>
            <span className="text-xs font-mono text-zinc-400">
              {totalRuneStats.length} status
            </span>
          </div>
          <div className="p-3 space-y-1.5 max-h-60 overflow-y-auto text-sm">
            {totalRuneStats.length === 0 ? (
              <div className="text-xs text-zinc-500 italic">
                Nenhum atributo de runa ativo.
              </div>
            ) : (
              totalRuneStats.map((st) => (
                <div
                  key={st.key}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-zinc-950/70 border border-zinc-800/70"
                >
                  <span className="text-zinc-200 leading-snug break-words min-w-0">
                    {st.label}
                  </span>
                  <span className="font-mono font-bold text-amber-200 shrink-0">
                    +{formatRuneStatValue(st.key, st.value)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* MODAL DE CONFIGURAÇÃO / APRIMORAMENTO DE RUNA */}
      <RuneConfigModal
        open={editingIndex !== null}
        characterName={char.name}
        shapeIndex={editingIndex ?? 0}
        currentRune={editingIndex !== null ? runeItems[editingIndex] : null}
        onSave={handleSaveRune}
        onClear={handleClearRune}
        onClose={() => setEditingIndex(null)}
      />
    </div>
  );
}
