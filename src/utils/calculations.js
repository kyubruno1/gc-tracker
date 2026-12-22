import { CHARACTERS, LEGACY_POWER_RANGE_MAP, POWER_RANGES } from '../constants/characters';
import {
  HERO_AWAKENING_LIBERATION_MILESTONES,
  HERO_AWAKENING_MILESTONES,
  HERO_LV85_MILESTONES,
  MONSTER_CARD_MAX_LEVEL,
  MONSTER_CARD_MILESTONES,
  VOID_ACC_PIECES,
  VOID_SET_PIECES,
  WEEKLY_COLUMNS,
} from '../constants/gameData';
import { BOX_COST } from '../constants/storage';
import {
  ALL_AWAKENING_NODES,
  clampCoreValue,
  getCorePropertyDef,
} from '../constants/awakeningCatalog';
import {
  calculateEquipmentSetEffects,
  extractEquipmentItemStats,
} from '../constants/equipmentSystem';
import {
  calculateVisualSetEffects,
  extractVisualItemStats,
} from '../constants/visualCatalog';
import {
  ALL_CHASE_NODES,
  calculateChaseBonuses,
  sanitizeChaseAllocations,
} from '../constants/chaseCatalog';
import { calculateHeroCollectionBonuses } from '../constants/heroCollectionCatalog';
import { calculateRuneSetEffects, extractRuneStats } from '../constants/runeCatalog';
import { VISUAL_CHASE_CATALOG } from '../constants/visualChaseCatalog';
import { calculateTotalAttack } from './totalAttack';

export function calculateAwakeningWeeksRemaining(steps, checks) {
  const remainingCosts = steps
    .filter((_, idx) => !Boolean(checks[idx]))
    .map((s) => s.cost);

  if (remainingCosts.length === 0) return 0;

  const WEEKLY_GAIN = 100;
  const MAX_BANK = 200;
  let weeks = 0;
  let bank = 0;
  let stepIdx = 0;

  while (stepIdx < remainingCosts.length && weeks < 200) {
    weeks += 1;
    bank = Math.min(MAX_BANK, bank + WEEKLY_GAIN);

    while (stepIdx < remainingCosts.length && bank >= remainingCosts[stepIdx]) {
      bank -= remainingCosts[stepIdx];
      stepIdx += 1;
    }
  }

  return weeks;
}

export function isWeeklyCompleteForChar(weeklyState, criteria) {
  if (!weeklyState) return false;
  const activeKeys = WEEKLY_COLUMNS.filter((col) => Boolean(criteria?.[col.key])).map(
    (col) => col.key
  );
  const keysToCheck = activeKeys.length > 0 ? activeKeys : WEEKLY_COLUMNS.map((col) => col.key);
  return keysToCheck.every((key) => Boolean(weeklyState[key]));
}

export function computeAccountSummary(
  orderedCharacters,
  charactersState,
  weeklyCriteria,
  accountCollections = null
) {
  let weeklyCompletedChars = 0;
  let totalWeeklyChecks = 0;
  const activeCriteriaCols = WEEKLY_COLUMNS.filter((col) => Boolean(weeklyCriteria?.[col.key]));
  const criteriaColsForGlobal =
    activeCriteriaCols.length > 0 ? activeCriteriaCols : WEEKLY_COLUMNS;
  const maxWeeklyChecks = orderedCharacters.length * criteriaColsForGlobal.length;
  let voidReadyChars = 0;
  let totalVoidBoxes = 0;
  let totalVoidHalfFrags = 0;
  let closestVoidBox = null;
  let favoritesCount = 0;
  let endgameCount = 0;
  let completedVoidSetPieces = 0;
  let completedVoidAccPieces = 0;
  let fullVoidSetChars = 0;
  let fullVoidAccChars = 0;
  let totalDimCores = 0;
  let totalChaosFrags = 0;
  let completeEarringChars = 0;
  let chars1000kPlus = 0;
  let chars1500kPlus = 0;

  const totalVoidSetPieces = orderedCharacters.length * VOID_SET_PIECES.length;
  const totalVoidAccPieces = orderedCharacters.length * VOID_ACC_PIECES.length;
  const totalVoidPiecesAll = totalVoidSetPieces + totalVoidAccPieces;

  for (const char of orderedCharacters) {
    const st = charactersState[char.id] || {};
    if (st.favorite) favoritesCount += 1;

    const resolvedPowerInfo = resolveCharacterPower(
      st,
      char.resourceType || 'MP',
      accountCollections,
      charactersState
    );
    if (resolvedPowerInfo.powerK >= 1000) {
      endgameCount += 1;
      chars1000kPlus += 1;
    }
    if (resolvedPowerInfo.powerK >= 1500) {
      chars1500kPlus += 1;
    }

    const er = st.earrings || {};
    const ms = st.milestones || {};
    const dimCores = er.dimensionalCores ?? er.legendaryEarringFrags ?? 0;
    const chaosFrags = er.chaosFragments ?? er.legendaryPiercingFrags ?? 0;
    totalDimCores += dimCores;
    totalChaosFrags += chaosFrags;
    if (
      ms.brincosLendarios &&
      ms.piercingLendarios &&
      ms.brincosCaos &&
      ms.piercingCaos
    ) {
      completeEarringChars += 1;
    }

    const vsDone = VOID_SET_PIECES.filter((p) => Boolean(st.voidSet?.[p.key])).length;
    const vaDone = VOID_ACC_PIECES.filter((p) => Boolean(st.voidAcc?.[p.key])).length;
    completedVoidSetPieces += vsDone;
    completedVoidAccPieces += vaDone;
    if (vsDone === VOID_SET_PIECES.length) fullVoidSetChars += 1;
    if (vaDone === VOID_ACC_PIECES.length) fullVoidAccChars += 1;

    const criteriaDone = criteriaColsForGlobal.filter((col) =>
      Boolean(st.weekly?.[col.key])
    ).length;
    totalWeeklyChecks += criteriaDone;
    if (isWeeklyCompleteForChar(st.weekly, weeklyCriteria)) {
      weeklyCompletedChars += 1;
    }

    const armorHalf = st.voidCalc?.armorHalf ?? 0;
    const accHalf = st.voidCalc?.accHalf ?? 0;
    totalVoidHalfFrags += armorHalf + accHalf;

    const armorTotal = (st.voidCalc?.armorFull ?? 0) + Math.floor(armorHalf / 2);
    const accTotal = (st.voidCalc?.accFull ?? 0) + Math.floor(accHalf / 2);
    const armorBoxes = Math.floor(armorTotal / BOX_COST);
    const accBoxes = Math.floor(accTotal / BOX_COST);
    totalVoidBoxes += armorBoxes + accBoxes;
    if (armorBoxes > 0 || accBoxes > 0) {
      voidReadyChars += 1;
    }

    const armorMissingForBox = BOX_COST - (armorTotal % BOX_COST);
    if (armorTotal > 0 && armorMissingForBox < BOX_COST) {
      if (!closestVoidBox || armorMissingForBox < closestVoidBox.missing) {
        closestVoidBox = { charName: char.name, typeLabel: 'Arm.', missing: armorMissingForBox };
      }
    }

    const accMissingForBox = BOX_COST - (accTotal % BOX_COST);
    if (accTotal > 0 && accMissingForBox < BOX_COST) {
      if (!closestVoidBox || accMissingForBox < closestVoidBox.missing) {
        closestVoidBox = { charName: char.name, typeLabel: 'Acc.', missing: accMissingForBox };
      }
    }
  }

  const weeklyPct =
    maxWeeklyChecks > 0 ? Math.min(100, Math.round((totalWeeklyChecks / maxWeeklyChecks) * 100)) : 0;

  const completedVoidPiecesAll = completedVoidSetPieces + completedVoidAccPieces;
  const voidGearPct =
    totalVoidPiecesAll > 0
      ? Math.min(100, Math.round((completedVoidPiecesAll / totalVoidPiecesAll) * 100))
      : 0;

  return {
    weeklyCompletedChars,
    totalWeeklyChecks,
    maxWeeklyChecks,
    weeklyPct,
    criteriaLabels: criteriaColsForGlobal.map((c) => c.label),
    voidReadyChars,
    totalVoidBoxes,
    totalVoidHalfFrags,
    closestVoidBox,
    favoritesCount,
    endgameCount,
    completedVoidSetPieces,
    totalVoidSetPieces,
    completedVoidAccPieces,
    totalVoidAccPieces,
    completedVoidPiecesAll,
    totalVoidPiecesAll,
    voidGearPct,
    fullVoidSetChars,
    fullVoidAccChars,
    totalDimCores,
    totalChaosFrags,
    completeEarringChars,
    chars1000kPlus,
    chars1500kPlus,
  };
}

export function formatAccountSummaryText(accountSummary, totalChars) {
  const lines = [
    `📊 *Grand Chase Tracker — Resumo da Conta*`,
    `• *Semanais:* ${accountSummary.weeklyCompletedChars}/${totalChars} chars (${accountSummary.totalWeeklyChecks}/${accountSummary.maxWeeklyChecks} checks • ${accountSummary.weeklyPct}%)`,
    `• *Calculadora Void:* ${accountSummary.totalVoidBoxes} ${accountSummary.totalVoidBoxes === 1 ? 'caixa' : 'caixas'} (${accountSummary.voidReadyChars} ${accountSummary.voidReadyChars === 1 ? 'char' : 'chars'} ≥40 • ${accountSummary.totalVoidHalfFrags} pela metade)`,
    `• *Void Set & Acc:* ${accountSummary.completedVoidPiecesAll}/${accountSummary.totalVoidPiecesAll} peças (${accountSummary.voidGearPct}%) — Set: ${accountSummary.completedVoidSetPieces}/${accountSummary.totalVoidSetPieces} (${accountSummary.fullVoidSetChars} full) | Acc: ${accountSummary.completedVoidAccPieces}/${accountSummary.totalVoidAccPieces} (${accountSummary.fullVoidAccChars} full)`,
    `• *Brincos & Recursos:* ${accountSummary.totalDimCores.toLocaleString('pt-BR')} Núcleos Dim. | ${accountSummary.totalChaosFrags.toLocaleString('pt-BR')} Frag. Caos | ${accountSummary.completeEarringChars} full brincos`,
    `• *Mains & Poder:* ★ ${accountSummary.favoritesCount} mains | ${accountSummary.chars1000kPlus} chars 1000k+ | ${accountSummary.chars1500kPlus} chars 1500k+`,
  ];
  return lines.join('\n');
}

export function calculateMonsterCardBonuses(totalLevel) {
  const bonuses = {
    attack: 0,
    defense: 0,
    hp: 0,
    specialAttack: 0,
    specialDefense: 0,
    hpRecovery: 0,
    mpRecovery: 0,
    critChance: 0,
    critDamage: 0,
    chasePoints: 0,
  };

  const clampedLevel = Math.min(
    MONSTER_CARD_MAX_LEVEL,
    Math.max(0, Math.floor(Number(totalLevel) || 0))
  );

  for (const milestone of MONSTER_CARD_MILESTONES) {
    if (milestone.level > clampedLevel) break;
    bonuses[milestone.key] += milestone.amount;
  }

  bonuses.hpRecovery = Math.round(bonuses.hpRecovery * 100) / 100;
  bonuses.mpRecovery = Math.round(bonuses.mpRecovery * 100) / 100;
  bonuses.critChance = Math.round(bonuses.critChance * 100) / 100;
  bonuses.critDamage = Math.round(bonuses.critDamage * 100) / 100;

  return bonuses;
}

export function calculateVisualChaseBonuses(slotProgress) {
  const bonuses = {
    attack: 0,
    defense: 0,
    hp: 0,
    specialAttack: 0,
    critChance: 0,
    critDamage: 0,
    critDamageReduction: 0,
    hpRecovery: 0,
    mpRecovery: 0,
    expBonus: 0,
    gpBonus: 0,
    hellSpearDamage: 0,
  };

  if (!slotProgress || typeof slotProgress !== 'object') {
    return bonuses;
  }

  for (const [charId, catalogSlots] of Object.entries(VISUAL_CHASE_CATALOG)) {
    const charProgress = slotProgress[charId];
    if (!charProgress || typeof charProgress !== 'object') continue;
    for (const [slotKey, entry] of Object.entries(catalogSlots)) {
      if (Number(charProgress[slotKey]) > 0 && entry.statKey in bonuses) {
        bonuses[entry.statKey] += entry.amount;
      }
    }
  }

  bonuses.critChance = Math.round(bonuses.critChance * 100) / 100;
  bonuses.critDamage = Math.round(bonuses.critDamage * 100) / 100;
  bonuses.critDamageReduction = Math.round(bonuses.critDamageReduction * 100) / 100;
  bonuses.hpRecovery = Math.round(bonuses.hpRecovery * 100) / 100;
  bonuses.mpRecovery = Math.round(bonuses.mpRecovery * 100) / 100;
  bonuses.expBonus = Math.round(bonuses.expBonus * 100) / 100;
  bonuses.gpBonus = Math.round(bonuses.gpBonus * 100) / 100;

  return bonuses;
}

export function countAccountAwakeningProgress(charactersState) {
  let awakeningCount = 0;
  let liberationCount = 0;
  if (!charactersState || typeof charactersState !== 'object') {
    return { awakeningCount, liberationCount };
  }

  for (const c of CHARACTERS) {
    const st = charactersState[c.id];
    if (!st) continue;
    const d1Done =
      Boolean(st.milestones?.despertar1) ||
      (Array.isArray(st.awakening?.d1Checks) && st.awakening.d1Checks.some(Boolean));
    const d2Done =
      Boolean(st.milestones?.despertar2) ||
      (Array.isArray(st.awakening?.d2Checks) && st.awakening.d2Checks.some(Boolean));
    if (d1Done) awakeningCount += 1;
    if (d2Done) liberationCount += 1;
  }

  return { awakeningCount, liberationCount };
}

export function calculateHeroEffectBonuses(accountCollections, charactersState = null) {
  const bonuses = {
    hp: 0,
    specialAttack: 0,
    critChance: 0,
    critDamage: 0,
    expBonus: 0,
    awakeningSkillDmg: 0,
  };

  const applyMilestones = (list, count) => {
    for (const m of list) {
      if (count >= m.count && m.stat) {
        for (const [k, v] of Object.entries(m.stat)) {
          if (k in bonuses) bonuses[k] += v;
        }
      }
    }
  };

  if (accountCollections?.heroes?.levels) {
    const levels = accountCollections.heroes.levels;
    const lv85Count = CHARACTERS.filter((c) => (levels[c.id] ?? 0) >= 85).length;
    applyMilestones(HERO_LV85_MILESTONES, lv85Count);
  }

  if (charactersState) {
    const { awakeningCount, liberationCount } = countAccountAwakeningProgress(charactersState);
    applyMilestones(HERO_AWAKENING_MILESTONES, awakeningCount);
    applyMilestones(HERO_AWAKENING_LIBERATION_MILESTONES, liberationCount);
  }

  bonuses.critChance = Math.round(bonuses.critChance * 100) / 100;
  bonuses.critDamage = Math.round(bonuses.critDamage * 100) / 100;
  bonuses.expBonus = Math.round(bonuses.expBonus * 100) / 100;
  bonuses.awakeningSkillDmg = Math.round(bonuses.awakeningSkillDmg * 100) / 100;

  return bonuses;
}

export function computeAccountCollectionBonuses(accountCollections, charactersState = null) {
  const totals = {
    attack: 0,
    defense: 0,
    hp: 0,
    specialAttack: 0,
    specialDefense: 0,
    hpRecovery: 0,
    mpRecovery: 0,
    critChance: 0,
    critDamage: 0,
    critDamageReduction: 0,
    backAttackDmg: 0,
    expBonus: 0,
    gpBonus: 0,
    hellSpearDamage: 0,
    awakeningSkillDmg: 0,
  };

  if (!accountCollections || typeof accountCollections !== 'object') {
    return totals;
  }

  const addStats = (src) => {
    if (!src || typeof src !== 'object') return;
    for (const key of Object.keys(totals)) {
      const val = Number(src[key]);
      if (Number.isFinite(val) && val > 0) {
        totals[key] += val;
      }
    }
  };

  addStats(calculateMonsterCardBonuses(accountCollections.monsterCards?.totalLevel));
  addStats(calculateHeroCollectionBonuses(accountCollections.heroes?.classes));
  addStats(calculateHeroEffectBonuses(accountCollections, charactersState));
  addStats(calculateVisualChaseBonuses(accountCollections.visualChase?.slotProgress));

  totals.hpRecovery = Math.round(totals.hpRecovery * 100) / 100;
  totals.mpRecovery = Math.round(totals.mpRecovery * 100) / 100;
  totals.critChance = Math.round(totals.critChance * 100) / 100;
  totals.critDamage = Math.round(totals.critDamage * 100) / 100;
  totals.critDamageReduction = Math.round(totals.critDamageReduction * 100) / 100;
  totals.backAttackDmg = Math.round(totals.backAttackDmg * 100) / 100;
  totals.expBonus = Math.round(totals.expBonus * 100) / 100;
  totals.gpBonus = Math.round(totals.gpBonus * 100) / 100;
  totals.awakeningSkillDmg = Math.round(totals.awakeningSkillDmg * 100) / 100;

  return totals;
}

export function calculateAwakeningBonuses(awakening) {
  const mainCores = [];
  const supportCores = [];
  const stats = {};

  if (!awakening || typeof awakening !== 'object') {
    return { mainCores, supportCores, stats };
  }

  const d1Checks = Array.isArray(awakening.d1Checks) ? awakening.d1Checks : [];
  const d2Checks = Array.isArray(awakening.d2Checks) ? awakening.d2Checks : [];
  const coreProps = awakening.coreProps && typeof awakening.coreProps === 'object'
    ? awakening.coreProps
    : {};

  for (const node of ALL_AWAKENING_NODES) {
    const active = node.branch === 'd1' ? Boolean(d1Checks[node.index]) : Boolean(d2Checks[node.index]);
    if (!active) continue;

    if (node.kind === 'skill') {
      mainCores.push({
        nodeId: node.id,
        branch: node.branch,
        label: node.label,
        statKey: 'attack',
        value: node.attack,
      });
      stats.attack = (stats.attack || 0) + node.attack;
    } else if (node.kind === 'core') {
      const entry = coreProps[node.id];
      const propDef = entry ? getCorePropertyDef(node.coreType, entry.statKey) : null;
      if (propDef) {
        const val = clampCoreValue(propDef, entry.value);
        supportCores.push({
          nodeId: node.id,
          branch: node.branch,
          coreType: node.coreType,
          statKey: propDef.key,
          label: propDef.label,
          isPercent: propDef.isPercent,
          value: val,
        });
        stats[propDef.key] = (stats[propDef.key] || 0) + val;
      }
    }
  }

  for (const [k, v] of Object.entries(stats)) {
    if (!Number.isInteger(v)) {
      stats[k] = Math.round(v * 100) / 100;
    }
  }

  return { mainCores, supportCores, stats };
}

/**
 * Status base universais de qualquer personagem Nv. 90 no Grand Chase Classic
 * (verificados in-game comparando Elesis, Mari, Uno e Ai sem equipamentos).
 */
export const CHARACTER_BASE_STATS_LV90 = {
  attack: 9800,
  defense: 6200,
  hp: 1700,
  critChance: 3,
  hellSpearChance: 10,
};

export const STAT_BREAKDOWN_SOURCES = [
  { id: 'base', label: 'Base Nv. 90', barClass: 'bg-slate-400', textClass: 'text-slate-300' },
  { id: 'equipment', label: 'Equipamentos (Peças + Cartas + Pedras)', barClass: 'bg-sky-400', textClass: 'text-sky-300' },
  { id: 'equipmentSets', label: 'Conjuntos de Equipamento', barClass: 'bg-cyan-400', textClass: 'text-cyan-300' },
  { id: 'visual', label: 'Visual (Peças + Conjuntos)', barClass: 'bg-purple-400', textClass: 'text-purple-300' },
  { id: 'pet', label: 'Mascote', barClass: 'bg-rose-400', textClass: 'text-rose-300' },
  { id: 'title', label: 'Título', barClass: 'bg-amber-400', textClass: 'text-amber-300' },
  { id: 'runes', label: 'Runas (Peças + Conjuntos)', barClass: 'bg-violet-400', textClass: 'text-violet-300' },
  { id: 'awakening', label: 'Despertar', barClass: 'bg-pink-400', textClass: 'text-pink-300' },
  { id: 'chase', label: 'Ponto Chase', barClass: 'bg-emerald-400', textClass: 'text-emerald-300' },
  { id: 'collections', label: 'Coleções da Conta', barClass: 'bg-orange-400', textClass: 'text-orange-300' },
];

/**
 * Calcula os atributos agregados, o Ataque Total e o Raio-X (origem por fonte) do personagem.
 */
export function calculateCharacterStatsBreakdown(
  charState,
  characterType = 'MP',
  accountCollections = null,
  charactersState = null
) {
  const base = {
    attack: 0,
    defense: 0,
    hp: 0,
    critChance: 0,
    critDamage: 0,
    critDamageReduction: 0,
    specialAttack: 0,
    specialDefense: 0,
    hpRecovery: 0,
    mpRecovery: 0,
    hellSpearChance: 0,
    mpCostReduction: 0,
    hellSpearDamage: 0,
    expBonus: 0,
    contaminationResist: 0,
    gpBonus: 0,
    backAttackDmg: 0,
    allSkillDmg: 0,
    bossDmg: 0,
    polarize: 0,
    normalSkillDmg: 0,
    awakeningSkillDmg: 0,
    mp1Dmg: 0,
    mp2Dmg: 0,
    mp3Dmg: 0,
    mp4Dmg: 0,
    mp1Cost: 0,
    mp2Cost: 0,
    mp3Cost: 0,
    mp4Cost: 0,
    generalCD: 0,
    mp1CD: 0,
    mp2CD: 0,
    mp3CD: 0,
    mp4CD: 0,
    hpDrain: 0,
    mpDrain: 0,
    bossDmgReduction: 0,
    petMpRecovery: 0,
    moveSpeed: 0,
    counterMpCostReduction: 0,
  };

  const SLOT_LABELS = {
    elmo: 'Elmo',
    cota: 'Cota',
    calca: 'Calças',
    luva: 'Luvas',
    bota: 'Botas',
    capa: 'Capa',
    arma: 'Arma',
    arma1: 'Arma (1ª Classe)',
    traje: 'Traje',
    diadema: 'Diadema',
    mascara: 'Máscara',
    asas: 'Asas',
    facas: 'Facas',
    escudos: 'Escudos',
    anel: 'Anel',
    colar: 'Colar',
    tornozeleira: 'Tornozeleira',
    brinco: 'Brinco',
    piercing: 'Piercing',
  };

  const sources = Object.fromEntries(STAT_BREAKDOWN_SOURCES.map((s) => [s.id, {}]));
  const sourceDetails = Object.fromEntries(STAT_BREAKDOWN_SOURCES.map((s) => [s.id, {}]));

  if (!charState) {
    return {
      stats: {
        ...base,
        totalAttack: 0,
        errorMargin: 0,
        equippedCount: 0,
        hasConfiguredStats: false,
        rank: '—',
      },
      sources,
      sourceDetails,
    };
  }

  const addStat = (sourceId, key, rawVal, detailLabel = null) => {
    const val = Number(rawVal);
    if (!(key in base) || !Number.isFinite(val) || val === 0) return false;
    base[key] += val;
    sources[sourceId][key] = (sources[sourceId][key] || 0) + val;
    if (detailLabel) {
      if (!sourceDetails[sourceId][key]) sourceDetails[sourceId][key] = [];
      sourceDetails[sourceId][key].push({ label: detailLabel, value: val });
    }
    return true;
  };

  for (const [key, val] of Object.entries(CHARACTER_BASE_STATS_LV90)) {
    addStat('base', key, val, 'Status Base do Personagem (Nv. 90)');
  }

  let equippedCount = 0;
  const collectStats = (sourceId, item, fallbackLabel) => {
    if (!item || typeof item !== 'object') return;
    equippedCount += 1;
    const s = item.stats || {};
    const label = item.name || fallbackLabel;
    for (const key of Object.keys(base)) {
      addStat(sourceId, key, s[key], label);
    }
  };

  if (charState.equipment && typeof charState.equipment === 'object') {
    for (const [slotKey, item] of Object.entries(charState.equipment)) {
      if (!item || typeof item !== 'object') continue;
      equippedCount += 1;
      const itemStats = extractEquipmentItemStats(item, slotKey);
      const slotName = SLOT_LABELS[slotKey] || slotKey;
      const itemLabel = item.name ? `${slotName}: ${item.name}` : slotName;
      for (const [key, val] of Object.entries(itemStats)) {
        addStat('equipment', key, val, itemLabel);
      }
    }
    const eqSetEffects = calculateEquipmentSetEffects(charState.equipment);
    for (const setInfo of eqSetEffects.activeSets) {
      for (const tier of setInfo.activeTiers) {
        const tierLabel = `${setInfo.name} (${tier.pieces}p)`;
        for (const [key, val] of Object.entries(tier.stats || {})) {
          addStat('equipmentSets', key, val, tierLabel);
        }
      }
    }
  }
  if (charState.visual && typeof charState.visual === 'object') {
    for (const [slotKey, item] of Object.entries(charState.visual)) {
      if (!item || typeof item !== 'object') continue;
      if (slotKey === 'arma2' || slotKey === 'arma3' || slotKey === 'arma4') continue;
      equippedCount += 1;
      const visStats = extractVisualItemStats(item);
      const slotName = SLOT_LABELS[slotKey] || slotKey;
      const visLabel = item.name ? `${slotName}: ${item.name}` : slotName;
      for (const [key, val] of Object.entries(visStats)) {
        addStat('visual', key, val, visLabel);
      }
    }
    const visSetEffects = calculateVisualSetEffects(charState.visual);
    for (const setInfo of visSetEffects.activeSets) {
      for (const tier of setInfo.activeTiers) {
        const tierLabel = `Conjunto ${setInfo.name} (${tier.pieces}p)`;
        for (const [key, val] of Object.entries(tier.stats || {})) {
          addStat('visual', key, val, tierLabel);
        }
      }
    }
  }
  if (charState.pet) {
    collectStats('pet', charState.pet, 'Mascote');
  }
  if (charState.title) {
    collectStats('title', charState.title, 'Título');
  }
  if (Array.isArray(charState.runeItems)) {
    charState.runeItems.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      equippedCount += 1;
      const runeStats = extractRuneStats(item);
      const runeLabel = item.name ? `Runa ${idx + 1}: ${item.name}` : `Runa ${idx + 1}`;
      for (const [key, val] of Object.entries(runeStats)) {
        addStat('runes', key, val, runeLabel);
      }
    });

    const runeSetEffects = calculateRuneSetEffects(charState.runeItems);
    for (const setInfo of runeSetEffects.activeSets) {
      if (!setInfo.statusBonus) continue;
      const setLabel = `Conjunto Runa ${setInfo.name}${setInfo.stacks > 1 ? ` ×${setInfo.stacks}` : ''}`;
      for (const [key, val] of Object.entries(setInfo.statusBonus)) {
        addStat('runes', key, Math.round(val * setInfo.stacks * 100) / 100, setLabel);
      }
    }
  }

  // Soma bônus de Despertar (Núcleo Principal + Núcleos de Apoio configurados)
  let hasBonusStats = false;
  const awakeningBonuses = calculateAwakeningBonuses(charState.awakening);
  for (const core of awakeningBonuses.mainCores || []) {
    const branchLabel = core.branch === 'd1' ? 'Despertar 1' : 'Despertar 2';
    if (addStat('awakening', core.statKey, core.value, `${branchLabel} · ${core.label}`)) {
      hasBonusStats = true;
    }
  }
  const CORE_TYPE_NAMES = {
    criacao: 'Núcleo Criação',
    destruicao: 'Núcleo Destruição',
    harmonia: 'Núcleo Harmonia',
  };
  for (const core of awakeningBonuses.supportCores || []) {
    const branchLabel = core.branch === 'd1' ? 'D1' : 'D2';
    const typeName = CORE_TYPE_NAMES[core.coreType] || 'Núcleo de Apoio';
    if (addStat('awakening', core.statKey, core.value, `${branchLabel} · ${typeName}`)) {
      hasBonusStats = true;
    }
  }

  // Soma bônus de Ponto Chase (Chaser Level alocado no personagem)
  const cleanChase = sanitizeChaseAllocations(charState.chasePoints);
  for (const node of ALL_CHASE_NODES) {
    const pts = cleanChase[node.key] || 0;
    if (pts <= 0 || !node.statKey) continue;
    const raw = pts * node.perPoint;
    const val = node.isPercent ? Math.round(raw * 100) / 100 : Math.round(raw);
    if (addStat('chase', node.statKey, val, `${node.label} (${pts} pts)`)) {
      hasBonusStats = true;
    }
  }

  // Soma bônus globais de Coleções da Conta (Cartas, Heróis de Vermécia, Visual Chase)
  if (accountCollections && typeof accountCollections === 'object') {
    const cardLevel = accountCollections.monsterCards?.totalLevel ?? 0;
    const cardBonuses = calculateMonsterCardBonuses(cardLevel);
    for (const [key, val] of Object.entries(cardBonuses)) {
      if (addStat('collections', key, val, `Cartas de Monstro (Nv. ${cardLevel})`)) {
        hasBonusStats = true;
      }
    }

    const heroClassBonuses = calculateHeroCollectionBonuses(accountCollections.heroes?.classes);
    for (const [key, val] of Object.entries(heroClassBonuses)) {
      if (addStat('collections', key, val, 'Heróis de Vermécia (Classes)')) {
        hasBonusStats = true;
      }
    }

    const heroEffectBonuses = calculateHeroEffectBonuses(accountCollections, charactersState);
    for (const [key, val] of Object.entries(heroEffectBonuses)) {
      if (addStat('collections', key, val, 'Heróis de Vermécia (Nv.85 / Despertar)')) {
        hasBonusStats = true;
      }
    }

    const visualChaseBonuses = calculateVisualChaseBonuses(accountCollections.visualChase?.slotProgress);
    for (const [key, val] of Object.entries(visualChaseBonuses)) {
      if (addStat('collections', key, val, 'Visual Chase')) {
        hasBonusStats = true;
      }
    }
  }

  const hasConfiguredStats = equippedCount > 0 || hasBonusStats;
  // Remove floating point noise from accumulated percentages at the critical cap.
  base.critChance = Number(base.critChance.toFixed(10));
  const { totalAttack, errorMargin } = calculateTotalAttack(base, characterType);

  const getRank = (atk) => {
    if (atk >= 100000) return 'SS';
    if (atk >= 60000) return 'S+';
    if (atk >= 30000) return 'S';
    if (atk >= 15000) return 'A+';
    if (atk > 0) return 'A';
    return '—';
  };

  return {
    stats: {
      ...base,
      totalAttack,
      errorMargin,
      equippedCount,
      hasConfiguredStats,
      rank: getRank(totalAttack),
    },
    sources,
    sourceDetails,
  };
}

/**
 * Calcula os atributos agregados e o Ataque Total do personagem com base no status base Nv. 90
 * + slots equipados + bônus de Despertar + Ponto Chase + bônus globais de Coleções da Conta,
 * usando a fórmula oficial de Total-Attack-BR (MP vs AP).
 */
export function calculateCharacterStats(
  charState,
  characterType = 'MP',
  accountCollections = null,
  charactersState = null
) {
  return calculateCharacterStatsBreakdown(
    charState,
    characterType,
    accountCollections,
    charactersState
  ).stats;
}

export function getPowerRangeForTotalAttack(totalAttack) {
  const powerK = Math.floor((Number(totalAttack) || 0) / 1000);
  let matched = POWER_RANGES[0];
  for (const range of POWER_RANGES) {
    if (powerK >= range.minK) {
      matched = range;
    }
  }
  return matched;
}

export function getPowerTierBadge(minK) {
  if (minK >= 1500) return { tag: 'END', cls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/40' };
  if (minK >= 1000) return { tag: '1M+', cls: 'bg-purple-500/20 text-purple-200 border-purple-400/40' };
  if (minK >= 800) return { tag: '3F·V4', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40' };
  if (minK >= 550) return { tag: '3F·V1-2', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' };
  if (minK >= 350) return { tag: '2F·V1-3', cls: 'bg-amber-500/20 text-amber-200 border-amber-400/40' };
  return { tag: 'BASE', cls: 'bg-zinc-800 text-zinc-400 border-zinc-700/70' };
}

/**
 * Resolve o poder efetivo do personagem:
 * - Quando há equipamentos, despertar, ponto chase ou coleções configurados, usa o Ataque Total calculado.
 * - Caso contrário, mantém a faixa manual selecionada (powerRange) como fallback.
 */
export function resolveCharacterPower(
  charState,
  characterType = 'MP',
  accountCollections = null,
  charactersState = null
) {
  const stats = calculateCharacterStats(
    charState,
    characterType,
    accountCollections,
    charactersState
  );
  if (stats.hasConfiguredStats && stats.totalAttack > 0) {
    const powerK = Math.floor(stats.totalAttack / 1000);
    const rangeObj = getPowerRangeForTotalAttack(stats.totalAttack);
    return {
      isAuto: true,
      totalAttack: stats.totalAttack,
      powerK,
      rangeObj,
      tier: getPowerTierBadge(powerK),
    };
  }

  const resolvedId = LEGACY_POWER_RANGE_MAP[charState?.powerRange] || charState?.powerRange;
  const rangeObj = POWER_RANGES.find((p) => p.id === resolvedId) || POWER_RANGES[0];
  return {
    isAuto: false,
    totalAttack: 0,
    powerK: rangeObj.minK,
    rangeObj,
    tier: getPowerTierBadge(rangeObj.minK),
  };
}

