import { expect, it } from 'vitest';
import { createInitialData, sanitizeImportedData, applyWeeklyResetToData } from '../storage';
import { applyVoidCredits, convertVoidPieces, setBulkVoidDifficulty, voidDifficulty } from '../voidFragments';
import { calculateCharacterStats } from '../calculations';

function mark(data, changes) {
  const prev = data.characters.elesis;
  const next = applyVoidCredits(data, 'elesis', { ...prev, weekly: { ...prev.weekly, ...changes } });
  data.characters.elesis = next;
  return next.voidCalc;
}

const both = { voidArmor: true, voidAcc: true };

it.each([['easy', 4], ['2f', 8], ['3f', 10]])('converte apenas a recompensa de %s e permite desfazer após recarregar', (level, total) => {
  const data = createInitialData();
  expect(data.voidSettings.convertPieces).toBe(false);
  data.voidSettings.mode = 'manual';
  data.voidSettings.convertPieces = true;
  data.voidSettings.acc.selected.elesis = level;
  data.characters.elesis.voidCalc.accHalf = 5;
  expect(mark(data, both)).toMatchObject({ accFull: total, accHalf: 5 });
  const saved = sanitizeImportedData(data);
  expect(saved.voidSettings.convertPieces).toBe(true);
  saved.voidSettings.convertPieces = false;
  expect(mark(saved, { voidAcc: false })).toMatchObject({ accFull: 0, accHalf: 5 });
});

it('converte pares do saldo manualmente sem perder a sobra ou misturar categorias', () => {
  const data = createInitialData();
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = '3f';
  data.characters.elesis.voidCalc = { armorFull: 3, armorHalf: 5, accFull: 1, accHalf: 8 };
  mark(data, both);
  const converted = convertVoidPieces(data.characters.elesis, 'armor');
  expect(converted.voidCalc).toEqual({ armorFull: 15, armorHalf: 1, accFull: 1, accHalf: 8 });
  expect(convertVoidPieces(converted, 'armor')).toBe(converted);
  data.characters.elesis = converted;
  expect(mark(data, { voidArmor: false })).toMatchObject({ armorFull: 5, armorHalf: 1 });
});

it('recupera limites vazios sem substituir os personalizados', () => {
  const data = createInitialData();
  data.voidSettings.mode = 'auto';
  data.voidSettings.armor.limits = { easy: null, '2f': null, '3f': null };
  data.voidSettings.acc.limits = { easy: null, '2f': 530000 };
  expect(voidDifficulty(data.voidSettings, 'armor', 'elesis', 550000).id).toBe('3f');
  const { voidSettings } = sanitizeImportedData(data);
  expect(voidSettings.armor.limits).toEqual({ easy: 200000, '2f': 350000, '3f': 550000 });
  expect(voidSettings.acc.limits).toEqual({ easy: 200000, '2f': 530000, '3f': 800000 });
});

it('mantém inteiros e pedaços ao abrir um save na semana seguinte', () => {
  const now = Date.UTC(2026, 11, 10, 12);
  const data = createInitialData(now);
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = '2f';
  data.voidSettings.acc.selected.elesis = '3f';
  mark(data, both);
  const restored = sanitizeImportedData(data, now + 7 * 86400000);
  const char = restored.characters.elesis;
  expect(char.weekly).toMatchObject({ voidArmor: false, voidAcc: false });
  expect(char.voidCredits).toEqual({});
  expect(char.voidCalc).toEqual({ armorFull: 4, armorHalf: 8, accFull: 4, accHalf: 12 });
});

it('aplica a dificuldade a todos, permite separar categorias e preserva a seleção anterior', () => {
  const data = createInitialData();
  data.voidSettings.mode = 'manual';
  const both3f = setBulkVoidDifficulty(data.voidSettings, 'both', '3f');
  const split = setBulkVoidDifficulty(both3f, 'acc', '2f');
  const easy = setBulkVoidDifficulty(split, 'armor', 'easy');
  const cleared = setBulkVoidDifficulty(easy, 'armor', '');
  for (const id of data.characterOrder) {
    expect(both3f.acc.selected[id]).toBe('3f');
    expect(split.armor.selected[id]).toBe('3f');
    expect(easy.armor.selected[id]).toBe('easy');
    expect(cleared.acc.selected[id]).toBe('2f');
    expect(cleared.armor.selected[id]).toBeUndefined();
  }
  expect(data.voidSettings.armor.selected).toEqual({});
  expect(cleared.armor.limits).toEqual(data.voidSettings.armor.limits);
});

it.each([
  [199999, undefined, undefined],
  [200000, 'easy', 'easy'],
  [349999, 'easy', 'easy'],
  [350000, '2f', 'easy'],
  [550000, '3f', '2f'],
  [700000, '3f', '2f'],
  [799999, '3f', '2f'],
  [800000, '3f', '3f'],
])('define as duas dificuldades para %i de AT', (at, armor, acc) => {
  const settings = createInitialData().voidSettings;
  settings.mode = 'auto';
  expect(voidDifficulty(settings, 'armor', 'elesis', at)?.id).toBe(armor);
  expect(voidDifficulty(settings, 'acc', 'elesis', at)?.id).toBe(acc);
});

it('cada marcação afeta somente sua categoria', () => {
  const data = createInitialData();
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = 'easy';
  data.voidSettings.acc.selected.elesis = '2f';
  expect(mark(data, { voidAcc: true })).toEqual({ armorFull: 0, armorHalf: 0, accFull: 4, accHalf: 8 });
  expect(mark(data, { voidArmor: true })).toEqual({ armorFull: 2, armorHalf: 4, accFull: 4, accHalf: 8 });
  expect(mark(data, { voidAcc: false })).toEqual({ armorFull: 2, armorHalf: 4, accFull: 0, accHalf: 0 });
});

it('preserva saldos antigos e não credita marcações anteriores à ativação', () => {
  const data = sanitizeImportedData({ characters: { elesis: { voidCalc: { armorFull: 9 } } } });
  expect(data.voidSettings.mode).toBe('off');
  mark(data, both);
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = 'easy';
  expect(mark(data, { voidArmor: false }).armorFull).toBe(9);
});

it('credita só o Void escolhido e desfaz o valor original após salvar e trocar de modo', () => {
  const data = createInitialData();
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = 'easy';
  data.characters.elesis.voidCalc.armorFull = 8;
  mark(data, both);
  expect(mark(data, both)).toEqual({ armorFull: 10, armorHalf: 4, accFull: 0, accHalf: 0 });
  const restored = sanitizeImportedData(JSON.parse(JSON.stringify(data)));
  expect(restored.voidSettings.armor.selected.elesis).toBe('easy');
  restored.voidSettings.mode = 'off';
  expect(mark(restored, { voidArmor: false })).toMatchObject({ armorFull: 8, armorHalf: 0 });
});

it.each([['easy', 2, 4], ['2f', 4, 8], ['3f', 4, 12]])('conta duas idas %s e mantém o saldo entre semanas', (difficulty, full, half) => {
  const data = createInitialData();
  data.voidSettings.mode = 'manual';
  data.voidSettings.armor.selected.elesis = difficulty;
  data.voidSettings.acc.selected.elesis = '3f';
  expect(mark(data, both)).toMatchObject({ armorFull: full, armorHalf: half, accFull: 4, accHalf: 12 });
  const reset = applyWeeklyResetToData(data, Date.now());
  expect(reset.characters.elesis.voidCalc.armorFull).toBe(full);
  expect(mark(reset, both)).toMatchObject({ armorFull: 2 * full, accFull: 8 });
  expect(mark(reset, { voidAcc: false })).toMatchObject({ armorFull: 2 * full, accFull: 4 });
});

it('usa o AT da build equipada em vez da faixa manual', () => {
  const data = createInitialData();
  const char = data.characters.elesis;
  char.equipment.arma = { name: 'Teste', stats: { attack: 50000 } };
  const stats = calculateCharacterStats(char, 'MP', data.accountCollections, data.characters);
  const at = stats.totalAttack;
  data.voidSettings.mode = 'auto';
  expect(at).toBeGreaterThan(0);
  data.voidSettings.armor.limits = { easy: 1, '2f': at, '3f': at + 1 };
  data.voidSettings.acc.limits = { easy: at + 1 };
  expect(mark(data, both)).toEqual({ armorFull: 4, armorHalf: 8, accFull: 0, accHalf: 0 });
});
