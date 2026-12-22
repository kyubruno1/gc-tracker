import { expect, it } from 'vitest';
import { createInitialData, sanitizeImportedData } from '../storage';
import { optimizeBuild } from '../buildOptimizer';
import { calculateCharacterStats } from '../calculations';
import { equipmentPreferences } from '../../constants/equipmentSystem';

function fixture(crit) {
  const data = createInitialData();
  const charState = data.characters.elesis;
  const weapon = charState.equipment.arma = {
    name: 'Arma do Vazio', id: 'eq_arma_void', rarity: 'ancestral', setId: 'void',
    stats: { attack: 5000 }, properties: [], cards: [], stone: { level: 17 },
  };
  weapon.stats.critChance = crit - calculateCharacterStats(charState, 'MP', data.accountCollections, data.characters).critChance;
  return { character: { id: 'elesis', resourceType: 'MP' }, charState,
    charactersState: data.characters, accountCollections: data.accountCollections, cards: false };
}

it('aceita o último incremento em A e preserva a build antes da confirmação', () => {
  const args = fixture(118);
  const original = structuredClone(args.charState);
  const plan = optimizeBuild(args);
  expect(plan.before.critChance).toBeCloseTo(118);
  expect(plan.after.critChance).toBeCloseTo(121.6);
  const next = plan.applyUpgrade(args.charState);
  expect(next.equipment.arma.stone).toEqual(original.equipment.arma.stone);
  expect(args.charState).toEqual(original);
  expect(next.equipment.arma.properties.map(p => p.key)).toContain('backAttackDmg');
  expect(next.equipment.arma.properties.map(p => p.key)).not.toContain('mpRecovery');
});

it('não ultrapassa o limite em B e permite chegar a 120 exatos', () => {
  expect(optimizeBuild({ ...fixture(118), strict: true }).after.critChance).toBeCloseTo(118);
  expect(optimizeBuild({ ...fixture(116.4), strict: true }).after.critChance).toBeCloseTo(120);
  expect(optimizeBuild({ ...fixture(122), strict: true }).blocked).toBe(true);
});

it('mantém travas, propriedades fixas e o limite em combinações de cartas', () => {
  const args = fixture(118);
  expect(optimizeBuild({ ...args, cards: true, locked: ['arma'] }).changes).toEqual([]);
  const weapon = args.charState.equipment.arma;
  weapon.fixedProperties = true;
  const result = optimizeBuild({ ...args, strict: true, cards: true });
  const next = result.applyUpgrade(args.charState);
  expect(next.equipment.arma.properties).toEqual([]);
  expect(next.equipment.arma.cards).toHaveLength(4);
  expect(result.after.critChance).toBeLessThanOrEqual(120);
  expect(result.after.totalAttack).toBe(calculateCharacterStats(next, 'MP', args.accountCollections, args.charactersState).totalAttack);
});

it('reduz o excesso e prioriza costas mesmo com preferências antigas', () => {
  const args = fixture(120);
  args.charState.equipment.arma.properties.push({ key: 'critChance', value: 3.6 });
  const prefs = equipmentPreferences({ priority: ['mpRecovery', 'backAttackDmg'], critLimit: 180 });
  expect(prefs.priority.indexOf('backAttackDmg')).toBeLessThan(prefs.priority.indexOf('mpRecovery'));
  const plan = optimizeBuild({ ...args, prefs });
  expect(plan.before.critChance).toBeCloseTo(123.6);
  expect(plan.after.critChance).toBeCloseTo(120);
});

it('combina peças e conserva um valor ancestral menor quando evita desperdício', () => {
  const args = fixture(118);
  const weapon = args.charState.equipment.arma;
  weapon.properties = [{ key: 'critChance', value: 2 }];
  args.charState.equipment.luva = { name: 'Luvas', id: 'luva', rarity: 'ancestral', stats: {}, properties: [] };
  const plan = optimizeBuild(args);
  expect(plan.after.critChance).toBe(120);
  expect(plan.applyUpgrade(args.charState).equipment.arma.properties).toContainEqual({ key: 'critChance', value: 2 });
  expect(plan.changes.reduce((sum, change) => sum + change.delta, 0)).toBe(plan.after.totalAttack - plan.before.totalAttack);
});

it('mantém valores ancestrais reais e estima trocas pela qualidade original', () => {
  const args = fixture(120);
  args.charState.equipment.arma.properties = [{ key: 'attack', value: 355 }, { key: 'critChance', value: 1.61 }];
  const plan = optimizeBuild({ ...args, objective: 'realistic' });
  const props = plan.applyUpgrade(args.charState).equipment.arma.properties;
  expect(props.find(p => p.key === 'attack').value).toBe(355);
  expect(props.find(p => p.key === 'backAttackDmg').value).toBe(1.02);
  expect(plan.after.critChance).toBe(120);
});

it('simula conjuntos, pedras e runas preservando travas e a conta original', () => {
  const args = fixture(30);
  const original = structuredClone(args.charState);
  const plan = optimizeBuild({ ...args, locked: ['arma'], strict: true, objective: 'absolute' });
  const next = plan.applyUpgrade(args.charState);
  expect(args.charState).toEqual(original);
  expect(next.equipment.arma).toEqual(original.equipment.arma);
  expect(next.equipment.luva.stone.level).toBeGreaterThanOrEqual(17);
  expect(next.visual.elmo).toBeTruthy();
  const saved = sanitizeImportedData({ characters: { elesis: next } }).characters.elesis;
  expect(calculateCharacterStats(saved, 'MP', args.accountCollections, args.charactersState).totalAttack).toBe(plan.after.totalAttack);
  expect(next.runeItems).toHaveLength(5);
  for (const rune of next.runeItems) {
    expect(rune.secondaryStats.reduce((sum, s) => sum + s.upgrades, 0)).toBe(4);
    expect(new Set([rune.primaryStat, ...rune.secondaryStats].map(s => s.key)).size).toBe(4);
  }
  expect(plan.after.critChance).toBeLessThanOrEqual(120);
  expect(plan.after.totalAttack).toBe(calculateCharacterStats(next, 'MP', args.accountCollections, args.charactersState).totalAttack);
});
