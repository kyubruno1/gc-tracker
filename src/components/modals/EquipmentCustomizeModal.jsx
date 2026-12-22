import { resolveEquipmentImageSrc } from '../../constants/equipmentImages';
import React, { useEffect, useMemo, useState } from 'react';
import { MonsterCardVisual } from '../characters/MonsterCardVisual';
import {
  EQUIPMENT_PROPERTY_MAP,
  canSlotHaveStoneAndCards,
  findStonePropertyById,
  formatEquipStatValue,
  getAllowedPropertiesForItem,
  getAncestralPropertyRollGrade,
  getEquipmentRarityMeta,
  getFortificationStatBonus,
  getStandardPropertyDefault,
  getStoneLevelStyle,
  getStonePropertyPool,
  inferEquipmentLevel,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';
import {
  CUSTOM_MONSTER_CARD_ID,
  MONSTER_CARDS_BY_ID,
  MONSTER_CARDS_CATALOG,
  getCardSlotGroupForEquipmentSlot,
  getCardSlotGroupLabel,
  isCardCompatibleWithSlot,
} from '../../constants/monsterCardsCatalog';

const CARD_STAT_FILTER_OPTIONS = [
  { value: 'all', label: 'Todos os efeitos' },
  { value: 'attack', label: 'Ataque' },
  { value: 'specialAttack', label: 'Ataque Especial' },
  { value: 'critChance', label: 'Acerto Crítico' },
  { value: 'critDamage', label: 'Dano Crítico' },
  { value: 'mpRecovery', label: 'Recup. MP/AP' },
  { value: 'defense', label: 'Defesa' },
  { value: 'hp', label: 'Vitalidade (HP)' },
  { value: 'contaminationResist', label: 'Resist. Contaminação' },
];

function clampAncestralProp(def, rawVal) {
  if (!def) return 0;
  const n = Number(rawVal);
  if (!Number.isFinite(n)) return def.ancestralMin;
  const clamped = Math.min(def.ancestralMax, Math.max(def.ancestralMin, n));
  return def.isPercent ? Number(clamped.toFixed(2)) : Math.round(clamped);
}

function createEmptyCardSlot() {
  return {
    cardId: '',
    name: '',
    origin: '',
    image: '',
    isCustom: false,
    stats: [
      { key: '', value: 0 },
      { key: '', value: 0 },
    ],
  };
}

export function EquipmentCustomizeModal({
  open,
  characterName,
  characterId,
  slotKey,
  slotLabel,
  item,
  initialTab = 'properties',
  getDeltaTotalAttack,
  onSave,
  onClose,
}) {
  const fortifiable = canSlotHaveStoneAndCards(slotKey);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [properties, setProperties] = useState([]);
  const [cards, setCards] = useState([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
  const [hasStone, setHasStone] = useState(false);
  const [stoneLevel, setStoneLevel] = useState(0);
  const [stonePropertyId, setStonePropertyId] = useState('');

  // Filtros do catálogo de cartas
  const [cardSearch, setCardSearch] = useState('');
  const [cardStatFilter, setCardStatFilter] = useState('all');
  const [cardSlotOnly, setCardSlotOnly] = useState(true);
  const [cardSort, setCardSort] = useState('value');

  useEffect(() => {
    if (!open || !item) return;
    const inferredRarity = inferEquipmentRarity(item);
    const meta = getEquipmentRarityMeta(inferredRarity);
    const level = inferEquipmentLevel(item, slotKey);
    const allowedSet = new Set(getAllowedPropertiesForItem(item).map((p) => p.key));

    setActiveTab(
      (initialTab === 'cards' || initialTab === 'stone') && !fortifiable
        ? 'properties'
        : initialTab
    );

    const isCustomInit = Boolean(
      item.isCustom || (typeof item.id === 'string' && item.id.startsWith('custom_'))
    );
    const initProps = Array.from({ length: 5 }, (_, i) => {
      const existing = item.properties?.[i];
      if (existing && EQUIPMENT_PROPERTY_MAP[existing.key] && allowedSet.has(existing.key)) {
        const val =
          inferredRarity === 'ancestral' || isCustomInit
            ? Number(existing.value) || 0
            : getStandardPropertyDefault(existing.key, level, item);
        return { key: existing.key, value: val };
      }
      return { key: '', value: 0 };
    });
    setProperties(initProps);

    const initCards = Array.from({ length: 4 }, (_, i) => {
      const existing = item.cards?.[i];
      if (existing && (existing.name || existing.cardId || Array.isArray(existing.stats))) {
        const statsArr = Array.isArray(existing.stats) ? existing.stats : [];
        const catalogRef = existing.cardId ? MONSTER_CARDS_BY_ID[existing.cardId] : null;
        return {
          cardId: existing.cardId || '',
          name: existing.name || catalogRef?.name || 'Carta',
          origin: existing.origin || catalogRef?.origin || '',
          image: existing.image || catalogRef?.image || '',
          isCustom: Boolean(existing.isCustom || existing.cardId === CUSTOM_MONSTER_CARD_ID),
          stats: [
            statsArr[0] ? { ...statsArr[0] } : { key: '', value: 0 },
            statsArr[1] ? { ...statsArr[1] } : { key: '', value: 0 },
          ],
        };
      }
      return createEmptyCardSlot();
    });
    setCards(initCards);
    setSelectedCardIdx(0);
    setCardSearch('');
    setCardStatFilter('all');
    setCardSlotOnly(true);
    setCardSort('value');

    const equippedStone =
      Boolean(item.stone && typeof item.stone === 'object') || Number(item.enhancement) > 0;
    const lvl = equippedStone
      ? Math.max(0, Math.min(meta.maxStoneLevel, Number(item.stone?.level ?? item.enhancement) || 0))
      : 0;
    setHasStone(equippedStone);
    setStoneLevel(lvl);
    const validStoneProp = equippedStone
      ? findStonePropertyById(slotKey, inferredRarity, item.stone?.propertyId)
      : null;
    setStonePropertyId(validStoneProp ? validStoneProp.id : '');
  }, [open, item, slotKey, initialTab, fortifiable]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  const filteredCatalogCards = useMemo(() => {
    const q = cardSearch.trim().toLowerCase();
    const list = MONSTER_CARDS_CATALOG.filter((card) => {
      if (cardSlotOnly && slotKey && !isCardCompatibleWithSlot(card, slotKey)) {
        return false;
      }
      if (cardStatFilter !== 'all') {
        if (!card.stats.some((s) => s.key === cardStatFilter)) return false;
      }
      if (q) {
        const hay = `${card.name} ${card.nameEn} ${card.origin} #${card.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (cardSort === 'value') {
      sorted.sort((a, b) => {
        const aVal =
          cardStatFilter !== 'all'
            ? a.stats.find((s) => s.key === cardStatFilter)?.value || 0
            : a.stats[0]?.value || 0;
        const bVal =
          cardStatFilter !== 'all'
            ? b.stats.find((s) => s.key === cardStatFilter)?.value || 0
            : b.stats[0]?.value || 0;
        if (bVal !== aVal) return bVal - aVal;
        return a.name.localeCompare(b.name, 'pt-BR');
      });
    } else if (cardSort === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    } else {
      sorted.sort((a, b) => {
        const aNum = Number(a.id);
        const bNum = Number(b.id);
        if (Number.isFinite(aNum) && Number.isFinite(bNum)) return aNum - bNum;
        return String(a.id).localeCompare(String(b.id));
      });
    }
    return sorted;
  }, [cardSearch, cardStatFilter, cardSlotOnly, cardSort, slotKey]);

  if (!open || !item) return null;

  const imageSrc = resolveEquipmentImageSrc(item, slotKey, characterId);
  const rarity = inferEquipmentRarity(item);
  const rarityMeta = getEquipmentRarityMeta(rarity);
  const itemLevel = inferEquipmentLevel(item, slotKey);
  const allowedProperties = getAllowedPropertiesForItem(item);
  const isAncestral = rarity === 'ancestral';
  const isCustomItem = Boolean(
    item?.isCustom || (typeof item?.id === 'string' && item.id.startsWith('custom_'))
  );
  const stonePool = fortifiable ? getStonePropertyPool(slotKey, rarity) : [];
  const stoneBonus = fortifiable ? getFortificationStatBonus(slotKey, stoneLevel, rarity) : null;
  const currentSlotGroupLabel = getCardSlotGroupLabel(getCardSlotGroupForEquipmentSlot(slotKey));

  const handlePropKeyChange = (idx, nextKey) => {
    const def = EQUIPMENT_PROPERTY_MAP[nextKey];
    setProperties((prev) => {
      const next = [...prev];
      next[idx] = {
        key: nextKey,
        value: def ? (isAncestral ? def.ancestralMax : getStandardPropertyDefault(nextKey, itemLevel, item)) : 0,
      };
      return next;
    });
  };

  const handlePropValueChange = (idx, val) => {
    setProperties((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], value: val };
      return next;
    });
  };

  const selectCatalogCard = (cardIdx, catalogCard) => {
    setCards((prev) => {
      const next = [...prev];
      next[cardIdx] = {
        cardId: catalogCard.id,
        name: catalogCard.name,
        origin: catalogCard.origin,
        image: catalogCard.image || '',
        isCustom: false,
        stats: [
          catalogCard.stats[0] ? { ...catalogCard.stats[0] } : { key: '', value: 0 },
          catalogCard.stats[1] ? { ...catalogCard.stats[1] } : { key: '', value: 0 },
        ],
      };
      return next;
    });
  };

  const selectCustomCard = (cardIdx) => {
    setCards((prev) => {
      const next = [...prev];
      const existing = next[cardIdx];
      next[cardIdx] = {
        cardId: CUSTOM_MONSTER_CARD_ID,
        name:
          existing?.isCustom && existing.name
            ? existing.name
            : 'Carta Customizada',
        origin: 'Personalizada',
        image: '',
        isCustom: true,
        stats:
          existing?.isCustom && Array.isArray(existing.stats)
            ? existing.stats.map((s) => ({ ...s }))
            : [
                { key: '', value: 0 },
                { key: '', value: 0 },
              ],
      };
      return next;
    });
  };

  const applyCurrentCardToAllSlots = () => {
    const source = cards[selectedCardIdx];
    if (!source) return;
    setCards((prev) =>
      prev.map((c, idx) =>
        idx < rarityMeta.cardSlots
          ? {
              cardId: source.cardId || '',
              name: source.name,
              origin: source.origin || '',
              image: source.image || '',
              isCustom: Boolean(source.isCustom),
              stats: source.stats.map((s) => ({ ...s })),
            }
          : c
      )
    );
  };

  const handleCardNameChange = (cardIdx, nextName) => {
    setCards((prev) => {
      const next = [...prev];
      const target = next[cardIdx] || createEmptyCardSlot();
      next[cardIdx] = { ...target, name: nextName };
      return next;
    });
  };

  const handleCardStatChange = (cardIdx, statIdx, field, val) => {
    setCards((prev) => {
      const next = [...prev];
      const target = next[cardIdx] || {
        ...createEmptyCardSlot(),
        cardId: CUSTOM_MONSTER_CARD_ID,
        name: 'Carta Customizada',
        origin: 'Personalizada',
        isCustom: true,
      };
      const nextStats = target.stats.map((s, i) =>
        i === statIdx ? { ...s, [field]: val } : s
      );
      next[cardIdx] = {
        ...target,
        name: target.name || 'Carta Customizada',
        stats: nextStats,
      };
      return next;
    });
  };

  const handleClearCardSlot = (cardIdx) => {
    setCards((prev) => {
      const next = [...prev];
      next[cardIdx] = createEmptyCardSlot();
      return next;
    });
  };

  const buildDraftItem = () => {
    const allowedSet = new Set(allowedProperties.map((p) => p.key));
    const cleanedProps = properties
      .slice(0, rarityMeta.propertySlots)
      .map((p) => {
        if (!p.key || !allowedSet.has(p.key)) return null;
        const def = EQUIPMENT_PROPERTY_MAP[p.key];
        if (!def) return null;
        const value = isCustomItem
          ? def.isPercent
            ? Math.max(0, Number((Number(p.value) || 0).toFixed(2)))
            : Math.max(0, Math.round(Number(p.value) || 0))
          : isAncestral
            ? clampAncestralProp(def, p.value)
            : getStandardPropertyDefault(p.key, itemLevel, item);
        return { key: p.key, value };
      })
      .filter(Boolean);

    const cleanedCards = fortifiable
      ? cards.slice(0, rarityMeta.cardSlots).map((c) => {
          const validStats = (c.stats || [])
            .filter((s) => s && s.key && Number(s.value) > 0)
            .map((s) => ({ key: s.key, value: Number(s.value) }));
          const hasCard = validStats.length > 0 || Boolean(c.cardId) || Boolean(c.name?.trim());
          if (!hasCard) return null;
          const outCard = {
            name: c.name?.trim() || 'Carta',
            stats: validStats,
          };
          if (c.cardId) outCard.cardId = c.cardId;
          if (c.origin) outCard.origin = c.origin;
          if (c.image) outCard.image = c.image;
          if (c.isCustom) outCard.isCustom = true;
          return outCard;
        })
      : [];

    const normalizedStoneLvl = fortifiable
      ? Math.max(0, Math.min(rarityMeta.maxStoneLevel, Math.floor(Number(stoneLevel) || 0)))
      : 0;
    const cleanedStone =
      fortifiable && hasStone
        ? {
            level: normalizedStoneLvl,
            propertyId: stonePropertyId || '',
          }
        : null;

    return {
      ...item,
      rarity,
      properties: cleanedProps,
      cards: cleanedCards,
      stone: cleanedStone,
      enhancement: cleanedStone && cleanedStone.level > 0 ? cleanedStone.level : undefined,
    };
  };

  const draftItem = buildDraftItem();
  const taPreview =
    typeof getDeltaTotalAttack === 'function' ? getDeltaTotalAttack(draftItem) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(draftItem);
  };

  const currentCard = cards[selectedCardIdx] || createEmptyCardSlot();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Customizar ${item.name}`}
        className="w-full max-w-4xl rounded-2xl border border-indigo-500/35 bg-[#0e1424] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABEÇALHO */}
        <div className="px-5 py-4 border-b border-zinc-800 bg-[#0a0f1d] flex items-center justify-between gap-3">
          {imageSrc && (
            <img
              key={imageSrc}
              src={imageSrc}
              alt=""
              onError={(e) => { e.currentTarget.hidden = true; }}
              className="size-12 shrink-0 rounded-lg border border-indigo-400/30 bg-black/40 p-1 object-contain"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
              {slotLabel} • {characterName}
            </div>
            <h3 className={`text-base sm:text-lg font-bold truncate ${rarityMeta.textClass}`}>
              {fortifiable && hasStone ? `(+${stoneLevel}) ` : ''}
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar customização"
            className="text-zinc-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-zinc-800 text-base font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        {/* ABAS DO MODAL: Propriedades | Cartas | Fortificação */}
        <div className="px-5 pt-3 bg-[#0b101e] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="inline-flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            <button
              type="button"
              onClick={() => setActiveTab('properties')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                activeTab === 'properties'
                  ? 'bg-purple-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100'
              }`}
            >
              ⇄ Propriedades ({rarityMeta.propertySlots})
            </button>
            {fortifiable && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('cards')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === 'cards'
                      ? 'bg-sky-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  ▣ Cartas ({rarityMeta.cardSlots})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('stone')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    activeTab === 'stone'
                      ? 'bg-amber-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  ◆ Pedra (+{stoneLevel})
                </button>
              </>
            )}
          </div>

          {/* Badge fixa de Raridade e Nível */}
          <div className="inline-flex items-center gap-1.5">
            {itemLevel && (
              <span className="px-2 py-1 rounded-lg text-xs font-mono font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300">
                LV {itemLevel}
              </span>
            )}
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${rarityMeta.badgeClass}`}>
              {rarityMeta.label}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* ABA 1: PROPRIEDADES */}
          {activeTab === 'properties' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                <span>
                  Raridade <strong className={rarityMeta.textClass}>{rarityMeta.label}</strong>:{' '}
                  até <strong className="text-zinc-100">{rarityMeta.propertySlots} propriedades</strong>
                  {isAncestral ? ' (valores em range mín ~ máx do Vazio)' : ''}
                </span>
              </div>

              <div className="space-y-2.5">
                {Array.from({ length: rarityMeta.propertySlots }, (_, idx) => {
                  const prop = properties[idx] || { key: '', value: 0 };
                  const def = prop.key ? EQUIPMENT_PROPERTY_MAP[prop.key] : null;
                  const usedElsewhere = new Set(
                    properties
                      .slice(0, rarityMeta.propertySlots)
                      .filter((_, otherIdx) => otherIdx !== idx)
                      .map((p) => p?.key)
                      .filter(Boolean)
                  );
                  const fixedValue = def ? getStandardPropertyDefault(def.key, itemLevel, item) : 0;
                  const ancestralRollGrade =
                    isAncestral && !isCustomItem && def
                      ? getAncestralPropertyRollGrade(def.key, prop.value, slotKey)
                      : null;

                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-2 items-center">
                        <select
                          value={prop.key}
                          onChange={(e) => handlePropKeyChange(idx, e.target.value)}
                          className={`bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/60 ${
                            ancestralRollGrade ? `${ancestralRollGrade.textClass} font-semibold` : 'text-zinc-100'
                          }`}
                        >
                          <option value="">— Propriedade {idx + 1} —</option>
                          {allowedProperties
                            .filter((opt) => opt.key === prop.key || !usedElsewhere.has(opt.key))
                            .map((opt) => {
                              const optVal = getStandardPropertyDefault(opt.key, itemLevel, item);
                              const suffix = isAncestral
                                ? ` (${opt.isPercent ? `${opt.ancestralMin.toFixed(2)}~${opt.ancestralMax.toFixed(2)}%` : `${opt.ancestralMin}~${opt.ancestralMax}`})`
                                : ` (+${formatEquipStatValue(opt.key, optVal)})`;
                              return (
                                <option key={opt.key} value={opt.key} className="text-zinc-100 bg-zinc-950">
                                  {opt.label}
                                  {suffix}
                                </option>
                              );
                            })}
                        </select>

                        {isAncestral || isCustomItem ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              disabled={!def}
                              min={isCustomItem ? 0 : def ? def.ancestralMin : 0}
                              max={isCustomItem ? undefined : def ? def.ancestralMax : undefined}
                              step={def?.step || 0.01}
                              value={def ? prop.value : ''}
                              placeholder="0"
                              onChange={(e) =>
                                handlePropValueChange(
                                  idx,
                                  e.target.value === '' ? '' : Number(e.target.value)
                                )
                              }
                              onBlur={() => {
                                if (def && isAncestral && !isCustomItem) {
                                  handlePropValueChange(idx, clampAncestralProp(def, prop.value));
                                }
                              }}
                              className={`w-full bg-zinc-950 border border-zinc-700/80 disabled:opacity-40 rounded-lg px-3 py-2 text-right font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/60 ${
                                ancestralRollGrade ? ancestralRollGrade.textClass : 'text-amber-200'
                              }`}
                            />
                            {def?.isPercent && (
                              <span className="text-sm font-mono text-zinc-400">%</span>
                            )}
                          </div>
                        ) : (
                          <div className="w-full bg-zinc-950/70 border border-zinc-800/90 rounded-lg px-3 py-2 text-right font-mono text-sm font-bold text-sky-300 select-none">
                            {def ? `+${formatEquipStatValue(def.key, fixedValue)}` : '—'}
                          </div>
                        )}
                      </div>

                      {isAncestral && !isCustomItem && def && (
                        <div className="flex items-center gap-2">
                          {ancestralRollGrade && (
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider shrink-0 ${ancestralRollGrade.badgeClass}`}
                            >
                              {ancestralRollGrade.label}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePropValueChange(idx, def.ancestralMin)}
                            className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[11px] font-mono text-zinc-300 shrink-0"
                          >
                            Mín
                          </button>
                          <input
                            type="range"
                            min={def.ancestralMin}
                            max={def.ancestralMax}
                            step={def.step}
                            value={clampAncestralProp(def, prop.value)}
                            onChange={(e) => handlePropValueChange(idx, Number(e.target.value))}
                            className="flex-1 accent-indigo-500 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => handlePropValueChange(idx, def.ancestralMax)}
                            className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-[11px] font-mono text-rose-200 shrink-0"
                          >
                            Máx
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ABA 2: ENCAIXE DE CARTAS */}
          {activeTab === 'cards' && fortifiable && (
            <div className="space-y-4">
              {/* Visualização dos 1..4 slots de carta */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Array.from({ length: rarityMeta.cardSlots }, (_, idx) => {
                  const c = cards[idx];
                  const stats = (c?.stats || []).filter((s) => s && s.key && Number(s.value) > 0);
                  const hasCard = Boolean(c?.name || c?.cardId || stats.length > 0);
                  const selected = selectedCardIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedCardIdx(idx)}
                      className={`rounded-xl border-2 p-2 text-left transition-all min-h-[108px] flex flex-col justify-between ${
                        selected
                          ? 'border-sky-400 bg-sky-500/15 shadow-md shadow-sky-500/20'
                          : hasCard
                            ? 'border-amber-400/60 bg-amber-500/10 hover:border-amber-300'
                            : 'border-dashed border-zinc-700 bg-zinc-950/70 hover:border-zinc-500'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-mono font-bold text-zinc-300">
                          Carta {idx + 1}
                        </span>
                        {hasCard && (
                          <span className="text-[10px] text-amber-300 font-bold">
                            {c?.isCustom ? '✦' : '★'}
                          </span>
                        )}
                      </div>
                      {hasCard ? (
                        <div className="flex items-center gap-2 mt-1 min-w-0">
                          {c?.image && (
                            <div className="w-11 shrink-0">
                              <MonsterCardVisual card={c} compact />
                            </div>
                          )}
                          <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="text-xs font-bold text-amber-200 truncate" title={c.name}>
                              {c.name || 'Carta'}
                            </div>
                            {stats.length > 0 ? (
                              stats.map((st, sIdx) => (
                                <div key={sIdx} className="text-[11px] font-mono text-zinc-200 truncate">
                                  + {formatEquipStatValue(st.key, st.value)}{' '}
                                  {EQUIPMENT_PROPERTY_MAP[st.key]?.label || st.key}
                                </div>
                              ))
                            ) : (
                              <div className="text-[10px] text-zinc-400 italic truncate">
                                Sem status
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-zinc-500 italic mt-2">Slot vazio</div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* EDITANDO CARTA X DE Y (somente leitura para cartas do catálogo; editável para Carta Customizada) */}
              <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Editando Carta {selectedCardIdx + 1} de {rarityMeta.cardSlots}
                  </span>
                  <div className="flex items-center gap-2">
                    {rarityMeta.cardSlots > 1 && (
                      <button
                        type="button"
                        onClick={applyCurrentCardToAllSlots}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500/20 hover:bg-sky-500/35 text-sky-200 border border-sky-400/50"
                      >
                        Aplicar em todos ({rarityMeta.cardSlots})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleClearCardSlot(selectedCardIdx)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                {currentCard.isCustom ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-purple-300">
                      <span className="font-semibold">
                        ✦ Modo Carta Customizada (valores editáveis manualmente)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={currentCard.name || ''}
                      onChange={(e) => handleCardNameChange(selectedCardIdx, e.target.value)}
                      placeholder="Nome da carta (ex: Nova Carta do Vazio)"
                      className="w-full bg-zinc-950 border border-purple-500/50 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                    />
                    <div className="space-y-2">
                      {[0, 1].map((sIdx) => {
                        const st = currentCard.stats?.[sIdx] || { key: '', value: 0 };
                        const def = st.key ? EQUIPMENT_PROPERTY_MAP[st.key] : null;
                        return (
                          <div
                            key={sIdx}
                            className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2 items-center"
                          >
                            <select
                              value={st.key}
                              onChange={(e) =>
                                handleCardStatChange(selectedCardIdx, sIdx, 'key', e.target.value)
                              }
                              className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                            >
                              <option value="">
                                — Atributo {sIdx + 1} da carta {sIdx === 1 ? '(opcional)' : ''} —
                              </option>
                              {EQUIPMENT_PROPERTY_DEFS.map((opt) => (
                                <option key={opt.key} value={opt.key}>
                                  {opt.label}{opt.isPercent ? ' (%)' : ''}
                                </option>
                              ))}
                            </select>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                step={def?.step || 0.01}
                                disabled={!st.key}
                                value={st.key ? st.value : ''}
                                placeholder="0"
                                onChange={(e) =>
                                  handleCardStatChange(
                                    selectedCardIdx,
                                    sIdx,
                                    'value',
                                    e.target.value === '' ? '' : Number(e.target.value)
                                  )
                                }
                                className="w-full bg-zinc-950 border border-zinc-700/80 disabled:opacity-40 rounded-lg px-3 py-2 text-right font-mono text-sm font-bold text-amber-200 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                              />
                              {def?.isPercent && (
                                <span className="text-sm font-mono text-zinc-400">%</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : currentCard.name || currentCard.cardId ? (
                  <div className="rounded-lg border border-zinc-800/90 bg-zinc-950/75 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-amber-200">
                          {currentCard.name}
                          {currentCard.cardId && (
                            <span className="ml-2 text-[11px] font-mono text-zinc-500">
                              #{currentCard.cardId}
                            </span>
                          )}
                        </div>
                        {currentCard.origin && (
                          <div className="text-xs text-zinc-400 mt-0.5">
                            Origem: <span className="text-zinc-300">{currentCard.origin}</span>
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-400">
                        Valor fixo da carta
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      {(currentCard.stats || []).filter((s) => s && s.key && Number(s.value) > 0)
                        .length > 0 ? (
                        (currentCard.stats || [])
                          .filter((s) => s && s.key && Number(s.value) > 0)
                          .map((st, sIdx) => (
                            <div
                              key={sIdx}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-400/35 text-xs"
                            >
                              <span className="text-zinc-200">
                                {EQUIPMENT_PROPERTY_MAP[st.key]?.label || st.key}
                              </span>
                              <span className="font-mono font-bold text-amber-300">
                                +{formatEquipStatValue(st.key, st.value)}
                              </span>
                            </div>
                          ))
                      ) : (
                        <span className="text-xs text-zinc-500 italic">
                          Esta carta não possui status cadastrado no catálogo.
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/50 px-3 py-2.5 text-xs text-zinc-400">
                    Nenhuma carta equipada neste slot. Selecione uma carta na coleção abaixo ou use{' '}
                    <span className="text-purple-300 font-semibold">✦ Carta Customizada</span>.
                  </div>
                )}
              </div>

              {/* COLEÇÃO — CARTA DE MONSTRO (estilo in-game) */}
              <div className="rounded-xl border border-indigo-500/30 bg-[#0b1020] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                      Coleção — Carta de Monstro
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">
                      {filteredCatalogCards.length} / {MONSTER_CARDS_CATALOG.length}
                    </span>
                  </div>
                  <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setCardSlotOnly(true)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        cardSlotOnly
                          ? 'bg-sky-600 text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Compatíveis ({currentSlotGroupLabel})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardSlotOnly(false)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        !cardSlotOnly
                          ? 'bg-indigo-600 text-white'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Todas ({MONSTER_CARDS_CATALOG.length})
                    </button>
                  </div>
                </div>

                {/* Barra de busca + Efeito de Carta + Reorganizar */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_175px_150px] gap-2">
                  <input
                    type="text"
                    value={cardSearch}
                    onChange={(e) => setCardSearch(e.target.value)}
                    placeholder="Buscar carta por nome ou origem (ex: Uno, Gaian, Harrier)..."
                    className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
                  />
                  <select
                    value={cardStatFilter}
                    onChange={(e) => setCardStatFilter(e.target.value)}
                    aria-label="Efeito de Carta"
                    className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
                  >
                    {CARD_STAT_FILTER_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={cardSort}
                    onChange={(e) => setCardSort(e.target.value)}
                    aria-label="Reorganizar"
                    className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/60"
                  >
                    <option value="value">Maior status</option>
                    <option value="id">Ordem (#ID)</option>
                    <option value="name">Nome (A–Z)</option>
                  </select>
                </div>

                {/* Grid estilo Coleção -> Carta de Monstro do jogo (5 colunas com arte real) */}
                <div className="max-h-[380px] overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {/* Carta Customizada sempre disponível no início */}
                  <button
                    type="button"
                    onClick={() => selectCustomCard(selectedCardIdx)}
                    className={`w-full aspect-[212/296] rounded-lg border-2 border-dashed p-2.5 text-left transition-all flex flex-col justify-between ${
                      currentCard.isCustom
                        ? 'border-purple-400 bg-purple-500/20 shadow-md shadow-purple-500/20'
                        : 'border-purple-500/45 bg-purple-950/25 hover:border-purple-400 hover:bg-purple-500/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-purple-200 leading-tight">
                        ✦ Carta Customizada
                      </span>
                    </div>
                    <div className="my-auto text-[11px] text-purple-100/85 leading-snug text-center px-1">
                      Definir nome e status manualmente (para cartas futuras)
                    </div>
                    <div className="text-[10px] text-purple-300/80 text-center font-semibold border-t border-purple-500/30 pt-1">
                      Valor editável acima
                    </div>
                  </button>

                  {filteredCatalogCards.slice(0, 150).map((card) => {
                    const isSelected = !currentCard.isCustom && currentCard.cardId === card.id;
                    return (
                      <MonsterCardVisual
                        key={card.id}
                        card={card}
                        selected={isSelected}
                        onClick={() => selectCatalogCard(selectedCardIdx, card)}
                      />
                    );
                  })}
                </div>

                {filteredCatalogCards.length > 150 && (
                  <div className="text-[11px] text-zinc-400 text-center">
                    Mostrando as primeiras 150 de {filteredCatalogCards.length} cartas. Use a busca
                    ou os filtros acima para localizar qualquer carta.
                  </div>
                )}

                {filteredCatalogCards.length === 0 && (
                  <div className="text-xs text-zinc-400 text-center py-4">
                    Nenhuma carta encontrada com esses filtros. Tente alternar para{' '}
                    <button
                      type="button"
                      onClick={() => setCardSlotOnly(false)}
                      className="text-sky-300 underline font-semibold"
                    >
                      Todas ({MONSTER_CARDS_CATALOG.length})
                    </button>
                    .
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABA 3: PEDRA DE FORTIFICAÇÃO (+0..+17 / +18) */}
          {activeTab === 'stone' && fortifiable && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Nível da Pedra de Fortificação (0 até +{rarityMeta.maxStoneLevel})
                    </div>
                    {stoneBonus && (
                      <div className="text-sm text-zinc-300 mt-0.5">
                        <strong className="font-mono text-emerald-300">
                          {stoneBonus.statLabel} +{stoneBonus.value.toLocaleString('pt-BR')}
                        </strong>
                      </div>
                    )}
                  </div>
                  <span
                    className={`font-mono font-black ${
                      hasStone ? `text-2xl ${getStoneLevelStyle(stoneLevel).textClass}` : 'text-sm text-zinc-400'
                    }`}
                  >
                    {hasStone ? `+${stoneLevel}` : 'Sem pedra'}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={rarityMeta.maxStoneLevel}
                  step={1}
                  value={hasStone ? stoneLevel : 0}
                  onChange={(e) => {
                    setHasStone(true);
                    setStoneLevel(Number(e.target.value));
                  }}
                  className="w-full accent-amber-500 cursor-pointer"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHasStone(false);
                      setStoneLevel(0);
                      setStonePropertyId('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                      !hasStone
                        ? 'bg-zinc-700/60 border-zinc-400 text-white'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    Sem pedra
                  </button>
                  {[0, 9, 15, 17].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setHasStone(true);
                        setStoneLevel(lvl);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        hasStone && stoneLevel === lvl
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                          : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
                      }`}
                    >
                      +{lvl}
                    </button>
                  ))}
                  {isAncestral && (
                    <button
                      type="button"
                      onClick={() => {
                        setHasStone(true);
                        setStoneLevel(18);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        hasStone && stoneLevel === 18
                          ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                          : 'bg-rose-950/50 border-rose-500/45 text-rose-200 hover:bg-rose-500/25'
                      }`}
                    >
                      +18 (Ancestral)
                    </button>
                  )}
                </div>

                {isAncestral && hasStone && stoneLevel >= 18 && (
                  <div className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 flex items-center gap-2">
                    <span>✦</span>
                    <span>Bônus Ancestral +18 ativo: Dano Crítico + 3.00% (18Fortificar)</span>
                  </div>
                )}
              </div>

              {/* Propriedade Única da Pedra Épica */}
              <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Propriedade da Pedra Épica (limitada a 1 por equipamento)
                </div>
                <select
                  value={hasStone ? stonePropertyId : ''}
                  disabled={!hasStone}
                  onChange={(e) => setStonePropertyId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {hasStone
                      ? '— Sem propriedade especial de pedra —'
                      : '— Equipe uma pedra (+0 ou superior) para escolher —'}
                  </option>
                  {stonePool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* RODAPÉ */}
          <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
            {taPreview ? (
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="text-zinc-400">AT previsto:</span>
                <span className="font-mono font-bold text-amber-300">
                  {taPreview.nextTotalAttack.toLocaleString('pt-BR')}
                </span>
                {taPreview.delta !== 0 ? (
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-md border text-xs ${
                      taPreview.delta > 0
                        ? 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300'
                        : 'bg-rose-500/15 border-rose-400/45 text-rose-300'
                    }`}
                  >
                    {taPreview.delta > 0 ? '+' : ''}
                    {taPreview.delta.toLocaleString('pt-BR')} AT
                  </span>
                ) : (
                  <span className="text-xs text-zinc-500 font-mono">Sem alteração</span>
                )}
              </div>
            ) : (
              <div />
            )}
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-colors"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
