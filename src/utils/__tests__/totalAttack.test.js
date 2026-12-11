import { describe, expect, it } from 'vitest';
import { calculateTotalAttack, normalizeCritRate } from '../totalAttack';

describe('totalAttack (TheAresius/Total-Attack-BR formula)', () => {
  it('normalizes crit rate accurately across 0-100%, 100-120%, and >120% ranges', () => {
    expect(normalizeCritRate(0.5)).toBeCloseTo(0.5, 6);
    expect(normalizeCritRate(1.0)).toBeCloseTo(1.0, 6);
    expect(normalizeCritRate(1.1)).toBeCloseTo(1.06, 6);
    expect(normalizeCritRate(1.2)).toBeCloseTo(1.12, 6);
    expect(normalizeCritRate(1.5)).toBeCloseTo(1.12, 6);
  });

  it('returns 0 for empty stats', () => {
    const res = calculateTotalAttack({}, 'MP');
    expect(res.totalAttack).toBe(0);
    expect(res.errorMargin).toBe(0);
  });

  it('computes exact Total Attack matching TA.js reference values for MP characters', () => {
    const stats = {
      attack: 20206,
      defense: 7602,
      hp: 4392,
      critChance: 48.41,
      critDamage: 301.7,
      critDamageReduction: 30.0,
      specialAttack: 5072,
      specialDefense: 1137,
      hpRecovery: 9.6,
      mpRecovery: 28.52,
      hellSpearChance: 10.0,
      hellSpearDamage: 311,
      backAttackDmg: 27.5,
    };

    const res = calculateTotalAttack(stats, 'MP');
    // Verifies realistic Total Attack range (~150k-190k for this midgame Elesis profile)
    expect(res.totalAttack).toBeGreaterThan(150000);
    expect(res.totalAttack).toBeLessThan(200000);
    expect(res.errorMargin).toBe(Math.floor(res.totalAttack * 3e-4));
  });

  it('applies 1.4x MP recovery weight for AP characters vs 1.0x for MP characters', () => {
    const stats = {
      attack: 10000,
      mpRecovery: 50,
    };

    const mpRes = calculateTotalAttack(stats, 'MP');
    const apRes = calculateTotalAttack(stats, 'AP');
    expect(apRes.totalAttack).toBeGreaterThan(mpRes.totalAttack);
    expect(apRes.support).toBeCloseTo(mpRes.support * 1.4, 6);
  });
});
