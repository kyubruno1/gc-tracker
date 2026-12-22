import { readInterface } from './interface';
import { recordAttack, sanitizeHistory } from './attackHistory';
import { equipmentPreferences } from '../constants/equipmentSystem';
import { CHARACTERS, LEGACY_POWER_RANGE_MAP, POWER_RANGES, VOID_AT } from '../constants/characters';
import {
  ALL_AWAKENING_NODES,
  clampCoreValue,
  getCorePropertyDef,
} from '../constants/awakeningCatalog';
import {
  createDefaultChaseAllocations,
  sanitizeChaseAllocations,
} from '../constants/chaseCatalog';
import {
  ALL_EQUIPMENT_SLOT_KEYS,
  ALL_VISUAL_SLOT_KEYS,
} from '../constants/equipmentCatalog';
import {
  D1_STEPS,
  D2_STEPS,
  DEFAULT_WEEKLY_CRITERIA,
  MILESTONE_KEYS,
  MONSTER_CARD_MAX_LEVEL,
  VOID_RUNS,
  VOID_DIFFICULTIES,
  WEEKLY_COLUMNS,
} from '../constants/gameData';
import {
  AUTO_BACKUPS_KEY,
  CLOUD_CONFIG_KEY,
  MAX_AUTO_BACKUPS,
  STORAGE_KEY,
  UI_PREFS_KEY,
  WEEKLY_CRITERIA_KEY,
} from '../constants/storage';
import {
  RUNE_RARITIES,
  RUNE_SET_MAP,
  RUNE_SHAPES,
  RUNE_STAT_CATALOG,
  RUNE_TIERS,
  calculateRunePrimaryValue,
  calculateRuneSecondaryValue,
  getSecondaryUpgradeCount,
  getUnlockedSecondarySlots,
} from '../constants/runeCatalog';
import { getLatestWednesdayResetMs } from './dateReset';

function createEmptySlotsFromKeys(keys) {
  const slots = {};
  for (const key of keys) {
    slots[key] = null;
  }
  return slots;
}

function createEmptyEquipmentSlots() {
  return createEmptySlotsFromKeys(ALL_EQUIPMENT_SLOT_KEYS);
}

function createEmptyVisualSlots() {
  return createEmptySlotsFromKeys(ALL_VISUAL_SLOT_KEYS);
}

function sanitizeEquippedItem(item) {
  if (!item || typeof item !== 'object') return null;
  const name = typeof item.name === 'string' ? item.name.trim() : '';
  if (!name) return null;

  const out = {
    id: typeof item.id === 'string' && item.id ? item.id : `custom_${name.toLowerCase().replace(/\s+/g, '_')}`,
    name,
    tier: typeof item.tier === 'string' ? item.tier : '',
    stats: item.stats && typeof item.stats === 'object' ? { ...item.stats } : {},
  };

  if (typeof item.rarity === 'string' && item.rarity) {
    out.rarity = item.rarity;
  }
  if (typeof item.image === 'string' && item.image) {
    out.image = item.image;
  }
  if (typeof item.setId === 'string' && item.setId) {
    out.setId = item.setId;
  }
  if (Number.isFinite(Number(item.level)) && Number(item.level) > 0) {
    out.level = Math.floor(Number(item.level));
  }
  if (item.fixedProperties) {
    out.fixedProperties = true;
  }
  if (item.isCustom) {
    out.isCustom = true;
  }
  if (item.noProperties) {
    out.noProperties = true;
  }
  if (Number.isFinite(Number(item.enhancement)) && Number(item.enhancement) > 0) {
    out.enhancement = Math.floor(Number(item.enhancement));
  }
  if (Array.isArray(item.properties)) {
    out.properties = item.properties
      .filter((p) => p && typeof p === 'object' && typeof p.key === 'string' && p.key)
      .slice(0, 5)
      .map((p) => ({ key: p.key, value: Math.max(0, Number(p.value) || 0) }));
  }
  if (Array.isArray(item.cards)) {
    out.cards = item.cards.slice(0, 4).map((c) => {
      if (!c || typeof c !== 'object') return null;
      const stats = Array.isArray(c.stats)
        ? c.stats
            .filter((s) => s && typeof s === 'object' && typeof s.key === 'string' && s.key)
            .slice(0, 2)
            .map((s) => ({ key: s.key, value: Math.max(0, Number(s.value) || 0) }))
            .filter((s) => s.value > 0)
        : [];
      const cardName = typeof c.name === 'string' ? c.name.trim() : '';
      const cardId = typeof c.cardId === 'string' ? c.cardId : '';
      if (stats.length === 0 && !cardName && !cardId) return null;
      const cleanCard = {
        name: cardName || 'Carta',
        stats,
      };
      if (cardId) cleanCard.cardId = cardId;
      if (typeof c.origin === 'string' && c.origin.trim()) cleanCard.origin = c.origin.trim();
      if (typeof c.image === 'string' && c.image.trim()) cleanCard.image = c.image.trim();
      if (c.isCustom) cleanCard.isCustom = true;
      return cleanCard;
    });
  }
  if (item.stone && typeof item.stone === 'object') {
    const lvl = Math.max(0, Math.min(18, Math.floor(Number(item.stone.level) || 0)));
    out.stone = {
      level: lvl,
      propertyId: typeof item.stone.propertyId === 'string' ? item.stone.propertyId : '',
    };
  }

  return out;
}

function sanitizeRuneItem(item, slotIndex) {
  if (!item || typeof item !== 'object') return null;
  const shape = RUNE_SHAPES[slotIndex] || RUNE_SHAPES[0];

  if (item.primaryStat && typeof item.primaryStat === 'object') {
    const setId = RUNE_SET_MAP[item.setId] ? item.setId : 'raiva';
    const rarity = RUNE_RARITIES[item.rarity] ? item.rarity : 'lendario';
    const tier = RUNE_TIERS.some((t) => t.id === item.tier) ? item.tier : 'T4';
    const level = Math.max(0, Math.min(10, Math.floor(Number(item.level) || 0)));
    const pKey = shape.primaryStats.includes(item.primaryStat.key)
      ? item.primaryStat.key
      : shape.primaryStats[0];
    const pVal = calculateRunePrimaryValue(pKey, rarity, tier, level);
    let remaining = getSecondaryUpgradeCount(rarity, level);
    const unlocked = getUnlockedSecondarySlots(rarity, level);
    const secondaryStats = [0, 1, 2].map((i) => {
      const sec = item.secondaryStats?.[i];
      const key = sec && RUNE_STAT_CATALOG[sec.key] && sec.key !== pKey ? sec.key : '';
      const upgrades = key && i < unlocked ? Math.max(0, Math.min(remaining, Math.floor(Number(sec.upgrades) || 0))) : 0;
      remaining -= upgrades;
      const value = key ? calculateRuneSecondaryValue(key, tier, upgrades) : 0;
      return { key, upgrades, value };
    });

    const setDef = RUNE_SET_MAP[setId];
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `rune_${shape.key}_${slotIndex}`,
      name:
        typeof item.name === 'string' && item.name.trim()
          ? item.name.trim()
          : `Runa de ${setDef?.name || 'Atributo'} ${tier} (+${level})`,
      shapeKey: shape.key,
      setId,
      rarity,
      tier,
      level,
      primaryStat: { key: pKey, value: pVal },
      secondaryStats,
    };
  }

  return sanitizeEquippedItem(item);
}

export function createEmptyCharacterState() {
  const milestones = {};
  for (const m of MILESTONE_KEYS) {
    milestones[m.key] = false;
  }

  return {
    favorite: false,
    notes: '',
    powerRange: '100k_200k',
    weekly: {
      furnace: false,
      altar: false,
      tower: false,
      voidArmor: false,
      voidAcc: false,
      abyssPath: false,
    },
    epicDungeon: {
      furnace: false,
      altar: false,
      tower: false,
    },
    earrings: {
      dimensionalCores: 0,
      chaosFragments: 0,
      legendaryEarringFrags: 0,
      legendaryPiercingFrags: 0,
    },
    voidSet: {
      weapon: false,
      helm: false,
      upper: false,
      lower: false,
      gloves: false,
      shoes: false,
      cape: false,
    },
    voidAcc: {
      diadema: false,
      mascara: false,
      asas: false,
      facas: false,
      escudos: false,
    },
    voidCalc: {
      armorFull: 0,
      armorHalf: 0,
      accFull: 0,
      accHalf: 0,
    },
    wrathRunes: [false, false, false, false, false],
    runeItems: [null, null, null, null, null],
    equipment: createEmptyEquipmentSlots(),
    visual: createEmptyVisualSlots(),
    pet: null,
    title: null,
    awakening: {
      d1Checks: D1_STEPS.map(() => false),
      d2Checks: D2_STEPS.map(() => false),
      coreProps: {},
    },
    chasePoints: createDefaultChaseAllocations(),
    milestones,
  };
}

export function createDefaultAccountCollections() {
  const heroLevels = {};
  const heroClasses = {};
  const visualChaseSets = {};
  const visualChaseSlotProgress = {};
  for (const c of CHARACTERS) {
    heroLevels[c.id] = 85;
    heroClasses[c.id] = c.classCount || 4;
    visualChaseSets[c.id] = 0;
    visualChaseSlotProgress[c.id] = { '1': 0, '2': 0, '3': 0, '4': 0, awk: 0 };
  }

  return {
    chase: {
      level: 0,
      extraPoints: 0,
    },
    monsterCards: {
      totalLevel: 0,
      stats: {
        attack: 0,
        defense: 0,
        hp: 0,
        specialAttack: 0,
        specialDefense: 0,
        hpRecovery: 0,
        mpRecovery: 0,
        critChance: 0,
        critDamage: 0,
      },
    },
    heroes: {
      levels: heroLevels,
      classes: heroClasses,
      stats: {
        attack: 0,
        defense: 0,
        hp: 0,
        specialAttack: 0,
        specialDefense: 0,
        critChance: 0,
        critDamageReduction: 0,
        critDamage: 0,
      },
    },
    visualChase: {
      collectionLevel: 0,
      completedSets: visualChaseSets,
      slotProgress: visualChaseSlotProgress,
      stats: {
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
      },
    },
  };
}

export function sanitizeVoidSettings(raw) {
  const settings = { mode: ['manual', 'auto'].includes(raw?.mode) ? raw.mode : 'off' };
  settings.convertPieces = raw?.convertPieces === true;
  for (const { id } of VOID_RUNS) {
    const rule = raw?.[id];
    settings[id] = {
      limits: Object.fromEntries(VOID_DIFFICULTIES.map(level => {
        const n = rule?.limits?.[level.id];
        return [level.id, Number.isSafeInteger(n) && n >= 0 ? n : VOID_AT[id][level.id]];
      })),
      selected: Object.fromEntries(CHARACTERS
        .map(c => [c.id, rule?.selected?.[c.id]])
        .filter(([, value]) => VOID_DIFFICULTIES.some(level => level.id === value))),
    };
  }
  return settings;
}

export function createInitialData(nowMs = Date.now()) {
  const characters = {};
  for (const c of CHARACTERS) {
    characters[c.id] = createEmptyCharacterState();
  }
  return recordAttack({
    lastWeeklyResetMs: getLatestWednesdayResetMs(nowMs),
    voidSettings: sanitizeVoidSettings(),
    equipmentPrefs: equipmentPreferences(),
    characterOrder: CHARACTERS.map((c) => c.id),
    characters,
    accountCollections: createDefaultAccountCollections(),
  }, nowMs);
}

export function applyWeeklyResetToData(data, resetTimestampMs, nowMs = resetTimestampMs) {
  const nextCharacters = {};
  for (const c of CHARACTERS) {
    const prev = data.characters[c.id] || createEmptyCharacterState();
    nextCharacters[c.id] = {
      ...prev,
      voidCredits: {},
      weekly: {
        furnace: false,
        altar: false,
        tower: false,
        voidArmor: false,
        voidAcc: false,
        abyssPath: false,
      },
      epicDungeon: {
        furnace: false,
        altar: false,
        tower: false,
      },
    };
  }
  return {
    ...recordAttack(data, nowMs),
    lastWeeklyResetMs: resetTimestampMs,
    characters: nextCharacters,
  };
}

function sanitizeProfile(saved) {
  const equipment = createEmptyEquipmentSlots();
  const visual = createEmptyVisualSlots();
  for (const slotKey of ALL_EQUIPMENT_SLOT_KEYS) {
    equipment[slotKey] = sanitizeEquippedItem(saved.equipment?.[slotKey]);
  }
  for (const slotKey of ALL_VISUAL_SLOT_KEYS) {
    visual[slotKey] = sanitizeEquippedItem(saved.visual?.[slotKey]);
  }

  const runeItems = Array.isArray(saved.runeItems)
    ? [0, 1, 2, 3, 4].map((idx) => sanitizeRuneItem(saved.runeItems[idx], idx))
    : [null, null, null, null, null];

  return { equipment, visual, runeItems, title: sanitizeEquippedItem(saved.title) };
}

export function sanitizeImportedData(raw, nowMs = Date.now()) {
  if (!raw || typeof raw !== 'object') return createInitialData(nowMs);

  const validIds = new Set(CHARACTERS.map((c) => c.id));
  const rawOrder = Array.isArray(raw.characterOrder) ? raw.characterOrder : [];
  const cleanOrder = [];
  for (const id of rawOrder) {
    if (validIds.has(id) && !cleanOrder.includes(id)) {
      cleanOrder.push(id);
    }
  }
  for (const c of CHARACTERS) {
    if (!cleanOrder.includes(c.id)) {
      cleanOrder.push(c.id);
    }
  }

  const characters = {};
  for (const c of CHARACTERS) {
    const base = createEmptyCharacterState();
    const saved = (raw.characters && raw.characters[c.id]) || {};
    const mappedPower = LEGACY_POWER_RANGE_MAP[saved.powerRange] || saved.powerRange;
    const validPower = POWER_RANGES.some((p) => p.id === mappedPower)
      ? mappedPower
      : base.powerRange;

    const voidSet = { ...base.voidSet, ...(saved.voidSet || {}) };
    const rawVoidAcc = saved.voidAcc || {};
    const voidAcc = {
      ...base.voidAcc,
      ...rawVoidAcc,
      diadema: rawVoidAcc.diadema ?? rawVoidAcc.circlet ?? false,
      mascara: rawVoidAcc.mascara ?? rawVoidAcc.mask ?? false,
      asas: rawVoidAcc.asas ?? rawVoidAcc.wings ?? rawVoidAcc.ring ?? false,
      facas: rawVoidAcc.facas ?? rawVoidAcc.knives ?? rawVoidAcc.necklace ?? false,
      escudos: rawVoidAcc.escudos ?? rawVoidAcc.shields ?? rawVoidAcc.anklet ?? false,
    };

    const runes = Array.isArray(saved.wrathRunes)
      ? [0, 1, 2, 3, 4].map((idx) => Boolean(saved.wrathRunes[idx]))
      : [...base.wrathRunes];

    const safeNum = (v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    };

    const rawCoreProps = saved.awakening?.coreProps;
    const coreProps = {};
    if (rawCoreProps && typeof rawCoreProps === 'object') {
      for (const node of ALL_AWAKENING_NODES) {
        if (node.kind !== 'core') continue;
        const entry = rawCoreProps[node.id];
        if (!entry || typeof entry !== 'object') continue;
        const propDef = getCorePropertyDef(node.coreType, entry.statKey);
        if (!propDef) continue;
        coreProps[node.id] = {
          statKey: propDef.key,
          value: clampCoreValue(propDef, entry.value),
        };
      }
    }

    characters[c.id] = {
      favorite: Boolean(saved.favorite),
      notes: typeof saved.notes === 'string' ? saved.notes.slice(0, 2000) : '',
      powerRange: validPower,
      weekly: { ...base.weekly, ...(saved.weekly || {}) },
      epicDungeon: { ...base.epicDungeon, ...(saved.epicDungeon || {}) },
      earrings: {
        dimensionalCores: safeNum(saved.earrings?.dimensionalCores),
        chaosFragments: safeNum(saved.earrings?.chaosFragments),
        legendaryEarringFrags: safeNum(saved.earrings?.legendaryEarringFrags),
        legendaryPiercingFrags: safeNum(saved.earrings?.legendaryPiercingFrags),
      },
      voidSet,
      voidAcc,
      voidCalc: {
        armorFull: safeNum(saved.voidCalc?.armorFull ?? saved.voidCalc?.armorBoxes),
        armorHalf: safeNum(saved.voidCalc?.armorHalf ?? saved.voidCalc?.armorExtra),
        accFull: safeNum(saved.voidCalc?.accFull ?? saved.voidCalc?.accBoxes),
        accHalf: safeNum(saved.voidCalc?.accHalf ?? saved.voidCalc?.accExtra),
      },
      voidCredits: Object.fromEntries(
        ['armorFull', 'armorHalf', 'accFull', 'accHalf'].map(key => [key, safeNum(saved.voidCredits?.[key])])
      ),
      wrathRunes: runes,
      ...sanitizeProfile(saved),
      activeProfileIndex: saved.activeProfileIndex === 1 ? 1 : 0,
      ...(Array.isArray(saved.buildProfiles) && {
        buildProfiles: [0, 1].map(i => {
          const profile = saved.buildProfiles[i];
          return profile && typeof profile === 'object' ? sanitizeProfile(profile) : null;
        }),
      }),
      pet: sanitizeEquippedItem(saved.pet),
      awakening: {
        d1Checks: Array.isArray(saved.awakening?.d1Checks)
          ? D1_STEPS.map((_, i) => Boolean(saved.awakening.d1Checks[i]))
          : D1_STEPS.map(() => false),
        d2Checks: Array.isArray(saved.awakening?.d2Checks)
          ? D2_STEPS.map((_, i) => Boolean(saved.awakening.d2Checks[i]))
          : D2_STEPS.map(() => false),
        coreProps,
      },
      chasePoints: sanitizeChaseAllocations(saved.chasePoints),
      milestones: { ...base.milestones, ...(saved.milestones || {}) },
    };
  }

  const latestReset = getLatestWednesdayResetMs(nowMs);
  const savedReset =
    typeof raw.lastWeeklyResetMs === 'number' && Number.isFinite(raw.lastWeeklyResetMs)
      ? raw.lastWeeklyResetMs
      : latestReset;

  const defaultCollections = createDefaultAccountCollections();
  const rawCol = raw.accountCollections && typeof raw.accountCollections === 'object' ? raw.accountCollections : {};
  const safeFloat = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };
  const safeInt = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  };
  const sanitizeStatBlock = (baseStats, rawStats) => {
    const out = {};
    for (const key of Object.keys(baseStats)) {
      out[key] = safeFloat(rawStats?.[key]);
    }
    return out;
  };

  const heroLevels = { ...defaultCollections.heroes.levels };
  const heroClasses = { ...defaultCollections.heroes.classes };
  const visualChaseSets = { ...defaultCollections.visualChase.completedSets };
  const visualChaseSlotProgress = { ...defaultCollections.visualChase.slotProgress };
  const visualSlotKeys = ['1', '2', '3', '4', 'awk'];

  for (const c of CHARACTERS) {
    if (rawCol.heroes?.levels?.[c.id] !== undefined) {
      heroLevels[c.id] = Math.min(90, Math.max(0, safeInt(rawCol.heroes.levels[c.id])));
    }
    if (rawCol.heroes?.classes?.[c.id] !== undefined) {
      heroClasses[c.id] = Math.min(c.classCount || 4, Math.max(0, safeInt(rawCol.heroes.classes[c.id])));
    }
    if (rawCol.visualChase?.completedSets?.[c.id] !== undefined) {
      visualChaseSets[c.id] = safeInt(rawCol.visualChase.completedSets[c.id]);
    }
    const rawSlots = rawCol.visualChase?.slotProgress?.[c.id];
    if (rawSlots && typeof rawSlots === 'object') {
      const cleanSlots = {};
      for (const sk of visualSlotKeys) {
        cleanSlots[sk] = Math.min(10, safeInt(rawSlots[sk]));
      }
      visualChaseSlotProgress[c.id] = cleanSlots;
    }
  }

  const accountCollections = {
    chase: {
      level: Math.min(999, safeInt(rawCol.chase?.level)),
      extraPoints: Math.min(500, safeInt(rawCol.chase?.extraPoints)),
    },
    monsterCards: {
      totalLevel: Math.min(MONSTER_CARD_MAX_LEVEL, safeInt(rawCol.monsterCards?.totalLevel)),
      stats: sanitizeStatBlock(defaultCollections.monsterCards.stats, rawCol.monsterCards?.stats),
    },
    heroes: {
      levels: heroLevels,
      classes: heroClasses,
      stats: sanitizeStatBlock(defaultCollections.heroes.stats, rawCol.heroes?.stats),
    },
    visualChase: {
      collectionLevel: safeInt(rawCol.visualChase?.collectionLevel),
      completedSets: visualChaseSets,
      slotProgress: visualChaseSlotProgress,
      stats: sanitizeStatBlock(defaultCollections.visualChase.stats, rawCol.visualChase?.stats),
    },
  };

  let result = {
    lastWeeklyResetMs: savedReset,
    attackHistory: sanitizeHistory(raw.attackHistory, nowMs),
    voidSettings: sanitizeVoidSettings(raw.voidSettings),
    equipmentPrefs: equipmentPreferences(raw.equipmentPrefs),
    characterOrder: cleanOrder,
    characters,
    accountCollections,
  };

  if (latestReset > result.lastWeeklyResetMs) {
    result = applyWeeklyResetToData(result, latestReset, nowMs);
  }

  return recordAttack(result, nowMs);
}

export function loadWeeklyCriteria() {
  try {
    const raw = window.localStorage.getItem(WEEKLY_CRITERIA_KEY);
    if (!raw) return { ...DEFAULT_WEEKLY_CRITERIA };
    const parsed = JSON.parse(raw);
    const next = { ...DEFAULT_WEEKLY_CRITERIA };
    for (const col of WEEKLY_COLUMNS) {
      if (typeof parsed?.[col.key] === 'boolean') {
        next[col.key] = parsed[col.key];
      }
    }
    return next;
  } catch {
    return { ...DEFAULT_WEEKLY_CRITERIA };
  }
}

export function loadInitialState() {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) {
      return createInitialData();
    }
    const parsed = JSON.parse(rawStr);
    return sanitizeImportedData(parsed);
  } catch (err) {
    console.warn('Falha ao carregar dados do localStorage, iniciando estado limpo:', err);
    return createInitialData();
  }
}

export const SYNC_DELAYS = [1200, 5000, 15000, 30000, 60000, 300000];

export function loadCloudConfig() {
  try {
    const raw = window.localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) {
      return { apiKey: '', binId: '', autoSync: false, intervalMs: SYNC_DELAYS[0], lastSyncedAt: null };
    }
    const parsed = JSON.parse(raw);
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      binId: typeof parsed.binId === 'string' ? parsed.binId : '',
      autoSync: Boolean(parsed.autoSync),
      intervalMs: SYNC_DELAYS.includes(parsed.intervalMs) ? parsed.intervalMs : SYNC_DELAYS[0],
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return { apiKey: '', binId: '', autoSync: false, intervalMs: SYNC_DELAYS[0], lastSyncedAt: null };
  }
}

export function loadUiPrefs() {
  try {
    const raw = window.localStorage.getItem(UI_PREFS_KEY);
    return readInterface(JSON.parse(raw));
  } catch {
    return readInterface();
  }
}

export function summarizeBackupData(data) {
  let configuredChars = 0;
  let totalWeeklyChecks = 0;
  const chars = data?.characters && typeof data.characters === 'object' ? data.characters : {};
  for (const c of Object.values(chars)) {
    if (!c || typeof c !== 'object') continue;
    const hasEquip =
      c.equipment &&
      Object.values(c.equipment).some((item) => item && typeof item === 'object');
    const hasRunes =
      Array.isArray(c.runeItems) && c.runeItems.some((item) => item && typeof item === 'object');
    const hasAwk =
      Array.isArray(c.awakening?.d1Checks) && c.awakening.d1Checks.some(Boolean);
    if (hasEquip || hasRunes || hasAwk) configuredChars += 1;

    if (c.weekly && typeof c.weekly === 'object') {
      for (const col of WEEKLY_COLUMNS) {
        if (c.weekly[col.key]) totalWeeklyChecks += 1;
      }
    }
  }
  return { configuredChars, totalWeeklyChecks };
}

export function loadAutoBackups() {
  try {
    const raw = window.localStorage.getItem(AUTO_BACKUPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry) => entry && typeof entry === 'object' && entry.id && entry.data)
      .slice(0, MAX_AUTO_BACKUPS);
  } catch {
    return [];
  }
}

export function saveAutoBackup(data, reason = 'Backup automático', existingList = null) {
  if (!data || typeof data !== 'object') return existingList || loadAutoBackups();
  let clonedData;
  try {
    clonedData = JSON.parse(JSON.stringify(data));
  } catch {
    return existingList || loadAutoBackups();
  }

  const entry = {
    id: `bkp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    reason: String(reason || 'Backup automático'),
    summary: summarizeBackupData(clonedData),
    data: clonedData,
  };

  const baseList = Array.isArray(existingList) ? existingList : loadAutoBackups();
  let nextList = [entry, ...baseList].slice(0, MAX_AUTO_BACKUPS);

  // Persiste com degradação graciosa se o localStorage atingir a cota
  while (nextList.length > 0) {
    try {
      window.localStorage.setItem(AUTO_BACKUPS_KEY, JSON.stringify(nextList));
      return nextList;
    } catch {
      nextList = nextList.slice(0, -1);
    }
  }
  return [];
}

export function deleteAutoBackup(backupId, existingList = null) {
  const baseList = Array.isArray(existingList) ? existingList : loadAutoBackups();
  const nextList = baseList.filter((entry) => entry.id !== backupId);
  try {
    window.localStorage.setItem(AUTO_BACKUPS_KEY, JSON.stringify(nextList));
  } catch {
    // ignora
  }
  return nextList;
}

export function clearAutoBackups() {
  try {
    window.localStorage.removeItem(AUTO_BACKUPS_KEY);
  } catch {
    // ignora
  }
  return [];
}
