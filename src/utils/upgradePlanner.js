import { D1_TREE_NODES, D2_TREE_NODES } from '../constants/awakeningCatalog';
import {
  ALL_EQUIPMENT_SLOTS,
  getEquipmentPresetItems,
  isVoidEquipmentItem,
} from '../constants/equipmentCatalog';
import {
  EQUIPMENT_RARITIES,
  FORTIFIABLE_SLOT_KEYS,
} from '../constants/equipmentSystem';
import {
  getCardSlotGroupForEquipmentSlot,
  MONSTER_CARDS_CATALOG,
} from '../constants/monsterCardsCatalog';
import { TITLES_CATALOG } from '../constants/titlesCatalog';
import { calculateCharacterStats } from './calculations';

export const UPGRADE_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'stones', label: 'Pedras' },
  { id: 'cards', label: 'Cartas' },
  { id: 'void', label: 'Vazio Ancestral' },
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
      for (const c of sorted.slice(0, 2)) {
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
  return [...TITLES_CATALOG].sort((a, b) => scoreTitle(b) - scoreTitle(a)).slice(0, 8);
})();

function toEquippedCard(card) {
  return {
    cardId: card.id,
    name: card.name,
    image: card.image,
    origin: card.origin,
    slotGroup: card.slotGroup,
    stats: card.stats.map((s) => ({ key: s.key, value: s.value })),
  };
}

/**
 * Analisa a build atual do personagem e ranqueia as melhorias que geram maior ganho de Ataque Total (AT).
 */
export function analyzeCharacterUpgrades(
  charState,
  characterType = 'MP',
  accountCollections = null,
  charactersState = null
) {
  const baseStats = calculateCharacterStats(
    charState,
    characterType,
    accountCollections,
    charactersState
  );
  const baseTotalAttack = baseStats.totalAttack || 0;
  const suggestions = [];

  const evaluate = (meta, applyUpgrade) => {
    const nextState = applyUpgrade(cloneState(charState));
    const nextStats = calculateCharacterStats(
      nextState,
      characterType,
      accountCollections,
      charactersState
    );
    const deltaTotalAttack = (nextStats.totalAttack || 0) - baseTotalAttack;
    if (deltaTotalAttack <= 0) return;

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

  // 1. PEDRAS DE FORTIFICAÇÃO (individual + pacote completo)
  const upgradableStoneSlots = [];
  for (const slotKey of FORTIFIABLE_SLOT_KEYS) {
    const item = equipment[slotKey];
    if (!item || typeof item !== 'object') continue;
    const rarity = item.rarity || 'epico';
    const maxLevel = EQUIPMENT_RARITIES[rarity]?.maxStoneLevel ?? 17;
    const currentLevel = item.stone ? Number(item.stone.level) || 0 : -1;
    if (currentLevel >= maxLevel) continue;

    upgradableStoneSlots.push({ slotKey, item, maxLevel, currentLevel });

    const fromLabel = currentLevel < 0 ? 'Sem pedra' : `+${currentLevel}`;
    const slotLabel = SLOT_LABELS[slotKey] || slotKey;
    const extraCritNote =
      maxLevel === 18 && currentLevel < 18 ? ' (inclui +3% Crítico do +18 Ancestral)' : '';

    evaluate(
      {
        id: `stone_${slotKey}_${maxLevel}`,
        category: 'stones',
        title: `Pedra +${maxLevel} em ${slotLabel}`,
        description: `${item.name}: ${fromLabel} → +${maxLevel}${extraCritNote}`,
      },
      (draft) => {
        const cur = draft.equipment?.[slotKey];
        if (!cur) return draft;
        draft.equipment[slotKey] = {
          ...cur,
          stone: {
            level: maxLevel,
            propertyId: cur.stone?.propertyId || '',
          },
        };
        return draft;
      }
    );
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

  // 2. CARTAS DE MONSTRO (melhor carta compatível por peça equipada)
  for (const slotKey of FORTIFIABLE_SLOT_KEYS) {
    const item = equipment[slotKey];
    if (!item || typeof item !== 'object') continue;
    const rarity = item.rarity || 'epico';
    const cardSlots = EQUIPMENT_RARITIES[rarity]?.cardSlots ?? 2;
    const groupKey = getCardSlotGroupForEquipmentSlot(slotKey);
    const candidates = TOP_CARDS_BY_GROUP[groupKey] || [];
    if (candidates.length === 0) continue;

    // Descobre qual carta do grupo gera mais AT quando preenchida nos slots desta peça
    let bestCard = null;
    let bestDelta = 0;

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
      const delta = (testStats.totalAttack || 0) - baseTotalAttack;
      if (delta > bestDelta) {
        bestDelta = delta;
        bestCard = card;
      }
    }

    if (bestCard && bestDelta > 0) {
      const currentCardsCount = Array.isArray(item.cards)
        ? item.cards.filter((c) => c && typeof c === 'object').length
        : 0;
      const slotLabel = SLOT_LABELS[slotKey] || slotKey;
      const actionLabel =
        currentCardsCount < cardSlots
          ? `Preencher ${cardSlots}× "${bestCard.name}" em ${slotLabel}`
          : `Otimizar cartas de ${slotLabel} para ${cardSlots}× "${bestCard.name}"`;

      evaluate(
        {
          id: `card_${slotKey}_${bestCard.id}`,
          category: 'cards',
          title: actionLabel,
          description: `${item.name} (${currentCardsCount}/${cardSlots} cartas atuais) → ${cardSlots}× ${bestCard.name}`,
        },
        (draft) => {
          const cur = draft.equipment?.[slotKey];
          if (!cur) return draft;
          draft.equipment[slotKey] = {
            ...cur,
            cards: Array.from({ length: cardSlots }, () => toEquippedCard(bestCard)),
          };
          return draft;
        }
      );
    }
  }

  // 3. PEÇAS DO VAZIO ANCESTRAL (comparando troca de peça mantendo pedra/cartas se existirem)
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

  // 4. DESPERTAR (próxima Skill do D1 e D2)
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
        // Requisito mínimo do D2: passar pelo caminho do D1 até Skill 2 (índice 4)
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

  // 5. RUNAS — Conjunto de Destruição (+18.8% Dano Crítico com 3 runas)
  const runeItems = Array.isArray(charState?.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];
  const destructionCount = runeItems.filter((r) => r && r.setId === 'destruicao').length;
  if (destructionCount < 3) {
    const needed = 3 - destructionCount;
    evaluate(
      {
        id: 'rune_set_destruicao',
        category: 'runes',
        title: 'Ativar Conjunto de Runa Destruição (3p)',
        description: `Ajusta ${needed} slot(s) de runa para o conjunto Destruição (+18.80% Dano Crítico no status).`,
      },
      (draft) => {
        const nextRunes = Array.isArray(draft.runeItems)
          ? [...draft.runeItems]
          : [null, null, null, null, null];
        let remaining = needed;
        // Primeiro tenta usar slots vazios; depois ajusta slots existentes que não são destruição
        for (let i = 0; i < 5 && remaining > 0; i += 1) {
          if (!nextRunes[i]) {
            nextRunes[i] = {
              id: `sim_rune_${i}`,
              name: 'Runa Destruição',
              setId: 'destruicao',
              rarity: 'lendario',
              tier: 'T4',
              level: 0,
              primaryStat: null,
              secondaries: [],
            };
            remaining -= 1;
          }
        }
        for (let i = 0; i < 5 && remaining > 0; i += 1) {
          if (nextRunes[i] && nextRunes[i].setId !== 'destruicao') {
            nextRunes[i] = { ...nextRunes[i], setId: 'destruicao' };
            remaining -= 1;
          }
        }
        draft.runeItems = nextRunes;
        return draft;
      }
    );
  }

  // 6. TÍTULO — Melhor título ofensivo para o personagem
  let bestTitle = null;
  let bestTitleDelta = 0;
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
    if (delta > bestTitleDelta) {
      bestTitleDelta = delta;
      bestTitle = title;
    }
  }

  if (bestTitle && bestTitleDelta > 0) {
    const currentTitleName = charState?.title?.name || 'Sem título';
    evaluate(
      {
        id: `title_${bestTitle.id}`,
        category: 'title',
        title: `Equipar título "${bestTitle.name}"`,
        description: `${currentTitleName} → ${bestTitle.name}`,
      },
      (draft) => {
        draft.title = cloneState(bestTitle);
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
