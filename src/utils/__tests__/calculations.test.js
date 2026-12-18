import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../constants/characters';
import {
  EQUIPMENT_SLOT_TO_VOID_PIECE,
  isVoidEquipmentItem,
} from '../../constants/equipmentCatalog';
import {
  calculateEquipmentSetEffects,
  extractEquipmentItemStats,
  getFortificationStatBonus,
} from '../../constants/equipmentSystem';
import { calculateChaseBonuses } from '../../constants/chaseCatalog';
import {
  calculateHeroCollectionBonuses,
} from '../../constants/heroCollectionCatalog';
import {
  MONSTER_CARDS_BY_ID,
  MONSTER_CARDS_CATALOG,
  isCardCompatibleWithSlot,
} from '../../constants/monsterCardsCatalog';
import { TITLES_BY_ID, TITLES_CATALOG } from '../../constants/titlesCatalog';
import { D1_STEPS, D2_STEPS, DEFAULT_WEEKLY_CRITERIA } from '../../constants/gameData';
import {
  calculateDarkStonesCost,
  calculateRunePrimaryValue,
  calculateRuneSecondaryValue,
  calculateRuneSetEffects,
  extractRuneStats,
  getSecondaryUnlockLevel,
  getUnlockedSecondarySlots,
} from '../../constants/runeCatalog';
import {
  CHARACTER_BASE_STATS_LV90,
  calculateAwakeningBonuses,
  calculateAwakeningWeeksRemaining,
  calculateCharacterStats,
  calculateCharacterStatsBreakdown,
  calculateHeroEffectBonuses,
  calculateMonsterCardBonuses,
  calculateVisualChaseBonuses,
  computeAccountSummary,
  countAccountAwakeningProgress,
  formatAccountSummaryText,
  isWeeklyCompleteForChar,
  resolveCharacterPower,
} from '../calculations';
import { createInitialData } from '../storage';

describe('calculations utilities', () => {
  it('calculates awakening weeks remaining respecting 100 pts/week gain and 200 pts bank cap', () => {
    expect(calculateAwakeningWeeksRemaining(D1_STEPS, D1_STEPS.map(() => true))).toBe(0);
    // D1 total cost = 730 pts; greedy purchase order with 100/wk & 200 cap
    expect(calculateAwakeningWeeksRemaining(D1_STEPS, D1_STEPS.map(() => false))).toBe(8);
    expect(calculateAwakeningWeeksRemaining(D2_STEPS, D2_STEPS.map(() => false))).toBe(6);
  });

  it('evaluates weekly completion based on active criteria', () => {
    const weekly = {
      furnace: false,
      altar: false,
      tower: true,
      voidArmor: true,
      voidAcc: true,
      abyssPath: false,
    };
    expect(isWeeklyCompleteForChar(weekly, DEFAULT_WEEKLY_CRITERIA)).toBe(true);
    expect(isWeeklyCompleteForChar({ ...weekly, tower: false }, DEFAULT_WEEKLY_CRITERIA)).toBe(false);
    // When no criterion is selected, falls back to requiring all 6 columns
    expect(isWeeklyCompleteForChar(weekly, {})).toBe(false);
  });

  it('computes account summary and formats text with pt-BR thousand separators', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 10, 12, 0, 0));
    initial.characters.elesis.favorite = true;
    initial.characters.elesis.powerRange = '1500k_1600k';
    initial.characters.elesis.voidCalc = { armorFull: 39, armorHalf: 2, accFull: 0, accHalf: 0 };
    initial.characters.elesis.earrings.dimensionalCores = 1000015;
    initial.characters.elesis.weekly.tower = true;
    initial.characters.elesis.weekly.voidArmor = true;
    initial.characters.elesis.weekly.voidAcc = true;

    const summary = computeAccountSummary(CHARACTERS, initial.characters, DEFAULT_WEEKLY_CRITERIA);
    expect(summary.favoritesCount).toBe(1);
    expect(summary.chars1000kPlus).toBe(1);
    expect(summary.chars1500kPlus).toBe(1);
    expect(summary.totalVoidBoxes).toBe(1);
    expect(summary.voidReadyChars).toBe(1);
    expect(summary.weeklyCompletedChars).toBe(1);
    expect(summary.totalDimCores).toBe(1000015);

    const text = formatAccountSummaryText(summary, CHARACTERS.length);
    expect(text).toContain('1.000.015 Núcleos Dim.');
    expect(text).toContain('1 caixa');
  });

  it('aggregates character equipment, visual, pet, and active rune stats', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 10, 12, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.equipment.elmo = { id: 'e1', name: 'Elmo Void', stats: { attack: 10000, defense: 2000 } };
    elesis.visual.elmo = { id: 'v1', name: 'Visual SR', stats: { critChance: 5.5 } };
    elesis.pet = { id: 'p1', name: 'Sirius', stats: { specialAttack: 1000 } };
    elesis.wrathRunes[0] = true;
    elesis.runeItems[0] = { id: 'r1', name: 'Runa da Raiva', stats: { hp: 500 } };

    const stats = calculateCharacterStats(elesis, 'MP');
    expect(stats.equippedCount).toBe(4);
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 10000);
    expect(stats.defense).toBe(CHARACTER_BASE_STATS_LV90.defense + 2000);
    expect(stats.critChance).toBe(CHARACTER_BASE_STATS_LV90.critChance + 5.5);
    expect(stats.specialAttack).toBe(1000);
    expect(stats.hp).toBe(CHARACTER_BASE_STATS_LV90.hp + 500);
    expect(stats.hellSpearChance).toBe(CHARACTER_BASE_STATS_LV90.hellSpearChance);
    expect(stats.totalAttack).toBeGreaterThan(20000);
    expect(stats.errorMargin).toBe(Math.floor(stats.totalAttack * 3e-4));

    const autoPower = resolveCharacterPower(elesis, 'MP');
    expect(autoPower.isAuto).toBe(true);
    expect(autoPower.totalAttack).toBe(stats.totalAttack);

    const manualPower = resolveCharacterPower(initial.characters.lire, 'MP');
    expect(manualPower.isAuto).toBe(false);
    expect(manualPower.powerK).toBe(100);

    // Global account collection bonuses apply to every character's stats
    // Nv. 50 gives 1 full Tier 1 cycle (+45 attack, +0.60% critDamage, etc.)
    // Default 25 heroes unlocked give full Hero Collection (+1140 attack, +52.5% critDamage, etc.)
    // Default 25 heroes at Lv.85 also unlock Efeito de Nv. 85 (+10% critDamage, +5% critChance, +100 HP)
    initial.accountCollections.monsterCards.totalLevel = 50;
    initial.accountCollections.visualChase.slotProgress.elesis.awk = 1; // +50 attack
    const withCollections = calculateCharacterStats(
      initial.characters.lire,
      'MP',
      initial.accountCollections,
      initial.characters
    );
    expect(withCollections.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 45 + 1140 + 50);
    expect(withCollections.critDamage).toBe(63.1);
    expect(withCollections.totalAttack).toBeGreaterThan(0);
  });

  it('calculates exact Monster Card collection bonuses across Tier 1 (5-1000) and Tier 2 (1005-2500)', () => {
    expect(calculateMonsterCardBonuses(0)).toEqual({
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
    });

    // End of Tier 1 (Nv. 1000 = 20 cycles)
    expect(calculateMonsterCardBonuses(1000)).toEqual({
      defense: 400,
      attack: 900,
      hp: 400,
      specialAttack: 1000,
      mpRecovery: 4,
      specialDefense: 400,
      critChance: 2,
      hpRecovery: 4,
      critDamage: 12,
      chasePoints: 20,
    });

    // First Tier 2 step (Nv. 1005 adds Defesa +40)
    expect(calculateMonsterCardBonuses(1005).defense).toBe(440);

    // Max level (Nv. 2500 = 20 Tier 1 cycles + 30 Tier 2 cycles)
    const maxBonuses = calculateMonsterCardBonuses(2500);
    expect(maxBonuses).toEqual({
      defense: 1600,
      attack: 3450,
      hp: 1600,
      specialAttack: 3100,
      mpRecovery: 16,
      specialDefense: 1600,
      critChance: 8,
      hpRecovery: 16,
      critDamage: 42,
      chasePoints: 50,
    });

    // Clamps above max level 2500
    expect(calculateMonsterCardBonuses(9999)).toEqual(maxBonuses);
  });

  it('calculates Visual Chase bonuses automatically for all 25 characters in catalog', () => {
    const bonuses = calculateVisualChaseBonuses({
      elesis: { '1': 1, '2': 0, '3': 1, '4': 1, awk: 1 },
      lire: { '1': 1, '2': 1, '3': 0, '4': 1, awk: 1 },
      arme: { '1': 1, '2': 0, '3': 1, '4': 1, awk: 1 },
      lass: { '1': 1, '2': 0, '3': 0, '4': 0, awk: 1 },
      ryan: { '1': 1, '2': 1, '3': 0, '4': 1, awk: 0 },
      ronan: { '1': 0, '2': 1, '3': 0, '4': 1, awk: 1 },
      ereb: { '1': 1, '2': 1, awk: 1 },
    });
    expect(bonuses.critDamage).toBe(1.5); // Elesis 1 + Lire awk + Ronan awk
    expect(bonuses.attack).toBe(150); // Elesis awk + Lass awk + Ryan 1
    expect(bonuses.defense).toBe(30); // Lire 2
    expect(bonuses.specialAttack).toBe(120); // Elesis 4 + Arme awk + Ereb awk
    expect(bonuses.gpBonus).toBe(1.0); // Elesis 3 + Ronan 4
    expect(bonuses.expBonus).toBe(1.0); // Lire 1 + Ereb 1
    expect(bonuses.hp).toBe(30); // Arme 3
    expect(bonuses.hellSpearDamage).toBe(100); // Lire 4 + Arme 1
    expect(bonuses.critDamageReduction).toBe(0.8); // Arme 4
    expect(bonuses.hpRecovery).toBe(4.0); // Lass 1 + Ronan 2
    expect(bonuses.mpRecovery).toBe(1.0); // Ryan 2 + Ereb 2
    expect(bonuses.critChance).toBe(0.3); // Ryan 4
  });

  it('calculates Awakening main skill attacks and Support Core bonuses into character stats', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 10, 12, 0, 0));
    const lass = initial.characters.lass;
    // Activate D1 up to Skill 3 (d1_0..d1_8) + D2 Skill 1 (d2_0)
    for (let i = 0; i <= 8; i += 1) lass.awakening.d1Checks[i] = true;
    lass.awakening.d2Checks[0] = true;
    lass.awakening.coreProps = {
      d1_1: { statKey: 'specialAttack', value: 499 },
      d1_2: { statKey: 'critDamage', value: 22.24 },
      d1_3: { statKey: 'allSkillDmg', value: 2.24 },
      d1_5: { statKey: 'attack', value: 304 },
      d1_6: { statKey: 'critDamage', value: 20.2 },
      d1_7: { statKey: 'mp4Dmg', value: 4.78 },
    };

    const awk = calculateAwakeningBonuses(lass.awakening);
    // Main cores: D1 S1(50) + S2(100) + S3(150) + D2 L1(50) = 350, plus support core attack 304 = 654
    expect(awk.mainCores).toHaveLength(4);
    expect(awk.supportCores).toHaveLength(6);
    expect(awk.stats.attack).toBe(654);
    expect(awk.stats.specialAttack).toBe(499);
    expect(awk.stats.critDamage).toBe(42.44);
    expect(awk.stats.allSkillDmg).toBe(2.24);
    expect(awk.stats.mp4Dmg).toBe(4.78);

    const stats = calculateCharacterStats(lass, 'MP');
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 654);
    expect(stats.critDamage).toBe(42.44);
    expect(stats.totalAttack).toBeGreaterThan(0);
  });

  it('counts D1 and D2 characters from either tree nodes or milestones and applies Hero Effect bonuses', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 10, 12, 0, 0));
    // Set all hero levels to 0 so we isolate D1/D2 effects
    for (const c of CHARACTERS) {
      initial.accountCollections.heroes.levels[c.id] = 0;
    }

    // 5 chars with D1 (3 via tree node, 2 via milestone) and 3 chars with D2
    initial.characters.elesis.awakening.d1Checks[0] = true;
    initial.characters.lire.awakening.d1Checks[0] = true;
    initial.characters.arme.awakening.d1Checks[0] = true;
    initial.characters.lass.milestones.despertar1 = true;
    initial.characters.ryan.milestones.despertar1 = true;

    initial.characters.elesis.awakening.d2Checks[0] = true;
    initial.characters.lire.milestones.despertar2 = true;
    initial.characters.arme.awakening.d2Checks[0] = true;

    const counts = countAccountAwakeningProgress(initial.characters);
    expect(counts).toEqual({ awakeningCount: 5, liberationCount: 3 });

    const heroEffects = calculateHeroEffectBonuses(initial.accountCollections, initial.characters);
    // D1 (5 chars): hp +1000, critDamage +10%, critChance +3%
    // D2 (3 chars): awakeningSkillDmg +1.5%, specialAttack +200
    expect(heroEffects).toEqual({
      hp: 1000,
      specialAttack: 200,
      critChance: 3,
      critDamage: 10,
      expBonus: 0,
      awakeningSkillDmg: 1.5,
    });
  });

  it('aggregates shared Title slot, Visual traje/arma1 slots, ignores disabled arma2-4, and extended status attributes', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 10, 12, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.title = {
      id: 'title_apocalipse',
      name: 'Apocalipse do Mundo',
      stats: {
        attack: 1200,
        bossDmg: 10,
        bossDmgReduction: 5,
        hpDrain: 45,
        mpDrain: 30,
        petMpRecovery: 12,
        moveSpeed: 8,
        counterMpCostReduction: 15,
      },
    };
    elesis.visual.traje = { id: 'vis_traje', name: 'Traje SR', stats: { attack: 850, critChance: 2.2 } };
    elesis.visual.arma1 = { id: 'vis_arma1', name: 'Espada Visual 1ª', stats: { attack: 500 } };
    elesis.visual.arma4 = { id: 'vis_arma4', name: 'Sabres Visual 4ª', stats: { specialAttack: 300 } };

    const stats = calculateCharacterStats(elesis, 'MP');
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 2550);
    expect(stats.specialAttack).toBe(0);
    expect(stats.critChance).toBeCloseTo(CHARACTER_BASE_STATS_LV90.critChance + 2.2);
    expect(stats.bossDmg).toBe(10);
    expect(stats.bossDmgReduction).toBe(5);
    expect(stats.hpDrain).toBe(45);
    expect(stats.mpDrain).toBe(30);
    expect(stats.petMpRecovery).toBe(12);
    expect(stats.moveSpeed).toBe(8);
    expect(stats.counterMpCostReduction).toBe(15);
    expect(stats.equippedCount).toBe(3);
    expect(stats.totalAttack).toBeGreaterThan(0);
  });

  it('detects Void equipment items and maps all 12 Void armor/accessory slots to voidSet/voidAcc', () => {
    expect(isVoidEquipmentItem({ id: 'eq_elmo_void', name: 'Elmo do Vazio (Void)' })).toBe(true);
    expect(isVoidEquipmentItem({ id: 'custom_1', name: 'Asas do Vazio' })).toBe(true);
    expect(isVoidEquipmentItem({ id: 'custom_2', name: 'Arma Void +17' })).toBe(true);
    expect(isVoidEquipmentItem({ id: 'eq_elmo_berkas', name: 'Elmo de Berkas' })).toBe(false);
    expect(isVoidEquipmentItem(null)).toBe(false);

    expect(Object.keys(EQUIPMENT_SLOT_TO_VOID_PIECE)).toHaveLength(12);
    expect(EQUIPMENT_SLOT_TO_VOID_PIECE.arma).toEqual({ group: 'voidSet', key: 'weapon' });
    expect(EQUIPMENT_SLOT_TO_VOID_PIECE.elmo).toEqual({ group: 'voidSet', key: 'helm' });
    expect(EQUIPMENT_SLOT_TO_VOID_PIECE.diadema).toEqual({ group: 'voidAcc', key: 'diadema' });
    expect(EQUIPMENT_SLOT_TO_VOID_PIECE.escudos).toEqual({ group: 'voidAcc', key: 'escudos' });
  });

  it('unlocks rune secondary slots by rarity and +3/+6/+9 enhancement milestones', () => {
    expect(getUnlockedSecondarySlots('comum', 0)).toBe(0);
    expect(getUnlockedSecondarySlots('comum', 2)).toBe(0);
    expect(getUnlockedSecondarySlots('comum', 3)).toBe(1);
    expect(getUnlockedSecondarySlots('comum', 6)).toBe(2);
    expect(getUnlockedSecondarySlots('comum', 9)).toBe(3);

    expect(getUnlockedSecondarySlots('raro', 0)).toBe(1);
    expect(getUnlockedSecondarySlots('raro', 3)).toBe(2);
    expect(getUnlockedSecondarySlots('raro', 6)).toBe(3);

    expect(getUnlockedSecondarySlots('epico', 0)).toBe(2);
    expect(getUnlockedSecondarySlots('epico', 3)).toBe(3);

    expect(getUnlockedSecondarySlots('lendario', 0)).toBe(3);
    expect(getSecondaryUnlockLevel('comum', 0)).toBe(3);
    expect(getSecondaryUnlockLevel('comum', 1)).toBe(6);
    expect(getSecondaryUnlockLevel('comum', 2)).toBe(9);
    expect(getSecondaryUnlockLevel('epico', 2)).toBe(3);
  });

  it('matches exact TheAresius/Runes-BR primary, secondary (+0/+1/+2), Dark Stones, and set effect formulas', () => {
    // Exact values from user's in-game screenshot (T4 Lendário +10):
    expect(calculateRunePrimaryValue('attack', 'lendario', 'T4', 10)).toBe(1484);
    expect(calculateRuneSecondaryValue('specialAttack', 'T4', 1)).toBe(374);
    expect(calculateRuneSecondaryValue('critDamage', 'T4', 1)).toBe(12.14);
    expect(calculateRuneSecondaryValue('hellSpearDamage', 'T4', 2)).toBe(171);

    // Dark stones cost checks
    expect(calculateDarkStonesCost('T1', 0, 1)).toBe(10);
    expect(calculateDarkStonesCost('T4', 0, 10)).toBe(12082);
    expect(calculateDarkStonesCost('T5', 9, 10)).toBe(6333);

    const initial = createInitialData(Date.UTC(2026, 11, 11, 12, 0, 0));
    const lire = initial.characters.lire;
    lire.runeItems = [
      {
        id: 'r0',
        shapeKey: 'circulo',
        setId: 'destruicao',
        rarity: 'lendario',
        tier: 'T4',
        level: 10,
        primaryStat: { key: 'attack' },
        secondaryStats: [
          { key: 'specialAttack', upgrades: 1 },
          { key: 'critDamage', upgrades: 1 },
          { key: 'hellSpearDamage', upgrades: 2 },
        ],
      },
      {
        id: 'r1',
        shapeKey: 'escudo',
        setId: 'destruicao',
        rarity: 'raro',
        tier: 'T4',
        level: 0, // Raro Nv.0: only 1 secondary slot unlocked!
        primaryStat: { key: 'defense' },
        secondaryStats: [
          { key: 'attack', upgrades: 0 },
          { key: 'critChance', upgrades: 0 }, // locked at +0, must NOT count
          { key: 'critDamage', upgrades: 0 }, // locked at +0, must NOT count
        ],
      },
      {
        id: 'r2',
        shapeKey: 'losango',
        setId: 'destruicao',
        rarity: 'epico',
        tier: 'T4',
        level: 3,
        primaryStat: { key: 'mpRecovery' },
        secondaryStats: [],
      },
      {
        id: 'r3',
        shapeKey: 'pentagono',
        setId: 'raiva',
        rarity: 'lendario',
        tier: 'T5',
        level: 10,
        primaryStat: { key: 'critDamage' },
        secondaryStats: [],
      },
      {
        id: 'r4',
        shapeKey: 'hexagono',
        setId: 'raiva',
        rarity: 'lendario',
        tier: 'T4',
        level: 9,
        primaryStat: { key: 'contaminationResist' },
        secondaryStats: [],
      },
    ];

    // Check locked secondary slot exclusion on Raro Nv.0:
    // defense T4 Raro +0 = floor(1225 * 0.54 * 1.0) = 661; attack sec T4 +0 = floor(554 * 0.66 * 1.0) = 365
    const r1Stats = extractRuneStats(lire.runeItems[1]);
    expect(r1Stats).toEqual({ defense: 661, attack: 365 });

    // Check simultaneous sets: 1x Destruição (3/3 -> +18.8% critDamage) + 1x Raiva (2/2 -> in-game only)
    const setEffects = calculateRuneSetEffects(lire.runeItems);
    expect(setEffects.activeSets).toHaveLength(2);
    expect(setEffects.statusBonuses).toEqual({ critDamage: 18.8 });

    // Check 2x Raiva stacking (4 Raiva runes)
    const doubleRaiva = calculateRuneSetEffects([
      { setId: 'raiva' },
      { setId: 'raiva' },
      { setId: 'raiva' },
      { setId: 'raiva' },
      null,
    ]);
    expect(doubleRaiva.activeSets[0].stacks).toBe(2);
    expect(doubleRaiva.statusBonuses).toEqual({});

    // Check full calculateCharacterStats integration
    const stats = calculateCharacterStats(lire, 'MP');
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 1484 + 365);
    expect(stats.defense).toBe(CHARACTER_BASE_STATS_LV90.defense + 661);
    expect(stats.specialAttack).toBe(374);
    expect(stats.hellSpearDamage).toBe(171);
    expect(stats.critChance).toBe(CHARACTER_BASE_STATS_LV90.critChance); // locked secondary slot on r1 excluded
    expect(stats.critDamage).toBeCloseTo(12.14 + 50.05 + 18.8, 2);
    expect(stats.equippedCount).toBe(5);
    expect(stats.totalAttack).toBeGreaterThan(0);
  });

  it('calculates equipment rarity caps, cards, KOG fortification stones (+17/+18), and set effects', () => {
    // KOG tableUID=510 exact stone bonus values & clamping
    expect(getFortificationStatBonus('arma', 18, 'lendario')).toEqual({
      statKey: 'attack',
      statLabel: 'Ataque',
      level: 17,
      value: 1580,
    });
    expect(getFortificationStatBonus('arma', 18, 'ancestral')).toEqual({
      statKey: 'attack',
      statLabel: 'Ataque',
      level: 18,
      value: 1717,
    });
    expect(getFortificationStatBonus('elmo', 17, 'ancestral').value).toBe(433);
    expect(getFortificationStatBonus('luva', 18, 'ancestral').value).toBe(736);

    // Raro item caps: max 1 card, max 2 properties, stone max +17 (no +18 bonus)
    const raroHelm = {
      id: 'helm_raro',
      name: 'Elmo Raro',
      rarity: 'raro',
      stats: { defense: 500 },
      properties: [
        { key: 'attack', value: 100 },
        { key: 'critChance', value: 2 },
        { key: 'critDamage', value: 20 }, // 3rd property ignored for Raro
      ],
      cards: [
        { name: 'Carta 1', stats: [{ key: 'attack', value: 550 }] },
        { name: 'Carta 2', stats: [{ key: 'attack', value: 550 }] }, // 2nd card ignored for Raro
      ],
      stone: { level: 18, propertyId: '' }, // clamped to +17 -> defense +433
    };
    const raroStats = extractEquipmentItemStats(raroHelm, 'elmo');
    expect(raroStats.defense).toBe(500 + 433);
    expect(raroStats.attack).toBe(100 + 550);
    expect(raroStats.critChance).toBe(2);
    expect(raroStats.critDamage).toBeUndefined();

    // Ancestral +18 Void Weapon: 5 properties + 4 cards + +1717 atk + +3% critDamage (+18) + +10% critDamage stone prop
    const initial = createInitialData(Date.UTC(2026, 11, 16, 12, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.equipment.arma = {
      id: 'eq_arma_void',
      name: 'Espada do Vazio',
      rarity: 'ancestral',
      setId: 'void',
      stats: { attack: 5000 },
      properties: [
        { key: 'attack', value: 866 },
        { key: 'specialAttack', value: 1326 },
        { key: 'critChance', value: 4.5 },
        { key: 'critDamage', value: 30.0 },
        { key: 'mpRecovery', value: 18.0 },
      ],
      cards: [
        { name: 'A Divindade Uno', stats: [{ key: 'critDamage', value: 36.25 }] },
        { name: 'A Divindade Uno', stats: [{ key: 'critDamage', value: 36.25 }] },
        { name: 'A Divindade Uno', stats: [{ key: 'critDamage', value: 36.25 }] },
        { name: 'A Divindade Uno', stats: [{ key: 'critDamage', value: 36.25 }] },
      ],
      stone: { level: 18, propertyId: 'anc_arma_cd_10' },
    };
    elesis.equipment.elmo = {
      id: 'eq_elmo_void',
      name: 'Elmo do Vazio',
      rarity: 'ancestral',
      setId: 'void',
      stats: { defense: 2000 },
    };

    // 2 Void pieces activate Desafiante do Vazio (2): mpRecovery +17.40%
    const setEffects = calculateEquipmentSetEffects(elesis.equipment);
    expect(setEffects.counts.void).toBe(2);
    expect(setEffects.statusBonuses).toEqual({ mpRecovery: 17.4 });

    const charStats = calculateCharacterStats(elesis, 'MP');
    expect(charStats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 5000 + 866 + 1717);
    expect(charStats.specialAttack).toBe(1326);
    expect(charStats.critChance).toBeCloseTo(CHARACTER_BASE_STATS_LV90.critChance + 4.5, 2);
    // 30 (prop) + 145 (4x Uno cards) + 3 (+18 Ancestral) + 10 (stone prop) = 188
    expect(charStats.critDamage).toBeCloseTo(188.0, 2);
    // 18 (prop) + 17.4 (2pc Void set) = 35.4
    expect(charStats.mpRecovery).toBeCloseTo(35.4, 2);
    expect(charStats.totalAttack).toBeGreaterThan(0);
  });

  it('loads the full Monster Cards catalog with slot compatibility, stats, and Taint Resistance', () => {
    expect(MONSTER_CARDS_CATALOG).toHaveLength(820);

    const cardsWithStats = MONSTER_CARDS_CATALOG.filter((c) => c.stats.length > 0);
    const cardsWithImages = MONSTER_CARDS_CATALOG.filter((c) => Boolean(c.image));
    const taintCards = MONSTER_CARDS_CATALOG.filter((c) =>
      c.stats.some((s) => s.key === 'contaminationResist')
    );
    expect(cardsWithStats).toHaveLength(820);
    expect(cardsWithImages).toHaveLength(820);
    expect(taintCards.length).toBeGreaterThanOrEqual(200);

    // Corrupted Saint Gaian (#586): Weapon/Gloves Crit Damage +31.50% + Taint Resistance +0.47%
    const gaian = MONSTER_CARDS_BY_ID['586'];
    expect(gaian).toBeDefined();
    expect(gaian.name).toBe('A Divindade Corrompida Gaian');
    expect(gaian.slotGroup).toBe('arma_luva');
    expect(gaian.image).toBe('sbta168005.webp');
    expect(isCardCompatibleWithSlot(gaian, 'arma')).toBe(true);
    expect(isCardCompatibleWithSlot(gaian, 'luva')).toBe(true);
    expect(isCardCompatibleWithSlot(gaian, 'elmo')).toBe(false);
    expect(gaian.stats).toEqual([
      { key: 'critDamage', value: 31.5 },
      { key: 'contaminationResist', value: 0.47 },
    ]);
  });

  it('calculates exact Vermécia Hero Collection bonuses matching full in-game totals', () => {
    const fullClasses = Object.fromEntries(CHARACTERS.map((c) => [c.id, c.classCount]));
    expect(calculateHeroCollectionBonuses(fullClasses)).toEqual({
      attack: 1140,
      defense: 500,
      hp: 660,
      specialAttack: 820,
      specialDefense: 360,
      critChance: 20,
      critDamageReduction: 30,
      critDamage: 52.5,
      backAttackDmg: 37.5,
    });

    // Partial unlock: Elesis 2 classes (attack +50, hp +50) + Lass 1 class (critChance +1%, critDamage +2.5%)
    expect(calculateHeroCollectionBonuses({ elesis: 2, lass: 1 })).toEqual({
      attack: 50,
      defense: 0,
      hp: 50,
      specialAttack: 0,
      specialDefense: 0,
      critChance: 1,
      critDamageReduction: 0,
      critDamage: 2.5,
      backAttackDmg: 0,
    });
  });

  it('calculates Chaser Level (Ponto Chase) bonuses and integrates them into character stats', () => {
    // Exact 506-point build from user screenshot (C-Lv. 408 + 98 bonus points)
    const chaseAlloc = {
      attack: 6, // +60
      allSkillDmg: 100, // +20%
      polarize: 50, // +7.5%
      bossDmg: 50, // +12.5%
      mpCostReduction: 100, // +20%
      generalCD: 100, // +20%
      expBonus: 100, // +100%
    };
    const chase = calculateChaseBonuses(chaseAlloc);
    expect(chase.spentPoints).toBe(506);
    expect(chase.stats).toEqual({
      attack: 60,
      allSkillDmg: 20,
      polarize: 7.5,
      bossDmg: 12.5,
      mpCostReduction: 20,
      generalCD: 20,
      expBonus: 100,
    });

    const initial = createInitialData(Date.UTC(2026, 11, 17, 6, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.chasePoints = chaseAlloc;

    const stats = calculateCharacterStats(elesis, 'MP');
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 60);
    expect(stats.allSkillDmg).toBe(20);
    expect(stats.polarize).toBe(7.5);
    expect(stats.bossDmg).toBe(12.5);
    expect(stats.mpCostReduction).toBe(20);
    expect(stats.generalCD).toBe(20);
    expect(stats.expBonus).toBe(100);
    expect(stats.totalAttack).toBeGreaterThan(0);
  });

  it('loads all 175 official titles with images and integrates equipped title stats', () => {
    expect(TITLES_CATALOG).toHaveLength(175);
    const apocalipse = TITLES_BY_ID.title_134;
    expect(apocalipse).toBeDefined();
    expect(apocalipse.name).toBe('(Verdadeiro) Apocalipse do Mundo');
    expect(apocalipse.rarity).toBe('ancestral');
    expect(apocalipse.image).toBe('title_134.webp');
    expect(apocalipse.stats).toEqual({
      attack: 200,
      defense: 260,
      hp: 260,
      critChance: 1.0,
      critDamage: 10.0,
      mpRecovery: 5.5,
      contaminationResist: 5.0,
    });

    const initial = createInitialData(Date.UTC(2026, 11, 17, 7, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.title = apocalipse;

    const stats = calculateCharacterStats(elesis, 'MP');
    expect(stats.attack).toBe(CHARACTER_BASE_STATS_LV90.attack + 200);
    expect(stats.defense).toBe(CHARACTER_BASE_STATS_LV90.defense + 260);
    expect(stats.hp).toBe(CHARACTER_BASE_STATS_LV90.hp + 260);
    expect(stats.critChance).toBe(CHARACTER_BASE_STATS_LV90.critChance + 1);
    expect(stats.critDamage).toBe(10);
    expect(stats.mpRecovery).toBe(5.5);
    expect(stats.contaminationResist).toBe(5);
    expect(stats.totalAttack).toBeGreaterThan(0);
  });

  it('applies official universal Lv. 90 base stats to unequipped characters while keeping manual powerRange fallback', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 18, 5, 0, 0));
    const naked = calculateCharacterStats(initial.characters.ai, 'MP');
    expect(naked.attack).toBe(9800);
    expect(naked.defense).toBe(6200);
    expect(naked.hp).toBe(1700);
    expect(naked.critChance).toBe(3);
    expect(naked.hellSpearChance).toBe(10);
    expect(naked.critDamage).toBe(0);
    expect(naked.specialAttack).toBe(0);
    expect(naked.contaminationResist).toBe(0);
    expect(naked.hasConfiguredStats).toBe(false);
    expect(naked.totalAttack).toBeGreaterThan(0);

    const resolved = resolveCharacterPower(initial.characters.ai, 'MP');
    expect(resolved.isAuto).toBe(false);
  });

  it('computes accurate per-source stat breakdown (Raio-X) that sums exactly to total stats', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 18, 6, 0, 0));
    const elesis = initial.characters.elesis;
    elesis.equipment.arma = { id: 'eq_arma_void', name: 'Arma Void', rarity: 'ancestral', stats: { attack: 3000 } };
    elesis.visual.cota = { id: 'vis_cota_s3_sr', name: 'Cota Visual SR', stats: { attack: 40 } };
    elesis.pet = { id: 'pet_std', name: 'Mascote', stats: { attack: 26, defense: 28, hp: 28 } };
    elesis.title = { id: 't1', name: 'Título', stats: { attack: 200 } };
    elesis.chasePoints.attack = 6; // +60
    initial.accountCollections.monsterCards.totalLevel = 50; // +45

    const { stats, sources, sourceDetails } = calculateCharacterStatsBreakdown(
      elesis,
      'MP',
      initial.accountCollections,
      initial.characters
    );

    expect(sources.base.attack).toBe(9800);
    expect(sources.equipment.attack).toBe(3000);
    expect(sources.visual.attack).toBe(40);
    expect(sources.pet.attack).toBe(26);
    expect(sources.title.attack).toBe(200);
    expect(sources.chase.attack).toBe(60);
    expect(sources.collections.attack).toBe(45 + 1140);

    expect(sourceDetails.equipment.attack).toEqual([
      { label: 'Arma: Arma Void', value: 3000 },
    ]);
    expect(sourceDetails.collections.attack).toEqual(
      expect.arrayContaining([
        { label: 'Cartas de Monstro (Nv. 50)', value: 45 },
        { label: 'Heróis de Vermécia (Classes)', value: 1140 },
      ])
    );

    const sumAttack = Object.values(sources).reduce((acc, s) => acc + (s.attack || 0), 0);
    expect(sumAttack).toBe(stats.attack);
  });
});
