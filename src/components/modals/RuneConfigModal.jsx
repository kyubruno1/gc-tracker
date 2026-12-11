import React, { useEffect, useState } from 'react';
import {
  RUNE_RARITIES,
  RUNE_RARITY_LIST,
  RUNE_SECONDARY_STAT_LIST,
  RUNE_SETS,
  RUNE_SET_MAP,
  RUNE_SHAPES,
  RUNE_STAT_CATALOG,
  RUNE_TIERS,
  createDefaultRune,
  formatRuneStatValue,
  getSecondaryUnlockLevel,
  getSecondaryUpgradeCount,
  getSuggestedPrimaryValue,
  getUnlockedSecondarySlots,
} from '../../constants/runeCatalog';

export function RuneShapeSvg({ shapeKey, className = 'w-7 h-7' }) {
  const common = {
    viewBox: '0 0 32 32',
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (shapeKey) {
    case 'circulo':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="6" strokeOpacity="0.45" />
        </svg>
      );
    case 'escudo':
      return (
        <svg {...common}>
          <path d="M7 7.5C11 5.5 21 5.5 25 7.5V15.5C25 21.5 20.8 25.5 16 27.5C11.2 25.5 7 21.5 7 15.5V7.5Z" />
          <path d="M11 11C13.5 9.8 18.5 9.8 21 11V15.5C21 19 18.6 21.4 16 22.8C13.4 21.4 11 19 11 15.5V11Z" strokeOpacity="0.45" />
        </svg>
      );
    case 'losango':
      return (
        <svg {...common}>
          <polygon points="16,4 28,16 16,28 4,16" />
          <polygon points="16,9.5 22.5,16 16,22.5 9.5,16" strokeOpacity="0.45" />
        </svg>
      );
    case 'pentagono':
      return (
        <svg {...common}>
          <polygon points="16,4 27.5,12.5 23,26.5 9,26.5 4.5,12.5" />
          <polygon points="16,9.5 22.2,14 19.8,21.5 12.2,21.5 9.8,14" strokeOpacity="0.45" />
        </svg>
      );
    case 'hexagono':
    default:
      return (
        <svg {...common}>
          <polygon points="16,4 26.5,10 26.5,22 16,28 5.5,22 5.5,10" />
          <polygon points="16,9.5 21.8,12.8 21.8,19.2 16,22.5 10.2,19.2 10.2,12.8" strokeOpacity="0.45" />
        </svg>
      );
  }
}

export function RuneConfigModal({
  open,
  characterName,
  shapeIndex,
  currentRune,
  onSave,
  onClear,
  onClose,
}) {
  const shape = RUNE_SHAPES[shapeIndex] || RUNE_SHAPES[0];

  const [draft, setDraft] = useState(() => createDefaultRune(shapeIndex));
  const [manualPrimaryValue, setManualPrimaryValue] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (currentRune && currentRune.primaryStat) {
      const normalizedSecondaries = [0, 1, 2].map((i) => ({
        key: currentRune.secondaryStats?.[i]?.key || '',
        value: Number(currentRune.secondaryStats?.[i]?.value) || 0,
      }));
      setDraft({
        id: currentRune.id || `rune_${shape.key}_${Date.now()}`,
        shapeKey: shape.key,
        setId: RUNE_SET_MAP[currentRune.setId] ? currentRune.setId : 'raiva',
        rarity: RUNE_RARITIES[currentRune.rarity] ? currentRune.rarity : 'lendario',
        tier: RUNE_TIERS.some((t) => t.id === currentRune.tier) ? currentRune.tier : 'T4',
        level: Math.max(0, Math.min(10, Math.floor(Number(currentRune.level) || 0))),
        primaryStat: {
          key: shape.primaryStats.includes(currentRune.primaryStat.key)
            ? currentRune.primaryStat.key
            : shape.primaryStats[0],
          value: Number(currentRune.primaryStat.value) || 0,
        },
        secondaryStats: normalizedSecondaries,
      });
      setManualPrimaryValue(true);
    } else {
      setDraft(createDefaultRune(shapeIndex));
      setManualPrimaryValue(false);
    }
  }, [open, shapeIndex, currentRune, shape.key, shape.primaryStats]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const rarityDef = RUNE_RARITIES[draft.rarity] || RUNE_RARITIES.lendario;
  const setDef = RUNE_SET_MAP[draft.setId] || RUNE_SETS[0];
  const primaryDef = RUNE_STAT_CATALOG[draft.primaryStat.key] || RUNE_STAT_CATALOG.attack;
  const unlockedCount = getUnlockedSecondarySlots(draft.rarity, draft.level);
  const extraUpgrades = getSecondaryUpgradeCount(draft.rarity, draft.level);
  const suggestedPrimary = getSuggestedPrimaryValue(
    draft.primaryStat.key,
    draft.rarity,
    draft.tier,
    draft.level
  );

  const updateFieldWithOptionalPrimarySync = (patch) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      if (!manualPrimaryValue) {
        next.primaryStat = {
          ...next.primaryStat,
          value: getSuggestedPrimaryValue(
            next.primaryStat.key,
            next.rarity,
            next.tier,
            next.level
          ),
        };
      }
      return next;
    });
  };

  const applyEnhanceDelta = (delta) => {
    const nextLvl = Math.max(0, Math.min(10, draft.level + delta));
    updateFieldWithOptionalPrimarySync({ level: nextLvl });
  };

  const setEnhanceDirect = (targetLvl) => {
    const nextLvl = Math.max(0, Math.min(10, targetLvl));
    updateFieldWithOptionalPrimarySync({ level: nextLvl });
  };

  const handlePrimaryStatChange = (newKey) => {
    setDraft((prev) => ({
      ...prev,
      primaryStat: {
        key: newKey,
        value: getSuggestedPrimaryValue(newKey, prev.rarity, prev.tier, prev.level),
      },
    }));
    setManualPrimaryValue(false);
  };

  const handleSecondaryChange = (slotIdx, field, val) => {
    setDraft((prev) => {
      const nextSec = [...prev.secondaryStats];
      nextSec[slotIdx] = {
        ...nextSec[slotIdx],
        [field]: field === 'value' ? val : val,
      };
      return { ...prev, secondaryStats: nextSec };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedPrimaryVal = Math.max(0, Number(draft.primaryStat.value) || 0);
    const cleanedSecondaries = draft.secondaryStats.map((s) => ({
      key: s.key || '',
      value: Math.max(0, Number(s.value) || 0),
    }));

    onSave({
      ...draft,
      name: `Runa de ${setDef.name} ${draft.tier} (+${draft.level})`,
      primaryStat: {
        key: draft.primaryStat.key,
        value: cleanedPrimaryVal,
      },
      secondaryStats: cleanedSecondaries,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Configurar Runa ${shape.label}`}
        className="w-full max-w-2xl rounded-2xl border border-indigo-500/35 bg-[#0e1424] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABEÇALHO COM PREVIEW DA RUNA */}
        <div className="px-5 py-4 border-b border-zinc-800 bg-[#0a0f1d] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`relative w-14 h-14 rounded-xl border-2 bg-gradient-to-br ${rarityDef.bgClass} ${rarityDef.borderClass} flex items-center justify-center shrink-0 shadow-lg`}
            >
              <span className="absolute top-0.5 left-1 text-[10px] font-mono font-bold text-amber-300 leading-none">
                {draft.tier}
              </span>
              <RuneShapeSvg shapeKey={shape.key} className={`w-7 h-7 ${rarityDef.textClass}`} />
              <span className="absolute bottom-0.5 right-1 text-[10px] font-mono font-black text-white leading-none">
                +{draft.level}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
                {shape.slotLabel} ({shape.label}) • {characterName}
              </div>
              <h3 className={`text-base sm:text-lg font-bold truncate ${rarityDef.textClass}`}>
                Runa de {setDef.name} {draft.tier} (+{draft.level})
              </h3>
              <div className="text-xs text-zinc-400 truncate">
                {primaryDef.label}: <strong className="text-zinc-100 font-mono">+{formatRuneStatValue(draft.primaryStat.key, draft.primaryStat.value)}</strong>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurador de runa"
            className="text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-zinc-800 text-base font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* CONJUNTO + TIER */}
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Conjunto da Runa
              </label>
              <select
                value={draft.setId}
                onChange={(e) => setDraft((prev) => ({ ...prev, setId: e.target.value }))}
                className="w-full bg-zinc-950 border border-zinc-700/80 rounded-xl px-3 py-2 text-sm font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
              >
                {RUNE_SETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.required} peças){s.statusBonus ? ' ★ Status' : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-zinc-400 leading-snug">
                <strong className="text-indigo-300">{setDef.required} peças:</strong> {setDef.effect}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
                Tier
              </label>
              <div className="inline-flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                {RUNE_TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateFieldWithOptionalPrimarySync({ tier: t.id })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                      draft.tier === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RARIDADE */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300">
              Raridade (define espaços secundários iniciais e escala do atributo primário)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RUNE_RARITY_LIST.map((r) => {
                const active = draft.rarity === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => updateFieldWithOptionalPrimarySync({ rarity: r.id })}
                    className={`px-3 py-2 rounded-xl border text-left transition-all ${
                      active
                        ? `${r.badgeClass} shadow-sm`
                        : 'bg-zinc-950/70 border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-sm font-bold">{r.label}</div>
                    <div className="text-xs opacity-80">
                      Nv.0: {r.initialSecondarySlots} sec.
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* APRIMORAMENTO (+0 ATÉ +10) */}
          <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Aprimoramento (Fortalecer)
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Secundárias liberadas: <strong className="text-zinc-100 font-mono">{unlockedCount}/3</strong>
                  {extraUpgrades > 0 && (
                    <span className="ml-2 text-emerald-300">
                      • +{extraUpgrades} melhoria(s) em secundárias
                    </span>
                  )}
                </div>
              </div>
              <span className="text-lg font-mono font-black text-amber-300">+{draft.level}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEnhanceDirect(0)}
                disabled={draft.level === 0}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-700 text-zinc-300"
              >
                +0
              </button>
              <button
                type="button"
                onClick={() => applyEnhanceDelta(-1)}
                disabled={draft.level === 0}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 border border-zinc-700 text-zinc-200"
              >
                -1
              </button>
              <button
                type="button"
                onClick={() => applyEnhanceDelta(1)}
                disabled={draft.level >= 10}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-indigo-600/25 hover:bg-indigo-600/40 disabled:opacity-40 border border-indigo-400/50 text-indigo-100"
              >
                +1 Nível
              </button>
              <button
                type="button"
                onClick={() => applyEnhanceDelta(3)}
                disabled={draft.level >= 10}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-sky-600/25 hover:bg-sky-600/40 disabled:opacity-40 border border-sky-400/50 text-sky-100"
              >
                +3 Níveis
              </button>
              <button
                type="button"
                onClick={() => setEnhanceDirect(10)}
                disabled={draft.level >= 10}
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-amber-500/20 hover:bg-amber-500/35 disabled:opacity-40 border border-amber-400/55 text-amber-200"
              >
                Direto +10
              </button>

              <div className="ml-auto flex items-center gap-1.5">
                {[3, 6, 9, 10].map((m) => (
                  <span
                    key={m}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold border ${
                      draft.level >= m
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
                        : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                    }`}
                  >
                    +{m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ATRIBUTO PRIMÁRIO */}
          <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Atributo Primário ({shape.label})
              </span>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({
                    ...prev,
                    primaryStat: { ...prev.primaryStat, value: suggestedPrimary },
                  }));
                  setManualPrimaryValue(false);
                }}
                className="text-xs text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
              >
                Usar sugerido ({formatRuneStatValue(draft.primaryStat.key, suggestedPrimary)})
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2">
              <select
                value={draft.primaryStat.key}
                onChange={(e) => handlePrimaryStatChange(e.target.value)}
                className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
              >
                {shape.primaryStats.map((statKey) => {
                  const def = RUNE_STAT_CATALOG[statKey];
                  return (
                    <option key={statKey} value={statKey}>
                      {def ? def.label : statKey}
                    </option>
                  );
                })}
              </select>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  step={primaryDef.step || 1}
                  value={draft.primaryStat.value}
                  onChange={(e) => {
                    setManualPrimaryValue(true);
                    setDraft((prev) => ({
                      ...prev,
                      primaryStat: {
                        ...prev.primaryStat,
                        value: e.target.value === '' ? '' : Number(e.target.value),
                      },
                    }));
                  }}
                  className="w-full bg-zinc-950 border border-amber-400/50 rounded-lg px-3 py-2 text-right font-mono text-sm font-bold text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-400/60"
                />
                {primaryDef.isPercent && (
                  <span className="text-sm font-mono text-zinc-400">%</span>
                )}
              </div>
            </div>
          </div>

          {/* PROPRIEDADES SECUNDÁRIAS (3 ESPAÇOS) */}
          <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                Propriedades Secundárias ({unlockedCount}/3 desbloqueadas)
              </span>
              <span className="text-xs text-zinc-400">
                Desbloqueio em +3, +6 e +9
              </span>
            </div>

            <div className="space-y-2">
              {[0, 1, 2].map((idx) => {
                const isUnlocked = idx < unlockedCount;
                const unlockLvl = getSecondaryUnlockLevel(draft.rarity, idx);
                const sec = draft.secondaryStats[idx] || { key: '', value: 0 };
                const secDef = sec.key ? RUNE_STAT_CATALOG[sec.key] : null;

                if (!isUnlocked) {
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-dashed border-zinc-800 bg-zinc-950/50 text-xs text-zinc-500"
                    >
                      <span className="flex items-center gap-2">
                        <span>🔒</span>
                        <span>Propriedade Secundária {idx + 1}</span>
                      </span>
                      <span className="font-mono text-zinc-400">
                        Desbloqueia no +{unlockLvl}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2 items-center"
                  >
                    <select
                      value={sec.key}
                      onChange={(e) => handleSecondaryChange(idx, 'key', e.target.value)}
                      className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                    >
                      <option value="">— Selecione a {idx + 1}ª propriedade secundária —</option>
                      {RUNE_SECONDARY_STAT_LIST.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}{opt.isPercent ? ' (%)' : ''}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        step={secDef?.step || 0.01}
                        disabled={!sec.key}
                        value={sec.key ? sec.value : ''}
                        placeholder="0"
                        onChange={(e) =>
                          handleSecondaryChange(
                            idx,
                            'value',
                            e.target.value === '' ? '' : Number(e.target.value)
                          )
                        }
                        className="w-full bg-zinc-950 border border-zinc-700/80 disabled:opacity-40 rounded-lg px-3 py-2 text-right font-mono text-sm font-semibold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
                      {secDef?.isPercent && (
                        <span className="text-sm font-mono text-zinc-400">%</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RODAPÉ */}
          <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            {currentRune ? (
              <button
                type="button"
                onClick={onClear}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold bg-rose-600/20 hover:bg-rose-600/30 text-rose-200 border border-rose-500/45 transition-colors"
              >
                Desequipar Runa
              </button>
            ) : (
              <span className="text-xs text-zinc-500">Slot atualmente vazio</span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-colors"
              >
                Salvar Runa
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
