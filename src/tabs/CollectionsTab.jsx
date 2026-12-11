import React, { useMemo, useState } from 'react';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import {
  COLLECTION_SUBTABS,
  HERO_LV85_MILESTONES,
  MONSTER_CARD_MAX_LEVEL,
  MONSTER_CARD_MILESTONES,
} from '../constants/gameData';
import {
  calculateMonsterCardBonuses,
  computeAccountCollectionBonuses,
} from '../utils/calculations';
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
  { key: 'hp', label: 'Vitalidade (HP)', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'specialDefense', label: 'Defesa Especial', isPercent: false },
  { key: 'critChance', label: 'Acerto Crítico', isPercent: true },
  { key: 'critDamageReduction', label: 'Dano Crítico Recebido', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
];

const VISUAL_CHASE_FIELDS = [
  { key: 'attack', label: 'Ataque', isPercent: false },
  { key: 'defense', label: 'Defesa', isPercent: false },
  { key: 'hp', label: 'HP', isPercent: false },
  { key: 'specialAttack', label: 'Ataque Especial', isPercent: false },
  { key: 'critChance', label: 'Chance de Crítico', isPercent: true },
  { key: 'critDamage', label: 'Dano Crítico', isPercent: true },
  { key: 'critDamageReduction', label: 'Redução Dano Crítico', isPercent: true },
  { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true },
  { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true },
  { key: 'expBonus', label: 'Ganho Adicional de EXP', isPercent: true },
  { key: 'gpBonus', label: 'Ganho Adicional de GP', isPercent: true },
  { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false },
];

function StatInputRow({ label, value, isPercent, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg bg-[#090d16]/75 border border-zinc-800/70">
      <span className="text-xs text-zinc-300 truncate">{label}</span>
      <div className="inline-flex items-center gap-1 shrink-0">
        <span className="text-[10px] font-mono text-zinc-500">+</span>
        <input
          type="number"
          min={0}
          step={isPercent ? '0.1' : '1'}
          value={value ?? 0}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            onChange(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
          }}
          className="w-20 bg-zinc-950 border border-zinc-700/80 rounded-md px-2 py-1 text-right font-mono text-xs text-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
        />
        {isPercent && <span className="text-[11px] font-mono text-zinc-400 w-3">%</span>}
      </div>
    </div>
  );
}

function StatDisplayRow({ label, value, isPercent, highlight }) {
  const num = Number(value) || 0;
  const formatted = isPercent
    ? `+${num.toFixed(2)}%`
    : `+${num.toLocaleString('pt-BR')}`;

  return (
    <div className="flex items-center justify-between gap-2 py-1.5 px-3 rounded-lg bg-[#090d16]/75 border border-zinc-800/70">
      <span className={`text-xs truncate ${highlight ? 'text-fuchsia-300 font-semibold' : 'text-zinc-300'}`}>
        {label}
      </span>
      <span
        className={`font-mono text-xs font-bold shrink-0 ${
          num === 0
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

export function CollectionsTab({
  orderedCharacters,
  accountCollections,
  onUpdateCollections,
}) {
  const [activeSubTab, setActiveSubTab] = useState('monsterCards');
  const [cardFilter, setCardFilter] = useState('all');

  const collections = useMemo(
    () => accountCollections || createDefaultAccountCollections(),
    [accountCollections]
  );

  const monsterCardLevel = collections.monsterCards?.totalLevel ?? 0;

  const monsterCardBonuses = useMemo(
    () => calculateMonsterCardBonuses(monsterCardLevel),
    [monsterCardLevel]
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
    () => computeAccountCollectionBonuses(collections),
    [collections]
  );

  const lv85Count = useMemo(() => {
    const levels = collections.heroes?.levels || {};
    return orderedCharacters.filter((c) => (levels[c.id] ?? 0) >= 85).length;
  }, [collections.heroes?.levels, orderedCharacters]);

  const updateMonsterCards = (updater) => {
    onUpdateCollections((prev) => ({
      ...prev,
      monsterCards: updater(prev.monsterCards),
    }));
  };

  const updateHeroes = (updater) => {
    onUpdateCollections((prev) => ({
      ...prev,
      heroes: updater(prev.heroes),
    }));
  };

  const updateVisualChase = (updater) => {
    onUpdateCollections((prev) => ({
      ...prev,
      visualChase: updater(prev.visualChase),
    }));
  };

  const setAllHeroLevels = (level) => {
    updateHeroes((prev) => {
      const nextLevels = { ...prev.levels };
      for (const c of orderedCharacters) {
        nextLevels[c.id] = level;
      }
      return { ...prev, levels: nextLevels };
    });
  };

  return (
    <div className="space-y-4">
      {/* SUB-ABAS + RESUMO CONSOLIDADO DE BÔNUS GLOBAIS */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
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
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">Coleção de Heróis de Vermécia</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Acompanhe o nível e classes desbloqueadas dos 25 heróis da conta.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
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

            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[64vh] overflow-y-auto">
              {orderedCharacters.map((char) => {
                const level = collections.heroes?.levels?.[char.id] ?? 85;
                const classesDone = collections.heroes?.classes?.[char.id] ?? 4;

                return (
                  <div
                    key={char.id}
                    className="rounded-xl border border-zinc-800/90 bg-[#0d1320]/85 p-2.5 flex items-center justify-between gap-3 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CharacterAvatar char={char} />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{char.name}</div>
                        <div className="flex items-center gap-1 mt-1">
                          {[1, 2, 3, 4].map((cls) => (
                            <button
                              key={cls}
                              type="button"
                              onClick={() =>
                                updateHeroes((prev) => ({
                                  ...prev,
                                  classes: {
                                    ...prev.classes,
                                    [char.id]: classesDone === cls ? cls - 1 : cls,
                                  },
                                }))
                              }
                              title={`${cls}ª Classe`}
                              className={`w-5 h-4 rounded text-[9px] font-mono font-bold border transition-colors ${
                                classesDone >= cls
                                  ? 'bg-indigo-500/25 text-indigo-200 border-indigo-400/60'
                                  : 'bg-zinc-950 text-zinc-600 border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              {cls}ª
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1 shrink-0">
                      <span className="text-[10px] font-mono text-amber-300 font-bold">Nv.</span>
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
                        className="w-14 bg-zinc-950 border border-zinc-700/80 rounded-md px-2 py-1 text-center font-mono text-xs text-amber-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                      />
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
                  Efeito de Coleção (Heróis)
                </h3>
              </div>
              <div className="p-4 space-y-2">
                {HERO_COLLECTION_FIELDS.map((field) => (
                  <StatInputRow
                    key={field.key}
                    label={field.label}
                    isPercent={field.isPercent}
                    value={collections.heroes?.stats?.[field.key] ?? 0}
                    onChange={(val) =>
                      updateHeroes((prev) => ({
                        ...prev,
                        stats: { ...prev.stats, [field.key]: val },
                      }))
                    }
                  />
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
              <div className="px-4 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200">Efeito de Nv. 85</span>
                <span className="text-[11px] font-mono text-emerald-300 font-semibold">
                  {lv85Count}/{orderedCharacters.length} chars
                </span>
              </div>
              <div className="p-3.5 space-y-2 text-xs">
                {HERO_LV85_MILESTONES.map((m) => {
                  const unlocked = lv85Count >= m.count;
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
                        <span className="text-[10px] font-mono">
                          {unlocked ? '✓' : `${lv85Count}/${m.count}`}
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
          </div>
        </div>
      )}

      {/* SUB-ABA 3: VISUAL CHASE */}
      {activeSubTab === 'visualChase' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-3 bg-[#0d1320] border-b border-zinc-800">
              <h2 className="text-sm font-bold text-white">Coleção de Visual Chase</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Registre quantos conjuntos de Visual Chase você completou por personagem.
              </p>
            </div>

            <div className="p-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[64vh] overflow-y-auto">
              {orderedCharacters.map((char) => {
                const count = collections.visualChase?.completedSets?.[char.id] ?? 0;
                return (
                  <div
                    key={char.id}
                    className="rounded-xl border border-zinc-800/90 bg-[#0d1320]/85 p-2.5 flex flex-col gap-2 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CharacterAvatar char={char} compact />
                      <span className="text-xs font-bold text-white truncate">{char.name}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateVisualChase((prev) => ({
                            ...prev,
                            completedSets: {
                              ...prev.completedSets,
                              [char.id]: Math.max(0, count - 1),
                            },
                          }))
                        }
                        className="w-6 h-6 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-zinc-300"
                      >
                        -
                      </button>
                      <span className="font-mono text-xs font-bold text-amber-300">
                        {count} {count === 1 ? 'set' : 'sets'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateVisualChase((prev) => ({
                            ...prev,
                            completedSets: {
                              ...prev.completedSets,
                              [char.id]: count + 1,
                            },
                          }))
                        }
                        className="w-6 h-6 rounded bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/50 text-xs font-bold text-indigo-200"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
            <div className="px-4 py-5 bg-gradient-to-b from-indigo-950/60 to-[#0d1320] border-b border-zinc-800 flex flex-col items-center gap-2.5">
              <div className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                Nível da Coleção
              </div>
              <div className="w-24 h-24 rounded-full border-4 border-amber-400/70 bg-[#090d16] shadow-[0_0_24px_-4px_rgba(251,191,36,0.35)] flex items-center justify-center">
                <input
                  type="number"
                  min={0}
                  value={collections.visualChase?.collectionLevel ?? 0}
                  onChange={(e) => {
                    const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                    updateVisualChase((prev) => ({ ...prev, collectionLevel: val }));
                  }}
                  className="w-16 bg-transparent text-center font-mono text-2xl font-black text-amber-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-4 space-y-2">
              <div className="text-center text-xs font-bold uppercase tracking-wider text-indigo-200 pb-1">
                Efeito Total de Coleção
              </div>
              {VISUAL_CHASE_FIELDS.map((field) => (
                <StatInputRow
                  key={field.key}
                  label={field.label}
                  isPercent={field.isPercent}
                  value={collections.visualChase?.stats?.[field.key] ?? 0}
                  onChange={(val) =>
                    updateVisualChase((prev) => ({
                      ...prev,
                      stats: { ...prev.stats, [field.key]: val },
                    }))
                  }
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
