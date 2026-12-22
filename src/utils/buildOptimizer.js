import { planCatalog, runeOptions } from './catalogOptimizer';
import { ALL_EQUIPMENT_SLOTS } from '../constants/equipmentCatalog';
import { ancestralValue, EQUIPMENT_PROPERTY_MAP, equipmentPreferences, getBisProperties, EQUIPMENT_RARITIES, inferEquipmentRarity } from '../constants/equipmentSystem';
import { MONSTER_CARDS_CATALOG, getCardSlotGroupForEquipmentSlot } from '../constants/monsterCardsCatalog';
import { calculateCharacterStats } from './calculations';
import { calculateTotalAttack } from './totalAttack';
import { toEquippedCard } from './upgradePlanner';

const hundredths = value => Math.round((value || 0) * 100);

// Keep one path per attainable critical chance. Above the goal, no more
// critical chance is useful, so all overflow paths share a single bucket.
function choose(groups, goal, strict) {
  let paths = new Map([[0, { crit: 0, score: 0 }]]);
  for (const group of groups) {
    const next = new Map();
    for (const path of paths.values()) {
      for (const option of group.options) {
        const crit = path.crit + option.crit;
        if (strict && crit > goal) continue;
        const key = Math.min(crit, goal);
        const score = path.score + option.score;
        const best = next.get(key);
        if (!best || crit < best.crit || (crit === best.crit && score > best.score)) {
          next.set(key, { crit, score, parent: path, option, group });
        }
      }
    }
    paths = next;
  }
  return paths.get(Math.max(...paths.keys()));
}

function realisticProperties(item, slot, target) {
  if (inferEquipmentRarity(item) !== 'ancestral') return target;
  const existing = (item.properties || []).filter(p => p?.key && Number(p.value) > 0);
  const spare = existing.filter(p => !target.some(t => t.key === p.key));
  return target.map(prop => {
    const kept = existing.find(p => p.key === prop.key);
    if (kept) return kept;
    const source = spare.shift();
    let quality = 0;
    if (source && EQUIPMENT_PROPERTY_MAP[source.key]) {
      const min = ancestralValue(source.key, slot, 'min');
      const max = ancestralValue(source.key, slot, 'max');
      if (max > min) quality = Math.min(1, Math.max(0, (source.value - min) / (max - min)));
    }
    const min = ancestralValue(prop.key, slot, 'min');
    const scale = EQUIPMENT_PROPERTY_MAP[prop.key].isPercent ? 100 : 1;
    return { key: prop.key, value: Math.round((min + quality * (prop.value - min)) * scale) / scale };
  });
}

export function optimizeBuild({ charState, character, accountCollections, charactersState, prefs,
  objective = 'current', visuals = true, runes = true, strict = false, locked = [], cards = true, properties = true }) {
  const type = character.resourceType || 'MP';
  const evaluate = draft => calculateCharacterStats(draft, type, accountCollections, { ...charactersState, [character.id]: draft });
  const before = evaluate(charState);
  const { priority, critLimit } = equipmentPreferences(prefs);
  const absolute = objective === 'absolute';
  const seed = absolute ? planCatalog(charState, evaluate, { locked, priority, strict, critLimit, visuals, runes }) : charState;
  const equipment = { ...seed.equipment };
  const groups = [];
  const propsFor = (item, key, order) => {
    const target = getBisProperties(item, key, { priority: order, roll: 'max' });
    return objective === 'realistic' ? realisticProperties(item, key, target) : target;
  };
  const byGroup = new Map();

  // Compare non-critical contributions at the same critical chance.
  // Final attributes and per-piece deltas always use the full tracker formula.
  function option(value, attributes) {
    const test = { ...before, critChance: critLimit };
    let crit = 0;
    for (const { key, value: amount } of attributes) {
      if (key === 'critChance') crit += hundredths(amount);
      else test[key] = (test[key] || 0) + Number(amount);
    }
    return { value, crit, score: calculateTotalAttack(test, type).totalAttack };
  }

  for (const { key } of ALL_EQUIPMENT_SLOTS) {
    const item = equipment[key];
    if (!item || locked.includes(key)) continue;
    if (absolute || properties) {
      const bis = propsFor(item, key, priority);
      if (bis.length) {
        const alternative = propsFor(item, key, priority.filter(k => k !== 'critChance'));
        const options = [option(bis, bis)];
        if (options[0].crit) {
          options.push(option(alternative, alternative));
          const current = item.properties?.find(p => p?.key === 'critChance');
          if (current && current.value > 0 && hundredths(current.value) < options[0].crit) {
            const retained = bis.map(p => p.key === 'critChance' ? current : p);
            options.push(option(retained, retained));
          }
        }
        groups.push({ key, options });
        equipment[key] = { ...item, properties: [] };
      }
    }

    const group = getCardSlotGroupForEquipmentSlot(key);
    if ((!absolute && !cards) || !group) continue;
    const count = EQUIPMENT_RARITIES[inferEquipmentRarity(item)]?.cardSlots || 0;
    if (!count) continue;
    if (!byGroup.has(group)) {
      const best = new Map();
      for (const card of MONSTER_CARDS_CATALOG) {
        if (card.slotGroup !== group) continue;
        const candidate = option(toEquippedCard(card), card.stats);
        if (!best.has(candidate.crit) || best.get(candidate.crit).score < candidate.score) {
          best.set(candidate.crit, candidate);
        }
      }
      byGroup.set(group, [...best.values()]);
    }
    equipment[key] = { ...equipment[key], cards: [] };
    for (let index = 0; index < count; index++) {
      const current = item.cards?.[index];
      const options = [option(current || null, current?.stats || []), ...byGroup.get(group)];
      if (options[0].crit) options.push(option(null, []));
      groups.push({ key, index, options });
    }
  }

  if (absolute && runes) {
    seed.runeItems.forEach((rune, runeIndex) => groups.push({ runeIndex, options: runeOptions(rune, runeIndex, option) }));
  }
  const fixed = evaluate({ ...seed, equipment });
  const goal = Math.max(0, hundredths(critLimit) - hundredths(fixed.critChance));
  for (let path = choose(groups, goal, strict); path?.group; path = path.parent) {
    const { key, index } = path.group;
    if (path.group.runeIndex !== undefined) seed.runeItems[path.group.runeIndex] = path.option.value;
    else if (index === undefined) equipment[key].properties = path.option.value;
    else equipment[key].cards[index] = path.option.value;
  }

  const changes = [];
  const staged = { ...charState.equipment };
  let after = before;
  for (const { key, label } of ALL_EQUIPMENT_SLOTS) {
    const item = equipment[key];
    const original = staged[key];
    if (item === original) continue;
    if (!item) continue;
    const fields = ['properties', 'cards'].filter(field => {
      if (item[field] === original?.[field]) return false;
      const signature = entries => (entries || []).filter(Boolean).map(entry =>
        field === 'cards' ? JSON.stringify([entry.cardId, entry.name, entry.stats]) : entry.key + ':' + entry.value
      ).sort().join('|');
      if (signature(item[field]) !== signature(original?.[field])) return true;
      item[field] = original?.[field];
      return false;
    });
    if (item.id !== original?.id || !original) fields.unshift('item');
    if (JSON.stringify(item.stone) !== JSON.stringify(original?.stone)) fields.push('stone');
    if (!fields.length) continue;
    staged[key] = item;
    const next = evaluate({ ...charState, equipment: staged });
    changes.push({ key, label, fields, item, delta: next.totalAttack - after.totalAttack });
    after = next;
  }
  const patch = {};
  for (const field of ['visual', 'runeItems']) {
    const original = charState[field];
    if (seed[field] === original) continue;
    const entries = Object.entries(seed[field]).filter(([key, item]) =>
      item && JSON.stringify(item) !== JSON.stringify(original?.[key]));
    if (!entries.length) continue;
    patch[field] = seed[field];
    const next = evaluate({ ...charState, ...patch, equipment: staged });
    changes.push({ key: field, label: field === 'visual' ? 'Visuais' : 'Runas', entries, delta: next.totalAttack - after.totalAttack });
    after = next;
  }
  return { before, after, changes, critLimit,
    blocked: strict && hundredths(after.critChance) > hundredths(critLimit),
    applyUpgrade: draft => ({ ...draft, ...patch, equipment: { ...draft.equipment,
      ...Object.fromEntries(changes.filter(c => c.item).map(c => [c.key, c.item])),
    } }),
  };
}
