import { D1_TREE_NODES, D2_TREE_NODES } from '../constants/awakeningCatalog';
import {
  ALL_EQUIPMENT_SLOTS,
  getCatalogItemsForSlot,
  getEquipmentPresetItems,
  isVoidEquipmentItem,
} from '../constants/equipmentCatalog';
import {
  ancestralValue,
  EQUIPMENT_PROPERTY_MAP,
  DEFAULT_EQUIPMENT_PREFS,
  EQUIPMENT_RARITIES,
  FORTIFIABLE_SLOT_KEYS,
  canItemEditProperties,
  getAllowedPropertiesForItem,
  getStandardPropertyDefault,
  inferEquipmentLevel,
  inferEquipmentRarity,
} from '../constants/equipmentSystem';
import {
  getCardSlotGroupForEquipmentSlot,
  MONSTER_CARDS_CATALOG,
} from '../constants/monsterCardsCatalog';
import { TITLES_CATALOG } from '../constants/titlesCatalog';
import {
  VISUAL_MIX_PRESETS,
  VISUAL_PRESET_SLOTS,
  VISUAL_TRAJE_CATALOG,
  getVisualCatalogItemsForSlot,
  getVisualPresetItems,
} from '../constants/visualCatalog';
import { calculateCharacterStats } from './calculations';

export const UPGRADE_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'stones', label: 'Pedras' },
  { id: 'cards', label: 'Cartas' },
  { id: 'properties', label: 'Propriedades' },
  { id: 'equipment', label: 'Equip. / Acess.' },
  { id: 'void', label: 'Vazio Ancestral' },
  { id: 'visual', label: 'Visual' },
  { id: 'awakening', label: 'Despertar' },
  { id: 'runes', label: 'Runas' },
  { id: 'title', label: 'Título' },
];

const SLOT_LABELS = Object.fromEntries(ALL_EQUIPMENT_SLOTS.map((s) => [s.key, s.label]));

const TRACKED_DELTA_STATS = [
  { key: 'attack', label: 'ATQ', isPercent: false },
  { key: 'specialAttack', label: 'ATQ Esp.', isPercent: false },
  { key: 'critChance', label: 'Taxa Crít.', isPercent: true },
  { key: 'critDamage', label: 'Dano Crít.', isPercent: true },
  { key: 'mpRecovery', label: 'Rec. MP', isPercent: true },
  { key: 'defense', label: 'DEF', isPercent: false },
  { key: 'hp', label: 'HP', isPercent: false },
  { key: 'contaminationResist', label: 'Res. Contam.', isPercent: true },
];

function cloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getStatDeltas(baseStats, nextStats) {
  const deltas = [];
  for (const meta of TRACKED_DELTA_STATS) {
    const diff = (Number(nextStats[meta.key]) || 0) - (Number(baseStats[meta.key]) || 0);
    if (Math.abs(diff) >= 0.01) {
      const rounded = meta.isPercent ? Math.round(diff * 100) / 100 : Math.round(diff);
      if (rounded !== 0) {
        deltas.push({ ...meta, value: rounded });
      }
    }
  }
  return deltas;
}

function getTopCandidateCardsByGroup() {
  const groups = {
    arma_luva: [],
    elmo: [],
    cota_capa: [],
    calca_bota: [],
  };

  for (const card of MONSTER_CARDS_CATALOG) {
    if (!card.slotGroup || !groups[card.slotGroup]) continue;
    groups[card.slotGroup].push(card);
  }

  const topByGroup = {};
  for (const [groupKey, cards] of Object.entries(groups)) {
    const picked = new Map();
    const statKeys = ['critDamage', 'critChance', 'attack', 'specialAttack', 'mpRecovery', 'hp', 'defense'];
    for (const sk of statKeys) {
      const sorted = cards
        .filter((c) => c.stats.some((s) => s.key === sk && s.value > 0))
        .sort((a, b) => {
          const av = a.stats.find((s) => s.key === sk)?.value || 0;
          const bv = b.stats.find((s) => s.key === sk)?.value || 0;
          return bv - av;
        });
      for (const c of sorted.slice(0, 3)) {
        picked.set(c.id, c);
      }
    }
    topByGroup[groupKey] = Array.from(picked.values());
  }

  return topByGroup;
}

const TOP_CARDS_BY_GROUP = getTopCandidateCardsByGroup();

const TOP_OFFENSIVE_TITLES = (() => {
  const scoreTitle = (t) => {
    const st = t.stats || {};
    return (
      (st.attack || 0) * 1.5 +
      (st.specialAttack || 0) * 1.1 +
      (st.critChance || 0) * 350 +
      (st.critDamage || 0) * 80 +
      (st.mpRecovery || 0) * 20 +
      (st.defense || 0) * 0.2 +
      (st.hp || 0) * 0.2
    );
  };
  return [...TITLES_CATALOG].sort((a, b) => scoreTitle(b) - scoreTitle(a)).slice(0, 12);
})();

export function toEquippedCard(card) {
  return {
    cardId: card.id,
    name: card.name,
    image: card.image,
    origin: card.origin,
    slotGroup: card.slotGroup,
    stats: card.stats.map((s) => ({ key: s.key, value: s.value })),
  };
}

const OFFENSIVE_PROP_PRIORITY = ['critDamage', 'critChance', 'attack', 'specialAttack', 'backAttackDmg', 'mpRecovery'];

/**
 * Analisa a build atual do personagem e sugere melhorias variadas (intermediárias e endgame)
 * ranqueadas pelo maior ganho de Ataque Total (AT).
 */
export function analyzeCharacterUpgrades(
  charState,
  characterType = 'MP',
  accountCollections = null,
  charactersState = null,
  critLimit = DEFAULT_EQUIPMENT_PREFS.critLimit,
  strict = false
) {
  const baseStats = calculateCharacterStats(
    charState,
    characterType,
    accountCollections,
    charactersState
  );
  const baseTotalAttack = baseStats.totalAttack || 0;
  critLimit = Math.min(critLimit, 120);
  const critCapped = (Number(baseStats.critChance) || 0) >= critLimit;
  const suggestions = [];

  const evaluate = (meta, applyUpgrade) => {
    const nextState = applyUpgrade(cloneState(charState));
    const nextStats = calculateCharacterStats(
      nextState,
      characterType,
      accountCollections,
      charactersState
    );
    if (strict && nextStats.critChance > critLimit + 1e-8) return;
    const deltaTotalAttack = (nextStats.totalAttack || 0) - baseTotalAttack;
    if (deltaTotalAttack <= 0 && !meta.allowZeroAtDelta) return;

    const deltaPct =
      baseTotalAttack > 0 ? Math.round((deltaTotalAttack / baseTotalAttack) * 1000) / 10 : 0;

    suggestions.push({
      ...meta,
      deltaTotalAttack,
      deltaPct,
      nextTotalAttack: nextStats.totalAttack,
      statDeltas: getStatDeltas(baseStats, nextStats),
      applyUpgrade,
    });
  };

  const equipment = charState?.equipment || {};

  // 1. PEDRAS DE FORTIFICAÇÃO (marcos intermediários +15 / +17 e máximo +18 + pacote completo)
  const upgradableStoneSlots = [];
  for (const slotKey of FORTIFIABLE_SLOT_KEYS) {
    const item = equipment[slotKey];
    if (!item || typeof item !== 'object') continue;
    const rarity = inferEquipmentRarity(item);
    const maxLevel = EQUIPMENT_RARITIES[rarity]?.maxStoneLevel ?? 17;
    const currentLevel = item.stone ? Number(item.stone.level) || 0 : -1;
    if (currentLevel >= maxLevel) continue;

    upgradableStoneSlots.push({ slotKey, item, maxLevel, currentLevel });

    const fromLabel = currentLevel < 0 ? 'Sem pedra' : `+${currentLevel}`;
    const slotLabel = SLOT_LABELS[slotKey] || slotKey;

    // Marcos possíveis: +15 (intermediário), +17 (alto) e +18 (Ancestral)
    const milestones = [];
    if (currentLevel < 15 && maxLevel > 15) milestones.push(15);
    if (currentLevel < 17 && maxLevel === 18) milestones.push(17);
    milestones.push(maxLevel);

    for (const targetLvl of milestones) {
      const extraCritNote =
        maxLevel === 18 && targetLvl === 18 && currentLevel < 18
          ? ' (inclui +3% Dano Crítico do +18 Ancestral)'
          : targetLvl === 15
            ? ' (meta intermediária)'
            : '';

      evaluate(
        {
          id: `stone_${slotKey}_${targetLvl}`,
          category: 'stones',
          title: `Pedra +${targetLvl} em ${slotLabel}`,
          description: `${item.name}: ${fromLabel} → +${targetLvl}${extraCritNote}`,
        },
        (draft) => {
          const cur = draft.equipment?.[slotKey];
          if (!cur) return draft;
          draft.equipment[slotKey] = {
            ...cur,
            stone: {
              level: targetLvl,
              propertyId: cur.stone?.propertyId || '',
            },
          };
          return draft;
        }
      );
    }
  }

  if (upgradableStoneSlots.length >= 2) {
    evaluate(
      {
        id: 'stone_all_max',
        category: 'stones',
        title: `Maximizar todas as ${upgradableStoneSlots.length} pedras equipadas`,
        description: `Sobe todas as peças fortificáveis para +18 (Ancestral) / +17 (demais).`,
        isBundle: true,
      },
      (draft) => {
        for (const { slotKey, maxLevel } of upgradableStoneSlots) {
          const cur = draft.equipment?.[slotKey];
          if (!cur) continue;
          draft.equipment[slotKey] = {
            ...cur,
            stone: {
              level: maxLevel,
              propertyId: cur.stone?.propertyId || '',
            },
          };
        }
        return draft;
      }
    );
  }

  // 2. CARTAS DE MONSTRO (até 2 melhores opções distintas por peça equipada)
  for (const slotKey of FORTIFIABLE_SLOT_KEYS) {
    const item = equipment[slotKey];
    if (!item || typeof item !== 'object') continue;
    const rarity = inferEquipmentRarity(item);
    const cardSlots = EQUIPMENT_RARITIES[rarity]?.cardSlots ?? 2;
    if (cardSlots <= 0) continue;
    const groupKey = getCardSlotGroupForEquipmentSlot(slotKey);
    const candidates = TOP_CARDS_BY_GROUP[groupKey] || [];
    if (candidates.length === 0) continue;

    const scored = [];
    for (const card of candidates) {
      const testDraft = cloneState(charState);
      testDraft.equipment[slotKey] = {
        ...testDraft.equipment[slotKey],
        cards: Array.from({ length: cardSlots }, () => toEquippedCard(card)),
      };
      const testStats = calculateCharacterStats(
        testDraft,
        characterType,
        accountCollections,
        charactersState
      );
      if (strict && testStats.critChance > critLimit + 1e-8) continue;
      if (critCapped && testStats.critChance > baseStats.critChance) continue;
      const delta = (testStats.totalAttack || 0) - baseTotalAttack;
      if (delta > 0) {
        scored.push({ card, delta });
      }
    }

    scored.sort((a, b) => b.delta - a.delta);
    const pickedCards = [];
    const seenPrimaryKey = new Set();
    for (const entry of scored) {
      const primaryKey = entry.card.stats?.[0]?.key || entry.card.id;
      if (pickedCards.length === 0 || !seenPrimaryKey.has(primaryKey)) {
        pickedCards.push(entry);
        seenPrimaryKey.add(primaryKey);
      }
      if (pickedCards.length >= 2) break;
    }

    const currentCardsCount = Array.isArray(item.cards)
      ? item.cards.filter((c) => c && typeof c === 'object').length
      : 0;
    const slotLabel = SLOT_LABELS[slotKey] || slotKey;

    for (const { card } of pickedCards) {
      const actionLabel =
        currentCardsCount < cardSlots
          ? `Preencher ${cardSlots}× "${card.name}" em ${slotLabel}`
          : `Trocar cartas de ${slotLabel} para ${cardSlots}× "${card.name}"`;

      evaluate(
        {
          id: `card_${slotKey}_${card.id}`,
          category: 'cards',
          title: actionLabel,
          description: `${item.name} (${currentCardsCount}/${cardSlots} cartas atuais) → ${cardSlots}× ${card.name}`,
        },
        (draft) => {
          const cur = draft.equipment?.[slotKey];
          if (!cur) return draft;
          draft.equipment[slotKey] = {
            ...cur,
            cards: Array.from({ length: cardSlots }, () => toEquippedCard(card)),
          };
          return draft;
        }
      );
    }
  }

  // 3. PROPRIEDADES INCOMPLETAS em itens já equipados
  for (const slot of ALL_EQUIPMENT_SLOTS) {
    const slotKey = slot.key;
    const item = equipment[slotKey];
    if (!item || typeof item !== 'object') continue;
    if (!canItemEditProperties(slotKey, item)) continue;

    const rarity = inferEquipmentRarity(item);
    const maxProps = EQUIPMENT_RARITIES[rarity]?.propertySlots ?? 0;
    if (maxProps <= 0) continue;

    const existingProps = Array.isArray(item.properties)
      ? item.properties.slice(0, maxProps).filter((p) => p && p.key)
      : [];
    if (existingProps.length >= maxProps) continue;

    const usedKeys = new Set(existingProps.map((p) => p.key));
    const allowed = getAllowedPropertiesForItem(item);
    const allowedKeys = new Set(allowed.map((p) => p.key));
    const itemLevel = inferEquipmentLevel(item);
    const isAncestral = rarity === 'ancestral';

    const missingCount = maxProps - existingProps.length;
    const propPriority = critCapped
      ? OFFENSIVE_PROP_PRIORITY.filter((k) => k !== 'critChance')
      : OFFENSIVE_PROP_PRIORITY;
    const toAdd = [];
    for (const key of propPriority) {
      if (toAdd.length >= missingCount) break;
      if (usedKeys.has(key) || !allowedKeys.has(key)) continue;
      const def = EQUIPMENT_PROPERTY_MAP[key];
      if (!def) continue;
      const value = key === 'backAttackDmg' ? ancestralValue(key, slotKey, 'max') : isAncestral
        ? Number(
            (
              def.ancestralMin +
              (def.ancestralMax - def.ancestralMin) * 0.75
            ).toFixed(def.isPercent ? 2 : 0)
          )
        : getStandardPropertyDefault(key, itemLevel, item);
      if (strict && key === 'critChance' && baseStats.critChance + value > critLimit + 1e-8) continue;
      toAdd.push({ key, value });
    }

    if (toAdd.length > 0) {
      const addedNames = toAdd.map((p) => EQUIPMENT_PROPERTY_MAP[p.key]?.label || p.key).join(', ');
      evaluate(
        {
          id: `props_${slotKey}`,
          category: 'properties',
          title: `Completar propriedades de ${slot.label}`,
          description: `${item.name} (${existingProps.length}/${maxProps}) → adicionar ${addedNames}`,
        },
        (draft) => {
          const cur = draft.equipment?.[slotKey];
          if (!cur) return draft;
          const prevProps = Array.isArray(cur.properties)
            ? cur.properties.slice(0, maxProps).filter((p) => p && p.key)
            : [];
          draft.equipment[slotKey] = {
            ...cur,
            properties: [...prevProps, ...toAdd].slice(0, maxProps),
          };
          return draft;
        }
      );
    }
  }

  // 4. EQUIPAMENTOS & ACESSÓRIOS INTERMEDIÁRIOS (Berkas Lendário, Anéis, Brincos, Piercing, Colar, Tornozeleira, Mascote)
  const berkasLendPreset = getEquipmentPresetItems('berkas_lendario');
  for (const [slotKey, berkasItem] of Object.entries(berkasLendPreset)) {
    const currentItem = equipment[slotKey];
    if (isVoidEquipmentItem(currentItem)) continue;
    if (currentItem?.id === berkasItem.id) continue;

    const slotLabel = SLOT_LABELS[slotKey] || slotKey;
    const fromName = currentItem?.name || 'Slot vazio';
    evaluate(
      {
        id: `berkas_lend_${slotKey}`,
        category: 'equipment',
        title: `Equipar ${berkasItem.name}`,
        description: `${slotLabel} (intermediário): ${fromName} → ${berkasItem.name}`,
      },
      (draft) => {
        const prev = draft.equipment?.[slotKey];
        const cloned = cloneState(berkasItem);
        if (prev?.stone) cloned.stone = cloneState(prev.stone);
        if (Array.isArray(prev?.cards) && prev.cards.length > 0) {
          cloned.cards = cloneState(prev.cards.slice(0, 3));
        }
        draft.equipment = { ...(draft.equipment || {}), [slotKey]: cloned };
        return draft;
      }
    );
  }

  const accessorySlotsToCheck = ['anel', 'brinco', 'piercing', 'colar', 'tornozeleira'];
  for (const slotKey of accessorySlotsToCheck) {
    const currentItem = equipment[slotKey];
    const catalog = getCatalogItemsForSlot('equipment', slotKey);
    const ranked = [];
    for (const candidate of catalog) {
      if (currentItem?.id === candidate.id) continue;
      const testDraft = cloneState(charState);
      testDraft.equipment = { ...(testDraft.equipment || {}), [slotKey]: cloneState(candidate) };
      const testStats = calculateCharacterStats(
        testDraft,
        characterType,
        accountCollections,
        charactersState
      );
      const delta = (testStats.totalAttack || 0) - baseTotalAttack;
      if (delta > 0) {
        ranked.push({ candidate, delta });
      }
    }
    ranked.sort((a, b) => b.delta - a.delta);
    // Mostra até 2 opções por slot de acessório (ex.: melhor + alternativa mais acessível)
    const picked = [];
    const seenRarity = new Set();
    for (const entry of ranked) {
      const r = entry.candidate.rarity || 'epico';
      if (picked.length === 0 || !seenRarity.has(r)) {
        picked.push(entry);
        seenRarity.add(r);
      }
      if (picked.length >= 2) break;
    }

    const slotLabel = SLOT_LABELS[slotKey] || slotKey;
    const fromName = currentItem?.name || 'Slot vazio';
    for (const { candidate } of picked) {
      evaluate(
        {
          id: `acc_${slotKey}_${candidate.id}`,
          category: 'equipment',
          title: `Equipar ${candidate.name}`,
          description: `${slotLabel}: ${fromName} → ${candidate.name}`,
        },
        (draft) => {
          draft.equipment = { ...(draft.equipment || {}), [slotKey]: cloneState(candidate) };
          return draft;
        }
      );
    }
  }

  if (!charState?.pet) {
    const petCatalog = getCatalogItemsForSlot('pet', 'pet');
    const defaultPet = petCatalog[0];
    if (defaultPet) {
      evaluate(
        {
          id: 'equip_pet_padrao',
          category: 'equipment',
          title: 'Equipar Mascote',
          description: 'Slot de Mascote vazio → Mascote (ATQ +26, DEF +28, HP +28)',
        },
        (draft) => {
          draft.pet = cloneState(defaultPet);
          return draft;
        }
      );
    }
  }

  // 5. PEÇAS DO VAZIO ANCESTRAL (comparando troca de peça mantendo pedra/cartas se existirem)
  const voidPreset = getEquipmentPresetItems('void');
  for (const [slotKey, voidItem] of Object.entries(voidPreset)) {
    const currentItem = equipment[slotKey];
    if (isVoidEquipmentItem(currentItem)) continue;

    const slotLabel = SLOT_LABELS[slotKey] || slotKey;
    const fromName = currentItem?.name || 'Slot vazio';

    evaluate(
      {
        id: `void_${slotKey}`,
        category: 'void',
        title: `Equipar ${voidItem.name}`,
        description: `${slotLabel}: ${fromName} → ${voidItem.name} (Ancestral, com bônus de conjunto)`,
      },
      (draft) => {
        const prev = draft.equipment?.[slotKey];
        const clonedVoid = cloneState(voidItem);
        if (prev?.stone) {
          clonedVoid.stone = cloneState(prev.stone);
        }
        if (Array.isArray(prev?.cards) && prev.cards.length > 0) {
          clonedVoid.cards = cloneState(prev.cards.slice(0, 4));
        }
        draft.equipment = { ...(draft.equipment || {}), [slotKey]: clonedVoid };
        return draft;
      }
    );
  }

  // 6. VISUAL (substituir peças sem Dano Crítico por Dano Crítico +3%, Mix Meta S8/S9/S11, Visual Chase e Traje)
  const visualMap = charState?.visual || {};

  // 6a) Sugestão por slot: trocar peças visuais que NÃO têm Dano Crítico por uma peça com Dano Crítico (+3%)
  for (const slotKey of VISUAL_PRESET_SLOTS) {
    const currentVis = visualMap[slotKey];
    const hasCritDmg =
      Array.isArray(currentVis?.properties) &&
      currentVis.properties.some((p) => p && p.key === 'critDamage' && Number(p.value) > 0);
    if (hasCritDmg) continue;

    const cdCandidates = getVisualCatalogItemsForSlot(slotKey).filter(
      (it) =>
        Array.isArray(it.properties) &&
        it.properties.some((p) => p && p.key === 'critDamage' && Number(p.value) > 0)
    );
    if (cdCandidates.length === 0) continue;

    let bestCdItem = null;
    let bestCdDelta = 0;
    for (const candidate of cdCandidates) {
      if (currentVis?.id === candidate.id) continue;
      const testDraft = cloneState(charState);
      testDraft.visual = { ...(testDraft.visual || {}), [slotKey]: cloneState(candidate) };
      const testStats = calculateCharacterStats(
        testDraft,
        characterType,
        accountCollections,
        charactersState
      );
      const delta = (testStats.totalAttack || 0) - baseTotalAttack;
      if (delta > bestCdDelta) {
        bestCdDelta = delta;
        bestCdItem = candidate;
      }
    }

    if (bestCdItem && bestCdDelta > 0) {
      const fromLabel = currentVis?.name || 'Slot vazio';
      evaluate(
        {
          id: `visual_cd_${slotKey}_${bestCdItem.id}`,
          category: 'visual',
          tag: 'Dano Crít.',
          title: `Trocar ${SLOT_LABELS[slotKey] || slotKey} Visual para Dano Crítico (+3%)`,
          description: `${fromLabel} → ${bestCdItem.name}`,
        },
        (draft) => {
          draft.visual = { ...(draft.visual || {}), [slotKey]: cloneState(bestCdItem) };
          return draft;
        }
      );
    }
  }

  // 6b) Combinações Meta (Mix 4p S8 + 4p S9 + 4p S11 — Mid~Late, Late e Endgame)
  const rankedMixes = [];
  for (const mix of VISUAL_MIX_PRESETS) {
    const presetItems = getVisualPresetItems(mix.id);
    const testDraft = cloneState(charState);
    testDraft.visual = { ...(testDraft.visual || {}), ...cloneState(presetItems) };
    const testStats = calculateCharacterStats(
      testDraft,
      characterType,
      accountCollections,
      charactersState
    );
    const delta = (testStats.totalAttack || 0) - baseTotalAttack;
    if (delta > 0) {
      rankedMixes.push({ mix, presetItems, delta });
    }
  }
  rankedMixes.sort((a, b) => b.delta - a.delta);

  for (const { mix, presetItems } of rankedMixes.slice(0, 4)) {
    evaluate(
      {
        id: `visual_preset_${mix.id}`,
        category: 'visual',
        tag: mix.stage,
        title: `Equipar ${mix.name}`,
        description: mix.description,
        isBundle: true,
      },
      (draft) => {
        draft.visual = { ...(draft.visual || {}), ...cloneState(presetItems) };
        return draft;
      }
    );
  }

  // 6c) Pacotes completos (Visual Chase acessível e SR 11ª Temp.)
  const visualPresetsToTest = [
    {
      presetId: 'visual_chase',
      title: 'Equipar Visual Chase (5ª Temporada • Épico)',
      description: 'Conjunto farmável de 8 peças da 5ª Temporada (ativa bônus 4p e 8p).',
      isBundle: true,
    },
    {
      presetId: 'sr_s11',
      title: 'Equipar Visual SR 11ª Temporada (12 peças)',
      description: 'Pacote completo SR 11ª Temporada (Lendário) com bônus de 4p/8p/10p/12p.',
      isBundle: true,
    },
  ];
  for (const vp of visualPresetsToTest) {
    const presetItems = getVisualPresetItems(vp.presetId);
    evaluate(
      {
        id: `visual_preset_${vp.presetId}`,
        category: 'visual',
        title: vp.title,
        description: vp.description,
        isBundle: vp.isBundle,
      },
      (draft) => {
        draft.visual = { ...(draft.visual || {}), ...cloneState(presetItems) };
        return draft;
      }
    );
  }

  if (!charState?.visual?.traje) {
    const bestTraje = VISUAL_TRAJE_CATALOG[0];
    if (bestTraje) {
      evaluate(
        {
          id: 'visual_traje_epico',
          category: 'visual',
          title: `Equipar Traje Visual Épico (+55 Ataque Especial)`,
          description: `Slot de Traje vazio → ${bestTraje.name}`,
        },
        (draft) => {
          draft.visual = { ...(draft.visual || {}), traje: cloneState(bestTraje) };
          return draft;
        }
      );
    }
  }

  // 7. DESPERTAR (próxima Skill do D1 e D2)
  const d1Checks = Array.isArray(charState?.awakening?.d1Checks)
    ? charState.awakening.d1Checks
    : D1_TREE_NODES.map(() => false);
  const d2Checks = Array.isArray(charState?.awakening?.d2Checks)
    ? charState.awakening.d2Checks
    : D2_TREE_NODES.map(() => false);

  const nextD1Skill = D1_TREE_NODES.find((n) => n.kind === 'skill' && !d1Checks[n.index]);
  if (nextD1Skill) {
    evaluate(
      {
        id: `awk_d1_${nextD1Skill.index}`,
        category: 'awakening',
        title: `Despertar 1 · Destravar ${nextD1Skill.label}`,
        description: `Ativa até ${nextD1Skill.label} no Despertar 1 (+${nextD1Skill.attack} ATQ direto).`,
      },
      (draft) => {
        const nextD1 = [...(draft.awakening?.d1Checks || D1_TREE_NODES.map(() => false))];
        for (let i = 0; i <= nextD1Skill.index; i += 1) {
          nextD1[i] = true;
        }
        draft.awakening = { ...(draft.awakening || {}), d1Checks: nextD1 };
        return draft;
      }
    );
  }

  const nextD2Skill = D2_TREE_NODES.find((n) => n.kind === 'skill' && !d2Checks[n.index]);
  if (nextD2Skill) {
    evaluate(
      {
        id: `awk_d2_${nextD2Skill.index}`,
        category: 'awakening',
        title: `Despertar 2 · Destravar ${nextD2Skill.label}`,
        description: `Ativa até ${nextD2Skill.label} no Despertar 2 (+${nextD2Skill.attack} ATQ direto).`,
      },
      (draft) => {
        const nextD1 = [...(draft.awakening?.d1Checks || D1_TREE_NODES.map(() => false))];
        for (let i = 0; i <= 4; i += 1) {
          nextD1[i] = true;
        }
        const nextD2 = [...(draft.awakening?.d2Checks || D2_TREE_NODES.map(() => false))];
        for (let i = 0; i <= nextD2Skill.index; i += 1) {
          nextD2[i] = true;
        }
        draft.awakening = { ...(draft.awakening || {}), d1Checks: nextD1, d2Checks: nextD2 };
        return draft;
      }
    );
  }

  // 8. RUNAS — Combos com Raiva (2× Raiva BiS, 1× Raiva + Destruição/Caçada/Punição/Firmeza) + Destruição + +10
  const runeItems = Array.isArray(charState?.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];

  const countRuneSet = (setId) => runeItems.filter((r) => r && r.setId === setId).length;
  const raivaCount = countRuneSet('raiva');
  const destruicaoCount = countRuneSet('destruicao');
  const cacadaCount = countRuneSet('cacada');
  const punicaoCount = countRuneSet('punicao');
  const firmezaCount = countRuneSet('firmeza');

  const RUNE_SET_LABELS = {
    raiva: 'Raiva',
    destruicao: 'Destruição',
    cacada: 'Caçada',
    punicao: 'Punição',
    firmeza: 'Firmeza',
  };

  /**
   * Aplica um plano de conjuntos nas 5 runas (ex.: [{ setId: 'raiva', count: 4 }]),
   * preservando atributos/nível das runas já equipadas e mantendo livres os slots restantes.
   */
  const applyRuneSetPlan = (draft, plan) => {
    const nextRunes = Array.isArray(draft.runeItems)
      ? [...draft.runeItems]
      : [null, null, null, null, null];
    while (nextRunes.length < 5) nextRunes.push(null);

    const lockedSlots = new Set();
    const neededBySet = plan.map((p) => ({ ...p }));

    // 1) Mantém slots que já pertencem a algum conjunto desejado
    for (const entry of neededBySet) {
      for (let i = 0; i < 5 && entry.count > 0; i += 1) {
        if (!lockedSlots.has(i) && nextRunes[i]?.setId === entry.setId) {
          lockedSlots.add(i);
          entry.count -= 1;
        }
      }
    }

    // 2) Preenche o restante preferindo slots já equipados (para preservar stats) ou vazios
    for (const entry of neededBySet) {
      const label = RUNE_SET_LABELS[entry.setId] || entry.setId;
      for (let i = 0; i < 5 && entry.count > 0; i += 1) {
        if (lockedSlots.has(i)) continue;
        if (nextRunes[i]) {
          nextRunes[i] = { ...nextRunes[i], setId: entry.setId };
        } else {
          nextRunes[i] = {
            id: `sim_rune_${entry.setId}_${i}`,
            name: `Runa ${label}`,
            setId: entry.setId,
            rarity: 'lendario',
            tier: 'T4',
            level: 0,
            primaryStat: null,
            secondaries: [],
          };
        }
        lockedSlots.add(i);
        entry.count -= 1;
      }
    }

    draft.runeItems = nextRunes;
    return draft;
  };

  // 2× Raiva (4 peças) + 1 Runa Livre — BiS de dano real in-game
  if (raivaCount < 4) {
    evaluate(
      {
        id: 'rune_combo_2x_raiva',
        category: 'runes',
        tag: 'BiS Dano',
        title: 'Combo 2× Raiva (4p) + 1 Runa Livre',
        description:
          'Ativa 2 conjuntos de Raiva (+10% de dano real em missão) e deixa 1 slot livre para sua runa com melhores status.',
        inGameEffectLabel: '+10% Dano in-game',
        allowZeroAtDelta: true,
        isBundle: true,
      },
      (draft) => applyRuneSetPlan(draft, [{ setId: 'raiva', count: 4 }])
    );
  }

  // 1× Raiva (2p) + Destruição (3p) — Híbrido AT + Dano in-game
  if (!(raivaCount >= 2 && destruicaoCount >= 3)) {
    evaluate(
      {
        id: 'rune_combo_raiva_destruicao',
        category: 'runes',
        tag: 'Híbrido',
        title: 'Combo 1× Raiva (2p) + Destruição (3p)',
        description:
          'Combina +5% de dano em missão (Raiva 2p) com +18.80% de Dano Crítico no Status (Destruição 3p).',
        inGameEffectLabel: '+5% Dano in-game',
        allowZeroAtDelta: true,
        isBundle: true,
      },
      (draft) =>
        applyRuneSetPlan(draft, [
          { setId: 'raiva', count: 2 },
          { setId: 'destruicao', count: 3 },
        ])
    );
  }

  // 1× Raiva (2p) + Caçada (3p) — Dano constante + Burst (>80% HP)
  if (!(raivaCount >= 2 && cacadaCount >= 3)) {
    evaluate(
      {
        id: 'rune_combo_raiva_cacada',
        category: 'runes',
        tag: 'Burst',
        title: 'Combo 1× Raiva (2p) + Caçada (3p)',
        description:
          'Combina +5% de dano constante (Raiva 2p) com +10% de dano em inimigos acima de 80% de HP (Caçada 3p).',
        inGameEffectLabel: '+5% Dano • +10% (>80% HP)',
        allowZeroAtDelta: true,
        isBundle: true,
      },
      (draft) =>
        applyRuneSetPlan(draft, [
          { setId: 'raiva', count: 2 },
          { setId: 'cacada', count: 3 },
        ])
    );
  }

  // 1× Raiva (2p) + Punição (3p) — Dano constante + Execução (<30% HP)
  if (!(raivaCount >= 2 && punicaoCount >= 3)) {
    evaluate(
      {
        id: 'rune_combo_raiva_punicao',
        category: 'runes',
        tag: 'Execução',
        title: 'Combo 1× Raiva (2p) + Punição (3p)',
        description:
          'Combina +5% de dano constante (Raiva 2p) com +10% de dano em chefes abaixo de 30% de HP (Punição 3p).',
        inGameEffectLabel: '+5% Dano • +10% (<30% HP)',
        allowZeroAtDelta: true,
        isBundle: true,
      },
      (draft) =>
        applyRuneSetPlan(draft, [
          { setId: 'raiva', count: 2 },
          { setId: 'punicao', count: 3 },
        ])
    );
  }

  // 1× Raiva (2p) + Firmeza (2p) + 1 Runa Livre — Harrier / Contaminação
  if (!(raivaCount >= 2 && firmezaCount >= 2)) {
    evaluate(
      {
        id: 'rune_combo_raiva_firmeza',
        category: 'runes',
        tag: 'Harrier',
        title: 'Combo 1× Raiva (2p) + Firmeza (2p) + 1 Livre',
        description:
          'Combina +5% de dano em missão (Raiva 2p) com +2.50% Resistência a Contaminação no Status (Firmeza 2p) e 1 slot livre.',
        inGameEffectLabel: '+5% Dano • +2.5% Contam.',
        allowZeroAtDelta: true,
        isBundle: true,
      },
      (draft) =>
        applyRuneSetPlan(draft, [
          { setId: 'raiva', count: 2 },
          { setId: 'firmeza', count: 2 },
        ])
    );
  }

  // Destruição (3p) isolado (caso o jogador queira apenas subir AT no Status)
  if (destruicaoCount < 3) {
    const needed = 3 - destruicaoCount;
    evaluate(
      {
        id: 'rune_set_destruicao',
        category: 'runes',
        title: 'Ativar Conjunto de Runa Destruição (3p)',
        description: `Ajusta ${needed} slot(s) de runa para o conjunto Destruição (+18.80% Dano Crítico no status).`,
      },
      (draft) => applyRuneSetPlan(draft, [{ setId: 'destruicao', count: 3 }])
    );
  }

  const upgradableRunes = runeItems
    .map((r, idx) => ({ r, idx }))
    .filter(({ r }) => r && (Number(r.level) || 0) < 10);
  if (upgradableRunes.length > 0) {
    evaluate(
      {
        id: 'runes_all_plus10',
        category: 'runes',
        title: `Fortalecer ${upgradableRunes.length} runa(s) equipada(s) para +10`,
        description: 'Eleva o nível das runas equipadas para +10 para maximizar seus atributos primários.',
        isBundle: upgradableRunes.length > 1,
      },
      (draft) => {
        const nextRunes = Array.isArray(draft.runeItems) ? [...draft.runeItems] : [];
        for (const { idx } of upgradableRunes) {
          if (nextRunes[idx]) {
            nextRunes[idx] = { ...nextRunes[idx], level: 10 };
          }
        }
        draft.runeItems = nextRunes;
        return draft;
      }
    );
  }

  // 9. TÍTULOS — Até 3 melhores títulos ofensivos para o personagem
  const rankedTitles = [];
  for (const title of TOP_OFFENSIVE_TITLES) {
    if (charState?.title?.id === title.id) continue;
    const testDraft = cloneState(charState);
    testDraft.title = title;
    const testStats = calculateCharacterStats(
      testDraft,
      characterType,
      accountCollections,
      charactersState
    );
    const delta = (testStats.totalAttack || 0) - baseTotalAttack;
    if (delta > 0) {
      rankedTitles.push({ title, delta });
    }
  }
  rankedTitles.sort((a, b) => b.delta - a.delta);

  const currentTitleName = charState?.title?.name || 'Sem título';
  for (const { title } of rankedTitles.slice(0, 3)) {
    evaluate(
      {
        id: `title_${title.id}`,
        category: 'title',
        title: `Equipar título "${title.name}"`,
        description: `${currentTitleName} → ${title.name}`,
      },
      (draft) => {
        draft.title = cloneState(title);
        return draft;
      }
    );
  }

  suggestions.sort((a, b) => b.deltaTotalAttack - a.deltaTotalAttack);

  return {
    baseTotalAttack,
    suggestions,
  };
}
