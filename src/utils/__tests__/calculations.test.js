import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../constants/characters';
import { D1_STEPS, D2_STEPS, DEFAULT_WEEKLY_CRITERIA } from '../../constants/gameData';
import {
  calculateAwakeningWeeksRemaining,
  calculateCharacterStats,
  computeAccountSummary,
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
    expect(stats.attack).toBe(10000);
    expect(stats.defense).toBe(2000);
    expect(stats.critChance).toBe(5.5);
    expect(stats.specialAttack).toBe(1000);
    expect(stats.hp).toBe(500);
    expect(stats.totalAttack).toBeGreaterThan(20000);
    expect(stats.errorMargin).toBe(Math.floor(stats.totalAttack * 3e-4));

    const autoPower = resolveCharacterPower(elesis, 'MP');
    expect(autoPower.isAuto).toBe(true);
    expect(autoPower.totalAttack).toBe(stats.totalAttack);

    const manualPower = resolveCharacterPower(initial.characters.lire, 'MP');
    expect(manualPower.isAuto).toBe(false);
    expect(manualPower.powerK).toBe(100);

    // Global account collection bonuses apply to every character's stats
    initial.accountCollections.monsterCards.stats.attack = 1240;
    initial.accountCollections.heroes.stats.critDamage = 52.5;
    initial.accountCollections.visualChase.stats.attack = 50;
    const withCollections = calculateCharacterStats(
      initial.characters.lire,
      'MP',
      initial.accountCollections
    );
    expect(withCollections.attack).toBe(1290);
    expect(withCollections.critDamage).toBe(52.5);
    expect(withCollections.totalAttack).toBeGreaterThan(0);
  });
});
