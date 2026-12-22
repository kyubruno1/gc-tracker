import React, { useMemo, useState } from 'react';
import { CHARACTERS } from '../constants/characters';
import {
  COLLECTION_SUBTABS,
  HERO_AWAKENING_LIBERATION_MILESTONES,
  HERO_AWAKENING_MILESTONES,
  HERO_LV85_MILESTONES,
  MONSTER_CARD_MAX_LEVEL,
  MONSTER_CARD_MILESTONES,
} from '../constants/gameData';
import {
  calculateMonsterCardBonuses,
  calculateVisualChaseBonuses,
  computeAccountCollectionBonuses,
  countAccountAwakeningProgress,
} from '../utils/calculations';
import {
  HERO_COLLECTION_CATALOG,
  calculateHeroCollectionBonuses,
  formatHeroClassLines,
} from '../constants/heroCollectionCatalog';
import {
  VISUAL_CHASE_CATALOG,
  VISUAL_CHASE_STAT_META,
  formatVisualChaseReward,
} from '../constants/visualChaseCatalog';
import { createDefaultAccountCollections } from '../utils/storage';

const MONSTER_CARD_FIELDS = [
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'Vitalidade (HP)', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'specialDefense', label: 'Defesa Especial', isPercent: false },
  { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'chasePoints', label: 'Ponto Chase', isPercent: false, highlight: true },
];

const HERO_COLLECTION_FIELDS = [
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'Vitalidade', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'specialDefense', label: 'Defesa Especial', isPercent: false },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true },
  { key: 'critDamageReduction', label: 'Dano Crítico Recebido', isPercent: true, negative: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'backAttackDmg', label: 'Ataques pelas Costas', isPercent: true },
];

const VISUAL_CHASE_FIELDS = [
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'HP', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'critChance', label: 'Chance de Crítico', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'critDamageReduction', label: 'Redução Dano Crítico', isPercent: true, negative: true },
  { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true },
  { key: 'expBonus', label: 'Ganho Adicional de EXP', isPercent: true },
  { key: 'gpBonus', label: 'Ganho Adicional de GP', isPercent: true },
  { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false },
];

function StatDisplayRow({ label, value, isPercent, highlight, negative = false, activeRing = false }) {
  const num = Number(value) || 0;
  const sign = negative && num > 0 ? '-' : '+';
  const formatted = isPercent
    ? `${sign}${num.toFixed(2)}%`
    : `${sign}${num.toLocaleString('pt-BR')}`;

  return (
    <div
      className={`flex items-center justify-between gap-2 py-1.5 px-3 rounded-lg border transition-all ${
        activeRing
          ? 'bg-amber-500/15 border-amber-400/90 ring-1 ring-amber-300/70'
          : 'bg-[#090d16]/75 border-zinc-800/70'
      }`}
    >
      <span
        className={`text-xs truncate ${
          activeRing
            ? 'text-amber-200 font-bold'
            : highlight
              ? 'text-fuchsia-300 font-semibold'
              : 'text-zinc-300'
        }`}
      >
        {label}
      </span>
      <span
        className={`font-mono text-xs font-bold shrink-0 ${
          activeRing
            ? 'text-amber-300'
            : num === 0
              ? 'text-zinc-500'
              : highlight
                ? 'text-fuchsia-300'
                : 'text-indigo-200'
        }`}
      >
        {formatted}
      </span>
    </div>
  );
}

const VISUAL_CHASE_SLOTS = [
  { key: '1', label: '1ª Classe', short: '1ª', maxPieces: 6 },
  { key: '2', label: '2ª Classe', short: '2ª', maxPieces: 7 },
  { key: '3', label: '3ª Classe', short: '3ª', maxPieces: 7 },
  { key: '4', label: '4ª Classe', short: '4ª', maxPieces: 7 },
  { key: 'awk', label: 'Despertar', short: 'AWK', maxPieces: 7 },
];

function ClassPortrait({ char, slotKey, badgeLabel, active = true }) {
  const [stage, setStage] = useState(0); // 0: classes .webp, 1: classes .png, 2: avatar .png, 3: monogram
  const classCandidates = [
    `./classes/${char.id}_${slotKey}.webp`,
    `./classes/${char.id}_${slotKey}.png`,
  ];

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none transition-all duration-200 ${
        active ? 'brightness-100 saturate-100' : 'brightness-[0.38] saturate-[0.35]'
      }`}
      style={{
        background: `radial-gradient(circle at 50% 35%, ${char.bgHex}55 0%, #090d16 82%)`,
      }}
    >
      {stage < classCandidates.length ? (
        <img
          src={classCandidates[stage]}
          alt={`${char.name} ${badgeLabel}`}
          loading="lazy"
          onError={() => setStage((s) => s + 1)}
          className="w-full h-full object-cover object-top"
        />
      ) : stage === 2 ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-1.5">
          <img
            src={`./avatars/${char.id}.png`}
            alt={char.name}
            loading="lazy"
            onError={() => setStage(3)}
            className="w-10 h-10 rounded-full object-cover border border-white/15 shadow-md opacity-85"
          />
          <span className="px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-[10px] font-mono font-bold text-zinc-200 tracking-wide">
            {badgeLabel}
          </span>
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-1.5">
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold border border-white/15 shadow-md"
            style={{ backgroundColor: char.bgHex, color: char.textHex }}
          >
            {char.name.slice(0, 2).toUpperCase()}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-[10px] font-mono font-bold text-zinc-200 tracking-wide">
            {badgeLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export function CollectionsTab({
  visibleCharacters = CHARACTERS,
  charactersState,
  accountCollections,
  onUpdateCollections,
  forcedSubTab = null,
}) {
  const orderedCharacters = CHARACTERS;
  const [internalSubTab, setInternalSubTab] = useState('monsterCards');
  const activeSubTab = forcedSubTab || internalSubTab;
  const setActiveSubTab = setInternalSubTab;
  const [cardFilter, setCardFilter] = useState('all');
  const [heroEffectView, setHeroEffectView] = useState('lv85');
  const [hoveredHeroClass, setHoveredHeroClass] = useState(null);
  const [visualCharFilter, setVisualCharFilter] = useState('all');
  const [visualStatusFilter, setVisualStatusFilter] = useState('all');
  const [visualStatFilter, setVisualStatFilter] = useState('all');

  const collections = useMemo(
    () => accountCollections || createDefaultAccountCollections(),
    [accountCollections]
  );

  const monsterCardLevel = collections.monsterCards?.totalLevel ?? 0;

  const monsterCardBonuses = useMemo(
    () => calculateMonsterCardBonuses(monsterCardLevel),
    [monsterCardLevel]
  );

  const heroCollectionBonuses = useMemo(
    () => calculateHeroCollectionBonuses(collections.heroes?.classes),
    [collections.heroes?.classes]
  );

  const filteredCardMilestones = useMemo(() => {
    if (cardFilter === 'active') {
      return MONSTER_CARD_MILESTONES.filter((m) => monsterCardLevel >= m.level);
    }
    if (cardFilter === 'upcoming') {
      return MONSTER_CARD_MILESTONES.filter((m) => monsterCardLevel < m.level);
    }
    return MONSTER_CARD_MILESTONES;
  }, [cardFilter, monsterCardLevel]);

  const combinedBonuses = useMemo(
    () => computeAccountCollectionBonuses(collections, charactersState),
    [collections, charactersState]
  );

  const lv85Count = useMemo(() => {
    const levels = collections.heroes?.levels || {};
    return orderedCharacters.filter((c) => (levels[c.id] ?? 0) >= 85).length;
  }, [collections.heroes?.levels, orderedCharacters]);

  const { awakeningCount, liberationCount } = useMemo(
    () => countAccountAwakeningProgress(charactersState),
    [charactersState]
  );

  const updateMonsterCards = (updater) => {
    onUpdateCollections((prev) => ({
      ...prev,
      monsterCards: updater(prev.monsterCards),
    }));
  };

  const updateHeroes = (updater, bulk = false) => {
    onUpdateCollections((prev) => ({
      ...prev,
      heroes: updater(prev.heroes),
    }), bulk);
  };

  const updateVisualChase = (updater, bulk = false) => {
    onUpdateCollections((prev) => ({
      ...prev,
      visualChase: updater(prev.visualChase),
    }), bulk);
  };

  const setAllHeroLevels = (level) => {
    updateHeroes((prev) => {
      const nextLevels = { ...prev.levels };
      for (const c of orderedCharacters) {
        nextLevels[c.id] = level;
      }
      return { ...prev, levels: nextLevels };
    }, true);
  };

  const setAllHeroClasses = (selectAll) => {
    updateHeroes((prev) => {
      const nextClasses = { ...prev.classes };
      for (const c of orderedCharacters) {
        nextClasses[c.id] = selectAll ? c.classCount || 4 : 0;
      }
      return { ...prev, classes: nextClasses };
    }, true);
  };

  return (
    <div className="space-y-4">
      {/* SUB-ABAS + RESUMO CONSOLIDADO DE BÔNUS GLOBAIS */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {!forcedSubTab && (
          <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90 self-start">
            {COLLECTION_SUBTABS.map((sub) => {
              const active = activeSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveSubTab(sub.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                      : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 bg-[#111827] border border-zinc-800/90 rounded-xl px-3.5 py-2 text-[11px] text-zinc-300">
          <span className="text-indigo-300 font-semibold uppercase tracking-wider text-[10px]">
            Bônus Global na Conta:
          </span>
          <span className="font-mono">
            ATQ <strong className="text-white">+{combinedBonuses.attack.toLocaleString('pt-BR')}</strong>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono">
            Crít <strong className="text-amber-300">+{combinedBonuses.critChance.toFixed(2)}%</strong>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono">
            DC <strong className="text-amber-300">+{combinedBonuses.critDamage.toFixed(2)}%</strong>
          </span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono">
            Esp <strong className="text-sky-300">+{combinedBonuses.specialAttack.toLocaleString('pt-BR')}</strong>
          </span>
        </div>
      </div>

      {/* SUB-ABA 1: CARTAS DE MONSTRO */}
      {activeSubTab === 'monsterCards' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">Recompensa de Coleção — Cartas de Monstro</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Recompensas automáticas a cada 5 níveis (Faixa 1: Nv. 5–1000 · Faixa 2: Nv. 1005–2500).
                </p>
              </div>
              <div className="inline-flex items-center gap-1 bg-zinc-950/80 p-0.5 rounded-lg border border-zinc-800">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Ativos' },
                  { id: 'upcoming', label: 'Próximos' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCardFilter(opt.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      cardFilter === opt.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="max-h-[64vh] overflow-y-auto">
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-[#0a0f1a] border-b border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Nível Total</th>
                    <th className="py-2.5 px-4 text-center">Recompensas</th>
                    <th className="py-2.5 px-4 text-right">Estado Ativo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {filteredCardMilestones.map((m) => {
                    const active = monsterCardLevel >= m.level;
                    return (
                      <tr key={m.level} className="hover:bg-zinc-800/35 transition-colors">
                        <td className="py-2.5 px-4 font-mono font-bold text-sky-300">
                          Nv. {m.level}
                        </td>
                        <td
                          className={`py-2.5 px-4 text-center font-medium ${
                            m.highlight ? 'text-fuchsia-300 font-semibold' : 'text-zinc-200'
                          }`}
                        >
                          {m.reward}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                              active
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                            }`}
                          >
                            {active ? 'Ativo' : 'Bloqueado'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredCardMilestones.length === 0 && (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-xs text-zinc-500">
                        Nenhum marco encontrado neste filtro.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-4 bg-gradient-to-b from-indigo-950/60 to-[#0d1320] border-b border-zinc-800 text-center space-y-2">
              <div className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Nível de Coleção Total
              </div>
              <div className="inline-flex items-baseline gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={MONSTER_CARD_MAX_LEVEL}
                  value={monsterCardLevel}
                  onChange={(e) => {
                    const val = Math.min(
                      MONSTER_CARD_MAX_LEVEL,
                      Math.max(0, Math.floor(Number(e.target.value) || 0))
                    );
                    updateMonsterCards((prev) => ({ ...prev, totalLevel: val }));
                  }}
                  className="w-32 bg-zinc-950/90 border border-indigo-500/50 rounded-xl px-3 py-1.5 text-center font-mono text-2xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
                <span className="text-xs font-mono text-zinc-500">/ {MONSTER_CARD_MAX_LEVEL}</span>
              </div>
              <div className="text-[11px] text-zinc-400">
                {Math.floor(monsterCardLevel / 5)} / {MONSTER_CARD_MILESTONES.length} marcos ativos
              </div>
            </div>

            <div className="p-4 space-y-2">
              <div className="text-center text-xs font-bold uppercase tracking-wider text-sky-300 pb-1">
                ◆ Atributos Ativos ◆
              </div>
              {MONSTER_CARD_FIELDS.map((field) => (
                <StatDisplayRow
                  key={field.key}
                  label={field.label}
                  isPercent={field.isPercent}
                  highlight={field.highlight}
                  value={monsterCardBonuses[field.key]}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-ABA 2: HERÓIS DE VERMÉCIA */}
      {activeSubTab === 'heroes' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">Coleção de Heróis de Vermécia</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAllHeroClasses(true)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-500/45 transition-colors"
                >
                  Selecionar Todos
                </button>
                <button
                  type="button"
                  onClick={() => setAllHeroClasses(false)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 transition-colors"
                >
                  Limpar Todos
                </button>
                <span className="h-4 w-px bg-zinc-800 mx-0.5 hidden sm:inline-block" />
                <button
                  type="button"
                  onClick={() => setAllHeroLevels(85)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
                >
                  Todos Nv. 85
                </button>
                <button
                  type="button"
                  onClick={() => setAllHeroLevels(90)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600/25 hover:bg-indigo-600/35 text-indigo-200 border border-indigo-400/50 transition-colors"
                >
                  Todos Nv. 90
                </button>
              </div>
            </div>

            <div className="p-2.5 grid grid-cols-1 xl:grid-cols-2 gap-2.5 max-h-[68vh] overflow-y-auto">
              {visibleCharacters.map((char, charIdx) => {
                const level = collections.heroes?.levels?.[char.id] ?? 85;
                const maxClasses = char.classCount || 4;
                const classesDone = collections.heroes?.classes?.[char.id] ?? maxClasses;
                const isTopRow = charIdx < 2;

                return (
                  <div
                    key={char.id}
                    className="rounded-xl border border-zinc-800/90 bg-[#080c14] overflow-visible shadow-md shadow-black/30"
                  >
                    {/* Barra superior com Nível e Nome na cor do personagem */}
                    <div
                      className="rounded-t-xl px-2.5 py-1.5 flex items-center justify-between gap-2 border-b border-zinc-800/80"
                      style={{
                        background: `linear-gradient(90deg, ${char.bgHex}40 0%, rgba(13,19,32,0.95) 70%)`,
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <label className="inline-flex items-center gap-0.5 shrink-0">
                          <span className="text-[11px] font-mono font-bold text-amber-300">Lv.</span>
                          <input
                            type="number"
                            min={0}
                            max={90}
                            value={level}
                            onChange={(e) => {
                              const val = Math.min(90, Math.max(0, Math.floor(Number(e.target.value) || 0)));
                              updateHeroes((prev) => ({
                                ...prev,
                                levels: { ...prev.levels, [char.id]: val },
                              }));
                            }}
                            className="w-8 bg-black/45 border border-amber-400/30 rounded px-1 py-0 text-center font-mono text-xs font-bold text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-400/70"
                          />
                        </label>
                        <span className="text-xs font-bold text-white truncate tracking-wide">
                          {char.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                        {Math.min(classesDone, maxClasses)}/{maxClasses}
                      </span>
                    </div>

                    {/* 4 retratos verticais lado a lado + rodapé com status de cada classe */}
                    <div className="grid grid-cols-4 divide-x divide-zinc-900/90 bg-[#05080f] rounded-b-xl">
                      {[1, 2, 3, 4].map((cls) => {
                        const available = cls <= maxClasses;
                        if (!available) {
                          return (
                            <div
                              key={cls}
                              className="flex flex-col bg-[#060910] opacity-50"
                            >
                              <div className="aspect-[3/4.1] bg-[#060910]" />
                              <div className="min-h-[44px] border-t border-zinc-900/80" />
                            </div>
                          );
                        }

                        const unlocked = classesDone >= cls;
                        const classEntry = HERO_COLLECTION_CATALOG[char.id]?.find(
                          (e) => e.cls === cls
                        );
                        const statLines = formatHeroClassLines(classEntry);
                        const isHovered =
                          hoveredHeroClass?.charId === char.id && hoveredHeroClass?.cls === cls;
                        const horizontalAlign =
                          cls === 1
                            ? 'left-0'
                            : cls === 4
                              ? 'right-0'
                              : 'left-1/2 -translate-x-1/2';

                        return (
                          <button
                            key={cls}
                            type="button"
                            onMouseEnter={() =>
                              setHoveredHeroClass(
                                classEntry ? { charId: char.id, cls, entry: classEntry } : null
                              )
                            }
                            onMouseLeave={() => setHoveredHeroClass(null)}
                            onClick={() =>
                              updateHeroes((prev) => ({
                                ...prev,
                                classes: {
                                  ...prev.classes,
                                  [char.id]: classesDone === cls ? cls - 1 : cls,
                                },
                              }))
                            }
                            title={
                              classEntry
                                ? `${char.name} — ${classEntry.name} (${cls}ª Classe): ${statLines.join(' | ')}`
                                : `${char.name} — ${cls}ª Classe (${unlocked ? 'Ativa' : 'Bloqueada'})`
                            }
                            className={`group relative flex flex-col text-left focus:outline-none focus:ring-1 focus:ring-inset focus:ring-indigo-400 ${
                              isHovered ? 'z-20 ring-2 ring-amber-400/90' : ''
                            }`}
                          >
                            <div className="relative w-full aspect-[3/4.1] overflow-hidden">
                              <ClassPortrait
                                char={char}
                                slotKey={String(cls)}
                                badgeLabel={`${cls}ª`}
                                active={unlocked}
                              />
                              <div className="absolute inset-x-0 bottom-0 py-0.5 px-1 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-between">
                                <span className="text-[9px] font-mono font-bold text-zinc-200">{cls}ª</span>
                                <span
                                  className={`text-[9px] font-bold ${
                                    unlocked ? 'text-emerald-300' : 'text-zinc-500'
                                  }`}
                                >
                                  {unlocked ? '✓' : '—'}
                                </span>
                              </div>
                            </div>

                            {/* Rodapé com status da classe (igual Visual Chase) */}
                            <div
                              className={`px-1 py-1.5 border-t min-h-[44px] flex flex-col items-center justify-center text-center gap-0.5 transition-colors ${
                                unlocked
                                  ? 'bg-amber-500/10 border-amber-400/35 text-amber-100'
                                  : 'bg-[#090d16]/95 border-zinc-800/80 text-zinc-500'
                              }`}
                            >
                              {statLines.map((line) => (
                                <span
                                  key={line}
                                  className="text-[10px] font-medium leading-tight block w-full truncate"
                                >
                                  {line}
                                </span>
                              ))}
                            </div>

                            {isHovered && classEntry && (
                              <div
                                className={`pointer-events-none absolute ${horizontalAlign} ${
                                  isTopRow ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
                                } z-30 w-48 rounded-lg border border-amber-400/80 bg-[#070b16]/95 px-2.5 py-2 shadow-2xl text-center`}
                              >
                                <div className="text-xs font-bold text-amber-300 truncate">
                                  {classEntry.name}
                                </div>
                                <div className="mt-1 space-y-0.5">
                                  {statLines.map((line) => (
                                    <div
                                      key={line}
                                      className="text-[11px] font-mono text-zinc-100 leading-tight"
                                    >
                                      {line}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
              <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800 text-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                  Efeito de Coleção
                </h3>
              </div>
              <div className="p-3.5 space-y-1.5">
                {HERO_COLLECTION_FIELDS.map((field) => {
                  const isHighlighted = Boolean(
                    hoveredHeroClass?.entry?.stats && field.key in hoveredHeroClass.entry.stats
                  );
                  return (
                    <StatDisplayRow
                      key={field.key}
                      label={field.label}
                      isPercent={field.isPercent}
                      negative={field.negative}
                      activeRing={isHighlighted}
                      value={heroCollectionBonuses[field.key] ?? 0}
                    />
                  );
                })}
              </div>
            </div>

            {(() => {
              const effectMeta =
                heroEffectView === 'awakening'
                  ? {
                      count: awakeningCount,
                      milestones: HERO_AWAKENING_MILESTONES,
                    }
                  : heroEffectView === 'liberation'
                    ? {
                        count: liberationCount,
                        milestones: HERO_AWAKENING_LIBERATION_MILESTONES,
                      }
                    : {
                        count: lv85Count,
                        milestones: HERO_LV85_MILESTONES,
                      };

              return (
                <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
                  <div className="px-3 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between gap-2">
                    <select
                      value={heroEffectView}
                      onChange={(e) => setHeroEffectView(e.target.value)}
                      className="flex-1 min-w-0 bg-zinc-950 border border-zinc-700/80 rounded-lg px-2 py-1 text-xs font-bold text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                    >
                      <option value="lv85">
                        Efeito de Nv. 85 ({lv85Count} {lv85Count === 1 ? 'Personagem' : 'Personagens'})
                      </option>
                      <option value="awakening">
                        Efeito de Despertar ({awakeningCount} {awakeningCount === 1 ? 'Personagem' : 'Personagens'})
                      </option>
                      <option value="liberation">
                        Despertar - Efeito de Liberação ({liberationCount}{' '}
                        {liberationCount === 1 ? 'Personagem' : 'Personagens'})
                      </option>
                    </select>
                    <span className="text-[11px] font-mono text-emerald-300 font-semibold shrink-0">
                      {effectMeta.count}/{orderedCharacters.length}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2 text-xs">
                    {effectMeta.milestones.map((m) => {
                      const unlocked = effectMeta.count >= m.count;
                      return (
                        <div
                          key={m.count}
                          className={`rounded-lg border px-3 py-2 ${
                            unlocked
                              ? 'bg-emerald-500/10 border-emerald-500/35 text-zinc-200'
                              : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium">{m.label}</span>
                            <span className="text-[10px] font-mono shrink-0">
                              {unlocked ? '✓' : `${effectMeta.count}/${m.count}`}
                            </span>
                          </div>
                          <div className={unlocked ? 'text-emerald-300 font-semibold mt-0.5' : 'mt-0.5'}>
                            {m.reward}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* SUB-ABA 3: VISUAL CHASE */}
      {activeSubTab === 'visualChase' && (() => {
        const slotProgressMap = collections.visualChase?.slotProgress || {};
        const filteredVisualChars =
          visualCharFilter === 'all'
            ? visibleCharacters
            : visibleCharacters.filter((c) => c.id === visualCharFilter);

        const visualLevel = collections.visualChase?.collectionLevel ?? 0;
        const ringPct = Math.min(100, Math.round((visualLevel / 125) * 100));
        const ringCircumference = 2 * Math.PI * 44;
        const ringOffset = ringCircumference * (1 - ringPct / 100);

        const getCharVisualSlots = (char) => {
          const catalogEntry = VISUAL_CHASE_CATALOG[char.id];
          if (catalogEntry) {
            return VISUAL_CHASE_SLOTS.filter((s) => s.key in catalogEntry);
          }
          const maxClasses = char.classCount || 4;
          return VISUAL_CHASE_SLOTS.filter((s) => s.key === 'awk' || Number(s.key) <= maxClasses);
        };

        const getSlotMeta = (charId, slot) => {
          const entry = VISUAL_CHASE_CATALOG[charId]?.[slot.key];
          return {
            ...slot,
            name: entry?.name || slot.label,
            statKey: entry?.statKey || null,
            amount: entry?.amount ?? 0,
            statMeta: entry?.statKey ? VISUAL_CHASE_STAT_META[entry.statKey] : null,
            rewardText: entry ? formatVisualChaseReward(entry) : '',
          };
        };

        const toggleVisualSlot = (charId, slotKey) => {
          updateVisualChase((prev) => {
            const prevCharSlots = prev.slotProgress?.[charId] || { '1': 0, '2': 0, '3': 0, '4': 0, awk: 0 };
            const isSelected = Number(prevCharSlots[slotKey]) > 0;
            const nextCharSlots = { ...prevCharSlots, [slotKey]: isSelected ? 0 : 1 };
            const completedCount = VISUAL_CHASE_SLOTS.filter(
              (s) => Number(nextCharSlots[s.key]) > 0
            ).length;
            return {
              ...prev,
              completedSets: {
                ...prev.completedSets,
                [charId]: completedCount,
              },
              slotProgress: {
                ...prev.slotProgress,
                [charId]: nextCharSlots,
              },
            };
          });
        };

        const setVisualBulk = (fillAll, onlyFiltered = false) => {
          updateVisualChase((prev) => {
            const nextSlotProgress = { ...(prev.slotProgress || {}) };
            const nextCompletedSets = { ...(prev.completedSets || {}) };
            const targetChars = onlyFiltered ? filteredVisualChars : orderedCharacters;

            for (const c of targetChars) {
              const charVisualSlots = getCharVisualSlots(c);
              const prevCharSlots = nextSlotProgress[c.id] || { '1': 0, '2': 0, '3': 0, '4': 0, awk: 0 };
              const nextCharSlots = { ...prevCharSlots };

              for (const slot of charVisualSlots) {
                const meta = getSlotMeta(c.id, slot);
                if (onlyFiltered) {
                  if (visualStatFilter !== 'all' && meta.statKey !== visualStatFilter) continue;
                  if (visualStatusFilter !== 'all') {
                    const isComplete = Number(prevCharSlots[slot.key]) > 0;
                    if (visualStatusFilter === 'complete' && !isComplete) continue;
                    if (visualStatusFilter === 'incomplete' && isComplete) continue;
                  }
                }
                nextCharSlots[slot.key] = fillAll ? 1 : 0;
              }

              nextSlotProgress[c.id] = nextCharSlots;
              nextCompletedSets[c.id] = charVisualSlots.filter(
                (s) => Number(nextCharSlots[s.key]) > 0
              ).length;
            }

            return {
              ...prev,
              completedSets: nextCompletedSets,
              slotProgress: nextSlotProgress,
            };
          }, true);
        };

        const setVisualForChar = (char, fillAll) => {
          updateVisualChase((prev) => {
            const charVisualSlots = getCharVisualSlots(char);
            const prevCharSlots = prev.slotProgress?.[char.id] || { '1': 0, '2': 0, '3': 0, '4': 0, awk: 0 };
            const nextCharSlots = { ...prevCharSlots };
            for (const slot of charVisualSlots) {
              nextCharSlots[slot.key] = fillAll ? 1 : 0;
            }
            const completedCount = fillAll ? charVisualSlots.length : 0;
            return {
              ...prev,
              completedSets: { ...prev.completedSets, [char.id]: completedCount },
              slotProgress: { ...prev.slotProgress, [char.id]: nextCharSlots },
            };
          }, true);
        };

        const isVisualFiltered =
          visualStatusFilter !== 'all' ||
          visualCharFilter !== 'all' ||
          visualStatFilter !== 'all';

        return (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 items-start">
            <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
              <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-white">Coleção de Visual Chase</h2>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={visualStatusFilter}
                      onChange={(e) => setVisualStatusFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                    >
                      <option value="all">Todos os Conjuntos</option>
                      <option value="complete">Apenas Completos</option>
                      <option value="incomplete">Apenas Incompletos</option>
                    </select>

                    <select
                      value={visualStatFilter}
                      onChange={(e) => setVisualStatFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                    >
                      <option value="all">Todos os Atributos</option>
                      {Object.entries(VISUAL_CHASE_STAT_META).map(([statKey, meta]) => (
                        <option key={statKey} value={statKey}>
                          {meta.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={visualCharFilter}
                      onChange={(e) => setVisualCharFilter(e.target.value)}
                      className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                    >
                      <option value="all">Todos os Personagens</option>
                      {visibleCharacters.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/70">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVisualBulk(true, false)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-200 border border-emerald-500/45 transition-colors"
                    >
                      Selecionar Todos
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualBulk(false, false)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 transition-colors"
                    >
                      Limpar Todos
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">
                      Por status/filtro:
                    </span>
                    <button
                      type="button"
                      onClick={() => setVisualBulk(true, true)}
                      disabled={!isVisualFiltered}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-indigo-200 border border-indigo-400/45 transition-colors"
                    >
                      Selecionar Filtrados
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualBulk(false, true)}
                      disabled={!isVisualFiltered}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-300 border border-zinc-700 transition-colors"
                    >
                      Limpar Filtrados
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-2.5 space-y-3 max-h-[68vh] overflow-y-auto">
                {filteredVisualChars.map((char) => {
                  const charSlots = slotProgressMap[char.id] || {};
                  const charVisualSlots = getCharVisualSlots(char);
                  const visibleSlots = charVisualSlots.map((s) => getSlotMeta(char.id, s)).filter(
                    (meta) => {
                      if (visualStatFilter !== 'all' && meta.statKey !== visualStatFilter) return false;
                      const isComplete = Number(charSlots[meta.key]) > 0;
                      if (visualStatusFilter === 'complete') return isComplete;
                      if (visualStatusFilter === 'incomplete') return !isComplete;
                      return true;
                    }
                  );

                  if (visibleSlots.length === 0) return null;

                  return (
                    <div key={char.id} className="space-y-1.5">
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: char.bgHex }}
                          />
                          <span className="text-xs font-bold text-zinc-100">{char.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono text-zinc-400">
                            {charVisualSlots.filter((s) => Number(charSlots[s.key]) > 0).length}/
                            {charVisualSlots.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => setVisualForChar(char, true)}
                            title={`Selecionar todos os visuais de ${char.name}`}
                            className="px-1.5 py-0.5 rounded bg-emerald-600/15 hover:bg-emerald-600/30 border border-emerald-500/35 text-[10px] font-bold text-emerald-300"
                          >
                            ✓
                          </button>
                          <button
                            type="button"
                            onClick={() => setVisualForChar(char, false)}
                            title={`Limpar visuais de ${char.name}`}
                            className="px-1.5 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[10px] font-bold text-zinc-400 hover:text-zinc-200"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                        {visibleSlots.map((slot) => {
                          const isSelected = Number(charSlots[slot.key]) > 0;
                          const displayProperty = slot.rewardText || slot.name;

                          return (
                            <button
                              key={slot.key}
                              type="button"
                              onClick={() => toggleVisualSlot(char.id, slot.key)}
                              title={`${char.name} - ${slot.name}${slot.rewardText ? ` • ${slot.rewardText}` : ''}`}
                              className={`group relative rounded-lg overflow-hidden border text-left transition-all bg-[#070b12] focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                                isSelected
                                  ? 'border-amber-400/80 shadow-[0_0_14px_-3px_rgba(251,191,36,0.45)]'
                                  : 'border-zinc-800/90 hover:border-zinc-600'
                              }`}
                            >
                              <div className="relative w-full aspect-[3/3.8]">
                                <ClassPortrait
                                  char={char}
                                  slotKey={slot.key}
                                  badgeLabel={slot.short}
                                  active={isSelected}
                                />
                                {isSelected && (
                                  <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-amber-400 text-zinc-950 font-black text-[11px] flex items-center justify-center shadow">
                                    ✓
                                  </span>
                                )}
                              </div>

                              {/* Rodapé com propriedade por extenso e fonte maior */}
                              <div
                                className={`px-2 py-1.5 border-t min-h-[38px] flex items-center justify-center text-center transition-colors ${
                                  isSelected
                                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                                    : 'bg-[#0a0f1a]/95 border-zinc-800/80 text-zinc-300 group-hover:text-white'
                                }`}
                              >
                                <span className="text-xs font-semibold leading-tight">
                                  {displayProperty}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {/* Emblema circular de Nível da Coleção (estilo print Visual Chase) */}
              <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
                <div className="px-4 py-5 bg-gradient-to-b from-[#131c31] to-[#0b101b] border-b border-zinc-800 flex flex-col items-center gap-2">
                  <div className="text-xs uppercase tracking-wider text-zinc-300 font-bold">
                    Nível da Coleção
                  </div>

                  <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="rgba(39,39,42,0.85)"
                        strokeWidth="5"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringOffset}
                        className="transition-all duration-300"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-10 h-10 rotate-45 rounded-sm bg-gradient-to-br from-sky-300/30 via-indigo-400/25 to-slate-900 border border-sky-300/60 shadow-[0_0_16px_rgba(99,102,241,0.45)] flex items-center justify-center mb-1">
                        <div className="-rotate-45 text-sky-200 text-sm font-black">✦</div>
                      </div>
                      <input
                        type="number"
                        min={0}
                        value={visualLevel}
                        onChange={(e) => {
                          const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                          updateVisualChase((prev) => ({ ...prev, collectionLevel: val }));
                        }}
                        className="w-16 bg-transparent text-center font-mono text-xl font-black text-amber-300 focus:outline-none focus:bg-black/40 rounded"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 space-y-2">
                  <div className="text-center text-xs font-bold uppercase tracking-wider text-indigo-200 pb-1">
                    Efeito Total de Coleção
                  </div>
                  <div className="space-y-1.5 max-h-[38vh] overflow-y-auto pr-0.5">
                    {(() => {
                      const vcBonuses = calculateVisualChaseBonuses(slotProgressMap);
                      return VISUAL_CHASE_FIELDS.map((field) => (
                        <StatDisplayRow
                          key={field.key}
                          label={field.label}
                          isPercent={field.isPercent}
                          negative={field.negative}
                          value={vcBonuses[field.key]}
                        />
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
