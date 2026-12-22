import React, { useEffect, useMemo, useState } from 'react';
import { CHARACTERS } from '../../constants/characters';
import {
  calculateEquipmentSetEffects,
  canSlotHaveStoneAndCards,
  getEquipmentRarityMeta,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';
import { calculateVisualSetEffects } from '../../constants/visualCatalog';
import { calculateCharacterStats } from '../../utils/calculations';
import { CharacterAvatar } from '../ui/CharacterAvatar';

const COMPARE_STATS = [
  { key: 'totalAttack', label: 'Ataque Total', isPercent: false, highlight: true },
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'HP', isPercent: false },
  { key: 'contaminationResist', label: 'Resistência a Contaminação', isPercent: true },
  { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', isPercent: true },
  { key: 'bossDmg', label: 'Dano em Chefes', isPercent: true },
  { key: 'allSkillDmg', label: 'Dano de Todas as Habilidades', isPercent: true },
];

function fmtVal(val, isPercent) {
  const n = Number(val) || 0;
  return isPercent ? `${n.toFixed(2)}%` : Math.round(n).toLocaleString('pt-BR');
}

function summarizeBuildGear(charState) {
  const eq = charState?.equipment || {};
  let equippedCount = 0;
  let stoneCount = 0;
  let cardFilled = 0;
  let cardTotal = 0;

  for (const [slotKey, item] of Object.entries(eq)) {
    if (!item || typeof item !== 'object') continue;
    equippedCount += 1;
    if (canSlotHaveStoneAndCards(slotKey)) {
      if (item.stone && typeof item.stone === 'object') stoneCount += 1;
      const meta = getEquipmentRarityMeta(inferEquipmentRarity(item));
      cardTotal += meta.cardSlots || 0;
      if (Array.isArray(item.cards)) {
        cardFilled += item.cards
          .slice(0, meta.cardSlots)
          .filter(
            (c) =>
              c &&
              ((Array.isArray(c.stats) && c.stats.some((s) => s && s.key && Number(s.value) > 0)) ||
                Boolean(c.cardId))
          ).length;
      }
    }
  }

  const eqSets = calculateEquipmentSetEffects(eq).activeSets.filter((s) => s.activeTiers.length > 0);
  const visSets = calculateVisualSetEffects(charState?.visual || {}).activeSets.filter(
    (s) => s.activeTiers.length > 0
  );

  return { equippedCount, stoneCount, cardFilled, cardTotal, eqSets, visSets };
}

function buildStateForProfile(baseCharState, profileIdx) {
  const curIdx = Number(baseCharState?.activeProfileIndex) === 1 ? 1 : 0;
  if (profileIdx === curIdx) return baseCharState;
  const saved = Array.isArray(baseCharState?.buildProfiles)
    ? baseCharState.buildProfiles[profileIdx]
    : null;
  if (!saved) {
    return {
      ...baseCharState,
      equipment: {},
      visual: {},
      runeItems: [null, null, null, null, null],
      title: null,
    };
  }
  return {
    ...baseCharState,
    equipment: saved.equipment || {},
    visual: saved.visual || {},
    runeItems: Array.isArray(saved.runeItems) ? saved.runeItems : [null, null, null, null, null],
    title: saved.title || null,
  };
}

export function BuildCompareModal({
  hidden = [],
  open,
  onClose,
  leftChar,
  leftCharState,
  charactersState,
  accountCollections,
}) {
  const [rightTarget, setRightTarget] = useState('');

  const otherChars = useMemo(
    () => CHARACTERS.filter((c) => c.id !== leftChar?.id && !hidden.includes(c.id)),
    [leftChar?.id, hidden]
  );

  useEffect(() => {
    if (!open || !leftChar) return;
    // Default: seleciona o outro personagem com maior AT (ou o primeiro da lista)
    let bestId = otherChars[0]?.id || otherProfileOptionId;
    let bestAt = -1;
    for (const c of otherChars) {
      const st = charactersState?.[c.id];
      if (!st) continue;
      const s = calculateCharacterStats(st, c.resourceType || 'MP', accountCollections, charactersState);
      if ((s.totalAttack || 0) > bestAt) {
        bestAt = s.totalAttack || 0;
        bestId = c.id;
      }
    }
    setRightTarget(bestId);
  }, [open, leftChar?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const leftActiveProfile = Number(leftCharState?.activeProfileIndex) === 1 ? 1 : 0;
  const otherProfileIdx = leftActiveProfile === 0 ? 1 : 0;
  const otherProfileOptionId = `__profile_${otherProfileIdx}`;

  const rightData = useMemo(() => {
    if (!open || !leftChar) return null;
    if (!otherChars.length || rightTarget === otherProfileOptionId) {
      const state = buildStateForProfile(leftCharState, otherProfileIdx);
      const stats = calculateCharacterStats(
        state,
        leftChar.resourceType || 'MP',
        accountCollections,
        charactersState
      );
      return {
        char: leftChar,
        label: `${leftChar.name} (Perfil ${otherProfileIdx + 1})`,
        state,
        stats,
        summary: summarizeBuildGear(state),
      };
    }
    const targetChar = otherChars.find((c) => c.id === rightTarget) || otherChars[0];
    if (!targetChar) return null;
    const state = charactersState?.[targetChar.id];
    const stats = calculateCharacterStats(
      state,
      targetChar.resourceType || 'MP',
      accountCollections,
      charactersState
    );
    return {
      char: targetChar,
      label: targetChar.name,
      state,
      stats,
      summary: summarizeBuildGear(state),
    };
  }, [
    open,
    leftChar,
    leftCharState,
    rightTarget,
    otherProfileOptionId,
    otherProfileIdx,
    otherChars,
    charactersState,
    accountCollections,
  ]);

  const leftData = useMemo(() => {
    if (!open || !leftChar || !leftCharState) return null;
    const stats = calculateCharacterStats(
      leftCharState,
      leftChar.resourceType || 'MP',
      accountCollections,
      charactersState
    );
    return {
      char: leftChar,
      label: `${leftChar.name} (Perfil ${leftActiveProfile + 1})`,
      state: leftCharState,
      stats,
      summary: summarizeBuildGear(leftCharState),
    };
  }, [open, leftChar, leftCharState, leftActiveProfile, accountCollections, charactersState]);

  if (!open || !leftData || !rightData) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Comparador de Builds Lado a Lado"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] rounded-2xl border border-indigo-500/40 bg-[#0d1320] text-zinc-100 shadow-2xl shadow-black/80 overflow-hidden flex flex-col"
      >
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-zinc-800/90 bg-[#0a0f1c] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>⚖️</span>
              <span>Comparador de Builds Lado a Lado</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Compare dois personagens da sua conta ou o Perfil 1 vs Perfil 2 do mesmo personagem.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800"
          >
            ✕
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Seletores / Cabeçalhos dos dois lados */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-indigo-500/35 bg-indigo-950/20 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CharacterAvatar char={leftData.char} />
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-indigo-300">
                    Base (Esquerda)
                  </div>
                  <div className="text-sm font-bold text-white truncate">{leftData.label}</div>
                  <div className="text-xs font-mono text-amber-300 font-bold">
                    AT {leftData.stats.totalAttack.toLocaleString('pt-BR')} • {leftData.stats.rank}
                  </div>
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-zinc-400 shrink-0">
                <div>{leftData.summary.stoneCount}/7 pedras</div>
                <div>
                  {leftData.summary.cardFilled}/{leftData.summary.cardTotal} cartas
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-950/15 p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <CharacterAvatar char={rightData.char} />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-amber-300">
                    Comparar com (Direita)
                  </div>
                  <select
                    value={rightTarget}
                    onChange={(e) => setRightTarget(e.target.value)}
                    className="mt-0.5 w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  >
                    <option value={otherProfileOptionId}>
                      {leftChar.name} — Perfil {otherProfileIdx + 1} (mesmo personagem)
                    </option>
                    <optgroup label="Outros Personagens">
                      {otherChars.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <div className="text-xs font-mono text-amber-300 font-bold mt-1">
                    AT {rightData.stats.totalAttack.toLocaleString('pt-BR')} • {rightData.stats.rank}
                  </div>
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-zinc-400 shrink-0">
                <div>{rightData.summary.stoneCount}/7 pedras</div>
                <div>
                  {rightData.summary.cardFilled}/{rightData.summary.cardTotal} cartas
                </div>
              </div>
            </div>
          </div>

          {/* Tabela Comparativa de Status */}
          <div className="rounded-xl border border-zinc-800/90 bg-[#090d16]/85 overflow-hidden">
            <div className="grid grid-cols-[1.2fr_1fr_0.9fr_1fr] gap-2 px-3.5 py-2 bg-[#0a0f1c] border-b border-zinc-800 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <span>Atributo</span>
              <span className="text-right truncate">{leftData.label}</span>
              <span className="text-center">Diferença</span>
              <span className="text-right truncate">{rightData.label}</span>
            </div>
            <div className="divide-y divide-zinc-800/60 text-xs sm:text-sm">
              {COMPARE_STATS.map((row) => {
                const lv = Number(leftData.stats[row.key]) || 0;
                const rv = Number(rightData.stats[row.key]) || 0;
                const diff = lv - rv;
                const hasDiff = Math.abs(diff) >= 0.005;
                const leftWins = hasDiff && diff > 0;
                const rightWins = hasDiff && diff < 0;

                return (
                  <div
                    key={row.key}
                    className={`grid grid-cols-[1.2fr_1fr_0.9fr_1fr] gap-2 px-3.5 py-2 items-center ${
                      row.highlight ? 'bg-amber-500/8 font-bold' : ''
                    }`}
                  >
                    <span className={row.highlight ? 'text-amber-300' : 'text-zinc-300'}>
                      {row.label}
                    </span>
                    <span
                      className={`text-right font-mono ${
                        leftWins
                          ? 'text-emerald-300 font-bold'
                          : row.highlight
                            ? 'text-amber-200'
                            : 'text-zinc-200'
                      }`}
                    >
                      {fmtVal(lv, row.isPercent)}
                    </span>
                    <span className="text-center font-mono text-[11px]">
                      {hasDiff ? (
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border ${
                            diff > 0
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                          }`}
                        >
                          {diff > 0 ? '+' : ''}
                          {fmtVal(diff, row.isPercent)}
                        </span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </span>
                    <span
                      className={`text-right font-mono ${
                        rightWins
                          ? 'text-emerald-300 font-bold'
                          : row.highlight
                            ? 'text-amber-200'
                            : 'text-zinc-200'
                      }`}
                    >
                      {fmtVal(rv, row.isPercent)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Conjuntos Ativos Lado a Lado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { title: `Conjuntos — ${leftData.label}`, summary: leftData.summary },
              { title: `Conjuntos — ${rightData.label}`, summary: rightData.summary },
            ].map((col) => (
              <div
                key={col.title}
                className="rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-3 space-y-2"
              >
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  {col.title}
                </div>
                {col.summary.eqSets.length === 0 && col.summary.visSets.length === 0 ? (
                  <div className="text-zinc-500 italic">Nenhum conjunto ativo</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {col.summary.eqSets.map((s) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 font-semibold"
                      >
                        {s.name} ({s.equippedCount}/{s.maxPieces})
                      </span>
                    ))}
                    {col.summary.visSets.map((s) => (
                      <span
                        key={s.id}
                        className="px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-400/35 text-purple-200 font-semibold"
                      >
                        {s.name} ({s.equippedCount}/{s.maxPieces})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
