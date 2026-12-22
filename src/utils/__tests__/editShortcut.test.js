import { expect, it } from 'vitest';
import { createInitialData, sanitizeImportedData, applyWeeklyResetToData } from '../storage';
import { editShortcut } from '../editShortcut';
import { overviewTotals } from '../shareImages';
import { extractShareableBuild } from '../buildShare';

it('preserva notas e favoritos em backups e resets sem expor notas na build', () => {
  const data = createInitialData();
  Object.assign(data.characters.lire, { favorite: true, notes: 'Minha anotação' });
  const imported = sanitizeImportedData(JSON.parse(JSON.stringify(data)));
  const reset = applyWeeklyResetToData(imported, data.lastWeeklyResetMs + 604800000);
  expect(reset.characters.lire.notes).toBe('Minha anotação');
  expect(reset.characters.lire.favorite).toBe(true);
  expect(JSON.stringify(extractShareableBuild(reset.characters.lire))).not.toContain('Minha anotação');
});

it('respeita a edição de textos ao tratar os atalhos', () => {
  expect(editShortcut({ ctrlKey: true, key: 'z' })).toBe('undo');
  expect(editShortcut({ ctrlKey: true, key: 'y' })).toBe('redo');
  expect(editShortcut({ metaKey: true, shiftKey: true, key: 'Z' })).toBe('redo');
  expect(editShortcut({ ctrlKey: true, key: 'z', target: { closest: () => true } })).toBeNull();
  expect(editShortcut({ key: 'z' })).toBeNull();
});

it('calcula AT médio e total inclusive sem personagens', () => {
  expect(overviewTotals([])).toEqual({ total: 0, average: 0 });
  expect(overviewTotals([10, 21].map(totalAttack => ({ stats: { totalAttack } })))).toEqual({ total: 31, average: 16 });
});
