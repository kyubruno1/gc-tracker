export const RUNE_RARITIES = {
  comum: {
    id: 'comum',
    label: 'Comum',
    initialSecondarySlots: 0,
    primaryMultiplier: 0.72,
    borderClass: 'border-zinc-500/80',
    bgClass: 'from-zinc-700/40 via-zinc-800/70 to-zinc-950/90',
    badgeClass: 'bg-zinc-700/40 text-zinc-200 border-zinc-500/60',
    textClass: 'text-zinc-300',
    glowHex: '#a1a1aa',
  },
  raro: {
    id: 'raro',
    label: 'Raro',
    initialSecondarySlots: 1,
    primaryMultiplier: 0.84,
    borderClass: 'border-sky-400/85',
    bgClass: 'from-sky-600/35 via-blue-900/55 to-slate-950/90',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/55',
    textClass: 'text-sky-300',
    glowHex: '#38bdf8',
  },
  epico: {
    id: 'epico',
    label: 'Épico',
    initialSecondarySlots: 2,
    primaryMultiplier: 0.92,
    borderClass: 'border-amber-400/90',
    bgClass: 'from-amber-600/35 via-orange-950/55 to-slate-950/90',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/60',
    textClass: 'text-amber-300',
    glowHex: '#f59e0b',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    initialSecondarySlots: 3,
    primaryMultiplier: 1.0,
    borderClass: 'border-purple-400/85',
    bgClass: 'from-purple-600/35 via-fuchsia-950/55 to-slate-950/90',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/55',
    textClass: 'text-purple-300',
    glowHex: '#c084fc',
  },
};

export const RUNE_RARITY_LIST = [
  RUNE_RARITIES.comum,
  RUNE_RARITIES.raro,
  RUNE_RARITIES.epico,
  RUNE_RARITIES.lendario,
];

export const RUNE_TIERS = [
  { id: 'T1', label: 'T1', index: 0 },
  { id: 'T2', label: 'T2', index: 1 },
  { id: 'T3', label: 'T3', index: 2 },
  { id: 'T4', label: 'T4', index: 3 },
  { id: 'T5', label: 'T5', index: 4 },
];

// Multiplicadores oficiais por Raridade x Tier [T1, T2, T3, T4, T5] (fonte: TheAresius/Runes-BR)
export const RUNE_TIER_RARITY_MULT = {
  comum: [0.15, 0.26, 0.37, 0.48, 0.59],
  raro: [0.21, 0.32, 0.43, 0.54, 0.65],
  epico: [0.27, 0.38, 0.49, 0.60, 0.71],
  lendario: [0.33, 0.44, 0.55, 0.66, 0.77],
};

// Multiplicador oficial de atributos secundários por Tier [T1..T5]
export const RUNE_SECOND_TIER_MULT = [0.33, 0.44, 0.55, 0.66, 0.77];

// Multiplicador oficial de aprimoramento do atributo primário (+0 até +10)
export const RUNE_PRIMARY_ENHANCEMENT_MULT = [
  1.0, 1.026, 1.052, 1.078, 1.104, 1.13, 1.156, 1.182, 1.208, 1.234, 1.3,
];

// Multiplicador oficial de aprimoramento do atributo secundário (+0 até +4; +15% por melhoria)
export const RUNE_SECONDARY_ENHANCEMENT_MULT = [1.0, 1.15, 1.3, 1.45, 1.6];

// Custo oficial em Pedras Sombrias por Tier [+0->+1, +1->+2, ..., +9->+10]
export const RUNE_DARK_STONES = [
  [10, 11, 31, 61, 100, 149, 208, 277, 355, 444], // T1
  [19, 22, 60, 118, 194, 290, 404, 538, 690, 862], // T2
  [37, 43, 118, 229, 377, 563, 785, 1045, 1342, 1676], // T3
  [72, 84, 228, 445, 733, 1094, 1527, 2032, 2609, 3258], // T4
  [141, 164, 444, 865, 1425, 2126, 2968, 3949, 5071, 6333], // T5
];

// 14 atributos oficiais que existem em Runas de Atributo (fonte: TheAresius/Runes-BR)
export const RUNE_STAT_CATALOG = {
  attack: { key: 'attack', label: 'Ataque', isPercent: false, primaryBase: 1730, secondaryBase: 554 },
  defense: { key: 'defense', label: 'Defesa', isPercent: false, primaryBase: 1225, secondaryBase: 392 },
  hp: { key: 'hp', label: 'HP', isPercent: false, primaryBase: 930, secondaryBase: 298 },
  specialAttack: { key: 'specialAttack', label: 'Ataque Especial', isPercent: false, primaryBase: 1540, secondaryBase: 493 },
  specialDefense: { key: 'specialDefense', label: 'Defesa Especial', isPercent: false, primaryBase: 1030, secondaryBase: 329.6 },
  critChance: { key: 'critChance', label: 'Chance de Crítico', isPercent: true, primaryBase: 6.5, secondaryBase: 2.1 },
  critDamage: { key: 'critDamage', label: 'Dano Crítico', isPercent: true, primaryBase: 50, secondaryBase: 16 },
  counterMpCostReduction: { key: 'counterMpCostReduction', label: 'Defesa de Counter', isPercent: true, primaryBase: 9, secondaryBase: 2.9 },
  hpRecovery: { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true, primaryBase: 31.7, secondaryBase: 10.2 },
  mpRecovery: { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true, primaryBase: 11, secondaryBase: 3.6 },
  gpBonus: { key: 'gpBonus', label: 'Ganho de GP', isPercent: true, primaryBase: 0, secondaryBase: 4 },
  hellSpearDamage: { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false, primaryBase: 0, secondaryBase: 200 },
  critDamageReduction: { key: 'critDamageReduction', label: 'Resistência a Dano Crítico', isPercent: true, primaryBase: 13, secondaryBase: 4.2 },
  contaminationResist: { key: 'contaminationResist', label: 'Resistência a Contaminação', isPercent: true, primaryBase: 13.8, secondaryBase: 4.42 },
};

// Labels extras usados em bônus de conjuntos de runa (ex.: Crescimento, Compatibilidade)
export const RUNE_EXTRA_STAT_LABELS = {
  expBonus: { label: 'EXP Adquirido', isPercent: true },
  petMpRecovery: { label: 'Recuperação de MP de Mascote', isPercent: true },
};

export const RUNE_SECONDARY_STAT_LIST = Object.values(RUNE_STAT_CATALOG);

export const RUNE_SHAPES = [
  {
    index: 0,
    key: 'circulo',
    label: 'Círculo',
    slotLabel: 'Runa 1',
    primaryStats: ['attack'],
  },
  {
    index: 1,
    key: 'escudo',
    label: 'Escudo',
    slotLabel: 'Runa 2',
    primaryStats: ['attack', 'defense', 'hp', 'specialAttack', 'specialDefense'],
  },
  {
    index: 2,
    key: 'losango',
    label: 'Losango',
    slotLabel: 'Runa 3',
    primaryStats: ['attack', 'defense', 'hp', 'hpRecovery', 'mpRecovery', 'contaminationResist'],
  },
  {
    index: 3,
    key: 'pentagono',
    label: 'Pentágono',
    slotLabel: 'Runa 4',
    primaryStats: [
      'attack',
      'defense',
      'hp',
      'critDamage',
      'critChance',
      'counterMpCostReduction',
      'contaminationResist',
    ],
  },
  {
    index: 4,
    key: 'hexagono',
    label: 'Hexágono',
    slotLabel: 'Runa 5',
    primaryStats: ['contaminationResist', 'counterMpCostReduction', 'critDamageReduction'],
  },
];

/**
 * Todos os 26 conjuntos de runas do Grand Chase Classic.
 * `statusBonus` só é preenchido nos conjuntos que somam diretamente no painel de Status do personagem.
 * Conjuntos como Raiva (+5% dano in-game) atuam em missão e não alteram o Status da ficha.
 */
export const RUNE_SETS = [
  {
    id: 'raiva',
    name: 'Raiva',
    required: 2,
    effect: 'Aumenta em +5% o dano em missão (1% em PvP) — efeito in-game',
    statusBonus: null,
  },
  {
    id: 'destruicao',
    name: 'Destruição',
    required: 3,
    effect: 'Aumenta o Dano Crítico em +18.80% no Status',
    statusBonus: { critDamage: 18.8 },
  },
  {
    id: 'cacada',
    name: 'Caçada',
    required: 3,
    effect: 'Aumenta o dano causado aos inimigos com mais de 80% de HP em 10% (2% em PvP)',
    statusBonus: null,
  },
  {
    id: 'punicao',
    name: 'Punição',
    required: 3,
    effect: 'Aumenta o dano causado aos inimigos com menos de 30% de HP em 10% (2% em PvP)',
    statusBonus: null,
  },
  {
    id: 'furia',
    name: 'Fúria',
    required: 3,
    effect: 'Quando o HP estiver abaixo de 20%, aumenta o ataque em 15% (2% em PvP)',
    statusBonus: null,
  },
  {
    id: 'firmeza',
    name: 'Firmeza',
    required: 2,
    effect: '+2.50% Resistência a Contaminação (Harrier) no Status',
    statusBonus: { contaminationResist: 2.5 },
  },
  {
    id: 'compatibilidade',
    name: 'Compatibilidade',
    required: 2,
    effect: 'Aumenta recuperação de MP da mascote em +13.00% no Status',
    statusBonus: { petMpRecovery: 13 },
  },
  {
    id: 'crescimento',
    name: 'Crescimento',
    required: 2,
    effect: '+5.00% de ganho de EXP em Missões (Inclui XP Chaser) no Status',
    statusBonus: { expBonus: 5 },
  },
  {
    id: 'arena',
    name: 'Arena',
    required: 2,
    effect: 'Tempo de invencibilidade ao ressuscitar +20% (somente em missões)',
    statusBonus: null,
  },
  {
    id: 'combate',
    name: 'Combate',
    required: 2,
    effect: 'No início da batalha, aumenta o Ataque dos aliados em 2.5% (Máx 5%)',
    statusBonus: null,
  },
  {
    id: 'despertar',
    name: 'Despertar',
    required: 2,
    effect: 'Ativa super armadura quando estiver abaixo de 10% de HP',
    statusBonus: null,
  },
  {
    id: 'escudo',
    name: 'Escudo',
    required: 3,
    effect: 'No início da batalha, cria um escudo equivalente a 20% do HP para todos os aliados (missões)',
    statusBonus: null,
  },
  {
    id: 'foco',
    name: 'Foco',
    required: 3,
    effect: 'Ao ressuscitar, aumenta o MP(AP) em +16 (+3 em PvP) (Máx 2 acúmulos)',
    statusBonus: null,
  },
  {
    id: 'fortificacao',
    name: 'Fortificação',
    required: 2,
    effect: 'No início da batalha, aumenta a Vitalidade dos aliados em 2.5% (Máx 5%)',
    statusBonus: null,
  },
  {
    id: 'habilidade',
    name: 'Habilidade',
    required: 3,
    effect: 'Aumenta o efeito de Itens de Recuperação em 10%',
    statusBonus: null,
  },
  {
    id: 'limite',
    name: 'Limite',
    required: 3,
    effect: 'Aumenta o ataque em 15% (7.5% em PvP) por 7 segundos após ressuscitar',
    statusBonus: null,
  },
  {
    id: 'protecao',
    name: 'Proteção (1)',
    required: 2,
    effect: 'No início da batalha, aumenta a Defesa dos aliados em 2.5% (Máx 5%)',
    statusBonus: null,
  },
  {
    id: 'projetil',
    name: 'Projétil',
    required: 3,
    effect: '60% de chance de ativar Lança Infernal ao ser atingido (5s recarga, missões)',
    statusBonus: null,
  },
  {
    id: 'recuperacao',
    name: 'Recuperação',
    required: 3,
    effect: 'Ao ser atacado, 5% de chance de recuperar 30% (5% em PvP) do HP máximo (30s recarga)',
    statusBonus: null,
  },
  {
    id: 'resistencia',
    name: 'Resistência',
    required: 2,
    effect: 'Aumenta em +5% a Defesa em missão (1% em PvP)',
    statusBonus: null,
  },
  {
    id: 'ressurreicao',
    name: 'Ressurreição',
    required: 3,
    effect: 'Possibilita levantar mais 1 vez no estado de Fatal (50% de chance em PvP)',
    statusBonus: null,
  },
  {
    id: 'rugido',
    name: 'Rugido',
    required: 2,
    effect: 'Aumenta o dano da Lança Infernal em 10%',
    statusBonus: null,
  },
  {
    id: 'sabedoria',
    name: 'Sabedoria',
    required: 3,
    effect: 'No início da batalha, aumenta a Resistência a Harrier dos aliados em 3% (Máx 6%)',
    statusBonus: null,
  },
  {
    id: 'superacao',
    name: 'Superação',
    required: 3,
    effect: 'Quando o HP estiver abaixo de 20%, aumenta a Defesa em 15% (3% em PvP)',
    statusBonus: null,
  },
  {
    id: 'tolerancia',
    name: 'Tolerância',
    required: 2,
    effect: 'Aumenta em +5% (1% em PvP) a Vitalidade (HP) em missão',
    statusBonus: null,
  },
  {
    id: 'vontade',
    name: 'Vontade',
    required: 3,
    effect: 'Ao ressuscitar, aumenta o HP máximo em +10% (2% em PvP) (Máx 2 acúmulos)',
    statusBonus: null,
  },
];

export const RUNE_SET_MAP = Object.fromEntries(RUNE_SETS.map((s) => [s.id, s]));

/**
 * Quantidade de propriedades secundárias desbloqueadas pela raridade + nível de aprimoramento.
 * Comum começa com 0, Raro com 1, Épico com 2, Lendário com 3.
 * Cada marco (+3, +6, +9) desbloqueia +1 propriedade secundária faltante até o máximo de 3.
 */
export function getUnlockedSecondarySlots(rarityId, level = 0) {
  const rarity = RUNE_RARITIES[rarityId] || RUNE_RARITIES.comum;
  const lvl = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));
  let unlocked = rarity.initialSecondarySlots;
  if (lvl >= 3) unlocked += 1;
  if (lvl >= 6) unlocked += 1;
  if (lvl >= 9) unlocked += 1;
  return Math.min(3, unlocked);
}

/**
 * Retorna o nível mínimo de aprimoramento necessário para liberar o slot secundário `slotIdx` (0, 1 ou 2).
 */
export function getSecondaryUnlockLevel(rarityId, slotIdx) {
  const rarity = RUNE_RARITIES[rarityId] || RUNE_RARITIES.comum;
  const missingIndex = slotIdx - rarity.initialSecondarySlots;
  if (missingIndex < 0) return 0;
  const thresholds = [3, 6, 9];
  return thresholds[missingIndex] ?? 9;
}

/**
 * Quantas melhorias extras em propriedades secundárias já foram obtidas após liberar os 3 espaços.
 * Marcos de aprimoramento: +3, +6, +9, +10 (total de 4 marcos).
 */
export function getSecondaryUpgradeCount(rarityId, level = 0) {
  const rarity = RUNE_RARITIES[rarityId] || RUNE_RARITIES.comum;
  const lvl = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));
  const milestonesHit =
    (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0) + (lvl >= 9 ? 1 : 0) + (lvl >= 10 ? 1 : 0);
  const unlockStepsNeeded = 3 - rarity.initialSecondarySlots;
  return Math.max(0, milestonesHit - unlockStepsNeeded);
}

function getTierIndex(tierId) {
  const found = RUNE_TIERS.find((t) => t.id === tierId);
  return found ? found.index : 3; // T4 padrão
}

/**
 * Fórmula oficial do Atributo Primário (fonte: TheAresius/Runes-BR):
 * primaryBase * RUNE_TIER_RARITY_MULT[rarity][tier] * RUNE_PRIMARY_ENHANCEMENT_MULT[level]
 */
export function calculateRunePrimaryValue(statKey, rarityId = 'lendario', tierId = 'T4', level = 0) {
  const def = RUNE_STAT_CATALOG[statKey];
  if (!def || !def.primaryBase) return 0;
  const rarityRow = RUNE_TIER_RARITY_MULT[rarityId] || RUNE_TIER_RARITY_MULT.lendario;
  const tierIdx = getTierIndex(tierId);
  const lvl = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));

  const raw = def.primaryBase * rarityRow[tierIdx] * RUNE_PRIMARY_ENHANCEMENT_MULT[lvl];
  return def.isPercent ? Number(raw.toFixed(2)) : Math.floor(raw);
}

/**
 * Retorna valor total e ganho de aprimoramento do atributo primário.
 */
export function calculateRunePrimaryBreakdown(statKey, rarityId = 'lendario', tierId = 'T4', level = 0) {
  const def = RUNE_STAT_CATALOG[statKey];
  if (!def || !def.primaryBase) return { total: 0, baseAt0: 0, bonus: 0 };
  const rarityRow = RUNE_TIER_RARITY_MULT[rarityId] || RUNE_TIER_RARITY_MULT.lendario;
  const tierIdx = getTierIndex(tierId);
  const lvl = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));

  const rawBase = def.primaryBase * rarityRow[tierIdx];
  const rawTotal = rawBase * RUNE_PRIMARY_ENHANCEMENT_MULT[lvl];
  const rawDiff = rawTotal - rawBase;

  if (def.isPercent) {
    return {
      total: Number(rawTotal.toFixed(2)),
      baseAt0: Number(rawBase.toFixed(2)),
      bonus: Number(rawDiff.toFixed(2)),
    };
  }
  return {
    total: Math.floor(rawTotal),
    baseAt0: Math.floor(rawBase),
    bonus: Math.floor(rawDiff),
  };
}

/**
 * Fórmula oficial do Atributo Secundário (fonte: TheAresius/Runes-BR):
 * secondaryBase * RUNE_SECOND_TIER_MULT[tier] * RUNE_SECONDARY_ENHANCEMENT_MULT[upgrades]
 */
export function calculateRuneSecondaryValue(statKey, tierId = 'T4', upgrades = 0) {
  const def = RUNE_STAT_CATALOG[statKey];
  if (!def || !def.secondaryBase) return 0;
  const tierIdx = getTierIndex(tierId);
  const upg = Math.max(0, Math.min(4, Math.floor(Number(upgrades) || 0)));

  const raw = def.secondaryBase * RUNE_SECOND_TIER_MULT[tierIdx] * RUNE_SECONDARY_ENHANCEMENT_MULT[upg];
  return def.isPercent ? Number(raw.toFixed(2)) : Math.floor(raw);
}

/**
 * Calcula exatamente quantas Pedras Sombrias são necessárias para aprimorar de `fromLevel` até `toLevel`.
 */
export function calculateDarkStonesCost(tierId = 'T4', fromLevel = 0, toLevel = 10) {
  const tierIdx = getTierIndex(tierId);
  const row = RUNE_DARK_STONES[tierIdx] || RUNE_DARK_STONES[3];
  const start = Math.max(0, Math.min(10, Math.floor(Number(fromLevel) || 0)));
  const end = Math.max(start, Math.min(10, Math.floor(Number(toLevel) || 0)));
  let total = 0;
  for (let i = start; i < end; i += 1) {
    total += row[i] || 0;
  }
  return total;
}

export function getRuneStatMeta(statKey) {
  return RUNE_STAT_CATALOG[statKey] || RUNE_EXTRA_STAT_LABELS[statKey] || null;
}

export function formatRuneStatValue(statKey, value) {
  const def = getRuneStatMeta(statKey);
  const num = Number(value) || 0;
  if (def?.isPercent) return `${num.toFixed(2)}%`;
  return Math.floor(num).toLocaleString('pt-BR');
}

export function createDefaultRune(shapeIndex) {
  const shape = RUNE_SHAPES[shapeIndex] || RUNE_SHAPES[0];
  const defaultPrimaryKey = shape.primaryStats[0];
  const rarity = 'lendario';
  const tier = 'T4';
  const level = 0;

  return {
    id: `rune_${shape.key}_${Date.now()}`,
    shapeKey: shape.key,
    setId: 'raiva',
    rarity,
    tier,
    level,
    primaryStat: {
      key: defaultPrimaryKey,
      value: calculateRunePrimaryValue(defaultPrimaryKey, rarity, tier, level),
    },
    secondaryStats: [
      { key: '', upgrades: 0, value: 0 },
      { key: '', upgrades: 0, value: 0 },
      { key: '', upgrades: 0, value: 0 },
    ],
  };
}

/**
 * Extrai o mapa de status ({ [statKey]: number }) de uma runa equipada usando as fórmulas oficiais.
 * Compatível também com itens legados `{ stats }`.
 */
export function extractRuneStats(rune) {
  const out = {};
  if (!rune || typeof rune !== 'object') return out;

  if (rune.primaryStat && typeof rune.primaryStat === 'object') {
    const pKey = rune.primaryStat.key;
    const rarity = rune.rarity || 'lendario';
    const tier = rune.tier || 'T4';
    const level = rune.level ?? 0;

    if (pKey) {
      const pVal = RUNE_STAT_CATALOG[pKey]
        ? calculateRunePrimaryValue(pKey, rarity, tier, level)
        : Number(rune.primaryStat.value) || 0;
      if (Number.isFinite(pVal) && pVal > 0) {
        out[pKey] = (out[pKey] || 0) + pVal;
      }
    }

    const unlockedCount = getUnlockedSecondarySlots(rarity, level);
    const secondaries = Array.isArray(rune.secondaryStats) ? rune.secondaryStats : [];
    for (let i = 0; i < unlockedCount; i += 1) {
      const sec = secondaries[i];
      if (!sec || !sec.key) continue;
      const sVal =
        sec.upgrades !== undefined && RUNE_STAT_CATALOG[sec.key]
          ? calculateRuneSecondaryValue(sec.key, tier, sec.upgrades)
          : Number(sec.value) || 0;
      if (Number.isFinite(sVal) && sVal > 0) {
        out[sec.key] = (out[sec.key] || 0) + sVal;
      }
    }
    return out;
  }

  // Fallback para formato legado `{ stats: { ... } }`
  if (rune.stats && typeof rune.stats === 'object') {
    for (const [k, v] of Object.entries(rune.stats)) {
      const num = Number(v);
      if (Number.isFinite(num) && num > 0) {
        out[k] = (out[k] || 0) + num;
      }
    }
  }
  return out;
}

/**
 * Calcula todos os efeitos de conjunto ativos (incluindo múltiplos acúmulos do mesmo conjunto,
 * ex: 4 runas de Raiva = 2x Raiva; ou 2 Raiva + 3 Caçada) e os bônus que entram no Status.
 */
export function calculateRuneSetEffects(runeItems) {
  const counts = {};
  const list = Array.isArray(runeItems) ? runeItems : [];

  for (const rune of list) {
    if (!rune || typeof rune !== 'object' || !rune.setId) continue;
    if (!RUNE_SET_MAP[rune.setId]) continue;
    counts[rune.setId] = (counts[rune.setId] || 0) + 1;
  }

  const activeSets = [];
  const partialSets = [];
  const statusBonuses = {};

  for (const [setId, count] of Object.entries(counts)) {
    const def = RUNE_SET_MAP[setId];
    if (!def) continue;
    const stacks = Math.floor(count / def.required);
    if (stacks > 0) {
      activeSets.push({
        ...def,
        count,
        stacks,
      });
      if (def.statusBonus) {
        for (const [statKey, val] of Object.entries(def.statusBonus)) {
          statusBonuses[statKey] = Math.round(((statusBonuses[statKey] || 0) + val * stacks) * 100) / 100;
        }
      }
    } else {
      partialSets.push({
        ...def,
        count,
        stacks: 0,
      });
    }
  }

  activeSets.sort((a, b) => b.stacks - a.stacks || a.name.localeCompare(b.name, 'pt-BR'));
  partialSets.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));

  return { activeSets, partialSets, statusBonuses };
}
