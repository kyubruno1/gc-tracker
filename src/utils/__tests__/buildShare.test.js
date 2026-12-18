import { describe, expect, it } from 'vitest';
import {
  ALL_EQUIPMENT_SLOT_KEYS,
  ALL_VISUAL_SLOT_KEYS,
  getCatalogItemsForSlot,
} from '../../constants/equipmentCatalog';
import {
  canSlotHaveStoneAndCards,
  getStandardPropertyDefault,
  getStonePropertyPool,
} from '../../constants/equipmentSystem';
import { MONSTER_CARDS_CATALOG } from '../../constants/monsterCardsCatalog';
import { TITLES_CATALOG } from '../../constants/titlesCatalog';
import { decodeCharacterBuild, encodeCharacterBuild } from '../buildShare';

function buildFullEndgameChar() {
  const equipment = {};
  for (const slot of ALL_EQUIPMENT_SLOT_KEYS) {
    const items = getCatalogItemsForSlot('equipment', slot);
    const pick =
      items.find((i) => i.rarity === 'ancestral') ||
      items.find((i) => i.rarity === 'lendario') ||
      items[0];
    if (!pick) continue;
    const item = JSON.parse(JSON.stringify(pick));
    if (canSlotHaveStoneAndCards(slot)) {
      const pool = getStonePropertyPool(slot, item.rarity) || [];
      item.stone = { level: 18, propertyId: pool[0]?.id || '' };
      const c0 = MONSTER_CARDS_CATALOG[10];
      item.cards = Array.from({ length: 4 }, () => ({
        cardId: c0.id,
        name: c0.name,
        image: c0.image,
        origin: c0.origin,
        slotGroup: c0.slotGroup,
        stats: c0.stats,
      }));
    }
    if (!item.fixedProperties) {
      item.properties = ['critChance', 'critDamage', 'attack', 'specialAttack'].map((key) => ({
        key,
        value: getStandardPropertyDefault(item, key) ?? 12.5,
      }));
    }
    equipment[slot] = item;
  }

  const visual = {};
  for (const slot of ALL_VISUAL_SLOT_KEYS) {
    const items = getCatalogItemsForSlot('visual', slot);
    if (items[0]) visual[slot] = JSON.parse(JSON.stringify(items[0]));
  }

  const petCat = getCatalogItemsForSlot('pet', 'pet');
  return {
    equipment,
    visual,
    pet: petCat[0] ? JSON.parse(JSON.stringify(petCat[0])) : null,
    title: TITLES_CATALOG[0] ? JSON.parse(JSON.stringify(TITLES_CATALOG[0])) : null,
    runeItems: [
      {
        id: 'rune_imp_0',
        setId: 'raiva',
        rarity: 'lendario',
        tier: 'T5',
        level: 10,
        primaryStat: 'attack',
        secondaries: [
          { key: 'critDamage', enhancements: 3 },
          { key: 'critChance', enhancements: 1 },
        ],
      },
      {
        id: 'rune_imp_1',
        setId: 'raiva',
        rarity: 'lendario',
        tier: 'T5',
        level: 10,
        primaryStat: 'critDamage',
        secondaries: [{ key: 'attack', enhancements: 2 }],
      },
      null,
      null,
      null,
    ],
    awakening: {
      d1Checks: Array.from({ length: 13 }, (_, i) => i < 10),
      d2Checks: Array.from({ length: 9 }, (_, i) => i < 5),
      coreProps: {
        d1_1: { statKey: 'critDamage', value: 12.5 },
        d2_1: { statKey: 'specialAttack', value: 2400 },
      },
    },
    chaseLevel: { attack: 100, polarize: 50, bossDmg: 100 },
  };
}

describe('buildShare GCB3', () => {
  it('encodes a full endgame build under 200 chars and decodes losslessly', async () => {
    const charState = buildFullEndgameChar();
    const code = await encodeCharacterBuild('elesis', 'Elesis', charState);

    expect(code.startsWith('GCB3:')).toBe(true);
    expect(code.length).toBeLessThan(200);

    const decoded = await decodeCharacterBuild(code);
    expect(decoded.characterId).toBe('elesis');
    expect(decoded.characterName).toBe('Elesis');
    expect(Object.keys(decoded.build.equipment)).toEqual(Object.keys(charState.equipment));
    expect(Object.keys(decoded.build.visual)).toEqual(Object.keys(charState.visual));
    expect(decoded.build.pet?.id).toBe(charState.pet?.id);
    expect(decoded.build.title?.id).toBe(charState.title?.id);
    expect(decoded.build.runeItems).toEqual(charState.runeItems);
    expect(decoded.build.awakening).toEqual(charState.awakening);
    expect(decoded.build.chaseLevel).toEqual(charState.chaseLevel);
  });

  it('preserves custom items and custom cards via tail fallback', async () => {
    const charState = {
      equipment: {
        elmo: {
          id: 'custom_elmo_1',
          isCustom: true,
          name: 'Elmo Teste Custom',
          rarity: 'ancestral',
          stats: { attack: 999 },
        },
      },
      visual: {},
      pet: null,
      title: null,
      runeItems: [null, null, null, null, null],
      awakening: null,
      chaseLevel: null,
    };

    const code = await encodeCharacterBuild('mari', 'Mari', charState);
    const decoded = await decodeCharacterBuild(code);

    expect(decoded.characterId).toBe('mari');
    expect(decoded.build.equipment.elmo.name).toBe('Elmo Teste Custom');
    expect(decoded.build.equipment.elmo.isCustom).toBe(true);
  });

  it('keeps backwards compatibility with legacy GCB1 codes', async () => {
    const legacyPayload = {
      v: 1,
      cid: 'uno',
      name: 'Uno',
      b: {
        equipment: {},
        visual: {},
        pet: null,
        title: null,
        runeItems: [null, null, null, null, null],
        awakening: null,
        chaseLevel: null,
      },
    };
    const b64 = Buffer.from(JSON.stringify(legacyPayload), 'utf8').toString('base64url');
    const decoded = await decodeCharacterBuild(`GCB1:${b64}`);
    expect(decoded.characterId).toBe('uno');
    expect(decoded.characterName).toBe('Uno');
  });
});
