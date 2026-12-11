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
    borderClass: 'border-purple-400/85',
    bgClass: 'from-purple-600/35 via-fuchsia-950/55 to-slate-950/90',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/55',
    textClass: 'text-purple-300',
    glowHex: '#c084fc',
  },
  lendario: {
    id: 'lendario',
    label: 'Lendário',
    initialSecondarySlots: 3,
    primaryMultiplier: 1.0,
    borderClass: 'border-amber-400/90',
    bgClass: 'from-amber-600/35 via-orange-950/55 to-slate-950/90',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/60',
    textClass: 'text-amber-300',
    glowHex: '#f59e0b',
  },
};

export const RUNE_RARITY_LIST = [
  RUNE_RARITIES.comum,
  RUNE_RARITIES.raro,
  RUNE_RARITIES.epico,
  RUNE_RARITIES.lendario,
];

export const RUNE_TIERS = [
  { id: 'T1', label: 'T1', multiplier: 0.58 },
  { id: 'T2', label: 'T2', multiplier: 0.72 },
  { id: 'T3', label: 'T3', multiplier: 0.86 },
  { id: 'T4', label: 'T4', multiplier: 1.0 },
  { id: 'T5', label: 'T5', multiplier: 1.15 },
];

export const RUNE_STAT_CATALOG = {
  attack: { key: 'attack', label: 'Ataque', isPercent: false, step: 1, basePrimaryT4Leg0: 484, perLevelT4Leg: 100 },
  defense: { key: 'defense', label: 'Defesa', isPercent: false, step: 1, basePrimaryT4Leg0: 360, perLevelT4Leg: 80 },
  hp: { key: 'hp', label: 'HP', isPercent: false, step: 1, basePrimaryT4Leg0: 360, perLevelT4Leg: 80 },
  specialAttack: { key: 'specialAttack', label: 'Ataque Especial', isPercent: false, step: 1, basePrimaryT4Leg0: 484, perLevelT4Leg: 100 },
  specialDefense: { key: 'specialDefense', label: 'Defesa Especial', isPercent: false, step: 1, basePrimaryT4Leg0: 360, perLevelT4Leg: 80 },
  critChance: { key: 'critChance', label: 'Chance de Crítico', isPercent: true, step: 0.01, basePrimaryT4Leg0: 2.2, perLevelT4Leg: 0.45 },
  critDamage: { key: 'critDamage', label: 'Dano Crítico', isPercent: true, step: 0.01, basePrimaryT4Leg0: 14.0, perLevelT4Leg: 2.8 },
  critDamageReduction: { key: 'critDamageReduction', label: 'Redução de Dano Crítico Recebido', isPercent: true, step: 0.01, basePrimaryT4Leg0: 3.5, perLevelT4Leg: 0.65 },
  hpRecovery: { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true, step: 0.01, basePrimaryT4Leg0: 4.5, perLevelT4Leg: 0.9 },
  mpRecovery: { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true, step: 0.01, basePrimaryT4Leg0: 4.5, perLevelT4Leg: 0.9 },
  contaminationResist: { key: 'contaminationResist', label: 'Resistência a Contaminação (Harrier)', isPercent: true, step: 0.01, basePrimaryT4Leg0: 3.2, perLevelT4Leg: 0.5 },
  counterMpCostReduction: { key: 'counterMpCostReduction', label: 'Defesa de Counter (Red. Custo MP/AP)', isPercent: true, step: 0.01, basePrimaryT4Leg0: 3.5, perLevelT4Leg: 0.65 },
  hellSpearChance: { key: 'hellSpearChance', label: 'Chance de Lança Infernal', isPercent: true, step: 0.01 },
  hellSpearDamage: { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false, step: 1 },
  expBonus: { key: 'expBonus', label: 'EXP Adquirido', isPercent: true, step: 0.01 },
  gpBonus: { key: 'gpBonus', label: 'GP Adquirido', isPercent: true, step: 0.01 },
  backAttackDmg: { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', isPercent: true, step: 0.01 },
  hpDrain: { key: 'hpDrain', label: 'Absorção de HP', isPercent: false, step: 1 },
  mpDrain: { key: 'mpDrain', label: 'Absorção de MP/AP', isPercent: false, step: 1 },
  normalSkillDmg: { key: 'normalSkillDmg', label: 'Dano de Habilidade Normal', isPercent: true, step: 0.01 },
  awakeningSkillDmg: { key: 'awakeningSkillDmg', label: 'Dano de Habilidade de Despertar', isPercent: true, step: 0.01 },
  polarize: { key: 'polarize', label: 'Dano ao Atacar/Ser Atacado', isPercent: true, step: 0.01 },
  bossDmg: { key: 'bossDmg', label: 'Dano Causado a Chefes', isPercent: true, step: 0.01 },
  bossDmgReduction: { key: 'bossDmgReduction', label: 'Redução de Dano de Chefes', isPercent: true, step: 0.01 },
  petMpRecovery: { key: 'petMpRecovery', label: 'Recuperação de MP de Mascote', isPercent: true, step: 0.01 },
  moveSpeed: { key: 'moveSpeed', label: 'Velocidade de Movimento', isPercent: true, step: 0.01 },
  allSkillDmg: { key: 'allSkillDmg', label: 'Dano de Todas as Habilidades', isPercent: true, step: 0.01 },
  mp1Dmg: { key: 'mp1Dmg', label: 'Dano de Habilidade de 1ª Barra', isPercent: true, step: 0.01 },
  mp2Dmg: { key: 'mp2Dmg', label: 'Dano de Habilidade de 2ª Barra', isPercent: true, step: 0.01 },
  mp3Dmg: { key: 'mp3Dmg', label: 'Dano de Habilidade de 3ª Barra', isPercent: true, step: 0.01 },
  mp4Dmg: { key: 'mp4Dmg', label: 'Dano de Habilidade de 4ª Barra', isPercent: true, step: 0.01 },
  mpCostReduction: { key: 'mpCostReduction', label: 'Redução do Custo de MP/AP de Habilidade', isPercent: true, step: 0.01 },
  mp1Cost: { key: 'mp1Cost', label: 'Red. Custo MP/AP Hab. 1ª Barra', isPercent: true, step: 0.01 },
  mp2Cost: { key: 'mp2Cost', label: 'Red. Custo MP/AP Hab. 2ª Barra', isPercent: true, step: 0.01 },
  mp3Cost: { key: 'mp3Cost', label: 'Red. Custo MP/AP Hab. 3ª Barra', isPercent: true, step: 0.01 },
  mp4Cost: { key: 'mp4Cost', label: 'Red. Custo MP/AP Hab. 4ª Barra', isPercent: true, step: 0.01 },
  generalCD: { key: 'generalCD', label: 'Redução do Tempo de Espera de Habilidade', isPercent: true, step: 0.01 },
  mp1CD: { key: 'mp1CD', label: 'Red. Tempo de Espera Hab. 1ª Barra', isPercent: true, step: 0.01 },
  mp2CD: { key: 'mp2CD', label: 'Red. Tempo de Espera Hab. 2ª Barra', isPercent: true, step: 0.01 },
  mp3CD: { key: 'mp3CD', label: 'Red. Tempo de Espera Hab. 3ª Barra', isPercent: true, step: 0.01 },
  mp4CD: { key: 'mp4CD', label: 'Red. Tempo de Espera Hab. 4ª Barra', isPercent: true, step: 0.01 },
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

/**
 * Calcula um valor sugerido realista para o atributo primário com base na raridade, tier e nível (+0..+10).
 * O usuário pode editar manualmente para o valor exato da sua runa no jogo.
 */
export function getSuggestedPrimaryValue(statKey, rarityId = 'lendario', tierId = 'T4', level = 0) {
  const def = RUNE_STAT_CATALOG[statKey];
  if (!def) return 0;
  const rarity = RUNE_RARITIES[rarityId] || RUNE_RARITIES.lendario;
  const tier = RUNE_TIERS.find((t) => t.id === tierId) || RUNE_TIERS[3];
  const lvl = Math.max(0, Math.min(10, Math.floor(Number(level) || 0)));

  const base0 = def.basePrimaryT4Leg0 ?? (def.isPercent ? 2.5 : 300);
  const perLvl = def.perLevelT4Leg ?? (def.isPercent ? 0.5 : 70);
  const raw = (base0 + perLvl * lvl) * rarity.primaryMultiplier * tier.multiplier;

  return def.isPercent ? Math.round(raw * 100) / 100 : Math.round(raw);
}

export function formatRuneStatValue(statKey, value) {
  const def = RUNE_STAT_CATALOG[statKey];
  const num = Number(value) || 0;
  if (def?.isPercent) return `${num.toFixed(2)}%`;
  return Math.round(num).toLocaleString('pt-BR');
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
      value: getSuggestedPrimaryValue(defaultPrimaryKey, rarity, tier, level),
    },
    secondaryStats: [
      { key: '', value: 0 },
      { key: '', value: 0 },
      { key: '', value: 0 },
    ],
  };
}

/**
 * Extrai o mapa de status ({ [statKey]: number }) de uma runa equipada.
 * Compatível tanto com o novo formato completo quanto com itens legados `{ stats }`.
 */
export function extractRuneStats(rune) {
  const out = {};
  if (!rune || typeof rune !== 'object') return out;

  // Formato novo (com primaryStat / secondaryStats)
  if (rune.primaryStat && typeof rune.primaryStat === 'object') {
    const pKey = rune.primaryStat.key;
    const pVal = Number(rune.primaryStat.value);
    if (pKey && Number.isFinite(pVal) && pVal > 0) {
      out[pKey] = (out[pKey] || 0) + pVal;
    }

    const unlockedCount = getUnlockedSecondarySlots(rune.rarity || 'lendario', rune.level ?? 0);
    const secondaries = Array.isArray(rune.secondaryStats) ? rune.secondaryStats : [];
    for (let i = 0; i < unlockedCount; i += 1) {
      const sec = secondaries[i];
      if (!sec || !sec.key) continue;
      const sVal = Number(sec.value);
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
