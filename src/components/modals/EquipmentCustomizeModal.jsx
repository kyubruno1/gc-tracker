import React, { useEffect, useMemo, useState } from 'react';
import {
  EQUIPMENT_PROPERTY_DEFS,
  EQUIPMENT_PROPERTY_MAP,
  EQUIPMENT_RARITIES,
  EQUIPMENT_RARITY_LIST,
  canSlotHaveStoneAndCards,
  findStonePropertyById,
  formatEquipStatValue,
  getEquipmentRarityMeta,
  getFortificationStatBonus,
  getStonePropertyPool,
  inferEquipmentRarity,
} from '../../constants/equipmentSystem';
import {
  CUSTOM_MONSTER_CARD_ID,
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
  { value: 'none', label: 'Sem status cadastrado' },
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
  slotKey,
  slotLabel,
  item,
  initialTab = 'properties',
  onSave,
  onClose,
}) {
  const fortifiable = canSlotHaveStoneAndCards(slotKey);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [rarity, setRarity] = useState('lendario');
  const [properties, setProperties] = useState([]);
  const [cards, setCards] = useState([]);
  const [selectedCardIdx, setSelectedCardIdx] = useState(0);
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

    setActiveTab(
      (initialTab === 'cards' || initialTab === 'stone') && !fortifiable
        ? 'properties'
        : initialTab
    );
    setRarity(inferredRarity);

    const initProps = Array.from({ length: 5 }, (_, i) => {
      const existing = item.properties?.[i];
      if (existing && EQUIPMENT_PROPERTY_MAP[existing.key]) {
        return { key: existing.key, value: Number(existing.value) || 0 };
      }
      return { key: '', value: 0 };
    });
    setProperties(initProps);

    const initCards = Array.from({ length: 4 }, (_, i) => {
      const existing = item.cards?.[i];
      if (existing && (existing.name || existing.cardId || Array.isArray(existing.stats))) {
        const statsArr = Array.isArray(existing.stats) ? existing.stats : [];
        return {
          cardId: existing.cardId || '',
          name: existing.name || 'Carta',
          origin: existing.origin || '',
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

    const lvl = Math.max(0, Math.min(meta.maxStoneLevel, Number(item.stone?.level) || 0));
    setStoneLevel(lvl);
    const validStoneProp = findStonePropertyById(slotKey, inferredRarity, item.stone?.propertyId);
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
      if (cardStatFilter === 'none') {
        if (card.stats.length > 0) return false;
      } else if (cardStatFilter !== 'all') {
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
        const aHas = a.stats.length > 0 ? 1 : 0;
        const bHas = b.stats.length > 0 ? 1 : 0;
        if (aHas !== bHas) return bHas - aHas;
        const aVal =
          cardStatFilter !== 'all' && cardStatFilter !== 'none'
            ? a.stats.find((s) => s.key === cardStatFilter)?.value || 0
            : a.stats[0]?.value || 0;
        const bVal =
          cardStatFilter !== 'all' && cardStatFilter !== 'none'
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

  const rarityMeta = getEquipmentRarityMeta(rarity);
  const isAncestral = rarity === 'ancestral';
  const stonePool = fortifiable ? getStonePropertyPool(slotKey, rarity) : [];
  const stoneBonus = fortifiable ? getFortificationStatBonus(slotKey, stoneLevel, rarity) : null;
  const currentSlotGroupLabel = getCardSlotGroupLabel(getCardSlotGroupForEquipmentSlot(slotKey));

  const handleRarityChange = (nextRarity) => {
    const nextMeta = getEquipmentRarityMeta(nextRarity);
    setRarity(nextRarity);
    if (stoneLevel > nextMeta.maxStoneLevel) {
      setStoneLevel(nextMeta.maxStoneLevel);
    }
    if (selectedCardIdx >= nextMeta.cardSlots) {
      setSelectedCardIdx(0);
    }
    if (!findStonePropertyById(slotKey, nextRarity, stonePropertyId)) {
      setStonePropertyId('');
    }
    if (nextRarity === 'ancestral') {
      setProperties((prev) =>
        prev.map((p) => {
          if (!p.key) return p;
          const def = EQUIPMENT_PROPERTY_MAP[p.key];
          return def ? { ...p, value: clampAncestralProp(def, p.value) } : p;
        })
      );
    }
  };

  const handlePropKeyChange = (idx, nextKey) => {
    const def = EQUIPMENT_PROPERTY_MAP[nextKey];
    setProperties((prev) => {
      const next = [...prev];
      next[idx] = {
        key: nextKey,
        value: def ? (isAncestral ? def.ancestralMax : def.defaultStandard) : 0,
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanedProps = properties
      .slice(0, rarityMeta.propertySlots)
      .map((p) => {
        if (!p.key) return null;
        const def = EQUIPMENT_PROPERTY_MAP[p.key];
        if (!def) return null;
        const value = isAncestral
          ? clampAncestralProp(def, p.value)
          : Math.max(0, Number(p.value) || 0);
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
          if (c.isCustom) outCard.isCustom = true;
          return outCard;
        })
      : [];

    const cleanedStone = fortifiable
      ? {
          level: Math.max(0, Math.min(rarityMeta.maxStoneLevel, Math.floor(Number(stoneLevel) || 0))),
          propertyId: stonePropertyId || '',
        }
      : null;

    onSave({
      ...item,
      rarity,
      properties: cleanedProps,
      cards: cleanedCards,
      stone: cleanedStone,
      enhancement: cleanedStone && cleanedStone.level > 0 ? cleanedStone.level : undefined,
    });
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
        className={`w-full ${
          activeTab === 'cards' ? 'max-w-3xl' : 'max-w-2xl'
        } rounded-2xl border border-indigo-500/35 bg-[#0e1424] text-zinc-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* CABEÇALHO */}
        <div className="px-5 py-4 border-b border-zinc-800 bg-[#0a0f1d] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
              {slotLabel} • {characterName}
            </div>
            <h3 className={`text-base sm:text-lg font-bold truncate ${rarityMeta.textClass}`}>
              {fortifiable && stoneLevel > 0 ? `(+${stoneLevel}) ` : ''}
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

          {/* Seletor rápido de Raridade */}
          <div className="inline-flex items-center gap-1">
            {EQUIPMENT_RARITY_LIST.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRarityChange(r.id)}
                className={`px-2 py-1 rounded-lg text-xs font-bold border transition-all ${
                  rarity === r.id
                    ? r.badgeClass
                    : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {r.label}
              </button>
            ))}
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
                  {isAncestral ? ' (valores em range min ~ máx do Vazio)' : ''}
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

                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-zinc-800 bg-[#090e1b] p-3 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2 items-center">
                        <select
                          value={prop.key}
                          onChange={(e) => handlePropKeyChange(idx, e.target.value)}
                          className="bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                        >
                          <option value="">— Propriedade {idx + 1} —</option>
                          {EQUIPMENT_PROPERTY_DEFS.filter(
                            (opt) => opt.key === prop.key || !usedElsewhere.has(opt.key)
                          ).map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.recommended ? '★ ' : ''}
                              {opt.label}
                              {isAncestral
                                ? ` (${opt.isPercent ? `${opt.ancestralMin.toFixed(2)}~${opt.ancestralMax.toFixed(2)}%` : `${opt.ancestralMin}~${opt.ancestralMax}`})`
                                : ''}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            disabled={!def}
                            min={isAncestral && def ? def.ancestralMin : 0}
                            max={isAncestral && def ? def.ancestralMax : undefined}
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
                              if (isAncestral && def) {
                                handlePropValueChange(idx, clampAncestralProp(def, prop.value));
                              }
                            }}
                            className="w-full bg-zinc-950 border border-zinc-700/80 disabled:opacity-40 rounded-lg px-3 py-2 text-right font-mono text-sm font-bold text-amber-200 focus:outline-none focus:ring-2 focus:ring-purple-500/60"
                          />
                          {def?.isPercent && (
                            <span className="text-sm font-mono text-zinc-400">%</span>
                          )}
                        </div>
                      </div>

                      {isAncestral && def && (
                        <div className="flex items-center gap-2">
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
                            className="flex-1 accent-rose-500 cursor-pointer"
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
                      className={`rounded-xl border-2 p-2.5 text-left transition-all min-h-[104px] flex flex-col justify-between ${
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
                        <div className="space-y-0.5 mt-1">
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
                              Sem status cadastrado
                            </div>
                          )}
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

                {/* Grid estilo Coleção do jogo */}
                <div className="max-h-[280px] overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {/* Carta Customizada sempre disponível no topo */}
                  <button
                    type="button"
                    onClick={() => selectCustomCard(selectedCardIdx)}
                    className={`rounded-xl border-2 border-dashed p-2.5 text-left transition-all flex flex-col justify-between min-h-[104px] ${
                      currentCard.isCustom
                        ? 'border-purple-400 bg-purple-500/20 shadow-md shadow-purple-500/20'
                        : 'border-purple-500/45 bg-purple-950/20 hover:border-purple-400 hover:bg-purple-500/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-purple-200 leading-tight">
                        ✦ Carta Customizada
                      </span>
                      <span className="text-[10px] font-mono text-purple-300/80">Manual</span>
                    </div>
                    <div className="my-1.5 text-[11px] text-purple-100/80 leading-snug">
                      Definir nome e status manualmente (para cartas futuras)
                    </div>
                    <div className="text-[10px] text-purple-300/75 truncate">
                      Valor editável acima
                    </div>
                  </button>

                  {filteredCatalogCards.slice(0, 150).map((card) => {
                    const isSelected = !currentCard.isCustom && currentCard.cardId === card.id;
                    const slotBadge = card.slotGroup ? getCardSlotGroupLabel(card.slotGroup) : '';
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => selectCatalogCard(selectedCardIdx, card)}
                        className={`rounded-xl border p-2.5 text-left transition-all flex flex-col justify-between min-h-[104px] ${
                          isSelected
                            ? 'border-sky-400 bg-sky-500/20 shadow-md shadow-sky-500/20'
                            : 'border-zinc-800 bg-gradient-to-b from-[#131b30] to-[#0a0f1c] hover:border-amber-400/60 hover:bg-[#17213b]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span
                            className="text-xs font-bold text-amber-200 leading-tight line-clamp-2"
                            title={card.nameEn ? `${card.name} (${card.nameEn})` : card.name}
                          >
                            {card.name}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                            #{card.id}
                          </span>
                        </div>

                        <div className="my-1.5 space-y-0.5">
                          {card.stats.length > 0 ? (
                            card.stats.map((st, idx) => (
                              <div
                                key={idx}
                                className={`text-[11px] font-mono font-semibold truncate ${
                                  st.key === 'contaminationResist'
                                    ? 'text-cyan-300'
                                    : 'text-emerald-300'
                                }`}
                              >
                                {EQUIPMENT_PROPERTY_MAP[st.key]?.label || st.key} +
                                {formatEquipStatValue(st.key, st.value)}
                              </div>
                            ))
                          ) : (
                            <div className="text-[11px] text-zinc-500 italic">
                              Sem status cadastrado
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-zinc-800/80">
                          <span
                            className="text-[10px] text-zinc-400 truncate"
                            title={card.origin}
                          >
                            {card.origin}
                          </span>
                          {slotBadge && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-300 shrink-0">
                              {slotBadge}
                            </span>
                          )}
                        </div>
                      </button>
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
                        Bônus oficial KOG:{' '}
                        <strong className="font-mono text-emerald-300">
                          {stoneBonus.statLabel} +{stoneBonus.value.toLocaleString('pt-BR')}
                        </strong>
                      </div>
                    )}
                  </div>
                  <span className="text-2xl font-mono font-black text-amber-300">
                    +{stoneLevel}
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={rarityMeta.maxStoneLevel}
                  step={1}
                  value={stoneLevel}
                  onChange={(e) => setStoneLevel(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {[0, 9, 15, 17].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setStoneLevel(lvl)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        stoneLevel === lvl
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
                      onClick={() => setStoneLevel(18)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                        stoneLevel === 18
                          ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                          : 'bg-rose-950/50 border-rose-500/45 text-rose-200 hover:bg-rose-500/25'
                      }`}
                    >
                      +18 (Ancestral)
                    </button>
                  )}
                </div>

                {isAncestral && stoneLevel >= 18 && (
                  <div className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 flex items-center gap-2">
                    <span>✦</span>
                    <span>Bônus Ancestral +18 ativo: Dano Crítico + 3.00% (18Fortificar)</span>
                  </div>
                )}
              </div>

              {/* Propriedade Única da Pedra Épica (KOG tableUID=510) */}
              <div className="rounded-xl border border-zinc-800 bg-[#090e1b] p-4 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Propriedade da Pedra Épica (limitada a 1 por equipamento)
                </div>
                <select
                  value={stonePropertyId}
                  onChange={(e) => setStonePropertyId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700/80 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/60"
                >
                  <option value="">— Sem propriedade especial de pedra —</option>
                  {stonePool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}{p.statKey ? ' ★ Status' : ' (efeito in-game)'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* RODAPÉ */}
          <div className="pt-2 border-t border-zinc-800 flex items-center justify-end gap-2">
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
        </form>
      </div>
    </div>
  );
}
