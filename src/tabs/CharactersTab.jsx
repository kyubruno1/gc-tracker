import { CharacterNotes } from '../components/CharacterNotes';
import { PngButton } from '../components/ShareImages';
import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { AwakeningTreePanel } from '../components/characters/AwakeningTreePanel';
import { ChaseLevelPanel } from '../components/characters/ChaseLevelPanel';
import {
  CharacterShowcase,
  EquipmentSlotButton,
  SubTabIcon,
  TitleSlotCard,
  TrashIcon,
} from '../components/characters/EquipmentSlotComponents';
import { RunesPanel } from '../components/characters/RunesPanel';
import { SimulatorBanner } from '../components/characters/SimulatorBanner';
import { StatBreakdownPanel } from '../components/characters/StatBreakdownPanel';
import { EquipmentPickerModal } from '../components/modals/EquipmentPickerModal';
import { CharacterAvatar } from '../components/ui/CharacterAvatar';
import { InterfaceContext } from '../components/InterfaceContext';
import { themeVars } from '../utils/interface';
import {
  CHARACTER_SUBTABS,
  EQUIPMENT_LEFT_SLOTS,
  EQUIPMENT_RIGHT_ROWS,
  EQUIPMENT_SET_PRESETS,
  EQUIPMENT_SLOT_TO_VOID_PIECE,
  EQUIPMENT_WEAPON_SLOT,
  PET_SLOT,
  TITLE_SLOT,
  VISUAL_RIGHT_ROWS,
  VISUAL_TRAJE_SLOT,
  getEarringMilestoneKey,
  getEquipmentPresetItems,
  isVoidEquipmentItem,
} from '../constants/equipmentCatalog';
import {
  calculateEquipmentSetEffects,
  applyBisProperties,
  DEFAULT_EQUIPMENT_PREFS,
  ROLL_LABELS,
  canItemEditProperties,
  canSlotHaveStoneAndCards,
  getEquipmentRarityMeta,
  inferEquipmentRarity,
} from '../constants/equipmentSystem';
import {
  VISUAL_SET_PRESETS,
  calculateVisualSetEffects,
  getVisualPresetItems,
} from '../constants/visualCatalog';
import { resolveEquipmentImageSrc } from '../constants/equipmentImages';
import {
  calculateCharacterStats,
  calculateCharacterStatsBreakdown,
} from '../utils/calculations';
import { renderCharacterCard } from '../utils/exportCharacterCard';

function PetSlotThumb({ pet }) {
  const [imgErr, setImgErr] = useState(false);
  const src = pet ? resolveEquipmentImageSrc(pet, 'pet') : null;
  useEffect(() => {
    setImgErr(false);
  }, [src]);
  if (!src || imgErr) return <SubTabIcon id="pet" />;
  return (
    <img
      src={src}
      alt={pet.name || 'Mascote'}
      onError={() => setImgErr(true)}
      className="w-16 h-16 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
    />
  );
}

const EquipmentCustomizeModal = lazy(() =>
  import('../components/modals/EquipmentCustomizeModal').then((m) => ({
    default: m.EquipmentCustomizeModal,
  }))
);

const TitlePickerModal = lazy(() =>
  import('../components/modals/TitlePickerModal').then((m) => ({
    default: m.TitlePickerModal,
  }))
);
const UpgradePlannerModal = lazy(() =>
  import('../components/modals/UpgradePlannerModal').then((m) => ({
    default: m.UpgradePlannerModal,
  }))
);
const BuildShareModal = lazy(() =>
  import('../components/modals/BuildShareModal').then((m) => ({
    default: m.BuildShareModal,
  }))
);
const BuildCompareModal = lazy(() =>
  import('../components/modals/BuildCompareModal').then((m) => ({
    default: m.BuildCompareModal,
  }))
);

const SUBTAB_HINTS = {
  equipment: 'Clique no slot para trocar • Passe o mouse para Cartas (azul), Pedra (âmbar) e Propriedades (roxo)',
  visual: 'Clique em um slot para escolher o visual ou título',
  pet: 'Clique no slot para selecionar o mascote do personagem',
  runes: 'Clique em um dos 5 formatos de runa para configurar conjunto, raridade, nível e atributos',
  awakening: 'Clique nos núcleos em ordem para ativar e configurar propriedades',
  chase: 'Distribua livremente os Pontos Chase em Comum, Missão e Suporte',
};

function cloneCharState(st) {
  if (!st) return st;
  return JSON.parse(JSON.stringify(st));
}

export function CharactersTab({
  filteredCharacters,
  saveData,
  updateCharacter: commitCharacterUpdate,
  toggleCharacterFavorite,
  incoming, onDismissIncoming,
  focusCharId,
  onCharacterChange,
  onUpdateChaseAccount,
  onApplyChaseToAll,
  forcedSubTab = null,
}) {
  const prefs = saveData.equipmentPrefs ?? DEFAULT_EQUIPMENT_PREFS;
  const ui = React.useContext(InterfaceContext);
  const { critLimit } = prefs;
  const [selectedCharId, setSelectedCharId] = useState(
    () => focusCharId || filteredCharacters[0]?.id || 'elesis'
  );
  const [internalSubTab, setInternalSubTab] = useState('equipment');
  const activeSubTab = forcedSubTab || internalSubTab;
  const setActiveSubTab = setInternalSubTab;
  const [pickerState, setPickerState] = useState(null);
  const [customizeState, setCustomizeState] = useState(null);
  const [titlePickerOpen, setTitlePickerOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [presetKeepEquipped, setPresetKeepEquipped] = useState(true);
  const [bulkMenuOpen, setBulkMenuOpen] = useState(false);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);
  const [sidebarSortByAt, setSidebarSortByAt] = useState(false);
  const [simState, setSimState] = useState(null);
  const [breakdownStat, setBreakdownStat] = useState(null);
  const [upgradePlannerOpen, setUpgradePlannerOpen] = useState(false);
  const [sharing, setShareModalOpen] = useState(false);
  const receivedCode = incoming?.characterId === selectedCharId ? incoming.code : '';
  const shareModalOpen = sharing || Boolean(receivedCode);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [profileCopyFeedback, setProfileCopyFeedback] = useState(false);

  useEffect(() => {
    if (focusCharId && filteredCharacters.some((c) => c.id === focusCharId)) {
      setSelectedCharId(focusCharId);
    }
  }, [focusCharId, filteredCharacters]);

  useEffect(() => {
    if (
      filteredCharacters.length > 0 &&
      !filteredCharacters.some((c) => c.id === selectedCharId)
    ) {
      setSelectedCharId(filteredCharacters[0].id);
    }
  }, [filteredCharacters, selectedCharId]);

  useEffect(() => {
    setPresetMenuOpen(false);
    setBulkMenuOpen(false);
    setCopyMenuOpen(false);
  }, [selectedCharId, activeSubTab]);

  useEffect(() => {
    if (!presetMenuOpen && !bulkMenuOpen && !copyMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setPresetMenuOpen(false);
        setBulkMenuOpen(false);
        setCopyMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [presetMenuOpen, bulkMenuOpen, copyMenuOpen]);

  useEffect(() => {
    setSimState((prev) => (prev && prev.charId !== selectedCharId ? null : prev));
  }, [selectedCharId]);

  // Pré-calcula os status de todos os personagens exibidos (fixa ★ Mains no topo, respeitando Ordem ou Maior AT)
  const sidebarEntries = useMemo(() => {
    const list = filteredCharacters.map((char, idx) => {
      const st = saveData.characters[char.id];
      const charStats = calculateCharacterStats(
        st,
        char.resourceType || 'MP',
        saveData.accountCollections,
        saveData.characters
      );
      return { char, st, charStats, idx };
    });
    return [...list].sort((a, b) => {
      const favDiff = (b.st?.favorite ? 1 : 0) - (a.st?.favorite ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      if (sidebarSortByAt) {
        return b.charStats.totalAttack - a.charStats.totalAttack;
      }
      return a.idx - b.idx;
    });
  }, [filteredCharacters, saveData.characters, saveData.accountCollections, sidebarSortByAt]);

  const selectedChar =
    filteredCharacters.find((c) => c.id === selectedCharId) || filteredCharacters[0];

  const realCharState = selectedChar ? saveData.characters[selectedChar.id] : null;
  const isSimulating = Boolean(simState && selectedChar && simState.charId === selectedChar.id);
  const charState = isSimulating ? simState.draft : realCharState;

  const updateCharacter = useCallback(
    (charId, updater, bulk = false) => {
      if (isSimulating && charId === selectedChar?.id) {
        setSimState((prev) => {
          if (!prev || prev.charId !== charId) return prev;
          const nextDraft = typeof updater === 'function' ? updater(prev.draft) : updater;
          return { ...prev, draft: nextDraft };
        });
        return;
      }
      commitCharacterUpdate(charId, updater, bulk);
    },
    [isSimulating, selectedChar?.id, commitCharacterUpdate]
  );

  const handleToggleSimulation = () => {
    if (!selectedChar || !realCharState) return;
    if (isSimulating) {
      setSimState(null);
      return;
    }
    setSimState({
      charId: selectedChar.id,
      snapshot: cloneCharState(realCharState),
      draft: cloneCharState(realCharState),
    });
  };

  const handleApplySimulation = () => {
    if (!isSimulating || !simState) return;
    commitCharacterUpdate(simState.charId, prev => ({ ...cloneCharState(simState.draft), notes: prev.notes, favorite: prev.favorite }), true);
    setSimState(null);
  };

  const handleDiscardSimulation = () => {
    setSimState(null);
  };

  const handleSimulateUpgrade = (suggestion) => {
    if (!selectedChar || !realCharState || typeof suggestion?.applyUpgrade !== 'function') return;
    setSimState((prev) => {
      const baseSnapshot =
        prev && prev.charId === selectedChar.id ? prev.snapshot : cloneCharState(realCharState);
      const currentDraft =
        prev && prev.charId === selectedChar.id
          ? cloneCharState(prev.draft)
          : cloneCharState(realCharState);
      const nextDraft = suggestion.applyUpgrade(currentDraft);
      return {
        charId: selectedChar.id,
        snapshot: baseSnapshot,
        draft: nextDraft,
      };
    });
    setUpgradePlannerOpen(false);
  };

  const activeProfileIndex = Number(charState?.activeProfileIndex) === 1 ? 1 : 0;

  const extractProfileSnapshot = (st) => ({
    equipment: cloneCharState(st?.equipment || {}),
    visual: cloneCharState(st?.visual || {}),
    runeItems: cloneCharState(
      Array.isArray(st?.runeItems) ? st.runeItems : [null, null, null, null, null]
    ),
    title: cloneCharState(st?.title || null),
  });

  const handleSwitchBuildProfile = (targetIdx) => {
    if (!selectedChar || targetIdx === activeProfileIndex) return;
    updateCharacter(selectedChar.id, (prev) => {
      const curIdx = Number(prev?.activeProfileIndex) === 1 ? 1 : 0;
      const existingProfiles = Array.isArray(prev?.buildProfiles)
        ? [...prev.buildProfiles]
        : [null, null];
      existingProfiles[curIdx] = extractProfileSnapshot(prev);
      const targetProfile = existingProfiles[targetIdx] || {
        equipment: {},
        visual: {},
        runeItems: [null, null, null, null, null],
        title: null,
      };
      return {
        ...prev,
        activeProfileIndex: targetIdx,
        buildProfiles: existingProfiles,
        equipment: cloneCharState(targetProfile.equipment || {}),
        visual: cloneCharState(targetProfile.visual || {}),
        runeItems: cloneCharState(
          Array.isArray(targetProfile.runeItems)
            ? targetProfile.runeItems
            : [null, null, null, null, null]
        ),
        title: cloneCharState(targetProfile.title || null),
      };
    });
  };

  const handleCloneProfileToOther = () => {
    if (!selectedChar) return;
    const otherIdx = activeProfileIndex === 0 ? 1 : 0;
    updateCharacter(selectedChar.id, (prev) => {
      const snap = extractProfileSnapshot(prev);
      const existingProfiles = Array.isArray(prev?.buildProfiles)
        ? [...prev.buildProfiles]
        : [null, null];
      existingProfiles[activeProfileIndex] = snap;
      existingProfiles[otherIdx] = cloneCharState(snap);
      return {
        ...prev,
        buildProfiles: existingProfiles,
      };
    }, true);
    setProfileCopyFeedback(true);
    setTimeout(() => setProfileCopyFeedback(false), 1800);
  };

  const applyImportedBuildFields = (base, importedBuild) => ({
    ...base,
    equipment: cloneCharState(importedBuild.equipment || {}),
    visual: cloneCharState(importedBuild.visual || {}),
    pet: cloneCharState(importedBuild.pet || null),
    title: cloneCharState(importedBuild.title || null),
    runeItems: cloneCharState(
      Array.isArray(importedBuild.runeItems)
        ? importedBuild.runeItems
        : [null, null, null, null, null]
    ),
    ...(importedBuild.awakening ? { awakening: cloneCharState(importedBuild.awakening) } : {}),
    ...(importedBuild.chaseLevel ? { chaseLevel: cloneCharState(importedBuild.chaseLevel) } : {}),
  });

  const handleSimulateImportedBuild = (decoded) => {
    if (!selectedChar || !realCharState || !decoded?.build) return;
    setSimState((prev) => {
      const baseSnapshot =
        prev && prev.charId === selectedChar.id ? prev.snapshot : cloneCharState(realCharState);
      const nextDraft = applyImportedBuildFields(cloneCharState(realCharState), decoded.build);
      return {
        charId: selectedChar.id,
        snapshot: baseSnapshot,
        draft: nextDraft,
      };
    });
  };

  const handleApplyImportedBuild = (decoded) => {
    if (!selectedChar || !decoded?.build) return;
    updateCharacter(selectedChar.id, (prev) => applyImportedBuildFields(prev, decoded.build), true);
  };

  const effectiveCharactersMap = useMemo(() => {
    if (!isSimulating || !selectedChar) return saveData.characters;
    return { ...saveData.characters, [selectedChar.id]: simState.draft };
  }, [isSimulating, selectedChar, saveData.characters, simState?.draft]);

  const { stats, sources: statSources, sourceDetails: statSourceDetails } = useMemo(
    () =>
      calculateCharacterStatsBreakdown(
        charState,
        selectedChar?.resourceType || 'MP',
        saveData.accountCollections,
        effectiveCharactersMap
      ),
    [charState, selectedChar?.resourceType, saveData.accountCollections, effectiveCharactersMap]
  );

  const snapshotStats = useMemo(() => {
    if (!isSimulating || !simState?.snapshot) return null;
    return calculateCharacterStats(
      simState.snapshot,
      selectedChar?.resourceType || 'MP',
      saveData.accountCollections,
      saveData.characters
    );
  }, [isSimulating, simState?.snapshot, selectedChar?.resourceType, saveData.accountCollections, saveData.characters]);

  const equipmentSetEffects = useMemo(
    () => calculateEquipmentSetEffects(charState?.equipment),
    [charState?.equipment]
  );

  const visualSetEffects = useMemo(
    () => calculateVisualSetEffects(charState?.visual),
    [charState?.visual]
  );

  // Auditoria rápida dos equipamentos equipados (cartas vazias, propriedades incompletas, pedras +0)
  const equipmentAudit = useMemo(() => {
    const eqMap = charState?.equipment || {};
    const allSlots = [
      ...EQUIPMENT_LEFT_SLOTS,
      EQUIPMENT_WEAPON_SLOT,
      ...EQUIPMENT_RIGHT_ROWS.flat(),
    ];
    let equippedCount = 0;
    let emptyCardSlots = 0;
    const missingCardLabels = [];
    const incompletePropLabels = [];
    const missingStoneLabels = [];

    for (const slot of allSlots) {
      const item = eqMap[slot.key];
      if (!item) continue;
      equippedCount += 1;
      const rarityMeta = getEquipmentRarityMeta(inferEquipmentRarity(item));
      const fortifiable = canSlotHaveStoneAndCards(slot.key);

      if (fortifiable) {
        const filledCards = Array.isArray(item.cards)
          ? item.cards
              .slice(0, rarityMeta.cardSlots)
              .filter(
                (c) =>
                  c &&
                  ((Array.isArray(c.stats) && c.stats.some((s) => s && s.key && Number(s.value) > 0)) ||
                    Boolean(c.cardId))
              ).length
          : 0;
        const missing = Math.max(0, rarityMeta.cardSlots - filledCards);
        if (missing > 0) {
          emptyCardSlots += missing;
          missingCardLabels.push(`${slot.label} (${filledCards}/${rarityMeta.cardSlots})`);
        }

        const hasStoneEquipped =
          Boolean(item.stone && typeof item.stone === 'object') || Number(item.enhancement) > 0;
        if (!hasStoneEquipped) {
          missingStoneLabels.push(slot.label);
        }
      }

      if (canItemEditProperties(slot.key, item)) {
        const filledProps = Array.isArray(item.properties)
          ? item.properties.slice(0, rarityMeta.propertySlots).filter((p) => p && p.key).length
          : 0;
        if (filledProps < rarityMeta.propertySlots) {
          incompletePropLabels.push(`${slot.label} (${filledProps}/${rarityMeta.propertySlots})`);
        }
      }
    }

    return {
      equippedCount,
      emptyCardSlots,
      missingCardLabels,
      incompletePropLabels,
      missingStoneLabels,
    };
  }, [charState?.equipment]);

  if (!selectedChar || !charState) return null;

  const isVisual = activeSubTab === 'visual';
  const activeSlotMap = isVisual ? charState.visual || {} : charState.equipment || {};
  const wrathRunes = Array.isArray(charState.wrathRunes)
    ? charState.wrathRunes
    : [false, false, false, false, false];
  const runeItems = Array.isArray(charState.runeItems)
    ? charState.runeItems
    : [null, null, null, null, null];

  const simulateDeltaTotalAttack = (category, slotKey, candidateItem) => {
    if (!candidateItem || !['equipment', 'visual', 'pet'].includes(category)) return null;
    let nextCharState = charState;
    if (category === 'equipment') {
      nextCharState = {
        ...charState,
        equipment: { ...(charState.equipment || {}), [slotKey]: candidateItem },
      };
    } else if (category === 'visual') {
      nextCharState = {
        ...charState,
        visual: { ...(charState.visual || {}), [slotKey]: candidateItem },
      };
    } else if (category === 'pet') {
      nextCharState = { ...charState, pet: candidateItem };
    }
    const nextStats = calculateCharacterStats(
      nextCharState,
      selectedChar.resourceType || 'MP',
      saveData.accountCollections,
      saveData.characters
    );
    return {
      nextTotalAttack: nextStats.totalAttack,
      delta: nextStats.totalAttack - stats.totalAttack,
    };
  };

  const handleEquipPreset = (presetId) => {
    const presetItems = getEquipmentPresetItems(presetId);
    const entries = Object.entries(presetItems);
    if (entries.length === 0) return;

    updateCharacter(selectedChar.id, (prev) => {
      const nextEquipment = { ...(prev.equipment || {}) };
      const nextVoidSet = { ...(prev.voidSet || {}) };
      const nextVoidAcc = { ...(prev.voidAcc || {}) };
      let voidSetTouched = false;
      let voidAccTouched = false;

      for (const [slotKey, catalogItem] of entries) {
        if (presetKeepEquipped && nextEquipment[slotKey]) continue;
        nextEquipment[slotKey] = catalogItem;
        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(catalogItem)) {
          if (voidMapping.group === 'voidSet') {
            nextVoidSet[voidMapping.key] = true;
            voidSetTouched = true;
          } else if (voidMapping.group === 'voidAcc') {
            nextVoidAcc[voidMapping.key] = true;
            voidAccTouched = true;
          }
        }
      }

      return {
        ...prev,
        equipment: nextEquipment,
        ...(voidSetTouched ? { voidSet: nextVoidSet } : {}),
        ...(voidAccTouched ? { voidAcc: nextVoidAcc } : {}),
      };
    }, true);

    setPresetMenuOpen(false);
  };

  const handleEquipVisualPreset = (presetId) => {
    const presetItems = getVisualPresetItems(presetId);
    const entries = Object.entries(presetItems);
    if (entries.length === 0) return;
    updateCharacter(selectedChar.id, (prev) => {
      const nextVisual = { ...(prev.visual || {}) };
      for (const [slotKey, item] of entries) {
        nextVisual[slotKey] = item;
      }
      return { ...prev, visual: nextVisual };
    }, true);
    setPresetMenuOpen(false);
  };

  const handleClearAllVisual = () => {
    updateCharacter(selectedChar.id, (prev) => ({
      ...prev,
      visual: {},
    }), true);
  };

  // Pedra em lote: '17' aplica +17 em todas as peças fortificáveis equipadas; 'max' aplica +18 nos Ancestrais e +17 nos demais
  const handleBulkApplyStone = (mode = '17') => {
    updateCharacter(selectedChar.id, (prev) => {
      const prevEq = prev.equipment || {};
      const nextEq = { ...prevEq };
      let changed = false;

      let weaponHit17 = false;
      for (const [slotKey, item] of Object.entries(prevEq)) {
        if (!item || !canSlotHaveStoneAndCards(slotKey)) continue;
        const rarityMeta = getEquipmentRarityMeta(inferEquipmentRarity(item));
        const targetLevel =
          mode === 'max' ? rarityMeta.maxStoneLevel : Math.min(17, rarityMeta.maxStoneLevel);
        nextEq[slotKey] = {
          ...item,
          stone: {
            level: targetLevel,
            propertyId: item.stone?.propertyId || '',
          },
          enhancement: targetLevel > 0 ? targetLevel : undefined,
        };
        if (slotKey === 'arma' && targetLevel >= 17) {
          weaponHit17 = true;
        }
        changed = true;
      }

      if (!changed) return prev;
      return {
        ...prev,
        equipment: nextEq,
        ...(weaponHit17
          ? { milestones: { ...(prev.milestones || {}), arma17: true } }
          : {}),
      };
    }, true);
    setBulkMenuOpen(false);
  };

  // Limpezas em lote: remover todas as pedras, cartas, propriedades ou desequipar tudo
  const handleBulkClearStones = () => {
    updateCharacter(selectedChar.id, (prev) => {
      const prevEq = prev.equipment || {};
      const nextEq = { ...prevEq };
      let changed = false;
      for (const [slotKey, item] of Object.entries(prevEq)) {
        if (!item || !canSlotHaveStoneAndCards(slotKey)) continue;
        if (item.stone || item.enhancement) {
          nextEq[slotKey] = { ...item, stone: null, enhancement: undefined };
          changed = true;
        }
      }
      return changed ? { ...prev, equipment: nextEq } : prev;
    }, true);
    setBulkMenuOpen(false);
  };

  const handleBulkClearCards = () => {
    updateCharacter(selectedChar.id, (prev) => {
      const prevEq = prev.equipment || {};
      const nextEq = { ...prevEq };
      let changed = false;
      for (const [slotKey, item] of Object.entries(prevEq)) {
        if (!item || !canSlotHaveStoneAndCards(slotKey)) continue;
        if (Array.isArray(item.cards) && item.cards.length > 0) {
          nextEq[slotKey] = { ...item, cards: [] };
          changed = true;
        }
      }
      return changed ? { ...prev, equipment: nextEq } : prev;
    }, true);
    setBulkMenuOpen(false);
  };

  const handleBulkBis = () => {
    updateCharacter(selectedChar.id, prev => ({
      ...prev,
      equipment: applyBisProperties(prev.equipment, prefs),
    }), true);
    setBulkMenuOpen(false);
  };

  const handleBulkClearProperties = () => {
    updateCharacter(selectedChar.id, (prev) => {
      const prevEq = prev.equipment || {};
      const nextEq = { ...prevEq };
      let changed = false;
      for (const [slotKey, item] of Object.entries(prevEq)) {
        if (!item || !canItemEditProperties(slotKey, item)) continue;
        if (Array.isArray(item.properties) && item.properties.length > 0) {
          nextEq[slotKey] = { ...item, properties: [] };
          changed = true;
        }
      }
      return changed ? { ...prev, equipment: nextEq } : prev;
    }, true);
    setBulkMenuOpen(false);
  };

  const handleBulkUnequipAll = () => {
    updateCharacter(selectedChar.id, (prev) => {
      const prevEq = prev.equipment || {};
      const nextEq = { ...prevEq };
      const nextVoidSet = { ...(prev.voidSet || {}) };
      const nextVoidAcc = { ...(prev.voidAcc || {}) };
      const nextMilestones = { ...(prev.milestones || {}) };
      let voidSetTouched = false;
      let voidAccTouched = false;
      let milestonesTouched = false;

      for (const [slotKey, prevItem] of Object.entries(prevEq)) {
        if (!prevItem) continue;
        nextEq[slotKey] = null;

        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(prevItem)) {
          if (voidMapping.group === 'voidSet') {
            nextVoidSet[voidMapping.key] = false;
            voidSetTouched = true;
          } else if (voidMapping.group === 'voidAcc') {
            nextVoidAcc[voidMapping.key] = false;
            voidAccTouched = true;
          }
        }

        const earringMsKey = getEarringMilestoneKey(slotKey, prevItem);
        if (earringMsKey) {
          nextMilestones[earringMsKey] = false;
          milestonesTouched = true;
        }
      }

      return {
        ...prev,
        equipment: nextEq,
        ...(voidSetTouched ? { voidSet: nextVoidSet } : {}),
        ...(voidAccTouched ? { voidAcc: nextVoidAcc } : {}),
        ...(milestonesTouched ? { milestones: nextMilestones } : {}),
      };
    }, true);
    setBulkMenuOpen(false);
  };

  // Copia equipamentos (incluindo cartas, propriedades e pedras) de outro personagem
  const handleCopyEquipmentFrom = (sourceCharId) => {
    const sourceState = saveData.characters[sourceCharId];
    if (!sourceState?.equipment) return;

    updateCharacter(selectedChar.id, (prev) => {
      const nextEquipment = { ...(prev.equipment || {}) };
      const nextVoidSet = { ...(prev.voidSet || {}) };
      const nextVoidAcc = { ...(prev.voidAcc || {}) };
      const nextMilestones = { ...(prev.milestones || {}) };
      let voidSetTouched = false;
      let voidAccTouched = false;
      let milestonesTouched = false;

      for (const [slotKey, srcItem] of Object.entries(sourceState.equipment)) {
        if (!srcItem) continue;
        if (presetKeepEquipped && nextEquipment[slotKey]) continue;
        const cloned = JSON.parse(JSON.stringify(srcItem));
        nextEquipment[slotKey] = cloned;

        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(cloned)) {
          if (voidMapping.group === 'voidSet') {
            nextVoidSet[voidMapping.key] = true;
            voidSetTouched = true;
          } else if (voidMapping.group === 'voidAcc') {
            nextVoidAcc[voidMapping.key] = true;
            voidAccTouched = true;
          }
        }

        const earringMsKey = getEarringMilestoneKey(slotKey, cloned);
        if (earringMsKey) {
          nextMilestones[earringMsKey] = true;
          milestonesTouched = true;
        }
      }

      return {
        ...prev,
        equipment: nextEquipment,
        ...(voidSetTouched ? { voidSet: nextVoidSet } : {}),
        ...(voidAccTouched ? { voidAcc: nextVoidAcc } : {}),
        ...(milestonesTouched ? { milestones: nextMilestones } : {}),
      };
    }, true);
    setBulkMenuOpen(false);
  };

  const handleCopyVisualFrom = (sourceCharId) => {
    const sourceState = saveData.characters[sourceCharId];
    if (!sourceState?.visual) return;
    updateCharacter(selectedChar.id, (prev) => {
      const nextVisual = {};
      for (const [slotKey, item] of Object.entries(sourceState.visual)) {
        if (slotKey === 'arma2' || slotKey === 'arma3' || slotKey === 'arma4') continue;
        nextVisual[slotKey] = item ? JSON.parse(JSON.stringify(item)) : null;
      }
      return { ...prev, visual: nextVisual };
    }, true);
    setCopyMenuOpen(false);
  };

  const handleCopyRunesFrom = (sourceCharId) => {
    const sourceState = saveData.characters[sourceCharId];
    if (!Array.isArray(sourceState?.runeItems)) return;
    updateCharacter(selectedChar.id, (prev) => ({
      ...prev,
      runeItems: sourceState.runeItems.map((r) => (r ? JSON.parse(JSON.stringify(r)) : null)),
      wrathRunes: Array.isArray(sourceState.wrathRunes)
        ? [...sourceState.wrathRunes]
        : [false, false, false, false, false],
    }), true);
    setCopyMenuOpen(false);
  };

  const handleClearAllRunes = () => {
    updateCharacter(selectedChar.id, (prev) => ({
      ...prev,
      runeItems: [null, null, null, null, null],
      wrathRunes: [false, false, false, false, false],
    }), true);
  };


  const copyableVisualCharacters = sidebarEntries
    .filter(({ char, st }) => {
      if (char.id === selectedChar.id || !st?.visual) return false;
      return Object.entries(st.visual).some(
        ([k, v]) => v && k !== 'arma2' && k !== 'arma3' && k !== 'arma4'
      );
    })
    .map(({ char, st }) => ({
      char,
      count: Object.entries(st.visual).filter(
        ([k, v]) => v && k !== 'arma2' && k !== 'arma3' && k !== 'arma4'
      ).length,
    }));

  const copyableRuneCharacters = sidebarEntries
    .filter(({ char, st }) => {
      if (char.id === selectedChar.id || !Array.isArray(st?.runeItems)) return false;
      return st.runeItems.some(Boolean);
    })
    .map(({ char, st }) => ({
      char,
      count: st.runeItems.filter(Boolean).length,
    }));

  const openPicker = (category, slotKey, slotLabel, currentItem, runeIndex = null) => {
    setPickerState({ category, slotKey, slotLabel, currentItem, runeIndex });
  };

  const openCustomize = (slotKey, slotLabel, item, initialTab = 'properties') => {
    if (!item) return;
    setCustomizeState({ slotKey, slotLabel, item, initialTab });
  };

  const handleSaveCustomization = (updatedItem) => {
    if (!customizeState) return;
    const { slotKey } = customizeState;
    updateCharacter(selectedChar.id, (prev) => {
      const prevLevel = Number(prev.equipment?.arma?.stone?.level) || 0;
      const nextLevel = Number(updatedItem?.stone?.level) || 0;
      const patch = {
        equipment: {
          ...(prev.equipment || {}),
          [slotKey]: updatedItem,
        },
      };
      if (slotKey === 'arma' && (nextLevel >= 17) !== (prevLevel >= 17)) {
        patch.milestones = {
          ...(prev.milestones || {}),
          arma17: nextLevel >= 17,
        };
      }
      return { ...prev, ...patch };
    }, true);
    setCustomizeState(null);
  };

  const handleSelectItem = (item) => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;

    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        const prevItem = prev.equipment?.[slotKey];
        const nextEquipment = { ...(prev.equipment || {}), [slotKey]: item };
        const patch = { equipment: nextEquipment };

        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping) {
          const isNewVoid = isVoidEquipmentItem(item);
          const wasPrevVoid = isVoidEquipmentItem(prevItem);
          if (isNewVoid || wasPrevVoid) {
            patch[voidMapping.group] = {
              ...(prev[voidMapping.group] || {}),
              [voidMapping.key]: isNewVoid,
            };
          }
        }

        const prevEarringKey = getEarringMilestoneKey(slotKey, prevItem);
        const nextEarringKey = getEarringMilestoneKey(slotKey, item);
        if (prevEarringKey || nextEarringKey) {
          const nextMilestones = { ...(prev.milestones || {}) };
          if (prevEarringKey && prevEarringKey !== nextEarringKey) {
            nextMilestones[prevEarringKey] = false;
          }
          if (nextEarringKey) {
            nextMilestones[nextEarringKey] = true;
          }
          patch.milestones = nextMilestones;
        }

        return { ...prev, ...patch };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: item } };
      }
      if (category === 'pet') {
        return { ...prev, pet: item };
      }
      if (category === 'title') {
        return { ...prev, title: item };
      }
      if (category === 'runes' && typeof runeIndex === 'number') {
        const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
        const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
        nextRunes[runeIndex] = true;
        nextRuneItems[runeIndex] = item;
        return { ...prev, wrathRunes: nextRunes, runeItems: nextRuneItems };
      }
      return prev;
    });

    setPickerState(null);
  };

  const clearSlotDirect = (category, slotKey, runeIndex = null) => {
    updateCharacter(selectedChar.id, (prev) => {
      if (category === 'equipment') {
        const prevItem = prev.equipment?.[slotKey];
        const nextEquipment = { ...(prev.equipment || {}), [slotKey]: null };
        const patch = { equipment: nextEquipment };

        const voidMapping = EQUIPMENT_SLOT_TO_VOID_PIECE[slotKey];
        if (voidMapping && isVoidEquipmentItem(prevItem)) {
          patch[voidMapping.group] = {
            ...(prev[voidMapping.group] || {}),
            [voidMapping.key]: false,
          };
        }

        const prevEarringKey = getEarringMilestoneKey(slotKey, prevItem);
        if (prevEarringKey) {
          patch.milestones = {
            ...(prev.milestones || {}),
            [prevEarringKey]: false,
          };
        }

        return { ...prev, ...patch };
      }
      if (category === 'visual') {
        return { ...prev, visual: { ...(prev.visual || {}), [slotKey]: null } };
      }
      if (category === 'pet') {
        return { ...prev, pet: null };
      }
      if (category === 'title') {
        return { ...prev, title: null };
      }
      if (category === 'runes' && typeof runeIndex === 'number') {
        const nextRunes = [...(prev.wrathRunes || [false, false, false, false, false])];
        const nextRuneItems = [...(prev.runeItems || [null, null, null, null, null])];
        nextRunes[runeIndex] = false;
        nextRuneItems[runeIndex] = null;
        return { ...prev, wrathRunes: nextRunes, runeItems: nextRuneItems };
      }
      return prev;
    });
  };

  const handleClearItem = () => {
    if (!pickerState) return;
    const { category, slotKey, runeIndex } = pickerState;
    clearSlotDirect(category, slotKey, runeIndex);
    setPickerState(null);
  };

  const fmtNum = (n) => (Number(n) || 0).toLocaleString('pt-BR');
  const fmtPct = (n) => `${(Number(n) || 0).toFixed(2)}%`;

  const statRows = [
    { left: { key: 'attack', label: 'Ataque', isPercent: false }, right: { key: 'defense', label: 'Defesa', isPercent: false } },
    { left: { key: 'critChance', label: 'Chance de Crítico', isPercent: true }, right: { key: 'hp', label: 'HP', isPercent: false } },
    { left: { key: 'critDamage', label: 'Dano Crítico', isPercent: true }, right: { key: 'critDamageReduction', label: 'Redução de Dano Crítico Recebido', isPercent: true } },
    { left: { key: 'specialAttack', label: 'Ataque Especial', isPercent: false }, right: { key: 'specialDefense', label: 'Defesa Especial', isPercent: false } },
    { left: { key: 'hpRecovery', label: 'Recuperação de HP', isPercent: true }, right: { key: 'mpRecovery', label: 'Recuperação de MP/AP', isPercent: true } },
    { left: { key: 'hellSpearChance', label: 'Chance de Lança Infernal', isPercent: true }, right: { key: 'counterMpCostReduction', label: 'Redução do Custo de MP/AP do Contra-Ataque', isPercent: true } },
    { left: { key: 'hellSpearDamage', label: 'Dano da Lança Infernal', isPercent: false }, right: { key: 'expBonus', label: 'EXP Adquirido', isPercent: true } },
    { left: { key: 'contaminationResist', label: 'Resistência a Contaminação', isPercent: true }, right: { key: 'gpBonus', label: 'GP Adquirido', isPercent: true } },
    { left: { key: 'backAttackDmg', label: 'Dano de Ataque pelas Costas', isPercent: true }, right: { key: 'hpDrain', label: 'Absorção de HP', isPercent: false } },
    { left: { key: 'mpDrain', label: 'Absorção de MP/AP', isPercent: false }, right: { key: 'normalSkillDmg', label: 'Dano de Habilidade Normal', isPercent: true } },
    { left: { key: 'awakeningSkillDmg', label: 'Dano de Habilidade de Despertar', isPercent: true }, right: { key: 'polarize', label: 'Dano ao Atacar/Ser Atacado', isPercent: true } },
    { left: { key: 'bossDmg', label: 'Dano Causado a Chefes', isPercent: true }, right: { key: 'bossDmgReduction', label: 'Redução de Dano de Chefes', isPercent: true } },
    { left: { key: 'petMpRecovery', label: 'Recuperação de MP de Mascote', isPercent: true }, right: { key: 'moveSpeed', label: 'Aumento de Velocidade de Movimento', isPercent: true } },
    { left: { key: 'allSkillDmg', label: 'Dano de Todas as Habilidades', isPercent: true }, right: { key: 'mp1Dmg', label: 'Dano de Habilidade de 1ª Barra', isPercent: true } },
    { left: { key: 'mp2Dmg', label: 'Dano de Habilidade de 2ª Barra', isPercent: true }, right: { key: 'mp3Dmg', label: 'Dano de Habilidade de 3ª Barra', isPercent: true } },
    { left: { key: 'mp4Dmg', label: 'Dano de Habilidade de 4ª Barra', isPercent: true }, right: { key: 'mpCostReduction', label: 'Redução do Custo de MP/AP de Habilidade', isPercent: true } },
    { left: { key: 'mp1Cost', label: 'Red. de Custo de MP/AP de Hab. de 1ª Barra', isPercent: true }, right: { key: 'mp2Cost', label: 'Red. de Custo de MP/AP de Hab. de 2ª Barra', isPercent: true } },
    { left: { key: 'mp3Cost', label: 'Red. de Custo de MP/AP de Hab. de 3ª Barra', isPercent: true }, right: { key: 'mp4Cost', label: 'Red. de Custo de MP/AP de Hab. de 4ª Barra', isPercent: true } },
    { left: { key: 'generalCD', label: 'Redução do Tempo de Espera de Habilidade', isPercent: true }, right: { key: 'mp1CD', label: 'Red. de Tempo de Espera de Hab. de 1ª Barra', isPercent: true } },
    { left: { key: 'mp2CD', label: 'Red. de Tempo de Espera de Hab. de 2ª Barra', isPercent: true }, right: { key: 'mp3CD', label: 'Red. de Tempo de Espera de Hab. de 3ª Barra', isPercent: true } },
    { left: { key: 'mp4CD', label: 'Red. de Tempo de Espera de Hab. de 4ª Barra', isPercent: true }, right: null },
  ];

  const statMetaList = statRows.flatMap((r) => (r.right ? [r.left, r.right] : [r.left]));

  // Fundo atmosférico com glow suave derivado da cor do personagem
  const stageBackgroundStyle = !ui.glow ? { background: '#0b0f1b' } : {
    background: `radial-gradient(ellipse 58% 68% at 50% 48%, ${selectedChar.bgHex}2e 0%, ${selectedChar.bgHex}12 38%, #0b0f1b 78%, #090d16 100%)`,
  };

  return (
    <div style={ui.matchCharacter ? themeVars(selectedChar.bgHex) : undefined} className="grid grid-cols-1 lg:grid-cols-[276px_1fr] gap-4 items-start">
      {/* LISTA DE PERSONAGENS */}
      <aside className="rounded-2xl border border-zinc-800/90 bg-[#111827]/95 shadow-lg shadow-black/20 overflow-hidden">
        <div className="px-3.5 py-2.5 bg-[#0d1320] border-b border-zinc-800 flex items-center justify-between gap-2">
          <span className="text-sm font-bold uppercase tracking-wider text-zinc-200">
            Personagens ({filteredCharacters.length})
          </span>
          <button
            type="button"
            onClick={() => setSidebarSortByAt((v) => !v)}
            title={
              sidebarSortByAt
                ? 'Ordenado por maior Ataque Total (clique para voltar à ordem padrão)'
                : 'Ordenar personagens por maior Ataque Total'
            }
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors ${
              sidebarSortByAt
                ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                : 'bg-zinc-900 text-zinc-400 border-zinc-700/80 hover:text-zinc-200 hover:border-zinc-600'
            }`}
          >
            {sidebarSortByAt ? '↓ Maior AT' : 'Ordem'}
          </button>
        </div>

        <div className="flex lg:flex-col gap-1.5 p-2 overflow-x-auto lg:overflow-x-visible lg:max-h-[76vh] lg:overflow-y-auto">
          {sidebarEntries.map(({ char, st, charStats }) => {
            const isSelected = char.id === selectedChar.id;
            const isFav = Boolean(st?.favorite);

            return (
              <div
                key={char.id}
                style={
                  isSelected
                    ? {
                        borderColor: `${char.bgHex}aa`,
                        background: `linear-gradient(90deg, ${char.bgHex}26 0%, rgba(17,24,39,0.9) 100%)`,
                      }
                    : undefined
                }
                className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border transition-all shrink-0 lg:shrink lg:w-full ${
                  isSelected
                    ? 'text-white shadow-sm'
                    : isFav
                      ? 'bg-amber-950/15 border-amber-500/30 text-zinc-200 hover:bg-zinc-900 hover:border-amber-400/50'
                      : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => { setSelectedCharId(char.id); onCharacterChange(char.id); }}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                >
                  <CharacterAvatar char={char} compact location="sidebar" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{char.name}</div>
                    <div className="text-xs font-mono text-zinc-400">
                      AT: {charStats.totalAttack.toLocaleString('pt-BR')}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="hidden sm:inline-block text-xs font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                    {charStats.equippedCount} eq.
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleCharacterFavorite(char.id)}
                    title={isFav ? 'Remover dos Mains' : 'Marcar como Main'}
                    aria-label={isFav ? `Remover ${char.name} dos Mains` : `Marcar ${char.name} como Main`}
                    className={`w-6 h-6 rounded-md flex items-center justify-center text-sm transition-colors ${
                      isFav
                        ? 'text-amber-300 hover:bg-amber-500/20'
                        : 'text-zinc-600 hover:text-amber-300 hover:bg-zinc-800/80'
                    }`}
                  >
                    {isFav ? '★' : '☆'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* PAINEL PRINCIPAL DO PERSONAGEM */}
      <section className="space-y-3">
        {/* ABAS SUPERIORES: Equipamento | Visual | Pet | Runas | Despertar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!forcedSubTab ? (
            <div className="inline-flex flex-wrap items-center gap-1 bg-[#0d1320] p-1 rounded-xl border border-zinc-800/90">
              {CHARACTER_SUBTABS.map((sub) => {
                const active = activeSubTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveSubTab(sub.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-400/70 shadow-sm shadow-indigo-600/30'
                        : 'bg-transparent text-zinc-400 border-transparent hover:text-zinc-100 hover:bg-zinc-800/60'
                    }`}
                  >
                    <SubTabIcon id={sub.id} />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0d1320] border border-zinc-800/90 text-sm font-bold text-indigo-200">
              <SubTabIcon id={activeSubTab} />
              <span>{activeSubTab === 'chase' ? 'Ponto Chase (Chaser Level)' : activeSubTab}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {activeSubTab === 'equipment' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setPresetMenuOpen(false);
                    setBulkMenuOpen((o) => !o);
                  }}
                  className={`relative z-40 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                    bulkMenuOpen
                      ? 'bg-amber-500/20 text-amber-100 border-amber-400/60'
                      : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-amber-500/50 hover:text-white'
                  }`}
                >
                  <span>Ações em Lote</span>
                  <span className="text-[10px] opacity-80">{bulkMenuOpen ? '▲' : '▼'}</span>
                </button>

                {bulkMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setBulkMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-80 z-40 rounded-xl border border-amber-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 max-h-[65vh] overflow-y-auto">
                      <div className="p-2 border-b border-zinc-800">
                        <button type="button" onClick={handleBulkBis}
                          className="w-full text-left px-3 py-2 rounded-lg border border-yellow-400/30 bg-yellow-400/5 hover:bg-yellow-400/10">
                          <span className="block text-sm font-semibold text-yellow-200">★ Aplicar propriedades BiS em tudo</span>
                          <span className="block mt-1 text-xs text-zinc-300">
                            Substitui as propriedades editáveis conforme a prioridade da conta. Valor ancestral {ROLL_LABELS[prefs.roll].toLowerCase()}.
                          </span>
                        </button>
                      </div>
                      <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800">
                        <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                          Pedra de Fortificação em Lote
                        </div>
                        <div className="text-[11px] text-zinc-400 mt-0.5">
                          Aplica o nível em todas as peças fortificáveis equipadas (mantendo a propriedade especial).
                        </div>
                      </div>
                      <div className="p-2 space-y-1 border-b border-zinc-800">
                        <button
                          type="button"
                          onClick={() => handleBulkApplyStone('17')}
                          className="w-full text-left px-3 py-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-amber-500/50 transition-colors flex items-center justify-between"
                        >
                          <span className="text-sm font-semibold text-amber-200">
                            Aplicar +17 em tudo
                          </span>
                          <span className="text-xs font-mono text-zinc-400">+17</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBulkApplyStone('max')}
                          className="w-full text-left px-3 py-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-rose-500/50 transition-colors flex items-center justify-between"
                        >
                          <span className="text-sm font-semibold text-rose-200">
                            Máximo (+18 Ancestral / +17 demais)
                          </span>
                          <span className="text-xs font-mono text-rose-300">MAX</span>
                        </button>
                      </div>

                      <div className="px-3.5 py-2 bg-[#0a0f1d] border-b border-zinc-800 space-y-1.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                          Copiar Equipamentos de Outro Personagem
                        </div>
                        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={presetKeepEquipped}
                            onChange={(e) => setPresetKeepEquipped(e.target.checked)}
                            className="rounded border-zinc-600 bg-zinc-900 accent-indigo-500"
                          />
                          <span>Manter slots já equipados</span>
                        </label>
                      </div>
                      <div className="p-2 max-h-52 overflow-y-auto space-y-1">
                        {sidebarEntries
                          .filter(
                            ({ char, charStats }) =>
                              char.id !== selectedChar.id && charStats.equippedCount > 0
                          )
                          .map(({ char, charStats }) => (
                            <button
                              key={char.id}
                              type="button"
                              onClick={() => handleCopyEquipmentFrom(char.id)}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-indigo-500/50 transition-colors flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <CharacterAvatar char={char} compact />
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-zinc-100 truncate">
                                    {char.name}
                                  </div>
                                  <div className="text-[11px] font-mono text-zinc-400">
                                    AT {charStats.totalAttack.toLocaleString('pt-BR')}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 shrink-0">
                                {charStats.equippedCount} eq.
                              </span>
                            </button>
                          ))}
                        {sidebarEntries.every(
                          ({ char, charStats }) =>
                            char.id === selectedChar.id || charStats.equippedCount === 0
                        ) && (
                          <div className="px-2 py-3 text-center text-xs text-zinc-500">
                            Nenhum outro personagem possui equipamentos configurados ainda.
                          </div>
                        )}
                      </div>

                      <div className="px-3.5 py-2 bg-[#0a0f1d] border-y border-zinc-800">
                        <div className="text-xs font-bold uppercase tracking-wider text-rose-300">
                          Limpar em Lote
                        </div>
                      </div>
                      <div className="p-2 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={handleBulkClearStones}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/75 hover:bg-rose-950/40 hover:border-rose-500/45 text-xs font-semibold text-zinc-200 hover:text-rose-200 transition-colors text-left"
                        >
                          Retirar pedras
                        </button>
                        <button
                          type="button"
                          onClick={handleBulkClearCards}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/75 hover:bg-rose-950/40 hover:border-rose-500/45 text-xs font-semibold text-zinc-200 hover:text-rose-200 transition-colors text-left"
                        >
                          Retirar cartas
                        </button>
                        <button
                          type="button"
                          onClick={handleBulkClearProperties}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-800/90 bg-zinc-950/75 hover:bg-rose-950/40 hover:border-rose-500/45 text-xs font-semibold text-zinc-200 hover:text-rose-200 transition-colors text-left"
                        >
                          Retirar props
                        </button>
                        <button
                          type="button"
                          onClick={handleBulkUnequipAll}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-500/35 bg-rose-950/35 hover:bg-rose-600/30 hover:border-rose-400/60 text-xs font-bold text-rose-200 transition-colors text-left"
                        >
                          Desequipar tudo
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeSubTab === 'equipment' && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setBulkMenuOpen(false);
                    setPresetMenuOpen((o) => !o);
                  }}
                  className={`relative z-40 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                    presetMenuOpen
                      ? 'bg-indigo-600/25 text-indigo-100 border-indigo-400/60'
                      : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-indigo-500/50 hover:text-white'
                  }`}
                >
                  <span>Equipar Pacote</span>
                  <span className="text-[10px] opacity-80">{presetMenuOpen ? '▲' : '▼'}</span>
                </button>

                {presetMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setPresetMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-80 z-40 rounded-xl border border-indigo-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 overflow-hidden">
                      <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800 space-y-1.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                          Equipar Pacote Completo
                        </div>
                        <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={presetKeepEquipped}
                            onChange={(e) => setPresetKeepEquipped(e.target.checked)}
                            className="rounded border-zinc-600 bg-zinc-900 accent-indigo-500"
                          />
                          <span>Manter slots já equipados (só preencher vazios)</span>
                        </label>
                      </div>
                      <div className="p-2 space-y-1">
                        {EQUIPMENT_SET_PRESETS.map((preset) => {
                          const rMeta = getEquipmentRarityMeta(preset.rarity);
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleEquipPreset(preset.id)}
                              className="w-full text-left px-3 py-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-indigo-500/50 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-sm font-bold truncate ${rMeta.textClass}`}>
                                  {preset.name}
                                </span>
                                <span
                                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${rMeta.badgeClass}`}
                                >
                                  {preset.pieceCount}p
                                </span>
                              </div>
                              <div className="text-[11px] text-zinc-400 mt-0.5">
                                {preset.description}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeSubTab === 'visual' && (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setCopyMenuOpen(false);
                      setPresetMenuOpen((o) => !o);
                    }}
                    className={`relative z-40 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                      presetMenuOpen
                        ? 'bg-purple-600/25 text-purple-100 border-purple-400/60'
                        : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-purple-500/50 hover:text-white'
                    }`}
                  >
                    <span>Equipar Visual</span>
                    <span className="text-[10px] opacity-80">{presetMenuOpen ? '▲' : '▼'}</span>
                  </button>

                  {presetMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setPresetMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-80 z-40 rounded-xl border border-purple-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 overflow-hidden">
                        <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800">
                          <div className="text-xs font-bold uppercase tracking-wider text-purple-300">
                            Equipar Pacote Visual
                          </div>
                        </div>
                        <div className="p-2 space-y-2 max-h-96 overflow-y-auto">
                          {[
                            { key: 'mix', label: 'Combinações Meta (Mix S8 + S9 + S11)' },
                            { key: 'full', label: 'Pacotes Completos' },
                          ].map((section) => {
                            const sectionPresets = VISUAL_SET_PRESETS.filter(
                              (p) => (p.group || 'full') === section.key
                            );
                            if (sectionPresets.length === 0) return null;
                            return (
                              <div key={section.key} className="space-y-1">
                                <div className="px-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                                  {section.label}
                                </div>
                                {sectionPresets.map((preset) => {
                                  const rMeta = getEquipmentRarityMeta(preset.rarity);
                                  return (
                                    <button
                                      key={preset.id}
                                      type="button"
                                      onClick={() => handleEquipVisualPreset(preset.id)}
                                      className="w-full text-left px-3 py-2 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-purple-500/50 transition-colors"
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className={`text-xs sm:text-sm font-bold truncate ${rMeta.textClass}`}>
                                          {preset.name}
                                        </span>
                                        <span
                                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${rMeta.badgeClass}`}
                                        >
                                          {preset.stage || `${preset.pieceCount}p`}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-zinc-400 mt-0.5">
                                        {preset.description}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setPresetMenuOpen(false);
                      setCopyMenuOpen((o) => !o);
                    }}
                    className={`relative z-40 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                      copyMenuOpen
                        ? 'bg-sky-500/20 text-sky-100 border-sky-400/60'
                        : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-sky-500/50 hover:text-white'
                    }`}
                  >
                    <span>Copiar Visual</span>
                    <span className="text-[10px] opacity-80">{copyMenuOpen ? '▲' : '▼'}</span>
                  </button>

                  {copyMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setCopyMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-72 z-40 rounded-xl border border-sky-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 overflow-hidden">
                        <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800">
                          <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                            Copiar Visual de outro personagem
                          </div>
                        </div>
                        <div className="p-2 max-h-64 overflow-y-auto space-y-1">
                          {copyableVisualCharacters.length === 0 ? (
                            <div className="text-xs text-zinc-500 px-2 py-3 text-center">
                              Nenhum outro personagem com visual equipado.
                            </div>
                          ) : (
                            copyableVisualCharacters.map(({ char, count }) => (
                              <button
                                key={char.id}
                                type="button"
                                onClick={() => handleCopyVisualFrom(char.id)}
                                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-sky-500/50 transition-colors text-left"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <CharacterAvatar char={char} compact />
                                  <span className="text-sm font-semibold text-zinc-100 truncate">
                                    {char.name}
                                  </span>
                                </div>
                                <span className="text-[11px] font-mono text-sky-300 shrink-0">
                                  {count}p
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClearAllVisual}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-rose-500/35 bg-rose-950/30 hover:bg-rose-600/25 text-rose-200 transition-colors"
                >
                  Desequipar Visual
                </button>
              </>
            )}

            {activeSubTab === 'runes' && (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCopyMenuOpen((o) => !o)}
                    className={`relative z-40 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                      copyMenuOpen
                        ? 'bg-violet-500/25 text-violet-100 border-violet-400/60'
                        : 'bg-zinc-950 text-zinc-200 border-zinc-800 hover:border-violet-500/50 hover:text-white'
                    }`}
                  >
                    <span>Copiar Runas</span>
                    <span className="text-[10px] opacity-80">{copyMenuOpen ? '▲' : '▼'}</span>
                  </button>

                  {copyMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-30"
                        onClick={() => setCopyMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-72 z-40 rounded-xl border border-violet-500/35 bg-[#0e1424] shadow-2xl shadow-black/70 overflow-hidden">
                        <div className="px-3.5 py-2.5 bg-[#0a0f1d] border-b border-zinc-800">
                          <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
                            Copiar Runas de outro personagem
                          </div>
                        </div>
                        <div className="p-2 max-h-64 overflow-y-auto space-y-1">
                          {copyableRuneCharacters.length === 0 ? (
                            <div className="text-xs text-zinc-500 px-2 py-3 text-center">
                              Nenhum outro personagem com runas equipadas.
                            </div>
                          ) : (
                            copyableRuneCharacters.map(({ char, count }) => (
                              <button
                                key={char.id}
                                type="button"
                                onClick={() => handleCopyRunesFrom(char.id)}
                                className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-800/80 bg-zinc-950/75 hover:bg-zinc-900 hover:border-violet-500/50 transition-colors text-left"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <CharacterAvatar char={char} compact />
                                  <span className="text-sm font-semibold text-zinc-100 truncate">
                                    {char.name}
                                  </span>
                                </div>
                                <span className="text-[11px] font-mono text-violet-300 shrink-0">
                                  {count}/5
                                </span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleClearAllRunes}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-rose-500/35 bg-rose-950/30 hover:bg-rose-600/25 text-rose-200 transition-colors"
                >
                  Desequipar Runas
                </button>
              </>
            )}

            {/* Perfis de Build [1] [2] (Equipamento + Visual + Runas + Título) */}
            <div
              className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 gap-0.5"
              title="Perfis de Build do personagem (troca Equipamentos, Visual, Runas e Título)"
            >
              {[0, 1].map((idx) => {
                const isActive = activeProfileIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSwitchBuildProfile(idx)}
                    title={`Perfil ${idx + 1}${isActive ? ' (ativo)' : ' — clique para alternar'}`}
                    className={`w-7 h-7 rounded-md text-xs font-mono font-black transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-zinc-950 shadow-xs'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleCloneProfileToOther}
                title={`Copiar Perfil ${activeProfileIndex + 1} para o Perfil ${activeProfileIndex === 0 ? 2 : 1}`}
                className="px-1.5 h-7 rounded-md text-[11px] font-semibold text-zinc-400 hover:text-amber-200 hover:bg-zinc-800 transition-colors"
              >
                {profileCopyFeedback ? '✓' : '⧉'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setUpgradePlannerOpen(true)}
              title="Analisa a build atual e sugere melhorias de Ataque Total e Dano (pedras, cartas, propriedades, equipamentos, visual, despertar, runas e títulos)"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-emerald-500/45 bg-zinc-950 hover:bg-emerald-500/15 hover:border-emerald-400/70 text-emerald-200 transition-colors inline-flex items-center gap-1.5"
            >
              <span>📈</span>
              <span>Upgrades e Otimizador</span>
            </button>

            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              title="Comparar este personagem lado a lado com outro personagem ou com o outro Perfil [1]/[2]"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-amber-500/40 bg-zinc-950 hover:bg-amber-500/15 hover:border-amber-400/70 text-amber-200 transition-colors inline-flex items-center gap-1.5"
            >
              <span>⚖️</span>
              <span>Comparar</span>
            </button>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              title="Copiar código da build deste personagem para o Discord ou importar build de um amigo"
              className="px-3 py-1.5 rounded-lg text-sm font-semibold border border-indigo-500/40 bg-zinc-950 hover:bg-indigo-500/15 hover:border-indigo-400/70 text-indigo-200 transition-colors inline-flex items-center gap-1.5"
            >
              <span>🔗</span>
              <span>Compartilhar</span>
            </button>

            <div role="group" aria-label="Baixar imagem PNG" className="inline-flex rounded-lg border border-sky-500/40 bg-zinc-950 divide-x divide-sky-500/40 overflow-hidden">
              {[
                ['stats', 'Status', 'Baixar imagem com os atributos'],
                ['items', 'Itens', 'Baixar imagem com equipamentos e visuais'],
              ].map(([variant, label, title]) => (
                <PngButton key={variant}
                  filename={selectedChar.id + (variant === 'items' ? '-equipamentos.png' : '-card.png')}
                  renderImage={() => renderCharacterCard({ char: selectedChar, charState, stats, variant, portrait: ui.png })}
                  title={title} aria-label={title}
                  className="px-3 py-1.5 text-sm font-semibold text-sky-200 hover:bg-sky-500/15 transition-colors">
                  📸 {label}
                </PngButton>
              ))}
            </div>

            <button
              type="button"
              onClick={handleToggleSimulation}
              title={
                isSimulating
                  ? 'Sair do Modo Simulação sem salvar'
                  : 'Testar trocas de equipamentos, visual, runas, despertar e chase sem alterar sua build real'
              }
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                isSimulating
                  ? 'bg-fuchsia-600/30 text-fuchsia-100 border-fuchsia-400/70 shadow-sm shadow-fuchsia-600/30'
                  : 'bg-zinc-950 text-fuchsia-200 border-fuchsia-500/40 hover:bg-fuchsia-500/15 hover:border-fuchsia-400/70'
              }`}
            >
              <span>🧪</span>
              <span>{isSimulating ? 'Simulando' : 'Simular'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleCharacterFavorite(selectedChar.id)}
              title={charState.favorite ? 'Remover dos favoritos' : 'Marcar como favorito'}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                charState.favorite
                  ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:text-white'
              }`}
            >
              {charState.favorite ? '★ Main' : '☆ Favoritar'}
            </button>
          </div>
        </div>

        <CharacterNotes key={selectedChar.id} value={realCharState.notes || ''}
          onSave={notes => commitCharacterUpdate(selectedChar.id, prev => ({ ...prev, notes }))} />

        {isSimulating && (
          <SimulatorBanner
            characterName={selectedChar.name}
            snapshotStats={snapshotStats}
            simulatedStats={stats}
            statMetaList={statMetaList}
            onApply={handleApplySimulation}
            onDiscard={handleDiscardSimulation}
          />
        )}

        {/* ÁREA DE EQUIPAMENTOS + SHOWCASE COM GLOW DO PERSONAGEM */}
        <div
          className={`rounded-2xl border bg-[#0b0f1b] shadow-xl shadow-black/30 ${
            isSimulating ? 'border-fuchsia-500/55' : 'border-zinc-800/90'
          } ${
            activeSubTab === 'equipment' || activeSubTab === 'visual'
              ? 'overflow-visible'
              : 'overflow-hidden'
          }`}
        >
          <div className="rounded-t-2xl px-4 py-3 bg-[#0d1320]/95 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: selectedChar.bgHex,
                  boxShadow: `0 0 8px ${selectedChar.bgHex}`,
                }}
              />
              <h2 className="text-base font-bold text-white">{selectedChar.name}</h2>
              <span className="text-xs text-zinc-400">
                —{' '}
                {activeSubTab === 'chase'
                  ? 'Ponto Chase'
                  : CHARACTER_SUBTABS.find((s) => s.id === activeSubTab)?.label}
              </span>
            </div>
            <span className="text-xs text-zinc-400">
              {SUBTAB_HINTS[activeSubTab] || SUBTAB_HINTS.equipment}
            </span>
          </div>

          {(activeSubTab === 'equipment' || activeSubTab === 'visual') && (
            <div
              style={stageBackgroundStyle}
              className="relative px-4 py-6 sm:px-7 sm:py-6 transition-all duration-500 overflow-visible"
            >
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-5 items-stretch justify-items-center md:min-h-[492px]">
                {/* COLUNA ESQUERDA */}
                {isVisual ? (
                  <div className="flex flex-col gap-2 self-center md:self-start">
                    <div className="grid grid-cols-2 gap-2">
                      <EquipmentSlotButton
                        slotKey={EQUIPMENT_LEFT_SLOTS[0].key}
                        label={EQUIPMENT_LEFT_SLOTS[0].label}
                        item={activeSlotMap[EQUIPMENT_LEFT_SLOTS[0].key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        isVisual
                        setCounts={visualSetEffects.counts}
                        tooltipAlign="right"
                        onClear={() => clearSlotDirect('visual', EQUIPMENT_LEFT_SLOTS[0].key)}
                        onClick={() =>
                          openPicker(
                            'visual',
                            EQUIPMENT_LEFT_SLOTS[0].key,
                            EQUIPMENT_LEFT_SLOTS[0].label,
                            activeSlotMap[EQUIPMENT_LEFT_SLOTS[0].key]
                          )
                        }
                      />
                      <EquipmentSlotButton
                        slotKey={VISUAL_TRAJE_SLOT.key}
                        label={VISUAL_TRAJE_SLOT.label}
                        item={activeSlotMap[VISUAL_TRAJE_SLOT.key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        isVisual
                        setCounts={visualSetEffects.counts}
                        tooltipAlign="right"
                        onClear={() => clearSlotDirect('visual', VISUAL_TRAJE_SLOT.key)}
                        onClick={() =>
                          openPicker(
                            'visual',
                            VISUAL_TRAJE_SLOT.key,
                            VISUAL_TRAJE_SLOT.label,
                            activeSlotMap[VISUAL_TRAJE_SLOT.key]
                          )
                        }
                      />
                    </div>
                    {EQUIPMENT_LEFT_SLOTS.slice(1).map((slot) => (
                      <EquipmentSlotButton
                        key={slot.key}
                        slotKey={slot.key}
                        label={slot.label}
                        item={activeSlotMap[slot.key]}
                        charAccent={selectedChar.bgHex}
                        compact
                        isVisual
                        setCounts={visualSetEffects.counts}
                        tooltipAlign="right"
                        onClear={() => clearSlotDirect('visual', slot.key)}
                        onClick={() =>
                          openPicker('visual', slot.key, slot.label, activeSlotMap[slot.key])
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-1 gap-2.5 self-center">
                    {EQUIPMENT_LEFT_SLOTS.map((slot) => (
                      <EquipmentSlotButton
                        key={slot.key}
                        slotKey={slot.key}
                        label={slot.label}
                        item={activeSlotMap[slot.key]}
                        characterId={selectedChar.id}
                        charAccent={selectedChar.bgHex}
                        enableCustomize
                        prefs={prefs}
                        setCounts={equipmentSetEffects.counts}
                        crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                        tooltipAlign="right"
                        onClear={() => clearSlotDirect('equipment', slot.key)}
                        onOpenCards={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'cards')
                        }
                        onOpenStone={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'stone')
                        }
                        onOpenProperties={() =>
                          openCustomize(slot.key, slot.label, activeSlotMap[slot.key], 'properties')
                        }
                        onClick={() =>
                          openPicker('equipment', slot.key, slot.label, activeSlotMap[slot.key])
                        }
                      />
                    ))}
                  </div>
                )}

                {/* CENTRO: IMAGEM TRANSPARENTE DE CORPO INTEIRO COM GLOW + SLOT DE TÍTULO */}
                <div className="w-full flex flex-col items-center justify-between gap-3">
                  <div className="flex-1 w-full flex items-center justify-center">
                    <CharacterShowcase char={selectedChar} />
                  </div>
                  <div className="w-full flex justify-center md:justify-end md:pr-2">
                    <TitleSlotCard
                      item={charState.title}
                      charAccent={selectedChar.bgHex}
                      onClear={() => clearSlotDirect('title', 'title')}
                      onClick={() => setTitlePickerOpen(true)}
                    />
                  </div>
                </div>

                {/* COLUNA DIREITA */}
                {isVisual ? (
                  <div className="flex flex-col gap-2 self-center md:self-start">
                    {VISUAL_RIGHT_ROWS.map((row, rowIdx) => (
                      <div key={rowIdx} className="grid grid-cols-2 gap-2">
                        {row.map((slot, colIdx) => {
                          if (!slot) {
                            return (
                              <div
                                key={`empty-${rowIdx}-${colIdx}`}
                                aria-hidden="true"
                                className="w-[68px] h-[56px] sm:w-[76px] sm:h-[60px]"
                              />
                            );
                          }
                          const isDisabledVisualWeapon =
                            slot.key === 'arma2' || slot.key === 'arma3' || slot.key === 'arma4';
                          if (isDisabledVisualWeapon) {
                            return (
                              <EquipmentSlotButton
                                key={slot.key}
                                slotKey={slot.key}
                                label={slot.label}
                                compact
                                disabled
                              />
                            );
                          }
                          return (
                            <EquipmentSlotButton
                              key={slot.key}
                              slotKey={slot.key}
                              label={slot.label}
                              item={activeSlotMap[slot.key]}
                              charAccent={selectedChar.bgHex}
                              compact
                              isVisual
                              setCounts={visualSetEffects.counts}
                              tooltipAlign="left"
                              onClear={() => clearSlotDirect('visual', slot.key)}
                              onClick={() =>
                                openPicker('visual', slot.key, slot.label, activeSlotMap[slot.key])
                              }
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center md:items-end gap-4 self-center">
                    <div className="grid grid-cols-2 gap-2.5">
                      <EquipmentSlotButton
                        slotKey={EQUIPMENT_WEAPON_SLOT.key}
                        label={EQUIPMENT_WEAPON_SLOT.label}
                        item={activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]}
                        characterId={selectedChar.id}
                        charAccent={selectedChar.bgHex}
                        enableCustomize
                        prefs={prefs}
                        setCounts={equipmentSetEffects.counts}
                        crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                        tooltipAlign="left"
                        onClear={() => clearSlotDirect('equipment', EQUIPMENT_WEAPON_SLOT.key)}
                        onOpenCards={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'cards'
                          )
                        }
                        onOpenStone={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'stone'
                          )
                        }
                        onOpenProperties={() =>
                          openCustomize(
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key],
                            'properties'
                          )
                        }
                        onClick={() =>
                          openPicker(
                            'equipment',
                            EQUIPMENT_WEAPON_SLOT.key,
                            EQUIPMENT_WEAPON_SLOT.label,
                            activeSlotMap[EQUIPMENT_WEAPON_SLOT.key]
                          )
                        }
                      />
                      <EquipmentSlotButton slotKey="swap" label="Troca de Arma" disabled />
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {EQUIPMENT_RIGHT_ROWS.map((row, rowIdx) => (
                        <div key={rowIdx} className="grid grid-cols-2 gap-2.5">
                          {row.map((slot) => (
                            <EquipmentSlotButton
                              key={slot.key}
                              slotKey={slot.key}
                              label={slot.label}
                              item={activeSlotMap[slot.key]}
                              characterId={selectedChar.id}
                              charAccent={selectedChar.bgHex}
                              enableCustomize
                              prefs={prefs}
                              setCounts={equipmentSetEffects.counts}
                              crossGradeOverrides={equipmentSetEffects.crossGradeOverrides}
                              tooltipAlign="left"
                              onClear={() => clearSlotDirect('equipment', slot.key)}
                              onOpenCards={() =>
                                openCustomize(
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key],
                                  'cards'
                                )
                              }
                              onOpenProperties={() =>
                                openCustomize(
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key],
                                  'properties'
                                )
                              }
                              onClick={() =>
                                openPicker(
                                  'equipment',
                                  slot.key,
                                  slot.label,
                                  activeSlotMap[slot.key]
                                )
                              }
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSubTab === 'pet' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-6 sm:p-8 transition-all duration-500"
            >
              <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-8">
                <div className="w-60 sm:w-72">
                  <CharacterShowcase char={selectedChar} compactHeight />
                </div>
                <div className="flex flex-col items-center gap-3">
                  <span className="text-sm uppercase tracking-wider font-semibold text-amber-300">
                    Mascote Equipado
                  </span>
                  <div className="relative group">
                    <button
                      type="button"
                      onClick={() => openPicker('pet', PET_SLOT.key, PET_SLOT.label, charState.pet)}
                      style={
                        charState.pet
                          ? {
                              borderColor: `${selectedChar.bgHex}aa`,
                              boxShadow: `0 0 24px -6px ${selectedChar.bgHex}88`,
                            }
                          : undefined
                      }
                      className={`w-44 h-44 rounded-2xl border-2 backdrop-blur-sm transition-all flex flex-col items-center justify-center p-3 text-center gap-1.5 ${
                        charState.pet
                          ? 'bg-[#12192b]/95 text-white hover:bg-[#172138]/95'
                          : 'border-zinc-800/90 bg-[#0b101d]/75 hover:border-zinc-600 text-zinc-400'
                      }`}
                    >
                      {charState.pet && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
                          ✓ Equipado
                        </span>
                      )}
                      <PetSlotThumb pet={charState.pet} />
                      <span className="text-sm font-bold">
                        {charState.pet ? charState.pet.name : 'Selecionar Pet'}
                      </span>
                      {charState.pet ? (
                        <span className="text-[11px] font-mono text-amber-300 leading-tight">
                          ATQ +{charState.pet.stats?.attack ?? 26} • DEF +{charState.pet.stats?.defense ?? 28} • HP +{charState.pet.stats?.hp ?? 28}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-400">1 slot de mascote</span>
                      )}
                    </button>
                    {charState.pet && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearSlotDirect('pet', PET_SLOT.key);
                        }}
                        title="Desequipar Mascote"
                        aria-label="Desequipar Mascote"
                        className="absolute -bottom-2 -right-2 z-30 w-7 h-7 rounded-lg bg-rose-600/95 hover:bg-rose-500 text-white flex items-center justify-center shadow-md border border-rose-300/60 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'runes' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <RunesPanel
                char={selectedChar}
                charState={charState}
                updateCharacter={updateCharacter}
              />
            </div>
          )}

          {activeSubTab === 'awakening' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <AwakeningTreePanel
                char={selectedChar}
                charState={charState}
                updateCharacter={updateCharacter}
              />
            </div>
          )}

          {activeSubTab === 'chase' && (
            <div
              style={stageBackgroundStyle}
              className="relative overflow-hidden p-4 sm:p-5 transition-all duration-500"
            >
              <ChaseLevelPanel
                char={selectedChar}
                charState={charState}
                accountCollections={saveData.accountCollections}
                updateCharacter={updateCharacter}
                onUpdateChaseAccount={onUpdateChaseAccount}
                onApplyChaseToAll={onApplyChaseToAll}
              />
            </div>
          )}

          {/* RESUMO DE CONJUNTOS ATIVOS + PENDÊNCIAS (aba Equipamento) */}
          {activeSubTab === 'equipment' && equipmentAudit.equippedCount > 0 && (
            <div className="border-t border-zinc-800/90 bg-[#0b101e]/95 px-4 py-3 space-y-2.5">
              {/* Conjuntos Ativos */}
              {equipmentSetEffects.activeSets.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Conjuntos Equipados
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {equipmentSetEffects.activeSets
                      .filter((s) => !equipmentSetEffects.crossGradeOverrides?.[s.id])
                      .map((setInfo) => {
                        const hasActive = setInfo.activeTiers.length > 0;
                        const nextTier = setInfo.bonuses.find(
                          (b) => b.pieces > setInfo.equippedCount
                        );
                        return (
                          <div
                            key={setInfo.id}
                            className={`rounded-xl border px-3 py-2 text-xs ${
                              hasActive
                                ? 'border-emerald-500/35 bg-emerald-500/8'
                                : 'border-zinc-800/80 bg-zinc-950/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-bold truncate ${
                                  hasActive ? 'text-emerald-300' : 'text-zinc-300'
                                }`}
                              >
                                {setInfo.name}
                              </span>
                              <span
                                className={`font-mono font-bold px-1.5 py-0.5 rounded text-[11px] shrink-0 ${
                                  hasActive
                                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                                }`}
                              >
                                {setInfo.equippedCount}/{setInfo.maxPieces}
                              </span>
                            </div>
                            {hasActive ? (
                              <div className="mt-1 text-[11px] text-amber-200/90 leading-snug">
                                {setInfo.activeTiers
                                  .slice(-2)
                                  .map((t) => `${t.pieces}p: ${t.label}`)
                                  .join(' • ')}
                              </div>
                            ) : (
                              <div className="mt-1 text-[11px] text-zinc-500">
                                Nenhum bônus de conjunto ativo ainda
                              </div>
                            )}
                            {nextTier && (
                              <div className="mt-0.5 text-[11px] text-zinc-400">
                                Próximo ({nextTier.pieces}p): {nextTier.label}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Itens Customizados equipados */}
              {(() => {
                const customEq = Object.entries(charState.equipment || {})
                  .filter(([, it]) => it && (it.isCustom || String(it.id || '').startsWith('custom_')))
                  .map(([slotKey, it]) => ({ slotKey, item: it }));
                if (customEq.length === 0) return null;
                return (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {customEq.map(({ slotKey, item }) => (
                      <span
                        key={`${slotKey}_${item.id}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/40 text-indigo-200"
                      >
                        *{item.name} customizado
                      </span>
                    ))}
                  </div>
                );
              })()}

              {/* Pendências rápidas */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
                  Checklist:
                </span>
                {equipmentAudit.emptyCardSlots === 0 &&
                equipmentAudit.incompletePropLabels.length === 0 &&
                equipmentAudit.missingStoneLabels.length === 0 ? (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                    ✓ Todas as peças equipadas estão completas
                  </span>
                ) : (
                  <>
                    {equipmentAudit.emptyCardSlots > 0 && (
                      <span
                        title={`Cartas faltando: ${equipmentAudit.missingCardLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-200 cursor-help"
                      >
                        {equipmentAudit.emptyCardSlots} espaço(s) de carta vazio(s)
                      </span>
                    )}
                    {equipmentAudit.incompletePropLabels.length > 0 && (
                      <span
                        title={`Propriedades incompletas: ${equipmentAudit.incompletePropLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-400/35 text-purple-200 cursor-help"
                      >
                        {equipmentAudit.incompletePropLabels.length} item(ns) com propriedades incompletas
                      </span>
                    )}
                    {equipmentAudit.missingStoneLabels.length > 0 && (
                      <span
                        title={`Sem pedra (+0): ${equipmentAudit.missingStoneLabels.join(', ')}`}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/35 text-amber-200 cursor-help"
                      >
                        {equipmentAudit.missingStoneLabels.length} peça(s) sem pedra (+0)
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* PAINEL DE STATUS INFERIOR */}
          <div className="rounded-b-2xl border-t border-zinc-800/90 bg-[#0d1320]/95">
            <div className="px-4 py-2.5 border-b border-zinc-800/90 flex items-center justify-between gap-2 bg-[#0a0f1a]">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-bold uppercase tracking-wider text-zinc-200">
                  Status
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/50 font-black text-sm text-amber-300 tracking-wide">
                  {stats.rank}
                </span>
                <span className="hidden sm:inline text-[11px] text-zinc-500">
                  • Clique em um atributo para ver o Raio-X
                </span>
              </div>
              {(() => {
                const customItems = [
                  ...Object.values(charState.equipment || {}),
                  ...Object.values(charState.visual || {}),
                ].filter((it) => it && (it.isCustom || String(it.id || '').startsWith('custom_')));
                const hasEqSets = equipmentSetEffects.activeSets.some((s) => s.activeTiers.length > 0);
                const hasVisSets = visualSetEffects.activeSets.some((s) => s.activeTiers.length > 0);
                if (!hasEqSets && !hasVisSets && customItems.length === 0) return null;
                return (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {equipmentSetEffects.activeSets
                      .filter((s) => s.activeTiers.length > 0)
                      .map((s) => (
                        <span
                          key={s.id}
                          className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300"
                        >
                          {s.name} ({s.equippedCount}/{s.maxPieces})
                        </span>
                      ))}
                    {visualSetEffects.activeSets
                      .filter((s) => s.activeTiers.length > 0)
                      .map((s) => (
                        <span
                          key={s.id}
                          className="text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-500/15 border border-purple-400/40 text-purple-200"
                        >
                          {s.name} ({s.equippedCount}/{s.maxPieces})
                        </span>
                      ))}
                    {customItems.map((it) => (
                      <span
                        key={it.id}
                        className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/40 text-indigo-200"
                      >
                        *{it.name} customizado
                      </span>
                    ))}
                  </div>
                );
              })()}
            </div>

            <div className="p-4 space-y-2.5">
              {/* ATAQUE TOTAL */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/10 border border-amber-400/35 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-bold text-amber-300">
                    Ataque Total
                  </span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900/90 border border-zinc-700/80 text-zinc-200">
                    {selectedChar.resourceType || 'MP'}
                  </span>
                </div>
                <span className="text-lg sm:text-xl font-black font-mono text-amber-300">
                  {stats.totalAttack.toLocaleString('pt-BR')}
                  {stats.errorMargin > 0 && (
                    <span className="text-sm font-semibold text-amber-200/75 ml-1.5">
                      ± {stats.errorMargin.toLocaleString('pt-BR')}
                    </span>
                  )}
                </span>
              </div>

              {breakdownStat && (
                <StatBreakdownPanel
                  statKey={breakdownStat.key}
                  statLabel={breakdownStat.label}
                  isPercent={breakdownStat.isPercent}
                  totalValue={stats[breakdownStat.key]}
                  sources={statSources}
                  sourceDetails={statSourceDetails}
                  onClose={() => setBreakdownStat(null)}
                />
              )}

              {/* GRID DE ATRIBUTOS 2 COLUNAS (41 STATUS DO JOGO — CLICÁVEL PARA RAIO-X) */}
              <div className="max-h-80 overflow-y-auto rounded-xl border border-zinc-800/80 bg-[#090d16]/75 divide-y divide-zinc-800/60">
                {statRows.map((row) => {
                  const renderCell = (cell) => {
                    if (!cell) return <div className="hidden sm:block" />;
                    const val = Number(stats[cell.key]) || 0;
                    const formatted = cell.isPercent ? fmtPct(val) : fmtNum(val);
                    const isSelected = breakdownStat?.key === cell.key;
                    const snapVal = snapshotStats ? Number(snapshotStats[cell.key]) || 0 : val;
                    const diff = isSimulating ? val - snapVal : 0;
                    const hasDiff = Math.abs(diff) > 0.005;
                    const isCritOverCap = cell.key === 'critChance' && val > critLimit;

                    return (
                      <button
                        type="button"
                        onClick={() =>
                          setBreakdownStat((prev) => (prev?.key === cell.key ? null : cell))
                        }
                        title={
                          isCritOverCap
                            ? `Acerto Crítico acima de ${critLimit}% (+${(val - critLimit).toFixed(2)}% excedente) — considere trocar peças/cartas/visuais de Crítico por Dano Crítico ou Dano nas Costas. Clique para ver o Raio-X.`
                            : `Ver Raio-X de ${cell.label}`
                        }
                        className={`w-full flex items-center justify-between px-3.5 py-2 gap-2 text-left transition-colors ${
                          isSelected
                            ? 'bg-indigo-500/20 text-white'
                            : 'hover:bg-zinc-800/50'
                        }`}
                      >
                        <span className="text-zinc-300 truncate flex items-center gap-1.5">
                          <span className="truncate">{cell.label}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0 font-mono font-semibold">
                          {isCritOverCap && (
                            <span
                              title={`Acima de ${critLimit}% (+${(val - critLimit).toFixed(2)}% excedente)`}
                              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-400/20 border border-amber-400/80 text-amber-300 text-xs leading-none"
                            >
                              💡
                            </span>
                          )}
                          {hasDiff && (
                            <span
                              className={`text-[11px] font-bold ${
                                diff > 0 ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              ({diff > 0 ? '+' : ''}
                              {cell.isPercent
                                ? `${diff.toFixed(2)}%`
                                : Math.round(diff).toLocaleString('pt-BR')}
                              )
                            </span>
                          )}
                          <span
                            className={
                              isCritOverCap
                                ? 'text-emerald-400 font-bold'
                                : isSelected
                                  ? 'text-amber-300'
                                  : 'text-zinc-100'
                            }
                          >
                            {formatted}
                          </span>
                        </span>
                      </button>
                    );
                  };

                  return (
                    <div
                      key={row.left.key}
                      className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/60 text-sm"
                    >
                      {renderCell(row.left)}
                      {renderCell(row.right)}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <EquipmentPickerModal
        open={Boolean(pickerState)}
        characterId={selectedChar.id}
        characterName={selectedChar.name}
        category={pickerState?.category}
        slotKey={pickerState?.slotKey}
        slotLabel={pickerState?.slotLabel || ''}
        currentItem={pickerState?.currentItem}
        getDeltaTotalAttack={
          pickerState
            ? (candidate) =>
                simulateDeltaTotalAttack(pickerState.category, pickerState.slotKey, candidate)
            : undefined
        }
        onSelect={handleSelectItem}
        onClear={handleClearItem}
        onClose={() => setPickerState(null)}
      />

      <Suspense fallback={null}>
        {customizeState && (
          <EquipmentCustomizeModal
            characterId={selectedChar.id}
            open={Boolean(customizeState)}
            characterName={selectedChar.name}
            slotKey={customizeState?.slotKey}
            slotLabel={customizeState?.slotLabel || ''}
            item={customizeState?.item}
            initialTab={customizeState?.initialTab || 'properties'}
            getDeltaTotalAttack={(draftItem) =>
              simulateDeltaTotalAttack('equipment', customizeState.slotKey, draftItem)
            }
            onSave={handleSaveCustomization}
            onClose={() => setCustomizeState(null)}
          />
        )}

        {titlePickerOpen && (
          <TitlePickerModal
            open={titlePickerOpen}
            characterName={selectedChar.name}
            currentItem={charState.title}
            onSelect={(titleItem) => {
              updateCharacter(selectedChar.id, (prev) => ({ ...prev, title: titleItem }));
              setTitlePickerOpen(false);
            }}
            onClear={() => {
              updateCharacter(selectedChar.id, (prev) => ({ ...prev, title: null }));
              setTitlePickerOpen(false);
            }}
            onClose={() => setTitlePickerOpen(false)}
          />
        )}

        {upgradePlannerOpen && (
          <UpgradePlannerModal
            prefs={prefs}
            critLimit={critLimit}
            onApply={result => {
              updateCharacter(selectedChar.id, result.applyUpgrade, true);
              setUpgradePlannerOpen(false);
            }}
            simulating={isSimulating}
            open={upgradePlannerOpen}
            onClose={() => setUpgradePlannerOpen(false)}
            character={selectedChar}
            charState={charState}
            accountCollections={saveData.accountCollections}
            charactersState={saveData.characters}
            onSimulateUpgrade={handleSimulateUpgrade}
          />
        )}

        {shareModalOpen && (
          <BuildShareModal
            open={shareModalOpen}
            initialCode={receivedCode}
            onClose={() => { setShareModalOpen(false); onDismissIncoming(); }}
            character={selectedChar}
            charState={charState}
            onSimulateImportedBuild={handleSimulateImportedBuild}
            onApplyImportedBuild={handleApplyImportedBuild}
          />
        )}

        {compareModalOpen && (
          <BuildCompareModal
            hidden={ui.hidden}
            open={compareModalOpen}
            onClose={() => setCompareModalOpen(false)}
            leftChar={selectedChar}
            leftCharState={charState}
            charactersState={saveData.characters}
            accountCollections={saveData.accountCollections}
          />
        )}
      </Suspense>
    </div>
  );
}
