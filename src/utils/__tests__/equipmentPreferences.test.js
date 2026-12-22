import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EQUIPMENT_PREFS, applyBisProperties, equipmentPreferences, getPerfectPropertyVariant,
} from '../../constants/equipmentSystem';
import { createInitialData, sanitizeImportedData } from '../storage';
import { analyzeCharacterUpgrades } from '../upgradePlanner';
import { calculateCharacterStats } from '../calculations';

describe('Preferências de equipamentos', () => {
  it('usa os padrões em saves antigos e normaliza valores inválidos', () => {
    expect(sanitizeImportedData({}).equipmentPrefs).toEqual(DEFAULT_EQUIPMENT_PREFS);
    expect(equipmentPreferences({
      priority: ['invalid', 'critDamage', 'critDamage'], roll: 'invalid', critLimit: -1, bisColor: '#zzz',
    })).toEqual(DEFAULT_EQUIPMENT_PREFS);
  });

  it('salva a prioridade e usa a mesma combinação na aplicação e na estrela', () => {
    const prefs = equipmentPreferences({
      priority: ['defense', 'backAttackDmg', 'mpRecovery'], roll: 'mid',
      critLimit: 95.5, bisColor: '#aabbcc', completeColor: '#010203',
    });
    const data = sanitizeImportedData({ equipmentPrefs: prefs });
    expect(data.equipmentPrefs).toEqual(prefs);
    const { arma } = applyBisProperties({ arma: { rarity: 'epico' } }, prefs);
    expect(arma.properties.map(p => p.key)).toEqual(['defense', 'mpRecovery', 'critDamage']);
    expect(getPerfectPropertyVariant(arma, 'arma', prefs)).toBe('bis');
    expect(getPerfectPropertyVariant(arma, 'arma')).toBeNull();
  });

  it.each([['min', 361, 16.08, 0.51], ['mid', 461, 24.04, 1.51], ['max', 560, 32, 2.5]])(
    'aplica %s com precisão por atributo e limite de acessório', (roll, attack, critDamage, backAttackDmg) => {
      const { asas } = applyBisProperties({ asas: { rarity: 'ancestral' } }, equipmentPreferences({ roll }));
      expect(Object.fromEntries(asas.properties.map(p => [p.key, p.value]))).toMatchObject({
        attack, critDamage, backAttackDmg,
      });
    }
  );

  it('o limite muda as sugestões de crítico sem alterar o AT calculado', () => {
    const { characters, accountCollections } = createInitialData();
    const char = characters.elesis;
    char.equipment.arma = { name: 'Teste', rarity: 'epico', stats: { critChance: 25 } };
    const stats = calculateCharacterStats(char, 'MP', accountCollections, characters);
    const plan = limit => analyzeCharacterUpgrades(char, 'MP', accountCollections, characters, limit);
    const capped = plan(stats.critChance);
    const uncapped = plan(stats.critChance + 1);
    expect(capped.baseTotalAttack).toBe(uncapped.baseTotalAttack);
    const keys = result => result.suggestions.find(s => s.id === 'props_arma')
      .applyUpgrade(structuredClone(char)).equipment.arma.properties.map(p => p.key);
    expect(keys(capped)).not.toContain('critChance');
    expect(keys(uncapped)).toContain('critChance');
    for (const suggestion of capped.suggestions.filter(s => s.category === 'cards')) {
      const next = suggestion.applyUpgrade(structuredClone(char));
      expect(calculateCharacterStats(next, 'MP', accountCollections, characters).critChance).toBeLessThanOrEqual(stats.critChance);
    }
  });
});
