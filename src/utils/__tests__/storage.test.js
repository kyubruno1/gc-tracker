import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../constants/characters';
import { D1_STEPS, D2_STEPS } from '../../constants/gameData';
import { ONE_WEEK_MS } from '../../constants/storage';
import { getLatestWednesdayResetMs } from '../dateReset';
import { applyWeeklyResetToData, createInitialData, sanitizeImportedData } from '../storage';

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
});
