import { describe, expect, it } from 'vitest';
import { calculateCharacterStats } from '../calculations';
import { createInitialData } from '../storage';
import { analyzeCharacterUpgrades } from '../upgradePlanner';

describe('upgradePlanner (ROI de AT)', () => {
  it('ranks upgrades descending by Total Attack delta and applyUpgrade matches predicted nextTotalAttack', () => {
    const initial = createInitialData(Date.UTC(2026, 11, 18, 7, 0, 0));
    const elesis = initial.characters.elesis;

    // Equipa uma Arma do Vazio Ancestral sem pedra e sem cartas + um Elmo não-Vazio
    elesis.equipment.arma = {
      id: 'eq_arma_void',
      name: 'Arma do Vazio',
      rarity: 'ancestral',
      setId: 'void',
      stats: { attack: 5000 },
      properties: [],
      cards: [],
      stone: null,
    };
    elesis.equipment.elmo = {
      id: 'eq_elmo_berkas_lendario',
      name: 'Elmo Dragão de Ferro',
      rarity: 'lendario',
      setId: 'berkas_lendario',
      stats: { defense: 1000 },
      properties: [],
      cards: [],
      stone: { level: 10, propertyId: '' },
    };

    const result = analyzeCharacterUpgrades(
      elesis,
      'MP',
      initial.accountCollections,
      initial.characters
    );

    expect(result.baseTotalAttack).toBeGreaterThan(0);
    expect(result.suggestions.length).toBeGreaterThan(5);

    // Deve conter sugestões das várias categorias
    const categories = new Set(result.suggestions.map((s) => s.category));
    expect(categories.has('stones')).toBe(true);
    expect(categories.has('cards')).toBe(true);
    expect(categories.has('void')).toBe(true);
    expect(categories.has('awakening')).toBe(true);
    expect(categories.has('runes')).toBe(true);
    expect(categories.has('title')).toBe(true);

    // Deve estar estritamente ordenado por deltaTotalAttack decrescente
    for (let i = 1; i < result.suggestions.length; i += 1) {
      expect(result.suggestions[i - 1].deltaTotalAttack).toBeGreaterThanOrEqual(
        result.suggestions[i].deltaTotalAttack
      );
    }

    // Aplicar a sugestão #1 deve bater exatamente com nextTotalAttack previsto
    const top = result.suggestions[0];
    const cloned = JSON.parse(JSON.stringify(elesis));
    const applied = top.applyUpgrade(cloned);
    const recalculated = calculateCharacterStats(
      applied,
      'MP',
      initial.accountCollections,
      initial.characters
    );
    expect(recalculated.totalAttack).toBe(top.nextTotalAttack);
    expect(recalculated.totalAttack - result.baseTotalAttack).toBe(top.deltaTotalAttack);
  });
});
