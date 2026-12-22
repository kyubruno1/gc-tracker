import { ALL_EQUIPMENT_SLOT_KEYS, ALL_VISUAL_SLOT_KEYS, EQUIPMENT_SET_PRESETS,
  getEquipmentPresetItems, getCatalogItemsForSlot } from '../constants/equipmentCatalog';
import { VISUAL_SET_PRESETS, getVisualPresetItems } from '../constants/visualCatalog';
import { getBisProperties, getStonePropertyPool, inferEquipmentRarity, EQUIPMENT_RARITIES,
  canSlotHaveStoneAndCards } from '../constants/equipmentSystem';
import { RUNE_SHAPES, calculateRunePrimaryValue, calculateRuneSecondaryValue,
  getSecondaryUpgradeCount, extractRuneStats } from '../constants/runeCatalog';

// Compare whole sets before individual replacements so thresholds are included.
export function planCatalog(state, evaluate, { locked, priority, strict, critLimit, visuals, runes }) {
  const draft = { ...state };
  function score() {
    const stats = evaluate(draft);
    const excess = Math.max(0, stats.critChance - critLimit);
    return strict && excess ? -excess : stats.totalAttack;
  }

  function search(field, keys, presets, getPreset) {
    const gear = field === 'equipment';
    const enabled = keys.filter(key => !locked.includes(key));
    const prepared = new Map();
    function prepare(item, key) {
      if (!gear || !item) return item;
      if (prepared.has(item)) return prepared.get(item);
      const copy = { ...item };
      // Reserve critical chance for the joint search across properties, cards and runes.
      const props = getBisProperties(item, key, {
        priority: priority.filter(k => k !== 'critChance'), roll: 'max',
      });
      if (props.length) copy.properties = props;
      if (canSlotHaveStoneAndCards(key)) {
        copy.cards = [];
        const rarity = inferEquipmentRarity(copy);
        const level = EQUIPMENT_RARITIES[rarity].maxStoneLevel;
        copy.stone = { level, propertyId: '' };
        const saved = draft.equipment;
        draft.equipment = { ...saved, [key]: copy };
        let best = score();
        for (const prop of getStonePropertyPool(key, rarity)) {
          if (!prop.statKey) continue;
          const previous = copy.stone;
          copy.stone = { level, propertyId: prop.id };
          const value = score();
          if (value > best) best = value;
          else copy.stone = previous;
        }
        draft.equipment = saved;
      }
      prepared.set(item, copy);
      return copy;
    }

    const original = { ...draft[field] };
    draft[field] = original;
    for (const key of enabled) original[key] = prepare(original[key], key);
    let bestMap = original;
    let best = score();
    for (const preset of presets) {
      const items = getPreset(preset.id);
      const map = { ...original };
      for (const key of enabled) if (items[key]) map[key] = prepare(items[key], key);
      draft[field] = map;
      const value = score();
      if (value > best) {
        bestMap = map;
        best = value;
      }
    }

    draft[field] = { ...bestMap };
    for (const key of enabled) {
      let winner = draft[field][key];
      for (const candidate of [original[key], ...getCatalogItemsForSlot(field, key)]) {
        if (!candidate) continue;
        draft[field][key] = prepare(candidate, key);
        const value = score();
        if (value > best || (value === best && !winner)) {
          winner = draft[field][key];
          best = value;
        }
      }
      draft[field][key] = winner;
    }
  }

  if (runes) {
    // Include the status bonus while choosing equipment. Rune stats are added later.
    draft.runeItems = RUNE_SHAPES.map((shape, index) => ({
      id: 'bis_' + shape.key, shapeKey: shape.key, setId: index < 3 ? 'destruicao' : 'raiva',
      tier: 'T5', rarity: 'lendario', level: 10,
    }));
  }
  search('equipment', ALL_EQUIPMENT_SLOT_KEYS, EQUIPMENT_SET_PRESETS, getEquipmentPresetItems);
  if (visuals) search('visual', ALL_VISUAL_SLOT_KEYS.filter(key => !/^arma[234]$/.test(key)),
    VISUAL_SET_PRESETS, getVisualPresetItems);
  return draft;
}

export function runeOptions(base, index, option) {
  const best = new Map();
  const shape = RUNE_SHAPES[index];
  const budget = getSecondaryUpgradeCount(base.rarity, base.level);
  for (const key of shape.primaryStats) {
    const primaryStat = { key, value: calculateRunePrimaryValue(key, base.rarity, base.tier, base.level) };
    const pool = ['critDamage', 'attack', 'specialAttack', 'mpRecovery', 'defense'].filter(k => k !== key);
    const lists = [pool.slice(0, 3)];
    if (key !== 'critChance') lists.push(['critChance', ...pool.slice(0, 2)]);
    for (const list of lists) {
      for (let a = 0; a <= budget; a++) {
        for (let b = 0; b <= budget - a; b++) {
          const secondaryStats = list.map((stat, i) => {
            const upgrades = [a, b, budget - a - b][i];
            return { key: stat, upgrades, value: calculateRuneSecondaryValue(stat, base.tier, upgrades) };
          });
          const rune = { ...base, primaryStat, secondaryStats };
          const candidate = option(rune, Object.entries(extractRuneStats(rune)).map(([key, value]) => ({ key, value })));
          if (!best.has(candidate.crit) || best.get(candidate.crit).score < candidate.score) best.set(candidate.crit, candidate);
        }
      }
    }
  }
  return [...best.values()];
}
