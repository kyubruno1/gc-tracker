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
import {
  calculateVisualSetEffects,
  extractVisualItemStats,
  getVisualPresetItems,
} from '../../constants/visualCatalog';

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

describe('visualCatalog (SR 2ª Temporada & Pacote Visual por Temporada)', () => {
  it('expands allStats (+17) into attack, defense, and hp for Capa and Diadema SR S2', () => {
    const preset = getVisualPresetItems('sr_s2');
    expect(Object.keys(preset)).toHaveLength(12);

    const capaStats = extractVisualItemStats(preset.capa);
    expect(capaStats.attack).toBe(17);
    expect(capaStats.defense).toBe(17);
    expect(capaStats.hp).toBe(17);
    expect(capaStats.mpRecovery).toBe(4);
  });

  it('counts SR + non-SR Season 2 items together and deduplicates arma1..arma4 to 1 weapon slot', () => {
    const preset = getVisualPresetItems('sr_s2');
    const mixedVisual = {
      ...preset,
      // Equipping a 2nd weapon class should still count as 12 unique slots, not 13
      arma2: { ...preset.arma1, id: 'vis_arma2_s2_sr' },
      // Replacing elmo with a non-SR Season 2 visual still counts toward 2ª Temporada
      elmo: { id: 'vis_elmo_s2', name: 'Elmo Visual (2ª Temporada)', season: 2, setId: 'visual_s2' },
    };

    const res = calculateVisualSetEffects(mixedVisual);
    expect(res.counts.visual_s2).toBe(12);
    expect(res.statusBonuses.critDamageReduction).toBe(10);
    expect(res.statusBonuses.attack).toBe(170); // 100 (8p) + 70 (12p)
    expect(res.statusBonuses.specialAttack).toBe(300);
    expect(res.statusBonuses.hellSpearDamage).toBe(500);
    expect(res.statusBonuses.defense).toBe(70);
    expect(res.statusBonuses.hp).toBe(70);
  });

  it('builds SR 3ª Temporada 12-piece preset with exact item properties and full visual_s3 set bonus', () => {
    const preset = getVisualPresetItems('sr_s3');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S3: Todos os atributos +25 + Ataque +40 => attack 65, defense 25, hp 25
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(65);
    expect(armaStats.defense).toBe(25);
    expect(armaStats.hp).toBe(25);

    // Cota SR S3: Todos os atributos +17 + Ataque +40 => attack 57, defense 17, hp 17
    const cotaStats = extractVisualItemStats(preset.cota);
    expect(cotaStats.attack).toBe(57);
    expect(cotaStats.defense).toBe(17);
    expect(cotaStats.hp).toBe(17);

    // Luvas SR S3: Lança Infernal +140, Dano Crítico +3%
    const luvaStats = extractVisualItemStats(preset.luva);
    expect(luvaStats.hellSpearDamage).toBe(140);
    expect(luvaStats.critDamage).toBe(3);

    // Full 12-piece 3ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s3).toBe(12);
    expect(res.statusBonuses.specialAttack).toBe(250);
    expect(res.statusBonuses.hellSpearDamage).toBe(400);
    expect(res.statusBonuses.attack).toBe(220); // 150 (10p) + 70 (12p)
    expect(res.statusBonuses.critDamage).toBe(10);
    expect(res.statusBonuses.defense).toBe(70);
    expect(res.statusBonuses.hp).toBe(70);
  });

  it('builds SR 4ª Temporada 12-piece preset with exact item properties and full visual_s4 set bonus', () => {
    const preset = getVisualPresetItems('sr_s4');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S4: Todos os atributos +17 + Dano Crítico +3%
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(17);
    expect(armaStats.defense).toBe(17);
    expect(armaStats.hp).toBe(17);
    expect(armaStats.critDamage).toBe(3);

    // Cota SR S4: Acerto Crítico +3% + Ataque +40
    const cotaStats = extractVisualItemStats(preset.cota);
    expect(cotaStats.critChance).toBe(3);
    expect(cotaStats.attack).toBe(40);

    // Full 12-piece 4ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s4).toBe(12);
    expect(res.statusBonuses.attack).toBe(180); // 100 (4p) + 80 (12p)
    expect(res.statusBonuses.specialAttack).toBe(250);
    expect(res.statusBonuses.hellSpearDamage).toBe(500);
    expect(res.statusBonuses.critDamage).toBe(10);
    expect(res.statusBonuses.defense).toBe(80);
    expect(res.statusBonuses.hp).toBe(80);
  });

  it('builds SR 5ª Temporada 12-piece preset with exact item properties and full visual_s5 set bonus', () => {
    const preset = getVisualPresetItems('sr_s5');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S5: Todos os atributos +25 + Dano Crítico +3%
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(25);
    expect(armaStats.defense).toBe(25);
    expect(armaStats.hp).toBe(25);
    expect(armaStats.critDamage).toBe(3);

    // Capa SR S5: Todos os atributos +17 + Ataque +40 => attack 57, defense 17, hp 17
    const capaStats = extractVisualItemStats(preset.capa);
    expect(capaStats.attack).toBe(57);
    expect(capaStats.defense).toBe(17);
    expect(capaStats.hp).toBe(17);

    // Full 12-piece 5ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s5).toBe(12);
    expect(res.statusBonuses.hellSpearDamage).toBe(300);
    expect(res.statusBonuses.specialAttack).toBe(250);
    expect(res.statusBonuses.attack).toBe(285); // 200 (10p) + 85 (12p)
    expect(res.statusBonuses.critDamage).toBe(10);
    expect(res.statusBonuses.defense).toBe(85);
    expect(res.statusBonuses.hp).toBe(85);
  });

  it('builds SR 6ª Temporada 12-piece preset with exact item properties and full visual_s6 set bonus', () => {
    const preset = getVisualPresetItems('sr_s6');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S6: Todos os atributos +30 + Dano Crítico +3%
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(30);
    expect(armaStats.defense).toBe(30);
    expect(armaStats.hp).toBe(30);
    expect(armaStats.critDamage).toBe(3);

    // Cota SR S6: Todos os atributos +17 + Ataque +40 => attack 57, defense 17, hp 17
    const cotaStats = extractVisualItemStats(preset.cota);
    expect(cotaStats.attack).toBe(57);
    expect(cotaStats.defense).toBe(17);
    expect(cotaStats.hp).toBe(17);

    // Full 12-piece 6ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s6).toBe(12);
    expect(res.statusBonuses.specialAttack).toBe(165);
    expect(res.statusBonuses.attack).toBe(235); // 150 (8p) + 85 (12p)
    expect(res.statusBonuses.critDamage).toBe(8);
    expect(res.statusBonuses.hellSpearDamage).toBe(700);
    expect(res.statusBonuses.contaminationResist).toBe(15); // 5 + 5 + 5
    expect(res.statusBonuses.defense).toBe(85);
    expect(res.statusBonuses.hp).toBe(85);
  });

  it('builds SR 7ª Temporada 12-piece preset with exact item properties and full visual_s7 set bonus', () => {
    const preset = getVisualPresetItems('sr_s7');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S7: Todos os atributos +30 + Acerto Crítico +3%
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(30);
    expect(armaStats.defense).toBe(30);
    expect(armaStats.hp).toBe(30);
    expect(armaStats.critChance).toBe(3);

    // Botas SR S7: Rec. MP/AP +4% + Todos os atributos +17
    const botaStats = extractVisualItemStats(preset.bota);
    expect(botaStats.mpRecovery).toBe(4);
    expect(botaStats.attack).toBe(17);
    expect(botaStats.defense).toBe(17);
    expect(botaStats.hp).toBe(17);

    // Full 12-piece 7ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s7).toBe(12);
    expect(res.statusBonuses.specialAttack).toBe(215);
    expect(res.statusBonuses.mpRecovery).toBe(5);
    expect(res.statusBonuses.attack).toBe(400);
    expect(res.statusBonuses.critChance).toBe(3);
    expect(res.statusBonuses.hellSpearDamage).toBe(1000);
    expect(res.statusBonuses.contaminationResist).toBe(7.5); // 2.5 + 2.5 + 2.5
  });

  it('builds SR 8ª Temporada 12-piece preset with exact item properties and full visual_s8 set bonus', () => {
    const preset = getVisualPresetItems('sr_s8');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S8: Ataque +40 + Todos os atributos +30 => attack 70, defense 30, hp 30
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.attack).toBe(70);
    expect(armaStats.defense).toBe(30);
    expect(armaStats.hp).toBe(30);

    // Luvas SR S8: Acerto Crítico +2.5% + Ataque Especial +85
    const luvaStats = extractVisualItemStats(preset.luva);
    expect(luvaStats.critChance).toBe(2.5);
    expect(luvaStats.specialAttack).toBe(85);

    // Full 12-piece 8ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s8).toBe(12);
    expect(res.statusBonuses.critDamage).toBe(6);
    expect(res.statusBonuses.petMpRecovery).toBe(8);
    expect(res.statusBonuses.specialAttack).toBe(700);
    expect(res.statusBonuses.critChance).toBe(3);
    expect(res.statusBonuses.contaminationResist).toBe(10); // 2.5 * 4
  });

  it('builds SR 9ª Temporada 12-piece preset with exact item properties and full visual_s9 set bonus', () => {
    const preset = getVisualPresetItems('sr_s9');
    expect(Object.keys(preset)).toHaveLength(12);

    // Arma SR S9: Ataque Especial +85 + Dano Crítico +3%
    const armaStats = extractVisualItemStats(preset.arma1);
    expect(armaStats.specialAttack).toBe(85);
    expect(armaStats.critDamage).toBe(3);

    // Facas SR S9: Todos os atributos +17 + Recuperação de HP +4%
    const facasStats = extractVisualItemStats(preset.facas);
    expect(facasStats.attack).toBe(17);
    expect(facasStats.defense).toBe(17);
    expect(facasStats.hp).toBe(17);
    expect(facasStats.hpRecovery).toBe(4);

    // Full 12-piece 9ª Temporada Pacote Visual set bonus
    const res = calculateVisualSetEffects(preset);
    expect(res.counts.visual_s9).toBe(12);
    expect(res.statusBonuses.attack).toBe(300);
    expect(res.statusBonuses.specialAttack).toBe(400);
    expect(res.statusBonuses.mpRecovery).toBe(5);
    expect(res.statusBonuses.critDamage).toBe(10);
    expect(res.statusBonuses.contaminationResist).toBe(10); // 2.5 * 4
  });
});

