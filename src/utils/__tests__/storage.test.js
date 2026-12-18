import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../constants/characters';
import { D1_STEPS, D2_STEPS } from '../../constants/gameData';
import { MAX_AUTO_BACKUPS, ONE_WEEK_MS } from '../../constants/storage';
import { getLatestWednesdayResetMs } from '../dateReset';
import {
  applyWeeklyResetToData,
  createInitialData,
  deleteAutoBackup,
  loadAutoBackups,
  sanitizeImportedData,
  saveAutoBackup,
  summarizeBackupData,
} from '../storage';

describe('storage utilities', () => {
  it('initializes all 25 characters with clean default state', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const data = createInitialData(now);
    expect(data.characterOrder).toHaveLength(CHARACTERS.length);
    expect(Object.keys(data.characters)).toHaveLength(CHARACTERS.length);
    expect(data.characters.decane.awakening.d1Checks).toHaveLength(D1_STEPS.length);
    expect(data.characters.decane.awakening.d2Checks).toHaveLength(D2_STEPS.length);
  });

  it('sanitizes legacy power ranges, legacy voidAcc keys, negative numbers, and invalid order entries', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const latestReset = getLatestWednesdayResetMs(now);

    const raw = {
      lastWeeklyResetMs: latestReset,
      characterOrder: ['lire', 'invalid_char', 'lire', 'elesis'],
      characters: {
        elesis: {
          favorite: true,
          powerRange: 'over_1_5m',
          voidAcc: { circlet: true, wings: true },
          earrings: { dimensionalCores: -50, chaosFragments: 42.9 },
          voidCalc: { armorBoxes: 12, armorExtra: 5 },
          wrathRunes: [1, 0, true],
        },
      },
    };

    const sanitized = sanitizeImportedData(raw, now);
    expect(sanitized.characterOrder[0]).toBe('lire');
    expect(sanitized.characterOrder[1]).toBe('elesis');
    expect(sanitized.characterOrder).toHaveLength(CHARACTERS.length);
    expect(sanitized.characterOrder).not.toContain('invalid_char');

    const elesis = sanitized.characters.elesis;
    expect(elesis.powerRange).toBe('1500k_1600k');
    expect(elesis.voidAcc.diadema).toBe(true);
    expect(elesis.voidAcc.asas).toBe(true);
    expect(elesis.earrings.dimensionalCores).toBe(0);
    expect(elesis.earrings.chaosFragments).toBe(42);
    expect(elesis.voidCalc.armorFull).toBe(12);
    expect(elesis.voidCalc.armorHalf).toBe(5);
    expect(elesis.wrathRunes).toEqual([true, false, true, false, false]);
  });

  it('automatically applies weekly reset when imported data is from a previous week', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const latestReset = getLatestWednesdayResetMs(now);
    const oldData = createInitialData(now - ONE_WEEK_MS);
    oldData.characters.elesis.weekly.tower = true;
    oldData.characters.elesis.epicDungeon.tower = true;
    oldData.characters.elesis.milestones.arma17 = true;

    const sanitized = sanitizeImportedData(oldData, now);
    expect(sanitized.lastWeeklyResetMs).toBe(latestReset);
    expect(sanitized.characters.elesis.weekly.tower).toBe(false);
    expect(sanitized.characters.elesis.epicDungeon.tower).toBe(false);
    // Non-weekly progress must be preserved
    expect(sanitized.characters.elesis.milestones.arma17).toBe(true);
  });

  it('applyWeeklyResetToData clears weekly & epicDungeon flags while keeping other progress', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const data = createInitialData(now);
    data.characters.arme.weekly.voidArmor = true;
    data.characters.arme.voidSet.weapon = true;

    const reset = applyWeeklyResetToData(data, now + ONE_WEEK_MS);
    expect(reset.characters.arme.weekly.voidArmor).toBe(false);
    expect(reset.characters.arme.voidSet.weapon).toBe(true);
  });

  it('sanitizes equipment, visual, pet, and runeItems cleanly', () => {
    const now = Date.UTC(2026, 11, 10, 12, 0, 0);
    const sanitized = sanitizeImportedData(
      {
        lastWeeklyResetMs: getLatestWednesdayResetMs(now),
        characters: {
          elesis: {
            equipment: {
              elmo: { id: 'eq_elmo_void', name: 'Elmo do Vazio', tier: 'Endgame', stats: { attack: 500 } },
              cota: { name: '   ' }, // invalid empty name -> null
            },
            visual: {
              asas: { name: 'Asas SR' },
            },
            pet: { id: 'pet_sirius', name: 'Sirius' },
            runeItems: [{ id: 'r1', name: 'Runa da Raiva' }],
          },
        },
      },
      now
    );

    const elesis = sanitized.characters.elesis;
    expect(elesis.equipment.elmo?.name).toBe('Elmo do Vazio');
    expect(elesis.equipment.cota).toBeNull();
    expect(elesis.visual.asas?.name).toBe('Asas SR');
    expect(elesis.pet?.name).toBe('Sirius');
    expect(elesis.runeItems[0]?.name).toBe('Runa da Raiva');
    expect(elesis.runeItems[1]).toBeNull();
  });

  it('saves, summarizes, caps, loads, and deletes automatic safety backups', () => {
    const store = new Map();
    const prevWindow = globalThis.window;
    globalThis.window = {
      localStorage: {
        getItem: (k) => (store.has(k) ? store.get(k) : null),
        setItem: (k, v) => store.set(k, String(v)),
        removeItem: (k) => store.delete(k),
      },
    };

    try {
      const now = Date.UTC(2026, 11, 18, 7, 0, 0);
      const data = createInitialData(now);
      data.characters.elesis.equipment.arma = { id: 'eq_arma_void', name: 'Arma Void' };
      data.characters.elesis.weekly.tower = true;
      data.characters.elesis.weekly.voidArmor = true;

      expect(summarizeBackupData(data)).toEqual({
        configuredChars: 1,
        totalWeeklyChecks: 2,
      });

      let list = [];
      for (let i = 1; i <= MAX_AUTO_BACKUPS + 2; i += 1) {
        list = saveAutoBackup(data, `Snapshot #${i}`, list);
      }

      expect(list).toHaveLength(MAX_AUTO_BACKUPS);
      expect(list[0].reason).toBe(`Snapshot #${MAX_AUTO_BACKUPS + 2}`);
      expect(loadAutoBackups()).toHaveLength(MAX_AUTO_BACKUPS);

      const idToRemove = list[0].id;
      const afterDelete = deleteAutoBackup(idToRemove, list);
      expect(afterDelete).toHaveLength(MAX_AUTO_BACKUPS - 1);
      expect(afterDelete.some((b) => b.id === idToRemove)).toBe(false);
    } finally {
      globalThis.window = prevWindow;
    }
  });
});
