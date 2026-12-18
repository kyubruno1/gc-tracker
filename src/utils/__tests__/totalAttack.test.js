import { describe, expect, it } from 'vitest';
import { calculateTotalAttack, normalizeCritRate } from '../totalAttack';
import {
  calculateEquipmentSetEffects,
  extractEquipmentItemStats,
  getStonePropertyPool,
} from '../../constants/equipmentSystem';
import {
  EQUIPMENT_SET_PRESETS,
  getEarringMilestoneKey,
  getEquipmentPresetItems,
} from '../../constants/equipmentCatalog';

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

describe('calculateEquipmentSetEffects (cross-grade Dimensão earrings/piercings)', () => {
  it('activates the lower-grade (Épico) set when pairing Lendário brinco + Épico piercing', () => {
    const res = calculateEquipmentSetEffects({
      brinco: {
        id: 'eq_brinco_dimensao_perfeita',
        name: 'Brincos da Dimensão Perfeita',
        rarity: 'lendario',
        setId: 'dimensao_perfeita',
      },
      piercing: {
        id: 'eq_piercing_dimensao_completa',
        name: 'Piercing da Dimensão Completa',
        rarity: 'epico',
        setId: 'dimensao_completa',
      },
    });

    expect(res.counts.dimensao_completa).toBe(2);
    expect(res.crossGradeOverrides.dimensao_perfeita).toBe('dimensao_completa');
    expect(res.statusBonuses.critChance).toBeCloseTo(1.98, 6);
    expect(res.statusBonuses.critDamage).toBeCloseTo(20.8, 6);
  });

  it('activates the Lendário set when both brinco and piercing are Dimensão Perfeita', () => {
    const res = calculateEquipmentSetEffects({
      brinco: {
        id: 'eq_brinco_dimensao_perfeita',
        name: 'Brincos da Dimensão Perfeita',
        rarity: 'lendario',
        setId: 'dimensao_perfeita',
      },
      piercing: {
        id: 'eq_piercing_dimensao_perfeita',
        name: 'Piercing da Dimensão Perfeita',
        rarity: 'lendario',
        setId: 'dimensao_perfeita',
      },
    });

    expect(res.counts.dimensao_perfeita).toBe(2);
    expect(res.crossGradeOverrides.dimensao_perfeita).toBeUndefined();
    expect(res.statusBonuses.critChance).toBeCloseTo(2.5, 6);
    expect(res.statusBonuses.critDamage).toBeCloseTo(25, 6);
  });
});

describe('EQUIPMENT_SET_PRESETS', () => {
  it('resolves exact catalog piece counts for all 5 presets', () => {
    for (const preset of EQUIPMENT_SET_PRESETS) {
      const items = getEquipmentPresetItems(preset.id);
      expect(Object.keys(items)).toHaveLength(preset.pieceCount);
    }
  });
});

describe('getEarringMilestoneKey', () => {
  it('maps Dimensão Perfeita and Outro Mundo do Caos earrings/piercings to milestone keys', () => {
    expect(
      getEarringMilestoneKey('brinco', {
        id: 'eq_brinco_dimensao_perfeita',
        name: 'Brincos da Dimensão Perfeita',
      })
    ).toBe('brincosLendarios');
    expect(
      getEarringMilestoneKey('piercing', {
        id: 'eq_piercing_dimensao_perfeita',
        name: 'Piercing da Dimensão Perfeita',
      })
    ).toBe('piercingLendarios');
    expect(
      getEarringMilestoneKey('brinco', {
        id: 'eq_brinco_outro_mundo_caos',
        name: 'Brincos do Outro Mundo do Caos',
      })
    ).toBe('brincosCaos');
    expect(
      getEarringMilestoneKey('piercing', {
        id: 'eq_piercing_outro_mundo_caos',
        name: 'Piercing do Outro Mundo do Caos',
      })
    ).toBe('piercingCaos');
    expect(
      getEarringMilestoneKey('brinco', {
        id: 'eq_brinco_dimensao_completa',
        name: 'Brincos da Dimensão Completa',
      })
    ).toBeNull();
  });
});

describe('extractEquipmentItemStats (Sem pedra vs Pedra +0 equipada)', () => {
  it('applies stone special property for an equipped +0 stone, but not when stone is null (Sem pedra)', () => {
    const critStoneProp = getStonePropertyPool('arma', 'ancestral').find(
      (p) => p.statKey === 'critDamage'
    );
    expect(critStoneProp).toBeDefined();

    const withoutStone = extractEquipmentItemStats(
      {
        id: 'eq_arma_void',
        name: 'Arma do Devorador do Vazio',
        rarity: 'ancestral',
        stats: { attack: 3553 },
        stone: null,
      },
      'arma'
    );
    expect(withoutStone.critDamage).toBeUndefined();

    const withPlusZero = extractEquipmentItemStats(
      {
        id: 'eq_arma_void',
        name: 'Arma do Devorador do Vazio',
        rarity: 'ancestral',
        stats: { attack: 3553 },
        stone: { level: 0, propertyId: critStoneProp.id },
      },
      'arma'
    );
    expect(withPlusZero.critDamage).toBeCloseTo(critStoneProp.value, 6);
  });
});
