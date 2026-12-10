import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../constants/characters';
import { D1_STEPS, D2_STEPS, DEFAULT_WEEKLY_CRITERIA } from '../../constants/gameData';
import {
  calculateAwakeningWeeksRemaining,
  computeAccountSummary,
  formatAccountSummaryText,
  isWeeklyCompleteForChar,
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
});
